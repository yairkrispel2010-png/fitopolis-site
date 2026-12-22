/* ההדגמה, המגע: החלקה בסרגל התחתון ובקפסולות, והסימון שמחליק למקום החדש. בלי ספריות ובלי תמונות.
   הכללים והזמנים מהקוד של האפליקציה (22/12/2026):
   הסרגל והקפסולות — capsule_swipe.dart, bottom_nav_with_fab.dart: מהירות 150 או דרך של 40, דף אחד בכל החלקה, נעצר בקצוות, ובעברית ימינה מתקדם.
   בוחר הטווח הולך כאן כמו הסרגל. באפליקציה הוא הפוך (range_picker.dart), וזו טעות שעוברת לתיקון (הניהול, 22/12/2026).
   הסימון — two_part_strip.dart 400ms, הלשוניות 300ms, הקפסולה המתקפלת 450ms, בוחר הטווח 200ms. */
(function () {
  'use strict';
  var STD = 'cubic-bezier(0.2, 0, 0, 1)';
  var STRIPS = '.dp-nav, .n-catwrap, .n-seg, .n-tabs, .k-range, .b-chips.seg', PICK = '.k-range, .b-chips.seg';

  function wire(ph, choose) {
    var d = null, swiped = false;
    // האפליקציה מודדת ביחידות של טלפון ברוחב מלא; הטלפון שעל המסך קטן ממנו, ולכן גם הסף קטן באותו יחס
    function unit(strip) {
      var k = parseFloat(getComputedStyle(ph.root).getPropertyValue('--k')) || 1, r = strip.getBoundingClientRect();
      return k * (strip.offsetWidth ? r.width / strip.offsetWidth : 1) || 1;
    }
    function drop() {
      d = null;
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', drop);
    }
    function move(e) {
      if (!d || e.pointerId !== d.id) return;
      var dx = (e.clientX - d.x) / d.u, dy = (e.clientY - d.y) / d.u;
      d.log.push([e.timeStamp, e.clientX]); while (d.log.length > 2 && e.timeStamp - d.log[0][0] > 100) d.log.shift();
      if (d.on) return;
      if (Math.abs(dy) > d.slop && Math.abs(dy) > Math.abs(dx)) { drop(); return; }   // גלילה של הדף, לא החלקה
      if (Math.abs(dx) > d.slop) { d.on = true; d.from = e.clientX; }
    }
    function up(e) {
      if (!d || e.pointerId !== d.id) return;
      var g = d; drop();
      if (!g.on) return;
      swiped = true; setTimeout(function () { swiped = false; }, 60);                  // הלחיצה שהדפדפן שולח בסוף הגרירה
      var a = g.log[0], rest = e.timeStamp - g.log[g.log.length - 1][0] > 60, dt = e.timeStamp - a[0];
      var speed = rest || dt < 1 ? 0 : (e.clientX - a[1]) / g.u / dt * 1000, far = (e.clientX - g.from) / g.u;
      var way = Math.abs(speed) >= 150 ? speed : Math.abs(far) >= 40 ? far : 0;
      if (!way || !g.strip.isConnected) return;
      var all = [].slice.call(g.strip.querySelectorAll('[data-act]')), at = all.findIndex(function (b) { return b.classList.contains('on') || b.classList.contains('is-on'); });
      var to = all[at + (way > 0 ? 1 : -1)];
      if (at >= 0 && to) choose(to.getAttribute('data-act'));
    }
    ph.root.addEventListener('pointerdown', function (e) {
      if (d) { drop(); return; }                                                       // אצבע שנייה
      if (e.button || !ph.started || ph.turning || ph.counting) return;
      var strip = e.target.closest && e.target.closest(STRIPS);
      if (!strip) return;
      d = { id: e.pointerId, strip: strip, x: e.clientX, y: e.clientY, u: unit(strip), slop: e.pointerType === 'mouse' ? 4 : 18, on: false, log: [[e.timeStamp, e.clientX]] };
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', drop);
    });
    ph.root.addEventListener('click', function (e) { if (swiped) { swiped = false; e.stopPropagation(); e.preventDefault(); } }, true);
  }

  /* ── הסימון זז למקום החדש ────────────────────────────────────────────── */
  function name(s) { var b = s.querySelector('[data-act]'); return s.className.split(' ')[0] + '|' + (b ? b.getAttribute('data-act').split(':').slice(0, -1).join(':') : ''); }
  function on(s) { return [].slice.call(s.children).filter(function (b) { return b.classList.contains('on'); })[0]; }
  function each(ph, fn) { [].forEach.call(ph.stage.querySelectorAll('.k-catbar, .n-seg, .n-tabs, ' + PICK), fn); }
  function mark(ph) {
    var m = {};
    each(ph, function (s) {
      var b = on(s); if (!b) return;
      m[name(s)] = s.classList.contains('k-catbar') ? { w: [].map.call(s.children, function (c) { return c.offsetWidth; }) }
        : { i: [].indexOf.call(s.children, b), x: b.offsetLeft, w: b.offsetWidth };
    });
    return m;
  }
  function slide(ph, m) {
    each(ph, function (s) {
      var was = m[name(s)], b = on(s); if (!was || !b || !b.animate) return;
      if (was.w.length !== undefined) { fold(s, was.w); return; }
      var i = [].indexOf.call(s.children, b), old = s.children[was.i];
      if (i === was.i || !old) return;
      if (s.matches(PICK)) {
        var full = getComputedStyle(b).backgroundColor;
        b.animate({ backgroundColor: ['transparent', full] }, { duration: 200, easing: STD });
        old.animate({ backgroundColor: [full, 'transparent'] }, { duration: 200, easing: STD });
        return;
      }
      var t = document.createElement('i'), cs = getComputedStyle(b);
      t.className = 'f-thumb'; t.setAttribute('aria-hidden', 'true');
      t.style.cssText = 'left:' + b.offsetLeft + 'px;top:' + b.offsetTop + 'px;width:' + b.offsetWidth + 'px;height:' + b.offsetHeight + 'px;background:' + cs.backgroundColor + ';border-radius:' + cs.borderRadius + ';box-shadow:' + cs.boxShadow;
      s.appendChild(t); s.classList.add('is-sliding');
      var end = function () { t.remove(); s.classList.remove('is-sliding'); };
      t.animate([{ transform: 'translateX(' + (was.x - b.offsetLeft) + 'px)' }, { transform: 'none' }], { duration: s.classList.contains('n-seg') ? 400 : 300, easing: STD }).finished.then(end, end);
    });
  }
  // הקפסולה המתקפלת: כל חלק גדל או מתכווץ לרוחב החדש שלו, והקפסולה נשארת באמצע
  function fold(s, was) {
    var now = [].map.call(s.children, function (c) { return c.offsetWidth; });
    if (now.length !== was.length) return;
    [].forEach.call(s.children, function (c, i) {
      if (Math.abs(now[i] - was[i]) < 1) return;
      c.classList.add('is-folding');
      var full = getComputedStyle(c), pad = full.paddingLeft, gap = full.marginLeft, shut = { width: '0px', paddingLeft: '0px', paddingRight: '0px', marginLeft: '0px', marginRight: '0px', opacity: 0 };
      var open = function (w) { return { width: w + 'px', paddingLeft: pad, paddingRight: pad, marginLeft: gap, marginRight: gap, opacity: 1 }; };
      var end = function () { c.classList.remove('is-folding'); };
      c.animate([was[i] ? open(was[i]) : shut, now[i] ? open(now[i]) : shut], { duration: 450, easing: STD }).finished.then(end, end);
    });
  }
  /* ── מעבר בין דפי הסרגל: הישן נעלם בזמן שהחדש מופיע, 300ms (home_screen.dart, AnimatedSwitcher) ── */
  // הדף הישן עובר כמו שהוא לשכבה שמעל, בלי לחיצות, ונמחק בסוף
  function lift(ph) {
    var page = ph.stage.firstElementChild; if (!page) return null;
    var st = ph.stage, top = st.scrollTop, g = document.createElement('div');
    g.className = 'f-ghost'; g.setAttribute('aria-hidden', 'true'); g.inert = true;
    g.style.cssText = 'left:' + st.offsetLeft + 'px;top:' + st.offsetTop + 'px;width:' + st.clientWidth + 'px;height:' + st.clientHeight + 'px';
    [].forEach.call(page.querySelectorAll('[data-act]'), function (n) { n.removeAttribute('data-act'); });
    page.style.marginTop = -top + 'px'; g.appendChild(page);
    return g;
  }
  function cross(ph, g) {
    [].forEach.call(ph.stage.parentNode.querySelectorAll('.f-ghost'), function (n) { n.remove(); });
    ph.stage.parentNode.insertBefore(g, ph.stage.nextSibling);
    var end = function () { g.remove(); };
    g.animate({ opacity: [1, 0] }, { duration: 300, fill: 'both' }).finished.then(end, end);
    ph.stage.animate({ opacity: [0, 1] }, { duration: 300 });
  }

  /* ── תגובה ללחיצה: המשטח מתכהה, והגודל לא משתנה (press_surface.dart) ──── */
  // כרטיס: הדיו ב-6%. כפתור: צבע הכתב שלו ב-10%. שכבה נפרדת, כדי שתישאר גם כשהמסך מתחלף באמצע הלחיצה
  function press(ph) {
    var ink = null;
    function off() {
      if (!ink) return;
      var n = ink, wait = Math.max(0, 90 - (performance.now() - n._t)); ink = null;
      n.animate({ opacity: [1, 0] }, { duration: 200, delay: wait, fill: 'forwards' }).finished.then(function () { n.remove(); }, function () { n.remove(); });
    }
    ph.root.addEventListener('pointerdown', function (e) {
      off();
      var b = e.target.closest && e.target.closest('[data-act]');
      if (e.button || !b || b.disabled || !ph.started || ph.turning || ph.counting || !b.animate || b.hasAttribute('data-drag')) return;
      var box = b.closest('.dp-sheet, .dp-navwrap, .dp-screen'), view = ph.stage.contains(b) ? ph.stage : box;
      var o = box.getBoundingClientRect(), s = o.width / box.offsetWidth || 1, r = b.getBoundingClientRect(), v = view.getBoundingClientRect(), cs = getComputedStyle(b);
      var n = document.createElement('i'), cut = function (x) { return Math.max(0, x / s).toFixed(1) + 'px'; };
      n.className = 'f-ink'; n.setAttribute('aria-hidden', 'true'); n._t = performance.now();
      n.style.cssText = 'left:' + (r.left - o.left) / s + 'px;top:' + (r.top - o.top) / s + 'px;width:' + r.width / s + 'px;height:' + r.height / s + 'px;border-radius:' + cs.borderRadius +
        ';clip-path:inset(' + cut(v.top - r.top) + ' ' + cut(r.right - v.right) + ' ' + cut(r.bottom - v.bottom) + ' ' + cut(v.left - r.left) + ')';
      n.innerHTML = '<i style="background:' + (b.tagName === 'BUTTON' ? cs.color + ';opacity:.1' : '#14212A;opacity:.06') + '"></i>';
      box.appendChild(n); ink = n;
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, off); });
  }
  window.FitFeel = { wire: function (ph, choose) { wire(ph, choose); press(ph); }, mark: mark, slide: slide, lift: lift, cross: cross };
})();
