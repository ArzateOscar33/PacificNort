/* OPP.02.1 - Exportaciones bajo demanda, exclusivas de Operaciones por Partida. */
(function (w, d) {
  'use strict';
  const dir = new URL('../librerias/', d.currentScript.src);
  const files = {
    xlsx: 'xlsx.full.min.js',
    pdf: 'jspdf.umd.min.js',
    auto: 'jspdf.plugin.autotable.min.js'
  };
  const checks = {
    xlsx: () => !!w.XLSX?.utils && typeof w.XLSX.writeFile === 'function',
    pdf: () => typeof w.jspdf?.jsPDF === 'function',
    auto: () => typeof w.jspdf?.jsPDF?.API?.autoTable === 'function'
  };
  const pending = new Map();
  let busy = false;

  function load(key) {
    if (checks[key]()) return Promise.resolve();
    if (pending.has(key)) return pending.get(key);
    const task = new Promise((resolve, reject) => {
      const tag = d.createElement('script');
      tag.src = new URL(files[key], dir).href;
      tag.async = true;
      let timer;
      function clean() {
        clearTimeout(timer);
        tag.onload = tag.onerror = null;
      }
      function fail() {
        clean();
        tag.remove();
        reject(new Error('No se pudo cargar ' + files[key]));
      }
      tag.onerror = fail;
      tag.onload = () => {
        if (!checks[key]()) return fail();
        clean();
        resolve();
      };
      timer = setTimeout(fail, 30000);
      d.head.appendChild(tag);
    });
    pending.set(key, task);
    task.then(() => pending.delete(key), () => pending.delete(key));
    return task;
  }

  async function dependencies(kind) {
    if (kind === 'xlsx') return load('xlsx');
    if (kind !== 'pdf') throw new Error('Formato no soportado');
    await load('pdf');
    await load('auto');
  }

  function notify(message) {
    if (w.Swal && typeof w.Swal.fire === 'function') {
      w.Swal.fire({ icon: 'warning', title: 'Exportación', text: message });
    } else {
      w.alert(message);
    }
  }

  async function run(kind, action, button, guard) {
    if (busy) return false;
    busy = true;
    const pane = button?.closest('.tab-pane');
    const modal = button?.closest('.modal');
    const oldDisabled = button?.disabled;
    const oldBusy = button?.getAttribute('aria-busy');
    if (button) {
      button.disabled = true;
      button.setAttribute('aria-busy', 'true');
    }
    try {
      await dependencies(kind);
      if ((pane && !pane.classList.contains('active')) ||
          (modal && !modal.classList.contains('show')) ||
          (button && !button.isConnected) ||
          (guard && !guard())) {
        notify('La vista cambió. Vuelve a iniciar la exportación.');
        return false;
      }
      await action();
      return true;
    } catch (err) {
      console.error('[OPP.02.1] Exportación:', err);
      notify('No se pudo generar el archivo. Verifica la conexión e inténtalo nuevamente.');
      return false;
    } finally {
      if (button) {
        button.disabled = oldDisabled;
        if (oldBusy === null) button.removeAttribute('aria-busy');
        else button.setAttribute('aria-busy', oldBusy);
      }
      busy = false;
    }
  }
  w.PNOPPExport = Object.freeze({ run });
})(window, document);
