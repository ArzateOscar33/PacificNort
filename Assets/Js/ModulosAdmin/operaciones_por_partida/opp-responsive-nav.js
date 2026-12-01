/* OPP.03.1 R2: navegación local, Bootstrap y toggle administrativo originales. */
(function (w, d) {
  'use strict';
  function navigation() {
    const shell = d.getElementById('opp-module-nav');
    const nav = d.getElementById('operacionTabs');
    const select = d.getElementById('opp-section-select');
    const mobile = d.getElementById('opp-mobile-nav');
    const Tab = w.bootstrap?.Tab;
    if (!shell || !nav || !select || !mobile || !Tab?.getOrCreateInstance || shell.dataset.oppNavReady === 'true') return;
    const tabs = Array.from(nav.querySelectorAll('a[data-bs-toggle="tab"]'));
    if (tabs.length !== 4 || tabs.some(tab => !tab.id || !d.getElementById(tab.getAttribute('aria-controls')))) return;
    const byId = new Map(tabs.map(tab => [tab.id, tab]));
    if (byId.size !== tabs.length) return;
    const opts = d.createDocumentFragment();
    for (const tab of tabs) {
      const option = d.createElement('option');
      option.value = tab.id;
      option.textContent = tab.textContent.trim().replace(/\s+/g, ' ');
      opts.appendChild(option);
    }
    function sync() {
      const active = tabs.find(tab => tab.classList.contains('active'));
      if (active) select.value = active.id;
    }
    select.replaceChildren(opts);
    sync();
    for (const tab of tabs) tab.addEventListener('shown.bs.tab', sync);
    select.addEventListener('change', () => {
      const tab = byId.get(select.value);
      if (!tab) { sync(); return; }
      try { Tab.getOrCreateInstance(tab).show(); }
      catch (error) {
        console.error('[OPP navigation]', error);
        mobile.hidden = true;
        delete shell.dataset.oppNavReady;
        tab.focus();
      }
      // shown.bs.tab mantiene sincronizado el selector al terminar la transición.
      if (!tab.classList.contains('active')) sync();
    });
    mobile.hidden = false;
    shell.dataset.oppNavReady = 'true';
  }
  function sidebar() {
    const root = d.getElementById('main-wrapper');
    if (!root || !d.getElementById('opp-module-root') || d.getElementById('opp-sidebar-backdrop')) return;
    const side = root.querySelector('.left-sidebar');
    const toggle = root.querySelector('.nav-toggler');
    const top = root.querySelector('.topbar');
    if (!side || side.parentElement !== root || !toggle || !top) return;
    const mobile = w.matchMedia('(max-width: 767.98px)');
    const backdrop = d.createElement('button');
    backdrop.id = 'opp-sidebar-backdrop'; backdrop.type = 'button'; backdrop.tabIndex = -1;
    backdrop.setAttribute('aria-label', 'Cerrar menú lateral');
    root.insertBefore(backdrop, side);
    if (!side.id) side.id = 'opp-admin-sidebar';
    toggle.setAttribute('aria-controls', side.id);
    toggle.setAttribute('aria-label', 'Menú lateral');
    function sync() {
      const open = mobile.matches && root.classList.contains('show-sidebar');
      toggle.setAttribute('aria-expanded', String(open));
      if (mobile.matches) root.style.setProperty('--opp-header-bottom', Math.max(0, top.getBoundingClientRect().bottom) + 'px');
    }
    function close(restoreFocus) {
      if (!root.classList.contains('show-sidebar')) return;
      toggle.click(); // Controlador original: mantiene sincronizado el icono.
      if (restoreFocus && mobile.matches) toggle.focus();
      sync();
    }
    backdrop.addEventListener('click', () => close(true));
    d.addEventListener('keydown', e => {
      if (e.key === 'Escape' && mobile.matches && root.classList.contains('show-sidebar') && !d.querySelector('.modal.show, .swal2-container')) close(true);
      if ((e.key === ' ' || e.key === 'Spacebar') && mobile.matches && e.target === toggle) { e.preventDefault(); toggle.click(); }
    });
    new MutationObserver(sync).observe(root, {attributes:true, attributeFilter:['class']});
    function resized() { if (!mobile.matches) close(false); sync(); }
    if (mobile.addEventListener) mobile.addEventListener('change', resized);
    else mobile.addListener(resized);
    if (w.ResizeObserver) new w.ResizeObserver(sync).observe(top);
    root.classList.add('pn-opp-mobile-shell');
    sync();
  }
  function facturaFilters() {
    const filters = d.getElementById('opp-facturas-filters');
    const button = d.getElementById('opp-facturas-filter-toggle');
    const advanced = ['operaciones_partida_filtroXDock', 'operaciones_partida_fechaInicio', 'operaciones_partida_fechaFin'].map(id => d.getElementById(id));
    if (!filters || !button || advanced.some(el => !el) || filters.dataset.oppFilterReady === 'true') return;
    let expanded = false;
    function sync() {
      filters.dataset.oppFilterOpen = String(expanded);
      button.setAttribute('aria-expanded', String(expanded));
      const count = advanced.filter(el => el.value !== '').length;
      button.textContent = (expanded ? 'Ocultar filtros' : 'Filtros') + (count ? ' (' + count + ')' : '');
    }
    button.addEventListener('click', () => { expanded = !expanded; sync(); });
    for (const el of advanced) el.addEventListener('change', sync);
    filters.dataset.oppFilterReady = 'true';
    sync();
  }
  function boot() { navigation(); sidebar(); facturaFilters(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot, {once:true});
  else boot();
})(window, document);
