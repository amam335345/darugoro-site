  document.querySelectorAll('.brew .copy').forEach(function (button) {
    var label = button.textContent;
    button.addEventListener('click', function () {
      var text = button.parentElement.querySelector('code').textContent;
      navigator.clipboard.writeText(text).then(function () {
        button.textContent = button.dataset.done;
        setTimeout(function () { button.textContent = label; }, 1600);
      });
    });
  });
  // 目盛り: 今見ているトラックの番号を光らせる。
  // 目盛りのすぐ下まで来たトラックを「今」とする。押した番号は、そのトラックが目盛りの下にある間はそのまま光らせる
  // （短いトラックはページの終わりで上まで来ないため）
  document.querySelectorAll('.ruler').forEach(function (ruler) {
    var links = Array.prototype.slice.call(ruler.querySelectorAll('a'));
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var picked = -1;
    // 目盛りが上に貼り付いたときの下端
    function edge() { return ruler.offsetHeight + 24; }
    function update() {
      var line = edge(), current = -1;
      targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top <= line) current = i; });
      var last = targets[targets.length - 1];
      if (last && last.getBoundingClientRect().bottom < 0) current = -1;
      if (picked >= 0) current = picked;
      links.forEach(function (a, i) { a.classList.toggle('on', i === current); });
      var on = links[current];
      if (on && ruler.scrollWidth > ruler.clientWidth) {
        var left = on.offsetLeft - ruler.clientWidth / 2 + on.offsetWidth / 2;
        ruler.scrollLeft = left;
      }
    }
    links.forEach(function (a, i) { a.addEventListener('click', function () { picked = i; setTimeout(update, 50); }); });
    // ほかのページ内リンクを押したら、固定をやめる
    document.addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('a[href^="#"]');
      if (link && links.indexOf(link) < 0 && picked >= 0) { picked = -1; setTimeout(update, 50); }
    });
    // 自分でスクロールしたら、押した番号の固定をやめる
    ['wheel', 'touchstart', 'keydown'].forEach(function (type) {
      window.addEventListener(type, function () { if (picked >= 0) { picked = -1; setTimeout(update, 50); } }, { passive: true });
    });
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

/* ヒーローの動画: 1本目が終わったら2本目、2本目が終わったら1本目へ。下のボタンで選べる */
(function () {
  var vids = { 'hero-logic': document.getElementById('hero-logic'), 'hero-settings': document.getElementById('hero-settings') };
  if (!vids['hero-logic'] || !vids['hero-settings']) return;
  var order = ['hero-logic', 'hero-settings'];
  var buttons = document.querySelectorAll('.vtabs button');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(id, play) {
    order.forEach(function (k) {
      var v = vids[k], on = k === id;
      v.classList.toggle('on', on);
      if (on) { v.currentTime = 0; if (play) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
      else v.pause();
    });
    for (var i = 0; i < buttons.length; i++) buttons[i].setAttribute('aria-pressed', buttons[i].getAttribute('data-movie') === id ? 'true' : 'false');
  }
  order.forEach(function (k, i) {
    vids[k].loop = false;
    vids[k].addEventListener('ended', function () { show(order[(i + 1) % order.length], true); });
  });
  vids['hero-logic'].addEventListener('playing', function () { vids['hero-settings'].preload = 'auto'; }, { once: true });
  for (var j = 0; j < buttons.length; j++) buttons[j].addEventListener('click', function () { show(this.getAttribute('data-movie'), true); });
  if (still) { vids['hero-logic'].removeAttribute('autoplay'); vids['hero-logic'].pause(); }
})();
