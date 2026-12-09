// ===================== Shots YT23 =====================
function glow(p, r, a, c = '#ffd96a') { const q = proj(p); if (!q.vis || a <= 0) return ''; return `<div style="position:absolute;left:${q.x - r}px;top:${q.y - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:radial-gradient(circle,${c}cc 0%,${c}55 35%,${c}00 70%);opacity:${a};mix-blend-mode:screen;z-index:20"></div>` }
function fire(x, y, t, a = 1, s = 1) { if (a <= 0) return ''; let h = '';
  for (let k = 0; k < 10; k++) { const ph = ((t * 1.6 + k / 10) % 1), r = (40 + 50 * (1 - ph)) * s, xx = x + (MG.rnd(k * 3.3) - .5) * 80 * s + 14 * Math.sin(t * 9 + k), yy = y - 170 * ph * s;
    h += `<div style="position:absolute;left:${xx - r}px;top:${yy - r}px;width:${2 * r}px;height:${2 * r * 1.3}px;border-radius:50% 50% 45% 45%;background:radial-gradient(circle at 50% 60%,#fff3a0 0%,#ffb030 35%,#ff5020aa 60%,#ff502000 75%);opacity:${a * (1 - ph * .8)};mix-blend-mode:screen;z-index:1450"></div>` }
  for (let k = 0; k < 5; k++) { const ph = ((t * .4 + k / 5) % 1), r = (60 + 120 * ph) * s; h += `<div style="position:absolute;left:${x - r + 40 * Math.sin(k)}px;top:${y - 200 * s - 300 * ph * s - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:radial-gradient(circle,#3a3a44aa 0%,#3a3a4400 70%);opacity:${a * (1 - ph) * .8};z-index:1440"></div>` }
  return h }
function quoteCard(t, t0, t1, txt, who) { if (t < t0 || t > t1) return ''; return `<div style="position:absolute;left:260px;right:260px;top:150px;transform:scale(${pop(t, t0, .4) * fade(t, t1 - .2, t1)});background:#fff;border:8px solid ${OL};border-radius:34px;box-shadow:0 14px 0 #2417264d;padding:34px 46px;z-index:2300">
  <div style="font:900 62px/1.15 IB,Arial;color:${OL}">“${txt}”</div><div style="margin-top:18px;font:900 36px IB,Arial;color:#3f6fb5">— ${who}</div></div>` }
// Icon-Karte (Emoji gross in weisser Karte)
function iconCard(x, y, t, t0, t1, e, lab, rot = -4, s = 230) { if (t < t0 || t > t1) return ''; return `<div style="position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%) scale(${pop(t, t0) * fade(t, t1 - .2, t1)}) rotate(${rot}deg);z-index:2200;text-align:center"><div style="width:${s}px;height:${s}px;border-radius:40px;background:#fff;border:8px solid ${OL};box-shadow:0 12px 0 #2417264d;display:flex;align-items:center;justify-content:center;font-size:${s * .6}px">${e}</div>${lab ? `<div style="margin-top:12px">${PILL(lab, '#241726', '#ffd166', 40)}</div>` : ''}</div>` }
const NUMF = (pre = '', suf = '') => v => pre + Math.round(v).toLocaleString('en-US') + suf;
const sparkAt = (p, t, a = 1, n = 9, R = 90, seed = 3) => sparkles(p, t, n, R, a, seed);

// ---------- weitere Figuren ----------
Object.assign(LOOK, {
  pilot: {jacket: '#1e2a44', pants: '#1e2a44', boots: '#111118', hat: 'cap', cap: '#1e2a44', skin: SK[1], buttons: '#ffd166'},
  fakecop: {jacket: '#1e2230', pants: '#1a1d28', boots: '#111118', hat: 'cap', cap: '#14161e', skin: SK[0], buttons: '#8a8e96'},
  fakecop2: {jacket: '#1e2230', pants: '#1a1d28', boots: '#111118', hat: 'cap', cap: '#14161e', skin: SK[2], buttons: '#8a8e96'},
  suit: {jacket: '#2a2e3a', pants: '#2a2e3a', boots: '#18181e', hat: 'hair', hair: '#3a2a20', skin: '#f2cfa8'},
  suit2: {jacket: '#3a3448', pants: '#2a2e3a', boots: '#18181e', hat: 'hair', hair: '#c8a060', skin: '#f2cfa8'},
  sales: {jacket: '#1c1c24', pants: '#1c1c24', boots: '#1c1c24', hat: 'hair', hair: '#6a4a30', skin: SK[1], dress: '#1c1c24'},
  sales2: {jacket: '#5a6478', pants: '#2f3442', boots: '#1d1d24', hat: 'hair', hair: '#d6a24a', skin: SK[0], dress: '#5a6478'},
  heels1: {jacket: '#c25a7a', pants: '#3b3f52', boots: '#c0303a', hat: 'hair', hair: '#f0d060', skin: SK[2], dress: '#c25a7a'},
  heels2: {jacket: '#3f6fb5', pants: '#3b3f52', boots: '#c0303a', hat: 'hair', hair: '#2a2020', skin: SK[1], dress: '#3f6fb5'},
  makeup: {jacket: '#e0a040', pants: '#3b3f52', boots: '#4a3426', hat: 'hair', hair: '#c0303a', skin: SK[0], dress: '#e0a040'},
  trader: {jacket: '#3a3f55', pants: '#2a2e3a', boots: '#18181e', hat: 'hair', hair: '#2a2020', skin: SK[1]},
  trader2: {jacket: '#5a4a3a', pants: '#2a2e3a', boots: '#18181e', hat: 'hair', hair: '#8a8a90', skin: SK[0]},
  capman: {jacket: '#3a3f46', pants: '#2a2e36', boots: '#18181e', hat: 'cap', cap: '#e8e8ee', skin: SK[0]},
  visitor: {jacket: '#e8e2d6', pants: '#3b3f52', boots: '#4a3426', hat: 'hair', hair: '#2a2020', skin: SK[2]},
});
const F = (o, x, z, t, ex = {}, fo = {}) => P(o, x, z, Object.assign({expr: 'neutral', blink: blink(t, (x * 3 + z) | 0)}, fo), ex);

// ---------- Shot-Fabriken ----------
const camW = X => (a, b) => mv(cm([X + a[0], a[1], a[2]], [X + a[3], a[4], a[5]], a[6] || 40), cm([X + b[0], b[1], b[2]], [X + b[3], b[4], b[5]], b[6] || 40));
const camC = X => a => cm([X + a[0], a[1], a[2]], [X + a[3], a[4], a[5]], a[6] || 40);
function FAC(set, light, state) { return o => ({set, light: o.light || light, dof: o.dof || 0, cam: o.cam, camFn: o.camFn, focus: o.focus,
  upd: (t, i) => { state(t, typeof o.st == 'function' ? o.st(t, i) : (o.st || {})); if (o.upd) o.upd(t, i) },
  people: o.people, ui: o.ui, sfx: o.sfx || (i => []), shake: o.shake, ov: o.ov, clouds: o.clouds, hard: o.hard}) }
const APS = FAC('APRON', 'night', apronState), STS = FAC('STORE', 'golden', (t, o) => storeState(o)), HTS = FAC('HOTEL', 'day', () => 0),
  MUS = FAC('MUSEUM', 'night', (t, o) => museumState(o)), CAS = FAC('CASTLE', 'night', castleState), RDS = FAC('ROADSIDE', 'day', () => 0),
  CTS = FAC('COURT', 'day', () => 0), VTS = FAC('VAULT', 'day', (t, o) => vaultState(o)), STR = FAC('STREET', 'day', (t, o) => { streetState(o); street2(t, o) });
const AW = camW(AX), JW = camW(JX), HW = camW(HX), MW = camW(MX), CW = camW(CX), RW = camW(RDX), KW = camW(KX), VW = camW(VX), SW = camW(SX);
// zwei Einstellungen (auch Setwechsel) in einer Zeile: Wechsel bei Wort re
function SPLIT(a, b, re, dt = -.15) { const sp = i => wt(i, re) + dt, pick = (t, i) => t < sp(i) ? a : b;
  return {set: (t, i) => pick(t, i).set, light: (t, i) => pick(t, i).light, dof: a.dof || b.dof || 0,
    cam: i => { const ca = a.cam(i), cb = b.cam(i); return [{t0: Lt(i).start, a: ca.a, b: ca.b}, {t0: sp(i), a: cb.a, b: cb.b, cut: true}] },
    upd: (t, i) => { const s = pick(t, i); if (s.upd) s.upd(t, i) }, people: (t, i, u) => { const s = pick(t, i); return s.people ? s.people(t, i, u) : [] },
    ui: (t, i) => { const s = pick(t, i); return s.ui ? s.ui(t, i) : '' }, ov: (t, i) => { const s = pick(t, i); return s.ov ? s.ov(t, i) : '' },
    sfx: i => a.sfx(i).concat(b.sfx(i)), shake: b.shake || a.shake} }
// Strasse: Zusatz-Autos (Taxi, Fluchtautos)
const TAXI = car(STREET, '#1c1c22', {taxi: true}), GCAR1 = car(STREET, '#3f6fb5'), GCAR2 = car(STREET, '#c8ccd4');
[TAXI, GCAR1, GCAR2].forEach(c => c.traverse(m => { if (m.isMesh) m.castShadow = true }));
function street2(t, o) { [['taxi', TAXI], ['g1', GCAR1], ['g2', GCAR2]].forEach(([k, c]) => { const p = o[k]; c.visible = !!p; if (p) { c.position.set(SX + p[0], 0, p[1]); c.rotation.y = p[2] || 0 } }) }
const u01 = (t, i, a = 0, b = 1) => { const s = Lt(i).start, d = nextStart(i) - s; return cl((t - s - a * d) / ((b - a) * d), 0, 1) };

