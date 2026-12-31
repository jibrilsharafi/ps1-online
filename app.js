(function () {
  "use strict";

  var VOLUME_KEY = "ps1-online-volume";
  var DEFAULT_VOLUME = 0.8;

  function formatMB(bytes) {
    return Math.round(bytes / 1048576) + " MB";
  }

  var CONTROL_META = {
    dpad: { sym: "\u2190\u2192\u2191\u2193", key: "Arrows" },
    cross: { sym: "\u2715", key: "X", cls: "f-cross" },
    circle: { sym: "\u25cb", key: "Z", cls: "f-cir" },
    square: { sym: "\u25a1", key: "S", cls: "f-sq" },
    triangle: { sym: "\u25b3", key: "A", cls: "f-tri" },
    l1: { sym: "L1", key: "Q" },
    l2: { sym: "L2", key: "Tab" },
    r1: { sym: "R1", key: "E" },
    r2: { sym: "R2", key: "R" },
    start: { sym: "START", key: "Enter" },
    select: { sym: "SELECT", key: "V" }
  };

  function legendHTML(controls) {
    if (!Array.isArray(controls) || !controls.length) return "";
    return controls.map(function (c) {
      var m = CONTROL_META[c.id] || { sym: c.id, key: "" };
      var cls = m.cls ? " " + m.cls : "";
      return (
        '<div class="legend-item">' +
          '<span class="legend-sym' + cls + '">' + m.sym + '</span>' +
          (m.key ? '<kbd class="legend-key">' + m.key + '</kbd>' : '') +
          '<span class="legend-label">' + c.label + '</span>' +
        '</div>'
      );
    }).join("");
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

  function padHTML() {
    return (
      '<div class="visual-pad" aria-hidden="true">' +
        '<div class="pad-row pad-row-top">' +
          '<div class="pad-group">' +
            '<span class="pad-btn"><i>L2</i><kbd>Tab</kbd></span>' +
            '<span class="pad-btn"><i>L1</i><kbd>Q</kbd></span>' +
          '</div>' +
          '<div class="pad-group">' +
            '<span class="pad-btn"><i>R1</i><kbd>E</kbd></span>' +
            '<span class="pad-btn"><i>R2</i><kbd>R</kbd></span>' +
          '</div>' +
        '</div>' +
        '<div class="pad-row pad-row-main">' +
          '<div class="pad-dpad">' +
            '<span class="dpad-cell dpad-up">\u25b2</span>' +
            '<span class="dpad-cell dpad-left">\u25c0</span>' +
            '<span class="dpad-cell dpad-right">\u25b6</span>' +
            '<span class="dpad-cell dpad-down">\u25bc</span>' +
          '</div>' +
          '<div class="pad-center">' +
            '<span class="pad-pill"><i>SELECT</i><kbd>V</kbd></span>' +
            '<span class="pad-pill"><i>START</i><kbd>Enter</kbd></span>' +
          '</div>' +
          '<div class="pad-face">' +
            '<span class="face-btn f-tri"><b>\u25b3</b><kbd>A</kbd></span>' +
            '<span class="face-btn f-cir"><b>\u25cb</b><kbd>Z</kbd></span>' +
            '<span class="face-btn f-cross"><b>\u2715</b><kbd>X</kbd></span>' +
            '<span class="face-btn f-sq"><b>\u25a1</b><kbd>S</kbd></span>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function buildDialog(playerMode) {
    var dlg = document.createElement("dialog");
    dlg.className = "settings-dialog";
    dlg.setAttribute("aria-labelledby", "settings-title");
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
          padHTML() +
          '<button type="button" class="ps-btn ps-btn-ghost ps-change-keys"' + (playerMode ? '' : ' hidden') + '>Change keys</button>' +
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

  var ROM_DB = "EmulatorJS-roms";

  function cacheKeyForUrl(url) {
    try {
      return decodeURIComponent(new URL(url).pathname.split("/").pop());
    } catch (e) {
      return String(url).split("/").pop();
    }
  }

  function openRomDb() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) { resolve(null); return; }
      var req = indexedDB.open(ROM_DB, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains("rom")) db.createObjectStore("rom");
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { resolve(null); };
    });
  }

  function cachedKeys() {
    return openRomDb().then(function (db) {
      if (!db) return [];
      return new Promise(function (resolve) {
        var tx = db.transaction(["rom"], "readonly");
        var store = tx.objectStore("rom");
        var req = store.getAllKeys ? store.getAllKeys() : store.get("?EJS_KEYS!");
        req.onsuccess = function () {
          var keys = req.result || [];
          resolve(keys.filter(function (k) { return typeof k === "string" && k.charAt(0) !== "?"; }));
        };
        req.onerror = function () { resolve([]); };
        tx.oncomplete = function () { db.close(); };
      });
    }).catch(function () { return []; });
  }

  function deleteCachedKey(key) {
    return openRomDb().then(function (db) {
      if (!db) return false;
      return new Promise(function (resolve) {
        var tx = db.transaction(["rom"], "readwrite");
        var store = tx.objectStore("rom");
        store.delete(key);
        var req = store.get("?EJS_KEYS!");
        req.onsuccess = function () {
          var keys = req.result;
          if (Array.isArray(keys)) {
            store.put(keys.filter(function (k) { return k !== key; }), "?EJS_KEYS!");
          }
        };
        tx.oncomplete = function () { db.close(); resolve(true); };
        tx.onerror = function () { db.close(); resolve(false); };
      });
    }).catch(function () { return false; });
  }

  window.PS1Online = {
    formatMB: formatMB,
    getVolume: getVolume,
    setVolume: setVolume,
    storageUsage: storageUsage,
    padHTML: padHTML,
    legendHTML: legendHTML,
    cacheKeyForUrl: cacheKeyForUrl,
    cachedKeys: cachedKeys,
    deleteCachedKey: deleteCachedKey,
    initUI: initUI
  };
})();
