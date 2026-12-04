(function () {
  "use strict";
  var back = document.getElementById("thread-canvas");
  var mark = document.querySelector(".thread-seal");
  if (!back || !back.getContext) return;
  var bctx = back.getContext("2d", { alpha: true });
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

  function outward(i, u, t, w, h, focus, n) {
    var angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    angle += Math.sin(i * 2.1) * 0.09;
    var down = Math.max(0, Math.sin(angle));
    var base = focus.r + 5;
    var far = Math.hypot(w, h) * (0.42 + 0.14 * (0.5 + 0.5 * Math.sin(i * 1.37)));
    far *= 1 - down * 0.58;
    var dist = base + u * (far - base);
    var sway = (w < 720 ? 7 : 13) * u * u;
    var wave = Math.sin(u * 5.4 + t * 0.32 + i * 0.8) * sway;
    wave += Math.sin(u * 2.3 - t * 0.16 + i) * sway * 0.55;
    var c = Math.cos(angle);
    var s = Math.sin(angle);
    var x = focus.cx + c * dist - s * wave;
    var y = focus.cy + s * dist + c * wave;
    var dx = x - focus.cx;
    var dy = y - focus.cy;
    var rad = Math.hypot(dx, dy);
    var minR = focus.r + 4;
    if (rad < minR && rad > 0) {
      x = focus.cx + (dx / rad) * minR;
      y = focus.cy + (dy / rad) * minR;
    }
    return [x, y];
  }

  function paint(ctx, t, w, h, focus) {
    var n = w < 720 ? 22 : 40;
    var segs = w < 720 ? 18 : 28;
    var i, s, run;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (i = 0; i < n; i++) {
      run = [];
      for (s = 0; s <= segs; s++) run.push(outward(i, s / segs, t, w, h, focus, n));
      strokeSilk(ctx, run, "0.22", 2.1, CHAMPAGNE);
      strokeSilk(ctx, run, i % 4 === 0 ? "0.62" : "0.4", i % 5 === 0 ? 1.05 : 0.7, GOLD);
    }
  }

  function draw(now) {
    var w = back.clientWidth;
    var h = back.clientHeight;
    var t = reduce ? 2.4 : (now - t0) / 1000;
    paint(bctx, t, w, h, focal());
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
