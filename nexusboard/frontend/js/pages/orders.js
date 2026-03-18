
const OrdersPage = (() => {
    let all = [], filtered = [], page = 1, pageSize = 10;
    let sortCol = 'createdAt', sortDir = 'desc';
    let search = '', statusF = '';

    async function load(df = 'all') {
        try {
            all = await API.getOrders(df) || [];
            applyAndRender();
            document.getElementById('orderBadge').textContent = all.length;
        } catch(e) { Toast.error('Load failed', e.message); }
    }

    function applyAndRender() {
        filtered = all.filter(o => {
            const name = `${o.firstName||''} ${o.lastName||''}`.toLowerCase();
            const ms = !search || name.includes(search) || (o.email||'').toLowerCase().includes(search) || (o.product||'').toLowerCase().includes(search);
            const mst = !statusF || o.status === statusF;
            return ms && mst;
        });
        filtered.sort((a,b) => {
            let va = a[sortCol]??'', vb = b[sortCol]??'';
            if(typeof va==='string') va=va.toLowerCase();
            if(typeof vb==='string') vb=vb.toLowerCase();
            return va<vb ? (sortDir==='asc'?-1:1) : va>vb ? (sortDir==='asc'?1:-1) : 0;
        });
        page = 1;
        render();
    }

    function render() {
        const tbody = document.getElementById('ordersTbody');
        if(!tbody) return;
        const tp = Math.ceil(filtered.length/pageSize);
        const slice = filtered.slice((page-1)*pageSize, page*pageSize);
        const isAdmin = API.isAdmin();

        if(!slice.length) {
            tbody.innerHTML = `<tr class="table-empty"><td colspan="10"><div class="empty-row"><i class="fas fa-inbox"></i><span>No orders found</span></div></td></tr>`;
            Tbl.pagination('ordersPagination', page, tp, p=>{page=p;render();});
            return;
        }
        tbody.innerHTML = slice.map(o => {
            const initials = ((o.firstName||'')[0]||(o.lastName||'')[0]||'?').toUpperCase();
            const adminActions = isAdmin ? `
                <button class="act-btn ok" onclick="OrdersPage.openStatusModal(${o.id},'${o.status}')" title="Change Status"><i class="fas fa-check-double"></i></button>
                <button class="act-btn edit" onclick="OrdersPage.openEdit(${o.id})" title="Edit"><i class="fas fa-pen"></i></button>
                <button class="act-btn del" onclick="OrdersPage.confirmDelete(${o.id})" title="Delete"><i class="fas fa-trash"></i></button>
            ` : '';
            return `<tr>
                <td><div class="cust-cell"><div class="cust-av">${initials}</div><span>${o.firstName} ${o.lastName}</span></div></td>
                <td style="font-size:.78rem;">${o.email}</td>
                <td style="font-size:.78rem;">${o.product}</td>
                <td>${o.quantity}</td>
                <td>${Tbl.fmtCur(o.unitPrice)}</td>
                <td><strong>${Tbl.fmtCur(o.totalAmount)}</strong></td>
                <td>${Tbl.badge(o.status)}</td>
                <td style="font-size:.78rem;">${o.createdBy||'—'}</td>
                <td style="font-size:.78rem;">${Tbl.fmtDate(o.createdAt)}</td>
                <td><div class="action-btns">${adminActions}</div></td>
            </tr>`;
        }).join('');
        Tbl.pagination('ordersPagination', page, tp, p=>{page=p;render();});
    }

    function openEdit(id) {
        const o = all.find(x=>x.id===id);
        if(!o) return;
        window._editOrderId = id;
        document.getElementById('orderModalTitle').innerHTML = '<i class="fas fa-pen"></i> Edit Order';
        document.getElementById('orderBtnText').textContent = 'Update Order';
        document.getElementById('orderId').value = id;
        document.getElementById('fFirstName').value = o.firstName||'';
        document.getElementById('fLastName').value = o.lastName||'';
        document.getElementById('fEmail').value = o.email||'';
        document.getElementById('fPhone').value = o.phone||'';
        document.getElementById('fAddress').value = o.address||'';
        document.getElementById('fCity').value = o.city||'';
        document.getElementById('fState').value = o.state||'';
        document.getElementById('fPostalCode').value = o.postalCode||'';
        document.getElementById('fCountry').value = o.country||'';
        document.getElementById('fProduct').value = o.product||'';
        document.getElementById('fQuantity').value = o.quantity||1;
        document.getElementById('fUnitPrice').value = o.unitPrice||'';
        if(document.getElementById('fStatus')) document.getElementById('fStatus').value = o.status||'Pending';
        if(document.getElementById('fCreatedBy')) document.getElementById('fCreatedBy').value = o.createdBy||'';
        calcTotal();
        clearFormErrors();
        openModal('orderModal');
    }

    function openStatusModal(id, currentStatus) {
        document.getElementById('statusOrderId').textContent = id;
        document.getElementById('newStatusSel').value = currentStatus;
        window._statusOrderId = id;
        openModal('statusModal');
    }

    async function confirmStatusUpdate() {
        const id = window._statusOrderId;
        const status = document.getElementById('newStatusSel').value;
        try {
            await API.patchStatus(id, status);
            Toast.success('Status Updated', `Order #${id} → ${status}`);
            closeModal('statusModal');
            await load(window.currentDateFilter||'all');
            AdminPage.load();
        } catch(e) { Toast.error('Failed', e.message); }
    }

    function confirmDelete(id) {
        showConfirm(`Delete order #${id}? This cannot be undone.`, async () => {
            try {
                await API.deleteOrder(id);
                Toast.success('Deleted', `Order #${id} removed.`);
                await load(window.currentDateFilter||'all');
                DashboardPage.loadKPIs();
                AdminPage.load();
            } catch(e) { Toast.error('Delete failed', e.message); }
        });
    }

    function filter(val) { search = val.toLowerCase(); applyAndRender(); }
    function filterSt(val) { statusF = val; applyAndRender(); }
    function sortBy(col) {
        if(sortCol===col) sortDir = sortDir==='asc'?'desc':'asc';
        else { sortCol=col; sortDir='asc'; }
        applyAndRender();
    }

    return { load, openEdit, confirmDelete, filter, filterSt, sortBy, openStatusModal, confirmStatusUpdate, getAll:()=>all };
})();

