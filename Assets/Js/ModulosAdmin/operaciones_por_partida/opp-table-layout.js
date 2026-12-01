/* OPP.03.4 R1: navegación horizontal sin peticiones AJAX. */
(function(w,d){
 'use strict';
 const configs=[
 ['operaciones_partida_TablaFacturasExportar','Facturas','operaciones_partida_paginacion'],
 ['partidas_transito_tablaEnvios','Envíos','partidas_transito_paginacion'],
 ['tablaEventosOpPartida','Eventos','evOpPartidaPaginacion'],
 ['partidas_docs_tabla','Documentos',null]
 ];
 function boot(){
  const root=d.getElementById('opp-module-root');if(!root)return;
  const states=new Map();
  function mount(table,c){
   if(states.has(table))return;
   const scroll=table.parentElement,bar=scroll?.previousElementSibling;
   if(!scroll||!bar?.classList.contains('opp-columns')||!bar.querySelector('.opp-columns-toggle'))return;
   scroll.classList.add('opp-table-scroll');bar.classList.add('opp-table-toolbar');
   if(!scroll.id)scroll.id=table.id+'-scroll';
   if(!scroll.hasAttribute('tabindex'))scroll.tabIndex=0;
   if(!scroll.hasAttribute('role'))scroll.setAttribute('role','region');
   if(!scroll.hasAttribute('aria-label'))scroll.setAttribute('aria-label','Tabla de '+c[1]+', desplazamiento horizontal');
   // Sacar únicamente el pie original de Facturas del área desplazable; conserva sus nodos y eventos.
   if(c[2]){
    const nav=root.querySelector('#'+c[2])?.closest('nav');
    if(nav){
     if(c[1]==='Facturas'&&nav.parentElement?.parentElement===scroll){const footer=nav.parentElement;footer.classList.add('opp-table-footer');scroll.after(footer);}
     else if(c[1]==='Eventos'&&nav.parentElement)nav.parentElement.classList.add('opp-table-footer');
     else if(c[1]==='Envíos')nav.parentElement?.parentElement?.classList.add('opp-table-footer');
    }
   }
   const tools=d.createElement('div');tools.className='opp-scroll-tools';tools.hidden=true;
   tools.setAttribute('role','group');tools.setAttribute('aria-label','Desplazamiento horizontal de '+c[1]);
   const left=d.createElement('button'),right=d.createElement('button'),pos=d.createElement('span');
   for(const [btn,label,glyph] of [[left,'Desplazar a la izquierda','←'],[right,'Desplazar a la derecha','→']]){btn.type='button';btn.className='btn btn-outline-secondary btn-sm';btn.setAttribute('aria-label',label);btn.setAttribute('aria-controls',scroll.id);btn.textContent=glyph;}
   pos.className='opp-scroll-position';pos.setAttribute('aria-hidden','true');tools.append(left,pos,right);bar.querySelector('.opp-columns-toggle').after(tools);
   let frame=0;
   function update(){frame=0;const width=scroll.clientWidth,max=Math.max(0,scroll.scrollWidth-width),x=Math.max(0,scroll.scrollLeft);tools.hidden=!width||max<=2;left.disabled=x<=2;right.disabled=x>=max-2;pos.textContent=max>2?Math.round(Math.min(1,x/max)*100)+'%':'0%';}
   function schedule(){if(!frame)frame=w.requestAnimationFrame(update);}
   function step(dir){scroll.scrollBy({left:dir*Math.max(80,Math.floor(scroll.clientWidth*.8)),behavior:'auto'});schedule();}
   left.addEventListener('click',()=>step(-1));right.addEventListener('click',()=>step(1));scroll.addEventListener('scroll',schedule,{passive:true});
   const ro=typeof w.ResizeObserver==='function'?new w.ResizeObserver(schedule):null;ro?.observe(scroll);ro?.observe(table);
   // Las filas y cabeceras pueden reconstruirse por AJAX; no observar cambios de texto/inputs.
   const mo=new MutationObserver(schedule);mo.observe(table,{childList:true,subtree:true});
   states.set(table,{schedule,dispose(){ro?.disconnect();mo.disconnect();scroll.removeEventListener('scroll',schedule);if(frame)w.cancelAnimationFrame(frame);}});schedule();
  }
  function run(){for(const [table,state] of states)if(!root.contains(table)){state.dispose();states.delete(table);}for(const c of configs){const table=root.querySelector('#'+c[0]);if(table)mount(table,c);}for(const state of states.values())state.schedule();}
  run();for(const n of ['envios','eventos','documentos']){const host=root.querySelector('[data-opp-'+n+'-content]');if(host)new MutationObserver(run).observe(host,{childList:true});}
  root.addEventListener('shown.bs.tab',run);w.addEventListener('resize',run,{passive:true});
 }
 if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window,document);
