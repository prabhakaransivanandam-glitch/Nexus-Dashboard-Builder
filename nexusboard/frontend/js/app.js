

/* ---- Auth Guard ---- */
const token = localStorage.getItem('nb_token');
if(!token) window.location.href = 'auth.html';

window.currentDateFilter = 'all';
const IS_ADMIN = localStorage.getItem('nb_role') === 'ROLE_ADMIN';

/* ---- Setup user info in UI ---- */
function setupUserUI() {
    const name  = localStorage.getItem('nb_name')  || 'User';
    const email = localStorage.getItem('nb_email') || '';
    const role  = localStorage.getItem('nb_role')  || 'ROLE_USER';
    const initials = name.split(' ').map(w=>w[0]).join('').substring(0,2).toUpperCase();

    const sbAv   = document.getElementById('sbAvatar');
    const sbName = document.getElementById('sbName');
    const sbRole = document.getElementById('sbRoleLabel');
    const tbAv   = document.getElementById('tbAvatar');
    const rcWrap = document.getElementById('roleChipWrap');

    if(sbAv)   sbAv.childNodes[0].textContent = initials;
    if(sbName) sbName.textContent = name;
    if(sbRole) sbRole.textContent = role==='ROLE_ADMIN'?'Administrator':'User';
    if(tbAv)   tbAv.textContent = initials[0]||'U';
    if(rcWrap) rcWrap.innerHTML = role==='ROLE_ADMIN'
        ? `<span class="role-chip admin"><i class="fas fa-shield-alt"></i> Admin</span>`
        : `<span class="role-chip user"><i class="fas fa-user"></i> User</span>`;

    // Show admin-only UI elements
    if(IS_ADMIN) {
        document.querySelectorAll('.admin-only').forEach(el=>el.classList.remove('hidden'));
    }
}

/* ---- Navigation ---- */
const PAGE_LABELS = {
    dashboard:'Dashboard', orders:'Customer Orders',
    configure:'Configure Dashboard', admin:'Admin Panel', analytics:'Analytics'
};

function navigateTo(page) {
    // Admin-only guard
    if(['configure','admin','analytics'].includes(page) && !IS_ADMIN) {
        Toast.warning('Access Denied','Only admins can access this section.');
        return;
    }

    document.querySelectorAll('.page').forEach(p=>p.classList.add('hidden'));
    document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));

    const target  = document.getElementById(`page-${page}`);
    const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
    if(target)  target.classList.remove('hidden');
    if(navItem) navItem.classList.add('active');

    const bcEl = document.getElementById('bcPage');
    if(bcEl) bcEl.textContent = PAGE_LABELS[page]||page;

    // Date filter chip only on dashboard
    const dfEl = document.getElementById('globalDateFilter');
    if(dfEl) dfEl.style.display = page==='dashboard'?'flex':'none';

    switch(page) {
        case 'dashboard':  DashboardPage.load(); break;
        case 'orders':     OrdersPage.load(window.currentDateFilter); break;
        case 'configure':  ConfigurePage.init(); break;
        case 'admin':      AdminPage.load(); break;
        case 'analytics':  AnalyticsPage.load(); break;
    }
}

document.querySelectorAll('.nav-item').forEach(item=>{
    item.addEventListener('click', e=>{ e.preventDefault(); navigateTo(item.dataset.page); });
});

/* ---- Sidebar toggle ---- */
const sidebar     = document.getElementById('sidebar');
const mainContent = document.getElementById('mainContent');
document.getElementById('sidebarToggle').addEventListener('click', ()=>{
    sidebar.classList.toggle('collapsed');
    mainContent.classList.toggle('collapsed');
});

/* ---- Theme ---- */
const saved = localStorage.getItem('nb-theme')||'dark';
document.documentElement.setAttribute('data-theme', saved);
setThemeIcon(saved);

function setThemeIcon(t) {
    const ic = document.getElementById('themeIcon');
    const tx = document.getElementById('themeText');
    if(ic) ic.className = t==='dark'?'fas fa-moon':'fas fa-sun';
    if(tx) tx.textContent = t==='dark'?'Dark Mode':'Light Mode';
}
document.getElementById('themeToggle').addEventListener('click', ()=>{
    const cur  = document.documentElement.getAttribute('data-theme');
    const next = cur==='dark'?'light':'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('nb-theme', next);
    setThemeIcon(next);
    Charts.updateTheme && Charts.updateTheme();
});

/* ---- Logout ---- */
function doLogout() {
    ['nb_token','nb_role','nb_userId','nb_name','nb_email'].forEach(k=>localStorage.removeItem(k));
    window.location.href = 'auth.html';
}

