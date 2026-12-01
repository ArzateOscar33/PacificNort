/* OPP.03.7 R1: mejoras semánticas y teclado locales, sin nuevas peticiones. */
(function(w,d){
  'use strict';
  const labels={
    operaciones_partida_filtroXDock:'Bodega',operaciones_partida_buscar:'Buscar por factura o proveedor',
    operaciones_partida_fechaInicio:'Recibido desde',operaciones_partida_fechaFin:'Recibido hasta',
    operaciones_partida_bodega:'Bodega',operaciones_partida_cliente:'Cliente',operaciones_partida_revision_select:'Estatus',
    operaciones_partida_pallets_inv:'Pallets (Factura)',operaciones_partida_factura:'Número de factura',
    operaciones_partida_proveedor:'Proveedor',operaciones_partida_fechaRecibido:'Fecha de recibido',operaciones_partida_notas:'Notas',
    partidas_transito_filtroEstatus:'Estatus',partidas_transito_imagenes:'Evidencias fotográficas',
    partidas_docs_facturaInput:'Factura',partidas_docs_buscar:'Buscar documentos',partidas_docs_tipoDoc:'Tipo de documento',
    partidas_docs_notas:'Notas / Descripción',partidas_docs_inputFiles:'Archivo(s)',pf_buscar:'Buscar productos'
  };
  const tables={operaciones_partida_TablaFacturasExportar:'Facturas',pf_tablaExportar:'Productos de factura',partidas_transito_tablaEnvios:'Envíos por ferro o caja',tablaEventosOpPartida:'Eventos de operaciones por partida',partidas_docs_tabla:'Documentos de facturas'};
  const actions={btnVerProductosFactura:'Ver productos',btnEditarFactura:'Editar encabezado de factura',btnEliminarFactura:'Eliminar factura',pf_btnFotos:'Ver o subir fotos del producto',pf_btnEditar:'Editar producto',pf_btnEliminar:'Eliminar producto',pf_btnEliminarFila:'Quitar fila de producto',partidas_docs_btnPreview:'Previsualizar documento',partidas_docs_btnDescargar:'Descargar documento',partidas_docs_btnEliminar:'Eliminar documento','partidas-transito-btn-eliminar-detalle':'Quitar producto del envío',partidas_transito_preview_remove:'Quitar imagen de evidencia'};
  const metaIds=['operaciones_partida_metaResumen','partidas_transito_metaResumen','evOpPartidaMetaResumen','pf_meta'];
  const pagIds=['operaciones_partida_paginacion','partidas_transito_paginacion','evOpPartidaPaginacion'];
  function boot(){
    const root=d.getElementById('opp-module-root');if(!root||root.dataset.oppA11yReady==='true')return;
    root.dataset.oppA11yReady='true';
    function named(el){return el.hasAttribute('aria-label')||el.hasAttribute('aria-labelledby');}
    function setName(el,name){if(name&&!named(el))el.setAttribute('aria-label',name);}
    function each(scope,selector,fn){if(scope.matches?.(selector))fn(scope);scope.querySelectorAll(selector).forEach(fn);}
    function enhance(scope){
      each(scope,'input:not([type="hidden"]),select,textarea',el=>{
        const name=labels[el.id];
        if(name){
          // Asociar etiquetas existentes solo dentro del mismo grupo de captura.
          const parent=el.parentElement;
          const label=Array.from(parent?.querySelectorAll(':scope > label')||[]).find(l=>l.textContent.trim()===name&&(!l.htmlFor||l.htmlFor===el.id||l.htmlFor==='partidas_transito_Estatus'));
          if(label)label.htmlFor=el.id;
          if(!el.labels?.length)setName(el,name);
        }
        if(el.classList.contains('fotoInput'))setName(el,'Subir foto '+(el.dataset.orden||''));
        if(el.classList.contains('partidas-transito-input-cajas'))setName(el,'Cajas a enviar');
        const cell=el.closest('td'),table=cell?.closest('table');
        if(cell&&table&&!el.labels?.length){
          if(el.classList.contains('evfer-date-input'))setName(el,'Fecha de '+(cell.dataset.eventoNombre||'evento'));
          else if(table.id==='pf_tablaExportar'||table.id==='partidas_transito_tablaEnvios'||cell.closest('#partidas_transito_tbodyDetalleSeleccion')){
            const header=table.tHead?.rows[0]?.cells[cell.cellIndex];setName(el,header?.textContent.trim());
          }
        }
      });
      each(scope,'button,a',el=>{
        if(named(el)||el.textContent.trim())return;
        const key=Object.keys(actions).find(k=>el.classList.contains(k));
        setName(el,(key&&actions[key])||(el.id==='partidas_transito_btnRefrescar'?'Refrescar envíos':el.getAttribute('title')));
      });
      each(scope,'button.partidas_transito_preview_remove',el=>setName(el,'Quitar imagen de evidencia'));
      each(scope,'table',el=>{if(tables[el.id])setName(el,tables[el.id]);});
      each(scope,'thead th',el=>{if(!el.hasAttribute('scope'))el.setAttribute('scope','col');});
      each(scope,'.modal[id]',el=>{
        const title=el.querySelector('.modal-title');if(!title||named(el))return;
        if(!title.id)title.id=el.id+'-opp-title';el.setAttribute('aria-labelledby',title.id);
      });
      each(scope,'#modalFotosProducto label.btn',el=>{
        const file=el.querySelector('input[type="file"]');if(!file)return;
        el.setAttribute('role','button');el.tabIndex=0;setName(el,'Subir foto '+(file.dataset.orden||''));
      });
      each(scope,'img.partidas-transito-preview-click',el=>{
        el.setAttribute('role','button');el.tabIndex=0;setName(el,'Ampliar '+(el.alt||'imagen de evidencia'));
      });
      each(scope,'#partidas_docs_previewWrap iframe',el=>{if(!el.title)el.title='Vista previa del documento PDF';});
      // Estados de paginación: mantener las acciones existentes, sin alterar href ni clases.
      each(scope,'.pagination a.page-link',el=>{
        if(!pagIds.includes(el.closest('ul')?.id))return;
        const item=el.closest('li');const text=el.textContent.trim();
        if(item?.classList.contains('active'))el.setAttribute('aria-current','page');
        if(item?.classList.contains('disabled')){el.setAttribute('aria-disabled','true');el.tabIndex=-1;}
        if(/^\d+$/.test(text))setName(el,'Página '+text);
        else if(['«','‹','←','Anterior'].includes(text))setName(el,'Página anterior');
        else if(['»','›','→','Siguiente'].includes(text))setName(el,'Página siguiente');
      });
      each(scope,metaIds.map(x=>'#'+x).join(','),el=>{if(!el.hasAttribute('aria-live'))el.setAttribute('aria-live','polite');el.setAttribute('aria-atomic','true');});
    }
    enhance(root);
    // Solo procesar elementos nuevos; los cambios ARIA no disparan el observador.
    new MutationObserver(records=>{
      const added=new Set();for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1)added.add(n);
      for(const n of added)if(root.contains(n))enhance(n);
    }).observe(root,{childList:true,subtree:true});
    root.addEventListener('keydown',e=>{
      if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||!['Enter',' ','Spacebar'].includes(e.key))return;
      const el=e.target;
      if(el.matches('img.partidas-transito-preview-click')){e.preventDefault();el.click();}
      else if(el.matches('#modalFotosProducto label.btn')){
        const file=el.querySelector('input[type="file"]');if(file&&!file.disabled){e.preventDefault();file.click();}
      }
    });
  }
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window,document);
