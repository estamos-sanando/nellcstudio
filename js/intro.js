/* ==========================================================================
   INTRO ASCII — NELL C STUDIO
   Terminal que "construye" el nombre de izquierda a derecha con caracteres
   ASCII. El sitio queda oculto hasta ENTER (o tap / clic). Una vez por sesión.
   Sin dependencias: texto en un <pre>, requestAnimationFrame y ~30 fps.
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  var intro = document.getElementById("intro");
  if (!intro || !root.classList.contains("intro-on")) return;

  // intro.js cargó: se cancela el seguro del <head> (evita quedar atrapado si el JS fallara)
  if (window.__nellIntroFallback) clearTimeout(window.__nellIntroFallback);

  var art = document.getElementById("introArt");
  var btn = document.getElementById("introEnter");
  var label = document.getElementById("introLabel");

  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var touch = window.matchMedia && matchMedia("(hover: none) and (pointer: coarse)").matches;
  label.textContent = touch ? "TAP TO ENTER" : "PRESS ENTER TO ENTER";

  /* ---------- Fuente ASCII 6×5 (# = pixel encendido) ---------- */
  var FONT = {
    N: ["#....#", "##...#", "#.#..#", "#..#.#", "#...##"],
    E: ["######", "#.....", "####..", "#.....", "######"],
    L: ["#.....", "#.....", "#.....", "#.....", "######"],
    C: [".#####", "#.....", "#.....", "#.....", ".#####"],
    S: [".#####", "#.....", ".####.", ".....#", "#####."],
    T: ["######", "..##..", "..##..", "..##..", "..##.."],
    U: ["#....#", "#....#", "#....#", "#....#", ".####."],
    D: ["#####.", "#....#", "#....#", "#....#", "#####."],
    I: ["######", "..##..", "..##..", "..##..", "######"],
    O: [".####.", "#....#", "#....#", "#....#", ".####."],
    " ": ["...", "...", "...", "...", "..."]
  };
  var ROWS = 5;
  var NOISE = "01<>/\\|_-+*=%$@&?:;.~^";

  /* Arma una línea de texto como matriz de filas ('#' / '.') */
  function build(text) {
    var rows = ["", "", "", "", ""];
    for (var i = 0; i < text.length; i++) {
      var g = FONT[text[i]];
      for (var r = 0; r < ROWS; r++) rows[r] += g[r] + (i < text.length - 1 ? "." : "");
    }
    return rows;
  }

  var lines = [];       // [{rows, w, off}]
  var total = 0;        // columnas totales (recorrido del cabezal)
  var fontPx = 14;

  /* Una línea en pantallas anchas, dos en angostas */
  function layout() {
    var avail = Math.max(240, Math.min(window.innerWidth, 1400) - 40);
    var one = build("NELL C STUDIO");
    var wide = one[0].length * 0.62 * 22 <= avail || avail >= one[0].length * 0.62 * 14;
    var set = wide ? [one] : [build("NELL C"), build("STUDIO")];
    lines = []; total = 0;
    var maxW = 0;
    for (var i = 0; i < set.length; i++) {
      var w = set[i][0].length;
      lines.push({ rows: set[i], w: w, off: total });
      total += w;
      if (w > maxW) maxW = w;
    }
    fontPx = Math.max(7, Math.min(24, Math.floor(avail / (maxW * 0.62))));
    art.style.fontSize = fontPx + "px";
  }

  /* ---------- Render ---------- */
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function noise() { return NOISE.charAt((rnd() * NOISE.length) | 0); }
  function esc(c) { return c === "<" ? "&lt;" : c === ">" ? "&gt;" : c === "&" ? "&amp;" : c; }

  var BAND = 9; // ancho (en columnas) del frente de construcción

  /* head: columna actual del cabezal (0..total+BAND). Devuelve el HTML del arte */
  function frame(head, scatter) {
    var out = "";
    for (var li = 0; li < lines.length; li++) {
      var L = lines[li];
      for (var r = 0; r < ROWS; r++) {
        var row = L.rows[r], s = "", cls = "", buf = "";
        for (var x = 0; x < L.w; x++) {
          var pos = L.off + x;          // columna dentro del recorrido total
          var on = row.charAt(x) === "#";
          var ch, k = "";
          if (scatter) {                // salida: se deshace en ruido
            if (rnd() < scatter) { ch = on || rnd() < 0.5 ? noise() : " "; k = "n"; }
            else ch = on ? "#" : " ";
          } else if (pos < head - BAND) {          // ya construido
            ch = on ? "#" : " ";
          } else if (pos < head) {                 // frente: ruido que se asienta
            var t = (head - pos) / BAND;           // 0 (cabezal) .. 1 (asentado)
            if (rnd() < t * t) ch = on ? "#" : " ";
            else { ch = on || rnd() < 0.35 ? noise() : " "; k = pos > head - 2 ? "h" : "n"; }
          } else if (pos < head + 1 && r === ROWS - 1) { ch = "_"; k = "c"; }
          else ch = " ";
          if (k !== cls) { if (cls) s += buf + "</span>"; else s += buf; buf = ""; if (k) s += '<span class="' + k + '">'; cls = k; }
          buf += esc(ch);
        }
        s += buf + (cls ? "</span>" : "");
        out += s + "\n";
      }
      if (li < lines.length - 1) out += "\n";
    }
    return out;
  }

  /* ---------- Estado ---------- */
  var entered = false;
  var raf = 0;
  var built = false;

  function markBuilt() {
    if (built) return;
    built = true;
    art.innerHTML = frame(total + BAND + 2);
    intro.classList.add("is-built");
    try { btn.focus({ preventScroll: true }); } catch (e) {}
  }

  function run() {
    layout();
    if (reduce) { markBuilt(); return; }
    var dur = Math.min(3200, 1300 + total * 22);   // ≈ 2.4 s en escritorio
    var t0 = performance.now(), last = 0;
    function tick(t) {
      if (entered) return;
      if (t - last >= 33) {                         // ~30 fps
        last = t;
        var p = Math.min(1, (t - t0) / dur);
        var e = 1 - Math.pow(1 - p, 1.6);
        art.innerHTML = frame(e * (total + BAND + 2));
        if (p >= 1) return markBuilt();
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  }

  /* ---------- Entrada al sitio ---------- */
  function enter() {
    if (entered) return;
    entered = true;
    cancelAnimationFrame(raf);
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", onResize);
    try { sessionStorage.setItem("nell:intro", "1"); } catch (e) {}

    var hadFocus = intro.contains(document.activeElement);

    function reveal() {
      root.classList.remove("intro-active");   // el sitio vuelve a ser visible bajo el fundido
      document.dispatchEvent(new CustomEvent("nell:intro-done"));
      if (hadFocus) {
        var h1 = document.getElementById("hero-title");
        if (h1) h1.focus({ preventScroll: true });
      }
    }
    function done() {
      root.classList.remove("intro-on");
      intro.remove();
    }

    if (reduce) { reveal(); done(); return; }

    // 1) el nombre se deshace en ruido ASCII (~0.3 s)  2) fundido y entrega del sitio
    if (!built) { art.innerHTML = frame(total + BAND + 2); }
    var s0 = performance.now(), last = 0;
    (function dissolve(t) {
      var p = Math.min(1, (t - s0) / 320);
      if (t - last >= 33 || p >= 1) { last = t; art.innerHTML = frame(0, 0.08 + p * 0.9); }
      if (p < 1) return requestAnimationFrame(dissolve);
      reveal();
      intro.classList.add("is-leaving");
      setTimeout(done, 600);
    })(s0);
  }

  function onKey(e) {
    if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
      e.preventDefault();
      enter();
    }
  }
  var rt = 0;
  function onResize() {
    clearTimeout(rt);
    rt = setTimeout(function () {
      if (entered) return;
      layout();
      if (built) art.innerHTML = frame(total + BAND + 2);
    }, 120);
  }

  document.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize);
  intro.addEventListener("click", enter);   // clic / tap en cualquier parte
  btn.addEventListener("click", function (e) { e.stopPropagation(); enter(); });

  run();
})();
