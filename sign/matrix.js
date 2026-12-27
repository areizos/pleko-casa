/* On-screen copy of the sign: 32 x 8 dots (same as an Ulanzi TC001). Text is drawn small, then cut into dots. */
(function () {
  var COLS = 32, ROWS = 8, CELL = 10, GAP = 2;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function strip(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function bitmap(text) {
    var c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    var font = 'bold 9px "Courier New", monospace';
    x.font = font;
    var w = Math.max(1, Math.ceil(x.measureText(text).width));
    c.width = w; c.height = ROWS;
    x.font = font; x.textBaseline = 'alphabetic'; x.fillStyle = '#000';
    x.fillText(text, 0, 7);
    var d = x.getImageData(0, 0, w, ROWS).data, out = [];
    for (var i = 0; i < w; i++) { var col = 0; for (var r = 0; r < ROWS; r++) if (d[(r * w + i) * 4 + 3] > 110) col |= 1 << r; out.push(col); }
    return out;
  }
  window.PlekoMatrix = function (canvas, onIdle) {
    var W = COLS * CELL, H = ROWS * CELL, g = canvas.getContext('2d');
    canvas.width = W; canvas.height = H;
    var strip_ = [], pos = 0, queue = [], last = 0, current = '', live = null;
    var ON = '#ff8a2a', OFF = '#243230';
    function setText(t) { current = t; strip_ = new Array(COLS).fill(0).concat(bitmap(strip(t).toUpperCase()), new Array(COLS).fill(0)); pos = 0; if (live) live.textContent = t; }
    function draw() {
      g.clearRect(0, 0, W, H);
      for (var cx = 0; cx < COLS; cx++) {
        var col = reduce ? (strip_[cx + COLS] || 0) : (strip_[Math.floor(pos) + cx] || 0);
        for (var r = 0; r < ROWS; r++) {
          var lit = (col >> r) & 1;
          g.fillStyle = lit ? ON : OFF;
          g.globalAlpha = lit ? 1 : .55;
          g.fillRect(cx * CELL, r * CELL, CELL - GAP, CELL - GAP);
        }
      }
      g.globalAlpha = 1;
    }
    function frame(t) {
      if (!last) last = t;
      var dt = t - last; last = t;
      if (!reduce) { pos += dt * 0.012; if (pos >= strip_.length - COLS) { if (queue.length) setText(queue.shift()); else if (onIdle) { var n = onIdle(); setText(n); } else pos = 0; } }
      draw(); requestAnimationFrame(frame);
    }
    return {
      liveRegion: function (el) { live = el; },
      say: function (t) { queue.push(t); },
      start: function (first) { setText(first); if (reduce) { draw(); setInterval(function () { if (queue.length) setText(queue.shift()); else if (onIdle) setText(onIdle()); draw(); }, 6000); } else requestAnimationFrame(frame); }
    };
  };
})();
