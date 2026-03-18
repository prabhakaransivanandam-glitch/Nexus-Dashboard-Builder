

const ConfigurePage = (() => {
    let grid    = null;
    let pending = [];
    let ctr     = 0;

    const TITLES = {
        kpi:'KPI Card', bar:'Bar Chart', line:'Line Chart',
        pie:'Pie Chart', area:'Area Chart', table:'Data Table'
    };
    const ICONS = {
        kpi:'fas fa-tachometer-alt', bar:'fas fa-chart-bar',
        line:'fas fa-chart-line',    pie:'fas fa-chart-pie',
        area:'fas fa-chart-area',    table:'fas fa-table'
    };
    const FIELD_LABELS = {
        firstName:'Customer Name', lastName:'Last Name', id:'ID',
        email:'Email', phone:'Phone', address:'Address',
        product:'Product', quantity:'Quantity', unitPrice:'Unit Price',
        totalAmount:'Total Amount', status:'Status',
        createdBy:'Created By', createdAt:'Order Date'
    };

    const defTitle  = t => TITLES[t]        || 'Widget';
    const typeIcon  = t => ICONS[t]         || 'fas fa-cube';
    const fLabel    = f => FIELD_LABELS[f]  || f;

    /* ── INIT ────────────────────────────────────────────── */
    function init() {
        const el = document.getElementById('configureGrid');
        if (!el) return;

        if (grid) { try { grid.destroy(false); } catch(e){} grid = null; }
        el.innerHTML = '';
        pending = [];
        ctr = 0;

        grid = GridStack.init({
            column:    12,
            cellHeight: 80,
            margin:     8,
            animate:    true,
            float:      false,
            draggable:  { handle: '.widget-card-hdr' },
            resizable:  { handles: 'e,se,s,sw,w' }
        }, el);

        loadExisting();
    }

    /* ── LOAD EXISTING FROM BACKEND ──────────────────────── */
    async function loadExisting() {
        try {
            const widgets = await API.getWidgets() || [];
            let layout = [];
            try {
                const l = await API.getLayout();
                if (l?.layoutJson) layout = JSON.parse(l.layoutJson);
            } catch {}

            for (const w of widgets) {
                const pw = {
                    _tid: String(w.id),
                    id:   w.id,
                    widgetType: w.widgetType,
                    title: w.title || defTitle(w.widgetType),
                    cfg:   JSON.parse(w.configurationJson || '{}'),
                    width: w.width  || 4,
                    height:w.height || 3
                };
                pending.push(pw);
                const li = layout.find(l => String(l.widgetId) === String(w.id));
                addToGrid(pw, li?.x ?? 0, li?.y ?? 0, li?.w ?? pw.width, li?.h ?? pw.height);
            }
            toggleEmpty();
        } catch (e) {
            console.warn('Load widgets failed:', e.message);
        }
    }

    /* ── ADD WIDGET ELEMENT TO GRIDSTACK ─────────────────── */
    function addToGrid(w, x, y, ww, wh) {
        if (!grid) return;

        const el = document.createElement('div');
        el.className   = 'grid-stack-item';
        el.dataset.tid = w._tid;

        el.innerHTML = `
            <div class="grid-stack-item-content">
                <div class="widget-card">
                    <div class="widget-card-hdr" style="cursor:move;">
                        <div class="wc-title">
                            <i class="${typeIcon(w.widgetType)}"></i>
                            <span class="wt-lbl">${w.title}</span>
                        </div>
                        <div class="w-acts">
                            <button class="w-a-btn" onclick="ConfigurePage.editW('${w._tid}')" title="Configure">
                                <i class="fas fa-cog"></i>
                            </button>
                            <button class="w-a-btn del" onclick="ConfigurePage.removeW('${w._tid}')" title="Remove">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    </div>
                    <div class="widget-card-body" style="display:flex;align-items:center;justify-content:center;height:100%;flex-direction:column;gap:.5rem;color:var(--text-3);font-size:.8rem;">
                        <i class="${typeIcon(w.widgetType)}" style="font-size:1.5rem;opacity:.3;"></i>
                        <span>${defTitle(w.widgetType)}</span>
                        <span style="font-size:.7rem;opacity:.5;">Click ⚙ to configure</span>
                    </div>
                </div>
            </div>`;

        grid.addWidget(el, { x, y, w: ww, h: wh, minW: 2, minH: 2 });
    }

    /* ── ADD NEW WIDGET (called after drop) ──────────────── */
    function addNewWidget(type) {
        if (!grid) {
            Toast.error('Not Ready', 'Please navigate to Configure page first.');
            return;
        }
        const tid = 'new_' + (++ctr);
        const w = {
            _tid: tid, id: null,
            widgetType: type,
            title: defTitle(type),
            cfg: {}, width: 4, height: 3
        };
        pending.push(w);
        addToGrid(w, 0, 99, 4, 3);
        toggleEmpty();
        openCfg(w);
    }

    /* ── EDIT ────────────────────────────────────────────── */
    function editW(tid) {
        const w = pending.find(p => String(p._tid) === String(tid));
        if (!w) return;
        openCfg(w);
    }

    /* ── REMOVE ──────────────────────────────────────────── */
    function removeW(tid) {
        const el = document.querySelector(`.grid-stack-item[data-tid="${tid}"]`);
        if (el && grid) grid.removeWidget(el);
        pending = pending.filter(p => String(p._tid) !== String(tid));
        toggleEmpty();
        Toast.info('Removed', 'Widget removed.');
    }

    /* ── OPEN CONFIG MODAL ───────────────────────────────── */
    function openCfg(w) {
        window._cfgTid = w._tid;
        document.getElementById('widgetModalTitle').innerHTML =
            `<i class="fas fa-cog"></i> Configure ${defTitle(w.widgetType)}`;
        document.getElementById('widgetModalBody').innerHTML =
            buildForm(w.widgetType, w.cfg || {});
        openModal('widgetModal');
    }

    /* ── BUILD CONFIG FORM ───────────────────────────────── */
    function buildForm(type, cfg) {
        const base = `<div class="wcfg">
            <div class="wfg">
                <label>Widget Title</label>
                <input type="text" id="wc_title" class="form-control" value="${(cfg.title||defTitle(type)).replace(/"/g,'&quot;')}" placeholder="Title">
            </div>
            <div class="wfg">
                <label>Description</label>
                <input type="text" id="wc_desc" class="form-control" value="${(cfg.description||'').replace(/"/g,'&quot;')}" placeholder="Optional">
            </div>
            <div class="cfg-g2">
                <div class="wfg">
                    <label>Width (cols)</label>
                    <select id="wc_w" class="form-control">
                        ${[2,3,4,6,8,12].map(v=>`<option value="${v}" ${(cfg.width||4)==v?'selected':''}>${v} cols</option>`).join('')}
                    </select>
                </div>
                <div class="wfg">
                    <label>Height (rows)</label>
                    <select id="wc_h" class="form-control">
                        ${[2,3,4,5,6].map(v=>`<option value="${v}" ${(cfg.height||3)==v?'selected':''}>${v} rows</option>`).join('')}
                    </select>
                </div>
            </div>`;

        let extra = '';
        if (type === 'kpi')                            extra = kpiFields(cfg);
        else if (['bar','line','area'].includes(type)) extra = chartFields(cfg);
        else if (type === 'pie')                       extra = pieFields(cfg);
        else if (type === 'table')                     extra = tableFields(cfg);

        return base + extra + '</div>';
    }

    function kpiFields(cfg) {
        const metrics = [
            ['id','Customer ID'],['firstName','Customer Name'],['email','Email'],
            ['address','Address'],['createdAt','Order Date'],['product','Product'],
            ['createdBy','Created By'],['status','Status'],
            ['totalAmount','Total Amount'],['unitPrice','Unit Price'],['quantity','Quantity']
        ];
        return `
        <div class="cfg-div"><i class="fas fa-database"></i> Data Settings</div>
        <div class="wfg">
            <label>Metric</label>
            <select id="wc_metric" class="form-control" onchange="onMetricChange(this.value)">
                ${metrics.map(([v,l])=>`<option value="${v}" ${cfg.metric===v?'selected':''}>${l}</option>`).join('')}
            </select>
        </div>
        <div class="wfg">
            <label>Aggregation</label>
            <select id="wc_agg" class="form-control">
                <option value="count"   ${cfg.aggregation==='count'  ?'selected':''}>Count</option>
                <option value="sum"     ${cfg.aggregation==='sum'    ?'selected':''}>Sum</option>
                <option value="average" ${cfg.aggregation==='average'?'selected':''}>Average</option>
            </select>
        </div>
        <div class="cfg-g2">
            <div class="wfg">
                <label>Format</label>
                <select id="wc_fmt" class="form-control">
                    <option value="number"   ${cfg.format==='number'  ?'selected':''}>Number</option>
                    <option value="currency" ${cfg.format==='currency'?'selected':''}>Currency ($)</option>
                </select>
            </div>
            <div class="wfg">
                <label>Decimal Places</label>
                <input type="number" id="wc_dec" class="form-control" min="0" max="4" value="${cfg.decimals||0}">
            </div>
        </div>`;
    }

    function chartFields(cfg) {
        const xOpts = ['product','quantity','unitPrice','totalAmount','status','createdBy'];
        const yOpts = ['quantity','unitPrice','totalAmount'];
        return `
        <div class="cfg-div"><i class="fas fa-database"></i> Data Settings</div>
        <div class="cfg-g2">
            <div class="wfg">
                <label>X-Axis (Group By)</label>
                <select id="wc_x" class="form-control">
                    ${xOpts.map(o=>`<option value="${o}" ${cfg.xAxis===o?'selected':''}>${fLabel(o)}</option>`).join('')}
                </select>
            </div>
            <div class="wfg">
                <label>Y-Axis (Value)</label>
                <select id="wc_y" class="form-control">
                    ${yOpts.map(o=>`<option value="${o}" ${cfg.yAxis===o?'selected':''}>${fLabel(o)}</option>`).join('')}
                </select>
            </div>
        </div>
        <div class="cfg-div"><i class="fas fa-palette"></i> Styling</div>
        <div class="cfg-g2">
            <div class="wfg">
                <label>Chart Color</label>
                <input type="color" id="wc_color" class="form-control" value="${cfg.color||'#4f8ef7'}" style="height:40px;padding:4px 8px;cursor:pointer;">
            </div>
            <div class="wfg">
                <label>Show Labels</label>
                <select id="wc_lbls" class="form-control">
                    <option value="false" ${!cfg.showLabels?'selected':''}>No</option>
                    <option value="true"  ${cfg.showLabels ?'selected':''}>Yes</option>
                </select>
            </div>
        </div>`;
    }

    function pieFields(cfg) {
        const flds = ['product','quantity','unitPrice','totalAmount','status','createdBy'];
        return `
        <div class="cfg-div"><i class="fas fa-database"></i> Data Settings</div>
        <div class="wfg">
            <label>Group By Field</label>
            <select id="wc_df" class="form-control">
                ${flds.map(f=>`<option value="${f}" ${cfg.dataField===f?'selected':''}>${fLabel(f)}</option>`).join('')}
            </select>
        </div>
        <div class="wfg">
            <label>Show Legend</label>
            <select id="wc_leg" class="form-control">
                <option value="true"  ${cfg.showLegend!==false?'selected':''}>Yes</option>
                <option value="false" ${cfg.showLegend===false?'selected':''}>No</option>
            </select>
        </div>`;
    }

    function tableFields(cfg) {
        const allC = ['id','firstName','lastName','email','phone','address',
                      'createdAt','product','quantity','unitPrice','totalAmount','status','createdBy'];
        const sel  = cfg.columns || ['firstName','product','totalAmount','status'];
        return `
        <div class="cfg-div"><i class="fas fa-columns"></i> Columns</div>
        <div class="wfg">
            <label>Select columns (hold Ctrl/Cmd for multiple)</label>
            <select id="wc_cols" class="form-control" multiple style="height:150px;">
                ${allC.map(c=>`<option value="${c}" ${sel.includes(c)?'selected':''}>${fLabel(c)}</option>`).join('')}
            </select>
        </div>
        <div class="cfg-g2">
            <div class="wfg">
                <label>Rows per page</label>
                <select id="wc_ps" class="form-control">
                    ${[5,10,15,20].map(v=>`<option value="${v}" ${(cfg.pageSize||5)==v?'selected':''}>${v}</option>`).join('')}
                </select>
            </div>
        </div>`;
    }

    /* ── APPLY CONFIG ────────────────────────────────────── */
    function applyWidgetConfig() {
        const tid = window._cfgTid;
        const w   = pending.find(p => String(p._tid) === String(tid));
        if (!w) { closeModal('widgetModal'); return; }

        const g = id => document.getElementById(id)?.value ?? '';

        const cfg = {
            title:       g('wc_title') || defTitle(w.widgetType),
            description: g('wc_desc'),
            width:       parseInt(g('wc_w'))  || 4,
            height:      parseInt(g('wc_h'))  || 3,
        };

        // KPI fields
        if (document.getElementById('wc_metric')) {
            cfg.metric      = g('wc_metric');
            cfg.aggregation = g('wc_agg');
            cfg.format      = g('wc_fmt');
            cfg.decimals    = parseInt(g('wc_dec')) || 0;
        }
        // Chart fields
        if (document.getElementById('wc_x')) {
            cfg.xAxis      = g('wc_x');
            cfg.yAxis      = g('wc_y');
            cfg.color      = g('wc_color');
            cfg.showLabels = g('wc_lbls') === 'true';
        }
        // Pie fields
        if (document.getElementById('wc_df')) {
            cfg.dataField  = g('wc_df');
            cfg.showLegend = g('wc_leg') !== 'false';
        }
        // Table fields
        if (document.getElementById('wc_cols')) {
            const selEl  = document.getElementById('wc_cols');
            cfg.columns  = Array.from(selEl.selectedOptions).map(o => o.value);
            cfg.pageSize = parseInt(g('wc_ps')) || 5;
        }

        w.cfg    = cfg;
        w.title  = cfg.title;
        w.width  = cfg.width;
        w.height = cfg.height;

        // Update label in grid
        const lbl = document.querySelector(`.grid-stack-item[data-tid="${tid}"] .wt-lbl`);
        if (lbl) lbl.textContent = cfg.title;

        // Resize grid item
        const gel = document.querySelector(`.grid-stack-item[data-tid="${tid}"]`);
        if (gel && grid) grid.update(gel, { w: cfg.width, h: cfg.height });

        closeModal('widgetModal');
        Toast.success('Configured', `"${cfg.title}" is ready.`);
    }

    /* ── SAVE LAYOUT TO BACKEND ──────────────────────────── */
    async function saveLayout() {
        if (!grid) { Toast.error('Error', 'Grid not ready.'); return; }
        if (pending.length === 0) { Toast.warning('Empty', 'Add at least one widget first.'); return; }

        try {
            Toast.info('Saving…', 'Saving widgets to server.');

            for (const w of pending) {
                const payload = {
                    widgetType:        w.widgetType,
                    title:             w.title || defTitle(w.widgetType),
                    configurationJson: JSON.stringify(w.cfg || {}),
                    width:             w.cfg?.width  || w.width  || 4,
                    height:            w.cfg?.height || w.height || 3,
                };
                let saved;
                if (w.id) {
                    saved = await API.updateWidget(w.id, payload);
                } else {
                    saved = await API.createWidget(payload);
                }
                w.id   = saved.id;
                w._tid = String(saved.id);

                // Update data-tid on the DOM element
                const el = document.querySelector(`.grid-stack-item[data-tid="${w._tid}"]`);
                if (!el) {
                    // find by old new_ tid — update it
                    const allItems = document.querySelectorAll('.grid-stack-item[data-tid]');
                    allItems.forEach(item => {
                        if (item.dataset.tid === w._tid) item.dataset.tid = String(saved.id);
                    });
                }
            }

            // Build layout JSON from grid positions
            const items  = grid.getGridItems();
            const layout = items.map(el => {
                const node = el.gridstackNode;
                const tid  = el.dataset.tid;
                const pw   = pending.find(p => String(p._tid) === String(tid) || String(p.id) === String(tid));
                return {
                    widgetId: pw?.id || tid,
                    type:     pw?.widgetType,
                    x: node.x, y: node.y, w: node.w, h: node.h
                };
            });

            await API.saveLayout(JSON.stringify(layout));
            Toast.success('Layout Saved!', 'Dashboard updated successfully.');
            await DashboardPage.load();
        } catch (e) {
            Toast.error('Save Failed', e.message);
        }
    }

    /* ── CLEAR ALL ───────────────────────────────────────── */
    function clearCanvas() {
        showConfirm('Remove all widgets from the canvas? This will also delete them from the server.', async () => {
            try {
                for (const w of pending) {
                    if (w.id) await API.deleteWidget(w.id).catch(() => {});
                }
                pending = [];
                if (grid) grid.removeAll();
                toggleEmpty();
                Toast.info('Cleared', 'Canvas cleared.');
            } catch (e) {
                Toast.error('Error', e.message);
            }
        });
    }

    /* ── HELPERS ─────────────────────────────────────────── */
    function toggleEmpty() {
        const el = document.getElementById('canvasEmpty');
        if (el) el.classList.toggle('hidden', pending.length > 0);
    }

    /* ── PUBLIC API ──────────────────────────────────────── */
    return {
        init,
        editW,
        removeW,
        applyWidgetConfig,
        saveLayout,
        clearCanvas,
        // expose addNewWidget so global onCanvasDrop can call it
        addNewWidget
    };

})();

