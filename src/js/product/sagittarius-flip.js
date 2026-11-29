  /* Sagittarius Laptop, photo 06 (top view of the keyboard): the lid "opens and closes" while scrolling, like Joel's Wix
     page (Joel 2026-11-29: "06圖我想做成像我wix的做法，滑鼠滾動時，剛滾下去時很大，畫面中間正常，滾下去再變大。這樣就有開合效果").
     Measured on the Wix page: a rotateX about the photo centre with perspective, flat when the photo's centre is at ~55% of
     the screen height; coming in from below the top edge (screen) leans toward the viewer, going out upward the bottom
     edge (trackpad) does. Strength set by Joel in preview/mockups/sagittarius-3d.html ("透視變形太大了" -> "大點"):
     perspective 0.8 x the photo width, at most 58°. Phone, iPad and computer (it follows scrolling, not the mouse);
     still with prefers-reduced-motion. Rects and innerHeight are both window px, so the zoom (site.js) cancels out. */
  ready(function () {
    var comp = document.getElementById('comp-mrir6to6');
    if (!comp || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var el = comp.firstElementChild || comp, raf = 0, PERSP = 0.8, MAX = 58, PER = 75, FLAT = 0.55;
    el.style.transformOrigin = '50% 50%';
    function upd() {
      raf = 0;
      var r = comp.getBoundingClientRect(); if (!r.height) return;
      var k = (r.top + r.height / 2) / window.innerHeight;   /* 0 = photo centre at the top of the screen, 1 = at the bottom */
      if (k < -1 || k > 2) return;                           /* far off screen: leave it */
      var a = Math.max(-MAX, Math.min(MAX, -PER * (k - FLAT)));
      el.style.transform = 'perspective(' + Math.round(comp.offsetWidth * PERSP) + 'px) rotateX(' + a.toFixed(2) + 'deg)';
    }
    function kick() { if (!raf) raf = requestAnimationFrame(upd); }
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    window.addEventListener('load', kick);
    upd();
  });
