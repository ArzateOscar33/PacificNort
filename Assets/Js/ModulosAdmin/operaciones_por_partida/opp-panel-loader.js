/* OPP.02.4 R1 - fragmento autenticado de Registrar Envio. */
(function (w, d) {
  'use strict';
  const dir = new URL('.', d.currentScript.src);
  const pane = d.getElementById('registrar-envio');
  const nav = d.getElementById('operacionTabs');
  const tab = nav?.querySelector('[data-bs-target="#registrar-envio"]');
  const status = pane?.querySelector('[data-opp-envios-status]');
  const content = pane?.querySelector('[data-opp-envios-content]');
  if (!tab || !status || !content) return;
  let mounted = false, busy = false, done = false, fatal = false;
  const loaded = new Set();
  const scripts = [
    ['operaciones_partida_envios_catalogo.js', () => w.PNOPPEnviosCatalogoReady === true && typeof w.partidasTransitoListado?.recargar === 'function'],
    ['operaciones_partida_envios_registrar.js', () => w.PNOPPEnviosRegistroReady === true]
  ];
  function show(message, error) {
    status.className = 'alert ' + (error ? 'alert-warning' : 'alert-light') + ' mt-3';
    status.setAttribute('role', error ? 'alert' : 'status');
    status.textContent = message;
    if (error && !fatal) {
      const btn = d.createElement('button');
      btn.type = 'button'; btn.className = 'btn btn-sm btn-outline-secondary ms-2';
      btn.textContent = 'Reintentar'; btn.addEventListener('click', mount);
      status.appendChild(btn);
    }
  }
  async function fragment() {
    const url = new URL(w.location.href);
    url.hash = ''; url.searchParams.set('opp_panel', 'registrar-envio');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const r = await w.fetch(url.href, {credentials:'same-origin', cache:'no-store', redirect:'error', signal:controller.signal});
      if (!r.ok || r.headers.get('X-PN-OPP-Panel') !== 'registrar-envio' || !/^text\/html\b/i.test(r.headers.get('Content-Type') || '')) throw new Error('Respuesta de fragmento invalida');
      const template = d.createElement('template');
      template.innerHTML = await r.text();
      if (template.content.querySelector('script') || !template.content.querySelector('#partidas_transito_tablaEnvios') || !template.content.querySelector('#modalPartidasTransitoEnvio') || !template.content.querySelector('#partidas_transito_formEnvio')) throw new Error('Fragmento incompatible');
      content.appendChild(template.content); mounted = true;
    } finally { clearTimeout(timer); }
  }
  function load(name, ready) {
    if (loaded.has(name)) return Promise.resolve();
    return new Promise((resolve,reject) => {
      const s = d.createElement('script');
      s.src = new URL(name + '?v=opp041r1-4', dir).href;
      s.async = false;
      s.onerror = () => { s.remove(); reject(new Error('Error de descarga: '+name)); };
      s.onload = () => {
        if (!ready()) { fatal = true; reject(new Error('Inicializacion incompleta: '+name)); return; }
        loaded.add(name); resolve();
      };
      d.head.appendChild(s);
    });
  }
  async function mount() {
    if (busy || done || fatal || !pane.classList.contains('active')) return;
    busy = true; pane.setAttribute('aria-busy','true');
    show('Cargando Registrar Envío…', false);
    try {
      if (!mounted) await fragment();
      for (const [name,ready] of scripts) await load(name,ready);
      if (w.feather?.replace) w.feather.replace();
      content.hidden = false; content.removeAttribute('inert');
      status.remove(); done = true;
    } catch (err) {
      console.error('[OPP.02.4]',err);
      show(fatal ? 'Inicialización incompleta. Recarga el módulo para evitar eventos duplicados.' : 'No se pudo cargar Registrar Envío. Verifica la conexión y la sesión.',true);
    } finally { busy = false; pane.removeAttribute('aria-busy'); }
  }
  tab.addEventListener('shown.bs.tab', mount);
  if (pane.classList.contains('active')) mount();
})(window,document);

