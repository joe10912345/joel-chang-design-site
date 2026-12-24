  /* Home "Selected": the AI Tool Kit tile moves (Joel 2026-12-24: "讓深色版的圖動起來"). A silent 7s loop lies over the
     still picture: the blue line travels up and down and turns finished products into line drawings. It loads when the
     tile comes near the screen, plays only while on screen, and its first frame is the still picture, so nothing jumps.
     Reduced motion, data saver or a blocked video: the still picture stays. Phone uses the small file. */
  ready(function () {
    var a = document.querySelector('#pro-gallery-container-comp-mnpgav5j a[data-jcd-link="ai-tool-kit"]');
    var img = a && a.querySelector('img');
    if (!img || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (navigator.connection && navigator.connection.saveData) return;
    var phone = document.body.classList.contains('device-mobile-optimized'), v = null;
    function make() {
      v = document.createElement('video');
      v.className = 'jcd-tile-film'; v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
      v.addEventListener('playing', function () { v.classList.add('on'); });
      v.src = img.getAttribute('src').replace(/media\/home\/.*$/, 'video/home/home-video-01-' + (phone ? '400p' : '800p') + '.mp4');
      img.closest('.gallery-item-content').appendChild(v);
    }
    new IntersectionObserver(function (l) {
      var e = l[l.length - 1];
      if (e.isIntersecting) { if (!v) make(); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (v) v.pause();
    }, { rootMargin: '100px' }).observe(a.querySelector('.gallery-item-container'));
  });
