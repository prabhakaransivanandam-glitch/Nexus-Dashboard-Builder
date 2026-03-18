
const BASE = 'http://localhost:8080/api';

/* ---- Theme ---- */
const savedTheme = localStorage.getItem('nb-theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

function toggleTheme() {
    const cur  = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('nb-theme', next);
    updateThemeIcon(next);
}
function updateThemeIcon(t) {
    const ic = document.getElementById('themeIcon');
    if (ic) ic.className = t === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
}
document.getElementById('themeBtn').addEventListener('click', toggleTheme);

/* ---- Tab switching ---- */
function switchTab(tab) {
    document.getElementById('loginForm').classList.toggle('hidden', tab !== 'login');
    document.getElementById('registerForm').classList.toggle('hidden', tab !== 'register');
    document.getElementById('loginTab').classList.toggle('active', tab === 'login');
    document.getElementById('registerTab').classList.toggle('active', tab === 'register');
    hideAlert();
    clearErrors();
}

/* ---- Alert ---- */
function showAlert(msg, type = 'error') {
    const el  = document.getElementById('authAlert');
    const txt = document.getElementById('authAlertMsg');
    el.className = `auth-alert ${type}`;
    txt.textContent = msg;
}
function hideAlert() {
    document.getElementById('authAlert').className = 'auth-alert hidden';
}

/* ---- Field errors ---- */
function setErr(id, msg) {
    const errEl = document.getElementById('e-' + id);
    const inpEl = document.getElementById(id);
    if (errEl) errEl.textContent = msg;
    if (inpEl) inpEl.classList.toggle('error', !!msg);
}
function clearErrors() {
    document.querySelectorAll('.af-err').forEach(e => e.textContent = '');
    document.querySelectorAll('.af-input.error').forEach(e => e.classList.remove('error'));
}

/* ---- Password eye toggle ---- */
function togglePw(id, btn) {
    const inp     = document.getElementById(id);
    const showing = inp.type === 'text';
    inp.type      = showing ? 'password' : 'text';
    btn.innerHTML = showing
        ? '<i class="fas fa-eye"></i>'
        : '<i class="fas fa-eye-slash"></i>';
}

/* ---- Button loading state ---- */
function setBtnLoading(btnId, loading, defaultHtml) {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    btn.classList.toggle('loading', loading);
    btn.disabled = loading;
    btn.innerHTML = loading
        ? '<div class="btn-spinner"></div> Please wait…'
        : defaultHtml;
}

/* ---- Backend connectivity check ---- */
async function checkBackend() {
    try {
        const ctrl = new AbortController();
        setTimeout(() => ctrl.abort(), 4000);
        const res = await fetch(`${BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: '__ping__', password: '__ping__' }),
            signal: ctrl.signal
        });
        // Any response (even 401) means backend is alive
        return res.status !== 0;
    } catch (e) {
        if (e.name === 'AbortError') return false;
        // "Failed to fetch" or network error means backend is down
        return false;
    }
}

/* ---- LOGIN ---- */
async function doLogin() {
    hideAlert();
    clearErrors();

    const email    = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    let valid = true;

    if (!email)                          { setErr('loginEmail', 'Email is required'); valid = false; }
    else if (!/\S+@\S+\.\S+/.test(email)) { setErr('loginEmail', 'Enter a valid email'); valid = false; }
    if (!password)                       { setErr('loginPassword', 'Password is required'); valid = false; }
    if (!valid) return;

    setBtnLoading('loginBtn', true, '<i class="fas fa-sign-in-alt"></i> Sign In');

    try {
        const res  = await fetch(`${BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
            throw new Error(data.message || (res.status === 401 ? 'Invalid email or password.' : `Server error ${res.status}`));
        }

        // Store JWT & user info
        localStorage.setItem('nb_token',  data.token);
        localStorage.setItem('nb_role',   data.role);
        localStorage.setItem('nb_userId', data.userId);
        localStorage.setItem('nb_name',   `${data.firstName} ${data.lastName}`);
        localStorage.setItem('nb_email',  data.email);

        showAlert('Login successful! Redirecting…', 'success');
        setTimeout(() => window.location.href = 'index.html', 800);

    } catch (e) {
        const msg = e.message.includes('fetch')
            ? '❌ Cannot reach server. Make sure Spring Boot is running on port 8080.'
            : e.message;
        showAlert(msg);
    } finally {
        setBtnLoading('loginBtn', false, '<i class="fas fa-sign-in-alt"></i> Sign In');
    }
}

/* ---- REGISTER ---- */
async function doRegister() {
    hideAlert();
    clearErrors();

    const firstName = document.getElementById('regFirstName').value.trim();
    const lastName  = document.getElementById('regLastName').value.trim();
    const email     = document.getElementById('regEmail').value.trim();
    const phone     = document.getElementById('regPhone').value.trim();
    const password  = document.getElementById('regPassword').value;
    const confirm   = document.getElementById('regConfirm').value;
    let valid = true;

    if (!firstName)                        { setErr('regFirstName', 'Required'); valid = false; }
    if (!lastName)                         { setErr('regLastName',  'Required'); valid = false; }
    if (!email)                            { setErr('regEmail', 'Email is required'); valid = false; }
    else if (!/\S+@\S+\.\S+/.test(email)) { setErr('regEmail', 'Enter a valid email'); valid = false; }
    if (!password || password.length < 6)  { setErr('regPassword', 'Min 6 characters'); valid = false; }
    if (password !== confirm)              { setErr('regConfirm', 'Passwords do not match'); valid = false; }
    if (!valid) return;

    setBtnLoading('registerBtn', true, '<i class="fas fa-user-plus"></i> Create Account');

    try {
        const res  = await fetch(`${BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ firstName, lastName, email, phone, password })
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
            throw new Error(data.message || `Server error ${res.status}`);
        }

        localStorage.setItem('nb_token',  data.token);
        localStorage.setItem('nb_role',   data.role);
        localStorage.setItem('nb_userId', data.userId);
        localStorage.setItem('nb_name',   `${data.firstName} ${data.lastName}`);
        localStorage.setItem('nb_email',  data.email);

        showAlert('Account created! Redirecting…', 'success');
        setTimeout(() => window.location.href = 'index.html', 800);

    } catch (e) {
        const msg = e.message.includes('fetch')
            ? '❌ Cannot reach server. Make sure Spring Boot is running on port 8080.'
            : e.message;
        showAlert(msg);
    } finally {
        setBtnLoading('registerBtn', false, '<i class="fas fa-user-plus"></i> Create Account');
    }
}

/* ---- Keyboard Enter support ---- */
document.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const loginHidden = document.getElementById('loginForm').classList.contains('hidden');
    loginHidden ? doRegister() : doLogin();
});

/* ---- Particle canvas ---- */
(function () {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H;
    const COLS = ['#4f8ef7','#a855f7','#22c55e','#f59e0b','#06b6d4'];
    const particles = Array.from({ length: 60 }, () => ({
        x:  Math.random() * 1400,
        y:  Math.random() * 900,
        r:  Math.random() * 1.8 + 0.5,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        c:  COLS[Math.floor(Math.random() * COLS.length)],
        a:  Math.random() * 0.4 + 0.08,
    }));

    function resize() {
        W = canvas.width  = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    (function draw() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => {
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
            if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.c;
            ctx.globalAlpha = p.a;
            ctx.fill();
        });
        ctx.globalAlpha = 1;
        requestAnimationFrame(draw);
    })();
})();

/* ---- Server status indicator ---- */
async function showServerStatus() {
    const statusDiv = document.getElementById('serverStatus');
    if (!statusDiv) return;

    statusDiv.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Checking server…';
    statusDiv.style.color = 'var(--text3)';

    const alive = await checkBackend();
    if (alive) {
        statusDiv.innerHTML = '<i class="fas fa-circle" style="color:#22c55e;font-size:.6rem;"></i> Server online';
        statusDiv.style.color = '#22c55e';
    } else {
        statusDiv.innerHTML = '<i class="fas fa-circle" style="color:#ef4444;font-size:.6rem;"></i> Server offline — run: mvn spring-boot:run';
        statusDiv.style.color = '#ef4444';
    }
}

/* ---- Guard: redirect if already logged in ---- */
if (localStorage.getItem('nb_token')) {
    window.location.href = 'index.html';
}

// Check server on load
showServerStatus();

/* ---- Auto-fill admin credentials ---- */
function fillAdmin() {
    const emailEl = document.getElementById('loginEmail');
    const passEl  = document.getElementById('loginPassword');
    if (emailEl) emailEl.value = 'admin@nexus.com';
    if (passEl)  passEl.value  = 'Admin@123';
    hideAlert();
    clearErrors();
    // Switch to login tab if on register
    switchTab('login');
}

/* ---- Emergency: reset admin password via API ---- */
async function resetAdminPassword() {
    const btn    = document.getElementById('resetAdminBtn');
    const result = document.getElementById('resetResult');
    btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Resetting…';
    btn.disabled  = true;
    result.style.display = 'none';

    try {
        const res  = await fetch(`${BASE}/auth/reset-admin`, { method: 'POST' });
        const data = await res.json().catch(() => ({}));

        if (res.ok) {
            result.style.display = 'block';
            result.style.color   = '#22c55e';
            result.innerHTML     = '✅ Password reset! Use: admin@nexus.com / Admin@123';
            // Auto-fill after reset
            setTimeout(() => {
                fillAdmin();
                showAlert('Admin password reset successfully! Credentials auto-filled.', 'success');
            }, 800);
        } else {
            result.style.display = 'block';
            result.style.color   = '#ef4444';
            result.innerHTML     = '❌ ' + (data.message || 'Reset failed. Is the backend running?');
        }
    } catch (e) {
        result.style.display = 'block';
        result.style.color   = '#ef4444';
        result.innerHTML     = '❌ Cannot reach server. Start backend first: <code>mvn spring-boot:run</code>';
    } finally {
        btn.innerHTML = '<i class="fas fa-sync"></i> Reset admin password via API';
        btn.disabled  = false;
    }
}