/* OPP.02.5 R1 - fragmento autenticado de Eventos. */
(function (w, d) {
  'use strict';
  const dir = new URL('.', d.currentScript.src);
  const pane = d.getElementById('eventos');
  const nav = d.getElementById('operacionTabs');
  const tab = nav?.querySelector('[data-bs-target="#eventos"]');
  const status = pane?.querySelector('[data-opp-eventos-status]');
  const content = pane?.querySelector('[data-opp-eventos-content]');
  if (!tab || !status || !content) return;
  let mounted = false, busy = false, done = false, fatal = false;
  const loaded = new Set();
  const scripts = [
    ['operaciones_partida_eventos_catalogo.js', () => w.PNOPPEventosReady === true && typeof w.refreshEventosOpPartida === 'function']
  ];
  function show(message, error) {
    status.className = 'alert ' + (error ? 'alert-warning' : 'alert-light') + ' mt-3';
    status.setAttribute('role', error ? 'alert' : 'status');
    status.textContent = message;
    if (error && !fatal) {
      const btn = d.createElement('button');
      btn.type = 'button'; btn.className = 'btn btn-sm btn-outline-secondary ms-2';
      btn.textContent = 'Reintentar'; btn.addEventListener('click', mount);
      status.appendChild(btn);
    }
  }
  async function fragment() {
    const url = new URL(w.location.href);
    url.hash = ''; url.searchParams.set('opp_panel', 'eventos');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const r = await w.fetch(url.href, {credentials:'same-origin', cache:'no-store', redirect:'error', signal:controller.signal});
      if (!r.ok || r.headers.get('X-PN-OPP-Panel') !== 'eventos' || !/^text\/html\b/i.test(r.headers.get('Content-Type') || '')) throw new Error('Respuesta de fragmento invalida');
      const template = d.createElement('template');
      template.innerHTML = await r.text();
      if (template.content.querySelector('script') || !template.content.querySelector('#tablaEventosOpPartida') || !template.content.querySelector('#theadEventosOpPartida') || !template.content.querySelector('#btnExportarExcelEventosLogisticosOpPartida') || !template.content.querySelector('#tbodyEventosOpPartida')) throw new Error('Fragmento incompatible');
      content.appendChild(template.content); mounted = true;
    } finally { clearTimeout(timer); }
  }
  function load(name, ready) {
    if (loaded.has(name)) return Promise.resolve();
    return new Promise((resolve,reject) => {
      const s = d.createElement('script');
      s.src = new URL(name + '?v=opp033r1-5', dir).href;
      s.async = false;
      s.onerror = () => { s.remove(); reject(new Error('Error de descarga: '+name)); };
      s.onload = () => {
        if (!ready()) { fatal = true; reject(new Error('Inicializacion incompleta: '+name)); return; }
        loaded.add(name); resolve();
      };
      d.head.appendChild(s);
    });
  }
  async function mount() {
    if (busy || done || fatal || !pane.classList.contains('active')) return;
    busy = true; pane.setAttribute('aria-busy','true');
    show('Cargando Eventos…', false);
    try {
      if (!mounted) await fragment();
      for (const [name,ready] of scripts) await load(name,ready);
      if (w.feather?.replace) w.feather.replace();
      content.hidden = false; content.removeAttribute('inert');
      status.remove(); done = true;
    } catch (err) {
      console.error('[OPP.02.5]',err);
      show(fatal ? 'Inicialización incompleta. Recarga el módulo para evitar eventos duplicados.' : 'No se pudo cargar Eventos. Verifica la conexión y la sesión.',true);
    } finally { busy = false; pane.removeAttribute('aria-busy'); }
  }
  tab.addEventListener('shown.bs.tab', mount);
  if (pane.classList.contains('active')) mount();
})(window,document);

