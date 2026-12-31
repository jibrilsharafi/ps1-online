(function () {
  "use strict";

  var CATALOG_URL = "https://d2h0lhqc7e5zhv.cloudfront.net/catalog.json";
  var CACHE_KEY = "ps1-online-catalog";
  var pending = null;

  function readCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      return data && data.games ? data.games : null;
    } catch (e) {
      return null;
    }
  }

  window.loadPS1Catalog = function () {
    if (!pending) {
      pending = fetch(CATALOG_URL, { cache: "no-store" })
        .then(function (res) {
          if (!res.ok) throw new Error("Catalog request failed");
          return res.json();
        })
        .then(function (data) {
          var games = data && data.games ? data.games : data;
          try { localStorage.setItem(CACHE_KEY, JSON.stringify({ games: games })); } catch (e) {}
          return games;
        })
        .catch(function (err) {
          var cached = readCache();
          if (cached) return cached;
          throw err;
        });
    }
    return pending;
  };
})();
