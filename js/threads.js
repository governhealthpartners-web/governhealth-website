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
    var x = -24 + (w + 48) * u;
    var dist = Math.min(1, Math.abs(x - focus.cx) / (w * 0.46));
    var chaos = dist * dist;
    var order = 1 - chaos;
    var amp = w < 720 ? 26 : 48;
    var silk = Math.sin(u * 5.2 + t * 0.28 + i * 0.73) * amp * chaos;
    silk += Math.sin(u * 2.05 - t * 0.15 + i * 0.41) * amp * 0.42 * chaos;
    var lanes = w < 720 ? 5 : 7;
    var spread = Math.min(focus.r * 0.78, w < 720 ? 72 : 120);
    var lane = ((i % lanes) - (lanes - 1) / 2) * (spread / Math.max(1, lanes - 1));
    var yLoose = focus.cy + Math.sin(i * 0.85) * h * 0.16 + silk;
    var y = yLoose * chaos + (focus.cy + lane) * order;
    return [x, y];
  }

  function paint(ctx, layer, t, w, h, focus) {
    var n = w < 720 ? 18 : 36;
    var segs = w < 720 ? 20 : 32;
    var i, s, pt, run, near;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (i = 0; i < n; i++) {
      if (layer === "front" && i % 2 !== 0) continue;
      run = [];
      for (s = 0; s <= segs; s++) {
        pt = sample(i, s / segs, t, w, h, focus);
        if (layer === "front") {
          near = (pt[0] - focus.cx) * (pt[0] - focus.cx) + (pt[1] - focus.cy) * (pt[1] - focus.cy);
          if (near > focus.r * focus.r * 1.05) {
            strokeSilk(ctx, run, "0.28", 1.8, CHAMPAGNE);
            strokeSilk(ctx, run, "0.55", 0.9, GOLD);
            run = [];
            continue;
          }
        }
        run.push(pt);
      }
      strokeSilk(ctx, run, layer === "front" ? "0.3" : "0.15", layer === "front" ? 1.8 : 2.2, CHAMPAGNE);
      strokeSilk(ctx, run, layer === "front" ? "0.62" : (i % 4 === 0 ? "0.55" : "0.36"), layer === "front" ? 0.95 : (i % 5 === 0 ? 1 : 0.6), GOLD);
    }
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
