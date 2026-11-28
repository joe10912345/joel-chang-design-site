  /* Show the page content once the first layout passes have run (site.js hid it with .jcd-boot) (Joel 2026-11-28:
     "還有其他地方也是這樣嗎? 請檢查" - logo, top images, phone positions, title bars jumped after the page appeared).
     Last in ORDER.txt, so every other ready() has run; the short wait covers the title bars' 50 ms pass. */
  ready(function () { setTimeout(function () { document.documentElement.classList.remove('jcd-boot'); }, 70); });