// ===================== Hook (Cannes) =====================
const HOOK_HTML = `<div style="display:inline-block;font:900 100px/1.0 IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 8)},0 12px 24px #0007"><span style="color:#ffd166">$136 MILLION IN JEWELS</span><br><span style="font-size:70px">…STOLEN IN 60 SECONDS</span></div>`;
const CAP = (t, x, z, e = 'stern', ex = {}, fo = {}) => F('capman', x, z, t, Object.assign({seed: 77}, ex), Object.assign({expr: e}, fo));
SHOT.h_hook = SPLIT(
  HTS({cam: i => HW([-5, 2.1, -1.8, -2.4, 1.9, -8], [-2, 2.0, -2.8, -.6, 1.9, -8.5], 42),
    people: (t, i) => { const u = u01(t, i, 0, .45); return [CAP(t, HX + lerp(-5, -.4, ez(u)), -7.2, 'stern', {y: .6}, {mode: u < 1 ? 'march' : 'stand', phase: t * 1.4, wave: t > wt(i, /pistol/i) ? .9 : undefined})] },
    sfx: i => [{k: 'whoosh', t: .2, d: .6}, {k: 'pop', t: wt(i, /pistol/i)}]}),
  STS({st: (t, i) => ({sea: true, sign: 'DIAMOND SHOW', empty: t > wt(i, /gone/i) - .1 ? [1, 1, 1, 0] : t > wt(i, /million/i) ? [0, 1, 0, 0] : null}),
    cam: i => JW([4.5, 2.2, 5.5, 0, 1.2, -2.6, 42], [2.5, 2.6, 7.5, 0, 1.2, -2.6, 46]),
    people: (t, i) => [CAP(t, JX + lerp(1.4, .3, u01(t, i, .4, .9)), -1.2, 'grin', {}, {wave: .9, mode: 'stand'}), F('guard', JX - 4, -.4, t, {seed: 31}, {expr: t > wt(i, /gone/i) ? 'shock' : 'nervous'})],
    ui: (t, i) => counter(960, 560, t, wt(i, /one/i, 0) - .2, nextStart(i) + 1, wt(i, /hundred/i) - .3, wt(i, /dollars/i), 0, 136000000, fmt$, 130) +
      pillAt(1520, 330, t, wt(i, /sixty/i) - .1, nextStart(i), '⏱ ~60 SEC', '#c0303a', '#fff', 50) + sparkAt([JX, 1.4, -2.6], t, cl((t - wt(i, /jewels/i)) * 3, 0, 1)),
    sfx: i => [{k: 'impact', t: wt(i, /sixty/i)}, {k: 'cash', t: wt(i, /dollars/i)}, {k: 'whoosh', t: wt(i, /gone/i), d: .5}]}),
  /sixty/i);
SHOT.h_list = STS({st: {sea: true, sign: 'DIAMOND SHOW', empty: [1, 1, 1, 0]}, cam: i => JW([0, 3.4, 9, 0, 1.2, -3, 44], [0, 4.2, 11, 0, 1.2, -3, 48]),
  people: (t, i) => [F('guard', JX - 1.2, -.2, t, {seed: 31}, {expr: 'shock'}), F('guard', JX + 1.6, .2, t, {seed: 32}, {expr: 'dazed'})],
  ui: (t, i) => stampAt(960, 300, t, wt(i, /one/i) - .05, '#1', '#c0303a', 150, -8, wt(i, /five/i) - .1) + bigText(960, 300, t, wt(i, /five/i) - .05, nextStart(i), '5 MORE BEFORE THAT…', 96, '#ffd166', -3),
  sfx: i => [{k: 'impact', t: wt(i, /one/i)}, {k: 'pop', t: wt(i, /five/i)}]});
const TEASE = [['✈️', /runway/i], ['🎭', /latex/i], ['🥪', /sandwich/i], ['👠', /heels/i], ['🪓', /axe/i]];
SHOT.h_teaser = HTS({cam: i => HW([-30, 3, 10, -10, 4, -8, 42], [20, 3, 10, 10, 4, -8, 42]),
  ui: (t, i) => { let h = ''; TEASE.forEach(([e, re], k) => { const t0 = wt(i, re) - .1; h += iconCard(300 + k * 330, 360, t, t0, 1e9, e, '#' + (6 - k), k % 2 ? 4 : -4, 220) }); return h },
  sfx: i => TEASE.map(([e, re]) => ({k: 'pop', t: wt(i, re)}))});

// ===================== #6 Brussels Airport =====================
const CARS_IN = (t, i, a = 0, b = 1) => { const u = ez(u01(t, i, a, b)); return [[lerp(30, 12, u), lerp(6, 5.5, u), lerp(0, .1, u)], [lerp(36, 15.5, u), lerp(4, 7.5, u), 0]] };
const CARS_AT = [[12, 5.5, .1], [15.5, 7.5, 0]];
SHOT.br_title = APS({st: {}, cam: i => AW([-10, 6, 34, 2, 2, -6, 40], [-2, 5, 28, 4, 2, -4, 40])});
SHOT.br_plane = APS({st: {}, cam: i => two(i, /armored/i, cm([AX + 14, 2.6, 9], [AX + 4, 2.8, -4], 40), cm([AX + 12, 2.4, 8], [AX + 2, 2.8, -4], 40), cm([AX + 10, 1.8, 9.5], [AX + 7, 1.3, 2.5], 40), cm([AX + 9.5, 1.7, 8.5], [AX + 7, 1.3, 2.5], 38)),
  people: (t, i) => [F('guard', AX + 5.6, 3.6, t, {seed: 41}, {expr: 'neutral', mode: 'stand'}), F('guard', AX + 8.8, 3.6, t, {seed: 42, side: true}, {expr: 'whistle'})],
  ui: (t, i) => labelAt([AX + 2, 5, -4], PILL('✈️ TO ZURICH', '#3f6fb5'), t, UI0(i), wt(i, /armored/i) - .3) + labelAt([AX + 6, 3.6, 1.8], PILL('💎 DIAMONDS', '#241726', '#9fd2f5'), t, wt(i, /diamonds/i) - .1, nextStart(i)),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'pop', t: wt(i, /diamonds/i)}]});
SHOT.br_cars = APS({st: (t, i) => ({cars: CARS_IN(t, i, .15, .95)}), cam: i => AW([8, 2.4, 16, 22, 1, 4], [6, 2.6, 15, 14, 1, 5.5]),
  ui: (t, i) => labelAt([AX + 26, 3.2, 4], PILL('⚠️ HOLE IN THE FENCE', '#c0303a'), t, wt(i, /hole/i) - .1, nextStart(i)) + pillAt(960, 200, t, wt(i, /blue/i) - .1, nextStart(i), '🚨 BLUE LIGHTS', '#2e3a5e'),
  sfx: i => [{k: 'whoosh', t: Lt(i).start + .4, d: 1.4}, {k: 'pop', t: wt(i, /blue/i)}, {k: 'impact', t: wt(i, /hole/i)}]});
const COPS = (t, i, e = 'stern', ex = {}) => [0, 1, 2, 3, 4, 5].map(k => F(k % 2 ? 'fakecop2' : 'fakecop', AX + 6.6 + (k % 3) * 1.1, 6.2 + Math.floor(k / 3) * 1.2, t, {seed: 100 + k}, Object.assign({expr: e, mode: 'stand', wave: k % 2 ? .7 : undefined}, ex)));
SHOT.br_men = APS({st: {cars: CARS_AT}, cam: i => AW([7, 2.0, 15, 9, 1.4, 5.5], [7.6, 2.2, 13.5, 9, 1.4, 5.5], 44),
  people: (t, i) => COPS(t, i, 'stern').map((p, k) => { const t0 = Lt(i).start + k * .12; p.y = 0; p.fo.lift = 60; p.x += (1 - ez(cl((t - t0) * 2, 0, 1))) * 1.5; return p }),
  ui: (t, i) => counter(960, 200, t, wt(i, /eight/i) - .2, nextStart(i), wt(i, /eight/i) - .3, wt(i, /eight/i) + .2, 0, 8, v => Math.round(v) + ' MASKED MEN', 100) + pillAt(960, 330, t, wt(i, /police/i) - .1, nextStart(i), '👮 FAKE POLICE', '#2e3a5e', '#fff', 46),
  sfx: i => [{k: 'thud', t: Lt(i).start + .3}, {k: 'ding', t: wt(i, /eight/i)}, {k: 'pop', t: wt(i, /police/i)}]});
SHOT.br_grab = APS({st: (t, i) => ({cars: CARS_AT, parcels: Math.round(8 * (1 - u01(t, i, .45, .95)))}), cam: i => AW([5, 2.4, 12, 7.5, 1.3, 2], [6, 2.6, 13, 7.5, 1.3, 2.5], 44),
  people: (t, i) => [F('pilot', AX + 9.6, 1.0, t, {seed: 44}, {expr: 'shock', wave: 1}), F('guard', AX + 4.4, 2.4, t, {seed: 41}, {expr: 'shock', wave: 1}),
    F('fakecop', AX + 8.6, 2.0, t, {seed: 100, side: true, mirror: true}, {expr: 'stern'}), F('fakecop2', AX + 8.4, 3.8, t, {seed: 101}, {expr: 'grin', mode: 'march', phase: t * 1.5})],
  ui: (t, i) => counter(960, 200, t, wt(i, /twenty/i) - .8, nextStart(i), wt(i, /hundred/i) - .3, wt(i, /parcels/i), 0, 120, v => Math.round(v) + ' PARCELS', 110) + sparkAt([AX + 7.2, .5, 3.4], t, .8),
  sfx: i => [{k: 'impact', t: wt(i, /gunpoint/i)}, {k: 'whoosh', t: wt(i, /grab/i), d: .4}, {k: 'ding', t: wt(i, /parcels/i)}]});
