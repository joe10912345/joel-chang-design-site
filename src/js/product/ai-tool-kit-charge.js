  /* AI Tool Kit "Who it's for": the three cards charge from left to right with scrolling, one after the other, and empty
     again when the page is scrolled back (Joel 2026-12-24). The fill chases the scroll position, so it surges and settles. */
  ready(function () {
    var box = document.querySelector('.fc .fc-band-who .c3');
    if (!box || /[?&]tool=/.test(location.search)) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cards = [].slice.call(box.children), phone = document.body.classList.contains('device-mobile-optimized');
    var now = cards.map(function () { return 0; }), raf = 0, last = 0;
    box.classList.add('fc-charge');

    function clamp(v) { return Math.max(0, Math.min(1, v)); }
    /* Computer and iPad: one run shared by the row. Phone: every row has its own. */
    function goal() {
      var vh = window.innerHeight || 800;
      if (phone) return cards.map(function (c) { return clamp((vh * .86 - c.getBoundingClientRect().top) / (vh * .22)); });
      var r = box.getBoundingClientRect(), p = clamp((vh * .98 - r.bottom) / (vh * .42)) * cards.length;
      return cards.map(function (c, i) { return clamp(p - i); });
    }
    function step(t) {
      var k = 1 - Math.exp(-Math.min(50, last ? t - last : 16) / 110), moving = false;
      last = t;
      goal().forEach(function (g, i) {
        var d = g - now[i];
        if (Math.abs(d) < .002) now[i] = g; else { now[i] += d * k; moving = true; }
        cards[i].style.setProperty('--f', now[i].toFixed(4));
        cards[i].style.setProperty('--h', Math.min(1, now[i] / .06, (1 - now[i]) / .08).toFixed(3));   /* bright front only while filling */
        cards[i].classList.toggle('fc-on', now[i] > .004);
        if (now[i] > .985) cards[i].classList.add('fc-full'); else if (now[i] < .9) cards[i].classList.remove('fc-full');
      });
      raf = moving ? requestAnimationFrame(step) : 0;
      if (!raf) last = 0;
    }
    function soon() { if (!raf) raf = requestAnimationFrame(step); }
    document.addEventListener('scroll', soon, { passive: true, capture: true });
    window.addEventListener('resize', soon);
    window.addEventListener('load', soon);
    soon();
  });