/* ---- Admin Page ---- */
const AdminPage = (() => {
    let allOrders=[], allUsers=[], allWidgets=[];
    let page=1, ps=10;

    async function load() {
        if(!IS_ADMIN) return;
        try {
            [allOrders, allUsers, allWidgets] = await Promise.all([
                API.getOrders(), API.getUsers(), API.getWidgets()
            ]);
            renderStats();
            renderOrders();
            renderUsers();
        } catch(e) { console.warn('Admin load error', e.message); }
    }

    function renderStats() {
        const s = id=>document.getElementById(id);
        if(s('asTotalOrders'))  s('asTotalOrders').textContent  = allOrders.length;
        if(s('asTotalUsers'))   s('asTotalUsers').textContent   = allUsers.length;
        if(s('asTotalWidgets')) s('asTotalWidgets').textContent = allWidgets.length;
    }

    function renderOrders() {
        const tbody = document.getElementById('adminOrdersTbody');
        if(!tbody) return;
        const tp    = Math.ceil(allOrders.length/ps);
        const slice = allOrders.slice((page-1)*ps, page*ps);

        if(!slice.length) {
            tbody.innerHTML=`<tr class="table-empty"><td colspan="11"><div class="empty-row"><i class="fas fa-inbox"></i><span>No orders</span></div></td></tr>`;
            document.getElementById('adminOrdersPagination').innerHTML='';
            return;
        }
        tbody.innerHTML = slice.map(o=>{
            const ini=((o.firstName||'')[0]+(o.lastName||'')[0]).toUpperCase();
            return `<tr>
                <td><strong>#${o.id}</strong></td>
                <td><div class="cust-cell"><div class="cust-av">${ini}</div><span>${o.firstName} ${o.lastName}</span></div></td>
                <td style="font-size:.76rem;">${o.email}</td>
                <td style="font-size:.76rem;">${o.product}</td>
                <td>${o.quantity}</td>
                <td>${Tbl.fmtCur(o.unitPrice)}</td>
                <td><strong>${Tbl.fmtCur(o.totalAmount)}</strong></td>
                <td>${Tbl.badge(o.status)}</td>
                <td style="font-size:.76rem;">${o.createdBy||'—'}</td>
                <td style="font-size:.76rem;">${Tbl.fmtDate(o.createdAt)}</td>
                <td><div class="action-btns">
                    <button class="act-btn ok"   onclick="AdminPage.quickStatus(${o.id},'${o.status}')" title="Status"><i class="fas fa-check-double"></i></button>
                    <button class="act-btn edit" onclick="AdminPage.editOrder(${o.id})" title="Edit"><i class="fas fa-pen"></i></button>
                    <button class="act-btn del"  onclick="AdminPage.deleteOrder(${o.id})" title="Delete"><i class="fas fa-trash"></i></button>
                </div></td>
            </tr>`;
        }).join('');
        Tbl.pagination('adminOrdersPagination', page, tp, p=>{page=p;renderOrders();});
    }

    function renderUsers() {
        const tbody = document.getElementById('adminUsersTbody');
        if(!tbody) return;
        if(!allUsers.length) {
            tbody.innerHTML=`<tr class="table-empty"><td colspan="8"><div class="empty-row"><i class="fas fa-inbox"></i><span>No users</span></div></td></tr>`;
            return;
        }
        tbody.innerHTML = allUsers.map(u=>`<tr>
            <td><strong>#${u.id}</strong></td>
            <td>${u.firstName} ${u.lastName}</td>
            <td style="font-size:.76rem;">${u.email}</td>
            <td style="font-size:.76rem;">${u.phone||'—'}</td>
            <td>${u.role==='ROLE_ADMIN'?'<span class="badge badge-admin">Admin</span>':'<span class="badge badge-user">User</span>'}</td>
            <td>${u.active?'<span class="badge badge-active">Active</span>':'<span class="badge badge-inactive">Disabled</span>'}</td>
            <td style="font-size:.76rem;">${u.createdAt?u.createdAt.substring(0,10):'—'}</td>
            <td><div class="action-btns">
                ${u.role!=='ROLE_ADMIN'
                    ?`<button class="act-btn ok"  onclick="AdminPage.promoteUser(${u.id})" title="Make Admin"><i class="fas fa-shield-alt"></i></button>`
                    :IS_ADMIN?`<button class="act-btn warn" onclick="AdminPage.demoteUser(${u.id})" title="Remove Admin"><i class="fas fa-user-minus"></i></button>`:''}
                <button class="act-btn ${u.active?'del':'ok'}" onclick="AdminPage.toggleUser(${u.id})" title="${u.active?'Disable':'Enable'}">
                    <i class="fas fa-${u.active?'ban':'check'}"></i>
                </button>
                <button class="act-btn del" onclick="AdminPage.deleteUser(${u.id})" title="Delete"><i class="fas fa-trash"></i></button>
            </div></td>
        </tr>`).join('');
    }

    function quickStatus(id, cur) {
        document.getElementById('statusOrderId').textContent = id;
        document.getElementById('newStatusSel').value = cur;
        window._statusOrderId = id;
        openModal('statusModal');
    }

    function editOrder(id) {
        const o = allOrders.find(x=>x.id===id);
        if(!o) return;
        document.getElementById('orderModalTitle').innerHTML='<i class="fas fa-pen"></i> Edit Order';
        document.getElementById('orderBtnText').textContent='Update Order';
        document.getElementById('orderId').value=id;
        document.getElementById('fFirstName').value=o.firstName||'';
        document.getElementById('fLastName').value=o.lastName||'';
        document.getElementById('fEmail').value=o.email||'';
        document.getElementById('fPhone').value=o.phone||'';
        document.getElementById('fAddress').value=o.address||'';
        document.getElementById('fCity').value=o.city||'';
        document.getElementById('fState').value=o.state||'';
        document.getElementById('fPostalCode').value=o.postalCode||'';
        document.getElementById('fCountry').value=o.country||'';
        document.getElementById('fProduct').value=o.product||'';
        document.getElementById('fQuantity').value=o.quantity||1;
        document.getElementById('fUnitPrice').value=o.unitPrice||'';
        const fs=document.getElementById('fStatus'); if(fs) fs.value=o.status||'Pending';
        const fc=document.getElementById('fCreatedBy'); if(fc) fc.value=o.createdBy||'';
        calcTotal();
        openModal('orderModal');
    }

    function deleteOrder(id) {
        showConfirm(`Delete order #${id}?`, async()=>{
            try { await API.deleteOrder(id); Toast.success('Deleted',`Order #${id} removed.`); await load(); await OrdersPage.load(); DashboardPage.loadKPIs(); }
            catch(e) { Toast.error('Failed',e.message); }
        });
    }

    async function promoteUser(id) {
        try { await API.promoteUser(id); Toast.success('Promoted','User is now Admin.'); await load(); }
        catch(e) { Toast.error('Failed',e.message); }
    }
    async function demoteUser(id) {
        try { await API.demoteUser(id); Toast.success('Demoted','User role removed.'); await load(); }
        catch(e) { Toast.error('Failed',e.message); }
    }
    async function toggleUser(id) {
        try { await API.toggleUser(id); Toast.success('Updated','User status toggled.'); await load(); }
        catch(e) { Toast.error('Failed',e.message); }
    }
    function deleteUser(id) {
        showConfirm(`Delete user #${id}? They will lose access.`, async()=>{
            try { await API.deleteUser(id); Toast.success('Deleted','User removed.'); await load(); }
            catch(e) { Toast.error('Failed',e.message); }
        });
    }

    return { load, quickStatus, editOrder, deleteOrder, promoteUser, demoteUser, toggleUser, deleteUser };
})();

