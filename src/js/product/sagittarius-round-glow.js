  /* Sagittarius Laptop: a soft glow spreads out behind the two round persona photos (Joel 2026-11-29: "這兩張圓圈圖背景要
     光暈動態發散", "各自產品的主題顏色", "光暈太透明了，明顯點", "擴散範圍太大了，小小的即可"). Three halo layers per photo, the
     animation and colours live in src/css/product/sagittarius-round-glow.css. The colour follows the photo: 13 (man in the
     blue jacket) = Modern Urban Elite, Tranquil Blue-Gray; 11 (grey suit) = Classic Executive, Matte Gold. Every platform. */
  ready(function () {
    ['comp-mol5rwxt', 'comp-mol5rwxu6'].forEach(function (id) {
      var c = document.getElementById(id), img = c && c.querySelector('img');
      if (!img || c.querySelector('.jcd-sag-halo')) return;
      c.classList.add('jcd-sag-glow', /sagittarius-laptop-13-/.test(img.getAttribute('src')) ? 'jcd-sag-urban' : 'jcd-sag-exec');
      ['', ' b', ' c'].forEach(function (k) { var h = document.createElement('div'); h.className = 'jcd-sag-halo' + k; h.setAttribute('aria-hidden', 'true'); c.insertBefore(h, c.firstChild); });
    });
  });
