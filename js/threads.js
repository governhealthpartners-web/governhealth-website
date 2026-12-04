(function () {
  "use strict";
  var back = document.getElementById("thread-canvas");
  var front = document.getElementById("thread-front");
  var mark = document.querySelector(".thread-mark");
  if (!back || !front || !back.getContext) return;
  var bctx = back.getContext("2d", { alpha: true });
  var fctx = front.getContext("2d", { alpha: true });
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var running = false;
  var raf = 0;
  var t0 = 0;
  var GOLD = "rgba(190, 147, 123,";
  var CHAMPAGNE = "rgba(236, 214, 190,";
  var INK = "rgba(88, 72, 64,";

  function fit(canvas, ctx) {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function resize() {
    fit(back, bctx);
    fit(front, fctx);
  }

  function focal() {
    var hero = back.getBoundingClientRect();
    if (!mark) return { cx: hero.width / 2, cy: hero.height * 0.38, r: 120 };
    var box = mark.getBoundingClientRect();
    return {
      cx: box.left + box.width / 2 - hero.left,
      cy: box.top + box.height / 2 - hero.top,
      r: box.width / 2
    };
  }

  function strokeSilk(ctx, pts, alpha, width, color) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    var i, mx, my, last;
    for (i = 1; i < pts.length - 1; i++) {
      mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
      my = (pts[i][1] + pts[i + 1][1]) * 0.5;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    last = pts[pts.length - 1];
    ctx.lineTo(last[0], last[1]);
    ctx.strokeStyle = color + alpha + ")";
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function sample(i, u, t, w, h, focus) {
    var side = i % 2 === 0 ? -1 : 1;
    var x0 = side < 0 ? -40 : w + 40;
    var x = x0 + (focus.cx - x0) * u;
    var dist = Math.min(1, Math.abs(x - focus.cx) / (w * 0.5));
    var chaos = dist * dist;
    var order = 1 - chaos;
    var amp = w < 720 ? 36 : 62;
    var silk = Math.sin(u * 6.2 + t * 0.33 + i * 0.71) * amp * chaos;
    silk += Math.sin(u * 2.4 - t * 0.18 + i * 0.37) * amp * 0.48 * chaos;
    var lane = ((i % 11) - 5) * (w < 720 ? 12 : 16);
    var y = (focus.cy + Math.sin(i * 0.62) * h * 0.2) * chaos + (focus.cy + lane) * order + silk;
    return [x, y];
  }

  function paint(ctx, layer, t, w, h, focus) {
    var n = w < 720 ? 24 : 48;
    var segs = w < 720 ? 18 : 28;
    var i, s, pt, run;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (layer === "front") {
      ctx.save();
      ctx.beginPath();
      ctx.arc(focus.cx, focus.cy, focus.r * 0.98, 0, Math.PI * 2);
      ctx.clip();
    }
    for (i = 0; i < n; i++) {
      if (layer === "front" && i % 2 !== 0) continue;
      run = [];
      for (s = 0; s <= segs; s++) {
        pt = sample(i, s / segs, t, w, h, focus);
        run.push(pt);
      }
      strokeSilk(ctx, run, layer === "front" ? "0.35" : "0.16", layer === "front" ? 2.4 : 2.5, layer === "front" ? INK : CHAMPAGNE);
      strokeSilk(ctx, run, layer === "front" ? "0.85" : (i % 4 === 0 ? "0.62" : "0.42"), layer === "front" ? 1.25 : (i % 5 === 0 ? 1.05 : 0.62), layer === "front" ? INK : (i % 4 === 0 ? CHAMPAGNE : GOLD));
    }
    var lattice = w < 720 ? 6 : 8;
    var step = w < 720 ? 18 : 20;
    var span = layer === "front" ? focus.r : 220;
    ctx.lineWidth = layer === "front" ? 0.9 : 0.65;
    for (i = -lattice; i <= lattice; i++) {
      if (i === 0) continue;
      ctx.beginPath();
      ctx.moveTo(focus.cx - span, focus.cy + i * step);
      ctx.lineTo(focus.cx + span, focus.cy + i * step);
      ctx.moveTo(focus.cx + i * step, focus.cy - span * 0.72);
      ctx.lineTo(focus.cx + i * step, focus.cy + span * 0.72);
      ctx.strokeStyle = (layer === "front" ? INK : GOLD) + (layer === "front" ? "0.45)" : "0.22)");
      ctx.stroke();
    }
    if (layer === "front") ctx.restore();
  }

  function draw(now) {
    var w = back.clientWidth;
    var h = back.clientHeight;
    var t = reduce ? 2.4 : (now - t0) / 1000;
    var focus = focal();
    paint(bctx, "back", t, w, h, focus);
    paint(fctx, "front", t, w, h, focus);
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
    watch.observe(back);
  } else {
    start();
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (!reduce) start();
  });
})();