window.AdminPage = AdminPage;

function confirmClearAll() {
    showConfirm('⚠️ DELETE ALL ORDERS? This cannot be undone!', async()=>{
        try {
            const orders = await API.getOrders();
            for(const o of orders) await API.deleteOrder(o.id);
            Toast.success('Cleared','All orders deleted.');
            AdminPage.load();
            OrdersPage.load();
            DashboardPage.loadKPIs();
        } catch(e) { Toast.error('Failed',e.message); }
    });
}

/* ---- Analytics Page ---- */
const AnalyticsPage = (() => {
    async function load() {
        try {
            const [byProd, bySt, byCr] = await Promise.all([
                API.analyticsByProduct(), API.analyticsByStatus(), API.analyticsByCreator()
            ]);
            if(byProd?.length) Charts.bar('chartByProduct', byProd.map(d=>d[0]), byProd.map(d=>parseFloat(d[1])||0), 'Revenue ($)', '#4f8ef7');
            if(bySt?.length)   Charts.pie('chartByStatus',  bySt.map(d=>d[0]),   bySt.map(d=>parseInt(d[1])||0));
            if(byCr?.length)   Charts.bar('chartByCreator', byCr.map(d=>d[0]),   byCr.map(d=>parseInt(d[1])||0), 'Orders', '#a855f7');
        } catch(e) { Toast.error('Analytics failed', e.message); }
    }
    return { load };
})();

/* ---- Particles ---- */
function initParticles() {
    const c = document.getElementById('particles');
    if(!c) return;
    const colors=['#4f8ef7','#a855f7','#22c55e','#f59e0b','#06b6d4'];
    for(let i=0;i<22;i++) {
        const p=document.createElement('div');
        p.className='particle';
        const sz=Math.random()*3+1.5;
        p.style.cssText=`width:${sz}px;height:${sz}px;background:${colors[Math.floor(Math.random()*5)]};left:${Math.random()*100}%;animation-delay:${Math.random()*12}s;animation-duration:${10+Math.random()*8}s;`;
        c.appendChild(p);
    }
}

/* ---- Global search ---- */
document.getElementById('globalSearch').addEventListener('input', e=>{
    const cur = document.querySelector('.nav-item.active')?.dataset.page;
    if(cur==='orders') searchOrders(e.target.value);
});

/* ---- INIT ---- */
document.addEventListener('DOMContentLoaded', async()=>{
    setupUserUI();
    initParticles();
    navigateTo('dashboard');
    await OrdersPage.load('all').catch(()=>{});
});

/* ---- DashboardController.java also needs an admin endpoint — expose ---- */
// Already in SecurityConfig: /api/auth/users requires ROLE_ADMIN via the controller
// The JWT filter sets ROLE_ADMIN with Spring's hasRole("ADMIN") which strips ROLE_ prefix
// So SecurityConfig uses .hasRole("ADMIN") which matches ROLE_ADMIN automatically
