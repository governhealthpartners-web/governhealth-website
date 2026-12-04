(function () {
  "use strict";
  var canvas = document.getElementById("thread-canvas");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d", { alpha: true });
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dpr = 1;
  var running = false;
  var raf = 0;
  var t0 = 0;
  var GOLD = "rgba(190, 147, 123,";
  var CHAMPAGNE = "rgba(236, 214, 190,";

  function resize() {
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function density() {
    return canvas.clientWidth < 720 ? 22 : 46;
  }

  function strokeSilk(pts, alpha, width, color) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length - 1; i++) {
      var mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
      var my = (pts[i][1] + pts[i + 1][1]) * 0.5;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    var last = pts[pts.length - 1];
    ctx.lineTo(last[0], last[1]);
    ctx.strokeStyle = color + alpha + ")";
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function draw(now) {
    var w = canvas.clientWidth;
    var h = canvas.clientHeight;
    var t = reduce ? 2.4 : (now - t0) / 1000;
    var cx = w * 0.5;
    var cy = h * 0.36;
    var n = density();
    var segs = w < 720 ? 16 : 26;
    var hole = w < 720 ? 92 : 118;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    var i, s, u, side, x0, x, dist, chaos, order, silk, lane, y, px, py, run, ang, rad, wob;
    for (i = 0; i < n; i++) {
      side = i % 2 === 0 ? -1 : 1;
      x0 = side < 0 ? -30 : w + 30;
      run = [];
      for (s = 0; s <= segs; s++) {
        u = s / segs;
        x = x0 + (cx - x0) * u;
        dist = Math.min(1, Math.abs(x - cx) / (w * 0.52));
        chaos = dist * dist;
        order = 1 - chaos;
        silk = Math.sin(u * 6.2 + t * 0.33 + i * 0.71) * (w < 720 ? 34 : 58) * chaos;
        silk += Math.sin(u * 2.4 - t * 0.18 + i * 0.37) * (w < 720 ? 18 : 30) * chaos;
        lane = ((i % 9) - 4) * (w < 720 ? 11 : 15);
        y = (cy + Math.sin(i * 0.62) * h * 0.22) * chaos + (cy + lane) * order + silk;
        px = x;
        py = y;
        if ((px - cx) * (px - cx) + (py - cy) * (py - cy) < hole * hole) {
          strokeSilk(run, "0.14", 2.4, CHAMPAGNE);
          strokeSilk(run, i % 4 === 0 ? "0.55" : "0.34", i % 5 === 0 ? 1.05 : 0.6, i % 4 === 0 ? CHAMPAGNE : GOLD);
          run = [];
          continue;
        }
        run.push([px, py]);
      }
      strokeSilk(run, "0.16", 2.6, CHAMPAGNE);
      strokeSilk(run, i % 4 === 0 ? "0.62" : "0.4", i % 5 === 0 ? 1.05 : 0.62, i % 4 === 0 ? CHAMPAGNE : GOLD);
    }

    var lattice = w < 720 ? 5 : 7;
    ctx.lineWidth = 0.7;
    for (i = -lattice; i <= lattice; i++) {
      if (i === 0) continue;
      var yy = cy + i * (w < 720 ? 16 : 18);
      ctx.beginPath();
      ctx.moveTo(cx - 180, yy);
      ctx.lineTo(cx - hole - 8, yy);
      ctx.moveTo(cx + hole + 8, yy);
      ctx.lineTo(cx + 180, yy);
      ctx.strokeStyle = GOLD + (0.22 + 0.08 * Math.sin(t * 0.4 + i)) + ")";
      ctx.stroke();
      var xx = cx + i * (w < 720 ? 16 : 18);
      ctx.beginPath();
      ctx.moveTo(xx, cy - 132);
      ctx.lineTo(xx, cy - hole - 6);
      ctx.moveTo(xx, cy + hole + 6);
      ctx.lineTo(xx, cy + 132);
      ctx.strokeStyle = GOLD + "0.2)";
      ctx.stroke();
    }

    var rings = w < 720 ? 3 : 4;
    for (i = 0; i < rings; i++) {
      rad = hole + 18 + i * 22;
      ctx.beginPath();
      for (s = 0; s <= 80; s++) {
        ang = (s / 80) * Math.PI * 2 + t * 0.06;
        wob = 1 + Math.sin(ang * 3 + t * 0.25 + i) * 0.012;
        px = cx + Math.cos(ang) * rad * wob;
        py = cy + Math.sin(ang) * rad * 0.78 * wob;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = i % 2 ? CHAMPAGNE + "0.45)" : GOLD + "0.32)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    if (running && !reduce) raf = requestAnimationFrame(draw);
  }

  function start() {
    if (running) return;
    running = true;
    if (!t0) t0 = performance.now();
    raf = requestAnimationFrame(draw);
  }
  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  resize();
  window.addEventListener("resize", function () {
    resize();
    if (!running) draw(t0 || performance.now());
  });

  if (reduce) {
    draw(0);
    return;
  }
  if ("IntersectionObserver" in window) {
    var watch = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) start();
      else stop();
    }, { threshold: 0.08 });
    watch.observe(canvas);
  } else {
    start();
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (!reduce) start();
  });
})();
