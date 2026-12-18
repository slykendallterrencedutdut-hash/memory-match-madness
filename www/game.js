(function () {
  var $ = function (s) { return document.querySelector(s); };
  var opts = { mode: "bot", level: "medium", pairs: 8 };
  var S = null; // game state

  function show(id) {
    document.querySelectorAll(".screen").forEach(function (e) { e.classList.remove("active"); });
    $("#" + id).classList.add("active");
  }

  // ---- menu ----
  document.querySelectorAll(".seg").forEach(function (seg) {
    seg.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      seg.querySelectorAll("button").forEach(function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      var k = seg.dataset.key, v = b.dataset.v;
      opts[k] = k === "pairs" ? +v : v;
      $("#levelGroup").style.display = opts.mode === "bot" ? "" : "none";
    });
  });
  $("#start").onclick = newGame;
  $("#restart").onclick = newGame;
  $("#again").onclick = newGame;
  $("#quit").onclick = $("#toMenu").onclick = function () { clearTimers(); show("menu"); };
  $("#howto").onclick = function () { $("#modal").hidden = false; };
  $("#closeModal").onclick = function () { $("#modal").hidden = true; };

  // ---- game ----
  var timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function newGame() {
    clearTimers();
    var deck = MMM.makeDeck(opts.pairs);
    S = {
      deck: deck, up: [], done: {}, scores: [0, 0], turn: 0, turns: 0, lock: false, over: false,
      bot: opts.mode === "bot" ? MMM.createBot(opts.level) : null
    };
    var n = Math.sqrt(deck.length);
    var board = $("#board"); board.style.setProperty("--n", n); board.innerHTML = "";
    deck.forEach(function (sym, i) {
      var c = document.createElement("button");
      c.className = "card"; c.dataset.i = i; c.setAttribute("aria-label", "Card " + (i + 1));
      c.innerHTML = '<div class="inner"><div class="face back">?</div><div class="face front">' + sym + "</div></div>";
      c.onclick = function () { tap(i); };
      board.appendChild(c);
    });
    $("#s0 b").textContent = opts.mode === "bot" ? "You" : "Player 1";
    $("#s1 b").textContent = opts.mode === "bot" ? "Bot (" + opts.level + ")" : "Player 2";
    render(); show("game");
  }

  function name(p) { return p === 0 ? (opts.mode === "bot" ? "You" : "Player 1") : (opts.mode === "bot" ? "Bot" : "Player 2"); }

  function render() {
    $("#s0 span").textContent = S.scores[0]; $("#s1 span").textContent = S.scores[1];
    $("#s0").classList.toggle("turn", S.turn === 0); $("#s1").classList.toggle("turn", S.turn === 1);
    $("#moves").textContent = "Turns: " + S.turns;
    $("#status").textContent = S.over ? "" :
      S.bot ? (S.turn === 0 ? "Your turn" : "Bot is thinking…") : name(S.turn) + "'s turn";
    document.querySelectorAll(".card").forEach(function (c) {
      var i = +c.dataset.i;
      c.classList.toggle("up", S.up.indexOf(i) > -1);
      c.classList.toggle("done", !!S.done[i]);
    });
  }

  function tap(i) {
    if (S.lock || S.over || (S.bot && S.turn === 1)) return;
    reveal(i);
  }

  function reveal(i) {
    if (S.up.indexOf(i) > -1 || S.done[i] || S.up.length >= 2) return;
    S.up.push(i);
    if (S.bot) S.bot.see(i, S.deck[i]);
    if (S.up.length === 2) { S.lock = true; S.turns++; later(resolve, 850); }
    render();
  }

  function resolve() {
    var a = S.up[0], b = S.up[1];
    if (S.deck[a] === S.deck[b]) {
      S.done[a] = S.done[b] = true; S.scores[S.turn]++;
      if (S.bot) S.bot.matched(a, b);
      try { navigator.vibrate && navigator.vibrate(25); } catch (e) {}
      S.up = []; S.lock = false;
      if (Object.keys(S.done).length === S.deck.length) return finish();
    } else {
      S.up = []; S.turn ^= 1; S.lock = false;
    }
    render(); botTurn();
  }

  function avail() {
    var r = []; for (var i = 0; i < S.deck.length; i++) if (!S.done[i] && S.up.indexOf(i) < 0) r.push(i); return r;
  }

  function botTurn() {
    if (!S.bot || S.turn !== 1 || S.over) return;
    S.lock = true;
    later(function () {
      var d = S.bot.pickFirst(avail());
      if (d.pair) { reveal(d.pair[0]); later(function () { reveal(d.pair[1]); }, 650); }
      else {
        reveal(d.first);
        later(function () { reveal(S.bot.pickSecond(d.first, S.deck[d.first], avail())); }, 650);
      }
    }, 700);
  }

  function finish() {
    S.over = true; render();
    var s = S.scores, t = s[0] + s[1];
    later(function () {
      var title, emoji;
      if (s[0] === s[1]) { title = "It's a tie!"; emoji = "🤝"; }
      else if (opts.mode === "bot") { title = s[0] > s[1] ? "You win!" : "Bot wins!"; emoji = s[0] > s[1] ? "🏆" : "🤖"; }
      else { title = (s[0] > s[1] ? "Player 1" : "Player 2") + " wins!"; emoji = "🏆"; }
      $("#rEmoji").textContent = emoji; $("#rTitle").textContent = title;
      $("#rText").textContent = s[0] + " – " + s[1] + " pairs, " + S.turns + " turns total";
      show("result");
    }, 700);
  }

  // ---- offline install support ----
  try {
    if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) navigator.serviceWorker.register("sw.js").catch(function () {});
  } catch (e) {}
})();
