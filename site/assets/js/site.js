/* Static replacement for the bits of the Wix runtime this site needs.
   Loaded in <head> of every page (no dependencies). */
(function () {
  var mode = window.__STATIC_MODE, alt = window.__ALT_URL;

  /* 1. Desktop <-> mobile layout. The Wix "classic" site has two separate layouts
        (desktop at /, mobile under /m/). Match what live Wix does:
        - phones (touch screen whose short side < 600px) get the mobile layout;
        - tablets (iPad etc.) get the desktop layout, laid out the width jcd-config.js gives (per page type) and scaled to fit;
        - desktop browsers get the desktop layout (a window narrower than 600px gets mobile).
        Add ?layout=desktop or ?layout=mobile to a URL to force one for this tab. */
  /* 0. Opened at a section (page.html#name from jcd-config.js links.anchors, e.g. home "Buildable Execution Mindset"):
        keep the page hidden until custom.js "text-anchors" has scrolled there, so the top of the page never flashes first
        (Joel 2026-11-27: "先跳到產品頁最上面，閃一下後才到我要的頁面"). Never longer than 3 s. */
  try {
    var an = decodeURIComponent((location.hash || '').slice(1));
    if (an && window.JCD_CONFIG && JCD_CONFIG.links && JCD_CONFIG.links.anchors && JCD_CONFIG.links.anchors[an]) {
      document.documentElement.classList.add('jcd-anchoring');
      setTimeout(function () { document.documentElement.classList.remove('jcd-anchoring'); }, 3000);
    }
  } catch (e) {}
  /* 0b. No jumping while the page sets itself up (Joel 2026-11-28: "還有其他地方也是這樣嗎? 請檢查"): the page content (not the
        header) stays invisible until custom.js has run its first layout passes (phone positions, top-image height, title
        bars…), then fades in (src/js/global/boot-reveal.js, style in base.css). Never longer than 2.5 s. 版面就位前先不顯示內容。 */
  document.documentElement.classList.add('jcd-boot');
  setTimeout(function () { document.documentElement.classList.remove('jcd-boot'); }, 2500);
  var touch = false;
  try {
    /* "touch device" = the PRIMARY pointer is a finger. A Windows laptop with a touch screen reports
       maxTouchPoints 10 even when used with a mouse (and on an external monitor), so that alone must not count. */
    var mm = function (q) { return !!(window.matchMedia && matchMedia(q).matches); };
    touch = mm('(pointer: coarse)') || (navigator.maxTouchPoints > 1 && !mm('(pointer: fine)'));
    if (/[?&]tablet=1(&|$)/.test(location.search)) touch = true;   /* preview/devices.html: treat this frame as an iPad */
    var q = (location.search.match(/[?&]layout=(desktop|mobile)/) || [])[1];
    if (q) sessionStorage.setItem('layout', q);
    var pref = sessionStorage.getItem('layout');
    var shortSide = Math.min(screen.width || 9999, screen.height || 9999);
    var phone = touch && shortSide < 600;
    var narrowWindow = !touch && (window.innerWidth || 9999) < 600;
    var want = pref || ((phone || narrowWindow) ? 'mobile' : 'desktop');
    /* keep ?guest=1 etc. (Joel 2026-11-27: /scope -> Defense opens the Guest Area dialog on phones too) */
    if (alt && want !== mode) { var qs = location.search.replace(/[?&]layout=(desktop|mobile)/, '').replace(/^&/, '?'); location.replace(alt + (alt.indexOf('?') < 0 ? qs : '') + location.hash); return; }
  } catch (e) {}
  /* Tablets / touch devices on the desktop layout: the page is laid out a fixed width and scaled to the iPad screen.
     ALL the numbers (scale, iPad side margins, content widths) live in jcd-config.js (loaded before this file);
     the fallbacks below are only used if that file failed to load. 數字都在 jcd-config.js。 */
  window.__jcdTablet = mode === 'desktop' && touch;   /* read by custom.js (iPad landscape full-screen top image) */
  var CFG = window.JCD_CONFIG || null;
  var UI_SCALE = CFG ? CFG.uiScale : 0.85;
  window.__jcdUiScale = UI_SCALE;
  var pageSlug = (location.pathname.replace(/\/index\.html$/, '').replace(/\/+$/, '').split('/').pop() || '').toLowerCase();
  if (pageSlug === 'joel-chang-design-site' || pageSlug === 'site') pageSlug = '';   /* home on GitHub Pages / local */
  function tabletPortrait() {
    if (typeof window.orientation === 'number') return Math.abs(window.orientation) !== 90;
    return window.matchMedia ? matchMedia('(orientation: portrait)').matches : false;
  }
  window.__jcdTabletW = function () { return CFG ? CFG.tabletWidth(pageSlug, tabletPortrait()) : 1440; };
  if (mode === 'desktop' && touch) {
    var vp = document.querySelector('meta[name="viewport"]');
    var setVp = function () {
      if (vp) vp.setAttribute('content', 'width=' + window.__jcdTabletW() + ', user-scalable=yes');
      document.documentElement.classList.toggle('jcd-tab-portrait', tabletPortrait());   /* custom.css: larger menu */
      document.documentElement.classList.add('jcd-tablet');   /* any iPad / tablet on the desktop page (custom.css: larger dialogs) */
    };
    setVp();
    window.addEventListener('orientationchange', function () { setTimeout(setVp, 50); });
    document.addEventListener('DOMContentLoaded', function () {
      document.body.classList.remove('device-mobile-optimized');
      document.body.classList.add('device-mobile-non-optimized');
    });
  }

  /* Wide screens (Joel 2026-11-24): the Wix desktop layout is designed for a ~1300px stage, so on a 1920/2560px
     monitor at 100% it sat small in the middle with wide black bars. Like on his laptop (1920px @125% = 1536 CSS px),
     scale the whole page with CSS zoom so 1536 CSS px of layout always fill the window, times UI_SCALE (above).
     Other scripts read window.__jcdZoom to convert screen px (clientX, getBoundingClientRect) into CSS px. */
  window.__jcdZoom = 1;
  if (mode === 'desktop' && !touch) {
    var ZOOM_REF = CFG ? CFG.desktopRef : 1536, root = document.documentElement;
    var fitZoom = function () {
      var w = window.innerWidth || root.clientWidth || ZOOM_REF;
      var z = Math.round((w > ZOOM_REF ? w / ZOOM_REF : 1) * UI_SCALE * 1000) / 1000;   /* also below 1 now (UI_SCALE) */
      if (z !== window.__jcdZoom) { window.__jcdZoom = z; root.style.zoom = z === 1 ? '' : String(z); }
    };
    fitZoom(); window.addEventListener('resize', fitZoom);
  }

  /* Top header size + position (Joel 2026-11-28: "三個平台的頂部菜單與 logo 再縮小" / "能再靠上一點嗎" / "各自再左右貼邊點，最好跟上緣等距").
     Runs here in <head>, before the first paint, so the logo never shows at the Wix size first and then jumps when the deferred
     custom.js arrives ("切換成 contact 會看到 logo 尺寸跳來跳去"). jcd-config.js headerScale / headerLift per platform ->
     --jcd-header-scale / --jcd-header-lift; computer + iPad: the logo / menu groups are pushed sideways until the side gap equals
     the gap above the logo (--jcd-header-dx-l / -r, measured; the last measurement is kept per window size in sessionStorage
     and put back at once on the next page). Styles: src/css/global/header-scale.css. */
  (function () {
    var C = window.JCD_CONFIG || {}, S = C.headerScale, LF = C.headerLift || {}, h = document.documentElement;
    if (!S) return;
    function pick(o) { return mode === 'mobile' ? o.phone : h.classList.contains('jcd-tab-portrait') ? o.ipadPortrait : window.__jcdTablet ? o.ipadLandscape : o.desktop; }
    function key() { return 'jcd-hdx:' + (h.classList.contains('jcd-tab-portrait') ? 'p' : '') + (window.__jcdTablet ? 't' : 'd') + (window.innerWidth || 0); }
    function set() {
      h.style.setProperty('--jcd-header-scale', String(pick(S) || 1));
      h.style.setProperty('--jcd-header-lift', (pick(LF) || 0) + 'px');
      if (mode === 'mobile') return;
      try { var k = (sessionStorage.getItem(key()) || '').split(','); if (k.length === 2) { h.style.setProperty('--jcd-header-dx-l', k[0] + 'px'); h.style.setProperty('--jcd-header-dx-r', k[1] + 'px'); } } catch (e) {}
    }
    function edges() {
      if (mode === 'mobile') return;
      var hd = document.querySelector('header'), logo = document.getElementById('comp-m26ho7tp'), last = document.getElementById('comp-m2768o98');
      if (!hd || !logo || !last) return;
      var z = parseFloat(getComputedStyle(h).zoom) || 1, H = hd.getBoundingClientRect(), L = logo.getBoundingClientRect(), R = last.getBoundingClientRect();
      var gap = L.top - H.top; if (!(gap > 0)) return;
      var cs = getComputedStyle(h), dl = parseFloat(cs.getPropertyValue('--jcd-header-dx-l')) || 0, dr = parseFloat(cs.getPropertyValue('--jcd-header-dx-r')) || 0;
      var nl = (dl + (H.left + gap - L.left) / z).toFixed(1), nr = (dr + (H.right - gap - R.right) / z).toFixed(1);
      h.style.setProperty('--jcd-header-dx-l', nl + 'px'); h.style.setProperty('--jcd-header-dx-r', nr + 'px');
      try { sessionStorage.setItem(key(), nl + ',' + nr); } catch (e) {}
    }
    function all() { set(); edges(); }
    set();
    document.addEventListener('DOMContentLoaded', edges);
    window.addEventListener('load', function () { edges(); setTimeout(edges, 900); });   /* fonts / late layout */
    window.addEventListener('orientationchange', function () { setTimeout(all, 120); setTimeout(all, 700); });
    window.addEventListener('resize', all);
  })();

  function ready(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn(); }

  ready(function () {
    /* 2. (Entrance / looping Wix motion was removed at export time: all text is static by design.) */

    /* 3. Mobile hamburger menu */
    var tog = document.getElementById('MENU_AS_CONTAINER_TOGGLE'),
        box = document.getElementById('MENU_AS_CONTAINER');
    if (tog && box) {
      var ov = document.getElementById('overlay-MENU_AS_CONTAINER'),
          ct = document.getElementById('container-MENU_AS_CONTAINER');
      var setOpen = function (open) {
        tog.classList.toggle('d0L2ow', open);
        box.classList.toggle('I_VSKP', open);
        box.setAttribute('data-undisplayed', open ? 'false' : 'true');
        tog.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        if (ov) ov.style.cssText = open ? 'opacity:1;visibility:inherit' : '';
        if (ct) ct.style.cssText = open ? 'visibility:inherit' : '';
        document.body.classList.toggle('siteScrollingBlockedIOSFix', open);
      };
      var isOpen = function () { return box.classList.contains('I_VSKP'); };
      tog.addEventListener('click', function () { setOpen(!isOpen()); });
      if (ov) ov.addEventListener('click', function () { setOpen(false); });
      box.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) setOpen(false); });
      /* phone menu: "Works" is the heading of the category list under it, not a way back to the home page (Joel
         2026-11-28: "菜單上我選 works 時不要跳到主畫面"); tapping it does nothing and the menu stays open */
      Array.prototype.forEach.call(box.querySelectorAll('.wixui-vertical-menu__item-label'), function (a) {
        if (a.textContent.trim() !== 'Works') return;
        a.style.cursor = 'default';
        a.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); });
      });
    }

    /* 4. Desktop menu (Wix horizontal menu): hover state on every top-level item, dropdown for "Works" */
    Array.prototype.forEach.call(document.querySelectorAll('li[data-item-depth="0"]'), function (li) {
      var a = li.querySelector('a'), sub = li.querySelector('[data-testid="positionBox"]');
      var on = function () { li.setAttribute('data-hovered', 'true'); if (sub) { li.setAttribute('data-shown', 'true'); a && a.setAttribute('aria-expanded', 'true'); } };
      var off = function () { li.removeAttribute('data-hovered'); li.removeAttribute('data-shown'); if (sub && a) a.setAttribute('aria-expanded', 'false'); };
      li.addEventListener('mouseenter', on); li.addEventListener('mouseleave', off);
      li.addEventListener('focusin', on); li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) off(); });
      /* "Works" itself no longer goes to the home page (Joel 2026-11-28: "菜單上我選 works 時不要跳到主畫面，要跳出菜單就好"):
         a click / tap only opens its list (a second tap on touch closes it); a click elsewhere closes it. Computer + iPad. */
      if (sub && a) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          if (li.hasAttribute('data-shown') && !(window.matchMedia && matchMedia('(hover: hover)').matches)) off(); else on();
        });
        document.addEventListener('click', function (e) { if (li.hasAttribute('data-shown') && !li.contains(e.target)) off(); });
      }
    });

    /* 5. Pro Gallery sliders: arrows scroll the strip one card at a time, prev arrow appears once scrolled
          (as on live); touch swipe / trackpad scroll work natively (overflow-x: auto + scroll-snap). */
    Array.prototype.forEach.call(document.querySelectorAll('.pro-gallery.slider, .pro-gallery .gallery-slider'), function (root) {
      var strip = root.querySelector('.gallery-horizontal-scroll'); if (!strip || strip.__static) return; strip.__static = 1;
            var next = root.querySelector('[data-hook="nav-arrow-next"], .nav-arrow-next');
      var prev = root.querySelector('[data-hook="nav-arrow-prev"], .nav-arrow-prev');
      if (next && !prev) {
        prev = next.cloneNode(true);
        prev.setAttribute('data-hook', 'nav-arrow-prev');
        prev.setAttribute('aria-label', 'Previous Item');
        prev.style.right = ''; prev.style.left = next.style.right || '-46px';
        prev.style.transform = 'scaleX(-1)';
        next.parentNode.insertBefore(prev, next);
      }
      var card = root.querySelector('.gallery-item-container');
      var step = function () {   /* one card in CSS px (scrollLeft units; cards may be resized by custom.js) */
        if (!card) return strip.clientWidth * 0.8;
        var m = parseFloat(getComputedStyle(card).marginLeft) || 10.5; return card.offsetWidth + 2 * m; };
      var sync = function () {
        var max = strip.scrollWidth - strip.clientWidth - 2;
        if (prev) prev.style.display = strip.scrollLeft > 2 ? '' : 'none';
        if (next) next.style.display = strip.scrollLeft < max ? '' : 'none';
      };
      [[next, 1], [prev, -1]].forEach(function (p) {
        if (!p[0]) return;
        p[0].style.opacity = '1'; p[0].style.pointerEvents = 'auto'; p[0].style.cursor = 'pointer';
        p[0].addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); strip.scrollBy({ left: p[1] * step(), behavior: 'smooth' }); });
      });
      strip.addEventListener('scroll', sync, { passive: true }); sync();
    });

    /* 5b. Pro Gallery hover overlays (title + description). Wix renders the overlay only while hovered;
           the export stores the live overlay markup in <template data-pg-hover> and we insert it the same way. */
    var isTouch = (window.matchMedia && matchMedia('(hover: none)').matches);
    var openItem = null;
    Array.prototype.forEach.call(document.querySelectorAll('.gallery-item-container'), function (item) {
      var tpl = item.querySelector('template[data-pg-hover]'); if (!tpl) return;
      if (item.closest('#pro-gallery-container-comp-mnpgav5j')) return;   /* home Selected grid: custom.js "spotlight" (Joel 2026-11-26) */
      var wrapper = item.querySelector('.gallery-item-wrapper'), content = item.querySelector('.gallery-item-content');
      var baseItem = item.className, baseContent = content ? content.className : '';
      var shown = null, leaving = null;
      var show = function () {
        if (shown) return;
        item.className = tpl.getAttribute('data-container-class') || baseItem;
        if (content) content.className = tpl.getAttribute('data-content-class') || baseContent;
        if (leaving) { clearTimeout(leaving.t); leaving.el.remove(); leaving = null; }
        var d = document.createElement('div'); d.innerHTML = tpl.innerHTML; shown = d.firstElementChild;
        if (shown && wrapper) {
          shown.classList.add('jcd-ov'); wrapper.appendChild(shown);
          void shown.offsetWidth; shown.classList.add('jcd-ov-in');   /* soft fade-in, see custom.css */
        }
      };
      var hide = function () {
        if (!shown) return;
        var el = shown; shown = null; el.classList.remove('jcd-ov-in');   /* soft fade-out, then restore */
        leaving = { el: el, t: setTimeout(function () { el.remove(); leaving = null;
          if (!shown) { item.className = baseItem; if (content) content.className = baseContent; } }, 700) };
      };
      item.addEventListener('mouseenter', function () { if (!isTouch) show(); });
      item.addEventListener('mouseleave', function () { if (!isTouch) hide(); });
      item.addEventListener('focusin', show); item.addEventListener('focusout', hide);
      /* Touch (phone, iPad), Joel 2026-11-24: the overlay appears as soon as a finger rests on the tile, like the mouse
         hover on desktop; moving the finger (scrolling the page / swiping the slider) cancels it.
         - tiles that are links (home Works grid): one tap = dark overlay while pressed, then the link opens;
         - tiles without a link (End-to-End slider): the overlay stays after the tap until another tile / elsewhere. */
      var pressT = 0, isLink = !!item.closest('a[href]') || !!item.querySelector('a[href]');
      var touchShow = function () { if (!shown) { if (openItem && openItem !== hide) openItem(); show(); openItem = hide; } };
      item.addEventListener('touchstart', function () { if (!isTouch) return; clearTimeout(pressT); pressT = setTimeout(touchShow, 60); }, { passive: true });
      item.addEventListener('touchmove', function () { clearTimeout(pressT); if (isLink) hide(); }, { passive: true });
      item.addEventListener('touchcancel', function () { clearTimeout(pressT); if (isLink) hide(); }, { passive: true });
      item.addEventListener('click', function (e) {
        if (!isTouch) return;
        clearTimeout(pressT);
        if (isLink) { touchShow(); return; }            /* show it for the moment before the page changes, follow the link */
        if (!shown) { e.preventDefault(); touchShow(); }
      }, true);
    });
    if (isTouch) document.addEventListener('click', function (e) { if (openItem && !(e.target.closest && e.target.closest('.gallery-item-container'))) { openItem(); openItem = null; } });

    /* 6. Wix slideshow galleries (home hero): continuous slide to the left like live Wix
          (4s per slide incl. a 1s cubic-bezier(.87,0,.13,1) push), seamless loop via a cloned first slide,
          swipe on touch, arrows if present. Images are the preloaded "ghost" slides from the export. */
    Array.prototype.forEach.call(document.querySelectorAll('[data-testid="slide-show-gallery"]'), function (g) {
      var srcs = Array.prototype.map.call(g.querySelectorAll('[data-testid="gallery-item-ghost"] img'), function (i) { return i.getAttribute('src'); });
      var item = g.querySelector('[data-testid="gallery-item-item"]'), img = item && item.querySelector('img');
      var counter = g.querySelector('[data-testid="gallery-counter"]');
      if (!img || srcs.length < 2) return;
      var n = srcs.length, idx = 0, DUR = 1000, EVERY = 4000;   /* always the first slide on arrival (Joel 2026-11-26) */
      var pos = img.style.objectPosition || '50% 50%';
      var view = document.createElement('div');
      view.className = 'jcd-slides';
      view.style.cssText = 'position:absolute;inset:0;overflow:hidden;touch-action:pan-y;';
      var track = document.createElement('div');
      track.style.cssText = 'display:flex;height:100%;will-change:transform;';
      /* Loading speed (Joel 2026-11-26): slides 1-2 (and the loop clone of slide 1) load at once, the others once the
         page has finished loading, well before their turn (4s each). The hidden Wix "ghost" copies are lazy in the HTML. */
      var later = [];
      srcs.concat([srcs[0]]).forEach(function (src, k) {
        var im = document.createElement('img'); im.alt = ''; im.draggable = false;
        if (k < 2 || k === srcs.length) im.src = src; else later.push([im, src]);
        im.style.cssText = 'flex:0 0 100%;width:100%;height:100%;object-fit:cover;object-position:' + pos + ';display:block;';
        track.appendChild(im);
      });
      view.appendChild(track);
      item.parentNode.insertBefore(view, item.nextSibling);
      item.style.visibility = 'hidden';
      var loadLater = function () { later.forEach(function (p) { if (!p[0].src) p[0].src = p[1]; }); later = []; };
      if (document.readyState === 'complete') setTimeout(loadLater, 300); else window.addEventListener('load', loadLater);
      setTimeout(loadLater, 3000);   /* in any case before slide 3 comes in (8s) */
      var setX = function (i, anim) {
        track.style.transition = anim ? 'transform ' + DUR + 'ms cubic-bezier(.87,0,.13,1)' : 'none';
        track.style.transform = 'translate3d(' + (-i * 100) + '%,0,0)';
      };
      var label = function () { if (counter) counter.textContent = ((idx % n) + 1) + '/' + n; };
      var busy = false;
      var go = function (d) {
        if (busy) return; busy = true;
        if (d < 0 && idx === 0) { idx = n; setX(idx, false); track.offsetWidth; }   /* wrap backwards via the clone */
        idx += d; setX(idx, true); label();
        setTimeout(function () {
          if (idx >= n) { idx = 0; setX(0, false); }                                  /* clone -> real first, no rewind */
          busy = false;
        }, DUR + 20);
      };
      setX(idx, false); label();
      var timer = setInterval(function () { go(1); }, EVERY);
      var restart = function () { clearInterval(timer); timer = setInterval(function () { go(1); }, EVERY); };
      /* swipe */
      var x0 = null;
      view.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      view.addEventListener('touchend', function (e) {
        if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
        if (Math.abs(dx) > 40) { go(dx < 0 ? 1 : -1); restart(); }
      });
      Array.prototype.forEach.call(g.querySelectorAll('[data-testid="nav-arrow-next"],[data-testid="nav-arrow-prev"]'), function (bt) {
        bt.addEventListener('click', function (e) { e.preventDefault(); go(/prev/i.test(bt.getAttribute('data-testid')) ? -1 : 1); restart(); });
      });
      document.addEventListener('visibilitychange', function () { if (document.hidden) clearInterval(timer); else restart(); });
      /* Back to the home page (Joel 2026-11-26): always start again at the first slide. The back button restores the
         page from the browser's page cache (bfcache) with the slideshow where it was left, so reset it here. */
      window.addEventListener('pageshow', function (e) {
        if (!e.persisted) return;
        busy = false; idx = 0; setX(0, false); label(); restart();
      });
    });

    /* 7. Header show/hide on scroll lives in custom.js (Joel's design). */
  });
})();
