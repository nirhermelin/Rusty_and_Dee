// Mobile menu
(function () {
  var btn = document.querySelector('.menu'), nav = document.getElementById('nav');
  if (!btn || !nav) return;
  function set(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Close' : 'Menu';
  }
  function isOpen() { return nav.classList.contains('open'); }
  btn.addEventListener('click', function () { set(!isOpen()); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) { set(false); btn.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (isOpen() && !e.target.closest('.head')) set(false);
  });
  // Tabbing out of the menu closes it, so it never hides the item in focus.
  nav.addEventListener('focusout', function (e) {
    if (isOpen() && e.relatedTarget && !e.relatedTarget.closest('.head')) set(false);
  });
})();

// Boarding dates: no past dates, and pick-up after drop-off.
(function () {
  var a = document.getElementById('b-in'), b = document.getElementById('b-out');
  if (!a || !b) return;
  function iso(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  a.min = b.min = iso(new Date());
  function check() {
    b.setCustomValidity(a.value && b.value && b.value <= a.value ? 'Pick-up needs to be after drop-off.' : '');
  }
  a.addEventListener('input', check);
  b.addEventListener('input', check);
})();

// Forms: no server on a static site, so a request opens the visitor's email app,
// addressed to the kennel, with the answers filled in. The address lives in each form's
// action (set in build.py), which also covers visitors without JavaScript.
// Swap for a form service at launch if preferred.
document.querySelectorAll('form.f').forEach(function (f) {
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var lines = [];
    f.querySelectorAll('input,textarea').forEach(function (el) {
      var v = el.value.trim();
      if (v) lines.push(el.name + ': ' + v.replace(/\r?\n/g, '\r\n'));
    });
    window.location.href = f.getAttribute('action').split('?')[0] +
      '?subject=' + encodeURIComponent(f.dataset.subject) +
      '&body=' + encodeURIComponent(lines.join('\r\n'));
    var msg = f.querySelector('.fmsg');
    if (msg) { msg.hidden = false; msg.focus(); }
  });
});

// The K9 in the hero: buttons give commands, dog.js draws it. Without WebGL the still pictures swap instead.
(function () {
  var box = document.querySelector('.k9');
  if (!box) return;
  var still = box.querySelector('.k9-still'), canvas = box.querySelector('.k9-canvas'), say = box.querySelector('.k9-say'),
      woof = box.querySelector('.woof'), btns = box.querySelectorAll('[data-k9]'), dog = null, timer;
  var LINES = {
    sit: 'Good. Now it watches you.',
    down: 'Down, and it stays down until you say so.',
    stand: 'Up and ready.',
    paw: 'Nice to meet you, too.',
    speak: 'Only when asked.'
  };
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var n = b.dataset.k9;
      btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      say.textContent = LINES[n];
      still.src = 'img/dog-' + n + '.webp';
      if (dog) dog.command(n);
      clearTimeout(timer);
      woof.classList.remove('on');
      if (n === 'speak') timer = setTimeout(function () {
        woof.classList.add('on');
        timer = setTimeout(function () { woof.classList.remove('on'); }, 1300);
      }, 260);
    });
  });
  function load(src, next) { var e = document.createElement('script'); e.src = src; e.onload = next; document.body.appendChild(e); }
  // The still picture shows first; the live dog loads after everything else.
  function boot() { load('dog-model.js', function () { load('dog.js', live); }); }
  function live() {
    if (!window.K9) return;
    dog = window.K9(canvas, {
      onready: function () { box.classList.add('live'); },
      onlost: function () { box.classList.remove('live'); dog = null; }
    });
  }
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
})();

// Movement plays once, when a piece is first seen. Nothing is tied to the scrollbar, so scrolling stays smooth.
(function () {
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var coin = document.querySelector('.coin-in');
  var once = document.querySelectorAll('.leash,.scene,.coin');
  if (!calm.matches && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); } });
    }, { threshold: .55 });
    once.forEach(function (el) { el.classList.add('wait'); io.observe(el); });
  }
  if (!window.matchMedia('(hover: hover)').matches) return;
  // The patch and the service tiles lean toward the pointer when it is over them.
  function lean(el, target, ax, ay, k) {
    el.addEventListener('pointermove', function (e) {
      if (calm.matches) return;
      var r = el.getBoundingClientRect();
      target.style.setProperty(ay, (((e.clientX - r.left) / r.width - .5) * k).toFixed(1) + 'deg');
      target.style.setProperty(ax, ((.5 - (e.clientY - r.top) / r.height) * k * .8).toFixed(1) + 'deg');
    });
    el.addEventListener('pointerleave', function () { target.style.removeProperty(ax); target.style.removeProperty(ay); });
  }
  document.querySelectorAll('.tilt').forEach(function (t) { lean(t, t, '--tx', '--ty', 8); });
  if (coin) lean(coin.closest('.pw-photo'), coin, '--rx', '--ry', 60);
})();
