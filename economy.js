/* MythyMyth — the purse. Sparks and blocks, shared by the shell (index.html), the Crown
   (crown.html, inside the shell) and Spriteworld (spriteworld.js) through localStorage.
   Sparks come from anything you do. Blocks come from finished tasks (scenes passed off).
   Sparks paint landscape; blocks build assets. Nothing here calls the network. */
(function () {
  "use strict";
  var KEY = "mythymyth_economy_v1";
  var listeners = [];
  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v && typeof v.sparks === "number" && typeof v.blocks === "number") return v;
    } catch (_) {}
    return { sparks: 12, blocks: 2, log: [] };          // a first handful, so the first stroke is possible
  }
  function write(v) {
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (_) {}
    for (var i = 0; i < listeners.length; i++) { try { listeners[i]({ sparks: v.sparks, blocks: v.blocks }); } catch (_) {} }
  }
  // Other documents (the Crown in its frame, the shell around it) hear changes through the storage event.
  window.addEventListener("storage", function (e) {
    if (e.key !== KEY) return;
    var v = read();
    for (var i = 0; i < listeners.length; i++) { try { listeners[i]({ sparks: v.sparks, blocks: v.blocks }); } catch (_) {} }
  });
  window.MMEconomy = {
    get: function () { var v = read(); return { sparks: v.sparks, blocks: v.blocks }; },
    earn: function (sparks, blocks, why) {
      var v = read();
      v.sparks += sparks || 0; v.blocks += blocks || 0;
      v.log = (v.log || []).concat([[Date.now(), sparks || 0, blocks || 0, why || ""]]).slice(-400);
      write(v);
      return { sparks: v.sparks, blocks: v.blocks };
    },
    spend: function (sparks, blocks, why) {
      var v = read();
      if (v.sparks < (sparks || 0) || v.blocks < (blocks || 0)) return false;
      v.sparks -= sparks || 0; v.blocks -= blocks || 0;
      v.log = (v.log || []).concat([[Date.now(), -(sparks || 0), -(blocks || 0), why || ""]]).slice(-400);
      write(v);
      return true;
    },
    onChange: function (fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (f) { return f !== fn; }); }; }
  };
  // The Runner's own name and nature, set in the intro or by tapping him on the Crown.
  var RKEY = "mythymyth_runner_v1";
  window.MMRunner = {
    get: function () { try { return JSON.parse(localStorage.getItem(RKEY) || "null") || { name: "Runner", personality: "" }; } catch (_) { return { name: "Runner", personality: "" }; } },
    set: function (o) { try { localStorage.setItem(RKEY, JSON.stringify({ name: (o.name || "Runner").slice(0, 24), personality: (o.personality || "").slice(0, 140) })); } catch (_) {} }
  };
})();
