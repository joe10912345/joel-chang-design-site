  /* Show the page content once the first layout passes have run (site.js hid it with .jcd-boot) (Joel 2026-11-28;
     tightened from 70ms to 30ms on Joel 2026-12-03 so the hero appears promptly without a black-screen delay). */
  ready(function () { setTimeout(function () { document.documentElement.classList.remove('jcd-boot'); }, 30); });
