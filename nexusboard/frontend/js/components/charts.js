const Charts = (() => {
    const inst={};
    const PAL=['#4f8ef7','#a855f7','#22c55e','#f59e0b','#06b6d4','#ef4444','#f97316','#8b5cf6','#ec4899','#14b8a6'];
    function isDark(){ return document.documentElement.getAttribute('data-theme')==='dark'; }
    function grid()  { return isDark()?'rgba(255,255,255,0.05)':'rgba(0,0,0,0.06)'; }
    function textC() { return isDark()?'#8892a4':'#4d5568'; }
    function defaults() { Chart.defaults.color=textC(); Chart.defaults.borderColor=grid(); Chart.defaults.font.family="'DM Sans',sans-serif"; Chart.defaults.font.size=11; }
    function destroy(id){ if(inst[id]){ inst[id].destroy(); delete inst[id]; } }
    const TT={backgroundColor:'rgba(19,25,40,0.95)',titleColor:'#dde3f0',bodyColor:'#8892a4',borderColor:'rgba(255,255,255,0.07)',borderWidth:1,padding:10,cornerRadius:8};

    function bar(id,labels,data,label,color='#4f8ef7') {
        defaults(); destroy(id);
        const ctx=document.getElementById(id)?.getContext('2d'); if(!ctx) return;
        inst[id]=new Chart(ctx,{type:'bar',data:{labels,datasets:[{label,data,backgroundColor:color+'cc',borderColor:color,borderWidth:2,borderRadius:6,borderSkipped:false}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:TT},scales:{x:{grid:{display:false},ticks:{maxRotation:30}},y:{beginAtZero:true,grid:{color:grid()}}},animation:{duration:600}}});
    }
    function line(id,labels,data,label,color='#4f8ef7') {
        defaults(); destroy(id);
        const ctx=document.getElementById(id)?.getContext('2d'); if(!ctx) return;
        inst[id]=new Chart(ctx,{type:'line',data:{labels,datasets:[{label,data,borderColor:color,backgroundColor:color+'22',pointBackgroundColor:color,pointRadius:4,fill:false,tension:0.4,borderWidth:2}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:TT},scales:{x:{grid:{display:false}},y:{beginAtZero:true,grid:{color:grid()}}},animation:{duration:600}}});
    }
    function area(id,labels,data,label,color='#4f8ef7') {
        defaults(); destroy(id);
        const ctx=document.getElementById(id)?.getContext('2d'); if(!ctx) return;
        const g=ctx.createLinearGradient(0,0,0,300); g.addColorStop(0,color+'55'); g.addColorStop(1,color+'00');
        inst[id]=new Chart(ctx,{type:'line',data:{labels,datasets:[{label,data,borderColor:color,backgroundColor:g,pointBackgroundColor:color,pointRadius:4,fill:true,tension:0.4,borderWidth:2}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:TT},scales:{x:{grid:{display:false}},y:{beginAtZero:true,grid:{color:grid()}}},animation:{duration:600}}});
    }
    function pie(id,labels,data,showLegend=true) {
        defaults(); destroy(id);
        const ctx=document.getElementById(id)?.getContext('2d'); if(!ctx) return;
        inst[id]=new Chart(ctx,{type:'pie',data:{labels,datasets:[{data,backgroundColor:PAL.slice(0,labels.length).map(c=>c+'cc'),borderColor:PAL.slice(0,labels.length),borderWidth:2,hoverOffset:6}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:showLegend,position:'bottom',labels:{padding:14,usePointStyle:true,pointStyleWidth:8}},tooltip:TT},animation:{duration:700}}});
    }
    function updateTheme() {
        defaults();
        Object.values(inst).forEach(c=>{ try{ if(c.options.scales?.y) c.options.scales.y.grid.color=grid(); c.update(); }catch{} });
    }
    return { bar, line, area, pie, destroy, updateTheme };
})();