/* =========================================================
   GLOBAL HANDLERS — wired to inline HTML attributes
   ========================================================= */

window.ConfigurePage = ConfigurePage;

/* Palette drag start — store type in dataTransfer AND window fallback */
function onPaletteDrag(e) {
    const type = e.currentTarget.dataset.type;
    window._nbDragType = type;
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('text/plain', type);
}

/* Canvas dragover — must preventDefault to allow drop */
function onCanvasDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
}

/* Canvas drop — THIS is the fixed function */
function onCanvasDrop(e) {
    e.preventDefault();
    e.stopPropagation();

    // Get type from dataTransfer first, fallback to window variable
    const type = e.dataTransfer.getData('text/plain') || window._nbDragType;

    if (!type) {
        Toast.warning('Drop Failed', 'Could not detect widget type. Try dragging again.');
        return;
    }

    // Call the internal addNewWidget (now exposed in public API)
    ConfigurePage.addNewWidget(type);
    window._nbDragType = null;
}

function applyWidgetConfig() { ConfigurePage.applyWidgetConfig(); }
function saveLayout()        { ConfigurePage.saveLayout(); }
function clearCanvas()       { ConfigurePage.clearCanvas(); }

function onMetricChange(val) {
    const numericFields = ['totalAmount', 'unitPrice', 'quantity'];
    const sel = document.getElementById('wc_agg');
    if (!sel) return;
    Array.from(sel.options).forEach(opt => {
        opt.disabled = (!numericFields.includes(val) && opt.value !== 'count');
    });
    if (!numericFields.includes(val)) sel.value = 'count';
}

/* ── Fix dragleave firing on child elements ──────────────── */
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('configureCanvas');
    if (!canvas) return;

    canvas.addEventListener('dragenter', (e) => {
        e.preventDefault();
        canvas.classList.add('drag-over');
    });

    canvas.addEventListener('dragleave', (e) => {
        // Only remove highlight if leaving the canvas itself (not a child)
        if (!canvas.contains(e.relatedTarget)) {
            canvas.classList.remove('drag-over');
        }
    });

    canvas.addEventListener('drop', () => {
        canvas.classList.remove('drag-over');
    });
});
