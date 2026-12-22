/* ההדגמה, החלק האחרון: מסך ההתראות של שני הצדדים ומסך סיום האימון.
   demo.js מעביר לכאן את העזרים שלו, ומקבל מסך אחד ושתי פעולות. בלי ספריות ובלי תמונות. */
(function () {
  'use strict';
  window.FitLast = function (h) {
    var icon = h.icon, esc = h.esc, still = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };
    function ltr(t) { return '\u2066' + t + '\u2069'; }
    function moment(m) { return 'ביום ' + m.wd + ' ' + ltr(h.dm(m.off)) + ' ב-' + ltr(m.time); }
    function instead(m) { return 'יום ' + m.wd + ' ' + ltr(h.dm(m.off)) + ' ב-' + ltr(m.time); }

    /* ── ההתראות ────────────────────────────────────────────────────────── */
    // רשומה: [כותרת, גוף, סמל, לאן נפתחת]
    var SAY = {
      asked: function (n, m) { return ['בקשת פגישה', 'בקשת פגישה של ' + n + ' ' + moment(m) + '.', 'event', 'mcat:requests']; },
      counter: function (n, m) { return ['הצעה חלופית', n + ': הצעה במקום — ' + instead(m) + '.', 'event', null]; },
      approved: function (n, m, side) { return ['הפגישה אושרה', side === 'trainer' ? 'הפגישה של ' + n + ' ' + moment(m) + ' אושרה.' : 'הפגישה ' + moment(m) + ' אושרה על ידי ' + n + '.', 'event', null]; },
      rejected: function (n, m) { return ['ההצעה נדחתה', 'הצעת הפגישה ל-' + ltr(h.dm(m.off)) + ' נדחתה על ידי ' + n + '.', 'event', null]; },
      refused: function (n, m) { return ['הבקשה נדחתה', 'בקשת הפגישה ל-' + ltr(h.dm(m.off)) + ' נדחתה על ידי ' + n + '.', 'event', null]; },
      withdrawn: function (n) { return ['הבקשה בוטלה', 'בקשת הפגישה של ' + n + ' בוטלה.', 'event', null]; },
      proposed: function (n, m) { return ['הצעת פגישה', 'הצעת פגישה מאת ' + n + ' ' + moment(m) + '.', 'event', null]; },
      cancelled: function (n, m) { return ['הפגישה בוטלה', 'הפגישה ' + moment(m) + ' בוטלה על ידי ' + n + '.', 'event-busy', null]; },
      menu: function (n) { return ['התפריט שלך עודכן', 'התפריט שלך עודכן על ידי ' + n, 'restaurant', 'go:nutrition']; },
      plan: function (n) { return ['התוכנית שלך עודכנה', 'תוכנית האימונים שלך עודכנה על ידי ' + n, 'fitness', 'go:workouts']; }
    };
    function put(S, side, r, off, time) { S.nt[side].push({ t: r[0], b: r[1], ic: r[2], go: r[3] || 'go:meetings', off: off, at: time }); }
    // מה שקרה עכשיו בצד אחד ומגיע לצד השני
    function tell(side, what, name, m) { put(h.root(), side, SAY[what](name, m, side), 0, h.now()); }
    function message(side, name, text, go) { put(h.root(), side, [name, text, 'chat', go], 0, h.now()); }
    function joinAnd(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' ו' + (/^\d/.test(l[l.length - 1]) ? '-' : '') + l[l.length - 1]; }
    function digest(c) {
      var l = [];
      if (c.unread) l.push(c.unread === 1 ? 'הודעה אחת שמחכה לתשובה' : c.unread + ' הודעות שמחכות לתשובה');
      if (c.needs) l.push(c.needs === 1 ? 'מתאמן אחד שדורש טיפול' : c.needs + ' מתאמנים שדורשים טיפול');
      if (c.asks) l.push(c.asks === 1 ? 'בקשת פגישה אחת' : c.asks + ' בקשות פגישה');
      return ['מבזק בוקר', 'בוקר טוב! היום יש לך ' + joinAnd(l) + '.', 'today', 'go:home'];
    }
    // מה שכבר מחכה כשפותחים את ההדגמה. שעה שעוד לא הגיעה היום נרשמת על אתמול
    function seed(S, c) {
      var M = c.meetings, day = function (t) { return t > h.now() ? -1 : 0; };
      S.nt = { trainer: [], trainee: [] };
      put(S, 'trainer', SAY.asked('רון גולדברג', M['rq-ron']), -1, '09:40');
      put(S, 'trainer', SAY.counter('שירה כהן', M['rq-shira']).slice(0, 3).concat('mcat:requests'), -1, '14:20');
      put(S, 'trainer', digest(c), day('08:00'), '08:00');
      put(S, 'trainer', ['דניאל כהן', c.lastFromDaniel, 'chat', 'go:thread'], day('11:25'), '11:25');
      put(S, 'trainee', SAY.menu('יואב'), c.menuOff, '19:05');
      put(S, 'trainee', ['יואב', c.lastFromYoav, 'chat', 'go:chat'], day('11:10'), '11:10');
      put(S, 'trainee', SAY.proposed('יואב', M.prop), day('13:55'), '13:55');
      ['trainer', 'trainee'].forEach(function (k) { S.nt[k].sort(function (a, b) { return a.off - b.off || (a.at < b.at ? -1 : a.at > b.at ? 1 : 0); }); });
      S.ntSeen = { trainer: 2, trainee: 2 };
    }
    function unseen(side) { var S = h.root(); return S.nt[side].length > S.ntSeen[side]; }
    function dayTitle(off) { return off === 0 ? 'היום' : off === -1 ? 'אתמול' : 'יום ' + h.wd(off) + ' · ' + ltr(h.dm(off)); }
    function screen(ph) {
      var list = h.root().nt[ph.side], from = ph.ntFrom === undefined ? list.length : ph.ntFrom, fresh = list.length - from, html = '', day = null;
      for (var i = list.length - 1; i >= 0; i--) {
        var r = list[i], isNew = i >= from;
        if (r.off !== day) { html += (day === null ? '' : '</div>') + '<h3 class="n-psec' + (day === null ? '' : ' later') + '">' + dayTitle(r.off) + '</h3><div class="l-card nt-list">'; day = r.off; }
        html += '<button class="nt-row' + (isNew ? ' new' : '') + '" data-act="nt:open:' + i + '"><span class="l-bump sq">' + icon(r.ic, 'bi v-' + (ph.side === 'trainer' ? 'coach' : 'trainee')) + '</span>' +
          '<span class="txt"><span class="hd"><b>' + r.t + '</b>' + (isNew ? '<i role="img" aria-label="חדש"></i>' : '') + '<time dir="ltr">' + r.at + '</time></span><span class="bd">' + esc(r.b) + '</span></span><span class="l-bump chev">' + icon('chev-l', 'bi') + '</span></button>';
      }
      return '<div class="n-phead b-head"><button class="back" data-act="nt:back" aria-label="חזרה">' + icon('arrow', 'bi') + '</button><b role="heading" aria-level="2">התראות</b><i class="b-bal"></i></div><div class="nt-body">' +
        (fresh > 0 ? '<p class="nt-since">' + (fresh === 1 ? 'התראה חדשה אחת מאז הפעם הקודמת' : fresh + ' התראות חדשות מאז הפעם הקודמת') + '</p>' : '') + html + '</div></div>';
    }
    function act(ph, p) {
      var S = h.root(), l = S.nt[ph.side], back = ph.ntBack || { s: ph.side === 'trainer' ? 'home' : 'today', top: 0 };
      if (p[1] === 'show') { ph.ntBack = { s: ph.screen, top: ph.stage.scrollTop }; ph.ntFrom = S.ntSeen[ph.side]; S.ntSeen[ph.side] = l.length; ph.screen = 'notif'; ph.scrollTop = 0; ph.dir = 'fwd'; ph.navOpen = ph.catOpen = false; ph.sheetKind = null; return; }
      S.ntSeen[ph.side] = l.length; ph.ntBack = null;
      if (p[1] === 'back') { ph.screen = back.s; ph.scrollTop = back.top; ph.dir = 'back'; return; }
      var r = l[+p[2]]; ph.tMeetCat = 'upcoming';
      return r && r.go;                                               // demo.js ממשיך מכאן לדף עצמו
    }

    /* ── מסך סיום האימון: פעם אחת, 4.2 שניות (6 כשזה סוגר את השבוע), ונשאר עד שלוחצים ─────────────────── */
    var OUT = 'cubic-bezier(.05,.7,.1,1)';
    function signed(v, unit) { return v ? ltr((v < 0 ? '−' : '+') + (Math.round(Math.abs(v) * 10) / 10) + unit) : '0' + unit; }
    // מה שהאימון נתן: רק תרגילים שהיה להם משקל גם בפעם הקודמת
    function factsOf(ex, before, minutes) {
      var d = 0, was = 0, any = false;
      ex.forEach(function (e) { var b = before(e); if (e.mode === 'time' || !e.w || !b) return; any = true; d += e.w - b; was += b; });
      var out = [['timer', 'דקות', function (x) { return Math.round(minutes * x); }], ['check-circle', 'תרגילים שסימנת', function (x) { return Math.round(ex.length * x) + '/' + ex.length; }]];
      if (any) out.push(['fitness', 'ק"ג יותר מהפעם הקודמת', function (x) { return signed(Math.round(d * x * 10) / 10, ''); }], ['chart', 'כוח מהפעם הקודמת', function (x) { return signed(Math.round(d / was * 100 * x), '%'); }]);
      return out;
    }
    function finish(ph, o) {
      var scr = ph.root.querySelector && ph.root.querySelector('.dp-screen'); if (!scr || !scr.appendChild) return;
      if (ph.finStop) ph.finStop();
      var el = document.createElement('div'), week = o.week, quick = still() || !el.animate, val = function (f) { return '<b class="n" dir="ltr">' + f[2](quick ? 1 : 0) + '</b>'; };
      el.className = 'dp-fin'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', [o.name + ' הושלם'].concat(o.facts.concat(week || []).map(function (f) { return f[1] + ': ' + f[2](1); })).join('. '));
      el.innerHTML = '<i class="fl"></i><div class="sc"><div class="in"><div class="mk"><i class="rg"></i><span class="dk"><svg viewBox="0 0 132 132" aria-hidden="true"><path pathLength="1" d="M40 68 L59 87 L94 48"/></svg></span></div>' +
        '<p class="tt">' + esc(o.name) + ' הושלם</p>' + o.facts.map(function (f) { return '<div class="fc"><span>' + icon(f[0], 'bi') + '</span><em>' + f[1] + '</em>' + val(f) + '</div>'; }).join('') +
        (week ? '<div class="wk"><p>' + icon('event-ok', 'bi') + 'כל האימונים של השבוע הושלמו</p><div>' + week.map(function (f) { return '<span>' + icon(f[0], 'bi') + val(f) + '<em>' + f[1] + '</em></span>'; }).join('') + '</div></div>' : '') +
        '</div></div><button class="ok">חזרה לאימונים</button>';
      var rest = [].slice.call(scr.children), q = function (s) { return el.querySelector(s); }, anims = [], raf = 0, t0 = performance.now(), sc;
      rest.forEach(function (x) { x.inert = true; });
      scr.appendChild(el); sc = q('.sc');
      ph.finStop = function () { cancelAnimationFrame(raf); anims.forEach(function (a) { a.cancel(); }); el.remove(); rest.forEach(function (x) { x.inert = false; }); ph.finStop = null; };
      el.addEventListener('click', function (e) { e.stopPropagation(); if (e.target.closest('.ok')) ph.finStop(); });
      q('.ok').focus({ preventScroll: true });
      if (quick) { sc.scrollTop = 1e4; return; }
      var run = function (n, a, b, frames, ease) { anims.push(n.animate(frames, { delay: a, duration: b - a, easing: ease || OUT, fill: 'both' })); };
      var rise = function (n, a, b) { run(n, a, b, [{ opacity: 0, transform: 'translateY(36px) scale(.92)' }, { opacity: 1, transform: 'none' }]); };
      run(q('.fl'), 0, 590, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], 'cubic-bezier(.65,0,.35,1)');
      run(q('.dk'), 420, 1090, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], 'cubic-bezier(.34,1.56,.64,1)');
      run(q('path'), 920, 1510, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], 'ease-in-out');
      run(q('.rg'), 1430, 2180, [{ opacity: 1, transform: 'scale(.733)' }, { opacity: 0, transform: 'scale(1)' }], 'ease-out');
      rise(q('.tt'), 1600, 2100);
      var counts = [];
      [].forEach.call(el.querySelectorAll('.fc'), function (n, i) { var a = 2100 + 336 * i; rise(n, a, a + 504); counts.push([n.querySelector('.n'), o.facts[i][2], a]); });
      if (week) { rise(q('.wk'), 3750, 4350); [].forEach.call(el.querySelectorAll('.wk span'), function (n, i) { var a = 4250 + 340 * i; rise(n, a, a + 500); counts.push([n.querySelector('.n'), week[i][2], a]); }); }
      rise(q('.ok'), week ? 5400 : 3610, week ? 6000 : 4200);
      var moved = !week;
      (function step(t) {
        var ms = t - t0, more = false;
        counts.forEach(function (c) { var x = Math.max(0, Math.min(1, (ms - c[2]) / 504)), v = String(c[1](1 - Math.pow(1 - x, 3))); if (x < 1) more = true; if (c[0].textContent !== v) c[0].textContent = v; });
        if (!moved && ms > 3750) { moved = true; sc.scrollTo({ top: sc.scrollHeight, behavior: 'smooth' }); }
        if (more && el.isConnected) raf = requestAnimationFrame(step);
      })(t0);
    }

    /* ── השעון של האימון: רץ מהרגע שהתחיל ───────────────────────────────── */
    var tick = 0;
    function clockText() { var s = Math.max(0, Math.floor((Date.now() - (h.root().woAt || Date.now())) / 1000)), m = Math.floor(s / 60); return (m < 10 ? '0' : '') + m + ':' + (s % 60 < 10 ? '0' : '') + s % 60; }
    function clocks(phones) {
      var on = false;
      phones.forEach(function (ph) { if (ph.screen !== 'workout') return; on = true; var n = ph.stage.querySelector('[data-clock]'), t = clockText(); if (n && n.textContent !== t) n.textContent = t; });
      if (on && !tick) tick = setInterval(function () { clocks(phones); }, 1000);
      if (!on && tick) { clearInterval(tick); tick = 0; }
    }
    // כל תרגיל שמסמנים לראשונה מקדם את השעון בחלק שלו, כדי שאימון שנגמר בחצי דקה ייראה באורך אמיתי, קצת קצר מהפעם הקודמת
    function marked(i, count, before) {
      var S = h.root(); if (!S.woAt || S.woOn[i]) return;
      S.woOn[i] = 1; S.woAt -= Math.round(((before || 50) - 4) / count * 60000);
    }
    function minutes() { return Math.max(1, Math.round((Date.now() - (h.root().woAt || Date.now())) / 60000)); }

    return { screens: { notif: screen }, act: act, seed: seed, tell: tell, message: message, unseen: unseen, factsOf: factsOf, finish: finish, clocks: clocks, marked: marked, minutes: minutes };
  };
})();
