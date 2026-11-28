  /* Top header size (Joel 2026-11-28: "三個平台的頂部菜單與 logo 再縮小"): jcd-config.js headerScale for this platform becomes
     --jcd-header-scale on <html>; header-scale.css scales the logo group and the menu group (phone: the logo and the menu
     button) from their own edges, so they never meet. */
  (function () {
    var S = window.JCD_CONFIG && window.JCD_CONFIG.headerScale; if (!S) return;
    function set() {
      var h = document.documentElement, phone = document.body && document.body.classList.contains('device-mobile-optimized');
      var v = phone ? S.phone : h.classList.contains('jcd-tab-portrait') ? S.ipadPortrait : window.__jcdTablet ? S.ipadLandscape : S.desktop;
      if (v) h.style.setProperty('--jcd-header-scale', String(v));
      /* upward lift, same platform pick (Joel 2026-11-28: "能再靠上一點嗎") */
      var L = window.JCD_CONFIG.headerLift || {};
      var l = phone ? L.phone : h.classList.contains('jcd-tab-portrait') ? L.ipadPortrait : window.__jcdTablet ? L.ipadLandscape : L.desktop;
      h.style.setProperty('--jcd-header-lift', (l || 0) + 'px');
    }
    /* Computer + iPad: logo and menu each pushed to their own side so the side gap equals the gap above the logo
       (Joel 2026-11-28: "各自再左右貼邊點，最好跟上緣等距"). Measured, so it follows headerScale / headerLift. */
    function edges() {
      var h = document.documentElement, b = document.body;
      if (!b || b.classList.contains('device-mobile-optimized')) return;
      var hd = document.querySelector('header'), logo = document.getElementById('comp-m26ho7tp'), last = document.getElementById('comp-m2768o98');
      if (!hd || !logo || !last) return;
      var z = parseFloat(getComputedStyle(h).zoom) || 1, H = hd.getBoundingClientRect(), L = logo.getBoundingClientRect(), R = last.getBoundingClientRect();
      var gap = L.top - H.top; if (!(gap > 0)) return;
      var cs = getComputedStyle(h), dl = parseFloat(cs.getPropertyValue('--jcd-header-dx-l')) || 0, dr = parseFloat(cs.getPropertyValue('--jcd-header-dx-r')) || 0;
      h.style.setProperty('--jcd-header-dx-l', (dl + (H.left + gap - L.left) / z).toFixed(1) + 'px');
      h.style.setProperty('--jcd-header-dx-r', (dr + (H.right - gap - R.right) / z).toFixed(1) + 'px');
    }
    function all() { set(); setTimeout(edges, 30); }
    ready(all); window.addEventListener('load', function () { all(); setTimeout(all, 900); });
    window.addEventListener('orientationchange', function () { setTimeout(all, 120); setTimeout(all, 700); }); window.addEventListener('resize', all);
  })();
