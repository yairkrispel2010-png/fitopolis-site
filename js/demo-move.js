/* ההדגמה, התנועה בתוך הדף: סימון ארוחה, מספר שמתחלף, גרף שמשנה צורה, וכרטיס שנפתח. בלי ספריות ובלי תמונות.
   הדף עצמו נכתב מחדש בבת אחת (js/demo.js). כאן רק מראים את הדרך מהישן לחדש: before זוכר מה היה, after מזיז. */
(function () {
  'use strict';
  var STD = 'cubic-bezier(0.2, 0, 0, 1)', GROW = 400;
  function all(root, q) { return [].slice.call(root.querySelectorAll(q)); }
  function mute(n) { [n].concat(all(n, '*')).forEach(function (x) { x.removeAttribute('data-act'); x.removeAttribute('data-k'); x.removeAttribute('id'); }); n.setAttribute('aria-hidden', 'true'); n.inert = true; return n; }
  function gone(n) { return function () { n.remove(); }; }

  // הכרטיס שמתחת למספרים, או הארוחה הבאה בדף התזונה
  function boxOf(st) { var c = st.querySelector('.n-count'), n = c ? c.nextElementSibling : st.querySelector('.n-eat') && st.querySelector('.n-eat').closest('.n-card'); return n && /(^| )(n-open|l-card|n-card)( |$)/.test(n.className) ? n : null; }
  function boxAt(st, i) { return i < 0 ? null : st.firstElementChild && st.firstElementChild.children[i] || null; }
  function place(st, n) { return n && st.firstElementChild ? [].indexOf.call(st.firstElementChild.children, n) : -1; }

  /* ── הגרף ─────────────────────────────────────────────────────────── */
  function points(d) { var n = d.match(/-?[\d.]+/g).map(Number), out = [[n[0], n[1]]]; for (var i = 2; i + 5 < n.length; i += 6) out.push([n[i + 4], n[i + 5]]); return out; }
  function curve(P) { var d = 'M' + P[0][0].toFixed(1) + ',' + P[0][1].toFixed(1); for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], c = ((a[0] + b[0]) / 2).toFixed(1); d += ' C' + c + ',' + a[1].toFixed(1) + ' ' + c + ',' + b[1].toFixed(1) + ' ' + b[0].toFixed(1) + ',' + b[1].toFixed(1); } return d; }
  function high(P, x) { for (var i = 1; i < P.length; i++) if (x <= P[i][0]) { var a = P[i - 1], b = P[i], t = b[0] - a[0] ? Math.max(0, (x - a[0]) / (b[0] - a[0])) : 1; return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t); } return P[P.length - 1][1]; }
  function line(svg) { return svg.querySelectorAll('path')[1]; }
  function bend(svg, from) {
    var ln = line(svg), ar = svg.querySelector('path'), end = ln.getAttribute('d'), area = ar.getAttribute('d'), P = points(end), foot = area.slice(end.length), cs = all(svg, 'circle'), t0 = performance.now();
    var was = P.map(function (p) { return high(from, p[0]); });
    (function step(t) {
      if (!ln.isConnected) return;
      var x = Math.max(0, Math.min(1, (t - t0) / GROW)), e = 1 - Math.pow(1 - x, 3), N = P.map(function (p, i) { return [p[0], was[i] + (p[1] - was[i]) * e]; }), d = x < 1 ? curve(N) : end;
      ln.setAttribute('d', d); ar.setAttribute('d', x < 1 ? d + foot : area);
      cs.forEach(function (c, i) { c.setAttribute('cy', N[i >> 1][1].toFixed(1)); });
      if (x < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ── לפני ואחרי ───────────────────────────────────────────────────── */
  function before(ph) {
    var st = ph.stage, b = boxOf(st), tile = function (n) { var y = n.querySelector('.body'); return { act: n.querySelector('.head').getAttribute('data-act'), body: y, h: y ? y.offsetHeight : 0, eaten: !!n.querySelector('.eaten') }; };
    return { top: st.scrollTop, box: b, at: place(st, b), html: b ? b.innerHTML : '', h: b ? b.offsetHeight : 0,
      nums: all(st, '.n-tile').map(function (n) { var m = n.querySelector('.num'); return { act: n.getAttribute('data-act'), num: m, text: m.textContent, x: m.offsetLeft, y: m.offsetTop, w: m.offsetWidth, on: n.classList.contains('on'), done: !!n.querySelector('.done') }; }),
      tiles: all(st, '.k-tile').map(tile),
      charts: all(st, 'svg.k-chart').map(function (s) { return line(s).getAttribute('d'); }),
      words: all(st, '.k-varhead .txt, .k-bignum, .k-from').map(function (n) { return n.innerHTML; }) };
  }
  function after(ph, was) {
    var st = ph.stage;
    all(st, '.n-tile').forEach(function (n) {
      var o = was.nums.filter(function (x) { return x.act === n.getAttribute('data-act'); })[0], m = n.querySelector('.num'), ok = n.querySelector('.done'); if (!o) return;
      if (ok && !o.done) ok.animate({ scale: [0.4, 1], opacity: [0, 1] }, { duration: 300, delay: 160, easing: STD, fill: 'backwards' });
      if (o.text === m.textContent || o.on !== n.classList.contains('on')) return;
      var g = mute(o.num); g.style.cssText = 'position:absolute;left:' + o.x + 'px;top:' + o.y + 'px;width:' + o.w + 'px';
      n.appendChild(g); g.animate({ opacity: [1, 0] }, { duration: 160, fill: 'forwards' }).finished.then(gone(g), gone(g));
      m.animate({ opacity: [0, 1], translate: ['0 6px', '0 0'] }, { duration: 240, delay: 160, easing: STD, fill: 'backwards' });
    });
    all(st, '.k-tile').forEach(function (n) { fold(n, was.tiles); });
    st.scrollTop = was.top;                                           // הגובה הישן חזר, ואיתו המקום
    var b = boxOf(st) || boxAt(st, was.at);
    if (b && was.box && place(st, b) === was.at && b.innerHTML !== was.html) swap(b, was);
    var cs = all(st, 'svg.k-chart'); if (cs.length === was.charts.length) cs.forEach(function (s, i) { if (line(s).getAttribute('d') !== was.charts[i]) bend(s, points(was.charts[i])); });
    var ws = all(st, '.k-varhead .txt, .k-bignum, .k-from'); if (ws.length === was.words.length) ws.forEach(function (n, i) { if (n.innerHTML !== was.words[i]) n.animate({ opacity: [0, 1] }, { duration: 240, delay: 100, fill: 'backwards' }); });
  }
  // הכרטיס מקבל את הגובה החדש, הישן נעלם מהר, והחדש נכנס מצד תחילת הקריאה
  function swap(b, was) {
    var cs = getComputedStyle(b), h = b.offsetHeight, old = document.createElement('div'), kids = [].slice.call(b.children);
    while (was.box.firstChild) old.appendChild(was.box.firstChild);
    mute(old); old.className = 'm-old'; old.style.padding = cs.padding;
    b.classList.add('m-box'); b.appendChild(old);
    old.animate({ opacity: [1, 0] }, { duration: 120, fill: 'forwards' }).finished.then(gone(old), gone(old));
    kids.forEach(function (k) { k.animate({ opacity: [0, 1], translate: ['24px 0', '0 0'] }, { duration: 380, delay: 100, easing: 'cubic-bezier(.05,.7,.1,1)', fill: 'backwards' }); });
    var end = function () { b.classList.remove('m-box'); };
    b.animate({ height: [was.h + 'px', h + 'px'] }, { duration: GROW, easing: STD }).finished.then(end, end);
  }
  // שורה שנפתחת גדלה לגובה שלה, ושורה שנסגרת מתכווצת ונעלמת
  function fold(n, list) {
    var head = n.querySelector('.head'), o = list.filter(function (x) { return x.act === head.getAttribute('data-act'); })[0], y = n.querySelector('.body'), chev = head.querySelector('.chev'); if (!o) return;
    if (y && o.body) {                                                // נשארה פתוחה, והסימון השתנה
      var mark = y.querySelector('.k-eatrow, .k-eatctl');
      if (mark && !!y.querySelector('.eaten') !== o.eaten) { mark.animate({ opacity: [0, 1], scale: [0.94, 1] }, { duration: 250, easing: STD }); var t = head.querySelector('.v-trainee'); if (t) t.animate({ opacity: [0, 1], scale: [0.4, 1] }, { duration: 300, easing: STD }); }
      return;
    }
    if (!y && !o.body) return;
    var w = document.createElement('div'), open = !!y; w.className = 'm-fold';
    if (open) { n.insertBefore(w, y); w.appendChild(y); } else { w.appendChild(mute(o.body)); n.appendChild(w); }
    var h = open ? y.offsetHeight : o.h, end = function () { if (open && w.parentNode) w.parentNode.insertBefore(y, w); w.remove(); };
    if (chev) chev.animate({ transform: open ? ['rotate(0deg)', 'rotate(180deg)'] : ['rotate(180deg)', 'rotate(0deg)'] }, { duration: 200, easing: STD });
    w.animate({ height: open ? ['0px', h + 'px'] : [h + 'px', '0px'], opacity: open ? [0.3, 1] : [1, 0] }, { duration: GROW, easing: STD, fill: 'both' }).finished.then(end, end);
  }

  /* ── סימון הארוחה: הכפתור הופך לסימון, וי קטן עף אל המספר, ואז הדף מתעדכן ───── */
  function eat(ph, btn, icon, commit) {
    if (!btn || !btn.isConnected || !btn.animate || ph.eatNow) return false;
    var num = ph.stage.querySelector('.n-tile[data-act="ttile:meals"] .num'), at = num ? 600 : 520, T = [], bits = [];
    var later = function (ms, f) { T.push(setTimeout(f, ms)); };
    ph.eatNow = function () { T.forEach(clearTimeout); bits.forEach(function (b) { b.remove(); }); ph.eatNow = null; commit(); };
    btn.setAttribute('aria-disabled', 'true');
    later(100, function () {
      var word = document.createElement('span'); word.className = 'm-word'; while (btn.firstChild) word.appendChild(btn.firstChild); btn.appendChild(word);
      btn.classList.add('is-stamp');
      word.animate({ opacity: [1, 0] }, { duration: 110, fill: 'forwards' });
      later(110, function () { word.innerHTML = icon('check', 'bi') + 'נאכל'; word.animate({ opacity: [0, 1] }, { duration: 140, fill: 'forwards' }); });
    });
    if (num) later(250, function () {
      var scr = ph.stage.parentNode, o = scr.getBoundingClientRect(), k = o.width / scr.offsetWidth || 1, a = btn.getBoundingClientRect(), b = num.getBoundingClientRect(), s = ph.stage.getBoundingClientRect();
      if (b.bottom < s.top) return;                                    // המספר גלול החוצה
      var x0 = (a.left + a.width / 2 - o.left) / k, y0 = (a.top + a.height / 2 - o.top) / k, x1 = (b.left + b.width / 2 - o.left) / k, y1 = (b.top + b.height / 2 - o.top) / k, n = document.createElement('i'), F = [];
      n.className = 'm-tick'; n.setAttribute('aria-hidden', 'true'); n.innerHTML = icon('check', 'bi'); scr.appendChild(n); bits.push(n);
      for (var i = 0; i <= 12; i++) { var t = i / 12; F.push({ transform: 'translate(' + (x0 + (x1 - x0) * t + 34 * Math.sin(Math.PI * t)).toFixed(1) + 'px,' + (y0 + (y1 - y0) * t).toFixed(1) + 'px) scale(' + (1 - 0.25 * t).toFixed(2) + ')', opacity: i === 12 ? 0 : 1 }); }
      n.animate(F, { duration: 350, easing: 'cubic-bezier(.05,.7,.1,1)', fill: 'both' });
    });
    later(at, function () { if (ph.eatNow) ph.eatNow(); });
    return true;
  }
  window.FitMove = { before: before, after: after, eat: eat };
})();