SHOT.br_time = APS({st: (t, i) => ({parcels: 0, cars: CARS_AT.map(([x, z]) => [lerp(x, x + 22, ei(u01(t, i, .1, .9))), z, 0])}), cam: i => AW([0, 9, 30, 8, 1, 0, 40], [4, 10, 32, 12, 1, 2, 40]),
  ui: (t, i) => stampAt(700, 300, t, wt(i, /shot/i), '0 SHOTS', '#35a862', 90, -6, nextStart(i)) + counter(1300, 300, t, wt(i, /whole/i) - .1, nextStart(i), wt(i, /whole/i), wt(i, /minutes/i), 0, 5, v => '⏱ ' + v.toFixed(0) + ' MIN', 100),
  sfx: i => [{k: 'impact', t: wt(i, /shot/i)}, {k: 'tick', t: wt(i, /whole/i), f: 1}, {k: 'ding', t: wt(i, /minutes/i)}]});
SHOT.br_van = APS({light: 'day', st: {truck: false, parcels: 0}, cam: i => AW([30, 2.2, 22, 34, 1.2, 14], [31, 2.6, 24, 34, 1.2, 14]),
  upd: (t, i) => { BCARS[0].visible = true; BCARS[0].position.set(AX + 34, 0, 14); BCARS[0].rotation.y = .6; BCARS[0].blue.forEach(b => b.material = BLUE_OFF) },
  ui: (t, i) => { const q = proj([AX + 34, 1, 14]); return fire(q.x, q.y + 40, t, ez(cl((t - Lt(i).start) * 2, 0, 1)), 1.4) + labelAt([AX + 34, 3.6, 14], PILL('🔥 BURNED OUT', '#c0303a'), t, wt(i, /burned/i) - .1, nextStart(i)) },
  sfx: i => [{k: 'pop', t: wt(i, /burned/i)}]});
SHOT.br_loot = APS({st: {cars: null, parcels: 8}, cam: i => AW([7.2, 1.3, 5.2, 7.2, .3, 3.4, 40], [7.2, 1.6, 6.2, 7.2, .3, 3.4, 44]),
  ui: (t, i) => counter(960, 220, t, Lt(i).start, nextStart(i), wt(i, /fifty/i) - .6, wt(i, /dollars/i), 0, 50000000, fmt$, 130) + pillAt(960, 340, t, Lt(i).start + .2, nextStart(i), '💎 DIAMONDS', '#241726', '#9fd2f5') + sparkAt([AX + 7.2, .5, 3.4], t, 1, 14, 160),
  sfx: i => [{k: 'cash', t: wt(i, /dollars/i)}]});
SHOT.br_end = CTS({cam: i => KW([0, 2.2, 7, 0, 1.6, -3, 44], [0, 2.6, 9, 0, 1.6, -3, 48]),
  people: (t, i) => [F('judge', KX, -4.6, t, {seed: 5, y: .7}, {expr: 'stern'}), ...[0, 1, 2].map(k => F(['thief', 'thief2', 'thief3'][k], KX + 4.2 + k * .9, -1.9, t, {seed: 60 + k}, {expr: 'nervous'}))],
  ui: (t, i) => counter(960, 200, t, wt(i, /thirty/i) - .3, wt(i, /years/i) - .2, wt(i, /thirty/i) - .3, wt(i, /arrested/i), 0, 31, v => Math.round(v) + ' ARRESTS', 100) + pillAt(960, 320, t, wt(i, /three/i), wt(i, /years/i) - .2, '🌍 3 COUNTRIES', '#3f6fb5') +
    bigText(960, 260, t, wt(i, /perfect/i) - .3, nextStart(i), '"ALMOST PERFECT CRIME"', 90, '#ffd166', -3),
  sfx: i => [{k: 'ding', t: wt(i, /arrested/i)}, {k: 'pop', t: wt(i, /three/i)}, {k: 'impact', t: wt(i, /perfect/i)}]});

// ===================== #5 Graff London =====================
const GRST = {sign: 'GRAFF', bank: 'NEW BOND STREET'};
SHOT.gr_title = STR({st: GRST, cam: i => SW([-18, 3, 20, -2, 3, -4], [-10, 2.4, 16, -2, 2.6, -4])});
SHOT.gr_taxi = STR({st: (t, i) => Object.assign({taxi: [lerp(-34, -13.5, ez(u01(t, i, 0, .45))), 1.2, 0]}, GRST), cam: i => SW([-14, 2.2, 13, -8.5, 1.6, -2], [-10, 2.0, 10, -8.5, 1.8, -3]),
  people: (t, i) => t > Lt(i).start + (nextStart(i) - Lt(i).start) * .5 ? [F('suit', lerp(SX - 12, SX - 9.4, u01(t, i, .5, 1)), lerp(-.2, -2.6, u01(t, i, .5, 1)), t, {seed: 21}, {expr: 'smile', mode: 'march', phase: t * 1.3}), F('suit2', lerp(SX - 11, SX - 8.2, u01(t, i, .55, 1)), lerp(0, -2.2, u01(t, i, .55, 1)), t, {seed: 22}, {expr: 'neutral', mode: 'march', phase: t * 1.3 + .4})] : [],
  ui: (t, i) => labelAt(SXc(-8.5, 4.4, -3.9), PILL('💎 GRAFF', '#241726', '#ffd166'), t, wt(i, /graff/i) - .1, nextStart(i)) + pillAt(960, 200, t, UI0(i), wt(i, /graff/i) - .2, '🚕 TAXI', '#e0a020'),
  sfx: i => [{k: 'whoosh', t: Lt(i).start + .2, d: 1.2}, {k: 'pop', t: wt(i, /graff/i)}]});
const SXc = (x, y, z) => [SX + x, y, z];
SHOT.gr_mask = STR({st: GRST, dof: 10, cam: i => SW([-8.8, 1.75, -.2, -8.8, 1.65, -2.6, 36], [-8.8, 1.7, -.8, -8.8, 1.65, -2.6, 32]),
  people: (t, i) => [F('suit', SX - 9.2, -2.6, t, {seed: 21}, {expr: t > wt(i, /real/i) ? 'grin' : 'neutral', look: .3}), F('suit2', SX - 8.2, -2.4, t, {seed: 22}, {expr: 'smile'})],
  ui: (t, i) => stampAt(960, 230, t, wt(i, /real/i), 'FAKE FACES', '#c0303a', 90, -6, wt(i, /makeup/i) - .1) + pillAt(700, 230, t, wt(i, /latex/i) - .1, nextStart(i), '🎭 LATEX', '#c25a7a') + pillAt(1220, 230, t, wt(i, /wigs/i) - .1, nextStart(i), '💇 WIGS', '#e0a020') +
    iconCard(960, 330, t, wt(i, /makeup/i) - .1, wt(i, /latex/i) - .2, '💄', 'MAKEUP ARTIST', -3, 170),
  sfx: i => [{k: 'impact', t: wt(i, /real/i)}, {k: 'pop', t: wt(i, /makeup/i)}, {k: 'pop', t: wt(i, /latex/i)}, {k: 'pop', t: wt(i, /wigs/i)}]});
SHOT.gr_video = CTS({cam: i => KW([-4, 1.8, 4, -6, 1.4, -1], [-3.4, 1.7, 3.2, -6, 1.4, -1], 40), dof: 9,
  upd: (t, i) => showSet('STORE'), people: (t, i) => [F('makeup', JX - 5, -1.2, t, {seed: 11}, {expr: 'smile', wave: .5 + .5 * Math.sin(t * 5)}), F('suit', JX - 6.3, -1.6, t, {seed: 21}, {expr: 'grin'})],
  ui: (t, i) => iconCard(1450, 330, t, wt(i, /music/i) - .1, nextStart(i), '🎬', 'MUSIC VIDEO?', 5, 200) + pillAt(600, 200, t, UI0(i), nextStart(i), 'REPORTEDLY', '#241726', '#ffd166', 40),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'pop', t: wt(i, /music/i)}]});
SHOT.gr_video.set = 'STORE';
SHOT.gr_video.cam = i => JW([-3.4, 1.9, 2.4, -5.6, 1.5, -1.4, 40], [-3.8, 1.8, 1.8, -5.6, 1.5, -1.4, 38]);
SHOT.gr_video.upd = (t, i) => storeState({sign: 'MAKEUP STUDIO', empty: [1, 1, 1, 1]});
SHOT.gr_guns = STS({st: (t, i) => ({sign: 'GRAFF', empty: t > wt(i, /empty/i) ? [1, 1, 0, 0] : null}), cam: i => JW([0, 2.2, 6.5, -1, 1.3, -3], [1, 2.6, 7.5, -1, 1.3, -3], 44),
  people: (t, i) => [F('suit', JX - 1.3, -.4, t, {seed: 21}, {expr: 'stern', wave: t > wt(i, /handguns/i) - .2 ? 1 : undefined}), F('suit2', JX + .9, -.1, t, {seed: 22}, {expr: 'stern', wave: t > wt(i, /handguns/i) ? .8 : undefined}),
    F('sales', JX - 3.2, -3.6, t, {seed: 12}, {expr: t > wt(i, /handguns/i) ? 'shock' : 'smile'})],
  ui: (t, i) => pillAt(960, 200, t, wt(i, /handguns/i) - .1, nextStart(i), '🔫 2 HANDGUNS', '#c0303a', '#fff', 48) + labelAt([JX - 3.2, 2.7, -3.6], PILL('😱 SALESWOMAN', '#c25a7a', '#fff', 34), t, wt(i, /saleswoman/i) - .1, nextStart(i)),
  sfx: i => [{k: 'impact', t: wt(i, /handguns/i)}, {k: 'pop', t: wt(i, /saleswoman/i)}, {k: 'whoosh', t: wt(i, /empty/i), d: .4}]});
