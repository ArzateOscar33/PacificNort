/* OPP.02.3 R1 - Inicializacion de consultas al mostrar una pestana. */
(function (w, d) {
  'use strict';
  function onceShown(id, action) {
    const nav = d.getElementById('operacionTabs');
    const pane = d.getElementById(id);
    const tab = nav && Array.from(nav.querySelectorAll('[data-bs-toggle="tab"]')).find(
      el => (el.getAttribute('data-bs-target') || el.getAttribute('href')) === '#' + id
    );
    let started = false;
    function start() {
      if (started) return;
      started = true;
      if (tab) tab.removeEventListener('shown.bs.tab', onShown);
      action();
    }
    function onShown() {
      if (pane.classList.contains('active')) start();
    }
    // Fallback: preserve the original initialization if markup is absent.
    if (!pane || !tab || pane.classList.contains('active')) return start();
    tab.addEventListener('shown.bs.tab', onShown);
  }
  w.PNOPPTabs = Object.freeze({ onceShown });
})(window, document);
