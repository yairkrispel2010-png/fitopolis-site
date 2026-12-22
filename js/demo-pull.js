/* ההדגמה, משיכה לרענון בעכבר: העיגול של הלוגו מסתובב עם המשיכה, נסגר כשאפשר לעזוב, ומסתובב בזמן הרענון.
   במגע אין משיכה: גלילה למעלה ולמטה בטלפון שייכת תמיד לדף של האתר. בלי ספריות ובלי תמונות.
   המידות והזמנים מהקוד של האפליקציה (22/12/2026): עיגול 46, טבעת 26, נח 38 מתחת לראש הדף, ורבע מגובה הדף הוא המשיכה המלאה.
   אורך הרענון עצמו הוא של ההדגמה: באפליקציה הוא נמשך עד שהנתונים מגיעים. */
(function () {
  'use strict';
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PAGES = { trainer: ['home', 'clients', 'chat', 'meetings', 'payments'], trainee: ['today', 'nutrition', 'workouts', 'meetings'] };
  var DISC = 46, ROOM = 94, LOAD = 1.5, CLOSE = 0.34, LEAVE = 0.2, TOUCH = -0.03 / 0.81, PART = 0.1;
  function lim(x) { return Math.max(0, Math.min(1, x)); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function wave(t) { return (1 - Math.cos(Math.PI * t)) / 2; }
  function bez(a, b, c, d) {
    var f = function (p, q, s) { return 3 * (1 - s) * (1 - s) * s * p + 3 * (1 - s) * s * s * q + s * s * s; };
    return function (x) { if (x <= 0 || x >= 1) return lim(x); var lo = 0, hi = 1, s = x; for (var i = 0; i < 18; i++) { s = (lo + hi) / 2; if (f(a, c, s) < x) lo = s; else hi = s; } return f(b, d, s); };
  }
  var TURN = bez(0.45, 0.05, 0.4, 1), OUT = bez(0, 0, 0.58, 1), IN = bez(0.42, 0, 1, 1);

  // מצב אחד של העיגול: כמה הסתובב, כמה החצאים רחוקים, וכמה כל חצי חזק
  function pulled(u) { var a = lim(u * 2.5); return { turn: -Math.PI * (1 - u), apart: (1 - Math.sin(u * Math.PI / 2)) * 0.3, a: a, b: a }; }
  function spin(t) {
    var n = Math.floor(t / 2.25), at = t - n * 2.25, b = n > 0 && at < 0.1 ? at + 2.25 : at, leg = function (x, y) { return wave(lim((b - x) / (y - x))); };
    var apart = b < 1.5 ? 0 : b < 1.82 ? PART * leg(1.5, 1.82) : b < 2.15 ? mix(PART, TOUCH, leg(1.82, 2.15)) : mix(TOUCH, 0, leg(2.15, 2.35));
    return { turn: 4 * Math.PI * (n + TURN(lim(at / 1.75))), apart: apart, a: 1, b: 1 };
  }
  function calm(t) { var s = (1 - Math.cos(Math.PI * t)) / 2; return { turn: 0, apart: 0, a: 1 - 0.65 * s, b: 0.35 + 0.65 * s }; }
  function closed(p, u, speed) { var e = 1 - Math.pow(1 - lim(u), 3); return { turn: p.turn + speed * CLOSE / 3 * e, apart: mix(p.apart, TOUCH, e), a: mix(p.a, 1, e), b: mix(p.b, 1, e) }; }

  var count = 0;
  function wire(ph) {
    var d = null, box = null, disc, ring, halves, phase = '', since = 0, way = 0, place = 0, from = 0, last, speed = 0, home, swallow = false;
    function build() {
      var st = ph.stage, id = 'pl' + (++count), cut = 100 * -TOUCH;
      box = document.createElement('div'); box.className = 'pl-box'; box.setAttribute('aria-hidden', 'true');
      box.style.cssText = 'left:' + st.offsetLeft + 'px;top:' + st.offsetTop + 'px;width:' + st.clientWidth + 'px';
      box.innerHTML = '<div class="pl-disc"><svg viewBox="-50 -50 100 100"><defs><clipPath id="' + id + 'l"><rect x="-100" y="-100" width="' + (100 - cut) + '" height="200"/></clipPath><clipPath id="' + id + 'r"><rect x="' + cut + '" y="-100" width="100" height="200"/></clipPath></defs>' +
        '<g><g class="pl-l"><circle r="39.5" clip-path="url(#' + id + 'l)"/></g><g class="pl-r"><circle r="39.5" clip-path="url(#' + id + 'r)"/></g></g></svg></div>';
      disc = box.firstChild; ring = box.querySelector('svg > g'); halves = ring.children;
      st.parentNode.insertBefore(box, st.nextSibling); home = ph.side + '|' + ph.screen;
    }
    function draw(p, alpha, size) {
      disc.style.transform = 'translateY(calc(' + (place * ROOM - DISC - 10).toFixed(2) + 'px * var(--k))) scale(' + size.toFixed(3) + ')'; disc.style.opacity = alpha.toFixed(3);
      ring.setAttribute('transform', 'rotate(' + (p.turn * 180 / Math.PI).toFixed(2) + ')');
      [[-1, p.a], [1, p.b]].forEach(function (h, i) { halves[i].setAttribute('transform', 'translate(' + (h[0] * p.apart * 100).toFixed(2) + ' 0)'); halves[i].setAttribute('opacity', h[1].toFixed(3)); });
    }
    function gone() { if (box) box.remove(); box = null; phase = ''; }
    function go(name) { phase = name; since = performance.now(); }
    function pose(t) { return still ? calm(t) : spin(t); }
    function tick() {
      if (!box || phase === 'pull') return;
      if (ph.side + '|' + ph.screen !== home) { gone(); return; }       // עברו לדף אחר באמצע
      var t = (performance.now() - since) / 1000;
      if (phase === 'load') {
        place = mix(from, 1, OUT(lim(t / 0.15)));
        if (t < LOAD) draw(pose(t), 1, 1);
        else { last = pose(t); speed = still ? 0 : Math.max(0, (last.turn - spin(t - 0.01).turn) / 0.01); go('close'); draw(last, 1, 1); }
      } else if (phase === 'close') { draw(closed(last, t / CLOSE, speed), 1, 1); if (t >= CLOSE) go('leave'); }
      else if (phase === 'leave') { var u = IN(lim(t / LEAVE)); draw(closed(last, 1, speed), 1 - u, 1 - 0.45 * u); if (t >= LEAVE) { gone(); return; } }
      else { var g = lim(t / 0.2); draw(pulled(way * (1 - g)), 1 - g, 1); if (g >= 1) { gone(); return; } }
      requestAnimationFrame(tick);
    }
    function off() { d = null; ph.root.classList.remove('is-pulling'); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); }
    function move(e) {
      if (!d || e.pointerId !== d.id) return;
      var dx = (e.clientX - d.x) / d.u, dy = (e.clientY - d.y) / d.u;
      if (!d.on) {
        if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
        if (dy <= Math.abs(dx) || ph.stage.scrollTop > 0) { off(); return; }
        d.on = true; d.y = e.clientY; dy = 0; phase = 'pull'; build();
        ph.root.classList.add('is-pulling'); window.getSelection().removeAllRanges();
        window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: -1 }));   // הכרטיס שמתחת כבר לא לחוץ
      }
      way = lim(dy / d.full); place = way * 1.5; draw(pulled(way), 1, 1);
    }
    function up(e) {
      if (!d || e.pointerId !== d.id) return;
      var on = d.on; off(); if (!on) return;
      swallow = true; setTimeout(function () { swallow = false; }, 60);    // הלחיצה שהדפדפן שולח בסוף הגרירה
      from = place; go(way >= 1 && e.type === 'pointerup' ? 'load' : 'back'); requestAnimationFrame(tick);
    }
    ph.stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button || d || box || !ph.started || ph.turning || ph.counting || ph.sheetKind || ph.stage.scrollTop > 0) return;
      if (PAGES[ph.side].indexOf(ph.screen) < 0 || e.target.closest('input, textarea')) return;
      var r = ph.stage.getBoundingClientRect(), k = parseFloat(getComputedStyle(ph.root).getPropertyValue('--k')) || 1;
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, u: k * (r.width / ph.stage.offsetWidth || 1), full: ph.stage.clientHeight / k / 4, on: false };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
    ph.stage.addEventListener('dragstart', function (e) { if (d) e.preventDefault(); });
    ph.root.addEventListener('click', function (e) { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
  }
  window.FitPull = { wire: wire };
})();
