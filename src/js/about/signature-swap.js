  /* About signature (Joel 2026-11-29: "about 的 joel chang 簽名，滑鼠 hover 上去後請變成這張圖"): with the mouse on it the
     "Joel Chang" signature cross-fades to the "Tzu I Chang" signature (about-07, from data-jcd-alt on the img), like the
     About portrait. Touch (phone, iPad): press and hold shows it, letting go returns (portrait rule, Joel 2026-11-27).
     The second image fits the same box (left-aligned, centred in height), so the layout never moves. Runs after
     signature-reveal.js, whose left-to-right reveal still plays on the first signature. CSS: about/signature-swap.css */
  ready(function () {
    var img = document.getElementById('img_comp-mujp6oap'), alt = img && img.getAttribute('data-jcd-alt');
    var comp = document.getElementById('comp-mujp6oap'); if (!alt || !comp) return;
    var b = document.createElement('img'); b.className = 'jcd-sigswap-b'; b.src = alt; b.alt = ''; b.setAttribute('aria-hidden', 'true'); b.decoding = 'async';
    var host = img.parentElement; if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.appendChild(b); comp.classList.add('jcd-sigswap');
    var touch = document.body.classList.contains('device-mobile-optimized') || window.__jcdTablet || (window.matchMedia && matchMedia('(hover: none)').matches);
    if (touch) {
      comp.classList.add('jcd-sigswap-touch');
      var on = function () { comp.classList.add('jcd-on'); }, off = function () { comp.classList.remove('jcd-on'); };
      comp.addEventListener('touchstart', on, { passive: true });
      ['touchend', 'touchcancel'].forEach(function (n) { comp.addEventListener(n, off, { passive: true }); });
      comp.addEventListener('pointerdown', on);
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { comp.addEventListener(n, off); });
      comp.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }
  });
