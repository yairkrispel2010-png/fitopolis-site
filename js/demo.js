/* ═══ הדמו האינטראקטיבי — העתק נאמן של שני הממשקים (לפי מפרטי הקוד + ביקורת נאמנות, 09/09/2026)
   מצב אחד משותף (S) לכל הטלפונים בדף: מה שהמתאמן מסמן — המאמן רואה, ולהפך.
   כל המחרוזות, הסדר והמידות — מהאפליקציה עצמה. ═══ */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches;   // במסך מגע הגליל הפנימי סגור לאצבע

  /* ── נתוני הדמו (כמו נתוני הדוגמה של האפליקציה) ── */
  var CLIENTS = [
    { id: 'or',     name: 'אור בן דוד',  ini: 'אב', c: 'green',  goal: 'מסה',      since: '15/01/2025', pic: 'or' },
    { id: 'daniel', name: 'דניאל כהן',   ini: 'דכ', c: 'blue',   goal: 'חיטוב',    since: '15/10/2025', pic: 'daniel' },
    { id: 'yossi',  name: 'יוסי מזרחי',  ini: 'ימ', c: 'purple', goal: 'מסה',      since: '10/02/2025', pic: 'yossi' },
    { id: 'michal', name: 'מיכל לוי',    ini: 'מל', c: 'amber',  goal: 'לא הוגדר', since: '20/04/2025', pic: 'michal' },
    { id: 'ron',    name: 'רון גולדברג', ini: 'רג', c: 'amber',  goal: 'חיטוב',    since: '15/05/2025', pic: 'ron' },
    { id: 'shira',  name: 'שירה כהן',    ini: 'שכ', c: 'green',  goal: 'סטטי',     since: '05/09/2026', pic: 'shira' }
  ];
  var NOA = { id: 'noa', name: 'נועה ברק', ini: 'נב', c: 'purple', goal: 'לא הוגדר', since: '' };       // מי שמוסיפים בהדגמה
  function client(id) { if (id === 'noa') return NOA; for (var i = 0; i < CLIENTS.length; i++) if (CLIENTS[i].id === id) return CLIENTS[i]; return CLIENTS[1]; }
  function clients() { return S.added ? CLIENTS.concat(NOA) : CLIENTS; }
  // הפגישות של הדמו (mock_data): יום יחסי להיום; התאריכים עצמם נכתבים למטה
  var MEETINGS = {
    michal: { cl: 'michal', off: 2, topic: 'לקיחת היקפים + תמונות מעקב', time: '17:30', dur: 45, platform: 'פרונטלי', place: 'הרצליה פיתוח', synced: true },
    yossi:  { cl: 'yossi', off: 3, topic: 'עדכון תוכנית אימונים', time: '11:00', dur: 30, platform: 'טלפון' },
    daniel: { cl: 'daniel', off: 4, topic: 'בדיקת התקדמות + עדכון תפריט', time: '10:00', dur: 60, platform: 'טלפון' },
    danielrec: { cl: 'daniel', off: 1, topic: 'פגישת מעקב', time: '10:00', dur: 30, platform: 'טלפון', footer: 'פגישה קבועה, כל שבוע. יש עוד 8 כאלה ביומן.' },
    prop:   { cl: 'daniel', off: 3, topic: 'בדיקת התקדמות', time: '17:30', dur: 45, platform: 'טלפון', by: 'trainer', open: [0, '13:55'] },
    // הבקשות של המתאמנים: ממתינות לתשובת המאמן, וכשהן מאושרות הן פגישות לכל דבר
    'rq-ron':    { cl: 'ron', off: 1, topic: 'עדכון תוכנית אימונים', time: '08:30', dur: 30, platform: 'טלפון', by: 'trainee', open: [-1, '09:40'] },
    'rq-shira':  { cl: 'shira', off: 5, topic: 'פגישת היכרות + מדידות ראשוניות', short: 'פגישת היכרות + מדידות', time: '11:00', dur: 60, platform: 'פרונטלי', place: 'הסטודיו, רחוב הרצל 5', by: 'trainee', open: [-1, '14:20'], alt: true },
    'rq-daniel': { cl: 'daniel', off: 2, topic: 'עדכון תפריט', time: '18:00', dur: 30, platform: 'טלפון', by: 'trainee', open: [0, ''] },
    danielh: { cl: 'daniel', off: -17, topic: 'מדידות + עדכון תפריט', time: '10:00', dur: 60, platform: 'טלפון', past: true },
    ronh:    { cl: 'ron', off: -24, topic: 'מדידת היקפים', time: '08:00', dur: 45, platform: 'פרונטלי', place: 'הסטודיו, רחוב הרצל 5', past: true },
    orh:     { cl: 'or', off: -32, topic: 'בדיקת התקדמות חודשית', time: '09:00', dur: 45, platform: 'טלפון', past: true },
    danielh2:{ cl: 'daniel', off: -45, topic: 'מעבר לחיטוב', time: '10:00', dur: 45, platform: 'טלפון', past: true },
    ronh2:   { cl: 'ron', off: -83, topic: 'מעבר לחיטוב', time: '08:30', dur: 30, platform: 'טלפון', past: true }
  };
  // הצעה חדשה של המאמן, אחת לכל מתאמן: קיימת רק אחרי שנשלחה (S.co)
  CLIENTS.concat(NOA).forEach(function (c) { MEETINGS['nw-' + c.id] = { cl: c.id, off: 6, topic: 'בדיקת התקדמות', time: '12:00', dur: 30, platform: 'טלפון', by: 'trainer', open: [0, ''] }; });
  /* ── שלושה מתאמנים נפתחים לדף מלא. לכל אחד מצב משלו: של דניאל הוא S עצמו (כי הוא גם הטלפון השני), ושל רון ושירה — S.p ── */
  var FULL = ['daniel', 'ron', 'shira'], WHO = 'daniel';
  var ABOUT = {
    daniel: { age: 28, tall: 180, notes: 'אלרגיה לאגוזים. אימונים ביתיים בלבד. פגישות בשיחת וידאו בלבד.', memo: 'לוודא עדכון משקל לפני הפגישה' },
    ron: { age: 31, tall: 182, notes: 'ספורטאי חובב. ריצה ושחייה. אין מגבלות.', memo: 'למדוד היקפים בפגישה הבאה' },
    shira: { age: 27, tall: 162, notes: 'מתאמנת חדשה. מתחילה מאפס. 3 פעמים בשבוע.', memo: '' } };
  function isFull(id) { return FULL.indexOf(id) >= 0; }
  function pOf(id) { return S.p[id] || S; }
  function as(id, fn) { var was = WHO; WHO = id; try { return fn(); } finally { WHO = was; } }
  function toPage(id, tab) { return !isFull(id) ? null : id === 'daniel' ? 'go:profile' + (tab ? ':' + tab : '') : 'go:profile:' + (tab || '') + ':' + id; }
  function toChat(id) { return !isFull(id) ? null : id === 'daniel' ? 'go:thread' : 'go:thread:' + id; }
  // תשלומים: יום החיוב נקבע יחסית להיום, כדי שההדגמה לא תתיישן
  var PAYT = [{ id: 'std', name: 'מנוי סטנדרטי', amt: 800, plus: 4 }, { id: 'basic', name: 'מנוי בסיסי', amt: 700, plus: 2 }, { id: 'online', name: 'ליווי אונליין', amt: 650, plus: -5 }];
  var PAYO = { or: { payT: 'std' }, yossi: { payT: 'online', debt: 650 }, michal: {}, noa: {} };
  function payOf(id, tid) {
    var P = isFull(id) ? pOf(id) : PAYO[id], t = PAYT.filter(function (x) { return x.id === (tid || P.payT); })[0]; if (!t) return null;
    var d = new Date(), y = d.getFullYear(), mo = d.getMonth(), end = new Date(y, mo + 1, 0).getDate(), day = Math.max(1, Math.min(end, d.getDate() + t.plus)), n = new Date(y, mo + 1, 1);
    var due = two(day) + '/' + two(mo + 1) + '/' + y, after = two(Math.min(day, new Date(y, mo + 2, 0).getDate())) + '/' + two(n.getMonth() + 1) + '/' + n.getFullYear(), left = day - d.getDate();
    return { name: t.name, amt: t.amt, day: day, due: due, next: P.paid ? after : due, paid: !!P.paid, late: !P.paid && left < 0, left: left, debt: P.debt || 0 };
  }
  function payTag(p) { return p.paid ? tag('שולם ✓', 'paid') : p.late ? tag('באיחור', 'bad') : tag('עדיין לא שולם', 'quiet'); }
  var trainerPresets = ['עדכנתי לך את התפריט — תיכנס ללשונית תזונה', 'תזכור לעדכן משקל היום', 'כל הכבוד על השבוע 💪'];
  var morePresets = { ron: ['תיאמנו — נעבור על התוכנית בפגישה', 'בפגישה הבאה נמדוד גם היקפים', 'יופי של התקדמות בסקוואט 💪'], shira: ['איזה יופי של התחלה 💪', 'נתראה בסטודיו', 'איך הרגיש האימון האחרון?'] };
  // תשובה שמדברת על פגישה שנקבעה מופיעה רק אחרי שהיא אושרה
  function presetsOf(id) { var l = morePresets[id] || trainerPresets, i = id === 'ron' ? 0 : id === 'shira' ? 1 : -1; return i < 0 || upcoming(id).length ? l : l.filter(function (_, x) { return x !== i; }); }
  var traineePresets = ['תודה! הבנתי את ההנחיות 💪', 'סיימתי את הצהריים, היה טעים', 'אפשר להזיז את הפגישה לשבוע הבא?'];
  // פריט מזון: [שם, גרם, חלבון, פחמימה, שומן, קלוריות]; קבוצת "בחר אחד" מציגה טווח עד שבוחרים
  function meal(name, time, groups) { return { name: name, time: time, eaten: false, groups: groups }; }
  function grp(type, rule, items, free) { return { type: type, rule: rule, free: !!free, items: items }; }
  function cs() { return pOf(WHO); }
  var B = window.FitBuilder({ state: cs, who: function () { return WHO; }, as: as, full: FULL, pay: function (tid) { return payOf(WHO, tid); }, payTpls: function () { return PAYT; }, icon: icon, esc: esc, client: client, cav: cav, facts: function (c, n) { return facts(c, n); }, changed: function (k, was, is) { D.changed(k, was, is); if (WHO === 'daniel' && B.diffs(k, was, is).length) L.tell('trainee', k === 'm' ? 'menu' : 'plan', 'יואב'); } });
  // הדפים שמאחורי ארבעת הריבועים (demo-tiles.js) מצטרפים לדפי הבנייה: אותו מעבר ואותו עדכון חלק
  var D = window.FitTiles({ state: cs, who: function () { return WHO; }, as: as, full: FULL, client: client, icon: icon, esc: esc, B: B, dayAt: dayAt, dm: dm, dmy: dmy, now: now, formSheet: formSheet, measures: function () { return measList(true); }, strength: function (ph) { return pane('strength', ph, 'var_strength') + FOOTNOTE; } });
  var L = window.FitLast({ root: function () { return S; }, icon: icon, esc: esc, dm: dm, wd: wd, now: now });
  var F = window.FitFeel, M = window.FitMove;
  Object.keys(D.sheets).forEach(function (k) { B.sheets[k] = D.sheets[k]; });
  var isBuild = B.is; B.is = function (s) { return !!D.screens[s] || !!L.screens[s] || isBuild(s); };
  function nextWo() { for (var i = 0; i < S.wo.list.length; i++) if (!S.wo.list[i].done) return i; return S.wo.list.length ? 0 : -1; }
  function doneWos() { return S.wo.list.filter(function (w) { return w.done; }).length; }
  function initial() {
    var meals;
    var st = {
      chat: [
        { from: 'trainer', text: 'היי דניאל, איך הולך השבוע?', time: '11:10' },
        { from: 'trainee', text: 'בסדר גמור, רק פספסתי את האימון של שלישי', time: '11:25' },
        { from: 'trainer', card: true, time: '13:55' }                       // הצעת פגישה מהמאמן — ממתינה לתשובת המתאמן
      ],
      unreadByTrainee: 1, unread: 1,
      // תיאומי פגישות: wait מחכה לצד השני, alt הוצעה חלופה וחזר למי שפתח, ok, no, gone; ומה שקרה בכל אחד
      co: { 'rq-ron': 'wait', 'rq-shira': 'wait', prop: 'wait' }, coAt: {}, ev: {}, off: {}, sync: {}, added: false,
      get meals() { return this.menu.list; },          // התפריט והאימונים של דניאל: S.menu ו-S.wo (demo-builder.js)
      get exercises() { return this.wo.list[this.woI] ? this.wo.list[this.woI].ex : []; },
      woI: 0,
      workoutDone: false, aerobic: 0,
      weightLogged: false, weight: 76.8,
      attendance: null, payT: 'std', paid: false
    };
    meals = [
        meal('ארוחת בוקר', '07:30–08:30', [
          grp('חלבון', 'בחר אחד:', [['מעדן חלבון', 150, 15, 10, 3, 130], ['טונה במים', 150, 30, 0, 2, 140], ['חביתה מ־3 ביצים', 150, 20, 1, 16, 230], ['גבינה לבנה 5%', 150, 17, 5, 7, 150]]),
          grp('פחמימה', 'בחר אחד:', [['פרכיות אורז', 70, 5, 55, 2, 260], ['לחמנייה ללא גלוטן', 100, 6, 50, 4, 260]]),
          grp('ירקות', 'חופשי — כמה שבא לך:', [['סלט ירקות', 0, 0, 0, 0, 0]], true)]),
        meal('ביניים בוקר', '10:30–11:00', [
          grp('חלבון', 'בחר אחד:', [['מעדן חלבון', 150, 15, 10, 3, 130], ['משקה חלבון', 250, 25, 12, 4, 190]]),
          grp('פחמימה', 'בחר אחד:', [['פרכיות אורז', 40, 3, 32, 1, 150]])]),
        meal('צהריים', '12:30–13:30', [
          grp('חלבון', 'בחר אחד:', [['חזה עוף', 150, 45, 0, 5, 240], ['פרגית', 120, 30, 0, 12, 240], ['דג מושט', 180, 38, 0, 6, 210], ['בשר טחון רזה 5%', 150, 32, 0, 8, 210]]),
          grp('פחמימה', 'בחר אחד:', [['אורז מבושל', 200, 5, 56, 1, 260], ['פסטה ללא גלוטן', 180, 6, 55, 2, 265], ['תפוח אדמה מבושל', 220, 4, 40, 0, 180], ['בטטה אפויה', 220, 4, 46, 0, 200]]),
          grp('ירקות', 'חופשי — כמה שבא לך:', [['סלט ירקות', 0, 0, 0, 0, 0]], true)]),
        meal('ביניים אחר הצהריים', '16:00–16:30', [
          grp('חלבון', 'בחר אחד:', [['מעדן חלבון', 150, 15, 10, 3, 130], ['משקה חלבון', 250, 25, 12, 4, 190]]),
          grp('פחמימה', 'בחר אחד:', [['פרי (תפוח/בננה/אגס)', 150, 1, 22, 0, 90]])]),
        meal('ערב', '19:00–20:00', [
          grp('חלבון', 'בחר אחד:', [['קציצות עוף/בשר אפויות', 150, 30, 5, 12, 250], ['שניצל אפוי', 150, 32, 12, 9, 260], ['נקניקיות עוף', 140, 24, 3, 14, 240]]),
          grp('פחמימה', 'בחר אחד:', [['אורז מבושל', 200, 5, 56, 1, 260], ['פסטה ללא גלוטן', 180, 6, 55, 2, 265], ['בטטה אפויה', 220, 4, 46, 0, 200]]),
          grp('ירקות', 'חופשי — כמה שבא לך:', [['ירקות מוקפצים', 0, 0, 0, 0, 0]], true)])
      ];
    B.seed(st, meals, meal, grp);
    D.seed(st);
    st.p = { ron: Object.create(st), shira: Object.create(st) };      // יורשים את המשותף (תבניות, בקשות), וכל מה שנכתב נשאר אצלם
    B.seedMore(st, meal, grp); D.seedMore(st);
    var r = st.p.ron, s = st.p.shira;
    r.chat = [{ from: 'trainer', text: 'איך הרגליים אחרי הריצה הארוכה?', time: 'אתמול' }, { from: 'trainee', text: 'תפוסות, אבל עומד בתוכנית. אפשר לעבור עליה יחד?', time: 'אתמול' }, { from: 'trainee', req: 'ron', time: 'אתמול' }];
    s.chat = [{ from: 'trainer', text: 'היי שירה, איזה כיף שהצטרפת! בואי נקבע פגישת היכרות', time: 'אתמול' }, { from: 'trainee', text: 'בכיף! הצעתי שעה אחרת — מתאים לך?', time: 'אתמול' }, { from: 'trainee', req: 'shira', time: 'אתמול' }];
    r.unread = 1; s.unread = 0; r.payT = 'basic'; s.payT = null; r.paid = s.paid = false;
    return st;
  }
  var S = initial();
  S.meals[0].eaten = true; S.meals[0].at = '08:12';

  /* ── עזרים ─────────────────────────────────────────────────────────── */
  function glyph(id) { return (/^(signal|wifi|battery)$/.test(id) ? '#i-' : '#m-') + id; }
  function icon(id, cls) { return '<svg class="' + (cls || 'ic') + '" aria-hidden="true"><use href="' + glyph(id) + '"/></svg>'; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function now() { var d = new Date(); return (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes(); }
  // דיוקן כשיש (כמו תמונת אווטאר באפליקציה), ראשי תיבות כשאין — בדיוק ההתנהגות של ClientAvatar
  function av(c, ini, size, ring, extra, pic) {
    var inner = pic ? '<svg class="k-face" viewBox="0 0 100 100" aria-hidden="true"><use href="#a-' + pic + '"/></svg>' : ini;
    return '<span class="k-av' + (ring ? ' ring-' + ring : ' noring') + (pic ? ' pic' : '') + (extra ? ' ' + extra : '') + '" style="--s:' + size + 'px"><i class="av-' + c + '">' + inner + '</i></span>';
  }
  function cav(cl, size, ring) { return av(cl.c, cl.ini, size, ring, null, cl.pic); }
  function nextMeal() { for (var i = 0; i < S.meals.length; i++) if (!S.meals[i].eaten) return S.meals[i]; return null; }
  function lastEaten() { for (var i = S.meals.length - 1; i >= 0; i--) if (S.meals[i].eaten) return S.meals[i]; return null; }
  function danielReasons() { return S.weightLogged ? [] : ['אין שקילה השבוע']; }   // סיבה אחת, כדי שעדכון משקל בטלפון של המתאמן יוריד אותו מהרשימה אצל המאמן
  function clientReasons(id) { return id === 'daniel' ? danielReasons() : as(id, function () { return D.measureDue() ? ['נדרשים היקפים'] : []; }); }
  function unreadTotal() { return FULL.reduce(function (a, id) { return a + pOf(id).unread; }, 0); }
  /* ── תיאום פגישה: מי פתח, אצל מי זה עכשיו, ומה כתוב על זה בכל צד ── */
  function coKeys() { return ['rq-ron', 'rq-shira', 'rq-daniel', 'prop'].concat(Object.keys(S.co).filter(function (k) { return k.slice(0, 3) === 'nw-'; })); }
  function turn(k) { var by = MEETINGS[k].by, s = S.co[k]; return s === 'wait' ? (by === 'trainee' ? 'trainer' : 'trainee') : s === 'alt' ? by : null; }
  function waiting() { return coKeys().filter(function (k) { return turn(k) === 'trainer'; }); }
  function requestsCount() { return waiting().length; }
  function coStatus(k, viewer) {
    var s = S.co[k], t = turn(k);
    if (S.off[k] || s === 'gone') return ['בוטלה', 'quiet'];
    return s === 'ok' ? ['אושרה ✓', 'ok'] : s === 'no' ? ['נדחתה', 'quiet'] : [(s === 'alt' || MEETINGS[k].alt ? 'הצעה חלופית - ' : '') + (t === viewer ? 'ממתין לאישורך' : viewer === 'trainer' ? 'ממתין לאישור המתאמן' : 'ממתין לאישור המאמן'), 'big'];
  }
  function coId(k) { return k.slice(0, 3) === 'rq-' ? k.slice(3) : k; }
  function coKey(a) { return /^(rq-|nw-|prop$)/.test(a) ? a : 'rq-' + a; }
  function okAct(k, viewer) { return viewer === 'trainer' ? 'reqok:' + coId(k) : k === 'prop' ? 'approve' : 'cook:' + k; }
  function noAct(k, viewer) { return viewer === 'trainer' ? 'reqno:' + coId(k) : 'cono:' + k; }
  // צד אחד ענה: המצב, השורה בהיסטוריית הפעולות, וההתראה אצל השני
  function settle(k, s, side) {
    var m = MEETINGS[k]; S.co[k] = s; delete S.off[k];
    S.ev[k] = (S.ev[k] || []).concat([[side, s, now()]]);
    if (side === 'trainee') L.tell('trainer', { ok: 'approved', no: 'rejected', alt: 'counter', gone: 'withdrawn' }[s], 'דניאל כהן', m);
    else if (m.cl === 'daniel') L.tell('trainee', { ok: 'approved', no: 'refused', alt: 'counter' }[s], 'יואב', m);
  }
  function place(k, off, time) { var m = MEETINGS[k]; m.off = off; m.time = time; m.dd = dnum(off); m.mon = monOf(off); m.date = dmy(off); m.wd = wd(off); }
  function restore(k) { var b = MEETINGS[k].base; if (b) place(k, b[0], b[1]); }
  function synced(k) { return !!(MEETINGS[k].synced || S.sync[k]); }
  function msgKey(m) { return m.card ? 'prop' : m.req ? 'rq-' + m.req : m.co; }
  // מה שנקבע, מהקרוב לרחוק: הפגישות הקבועות מראש, ומה שאושר תוך כדי ההדגמה
  function upcoming(cl) {
    return ['michal', 'yossi', 'daniel'].concat(coKeys().filter(function (k) { return S.co[k] === 'ok'; })).filter(function (k) { return !S.off[k] && (!cl || MEETINGS[k].cl === cl); }).sort(function (a, b) { a = MEETINGS[a]; b = MEETINGS[b]; return a.off - b.off || (a.time < b.time ? -1 : 1); });
  }
  function pastMeetings(cl) { return Object.keys(MEETINGS).filter(function (k) { var x = MEETINGS[k]; return x.past && (!cl || x.cl === cl); }).sort(function (a, b) { return MEETINGS[b].off - MEETINGS[a].off; }); }
  function lastTrainerText() { for (var i = S.chat.length - 1; i >= 0; i--) if (S.chat[i].from === 'trainer') return msgKey(S.chat[i]) ? 'תיאום פגישה · ' + MEETINGS[msgKey(S.chat[i])].topic : S.chat[i].text; return ''; }
  function preview(id) { var c = pOf(id).chat, x = c[c.length - 1]; return msgKey(x) ? 'תיאום פגישה · ' + (x.end || coStatus(msgKey(x), 'trainer'))[0] : x.text; }
  function lastTime(id) { var c = pOf(id).chat; return c[c.length - 1].time; }
  // מאקרו של ארוחה: קבוצה שנענתה — ערך הנבחרת; אחרת אמצע הטווח בין האפשרויות (כמו באפליקציה)
  function mealMacros(m) {
    var t = { p: 0, c: 0, f: 0, klo: 0, khi: 0, open: false };
    m.groups.forEach(function (g) {
      if (!g.items.length) return;
      if (g.opt) return;                              // "לא חובה" נספר רק אם אכל
      var ch = g.pick;
      if (g.free || g.items.length === 1 || ch !== undefined) { var it = g.items[ch === undefined ? 0 : ch]; t.p += it[2]; t.c += it[3]; t.f += it[4]; t.klo += it[5]; t.khi += it[5]; return; }
      var ks = g.items.map(function (x) { return x[5]; }), lo = Math.min.apply(null, ks), hi = Math.max.apply(null, ks);
      t.p += Math.round(avg(g.items, 2)); t.c += Math.round(avg(g.items, 3)); t.f += Math.round(avg(g.items, 4)); t.klo += lo; t.khi += hi; t.open = true;
    });
    t.k = Math.round((t.klo + t.khi) / 2);
    return t;
  }
  function avg(items, i) { return items.reduce(function (a, x) { return a + x[i]; }, 0) / items.length; }
  function kcalText(m) { var t = mealMacros(m); return t.open ? '\u2066' + t.klo + '–' + t.khi + '\u2069 קלוריות' : t.k + ' קלוריות'; }

  var HR = '<i class="y-hr"></i>';
  /* ── אטומים משותפים ────────────────────────────────────────────────── */
  function screenTitle(t) { return '<div class="k-stitle"><i></i><span>' + t + '</span><i></i></div>'; }
  function sectionTitle(t) { return '<div class="k-sec"><i></i><span>' + t + '</span><i></i></div>'; }
  function groupHeading(t) { return '<div class="k-ghead"><span>' + t + '</span><b></b></div>'; }
  function panelTitle(t) { return '<div class="k-ptitle">' + t + '</div>'; }
  // כרטיס לחיץ = div עם role=button (לא <button>, כי בתוכו יושבים כפתורים משלו — כמו GestureDetector באפליקציה)
  function card(inner, cls, act) { return '<div class="k-card' + (cls ? ' ' + cls : '') + '"' + (act ? ' role="button" tabindex="0" data-act="' + act + '"' : '') + '>' + inner + '</div>'; }
  function primary(label, act, voice, ic, cls) { return '<button class="k-primary v-' + (voice || 'coach') + (cls ? ' ' + cls : '') + '" data-act="' + act + '">' + (ic ? icon(ic, 'bi') : '') + label + '</button>'; }
  function secondary(label, act, voice, ic, cls) { return '<button class="k-secondary' + (voice ? ' v-' + voice : '') + (cls ? ' ' + cls : '') + '" data-act="' + act + '">' + (ic ? icon(ic, 'bi') : '') + label + '</button>'; }
  function badge(text, style, ic) { return '<span class="k-badge ' + style + '">' + (ic ? icon(ic, 'bi') : '') + text + '</span>'; }
  function pill(label, ic, act) { return '<button class="k-opens" data-act="' + act + '">' + icon(ic, 'bi') + label + '</button>'; }
  function inline(label, value, style) { return '<span class="k-inline"><span class="l">' + label + ':</span><b' + (style ? ' class="' + style + '"' : '') + '>' + value + '</b></span>'; }
  function factPair(a, b) { return '<div class="k-facts">' + a + (b || '') + '</div>'; }
  function heading(topic) { return '<div class="k-heading"><span class="l">נושא:</span><span class="t">' + topic + '</span></div>'; }
  function statusTag(text, color) { return '<span class="k-stag c-' + color + '">' + text + '</span>'; }
  function dateBadge(dd, mon) { return '<span class="k-date"><b>' + dd + '</b><small>' + mon + '</small></span>'; }
  function filterToggle(label, act, voice) { return '<div class="k-filterwrap"><button class="k-filter v-' + (voice || 'coach') + '" data-act="' + act + '"><span>' + label + '</span>' + icon('swap', 'bi') + '</button></div>'; }
  function catBar(items, active, prefix, open, voice) {
    return '<div class="k-catbar' + (open ? ' is-open' : '') + '">' + items.map(function (it) {
      var on = it[0] === active;
      return '<button class="k-cat' + (on ? ' on v-' + (it[3] || voice || 'coach') : '') + '" data-act="' + prefix + ':' + it[0] + '">' + icon(it[1], 'bi') + (on ? '<span>' + it[2] + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function macroCells(m) {
    var t = mealMacros(m);
    return '<div class="k-macros">' + [['חלבון', t.p, 'גרם'], ['פחמימה', t.c, 'גרם'], ['שומן', t.f, 'גרם'], ['קלוריות', t.k, '']].map(function (x) {
      return '<span class="cell"><small>' + x[0] + '</small><b>' + x[1] + (x[2] ? '<i>' + x[2] + '</i>' : '') + '</b></span>';
    }).join('') + '</div>';
  }
  function sources(meal, mi) {
    return '<div class="k-sources">' + meal.groups.map(function (g, gi) {
      var chosen = g.pick, choosable = !g.free && !g.opt && g.items.length > 1, rule = g.free ? 'חופשי — כמה שבא לך:' : g.opt ? 'לא חובה — אפשר לאכול:' : 'בחר אחד:';
      return '<div class="grp"><div class="gh">' + (choosable || g.free || g.opt ? (g.type ? '<b>' + g.type + ' · </b>' : '') + '<span>' + rule + '</span>' : '<b>' + g.type + '</b>') + '</div>' +
        g.items.map(function (it, ii) {
          var mark = !choosable ? '• ' : (chosen === ii ? '✓ ' : '○ ');
          var dim = choosable && chosen !== undefined && chosen !== ii;
          var txt = mark + esc(it[0]) + (g.free ? '' : ' · ' + B.amt(it));
          return choosable ? '<button class="src' + (chosen === ii ? ' picked' : '') + (dim ? ' dim' : '') + '" data-act="choose:' + mi + ':' + gi + ':' + ii + '">' + txt + '</button>' : '<span class="src">' + txt + '</span>';
        }).join('') + '</div>';
    }).join('') + '</div>';
  }
  // LineChart: קו חלק, מילוי 12%, נקודות (האחרונה גדולה), ועד 4 תוויות תאריך ברצועה של 18
  function chart(vals, color, h, dates) {
    var W = 240, H = h, pad = 10, n = vals.length, min = Math.min.apply(null, vals), max = Math.max.apply(null, vals), span = (max - min) || 1;
    var strip = dates ? 18 : 0;
    var P = vals.map(function (v, i) { return [pad + (W - 2 * pad) * i / (n - 1 || 1), pad + (H - 2 * pad) * (1 - (v - min) / span)]; });
    var d = 'M' + P[0][0].toFixed(1) + ',' + P[0][1].toFixed(1);
    for (var i = 1; i < n; i++) { var a = P[i - 1], b = P[i], cx = (a[0] + b[0]) / 2; d += ' C' + cx.toFixed(1) + ',' + a[1].toFixed(1) + ' ' + cx.toFixed(1) + ',' + b[1].toFixed(1) + ' ' + b[0].toFixed(1) + ',' + b[1].toFixed(1); }
    var fill = d + ' L' + P[n - 1][0].toFixed(1) + ',' + (H - pad) + ' L' + P[0][0].toFixed(1) + ',' + (H - pad) + ' Z';
    var dots = '';
    P.forEach(function (p, i) { var last = i === n - 1, r = last ? 5 : (n > 20 ? 2.2 : 3); dots += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + r + '" fill="' + color + '"/><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (last ? r * 0.6 : 0).toFixed(1) + '" fill="#FFFFFF"/>'; });
    var labels = '';
    if (dates) dates.forEach(function (t, i) { var x = pad + (W - 2 * pad) * i / (dates.length - 1 || 1); labels += '<text x="' + x.toFixed(1) + '" y="' + (H + 13) + '" font-size="10" fill="#5C6B75" text-anchor="' + (i === 0 ? 'start' : i === dates.length - 1 ? 'end' : 'middle') + '" font-family="Rubik, Arial, sans-serif">' + t + '</text>'; });
    return '<svg class="k-chart" viewBox="0 0 ' + W + ' ' + (H + strip) + '" style="--h:' + (H + strip) + 'px" aria-hidden="true"><path d="' + fill + '" fill="' + color + '" fill-opacity="0.12" stroke="none"/><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' + dots + labels + '</svg>';
  }
  function rangePicker(opts, active, prefix) { return '<div class="k-range">' + opts.map(function (o) { return '<button class="' + (o === active ? 'on' : '') + '" data-act="' + prefix + ':' + o + '">' + o + '</button>'; }).join('') + '</div>'; }
  function segPills(opts, active, prefix) { return '<div class="k-seg">' + opts.map(function (o) { return '<button class="' + (o[0] === active ? 'on' : '') + '" data-act="' + prefix + ':' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  // מסילת הווריאציות (progress_carousel _VariationRail): חץ למעלה, נקודה לכל ווריאציה, חץ למטה
  function rail(count, active, prefix) {
    var s = '<div class="k-rail"><button class="arr' + (active === 0 ? ' end' : '') + '" data-act="' + prefix + ':' + (active - 1) + '" aria-label="התצוגה הקודמת">' + icon('expand', 'bi up') + '</button>';
    for (var i = 0; i < count; i++) s += '<button class="dot' + (i === active ? ' on' : '') + '" data-act="' + prefix + ':' + i + '" aria-label="תצוגה ' + (i + 1) + '"><i></i></button>';
    return s + '<button class="arr' + (active === count - 1 ? ' end' : '') + '" data-act="' + prefix + ':' + (active + 1) + '" aria-label="התצוגה הבאה">' + icon('expand', 'bi') + '</button></div>';
  }
  // עמוד קטגוריה בקרוסלה: כותרת ווריאציה (+ מסילה כשיש יותר מאחת), מספר גדול, "מ-", גרף, פוטר
  function spread(a, b) { return [0, 1, 2, 3].map(function (i) { return dm(Math.round(a + (b - a) * i / 3)); }); }
  var PANES = {
    strength: [
      { name: 'מדד התקדמות', hint: 'כמה התחזקת מאז ההתחלה (0 = נקודת ההתחלה)', big: '+18%', unit: '%', vals: [0, 3, 5, 4, 8, 11, 10, 14, 15, 18], color: '#F07C1A' },
      { name: 'התקדמות בנפח', hint: 'סך העומס: סטים × חזרות × משקל, בכל התרגילים', big: '4860 ק"ג', unit: ' ק"ג', vals: [3900, 4100, 4050, 4300, 4500, 4480, 4700, 4860], color: '#F07C1A', foot: 'לא המשקל שעל המוט. תרגילי משקל גוף ואירובי (0 ק"ג) לא נספרים' }]
  };
  var RANGES = [['חודש', 30], ['שבועיים', 14], ['שבוע', 7]];
  function pane(cat, ph, key) {
    var list = PANES[cat], vi = Math.max(0, Math.min(list.length - 1, ph[key] || 0)), v = list[vi], multi = list.length > 1;
    var head = '<div class="k-varhead' + (multi ? ' withrail' : '') + '"><div class="txt"><b>' + v.name + '</b><small>' + v.hint + '</small>' + (multi ? '<span class="railhint">החצים והנקודות מחליפים תצוגה</span>' : '') + '</div>' + (multi ? rail(list.length, vi, key) : '') + '</div>';
    var body;
    var sel = RANGES.filter(function (r) { return r[0] === ph.rg; })[0] || RANGES[0], n = v.vals.length, pts = v.vals.map(function (x, i) { return [Math.round(-29 + 28 * i / (n - 1)), x]; }).filter(function (p) { return p[0] >= -sel[1]; });
    body = '<div class="k-bignum"><b dir="ltr">' + v.big + '</b><span>נוכחי</span></div><div class="k-from">מ-' + pts[0][1] + v.unit + '</div>' + chart(pts.map(function (p) { return p[1]; }), v.color, 150, spread(pts[0][0], -1)) +
      rangePicker(RANGES.map(function (r) { return r[0]; }), sel[0], 'rg') + (v.foot ? '<p class="k-varfoot">' + v.foot + '</p>' : '');
    return card(head + body, 'pane');
  }
  var FOOTNOTE = '<p class="k-footnote">הגרפים נבנים מהנתונים שמוזנים — שלך ושל המאמן. ככל שמזינים יותר, הם ברורים ומדויקים יותר.</p>';

  /* ── כרטיסי פגישה (כמו כרטיס הפגישה באפליקציה) ─────────────────────── */
  function clientHeader(cl, dd, mon) { return '<div class="k-chead">' + cav(cl, 44, 'trainee') + '<b>' + cl.name + '</b>' + dateBadge(dd, mon) + '</div>'; }
  function meetingCard(id, opts) {
    var m = MEETINGS[id], cl = client(m.cl); opts = opts || {};
    var act = opts.act || 'sheet:tmeeting:' + id;
    return card(clientHeader(cl, m.dd, m.mon) +
      (opts.tags && opts.tags.length ? '<div class="k-tags">' + opts.tags.map(function (t) { return '<span class="k-ctag ' + t[1] + '">' + t[0] + '</span>'; }).join('') + '</div>' : '') +
      heading(m.topic) + factPair(inline('שעה', m.time), inline('משך', m.dur + ' דקות')) +
      '<div class="k-center">' + inline('פלטפורמה', m.platform) + '</div>' + (m.place ? '<div class="k-center">' + inline('מיקום', m.place) + '</div>' : '') +
      '<div class="k-center">' + pill('לפרטי הפגישה', 'event-note', act) + '</div>' +
      (m.footer ? '<div class="k-footer">' + icon('repeat', 'bi v-coach') + '<span>' + m.footer + '</span></div>' : ''), 'meeting', act);
  }
  function requestCard(r) {
    return card(clientHeader(r.cl, r.dd, r.mon) + '<div class="k-tags">' + statusTag(r.status, r.color) + '</div>' + heading(r.topic) +
      factPair(inline('שעה', r.time), inline('משך', r.dur + ' דקות')) + '<div class="k-center">' + inline('פלטפורמה', r.platform) + '</div>' +
      (r.place ? '<div class="k-center">' + inline('מיקום', r.place) + '</div>' : '') + '<div class="k-received">התקבלה: ' + r.received + '</div>' +
      '<div class="k-center">' + pill('לפרטי הפגישה', 'event-note', r.act || 'sheet:coord') + '</div>', 'request', r.act || 'sheet:coord');
  }
  function timeline(rows) { return '<div class="k-gap20"></div>' + sectionTitle('היסטוריית פעולות') + '<div class="k-tline">' + rows.map(function (r) { return '<div class="row v-' + r[0] + '">' + icon(r[1], 'bi') + '<span class="col"><b>' + r[2] + '</b><small>' + r[3] + '</small></span></div>'; }).join('') + '</div>'; }

  /* ── ממשק המאמן ────────────────────────────────────────────────────── */
  /* ── תאריכים יחסיים להיום, כמו באפליקציה — ההדגמה לא מזדקנת ── */
  var DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  var DAYL = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
  var MONS = ['ינו׳', 'פבר׳', 'מרץ', 'אפר׳', 'מאי', 'יוני', 'יולי', 'אוג׳', 'ספט׳', 'אוק׳', 'נוב׳', 'דצמ׳'];
  var MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function dayAt(off) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + off); return d; }
  function dm(off) { var d = dayAt(off); return two(d.getDate()) + '/' + two(d.getMonth() + 1); }
  function dmy(off) { return dm(off) + '/' + dayAt(off).getFullYear(); }
  function wd(off) { return DAYS[dayAt(off).getDay()]; }
  function monOf(off) { return MONS[dayAt(off).getMonth()]; }
  function dnum(off) { return String(dayAt(off).getDate()); }
  function monthYear() { var d = new Date(); return MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
  function greet() { var h = new Date().getHours(); return h >= 5 && h < 12 ? 'בוקר טוב' : h >= 12 && h < 17 ? 'צהריים טובים' : h >= 17 && h < 23 ? 'ערב טוב' : 'שלום'; }
  function waitLine() { var h = new Date().getHours(); return h < 12 ? 'מה מחכה לך היום' : h < 17 ? 'מה עוד מחכה לך היום' : 'מה נשאר להיום'; }
  Object.keys(MEETINGS).forEach(function (k) { var m = MEETINGS[k]; if (m.open) m.base = [m.off, m.time]; m.dd = dnum(m.off); m.mon = monOf(m.off); m.date = dmy(m.off); m.wd = wd(m.off); });
  NOA.since = dmy(0);
  function seedNotes() {
    L.seed(S, { meetings: MEETINGS, unread: unreadTotal(), needs: FULL.filter(function (id) { return clientReasons(id).length; }).length, asks: requestsCount(), lastFromDaniel: S.chat[1].text, lastFromYoav: S.chat[0].text, menuOff: S.mlog[0].off });
  }
  seedNotes();
  client('shira').since = dmy(-24);                                 // מתאמנת חדשה, תמיד

  /* ── הרכיבים העדכניים (n-*) ── */
  function face(cl, badgeIcon, badgeVoice) {
    return '<span class="n-face">' + av(cl.c, cl.ini, 34, 'trainee', 'tight', cl.pic) + (badgeIcon ? '<span class="n-badge ' + (badgeVoice || 'v-coach') + '">' + icon(badgeIcon, 'bi') + '</span>' : '') + '</span>';
  }
  function personRow(cl, o) {
    return '<button class="n-row" data-act="' + o.act + '">' + face(cl, o.badge, o.badgeVoice) +
      '<span class="txt"><span class="nm"><b>' + cl.name + '</b>' + (o.meta ? '<small>' + o.meta + '</small>' : '') + (o.count ? '<i class="n-cpill' + (o.countCoach ? ' coach' : '') + '">' + o.count + '</i>' : '') + '</span>' +
      (o.lines || []).map(function (l) { return '<span class="ln' + (o.clamp ? ' two' : '') + '">' + l + '</span>'; }).join('') +
      (o.whys || []).map(function (w) { return '<span class="why">' + w + '</span>'; }).join('') + '</span>' + chevBump() + '</button>';
  }
  function door(ic, label, act, more) { return '<button class="n-door" data-act="' + act + '">' + icon(ic, 'bi') + '<span class="lbl">' + label + (more ? '<i> · ' + more + '</i>' : '') + '</span>' + icon('chev-l', 'bi chev') + '</button>'; }
  /* ── המראה החדש (look-2026-11): כותרת כרטיס עם בליטה, שורת בקשה עם שעה בצד, ופגישות לפי יום ── */
  function lookHead(ic, voice, title) { return '<div class="l-head"><span class="l-bump sq">' + icon(ic, 'bi ' + voice) + '</span><b>' + title + '</b></div>'; }
  // הראש הצבעוני של הדף: כותרת, קו, ומה שבוחרים בו; ומתחתיו, צמוד, הכרטיס הלבן
  function tray(title, o) {
    o = o || {};
    return '<div class="y-tray"><div class="y-top"><h2>' + title + '</h2>' + (o.side ? '<span>' + o.side + '</span>' : '') + '</div>' + (o.sub ? '<p class="y-sub">' + o.sub + '</p>' : '') + (o.flat ? '' : HR) + (o.inner || '') + '</div>';
  }
  function joined(head, body) { return '<div class="y-join">' + head + '<div class="y-body">' + body + '</div></div>'; }
  function headed(title, body, sub) { return '<div class="n-card y-card"><h3 class="y-h">' + title + '</h3>' + (sub ? '<p class="y-hs">' + sub + '</p>' : '') + HR + body + '</div>'; }
  // כל חלק בפס: [פעולה, שם, כמה]
  function strip(opts, sel) { return '<div class="n-seg">' + opts.map(function (o) { return '<button class="' + (o[0] === sel ? 'on' : '') + '" aria-pressed="' + (o[0] === sel) + '" data-act="' + o[0] + '">' + o[1] + (o[2] === undefined ? '' : ' <b>' + o[2] + '</b>') + '</button>'; }).join('') + '</div>'; }
  // החיפוש: לחיצה מקלידה תחילת שם מהרשימה, ולחיצה נוספת מנקה
  function findBox(ph, list) {
    ph.findName = list.length ? list[list.length - 1].name.slice(0, 3) : '';
    return '<button class="y-find' + (ph.find ? ' on' : '') + '" data-act="find" aria-label="' + (ph.find ? 'ניקוי החיפוש' : 'חפש לפי שם') + '">' + icon('search', 'bi') + '<span>' + (ph.find || 'חפש לפי שם...') + '</span>' + (ph.find ? icon('close', 'bi') : '') + '</button>';
  }
  function found(ph, list) { return ph.find ? list.filter(function (c) { return c.name.indexOf(ph.find) === 0; }) : list; }
  function chevBump() { return '<span class="l-bump chev">' + icon('chev-l', 'bi') + '</span>'; }
  function reqRow(cl, o) {
    return '<button class="l-row" data-act="' + o.act + '">' + face(cl, o.badge, o.badgeVoice) +
      '<span class="txt"><b>' + cl.name + '</b><span class="ln">' + o.topic + '</span></span>' +
      '<span class="when"><b>' + o.time + '</b><small>' + o.day + '</small></span>' + chevBump() + '</button>';
  }
  function lookDoor(ic, label, act) { return '<button class="l-door" data-act="' + act + '">' + icon(ic, 'bi') + '<span class="lbl">' + label + '</span>' + chevBump() + '</button>'; }
  function inDays(off) { return off <= 0 ? 'היום' : off === 1 ? 'מחר' : off === 2 ? 'מחרתיים' : 'בעוד ' + off + ' ימים'; }
  function meetRow(k) {
    var m = MEETINGS[k], cl = client(m.cl);
    return '<div class="l-day"><span>' + m.wd + ' · ' + dm(m.off) + '</span><small>' + inDays(m.off) + '</small></div>' +
      '<button class="l-row meet" data-act="sheet:tmeeting:' + k + '"><span class="time"><b>' + m.time + '</b><small>' + m.dur + ' דק׳</small></span><i class="bar"></i>' +
      '<span class="txt"><b>' + cl.name + '</b><span class="ln">' + m.platform + (m.place ? ' · ' + m.place : '') + '</span></span>' + chevBump() + '</button>';
  }
  function counter(tiles, sel, prefix, trainee) {
    return '<div class="n-count' + (trainee ? ' trainee' : '') + '">' + tiles.map(function (t) {
      return '<button class="n-tile' + (t[0] === sel ? ' on' : '') + '" data-act="' + prefix + ':' + t[0] + '"' + (t[3] ? ' aria-label="' + t[3] + '"' : '') + '>' + (t[4] ? '<span class="done">' + icon('check', 'bi') + '</span>' : '') + (t[5] ? '<span class="due">!</span>' : '') + '<span class="num">' + t[1] + '</span><span class="lbl">' + t[2] + '</span></button>';
    }).join('') + '</div>';
  }
  function seg(opts, sel, prefix) { return '<div class="n-seg">' + opts.map(function (o) { return '<button class="' + (o[0] === sel ? 'on' : '') + '" data-act="' + prefix + ':' + o[0] + '">' + o[1] + ' <b>' + o[2] + '</b></button>'; }).join('') + '</div>'; }
  function tag(text, cls) { return '<span class="n-tag' + (cls ? ' ' + cls : '') + '"><span class="t">' + text + '</span></span>'; }
  function opens(label, ic, act) { return '<div class="n-center">' + (act ? '<button class="n-opens" data-act="' + act + '">' : '<span class="n-opens">') + icon(ic, 'bi') + label + (act ? '</button>' : '</span>') + '</div>'; }
  function facts(cells, cols) { return '<div class="n-facts cols' + (cols || 2) + '">' + cells.map(function (c) { return '<span><small>' + c[0] + '</small><b' + (c[2] ? ' class="' + c[2] + '"' : '') + '>' + c[1] + '</b></span>'; }).join('') + '</div>'; }
  function bigAv(cl, size, ring) { return av(cl.c, cl.ini, size, ring || 'trainee', null, cl.pic); }
  function chipDate(d, w, small) { return '<span class="n-dchip' + (small ? ' sm' : '') + '"><b>' + d + '</b><small>' + w + '</small></span>'; }
  function meetHead(cl, topic, tags, chip) { return '<div class="y-mh">' + bigAv(cl, 46) + '<span class="who"><b>' + cl.name + '</b>' + (tags || '') + '<span class="tp">' + topic + '</span></span>' + chip + '</div>'; }
  function meetingCard2(id, o) {
    var m = MEETINGS[id], cl = client(m.cl); o = o || {};
    var cells = [['שעה', m.time], ['משך', m.dur + ' דקות'], ['פלטפורמה', m.platform]];
    if (m.place) cells.push(['מיקום', m.place]);
    return '<div class="n-card y-meet" role="button" tabindex="0" data-act="' + (o.act || 'sheet:tmeeting:' + id) + '">' + meetHead(cl, m.topic, o.tags, chipDate(m.dd, m.mon, true)) + HR + facts(cells, m.place ? 2 : 3) + '<div class="n-gap16"></div>' + opens('לפרטי הפגישה', 'event-note') +
      (m.footer ? '<div class="k-footer">' + icon('repeat', 'bi v-coach') + '<span>' + m.footer + '</span></div>' : '') + '</div>';
  }
  function opened(k) { var q = MEETINGS[k]; q = { open: q.open, at: S.coAt[k] || q.open[1] }; return dm(q.open[0]) + ' · ' + q.at; }
  function requestCard2(r) {
    var cells = [['שעה', r.time], ['משך', r.dur + ' דקות'], ['פלטפורמה', r.platform]];
    if (r.place) cells.push(['מיקום', r.place]);
    return '<div class="n-card y-meet" role="button" tabindex="0" data-act="' + (r.act || 'sheet:coord') + '">' + meetHead(r.cl, r.topic, tag(r.status, r.cls || 'big'), chipDate(dnum(r.off), monOf(r.off), true)) + HR + facts(cells, r.place ? 2 : 3) +
      '<p class="y-got">התקבלה: ' + r.received + '</p>' + opens('לפרטי הפגישה', 'event-note') + '</div>';
  }
  function clientCard(cl, extra, act) {
    var reasons = clientReasons(cl.id);
    var t = reasons.length ? tag(reasons[0] + (reasons.length > 1 ? ' +' + (reasons.length - 1) : '')) : tag('הכל תקין ✓', 'ok');
    var dead = !act;
    return '<div class="n-card"' + (dead ? '' : ' data-act="' + act + '"') + '><div class="n-ctop">' + bigAv(cl, 46) + (dead ? '<span class="name">' + cl.name + '</span>' : '<button class="name" data-act="' + act + '">' + cl.name + '</button>') + (extra && extra.tag !== undefined ? extra.tag : t) + '</div>' + (extra && extra.body ? extra.body : '') + '</div>';
  }

  /* ── הכרטיסים של "יצירת קשר" ו"תשלומים" בדף המתאמן: בלי שם המתאמן, כי זה הדף שלו ── */
  function chatBtn() { return '<button class="t-chat" data-act="' + toChat(WHO) + '">' + icon('chat', 'bi') + "לצ'אט</button>"; }
  function footRow(ic, label, act) { return '<button class="p-foot" data-act="' + act + '">' + icon(ic, 'bi') + '<span>' + label + '</span>' + chevBump() + '</button>'; }
  function meetBox(id, o) {
    var m = MEETINGS[id], act; o = o || {}; act = o.act || 'sheet:tmeeting:' + id;
    var cells = (o.dated ? [['תאריך', m.date]] : []).concat([['שעה', m.time], ['משך', m.dur + ' דקות'], ['פלטפורמה', m.platform]]); if (m.place) cells.push(['מיקום', m.place]);
    return '<div class="n-card p-meet"' + (o.still ? '' : ' role="button" tabindex="0" data-act="' + act + '"') + '>' + (o.title ? '<h3 class="y-h">' + o.title + '</h3>' + HR : '') + '<div class="y-th"><span class="who">' + (o.tags || '') + '<b>' + m.topic + '</b></span>' + chipDate(m.dd, m.mon, true) + '</div>' + facts(cells, cells.length === 3 ? 3 : 2) +
      (o.still ? '' : '<div class="n-gap16"></div>' + opens('לפרטי הפגישה', 'event-note')) + (m.footer ? '<div class="k-footer">' + icon('repeat', 'bi v-coach') + '<span>' + m.footer + '</span></div>' : '') + '</div>';
  }
  // כל חודש מאז שהתחיל, מהאחרון
  function payPast(id) {
    var P = payOf(id), a = client(id).since.split('/'), d = new Date(), out = [], n = (d.getFullYear() - a[2]) * 12 + d.getMonth() + 1 - a[1];
    if (id === 'shira') return out;
    for (var i = 1; i <= n; i++) { var x = new Date(d.getFullYear(), d.getMonth() - i, 1); out.push({ month: MONTHS[x.getMonth()] + ' ' + x.getFullYear(), how: i % 4 === 3 ? 'העברה בנקאית' : 'ביט', date: two(Math.min(P.day, 28)) + '/' + two(x.getMonth() + 1) + '/' + x.getFullYear(), amt: P.amt }); }
    return out;
  }
  function payRecord(r, title) { return '<div class="n-card p-rec">' + (title ? '<b class="ok">' + icon('check-circle', 'bi') + title + '</b>' : '<b>' + r.month + '</b>') + facts([['סכום', '₪' + r.amt], ['אמצעי תשלום', r.how]].concat(title ? [['לאיזה חודש', r.month]] : [], [['תאריך', r.date]]), title ? 2 : 3) + '</div>'; }
  D.screens['p-pays'] = function () { return D.head('היסטוריית תשלומים') + '<div class="d-body">' + payPast(WHO).map(function (r) { return payRecord(r); }).join('') + '</div>'; };
  D.screens['p-meets'] = function () { return D.head('היסטוריית פגישות') + '<div class="d-body">' + pastMeetings(WHO).map(function (k) { return meetBox(k, { still: true, tags: tag('התקיימה', 'ok') }); }).join('') + '</div>'; };

  /* ── ממשק המאמן ────────────────────────────────────────────────────── */
  var trainer = {
    tabs: [['home', 'home', 'בית'], ['clients', 'people', 'מתאמנים'], ['chat', 'chat', "צ'אט"], ['meetings', 'calendar', 'פגישות'], ['payments', 'card', 'תשלום']],
    topbar: function (ph) {
      if (ph.screen === 'profile' || ph.screen === 'thread') return '';        // שכבת-על מסך מלא — בלי סרגל עליון
      if (B.is(ph.screen)) return '';
      return '<span class="k-wm" dir="ltr">' + wordmark() + '</span>' +
        '<button class="k-tbtn" data-act="nt:show" aria-label="התראות">' + icon('bell', 'bi v-coach') + (L.unseen('trainer') ? '<i class="k-dot"></i>' : '') + '</button>' +
        '<button class="k-me ring-coach pic" data-act="b:lib" aria-label="החשבון שלי"><i><svg class="k-face" viewBox="0 0 100 100"><use href="#a-yoav"/></svg></i></button>';
    },
    screens: {
      home: function (ph) {
        var reqRows = [], msgRows = [], needRows = [];
        waiting().forEach(function (k) { var q = MEETINGS[k]; reqRows.push(reqRow(client(q.cl), { badge: 'event-ok', badgeVoice: q.cl === 'daniel' ? 'v-trainee' : 'v-attention', topic: q.short || q.topic, time: q.time, day: q.wd + ' ' + dm(q.off), act: 'sheet:coord:' + coId(k) })); });
        FULL.forEach(function (id) { if (pOf(id).unread) msgRows.push(personRow(client(id), { meta: lastTime(id), count: pOf(id).unread, lines: [esc(preview(id))], clamp: true, act: toChat(id) })); });
        FULL.forEach(function (id) { if (clientReasons(id).length) needRows.push(personRow(client(id), { whys: clientReasons(id), act: toPage(id) })); });
        var tiles = [];
        if (reqRows.length) tiles.push(['req', reqRows.length, reqRows.length === 1 ? 'בקשה' : 'בקשות']);
        if (msgRows.length) tiles.push(['msg', unreadTotal(), unreadTotal() === 1 ? 'הודעה' : 'הודעות']);
        if (needRows.length) tiles.push(['need', needRows.length, 'נדרש טיפול']);
        var sel = ph.homeTile;
        if (!tiles.some(function (t) { return t[0] === sel; })) sel = tiles.length ? tiles[0][0] : null;
        var card = '';
        if (sel === 'req') card = '<div class="l-rows">' + reqRows.slice(0, 4).join('') + '</div>' + lookDoor('inbox', 'לכל בקשות הפגישה', 'mcat:requests');
        if (sel === 'msg') card = '<div class="l-rows">' + msgRows.join('') + '</div>' + lookDoor('chat', "לכל הצ'אטים", 'go:chat');
        if (sel === 'need') card = '<div class="l-rows">' + needRows.join('') + '</div>' + lookDoor('people', 'לכולם', 'go:clients:needs');
        var up = upcoming().slice(0, 4).map(meetRow).join('');
        var head = tray(greet() + ', יואב', { sub: tiles.length ? waitLine() : 'כרגע אף אחד לא מחכה לך', flat: true, inner: tiles.length ? counter(tiles, sel, 'htile') : '' });
        return (card ? joined(head, card) : '<div class="y-join">' + head + '</div>') +
          '<div class="l-card">' + lookHead('calendar', 'v-coach', 'הפגישות הקרובות') + '<div class="l-rows">' + up + '</div>' + lookDoor('calendar', 'לכל הפגישות', 'go:meetings') + '</div>';
      },
      clients: function (ph) {
        var needsOnly = ph.clientsNeeds !== false, nNeeds = clients().filter(function (c) { return clientReasons(c.id).length; }).length;
        var shown = clients().filter(function (cl) { return !needsOnly || clientReasons(cl.id).length; }), list = found(ph, shown).map(function (cl) {
          var mk = upcoming(cl.id)[0], m = mk && MEETINGS[mk];
          var body = m ? '<div class="n-mini"><div class="row">' + chipDate(m.dd, m.wd) + '<span class="col"><small>פגישה קרובה</small><b>' + m.topic + '</b></span></div><i class="sep"></i>' + opens('לפרטי הפגישה', 'event-note', isFull(cl.id) ? toPage(cl.id, 'connection') : 'sheet:tmeeting:' + mk) + '</div>' : '';
          return clientCard(cl, { body: body }, toPage(cl.id));
        }).join('');
        return '<div class="y-join">' + tray('מתאמנים', { inner: findBox(ph, shown) + strip([['cseg:needs', 'נדרש טיפול', nNeeds], ['cseg:all', 'כולם', clients().length]], needsOnly ? 'cseg:needs' : 'cseg:all') }) + '</div>' + list;
      },
      profile: function (ph) {
        var P = cs(), cl = client(WHO), me = ABOUT[WHO], reasons = clientReasons(WHO), tab = ph.profileTab || 'progress', w = D.last(D.weights()).kg;
        var bar = function (size, since) { return '<button class="back" data-act="go:clients" aria-label="חזרה">' + icon('arrow', 'bi') + '</button>' + bigAv(cl, size) + '<span class="nm"><b' + (since ? ' role="heading" aria-level="2"' : '') + '>' + cl.name + '</b>' + (since ? '<small>מאז ' + cl.since + '</small>' : '') + '</span><button class="y-pill" data-act="b:cedit">עריכה</button>'; };
        var def = function (t) { return '<b>' + icon('check', 'bi') + t + '</b>'; };
        var head = '<div class="y-mini" inert><div class="y-bar">' + bar(38) + '</div></div>' + joined('<div class="y-tray"><div class="y-bar">' + bar(56, true) + '</div>' + HR +
          '<div class="y-facts">' + [[me.age + ' שנה', 'גיל'], [me.tall + ' ס"מ', 'גובה'], [D.num(w) + ' ק"ג', 'משקל']].map(function (x) { return '<span><b>' + x[0] + '</b><small>' + x[1] + '</small></span>'; }).join('') + '</div></div>',
          '<div class="y-def"><i>מוגדר:</i>' + def('מזין ארוחות') + def('מזין אימונים') + '</div><div class="y-two"><span><i>כיוון:</i><b>' + P.menu.goal + '</b></span><span><i>סטטוס:</i>' + (reasons.length ? tag('נדרש טיפול') : tag('הכל תקין ✓', 'ok')) + '</span></div>' +
          reasons.map(function (r) { var mea = r === 'נדרשים היקפים'; return '<div class="y-why"><span>' + r + '</span><button data-act="' + (mea ? 'd:add' : toChat(WHO)) + '">' + (mea ? 'להזנת היקפים' : "לצ'אט") + icon('chev-l', 'bi') + '</button></div>'; }).join(''));
        var tabs = '<div class="n-tabs">' + [['progress', 'מעקב'], ['connection', 'יצירת קשר'], ['payments', 'תשלומים']].map(function (t) { return '<button class="' + (t[0] === tab ? 'on' : '') + '" data-act="ptab:' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>';
        var body = '';
        if (tab === 'progress') {
          /* כמו באפליקציה: ארבעה אריחים (תזונה, אימונים, משקל, היקפים), אחריהם ההערות והכפתור לצ'אט */
          var todayIdx = dayAt(0).getDay();
          var dots = function (done) { return '<span class="t-dots">' + DAYL.map(function (d, i) { return '<span class="' + (i === todayIdx ? 'today' : done[i] ? 'done' : '') + '"><i></i><b>' + d + '</b></span>'; }).join('') + '</span>'; };
          var eatenToday = P.meals.filter(function (m) { return m.eaten; }).length;
          var wm = D.month(), diff = D.last(wm).kg - wm[0].kg, flat = !Math.round(diff * 10), yest = D.yesterday(), due = !D.weighed(), done = P.wo.list.filter(function (x) { return x.done; }).length;
          var tile = function (title, to, inner, foot, cls) { return '<div class="t-tile' + (cls ? ' ' + cls : '') + '"' + (to ? ' role="button" tabindex="0" data-act="d:open:' + to + '"' : '') + '><div class="t-h"><b>' + title + '</b>' + (to ? chevBump() : '') + '</div>' + inner + (foot ? '<div class="t-foot">' + foot + '</div>' : '') + '</div>'; };
          body = '<p class="t-week">השבוע • א׳ ' + dm(-todayIdx) + ' עד ש׳ ' + dm(6 - todayIdx) + '</p><div class="t-grid">' +
            tile('תזונה', 'd-nut', '<div class="t-num"><b>' + eatenToday + '</b><span>מתוך ' + P.meals.length + ' ארוחות היום</span></div>' + dots(D.daysDone('m')), yest[0] < yest[1] ? '<span class="warn">אתמול סימן ' + yest[0] + ' מתוך ' + yest[1] + '</span>' : '') +
            tile('אימונים', 'd-wos', '<div class="t-num"><b>' + done + '</b><span>מתוך ' + P.wo.list.length + ' השבוע</span></div>' + dots(D.daysDone('w')), P.wo.aer ? '<span>' + esc(P.wo.aer.kind) + ' • ' + P.aerobic + ' מתוך ' + P.wo.aer.times + '</span>' : '') +
            tile('משקל', 'd-wgt', '<div class="t-num big"><b>' + D.num(w) + '</b><span>ק"ג</span></div><div class="t-delta">' + (flat ? '' : diff < 0 ? '↓ ' : '↑ ') + D.num(Math.abs(diff)) + ' ק"ג בחודש</div>', due ? '<span class="warn">לא נשקל מאז ' + dm(D.last(wm).off) + '</span>' : '<span>נשקל ב-' + dm(D.last(wm).off) + '</span>', due ? 'alert' : '') +
            '<div class="t-tile meas' + (P.tracks.length ? '' : ' none') + '">' + (P.tracks.length ? '<button class="t-cover" data-act="d:open:d-mea" aria-label="היסטוריית היקפים"></button>' : '') + '<div class="t-h"><b>היקפים</b>' + (P.tracks.length ? chevBump() : '') + '</div>' +
              (P.tracks.length ? '<div class="t-rows">' + P.tracks.slice(0, 2).map(function (t) { var n = t.pts.length, d = n > 1 ? t.pts[n - 1].kg - t.pts[n - 2].kg : null; return '<span><i>' + t.name + '</i><b>' + D.num(t.pts[n - 1].kg) + '</b>' + (d === null ? '' : '<small class="' + (D.tone(d) || 'flat') + '">' + D.sign(d) + '</small>') + '</span>'; }).join('') + '</div>' + (P.tracks.length > 2 ? '<p class="t-none">ועוד ' + (P.tracks.length - 2) + '</p>' : '') : '<p class="t-none">אין עדיין מדדים</p>') +
              '<button class="t-foot t-add" data-act="d:add">+ הזנת מדידה</button></div>' +
            '</div>' + headed('הערות קבועות', '<p class="y-text">' + me.notes + '</p>') + chatBtn();
        } else if (tab === 'connection') {
          // הסדר של האפליקציה: בקשות, פגישה קרובה, פגישה קבועה, היסטוריית פגישות, הערה קצרה, הכפתור לצ'אט
          var asks = ['prop', 'rq-' + WHO, 'nw-' + WHO].filter(function (k) { return MEETINGS[k].cl === WHO && turn(k); }).map(function (k, i) { return meetBox(k, { title: i ? '' : 'בקשות', tags: tag(coStatus(k, 'trainer')[0], 'big'), full: true, act: turn(k) === 'trainer' ? 'sheet:coord:' + coId(k) : null }); });
          var near = upcoming(WHO)[0], hist = pastMeetings(WHO);
          var line = function (t, v) { return '<div class="n-card y-line"><h3 class="y-h">' + t + '</h3><span>' + v + '</span></div>'; };
          body = asks.join('') +
            (near ? meetBox(near, { title: 'פגישה קרובה', tags: S.attendance === near ? tag('אישר הגעה ✓', 'ok') : '' }) : headed('פגישה קרובה', '<p class="y-none">אין פגישות קרובות</p>' + (S.co['nw-' + WHO] ? '' : '<button class="n-no coach" data-act="sheet:newMeet:' + WHO + '">' + icon('event', 'bi') + 'קבע פגישה</button>'))) +
            (WHO === 'daniel' ? meetBox('danielrec', { title: 'פגישה קבועה' }) : line('פגישה קבועה', 'לא הוגדר')) +
            (hist.length ? headed('היסטוריית פגישות', facts([['התקיימו', hist.length]], 1) + HR + footRow('history', hist.length === 1 ? 'פגישה אחת' : hist.length + ' פגישות', 'd:open:p-meets')) : line('היסטוריית פגישות', 'אין פגישות בהיסטוריה')) +
            headed('הערה קצרה', '<p class="y-text' + (me.memo ? '' : ' none') + '">' + (me.memo || 'אין עדיין הערה') + '</p>', 'הערה פרטית שלך על המתאמן. הוא לא רואה אותה.') + chatBtn();
        } else {
          var pay = payOf(WHO), past = pay ? payPast(WHO).length : 0;
          body = (!pay ? '<div class="p-box p-empty">' + icon('receipt', 'bi') + '<b>עדיין לא הוקצתה תבנית תשלום למתאמן זה</b><p>כדי לרשום תשלום צריך קודם להקצות תבנית — היא זו שקובעת את הסכום, את התדירות ואת יום החיוב.</p><button data-act="b:cedit:p">הקצה תבנית</button></div>' :
            '<div class="n-card p-card"><div class="p-in"><h3 class="y-h">מבנה תשלום</h3>' + HR + '<div class="p-tpl"><span class="l-bump sq">' + icon('receipt', 'bi v-coach') + '</span><b>תבנית: ' + pay.name + '</b></div><i class="p-hr"></i>' + facts([['סכום', '₪' + pay.amt], ['תדירות תשלום', 'כל חודש'], ['יום החיוב', pay.day], ['התשלום הבא', pay.next]], 2) +
            '<i class="p-hr"></i><p class="p-mon">' + monthYear() + '</p><div class="n-center">' + (pay.paid ? tag('שולם', 'paid') : payTag(pay)) + '</div><p class="p-det">' + (pay.paid ? 'התשלום הבא ב-' + pay.next : pay.late ? 'יום החיוב היה ב-' + pay.due : pay.left === 0 ? 'התשלום להיום' : pay.left === 1 ? 'התשלום למחר' : 'התשלום הבא בעוד ' + pay.left + ' ימים') + '</p>' +
            (pay.paid ? '' : '<div class="n-gap16"></div><button class="n-big coach" data-act="sheet:pay">' + icon('receipt', 'bi') + 'רשום תשלום</button>') + '</div>' + (past ? footRow('history', 'להיסטוריית התשלומים (' + past + ')', 'd:open:p-pays') : '') + '</div>' +
            (pay.paid ? payRecord({ month: monthYear(), how: 'ביט', date: dmy(0), amt: pay.amt }, 'התשלום נרשם') : '')) + chatBtn();
        }
        return '<div class="k-profile">' + head + tabs + '<div class="n-ppanel">' + body + '</div></div>';
      },
      chat: function (ph) {
        var rows = [
          { cl: client('or'), pv: 'סיימתי את האימון של היום, היה קשה 😅', t: 'אתמול', n: 0 },
          { cl: client('michal'), pv: 'אישרתי את הפגישה ליום ' + MEETINGS.michal.wd + ' 👍', t: '09:12', n: 0 }
        ];
        // מי שכתבו איתו עכשיו עולה לראש הרשימה
        rows = FULL.map(function (id) { var P = pOf(id); return { cl: client(id), pv: preview(id), t: lastTime(id), n: P.unread, online: id === 'daniel', act: toChat(id), at: P.chatAt || (id === 'daniel' ? 0.5 : 0) }; }).sort(function (a, b) { return b.at - a.at; }).concat(rows);
        var unreadOnly = ph.chatSeg === 'unread', nUnread = rows.filter(function (r) { return r.n; }).length;
        var list = rows.filter(function (r) { return !unreadOnly || r.n; }).map(function (r) {
          return '<div class="n-chatrow' + (r.n ? ' new' : '') + '"' + (r.act ? ' role="button" tabindex="0" data-act="' + r.act + '"' : '') + '><span class="avw">' + bigAv(r.cl, 46) + (r.online ? '<i class="online"></i>' : '') + '</span><span class="txt"><b>' + r.cl.name + '</b><span>' + esc(r.pv) + '</span></span><span class="meta"><time>' + r.t + '</time>' + (r.n ? '<i class="n-cpill coach">' + r.n + '</i>' : '') + '</span></div>';
        }).join('');
        return joined(tray("צ'אט", { inner: strip([['chatseg:unread', 'לא נקראו', nUnread], ['chatseg:all', 'הכול', rows.length]], unreadOnly ? 'chatseg:unread' : 'chatseg:all') }), list || '<p class="y-none">אין הודעות שלא נקראו</p>');
      },
      thread: function (ph) {
        var cl = client(WHO), pre = presetsOf(WHO), preset = pre[ph.presetIdx % pre.length];
        return '<div class="n-chead"><button class="back" data-act="go:chat" aria-label="חזרה">' + icon('arrow', 'bi') + '</button><button class="who" data-act="' + toPage(WHO) + '">' + av(cl.c, cl.ini, 40, 'trainee', null, cl.pic) + '<span class="col"><b>' + cl.name + '</b></span></button></div>' +
          '<div class="k-bubbles">' + cs().chat.map(function (m) { return bubble(m, 'trainer'); }).join('') + '</div>' +
          '<div class="n-composer"><span class="field"><span>' + esc(preset) + '</span>' + icon('photo', 'bi') + '</span><button class="send" data-act="send:trainer" aria-label="שלח">' + icon('send', 'bi') + '</button></div>';
      },
      meetings: function (ph) {
        var cat = ph.meetCat || 'upcoming';
        var bar = '<div class="y-join">' + tray('פגישות', { inner: strip([['mcat:upcoming', 'נקבעו'], ['mcat:requests', 'בקשות', requestsCount() || undefined], ['mcat:history', 'היסטוריה']], 'mcat:' + cat) }) + '</div>';
        var body = '';
        if (cat === 'upcoming') {
          body = upcoming().map(function (k) { return meetingCard2(k, { tags: S.attendance === k ? tag('אישר הגעה ✓', 'ok') : '' }); }).join('') +
            '<h3 class="y-sec">פגישות קבועות</h3>' + meetingCard2('danielrec');
        } else if (cat === 'requests') {
          var f = ph.reqFilter || 'trainees', mine = coKeys().filter(function (k) { return S.co[k] && (MEETINGS[k].by === 'trainer' ? turn(k) !== 'trainer' : turn(k) === 'trainee'); }).reverse();
          var reqCard = function (k, act) { var q = MEETINGS[k], s = coStatus(k, 'trainer'); return requestCard2({ cl: client(q.cl), off: q.off, status: s[0], cls: s[1], topic: q.topic, time: q.time, dur: q.dur, platform: q.platform, place: q.place, received: opened(k), act: act }); };
          body = '<div class="y-light">' + seg([['trainees', 'בקשות מתאמנים', requestsCount()], ['mine', 'הבקשות שלי', mine.length]], f, 'mseg') + '</div>' +
            (f === 'trainees'
              ? waiting().reverse().map(function (k) { return reqCard(k, 'sheet:coord:' + coId(k)); }).join('') || '<div class="p-box"><p>אין בקשות ממתינות</p></div>'
              : mine.map(function (k) { return reqCard(k, 'sheet:tmeeting:' + k); }).join('') || '<div class="p-box"><p>אין בקשות ממתינות</p></div>');
        } else {
          body = pastMeetings().map(function (k) { return meetingCard2(k, { tags: tag('התקיימה', 'ok') }); }).join('');
        }
        return bar + body;
      },
      payments: function (ph) {
        var cat = ph.payCat || 'month', onlyUnpaid = ph.paySeg !== 'all';
        var P = {}; clients().forEach(function (c) { P[c.id] = payOf(c.id); });
        var body, unpaid = clients().filter(function (c) { var p = P[c.id]; return p && !p.paid; }), shown = cat === 'month' && !onlyUnpaid ? clients() : unpaid;
        var head = '<div class="y-join">' + tray('תשלומים', { side: cat === 'month' ? monthYear() : '', inner: findBox(ph, shown) + strip([['payseg:unpaid', 'לא שילמו', unpaid.length], ['payseg:all', 'כולם', clients().length], ['pcat:history', 'היסטוריה']], cat === 'history' ? 'pcat:history' : onlyUnpaid ? 'payseg:unpaid' : 'payseg:all') }) + '</div>';
        if (cat === 'month') {
          body = found(ph, shown).map(function (cl) {
              var p = P[cl.id], act = toPage(cl.id, 'payments');
              if (!p) return clientCard(cl, { tag: '', body: HR + '<p class="p-dash">אין תבנית מוקצית</p>' + (act ? opens('לתשלומי המתאמן', 'payments', act) : '') }, act);
              return clientCard(cl, { tag: payTag(p), body: HR + facts([['סכום תשלום', '₪' + p.amt], ['מועד התשלום', p.due], ['שולם', '₪' + (p.paid ? p.amt : 0)], ['חוב מחודשים קודמים', '₪' + p.debt, p.debt ? 'neg' : '']], 2) + (act ? '<div class="n-gap16"></div>' + opens('לתשלומי המתאמן', 'payments', act) : '') }, act);
            }).join('');
        } else {
          // כל תשלום שנרשם, מהאחרון: התאריך, הסכום, איך ולאיזה חודש
          var paidRows = []; FULL.forEach(function (id) { if (P[id] && P[id].paid) paidRows.push([client(id), dayAt(0), P[id].amt, 'ביט', monthYear()]); if (P[id]) payPast(id).slice(0, 2).forEach(function (r) { var d = r.date.split('/'); paidRows.push([client(id), new Date(+d[2], d[1] - 1, +d[0], 12), r.amt, r.how, r.month]); }); });
          var od = dayAt(-31); paidRows.push([client('or'), od, 800, 'העברה בנקאית', MONTHS[od.getMonth()] + ' ' + od.getFullYear()]);
          paidRows.sort(function (a, b) { return b[1] - a[1]; });
          body = '<p class="y-note">כל התשלומים שנרשמו, מהאחרון</p>' + paidRows.filter(function (r) { return !ph.find || r[0].name.indexOf(ph.find) === 0; }).map(function (r) {
            return clientCard(r[0], { tag: chipDate(two(r[1].getDate()), MONS[r[1].getMonth()], true), body: HR + '<div class="y-lines">' + [['סכום', '₪' + r[2]], ['אמצעי תשלום', r[3]], ['לאיזה חודש', r[4]]].map(function (x) { return '<p>' + x[0] + ': <b>' + x[1] + '</b></p>'; }).join('') + '</div>' }, toPage(r[0].id, 'payments'));
          }).join('');
        }
        return head + body;
      }
    }
  };

  /* ── ממשק המתאמן ───────────────────────────────────────────────────── */
  function mealOpenBody(m) {
    var mi = S.meals.indexOf(m);
    var parts = m.groups.map(function (g, gi) {
      var choosable = !g.free && !g.opt && g.items.length > 1, chosen = g.pick, pre = g.type ? '<b>' + g.type + ' · </b>' : '';
      if (!choosable) return '<p class="n-free">' + (g.free ? pre + 'חופשי — כמה שבא לך' + (g.items[0][0] !== 'סלט ירקות' ? ': ' + esc(g.items[0][0]) : '') : pre + (g.opt ? 'לא חובה — אפשר לאכול: ' : '') + esc(g.items[0][0]) + ' ' + B.amt(g.items[0])) + '</p>';
      var n = g.items.length <= 3 ? g.items.length : 2;
      return '<div class="n-ghead">' + g.type + ' · בחר אחד</div><div class="n-opts' + (chosen !== undefined ? ' picked' : '') + '" style="--n:' + n + '">' + g.items.map(function (it, ii) {
        return '<button class="n-opt' + (chosen === ii ? ' on' : '') + '" data-act="choose:' + mi + ':' + gi + ':' + ii + '">' + (chosen === ii ? icon('check', 'bi ck') : '') + '<b>' + esc(it[0]) + '</b><small>' + B.amt(it) + '</small></button>';
      }).join('') + '</div>';
    }).join('');
    var t = mealMacros(m);
    var macros = '<div class="n-macros">' + [['חלבון', t.p, 'גרם'], ['פחמימה', t.c, 'גרם'], ['שומן', t.f, 'גרם'], ['קלוריות', t.k, '']].map(function (x) { return '<span class="m"><small>' + x[0] + '</small><b>' + x[1] + (x[2] ? ' <i>' + x[2] + '</i>' : '') + '</b></span>'; }).join('') + '</div>';
    return { parts: parts, macros: macros };
  }
  function mealLate(m) { var end = (m.time || '').split('–')[1]; if (!end) return ''; var hm = end.split(':'), d = new Date(), e = new Date(); e.setHours(+hm[0], +hm[1], 0, 0); return d > e ? '<p class="n-late">הזמן המומלץ עבר ב-' + end + ' — אפשר לסמן גם עכשיו.</p>' : ''; }

  // The measurements as the app shows them now: a card per place, the change since the first, then each measurement on a rail.
  // rows: [day offset, cm, change from the one before ('' for the first)]
  function measCard(name, since, firstOff, rows, total) {
    var list = rows.map(function (r, i) {
      return '<div class="e-mrow' + (i === 0 ? ' now' : '') + '"><i class="dot"></i><span class="dt">' + dm(r[0]) + '</span><b>' + r[1] + ' ס"מ</b><span class="dl">' + r[2] + '</span></div>';
    }).join('');
    return '<div class="l-card e-meas"><b class="nm">' + name + '</b>' + (total < 2 ? '' : '<div class="big"><b>' + since + '</b><span>ס"מ מאז המדידה הראשונה ב-' + dm(firstOff) + '</span></div>') +
      '<p class="lbl">כל מדידה, ובכמה זזה מהקודמת</p><div class="e-rail">' + list + '</div>' +
      (total > rows.length ? '<button class="e-mall" data-act="d:open:m-mea">' + icon('expand', 'bi') + 'לכל ' + total + ' המדידות</button>' : '') + '</div>';
  }
  function measList(all) {                                               // אותן מדידות שהמאמן רואה בדף ההיקפים
    return S.tracks.map(function (tr) {
      var p = tr.pts, n = p.length, rows = p.map(function (x, i) { return [x.off, x.kg.toFixed(1), i ? D.sign(x.kg - p[i - 1].kg) : '']; }).reverse();
      return measCard(tr.name, D.sign(p[n - 1].kg - p[0].kg), p[0].off, n > 5 && !all ? rows.slice(0, 4) : rows, n);
    }).join('');
  }
  var trainee = {
    tabs: [['today', 'today', 'בית'], ['nutrition', 'restaurant', 'תזונה'], ['workouts', 'fitness', 'אימונים'], ['meetings', 'calendar', 'פגישות'], ['chat', 'chat', "צ'אט"]],
    topbar: function (ph) {
      if (ph.screen === 'chat' || ph.screen === 'workout' || B.is(ph.screen)) return '';
      return '<span class="k-wm" dir="ltr">' + wordmark() + '</span>' +
        '<button class="k-tbtn" data-act="nt:show" aria-label="התראות">' + icon('bell', 'bi v-trainee') + (L.unseen('trainee') ? '<i class="k-dot"></i>' : '') + '</button>' +
        '<span class="k-me ring-trainee pic" aria-hidden="true"><i><svg class="k-face" viewBox="0 0 100 100"><use href="#a-daniel"/></svg></i></span>';
    },
    screens: {
      today: function (ph) {
        var eaten = S.meals.filter(function (m) { return m.eaten; }).length, total = S.meals.length, nm = nextMeal();
        var sel = ph.tTile && !(ph.tTile === 'weight' && S.weightLogged) ? ph.tTile : 'meals';
        var tiles = [['meals', eaten + '<small>/' + total + '</small>', 'ארוחות היום', null, total && eaten === total], ['workouts', doneWos() + '<small>/' + S.wo.list.length + '</small>', 'אימונים השבוע'], ['weight', '<i>ק"ג</i>' + (S.weightLogged ? '76.5' : '76.8'), 'משקל', null, false, true]].slice(0, S.weightLogged ? 2 : 3);     // אין שקילה שמחכה: הריבוע יורד
        var out = '';
        var strip = S.unreadByTrainee ? '<button class="e-strip" data-act="go:chat">' + icon('campaign', 'bi v-coach') + '<span class="txt"><b>הודעה חדשה מיואב</b><span>' + esc(lastTrainerText()) + '</span></span>' + chevBump() + '</button>' : '';
        // הארוחה
        if (sel === 'meals') {
          if (nm) { var b = mealOpenBody(nm); out += '<div class="y-in"><div class="n-slbl">' + icon('restaurant', 'bi v-coach') + 'הארוחה הבאה</div><div class="n-mrow"><b>' + esc(nm.name) + '</b>' + (nm.time ? '<span class="n-tchip">' + icon('schedule', 'bi v-coach') + B.ltr(nm.time) + '</span>' : '') + '</div>' + mealLate(nm) + b.parts + '<button class="n-eat" data-act="eatnext">' + icon('check-circle', 'bi') + 'סמן שאכלת</button>' + b.macros + lookDoor('restaurant', 'לתפריט המלא', 'go:nutrition') + '</div>'; }
          else if (!total) out += '<div class="y-in nofoot"><div class="n-slbl">' + icon('restaurant', 'bi v-coach') + 'הארוחות של היום</div><p class="n-late">המאמן עוד לא הגדיר לך תפריט</p></div>';
          else out += '<div class="y-in nofoot"><div class="n-slbl">' + icon('restaurant', 'bi v-coach') + 'הארוחות של היום</div><p class="n-late" style="font-size:calc(15px * var(--k));color:var(--ink)">סיימת את כל הארוחות של היום. הארוחה הבאה תהיה מחר.</p>' + lookDoor('restaurant', 'לתפריט המלא', 'go:nutrition') + '</div>';
        }
        // האימון
        var nw = S.wo.list[nextWo()], woName = nw ? esc(nw.name) : '', woLine = nw && nw.from !== null ? 'המאמן קבע: ' + B.rangeLine(nw) : '';
        if (sel === 'workouts' && !nw) out += '<div class="y-in nofoot"><div class="n-slbl">' + icon('fitness', 'bi v-coach') + 'האימון הבא</div><p class="n-late">המאמן עוד לא בנה לך תוכנית אימונים</p></div>';
        else if (sel === 'workouts') out += '<div class="y-in"><div class="n-slbl">' + icon('fitness', 'bi v-coach') + 'האימון של היום</div><div class="n-mrow"><b>' + woName + '</b></div>' + (S.workoutDone || woLine ? '<p class="n-late">' + (S.workoutDone ? 'השלמת את האימון היום ✓' : woLine) + '</p>' : '') + lookDoor('fitness', 'לאימונים', 'go:workouts') + '</div>';
        // השקילה
        if (!S.weightLogged) {
          if (sel === 'weight') out += '<div class="y-in nofoot"><div class="n-slbl">' + icon('weight', 'bi v-attention') + 'שקילה</div><div class="n-mrow"><b>מחכה מאתמול</b></div><p class="n-late">המאמן שלך ביקש שקילה פעם בשבוע.</p><div class="n-gap16"></div><button class="n-big" data-act="weight">' + icon('weight', 'bi') + 'הזנת משקל</button></div>';
        }
        var prows = '<div class="l-card e-prows"><h3 class="y-h">מעקב התקדמות</h3>' + [['weight', 'משקל גוף', (S.weightLogged ? '76.5' : '76.8') + ' ק"ג · לפני חודש ' + D.num(D.month()[0].kg), 'd:open:m-wgt'], ['ruler', 'היקפים', S.tracks.slice(0, 2).map(function (t) { return t.name + ' ' + D.num(D.last(t.pts).kg); }).join(' · ') + ' ס"מ', 'd:open:m-mea'], ['fitness', 'כוח', '10 תרגילים במעקב', 'd:open:m-str']].map(function (r) {
          return '<button class="e-prow" data-act="' + r[3] + '"><span class="l-bump sq">' + icon(r[0], 'bi v-coach') + '</span><span class="txt"><b>' + r[1] + '</b><span>' + r[2] + '</span></span>' + chevBump() + '</button>';
        }).join('') + '</div>';
        return strip + joined(tray(greet() + ', דניאל', { sub: waitLine(), inner: counter(tiles, sel, 'ttile', true) }), out) + prows;
      },
      nutrition: function (ph) {
        var nm = nextMeal(), next;
        var side = S.menu.goal + (S.menu.kcal ? ' · ' + S.menu.kcal + ' קלוריות' : ''), now2 = function (t, l) { return '<div class="y-next"><small>הארוחה הבאה</small><b>' + t + '</b>' + (l ? '<p>' + l + '</p>' : '') + '</div>'; };
        if (nm) { var b = mealOpenBody(nm); next = joined(tray('תזונה', { side: side, inner: now2(esc(nm.name), nm.time ? 'מתי כדאי לאכול: ' + B.ltr(nm.time) : '') }), b.parts + HR + b.macros + '<button class="n-eat" data-act="eatnext">' + icon('check-circle', 'bi') + 'סמן שאכלת</button>'); }
        else if (!S.meals.length) next = joined(tray('תזונה', { side: side, flat: true }), '<p class="y-none">המאמן עוד לא הגדיר לך תפריט</p>');
        else next = joined(tray('תזונה', { side: side, flat: true }), '<div class="k-celebrate"><span class="big">' + icon('check', 'bi') + '</span><b>סיימת את כל הארוחות של היום! הארוחה הבאה תהיה מחר.</b></div>');
        var tiles = S.meals.map(function (m, i) {
          var open = ph.openMeal === i;
          return '<div class="k-tile' + (open ? ' open' : '') + '"><button class="head" data-act="xm:' + i + '"><span class="col"><b>' + esc(m.name) + '</b><small>' + kcalText(m) + (m.time ? ' · ' + B.ltr(m.time) : '') + '</small></span>' + (m.eaten ? icon('check-circle-fill', 'bi v-trainee') : '') + '<span class="l-bump chev">' + icon('expand', 'bi chev') + '</span></button>' +
            (open ? '<div class="body"><i class="k-div"></i>' + sources(m, i) + (m.eaten ? '<div class="k-eatrow"><span class="eaten">' + icon('check-circle-fill', 'bi') + 'נאכל</span><button class="undo" data-act="uneat:' + i + '">הורד סימון</button></div>' : '<button class="k-eatctl" data-act="eat:' + i + '">סמן שאכלת</button>') + '</div>' : '') + '</div>';
        }).join('');
        return next + '<div class="k-tile y-mea' + (ph.openMe ? ' open' : '') + '"><button class="head" data-act="xp:me"><span class="l-bump sq">' + icon('ruler', 'bi v-coach') + '</span><span class="col"><b>היקפים</b></span><span class="l-bump chev">' + icon('expand', 'bi chev') + '</span></button>' + (ph.openMe ? '<div class="body">' + measList() + '</div>' : '') + '</div>' +
          '<div class="n-card y-list"><h3 class="y-h">התפריט המלא</h3><p class="y-hs coach">יום רגיל</p>' + tiles + '</div>';
      },
      workouts: function (ph) {
        var ni = nextWo(), nw = S.wo.list[ni], nextLine = nw ? S.len[nw.id] ? 'לקח ' + D.last(S.len[nw.id]).kg + ' דקות בפעם הקודמת שביצעת אימון זה' : nw.ex.length + ' תרגילים' : '';
        var aer = S.wo.aer, left = aer ? aer.times - S.aerobic : 0;
        var cardio = !aer ? '' : HR + '<div class="n-cardio"><span class="ic">' + icon('run', 'bi') + '</span><span class="txt"><b>' + (left ? 'אירובי: נשארו ' + left + ' השבוע' : 'סיימת את האירובי השבוע ✓') + '</b><small>' + esc(aer.kind) + ' · ' + aer.min + ' דק׳ בכל פעם</small><span class="n-dashes">' + '1'.repeat(aer.times).split('').map(function (_, i) { return '<i' + (i < S.aerobic ? ' class="on"' : '') + '></i>'; }).join('') + '</span></span>' +
          (left ? '<button data-act="sheet:aerobic">סמן שביצעת</button>' : '<button data-act="aerundo">הורד סימון</button>') + '</div>';
        var next = joined(tray('אימונים', { inner: '<div class="y-next"><small>האימון הבא</small><b>' + (nw ? esc(nw.name) : 'המאמן עוד לא בנה לך תוכנית אימונים') + '</b>' + (nextLine ? '<p>' + nextLine + '</p>' : '') + '</div>' }),
          (!nw ? '' : S.workoutDone ? '<div class="k-donebar">' + icon('check-circle-fill', 'bi v-trainee') + 'השלמת את האימון היום</div>' : '<button class="n-big" data-act="go:workout">' + icon('play', 'bi') + 'התחל אימון</button>') + cardio);
        var WOS = S.wo.list.map(function (w) { return [esc(w.name), w.ex.length === 1 ? 'תרגיל אחד' : w.ex.length + ' תרגילים', w.done, w.ex.map(function (e) { return [esc(e.name), B.exLine(e)]; })]; });
        var list = WOS.map(function (w, i) {
          var open = ph.openWo === i;
          return '<div class="k-tile' + (open ? ' open' : '') + '"><button class="head" data-act="xw:' + i + '"><span class="col"><b class="fd">' + w[0] + '</b><small>' + w[1] + '</small></span>' + (w[2] ? '<span class="k-donechip">' + icon('check-circle-fill', 'bi v-trainee') + 'בוצע השבוע</span>' : '') + '<span class="l-bump chev">' + icon('expand', 'bi chev') + '</span></button>' +
            (open ? '<div class="body"><i class="k-div"></i>' + w[3].map(function (e) { return '<div class="k-exrow">' + icon('chev-l', 'bi v-faint') + '<span>' + e[0] + '</span><small>' + e[1] + '</small></div>'; }).join('') + '<div class="k-gap8"></div>' +
              (w[2] ? '<div class="k-donebar">' + icon('check-circle-fill', 'bi v-trainee') + 'בוצע השבוע</div>' : '<button class="n-big" data-act="go:workout:' + i + '">' + icon('play', 'bi') + 'התחל אימון</button>') + '</div>' : '') + '</div>';
        }).join('');
        return next + '<div class="y-str"><h3 class="y-h">התקדמות כוח</h3>' + HR + pane('strength', ph, 'var_strength') + HR + '<button class="e-prow" data-act="d:open:m-str"><span class="txt"><b>לכל התרגילים והאימונים</b><span>המשקל בכל תרגיל ומשך כל אימון, עם כל הפעמים</span></span>' + chevBump() + '</button></div>' + FOOTNOTE +
          '<div class="n-card y-list"><h3 class="y-h">האימונים שלי</h3>' + list + '</div>';
      },
      workout: function (ph) {
        return '<div class="n-phead y-run"><button class="back" data-act="go:workouts" aria-label="חזרה">' + icon('arrow', 'bi') + '</button><b role="heading" aria-level="2">' + esc((S.wo.list[S.woI] || { name: '' }).name) + '</b><span class="k-timer">' + icon('timer', 'bi') + '<span data-clock dir="ltr">00:00</span></span></div>' +
          '<div class="k-body16">' + S.exercises.map(function (e, i) {
            var on = !!(S.woOn && S.woOn[i]);
            return '<div class="k-excard' + (on ? ' done' : '') + '"><button class="y-mark" data-act="wmark:' + i + '" aria-pressed="' + on + '" aria-label="סימון ' + esc(e.name) + '">' + icon('check', 'bi') + '</button><b>' + esc(e.name) + '</b><small>' + B.exLine(e) + '</small>' + (e.prev ? '<span class="prev">פעם קודמת: ' + e.prev + ' ק"ג</span>' : '') +
              '<button class="k-field num' + (ph.focusEx === i ? ' focus' : '') + '" data-act="set:' + i + '" aria-label="משקל"><small>משקל</small><b>' + (e.w === null ? '' : e.w) + '</b><i>ק"ג</i></button></div>';
          }).join('') +
          '<div class="k-note"><small>הערה לעצמי</small><span class="k-fieldbox">כתוב הערה...</span></div><div class="k-note"><small>הערה למאמן</small><span class="k-fieldbox">כתוב הערה...</span></div>' +
          '<button class="n-big" data-act="finish">' + icon('check-circle', 'bi') + 'סיים אימון</button></div>';
      },
      meetings: function (ph) {
        var cat = ph.tMeetCat || 'upcoming';
        var bar = '<div class="y-join">' + tray('פגישות', { inner: strip([['ncat:upcoming', 'קרובות'], ['ncat:history', 'היסטוריה']], 'ncat:' + cat) }) + '</div>';
        var one = function (title, topic, tags, chip, cells, more, act) { return '<div class="n-card y-tm"' + (act ? ' role="button" tabindex="0" data-act="' + act + '"' : '') + '>' + (title ? '<h3 class="y-h">' + title + '</h3>' + HR : '') + '<div class="y-th"><span class="who">' + (tags || '') + '<b>' + topic + '</b></span>' + (chip || '') + '</div>' + facts(cells, 3) + (more || '') + '</div>'; };
        var three = function (q) { return [['שעה', q.time], ['משך', q.dur + ' דקות'], ['פלטפורמה', q.platform]]; };
        var banner = turn('rq-daniel') ? card('<div class="k-row-ic top">' + icon('info', 'bi v-coach') + '<span>יש לך כבר בקשת פגישה פתוחה — אפשר לפתוח בקשה חדשה אחרי שהמאמן יענה עליה</span></div>', 'block' + (ph.pulse ? ' pulse' : '')) : '';
        var body;
        if (cat === 'upcoming') {
          var nx = upcoming('daniel')[0], m21 = MEETINGS[nx];
          var req = ['prop', 'nw-daniel', 'rq-daniel'].filter(turn).map(function (k, i) {
            var q = MEETINGS[k], mine = turn(k) === 'trainee';
            return one(i ? '' : 'בקשות פתוחות', q.topic, tag(coStatus(k, 'trainee')[0], 'big'), chipDate(q.dd, q.mon, true), three(q), '<div class="n-gap16"></div>' + opens('לפרטי הפגישה', 'event-note', 'sheet:co:' + k) + (mine ? coActs(k, 'trainee') : q.by === 'trainee' ? '<div class="n-acts"><button class="n-no" data-act="cogone:' + k + '">' + icon('close', 'bi') + 'בטל</button></div>' : ''));
          }).join('');
          body = banner + req + (m21 ? one('הפגישה הקרובה', m21.topic, S.attendance === nx ? tag('אישרת שאתה מגיע ✓', 'ok') : '', chipDate(m21.dd, m21.mon, true), three(m21), '<div class="n-gap16"></div>' + opens('לפרטי הפגישה', 'event-note'), 'sheet:meeting') : headed('הפגישה הקרובה', '<p class="y-none">אין פגישות קרובות</p>')) +
            one('פגישה קבועה', 'פגישת מעקב', '', '', [['יום', MEETINGS.danielrec.wd], ['שעה', '10:00'], ['פלטפורמה', 'טלפון']], '<p class="y-foot">פגישה קבועה, כל שבוע. יש עוד 8 כאלה ביומן שלך.</p>');
        } else {
          body = banner + pastMeetings('daniel').map(function (k, i) { var x = MEETINGS[k]; return one(i ? '' : 'לפני', x.topic, tag('התקיימה', 'ok'), chipDate(x.dd, x.mon, true), three(x)); }).join('');
        }
        return bar + body;
      },
      chat: function (ph) {
        var preset = traineePresets[ph.presetIdx % traineePresets.length];
        return '<div class="n-chead"><span class="k-av ring-coach pic" style="--s:44px"><i class="av-green"><svg class="k-face" viewBox="0 0 100 100"><use href="#a-yoav"/></svg></i></span><span class="col"><b>יואב</b><small>צ\'אט ישיר עם המאמן</small></span></div>' +
          '<div class="k-bubbles' + (ph.typing ? '' : ' navpad') + '">' + S.chat.map(function (m) { return bubble(m, 'trainee'); }).join('') + '</div>' +
          (ph.typing ? '<div class="n-composer"><span class="field"><span>' + esc(preset) + '</span>' + icon('photo', 'bi') + '</span><button class="send v-trainee" data-act="send:trainee" aria-label="שלח">' + icon('send', 'bi') + '</button><button class="apps" data-act="typingoff" aria-label="הצג ניווט">' + icon('apps', 'bi') + '</button></div>' : '');
      }
    }
  };

  // התשובות למי שהתור שלו; חלופה אפשר להציע פעם אחת
  function coActs(k, viewer) {
    return '<div class="n-acts"><div class="row"><button class="n-ok' + (viewer === 'trainer' ? ' coach' : '') + '" data-act="' + okAct(k, viewer) + '">אישור</button><button class="n-no" data-act="' + noAct(k, viewer) + '">דחייה</button></div>' + (S.co[k] === 'wait' ? '<button class="n-no" data-act="sheet:alt:' + k + '">' + icon('edit-cal', 'bi') + 'הצע פגישה חלופית</button>' : '') + '</div>';
  }
  function bubble(m, viewer) {
    var mine = m.from === viewer;
    var k = msgKey(m);
    if (k) {
      var q = MEETINGS[k], rs = m.end || coStatus(k, viewer), cells = [['שעה', q.time], ['משך', q.dur + ' דקות'], ['פלטפורמה', q.platform]]; if (q.place) cells.push(['מיקום', q.place]);
      var acts = m.end ? '' : turn(k) === viewer ? coActs(k, viewer) : S.co[k] === 'ok' && !S.off[k] && !synced(k) ? '<div class="n-acts"><button class="n-no' + (viewer === 'trainer' ? ' coach' : '') + '" data-act="calsync:' + k + '">' + icon('calendar-today', 'bi') + 'הוסף ליומן</button></div>' : '';
      return '<div class="k-bub cardwrap ' + (mine ? 'mine' : 'theirs') + ' from-' + m.from + '"><div class="y-ch">' + icon('event', 'bi') + '<b>תיאום פגישה</b><time>' + m.time + '</time></div><div class="n-coord"><div class="y-th"><span class="who">' + tag(rs[0], rs[1]) + '<b>' + q.topic + '</b></span>' + chipDate(q.dd, q.mon, true) + '</div>' + facts(cells, q.place ? 2 : 3) + acts + '</div></div>';
    }
    return '<div class="k-bub ' + (mine ? 'mine' : 'theirs') + ' from-' + m.from + '"><span>' + esc(m.text) + '</span><time>' + m.time + (mine ? '<span class="y-tick' + (seen(m, viewer) ? ' read" title="נקרא' : '" title="נשלח') + '">' + icon(seen(m, viewer) ? 'tick2' : 'check', 'bi') + '</span>' : '') + '</time></div>';
  }
  // נקרא: מה שהצד השני כבר פתח
  function seen(m, viewer) { var c = cs().chat, left = viewer === 'trainer' ? (WHO === 'daniel' ? S.unreadByTrainee : 0) : S.unread; return c.slice(c.indexOf(m) + 1).filter(function (x) { return x.from === m.from; }).length >= left; }
  function wordmark() {
    return '<b class="fit">FIT</b><svg class="o" viewBox="0 0 100 100" aria-hidden="true"><path d="M47 9.61A40.5 40.5 0 0 0 47 90.39L47 73.31A23.5 23.5 0 0 1 47 26.69Z" fill="#F07C1A"/><path d="M53 9.61A40.5 40.5 0 0 1 53 90.39L53 73.31A23.5 23.5 0 0 0 53 26.69Z" fill="#12939D"/></svg><b class="polis">POLIS</b>';
  }
  function navHtml(app, ph) {
    return app.tabs.map(function (t) {
      var on = ph.screen === t[0] || (ph.side === 'trainer' && ph.screen === 'thread' && t[0] === 'chat') || (ph.side === 'trainer' && ph.screen === 'profile' && t[0] === 'clients');
      var badge = (ph.side === 'trainee' && t[0] === 'chat' && S.unreadByTrainee) ? '<i class="k-tabbadge">' + S.unreadByTrainee + '</i>' : '';
      return '<button class="dp-tab' + (on ? ' is-on' : '') + '" role="tab" aria-selected="' + on + '"' + (on || ph.navOpen ? '' : ' tabindex="-1" aria-hidden="true"') + ' data-act="tab:' + t[0] + '"><span class="ico">' + icon(t[1]) + badge + '</span><b>' + t[2] + '</b></button>';
    }).join('');
  }

  /* ── FAB ליד הבר ───────────────────────────────────────────────────── */
  function fabSpec(ph) {
    if (B.is(ph.screen)) return null;
    var t = ph.screen;
    if (ph.side === 'trainer') {
      if (t === 'home' || t === 'profile' || t === 'thread' || t === 'chat') return null;
      if (t === 'meetings') return { icon: 'plus', cls: 'v-coach', act: 'sheet:newMeeting', label: 'פגישה חדשה' };
      return S.added ? null : { icon: 'plus', cls: 'v-coach', act: 'sheet:addClient', label: 'הוסף מתאמן' };
    }
    if (t === 'workout') return null;
    if (t === 'chat') return ph.typing ? null : { icon: 'keyboard', cls: 'small', act: 'typing', label: 'מצב הקלדה' };
    if (t === 'today') {
      if (!S.weightLogged) return { icon: 'weight', cls: 'v-trainee', act: 'weight', label: 'הזנת משקל' };
      if (nextMeal()) return { icon: 'check', cls: 'v-trainee', act: 'eatnext', label: 'סמן שאכלת' };
      return null;
    }
    if (t === 'nutrition') return nextMeal() ? { icon: 'check', cls: 'v-trainee', act: 'eatnext', label: 'סמן שאכלת' } : { icon: 'minus', cls: 'v-trainee', act: 'uneatlast', label: 'הורד סימון' };
    if (t === 'workouts') return S.workoutDone ? null : { icon: 'play', cls: 'v-trainee', act: 'go:workout', label: 'התחל אימון' };
    if (t === 'meetings') return turn('rq-daniel') ? { icon: 'event-note', cls: 'v-trainee disabled', act: 'pulse', label: 'בקשת פגישה — חסום' } : { icon: 'event-note', cls: 'v-trainee', act: 'sheet:request', label: 'בקשת פגישה' };
    return null;
  }

  /* ── גיליונות ──────────────────────────────────────────────────────── */
  function formSheet(title, body, centered) {
    return '<div class="k-form' + (centered ? ' center' : '') + '"><i class="handle"></i><div class="ttl"><b>' + title + '</b><button class="x" data-act="sheetclose" aria-label="סגור">' + icon('close', 'bi') + '</button></div><i class="k-div"></i><div class="fbody">' + body + '</div></div>';
  }
  function labeled(label, value, ph) { return '<div class="k-labeled"><small>' + label + '</small><span class="k-fieldbox' + (value ? '' : ' ph') + '">' + (value || ph) + '</span></div>'; }
  function pickerRow(title, value, ic) { return '<div class="k-picker"><span class="col"><b>' + title + '</b><small>' + value + '</small></span>' + icon(ic, 'bi v-muted') + '</div>'; }
  function confirmCheck(title, detail) { return '<div class="k-confirm"><span class="ring">' + icon('check', 'bi') + '</span><b>' + title + '</b>' + (detail ? '<small>' + detail + '</small>' : '') + '</div>'; }
  // מה קרה בתיאום, לפי הסדר
  function story(k) {
    var q = MEETINGS[k], o = q.open || [-6, '14:02'], tr = q.by === 'trainee', who = { trainer: 'המאמן', trainee: 'המתאמן' };
    var EV = { ok: ['check-circle', 'אושרה על ידי '], no: ['close', 'נדחתה על ידי '], alt: ['edit-cal', 'הוצעה הצעה חלופית על ידי '], gone: ['close', 'בוטלה על ידי '] };
    var out = [[tr ? 'trainee' : 'coach', 'event', 'התיאום נפתח על ידי ' + (tr ? 'המתאמן' : 'המאמן'), dmy(o[0]) + ' · ' + (S.coAt[k] || o[1])]];
    if (!q.open) out.push([tr ? 'coach' : 'trainee', 'check-circle', 'אושרה על ידי ' + (tr ? 'המאמן' : 'המתאמן'), dmy(-6) + ' · 18:40']);
    return out.concat((S.ev[k] || []).map(function (e) { return [e[0] === 'trainer' ? 'coach' : 'trainee', EV[e[1]][0], EV[e[1]][1] + who[e[0]], dmy(0) + ' · ' + e[2]]; }));
  }
  function sheetHtml(kind, ph) {
    if (B.sheets[kind]) return B.sheets[kind](ph);
    if (kind === 'weight') return formSheet('הזנת משקל', ph.saved ? confirmCheck('המשקל נשמר', '76.5 ק"ג') + '<p class="k-hint center">אפשר לערוך את המשקל של היום עד סוף היום — בהיסטוריית המשקל, דרך החשבון שלי</p>'
      : '<div class="k-explain"><b>המאמן שלך ביקש שקילה פעם בשבוע</b><small>עדכן את המשקל שלך פעם בשבוע כדי שהמעקב יהיה מדויק</small><small>אפשר לערוך את המשקל של היום עד סוף היום — בהיסטוריית המשקל, דרך החשבון שלי</small></div>' +
        '<div class="k-field wide"><small>משקל (ק"ג)</small><b dir="ltr">76.5</b><i>ק"ג</i></div>' + primary('שמור', 'weightsave', 'trainee'), true);
    if (kind === 'request') return formSheet('בקשת פגישה', ph.saved ? confirmCheck('הבקשה נשלחה למאמן', '')
      : pickerRow('תאריך', dmy(2), 'calendar-today') + '<div class="k-avail">' + icon('event-busy', 'bi v-coach') + '<b>אפשר לבחור רק ימים שהמאמן הגדיר בהם זמינות — שאר הימים חסומים בלוח.</b></div>' + pickerRow('שעה', '18:00', 'schedule') +
        labeled('נושא (חובה)', 'עדכון תפריט', 'על מה תרצה לדבר?') + '<div class="k-two">' + labeled('פלטפורמה', 'טלפון', '') + labeled('משך הפגישה', '30 דקות', '') + '</div>' + primary('שלח בקשה', 'requestsend', 'trainee'));
    if (kind === 'aerobic') return '<div class="k-detsheet bg"><b class="ttl">כמה עשית?</b>' + labeled('אירובי', S.wo.aer.min + ' דק׳', '') + primary('סמן שביצעת', 'aerosave', 'ink') + '</div>';
    var nk = kind === 'meeting' && upcoming('daniel')[0], nm = nk && MEETINGS[nk], here = nk && S.attendance === nk;
    if (nm) return '<div class="k-detsheet"><b class="ttl">פרטי הפגישה</b>' + heading(nm.topic) + factPair(inline('תאריך', nm.date), inline('שעה', nm.time)) + factPair(inline('משך', nm.dur + ' דקות'), inline('פלטפורמה', nm.platform)) +
      '<div class="k-calrow">' + icon(synced(nk) ? 'event-ok' : 'event-busy', 'bi ' + (synced(nk) ? 'v-positive' : 'v-negative')) + inline('יומן', synced(nk) ? 'מסונכרן ✓' : 'לא מסונכרן') + '</div>' + (synced(nk) ? '' : secondary('הוסף ליומן', 'calsync:' + nk, 'trainee', 'calendar-today')) +
      (here ? '<p class="k-center good">אישרת שאתה מגיע ✓</p><div class="k-attend"><button class="k-textbtn muted" data-act="unconfirm">' + icon('undo', 'bi') + 'ביטול האישור</button></div>' : '<div class="k-attend"><button class="k-textbtn good" data-act="confirm">' + icon('check-circle', 'bi') + 'אני בוודאות מגיע</button></div>') +
      timeline(story(nk).concat(here ? [['trainee', 'check-circle', 'המתאמן אישר סופית הגעה', 'היום · ' + now()]] : [])) + '</div>';
    if (kind === 'co') {
      var ck = ph.sheetArg, cq = MEETINGS[ck], cs2 = coStatus(ck, 'trainee');
      return '<div class="k-detsheet"><b class="ttl">פרטי הפגישה</b>' + heading(cq.topic) + '<div class="n-center">' + tag(cs2[0], cs2[1]) + '</div>' + factPair(inline('תאריך', cq.date), inline('שעה', cq.time)) + factPair(inline('משך', cq.dur + ' דקות'), inline('פלטפורמה', cq.platform)) + timeline(story(ck)) + '</div>';
    }
    if (kind === 'alt') {
      var ak = ph.sheetArg, aq = MEETINGS[ak];
      return formSheet('הצעה חלופית', '<div class="k-explain"><b>' + aq.topic + '</b><small>במקום יום ' + aq.wd + ' ' + B.ltr(dm(aq.off)) + ' ב-' + B.ltr(aq.time) + '</small></div>' + pickerRow('תאריך', dmy(aq.off + 2), 'calendar-today') + pickerRow('שעה', '12:00', 'schedule') + primary('שליחת הצעת פגישה', 'altsend:' + ak, ph.side === 'trainer' ? 'coach' : 'trainee'));
    }
    if (kind === 'tmeeting') {
      var mk = MEETINGS[ph.sheetArg] ? ph.sheetArg : 'michal', m = MEETINGS[mk], closed = m.past || (m.open && S.co[mk] !== 'ok') || S.off[mk], sy = synced(mk);
      return '<div class="k-detsheet">' + heading(m.topic) + factPair(inline('תאריך', m.date), inline('שעה', m.time)) + factPair(inline('משך', m.dur + ' דקות'), inline('פלטפורמה', m.platform)) + (m.place ? '<div class="k-center">' + inline('מיקום', m.place) + '</div>' : '') +
        (m.open ? '<div class="n-center">' + tag(coStatus(mk, 'trainer')[0], coStatus(mk, 'trainer')[1]) + '</div>' : '') + (closed ? '' : '<i class="k-div"></i><div class="k-calrow">' + icon(sy ? 'event-ok' : 'event-busy', 'bi ' + (sy ? 'v-positive' : 'v-negative')) + inline('יומן', sy ? 'מסונכרן ✓' : 'לא מסונכרן') + '</div>' + (sy ? '' : secondary('הוסף ליומן', 'calsync:' + mk, null, 'calendar-today')) +
          (isFull(m.cl) || !m.footer ? '<i class="k-div"></i>' : '') + (isFull(m.cl) ? primary('פתח דף מתאמן ←', toPage(m.cl, 'connection'), 'coach') : '') + (m.footer ? '' : '<button class="k-secondary v-negative" data-act="mcancel:' + mk + '">' + icon('event-busy', 'bi') + 'בטל פגישה</button>')) +
        (m.open ? timeline(story(mk)) : '<i class="k-div"></i><p class="k-center muted">הפגישה נקבעה ישירות — לא קדמה לה בקשה</p>') + '</div>';
    }
    if (kind === 'coord') {
      var c = coKey(ph.sheetArg || 'ron'), q = MEETINGS[c];
      return '<div class="k-detsheet"><b class="ttl">פרטי תיאום</b>' + heading(q.topic) + '<div class="k-tags">' + statusTag(coStatus(c, 'trainer')[0], 'coach') + '</div>' + factPair(inline('תאריך', q.date), inline('שעה', q.time)) + factPair(inline('משך', q.dur + ' דקות'), inline('פלטפורמה', q.platform)) + (q.place ? '<div class="k-center">' + inline('מיקום', q.place) + '</div>' : '') +
        '<p class="k-center muted">נפתח על ידי: ' + (q.by === 'trainer' ? 'יואב' : client(q.cl).name) + ' ב-' + dmy(q.open[0]) + '</p><div class="k-actions">' + (turn(c) === 'trainer' ? '<div class="row">' + primary('אישור', okAct(c, 'trainer'), 'coach') + secondary('דחייה', noAct(c, 'trainer')) + '</div>' + (S.co[c] === 'wait' ? secondary('הצע פגישה חלופית', 'sheet:alt:' + c, null, 'edit-cal') : '') : '') + secondary("לצ'אט", toChat(q.cl), null, 'chat') + '</div>' + timeline(story(c)) + '</div>';
    }
    if (kind === 'addClient') return formSheet('הוספת מתאמן חדש', labeled('שם מלא', 'נועה ברק', '') + labeled('תאריך תחילת ליווי', dmy(0), '') + primary('שמירה', 'addclient', 'coach'));
    if (kind === 'newMeeting') {
      var free = clients().filter(function (cl) { return !S.co['nw-' + cl.id]; });
      return formSheet('שליחת הצעת פגישה', free.length ? '<p class="k-lblp">בחר מתאמן:</p>' + free.map(function (cl) { return '<button class="k-pick" data-act="sheet:newMeet:' + cl.id + '">' + cav(cl, 40, 'trainee') + '<b>' + cl.name + '</b>' + icon('chev-l', 'bi v-faint') + '</button>'; }).join('') : '<p class="k-center muted">כבר שלחת הצעה לכל המתאמנים</p>');
    }
    if (kind === 'newMeet') {
      var wq = MEETINGS['nw-' + ph.sheetArg], wc = client(ph.sheetArg);
      return formSheet('שליחת הצעת פגישה', '<div class="k-pick">' + cav(wc, 40, 'trainee') + '<b>' + wc.name + '</b></div>' + pickerRow('תאריך', dmy(wq.base[0]), 'calendar-today') + pickerRow('שעה', wq.base[1], 'schedule') + labeled('נושא (חובה)', wq.topic, '') + '<div class="k-two">' + labeled('פלטפורמה', wq.platform, '') + labeled('משך הפגישה', wq.dur + ' דקות', '') + '</div>' + primary('שליחת הצעת פגישה', 'newmeet:' + ph.sheetArg, 'coach'));
    }
    if (kind === 'pay') return formSheet('רישום תשלום חדש', labeled('סכום', '₪' + payOf(WHO).amt, '') + labeled('אמצעי תשלום', 'ביט', '') + labeled('לאיזה חודש', monthYear() + ' (החודש)', '') + labeled('תאריך תשלום (לא חובה)', dmy(0), '') + primary('שמור', 'paysave', 'coach'));
    return '';
  }

  /* ── רינדור ──────────────────────────────────────────────────────── */
  [B, D].forEach(function (M) { Object.keys(M.screens).forEach(function (k) { trainer.screens[k] = M.screens[k]; }); });
  trainer.screens.notif = trainee.screens.notif = L.screens.notif;
  ['m-wgt', 'm-his', 'm-mea', 'm-str'].forEach(function (k) { trainee.screens[k] = D.screens[k]; });
  var phones = [];
  function render(ph) {
    var app = ph.side === 'trainer' ? trainer : trainee;
    WHO = ph.side === 'trainer' ? ph.client || 'daniel' : 'daniel';
    var f0 = fabSpec(ph), sig = ph.side + '|' + ph.screen + '|' + (ph.navOpen ? 1 : 0) + '|' + (f0 ? f0.cls : '-') + '|' + (ph.typing ? 1 : 0);
    var before = sig === ph._navSig ? null : flipStart(ph);   // נמדד כאן, כשהפריסה הישנה עדיין תקפה — אחרי כתיבת העמוד זו מדידה יקרה
    ph._navSig = sig;
    var screenFn = app.screens[ph.screen] || app.screens[app.tabs[0][0]];
    var top = app.topbar(ph);
    if (ph._top !== top) { ph.topbar.innerHTML = top; ph._top = top; }
    ph.topbar.hidden = !top;
    var full = ph.screen === 'chat' && ph.side === 'trainee' || ph.screen === 'thread' || ph.screen === 'workout' || ph.screen === 'profile' || B.is(ph.screen);
    var page = '<div class="k-page' + (full ? ' full' : '') + (ph.side === 'trainer' ? ' trainer' : '') + '">' + screenFn(ph) + '</div>';
    // בדפי הבנייה מתעדכן רק מה שהשתנה; מעבר בין דפים מחליק מהצד
    var here = ph.side + '|' + ph.screen, same = ph._here === here, from = ph._here && ph._here.split('|'), slide = !same && ph._here && (B.is(ph.screen) || ph.dir === 'back') && ph.dir;
    // דף מלא (מתאמן, שיחה) נכנס מהצד וחוזר לשם; בין דפי הסרגל — חילוף הדרגתי
    var tabs = app.tabs.map(function (t) { return t[0]; }), inTab = tabs.indexOf(ph.screen) >= 0, wasTab = !same && from && from[0] === ph.side && tabs.indexOf(from[1]) >= 0;
    var deep = function (s) { return s === 'profile' || s === 'thread'; };
    if (!slide && !same && from && from[0] === ph.side) slide = wasTab && deep(ph.screen) ? 'fwd' : inTab && deep(from[1]) ? 'back' : false;
    var ghost = inTab && wasTab && !slide && !reduceMotion && !ph.counting && !ph.root.classList.contains('no-anim') ? F.lift(ph) : null;
    ph._here = here; ph.dir = null;
    var marks = same && ph._page !== page && !reduceMotion && !ph.root.classList.contains('no-anim') ? F.mark(ph) : null;
    if (ph._page !== page && same && B.is(ph.screen)) { B.patch(ph.stage, page, reduceMotion); ph._page = page; }
    var was = marks && !B.is(ph.screen) ? M.before(ph) : null;
    if (ph._page !== page) { ph.stage.innerHTML = page; ph._page = page; ph.stage.scrollTop = ph.scrollTop || 0; }   // כתיבה ל-DOM רק כשמשהו השתנה — הלחיצה הראשונה על טאב רק פותחת את הבר
    if (marks) F.slide(ph, marks);
    if (was) M.after(ph, was);
    if (ghost) F.cross(ph, ghost);
    D.after(ph, reduceMotion);
    if (slide && !reduceMotion && ph.stage.animate) ph.stage.animate([{ opacity: 0, translate: (slide === 'back' ? 26 : -26) + 'px 0' }, { opacity: 1, translate: '0 0' }], { duration: 300, easing: 'cubic-bezier(.05,.7,.1,1)' });
    syncNav(ph, app, before);
    var sHtml = ph.sheetKind ? sheetHtml(ph.sheetKind, ph) : '';
    if (!ph.sheetKind && !reduceMotion && !ph.root.classList.contains('no-anim')) F.shut(ph);
    ph.sheet.hidden = !ph.sheetKind;
    if (ph._sheet !== sHtml && ph.sheetKind && ph._sheetKind === ph.sheetKind && B.sheets[ph.sheetKind]) { B.patch(ph.sheet, sHtml, reduceMotion); ph._sheet = sHtml; }
    ph._sheetKind = ph.sheetKind;
    if (ph._sheet !== sHtml) { ph.sheet.innerHTML = sHtml; ph._sheet = sHtml; }   // גיליון פתוח לא נכנס מחדש בכל נגיעה
    var scls = 'dp-sheet' + (ph.sheetKind ? ' kind-' + ph.sheetKind : '');
    if (ph.sheet.className !== scls) ph.sheet.className = scls;
    if (ph.reveal) { var rid = ph.reveal; ph.reveal = null; setTimeout(function () { revealIn(ph, rid); }, reduceMotion ? 0 : 310); }
    if (ph.hint) { toast(ph, ph.hint); ph.hint = null; }
    if (ph.pulse) { clearTimeout(ph.pulseT); ph.pulseT = setTimeout(function () { ph.pulse = false; ph._page = null; var b = ph.stage.querySelector('.k-card.block'); if (b) b.classList.remove('pulse'); }, 1100); }
    var lab = ph.root.parentNode.querySelector('.flip-btn');
    if (lab) lab.querySelector('span').textContent = ph.side === 'trainer' ? 'לממשק המתאמן' : 'לממשק המאמן';
    ph.root.setAttribute('data-side', ph.side);
    ph.root.classList.toggle('is-build', B.is(ph.screen));
    ph.root.setAttribute('aria-label', 'הדגמה חיה של ' + (ph.side === 'trainer' ? 'ממשק המאמן' : 'ממשק המתאמן'));
    syncMore(ph); shorten(ph);
    L.clocks(phones);
  }
  // בדף המתאמן: כשהראש הגדול נגלל החוצה נשאר ראש קצר
  function shorten(ph) {
    ph.stage.classList.toggle('is-down', ph.stage.scrollTop > 3);
    var m = ph.stage.querySelector('.y-mini'); if (!m) return;
    var big = ph.stage.querySelector('.y-tray'), on = ph.stage.scrollTop > big.offsetHeight * 0.6;
    if (m.classList.contains('on') !== on) { m.classList.toggle('on', on); m.inert = !on; }
  }
  // הכפתור מופיע רק כשבאמת יש עוד מה לראות, ומתהפך לחזרה למעלה בסוף המסך
  function syncMore(ph) {
    if (!ph.more || !coarse) return;
    var el = ph.stage, max = el.scrollHeight - el.clientHeight;
    var idle = ph.root.classList.contains('is-idle'), show = max > 24 && !idle;
    if (ph.more.hidden !== idle) ph.more.hidden = idle;
    ph.more.style.visibility = show ? '' : 'hidden';                   // מסך קצר: הכפתור נעלם והמקום שלו נשאר, אחרת כל הדף קופץ
    if (show) {
      var up = el.scrollTop > max - 24;
      ph.more.classList.toggle('up', up);
      var lab = ph.more.querySelector('span'), t = up ? 'חזרה למעלה' : 'גלילה במסך';
      if (lab && lab.textContent !== t) lab.textContent = t;
    }
  }
  // שורה שנפתחה או נוספה נגללת פנימה, כדי שלא תיפתח מתחת לכפתור השמירה
  function revealIn(ph, id) {
    var n = ph.stage.querySelector('[data-k="' + id + '"]'); if (!n) return;
    var a = ph.stage.getBoundingClientRect(), b = n.getBoundingClientRect(), sc = a.height / ph.stage.offsetHeight || 1, top = (b.top - a.top) / sc - 52, bot = (b.bottom - a.top) / sc - ph.stage.clientHeight + 70;
    var by = bot > 0 ? Math.min(bot, top) : top < 0 ? top : 0;
    if (Math.abs(by) > 2) ph.stage.scrollBy({ top: by, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  function renderAll() { phones.forEach(render); }
  // הבר וה-FAB הם צמתים קבועים: מעדכנים מחלקות במקום לבנות מחדש, כדי שמעברי ה-CSS (גלולה, שקיפות הטאבים, הכפתור) ירוצו
  function tabOn(ph, id) { return ph.screen === id || (ph.side === 'trainer' && ph.screen === 'thread' && id === 'chat') || (ph.side === 'trainer' && (ph.screen === 'profile' || ph.screen === 'cedit') && id === 'clients'); }
  // הגלולה משנה רוחב וגובה כשהיא עוברת טאב, וזה מזיז את כל האייקונים שאחריה. מעבר CSS על
  // width/padding היה מחשב פריסה מחדש בכל פריים — וזה מה שריצד. במקום זה: מודדים לפני, נותנים
  // לפריסה לנחות מיד, מודדים אחרי, ומנפישים את ההפרש ב-translate — תנועה שלא נוגעת בפריסה בכלל.
  function flipStart(ph) {
    if (reduceMotion || ph.root.classList.contains('no-anim') || !ph.nav.animate) return null;
    var els = [ph.nav].concat([].slice.call(ph.nav.children));          // גם הבר עצמו: החלפת ה-FAB מזיזה אותו בתוך העטיפה
    var fab = ph.navwrap.querySelector('.dp-fab:not(.is-gone)');
    if (fab) els.push(fab);
    return els.map(function (el) { return [el, el.offsetLeft, el.offsetTop]; });
  }
  function flipEnd(before) {
    if (!before) return;
    for (var i = 0; i < before.length; i++) {
      var el = before[i][0], dx = before[i][1] - el.offsetLeft, dy = before[i][2] - el.offsetTop;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
      if (!el.isConnected) continue;                                    // ה-FAB הישן כבר הוסר
      el.animate([{ translate: dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px' }, { translate: '0px 0px' }],
        { duration: 320, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
    }
  }
  function syncNav(ph, app, before) {
    var rebuild = ph.nav.getAttribute('data-side') !== ph.side || ph.nav.children.length !== app.tabs.length;
    if (rebuild) before = null;
    if (rebuild) { ph.nav.innerHTML = navHtml(app, ph); ph.nav.setAttribute('data-side', ph.side); }
    else app.tabs.forEach(function (t, i) {
      var el = ph.nav.children[i], on = tabOn(ph, t[0]), reach = on || ph.navOpen;
      el.classList.toggle('is-on', on);
      if (el.getAttribute('aria-selected') !== String(on)) el.setAttribute('aria-selected', on);   // כתיבה של אותו ערך היא עדיין שינוי DOM
      if (reach) { if (el.hasAttribute('tabindex')) { el.removeAttribute('tabindex'); el.removeAttribute('aria-hidden'); } }
      else if (!el.hasAttribute('tabindex')) { el.setAttribute('tabindex', '-1'); el.setAttribute('aria-hidden', 'true'); }
      var n = (ph.side === 'trainee' && t[0] === 'chat') ? S.unreadByTrainee : 0, b = el.querySelector('.k-tabbadge');
      if (n && !b) el.querySelector('.ico').insertAdjacentHTML('beforeend', '<i class="k-tabbadge">' + n + '</i>');
      else if (n && b) b.textContent = n;
      else if (!n && b) b.remove();
    });
    ph.nav.classList.toggle('is-open', !!ph.navOpen);
    var fab = fabSpec(ph), el = ph.navwrap.querySelector('.dp-fab:not(.is-gone)');
    if (fab) {
      if (!el) {
        ph.navwrap.insertAdjacentHTML('beforeend', '<button class="dp-fab ' + fab.cls + ' is-new" data-act="' + fab.act + '" aria-label="' + fab.label + '" title="' + fab.label + '">' + icon(fab.icon, 'bi') + '</button>');
        var nel = ph.navwrap.lastElementChild; requestAnimationFrame(function () { requestAnimationFrame(function () { nel.classList.remove('is-new'); }); });
      } else {
        el.className = 'dp-fab ' + fab.cls; el.setAttribute('data-act', fab.act); el.setAttribute('aria-label', fab.label); el.setAttribute('title', fab.label);
        var use = el.querySelector('use'); if (use && use.getAttribute('href') !== glyph(fab.icon)) use.setAttribute('href', glyph(fab.icon));
      }
    } else if (el) { el.classList.add('is-gone'); el.removeAttribute('data-act'); setTimeout(function () { el.remove(); }, 280); }
    ph.navwrap.classList.toggle('is-open', !!ph.navOpen);
    ph.navwrap.classList.toggle('is-hidden', (ph.side === 'trainee' && ph.screen === 'chat' && !!ph.typing) || ph.screen === 'workout' || ph.screen === 'thread' || ph.screen === 'profile' || B.is(ph.screen));
    fitNav(ph);
    flipEnd(before);                                                    // בסוף — אחרי שהפריסה הסופית כבר ידועה
  }
  // רינדור בלי מעברים (לידה, והחלפת הצד באמצע הסיבוב) — המצב החדש מופיע כבר במקומו, בלי שהגלולה תזחל בזמן שהטלפון מסתובב
  function quiet(ph, fn) {
    ph.root.classList.add('no-anim'); fn(); void ph.root.offsetWidth;
    var free = function () { ph.root.classList.remove('no-anim'); };
    clearTimeout(ph.animT); ph.animT = setTimeout(free, 250);                       // רשת ביטחון: rAF מווסת בלשונית ברקע
    requestAnimationFrame(function () { requestAnimationFrame(function () { clearTimeout(ph.animT); free(); }); });
  }
  function toast(ph, t) {
    ph.toast.textContent = t; ph.toast.classList.add('show');
    clearTimeout(ph.toastT); ph.toastT = setTimeout(function () { ph.toast.classList.remove('show'); }, 2000);
  }
  // רוחב הטאב הפעיל נמצא באמצע מעבר ברגע המדידה, אז מודדים שיבוט סמוי של הבר שכבר יושב במצב היעד.
  // הגאומטריה תלויה רק בצד ובטאב הפעיל — פתיחת הבר לא משנה אותה — ולכן מדידה זהה לא נעשית פעמיים.
  function fitNav(ph, force) {
    var on0 = ph.nav.querySelector('.dp-tab.is-on');
    var key = ph.side + '|' + (on0 ? on0.getAttribute('data-act') : '-') + '|' + ph.nav.offsetWidth;
    if (!force && ph._navKey === key) return;
    ph._navKey = key;
    var nav = ph.nav, c = nav.cloneNode(true);
    c.classList.add('measure'); c.removeAttribute('role');
    ph.navwrap.appendChild(c);
    var on = c.querySelector('.dp-tab.is-on'), navW = c.offsetWidth, pad = 5;
    if (on && navW && on.offsetWidth) {
      var tW = on.offsetWidth, tL = on.offsetParent === c ? on.offsetLeft + c.clientLeft : on.offsetLeft - c.offsetLeft;
      var left = Math.max(0, tL - pad), right = Math.max(0, navW - (tL + tW) - pad);
      nav.style.setProperty('--clip', 'inset(0 ' + right.toFixed(1) + 'px 0 ' + left.toFixed(1) + 'px round 24px)');
      nav.style.setProperty('--shift', 'translateX(' + (navW / 2 - (tL + tW / 2)).toFixed(1) + 'px)');
      ph.navwrap.style.setProperty('--fabx', ((navW - (tW + 2 * pad)) / 2).toFixed(1) + 'px');
    }
    c.remove();
  }

  /* ── "התחל אימון": אותה ספירה לאחור כמו באפליקציה (הבעלים, 27/10: "שתיהיה את האנימציה שיש כשמתחילים את
     האימון באפליקציה"). הערכים — של הסרטון שהאפליקציה בנויה ממנו: פס בצבע המתאמן נולד בצורת הכפתור, נוטה
     באלכסון ונפתח על כל המסך; משקולת; 3, 2, 1 שנוחתים בחבטה; שם האימון; והצבע נחתך באותו אלכסון ושני
     החצאים עפים — מתחת מסך האימון. נגיעה אחרי 400ms מדלגת לחשיפה. בהפחתת תנועה — ישר למסך האימון ── */
  var CD_T = 5400, CD_ANG = -18, CD_IMPACTS = [1300, 2300, 3300], CD_NAME = 4300, CD_REVEAL = 4950, CD_END = 5370, CD_COVERED = 520;
  function countdown(ph, btn) {
    var scr = ph.root.querySelector('.dp-screen');
    if (!scr || !scr.animate || reduceMotion || ph.counting) return false;
    ph.counting = true;
    var W = scr.clientWidth, H = scr.clientHeight, k = W / 360, sr = scr.getBoundingClientRect();
    var br = btn && btn.getBoundingClientRect && btn.getBoundingClientRect();
    if (!br || !br.width) br = { left: sr.left + W * 0.08, top: sr.top + H * 0.3, width: W * 0.84, height: 42 * k };
    var bx = br.left - sr.left + br.width / 2, by = br.top - sr.top, bh = br.height, bw = br.width;
    var parts = esc((S.wo.list[S.woI] || { name: 'אימון' }).name).split(' – ');
    var o = document.createElement('div');
    o.className = 'dp-cd'; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = '<div class="cd-band"></div><div class="cd-half a"></div><div class="cd-half b"></div><div class="cd-shake">' +
      '<div class="cd-ghost">3</div><div class="cd-ghost">2</div><div class="cd-ghost">1</div><div class="cd-streak"></div><div class="cd-streak"></div>' +
      '<div class="cd-dumb">' + icon('fitness') + '</div><div class="cd-n">3</div><div class="cd-n">2</div><div class="cd-n">1</div>' +
      '<div class="cd-name"><b>' + parts[0] + '</b><span>' + (parts[1] ? parts[1] + ' · ' : '') + S.exercises.length + ' תרגילים</span></div></div>';
    scr.appendChild(o);
    var q = function (s) { return o.querySelector(s); }, qa = function (s) { return o.querySelectorAll(s); };
    // הפס: בגובה הכפתור ובמרכזו, ארוך פי שלושה מהמסך, ומתחיל מכווץ לרוחב הכפתור
    var band = q('.cd-band'), bandW = W * 3, sy = 2.2 * Math.sqrt(W * W + H * H) / bh;
    band.style.cssText = 'left:' + (bx - bandW / 2) + 'px;top:' + by + 'px;width:' + bandW + 'px;height:' + bh + 'px;border-radius:' + (bh / 2) + 'px';
    // שני החצאים: קו החיתוך עובר במרכז המסך (קצת מתחתיו, כמו בסרטון) באותה זווית
    var m = 40 * k, t = Math.tan(-CD_ANG * Math.PI / 180), hc = H * 0.524, yl = hc + (W / 2 + m) * t + m, yr = hc - (W / 2 + m) * t + m, X = W + 2 * m, Y = H + 2 * m, seam = 3 * k;
    qa('.cd-half').forEach(function (h) { h.style.inset = (-m) + 'px'; });
    q('.cd-half.a').style.clipPath = 'polygon(0 0,' + X + 'px 0,' + X + 'px ' + yr + 'px,0 ' + yl + 'px)';
    q('.cd-half.b').style.clipPath = 'polygon(0 ' + (yl - seam) + 'px,' + X + 'px ' + (yr - seam) + 'px,' + X + 'px ' + Y + 'px,0 ' + Y + 'px)';
    qa('.cd-streak')[0].style.top = (H * 250 / 724) + 'px';
    qa('.cd-streak')[1].style.top = (H * 470 / 724) + 'px';
    q('.cd-name').style.top = (H * 300 / 724) + 'px';

    var out = 'cubic-bezier(.16,1,.3,1)', hit = 'cubic-bezier(.55,0,1,.45)', away = 'cubic-bezier(.7,0,.84,0)';
    var K = function (f) { return f.map(function (x) { var r = { offset: Math.min(1, Math.max(0, x[0] / CD_T)) }; for (var key in x[1]) r[key] = x[1][key]; return r; }); };
    var anims = [], run = function (el, frames) { anims.push(el.animate(K(frames), { duration: CD_T, fill: 'both', easing: 'linear' })); };
    var px = function (v) { return (v * k).toFixed(1) + 'px'; };
    var sx0 = bw / bandW, rot = 'rotate(' + CD_ANG + 'deg) ';
    run(band, [[0, { opacity: 0, transform: 'rotate(0deg) scale(' + sx0 + ',1)' }], [99, { opacity: 0, transform: 'rotate(0deg) scale(' + sx0 + ',1)' }],
      [100, { opacity: 1, transform: 'rotate(0deg) scale(' + sx0 + ',1)', easing: out }], [240, { opacity: 1, transform: rot + 'scale(1,1.4)', easing: 'cubic-bezier(.5,0,.2,1)' }],
      [CD_COVERED, { opacity: 1, transform: rot + 'scale(1,' + sy + ')' }], [540, { opacity: 0, transform: rot + 'scale(1,' + sy + ')' }], [CD_T, { opacity: 0, transform: rot + 'scale(1,' + sy + ')' }]]);
    var half = function (el, dx, dy) {
      run(el, [[0, { opacity: 0, transform: 'translate(0,0)' }], [CD_COVERED - 1, { opacity: 0, transform: 'translate(0,0)' }], [CD_COVERED, { opacity: 1, transform: 'translate(0,0)' }],
        [CD_REVEAL, { opacity: 1, transform: 'translate(0,0)', easing: away }], [CD_END, { opacity: 1, transform: 'translate(' + px(dx) + ',' + px(dy) + ')' }], [CD_T, { opacity: 1, transform: 'translate(' + px(dx) + ',' + px(dy) + ')' }]]);
    };
    half(q('.cd-half.a'), -150, -470); half(q('.cd-half.b'), 150, 470);
    run(q('.cd-dumb'), [[0, { opacity: 0, transform: 'rotate(-35deg) scale(.3)' }], [560, { opacity: 0, transform: 'rotate(-35deg) scale(.3)', easing: out }],
      [700, { opacity: 1, transform: 'rotate(4deg) scale(1.15)' }], [790, { opacity: 1, transform: 'rotate(0deg) scale(1)' }],
      [1080, { opacity: 1, transform: 'rotate(0deg) scale(1.04)', easing: hit }], [1160, { opacity: 0, transform: 'rotate(0deg) scale(1.04,0)' }], [CD_T, { opacity: 0, transform: 'rotate(0deg) scale(1.04,0)' }]]);
    qa('.cd-n').forEach(function (n, i) {
      var s = CD_IMPACTS[i] - 130;
      run(n, [[0, { opacity: 0, transform: 'scale(3)' }], [s, { opacity: 0, transform: 'scale(3)', easing: hit }], [s + 40, { opacity: 1, transform: 'scale(2.3)', easing: hit }],
        [s + 130, { opacity: 1, transform: 'scale(1.1,.88)', easing: out }], [s + 210, { opacity: 1, transform: 'scale(.97,1.03)', easing: out }], [s + 280, { opacity: 1, transform: 'scale(1)' }],
        [s + 920, { opacity: 1, transform: 'scale(1.06)', easing: hit }], [s + 1000, { opacity: 0, transform: 'scale(.86)' }], [CD_T, { opacity: 0, transform: 'scale(.86)' }]]);
    });
    qa('.cd-ghost').forEach(function (g, i) {
      var s = CD_IMPACTS[i] - 60;
      run(g, [[0, { opacity: 0, transform: 'translateX(' + px(-30) + ') scale(1.15)' }], [s, { opacity: 0, transform: 'translateX(' + px(-30) + ') scale(1.15)', easing: out }],
        [s + 160, { opacity: 0.2, transform: 'translateX(0px) scale(1)' }], [s + 900, { opacity: 0.2, transform: 'translateX(' + px(24) + ') scale(1)', easing: hit }],
        [s + 970, { opacity: 0, transform: 'translateX(' + px(30) + ') scale(1)' }], [CD_T, { opacity: 0, transform: 'translateX(' + px(30) + ') scale(1)' }]]);
    });
    [-300, -260].forEach(function (base, i) {
      var f = [[0, { opacity: 0, transform: rot + 'translateX(' + px(420) + ')' }]];
      CD_IMPACTS.concat([CD_NAME]).forEach(function (tt) {
        f.push([tt - 1, { opacity: 0, transform: rot + 'translateX(' + px(420) + ')' }]);
        f.push([tt, { opacity: 0.55, transform: rot + 'translateX(' + px(420) + ')', easing: out }]);
        f.push([tt + 260, { opacity: 0, transform: rot + 'translateX(' + px(base) + ')' }]);
      });
      f.push([CD_T, { opacity: 0, transform: rot + 'translateX(' + px(base) + ')' }]);
      run(qa('.cd-streak')[i], f);
    });
    var shake = [[0, { transform: 'translate(0,0)' }]];
    CD_IMPACTS.map(function (tt) { return [tt, 1]; }).concat([[CD_NAME, 2]]).forEach(function (x) {
      var tt = x[0], a = x[1];
      shake.push([tt - 1, { transform: 'translate(0,0)' }]);
      shake.push([tt + 30, { transform: 'translate(' + px(7 * a) + ',' + px(-4 * a) + ')' }]);
      shake.push([tt + 65, { transform: 'translate(' + px(-5 * a) + ',' + px(3 * a) + ')' }]);
      shake.push([tt + 100, { transform: 'translate(' + px(3 * a) + ',' + px(-2 * a) + ')' }]);
      shake.push([tt + 135, { transform: 'translate(' + px(-1 * a) + ',' + px(1 * a) + ')' }]);
      shake.push([tt + 170, { transform: 'translate(0,0)' }]);
    });
    shake.push([CD_T, { transform: 'translate(0,0)' }]);
    run(q('.cd-shake'), shake);
    run(q('.cd-name b'), [[0, { opacity: 0, transform: 'scale(2)' }], [CD_NAME - 130, { opacity: 0, transform: 'scale(2)', easing: hit }], [CD_NAME - 90, { opacity: 1, transform: 'scale(1.6)', easing: hit }],
      [CD_NAME, { opacity: 1, transform: 'scale(1.06,.92)', easing: out }], [CD_NAME + 100, { opacity: 1, transform: 'scale(1)' }], [CD_T, { opacity: 1, transform: 'scale(1)' }]]);
    run(q('.cd-name span'), [[0, { opacity: 0, transform: 'translateX(' + px(-70) + ')' }], [CD_NAME + 30, { opacity: 0, transform: 'translateX(' + px(-70) + ')', easing: out }],
      [CD_NAME + 260, { opacity: 0.9, transform: 'translateX(0px)' }], [CD_T, { opacity: 0.9, transform: 'translateX(0px)' }]]);
    run(q('.cd-name'), [[0, { transform: 'translate(0,0)' }], [CD_REVEAL, { transform: 'translate(0,0)', easing: away }], [CD_END, { transform: 'translate(' + px(-150) + ',' + px(-470) + ')' }], [CD_T, { transform: 'translate(' + px(-150) + ',' + px(-470) + ')' }]]);

    // מתחת לצבע, כשהוא כבר מכסה הכל: מסך האימון
    var arrived = false, arrive = function () { if (arrived) return; arrived = true; act(ph, 'go:workout'); };
    var arriveT = setTimeout(arrive, CD_COVERED);
    var done = false, finish = function () { if (done) return; done = true; clearTimeout(arriveT); clearTimeout(safety); arrive(); o.remove(); ph.counting = false; ph.cdStop = null; };
    var safety = setTimeout(finish, CD_T + 400);
    anims[0].finished.then(finish, finish);
    var t0 = performance.now();
    o.addEventListener('click', function (e) {
      e.stopPropagation();
      if (performance.now() - t0 < 400) return;                        // החצי השני של לחיצה כפולה על הכפתור
      arrive();
      anims.forEach(function (an) { if (an.currentTime < CD_REVEAL) an.currentTime = CD_REVEAL; });
    });
    // סיבוב הטלפון או איפוס באמצע: הספירה נעלמת בלי לעבור למסך האימון
    ph.cdStop = function () { done = true; clearTimeout(arriveT); clearTimeout(safety); anims.forEach(function (an) { an.cancel(); }); o.remove(); ph.counting = false; ph.cdStop = null; };
    return true;
  }

  /* ── פעולות ───────────────────────────────────────────────────────── */
  function act(ph, a, sure) {
    var p = a.split(':');
    if (ph.eatNow) { if (a === 'eatnext') return; ph.eatNow(); }          // לחיצה אחרת באמצע הסימון: קודם הארוחה מסומנת
    WHO = ph.side === 'trainer' ? ph.client || 'daniel' : 'daniel';
    if (p[0] === 'start') { startAll(ph); return; }
    if (p[0] === 'flip' && ph.cdStop) ph.cdStop();
    if (p[0] === 'flip' && ph.finStop) ph.finStop();
    if (p[0] === 'reset') phones.forEach(function (x) { if (x.cdStop) x.cdStop(); if (x.finStop) x.finStop(); });
    if (p[0] === 'go' && p[1] === 'workout' && !ph.counting) S.woI = p[2] !== undefined ? +p[2] : Math.max(0, nextWo());
    // "התחל אימון" מהמסכים של המתאמן: קודם הספירה לאחור, והיא עוברת למסך האימון כשהצבע מכסה הכל
    if (p[0] === 'go' && p[1] === 'workout' && ph.side === 'trainee' && !ph.counting && ph.screen !== 'workout' && countdown(ph, ph.lastBtn)) return;
    if (p[0] === 'b') B.act(ph, p);
    else if (p[0] === 'd') D.act(ph, p);
    else if (p[0] === 'nt') { var to = L.act(ph, p); if (to) { act(ph, to); return; } }
    else if (p[0] === 'go') {
      if (ph.screen !== p[1]) ph.find = '';
      ph.screen = p[1]; ph.scrollTop = 0; ph.navOpen = !!ph.keepOpen; ph.catOpen = false;
      if (p[1] === 'workout') { S.woAt = Date.now() + (ph.counting ? CD_REVEAL - CD_COVERED : 0); S.woOn = {}; }     // השעון מתחיל כשהמסך נחשף
      if (ph.side === 'trainer' && (p[1] === 'profile' || p[1] === 'thread')) {
        var to = (p[1] === 'profile' ? p[3] : p[2]) || 'daniel';
        if (to !== WHO) { ph.profileTab = null; ph.presetIdx = 0; }
        ph.client = WHO = to; ph.dStack = null; ph.sheetKind = null;
      }
      if (p[1] === 'profile' && p[2]) ph.profileTab = p[2];
      if (p[1] === 'clients' && p[2]) ph.clientsNeeds = p[2] === 'needs';
      if (p[1] === 'thread') cs().unread = 0;
      if (ph.side === 'trainee' && p[1] === 'chat') S.unreadByTrainee = 0;
    }
    else if (p[0] === 'tab') { if (!ph.navOpen && !reduceMotion) { ph.navOpen = true; render(ph); return; } ph.navOpen = false; if (ph.side === 'trainee' && p[1] === 'chat') ph.typing = false; act(ph, 'go:' + p[1]); return; }
    else if (p[0] === 'flip') { flip(ph); return; }
    else if (p[0] === 'send') {
      var isTrainer = p[1] === 'trainer';
      var pre = isTrainer ? presetsOf(WHO) : traineePresets, txt = pre[ph.presetIdx % pre.length], P = cs(); ph.presetIdx++; P.chatAt = S.sent = (S.sent || 0) + 1;
      P.chat.push({ from: isTrainer ? 'trainer' : 'trainee', text: txt, time: now() });
      if (!isTrainer) { S.unread++; L.message('trainer', 'דניאל כהן', txt, 'go:thread'); } else if (WHO === 'daniel') { S.unreadByTrainee++; L.message('trainee', 'יואב', txt, 'go:chat'); }
      ph.scrollTop = 9999;
    }
    else if (p[0] === 'eat') { S.meals[+p[1]].eaten = true; S.meals[+p[1]].at = now(); ph.split = true; }
    else if (p[0] === 'uneat') { S.meals[+p[1]].eaten = false; }
    else if (p[0] === 'eatnext') { if (!reduceMotion && !sure && M.eat(ph, ph.lastBtn, icon, function () { act(ph, 'eatnext', true); })) return; var nm = nextMeal(); if (nm) { nm.eaten = true; nm.at = now(); ph.split = true; } }
    else if (p[0] === 'uneatlast') { var le = lastEaten(); if (le) le.eaten = false; }
    else if (p[0] === 'choose') { var gg = S.meals[+p[1]].groups[+p[2]]; gg.pick = gg.pick === +p[3] ? undefined : +p[3]; }
    else if (p[0] === 'xm') { ph.openMeal = ph.openMeal === +p[1] ? -1 : +p[1]; }
    else if (p[0] === 'xw') { ph.openWo = ph.openWo === +p[1] ? -1 : +p[1]; }
    else if (p[0] === 'xp') { if (p[1] === 'wo') ph.openPwo = !ph.openPwo; else if (p[1] === 'me') ph.openMe = !ph.openMe; else ph.hint = 'לשונית התזונה נשארת פתוחה בהדגמה'; }
    else if (p[0] === 'cfilter') { ph.clientsNeeds = ph.clientsNeeds === false; ph.scrollTop = 0; }
    else if (p[0] === 'htile') { ph.homeTile = p[1]; }                                   // מסך הבית של המאמן: איזה מונה פתוח
    else if (p[0] === 'ttile') { ph.tTile = p[1]; if (ph.screen !== 'today') { ph.screen = 'today'; ph.scrollTop = 0; } }   // ושל המתאמן
    else if (p[0] === 'cseg') { ph.clientsNeeds = p[1] === 'needs'; ph.scrollTop = 0; }
    else if (p[0] === 'chatseg') { ph.chatSeg = p[1]; }
    else if (p[0] === 'mseg') { ph.reqFilter = p[1]; }
    else if (p[0] === 'payseg') { ph.paySeg = p[1]; ph.payCat = 'month'; ph.scrollTop = 0; }
    else if (p[0] === 'set') { var e = S.exercises[+p[1]]; e.w = (e.w === e.prev || e.w === null) ? (e.prev ? e.prev + 2.5 : e.mode === 'time' ? 0 : 20) : e.prev || null; ph.focusEx = +p[1]; var ww = S.wo.list[S.woI]; L.marked(p[1], S.exercises.length, ww && S.len[ww.id] && D.last(S.len[ww.id]).kg); }
    else if (p[0] === 'wmark') { var wx = S.exercises[+p[1]], wl = S.wo.list[S.woI]; if (wx.w === null && wx.prev) wx.w = wx.prev; if (S.woOn && S.woOn[p[1]]) delete S.woOn[p[1]]; else L.marked(p[1], S.exercises.length, wl && S.len[wl.id] && D.last(S.len[wl.id]).kg); }
    else if (p[0] === 'find') { ph.find = ph.find ? '' : ph.findName; }
    else if (p[0] === 'finish') {
      var fw = S.wo.list[S.woI]; S.workoutDone = true; ph.screen = 'workouts'; ph.scrollTop = 0;
      if (fw) {
        var mins = L.minutes(), left = S.wo.list.filter(function (w) { return !w.done; }).length, got = L.factsOf(S.exercises, function (e) { return e.prev; }, mins), wk = null;
        if (!fw.done && left === 1) {
          var tot = S.wo.list.length, sum = S.wo.list.reduce(function (a, w) { return a + (w === fw ? mins : S.len[w.id] ? D.last(S.len[w.id]).kg : 0); }, 0);
          wk = [['fitness', 'אימונים השבוע', function (x) { return Math.round(tot * x) + '/' + tot; }], ['timer', 'דקות אימון השבוע', function (x) { return Math.round(sum * x); }]];
        }
        fw.done = true; D.finished(fw); renderAll(); L.finish(ph, { name: fw.name, facts: got, week: wk });
      }
    }
    else if (p[0] === 'rg') { ph.rg = p[1]; }
    else if (p[0] === 'aerosave') { if (S.aerobic < S.wo.aer.times) { S.aerobic++; S.aerLog.push(now()); } ph.sheetKind = null; }
    else if (p[0] === 'aerundo') { S.aerobic = Math.max(0, S.aerobic - 1); S.aerLog.pop(); }
    else if (p[0] === 'weight') { ph.sheetKind = 'weight'; ph.saved = false; ph.navOpen = false; }
    else if (p[0] === 'weightsave') { S.weightLogged = true; S.weight = 76.5; ph.saved = true; scheduleClose(ph, 3200); }
    else if (p[0] === 'requestsend') {
      S.chat.forEach(function (x) { if (x.req && !x.end) x.end = coStatus('rq-daniel', 'trainee'); });       // בקשה קודמת שכבר נענתה נשארת בצ'אט כמו שנסגרה
      restore('rq-daniel'); S.co['rq-daniel'] = 'wait'; delete S.off['rq-daniel']; delete S.sync['rq-daniel']; S.ev['rq-daniel'] = []; S.coAt['rq-daniel'] = now();
      S.chat.push({ from: 'trainee', req: 'daniel', time: now() }); S.unread++; S.chatAt = S.sent = (S.sent || 0) + 1; L.tell('trainer', 'asked', 'דניאל כהן', MEETINGS['rq-daniel']);
      ph.saved = true; scheduleClose(ph, 3400);
    }
    else if (p[0] === 'pulse') { ph.pulse = true; ph.scrollTop = 0; }
    else if (p[0] === 'approve' || p[0] === 'cook') { settle(p[1] || 'prop', 'ok', 'trainee'); ph.hint = 'הפגישה אושרה ✓'; }
    else if (p[0] === 'cono') { settle(p[1], 'no', 'trainee'); ph.hint = 'ההצעה נדחתה'; }
    else if (p[0] === 'cogone') { settle(p[1], 'gone', 'trainee'); ph.hint = 'הבקשה בוטלה'; }
    else if (p[0] === 'altsend') { var am = MEETINGS[p[1]]; place(p[1], am.off + 2, '12:00'); settle(p[1], 'alt', ph.side); ph.sheetKind = null; ph.hint = 'הצעת הפגישה נשלחה ✓'; }
    else if (p[0] === 'newmeet') {
      var nk = 'nw-' + p[1], np = pOf(p[1]); S.co[nk] = 'wait'; S.coAt[nk] = now(); ph.sheetKind = null; ph.hint = 'הצעת הפגישה נשלחה ל' + client(p[1]).name.split(' ')[0];
      if (isFull(p[1])) { np.chat.push({ from: 'trainer', co: nk, time: now() }); np.chatAt = S.sent = (S.sent || 0) + 1; }
      if (p[1] === 'daniel') { S.unreadByTrainee++; L.tell('trainee', 'proposed', 'יואב', MEETINGS[nk]); }
      if (ph.screen === 'meetings') { ph.meetCat = 'requests'; ph.reqFilter = 'mine'; ph.scrollTop = 0; }
    }
    else if (p[0] === 'mcancel') { S.off[p[1]] = 1; if (S.attendance === p[1]) S.attendance = null; if (MEETINGS[p[1]].cl === 'daniel') L.tell('trainee', 'cancelled', 'יואב', MEETINGS[p[1]]); ph.sheetKind = null; ph.hint = 'הפגישה בוטלה'; }
    else if (p[0] === 'addclient') { S.added = true; ph.sheetKind = null; ph.screen = 'clients'; ph.clientsNeeds = false; ph.scrollTop = 9999; ph.hint = 'נועה נוספה'; }
    else if (p[0] === 'confirm') { S.attendance = upcoming('daniel')[0]; }
    else if (p[0] === 'unconfirm') { S.attendance = null; }
    else if (p[0] === 'calsync') { S.sync[p[1]] = 1; }
    else if (p[0] === 'reqok') { settle(coKey(p[1]), 'ok', 'trainer'); ph.sheetKind = null; ph.hint = 'הפגישה אושרה ✓'; }
    else if (p[0] === 'reqno') { settle(coKey(p[1]), 'no', 'trainer'); ph.sheetKind = null; ph.hint = 'הפגישה נדחתה ✓'; }
    else if (p[0] === 'paysave') { cs().paid = true; ph.sheetKind = null; ph.hint = 'התשלום נרשם'; }
    else if (p[0] === 'sheet') { ph.sheetKind = p[1]; ph.sheetArg = p[2]; ph.saved = false; ph.navOpen = false; }
    else if (p[0] === 'sheetdone') { ph.sheetKind = null; ph.hint = p.slice(1).join(':'); }
    else if (p[0] === 'sheetclose') { ph.sheetKind = null; }
    else if (p[0] === 'typing') { ph.typing = true; ph.navOpen = false; ph.scrollTop = 9999; }
    else if (p[0] === 'typingoff') { ph.typing = false; }
    else if (p[0] === 'ptab') { ph.profileTab = p[1]; var big = ph.stage.querySelector('.y-join'); if (big) ph.scrollTop = Math.min(ph.stage.scrollTop, Math.max(0, big.offsetTop + big.offsetHeight - 46)); }
    else if (p[0] === 'mcat' || p[0] === 'pcat' || p[0] === 'ncat') {
      var key2 = p[0] === 'mcat' ? 'meetCat' : p[0] === 'pcat' ? 'payCat' : 'tMeetCat';
      if (p[0] === 'mcat' && ph.screen !== 'meetings') { ph.screen = 'meetings'; ph.meetCat = p[1]; ph.navOpen = false; ph.scrollTop = 0; }
      else { ph[key2] = p[1]; ph.catOpen = !!ph.keepOpen; ph.scrollTop = 0; }
    }
    else if (p[0] === 'mfilter') { ph.reqFilter = (ph.reqFilter || 'trainees') === 'trainees' ? 'mine' : 'trainees'; }
    else if (p[0] === 'car') { ph.carousel = p[1]; }
    else if (/^var_/.test(p[0])) { var list = PANES[p[0].slice(4)]; ph[p[0]] = Math.max(0, Math.min(list.length - 1, +p[1])); }
    else if (p[0] === 'reset') { S = initial(); S.meals[0].eaten = true; S.meals[0].at = '08:12'; Object.keys(MEETINGS).forEach(restore); seedNotes(); phones.forEach(function (x) { B.clear(x); D.clear(x); x.client = null; x.profileTab = null; x.screen = x.side === 'trainer' ? 'home' : 'today'; x.navOpen = false; x.sheetKind = null; x.typing = false; x.split = false; x.presetIdx = 0; x.scrollTop = 0; x.catOpen = false; x.openMeal = -1; x.openWo = -1; x.openPwo = false; x.openMe = false; x.clientsNeeds = false; x.carousel = 'weight'; x.var_measures = 0; x.var_strength = 0; x.homeTile = null; x.tTile = null; x.chatSeg = null; x.paySeg = null; x.reqFilter = null; x.meetCat = x.tMeetCat = x.rg = x.wR = x.ntBack = x.ntFrom = null; }); }
    renderAll();
  }
  // החלקה עוברת דף ולא נוגעת במצב של הסרגל או הקפסולה: פתוח נשאר פתוח, סגור נשאר סגור
  function swipeTo(ph, a) {
    var tab = /^tab:/.test(a), cat = /^[mpn]cat:/.test(a);
    ph.keepOpen = tab ? ph.navOpen : cat && ph.catOpen;
    if (cat) ph.catOpen = true;                                        // אחרת הלחיצה הראשונה רק פותחת
    if (a === 'tab:chat' && ph.side === 'trainee') ph.typing = false;
    act(ph, tab ? 'go:' + a.slice(4) : a); ph.keepOpen = false;
  }
  function scheduleClose(ph, ms) { clearTimeout(ph.closeT); ph.closeT = setTimeout(function () { if (ph.saved) { ph.sheetKind = null; ph.saved = false; renderAll(); } }, reduceMotion ? 1200 : ms); }

  function flip(ph) {
    if (ph.turning) return;
    if (!ph.started) startAll(ph);   // סיבוב = גם התחלה, בשני הטלפונים
    var wrap = ph.root.parentNode;
    var to = ph.side === 'trainer' ? 'trainee' : 'trainer';
    var swap = function () { quiet(ph, function () { ph.side = to; B.clear(ph); D.clear(ph); ph.screen = to === 'trainer' ? 'home' : S.fresh || 'today'; S.fresh = null; ph.navOpen = false; ph.sheetKind = null; ph.typing = false; ph.scrollTop = 0; ph.catOpen = false; render(ph); }); };
    if (reduceMotion) { swap(); return; }
    ph.turning = true;
    wrap.classList.add('is-flipping');
    var arrow = wrap.querySelector('.flip-btn svg');
    if (arrow) { ph.spins = (ph.spins || 0) + 360; arrow.style.transform = 'rotate(' + ph.spins + 'deg)'; }
    ph.root.classList.add('is-turning');
    // ההחלפה נקשרת לשעון האנימציה, לא ל-setTimeout: אם פריים נופל, currentTime עדיין מספר את הזווית האמיתית
    var spin = ph.root.getAnimations().filter(function (a) { return a.animationName === 'dp-spin'; })[0];
    var swapped = false;
    var done = function () { ph.root.classList.remove('is-turning'); wrap.classList.remove('is-flipping'); ph.turning = false; };
    if (!spin) { setTimeout(function () { if (!swapped) { swapped = true; swap(); } }, 475); setTimeout(done, 960); return; }
    var watch = function () {
      if (swapped) return;
      if (spin.playState === 'finished' || spin.currentTime >= 470) { swapped = true; swap(); return; }
      requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
    spin.finished.then(function () { if (!swapped) { swapped = true; swap(); } done(); }, function () { if (!swapped) { swapped = true; swap(); } done(); });
  }

  // ── הגוף בתלת-ממד (27/10 לילה): חלקים שטוחים, כל אחד במקום האמיתי שלו באותו מודל שממנו רונדרו התמונות ──
  // טבעת של רצועות צרות סביב קו המתאר (בפינות — הרבה רצועות), כל אחת צבועה ברינדור של הדופן שלה; אי המצלמה —
  // תמונת הגב שוב, מורמת, עם קיר סביבו; העדשות — מטבעות מוערמים; הלחצנים — קופסאות קטנות שבולטות מהדפנות.
  // px של .dp (300 × 628 = 78 × 163.4 מ"מ). z: הזכוכית מקדימה ב-2.4, הגב ב-‎-32.85, ראש האי ב-‎-39.77
  var BD = { w: 300, h: 628, r: 71, zf: 2.4, zb: -33.45, back: 32.85, plat: 39.77 };
  function n2(v) { return Math.round(v * 100) / 100; }
  // פינה של סופר-אליפסה (n = 4) מזווית t0 ל-t1: צפופה, ואז k צעדים באורך שווה; הקצוות בדיוק על הדפנות הישרות
  function cornerPts(cx, cy, r, sx, sy, t0, t1, a, b, k) {
    var pts = [], L = [0], i, j = 1, out = [a];
    for (i = 0; i <= 96; i++) { var t = (t0 + (t1 - t0) * i / 96) * Math.PI / 180; pts.push([cx + sx * r * Math.sqrt(Math.max(Math.cos(t), 0)), cy + sy * r * Math.sqrt(Math.max(Math.sin(t), 0))]); }
    pts[0] = a; pts[96] = b;
    for (i = 1; i <= 96; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    for (i = 1; i < k; i++) {
      var s = L[96] * i / k; while (L[j] < s) j++;
      var f = (s - L[j - 1]) / (L[j] - L[j - 1]);
      out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f]);
    }
    out.push(b); return out;
  }
  function arcPts(cx, cy, r, a0, a1, k) { var out = []; for (var i = 0; i <= k; i++) { var t = (a0 + (a1 - a0) * i / k) * Math.PI / 180; out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } return out; }
  // חלק שטוח שעומד על קו המתאר מ-a ל-b (עם כיוון השעון = פונה החוצה), מ-z0 (קרוב לחזית) עד z1
  function piece(cls, a, b, z0, z1, style) {
    var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) + 2, d = z0 - z1;
    return '<i class="' + cls + '" style="left:' + n2((a[0] + b[0]) / 2 - len / 2) + 'px;top:' + n2((a[1] + b[1]) / 2 - d / 2) + 'px;width:' + n2(len) + 'px;height:' + n2(d) +
      'px;--th:' + n2(Math.atan2(dy, dx) * 180 / Math.PI) + 'deg;--zc:' + n2((z0 + z1) / 2) + 'px' + (style ? ';' + style : '') + '"></i>';
  }
  function body(back) {
    var w = BD.w, h = BD.h, r = BD.r, e = 30, s = '<i class="dp-core"></i>', i;   // לוח כהה בתוך הגוף: דרך תפר בין רצועות רואים אותו, לא את הרקע
    var T0 = 79.72, T1 = 10.28;   // זוויות הפינה 30px מכל דופן ישרה (cos t = (30/71)²) — עד שם הדופן הישרה סוטה פחות מ-0.6px
    var rim = function (pts, pr) { for (var j = 0; j < pts.length - 1; j++) s += piece('dp-rim', pts[j], pts[j + 1], BD.zf, BD.zb, 'background-image:url(assets/prof-' + pr[j < (pts.length - 1) / 2 ? 0 : 1] + '.webp?v=3)'); };
    s += piece('dp-rim dp-rim-t', [r - e, 0], [w - r + e, 0], BD.zf, BD.zb);
    rim(cornerPts(w - r, r, r, 1, -1, T0, T1, [w - r + e, 0], [w, r - e], 10), 'tr');
    s += piece('dp-rim dp-rim-r', [w, r - e], [w, h - r + e], BD.zf, BD.zb);
    rim(cornerPts(w - r, h - r, r, 1, 1, T1, T0, [w, h - r + e], [w - r + e, h], 10), 'rb');
    s += piece('dp-rim dp-rim-b', [w - r + e, h], [r - e, h], BD.zf, BD.zb);
    rim(cornerPts(r, h - r, r, -1, 1, T0, T1, [r - e, h], [0, h - r + e], 10), 'bl');
    s += piece('dp-rim dp-rim-l', [0, h - r + e], [0, r - e], BD.zf, BD.zb);
    rim(cornerPts(r, r, r, -1, -1, T1, T0, [0, r - e], [r - e, 0], 10), 'lt');
    // הלחצנים: בולטים 2.8px, ברוחב 10px סביב אמצע העובי (z ‎-11 עד ‎-21); הפנים שלהם — אותו רינדור של הדופן
    [[-1, 117, 144], [-1, 164, 206], [-1, 214, 256], [1, 181, 247]].forEach(function (k) {
      var x0 = k[0] < 0 ? 0 : w, x1 = x0 + k[0] * 2.8, yt = k[1], yb = k[2];
      var pos = k[0] < 0 ? -(h - r + e - yb) : -(yt - r + e);
      s += piece('dp-rim dp-key', k[0] < 0 ? [x1, yb] : [x1, yt], k[0] < 0 ? [x1, yt] : [x1, yb], -11, -21, 'background-image:url(assets/side-' + (k[0] < 0 ? 'l' : 'r') + '.webp?v=3);background-size:' + (h - 2 * (r - e)) + 'px 35.85px;background-position:' + n2(pos) + 'px -12.45px');
      var box = 'left:' + Math.min(x0, x1) + 'px;top:' + yt + 'px;height:' + (yb - yt) + 'px';
      s += '<i class="dp-keywall" style="' + box + ';--z:-11px"></i><i class="dp-keywall is-back" style="' + box + ';--z:-21px"></i>';
    });
    // אי המצלמה: מכוסה בתמונת הגב (מורמת ב-6.9px), קיר מסביב; בכיוון השעון במבט מלפנים
    var P = [[71, 14.6], [229, 14.6]]
      .concat(cornerPts(229, 71, 56.4, 1, -1, 90, 0, [229, 14.6], [285.4, 71], 8).slice(1))
      .concat(arcPts(263.4, 156.8, 22, 0, 90, 5))
      .concat(arcPts(36.6, 156.8, 22, 90, 180, 5))
      .concat(cornerPts(71, 71, 56.4, -1, -1, 0, 90, [14.6, 71], [71, 14.6], 8).slice(1));
    var clip = P.map(function (p) { return n2(BD.w - p[0] + 7) + 'px ' + n2(p[1] + 5) + 'px'; }).join(',');
    // מבט מאחור: מיכל מסובב 180°, ובתוכו קואורדינטות של הגב (+7/+5 שולי התמונה)
    var rear = '<div class="dp-rear" aria-hidden="true">' + back;
    // the plateau's side: thin stacked layers of the same outline (no strips: they cut the lenses behind them into slices)
    ['#161617', '#222224', '#2c2c2e', '#373739', '#454547', '#58585a'].forEach(function (c, k) { rear += '<i class="dp-platwall" style="clip-path:polygon(' + clip + ');background:' + c + ';--z:' + n2(BD.back + 0.6 + k * 1.05) + 'px"></i>'; });
    rear += '<i class="dp-plat" style="clip-path:polygon(' + clip + ')"></i>';
    // העדשות: גליל (12 רצועות) שבולט 5.2px מהאי, ומעליו העדשה עצמה מתוך תמונת הגב
    [[55, 55], [55, 128.8], [124.2, 91.9]].forEach(function (l) {
      var cx = l[0] + 7, cy = l[1] + 5, pos = 'left:' + n2(cx - 31) + 'px;top:' + n2(cy - 31) + 'px;';
      for (var k = 0; k < 5; k++) rear += '<i class="dp-lenswall" style="' + pos + '--z:' + n2(BD.plat + 0.4 + k * 1.05) + 'px"></i>';
      rear += '<i class="dp-lens" style="left:' + n2(cx - 31) + 'px;top:' + n2(cy - 31) + 'px;--z:' + n2(BD.plat + 5.2) + 'px;background-position:' + n2(31 - cx) + 'px ' + n2(31 - cy) + 'px"></i>';
    });
    return s + rear + '</div>';
  }
  function mount(root) {
    var ph = { root: root, side: root.getAttribute('data-side') || 'trainer', navOpen: false, presetIdx: 0, scrollTop: 0, openMeal: -1, openWo: -1, started: false };
    root.classList.add('is-idle'); root.parentNode.classList.add('is-idle');   // גם על העטיפה — כדי לא לסמוך על :has
    ph.screen = ph.side === 'trainer' ? 'home' : 'today';
    root.innerHTML = '<div class="dp-screen"><div class="dp-status"><span class="dp-clock">' + now() + '</span><span class="dp-status-icons">' + icon('signal') + icon('wifi') + icon('battery') + '</span></div>' +
      '<div class="dp-topbar"></div><div class="dp-stage"></div>' +
      '<button class="dp-more" type="button" hidden aria-label="להמשך המסך">' + icon('nav-down', 'bi') + '</button>' +
      '<div class="dp-navwrap"><div class="dp-nav" role="tablist"></div></div>' +
      '<div class="dp-toast" role="status" aria-live="polite"></div><div class="dp-sheet" hidden></div><div class="dp-sheen" aria-hidden="true"></div>' +
      '<div class="dp-cover"><span class="wm" dir="ltr">' + wordmark() + '</span><p>הדגמה חיה של חלק מהממשק</p><button class="dp-start" data-act="start">התחל הדגמה</button></div></div>' +
      '<i class="dp-face" aria-hidden="true"></i>' +   // המסגרת המרונדרת — מעל המסך, שקופה בחלון המסך
      body('<div class="dp-back"><svg viewBox="0 0 100 100"><defs><linearGradient id="dpEdge" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.75"/><stop offset="0.5" stop-color="#8b8a88" stop-opacity="0.5"/><stop offset="1" stop-color="#fff" stop-opacity="0.6"/></linearGradient></defs><path d="M47 9.61A40.5 40.5 0 0 0 47 90.39L47 73.31A23.5 23.5 0 0 1 47 26.69ZM53 9.61A40.5 40.5 0 0 1 53 90.39L53 73.31A23.5 23.5 0 0 0 53 26.69Z" fill="none" stroke="url(#dpEdge)" stroke-width="1.8" stroke-linejoin="round"/><path d="M47 9.61A40.5 40.5 0 0 0 47 90.39L47 73.31A23.5 23.5 0 0 1 47 26.69Z" fill="#F07C1A"/><path d="M53 9.61A40.5 40.5 0 0 1 53 90.39L53 73.31A23.5 23.5 0 0 0 53 26.69Z" fill="#12939D"/></svg><span class="brand">FIT<svg class="brand-o" viewBox="0 0 100 100"><path d="M47 9.61A40.5 40.5 0 0 0 47 90.39L47 73.31A23.5 23.5 0 0 1 47 26.69Z"/><path d="M53 9.61A40.5 40.5 0 0 1 53 90.39L53 73.31A23.5 23.5 0 0 0 53 26.69Z"/></svg>POLIS</span></div>');
    var ground = document.createElement('div'); ground.className = 'dp-ground'; ground.setAttribute('aria-hidden', 'true');
    root.parentNode.insertBefore(ground, root);
    var placeGround = function () { ground.style.top = (root.offsetTop + root.offsetHeight - 12) + 'px'; };
    placeGround(); window.addEventListener('resize', placeGround);
    ph.topbar = root.querySelector('.dp-topbar'); ph.stage = root.querySelector('.dp-stage'); ph.more = root.querySelector('.dp-more'); ph.nav = root.querySelector('.dp-nav'); ph.sheet = root.querySelector('.dp-sheet'); ph.navwrap = root.querySelector('.dp-navwrap'); ph.toast = root.querySelector('.dp-toast');
    // מסך מגע: כפתור גדול מתחת לטלפון, ליד כפתור המעבר, מגלגל את המסך שבפנים (הבעלים, 27/10: "תשים כפתור במובייל בשביל גלילה בתוך הטלפון")
    var flipB = root.parentNode.querySelector('.flip-btn');
    if (coarse && flipB) {
      var row = document.createElement('div'); row.className = 'dp-ctrls';
      flipB.parentNode.insertBefore(row, flipB); row.appendChild(flipB);
      var sb = document.createElement('button'); sb.type = 'button'; sb.className = 'scroll-btn'; sb.hidden = true;
      sb.innerHTML = icon('nav-down', 'bi') + '<span>גלילה במסך</span>';
      row.appendChild(sb); ph.more = sb;
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (ph.sheetKind && e.target.closest('.dp-sheet') && !e.target.closest('.k-form, .k-detsheet')) { ph.sheetKind = null; render(ph); return; }
      if ((ph.navOpen || ph.catOpen) && !e.target.closest('.dp-nav, .k-catbar')) { ph.navOpen = false; ph.catOpen = false; if (!b) { render(ph); return; } }
      if (!b || !root.contains(b) || b.disabled) return;
      e.preventDefault(); ph.lastBtn = b; act(ph, b.getAttribute('data-act'));
    });
    root.addEventListener('keydown', function (e) {                    // כרטיסים לחיצים (role=button) גם מהמקלדת
      if ((e.key === 'Enter' || e.key === ' ') && e.target.getAttribute && e.target.getAttribute('role') === 'button' && e.target.hasAttribute('data-act')) { e.preventDefault(); act(ph, e.target.getAttribute('data-act')); }
    });
    ph.stage.addEventListener('scroll', function () { ph.scrollTop = ph.stage.scrollTop; syncMore(ph); shorten(ph); }, { passive: true });
    if (ph.more) ph.more.addEventListener('click', function (e) {
      e.stopPropagation();
      var el = ph.stage, max = el.scrollHeight - el.clientHeight;
      el.scrollTo({ top: el.scrollTop > max - 24 ? 0 : Math.min(max, el.scrollTop + el.clientHeight * 0.72), behavior: reduceMotion ? 'auto' : 'smooth' });
    });
    B.wire(ph, renderAll);
    F.wire(ph, function (a) { swipeTo(ph, a); });
    window.FitPull.wire(ph);
    var wrap = root.parentNode;
    var fb = wrap.querySelector('.flip-btn'); if (fb) fb.addEventListener('click', function () { act(ph, 'flip'); });
    var rb = wrap.querySelector('.reset-btn'); if (rb) rb.addEventListener('click', function () { act(ph, 'reset'); });
    phones.push(ph);
    quiet(ph, function () { render(ph); });
  }
  // "התחל הדגמה": מסיר את מסך הפתיחה, ופותח את הבר לרגע כדי שיראו שהוא חי
  // ההדגמה מתחילה בשני הטלפונים יחד — הם צד אחד ושני של אותה מערכת, ומצב אחד משותף
  function startAll(ph) { phones.forEach(function (x) { if (x !== ph) start(x, true); }); start(ph); }
  function start(ph, quietly) {
    if (ph.started) return;
    ph.started = true; ph.root.classList.remove('is-idle'); ph.root.parentNode.classList.remove('is-idle');
    if (reduceMotion || quietly) return;
    setTimeout(function () { if (!ph.navOpen && !ph.turning) { ph.navOpen = true; render(ph); setTimeout(function () { if (ph.navOpen) { ph.navOpen = false; render(ph); } }, 1700); } }, 700);
  }
  document.querySelectorAll('.dp[data-demo]').forEach(mount);
  function refit() { phones.forEach(function (ph) { quiet(ph, function () { fitNav(ph, true); }); }); }   // שינוי גופן/גודל חלון — מודדים מחדש בכל מקרה
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit);
  // רק כשהרוחב משתנה: בטלפון שורת הכתובת שנעלמת ונחזרת משנה רק את הגובה, והמדידה מחדש (עם עצירת המעברים)
  // באמצע פתיחת הבר הקפיצה אותו
  var lastVW = window.innerWidth;
  window.addEventListener('resize', function () { if (window.innerWidth !== lastVW) { lastVW = window.innerWidth; refit(); } });
  window.addEventListener('load', refit);
})();
