const L = require("./www/logic.js");
// Bot-only solo run: count turns to clear the board.
function turns(level, pairs) {
  const deck = L.makeDeck(pairs), bot = L.createBot(level);
  const done = new Set(); let t = 0;
  while (done.size < deck.length) {
    t++;
    const avail = deck.map((_, i) => i).filter(i => !done.has(i));
    const d = bot.pickFirst(avail);
    if (d.pair) { bot.see(d.pair[0], deck[d.pair[0]]); bot.see(d.pair[1], deck[d.pair[1]]);
      if (deck[d.pair[0]] !== deck[d.pair[1]]) throw new Error("bad pair");
      done.add(d.pair[0]); done.add(d.pair[1]); bot.matched(...d.pair); continue; }
    const a = d.first; bot.see(a, deck[a]);
    const b = bot.pickSecond(a, deck[a], avail); bot.see(b, deck[b]);
    if (a === b) throw new Error("same card");
    if (deck[a] === deck[b]) { done.add(a); done.add(b); bot.matched(a, b); }
    if (t > 5000) throw new Error("stuck");
  }
  return t;
}
const avg = (l, p) => { let s = 0; for (let i = 0; i < 300; i++) s += turns(l, p); return (s / 300).toFixed(1); };
for (const p of [8, 18]) console.log(p + " pairs  easy", avg("easy", p), " medium", avg("medium", p), " hard", avg("hard", p));
const d = L.makeDeck(18); const c = {}; d.forEach(s => c[s] = (c[s] || 0) + 1);
console.log("deck ok:", d.length === 36 && Object.values(c).every(n => n === 2));
