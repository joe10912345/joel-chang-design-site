  /* Home "Works" category words (Defense ... Experimental): a short bounce when pressed (Joel 2026-11-29: "首頁的這幾個，
     當我按下去要彈一下"). Pressing plays the bounce (CSS home/works-category-bounce.css), then the page opens ~0.26s later
     so the bounce is seen - still one click / one tap. Touch taps are opened by one-tap-links.js, which waits the same
     time for links marked data-jcd-bounce. Modifier clicks (new tab) open at once. Reduced motion: no bounce, no wait.
     Phone, iPad and computer. */
  var JCD_BOUNCE_WAIT = 260;   /* ms: also read by one-tap-links.js (window.__jcdBounceWait) */
  window.__jcdBounceWait = JCD_BOUNCE_WAIT;
  ready(function () {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var sel = 'a:is(.style-mujxykae__root, .style-mp2gbz8a__root, .style-muksgg1g__root, .style-mp2gc8ur3__root, .style-mp2z7axw__root, .style-mp2z7d7b6__root)';
    [].forEach.call(document.querySelectorAll(sel), function (a) {
      a.setAttribute('data-jcd-bounce', '');
      var pop = function () { a.classList.remove('jcd-pop'); void a.offsetWidth; a.classList.add('jcd-pop'); };
      a.addEventListener('pointerdown', pop);
      a.addEventListener('animationend', function () { a.classList.remove('jcd-pop'); });
      a.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
        var href = a.href; if (!href) return;
        e.preventDefault(); if (!a.classList.contains('jcd-pop')) pop();   /* keyboard Enter: bounce too */
        setTimeout(function () { location.href = href; }, JCD_BOUNCE_WAIT);
      });
    });
  });
