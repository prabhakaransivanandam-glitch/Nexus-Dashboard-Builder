
const DashboardPage = (() => {
    let grid = null;

    async function load() {
        await loadKPIs();
        await renderWidgets();
    }

    async function loadKPIs(df = 'all') {
        try {
            const orders = await API.getOrders(df) || [];
            const total     = orders.length;
            const revenue   = orders.reduce((s,o)=>s+(parseFloat(o.totalAmount)||0),0);
            const pending   = orders.filter(o=>o.status==='Pending').length;
            const completed = orders.filter(o=>o.status==='Completed').length;
            animNum('kpiTotal',    total);
            animNum('kpiRevenue',  revenue, true);
            animNum('kpiPending',  pending);
            animNum('kpiCompleted',completed);
        } catch(e) { console.warn('KPI error:', e.message); }
    }

    function animNum(id, target, isCur=false) {
        const el = document.getElementById(id);
        if(!el) return;
        const start = parseFloat(el.textContent.replace(/[^0-9.]/g,''))||0;
        const steps = 40, dur = 600, step = dur/steps;
        let i = 0;
        const t = setInterval(()=>{
            i++;
            const v = start + (target-start)*(i/steps);
            el.textContent = isCur
                ? '$'+Math.round(v).toLocaleString()
                : Math.round(v).toLocaleString();
            if(i>=steps) clearInterval(t);
        }, step);
    }

    async function renderWidgets() {
        const container = document.getElementById('dashboardGrid');
        const emptyEl   = document.getElementById('emptyDash');
        if(!container) return;

        let widgets = [];
        try { widgets = await API.getWidgets() || []; } catch {}

        if(!widgets.length) {
            container.innerHTML = '';
            if(emptyEl) emptyEl.style.display = 'block';
            return;
        }
        if(emptyEl) emptyEl.style.display = 'none';

        let layoutItems = [];
        try {
            const layout = await API.getLayout();
            if(layout?.layoutJson) layoutItems = JSON.parse(layout.layoutJson);
        } catch {}

        if(grid) { grid.destroy(false); grid = null; }
        container.innerHTML = '';

        grid = GridStack.init({
            column:12, cellHeight:80, margin:8,
            disableDrag:true, disableResize:true, animate:true
        }, container);

        const orders = await API.getOrders(window.currentDateFilter||'all').catch(()=>[]);

        for(const w of widgets) {
            const cfg = JSON.parse(w.configurationJson||'{}');
            const li  = layoutItems.find(l=>String(l.widgetId)===String(w.id));
            const wx = li?.x??0, wy = li?.y??0, ww = li?.w??(w.width||4), wh = li?.h??(w.height||3);

            const el = buildWidgetEl(w, cfg, orders);
            grid.addWidget(el, {x:wx,y:wy,w:ww,h:wh,noMove:true,noResize:true});
            setTimeout(()=>renderChart(w,cfg,orders),120);
        }
    }

    function buildWidgetEl(w, cfg, orders) {
        const div = document.createElement('div');
        div.className = 'grid-stack-item';
        const icon = typeIcon(w.widgetType);
        let body = '';

        if(w.widgetType==='kpi') {
            const val = calcKPI(orders, cfg);
            body = `<div class="kpi-w-body">
                <p class="kpi-w-lbl">${cfg.metric||'Value'}</p>
                <div class="kpi-w-val">${fmtKPI(val,cfg)}</div>
                ${cfg.description?`<p class="kpi-w-desc">${cfg.description}</p>`:''}
            </div>`;
        } else if(['bar','line','area','pie'].includes(w.widgetType)) {
            body = `<div style="height:100%;position:relative;"><canvas id="wc-${w.id}"></canvas></div>`;
        } else if(w.widgetType==='table') {
            body = buildTableWidget(orders, cfg);
        }

        div.innerHTML = `<div class="grid-stack-item-content">
            <div class="widget-card">
                <div class="widget-card-hdr">
                    <div class="wc-title"><i class="${icon}"></i><span>${w.title||'Widget'}</span></div>
                </div>
                <div class="widget-card-body">${body}</div>
            </div>
        </div>`;
        return div;
    }

    function renderChart(w, cfg, orders) {
        const id = `wc-${w.id}`;
        const el = document.getElementById(id);
        if(!el) return;
        const color = cfg.color||'#4f8ef7';

        if(w.widgetType==='pie') {
            const field = cfg.dataField||'product';
            const grp = {};
            orders.forEach(o=>{ const k=o[field]||'?'; grp[k]=(grp[k]||0)+1; });
            Charts.pie(id, Object.keys(grp), Object.values(grp), cfg.showLegend!==false);
            return;
        }

        const xF = cfg.xAxis||'product', yF = cfg.yAxis||'totalAmount';
        const grp = {};
        orders.forEach(o=>{ const k=o[xF]||'?'; grp[k]=(grp[k]||0)+(parseFloat(o[yF])||0); });
        const labels = Object.keys(grp), data = Object.values(grp);

        if(w.widgetType==='bar')  Charts.bar(id,  labels, data, yF, color);
        if(w.widgetType==='line') Charts.line(id, labels, data, yF, color);
        if(w.widgetType==='area') Charts.area(id, labels, data, yF, color);
    }

    function calcKPI(orders, cfg) {
        const metric = cfg.metric||'totalAmount';
        const agg    = cfg.aggregation||'count';
        if(agg==='count') return orders.length;
        const vals = orders.map(o=>parseFloat(o[metric])||0);
        if(agg==='sum')     return vals.reduce((a,b)=>a+b,0);
        if(agg==='average') return vals.length ? vals.reduce((a,b)=>a+b,0)/vals.length : 0;
        return orders.length;
    }

    function fmtKPI(val, cfg) {
        const d = cfg.decimals||0;
        if(cfg.format==='currency') return '$'+parseFloat(val).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
        return parseFloat(val).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
    }

    function buildTableWidget(orders, cfg) {
        const cols = cfg.columns||['firstName','product','totalAmount','status'];
        const rows = orders.slice(0, cfg.pageSize||5);
        const th = cols.map(c=>`<th>${fieldLabel(c)}</th>`).join('');
        const tr = rows.map(o=>`<tr>${cols.map(c=>{
            if(c==='status') return `<td>${Tbl.badge(o[c])}</td>`;
            if(c==='totalAmount'||c==='unitPrice') return `<td>${Tbl.fmtCur(o[c])}</td>`;
            return `<td>${o[c]||'—'}</td>`;
        }).join('')}</tr>`).join('') || `<tr><td colspan="${cols.length}" style="text-align:center;color:var(--text-3);padding:1rem;">No data</td></tr>`;
        return `<div class="table-widget"><table><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`;
    }

    function typeIcon(t) {
        const m={kpi:'fas fa-tachometer-alt',bar:'fas fa-chart-bar',line:'fas fa-chart-line',pie:'fas fa-chart-pie',area:'fas fa-chart-area',table:'fas fa-table'};
        return m[t]||'fas fa-cube';
    }
    function fieldLabel(f) {
        const m={firstName:'Customer',lastName:'Last Name',email:'Email',phone:'Phone',address:'Address',product:'Product',quantity:'Qty',unitPrice:'Unit Price',totalAmount:'Total',status:'Status',createdBy:'Created By',createdAt:'Date',id:'ID'};
        return m[f]||f;
    }

    return { load, loadKPIs };
})();

window.DashboardPage = DashboardPage;

function applyDateFilter(val) {
    window.currentDateFilter = val;
    DashboardPage.loadKPIs(val);
    DashboardPage.load();
}
