/* ═══ הדמו, "ארבעת הריבועים": תזונה, אימונים, משקל והיקפים נפתחים לדפים שלהם, עם מה שמאחוריהם (22/12/2026)
   נטען אחרי demo-builder.js ולפני demo.js. המבנה, המילים והסדר — מהאפליקציה עצמה.
   הכל נקרא מאותם נתונים של שני הטלפונים: מה שדניאל מסמן מופיע כאן, ומה שהמאמן עורך נרשם ביומן השינויים. ═══ */
window.FitTiles = function (h) {
  'use strict';
  var icon = h.icon, esc = h.esc, B = h.B, KC = 'קק"ל', KG = 'ק"ג', CM = 'ס"מ', MIN = "דק'";
  var DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'], DAYL = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
  function st() { return h.state(); }
  function ltr(x) { return '\u2066' + x + '\u2069'; }
  function num(v) { return String(Math.round(v * 10) / 10); }
  function sign(d, whole) { if (!Math.round(d * 10)) return whole ? '0' : '0.0'; return ltr((d > 0 ? '+' : '−') + (whole ? Math.abs(d) : Math.abs(d).toFixed(1))); }
  function today() { return h.dayAt(0).getDay(); }
  function clock(t) { return h.now() >= t ? t : null; }       // שעה שעוד לא הגיעה היום לא מוצגת

  /* ── נתונים: הכל בימים יחסית להיום ──────────────────────────────────── */
  function weekly(last, vals) { return vals.map(function (kg, i) { return { off: last - 7 * (vals.length - 1 - i), kg: kg }; }); }
  function seed(S) {
    var t = today(), b = -Math.min(2, t), c = -(t + 2);
    S.weights = weekly(-8, [82.4, 82.0, 81.6, 81.8, 81.1, 80.5, 80.1, 80.2, 79.6, 79.0, 78.4, 77.9, 77.3, 76.8]);
    S.tracks = [
      { id: 'waist', name: 'מותן', pts: [85.0, 84.7, 84.4, 84.1, 83.8, 83.5].map(function (v, i) { return { off: -74 + 14 * i, kg: v }; }) },
      { id: 'thigh', name: 'ירך', pts: [59.6, 59.4, 59.2, 59.0, 58.8].map(function (v, i) { return { off: -60 + 14 * i, kg: v }; }) }];
    S.mlog = [{ off: -16, v: 2000, what: 'הוספת מעדן חלבון לביניים בוקר' }, { off: -44, v: 2000, d: -200, what: 'מעבר לחיטוב' }, { off: -100, v: 2200, what: 'תפריט חדש' }];
    S.wlog = [{ off: -30, v: 3, d: 1, what: 'נוסף אימון C – רגליים' }, { off: -100, v: 2, what: 'תוכנית חדשה' }];
    S.str = {
      'לחיצת חזה במוט': weekly(-7, [50, 52.5, 52.5, 55, 55, 57.5, 60]), 'לחיצת כתפיים': weekly(-7, [25, 27.5, 27.5, 30, 30]), 'פרפר בכבלים': weekly(-7, [10, 12.5, 12.5, 15]),
      'חתירה בהרכנה': weekly(b, [30, 32.5, 35, 37.5, 40]), 'כפיפת מרפק': weekly(b, [10, 10, 10, 12.5]),
      'סקוואט': weekly(c, [65, 70, 75, 80]), 'לחיצת רגליים': weekly(c, [90, 100, 110, 120]), 'כפיפת ברך': weekly(c, [27.5, 30, 32.5, 35]) };
    var L = S.wo.list; S.len = {};
    S.len[L[0].id] = weekly(-7, [63, 61, 60, 58]); S.len[L[1].id] = weekly(b, [66, 64, 62]); S.len[L[2].id] = weekly(c, [74, 72, 70]);
    L[1].on = b; L[1].at = '18:42';
    S.aerLog = [];
    S.past = pastOf(S, [1, 3], 0);                                  // אתמול חסרה ארוחה אחת, ושלושה ימים אחורה עוד אחת
  }
  // הימים שכבר עברו השבוע, לפי הארוחות שהיו לו אז; miss — לפני כמה ימים חסרה הארוחה האחרונה
  function pastOf(S, miss, shift) {
    var names = S.menu.list.map(function (m) { return m.name; }), base = names.length === 5 ? [[8, 5], [10, 48], [13, 4], [16, 12], [19, 34]] : [[7, 40], [13, 6], [16, 20], [19, 25]];
    return function (ago) {
      return names.map(function (n, i) { var x = base[i % base.length], m = (x[1] + shift + ago * 7) % 60; return { name: n, at: i === names.length - 1 && miss.indexOf(ago) >= 0 ? null : two(x[0]) + ':' + two(m) }; });
    };
  }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  // רון ושירה: אותם נתונים כמו של דניאל, כל אחד במצב אחר. ימי האימון קבועים בשבוע, ומה שעוד לא הגיע היום לא מסומן
  function seedMore(S) {
    var r = S.p.ron, s = S.p.shira, t = today();
    function fill(P, o) {
      P.weights = weekly(-t, o.kg); P.weighed = true; P.weightLogged = false; P.tracks = o.tracks; P.mlog = o.mlog; P.wlog = o.wlog; P.str = {}; P.len = {}; P.aerLog = []; P.aerobic = o.aer;
      P.wo.list.forEach(function (w, i) {
        var off = o.days[i] - t, on = off < 0 || (off === 0 && h.now() >= o.at[i]), lastOff = on ? off : off - 7;
        w.done = on; if (on) { w.on = off; w.at = o.at[i]; }
        P.len[w.id] = weekly(lastOff, o.len[i]);
        w.ex.forEach(function (e, x) { if (o.str[i][x]) P.str[e.name] = weekly(lastOff, o.str[i][x]); else delete P.str[e.name]; });
      });
      P.menu.list.forEach(function (m, i) { if (o.ate[i] && h.now() >= o.ate[i]) { m.eaten = true; m.at = o.ate[i]; } });
      P.past = pastOf(P, o.miss, o.shift);
    }
    fill(r, { kg: [92.6, 92.1, 91.4, 91.0, 90.5, 90, 89, 89.5, 88, 88.5, 88, 87.5], aer: t >= 2 ? 1 : 0, days: [0, 2, 4], at: ['07:10', '07:25', '07:05'], ate: ['07:55', '10:40', '13:15'], miss: [2], shift: 9,
      tracks: [{ id: 'waist', name: 'מותן', pts: [95, 94.5, 94, 93.5, 93, 92.5, 92].map(function (v, i) { return { off: -104 + 14 * i, kg: v }; }) }, { id: 'thigh', name: 'ירך', pts: [61.0, 60.8, 60.5, 60.1, 59.8].map(function (v, i) { return { off: -76 + 14 * i, kg: v }; }) }],
      mlog: [{ off: -20, v: 2100, d: 100, what: 'עדכון בתפריט' }, { off: -83, v: 2000, d: -300, what: 'מעבר לחיטוב' }, { off: -190, v: 2300, what: 'תפריט חדש' }], wlog: [{ off: -83, v: 3, d: -1, what: 'עדכון בתוכנית' }, { off: -190, v: 4, what: 'תוכנית חדשה' }],
      str: [[[60, 65, 70, 75, 80], [50, 52.5, 55, 57.5], [45, 47.5, 47.5, 50]], [[80, 85, 90, 95], [30, 32.5, 32.5]], [[20, 22.5, 22.5, 25], [40, 42.5, 45]]], len: [[62, 60, 57], [58, 58, 55], [54, 52]] });
    fill(s, { kg: [56.2, 56.6, 56.4, 56.5], aer: t >= 4 ? 2 : t >= 1 ? 1 : 0, days: [1, 3, 5], at: ['17:20', '17:35', '09:15'], ate: ['07:40', '13:05', '16:25'], miss: [], shift: 3,
      tracks: [], mlog: [{ off: -24, v: 1900, what: 'תפריט חדש' }], wlog: [{ off: -24, v: 3, what: 'תוכנית חדשה' }],
      str: [[[20, 25, 30], [15, 17.5, 20], [15, 17.5, 20]], [[25, 30, 35], [7.5, 7.5, 10]], [[5, 7.5], [12.5, 15]]], len: [[48, 46, 45], [47, 44], [50, 46]] });
  }
  function weighed() { return !!(st().weightLogged || st().weighed); }           // נשקל השבוע
  function weights() { var S = st(); return S.weights.concat(S.weightLogged ? [{ off: 0, kg: S.weight }] : []); }
  function backOff(kind, n) { if (kind === 'weeks') return -7 * n; var d = h.dayAt(0), e = new Date(d); e.setMonth(e.getMonth() - n); return Math.round((e - d) / 864e5); }
  function within(list, kind, n) { if (kind === 'all') return list; var from = backOff(kind, n); return list.filter(function (p) { return p.off >= from; }); }
  function month() { return within(weights(), 'months', 1); }
  function last(a) { return a[a.length - 1]; }
  // ירידה טובה בחיטוב ורעה במסה; במצב סטטי אין צבע
  function tone(d) { var g = st().menu.goal, x = Math.round(d * 10); if (!x || (g !== 'מסה' && g !== 'חיטוב')) return ''; return (x > 0) === (g === 'מסה') ? 'good' : 'bad'; }
  function records(e) { if (e.mode === 'time') return []; var r = st().str[e.name]; return r || (e.prev ? [{ off: -7, kg: e.prev }] : []); }
  function doneOn(w, day) { return w.done && (w.on === undefined ? 0 : w.on) === day - today(); }
  // אימון שהיה לו טווח ימים, הטווח נגמר והוא לא סומן
  function missedOn(w, day) { return !w.done && w.to !== null && w.to !== undefined && w.to === day && day < today(); }

  /* ── מה שהמאמן שומר נכנס ליומן השינויים ─────────────────────────────── */
  function glued(p, w) { return p + (/^[0-9A-Za-z]/.test(w) ? '-' : '') + w; }
  function foodsOf(p) { var o = {}; p.list.forEach(function (m) { m.groups.forEach(function (g) { g.items.forEach(function (it) { o[it[6]] = { n: it[0], m: m }; }); }); }); return o; }
  function byId(p) { var o = {}; p.list.forEach(function (x) { o[x.id] = x; }); return o; }
  function woName(n) { return n.indexOf('אימון') === 0 ? n : 'אימון ' + n; }
  function changed(k, was, is) {
    var S = st(), a = byId(was), b = byId(is), add = [], del = [], id;
    is.list.forEach(function (x) { if (!a[x.id]) add.push(x.name); });
    was.list.forEach(function (x) { if (!b[x.id]) del.push(x.name); });
    if (k === 'w') {
      if (!B.diffs('w', was, is).length) return;
      var d = is.list.length - was.list.length, t;
      if (!add.length && !del.length) t = 'עדכון בתוכנית';
      else if (add.length === 1 && !del.length) t = 'נוסף ' + woName(add[0]);
      else if (del.length === 1 && !add.length) t = 'הוסר ' + woName(del[0]);
      else if (add.length === 1 && del.length === 1) t = woName(add[0]) + ' במקום ' + woName(del[0]);
      else t = [add.length ? (add.length === 1 ? 'נוסף אימון אחד' : 'נוספו ' + add.length + ' אימונים') : '', del.length ? (del.length === 1 ? 'הוסר אימון אחד' : 'הוסרו ' + del.length + ' אימונים') : ''].filter(Boolean).join(', ');
      S.wlog.unshift({ off: 0, v: is.list.length, d: d || undefined, what: t });
      return;
    }
    var all = B.diffs('m', was, is), rest = all.length - (is.goal !== was.goal ? 1 : 0) - (is.kcal !== was.kcal && is.kcal ? 1 : 0), jump = is.kcal && was.kcal ? is.kcal - was.kcal : 0, what = null;
    if (!all.length) return;
    if (is.goal !== was.goal) what = 'מעבר ' + glued('ל', is.goal) + (rest === 1 ? ' ועוד שינוי אחד' : rest > 1 ? ' ועוד ' + rest + ' שינויים' : '');
    else if (rest === 1) {
      var fa = foodsOf(was), fb = foodsOf(is); what = 'עדכון בתפריט';
      if (add.length) what = 'ארוחה חדשה: ' + add[0];
      else if (del.length) what = 'הסרת ארוחה: ' + del[0];
      else {
        for (id in fb) if (!fa[id]) what = 'הוספת ' + fb[id].n + ' ' + glued('ל', fb[id].m.name); else if (fa[id].n !== fb[id].n) what = fb[id].n + ' במקום ' + fa[id].n;
        for (id in fa) if (!fb[id]) what = 'הסרת ' + fa[id].n + ' ' + glued('מ', fa[id].m.name);
      }
    } else if (rest > 1) what = 'שינויים ב' + (add.length + del.length === rest ? 'ארוחות' : add.length + del.length ? 'ארוחות ומאכלים' : 'מאכלים');
    S.mlog.unshift({ off: 0, v: is.kcal || '—', d: jump || undefined, what: what });
  }
  // סוף אימון: המשקלים שדניאל הזין נכנסים להתקדמות שלו
  function finished(w) {
    var S = st(); w.on = 0; w.at = h.now();
    w.ex.forEach(function (e) { if (e.mode === 'time' || !e.w) return; var r = S.str[e.name] = records(e).filter(function (p) { return p.off < 0; }); r.push({ off: 0, kg: e.w }); });
  }

  /* ── רכיבים ─────────────────────────────────────────────────────────── */
  // אותם דפים אצל המתאמן: בלי שם מתחת לכותרת, ועם הכותרות שלו
  var own = null;
  function mine(title, fn) { own = title; try { return fn(); } finally { own = null; } }
  function head(title) { return '<div class="n-phead d-head"><button class="back" data-act="d:back" aria-label="חזרה">' + icon('arrow', 'bi') + '</button><span class="tt"><b role="heading" aria-level="2">' + (own || title) + '</b>' + (own ? '' : '<small>' + h.client(h.who()).name + '</small>') + '</span></div>'; }
  // הכותרת של חלק יושבת בתוך הכרטיס שלו
  function inCard(s) { return s.replace(/(<div class="d-sec[^"]*">(?:(?!<\/div>).)*<\/div>)(<div class="d-rail">[\s\S]*)$/, '<section class="d-card">$1$2</section>').replace(/(<div class="d-sec[^"]*">(?:(?!<\/div>).)*<\/div>)(<section class="d-card[^>]*>)/g, '$2$1'); }
  function page(title, body) { return head(title) + '<div class="d-body">' + inCard(body) + '</div>'; }
  function sec(t, extra) { return '<div class="d-sec"><h3>' + t + '</h3>' + (extra || '') + '</div>'; }
  function box(inner, cls, k) { return '<section class="d-card' + (cls ? ' ' + cls : '') + '"' + (k ? ' data-k="' + k + '"' : '') + '>' + inner + '</section>'; }
  function chev() { return '<span class="l-bump chev">' + icon('chev-l', 'bi') + '</span>'; }
  function door(label, act) { return '<button class="d-door" data-act="' + act + '"><span>' + label + '</span>' + chev() + '</button>'; }
  function fact(n, words) { return '<p class="d-fact"><b data-pop>' + n + '</b><span>' + words + '</span></p>'; }
  function grape(s) { return '<i class="g ' + s + '">' + (s === 'eaten' ? icon('tick', 'bi') : s === 'miss' ? icon('close', 'bi') : '') + '</i>'; }
  function vine(ph, cols, label) {
    var t = today(), sel = picked(ph);
    return '<div class="d-vine" role="group" aria-label="' + label + '">' + cols.map(function (c, i) {
      return '<button class="' + (i === sel ? 'on' : '') + (i === t ? ' now' : '') + '" aria-pressed="' + (i === sel) + '" aria-label="יום ' + DAYS[i] + '" data-act="d:day:' + i + '"><b>' + DAYL[i] + '</b><i class="n"></i><span class="gs">' + c.map(grape).join('') + '</span></button>';
    }).join('') + '</div>';
  }
  function picked(ph) { return ph.dDay === null || ph.dDay === undefined ? today() : ph.dDay; }
  function dayTitle(i, tally) { return sec('יום ' + DAYS[i] + ' · ' + h.dm(i - today()), (i === today() ? '<em class="d-today">היום</em>' : '') + (tally ? '<small>' + tally + '</small>' : '')); }
  function row(name, line, status) { return '<div class="d-row"><span class="txt"><b>' + esc(name) + '</b>' + (line ? '<small>' + line + '</small>' : '') + '</span>' + status + '</div>'; }
  function stat(cls, text, g) { return '<span class="d-stat ' + cls + '">' + (g ? grape(g) : '') + text + '</span>'; }
  function days(n) { return n === 1 ? 'יום אחד' : n === 2 ? 'יומיים' : n + ' ימים'; }
  function history(list, unit, full) {
    var year = null;
    return '<div class="d-hist">' + list.slice(0, full ? 99 : 4).map(function (e, i) {
      var y = h.dayAt(e.off).getFullYear(), yr = full && y !== year ? '<p class="yr">' + y + '</p>' : '', n = (i ? list[i - 1].off : 0) - e.off; year = y;
      var chip = i ? (n ? '<em>נמשך ' + days(n) + '</em>' : '') : '<em>עכשיו · ' + (n ? days(n) : 'מהיום') + '</em>';
      return yr + '<div class="e' + (i ? '' : ' now') + '" data-k="h' + (list.length - i) + '"><i class="dot"></i><div><p class="v"><b>' + e.v + ' ' + unit(e.v) + (e.d ? ' <span>' + sign(e.d, true) + '</span>' : '') + '</b>' + chip + '</p><small>' + (i ? '' : 'מאז ') + h.dm(e.off) + (e.what ? ' · ' + esc(e.what) : '') + '</small></div></div>';
    }).join('') + '</div>';
  }
  function kcalDay() { return KC + ' ביום'; }
  function perWeek(n) { return n === 1 ? 'אימון בשבוע' : 'אימונים בשבוע'; }
  // כל פעם, ובכמה זזה מהקודמת
  function readings(list, unit) {
    return '<p class="d-each">כל פעם, ובכמה זזה מהקודמת</p><div class="d-read">' + list.slice().reverse().map(function (p, i) {
      var b = list[list.length - 2 - i], d = b ? p.kg - b.kg : null;
      return '<div' + (i ? '' : ' class="now"') + '><i></i><time>' + h.dm(p.off) + '</time><b>' + num(p.kg) + ' ' + unit + '</b>' + (d === null ? '' : '<span>' + (d ? ltr((d > 0 ? '+' : '−') + num(Math.abs(d))) : '0') + '</span>') + '</div>';
    }).join('') + '</div>';
  }
  function rail(rows, unit) {
    return '<div class="d-rail">' + rows.map(function (r) {
      if (r.menu) return '<div class="menu" data-k="r-m' + r.key + '"><i>' + icon('restaurant', 'bi') + '</i><p><b>עודכן התפריט</b><time>' + h.dmy(r.off) + '</time>' + (r.line ? '<small>' + r.line + '</small>' : '') + '</p></div>';
      return '<div class="' + (r.d === null ? '' : tone(r.d)) + '" data-k="r' + r.off + (r.twin || '') + '"><i></i><p><b>' + num(r.kg) + ' ' + unit + '</b>' + (r.d ? '<span>(' + sign(r.d) + ')</span>' : '') + '<time>' + h.dmy(r.off) + '</time></p></div>';
    }).join('') + '</div>';
  }
  function steps(list) { return list.map(function (p, i) { return { off: p.off, twin: i && list[i - 1].off === p.off ? '_' + i : '', kg: p.kg, d: i ? Math.round((p.kg - list[i - 1].kg) * 10) / 10 : null }; }).reverse(); }
  function cadence(ic, text, due) { return '<div class="d-cad"><span class="l-bump">' + icon(ic, 'bi') + '</span><p>' + (due ? '<b><i></i>' + due + '</b>' : '') + '<span>' + text + '</span></p></div>'; }

  /* ── הגרף: ציר זמן אמיתי, ערך מעל נקודות, ומעבר חלק כשמשנים טווח ───── */
  var CW = 300, CH = 120, PX = 16, PT = 26, PB = 12;
  function shape(pts) {
    var v = pts.map(function (p) { return p.kg; }), lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), a = pts[0].off, z = last(pts).off;
    return pts.map(function (p) { return [PX + (CW - 2 * PX) * (p.off - a) / ((z - a) || 1), PT + (CH - PT - PB) * (1 - (p.kg - lo) / ((hi - lo) || 1))]; });
  }
  function path(P) { return 'M' + P.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' L'); }
  function areaOf(P) { return path(P) + ' L' + last(P)[0].toFixed(1) + ',' + CH + ' L' + P[0][0].toFixed(1) + ',' + CH + ' Z'; }
  function graph(pts) {
    var P = shape(pts), lastX = 1e9, marks = '', n = pts.length, i, ticks = '', cnt = Math.min(4, n);
    for (i = n - 1; i >= 0; i--) {                                   // מהאחרונה אחורה; ערך שאין לו מקום לא נכתב, והראשון נכתב תמיד
      var x = P[i][0], first = i === 0;
      if (lastX - x >= 27 && (first || x - P[0][0] >= 27)) { marks += '<text x="' + x.toFixed(1) + '" y="' + (P[i][1] - 10).toFixed(1) + '" text-anchor="middle">' + num(pts[i].kg) + '</text>'; lastX = x; }
    }
    for (i = 0; i < cnt; i++) { var f = cnt === 1 ? 0 : i / (cnt - 1), off = Math.round(pts[0].off + (last(pts).off - pts[0].off) * f); ticks += '<text class="d" x="' + (PX + (CW - 2 * PX) * f).toFixed(1) + '" y="' + (CH + 15) + '" text-anchor="middle">' + h.dm(off) + '</text>'; }
    var a = P[0], z = last(P), lines = [0.25, 0.5, 0.75].map(function (f) { var y = (PT + (CH - PT - PB) * f).toFixed(1); return '<path class="gr" d="M' + PX + ',' + y + ' H' + (CW - PX) + '"/>'; }).join('');
    return '<svg class="d-chart" data-k="chart" viewBox="0 0 ' + CW + ' ' + (CH + 20) + '" role="img" aria-label="המשקל מ-' + num(pts[0].kg) + ' ל-' + num(last(pts).kg) + ' ' + esc(KG).replace(/"/g, '&quot;') + '">' +
      '<defs><linearGradient id="d-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F07C1A" stop-opacity=".24"/><stop offset="1" stop-color="#F07C1A" stop-opacity=".02"/></linearGradient></defs>' + lines + '<path class="base" d="M' + PX + ',' + CH + ' H' + (CW - PX) + '"/>' +
      '<path class="fill" d="' + areaOf(P) + '" fill="url(#d-fill)"/><path class="line" d="' + path(P) + '"/><g class="pts"><circle class="a" cx="' + a[0].toFixed(1) + '" cy="' + a[1].toFixed(1) + '" r="4"/><circle class="halo" cx="' + z[0].toFixed(1) + '" cy="' + z[1].toFixed(1) + '" r="8"/><circle class="z" cx="' + z[0].toFixed(1) + '" cy="' + z[1].toFixed(1) + '" r="5"/>' + marks + '</g>' + ticks + '</svg>';
  }
  function at(P, x) { for (var i = 1; i < P.length; i++) if (x <= P[i][0]) { var a = P[i - 1], b = P[i], w = b[0] - a[0]; return w ? a[1] + (b[1] - a[1]) * (x - a[0]) / w : b[1]; } return last(P)[1]; }
  function sample(P) { var out = []; for (var i = 0; i <= 60; i++) { var x = PX + (CW - 2 * PX) * i / 60; out.push([x, at(P, x)]); } return out; }
  // אחרי ציור: אם הגרף השתנה, הקו נע מהצורה שעל המסך אל החדשה (400 מ"ש, כמו באפליקציה)
  function after(ph, still) {
    var svg = ph.stage.querySelector('.d-chart');
    if (!svg) { ph.dShape = null; return; }
    var pts = inRange(ph), sig = pts.map(function (p) { return p.off + ':' + p.kg; }).join();
    if (ph.dShape && ph.dShape.sig === sig) return;
    var P = shape(pts), to = sample(P), from = ph.dShape && ph.dShape.now, line = svg.querySelector('.line'), fill = svg.querySelector('.fill'), dots = svg.querySelector('.pts'), me = ph.dShape = { sig: sig, now: to };
    if (!from || still) return;
    var t0 = performance.now();
    dots.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: 480, easing: 'ease-out' });
    (function step(t) {
      if (ph.dShape !== me || !line.isConnected) return;
      var p = Math.max(0, Math.min(1, (t - t0) / 400)), e = 1 - Math.pow(1 - p, 3);
      me.now = to.map(function (q, i) { return [q[0], from[i][1] + (q[1] - from[i][1]) * e]; });
      line.setAttribute('d', path(p < 1 ? me.now : P)); fill.setAttribute('d', areaOf(p < 1 ? me.now : P));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  function range(ph) { return ph.dRange || (ph.dRange = { kind: 'months', months: 1, weeks: 2 }); }
  function inRange(ph) { var r = range(ph); return within(weights(), r.kind, r[r.kind]); }
  function countOf(kind, n) { return kind === 'months' ? (n === 1 ? 'חודש' : n === 2 ? 'חודשיים' : n + ' חודשים') : n === 1 ? 'שבוע' : n === 2 ? 'שבועיים' : n + ' שבועות'; }
  function inWords(kind, n) { return kind === 'all' ? 'מההתחלה' : n > 2 ? 'ב-' + countOf(kind, n) : 'ב' + countOf(kind, n); }

  /* ── התקדמות: שורה שנפתחת לכל הרשומות ───────────────────────────────── */
  function story(ph, id, name, line, list, unit, words) {
    var open = ph.dOpen === id;
    if (!list.length) return '<div class="d-story" data-k="' + id + '"><div class="r"><span class="txt"><b>' + esc(name) + '</b></span><span class="w">' + words + '</span><i class="sp"></i></div></div>';
    return '<div class="d-story' + (open ? ' open' : '') + '" data-k="' + id + '"><button class="r" data-act="d:fold:' + id + '" aria-expanded="' + open + '"><span class="txt"><b>' + esc(name) + '</b><small' + (open ? ' class="off"' : '') + '>' + line + '</small></span><span class="f"><b>' + num(last(list).kg) + '</b> ' + unit + '</span>' + B.chev(open) + '</button>' + B.fold(open, '<div class="in">' + readings(list, unit) + '</div>') + '</div>';
  }
  function moved(d, words, cls) { return '<em' + (cls ? ' class="' + cls + '"' : '') + '>' + ltr((d > 0 ? '+' : d < 0 ? '−' : '') + num(Math.abs(d))) + '</em> ' + words; }

  /* ── הדפים ──────────────────────────────────────────────────────────── */
  function mealsOf(i) {                                             // מה סומן ביום הזה
    var t = today(), S = st();
    if (i < t) return S.past(t - i);
    return S.menu.list.map(function (m) { return { name: m.name, at: m.eaten ? m.at || '' : null }; });
  }
  function nutCols() {
    var t = today();
    return DAYS.map(function (_, i) {
      var l = mealsOf(i), done = l.filter(function (m) { return m.at !== null; }).length;
      return l.map(function (m, x) { return i > t ? 'future' : x < done ? 'eaten' : i < t ? 'missed' : x === done ? 'next' : 'later'; });
    });
  }
  function woDone(i) { return st().wo.list.some(function (w) { return doneOn(w, i); }); }
  function daysDone(k) { return DAYS.map(function (_, i) { return i <= today() && (k === 'm' ? mealsOf(i).every(function (m) { return m.at !== null; }) && mealsOf(i).length > 0 : woDone(i)); }); }
  function menuHead(k) {
    var p = k === 'm' ? st().menu : st().wo, t = B.tplOf(k, p), n = t ? B.diffs(k, t, p).length : 0;
    return '<div class="d-src"><span class="l-bump sq">' + icon(k === 'm' ? 'restaurant' : 'fitness', 'bi') + '</span><p>' + (t ? 'תבנית: <b>' + esc(t.name) + '</b>' : '<b>' + (k === 'm' ? 'תפריט אישי' : 'תוכנית אישית') + '</b>') + (n ? '<small>' + B.changesLine(n) + '</small>' : '') + '</p></div>';
  }
  /* ── משקל הגוף אצל המתאמן: הכיוון, השינוי מאז ההתחלה, הגרף, ארבעת השבועות ── */
  var WR = [['m', 'חודש', 30], ['m2', 'חודשיים', 61], ['m3', '3 חודשים', 92]], MON = ["ינו'", "פבר'", 'מרץ', "אפר'", 'מאי', 'יוני', 'יולי', "אוג'", "ספט'", "אוק'", "נוב'", "דצמ'"];
  var KEPT = [null, [1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 0, 1], [1, 1, 1, 1, 1, 1, 1]];      // בשבועות שעברו: באילו ימים עמד בתפריט
  function keptLine(n) { return n ? (n === 1 ? 'יום אחד' : n === 2 ? 'יומיים' : n + ' ימים') + ' שעמדת בתפריט' : 'לא עמדת בתפריט'; }
  function wdate(off) { var d = h.dayAt(off); return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); }
  function weighRows(all) {
    var S = st(), log = S.mlog.filter(function (e, i) { return i < S.mlog.length - 1 && e.off >= all[0].off; }).map(function (e, i) { return { menu: true, off: e.off, key: S.mlog.length - i, line: e.d ? 'מ-' + (e.v - e.d) + ' ל-' + e.v + ' קלוריות' : '' }; });
    return steps(all).concat(log).sort(function (a, b) { return b.off - a.off || (a.menu ? 1 : 0) - (b.menu ? 1 : 0); });
  }
  function weekChart(pts, days) {
    var W = 312, H = 164, L = 8, T = 10, Rr = 272, v = pts.map(function (p) { return p.kg; }), top = Math.max.apply(null, v), low = Math.min.apply(null, v), lo = low, hi = top;
    if (hi - lo < 0.5) { lo -= 0.5; hi += 0.5; }
    var pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
    var X = function (off) { return L + (off + days - 1) / days * (Rr - L); }, Y = function (kg) { return H - (kg - lo) / (hi - lo) * (H - T); }, P = pts.map(function (p) { return X(p.off).toFixed(1) + ',' + Y(p.kg).toFixed(1); }), names = '', right = 1e9;
    for (var o = 0; o >= 1 - days; o--) { var d = h.dayAt(o); if (d.getDate() !== 1 && o !== 1 - days) continue; var x = X(o); if (x + 28 <= right) { names += '<text x="' + x.toFixed(1) + '" y="' + (H + 20) + '">\u2067' + MON[d.getMonth()] + '\u2069</text>'; right = x; } }
    return '<svg class="w-chart" data-k="wchart" viewBox="0 0 ' + W + ' ' + (H + 26) + '" role="img" aria-label="המשקל מ-' + num(pts[0].kg) + ' ל-' + num(last(pts).kg) + '"><path class="a" d="M' + X(pts[0].off).toFixed(1) + ',' + H + ' L' + P.join(' L') + ' L' + X(last(pts).off).toFixed(1) + ',' + H + ' Z"/><path class="l" d="M' + P.join(' L') + '"/>' +
      P.map(function (p, i) { p = p.split(','); return '<circle' + (i === P.length - 1 ? ' class="z" r="5.5"' : ' r="3"') + ' cx="' + p[0] + '" cy="' + p[1] + '"/>'; }).join('') + '<text x="' + (Rr + 6) + '" y="' + (T + 6) + '">' + (hi - pad).toFixed(1) + '</text><text x="' + (Rr + 6) + '" y="' + H + '">' + (lo + pad).toFixed(1) + '</text>' + names + '</svg>';
  }
  function bodyWeight(ph) {
    var S = st(), all = weights(), z = last(all), r = WR.filter(function (x) { return x[0] === ph.wR; })[0] || WR[2], pts = all.filter(function (p) { return p.off > -r[2]; }), d = z.kg - all[0].kg;
    var four = all.filter(function (p) { return p.off > -28; }), way = last(four).kg - four[0].kg, dir = Math.abs(way) < 0.3 ? 0 : way < 0 ? -1 : 1, prev = all[all.length - four.length - 1], same = 0;
    four.forEach(function (p) { if (prev && (p.kg - prev.kg) * dir > 0) same++; prev = p; });
    var fits = { 'חיטוב': -1, 'מסה': 1, 'סטטי': 0 }[S.menu.goal] === dir, sun = -today(), latest = function (a, b) { var l = all.filter(function (p) { return p.off >= a && p.off < b; }); return l.length ? last(l).kg : null; }, sum = 0, any = false;
    var weeks = [0, 1, 2, 3].map(function (i) {
      var a = sun - 7 * i, kept = i ? KEPT[i] : daysDone('m').map(function (x, j) { return j > today() ? null : x; }), e = latest(a, a + 7), b = latest(a - 7, a), ch = e !== null && b !== null ? e - b : null, A = h.dayAt(a), Z = h.dayAt(a + 6);
      if (ch !== null && kept.every(Boolean)) { sum += ch; any = true; }
      return '<div class="wk"><span dir="ltr">' + (A.getMonth() === Z.getMonth() ? A.getDate() + '–' + Z.getDate() + '/' + (Z.getMonth() + 1) : A.getDate() + '/' + (A.getMonth() + 1) + '–' + Z.getDate() + '/' + (Z.getMonth() + 1)) + '</span><div role="img" aria-label="' + keptLine(kept.filter(Boolean).length) + '">' + kept.map(function (x) { return '<i class="' + (x === null ? 'no' : x ? 'on' : '') + '"></i>'; }).join('') + '</div><b dir="ltr">' + (ch === null ? '' : sign(ch)) + '</b></div>';
    }).join('');
    return box('<span class="w-pill">' + (dir ? (dir < 0 ? 'יורד' : 'עולה') + (same >= 3 ? ' בקצב יציב' : '') : 'יציב') + '</span><p class="w-from">מאז שהתחלת · ' + ltr(wdate(all[0].off)) + '</p><p class="w-big"><b data-pop>' + sign(d) + '</b> ' + KG + '</p>' +
      '<div class="w-menu">' + (fits ? '<i>' + icon('tick', 'bi') + '</i>' : '') + '<span>' + (fits ? '<b>זה הכיוון של התפריט שלך</b>' : '') + 'התפריט שלך: ' + S.menu.goal + '</span></div>' + (pts.length > 1 ? weekChart(pts, r[2]) : '<p class="d-none tall">לא הוזן משקל בתקופה הזאת</p>') +
      '<div class="w-nums"><span><b data-pop>' + z.kg.toFixed(1) + '</b>עכשיו</span><span><b>' + all[0].kg.toFixed(1) + '</b>התחלה</span></div><div class="k-range">' + WR.map(function (x) { return '<button class="' + (x === r ? 'on' : '') + '" aria-pressed="' + (x === r) + '" data-act="d:wr:' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      (weighed() ? '' : '<button class="k-primary v-trainee d-log" data-act="weight">' + icon('plus', 'bi') + 'הזנת משקל</button>'), 'w-main') +
      box('<h3>ההתקדמות שלך</h3>' + (any ? '<p class="w-line">בשבועות שעמדת בתפריט — ' + (Math.abs(sum) < 0.1 ? 'נשארת יציב' : sum < 0 ? 'ירדת' : 'עלית') + '</p>' : '') + '<div class="wk hd" aria-hidden="true"><span></span><div>' + 'אבגדהוש'.split('').map(function (x) { return '<i>' + x + '</i>'; }).join('') + '</div><b></b></div>' + weeks + '<p class="w-leg"><i class="on"></i>עמדת בתפריט<i></i>לא סימנת</p>', 'w-weeks') +
      '<button class="d-card w-all" data-act="d:open:m-his"><span><b>כל ההיסטוריה</b>מאז ' + ltr(wdate(all[0].off)) + '</span>' + chev() + '</button>';
  }
  var screens = {
    'd-nut': function (ph) {
      var S = st(), t = today(), sel = picked(ph), l = mealsOf(sel), done = l.filter(function (m) { return m.at !== null; }).length, now = mealsOf(t), r = B.menuRange(S.menu.list), v = B.verdict(S.menu.kcal, r), next = true;
      var rows = sel > t ? '<p class="d-none">היום הזה עוד לא הגיע.</p>' : l.map(function (m) {
        var s = m.at !== null ? stat('done', m.at && (sel < t || clock(m.at)) ? 'סומנה ב-' + ltr(m.at) : 'סומנה', 'eaten') : sel < t ? stat('miss', 'לא סומנה', 'missed') : next ? stat('next', 'הבאה בתור', 'next') : stat('later', 'בהמשך היום', 'later');
        if (m.at === null) next = false;
        return row(m.name, '', s);
      }).join('');
      return page('תזונה', sec('השבוע') + box(fact(now.filter(function (m) { return m.at !== null; }).length, 'מתוך ' + now.length + ' ארוחות היום') + (S.menu.kcal ? '<p class="d-sub">' + S.menu.kcal + ' קלוריות ליום</p>' : '') + vine(ph, nutCols(), 'הארוחות השבוע')) +
        dayTitle(sel, sel > t ? '' : done + ' מתוך ' + l.length) + box(rows) +
        sec('התפריט') + box(menuHead('m') + '<div class="d-panel"><span><small>היעד</small><b data-pop>' + (S.menu.kcal || '—') + '</b> ' + KC + '</span><span class="ac"><small>המאכלים נותנים</small><b data-pop>' + B.rng(r) + '</b> ' + KC + '</span></div><p class="d-verdict ' + v[1] + '" data-pop>' + v[0] + '</p>' + door('לתפריט המלא', 'd:open:d-menu')) +
        sec('שינויים בתפריט') + box(history(S.mlog, kcalDay) + door('לכל השינויים', 'd:open:d-log:m')));
    },
    'd-menu': function (ph) {
      return page('התפריט המלא', B.side('יום רגיל', 'התפריט שהמתאמן מקבל בכל יום, אלא אם הגדרת ליום הזה משהו אחר.') + '<div class="b-card b-list">' + st().menu.list.map(function (m) {
        var o = !(ph.dShut || {})[m.id];
        return '<div class="b-item' + (o ? ' open' : '') + '" data-k="' + m.id + '"><button class="b-rowbtn" data-act="d:meal:' + m.id + '" aria-expanded="' + o + '"><span class="txt"><b>' + esc(m.name) + '</b><small>' + B.rng(B.mealRange(m)) + ' ' + KC + '</small></span>' + B.chev(o) + '</button>' + B.fold(o, '<div class="b-in-card">' + B.foodRows(m) + '</div>') + '</div>';
      }).join('') + '</div>');
    },
    'd-log': function (ph) { var m = ph.dArg !== 'w'; return page(m ? 'שינויים בתפריט' : 'שינויים בתוכנית', box(history(m ? st().mlog : st().wlog, m ? kcalDay : perWeek, true))); },
    'd-wos': function (ph) {
      var S = st(), t = today(), sel = picked(ph), L = S.wo.list, a = S.wo.aer, met = a && S.aerobic >= a.times, all = L.filter(function (w) { return w.done; }).length;
      var cols = DAYS.map(function (_, i) { return [woDone(i) ? 'eaten' : L.some(function (w) { return missedOn(w, i); }) ? 'miss' : 'rest']; });
      var rows = L.map(function (w) {
        if (doneOn(w, sel)) return row(w.name, '', stat('done', w.at && (sel < t || clock(w.at)) ? 'בוצע ב-' + ltr(w.at) : 'בוצע', 'eaten'));
        if (missedOn(w, sel)) return row(w.name, w.from === w.to ? 'היה אמור להתבצע ביום ' + DAYS[w.to] : 'בין ' + DAYS[w.from] + ' ל' + DAYS[w.to] + ', והיום הזה היה האחרון', stat('bad', 'לא סומן', 'miss'));
        return sel === t && !w.done && w.to === t ? row(w.name, 'היום הוא היום האחרון שלו', stat('next', '', 'next')) : '';
      }).join('') + (sel === t && a ? S.aerLog.map(function (x) { return row('אירובי · ' + a.kind, a.min + ' ' + MIN, stat('done', 'סומן ב-' + ltr(x), 'eaten')); }).join('') : '');
      var full = L.map(function (w) {
        var len = S.len[w.id];
        return box('<div class="d-wh"><span class="txt"><b>' + esc(w.name) + (w.done ? '<i class="ok">' + icon('tick', 'bi') + '</i>' : '') + '</b>' + (w.from === null || w.from === undefined ? '' : '<small>' + B.rangeLine(w) + '</small>') + '</span>' + (len ? '<button class="d-len" data-act="d:open:d-len:' + w.id + '">' + icon('timer', 'bi') + last(len).kg + ' ' + MIN + icon('chev-l', 'bi go') + '</button>' : '') + '</div>' +
          w.ex.map(function (e) {
            var r = records(e), up = r.length > 1 ? last(r).kg - r[0].kg : 0, txt = '<span class="txt"><b>' + esc(e.name) + '</b><small>' + B.exLine(e) + '</small></span>';
            if (!r.length) return '<div class="d-ex" data-k="' + e.id + '">' + txt + '<span class="w">' + (e.mode === 'time' ? 'לפי זמן' : 'משקל גוף') + '</span><i class="sp"></i></div>';
            return '<button class="d-ex" data-k="' + e.id + '" data-act="d:open:d-str:s-' + e.id + '">' + txt + '<span class="f"><b>' + num(last(r).kg) + '</b> ' + KG + '</span>' + (up > 0 ? '<em>' + ltr('+' + num(up)) + '</em>' : '') + chev() + '</button>';
          }).join(''), 'wo', w.id);
      }).join('');
      return page('אימונים', sec('השבוע') + box(fact(all, 'מתוך ' + L.length + ' אימונים השבוע') + vine(ph, cols, 'האימונים השבוע') + (a ? '<div class="d-aer"><span class="l-bump sq">' + icon('run', 'bi') + '</span><b>אירובי · ' + esc(a.kind) + '</b><span>' + S.aerobic + ' מתוך ' + a.times + ' השבוע' + (met ? '<i class="ok">' + icon('tick', 'bi') + '</i>' : '') + '</span></div>' : '')) +
        dayTitle(sel, '') + box(rows || '<p class="d-none">' + (sel > t ? 'היום הזה עוד לא הגיע.' : sel === t ? 'עדיין לא סומן אימון היום.' : 'לא היה ביום הזה אימון שהיה צריך להתבצע.') + '</p>') +
        sec('התוכנית') + box(menuHead('w') + '<div class="d-panel"><span><small>אימונים בשבוע</small><b data-pop>' + L.length + '</b></span>' + (a ? '<span><small>אירובי · ' + esc(a.kind) + '</small><b data-pop>' + ltr(a.times + ' × ' + a.min) + '</b> ' + MIN + '</span>' : '') + '</div><p class="d-info">' + icon('info', 'bi') + 'שונתה לאחרונה ב-' + h.dm(S.wlog[0].off) + '.</p>' + door('עריכת התוכנית', 'd:edit')) +
        sec('התוכנית המלאה') + full + (a ? box('<div class="d-wh"><span class="txt"><b>אירובי</b><small>' + esc(a.kind) + ' • ' + (a.times === 1 ? 'פעם אחת בשבוע' : a.times + ' פעמים בשבוע') + ' • ' + a.min + ' ' + MIN + ' בכל פעם<br>מכסה לשבוע, לא שייכת לאימון מסוים.</small></span></div>', 'wo') : '') +
        sec('שינויים בתוכנית') + box(history(S.wlog, perWeek) + door('לכל השינויים', 'd:open:d-log:w')) + box(door('להתקדמות בכוח', 'd:open:d-str') + door('למשך האימונים', 'd:open:d-len'), 'doors'));
    },
    // המתאמן: שלושת המדדים שלו, כל אחד בדף משלו
    'm-wgt': function (ph) { return mine('משקל גוף', function () { return page('', bodyWeight(ph)); }); },
    'm-his': function () { return mine('היסטוריית משקל', function () { return page('', rail(weighRows(weights()), KG)); }); },
    'm-mea': function (ph) { return mine('היקפים', function () { return page('', '<div class="l-card y-mlist"><p class="y-hs">המאמן מודד אותך, וכל מדידה נשמרת כאן.</p>' + h.measures(ph) + '</div>'); }); },
    'm-str': function (ph) {
      var bare = function (k) { return screens[k](ph).replace(/^.*?<div class="d-body">/, '').replace(/<\/div>$/, ''); };
      return mine('כוח', function () { return page('', h.strength(ph) + sec('המשקל בכל תרגיל') + bare('d-str') + sec('משך כל אימון') + bare('d-len')); });
    },
    'd-str': function (ph) {
      var stuck = [], up = [], none = [], seen = {};
      st().wo.list.forEach(function (w) { w.ex.forEach(function (e) {
        if (seen[e.name]) return; seen[e.name] = 1;
        var r = records(e), id = 's-' + e.id, n = r.length, a = n > 1 ? r[n - 1].kg - r[n - 2].kg : 1;
        if (!n) none.push(story(ph, id, e.name, '', r, KG, e.mode === 'time' ? 'לפי זמן' : 'משקל גוף'));
        else if (n === 1) up.push(story(ph, id, e.name, 'רשומה אחת עד עכשיו', r, KG));
        else if (a <= 0) stuck.push(story(ph, id, e.name, '<i class="am"></i>' + (a ? moved(a, KG + ' מהפעם הקודמת') : 'כמו בפעם הקודמת'), r, KG));
        else { var all = last(r).kg - r[0].kg; up.push(story(ph, id, e.name, moved(all, KG + ' מאז הפעם הראשונה', all > 0 ? 'good' : ''), r, KG)); }
      }); });
      return page('התקדמות בכוח', (stuck.length ? '<div class="d-sec loud"><h3>לא עלו במשקל באימון האחרון</h3><em>' + stuck.length + '</em></div>' + box(stuck.join(''), 'list') : '') + '<div class="d-sec soft"><h3>' + (stuck.length ? 'שאר התרגילים' : 'התרגילים') + '</h3></div>' + box(up.concat(none).join(''), 'list'));
    },
    'd-len': function (ph) {
      var S = st(), L = S.wo.list.filter(function (w) { return S.len[w.id]; }).sort(function (a, b) { return last(S.len[b.id]).off - last(S.len[a.id]).off; });
      return page('משך האימונים', box(L.map(function (w) { var r = S.len[w.id], d = last(r).kg - r[r.length - 2].kg; return story(ph, w.id, w.name, (d ? moved(d, MIN + ' מהפעם הקודמת') : 'כמו בפעם הקודמת') + ' · ' + h.dm(last(r).off), r, MIN); }).join(''), 'list'));
    },
    'd-wgt': function (ph) {
      var S = st(), all = weights(), z = last(all), r = range(ph), n = r[r.kind], pts = inRange(ph), d = pts.length > 1 ? last(pts).kg - pts[0].kg : 0, flat = !Math.round(d * 10);
      var top = '<div class="d-whead"><p><b data-pop>' + num(z.kg) + '</b> ' + KG + '<small>נשקל ב-' + h.dm(z.off) + '</small></p>' + (pts.length > 1 ? '<span class="d-chip"><b>' + num(Math.abs(d)) + '</b> ' + KG + ' ' + inWords(r.kind, n) + (flat ? '' : '<i role="img" aria-label="' + (d < 0 ? 'ירידה' : 'עלייה') + '">' + (d < 0 ? '↓' : '↑') + '</i>') + '</span>' : '') + '</div>' + (pts.length > 1 ? '<p class="d-from">מ-' + num(pts[0].kg) + ' ' + KG + ' ב-' + h.dm(pts[0].off) + '</p>' : '');
      var seg = '<div class="n-tabs b-tray">' + [['all', 'הכול'], ['months', 'חודשים'], ['weeks', 'שבועות']].map(function (o) { return '<button class="' + (o[0] === r.kind ? 'on' : '') + '" aria-pressed="' + (o[0] === r.kind) + '" data-act="d:range:' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>';
      var w = r.kind === 'months' ? ['חודש פחות', 'חודש יותר'] : ['שבוע פחות', 'שבוע יותר'];
      var step = r.kind === 'all' ? '' : '<div class="d-step"><button data-act="d:less" aria-label="' + w[0] + '"' + (n > 1 ? '' : ' disabled') + '>' + icon('minus', 'bi') + '</button><b data-pop>' + countOf(r.kind, n) + '</b><button data-act="d:more" aria-label="' + w[1] + '"' + (n < 12 ? '' : ' disabled') + '>' + icon('plus', 'bi') + '</button></div>';
      var log = S.mlog.filter(function (e, i) { return i < S.mlog.length - 1 && e.off >= all[0].off; }).map(function (e, i) { return { menu: true, off: e.off, key: S.mlog.length - i, line: e.d ? 'מ-' + (e.v - e.d) + ' ל-' + e.v + ' קלוריות' : '' }; });
      var rows = steps(all).concat(log).sort(function (a, b) { return b.off - a.off || (a.menu ? 1 : 0) - (b.menu ? 1 : 0); });
      return page('היסטוריית משקל', box(top + (pts.length > 1 ? graph(pts) : '<p class="d-none tall">' + (pts.length ? 'שקילה אחת בתקופה הזאת — הגרף יופיע מהשנייה' : 'לא הוזן משקל בתקופה הזאת') + '</p>') + seg + step + cadence('weight', 'שקילה כל שבוע, ביום ' + DAYS[h.dayAt(last(S.weights).off).getDay()], weighed() ? '' : 'לא נשקל מאז ' + h.dm(z.off))) + sec('כל השקילות') + rail(rows, KG));
    },
    'd-mea': function (ph) {
      var l = st().tracks, tr = track(ph), p = tr.pts, d = last(p).kg - p[0].kg;
      return page('היסטוריית היקפים', (l.length < 2 ? '' : '<button class="d-field" data-act="d:pick" aria-haspopup="dialog">' + icon('ruler', 'bi v-coach') + '<b>' + tr.name + '</b><span>' + num(last(p).kg) + ' ' + CM + '</span>' + icon('expand', 'bi') + '</button>') +
        box((p.length < 2 ? '' : '<p class="d-since"><b data-pop>' + sign(d) + '</b> ' + CM + ' מאז המדידה הראשונה ב-' + h.dm(p[0].off) + '</p>') + (measureDue() ? cadence('ruler', 'מדידה כל שבועיים', 'הגיע הזמן למדוד היקפים') : cadence('ruler', 'מדידה כל שבועיים, הבאה ב-' + h.dm(lastMeasured() + 14)))) + sec('כל המדידות') + rail(steps(p), CM));
    }
  };
  // המדידה האחרונה, של איזה מדד שלא יהיה
  function lastMeasured() { return Math.max.apply(null, st().tracks.map(function (t) { return last(t.pts).off; })); }
  function measureDue() { return !!st().tracks.length && lastMeasured() + 14 <= 0; }
  function track(ph) { var l = st().tracks; return l.filter(function (t) { return t.id === ph.dTrack; })[0] || l[0]; }
  /* ── הזנת מדידה: שדה לכל מדד שכבר קיים (ריק = לא נמדד הפעם), ואפשר להוסיף מדד חדש ── */
  function readCm(x) { x = String(x || '').trim(); return /^\d+([.,]\d*)?$/.test(x) && parseFloat(x.replace(',', '.')) > 0 ? parseFloat(x.replace(',', '.')) : null; }
  function measureRows(ph) {
    var v = ph.ms.v, txt = function (k) { return String(v[k] || '').trim(); }, bad = function (k) { return txt(k) && readCm(txt(k)) === null ? 'לא נקלט — כתוב מספר, למשל 80.5' : ''; };
    var rows = st().tracks.map(function (t) { return { k: t.id, label: t.name, was: 'בפעם הקודמת ' + num(last(t.pts).kg) + ' ' + CM, ph: 'ערך', cm: true, err: bad(t.id) }; });
    for (var i = 0; i < ph.ms.more; i++) {
      rows.push({ k: 'n' + i, label: 'שם מדד חדש', ph: 'שם מדד חדש', err: !txt('n' + i) && txt('m' + i) ? 'חסר שם למדד' : '' });
      rows.push({ k: 'm' + i, label: 'ערך', ph: '', cm: true, err: bad('m' + i) || (!txt('m' + i) && txt('n' + i) ? 'חסר ערך' : '') });
    }
    return rows;
  }
  function measureSave(ph) {
    var S = st(), v = ph.ms.v, rows = measureRows(ph), wrong = rows.some(function (r) { return r.err; }), any = rows.some(function (r) { return String(v[r.k] || '').trim(); });
    if (wrong || !any) { ph.ms.tried = true; if (wrong) toRow(ph, '.err'); return; }
    var read = function (k) { return readCm(v[k]); };
    var next = S.tracks.map(function (t) { var x = read(t.id); return x === null ? t : { id: t.id, name: t.name, pts: t.pts.concat([{ off: 0, kg: x }]) }; });
    for (var i = 0; i < ph.ms.more; i++) if (read('m' + i) !== null) next.push({ id: 'new' + next.length, name: esc(String(v['n' + i]).trim()).replace(/"/g, '&quot;'), pts: [{ off: 0, kg: read('m' + i) }] });
    S.tracks = next; ph.ms = null; ph.sheetKind = null; ph.hint = 'המדידה נשמרה';
  }
  // גלילה בתוך החלונית בלבד: אל השדה שצריך תיקון, או אל השדה שנוסף
  function toRow(ph, sel) {
    setTimeout(function () {
      var body = ph.sheet && ph.sheet.querySelector('.fbody'), l = body ? body.querySelectorAll(sel) : [], n = sel === '.err' ? l[0] : l[l.length - 1];
      if (n) { n = n.closest('.d-ms'); body.scrollTo({ top: n.offsetTop - body.offsetTop - 40, behavior: 'smooth' }); }
    }, 60);
  }
  var sheets = {
    'd-add': function (ph) {
      if (!ph.ms) return '';
      var v = ph.ms.v, tried = ph.ms.tried, rows = measureRows(ph), empty = !rows.some(function (r) { return String(v[r.k] || '').trim(); });
      var html = h.formSheet('הזנת מדידה', '<div class="k-labeled"><small>תאריך מדידה</small><span class="k-fieldbox">' + h.dmy(0) + '</span></div>' + rows.map(function (r) {
        return '<label class="d-ms" data-k="ms-' + r.k + '"><span class="hd"><small>' + r.label + '</small>' + (r.was ? '<i>' + r.was + '</i>' : '') + '</span><span class="fld' + (tried && r.err ? ' bad' : '') + '"><span class="b-in"><input type="text" class="' + (r.cm ? 'cm' : 'nm') + '" data-bind="ms:' + r.k + '" value="' + esc(v[r.k] || '').replace(/"/g, '&quot;') + '"' + (r.cm ? ' inputmode="decimal" maxlength="6"' : ' maxlength="20"') + ' autocomplete="off" enterkeyhint="done" placeholder="' + r.ph + '"></span>' + (r.cm ? '<u>' + CM + '</u>' : '') + '</span>' + (tried && r.err ? '<span class="err">' + r.err + '</span>' : '') + '</label>';
      }).join('') + '<button class="d-more" data-act="d:newtrack"><span class="l-bump">' + icon('plus', 'bi') + '</span>מדד חדש</button>');
      return html.replace(/<\/div>$/, '<div class="d-sfoot">' + (tried && empty ? '<p class="err" role="alert">לא הוזנה אף מדידה — כתוב ערך באחד השדות</p>' : '') + '<button class="k-primary v-coach" data-act="d:measave">שמור</button></div></div>');
    },
    'd-track': function (ph) {
      var me = track(ph).id;
      return h.formSheet('בחר מדידה', st().tracks.map(function (t) { var z = last(t.pts); return '<button class="d-pick' + (t.id === me ? ' on' : '') + '" aria-pressed="' + (t.id === me) + '" data-act="d:track:' + t.id + '"><span class="txt"><b>' + t.name + '</b><small>' + num(z.kg) + ' ' + CM + ' · ' + h.dmy(z.off) + '</small></span>' + (t.id === me ? icon('tick', 'bi') : '') + '</button>'; }).join(''));
    }
  };

  /* ── פעולות: כל דף זוכר לאן חוזרים ואיפה היינו בו ─────────────────────── */
  function go(ph, to, top, back) { ph.screen = to; ph.scrollTop = top; ph.dir = back ? 'back' : 'fwd'; ph.navOpen = false; ph.sheetKind = null; ph.dShape = null; }
  function act(ph, p) {
    var v = p[1], r = range(ph);
    if (v === 'open') {
      (ph.dStack = ph.dStack || []).push({ s: ph.screen, top: ph.stage.scrollTop, arg: ph.dArg, open: ph.dOpen });
      ph.dArg = p[3]; ph.dOpen = p[2] === 'm-mea' ? 'me-0' : p[3] && p[2] !== 'd-log' ? p[3] : null;
      if (ph.screen === 'profile') { ph.dDay = null; ph.dTrack = null; }
      go(ph, p[2], 0);
      if (ph.dOpen && p[3]) ph.reveal = ph.dOpen;
    }
    else if (v === 'back') { var b = (ph.dStack || []).pop() || { s: ph.side === 'trainee' ? 'today' : 'profile', top: 0 }; ph.dArg = b.arg; ph.dOpen = b.open; go(ph, b.s, b.top, true); }
    else if (v === 'day') ph.dDay = +p[2];
    else if (v === 'fold') { ph.dOpen = ph.dOpen === p[2] ? null : p[2]; if (ph.dOpen) ph.reveal = ph.dOpen; }
    else if (v === 'meal') { ph.dShut = ph.dShut || {}; ph.dShut[p[2]] = !ph.dShut[p[2]]; }
    else if (v === 'range') r.kind = p[2];
    else if (v === 'wr') ph.wR = p[2];
    else if (v === 'more') r[r.kind] = Math.min(12, r[r.kind] + 1);
    else if (v === 'less') r[r.kind] = Math.max(1, r[r.kind] - 1);
    else if (v === 'pick') { ph.sheetKind = 'd-track'; ph.saved = false; }
    else if (v === 'add') { ph.ms = { v: {}, more: 0, tried: false }; ph.sheetKind = 'd-add'; ph.saved = false; }
    else if (v === 'newtrack') { ph.ms.more++; toRow(ph, '.d-ms .nm'); }
    else if (v === 'measave') measureSave(ph);
    else if (v === 'track') { ph.dTrack = p[2]; ph.sheetKind = null; }
    else if (v === 'edit') { ph.dStack = null; B.act(ph, ['b', 'cedit']); }
  }
  function clear(ph) { ph.dStack = ph.dArg = ph.dOpen = ph.dDay = ph.dTrack = ph.dShut = ph.dRange = ph.dShape = ph.ms = null; }

  return { seed: seed, seedMore: seedMore, weighed: weighed, measureDue: measureDue, head: head, screens: screens, sheets: sheets, act: act, clear: clear, after: after, changed: changed, finished: finished, weights: weights, month: month, daysDone: daysDone, tone: tone, num: num, sign: sign, last: last,
    yesterday: function () { var l = st().past(1); return [l.filter(function (m) { return m.at !== null; }).length, l.length]; } };
};
