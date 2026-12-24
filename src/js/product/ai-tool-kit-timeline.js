  /* AI Tool Kit 2022-2026 timeline: the line travels station by station on its own clock (Joel 2026-12-23).
     Scroll only decides how far it may go; every stop shows arrive, hold and depart, however fast the page is scrolled.
     Covers computer and iPad (horizontal) and phone (vertical). 2026 stays unlit until the line reaches it. */
  ready(function () {
    var tl = document.querySelector('.fc .tl');
    if (!tl) return;
    var bar = tl.querySelector('.tlbar');
    var items = [].slice.call(tl.querySelectorAll('li[id^="comp-fc-tl-"]'));
    if (!bar || items.length < 2) return;

    var TRAVEL = 850, HOLD = 520;
    var phone = document.body.classList.contains('device-mobile-optimized');
    var dots = items.map(function (li) { return li.querySelector(':scope > span'); });
    if (dots.indexOf(null) > -1) return;
    var last = items.length - 1, start = 0, stops = [], pos = 0;

    /* Dot centres along the line, in unzoomed px from the timeline edge. */
    function measure() {
      var z = window.__jcdZoom || 1, r = tl.getBoundingClientRect();
      var c = items.map(function (li, i) {
        var l = li.getBoundingClientRect();
        return phone ? (l.top - r.top) / z + dots[i].offsetTop + dots[i].offsetHeight / 2
          : (l.left - r.left) / z + dots[i].offsetLeft + dots[i].offsetWidth / 2;
      });
      start = c[0];
      stops = c.map(function (v) { return v - start; });
      bar.style[phone ? 'top' : 'left'] = start.toFixed(1) + 'px';
      bar.style[phone ? 'height' : 'width'] = stops[last].toFixed(1) + 'px';
      if (!phone) bar.style.right = 'auto';
    }
    function draw(head) {
      var i = Math.min(last - 1, Math.floor(pos)), d = stops[i] + (stops[i + 1] - stops[i]) * (pos - i);
      bar.style.transform = (phone ? 'scaleY(' : 'scaleX(') + (d / (stops[last] || 1)).toFixed(4) + ')';
      if (!spark) return;
      spark.style.opacity = head.toFixed(3);
      /* The trail grows out of the station it left, never behind it. */
      var grow = Math.min(1, (d - stops[i]) / (phone ? 40 : 64)).toFixed(3);
      spark.style.transform = (phone ? 'translateY(' : 'translateX(') + (start + d).toFixed(1) + (phone ? 'px) scaleY(' : 'px) scaleX(') + grow + ')';
    }

    var spark = null;
    var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || /[?&]tool=/.test(location.search)) {
      items.forEach(function (li) { li.classList.add('fc-tl-on'); });
      tl.classList.add('fc-tl-ready');
      pos = last;
      var still = function () { measure(); draw(0); };
      still();
      window.addEventListener('load', still);
      window.addEventListener('resize', still);
      return;
    }

    spark = document.createElement('span');
    spark.className = 'tlspark';
    spark.setAttribute('aria-hidden', 'true');
    tl.insertBefore(spark, bar.nextSibling);
    tl.classList.add('fc-tl-ready');

    var at = -1, target = -1, busy = false, timer = 0, raf = 0;

    function arrive(i) {
      at = i;
      pos = i;
      draw(0);
      items[i].classList.add('fc-tl-on', 'fc-tl-hit', 'fc-tl-stop');
      busy = true;
      timer = setTimeout(function () { busy = false; next(); }, HOLD);
    }
    function depart() {
      var from = at, t0 = 0;
      busy = true;
      items[from].classList.remove('fc-tl-stop');
      raf = requestAnimationFrame(function step(t) {
        if (!t0) t0 = t;
        var u = Math.min(1, (t - t0) / TRAVEL);
        pos = from + (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
        draw(Math.min(1, u / .18, (1 - u) / .14));
        if (u < 1) raf = requestAnimationFrame(step); else arrive(from + 1);
      });
    }
    function next() {
      if (busy || at >= target) return;
      if (at < 0) arrive(0); else depart();
    }
    function reset() {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      busy = false;
      at = target = -1;
      pos = 0;
      items.forEach(function (li) { li.classList.remove('fc-tl-on', 'fc-tl-hit', 'fc-tl-stop'); });
      draw(0);
    }

    var tick = 0;
    function update() {
      tick = 0;
      var vh = window.innerHeight || 800, top = tl.getBoundingClientRect().top;
      if (top > vh) { if (at > -1 || busy) reset(); return; }
      var reach = -1;
      if (!phone) reach = top < vh * .8 ? last : -1;
      else dots.forEach(function (d, i) { if (d.getBoundingClientRect().top < vh * .78) reach = i; });
      if (reach > target) { target = reach; next(); }
    }
    function soon() { if (!tick) tick = requestAnimationFrame(update); }
    function relayout() { measure(); draw(0); soon(); }
    document.addEventListener('scroll', soon, { passive: true, capture: true });
    window.addEventListener('resize', relayout);
    window.addEventListener('load', relayout);
    relayout();
  });
