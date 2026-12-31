(function () {
  "use strict";

  var VOLUME_KEY = "ps1-online-volume";
  var DEFAULT_VOLUME = 0.8;

  function formatMB(bytes, digits) {
    return (bytes / 1048576).toFixed(digits === undefined ? 1 : digits) + " MB";
  }

  function getVolume() {
    try {
      var raw = localStorage.getItem(VOLUME_KEY);
      if (raw === null) return DEFAULT_VOLUME;
      var v = parseFloat(raw);
      if (!isFinite(v)) return DEFAULT_VOLUME;
      return Math.min(1, Math.max(0, v));
    } catch (e) {
      return DEFAULT_VOLUME;
    }
  }

  function setVolume(v) {
    v = Math.min(1, Math.max(0, Number(v) || 0));
    try { localStorage.setItem(VOLUME_KEY, String(v)); } catch (e) {}
    return v;
  }

  function storageUsage() {
    if (!navigator.storage || !navigator.storage.estimate) {
      return Promise.resolve(null);
    }
    return navigator.storage.estimate().then(function (est) {
      return est.usage || 0;
    }).catch(function () { return null; });
  }

  var CONTROLS = [
    { sym: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h6v4h4v6h-4v4H7v-4H3V7h4z"/></svg>', keys: ['\u2190', '\u2192', '\u2191', '\u2193'] },
    { sym: '\u2715', keys: ['X'] },
    { sym: '\u25cb', keys: ['Z'] },
    { sym: '\u25a1', keys: ['S'] },
    { sym: '\u25b3', keys: ['A'] },
    { sym: 'L1', keys: ['Q'] },
    { sym: 'L2', keys: ['Tab'] },
    { sym: 'R1', keys: ['E'] },
    { sym: 'R2', keys: ['R'] },
    { sym: 'START', keys: ['Enter'] },
    { sym: 'SELECT', keys: ['V'] }
  ];

  function buildDialog(playerMode) {
    var dlg = document.createElement("dialog");
    dlg.className = "settings-dialog";
    dlg.setAttribute("aria-labelledby", "settings-title");
    var rows = CONTROLS.map(function (c) {
      var keys = c.keys.map(function (k) {
        return '<kbd class="ps-key">' + k + '</kbd>';
      }).join(" ");
      return '<div class="ctl"><span class="ctl-sym">' + c.sym + '</span><span class="ctl-keys">' + keys + '</span></div>';
    }).join("");
    dlg.innerHTML =
      '<div class="dlg-inner">' +
        '<div class="dlg-head">' +
          '<h2 id="settings-title">Settings</h2>' +
          '<button type="button" class="dlg-close" aria-label="Close">' +
            '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="dlg-body">' +
          '<div class="volume-row">' +
            '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h3l4-3v10l-4-3H3z"/><path d="M13 7a4.2 4.2 0 0 1 0 6M15.5 4.5a7.6 7.6 0 0 1 0 11"/></svg>' +
            '<input class="ps-range" id="volume-slider" type="range" min="0" max="100" step="5" value="80" aria-label="Volume">' +
            '<output id="volume-output">80%</output>' +
          '</div>' +
          '<div class="controls-wrap">' +
            '<div class="controls-grid">' + rows + '</div>' +
            '<button type="button" class="ps-btn ps-btn-ghost ps-change-keys"' + (playerMode ? '' : ' hidden') + '>Change keys</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(dlg);
    return dlg;
  }

  function initUI(options) {
    options = options || {};
    var dlg = buildDialog(!!options.playerMode);
    var slider = dlg.querySelector("#volume-slider");
    var output = dlg.querySelector("#volume-output");
    var changeKeys = dlg.querySelector(".ps-change-keys");

    function syncVolume() {
      var pct = Math.round(getVolume() * 100);
      slider.value = String(pct);
      output.textContent = pct + "%";
    }
    syncVolume();

    slider.addEventListener("input", function () {
      var v = setVolume(Number(slider.value) / 100);
      output.textContent = Math.round(v * 100) + "%";
      if (typeof options.onVolumeChange === "function") options.onVolumeChange(v);
    });

    function open() {
      syncVolume();
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    }
    function close() {
      if (dlg.close) dlg.close(); else dlg.removeAttribute("open");
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-settings-open]"), function (btn) {
      btn.addEventListener("click", open);
    });
    dlg.querySelector(".dlg-close").addEventListener("click", close);
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) close();
    });
    changeKeys.addEventListener("click", function () {
      close();
      setTimeout(function () {
        if (typeof options.onChangeKeys === "function") options.onChangeKeys();
      }, 30);
    });

    return { dialog: dlg, open: open, close: close, refreshVolume: syncVolume };
  }

  window.PS1Online = {
    formatMB: formatMB,
    getVolume: getVolume,
    setVolume: setVolume,
    storageUsage: storageUsage,
    initUI: initUI
  };
})();
