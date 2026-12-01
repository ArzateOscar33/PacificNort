/* OPP.03.2 R1: mejora progresiva de filtros secundarios. Sin consultas propias. */
(function (d) {
  'use strict';
  const configs = [
    {name:'envios', primary:'partidas_transito_filtroFactura', more:['partidas_transito_filtroFerro','partidas_transito_filtroTransportista','partidas_transito_filtroEstatus'], tools:['partidas_transito_perPage','partidas_transito_btnRefrescar']},
    {name:'eventos', primary:'eventosOpPartidaFiltroFactura', more:['eventosOpPartidaFiltroFerro','eventosOpPartidaFiltroTransportista','eventosOpPartidaFiltroDestino'], tools:['btnExportarExcelEventosLogisticosOpPartida','evOpPartidaPerPage']},
    {name:'documentos', primary:'partidas_docs_facturaInput', more:['partidas_docs_buscar'], tools:[]}
  ];
  function enhance(host,c) {
    const get = id => host.querySelector('#'+id);
    const primary = get(c.primary), more = c.more.map(get), tools = c.tools.map(get);
    if (!primary || [...more,...tools].some(el=>!el)) return;
    const wrapper = primary.parentElement, group = wrapper.parentElement;
    if (!group || group.dataset.oppSecondaryReady === 'true') return;
    const card = group.closest('.card');
    const direct = [...more,...tools].map(el=>el.parentElement);
    if (!card || direct.some(el=>el.parentElement!==group) || new Set([wrapper,...direct]).size !== direct.length+1) return;
    const button=d.createElement('button');
    button.type='button'; button.className='btn btn-outline-secondary btn-sm opp-secondary-toggle';
    button.id='opp-'+c.name+'-filter-toggle';
    button.setAttribute('aria-expanded','false');
    button.setAttribute('aria-controls',more.map((el,i)=>{
      const box=el.parentElement; if(!box.id) box.id='opp-'+c.name+'-extra-'+i; return box.id;
    }).join(' '));
    wrapper.classList.add('opp-secondary-primary');
    more.forEach(el=>el.parentElement.classList.add('opp-secondary-extra'));
    tools.forEach((el,i)=>el.parentElement.classList.add('opp-secondary-tool','opp-secondary-tool-'+i));
    card.classList.add('opp-secondary-card');
    group.classList.add('opp-secondary-filters','opp-secondary-'+c.name);
    function update(){
      const count=more.filter(el=>String(el.value||'').trim()).length;
      const open=group.dataset.oppSecondaryOpen==='true';
      button.setAttribute('aria-expanded',String(open));
      button.textContent=(open?'Ocultar':'Filtros')+(count?' ('+count+')':'');
    }
    button.addEventListener('click',()=>{group.dataset.oppSecondaryOpen=String(group.dataset.oppSecondaryOpen!=='true');update();});
    group.addEventListener('input',update); group.addEventListener('change',update);
    wrapper.after(button); group.dataset.oppSecondaryOpen='false';group.dataset.oppSecondaryReady='true';update();
  }
  function boot(){
    const root=d.getElementById('opp-module-root');if(!root)return;
    for(const c of configs){
      const host=root.querySelector('[data-opp-'+c.name+'-content]');if(!host)continue;
      const run=()=>enhance(host,c);
      // El cargador inserta la vista como hijos directos. No observar filas ni modales.
      new MutationObserver(run).observe(host,{childList:true});run();
    }
  }
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(document);