SHOT.gr_neck = STS({st: {sign: 'GRAFF'}, dof: 8, cam: i => JW([0, 1.75, -1.3, 0, 1.0, -2.65, 40], [0, 1.6, -1.6, 0, 1.0, -2.65, 34]),
  ui: (t, i) => counter(960, 220, t, UI0(i), nextStart(i), wt(i, /three/i) - .4, wt(i, /pounds/i), 0, 3500000, NUMF('£'), 130) + sparkAt([JX, 1.05, -2.65], t, 1, 12, 220, 7),
  sfx: i => [{k: 'cash', t: wt(i, /pounds/i)}]});
SHOT.gr_loot = STS({st: {sign: 'GRAFF', empty: [1, 1, 1, 1]}, cam: i => JW([-2, 2.6, 6, 0, 1.2, -3], [2, 2.6, 6, 0, 1.2, -3], 44),
  ui: (t, i) => counter(960, 420, t, UI0(i), wt(i, /worth/i) - .1, wt(i, /forty/i) - .4, wt(i, /pieces/i), 0, 43, v => Math.round(v) + ' PIECES', 110) + counter(960, 420, t, wt(i, /worth/i), nextStart(i), wt(i, /worth/i), wt(i, /pounds/i), 0, 40000000, NUMF('£'), 130) +
    stampAt(960, 570, t, wt(i, /biggest/i), 'UK RECORD', '#c0303a', 80, -6),
  sfx: i => [{k: 'ding', t: wt(i, /pieces/i)}, {k: 'cash', t: wt(i, /pounds/i)}, {k: 'impact', t: wt(i, /biggest/i)}]});
SHOT.gr_escape = STR({st: (t, i) => Object.assign({g1: [lerp(-8.5, 30, ei(u01(t, i, .55, 1))), 1.6, 0], g2: t > wt(i, /chain/i) ? [lerp(-20, 4, ez(u01(t, i, .7, 1))), 4.2, 0] : null}, GRST),
  cam: i => SW([-16, 2.2, 13, -8, 1.5, -1], [-6, 2.6, 15, 2, 1.5, 1]),
  people: (t, i) => t < wt(i, /escape/i) ? [F('suit', SX - 9.6, -1.2, t, {seed: 21}, {expr: 'stern', wave: 1}), F('sales', SX - 8.6, -1.4, t, {seed: 12}, {expr: 'shock'}), F('suit2', SX - 7.6, -.8, t, {seed: 22}, {expr: 'grin'})] : [],
  ui: (t, i) => burst(1300, 300, t, wt(i, /shot/i), 'BANG!', '#ffd166', 80, wt(i, /escape/i)) + pillAt(960, 200, t, wt(i, /hostage/i) - .1, wt(i, /shot/i) - .1, '⚠️ HOSTAGE', '#c0303a') + pillAt(960, 200, t, wt(i, /chain/i) - .1, nextStart(i), '🚗 → 🚙 → 🚘', '#241726', '#fff', 54),
  sfx: i => [{k: 'pop', t: wt(i, /hostage/i)}, {k: 'impact', t: wt(i, /shot/i)}, {k: 'whoosh', t: wt(i, /escape/i), d: 1}]});
const DOCK = (t, looks, e = 'nervous') => looks.map((l, k) => F(l, KX + 4.2 + k * .9, -1.9, t, {seed: 60 + k}, {expr: e}));
SHOT.gr_court = CTS({cam: i => KW([-1, 2.0, 6, 2, 1.6, -3, 44], [0, 2.4, 7.5, 2, 1.6, -3, 46]),
  people: (t, i) => [F('judge', KX, -4.6, t, {seed: 5, y: .7}, {expr: 'stern'}), ...DOCK(t, ['suit', 'suit2', 'thief3'])],
  ui: (t, i) => stampAt(960, 220, t, wt(i, /caught/i), 'CAUGHT', '#3f6fb5', 96, -6, wt(i, /twenty/i) - .4) + counter(960, 220, t, wt(i, /twenty/i) - .3, nextStart(i), wt(i, /twenty/i) - .3, wt(i, /years/i), 0, 23, v => 'UP TO ' + Math.round(v) + ' YEARS', 100),
  sfx: i => [{k: 'impact', t: wt(i, /caught/i)}, {k: 'ding', t: wt(i, /years/i)}]});
SHOT.gr_end = STS({st: {sign: 'GRAFF', empty: [1, 1, 1, 1]}, cam: i => JW([0, 1.6, 3, 0, 1.1, -2.6, 40], [0, 1.9, 4.2, 0, 1.1, -2.6, 44]),
  ui: (t, i) => stampAt(960, 260, t, wt(i, /never/i), 'NEVER RECOVERED', '#c0303a', 96, -6), sfx: i => [{k: 'impact', t: wt(i, /never/i)}]});

// ===================== #4 Antwerp =====================
const ANST = {sign: 'OFFICE TO LET', bank: 'DIAMOND CENTRE'};
SHOT.an_title = STR({st: ANST, cam: i => SW([0, 4, 22, 6, 4, -4], [4, 3, 17, 6, 3.6, -4])});
SHOT.an_vault = VTS({st: {drawers: 0}, cam: i => VW([0, 3.0, 9, -.5, 1.4, -2.5, 48], [0, 2.4, 5.5, -.5, 1.4, -2.5, 44]),
  ui: (t, i) => pillAt(960, 200, t, UI0(i), wt(i, /vault/i) - .1, '⬇️ 2 FLOORS UNDERGROUND', '#3a4a8a') + stampAt(960, 230, t, wt(i, /impossible/i), 'IMPOSSIBLE?', '#c0303a', 96, -6),
  sfx: i => [{k: 'whoosh', t: Lt(i).start + .2, d: 1}, {k: 'pop', t: UI0(i)}, {k: 'impact', t: wt(i, /impossible/i)}]});
const SENS = [['🔢', 'COMBINATION', /combination/i], ['🌡️', 'HEAT', /heat/i], ['📡', 'RADAR', /radar/i], ['🧲', 'MAGNETIC', /magnetic/i], ['📳', 'SEISMIC', /seismic/i]];
SHOT.an_sensors = VTS({st: {drawers: 0}, cam: i => VW([1.5, 1.8, 3.6, 3.6, 1.6, -1.2, 42], [1, 2.0, 4.6, 3.6, 1.6, -1.2, 46]),
  ui: (t, i) => { let h = ''; SENS.forEach(([e, l, re], k) => h += iconCard(260 + k * 350, 330, t, wt(i, re) - .1, 1e9, e, l, k % 2 ? 4 : -4, 190)); return h },
  sfx: i => SENS.map(s => ({k: 'beep', t: wt(i, s[2]), f: 700 + 120 * SENS.indexOf(s)}))});
SHOT.an_office = STR({st: ANST, cam: i => two(i, /posing/i, cm(SXc(2, 2.4, 16), SXc(6, 4, -4), 42), cm(SXc(3, 2.2, 14), SXc(6, 4, -4), 40), cm(SXc(5, 1.8, 7), SXc(6, 1.6, -3), 40), cm(SXc(5.5, 1.75, 6), SXc(6, 1.6, -3), 38)),
  people: (t, i) => [F('trader', SX + 5.2, -2.6, t, {seed: 51}, {expr: 'smile'}), F('trader2', SX + 6.6, -2.4, t, {seed: 52}, {expr: 'grin'})],
  ui: (t, i) => labelAt(SXc(6, 7.9, -3.9), PILL('🏢 OFFICE RENTED', '#3f6fb5'), t, wt(i, /office/i) - .1, wt(i, /posing/i) - .3) + pillAt(960, 200, t, wt(i, /traders/i) - .1, nextStart(i), '💼 "DIAMOND TRADERS"', '#241726', '#ffd166') + pillAt(960, 320, t, wt(i, /years/i) - .1, nextStart(i), '📅 YEARS OF PLANNING', '#3a4a8a', '#fff', 42),
  sfx: i => [{k: 'pop', t: wt(i, /office/i)}, {k: 'pop', t: wt(i, /traders/i)}, {k: 'pop', t: wt(i, /years/i)}]});
const TRICK = [['📹', 'HIDDEN CAMERA', /camera/i], ['💨', 'HAIRSPRAY', /hairspray/i], ['🧻', 'TAPE + ALUMINUM', /tape/i]];
SHOT.an_tricks = VTS({st: {drawers: 0}, cam: i => VW([2.6, 1.7, 2.6, 3.7, 1.6, -1.2, 42], [1.6, 1.9, 3.8, 3.7, 1.6, -1.2, 46]),
  people: (t, i) => [F('thief', VX + 2.4, -.2, t, {seed: 61}, {expr: 'grin', wave: .6})],
  ui: (t, i) => { let h = ''; TRICK.forEach(([e, l, re], k) => h += iconCard(420 + k * 540, 330, t, wt(i, re) - .1, 1e9, e, l, k % 2 ? 4 : -4, 200) + stampAt(420 + k * 540, 330, t, wt(i, re) + .9, '✓', '#35a862', 90, -8)); return h },
  sfx: i => TRICK.flatMap(([e, l, re]) => [{k: 'pop', t: wt(i, re)}, {k: 'ding', t: wt(i, re) + .9}])});
