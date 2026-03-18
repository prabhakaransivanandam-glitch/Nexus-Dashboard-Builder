function openModal(id)  { const m=document.getElementById(id); if(m){ m.classList.add('active'); document.body.style.overflow='hidden'; } }
function closeModal(id) { const m=document.getElementById(id); if(m){ m.classList.remove('active'); document.body.style.overflow=''; } }

document.querySelectorAll('.modal-overlay').forEach(o=>{
    o.addEventListener('click',e=>{ if(e.target===o){ o.classList.remove('active'); document.body.style.overflow=''; } });
});
document.addEventListener('keydown',e=>{ if(e.key==='Escape') document.querySelectorAll('.modal-overlay.active').forEach(m=>{ m.classList.remove('active'); document.body.style.overflow=''; }); });

let _confirmCb = null;
function showConfirm(msg, cb) {
    document.getElementById('confirmMsg').textContent = msg;
    _confirmCb = cb;
    openModal('confirmModal');
}
document.getElementById('confirmOkBtn').addEventListener('click',()=>{ if(_confirmCb) _confirmCb(); closeModal('confirmModal'); _confirmCb=null; });