/* OPP.02.6 R1 - fragmento autenticado de Documentos. */
(function (w, d) {
  'use strict';
  const dir = new URL('.', d.currentScript.src);
  const pane = d.getElementById('documentos');
  const nav = d.getElementById('operacionTabs');
  const tab = nav?.querySelector('[data-bs-target="#documentos"]');
  const status = pane?.querySelector('[data-opp-documentos-status]');
  const content = pane?.querySelector('[data-opp-documentos-content]');
  if (!tab || !status || !content) return;
  let mounted = false, busy = false, done = false, fatal = false;
  const loaded = new Set();
  const scripts = [
    ['operaciones_partida_documentos_catalogo.js', () => w.PNOPPDocumentosCatalogoReady === true && typeof w.partidasDocsCatalogoRefrescar === 'function'],
    ['operaciones_partida_documentos_registrar.js', () => w.PNOPPDocumentosRegistroReady === true]
  ];
  function show(message, error) {
    status.className = 'alert ' + (error ? 'alert-warning' : 'alert-light') + ' mt-3';
    status.setAttribute('role', error ? 'alert' : 'status');
    status.textContent = message;
    if (error && !fatal) {
      const btn = d.createElement('button');
      btn.type = 'button'; btn.className = 'btn btn-sm btn-outline-secondary ms-2';
      btn.textContent = 'Reintentar'; btn.addEventListener('click', mount);
      status.appendChild(btn);
    }
  }
  async function fragment() {
    const url = new URL(w.location.href);
    url.hash = ''; url.searchParams.set('opp_panel', 'documentos');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const r = await w.fetch(url.href, {credentials:'same-origin', cache:'no-store', redirect:'error', signal:controller.signal});
      if (!r.ok || r.headers.get('X-PN-OPP-Panel') !== 'documentos' || !/^text\/html\b/i.test(r.headers.get('Content-Type') || '')) throw new Error('Respuesta de fragmento invalida');
      const template = d.createElement('template');
      template.innerHTML = await r.text();
      if (template.content.querySelector('script') || !template.content.querySelector('#partidas_docs_tabla') || !template.content.querySelector('#partidas_docs_tbody') || !template.content.querySelector('#partidas_docs_facturaInput') || !template.content.querySelector('#modalPartidasDocsUpload') || !template.content.querySelector('#modalPartidasDocsPreview') || !template.content.querySelector('#partidas_docs_formUpload')) throw new Error('Fragmento incompatible');
      content.appendChild(template.content); mounted = true;
    } finally { clearTimeout(timer); }
  }
  function load(name, ready) {
    if (loaded.has(name)) return Promise.resolve();
    return new Promise((resolve,reject) => {
      const s = d.createElement('script');
      s.src = new URL(name + '?v=opp041r1-6', dir).href;
      s.async = false;
      s.onerror = () => { s.remove(); reject(new Error('Error de descarga: '+name)); };
      s.onload = () => {
        if (!ready()) { fatal = true; reject(new Error('Inicializacion incompleta: '+name)); return; }
        loaded.add(name); resolve();
      };
      d.head.appendChild(s);
    });
  }
  async function mount() {
    if (busy || done || fatal || !pane.classList.contains('active')) return;
    busy = true; pane.setAttribute('aria-busy','true');
    show('Cargando Documentos…', false);
    try {
      if (!mounted) await fragment();
      for (const [name,ready] of scripts) await load(name,ready);
      if (w.feather?.replace) w.feather.replace();
      content.hidden = false; content.removeAttribute('inert');
      status.remove(); done = true;
    } catch (err) {
      console.error('[OPP.02.6]',err);
      show(fatal ? 'Inicialización incompleta. Recarga el módulo para evitar documentos duplicados.' : 'No se pudo cargar Documentos. Verifica la conexión y la sesión.',true);
    } finally { busy = false; pane.removeAttribute('aria-busy'); }
  }
  tab.addEventListener('shown.bs.tab', mount);
  if (pane.classList.contains('active')) mount();
})(window,document);