SHOT.an_boxes = VTS({st: (t, i) => ({drawers: Math.round(14 * u01(t, i, .05, .45)), out: .45}), cam: i => VW([0, 2.0, 4.5, -.5, 1.2, -3.5, 44], [-.5, 2.4, 5.6, -.5, 1.2, -3.5, 48]),
  people: (t, i) => [F('thief', VX - 2.6, -2.4, t, {seed: 61}, {expr: 'laugh'}), F('thief2', VX + .2, -2.5, t, {seed: 62}, {expr: 'grin'}), F('thief3', VX + 2.4, -2.3, t, {seed: 63}, {expr: 'whistle'})],
  ui: (t, i) => counter(960, 200, t, wt(i, /more/i) - .1, wt(i, /loot/i) - .2, wt(i, /more/i), wt(i, /boxes/i), 0, 100, v => Math.round(v) + '+ BOXES', 110) + counter(960, 200, t, wt(i, /loot/i), nextStart(i), wt(i, /estimated/i), wt(i, /dollars/i), 0, 100000000, v => '>' + fmt$(v), 120),
  sfx: i => [{k: 'ding', t: wt(i, /boxes/i)}, {k: 'cash', t: wt(i, /dollars/i)}]});
SHOT.an_trash = RDS({cam: i => two(i, /inside/i, cm([RDX - 6, 2.4, 9], [RDX, .6, 2], 40), cm([RDX - 3, 1.8, 7], [RDX, .5, 2.2], 40), cm([RDX + .75, .9, 4.2], [RDX + .75, .15, 2.75], 38), cm([RDX + .75, .75, 3.7], [RDX + .75, .15, 2.75], 32), false), dof: 0,
  ui: (t, i) => labelAt([RDX, 1.4, 2.2], PILL('🗑️ TRASH BAG', '#35a862'), t, wt(i, /trash/i) - .1, wt(i, /inside/i) - .3) + labelAt([RDX + .75, .55, 2.75], PILL('🥪 HALF-EATEN SANDWICH', '#e0a020', '#fff', 46), t, wt(i, /sandwich/i) - .1, nextStart(i)),
  sfx: i => [{k: 'thud', t: wt(i, /trash/i)}, {k: 'impact', t: wt(i, /sandwich/i)}]});
SHOT.an_dna = SPLIT(
  RDS({cam: i => RW([.75, .7, 3.6, .75, .15, 2.75, 30], [.75, .6, 3.3, .75, .15, 2.75, 26]),
    ui: (t, i) => iconCard(1450, 360, t, wt(i, /dna/i) - .1, nextStart(i), '🧬', 'DNA MATCH', 4, 200), sfx: i => [{k: 'beep', t: wt(i, /dna/i), f: 900}]}),
  CTS({cam: i => KW([-1, 2.0, 6, 2, 1.6, -3, 44], [0, 2.4, 7.5, 2, 1.6, -3, 46]),
    people: (t, i) => [F('judge', KX, -4.6, t, {seed: 5, y: .7}, {expr: 'stern'}), F('trader', KX + 5, -1.9, t, {seed: 51}, {expr: 'nervous'})],
    ui: (t, i) => labelAt(KXc(5, 2.9, -1.9), PILL('LEONARDO NOTARBARTOLO', '#241726', '#ffd166', 36), t, wt(i, /leonardo/i) - .1, nextStart(i)) + stampAt(960, 220, t, wt(i, /ten/i), '10 YEARS', '#c0303a', 110, -6),
    sfx: i => [{k: 'pop', t: wt(i, /leonardo/i)}, {k: 'impact', t: wt(i, /ten/i)}]}), /leads/i);
SHOT.an_claim = CTS({cam: i => KW([4, 1.9, 2.4, 5, 1.7, -1.9, 40], [4.4, 1.85, 1.8, 5, 1.7, -1.9, 36]), dof: 9,
  people: (t, i) => [F('trader', KX + 5, -1.9, t, {seed: 51}, {expr: 'whistle', look: -.4})],
  ui: (t, i) => bigText(960, 230, t, wt(i, /smaller/i) - .2, wt(i, /experts/i) - .2, '"IT WAS MUCH LESS!"', 90, '#fff', -3) + stampAt(960, 230, t, wt(i, /doubt/i), 'EXPERTS DOUBT IT', '#c0303a', 86, -6),
  sfx: i => [{k: 'pop', t: wt(i, /smaller/i)}, {k: 'impact', t: wt(i, /doubt/i)}]});
SHOT.an_end = VTS({st: {drawers: 14, out: .45}, cam: i => VW([0, 2.2, 4.6, 0, 1.2, -3], [0, 2.8, 6.4, 0, 1.2, -3, 48]),
  ui: (t, i) => stampAt(960, 220, t, wt(i, /never/i), 'NEVER FOUND', '#c0303a', 100, -6, wt(i, /called/i) - .2) + bigText(960, 230, t, wt(i, /heist/i) - .3, nextStart(i), '"HEIST OF THE CENTURY"', 96, '#ffd166', -3),
  sfx: i => [{k: 'impact', t: wt(i, /never/i)}, {k: 'impact', t: wt(i, /heist/i)}]});

// ===================== #3 Harry Winston Paris =====================
const HWST = {sign: 'HARRY WINSTON', bank: 'AVENUE MONTAIGNE'};
SHOT.hw_title = STR({st: HWST, cam: i => SW([-18, 3, 20, -2, 3, -4], [-10, 2.4, 16, -2, 2.6, -4])});
SHOT.hw_before = STS({st: {sign: 'HARRY WINSTON', empty: [1, 0, 1, 0]}, cam: i => JW([0, 3, 9, 0, 1.2, -3, 44], [0, 2.6, 7.5, 0, 1.2, -3, 42]),
  ui: (t, i) => stampAt(960, 240, t, wt(i, /already/i), 'ROBBED IN 2007', '#c0303a', 90, -6), sfx: i => [{k: 'impact', t: wt(i, /already/i)}]});
const HEELS = (t, i, e = 'smile', mode = 'stand', dx = 0) => [F('heels1', SX - 9.6 + dx, -1.4, t, {seed: 31}, {expr: e, mode, phase: t * 1.3}), F('heels2', SX - 8.6 + dx, -1.0, t, {seed: 32}, {expr: e, mode, phase: t * 1.3 + .4}),
  F('thief', SX - 7.5 + dx, -1.3, t, {seed: 61}, {expr: 'stern', mode, phase: t * 1.3 + .2}), F('thief2', SX - 10.6 + dx, -.9, t, {seed: 62}, {expr: 'grin', mode, phase: t * 1.3 + .7})];
SHOT.hw_street = STR({st: HWST, cam: i => SW([-14, 2.2, 12, -8.5, 1.8, -3], [-11, 2.0, 9, -8.5, 1.8, -3]),
  people: (t, i) => HEELS(t, i, 'smile', 'march', lerp(-6, 0, ez(u01(t, i, 0, .8)))),
  ui: (t, i) => pillAt(960, 200, t, UI0(i), nextStart(i), '🌇 LATE AFTERNOON', '#c07a3a') + labelAt(SXc(-8.5, 4.4, -3.9), PILL('💎 HARRY WINSTON', '#241726', '#ffd166'), t, wt(i, /harry/i) - .1, nextStart(i)),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'pop', t: wt(i, /harry/i)}]});
SHOT.hw_heels = STR({st: HWST, dof: 9, cam: i => two(i, /wigs/i, cm(SXc(-9.1, 1.8, 2.2), SXc(-9.1, 1.6, -1.2), 38), cm(SXc(-9.1, 1.75, 1.6), SXc(-9.1, 1.6, -1.2), 34), cm(SXc(-9.1, .7, 1.4), SXc(-9.1, .25, -1.2), 40), cm(SXc(-9.1, .6, 1.1), SXc(-9.1, .25, -1.2), 36), true),
  people: (t, i) => HEELS(t, i, 'grin'),
  ui: (t, i) => pillAt(700, 200, t, wt(i, /women/i) - .1, nextStart(i), '👗 DRESSED AS WOMEN', '#c25a7a') + pillAt(700, 320, t, wt(i, /wigs/i) - .1, nextStart(i), '💇 WIGS', '#e0a020') + pillAt(1250, 320, t, wt(i, /heels/i) - .1, nextStart(i), '👠 HIGH HEELS', '#c0303a'),
  sfx: i => [{k: 'pop', t: wt(i, /women/i)}, {k: 'pop', t: wt(i, /wigs/i)}, {k: 'pop', t: wt(i, /heels/i)}]});
const STAFF = (t, e) => [[-4.6, -3.8], [-2.4, -4.0], [-.6, -4.2], [1.6, -4.0], [3.6, -3.8], [5.4, -3.9]].map(([x, z], k) => F(k % 2 ? 'sales2' : 'sales', JX + x, z, t, {seed: 12 + k}, {expr: e, wave: e == 'shock' ? 1 : undefined}));
SHOT.hw_guns = STS({st: {sign: 'HARRY WINSTON'}, cam: i => JW([0, 2.4, 8.5, 0, 1.4, -3], [.6, 2.6, 9.5, 0, 1.4, -3], 46),
  people: (t, i) => STAFF(t, t > wt(i, /guns/i) ? 'shock' : 'smile').concat([F('heels1', JX - 1.6, 2.6, t, {seed: 31}, {expr: 'stern', wave: 1}), F('thief', JX + 1.6, 2.8, t, {seed: 61}, {expr: 'stern', wave: 1})]),
  ui: (t, i) => counter(960, 200, t, wt(i, /threaten/i) - .1, nextStart(i), wt(i, /about/i) - .2, wt(i, /employees/i), 0, 15, v => Math.round(v) + ' EMPLOYEES', 100) + pillAt(960, 320, t, wt(i, /name/i) - .1, nextStart(i), '📛 THEY KNEW THEIR NAMES', '#c0303a', '#fff', 44),
  sfx: i => [{k: 'impact', t: wt(i, /guns/i)}, {k: 'ding', t: wt(i, /employees/i)}, {k: 'pop', t: wt(i, /name/i)}]});
