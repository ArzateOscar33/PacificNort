/* PN-ADM.01.R1 — un solo controlador movil, sin dependencias. */
(function () {
  'use strict';
  function boot() {
    const root = document.getElementById('main-wrapper');
    if (!root || document.getElementById('mf-module-root') || document.getElementById('opp-module-root') || document.getElementById('pn-admin-sidebar-backdrop')) return;
    const sidebar = root.querySelector(':scope > .left-sidebar');
    const toggle = root.querySelector('.topbar .nav-toggler');
    if (!sidebar || !toggle) return;
    const mobile = window.matchMedia('(max-width: 767.98px)');
    const backdrop = document.createElement('button');
    backdrop.type = 'button'; backdrop.id = 'pn-admin-sidebar-backdrop';
    backdrop.hidden = true; backdrop.tabIndex = -1; backdrop.setAttribute('aria-label', 'Cerrar menú lateral');
    root.insertBefore(backdrop, sidebar);
    if (!sidebar.id) sidebar.id = 'pn-admin-sidebar';
    toggle.setAttribute('aria-controls', sidebar.id);
    toggle.setAttribute('aria-label', 'Menú lateral');
    toggle.setAttribute('role', 'button');
    function sync() {
      const open = mobile.matches && root.classList.contains('show-sidebar');
      toggle.setAttribute('aria-expanded', String(open));
      backdrop.hidden = !open;
      sidebar.toggleAttribute('inert', mobile.matches && !open);
      const icon = toggle.querySelector('i');
      if (icon) icon.classList.toggle('ti-menu', !open);
    }
    function close(restore) {
      if (!root.classList.contains('show-sidebar')) return;
      if (restore || sidebar.contains(document.activeElement)) toggle.focus();
      root.classList.remove('show-sidebar'); sync();
    }
    // Captura el clic antes del handler jQuery original (evita doble toggle).
    toggle.addEventListener('click', function (e) {
      if (!mobile.matches) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (root.classList.contains('show-sidebar')) close(true);
      else { root.classList.add('show-sidebar'); sync(); }
    }, true);
    backdrop.addEventListener('click', function () { close(true); });
    document.addEventListener('keydown', function (e) {
      if (!mobile.matches) return;
      if (e.target === toggle && (e.key === ' ' || e.key === 'Spacebar')) {
        e.preventDefault(); toggle.click();
      }
      if (e.key === 'Escape' && !document.querySelector('.modal.show, .swal2-container')) close(true);
    });
    sidebar.addEventListener('click', function (e) {
      const link = e.target.closest('a.sidebar-link');
      if (mobile.matches && link && !link.classList.contains('has-arrow') && link.getAttribute('href') && !/^(#|javascript:)/i.test(link.getAttribute('href'))) close(false);
    });
    function resized() { if (!mobile.matches) root.classList.remove('show-sidebar'); sync(); }
    if (mobile.addEventListener) mobile.addEventListener('change', resized);
    else mobile.addListener(resized);
    resized();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, {once:true});
  else boot();
})();