window.OrdersPage = OrdersPage;

/* Global handlers used by inline HTML */
function searchOrders(v)  { OrdersPage.filter(v); }
function filterStatus(v)  { OrdersPage.filterSt(v); }
function sortOrders(col)  { OrdersPage.sortBy(col); }
function calcTotal() {
    const qty   = parseFloat(document.getElementById('fQuantity')?.value)||0;
    const price = parseFloat(document.getElementById('fUnitPrice')?.value)||0;
    const total = qty*price;
    const el = document.getElementById('fTotalAmount');
    if(el) el.value = total>0 ? Tbl.fmtCur(total) : '';
}
function clearFormErrors() {
    document.querySelectorAll('.field-error').forEach(e=>e.textContent='');
    document.querySelectorAll('.form-control.error').forEach(e=>e.classList.remove('error'));
}
function openCreateOrder() {
    window._editOrderId = null;
    document.getElementById('orderModalTitle').innerHTML = '<i class="fas fa-plus-circle"></i> New Order';
    document.getElementById('orderBtnText').textContent = 'Save Order';
    document.getElementById('orderForm').reset();
    document.getElementById('orderId').value = '';
    clearFormErrors();
    openModal('orderModal');
}
async function submitOrder() {
    clearFormErrors();
    const required = ['fFirstName','fLastName','fEmail','fPhone','fAddress','fCity','fState','fPostalCode','fCountry','fProduct','fUnitPrice'];
    let ok = true;
    required.forEach(f => {
        const el = document.getElementById(f);
        if(!el?.value?.trim()) {
            const er = document.getElementById('fe-'+f); if(er) er.textContent='Please fill the field';
            el?.classList.add('error'); ok=false;
        }
    });
    if(!ok) return;

    const qty   = parseInt(document.getElementById('fQuantity').value)||1;
    const price = parseFloat(document.getElementById('fUnitPrice').value)||0;
    const name  = localStorage.getItem('nb_name')||'';
    const payload = {
        firstName:  document.getElementById('fFirstName').value.trim(),
        lastName:   document.getElementById('fLastName').value.trim(),
        email:      document.getElementById('fEmail').value.trim(),
        phone:      document.getElementById('fPhone').value.trim(),
        address:    document.getElementById('fAddress').value.trim(),
        city:       document.getElementById('fCity').value.trim(),
        state:      document.getElementById('fState').value.trim(),
        postalCode: document.getElementById('fPostalCode').value.trim(),
        country:    document.getElementById('fCountry').value,
        product:    document.getElementById('fProduct').value,
        quantity:   qty, unitPrice: price, totalAmount: qty*price,
        status:     document.getElementById('fStatus')?.value||'Pending',
        createdBy:  document.getElementById('fCreatedBy')?.value||name,
    };
    const id = document.getElementById('orderId').value;
    try {
        if(id) { await API.updateOrder(parseInt(id), payload); Toast.success('Updated','Order saved.'); }
        else   { await API.createOrder(payload);               Toast.success('Created','Order placed!'); }
        closeModal('orderModal');
        await OrdersPage.load(window.currentDateFilter||'all');
        DashboardPage.loadKPIs();
        AdminPage.load();
    } catch(e) { Toast.error('Save failed', e.message); }
}
function confirmStatusUpdate() { OrdersPage.confirmStatusUpdate(); }