SHOT.hw_bags = STS({st: (t, i) => ({sign: 'HARRY WINSTON', smash: [1, 1, 1, 1], empty: [u01(t, i) > .25, u01(t, i) > .45, u01(t, i) > .65, u01(t, i) > .8].map(Number)}), cam: i => JW([-5, 2.6, 6, 0, 1.2, -2.6, 44], [5, 2.6, 6, 0, 1.2, -2.6, 44]),
  people: (t, i) => [F('heels2', JX - 3.6, -.9, t, {seed: 32}, {expr: 'grin'}), F('thief2', JX, -1.3, t, {seed: 62}, {expr: 'laugh'}), F('heels1', JX + 3.6, -.9, t, {seed: 31}, {expr: 'grin'})],
  ui: (t, i) => counter(960, 200, t, Lt(i).start, nextStart(i), Lt(i).start, wt(i, /minutes/i), 0, 20, v => '⏱ < ' + Math.round(v) + ' MIN', 100) + [['💍', /rings/i], ['📿', /necklaces/i], ['⌚', /watches/i]].map(([e, re], k) => iconCard(560 + k * 400, 400, t, wt(i, re) - .1, nextStart(i), e, '', k % 2 ? 4 : -4, 170)).join(''),
  sfx: i => [{k: 'tick', t: Lt(i).start + .2, f: 1}, {k: 'pop', t: wt(i, /rings/i)}, {k: 'pop', t: wt(i, /necklaces/i)}, {k: 'pop', t: wt(i, /watches/i)}]});
SHOT.hw_loot = STS({st: {sign: 'HARRY WINSTON', smash: [1, 1, 1, 1], empty: [1, 1, 1, 1]}, cam: i => JW([0, 3.4, 9, 0, 1.2, -3, 44], [0, 4.2, 11, 0, 1.2, -3, 48]),
  people: (t, i) => STAFF(t, 'dazed'),
  ui: (t, i) => counter(960, 200, t, UI0(i), nextStart(i), Lt(i).start, wt(i, /euros/i), 0, 85000000, NUMF('€'), 130) + stampAt(960, 340, t, wt(i, /france/i), 'FRENCH RECORD', '#3f6fb5', 80, -6),
  sfx: i => [{k: 'cash', t: wt(i, /euros/i)}, {k: 'impact', t: wt(i, /france/i)}]});
SHOT.hw_arrest = CTS({cam: i => KW([-1, 2.0, 6, 2, 1.6, -3, 44], [0, 2.4, 7.5, 2, 1.6, -3, 46]),
  people: (t, i) => [F('judge', KX, -4.6, t, {seed: 5, y: .7}, {expr: 'stern'}), ...DOCK(t, ['heels1', 'thief', 'guard'])],
  ui: (t, i) => counter(960, 200, t, wt(i, /twenty/i) - .3, nextStart(i), wt(i, /twenty/i) - .3, wt(i, /arrested/i), 0, 25, v => Math.round(v) + ' ARRESTS', 100) + labelAt(KXc(6, 2.9, -1.9), PILL('🛡️ SECURITY GUARD', '#c0303a', '#fff', 36), t, wt(i, /security/i) - .1, nextStart(i)),
  sfx: i => [{k: 'ding', t: wt(i, /arrested/i)}, {k: 'impact', t: wt(i, /security/i)}]});
SHOT.hw_sewer = RDS({cam: i => RW([-2, 2.4, 7.5, 0, .8, 2.2, 42], [-1, 2.2, 6.6, 0, .7, 2.2, 40]),
  upd: (t, i) => { TRASHBAG.visible = false; SANDWICH.visible = false; DRAIN.visible = true },
  people: (t, i) => [F('cop', RDX - 1.4, 1.4, t, {seed: 84}, {expr: 'shock'}), F('cop2', RDX + 1.4, 1.6, t, {seed: 85}, {expr: 'grin'})],
  ui: (t, i) => pillAt(960, 200, t, UI0(i), nextStart(i), '📅 2011', '#3a4a8a') + labelAt([RDX, .9, 2.6], PILL('🧱 IN CEMENT', '#8a8e96', '#fff', 40), t, wt(i, /cement/i) - .1, nextStart(i)) + sparkAt([RDX, .4, 2.6], t, cl((t - wt(i, /jewels/i)) * 2, 0, 1), 10, 120),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'shimmer', t: wt(i, /jewels/i)}, {k: 'thud', t: wt(i, /cement/i)}]});
SHOT.hw_end = STS({st: {sign: 'HARRY WINSTON', smash: [1, 1, 1, 1], empty: [1, 1, 1, 1]}, cam: i => JW([0, 1.6, 3, 0, 1.1, -2.6, 40], [0, 1.9, 4.2, 0, 1.1, -2.6, 44]),
  ui: (t, i) => stampAt(960, 260, t, wt(i, /missing/i), 'STILL MISSING', '#c0303a', 100, -6), sfx: i => [{k: 'impact', t: wt(i, /missing/i)}]});
// Gully mit Kiste (Roadside-Set, nur in hw_sewer)
const DRAIN = new THREE.Group(); DRAIN.position.set(RDX, 0, 2.6); ROADSIDE.add(DRAIN); DRAIN.visible = false;
G(new THREE.BoxGeometry(1.4, .06, 1.0), col('drainfr', '#5a5e66'), 0, .03, 0, DRAIN); G(new THREE.BoxGeometry(1.2, .07, .8), basic('#1a1a20'), 0, .04, 0, DRAIN);
G(new THREE.BoxGeometry(.7, .25, .45), col('cement', '#a8a8a0'), 0, .16, 0, DRAIN); gem(DRAIN, .08, -.15, .36, 0); ring(DRAIN, .15, .29, 0, .06);
const _rdsOld = SHOT.an_trash.upd; [SHOT.an_trash, SHOT.an_dna].forEach(s => { const u = s.upd; s.upd = (t, i) => { TRASHBAG.visible = true; SANDWICH.visible = true; DRAIN.visible = false; if (u) u(t, i) } });

// ===================== #2 Dresden =====================
SHOT.dr_title = CAS({light: 'night', st: {}, cam: i => CW([-30, 6, 24, -10, 6, -6], [-18, 4, 20, -10, 5, -6])});
SHOT.dr_room = MUS({light: 'day', st: {}, cam: i => MW([-5, 2.6, 8, 0, 2.6, -6, 44], [3, 2.4, 6.5, 0, 2.2, -4, 42]),
  ui: (t, i) => pillAt(960, 200, t, UI0(i), nextStart(i), '👑 GREEN VAULT', '#2f8a5a') + pillAt(960, 320, t, wt(i, /seventeen/i) - .1, nextStart(i), '📜 1700s', '#c07a3a', '#fff', 42) + sparkAt([MX, 1.3, -1.5], t, 1, 10, 160),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'shimmer', t: wt(i, /jewels/i)}, {k: 'pop', t: wt(i, /seventeen/i)}]});
SHOT.dr_fire = CAS({st: (t, i) => ({dark: t > wt(i, /dark/i) - .2}), cam: i => two(i, /streetlights/i, cm([CX + 8, 2.2, 13], [CX + 4, 1.2, 6], 40), cm([CX + 7, 2.0, 11], [CX + 4, 1.2, 6], 38), cm([CX - 14, 5, 22], [CX - 14, 4, -4], 44), cm([CX - 14, 4.4, 19], [CX - 14, 4, -4], 42), true),
  ui: (t, i) => { const q = proj([CX + 4, 1.4, 6]); return (t < wt(i, /streetlights/i) - .2 ? fire(q.x, q.y, t, ez(cl((t - wt(i, /fire/i)) * 2, 0, 1)), 1.4) : '') + pillAt(960, 200, t, Lt(i).start + .2, wt(i, /fire/i) - .1, '🕓 EARLY MORNING', '#3a4a8a') + pillAt(960, 200, t, wt(i, /power/i) - .1, wt(i, /streetlights/i) - .3, '⚡ POWER BOX ON FIRE', '#c0303a') + stampAt(960, 220, t, wt(i, /dark/i), 'LIGHTS OUT', '#241726', 96, -6) },
  sfx: i => [{k: 'pop', t: Lt(i).start + .2}, {k: 'impact', t: wt(i, /fire/i)}, {k: 'thud', t: wt(i, /dark/i)}]});
