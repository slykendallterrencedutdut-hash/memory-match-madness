// Pure game logic: deck building and the memory-based bot. Works in browser and Node.
(function (root) {
  var SYMBOLS = ["🍎","🍌","🍇","🍓","🍒","🍑","🥝","🍍","🥑","🌽","🍕","🍔","🍟","🍩","🍪","🎈","⚽","🎲"];
  // Chance that the bot remembers a card it sees. This is the difficulty.
  var LEVELS = { easy: 0.25, medium: 0.6, hard: 1 };

  function shuffle(a, rnd) {
    rnd = rnd || Math.random;
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function makeDeck(pairs, rnd) {
    var syms = shuffle(SYMBOLS, rnd).slice(0, pairs);
    return shuffle(syms.concat(syms), rnd);
  }

  function createBot(level, rnd) {
    rnd = rnd || Math.random;
    var p = LEVELS[level] != null ? LEVELS[level] : LEVELS.medium;
    var mem = {}; // index -> symbol

    function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }

    return {
      see: function (i, sym) { if (!(i in mem) && rnd() < p) mem[i] = sym; },
      matched: function (i, j) { delete mem[i]; delete mem[j]; },
      // avail = indices that are face down and unmatched
      pickFirst: function (avail) {
        var by = {};
        avail.forEach(function (i) { if (i in mem) (by[mem[i]] = by[mem[i]] || []).push(i); });
        for (var s in by) if (by[s].length >= 2) return { pair: [by[s][0], by[s][1]] };
        var unknown = avail.filter(function (i) { return !(i in mem); });
        return { first: pick(unknown.length ? unknown : avail) };
      },
      pickSecond: function (first, sym, avail) {
        var rest = avail.filter(function (i) { return i !== first; });
        var hit = rest.filter(function (i) { return mem[i] === sym; });
        if (hit.length) return hit[0];
        var unknown = rest.filter(function (i) { return !(i in mem); });
        return pick(unknown.length ? unknown : rest);
      }
    };
  }

  var api = { SYMBOLS: SYMBOLS, LEVELS: LEVELS, shuffle: shuffle, makeDeck: makeDeck, createBot: createBot };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MMM = api;
})(typeof self !== "undefined" ? self : this);
