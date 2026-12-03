// الزجاجة تتبع الماوس داخل العقد
if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
  document.querySelectorAll(".niche").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--x", ((e.clientX - r.left) / r.width * 2 - 1).toFixed(2));
      el.style.setProperty("--y", ((e.clientY - r.top) / r.height * 2 - 1).toFixed(2));
    });
    el.addEventListener("pointerleave", function () {
      el.style.removeProperty("--x");
      el.style.removeProperty("--y");
    });
  });
}

// رسم الطبقات: يُرسم بالخط عند ظهوره، وتتباعد طبقاته حسب قرب المؤشر
(function () {
  var fig = document.querySelector(".fig");
  if (!fig) return;
  fig.querySelectorAll("path,ellipse").forEach(function (e) { e.setAttribute("pathLength", "1"); });
  var s = 0, ts = 0, px = 0, tpx = 0, raf = 0;
  function paint() { fig.style.setProperty("--s", s.toFixed(3)); fig.style.setProperty("--px", px.toFixed(3)); }
  function tick() {
    s += (ts - s) * 0.12; px += (tpx - px) * 0.12; paint();
    raf = (Math.abs(ts - s) > 0.002 || Math.abs(tpx - px) > 0.002) ? requestAnimationFrame(tick) : 0;
  }
  function go() { if (!raf) raf = requestAnimationFrame(tick); }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { s = 0.7; paint(); return; }

  fig.classList.add("pre");
  function reveal() {
    fig.classList.remove("pre"); fig.classList.add("drawn");
    if (matchMedia("(hover: none)").matches) {   // الموبايل: تفكيك واحد تلقائي ثم يعود
      setTimeout(function () { ts = 1; go(); }, 2600);
      setTimeout(function () { ts = 0; go(); }, 4400);
    }
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { io.disconnect(); reveal(); }
    }, { threshold: 0.35 });
    io.observe(fig);
  } else { reveal(); }

  fig.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    var r = fig.getBoundingClientRect();
    var nx = (e.clientX - r.left) / r.width * 2 - 1, ny = (e.clientY - r.top) / r.height * 2 - 1;
    ts = Math.min(1, Math.max(0, (1 - Math.hypot(nx, ny) * 0.8) * 1.25));
    tpx = nx; go();
  });
  fig.addEventListener("pointerleave", function (e) { if (e.pointerType !== "touch") { ts = 0; tpx = 0; go(); } });
  fig.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse") { ts = ts > 0.5 ? 0 : 1; go(); }
  });
})();