SHOT.dr_bars = CAS({st: (t, i) => ({dark: true, cut: t > wt(i, /sawed/i) + .3}), cam: i => CW([-8, 2.6, 6.5, -9.6, 2.4, -4, 42], [-8.6, 2.6, 5.2, -9.6, 2.5, -4, 40]),
  people: (t, i) => t < wt(i, /put/i) ? [F('thief', CX - 9, -3.2, t, {seed: 61}, {expr: 'stern', prop: ['axe', .5 + .5 * Math.sin(t * 8)]}, {})] : [F('thief', CX - 8.2, -3.0, t, {seed: 61}, {expr: 'whistle', look: .4})],
  ui: (t, i) => pillAt(330, 150, t, UI0(i), nextStart(i), '📅 DAYS BEFORE', '#3a4a8a') + labelAt([CX - 9.95, 5.1, -3.8], PILL('🪚 SAWED THROUGH', '#c0303a', '#fff', 40), t, wt(i, /sawed/i) - .1, wt(i, /put/i) - .2) + labelAt([CX - 9.95, 5.1, -3.8], PILL('👀 PUT BACK', '#35a862', '#fff', 40), t, wt(i, /put/i) - .1, nextStart(i)),
  upd: (t, i) => { const back = t > wt(i, /put/i); C_WINBARS.forEach((b, k) => b.visible = !(k == 2 || k == 3) || back) },
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'swish', t: wt(i, /sawed/i), d: .4}, {k: 'swish', t: wt(i, /sawed/i) + .4, d: .4}, {k: 'click', t: wt(i, /put/i)}]});
const AXT = i => wt(i, /smash/i) + .15;
SHOT.dr_axe = MUS({st: (t, i) => ({cut: true, smash: t > AXT(i), empty: false}), cam: i => two(i, /smash/i, cm([MX - 2.5, 2.8, 5.5], [MX - 7.2, 2.2, -1.2], 46), cm([MX - 2.8, 2.7, 4.8], [MX - 7.2, 2.2, -1.2], 44), cm([MX + 1.5, 2.2, 3.2], [MX, 1.5, -1.5], 42), cm([MX + 1.2, 2.0, 2.6], [MX, 1.5, -1.5], 40)),
  people: (t, i) => t < wt(i, /smash/i) - .15 ? [F('thief', MX - 6.6, lerp(-1.5, .2, u01(t, i, .1, .5)), t, {seed: 61}, {expr: 'stern', mode: 'march', phase: t * 1.4})] : [F('thief', MX - .3, -.4, t, {seed: 61}, {expr: t > AXT(i) ? 'grin' : 'stern', prop: ['axe', t > AXT(i) ? 1 : ez(cl((t - wt(i, /smash/i)) * 4, 0, 1)) * .0]}), F('thief2', MX + 1.4, -.3, t, {seed: 62}, {expr: 'laugh'})],
  ui: (t, i) => burst(1300, 330, t, AXT(i), 'SMASH!', '#ffd166', 90, nextStart(i)) + labelAt([MX - 7.9, 4.6, -1.5], PILL('🪟 WINDOW', '#3a4a8a', '#fff', 38), t, wt(i, /climb/i) - .1, wt(i, /smash/i) - .3),
  shake: i => AXT(i), sfx: i => [{k: 'pop', t: wt(i, /climb/i)}, {k: 'impact', t: AXT(i)}]});
SHOT.dr_gone = MUS({st: (t, i) => ({cut: true, smash: true, empty: t > wt(i, /gone/i)}), cam: i => MW([0, 2.0, 3.0, 0, 1.2, -1.5, 40], [0, 2.4, 4.4, 0, 1.2, -1.5, 44]),
  people: (t, i) => t < wt(i, /gone/i) ? [F('thief', MX - .3, -.4, t, {seed: 61}, {expr: 'grin'})] : [],
  ui: (t, i) => counter(960, 200, t, wt(i, /twenty/i) - .4, wt(i, /covered/i) - .1, wt(i, /twenty/i) - .4, wt(i, /pieces/i), 0, 21, v => Math.round(v) + ' PIECES', 110) + counter(960, 200, t, wt(i, /covered/i), nextStart(i), wt(i, /four/i) - .3, wt(i, /diamonds/i), 0, 4300, v => Math.round(v).toLocaleString('en-US') + '+ 💎', 120),
  sfx: i => [{k: 'whoosh', t: wt(i, /gone/i), d: .4}, {k: 'ding', t: wt(i, /pieces/i)}, {k: 'shimmer', t: wt(i, /diamonds/i)}]});
SHOT.dr_loot = MUS({light: 'day', st: {cut: true, smash: false}, cam: i => MW([0, 1.7, .6, 0, 1.15, -1.5, 40], [0, 1.9, 1.6, 0, 1.15, -1.5, 44]),
  ui: (t, i) => counter(960, 200, t, Lt(i).start, nextStart(i), wt(i, /least/i), wt(i, /euros/i), 0, 113000000, v => '≥ ' + NUMF('€')(v), 130) + sparkAt([MX, 1.2, -1.5], t, 1, 14, 200, 9),
  sfx: i => [{k: 'cash', t: wt(i, /euros/i)}]});
SHOT.dr_car = CAS({st: {dark: true}, cam: i => CW([60 - 5, 2.0, 2, 60, .9, -6.8, 42], [60 - 3, 2.2, 3.4, 60, .9, -6.8, 44]),
  ui: (t, i) => { const q = proj([GX, 1.1, -6.8]); return fire(q.x, q.y, t, ez(cl((t - wt(i, /burning/i) + .3) * 2, 0, 1)), 1.6) + pillAt(960, 200, t, UI0(i), nextStart(i), '🅿️ UNDERGROUND GARAGE', '#3a4a8a') },
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'impact', t: wt(i, /burning/i)}]});
SHOT.dr_green = MUS({light: 'day', st: {cut: false, smash: false}, cam: i => MW([3, 2.0, 2.0, 5, 1.6, -5.4, 40], [3.6, 1.9, 1.2, 5, 1.6, -5.4, 36]),
  ui: (t, i) => iconCard(560, 380, t, wt(i, /green/i) - .1, nextStart(i), '💚', 'DRESDEN GREEN', -4, 220) + iconCard(1360, 380, t, wt(i, /york/i) - .1, nextStart(i), '🗽', 'ON LOAN IN NEW YORK', 4, 220),
  sfx: i => [{k: 'pop', t: wt(i, /green/i)}, {k: 'ding', t: wt(i, /york/i)}]});
SHOT.dr_court = CTS({cam: i => KW([-1, 2.0, 6, 2, 1.6, -3, 44], [0, 2.4, 7.5, 2, 1.6, -3, 46]),
  people: (t, i) => [F('judge', KX, -4.6, t, {seed: 5, y: .7}, {expr: 'stern'}), ...DOCK(t, ['thief', 'thief2', 'thief3', 'thief'].slice(0, 3))],
  ui: (t, i) => stampAt(960, 220, t, wt(i, /convicted/i), '5 CONVICTED', '#3f6fb5', 96, -6, wt(i, /many/i) - .2) + pillAt(960, 220, t, wt(i, /came/i) - .1, nextStart(i), '↩️ MANY JEWELS RETURNED', '#35a862') + pillAt(960, 330, t, wt(i, /damaged/i) - .1, nextStart(i), '💔 SOME DAMAGED', '#c0303a', '#fff', 42),
  sfx: i => [{k: 'impact', t: wt(i, /convicted/i)}, {k: 'pop', t: wt(i, /came/i)}, {k: 'pop', t: wt(i, /damaged/i)}]});
SHOT.dr_end = MUS({light: 'night', st: {cut: true, smash: true, empty: true}, cam: i => MW([0, 2.2, 4.6, 0, 1.2, -1.5, 44], [0, 2.8, 6.4, 0, 1.2, -1.5, 48]),
  ui: (t, i) => iconCard(960, 450, t, wt(i, /forty/i) - .2, nextStart(i), '💎', '49 CARATS', -4, 210) + stampAt(960, 190, t, wt(i, /missing/i), 'STILL MISSING', '#c0303a', 96, -8),
  sfx: i => [{k: 'pop', t: wt(i, /forty/i)}, {k: 'impact', t: wt(i, /missing/i)}]});

// ===================== #1 Cannes =====================
SHOT.ca_title = HTS({cam: i => HW([-30, 4, 10, -6, 6, -10], [-12, 3.4, 10, 0, 6, -10])});
SHOT.ca_hotel = HTS({cam: i => HW([-4, 2.2, 10.5, 0, 5, -10, 46], [2, 2.6, 10, 0, 4.6, -10, 44]),
  people: (t, i) => [F('visitor', HX - 3, -1, t, {seed: 3}, {mode: 'stroll', phase: t}), F('sales2', HX + 2.4, -.6, t, {seed: 4}, {mode: 'stroll', phase: t + .5})],
  ui: (t, i) => pillAt(960, 200, t, UI0(i), wt(i, /hitchcock/i) - .2, '🌴 FRENCH RIVIERA', '#3f6fb5') + iconCard(1460, 360, t, wt(i, /hitchcock/i) - .1, nextStart(i), '🎬', '"TO CATCH A THIEF" (1955)', 4, 190),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'pop', t: wt(i, /hitchcock/i)}]});
SHOT.ca_show = STS({st: {sea: true, sign: 'DIAMOND SHOW'}, cam: i => JW([0, 2.6, 9, 0, 1.3, -3, 44], [-1, 2.2, 7.5, 0, 1.3, -3, 42]),
  people: (t, i) => [F('guard', JX - 4.6, -.4, t, {seed: 31}, {expr: 'neutral'}), F('guard', JX + 4.6, -.6, t, {seed: 32}, {expr: 'whistle'}), F('guard', JX - 1.4, 3.4, t, {seed: 33}, {expr: 'neutral'}), F('sales', JX + 1.4, -4, t, {seed: 12}, {expr: 'smile'})],
  ui: (t, i) => pillAt(960, 200, t, UI0(i), nextStart(i), '💎 JEWELRY EXHIBITION', '#241726', '#9fd2f5') + counter(960, 320, t, wt(i, /three/i) - .2, nextStart(i), wt(i, /three/i) - .3, wt(i, /guards/i), 0, 3, v => '🛡️ ' + Math.round(v) + ' GUARDS', 90) + sparkAt([JX, 1.3, -2.6], t, 1),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'ding', t: wt(i, /guards/i)}]});
