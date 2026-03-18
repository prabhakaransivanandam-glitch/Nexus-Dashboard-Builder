const Toast = (() => {
    const icons = {success:'fa-check',error:'fa-times',info:'fa-info',warning:'fa-exclamation'};
    function show(type,title,msg,dur=3500) {
        const c=document.getElementById('toastContainer');
        if(!c) return;
        const t=document.createElement('div');
        t.className=`toast toast-${type}`;
        t.innerHTML=`<div class="toast-icon"><i class="fas ${icons[type]||'fa-info'}"></i></div>
            <div class="toast-body"><p class="toast-title">${title}</p>${msg?`<p class="toast-msg">${msg}</p>`:''}</div>
            <button class="toast-close" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>`;
        c.appendChild(t);
        setTimeout(()=>{ t.classList.add('removing'); t.addEventListener('animationend',()=>t.remove()); }, dur);
    }
    return {
        success:(t,m)=>show('success',t,m),
        error:  (t,m)=>show('error',t,m),
        info:   (t,m)=>show('info',t,m),
        warning:(t,m)=>show('warning',t,m),
    };
})();
