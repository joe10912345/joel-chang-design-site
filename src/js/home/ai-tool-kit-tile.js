  /* The AI Tool Kit picture moves on Home ("Selected" tile, Joel 2026-12-24: "讓深色版的圖動起來") and on the Experimental
     page (its card, Joel 2026-12-24: "類別頁的圖片也改成動態"). A silent loop lies over the still picture: the blue line
     moves gently, the products float. It loads when the picture comes near the screen, plays only while on screen, and its
     first frame is the still picture, so nothing jumps. Reduced motion, data saver or a blocked video: the still picture
     stays. Phone uses the small file.
     It stands still while the card is zoomed (Joel 2026-12-24: "zoom in 時動態圖就應該暫停"): the zoom then has a still
     picture to move, and the loop goes on from the same frame when the mouse leaves and the zoom is back (.8s). */
  ready(function () {
    if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (navigator.connection && navigator.connection.saveData) return;
    var phone = document.body.classList.contains('device-mobile-optimized');
    function film(img, box, file, card) {
      if (!img || !box) return;
      var v = null, seen = false, held = false, back = 0;
      function go() { if (!v) return; if (seen && !held) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
      function make() {
        v = document.createElement('video');
        v.className = 'jcd-tile-film'; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
        v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
        v.addEventListener('playing', function () { v.classList.add('on'); });
        v.src = img.getAttribute('src').replace(/media\/.*$/, 'video/' + file + '.mp4');
        box.appendChild(v);
      }
      new IntersectionObserver(function (l) {
        var e = l[l.length - 1];
        seen = e.isIntersecting;
        if (seen && !v) make();
        go();
      }, { rootMargin: '100px' }).observe(box);
      function hold(on) { clearTimeout(back); if (on) { held = true; go(); } else if (held) back = setTimeout(function () { held = false; go(); }, 800); }
      if (!card) return;
      if (card.matches('a.item-link-wrapper')) {   /* Home: the zoom follows this class (selected-grid.js), also in the gaps between tiles */
        new MutationObserver(function () { hold(card.classList.contains('jcd-hot-tile')); }).observe(card, { attributes: true, attributeFilter: ['class'] });
      } else if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
        card.addEventListener('mouseenter', function () { hold(true); });
        card.addEventListener('mouseleave', function () { hold(false); });
      }
    }
    var t = document.querySelector('#pro-gallery-container-comp-mnpgav5j a[data-jcd-link="ai-tool-kit"] img');
    film(t, t && t.closest('.gallery-item-content'), 'home/home-video-04-' + (phone ? '400p' : '800p'), t && t.closest('a'));
    var c = document.querySelector('#img_comp-moqmsofv13[src*="experimental-02-"]');
    film(c, c && c.parentElement, phone ? 'home/home-video-04-400p' : 'experimental/experimental-video-03-914p', c && c.closest('.gpDCD5'));
  });
