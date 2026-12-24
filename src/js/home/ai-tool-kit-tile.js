  /* The AI Tool Kit picture moves on Home ("Selected" tile, Joel 2026-12-24: "讓深色版的圖動起來") and on the Experimental
     page (its card, Joel 2026-12-24: "類別頁的圖片也改成動態"). A silent loop lies over the still picture: the blue line
     moves gently, the products float. It loads when the picture comes near the screen, plays only while on screen, and its
     first frame is the still picture, so nothing jumps. Reduced motion, data saver or a blocked video: the still picture
     stays. Phone uses the small file. */
  ready(function () {
    if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (navigator.connection && navigator.connection.saveData) return;
    var phone = document.body.classList.contains('device-mobile-optimized');
    function film(img, box, file) {
      if (!img || !box) return;
      var v = null;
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
        if (e.isIntersecting) { if (!v) make(); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else if (v) v.pause();
      }, { rootMargin: '100px' }).observe(box);
    }
    var t = document.querySelector('#pro-gallery-container-comp-mnpgav5j a[data-jcd-link="ai-tool-kit"] img');
    film(t, t && t.closest('.gallery-item-content'), 'home/home-video-02-' + (phone ? '400p' : '800p'));
    var c = document.querySelector('#img_comp-moqmsofv13[src*="experimental-02-"]');
    film(c, c && c.parentElement, 'experimental/experimental-video-01-' + (phone ? '400p' : '914p'));
  });
