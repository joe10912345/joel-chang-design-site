  /* AI Tool Kit films (Joel 2026-12-23): silent recordings play only while on screen (reduced motion: controls instead);
     the brand film starts by itself once half of it is on screen. If the browser blocks sound it starts muted with a
     speaker icon crossed out. A visitor's own pause is respected, and the cover returns at the end. */
  ready(function () {
    var v = [].slice.call(document.querySelectorAll('.fc video.fc-auto'));
    if (v.length) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) {
        v.forEach(function (e) {
          if (e.closest('#comp-fc-hero')) { e.autoplay = false; e.pause(); e.currentTime = 0; }   /* reduced motion: the hero stays a still picture */
          else e.controls = true;
        });
      } else {
        var o = new IntersectionObserver(function (l) {
          l.forEach(function (e) {
            if (e.isIntersecting) { var p = e.target.play(); if (p && p.catch) p.catch(function () {}); }
            else e.target.pause();
          });
        }, { rootMargin: '120px' });
        v.forEach(function (e) { o.observe(e); });
      }
    }
    var b = document.querySelector('.fc .fc-filmbox');
    if (!b) return;
    var f = b.querySelector('video'), btn = b.querySelector('.fc-filmplay'), snd = b.querySelector('.fc-filmsound');
    var seen = false, stopped = false, auto = false, blocked = false;
    var part = document.body.classList.contains('device-mobile-optimized') ? .15 : .5;   /* phone: starts as soon as the film shows */
    /* Quarter volume (Joel 2026-12-23): the sound inside both film files is already that low, because iPhones and iPads
       ignore a volume set here. */
    /* No player bar (Joel 2026-12-23): a click on the film pauses and resumes it, the speaker icon switches the sound. */
    var quiet = false;   /* the visitor switched the sound off */
    function start() { return f.play(); }
    function label() {
      btn.setAttribute('aria-label', b.classList.contains('on') ? 'Pause the film' : 'Play the film');
      snd.setAttribute('aria-label', f.muted ? 'Turn the sound on' : 'Turn the sound off');
      snd.classList.toggle('off', f.muted);
    }
    function cover() { b.classList.remove('on'); snd.hidden = true; label(); }
    btn.addEventListener('click', function () {
      if (blocked) { f.muted = false; return; }
      if (!f.paused) { f.pause(); return; }
      stopped = false; f.muted = quiet; start().catch(cover);
    });
    snd.addEventListener('click', function () { sound(); });
    f.addEventListener('volumechange', function () { if (!f.muted) blocked = false; label(); });
    f.addEventListener('play', function () { b.classList.add('on'); snd.hidden = false; label(); });
    /* The icon stays in the corner of the film (Joel 2026-12-24). The see-through site header can slide over it and take
       the clicks, so a click on an empty part of the header, right above the icon, counts as a click on the icon. */
    var hdr = document.getElementById('SITE_HEADER'), hot = false;
    function over(e) {
      if (snd.hidden || !hdr || !e.target.closest || !hdr.contains(e.target) || e.target.closest('a, button, input, [role="button"], [tabindex="0"]')) return false;
      var r = snd.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    }
    function sound() { quiet = !f.muted; f.muted = quiet; }
    document.addEventListener('click', function (e) { if (over(e)) { e.preventDefault(); e.stopPropagation(); sound(); } }, true);
    document.addEventListener('mousemove', function (e) {
      var h = over(e);
      if (h !== hot) { hot = h; snd.classList.toggle('hot', h); hdr.style.cursor = h ? 'pointer' : ''; }
    }, { passive: true });
    /* Sound was blocked: the first click or key press anywhere on the page switches it on. */
    function wake(e) {
      if (!blocked || b.contains(e.target) || over(e) || (navigator.userActivation && !navigator.userActivation.isActive)) return;
      f.muted = false;
    }
    document.addEventListener('click', wake, true);
    if (navigator.userActivation) document.addEventListener('pointerup', wake, true);   /* a tap on bare background sends no click on phones */
    document.addEventListener('keydown', wake, true);
    f.addEventListener('pause', function () { if (!auto && !f.ended && seen) { stopped = true; cover(); } auto = false; });
    f.addEventListener('ended', function () { cover(); f.load(); });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver) return;
    function away() { if (!f.paused) { auto = true; f.pause(); } }
    function here() {
      if (!seen || document.hidden || stopped || !f.paused) return;
      start().catch(function (e) {
        if (e && e.name === 'AbortError' && f.paused) { setTimeout(here, 60); return; }   /* its file was just put back (films load ahead, below) */
        if (!e || e.name !== 'NotAllowedError') return;
        f.muted = true; blocked = true; start().catch(cover);
      });
    }
    new IntersectionObserver(function (l) {
      seen = l[l.length - 1].intersectionRatio >= part;
      if (seen) here(); else away();
    }, { threshold: [0, part] }).observe(b);
    document.addEventListener('visibilitychange', function () { if (document.hidden) away(); else here(); });
  });
  /* Films load before they are reached (Joel 2026-12-25: "手機板剛滑到影片時就會自動播放，而不是卡在空白畫面"): each one starts
     loading about one and a half screens ahead, and its cover stays behind it until the first picture is there. In a
     chapter only the film shown loads; the next one follows when it plays. Data saver: loads only when it plays. If the
     phone refuses to start a film by itself (iPhone low power mode), the next touch starts the silent films in view. */
  ready(function () {
    var v = [].slice.call(document.querySelectorAll('.fc video[preload="none"]'));
    v.forEach(function (e) { if (e.poster) e.style.background = 'url("' + e.poster + '") center/100% 100% no-repeat'; });
    if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!(navigator.connection && navigator.connection.saveData)) {
      /* One at a time, the nearest first, so the films do not take the connection from each other. A film left far behind
         before it was complete stops loading and starts again when it comes near (the main film from where it stopped). */
      var near = [], busy = null, wait = 0;
      function whole(e) { var b = e.buffered; return b.length && e.duration && b.end(b.length - 1) > e.duration - .3; }
      function next() {
        clearTimeout(wait); busy = null;
        var h = innerHeight / 2, best = 1e9;
        near.forEach(function (e) {
          if (e.preload === 'auto' || (e.closest('.fc-chain') && !e.closest('.fc-cur'))) return;
          var r = e.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - h);
          if (d < best) { best = d; busy = e; }
        });
        if (busy) { busy.preload = 'auto'; wait = setTimeout(next, 4000); }
      }
      var o = new IntersectionObserver(function (l) {
        l.forEach(function (e) {
          var f = e.target, i = near.indexOf(f);
          if (e.isIntersecting) {
            if (i < 0) near.push(f);
            if (f.__jcdSrc) {
              var go = !f.paused && !f.closest('.fc-filmbox');   /* already asked to play: putting the file back cancels that */
              f.src = f.__jcdSrc; f.__jcdSrc = '';
              if (go) f.play().catch(function () {});
              if (f.__jcdAt) f.addEventListener('loadedmetadata', function () { f.currentTime = f.__jcdAt; }, { once: true });
            }
          } else if (i >= 0) {
            near.splice(i, 1);
            if (!whole(f)) {
              f.__jcdSrc = f.src; f.__jcdAt = f.closest('.fc-filmbox') ? f.currentTime : 0;
              f.preload = 'none'; f.removeAttribute('src'); f.load();
            }
            if (f === busy) busy = null;
          }
        });
        if (!busy) next();
      }, { rootMargin: '150% 0px' });
      v.forEach(function (e) {
        ['canplaythrough', 'suspend', 'error'].forEach(function (t) { e.addEventListener(t, function () { if (e === busy) next(); }); });
        o.observe(e);
      });
    }
    document.addEventListener('touchend', function () {
      [].forEach.call(document.querySelectorAll('.fc video'), function (e) {
        if (!e.muted || !e.paused || e.ended || e.closest('.fc-filmbox') || (e.closest('.fc-chain') && !e.closest('.fc-cur'))) return;
        var r = e.getBoundingClientRect(), h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
        if (h > r.height * .35) e.play().catch(function () {});
      });
    }, { passive: true });
  });
  /* Chapters: one window per chapter, the next film starts when one ends, a step can be picked at any time. */
  ready(function () {
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches || !window.IntersectionObserver;
    [].forEach.call(document.querySelectorAll('.fc .fc-chain'), function (c) {
      var tabs = [].slice.call(c.querySelectorAll('[role="tab"]')), figs = [].slice.call(c.querySelectorAll('.fc-stage > figure'));
      var vids = figs.map(function (f) { return f.querySelector('video'); }), cur = 0, seen = false, raf = 0, hold = 0, fade = 0;
      function bar(i, v) { tabs[i].firstElementChild.style.transform = 'scaleX(' + v + ')'; }
      function play() { var p = vids[cur].play(); if (p && p.catch) p.catch(function () {}); }
      /* The next film fades in over the last picture of the one before, then starts (Joel 2026-12-23: "轉場有點硬"). */
      function settle() { clearTimeout(fade); fade = 0; c.classList.remove('fc-swap'); figs.forEach(function (f) { f.classList.remove('fc-was'); }); }
      function go(i) {
        var was = cur, soft = !still && c.classList.contains('on') && i !== was && figs[was].classList.contains('fc-cur');
        clearTimeout(hold); settle();
        vids[cur].pause(); cancelAnimationFrame(raf); cur = i;
        figs.forEach(function (f, k) { f.classList.toggle('fc-cur', k === i); });
        tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; bar(k, k < i ? 1 : 0); });
        if (soft || vids[i].currentTime) vids[i].currentTime = 0;   /* also swaps the cover for the first frame, so nothing jumps after the fade */
        if (soft) {
          figs[was].classList.add('fc-was'); c.classList.add('fc-swap');
          fade = setTimeout(function () { settle(); if (seen) play(); }, 720);
        } else if (seen) play();
      }
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { go(i); });
        t.addEventListener('keydown', function (e) {
          var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
          e.preventDefault(); go((i + d + tabs.length) % tabs.length); tabs[cur].focus();
        });
      });
      vids.forEach(function (v, i) {
        if (still) { v.controls = true; return; }
        v.addEventListener('ended', function () { if (i === cur) hold = setTimeout(function () { go((i + 1) % vids.length); }, 500); });
        v.addEventListener('playing', function () {
          vids[(i + 1) % vids.length].preload = 'auto';
          cancelAnimationFrame(raf);   /* 'playing' comes again after every network stall */
          (function tick() { if (i !== cur || v.paused) return; if (v.duration) bar(i, v.currentTime / v.duration); raf = requestAnimationFrame(tick); })();
        });
      });
      c.classList.add('on'); go(0);
      if (!still) new IntersectionObserver(function (l) {
        seen = l[l.length - 1].isIntersecting;
        if (!seen) vids[cur].pause(); else if (!fade && !vids[cur].ended) play();
      }, { threshold: document.body.classList.contains('device-mobile-optimized') ? .1 : .25 }).observe(c.querySelector('.fc-stage'));
    });
    var row = document.querySelector('.fc .fc-row'), ar = [].slice.call(document.querySelectorAll('.fc .fc-arrow'));
    if (!row) return;
    function ends() {
      ar[0].disabled = row.scrollLeft < 4;
      ar[1].disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 4;
    }
    ar.forEach(function (b) {
      b.addEventListener('click', function () {
        row.scrollBy({ left: b.dataset.dir * (row.children[1].offsetLeft - row.children[0].offsetLeft) * 2, behavior: still ? 'auto' : 'smooth' });
      });
    });
    row.addEventListener('scroll', ends, { passive: true }); ends();
  });
  /* Open buttons fill with blue when they come into view, and empty below it (Joel 2026-12-24) */
  ready(function () {
    var l = document.querySelectorAll('.fc .atk-link');
    if (!l.length || !window.IntersectionObserver) return;
    var o = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.intersectionRatio >= .5) e.target.classList.add('atk-full');
        else if (!e.isIntersecting && e.boundingClientRect.top > 0) e.target.classList.remove('atk-full');
      });
    }, { rootMargin: '0px 0px -2% 0px', threshold: [0, .5] });   /* as soon as the button shows (Joel 2026-12-24: "提早一點填滿") */
    [].forEach.call(l, function (e) { o.observe(e); });
  });
