/* ═══ הדמו, "המאמן בונה": עריכת דף המתאמן, תפריט, תוכנית אימונים וספריית התבניות (22/12/2026)
   נטען לפני demo.js ומקבל ממנו את הרכיבים המשותפים. המבנה, המילים והסדר — מהאפליקציה עצמה.
   הכל טיוטה עד "שמור"; מה שנשמר מגיע מיד לטלפון של המתאמן. ═══ */
window.FitBuilder = function (h) {
  'use strict';
  var icon = h.icon, esc = h.esc, KC = 'קק"ל';
  var DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  var GOALS = ['מסה', 'חיטוב', 'סטטי'];
  function st() { return h.state(); }                       // המצב של המתאמן שפתוח עכשיו (h.who), והתבניות משותפות לכולם
  function him() { return h.client(h.who()).name; }
  function first() { return him().split(' ')[0]; }

  /* ── נתונים ─────────────────────────────────────────────────────────── */
  var seq = 0;
  function uid() { return 'u' + (++seq); }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function idx(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return i; return -1; }
  // פריט: [שם, כמות, חלבון, פחמימה, שומן, קלוריות, מזהה, 'u' כשהכמות ביחידות]
  function stamp(meals) { meals.forEach(function (m) { m.id = m.id || uid(); m.groups.forEach(function (g) { g.id = g.id || uid(); g.items.forEach(function (it) { it[6] = it[6] || uid(); }); }); }); return meals; }
  function ex(name, sets, reps, prev) { return { id: uid(), name: name, sets: sets, mode: 'reps', reps: reps, t: 45, tu: 's', prev: prev || 0, w: prev || null }; }
  function exT(name, sets, t) { return { id: uid(), name: name, sets: sets, mode: 'time', reps: '12', t: t, tu: 's', prev: 0, w: null }; }
  function wo(name, from, to, list, done) { return { id: uid(), name: name, from: from, to: to, ex: list, done: !!done }; }
  function seed(S, danielMeals, meal, grp) {
    stamp(danielMeals);
    var t = new Date().getDay();
    var mass = stamp([
      meal('ארוחת בוקר', '07:30–08:30', [grp('חלבון', '', [['חביתה מ־3 ביצים', 150, 20, 1, 16, 230], ['גבינה לבנה 5%', 250, 28, 8, 12, 250]]), grp('פחמימה', '', [['לחם מלא', 120, 12, 52, 4, 300], ['שיבולת שועל', 80, 10, 54, 6, 310]]), grp('ירקות', '', [['סלט ירקות', 0, 0, 0, 0, 0]], true)]),
      meal('צהריים', '12:30–13:30', [grp('חלבון', '', [['חזה עוף', 200, 60, 0, 7, 320], ['בשר טחון רזה 5%', 200, 42, 0, 11, 280]]), grp('פחמימה', '', [['אורז מבושל', 300, 8, 84, 1, 390], ['פסטה', 260, 13, 78, 2, 400]])]),
      meal('ביניים אחר הצהריים', '16:00–16:30', [grp('חלבון', '', [['משקה חלבון', 330, 33, 16, 5, 250]]), grp('פחמימה', '', [['בננה', 150, 1, 34, 0, 140], ['פרכיות אורז', 40, 3, 32, 1, 150]])]),
      meal('ערב', '19:00–20:00', [grp('חלבון', '', [['סלמון', 180, 38, 0, 24, 370], ['שניצל אפוי', 220, 46, 18, 13, 380]]), grp('פחמימה', '', [['בטטה אפויה', 350, 6, 74, 0, 320], ['אורז מבושל', 250, 6, 70, 1, 325]])])]);
    S.tplM = [
      { id: 'cut', name: 'חיטוב בסיסי', goal: 'חיטוב', kcal: 2000, cl: [], list: clone(danielMeals) },
      { id: 'mass', name: 'תפריט יומי 2400', goal: 'מסה', kcal: 2400, cl: ['or', 'yossi'], list: mass }];
    var abc = [
      wo('אימון A – חזה + כתפיים', Math.max(0, t - 1), Math.min(6, t + 1), [ex('לחיצת חזה במוט', 4, '8–12', 60), ex('לחיצת כתפיים', 4, '8–12', 30), ex('פרפר בכבלים', 3, '12–15', 15), exT('פלאנק', 3, 45)]),
      wo('אימון B – גב + זרועות', null, null, [ex('מתח', 4, '6–10', 0), ex('חתירה בהרכנה', 4, '8–12', 40), ex('כפיפת מרפק', 3, '10–12', 12.5)]),
      wo('אימון C – רגליים', null, null, [ex('סקוואט', 5, '6–10', 80), ex('לחיצת רגליים', 4, '10–12', 120), ex('כפיפת ברך', 3, '12–15', 35)])];
    var full = [
      wo('Full Body A', null, null, [ex('סקוואט', 3, '10–15', 60), ex('לחיצת חזה', 3, '10–15', 45), ex('חתירה', 3, '10–15', 40)]),
      wo('Full Body B', null, null, [ex('דדליפט', 3, '10', 70), ex('לחיצת כתפיים', 3, '10–15', 25), ex('מתח', 3, 'מקסימום', 0)]),
      wo('Full Body C', null, null, [ex("לאנג'", 3, '12', 20), ex('דחיקת חזה בשיפוע', 3, '10–15', 40), ex('כפיפות בטן', 3, '20', 0)])];
    S.tplW = [
      { id: 'abc', name: 'תוכנית 3 ימים', cl: ['yossi'], list: abc, aer: { kind: 'ריצה', times: 3, min: 30 } },
      { id: 'full', name: 'כל הגוף — 3 אימונים בשבוע', cl: ['or'], list: full, aer: { kind: 'הליכה', times: 2, min: 40 } }];
    S.menu = fromTpl('m', S.tplM[0]); S.menu.list = danielMeals;
    S.wo = fromTpl('w', S.tplW[0]); S.wo.list[1].done = true;
  }
  // רון: על אותה תבנית של דניאל, עם שינוי משלו. שירה: תפריט אישי משלה. שניהם על תוכנית שלושת האימונים לכל הגוף
  function seedMore(S, meal, grp) {
    var r = S.p.ron, s = S.p.shira;
    r.menu = fromTpl('m', S.tplM[0]); r.menu.kcal = 2100;
    r.menu.list[2].groups[1].items.forEach(function (it) { if (it[0] === 'אורז מבושל') { it[1] = 250; it[2] = 6; it[3] = 70; it[5] = 325; } });
    r.wo = fromTpl('w', S.tplW[1]);
    s.menu = { tpl: null, name: 'תפריט של שירה', goal: 'סטטי', kcal: 1900, list: stamp([
      meal('בוקר', '07:00–08:00', [grp('חלבון', '', [['יוגורט יווני 5%', 200, 18, 8, 10, 194], ['ביצים', 2, 13, 1, 10, 143, 0, 'u']]), grp('פחמימה', '', [['לחם מלא', 120, 11, 49, 4, 296]])]),
      meal('צהריים', '12:30–13:30', [grp('חלבון', '', [['סלמון', 150, 30, 0, 21, 312], ['חזה עוף', 150, 35, 0, 3, 165]]), grp('פחמימה', '', [['קינואה מבושלת', 250, 11, 53, 5, 300]]), grp('ירקות', '', [['סלט ירקות', 0, 0, 0, 0, 0]], true)]),
      meal('ביניים אחר הצהריים', '16:00–16:30', [grp('חלבון', '', [['משקה חלבון', 250, 25, 12, 4, 190]]), grp('שומן', '', [['שקדים', 30, 6, 6, 15, 174]]), grp('פחמימה', '', [['פרי (תפוח/בננה/אגס)', 150, 1, 22, 0, 90]])]),
      meal('ערב', '19:00–20:00', [grp('חלבון', '', [['גבינה לבנה 5%', 200, 25, 7, 5, 173], ['טונה במים', 150, 30, 0, 2, 140]]), grp('פחמימה', '', [['בטטה אפויה', 350, 6, 74, 0, 320]]), grp('ירקות', '', [['סלט ירקות', 0, 0, 0, 0, 0]], true)])]) };
    s.wo = fromTpl('w', S.tplW[1]);
  }
  function tpls(k) { return k === 'm' ? st().tplM : st().tplW; }
  function cur(k) { return k === 'm' ? st().menu : st().wo; }
  function tplOf(k, p) { return p && p.tpl ? find(tpls(k), p.tpl) : null; }
  function fromTpl(k, t) { var p = { tpl: t.id, name: t.name, list: clone(t.list) }; if (k === 'm') { p.goal = t.goal; p.kcal = t.kcal; } else p.aer = clone(t.aer); return p; }
  function planOf(id, k) { return h.as(id, function () { return cur(k); }); }
  function onIt(k, t) { return h.full.filter(function (id) { return planOf(id, k).tpl === t.id; }); }        // מי מהמתאמנים שנפתחים עליה
  function linked(k, t) { return t.cl.concat(onIt(k, t)); }
  function ownOn(k, t, id) { return h.full.indexOf(id) < 0 ? 0 : diffs(k, t, planOf(id, k)).length; }
  function peopleLine(n) { return n === 0 ? 'אין עליה מתאמנים' : n === 1 ? 'מתאמן אחד עליה' : n + ' מתאמנים עליה'; }

  /* ── חישובים ────────────────────────────────────────────────────────── */
  function counted(g) { return !g.free && !g.opt && g.items.length; }
  function mealRange(m) { var lo = 0, hi = 0; m.groups.forEach(function (g) { if (!counted(g)) return; var k = g.items.map(function (x) { return x[5]; }); lo += Math.min.apply(null, k); hi += Math.max.apply(null, k); }); return [lo, hi]; }
  function menuRange(list) { return list.reduce(function (a, m) { var r = mealRange(m); return [a[0] + r[0], a[1] + r[1]]; }, [0, 0]); }
  function macro(list, f) { var lo = 0, hi = 0; list.forEach(function (m) { m.groups.forEach(function (g) { if (!counted(g)) return; var k = g.items.map(function (x) { return x[f]; }); lo += Math.min.apply(null, k); hi += Math.max.apply(null, k); }); }); return rng([lo, hi]) + " ג'"; }
  function ltr(x) { return '\u2066' + x + '\u2069'; }
  function rng(r) { return r[0] === r[1] ? String(r[0]) : ltr(r[0] + '–' + r[1]); }   // מבודד, כדי שהטווח לא יתהפך בתוך עברית
  function amt(it) { return it[7] === 'u' ? (it[1] === 1 ? 'יחידה אחת' : it[1] + ' יחידות') : it[1] + ' גרם'; }
  function exLine(e) { return (e.sets === 1 ? 'סט אחד' : e.sets + ' סטים') + ' · ' + (e.mode === 'time' ? e.t + (e.tu === 'm' ? ' דק׳' : ' שנ׳') : /\d/.test(e.reps) ? ltr(esc(e.reps)) + ' חזרות' : esc(e.reps)); }
  function rangeLine(w) { return w.from === null || w.from === undefined ? 'בלי טווח ימים' : w.from === w.to ? DAYS[w.from] : DAYS[w.from] + ' עד ' + DAYS[w.to]; }
  function aerLine(a) { return (a.times === 1 ? 'פעם אחת בשבוע' : a.times + ' פעמים בשבוע') + ', ' + a.min + " דק' בכל פעם"; }
  function typeOf(it) { var p = it[2] * 4, c = it[3] * 4, f = it[4] * 9; return p >= c && p >= f ? 'חלבון' : c >= f ? 'פחמימה' : 'שומן'; }
  function verdict(kcal, r) {
    if (!kcal) return ['לא הוגדר יעד קלוריות', ''];
    if (!r[1]) return ['עדיין אין ערכים למאכלים — אין מה להשוות ליעד', ''];
    if (r[0] === kcal && r[1] === kcal) return ['תואם ליעד', 'ok'];
    if (kcal >= r[0] && kcal <= r[1]) return ['היעד נמצא בתוך הטווח', 'ok'];
    return kcal > r[1] ? ['חסרות ' + (kcal - r[1]) + ' ' + KC + ' ליעד', 'bad'] : [(r[0] - kcal) + ' ' + KC + ' מעל היעד', 'bad'];
  }

  /* ── מה שונה אצלו מהתבנית: כל שינוי עם הדרך חזרה ───────────────────── */
  function foods(m) { var out = []; m.groups.forEach(function (g) { g.items.forEach(function (it, i) { out.push({ it: it, g: g, how: g.free ? 'free' : g.opt ? 'opt' : i > 0 ? 'alt:' + g.id : 'eat' }); }); }); return out; }
  function byFood(fs, id) { for (var i = 0; i < fs.length; i++) if (fs[i].it[6] === id) return fs[i]; return null; }
  function restore(list, src, i) { list.splice(Math.min(i, list.length), 0, clone(src)); }
  function diffs(k, t, p) {
    var out = [], add = function (text, undo) { out.push({ text: text, undo: undo }); };
    if (k === 'm') {
      if (p.goal !== t.goal) add('הכיוון שונה ל' + p.goal, function () { p.goal = t.goal; });
      if (p.kcal !== t.kcal && p.kcal) add('יעד הקלוריות שונה ל-' + p.kcal, function () { p.kcal = t.kcal; });
      p.list.forEach(function (m) {
        var o = find(t.list, m.id);
        if (!o) { add('נוספה ארוחה: ' + m.name, function () { p.list.splice(idx(p.list, m.id), 1); }); return; }
        if (o.name !== m.name) add('הארוחה "' + o.name + '" נקראת "' + m.name + '"', function () { m.name = o.name; });
        var a = foods(o), b = foods(m), back = function () { m.groups = clone(o.groups); };
        b.forEach(function (f) {
          var was = byFood(a, f.it[6]), n = f.it[0];
          if (!was) { add('נוסף: ' + n, function () { dropFood(m, f.it[6]); }); return; }
          var w = was.it, swap = function () { var i = f.g.items.indexOf(f.it); f.g.items[i] = clone(w); };
          if (w[0] !== n) add('במקום ' + w[0] + ': ' + n, swap);
          else if (w[1] !== f.it[1] || w[7] !== f.it[7]) add(n + ': הכמות שונתה ל-' + amt(f.it), swap);
          else if ([2, 3, 4, 5].some(function (i) { return w[i] !== f.it[i]; })) add(n + ': הערכים עודכנו', swap);
          if (was.how !== f.how) add(f.how.slice(0, 3) === 'alt' ? n + ' — עכשיו חלופה ל' + f.g.items[0][0] : was.how.slice(0, 3) === 'alt' && f.how === 'eat' ? n + ' — כבר לא חלופה' : n + ': הכלל שונה ל"' + ({ opt: 'לא חובה', free: 'חופשי' }[f.how] || 'חובה לאכול אותו') + '"', back);
        });
        a.forEach(function (f) {
          if (byFood(b, f.it[6])) return;
          add('הוסר: ' + f.it[0], function () {
            var g = find(m.groups, f.g.id);
            if (g) restore(g.items, f.it, f.g.items.indexOf(f.it));
            else { var ng = clone(f.g); ng.items = [clone(f.it)]; restore(m.groups, ng, o.groups.indexOf(f.g)); }
          });
        });
      });
      t.list.forEach(function (o, i) { if (!find(p.list, o.id)) add('הוסרה ארוחה: ' + o.name, function () { restore(p.list, o, i); }); });
      return out;
    }
    p.list.forEach(function (w) {
      var o = find(t.list, w.id);
      if (!o) { add('נוסף אימון "' + w.name + '"', function () { p.list.splice(idx(p.list, w.id), 1); }); return; }
      if (o.name !== w.name) add('במקום "' + o.name + '": "' + w.name + '"', function () { w.name = o.name; });
      if (o.from !== w.from || o.to !== w.to) add(w.from === null ? 'בלי יום קבוע' : 'נקבע ל-' + rangeLine(w), function () { w.from = o.from; w.to = o.to; });
      w.ex.forEach(function (e) {
        var x = find(o.ex, e.id), back = function () { w.ex[idx(w.ex, e.id)] = clone(x); };
        if (!x) add('נוסף "' + e.name + '"', function () { w.ex.splice(idx(w.ex, e.id), 1); });
        else if (x.name !== e.name) add('במקום "' + x.name + '": "' + e.name + '"', back);
        else if (x.mode !== e.mode) add('"' + e.name + '" נמדד ' + (e.mode === 'time' ? 'לפי זמן' : 'לפי חזרות'), back);
        else if (x.sets !== e.sets) add('"' + e.name + '" — ' + e.sets + ' סטים', back);
        else if (e.mode === 'reps' && x.reps !== e.reps) add('"' + e.name + '" — ' + ltr(e.reps) + ' חזרות', back);
        else if (e.mode === 'time' && (x.t !== e.t || x.tu !== e.tu)) add('"' + e.name + '" — ' + e.t + (e.tu === 'm' ? " דק'" : " שנ'"), back);
      });
      o.ex.forEach(function (x, i) { if (!find(w.ex, x.id)) add('הוסר "' + x.name + '"', function () { restore(w.ex, x, i); }); });
    });
    t.list.forEach(function (o, i) { if (!find(p.list, o.id)) add('הוסר האימון "' + o.name + '"', function () { restore(p.list, o, i); }); });
    var ka = JSON.stringify(t.aer), kb = JSON.stringify(p.aer);
    if (ka !== kb) add(!p.aer ? 'האירובי הוסר' : (t.aer ? 'האירובי: ' : 'נוסף אירובי: ') + p.aer.kind + ' · ' + aerLine(p.aer), function () { p.aer = clone(t.aer); });
    return out;
  }
  // התבנית השתנתה: מה שלא שונה אצלו מתעדכן, ומה ששונה אצלו נשאר
  function bare(x) { return JSON.stringify(x, function (key, v) { return key === 'eaten' || key === 'pick' || key === 'time' || key === 'done' || key === 'w' || key === 'at' || key === 'on' ? undefined : v; }); }
  function rebase(k, was, is, p) {
    var list = [];
    is.list.forEach(function (n) { var o = find(was.list, n.id), mine = find(p.list, n.id); if (!o) list.push(clone(n)); else if (mine) list.push(bare(mine) === bare(o) ? clone(n) : mine); });
    p.list.forEach(function (m, i) { if (!find(was.list, m.id)) list.splice(Math.min(i, list.length), 0, m); });
    var out = { tpl: p.tpl, name: is.name, list: list };
    if (k === 'm') { out.goal = p.goal === was.goal ? is.goal : p.goal; out.kcal = p.kcal === was.kcal ? is.kcal : p.kcal; }
    else out.aer = JSON.stringify(p.aer) === JSON.stringify(was.aer) ? clone(is.aer) : p.aer;
    return out;
  }
  // מה שהמתאמן כבר סימן נשאר מסומן: אותה ארוחה או אותו אימון, לפי המזהה ואז לפי השם
  function give(k, p) {
    var S = st(), old = cur(k).list, byName = function (n) { for (var i = 0; i < old.length; i++) if (old[i].name === n) return old[i]; return null; };
    p.list.forEach(function (x) {
      var o = find(old, x.id) || byName(x.name);
      if (k === 'w') { x.done = !!(o && o.done); if (x.done) { x.on = o.on; x.at = o.at; } x.ex.forEach(function (e) { var q = o && find(o.ex, e.id); if (q) { e.w = q.w; } }); return; }
      x.eaten = !!(o && o.eaten); if (x.eaten) x.at = o.at; if (o && !x.time) x.time = o.time;
      x.groups.forEach(function (g) { var q = o && find(o.groups, g.id); if (q && q.pick !== undefined && q.pick < g.items.length) g.pick = q.pick; else delete g.pick; });
    });
    if (h.who() === 'daniel') S.fresh = S.fresh === 'nutrition' || k === 'm' ? 'nutrition' : 'workouts';   // המעבר הבא למתאמן נפתח על מה שהשתנה
    if (h.changed) h.changed(k, cur(k), p);
    if (k === 'm') S.menu = p; else { S.wo = p; S.aerobic = Math.min(S.aerobic, p.aer ? p.aer.times : 0); }
  }
  function dropFood(m, id) { m.groups.forEach(function (g) { g.items = g.items.filter(function (it) { return it[6] !== id; }); delete g.pick; }); m.groups = m.groups.filter(function (g) { return g.items.length; }); }

  /* ── רכיבים ─────────────────────────────────────────────────────────── */
  // כותרת של חלק, ההסבר שמתחתיה ובוררי האימון שלה יושבים בתוך הכרטיס
  function inCard(s) {
    return s.replace(/(<h3 class="b-side">[^<]*<\/h3>(?:<p class="b-hint">[^<]*<\/p>)*(?:<div class="b-strip">.*?<\/div>)?)(<div class="b-card[^>]*>)?/g, function (x, top, card) {
      return card ? card + '<div class="b-in-h">' + top + '</div>' : '<div class="b-card b-in-h solo">' + top + '</div>'; });
  }
  function tall(title, back, text) { return '<div class="n-phead b-head tall"><div class="y-bar"><button class="back" data-act="' + back + '" aria-label="חזרה">' + icon('arrow', 'bi') + '</button><b role="heading" aria-level="2">' + title + '</b></div><i class="y-hr"></i><p class="b-mode">' + icon('edit', 'bi') + '<span>' + text + '</span></p></div>'; }
  function head(title, back, right, sub) { return '<div class="n-phead b-head"><button class="back" data-act="' + back + '" aria-label="חזרה">' + icon('arrow', 'bi') + '</button>' + (sub ? '<span class="tt"><b role="heading" aria-level="2">' + title + '</b><small>' + sub + '</small></span>' : '<b role="heading" aria-level="2">' + title + '</b>') + (right || '') + '</div>'; }
  function note(text, ic, cls) { return '<p class="b-note' + (cls ? ' ' + cls : '') + '">' + (ic ? icon(ic, 'bi') : '') + '<span>' + text + '</span></p>'; }
  function side(t, hint) { return '<h3 class="b-side">' + t + '</h3>' + (hint ? '<p class="b-hint">' + hint + '</p>' : ''); }
  function field(label, bind, val, o) {
    o = o || {};
    return '<label class="b-line"><span class="l">' + label + '</span><span class="b-in' + (o.num ? ' num' : '') + '"><input type="text" data-bind="' + bind + '" value="' + esc(val === null || val === undefined ? '' : val).replace(/"/g, '&quot;') + '"' + (o.num ? ' inputmode="numeric" dir="ltr"' : o.ltr ? ' dir="ltr"' : '') + ' maxlength="' + (o.max || 40) + '" autocomplete="off" enterkeyhint="done"' + (o.ph ? ' placeholder="' + o.ph + '"' : '') + '></span>' + (o.unit ? '<i class="u">' + o.unit + '</i>' : '') + (o.err ? '<span class="err">' + o.err + '</span>' : '') + '</label>';
  }
  function chips(opts, sel, act, cls) { return '<div class="b-chips' + (cls ? ' ' + cls : '') + '">' + opts.map(function (o) { return '<button class="' + (o[0] === sel ? 'on' : '') + '" aria-pressed="' + (o[0] === sel) + '" data-act="' + act + ':' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function tray(opts, sel, act) { return '<div class="n-tabs b-tray">' + opts.map(function (o) { return '<button class="' + (o[0] === sel ? 'on' : '') + '" data-act="' + (o[2] || act + ':' + o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function block(label, inner) { return '<div class="b-line col"><span class="l">' + label + '</span>' + inner + '</div>'; }
  function drag(kind, id) { return '<button class="b-drag" data-drag="' + kind + ':' + id + '" aria-label="שינוי הסדר">' + icon('drag', 'bi') + '</button>'; }
  function pen(act, label) { return '<button class="b-pen" data-act="' + act + '" aria-label="' + label + '">' + icon('edit', 'bi') + '</button>'; }
  function plus(label, act, cls) { return '<button class="b-plus' + (cls ? ' ' + cls : '') + '" data-act="' + act + '">' + label + '</button>'; }
  function chev(open) { return '<span class="l-bump chev b-chev' + (open ? ' up' : '') + '">' + icon('expand', 'bi') + '</span>'; }
  function fold(open, inner) { return '<div class="b-fold' + (open ? ' open' : '') + '"' + (open ? '' : ' inert') + '><div>' + inner + '</div></div>'; }
  function saveBar(ready, act, ghost) { return '<div class="b-bar"><button class="n-big coach" data-act="' + act + '"' + (ready ? '' : ' disabled') + '>שמור</button><button class="b-out" data-act="' + ghost + '">ביטול</button></div>'; }
  function targetBox(kcal, list, edit) {
    var r = menuRange(list), v = verdict(kcal, r);
    return '<div class="b-target"><div class="two">' + (edit ? '' : '<span><small>היעד</small><b data-pop>' + (kcal || '—') + '</b><i>' + KC + '</i></span>') + '<span class="ac"><small>המאכלים נותנים</small><b data-pop>' + rng(r) + '</b><i>' + KC + '</i></span></div><p class="v ' + v[1] + '" data-pop>' + v[0] + '</p></div>';
  }
  function foodRows(m, edit) {
    if (!m.groups.length) return '<p class="b-empty">אין עדיין מאכלים בארוחה הזאת</p>';
    return m.groups.map(function (g) {
      return '<div class="b-grp" data-k="' + g.id + '">' + g.items.map(function (it, i) {
        var tg = g.free ? 'חופשי' : g.opt ? 'לא חובה' : '';
        var inner = (i ? '<i class="or">או</i>' : '') + '<span class="txt"><b>' + esc(it[0]) + '</b>' + (g.free ? '' : '<small>' + amt(it) + ' · ' + it[5] + ' ' + KC + '</small>') + '</span>' + (tg ? '<em>' + tg + '</em>' : '');
        return (edit ? '<button class="b-food" data-k="' + it[6] + '" data-act="b:food:' + m.id + ':' + it[6] + '">' + inner + '<span class="pe">' + icon('edit', 'bi') + '</span></button>' : '<div class="b-food" data-k="' + it[6] + '">' + inner + '</div>');
      }).join('') + '</div>';
    }).join('');
  }
  function optRow(ic, title, body, act, hi) { return '<button class="b-opt' + (hi ? ' hi' : '') + '" data-act="' + act + '"><span class="l-bump sq">' + icon(ic, 'bi') + '</span><span class="txt"><b>' + title + '</b><span>' + body + '</span></span></button>'; }

  /* ── דפים ───────────────────────────────────────────────────────────── */
  function plan(ph, k) { return (ph.cd && ph.cd[k]) || cur(k); }
  function cdDirty(ph) { return !!(ph.cd && (ph.cd.m || ph.cd.w || ph.cd.p)); }
  function planCard(o) {
    return '<section class="b-plan" data-k="plan-' + o.k + '"><div class="hd"><span class="l-bump sq">' + icon(o.ic, 'bi v-coach') + '</span><div class="tt"><span class="r"><b>' + o.title + '</b>' + (o.tag ? '<em>' + o.tag + '</em>' : '') + '</span><small>' + o.line + '</small></div><div class="nm"><b data-pop>' + o.num + '</b><small>' + o.unit + '</small></div></div>' +
      '<div class="cells">' + o.cells.map(function (c) { return '<span><small>' + c[0] + '</small><b>' + c[1] + '</b></span>'; }).join('') + '</div><button class="go" data-act="' + o.act + '">' + icon('edit', 'bi') + 'עריכה</button></section>';
  }
  function changesLine(n) { return n === 1 ? 'שינוי אישי אחד' : n + ' שינויים אישיים'; }
  function letterCell(w) { var p = w.name.split(' – '), l = p[0].replace(/^אימון /, '').replace('Full Body ', ''); return '<span class="wo"><b>' + esc(l.length > 3 ? l.charAt(0) : l) + '</b><small>' + esc(w.name) + '</small></span>'; }
  var screens = {
    cedit: function (ph) {
      var m = plan(ph, 'm'), w = plan(ph, 'w'), tm = tplOf('m', m), tw = tplOf('w', w);
      var dm = tm ? diffs('m', tm, m).length : 0, dw = tw ? diffs('w', tw, w).length : 0;
      var pay = h.pay(ph.cd && ph.cd.p);
      var cnt = function (n) { return n ? ' · ' + changesLine(n) : ''; };
      var wc = planCard({ k: 'w', ic: 'fitness', title: 'תוכנית אימונים', line: (tw ? 'תבנית: ' + esc(tw.name) : 'תוכנית אישית') + cnt(dw), num: w.list.length, unit: w.list.length === 1 ? 'אימון בשבוע' : 'אימונים בשבוע', cells: [], act: 'b:opts:w' })
        .replace('<div class="cells"></div>', '<div class="cells">' + w.list.slice(0, 4).map(letterCell).join('') + '</div>');
      return head('עריכת ' + him(), 'b:leave', '<button class="b-save" data-act="b:commit"' + (cdDirty(ph) ? '' : ' disabled') + '>שמור</button>') +
        '<div class="b-body">' + note('רק אתה קובע כאן. המתאמן רואה את התוצאה ולא יכול לשנות אותה.', 'lock', 'quiet') +
        planCard({ k: 'm', ic: 'restaurant', title: 'תזונה', tag: m.goal, line: (tm ? 'תבנית: ' + esc(tm.name) : 'תפריט אישי') + cnt(dm), num: m.kcal || '—', unit: 'קלוריות ביום', cells: [['חלבון', macro(m.list, 2)], ['פחמימה', macro(m.list, 3)], ['שומן', macro(m.list, 4)]], act: 'b:opts:m' }) + wc +
        (pay ? planCard({ k: 'p', ic: 'receipt', title: 'תשלום', line: 'תבנית: ' + pay.name, num: '₪' + pay.amt, unit: 'כל חודש', cells: [['התשלום הבא', pay.next], ['החודש', pay.paid ? 'שולם' : pay.late ? 'באיחור' : 'עדיין לא שולם']], act: 'b:pay' }) : planCard({ k: 'p', ic: 'receipt', title: 'תשלום', line: 'עדיין לא נבחרה תבנית', num: '—', unit: 'כל חודש', cells: [['התשלום הבא', '—'], ['החודש', '—']], act: 'b:pay' })) + '</div>';
    },
    library: function (ph) {
      var k = ph.lib || 'm';
      var cards = tpls(k).map(function (t) {
        var n = linked(k, t).length;
        return '<section class="b-tpl" data-k="' + t.id + '"><b class="nm">' + esc(t.name) + '</b><i class="y-hr"></i>' + h.facts(k === 'm' ? [['כיוון התוכנית', t.goal], ['קלוריות', t.kcal], ['מתאמנים בתבנית', n]] : [['אימונים בשבוע', t.list.length], ['אירובי', t.aer ? t.aer.kind : '—'], ['מתאמנים בתבנית', n]], 3) + '<button class="n-big coach" data-act="b:view:' + k + ':' + t.id + '">פתח</button></section>';
      }).join('');
      return head('החשבון שלי', 'go:home', '', 'תבניות') + tray([['m', 'תזונה'], ['w', 'אימונים']], k, 'b:lib') +
        '<div class="b-body">' + cards + '<button class="b-new" data-k="new" data-act="b:newtpl:' + k + '"><span class="l-bump chev">' + icon('plus', 'bi') + '</span><b>הוסף תבנית</b></button></div>';
    },
    tview: function (ph) {
      var k = ph.tv.k, t = find(tpls(k), ph.tv.id), people = linked(k, t);
      var who = side('מתאמנים בתבנית') + (people.length ? '<div class="b-card b-who">' + people.map(function (id) { var c = h.client(id); return '<span>' + h.cav(c, 34, 'trainee') + '<span class="col"><b>' + c.name + '</b><small>' + (ownOn(k, t, id) ? changesLine(ownOn(k, t, id)) : 'על התבנית בדיוק') + '</small></span></span>'; }).join('') + '</div>' : '<p class="b-hint">אין עדיין מתאמנים בתבנית</p>');
      var edit = '<button class="n-edit" data-act="b:edittpl">' + icon('edit', 'bi') + 'עריכה</button>', top = head(esc(t.name), 'b:tolib', edit);
      if (k === 'm') return top + inCard('<div class="b-body"><div class="b-card pad"><p class="b-dir">כיוון: <b>' + t.goal + '</b></p>' + targetBox(t.kcal, t.list) + '</div>' + side('יום רגיל', 'התפריט שהמתאמן מקבל בכל יום, אלא אם הגדרת ליום הזה משהו אחר.') +
        '<div class="b-card b-list">' + t.list.map(function (m) {
          var o = ph.bo === m.id;
          return '<div class="b-item' + (o ? ' open' : '') + '" data-k="' + m.id + '"><button class="b-rowbtn" data-act="b:open:' + m.id + '" aria-expanded="' + o + '"><span class="txt"><b>' + esc(m.name) + '</b><small>' + rng(mealRange(m)) + ' ' + KC + '</small></span>' + chev(o) + '</button>' + fold(o, '<div class="b-in-card">' + foodRows(m) + '</div>') + '</div>';
        }).join('') + '</div>' + who + '</div>');
      var shown = find(t.list, ph.bo) || t.list[0];
      return top + inCard('<div class="b-body">' + side('אימונים') + '<p class="b-hint">' + (t.list.length === 1 ? 'אימון אחד בשבוע.' : t.list.length + ' אימונים בשבוע, לפי הסדר.') + '</p>' + (t.list.length > 1 ? '<div class="b-strip">' + t.list.map(function (w) { return '<button class="' + (w === shown ? 'on' : '') + '" aria-pressed="' + (w === shown) + '" data-act="b:show:' + w.id + '">' + esc(w.name) + (w.from === null ? '' : '<small>' + rangeLine(w) + '</small>') + '</button>'; }).join('') + '</div>' : '') + (shown ? [shown] : []).map(function (w) {
        return '<section class="b-card b-wo" data-k="' + w.id + '"><div class="wh"><b>' + esc(w.name) + '</b><small>' + rangeLine(w) + '</small></div>' + w.ex.map(function (e) { return '<div class="b-ex"><b>' + esc(e.name) + '</b><small>' + exLine(e) + '</small></div>'; }).join('') + '</section>';
      }).join('') + (t.aer ? side('אירובי', 'מכסה לשבוע, לא שייכת לאימון מסוים.') + '<div class="b-card"><div class="b-ex"><b>' + esc(t.aer.kind) + '</b><small>' + aerLine(t.aer) + '</small></div></div>' : '') + who + '</div>');
    },
    editor: function (ph) {
      var ed = ph.ed, d = ed.d, k = ed.k, t = ed.mode === 'him' ? tplOf(k, d) : null, tplMode = ed.mode === 'tpl' || ed.mode === 'newtpl';
      var ready = edDirty(ph);
      var title = esc(String(d.name).trim()) || 'תבנית חדשה';
      var strip = ed.mode === 'him' ? (k === 'm' ? 'עריכת התפריט של ' : 'עריכת התוכנית של ') + him() + '<br>התבנית עצמה לא משתנה' : 'מצב עריכה · שום שינוי לא נשמר עד שתלחץ "שמור"';
      var changed = '';
      if (t) {
        var df = diffs(k, t, d);
        changed = side('שינויים אישיים', 'מה שונה אצלו מ' + esc(t.name) + '. נשאר אצלו גם כשתשנה את התבנית.') + (df.length ? '<div class="b-card b-diff">' + df.map(function (x, i) { return '<div class="dr" data-k="d-' + esc(x.text).replace(/"/g, '') + '"><span>' + esc(x.text) + '</span><button data-act="b:revert:' + i + '">' + icon('undo', 'bi') + 'כמו בתבנית</button></div>'; }).join('') + '</div>' : '<p class="b-hint">עוד לא שינית לו כלום מהתבנית.</p>');
      }
      var details = side('פרטי התבנית') + '<div class="b-card">' + field('שם התבנית', 'ed.name', d.name, { err: ed.nameErr && !String(d.name).trim() ? 'צריך שם לתבנית' : '' }) +
        (k === 'm' ? block('כיוון', chips(GOALS.map(function (g) { return [g, g]; }), d.goal, 'b:goal', 'seg')) + field('יעד קלוריות ליום', 'ed.kcal', d.kcal, { num: 1, max: 5, unit: KC, ph: '0' }) : '') + '</div>' + (k === 'm' ? '<div class="b-card pad">' + targetBox(d.kcal, d.list, true) + '</div>' : '');
      var body;
      if (k === 'm') body = side('יום רגיל', 'התפריט שהמתאמן מקבל בכל יום, אלא אם הגדרת ליום הזה משהו אחר.') + '<div class="b-card b-list"><div data-list="meals">' + (d.list.length ? d.list.map(function (m) {
          var o = ph.bo === m.id;
          return '<div class="b-item' + (o ? ' open' : '') + '" data-k="' + m.id + '"><div class="b-row">' + drag('meals', m.id) + '<button class="b-rowbtn" data-act="b:open:' + m.id + '" aria-expanded="' + o + '"><span class="txt"><b>' + esc(m.name) + '</b><small data-pop>' + rng(mealRange(m)) + ' ' + KC + '</small></span></button>' + pen('b:meal:' + m.id, 'עריכת ארוחה') + '<button class="b-chevb" data-act="b:open:' + m.id + '" tabindex="-1" aria-hidden="true">' + chev(o) + '</button></div>' +
            fold(o, '<div class="b-in-card">' + foodRows(m, true) + plus('+ מאכל', 'b:food:' + m.id, 'soft') + '</div>') + '</div>';
        }).join('') : '<p class="b-empty">אין עדיין ארוחות</p>') + '</div>' + plus('+ ארוחה', 'b:meal', 'foot') + '</div>';
      else body = side('אימונים', 'המתאמן עושה אותם לפי הסדר. אפשר לתת לאימון טווח ימים בשבוע.') + '<div class="b-wos">' + d.list.map(function (w) {
          return '<section class="b-card b-wo ed" data-k="' + w.id + '"><div class="wh"><span class="txt"><b>' + esc(w.name) + '</b><small>' + rangeLine(w) + '</small></span>' + pen('b:wo:' + w.id, 'עריכת אימון') + '</div><div data-list="ex:' + w.id + '">' +
            (w.ex.length ? w.ex.map(function (e) { return '<div class="b-row" data-k="' + e.id + '">' + drag('ex:' + w.id, e.id) + '<button class="b-rowbtn" data-act="b:ex:' + w.id + ':' + e.id + '"><span class="txt"><b>' + esc(e.name) + '</b><small>' + exLine(e) + '</small></span></button>' + pen('b:ex:' + w.id + ':' + e.id, 'עריכת תרגיל') + '</div>'; }).join('') : '<p class="b-empty">אין עדיין תרגילים</p>') + '</div>' + plus('+ תרגיל', 'b:ex:' + w.id, 'foot') + '</section>';
        }).join('') + '</div>' + plus('+ אימון', 'b:wo', 'wide') + side('אירובי', 'מכסה לשבוע, לא שייכת לאימון מסוים.') + (d.aer ? '<div class="b-card"><div class="b-row aer"><button class="b-rowbtn" data-act="b:aer"><span class="txt"><b>' + esc(d.aer.kind) + '</b><small>' + aerLine(d.aer) + '</small></span></button>' + pen('b:aer', 'עריכת האירובי') + '</div></div>' : plus('+ אירובי', 'b:aer', 'wide'));
      return tall(title, 'b:leave', strip) + '<div class="b-body ed">' + inCard(details + changed + body) + '</div>' + saveBar(ready, 'b:save', 'b:leave');
    }
  };
  function snap(d) { return bare(d); }
  function edDirty(ph) { return snap(ph.ed.d) !== ph.ed.orig; }

  /* ── החלוניות ───────────────────────────────────────────────────────── */
  function frame(title, body, o) {
    o = o || {};
    return '<div class="k-form b-form"><i class="handle"></i><div class="ttl"><b>' + title + '</b><button class="x" data-act="sheetclose" aria-label="סגור">' + icon('close', 'bi') + '</button></div>' + (o.sub ? '<p class="sub">' + o.sub + '</p>' : '') + '<div class="fbody">' + body +
      (o.main ? '<button class="n-big coach" data-act="' + o.act + '"' + (o.off ? ' disabled' : '') + '>' + o.main + '</button>' : '') + (o.del ? '<button class="b-del" data-act="' + o.delAct + '">' + icon('trash', 'bi') + o.del + '</button>' : '') + '</div></div>';
  }
  var sheets = {
    'b-opts': function (ph) {
      var k = ph.sheetArg, p = plan(ph, k), t = tplOf(k, p), m = k === 'm';
      var rows = t ? optRow('note', 'לשנות לו את "' + esc(t.name) + '"', 'מה שתשנה נשאר רק אצלו. התבנית עצמה לא משתנה.', 'b:edithim:' + k, true) +
          optRow('library', m ? 'להקצות לו תבנית אחרת' : 'להקצות לו תוכנית אחרת מהתבניות', m ? 'הוא יקבל אותה כמו שהיא. כשתשנה אותה, ישתנה גם אצלו.' : 'הוא יקבל תבנית כמו שהיא. כשתשנה את התבנית, ישתנה גם אצלו.', 'b:pick:' + k + ':give') +
          optRow('tune', 'להקצות לו תבנית אחרת עם שינויים', 'בוחרים תבנית אחרת ומשנים לו מה שצריך. התבנית עצמה לא משתנה.', 'b:pick:' + k + ':adapt')
        : optRow('note', m ? 'לשנות את התפריט שלו' : 'לשנות את התוכנית שלו', m ? 'פותח את התפריט שיש לו עכשיו. מה שתשנה — רק אצלו.' : 'פותח את התוכנית שיש לו עכשיו. מה שתשנה — רק אצלו.', 'b:edithim:' + k, true) +
          optRow('library', m ? 'להקצות לו תפריט מהתבניות' : 'להקצות לו תוכנית מהתבניות', 'הוא יקבל תבנית כמו שהיא. כשתשנה את התבנית, ישתנה גם אצלו.', 'b:pick:' + k + ':give') +
          optRow('tune', 'להקצות לו תבנית עם שינויים', 'בוחרים תבנית ומשנים לו מה שצריך. כשתשנה את התבנית, מה ששינית לו נשאר.', 'b:pick:' + k + ':adapt');
      return frame(m ? 'התזונה של המתאמן' : 'תוכנית האימונים של המתאמן', rows + optRow('note-add', m ? 'לבנות לו תפריט חדש' : 'לבנות לו תוכנית חדשה', m ? 'תפריט רק שלו, מאפס. לא נכנס לתבניות.' : 'תוכנית רק שלו, מאפס. לא נכנסת לתבניות.', 'b:newown:' + k));
    },
    'b-pick': function (ph) {
      var k = ph.pk.k, now = plan(ph, k).tpl;
      return frame(ph.pk.how === 'give' ? 'איזו תבנית להקצות לו?' : 'מאיזו תבנית להתחיל?', tpls(k).filter(function (t) { return t.id !== now; }).map(function (t) {
        return optRow('library', esc(t.name), (k === 'm' ? t.goal + ' · ' + t.kcal + ' קלוריות' : t.list.length + ' אימונים בשבוע') + ' · ' + peopleLine(linked(k, t).length), 'b:picked:' + t.id);
      }).join('') || '<p class="b-empty">אין עדיין תבניות</p>');
    },
    'b-pay': function (ph) {
      var now = (ph.cd && ph.cd.p) || st().payT;
      return frame('איזו תבנית להקצות לו?', h.payTpls().filter(function (t) { return t.id !== now; }).map(function (t) { return optRow('receipt', t.name, '₪' + t.amt + ' · כל חודש', 'b:paypick:' + t.id); }).join(''));
    },
    'b-meal': function (ph) {
      var s = ph.sd;
      return frame(s.id ? 'עריכת ארוחה' : 'ארוחה חדשה', '<div class="b-card">' + field('שם הארוחה', 'sd.name', s.name, { err: s.err && !s.name.trim() ? 'צריך שם לארוחה' : '' }) + '</div><p class="b-hint">אין צורך להזין שעה — האפליקציה לומדת מתי המתאמן אוכל בפועל.</p>',
        { main: s.id ? 'סיום' : 'הוסף', act: 'b:mealok', del: s.id && 'מחיקת הארוחה', delAct: 'b:mealdel' });
    },
    'b-mealdel': function (ph) {
      var m = find(ph.ed.d.list, ph.sd.id), n = foods(m).length;
      return frame('למחוק את ' + esc(m.name) + '?', optRow('trash', 'מחיקת הארוחה', 'היא יורדת מהתפריט.', 'b:mealgone') + optRow('undo', 'להמשיך לערוך', 'הארוחה נשארת כמו שהיא.', 'sheetclose', true), { sub: n === 1 ? 'יש בה מאכל אחד.' : 'יש בה ' + n + ' מאכלים.' });
    },
    'b-food': function (ph) {
      var s = ph.sd, free = s.how === 'free', others = altGroups(ph);
      var how = [['eat', 'restaurant', 'חובה לאכול אותו', 'המתאמן אוכל את המאכל הזה בארוחה.'], ['alt', 'swap', 'חלופה למאכל אחר', others.length ? 'המתאמן אוכל אחד מהם — את זה או את המאכל שתבחר.' : 'אין עוד מאכל בארוחה הזאת.'], ['opt', 'check', 'לא חובה', 'אפשר לאכול, לא חובה. נספר רק אם אכל.'], ['free', 'repeat', 'חופשי', 'כמה שרוצים, בלי כמות. לא נספר לקלוריות.']];
      var vals = free ? '<p class="b-hint">למאכל חופשי אין כמות ואין ערכים — רק שם</p>' :
        '<div class="b-card">' + field('כמות', 'sd.q', s.q, { num: 1, max: 5 }) + block('יחידה', chips([['g', 'גרם'], ['u', 'יחידות']], s.unit, 'b:unit', 'seg')) + '</div>' + side('הערכים של ' + (+s.q ? amt([0, +s.q, 0, 0, 0, 0, 0, s.unit === 'u' ? 'u' : '']) : 'הכמות')) +
        '<div class="b-card b-grid">' + field(KC, 'sd.kc', s.kc, { num: 1, max: 4 }) + field('חלבון', 'sd.p', s.p, { num: 1, max: 4 }) + field('פחמימה', 'sd.c', s.c, { num: 1, max: 4 }) + field('שומן', 'sd.f', s.f, { num: 1, max: 4 }) + '</div>';
      return frame(s.id ? 'עריכת מאכל' : 'מאכל חדש', '<div class="b-card">' + field('שם המאכל', 'sd.name', s.name, { err: s.err && !s.name.trim() ? 'צריך שם למאכל' : '' }) + '</div>' + vals + side('איך אוכלים אותו') +
        '<div class="b-hows">' + how.map(function (x) { var on = s.how === x[0], off = x[0] === 'alt' && !others.length; return '<button class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '" data-act="b:how:' + x[0] + '"' + (off ? ' disabled' : '') + '>' + icon(x[1], 'bi') + '<span><b>' + x[2] + '</b><small>' + x[3] + '</small></span>' + (on ? icon('check-circle', 'bi ck') : '') + '</button>'; }).join('') + '</div>' +
        fold(s.how === 'alt', '<p class="b-sub">חלופה למאכל:</p>' + chips(others.map(function (g) { return [g.id, esc(g.items[0][0])]; }), s.alt, 'b:alt')),
        { main: s.id ? 'סיום' : 'הוסף', act: 'b:foodok', del: s.id && 'מחק מאכל', delAct: 'b:fooddel' });
    },
    'b-ex': function (ph) {
      var s = ph.sd;
      return frame(s.id ? 'עריכת תרגיל' : 'תרגיל חדש', '<div class="b-card">' + field('שם התרגיל', 'sd.name', s.name, { err: s.err && !s.name.trim() ? 'צריך שם לתרגיל' : '' }) + block('איך נמדד', chips([['reps', 'לפי חזרות'], ['time', 'לפי זמן']], s.mode, 'b:exmode', 'seg')) + field('סטים', 'sd.sets', s.sets, { num: 1, max: 2 }) +
        (s.mode === 'reps' ? field('חזרות', 'sd.reps', s.reps, { max: 9, ltr: 1, ph: 'לדוגמה 12' }) : field('זמן לכל סט', 'sd.t', s.t, { num: 1, max: 3, ph: 'לדוגמה 45' }) + block('', chips([['s', 'שניות'], ['m', 'דקות']], s.tu, 'b:extu', 'seg'))) + '</div>',
        { main: s.id ? 'סיום' : 'הוסף', act: 'b:exok', del: s.id && 'מחיקת התרגיל', delAct: 'b:exdel' });
    },
    'b-wo': function (ph) {
      var s = ph.sd, days = DAYS.map(function (d, i) { return [i, d]; });
      return frame(s.id ? 'עריכת אימון' : 'אימון חדש', '<div class="b-card">' + field('שם האימון', 'sd.name', s.name, { err: s.err && !s.name.trim() ? 'צריך שם לאימון' : '' }) + block('טווח ימים (לא חובה) – יום התחלה', chips(days, s.from, 'b:from')) + block('יום סיום', chips(days, s.to, 'b:to')) + '</div><p class="b-hint">אם האימון לא בוצע עד יום הסיום, המתאמן יסומן אצלך כדורש טיפול.</p>',
        { main: s.id ? 'סיום' : 'הוסף', act: 'b:wook', del: s.id && 'מחיקת האימון', delAct: 'b:wodel' });
    },
    'b-aer': function (ph) {
      var s = ph.sd;
      return frame('אירובי', '<div class="b-card">' + field('סוג', 'sd.name', s.name) + field('פעמים בשבוע', 'sd.times', s.times, { num: 1, max: 1 }) + field('כמה בכל פעם', 'sd.min', s.min, { num: 1, max: 3, unit: "דק'" }) + '</div>',
        { main: s.id ? 'סיום' : 'הוסף', act: 'b:aerok', off: !(s.name.trim() && +s.times && +s.min), del: s.id && 'הסרת האירובי', delAct: 'b:aerdel' });
    },
    'b-saveq': function (ph) {
      var ed = ph.ed, k = ed.k, t = find(tpls(k), ed.id), n = linked(k, t).length, own = onIt(k, t).filter(function (id) { return ownOn(k, t, id); }).length;
      return frame(n === 1 ? 'על התבנית הזאת יש עוד מתאמן' : 'על התבנית הזאת יש עוד ' + n + ' מתאמנים',
        optRow('people', 'לשנות גם אצלם', (n === 1 ? 'המתאמן יקבל את השינויים מיד.' : n + ' המתאמנים יקבלו את השינויים מיד.') + (own === 1 ? ' לאחד מהם יש שינויים משלו — הם נשארים אצלו.' : own ? ' ל-' + own + ' מהם יש שינויים משלהם — הם נשארים אצלם.' : '') + (k === 'w' ? ' ההיסטוריה שצברו נשארת.' : ''), 'b:all', true) +
        optRow('library-add', 'לשמור כתבנית חדשה', 'אצלם לא משתנה כלום. מה שערכת נשמר כתבנית נוספת.', 'b:asnew') + optRow('close', 'לא לשמור', 'התבנית נשארת כמו שהייתה. מה שערכת עכשיו לא נשמר.', 'b:drop'), { sub: 'מה לעשות עם השינויים שעשית עכשיו?' });
    },
    'b-name': function (ph) {
      var ed = ph.ed, k = ed.k, t = find(tpls(k), ed.id), n = linked(k, t).length, taken = tpls(k).some(function (x) { return x.name === ph.sd.name.trim(); }), m = k === 'm';
      return frame(m ? 'איך לקרוא לתפריט החדש?' : 'איך לקרוא לתבנית החדשה?', '<div class="b-card">' + field('שם', 'sd.name', ph.sd.name, { err: taken ? (m ? 'יש כבר תפריט בשם הזה. צריך שם אחר.' : 'יש כבר תבנית בשם הזה. צריך שם אחר.') : '' }) + '</div>',
        { sub: esc(t.name) + (n === 1 ? ' נשאר אצל המתאמן כמו שהוא. ' : ' נשאר אצל ' + n + ' המתאמנים כמו שהוא. ') + (m ? 'מה שערכת יישמר כתפריט נוסף בשם הזה.' : 'מה שערכת יישמר כתבנית נוספת בשם הזה.'), main: m ? 'לשמור את התפריט החדש' : 'לשמור את התבנית החדשה', act: 'b:named', off: taken || !ph.sd.name.trim() });
    },
    'b-leave': function (ph) {
      var c = ph.sheetArg === 'c';
      return frame(c ? 'לצאת ממצב עריכה?' : 'לצאת בלי לשמור?', optRow('close', c ? 'יציאה' : 'לצאת בלי לשמור', 'יוצאים, ומה שעשית נמחק.', 'b:gone') + optRow('edit', 'להמשיך לערוך', 'חוזרים לאותו מקום, עם כל מה שעשית.', 'sheetclose', true), { sub: c ? 'השינויים לא יישמרו.' : 'מה שעשית כאן לא יישמר.' });
    }
  };
  function altGroups(ph) { var m = find(ph.ed.d.list, ph.sd.meal), id = ph.sd.id; return m.groups.filter(function (g) { return !g.free && !g.opt && g.items[0][6] !== id; }); }

  /* ── פעולות ─────────────────────────────────────────────────────────── */
  // מאכל, ארוחה, תרגיל ואימון חדשים נפתחים מלאים בדוגמה, כמו שאר הטפסים בהדגמה — ואפשר לשנות הכל
  var NEWF = [['יוגורט יווני', 200, 20, 8, 4, 150], ['ביצה קשה', 2, 12, 1, 10, 150, 0, 'u'], ['קוטג\' 5%', 200, 22, 6, 10, 200], ['אבוקדו', 60, 1, 5, 9, 100]];
  var NEWM = ['ארוחת לילה', 'ארוחה אחרי האימון', 'ארוחת ביניים'], NEWE = [['הרחקות לצדדים', 3, '12–15'], ['כפיפות בטן', 3, '15–20'], ['הליכת איכר', 3, '10–12']], NEWW = ['בטן וליבה', 'כתפיים', 'כל הגוף'];
  function fresh(list, taken, name) { for (var i = 0; i < list.length; i++) if (!taken.some(function (t) { return t === name(list[i]); })) return list[i]; return list[0]; }
  function go(ph, screen, back) { ph.screen = screen; ph.scrollTop = 0; ph.dir = back ? 'back' : 'fwd'; ph.navOpen = false; ph.sheetKind = null; }
  function open(ph, k, mode, d, extra) {
    ph.ed = { k: k, mode: mode, d: d, orig: mode === 'adapt' ? '' : snap(d), title: d.name, from: ph.screen };
    if (mode === 'adapt') ph.ed.mode = 'him';
    if (extra) for (var x in extra) ph.ed[x] = extra[x];
    ph.bo = null; go(ph, 'editor');
  }
  function num(v) { var n = parseInt(String(v).replace(/\D/g, ''), 10); return isNaN(n) ? 0 : n; }
  function sheet(ph, kind, arg) { ph.sheetKind = kind; ph.sheetArg = arg; ph.saved = false; }
  function leaveEditor(ph) { var tplMode = ph.ed.mode === 'tpl' || ph.ed.mode === 'newtpl'; go(ph, tplMode ? (ph.ed.mode === 'tpl' ? 'tview' : 'library') : 'cedit', true); ph.ed = null; ph.bo = null; }
  function putTpl(k, d, id) { var t = { id: id, name: String(d.name).trim(), list: d.list, cl: [] }; if (k === 'm') { t.goal = d.goal; t.kcal = d.kcal; } else t.aer = d.aer; return t; }
  function reveal(ph, id) { ph.reveal = id; }

  function act(ph, p) {
    var v = p[1], S = st(), ed = ph.ed, d = ed && ed.d, s = ph.sd, t;
    if (v === 'stay') return;
    if (v === 'show') { ph.bo = p[2]; return; }
    if (v === 'cedit') { ph.cd = {}; go(ph, 'cedit'); if (p[2]) reveal(ph, 'plan-' + p[2]); }
    else if (v === 'lib') { ph.lib = p[2] || ph.lib || 'm'; if (ph.screen !== 'library') go(ph, 'library'); }
    else if (v === 'tolib') { ph.bo = null; go(ph, 'library', true); }
    else if (v === 'view') { ph.tv = { k: p[2], id: p[3] }; ph.bo = null; go(ph, 'tview'); }
    else if (v === 'open') { ph.bo = ph.bo === p[2] ? null : p[2]; if (ph.bo) reveal(ph, ph.bo); }
    else if (v === 'opts') sheet(ph, 'b-opts', p[2]);
    else if (v === 'pay') sheet(ph, 'b-pay');
    else if (v === 'paypick') { ph.cd = ph.cd || {}; ph.cd.p = p[2] === S.payT ? null : p[2]; ph.sheetKind = null; reveal(ph, 'plan-p'); }
    else if (v === 'pick') { ph.pk = { k: p[2], how: p[3] }; sheet(ph, 'b-pick'); }
    else if (v === 'picked') {
      t = find(tpls(ph.pk.k), p[2]); var np = fromTpl(ph.pk.k, t);
      if (ph.pk.how === 'give') { ph.cd[ph.pk.k] = np; ph.sheetKind = null; } else open(ph, ph.pk.k, 'adapt', np);
    }
    else if (v === 'edithim') { var c = clone(plan(ph, p[2])); open(ph, p[2], tplOf(p[2], c) ? 'him' : 'own', c); }
    else if (v === 'newown') { open(ph, p[2], 'newown', p[2] === 'm' ? { tpl: null, name: 'תפריט של ' + first(), goal: plan(ph, 'm').goal, kcal: plan(ph, 'm').kcal, list: [] } : { tpl: null, name: 'תוכנית של ' + first(), list: [], aer: null }); }
    else if (v === 'newtpl') { open(ph, p[2], 'newtpl', p[2] === 'm' ? { name: '', goal: 'חיטוב', kcal: 1800, list: [] } : { name: '', list: [], aer: null }); }
    else if (v === 'edittpl') { t = find(tpls(ph.tv.k), ph.tv.id); var keep = ph.bo, dd = clone(t); delete dd.cl; open(ph, ph.tv.k, 'tpl', dd, { id: t.id }); if (keep) ph.bo = keep; }
    else if (v === 'goal') d.goal = p[2];
    else if (v === 'revert') { t = tplOf(ed.k, d); var df = diffs(ed.k, t, d)[+p[2]]; if (df) df.undo(); }
    /* ארוחה */
    else if (v === 'meal') { var m0 = p[2] && find(d.list, p[2]); ph.sd = m0 ? { id: m0.id, name: m0.name } : { name: fresh(d.list.length ? NEWM : ['ארוחת בוקר'], d.list.map(function (m) { return m.name; }), String) }; sheet(ph, 'b-meal'); }
    else if (v === 'mealok') {
      if (!s.name.trim()) s.err = 1;
      else { if (s.id) find(d.list, s.id).name = s.name.trim(); else { var nm = { id: uid(), name: s.name.trim(), time: '', eaten: false, groups: [] }; d.list.push(nm); ph.bo = nm.id; reveal(ph, nm.id); } ph.sheetKind = null; }
    }
    else if (v === 'mealdel') { if (foods(find(d.list, s.id)).length) sheet(ph, 'b-mealdel'); else act(ph, ['b', 'mealgone']); }
    else if (v === 'mealgone') { d.list.splice(idx(d.list, s.id), 1); ph.sheetKind = null; }
    /* מאכל */
    else if (v === 'food') {
      var mm = find(d.list, p[2]), f = p[3] && byFood(foods(mm), p[3]), all = foods(mm).map(function (x) { return x.it[0]; });
      var it = f ? f.it : fresh(NEWF, all, function (x) { return x[0]; });
      ph.sd = { id: f ? it[6] : null, meal: mm.id, name: it[0], q: it[1] || '', unit: it[7] === 'u' ? 'u' : 'g', p: it[2], c: it[3], f: it[4], kc: it[5], how: f ? f.how.slice(0, 3) === 'alt' ? 'alt' : f.how : 'eat', alt: f && f.how.slice(0, 3) === 'alt' ? f.g.id : null };
      ph.sd.was = ph.sd.how + (ph.sd.alt || ''); sheet(ph, 'b-food');
    }
    else if (v === 'unit') s.unit = p[2];
    else if (v === 'how') { s.how = p[2]; if (s.how === 'alt' && !s.alt) s.alt = altGroups(ph)[0].id; if (s.how === 'free') reveal(ph, null); }
    else if (v === 'alt') s.alt = p[2];
    else if (v === 'foodok') {
      if (!s.name.trim()) s.err = 1;
      else {
        var ml = find(d.list, s.meal), free = s.how === 'free', now = foods(ml), old = s.id && byFood(now, s.id);
        var ni = free ? [s.name.trim(), 0, 0, 0, 0, 0, s.id || uid()] : [s.name.trim(), num(s.q), num(s.p), num(s.c), num(s.f), num(s.kc), s.id || uid()];
        if (!free && s.unit === 'u') ni[7] = 'u';
        if (old && s.was === s.how + (s.how === 'alt' ? s.alt : s.alt || '')) old.g.items[old.g.items.indexOf(old.it)] = ni;
        else {
          var at = old ? ml.groups.indexOf(old.g) : ml.groups.length, target = s.how === 'alt' && find(ml.groups, s.alt);
          if (old) dropFood(ml, s.id);
          if (target) { target.items.push(ni); delete target.pick; }
          else ml.groups.splice(Math.min(at + (old && old.g.items.length ? 1 : 0), ml.groups.length), 0, { id: uid(), type: free ? '' : typeOf(ni), rule: '', free: free, opt: s.how === 'opt', items: [ni] });
        }
        ph.sheetKind = null; ph.bo = ml.id; reveal(ph, ni[6]);
      }
    }
    else if (v === 'fooddel') { dropFood(find(d.list, s.meal), s.id); ph.sheetKind = null; }
    /* אימון ותרגיל */
    else if (v === 'ex') {
      var w1 = find(d.list, p[2]), e1 = p[3] && find(w1.ex, p[3]);
      if (e1) { ph.sd = clone(e1); ph.sd.wo = w1.id; } else { var ne = fresh(NEWE, w1.ex.map(function (x) { return x.name; }), function (x) { return x[0]; }); ph.sd = { wo: w1.id, name: ne[0], sets: ne[1], reps: ne[2], mode: 'reps', t: 45, tu: 's' }; }
      sheet(ph, 'b-ex');
    }
    else if (v === 'exmode') s.mode = p[2];
    else if (v === 'extu') s.tu = p[2];
    else if (v === 'exok') {
      if (!s.name.trim()) s.err = 1;
      else {
        var w2 = find(d.list, s.wo), was = s.id && find(w2.ex, s.id), e2 = was || ex(s.name.trim(), 1, '12');
        e2.name = s.name.trim(); e2.sets = num(s.sets) || 1; e2.mode = s.mode; e2.reps = String(s.reps).trim().replace(/-/g, '–') || '12'; e2.t = num(s.t) || 45; e2.tu = s.tu;
        if (!was) { w2.ex.push(e2); reveal(ph, e2.id); }
        ph.sheetKind = null; ph.bo = w2.id;
      }
    }
    else if (v === 'exdel') { var w3 = find(d.list, s.wo); w3.ex.splice(idx(w3.ex, s.id), 1); ph.sheetKind = null; }
    else if (v === 'wo') { var w4 = p[2] && find(d.list, p[2]); ph.sd = w4 ? { id: w4.id, name: w4.name, from: w4.from, to: w4.to } : { name: 'אימון ' + 'ABCDEFGH'.charAt(Math.min(d.list.length, 7)) + ' – ' + NEWW[d.list.length % 3], from: null, to: null }; sheet(ph, 'b-wo'); }
    else if (v === 'from') { var a = +p[2]; if (s.from === a) s.from = s.to = null; else { s.from = a; if (s.to === null || s.to < a) s.to = a; } }
    else if (v === 'to') { var b = +p[2]; if (s.from === null) s.from = b; s.to = b; if (s.from > b) s.from = b; }
    else if (v === 'wook') {
      if (!s.name.trim()) s.err = 1;
      else { var w5 = s.id && find(d.list, s.id); if (!w5) { w5 = wo('', null, null, []); d.list.push(w5); reveal(ph, w5.id); } w5.name = s.name.trim(); w5.from = s.from; w5.to = s.to; ph.bo = w5.id; ph.sheetKind = null; }
    }
    else if (v === 'wodel') { d.list.splice(idx(d.list, s.id), 1); ph.sheetKind = null; }
    else if (v === 'aer') { ph.sd = d.aer ? { id: 1, name: d.aer.kind, times: d.aer.times, min: d.aer.min } : { name: 'ריצה', times: 2, min: 30 }; sheet(ph, 'b-aer'); }
    else if (v === 'aerok') { d.aer = { kind: s.name.trim(), times: Math.min(7, num(s.times)), min: num(s.min) }; ph.sheetKind = null; }
    else if (v === 'aerdel') { d.aer = null; ph.sheetKind = null; }
    /* יציאה ושמירה */
    else if (v === 'leave') {
      if (ph.screen === 'editor') { if (edDirty(ph) && ed.orig !== '') sheet(ph, 'b-leave', 'e'); else leaveEditor(ph); }
      else if (cdDirty(ph)) sheet(ph, 'b-leave', 'c');
      else { ph.cd = null; go(ph, 'profile', true); }
    }
    else if (v === 'gone') { if (ph.screen === 'editor') leaveEditor(ph); else { ph.cd = null; go(ph, 'profile', true); } }
    else if (v === 'save') {
      if (!String(d.name).trim()) { ed.nameErr = 1; ph.stage.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (ed.mode === 'tpl') { t = find(tpls(ed.k), ed.id); if (linked(ed.k, t).length) sheet(ph, 'b-saveq'); else act(ph, ['b', 'all']); }
      else if (ed.mode === 'newtpl') { var nid = uid(); tpls(ed.k).push(putTpl(ed.k, d, nid)); ph.hint = 'התבנית נשמרה'; leaveEditor(ph); reveal(ph, nid); }
      else { ph.cd[ed.k] = d; leaveEditor(ph); }
    }
    else if (v === 'all') {
      t = find(tpls(ed.k), ed.id); var prev = clone(t), nx = putTpl(ed.k, d, t.id), n = linked(ed.k, t).length; nx.cl = t.cl;
      tpls(ed.k)[idx(tpls(ed.k), t.id)] = nx;
      onIt(ed.k, t).forEach(function (id) { h.as(id, function () { give(ed.k, rebase(ed.k, prev, nx, cur(ed.k))); }); if (id === 'daniel') nudge(ph); });
      ph.hint = n ? (n === 1 ? 'מתאמן אחד עודכן' : n + ' מתאמנים עודכנו') : 'התבנית נשמרה'; leaveEditor(ph);
    }
    else if (v === 'asnew') { ph.sd = { name: d.name + (tpls(ed.k).some(function (x) { return x.name === d.name; }) ? ' 2' : '') }; sheet(ph, 'b-name'); }
    else if (v === 'named') { d.name = s.name; var id2 = uid(); tpls(ed.k).push(putTpl(ed.k, d, id2)); ph.tv = { k: ed.k, id: id2 }; ph.hint = 'התבנית נשמרה'; leaveEditor(ph); }
    else if (v === 'drop') leaveEditor(ph);
    else if (v === 'commit') { ['m', 'w'].forEach(function (k) { if (ph.cd[k]) give(k, ph.cd[k]); }); if (ph.cd.p) S.payT = ph.cd.p; var seen = h.who() === 'daniel' && (ph.cd.m || ph.cd.w); ph.cd = null; ph.hint = 'הפרופיל נשמר'; go(ph, 'profile', true); if (seen) nudge(ph); }
  }
  // אחרי שמירה: הכפתור שמעביר לטלפון של המתאמן מהבהב פעם אחת — שם רואים מה השתנה
  function nudge(ph) { var b = ph.root.parentNode.querySelector('.flip-btn'); if (!b) return; b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); setTimeout(function () { b.classList.remove('nudge'); }, 3200); }

  function input(ph, bind, val) {
    var k = bind.slice(3);
    if (bind.slice(0, 2) === 'ms') { if (ph.ms) ph.ms.v[k] = val; return; }                 // טופס המדידה (demo-tiles.js)
    if (bind.slice(0, 2) === 'ed') { if (!ph.ed) return; ph.ed.d[k] = k === 'kcal' ? num(val) : val; }
    else if (ph.sd) ph.sd[k] = /^(q|p|c|f|kc|sets|t|times|min)$/.test(k) ? (String(val).replace(/\D/g, '') === '' ? '' : num(val)) : val;
  }
  function listOf(ph, kind) { var q = kind.split(':'); return q[0] === 'ex' ? find(ph.ed.d.list, q[1]).ex : ph.ed.d.list; }
  function move(ph, kind, id, to) { var l = listOf(ph, kind), i = idx(l, id); if (to < 0 || to >= l.length || to === i) return false; l.splice(to, 0, l.splice(i, 1)[0]); return true; }

  /* ── עדכון חלק: משנים בעמוד רק מה שהשתנה, כדי שפתיחה, סדר ומספרים יזוזו ולא יקפצו ───────── */
  function parse(html) { var d = document.createElement('div'); d.innerHTML = html; return d; }
  function attrs(a, b) {
    var i, n;
    for (i = a.attributes.length - 1; i >= 0; i--) { n = a.attributes[i].name; if (!b.hasAttribute(n)) a.removeAttribute(n); }
    for (i = 0; i < b.attributes.length; i++) { n = b.attributes[i].name; if (a.getAttribute(n) !== b.attributes[i].value) a.setAttribute(n, b.attributes[i].value); }
    if (a.tagName === 'INPUT' && a !== document.activeElement && a.value !== b.getAttribute('value')) a.value = b.getAttribute('value') || '';
  }
  function key(n) { return n.nodeType === 1 ? n.getAttribute('data-k') : null; }
  function sync(a, b, still) {
    var olds = [].slice.call(a.childNodes), keyed = {}, free = [];
    olds.forEach(function (n) { var k = key(n); if (k) keyed[k] = n; else free.push(n); });
    var at = a.firstChild, used = [];
    [].slice.call(b.childNodes).forEach(function (n) {
      var k = key(n), o = k ? keyed[k] : null;
      if (!k) for (var i = 0; i < free.length; i++) if (free[i] && free[i].nodeType === n.nodeType && free[i].nodeName === n.nodeName && (n.nodeType !== 1 || (free[i].className.baseVal === undefined ? free[i].className.split(' ')[0] === n.className.split(' ')[0] : true))) { o = free[i]; free.splice(0, i + 1); break; }
      if (o && o.nodeName === n.nodeName) {
        used.push(o);
        if (o.nodeType === 3) { if (o.nodeValue !== n.nodeValue) { o.nodeValue = n.nodeValue; if (!still && a.hasAttribute && a.hasAttribute('data-pop') && a.animate) a.animate([{ scale: 1.14 }, { scale: 1 }], { duration: 340, easing: 'cubic-bezier(.2,0,0,1)' }); } }
        else { attrs(o, n); sync(o, n, still); }
        if (o !== at) a.insertBefore(o, at); else at = at.nextSibling;
      } else { used.push(n); if (k) n.isNew = true; a.insertBefore(n, at); }
    });
    olds.forEach(function (n) { if (used.indexOf(n) < 0 && n.parentNode === a) a.removeChild(n); });
  }
  function tops(root) {
    var out = new Map(), sc = root.offsetHeight ? root.getBoundingClientRect().height / root.offsetHeight : 1;
    root.querySelectorAll('[data-k]').forEach(function (n) { var p = n.parentNode.closest('[data-k]'); out.set(n, (n.getBoundingClientRect().top - (p || root).getBoundingClientRect().top) / (sc || 1)); });
    return out;
  }
  function patch(root, html, still) {
    var before = still ? null : tops(root);
    sync(root, parse(html), still);
    if (still) return;
    var after = tops(root), ease = 'cubic-bezier(.2,0,0,1)';
    after.forEach(function (y, n) {
      if (n.isNew) { n.isNew = false; n.animate([{ opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1 }], { duration: 300, easing: ease }); return; }
      var dy = before.has(n) ? before.get(n) - y : 0;
      if (Math.abs(dy) > 0.5) n.animate([{ translate: '0 ' + dy.toFixed(1) + 'px' }, { translate: '0 0' }], { duration: 300, easing: ease });
    });
  }

  /* ── גרירה לסידור מחדש ─────────────────────────────────────────────── */
  function wire(ph, render) {
    ph.root.addEventListener('input', function (e) { var b = e.target.getAttribute && e.target.getAttribute('data-bind'); if (b) { input(ph, b, e.target.value); render(); } });
    ph.root.addEventListener('keydown', function (e) {
      if (e.target.hasAttribute('data-bind') && e.key === 'Enter') { e.preventDefault(); e.target.blur(); return; }
      var g = e.target.getAttribute('data-drag');
      if (!g || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
      e.preventDefault();
      var c = g.lastIndexOf(':'), kind = g.slice(0, c), id = g.slice(c + 1);
      if (move(ph, kind, id, idx(listOf(ph, kind), id) + (e.key === 'ArrowUp' ? -1 : 1))) { render(); var hnd = ph.stage.querySelector('[data-drag="' + g + '"]'); if (hnd) hnd.focus(); }
    });
    ph.stage.addEventListener('pointerdown', function (e) {
      var hd = e.target.closest('[data-drag]'); if (!hd || e.button) return;
      e.preventDefault();
      var g = hd.getAttribute('data-drag'), c = g.lastIndexOf(':'), kind = g.slice(0, c), id = g.slice(c + 1);
      var item = hd.closest('[data-k="' + id + '"]'), box = item.parentNode, kids = [].slice.call(box.children).filter(function (n) { return n.hasAttribute('data-k'); });
      if (kids.length < 2) return;
      var from = kids.indexOf(item), to = from, sc = item.getBoundingClientRect().height / item.offsetHeight || 1;
      var top = kids.map(function (n) { return n.offsetTop; }), hgt = kids.map(function (n) { return n.offsetHeight; });
      var gap = from + 1 < kids.length ? top[from + 1] - top[from] : top[from] - top[from - 1] - hgt[from - 1] + hgt[from], y0 = e.clientY, s0 = ph.stage.scrollTop, last = e.clientY, raf = 0;
      box.classList.add('is-sorting'); item.classList.add('is-lift');
      try { hd.setPointerCapture(e.pointerId); } catch (x) { /* מצביע שכבר עזב */ }
      var place = function () {
        var dy = (last - y0) / sc + ph.stage.scrollTop - s0;
        dy = Math.max(top[0] - top[from] - 8, Math.min(top[kids.length - 1] + hgt[kids.length - 1] - top[from] - hgt[from] + 8, dy));
        item.style.transform = 'translateY(' + dy.toFixed(1) + 'px)';
        var mid = top[from] + dy + hgt[from] / 2; to = from;
        kids.forEach(function (n, i) { if (i === from) return; var m = top[i] + hgt[i] / 2, sh = i > from && mid > m ? -gap : i < from && mid < m ? gap : 0; if (sh) to = sh < 0 ? Math.max(to, i) : Math.min(to, i); n.style.transform = sh ? 'translateY(' + sh + 'px)' : ''; });
      };
      var edge = function () { var r = ph.stage.getBoundingClientRect(), v = last < r.top + 46 ? -4 : last > r.bottom - 74 ? 4 : 0; if (v) { ph.stage.scrollTop += v; place(); } raf = requestAnimationFrame(edge); };
      raf = requestAnimationFrame(edge);
      var mv = function (ev) { last = ev.clientY; place(); };
      var up = function () {
        cancelAnimationFrame(raf); hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', up); hd.removeEventListener('pointercancel', up);
        // העמוד נבנה מחדש כשהשורות עוד במקום שהאצבע השאירה אותן, והן מחליקות משם למקום הסופי
        if (ph.ed) move(ph, kind, id, to);
        ph._page = null; render();
      };
      hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up);
    });
  }
  function clear(ph) { ph.ed = ph.cd = ph.sd = ph.pk = ph.tv = ph.bo = ph.reveal = null; ph.lib = 'm'; }

  return { ltr: ltr, seed: seed, seedMore: seedMore, screens: screens, sheets: sheets, act: act, patch: patch, wire: wire, clear: clear, amt: amt, exLine: exLine, rangeLine: rangeLine, aerLine: aerLine, rng: rng, menuRange: menuRange, mealRange: mealRange, verdict: verdict, foodRows: foodRows, tplOf: tplOf, diffs: diffs, changesLine: changesLine, side: side, fold: fold, chev: chev,
    is: function (s) { return s === 'cedit' || s === 'library' || s === 'tview' || s === 'editor'; } };
};