SHOT.ca_door = SPLIT(
  HTS({cam: i => HW([-3, 1.8, 0, 0, 2.2, -9.5, 42], [-1.4, 1.8, -3.2, 0, 2.2, -9.5, 40]),
    people: (t, i) => [CAP(t, HX + lerp(-3.6, -.2, ez(u01(t, i, 0, .4))), -7.6, 'stern', {y: .6}, {mode: 'march', phase: t * 1.4})],
    ui: (t, i) => labelAt([HX, 3.9, -9.9], PILL('🚪 GLASS DOOR', '#3f6fb5', '#fff', 38), t, wt(i, /glass/i) - .1, nextStart(i)),
    sfx: i => [{k: 'pop', t: wt(i, /glass/i)}]}),
  STS({st: {sea: true, sign: 'DIAMOND SHOW'}, dof: 0, cam: i => JW([4.6, 1.85, 1.4, 6.2, 1.75, -1, 36], [4.4, 1.8, .9, 6.2, 1.75, -1, 32]),
    people: (t, i) => [CAP(t, JX + 6.2, -1, 'stern', {}, {look: -.6})],
    ui: (t, i) => [['🧢', 'CAP', /cap/i], ['🧣', 'SCARF', /scarf/i], ['🧤', 'GLOVES', /gloves/i]].map(([e, l, re], k) => iconCard(380 + k * 330, 360, t, wt(i, re) - .1, nextStart(i), e, l, k % 2 ? 4 : -4, 170)).join(''),
    sfx: i => [{k: 'pop', t: wt(i, /cap/i)}, {k: 'pop', t: wt(i, /scarf/i)}, {k: 'pop', t: wt(i, /gloves/i)}]}), /wearing/i);
SHOT.ca_grab = STS({st: (t, i) => ({sea: true, sign: 'DIAMOND SHOW', empty: t > wt(i, /grabs/i) + .2 ? [1, 1, 0, 0] : null}), cam: i => two(i, /runs/i, cm([JX + 2, 2.4, 6.5], [JX, 1.3, -2.4], 44), cm([JX + 2.6, 2.4, 7.2], [JX, 1.3, -2.4], 44), cm([JX + 1, 2.4, 7], [JX - 5, 1.3, 1], 46), cm([JX + 0, 2.4, 7.5], [JX - 6, 1.3, 1], 46), true),
  people: (t, i) => { const run = t > wt(i, /runs/i) - .15; const x = run ? lerp(JX - 1, JX - 6.6, ez(u01(t, i, .55, .95))) : JX + .4;
    return [CAP(t, x, run ? 1.4 : -1.3, run ? 'grin' : 'stern', {side: run, mirror: run}, {mode: run ? 'march' : 'stand', phase: t * 1.8, wave: !run && t > wt(i, /pistol/i) ? 1 : undefined}),
      F('guard', JX - 4.6, -.4, t, {seed: 31}, {expr: 'shock', wave: 1}), F('guard', JX + 4.6, -.6, t, {seed: 32}, {expr: 'shock'})] },
  ui: (t, i) => pillAt(960, 200, t, wt(i, /pistol/i) - .1, wt(i, /runs/i) - .2, '🔫 PISTOL', '#c0303a') + pillAt(960, 200, t, wt(i, /foot/i) - .1, nextStart(i), '🏃 ON FOOT', '#241726', '#ffd166', 50),
  sfx: i => [{k: 'impact', t: wt(i, /pistol/i)}, {k: 'whoosh', t: wt(i, /grabs/i), d: .4}, {k: 'whoosh', t: wt(i, /runs/i), d: .8}, {k: 'pop', t: wt(i, /foot/i)}]});
SHOT.ca_run = HTS({cam: i => HW([-30, 1.8, 4, -24, 1.2, -1], [-36, 2.0, 4, -40, 1.2, -1], 42),
  people: (t, i) => [CAP(t, lerp(HX - 22, HX - 44, u01(t, i, 0, 1)), -1.2, 'grin', {side: true, mirror: true}, {mode: 'march', phase: t * 2.2})],
  ui: (t, i) => { let h = counter(960, 200, t, Lt(i).start + .1, nextStart(i), Lt(i).start, wt(i, /minute/i), 0, 60, v => '⏱ 0:' + String(Math.round(v)).padStart(2, '0'), 110);
    const t0 = wt(i, /fall/i) - .1; if (t > t0) for (let k = 0; k < 4; k++) { const tk = t0 + k * .25; if (t < tk) continue; const x = HX - 22 - (tk - Lt(i).start) / (nextStart(i) - Lt(i).start) * 22; h += sparkAt([x, .15, -1.2], t, 1, 4, 30, k + 3); h += labelAt([x, .5, -1.2], '<div style="font-size:60px">💍</div>', t, tk, nextStart(i)) }
    return h },
  sfx: i => [{k: 'tick', t: Lt(i).start + .1, f: 1}, {k: 'ding', t: wt(i, /minute/i)}, {k: 'pop', t: wt(i, /fall/i)}, {k: 'pop', t: wt(i, /fall/i) + .25}]});
SHOT.ca_count = STS({st: {sea: true, sign: 'DIAMOND SHOW', empty: [1, 1, 1, 1]}, cam: i => JW([0, 3.4, 9, 0, 1.2, -3, 44], [0, 4.2, 11, 0, 1.2, -3, 48]),
  people: (t, i) => [F('cop', JX - 1.4, -.4, t, {seed: 84}, {expr: t > wt(i, /counting/i) ? 'shock' : 'stern'}), F('cop2', JX + 1.4, -.2, t, {seed: 85}, {expr: 'stern'})],
  ui: (t, i) => counter(960, 200, t, UI0(i), wt(i, /after/i) - .1, wt(i, /forty/i) - .4, wt(i, /euros/i), 0, 40000000, NUMF('€'), 120) + stampAt(960, 330, t, wt(i, /after/i), '📋 COUNTING…', '#3f6fb5', 70, -4, wt(i, /hundred/i) - .3) +
    counter(960, 200, t, wt(i, /hundred/i) - .3, nextStart(i), wt(i, /hundred/i) - .3, wt(i, /three/i) + .4, 40000000, 103000000, NUMF('€'), 140, '#ff5d5d'),
  sfx: i => [{k: 'ding', t: wt(i, /forty/i) + .3}, {k: 'pop', t: wt(i, /counting/i)}, {k: 'impact', t: wt(i, /three/i)}]});
SHOT.ca_usd = STS({st: {sea: true, sign: 'DIAMOND SHOW', empty: [1, 1, 1, 1]}, cam: i => JW([0, 1.6, 3, 0, 1.1, -2.6, 40], [0, 1.9, 4.2, 0, 1.1, -2.6, 44]),
  ui: (t, i) => counter(960, 420, t, Lt(i).start, nextStart(i), Lt(i).start, wt(i, /dollars/i), 0, 136000000, fmt$, 140) + stampAt(960, 580, t, wt(i, /guinness/i), '🏆 WORLD RECORD', '#c0303a', 86, -6),
  sfx: i => [{k: 'cash', t: wt(i, /dollars/i)}, {k: 'impact', t: wt(i, /guinness/i)}]});
SHOT.ca_1994 = HTS({cam: i => HW([18, 3, 10, 0, 6, -10, 44], [8, 2.6, 10, 0, 6, -10, 44]),
  ui: (t, i) => stampAt(960, 240, t, wt(i, /1994/i) - .2, 'ROBBED BEFORE: 1994', '#c0303a', 90, -6), sfx: i => [{k: 'impact', t: wt(i, /1994/i) - .2}]});
SHOT.ca_end = HTS({cam: i => HW([0, 2.2, 8, 0, 3, -10, 42], [0, 2.8, 10.5, 0, 4, -10, 46]),
  people: (t, i) => [CAP(t, HX + 3, 2.5, 'whistle', {side: true}, {mode: 'march', phase: t * 1.2})].filter(() => false),
  ui: (t, i) => counter(960, 200, t, wt(i, /insurer/i), wt(i, /thief/i) - .3, wt(i, /one/i) - .2, wt(i, /reward/i), 0, 1000000, v => '💶 ' + NUMF('€')(v) + ' REWARD', 100) +
    stampAt(960, 300, t, wt(i, /never/i), 'NEVER IDENTIFIED', '#c0303a', 96, -6) + iconCard(960, 560, t, wt(i, /never/i) + .2, nextStart(i), '❓', '', 0, 200),
  sfx: i => [{k: 'cash', t: wt(i, /reward/i)}, {k: 'impact', t: wt(i, /never/i)}]});

// ===================== Outro =====================
SHOT.outro = HTS({cam: i => HW([-10, 3, 10.5, 0, 5, -10, 46], [10, 3, 10.5, 0, 5, -10, 46]),
  ui: (t, i) => { const a = Lt(i).start + .2, b = wt(i, /subscribe/i) - .1;
    const card = (e, l) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:150px;height:150px;border-radius:30px;background:#fff;border:7px solid ${OL};display:flex;align-items:center;justify-content:center;font-size:92px">${e}</div><div style="font:900 30px IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 3)}">${l}</div></div>`;
    let h = t < a ? '' : `<div style="position:absolute;left:0;right:0;top:110px;text-align:center;transform:scale(${pop(t, a)});z-index:2300"><div style="font:900 72px/1.1 IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 7)}">Which heist was the most clever? 👇</div>
      <div style="display:flex;justify-content:center;gap:34px;margin-top:26px">${card('✈️', '#6')}${card('🎭', '#5')}${card('🥪', '#4')}${card('👠', '#3')}${card('🪓', '#2')}${card('💎', '#1')}</div></div>`;
    if (t > b) h += `<div style="position:absolute;left:960px;top:640px;transform:translate(-50%,-50%) scale(${pop(t, b)});background:#e0303a;border:7px solid ${OL};border-radius:24px;padding:12px 40px;font:900 60px IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 3)};z-index:2300">🔔 SUBSCRIBE</div>`;
    return h },
  sfx: i => [{k: 'pop', t: Lt(i).start + .2}, {k: 'pop', t: wt(i, /subscribe/i)}]});
