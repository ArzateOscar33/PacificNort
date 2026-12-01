/* OPP.02.7 R1 - Latest request wins, only for read-only GET channels. */
(function (w) {
  'use strict';
  const channels = new Map();
  function cancel(key) {
    const previous = channels.get(key);
    channels.delete(key); // invalidate before abort: callbacks may run synchronously
    if (previous && previous.xhr && previous.xhr.readyState !== 4) {
      try { previous.xhr.abort(); } catch (_) {}
    }
  }
  function begin(key) {
    cancel(key);
    const state = {xhr: null};
    channels.set(key, state);
    return {
      current: () => channels.get(key) === state,
      attach(xhr) { state.xhr = xhr; },
    };
  }
  w.PNOPPLatest = Object.freeze({begin, cancel});
})(window);
