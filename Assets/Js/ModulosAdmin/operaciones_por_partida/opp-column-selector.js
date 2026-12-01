/* OPP.03.3 R1: preferencias visuales por tabla. No modifica datos ni exportadores. */
(function(w,d){
  'use strict';
  const configs=[
    {id:'operaciones_partida_TablaFacturasExportar',keys:['id','bodega','estatus','factura','cliente','pallets','proveedor','recibido','productos','cajas','enviadas','restantes','acciones'],required:['factura','acciones'],compact:['id','estatus','factura','acciones']},
    {id:'partidas_transito_tablaEnvios',keys:['ferro','cliente','transportista','fecha','destino','estatus','facturas','productos','cajas','notas','acciones'],required:['ferro','acciones'],compact:['ferro','estatus','facturas','acciones']},
    {id:'tablaEventosOpPartida',keys:['operacion','factura','cliente','destino','transportista','ferro'],required:['factura','ferro'],compact:['factura','ferro'],dynamic:true},
    {id:'partidas_docs_tabla',keys:['archivo','tipo','subido','notas','acciones'],required:['archivo','acciones'],compact:['archivo','tipo','acciones']}
  ];
  const mounted=new WeakSet();
  const storagePrefix='pn.opp.columns.v1:'+w.location.pathname.replace(/\/+$/,'').toLowerCase()+':';
  function read(key){try{const v=JSON.parse(w.localStorage.getItem(key)||'[]');return new Set(Array.isArray(v)?v.filter(x=>typeof x==='string'):[]);}catch(_){return new Set();}}
  function mount(table,c){
    if(mounted.has(table))return;
    const scroll=table.parentElement, head=table.tHead;
    if(!scroll||!head||!table.tBodies.length)return;
    function columns(){
      const cells=Array.from(head.rows[0]?.cells||[]);
      if(cells.length<c.keys.length||(!c.dynamic&&cells.length!==c.keys.length))return [];
      const cols=cells.map((cell,i)=>({cell,key:i<c.keys.length?c.keys[i]:'evt:'+cell.getAttribute('data-evt-id'),label:cell.textContent.trim().replace(/\s+/g,' ')}));
      if(cols.some((x,i)=>i>=c.keys.length&&!/^evt:[1-9]\d*$/.test(x.key))||new Set(cols.map(x=>x.key)).size!==cols.length)return [];
      return cols;
    }
    let cols=columns();if(!cols.length)return;
    mounted.add(table);
    const key=storagePrefix+c.id, hidden=read(key), locked=new Set(c.required), originalSpans=new WeakMap();
    locked.forEach(k=>hidden.delete(k));
    const bar=d.createElement('div');bar.className='opp-columns';
    const button=d.createElement('button');button.type='button';button.className='btn btn-outline-secondary btn-sm opp-columns-toggle';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls',c.id+'-column-options');
    const panel=d.createElement('div');panel.id=c.id+'-column-options';panel.className='opp-columns-panel';panel.hidden=true;panel.setAttribute('role','group');panel.setAttribute('aria-label','Columnas de '+c.id);
    const note=d.createElement('p');note.className='opp-columns-note';note.textContent='La selección solo cambia la vista. Las exportaciones conservan sus reglas originales.';
    const actions=d.createElement('div');actions.className='opp-columns-actions';
    const compact=d.createElement('button'), all=d.createElement('button');
    for(const b of [compact,all]){b.type='button';b.className='btn btn-outline-secondary btn-sm';actions.appendChild(b);}
    compact.textContent='Vista compacta';all.textContent='Mostrar todas';
    const choices=d.createElement('div');choices.className='opp-columns-choices';
    const status=d.createElement('p');status.className='opp-columns-note';status.setAttribute('role','status');status.hidden=true;
    panel.append(actions,choices,note,status);bar.append(button,panel);scroll.before(bar);
    function visibleCount(){return cols.filter(x=>!hidden.has(x.key)).length;}
    function updateButton(){button.textContent='Columnas ('+visibleCount()+'/'+cols.length+')';}
    function mark(cell,key){cell.classList.toggle('opp-col-hidden',hidden.has(key));}
    function applyRow(row){
      const cells=Array.from(row.cells);if(cells.length===1&&cells[0].colSpan>1){
        const cell=cells[0];if(!originalSpans.has(cell))originalSpans.set(cell,cell.colSpan);
        if(originalSpans.get(cell)===cols.length)cell.colSpan=Math.max(1,visibleCount());return;
      }
      if(cells.length!==cols.length||cells.some(x=>x.colSpan!==1))return;
      cells.forEach((cell,i)=>mark(cell,cols[i].key));
    }
    function apply(){cols.forEach(x=>mark(x.cell,x.key));for(const body of table.tBodies)for(const row of body.rows)applyRow(row);updateButton();}
    function save(){try{w.localStorage.setItem(key,JSON.stringify([...hidden]));}catch(_){status.textContent='Preferencias conservadas únicamente durante esta visita.';status.hidden=false;}}
    function change(next){
      // No ocultar una celda mientras su editor está activo o un guardado en curso.
      if(c.dynamic&&[...next].some(k=>!hidden.has(k))&&table.querySelector('.evfer-date-input,.evfer-saving')){status.textContent='Termina de editar o guardar la fecha antes de ocultar columnas.';status.hidden=false;syncChecks();return;}
      status.hidden=true;hidden.clear();next.forEach(k=>{if(!locked.has(k))hidden.add(k);});apply();syncChecks();save();
    }
    function syncChecks(){for(const cb of choices.querySelectorAll('input'))cb.checked=!hidden.has(cb.value);}
    function renderChoices(){
      choices.replaceChildren();
      for(const col of cols){const label=d.createElement('label'),cb=d.createElement('input'),span=d.createElement('span');cb.type='checkbox';cb.value=col.key;cb.checked=!hidden.has(col.key);cb.disabled=locked.has(col.key);span.textContent=(col.label||col.key)+(cb.disabled?' (fija)':'');label.append(cb,span);choices.appendChild(label);
        cb.addEventListener('change',()=>{const next=new Set(hidden);if(cb.checked)next.delete(col.key);else next.add(col.key);change(next);});}
    }
    compact.addEventListener('click',()=>{const keep=new Set([...c.compact,...c.required]);const next=new Set(hidden);for(const col of cols){if(keep.has(col.key)||(c.dynamic&&col.key.startsWith('evt:')))next.delete(col.key);else next.add(col.key);}change(next);});
    all.addEventListener('click',()=>change(new Set()));
    button.addEventListener('click',()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));});
    bar.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.stopPropagation();panel.hidden=true;button.setAttribute('aria-expanded','false');button.focus();}});
    renderChoices();apply();
    // Sólo observar filas/cabeceras directas, no inputs ni cambios de atributos.
    const rowObserver=new MutationObserver(records=>{for(const record of records)for(const n of record.addedNodes)if(n.nodeType===1&&n.tagName==='TR')applyRow(n);});
    function observeBodies(){rowObserver.disconnect();for(const body of table.tBodies)rowObserver.observe(body,{childList:true});}
    observeBodies();
    function refreshHead(){const updated=columns();if(!updated.length)return;cols=updated;renderChoices();apply();}
    const headObserver=new MutationObserver(refreshHead);headObserver.observe(head,{childList:true,subtree:true});
    new MutationObserver(()=>{observeBodies();refreshHead();}).observe(table,{childList:true});
  }
  function boot(){const root=d.getElementById('opp-module-root');if(!root)return;
    const run=()=>{for(const c of configs){const table=root.querySelector('#'+c.id);if(table)mount(table,c);}};
    run();for(const n of ['envios','eventos','documentos']){const host=root.querySelector('[data-opp-'+n+'-content]');if(host)new MutationObserver(run).observe(host,{childList:true});}
  }
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window,document);
