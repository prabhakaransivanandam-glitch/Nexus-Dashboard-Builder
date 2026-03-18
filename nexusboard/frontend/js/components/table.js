const Tbl = (() => {
    function fmtCur(v) { const n=parseFloat(v)||0; return '$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}); }
    function fmtDate(d) { if(!d) return '—'; return new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}); }
    function badge(s) {
        const m={'Pending':'badge-pending','In progress':'badge-inprogress','Completed':'badge-completed'};
        return `<span class="badge ${m[s]||'badge-pending'}">${s||'—'}</span>`;
    }
    function pagination(id, cur, total, onChange) {
        const c=document.getElementById(id);
        if(!c) return;
        c.innerHTML='';
        if(total<=1) return;
        const info=document.createElement('span');
        info.className='pg-info';
        info.textContent=`Page ${cur} of ${total}`;
        c.appendChild(info);
        const prev=document.createElement('button');
        prev.className='pg-btn'; prev.innerHTML='<i class="fas fa-chevron-left"></i>';
        prev.disabled=(cur===1); prev.onclick=()=>onChange(cur-1);
        c.appendChild(prev);
        for(let i=1;i<=total;i++) {
            if(total>7 && i>2 && i<total-1 && Math.abs(i-cur)>1) {
                if(i===3||i===total-2){ const d=document.createElement('span'); d.textContent='…'; d.style.cssText='color:var(--text-3);font-size:.8rem;'; c.appendChild(d); }
                continue;
            }
            const b=document.createElement('button');
            b.className=`pg-btn ${i===cur?'active':''}`; b.textContent=i;
            b.onclick=()=>onChange(i); c.appendChild(b);
        }
        const next=document.createElement('button');
        next.className='pg-btn'; next.innerHTML='<i class="fas fa-chevron-right"></i>';
        next.disabled=(cur===total); next.onclick=()=>onChange(cur+1);
        c.appendChild(next);
    }
    return { fmtCur, fmtDate, badge, pagination };
})();
