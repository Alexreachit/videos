// ===================== Shots =====================
// ---------- Overlays ----------
function smoke(x, y, t, a = 1, n = 9) { if (a <= 0) return ''; let h = '';
  for (let k = 0; k < n; k++) { const ph = ((t * .35 + k / n) % 1), r = 60 + 160 * ph, xx = x + (MG.rnd(k * 3.3) - .5) * 160 + 60 * ph * Math.sin(k), yy = y - 420 * ph;
    h += `<div style="position:absolute;left:${xx - r}px;top:${yy - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:radial-gradient(circle,#6a6a74ee 0%,#5a5a6488 50%,#5a5a6400 72%);opacity:${a * (1 - ph) * 1.2};z-index:1400"></div>` }
  return h }
function sparks(x, y, t, a = 1) { if (a <= 0) return ''; let h = '';
  for (let k = 0; k < 16; k++) { const ph = ((t * 2.2 + MG.rnd(k)) % 1), ang = -PI / 2 + (MG.rnd(k * 7.1) - .5) * 2.6, d = 30 + 150 * ph;
    const x1 = x + Math.cos(ang) * d, y1 = y + Math.sin(ang) * d + 120 * ph * ph;
    h += `<div style="position:absolute;left:${x1}px;top:${y1}px;width:${16 * (1 - ph) + 4}px;height:5px;border-radius:3px;background:#fff2a0;box-shadow:0 0 12px #ffb020;transform:rotate(${ang}rad);opacity:${a * (1 - ph)};z-index:1500"></div>` }
  return h + `<div style="position:absolute;left:${x - 70}px;top:${y - 70}px;width:140px;height:140px;border-radius:50%;background:radial-gradient(circle,#ffffffee,#ffd06a55 40%,#ffd06a00 70%);opacity:${a * (.7 + .3 * Math.sin(t * 40))};mix-blend-mode:screen;z-index:1500"></div>` }
function waves(x, y, t, a = 1, c = '#60a5fa') { if (a <= 0) return ''; let h = '';
  for (let k = 0; k < 4; k++) { const ph = ((t * .9 + k / 4) % 1), r = 30 + 220 * ph;
    h += `<div style="position:absolute;left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;border:8px solid ${c};clip-path:polygon(50% 50%,100% 0,100% 100%);opacity:${a * (1 - ph)};z-index:1500"></div>` }
  return h }
function glow(p, r, a, c = '#ffd96a') { const q = proj(p); if (!q.vis || a <= 0) return ''; return `<div style="position:absolute;left:${q.x - r}px;top:${q.y - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:radial-gradient(circle,${c}cc 0%,${c}55 35%,${c}00 70%);opacity:${a};mix-blend-mode:screen;z-index:20"></div>` }
function quoteCard(t, t0, t1, txt, who) { if (t < t0 || t > t1) return ''; return `<div style="position:absolute;left:260px;right:260px;top:150px;transform:scale(${pop(t, t0, .4) * fade(t, t1 - .2, t1)});background:#fff;border:8px solid ${OL};border-radius:34px;box-shadow:0 14px 0 #2417264d;padding:34px 46px;z-index:2300">
  <div style="font:900 62px/1.15 IB,Arial;color:${OL}">“${txt}”</div><div style="margin-top:18px;font:900 36px IB,Arial;color:#3f6fb5">— ${who}</div></div>` }
const NUMF = (pre = '', suf = '') => v => pre + Math.round(v).toLocaleString('en-US') + suf;

// ---------- Fabrik: Querschnitt-Shot ----------
// o: {cut, p:[p0,p1] oder fn(u), cam:'wide'|'follow'|'start'|'bank'|fn, light, diggers, ui, sfx, counter:[re,v0,v1,fmt]}
function diggers(t, c, e, n = 2) { const r = [], y = c.y0 + .02; 
  for (let k = 0; k < n; k++) { const x = e - .55 - k * 1.25; if (x < c.xs + .3) continue;
    const sw = .5 + .5 * Math.sin(t * 5.5 + k * 1.7);
    r.push(P(k % 2 ? 'digger2' : 'digger', x, -.62, {expr: k ? 'stern' : 'grin', prop: k == 0 ? ['axe', sw] : undefined, mode: k == 0 ? 'stand' : 'march', phase: t * 1.3 + k, blink: blink(t, k + 1)}, {scale: .7, y, seed: 50 + k, side: k > 0})) }
  return r }
function cutCam(c, kind, e, u) {
  const mid = (c.xs + c.xb) / 2, wideD = Math.min(20, Math.max(14, c.len * .9 + 6));
  if (kind == 'wide') return cm([mid + lerp(-1, 1, u), -.4, wideD + lerp(0, 1.5, u)], [mid, -1.2, 0], 40);
  if (kind == 'follow') return cm([e + .5, c.ty + 1.4, 7.5], [e - .3, c.ty + .2, 0], 40);
  if (kind == 'close') return cm([e + .2, c.ty + .5, 3.6], [e - .8, c.ty + .1, -.8], 44);
  if (kind == 'start') return cm([c.xs + 2 + lerp(0, 1, u), lerp(1.8, .8, u), 12], [c.xs + 1.5, -.9, 0], 40);
  if (kind == 'bank') return cm([c.xb - 1 + lerp(0, -.6, u), c.ty + 1.6, 7.5 - u], [c.xb - .8, c.ty + .8, 0], 40);
  if (kind == 'fly') return cm([e + 1.5, c.ty + 2.6, 11], [e - .5, c.ty + .6, 0], 40);
  return kind(e, u);
}
function CUTSHOT(o) {
  const c = o.cut;
  return Object.assign({set: Object.keys(SETS).find(k => SETS[k] === c.g), light: 'day', dof: 0, clouds: true,
    camFn: (t, i) => { const s = Lt(i).start, u = ss(cl((t - s) / (nextStart(i) - s), 0, 1)), uu = cl((t - s) / (nextStart(i) - s), 0, 1);
      const p = typeof o.p == 'function' ? o.p(t, i, uu) : lerp(o.p[0], o.p[1], uu); const e = c.setP(p);
      return cutCam(c, o.cam || 'wide', e, u) },
    upd: (t, i) => { const s = Lt(i).start, uu = cl((t - s) / (nextStart(i) - s), 0, 1); const p = typeof o.p == 'function' ? o.p(t, i, uu) : lerp(o.p[0], o.p[1], uu); c.setP(p); c.cash.forEach(x => x.visible = !!o.cashOn) },
    people: (t, i) => { const s = Lt(i).start, uu = cl((t - s) / (nextStart(i) - s), 0, 1); const p = typeof o.p == 'function' ? o.p(t, i, uu) : lerp(o.p[0], o.p[1], uu);
      const e = lerp(c.xs + .7, c.xb - 2.6, cl(p, 0, 1)); return (o.diggers === 0 ? [] : diggers(t, c, Math.min(e, c.xb - 2.7), o.diggers || 2)).concat(o.people ? o.people(t, i, e) : []) },
    ui: (t, i) => { let h = '';
      if (o.counter) { const [re, v0, v1, fmt, y] = o.counter, t0 = wt(i, re) - .3; h += counter(960, y || 200, t, UI0(i), nextStart(i), Math.max(UI0(i), t0 - 1.2), t0 + .3, v0, v1, fmt, 120) }
      return h + (o.ui ? o.ui(t, i) : '') },
    sfx: o.sfx || (i => [])}, o.extra || {});
}
// Strassen-Shot
function STREETSHOT(o) {
  return {set: 'STREET', light: o.light || 'day', dof: o.dof || 0,
    cam: o.cam, upd: (t, i) => { streetState(o.st || {}); if (o.upd) o.upd(t, i) },
    people: o.people, ui: o.ui, sfx: o.sfx || (i => []), shake: o.shake, ov: o.ov};
}
function VAULTSHOT(o) {
  return {set: 'VAULT', light: 'golden', dof: o.dof || 0,
    cam: o.cam, upd: (t, i) => { vaultState(typeof o.v == 'function' ? o.v(t, i) : (o.v || {})); if (o.upd) o.upd(t, i) },
    people: o.people, ui: o.ui, sfx: o.sfx || (i => []), shake: o.shake, ov: o.ov};
}
const SXc = (x, y, z) => [SX + x, y, z], VXc = (x, y, z) => [VX + x, y, z];
const thieves = (t, xs, z = -1.5, e = 'grin', mode = 'stand') => xs.map((x, k) => P(['thief', 'thief2', 'thief3'][k % 3], VX + x, z - (k % 2) * .6, {expr: Array.isArray(e) ? e[k] : e, mode, phase: t * 1.3 + k, blink: blink(t, k + 2), look: (k % 2 ? -.5 : .5)}, {seed: 60 + k}));
const STW = (a, b) => mv(cm(SXc(a[0], a[1], a[2]), SXc(a[3], a[4], a[5]), a[6] || 40), cm(SXc(b[0], b[1], b[2]), SXc(b[3], b[4], b[5]), b[6] || 40));
const VW = (a, b) => mv(cm(VXc(a[0], a[1], a[2]), VXc(a[3], a[4], a[5]), a[6] || 42), cm(VXc(b[0], b[1], b[2]), VXc(b[3], b[4], b[5]), b[6] || 42));

// ===================== Hook =====================
const HOOK_HTML = `<div style="display:inline-block;font:900 104px/1.0 IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 8)},0 12px 24px #0007"><span style="color:#ffd166">3.5 TONS OF CASH</span><br><span style="font-size:70px">…THROUGH A TUNNEL</span></div>`;
SHOT.h_hook = CUTSHOT({cut: CUT_FO, light: 'night', p: (t, i, u) => lerp(.8, 1, cl(u * 1.6, 0, 1)), cashOn: true, diggers: 2,
  cam: (e, u) => cm([lerp(e - 1, CUT_FO.xb - 1.5, u), CUT_FO.ty + lerp(1.8, 2.4, u), lerp(7, 8.5, u)], [lerp(e - 1.5, CUT_FO.xb - 1.5, u), CUT_FO.ty + .5, 0], 40),
  people: (t, i, e) => t > wt(i, /carried/i) - .3 ? [P('thief', CUT_FO.xb - 1.6, -.5, {expr: 'grin', mode: 'march', phase: t * 1.4, blink: blink(t, 3)}, {scale: .75, y: CUT_FO.y0, seed: 71}), P('thief2', CUT_FO.xb - .4, -.8, {expr: 'laugh', blink: blink(t, 4)}, {scale: .75, y: CUT_FO.y0, seed: 72})] : [],
  ui: (t, i) => labelAt([CUT_FO.xb, 6.9, -1.2], PILL('🏦 CENTRAL BANK', '#3f6fb5'), t, 1.0, nextStart(i)) + glow([CUT_FO.xb - .8, CUT_FO.y0 + .5, -.6], 220, ez(cl(t, wt(i, /cash/i) - .4, wt(i, /cash/i))) * .7),
  sfx: i => [{k: 'thud', t: .4}, {k: 'thud', t: .9}, {k: 'impact', t: wt(i, /bank/i)}, {k: 'cash', t: wt(i, /cash/i)}]});
SHOT.h_list = VAULTSHOT({v: {cash: 24, hole: true}, cam: i => VW([1.5, 1.8, 3.5, -.5, 1, -2.5, 44], [-.5, 2.6, 5.5, -.5, 1, -2.5, 48]),
  people: (t, i) => thieves(t, [-2.2, .6, 1.8], -1.0, ['grin', 'laugh', 'grin']),
  ui: (t, i) => stampAt(960, 300, t, wt(i, /one/i) - .05, '#1', '#c0303a', 150, -8, wt(i, /five/i) - .1) + bigText(960, 300, t, wt(i, /five/i) - .05, nextStart(i), '5 MORE BEFORE THAT…', 96, '#ffd166', -3),
  sfx: i => [{k: 'impact', t: wt(i, /one/i)}, {k: 'pop', t: wt(i, /five/i)}]});
const TEASE = [['📻', 'radio'], ['🚗', 'parking'], ['🚇', 'record'], ['🐀', 'sewers'], ['📜', 'poem']];
SHOT.h_teaser = STREETSHOT({light: 'night', st: {sign: 'LE SAC', bank: 'BANK'}, cam: i => STW([-14, 2.2, 16, 0, 2.4, -4, 40], [8, 2.2, 15, 4, 2.6, -4, 40]),
  ui: (t, i) => { let h = '';
    TEASE.forEach(([e, re], k) => { const t0 = wt(i, new RegExp(re, 'i')) - .1; if (t < t0) return;
      h += `<div style="position:absolute;left:${300 + k * 330}px;top:330px;transform:translate(-50%,-50%) scale(${pop(t, t0)}) rotate(${(k % 2 ? 4 : -4)}deg);width:250px;height:250px;border-radius:40px;background:#fff;border:8px solid ${OL};box-shadow:0 12px 0 #2417264d;display:flex;align-items:center;justify-content:center;font-size:150px;z-index:2200">${e}</div>`;
      h += `<div style="position:absolute;left:${300 + k * 330}px;top:500px;transform:translate(-50%,-50%) scale(${pop(t, t0 + .1)});z-index:2210">${PILL('#' + (6 - k), '#241726', '#ffd166', 46)}</div>` });
    return h },
  sfx: i => TEASE.map(([e, re]) => ({k: 'pop', t: wt(i, new RegExp(re, 'i'))}))});

// ===================== #6 Baker Street =====================
const BSST = {sign: 'LE SAC', bank: 'LLOYDS BANK'};
SHOT.bs_title = STREETSHOT({st: BSST, cam: i => STW([-18, 3, 20, -2, 3, -4, 40], [-10, 2.4, 16, -2, 2.6, -4, 40]),
  people: (t, i) => [P('clerk', SX - 14, 1, {mode: 'march', phase: t * 1.2, blink: blink(t, 1)}, {side: true, seed: 3})]});
SHOT.bs_street = STREETSHOT({st: BSST, cam: i => two(i, /two/i, cm(SXc(-8.5, 1.9, 7), SXc(-8.5, 2.2, -4), 40), cm(SXc(-7.5, 2.0, 8), SXc(-7, 2.4, -4), 42), cm(SXc(-3, 2.4, 13), SXc(-1.5, 3, -4), 42), cm(SXc(1, 2.6, 15), SXc(1, 3.2, -4), 44)),
  people: (t, i) => { const u = cl((t - Lt(i).start) / 2.2, 0, 1); return [P('thief', SX - 9 + 0 * u, lerp(-1, -3.5, u), {expr: 'grin', mode: 'march', phase: t * 1.3, blink: blink(t, 1)}, {seed: 61}), P('thief2', SX - 7.6, lerp(-.4, -3.0, u), {expr: 'whistle', mode: 'march', phase: t * 1.3 + .3, blink: blink(t, 2)}, {seed: 62})] },
  ui: (t, i) => labelAt(SXc(-8.5, 4.4, -3.9), PILL('👜 LEATHER SHOP', '#c07a3a'), t, UI0(i), wt(i, /two/i) - .2) + labelAt(SXc(6, 7.9, -3.9), PILL('🏦 LLOYDS BANK', '#3f6fb5'), t, wt(i, /lloyds/i) - .1, nextStart(i)) + pillAt(960, 200, t, wt(i, /two/i), nextStart(i), '↔ 2 DOORS AWAY', '#241726', '#ffd166', 50),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'pop', t: wt(i, /two/i)}, {k: 'pop', t: wt(i, /lloyds/i)}]});
SHOT.bs_cut = CUTSHOT({cut: CUT_BS, light: 'night', p: [0, 1], cam: 'wide', counter: [/forty/i, 0, 40, NUMF('', ' FT')],
  ui: (t, i) => labelAt([CUT_BS.xs + 6, 7.8, -1.2], PILL('🍗 RESTAURANT', '#e0a020', '#fff', 38), t, wt(i, /restaurant/i) - .1, nextStart(i)) + pillAt(960, 330, t, UI0(i), nextStart(i), '📅 SEVERAL WEEKENDS', '#3a4a8a', '#fff', 40),
  sfx: i => [{k: 'thud', t: Lt(i).start + .5}, {k: 'thud', t: Lt(i).start + 1.6}, {k: 'pop', t: wt(i, /restaurant/i)}]});
const BLAST_T = i => wt(i, /explosives/i) + .3;
SHOT.bs_blast = CUTSHOT({cut: CUT_BS, light: 'night', p: [1, 1], cam: 'bank', diggers: 0,
  people: (t, i, e) => [P('thief', CUT_BS.xb - 3.6, -.6, {expr: t > BLAST_T(i) ? 'shock' : 'stern', blink: blink(t, 1)}, {scale: .7, y: CUT_BS.y0, seed: 61}), P('thief2', CUT_BS.xb - 4.8, -.7, {expr: 'nervous', blink: blink(t, 2)}, {scale: .7, y: CUT_BS.y0, seed: 62})],
  ui: (t, i) => burst(620, 330, t, wt(i, /lance/i), 'LANCE ✗', '#ff5d5d', 64, wt(i, /jack/i) - .1) + burst(1300, 330, t, wt(i, /jack/i), 'JACK ✗', '#ff5d5d', 64, BLAST_T(i) - .1) + burst(960, 330, t, BLAST_T(i), 'BOOM!', '#ffd166', 110, nextStart(i)) + glow([CUT_BS.xb - 1, CUT_BS.y1, -.6], 300, t > BLAST_T(i) ? fade(t, BLAST_T(i), BLAST_T(i) + .8) : 0, '#ffb040'),
  extra: {shake: i => BLAST_T(i)},
  sfx: i => [{k: 'error', t: wt(i, /lance/i) + .2}, {k: 'error', t: wt(i, /jack/i) + .2}, {k: 'impact', t: BLAST_T(i)}]});
SHOT.bs_roof = STREETSHOT({light: 'night', st: BSST, cam: i => STW([-6, 1.6, 9, -2, 6.2, -6, 44], [-4.5, 2.4, 8, -2, 6.8, -6, 42]),
  people: (t, i) => [P('thief3', SX - 2, -6, {expr: 'grin', blink: blink(t, 3), wave: .5 + .5 * Math.sin(t * 6), look: .4}, {y: 7, seed: 63})],
  ui: (t, i) => labelAt(SXc(-2, 9.4, -6), PILL('📻 WALKIE-TALKIE', '#3f6fb5'), t, wt(i, /walkie/i) - .1, nextStart(i)) + pillAt(960, 200, t, UI0(i), nextStart(i), '👀 LOOKOUT', '#241726', '#ffd166', 46) + (t > wt(i, /talks/i) ? waves(proj(SXc(-1.5, 8.5, -6)).x, proj(SXc(-1.5, 8.5, -6)).y, t, 1) : ''),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'beep', t: wt(i, /walkie/i), f: 900}, {k: 'beep', t: wt(i, /walkie/i) + .25, f: 1200}]});
const RXc = (x, y, z) => [RX + x, y, z];
const ROW = (t, e = 'neutral', ex = {}) => P('radio', RX - .1, -2.0, Object.assign({expr: e, blink: blink(t, 1), look: -.4}, ex), {seed: 81});
SHOT.bs_radio = {set: 'RADIO', light: 'golden', dof: 9, cam: i => mv(cm(RXc(1.6, 1.7, 1.8), RXc(-.5, 1.3, -3), 42), cm(RXc(.8, 1.6, .8), RXc(-.5, 1.3, -3), 40)),
  upd: (t, i) => REELS.forEach(r => r.rotation.y = 0),
  people: (t, i) => [ROW(t, t > wt(i, /everything/i) - .2 ? 'shock' : 'neutral')],
  ui: (t, i) => labelAt(RXc(-.1, 2.6, -2.0), PILL('📻 ROBERT ROWLANDS', '#c07a3a'), t, wt(i, /robert/i) - .1, nextStart(i)) + waves(proj(RXc(-.7, 1.5, -3.3)).x, proj(RXc(-.7, 1.5, -3.3)).y, t, cl((t - wt(i, /scanning/i)) * 2, 0, 1), '#35e08a') +
    (t > wt(i, /everything/i) ? burst(1400, 300, t, wt(i, /everything/i), '"WE\'RE IN!"', '#60a5fa', 54, nextStart(i)) : ''),
  sfx: i => [{k: 'pop', t: wt(i, /robert/i)}, {k: 'beep', t: wt(i, /scanning/i), f: 700}, {k: 'pop', t: wt(i, /everything/i)}]};
SHOT.bs_record = {set: 'RADIO', light: 'golden', dof: 9, cam: i => mv(cm(RXc(1.8, 1.5, -1.2), RXc(.7, 1.1, -3.2), 40), cm(RXc(1.4, 1.4, -1.8), RXc(.75, 1.15, -3.2), 36)),
  upd: (t, i) => REELS.forEach(r => r.rotation.y = t > wt(i, /record/i) ? (t - wt(i, /record/i)) * 6 : 0),
  people: (t, i) => [ROW(t, 'nervous', {wave: t < wt(i, /first/i) ? .8 : undefined})],
  ui: (t, i) => pillAt(960, 220, t, wt(i, /calls/i), wt(i, /tell/i), '☎️ POLICE', '#3a4a8a') + quoteCard(t, wt(i, /tell/i), nextStart(i), 'Just record it.', 'local police'),
  sfx: i => [{k: 'pop', t: wt(i, /calls/i)}, {k: 'pop', t: wt(i, /tell/i)}, {k: 'click', t: wt(i, /record/i)}]};
SHOT.bs_yard = {set: 'RADIO', light: 'golden', dof: 0, cam: i => mv(cm(RXc(2.5, 2.2, 3.2), RXc(0, 1.3, -3), 42), cm(RXc(1, 2.4, 4.4), RXc(0, 1.3, -3), 46)),
  upd: (t, i) => REELS.forEach(r => r.rotation.y = t * 6),
  people: (t, i) => { const u = ez(cl(t - Lt(i).start - .5, 0, 1.5) / 1.5); return [ROW(t, 'grin'), P('cop', RX + lerp(3.5, 1.2, u), -1.6, {expr: 'stern', mode: u < 1 ? 'march' : 'stand', phase: t * 1.3, blink: blink(t, 2), look: -.6}, {seed: 82}), P('cop2', RX + lerp(4.5, 2.2, u), -2.4, {expr: 'shock', mode: u < 1 ? 'march' : 'stand', phase: t * 1.3 + .4, blink: blink(t, 3), look: -.6}, {seed: 83})] },
  ui: (t, i) => pillAt(960, 200, t, UI0(i), nextStart(i), '🕑 MIDDLE OF THE NIGHT', '#3a4a8a') + labelAt(RXc(1.7, 2.35, -2), PILL('🚔 SCOTLAND YARD', '#2e3a5e'), t, wt(i, /scotland/i) - .1, nextStart(i)) + bigText(960, 430, t, wt(i, /checking/i), nextStart(i), '🏦 🏦 🏦 CHECK EVERY BANK', 64, '#fff'),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'pop', t: wt(i, /scotland/i)}, {k: 'whoosh', t: wt(i, /checking/i), d: .5}]};
SHOT.bs_door = VAULTSHOT({v: {hole: true, drawers: 6}, light: 'night', dof: 8, cam: i => VW([-1.0, 1.7, 2.6, 2.6, 1.5, -1.2, 40], [-.4, 1.6, 1.8, 2.6, 1.5, -1.2, 36]),
  people: (t, i) => { const r = t > wt(i, /leave/i); return thieves(t, [1.0, 2.0], -.4, r ? ['relief', 'relief'] : ['shock', 'nervous']) },
  ui: (t, i) => labelAt(VXc(3.8, 3.1, -1.2), PILL('👮 POLICE OUTSIDE', '#2e3a5e'), t, wt(i, /look/i) - .1, wt(i, /leave/i)) + stampAt(1300, 260, t, wt(i, /untouched/i), 'LOOKS FINE', '#35a862', 72, -6, nextStart(i)) + pillAt(960, 200, t, wt(i, /behind/i), nextStart(i), '😮‍💨 JUST BEHIND THE DOOR', '#241726', '#ffd166', 46),
  sfx: i => [{k: 'heartbeat', t: wt(i, /look/i), n: 3}, {k: 'pop', t: wt(i, /untouched/i)}, {k: 'pop', t: wt(i, /behind/i)}]});
SHOT.bs_boxes = VAULTSHOT({v: (t, i) => ({hole: true, drawers: Math.round(14 * ez(cl(t, Lt(i).start, wt(i, /boxes/i)))), out: .45}), cam: i => VW([0, 2.0, 3.8, 0, 1.4, -4, 44], [1, 2.2, 4.6, 0, 1.4, -4, 48]),
  people: (t, i) => thieves(t, [-2.4, -.4, 1.6], -2.4, 'grin'),
  ui: (t, i) => counter(960, 200, t, UI0(i), wt(i, /worth/i) - .1, UI0(i), wt(i, /boxes/i), 0, 268, NUMF('', ' BOXES'), 110) + counter(960, 200, t, wt(i, /worth/i) - .05, nextStart(i), wt(i, /worth/i), wt(i, /pounds/i), 0, 1500000, NUMF('£', '+'), 120),
  sfx: i => [{k: 'tick', t: Lt(i).start + .6, f: 1200}, {k: 'ding', t: wt(i, /boxes/i)}, {k: 'cash', t: wt(i, /pounds/i)}]});
SHOT.bs_end = STREETSHOT({st: Object.assign({police: true}, BSST), cam: i => STW([0, 2.2, 16, 4, 1.5, 0, 42], [4, 2.0, 14, 5, 1.6, 0, 42]),
  people: (t, i) => [P('cop', SX + 3, 1.2, {expr: 'stern', blink: blink(t, 1)}, {seed: 84}), P('thief', SX + 4.2, 1.0, {expr: 'pained', blink: blink(t, 2)}, {seed: 61}), P('thief2', SX + 5.4, 1.2, {expr: 'dazed', blink: blink(t, 3)}, {seed: 62}), P('cop2', SX + 6.6, 1.4, {expr: 'stern', blink: blink(t, 4)}, {seed: 85})],
  ui: (t, i) => stampAt(960, 220, t, wt(i, /four/i), '4 ARRESTED', '#3f6fb5', 96, -6, wt(i, /most/i) - .2) + stampAt(960, 220, t, wt(i, /never/i), 'LOOT: MOSTLY GONE', '#c0303a', 90, -6),
  sfx: i => [{k: 'impact', t: wt(i, /four/i)}, {k: 'impact', t: wt(i, /never/i)}]});

// ===================== #5 Berlin =====================
const BEST = {sign: 'PARKING', bank: 'VOLKSBANK'};
SHOT.be_title = STREETSHOT({light: 'night', st: BEST, cam: i => STW([-20, 3.5, 18, -4, 2, -4, 40], [-12, 2.6, 15, -4, 2.4, -4, 40])});
SHOT.be_garage = CUTSHOT({cut: CUT_BE, p: [0, 0], cam: 'start', diggers: 0,
  people: (t, i) => [P('thief', CUT_BE.xs - .8, .6, {expr: 'grin', blink: blink(t, 1), look: .4}, {seed: 61})],
  ui: (t, i) => pillAt(960, 200, t, wt(i, /four/i) - .1, nextStart(i), '🅿️ 4 PARKING SPACES', '#3f6fb5') + pillAt(960, 330, t, wt(i, /fake/i) - .1, nextStart(i), '🪪 FAKE DUTCH PASSPORT', '#c0303a', '#fff', 40),
  sfx: i => [{k: 'pop', t: wt(i, /four/i)}, {k: 'pop', t: wt(i, /fake/i)}]});
SHOT.be_wall = CUTSHOT({cut: CUT_BE, p: (t, i, u) => lerp(0, .08, cl((t - wt(i, /digging/i)) / 1.5, 0, 1)), cam: (e, u) => cm([CUT_BE.xs + 1.5 + .8 * u, -.9 + .4 * u, 7 - u], [CUT_BE.xs + 1 + .5 * u, -1.8, 0], 42),
  ui: (t, i) => labelAt([CUT_BE.xs, 3.6, -1.2], PILL('🧱 FAKE WALL', '#c07a3a'), t, wt(i, /fake/i) - .1, nextStart(i)) + labelAt([CUT_BE.xs + 1.2, -1.2, -.5], PILL('🔧 WORKSHOP', '#3a4a8a', '#fff', 36), t, wt(i, /workshop/i) - .1, nextStart(i)),
  sfx: i => [{k: 'pop', t: wt(i, /fake/i)}, {k: 'pop', t: wt(i, /workshop/i)}, {k: 'thud', t: wt(i, /digging/i)}]});
SHOT.be_cut = CUTSHOT({cut: CUT_BE, light: 'night', p: [.08, 1], cam: 'fly', counter: [/meters/i, 0, 45, NUMF('', ' M')],
  ui: (t, i) => pillAt(960, 330, t, wt(i, /high/i) - .3, nextStart(i), '↕ 1.6 M HIGH', '#3a4a8a', '#fff', 42) + pillAt(960, 330, t, UI0(i), wt(i, /high/i) - .35, '🗓️ ABOUT A YEAR', '#3a4a8a', '#fff', 42),
  sfx: i => [{k: 'thud', t: Lt(i).start + .5}, {k: 'thud', t: Lt(i).start + 2.0}, {k: 'pop', t: wt(i, /high/i)}]});
SHOT.be_beams = CUTSHOT({cut: CUT_BE, light: 'night', p: [1, 1], cam: (e, u) => cm([CUT_BE.xs + 8 + 6 * u, CUT_BE.ty + .6, 4.2], [CUT_BE.xs + 6 + 6 * u, CUT_BE.ty + .2, -1], 44), diggers: 0,
  ui: (t, i) => counter(960, 200, t, UI0(i), nextStart(i), UI0(i), wt(i, /thousand/i) + .3, 0, 1000, NUMF('🪵 ', ' SUPPORTS'), 100), sfx: i => [{k: 'ding', t: wt(i, /thousand/i) + .3}]});
SHOT.be_vault = VAULTSHOT({v: (t, i) => ({hole: true, drawers: Math.round(14 * ez(cl(t, wt(i, /open/i) - .3, wt(i, /boxes/i))))}), cam: i => two(i, /open/i, cm(VXc(1.4, 1.3, 2.0), VXc(-1.2, .5, -1.2), 42), cm(VXc(1.0, 1.2, 1.4), VXc(-1.2, .7, -1.2), 40), cm(VXc(0, 2.0, 3.8), VXc(0, 1.4, -4), 44), cm(VXc(.8, 2.2, 4.4), VXc(0, 1.4, -4), 46), true),
  people: (t, i) => t < wt(i, /open/i) - .15 ? [P('thief', VX - 1.2, -1.2, {expr: 'grin', blink: blink(t, 1)}, {y: lerp(-1.6, 0, ez(cl(t, Lt(i).start + .3, wt(i, /vault/i)))), seed: 61})] : thieves(t, [-2.2, 0, 1.8], -2.4, 'grin'),
  ui: (t, i) => counter(960, 200, t, wt(i, /open/i), nextStart(i), wt(i, /open/i), wt(i, /boxes/i), 0, 300, NUMF('~', ' BOXES'), 110) + pillAt(960, 200, t, UI0(i), wt(i, /open/i) - .1, '📅 ONE WEEKEND', '#3a4a8a'),
  sfx: i => [{k: 'impact', t: wt(i, /vault/i)}, {k: 'ding', t: wt(i, /boxes/i)}]});
SHOT.be_fire = STREETSHOT({light: 'day', st: BEST, cam: i => STW([0, 2, 18, 5, 4, -4, 40], [3, 2.4, 15, 6, 5, -4, 42]),
  people: (t, i) => [P('clerk', SX + 3, 2.5, {expr: t > wt(i, /smoke/i) ? 'shock' : 'neutral', blink: blink(t, 1)}, {seed: 86}), P('hostB', SX + 8.5, 3, {expr: t > wt(i, /smoke/i) ? 'shock' : 'neutral', blink: blink(t, 2)}, {seed: 87})],
  ov: (t, i) => { const q = proj(SXc(6, 1.5, -3.6)); return smoke(q.x, q.y, t, cl((t - wt(i, /smoke/i)) * 1.5, 0, 1), 12) },
  ui: (t, i) => pillAt(960, 200, t, UI0(i), nextStart(i), '☀️ MONDAY MORNING', '#3a4a8a') + labelAt(SXc(6, 8.6, -3.9), PILL('🔥 FIRE IN THE VAULT', '#c0303a'), t, wt(i, /fire/i) - .1, nextStart(i)),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'whoosh', t: wt(i, /smoke/i), d: 1}, {k: 'pop', t: wt(i, /fire/i)}]});
SHOT.be_loot = VAULTSHOT({v: {hole: true, drawers: 14, out: .45}, cam: i => VW([1.8, 1.7, 2.2, -.5, 1.4, -4, 42], [.6, 1.6, 1.4, -.5, 1.4, -4, 40]),
  ui: (t, i) => counter(960, 220, t, UI0(i), nextStart(i), UI0(i), wt(i, /euros/i), 0, 10000000, NUMF('€'), 130),
  sfx: i => [{k: 'cash', t: wt(i, /euros/i)}]});
SHOT.be_end = STREETSHOT({light: 'night', st: BEST, cam: i => STW([2, 2, 16, 6, 3, -4, 42], [6, 2.4, 18, 6, 3, -4, 46]),
  ui: (t, i) => stampAt(960, 230, t, wt(i, /never/i), 'NEVER SOLVED', '#c0303a', 100, -6) + stampAt(960, 400, t, wt(i, /expired/i), 'CASE CLOSED · 2023', '#3f6fb5', 70, 5),
  sfx: i => [{k: 'impact', t: wt(i, /never/i)}, {k: 'impact', t: wt(i, /expired/i)}]});

// ===================== #4 Sao Paulo =====================
const SPST = {sign: 'FOR RENT', bank: 'BANCO DO BRASIL'};
SHOT.sp_title = STREETSHOT({st: SPST, cam: i => STW([-22, 4, 20, 0, 2, -4, 40], [-14, 3, 16, 0, 2.4, -4, 40])});
SHOT.sp_house = CUTSHOT({cut: CUT_SP, p: [0, .03], cam: 'start',
  ui: (t, i) => labelAt([CUT_SP.xs, 5.4, -1.2], PILL('🏠 RENTED HOUSE', '#c07a3a'), t, UI0(i), nextStart(i)) + pillAt(1500, 300, t, wt(i, /banco/i) - .1, nextStart(i), 'BANK → A FEW BLOCKS', '#3f6fb5'),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'pop', t: wt(i, /banco/i)}]});
SHOT.sp_rails = CUTSHOT({cut: CUT_SP, light: 'night', p: [.1, .3], cam: 'close', diggers: 2,
  ui: (t, i) => { const L = [['💡 LIGHTS', /lights/i], ['🌀 FANS', /fans/i], ['⚡ ELECTRICITY', /electricity/i], ['🛤️ RAILS', /rails/i]]; let h = '';
    L.forEach(([s, re], k) => h += pillAt(360 + k * 400, 220, t, wt(i, re) - .1, nextStart(i), s, ['#e0a020', '#3f6fb5', '#c07a3a', '#35a862'][k], '#fff', 42)); return h },
  sfx: i => [/lights/i, /fans/i, /electricity/i, /rails/i].map(re => ({k: 'pop', t: wt(i, re)}))});
SHOT.sp_cut = CUTSHOT({cut: CUT_SP, light: 'night', p: [.3, .97], cam: 'fly', counter: [/meters/i, 0, 500, NUMF('', '+ M')],
  ui: (t, i) => { const t0 = wt(i, /football/i) - .2; return t < t0 ? '' : bigText(960, 340, t, t0, nextStart(i), '⚽ ⚽ ⚽ ⚽ ⚽', 90, '#fff') + pillAt(960, 450, t, t0 + .3, nextStart(i), '≈ 5 FOOTBALL FIELDS', '#35a862', '#fff', 46) },
  sfx: i => [{k: 'whoosh', t: Lt(i).start + .3, d: 1.2}, {k: 'ding', t: wt(i, /meters/i)}, {k: 'pop', t: wt(i, /football/i)}]});
SHOT.sp_target = CUTSHOT({cut: CUT_SP, light: 'night', p: [.97, .97], cam: 'bank', diggers: 2,
  ui: (t, i) => counter(960, 200, t, UI0(i), wt(i, /more/i) - .1, UI0(i), wt(i, /billion/i), 0, 1000000000, NUMF('R$'), 110) + counter(960, 200, t, wt(i, /more/i) - .05, nextStart(i), wt(i, /more/i), wt(i, /dollars/i), 0, 300000000, NUMF('$', '+'), 120) + labelAt([CUT_SP.xb, CUT_SP.y0 - .2, -.2], PILL('🎯 VAULT', '#c0303a'), t, UI0(i), nextStart(i)),
  sfx: i => [{k: 'cash', t: wt(i, /billion/i)}, {k: 'cash', t: wt(i, /dollars/i)}]});
SHOT.sp_watch = STREETSHOT({light: 'night', st: Object.assign({}, SPST), cam: i => STW([-15.5, 1.7, 6.5, -8.5, 2, -4, 40], [-15, 1.7, 6, -8.5, 2.2, -4, 38]), dof: 8,
  people: (t, i) => [P('cop', SX - 13.0, 2.6, {expr: 'stern', blink: blink(t, 1), look: .7}, {seed: 84}), P('cop2', SX - 13.9, 1.9, {expr: 'grin', blink: blink(t, 2), look: .7}, {seed: 85})],
  ui: (t, i) => pillAt(960, 200, t, UI0(i), nextStart(i), '👀 WATCHED FOR 3 MONTHS', '#2e3a5e'), sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'heartbeat', t: Lt(i).start + .5, n: 2}]});
SHOT.sp_arrest = CUTSHOT({cut: CUT_SP, light: 'night', p: [.97, .97], cam: (e, u) => cm([e - 2 + u, CUT_SP.ty + .6, 4.5], [e - 2.5 + u, CUT_SP.ty + .1, -1], 44), diggers: 0,
  people: (t, i, e) => { const a = t > wt(i, /arrested/i) - .3; return [P('digger', e - 1.0, -.62, {expr: a ? 'shock' : 'grin', blink: blink(t, 1), prop: a ? undefined : ['axe', .5 + .5 * Math.sin(t * 5)]}, {scale: .7, y: CUT_SP.y0, seed: 50}), P('digger2', e - 2.0, -.62, {expr: a ? 'pained' : 'stern', blink: blink(t, 2)}, {scale: .7, y: CUT_SP.y0, seed: 51})]
    .concat(a ? [P('cop', e - 3.4, -.62, {expr: 'stern', blink: blink(t, 3), wave: .9}, {scale: .7, y: CUT_SP.y0, seed: 84})] : []) },
  ui: (t, i) => pillAt(960, 200, t, UI0(i), wt(i, /arrested/i) - .2, '⏱ HOURS BEFORE THE VAULT', '#3a4a8a') + stampAt(960, 230, t, wt(i, /sixteen/i), '16 ARRESTED', '#3f6fb5', 100, -6),
  extra: {shake: i => wt(i, /sixteen/i)}, sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'impact', t: wt(i, /sixteen/i)}]});
SHOT.sp_quote = STREETSHOT({light: 'day', st: Object.assign({police: true}, SPST), cam: i => STW([4, 2, 16, 4, 2, 0, 42], [5, 2.2, 14, 4.5, 2.2, 0, 40]),
  people: (t, i) => [P('cop', SX + 3.5, 1.0, {expr: 'grin', blink: blink(t, 1), wave: .5 + .5 * Math.sin(t * 4)}, {seed: 84})],
  ui: (t, i) => quoteCard(t, wt(i, /would/i) - .2, nextStart(i), "It would have been the world's biggest heist.", 'São Paulo police chief'), sfx: i => [{k: 'pop', t: wt(i, /would/i)}]});
SHOT.sp_end = CUTSHOT({cut: CUT_SP, light: 'night', p: [.97, .97], cam: 'wide', diggers: 0,
  ui: (t, i) => counter(960, 200, t, UI0(i), nextStart(i), UI0(i), wt(i, /million/i) + .2, 0, 1000000, NUMF('SPENT: $', '+'), 96) + stampAt(960, 380, t, wt(i, /nothing/i), 'GOT: $0', '#c0303a', 110, -6),
  sfx: i => [{k: 'cash', t: wt(i, /million/i)}, {k: 'error', t: wt(i, /nothing/i)}]});

// ===================== #3 Nice =====================
const NIST = {sign: 'CAFÉ', bank: 'SOCIÉTÉ GÉNÉRALE'};
SHOT.ni_title = STREETSHOT({st: NIST, cam: i => STW([-16, 2.4, 18, 2, 3, -4, 40], [-6, 2.2, 15, 4, 3.2, -4, 40])});
SHOT.ni_sewer = CUTSHOT({cut: CUT_NI, p: [0, 0], cam: (e, u) => cm([CUT_NI.xs + 4, lerp(3, -1, u), 14], [CUT_NI.xs + 4, lerp(1, -2.8, u), 0], 40), diggers: 0,
  ui: (t, i) => labelAt([CUT_NI.xs - 1.2, CUT_NI.ty + 1.1, 0], PILL('🐀 SEWER', '#35a862'), t, wt(i, /sewer/i) - .1, nextStart(i)) + labelAt([CUT_NI.xb, 7, -1.2], PILL('🏦 BANK', '#3f6fb5'), t, UI0(i), nextStart(i)),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'pop', t: wt(i, /sewer/i)}]});
const RAFTSHOT = (o) => ({set: o.set || 'SEWER', light: 'night', dof: 0,
  camFn: o.camFn || ((t, i) => { const z = RAFT.position.z; return cm([WX + 1.2, 1.5, z + 4.2], [WX - .2, .6, z - 2], 46) }),
  upd: (t, i) => { const s = Lt(i).start; RAFT.position.set(WX, .1, lerp(2, -14, cl((t - s) / (nextStart(i) - s), 0, 1))); RAFT.rotation.y = .06 * Math.sin(t * 1.3) },
  people: (t, i) => { const z = RAFT.position.z; return [P('thief', WX - .15, z - .3, {expr: 'grin', mode: 'sit', blink: blink(t, 1)}, {y: .1, scale: .8, seed: 61}), P('thief2', WX + .2, z + .45, {expr: 'whistle', mode: 'sit', blink: blink(t, 2)}, {y: .1, scale: .8, seed: 62})] },
  ui: o.ui, sfx: o.sfx || (i => [])});
const NI_SPLIT = i => wt(i, /digs/i) - .2;
SHOT.ni_cut = Object.assign(RAFTSHOT({ui: (t, i) => t < NI_SPLIT(i) ? pillAt(960, 200, t, UI0(i), NI_SPLIT(i), '🛶 RUBBER RAFTS · 2 MONTHS', '#3a4a8a') : counter(960, 200, t, NI_SPLIT(i), nextStart(i), NI_SPLIT(i), wt(i, /meter/i) + .4, 0, 8, NUMF('', ' M')), sfx: i => [{k: 'splash', t: UI0(i)}, {k: 'thud', t: NI_SPLIT(i) + .3}, {k: 'ding', t: wt(i, /meter/i) + .4}]}), {});
(function () { const base = SHOT.ni_cut, cs = CUTSHOT({cut: CUT_NI, light: 'night', p: (t, i, u) => cl((t - NI_SPLIT(i)) / (nextStart(i) - NI_SPLIT(i)), 0, 1), cam: (e, u) => cm([CUT_NI.xs + 4, CUT_NI.ty + 1.6, 9.5], [CUT_NI.xs + 4, CUT_NI.ty + .6, 0], 40)});
  SHOT.ni_cut = Object.assign({}, base, {set: (t, i) => t < NI_SPLIT(i) ? 'SEWER' : 'CUT_NI',
    camFn: (t, i) => t < NI_SPLIT(i) ? base.camFn(t, i) : cs.camFn(t, i),
    upd: (t, i) => { base.upd(t, i); cs.upd(t, i) },
    people: (t, i) => t < NI_SPLIT(i) ? base.people(t, i) : cs.people(t, i)}) })();
SHOT.ni_weld = VAULTSHOT({v: {hole: true}, dof: 8, cam: i => VW([1.0, 1.7, 2.6, 3.4, 1.5, -1.2, 40], [1.8, 1.6, 1.6, 3.6, 1.5, -1.2, 36]),
  people: (t, i) => [P('thief', VX + 3.1, -.6, {expr: 'stern', blink: blink(t, 1), wave: .3}, {seed: 61}), ...thieves(t, [-1.6], -1.6, 'grin')],
  ov: (t, i) => { const q = proj(VXc(3.8, 1.6, -.8)); return sparks(q.x, q.y, t, cl((t - wt(i, /weld/i)) * 3, 0, 1)) },
  ui: (t, i) => pillAt(960, 200, t, UI0(i), nextStart(i), '🇫🇷 BASTILLE DAY WEEKEND', '#3f6fb5') + stampAt(1300, 360, t, wt(i, /shut/i), 'WELDED SHUT', '#c0303a', 76, -6),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'type', t: wt(i, /weld/i), n: 8}, {k: 'impact', t: wt(i, /shut/i)}]});
SHOT.ni_boxes = VAULTSHOT({v: (t, i) => ({hole: true, drawers: Math.round(14 * ez(cl(t, Lt(i).start, wt(i, /boxes/i)))), out: .45}), cam: i => VW([0, 2.0, 3.8, 0, 1.4, -4, 44], [-1, 2.2, 4.6, 0, 1.4, -4, 48]),
  people: (t, i) => thieves(t, [-2.4, -.4, 1.6], -2.4, ['grin', 'laugh', 'grin']),
  ui: (t, i) => pillAt(960, 200, t, UI0(i), wt(i, /nearly/i), '📅 4 DAYS', '#3a4a8a') + counter(960, 200, t, wt(i, /nearly/i), wt(i, /burning/i) - .1, wt(i, /nearly/i), wt(i, /boxes/i), 0, 200, NUMF('~', ' BOXES'), 110) + counter(960, 200, t, wt(i, /burning/i), nextStart(i), wt(i, /burning/i), wt(i, /gas/i), 0, 30, NUMF('🔥 ', ' GAS TANKS'), 100),
  sfx: i => [{k: 'ding', t: wt(i, /boxes/i)}, {k: 'ding', t: wt(i, /gas/i)}]});
SHOT.ni_loot = VAULTSHOT({v: {hole: true, drawers: 14, out: .45}, cam: i => VW([-1.8, 1.7, 2.2, .5, 1.4, -4, 42], [-.6, 1.6, 1.4, .5, 1.4, -4, 40]),
  ui: (t, i) => counter(960, 220, t, UI0(i), nextStart(i), UI0(i), wt(i, /francs/i), 0, 46000000, NUMF('', ' FRANCS'), 110), sfx: i => [{k: 'cash', t: wt(i, /francs/i)}]});
SHOT.ni_note = VAULTSHOT({v: {hole: true, drawers: 14, out: .45, note: NOTE_NI}, cam: i => VW([-1.0, 2.5, .8, -1.0, 2.6, -4, 40], [-1.0, 2.55, -.2, -1.0, 2.6, -4, 38]),
  ui: (t, i) => pillAt(960, 200, t, wt(i, /without/i) - .1, nextStart(i), '“Without weapons, without hate, without violence”', '#241726', '#fff', 40), sfx: i => [{k: 'pop', t: wt(i, /message/i)}, {k: 'pop', t: wt(i, /without/i)}]});
SHOT.ni_arrest = STREETSHOT({st: Object.assign({police: true}, NIST), cam: i => STW([2, 1.8, 9, 4, 1.8, 0, 40], [3, 1.8, 7.5, 4, 1.9, 0, 38]), dof: 8,
  people: (t, i) => [P('photog', SX + 3.6, 1.1, {expr: t > wt(i, /claims/i) ? 'grin' : 'neutral', blink: blink(t, 1)}, {seed: 88}), P('cop', SX + 2.4, 1.4, {expr: 'stern', blink: blink(t, 2)}, {seed: 84}), P('cop2', SX + 4.8, 1.4, {expr: 'stern', blink: blink(t, 3)}, {seed: 85})],
  ui: (t, i) => labelAt(SXc(3.6, 2.75, 1.1), PILL('📸 ALBERT SPAGGIARI', '#c07a3a'), t, wt(i, /photographer/i) - .1, nextStart(i)) + pillAt(960, 150, t, wt(i, /claims/i) - .1, nextStart(i), '“I PLANNED IT ALL”', '#241726', '#ffd166', 46),
  sfx: i => [{k: 'pop', t: wt(i, /photographer/i)}, {k: 'pop', t: wt(i, /claims/i)}]});
const JUMP = i => wt(i, /jumps/i), LAND = i => wt(i, /lands/i), MOTO_T = i => wt(i, /escapes/i);
SHOT.ni_jump = STREETSHOT({st: {sign: 'PALAIS DE JUSTICE', bank: 'SOCIÉTÉ GÉNÉRALE', car: true, moto: true},
  cam: i => two(i, /escapes/i, cm(SXc(-12, 2.6, 9), SXc(-8.5, 3.0, -2), 42), cm(SXc(-12.5, 2.4, 9.5), SXc(-8.5, 2.4, -2), 42), cm(SXc(-6, 1.8, 10), SXc(-5, 1.2, 0), 42), cm(SXc(2, 1.8, 11), SXc(4, 1.2, 1), 42)),
  upd: (t, i) => { const m = MOTO_T(i), u = cl((t - m - .3) / 2.5, 0, 1); MOTO.position.set(SX - 6.5 + 14 * ez(u) * u, 0, .8); MOTO.rotation.y = 0 },
  people: (t, i) => { const j = JUMP(i), l = LAND(i), m = MOTO_T(i);
    let y = 4.6, x = SX - 8.5, z = -3.6, mode = 'stand', e = 'stern';
    if (t > j) { const u = cl((t - j) / Math.max(.3, l - j), 0, 1); y = lerp(4.6, 1.45, u * u); z = lerp(-3.6, -.8, u); mode = u < 1 ? 'fall' : 'stand'; e = 'shock' }
    if (t > l + .2) { const u = cl((t - l - .2) / Math.max(.3, m - l), 0, 1); x = lerp(SX - 8.5, SX - 6.5, u); y = lerp(1.45, .6, u); z = lerp(-.8, .8, u); mode = 'march'; e = 'grin' }
    if (t > m + .3) { x = MOTO.position.x; y = .7; z = .8; mode = 'sit'; e = 'laugh' }
    const r = [P('photog', x, z, {expr: e, mode, phase: t * 1.5, blink: blink(t, 1)}, {y, seed: 88})];
    if (t > m) r.push(P('thief2', MOTO.position.x + .4, .9, {expr: 'grin', mode: 'sit', blink: blink(t, 2)}, {y: .7, seed: 62}));
    return r },
  ui: (t, i) => labelAt(SXc(-8.5, 6.6, -3.9), PILL('⚖️ JUDGE\'S OFFICE', '#241726', '#ffd166', 38), t, UI0(i), JUMP(i)) + burst(1300, 300, t, LAND(i), 'THUD!', '#ffd166', 70, MOTO_T(i)) + (t > MOTO_T(i) + .3 ? bigText(960, 230, t, MOTO_T(i) + .3, nextStart(i), '🏍️ VROOM!', 100, '#fff', -4) : ''),
  shake: i => LAND(i), sfx: i => [{k: 'swish', t: JUMP(i), d: .4}, {k: 'thud', t: LAND(i)}, {k: 'whoosh', t: MOTO_T(i) + .3, d: 1.0}]});
SHOT.ni_end = STREETSHOT({st: NIST, cam: i => STW([-8, 2, 14, -2, 2, -4, 40], [-2, 2.4, 18, 0, 2.4, -4, 44]),
  ui: (t, i) => stampAt(960, 230, t, wt(i, /never/i), 'NEVER CAUGHT', '#c0303a', 100, -6) + stampAt(960, 400, t, wt(i, /money/i), 'MONEY: NEVER FOUND', '#3f6fb5', 76, 5),
  sfx: i => [{k: 'impact', t: wt(i, /never/i)}, {k: 'impact', t: wt(i, /money/i) + .3}]});

// ===================== #2 Acassuso =====================
const ACST = {sign: 'ACASSUSO', bank: 'BANCO RÍO'};
const LXc = (x, y, z) => [LX + x, y, z];
const HOST = (t, sc = 'nervous') => [['hostA', -2.6, -1.0], ['hostB', -1.4, -.4], ['hostC', -.2, -1.2], ['hostA', 1.0, -.5], ['hostB', 2.2, -1.1], ['hostC', 3.0, -.3]].map(([o, x, z], k) =>
  P(o, LX + x, z, {expr: sc, mode: 'sit', blink: blink(t, k + 1), look: (k % 2 ? .4 : -.4)}, {seed: 90 + k}));
SHOT.ac_title = STREETSHOT({st: ACST, cam: i => STW([-14, 2.4, 18, 4, 3, -4, 40], [-4, 2.2, 15, 5, 3.2, -4, 40])});
SHOT.ac_bank = {set: 'LOBBY', light: 'day', dof: 0, cam: i => mv(cm(LXc(0, 2.6, 6), LXc(0, 1, -2), 46), cm(LXc(1, 2.4, 5), LXc(.3, 1, -2), 44)),
  people: (t, i) => { const h = t > wt(i, /hostages/i) - .6; return (h ? HOST(t, 'shock') : []).concat([P('thief', LX - 3.6, -2.3, {expr: 'stern', blink: blink(t, 1), wave: h ? .9 : undefined}, {seed: 61}), P('thief2', LX + 3.8, -2.0, {expr: 'stern', blink: blink(t, 2)}, {seed: 62})]) },
  ui: (t, i) => counter(960, 200, t, wt(i, /twenty/i) - .2, nextStart(i), wt(i, /twenty/i) - .2, wt(i, /hostages/i), 0, 23, NUMF('', ' HOSTAGES'), 110) + pillAt(960, 200, t, UI0(i), wt(i, /twenty/i) - .3, '📍 ACASSUSO · WEALTHY SUBURB', '#3f6fb5'),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'impact', t: wt(i, /hostages/i)}]};
SHOT.ac_police = STREETSHOT({st: Object.assign({police: true}, ACST), cam: i => STW([0, 2.2, 17, 5, 2, -2, 42], [4, 2.4, 15, 6, 2.2, -2, 42]),
  people: (t, i) => [P('cop', SX + 2, 1.0, {expr: 'stern', blink: blink(t, 1), look: -.5}, {seed: 84}), P('cop2', SX + 9, 1.8, {expr: 'nervous', blink: blink(t, 2), look: -.5}, {seed: 85})],
  ov: (t, i) => POLICE.map((c, k) => glow([c.position.x - .3, 1.5, c.position.z], 90, Math.floor(t * 3 + k) % 2 ? .9 : .2, k % 2 ? '#ff3a3a' : '#3a7aff')).join(''),
  ui: (t, i) => pillAt(960, 200, t, wt(i, /hours/i) - .1, nextStart(i), '⏱ HOURS OF TALKS', '#3a4a8a') + pillAt(960, 320, t, wt(i, /food/i) - .1, nextStart(i), '🥪 “SEND FOOD!”', '#e0a020'),
  sfx: i => [{k: 'pop', t: wt(i, /hours/i)}, {k: 'pop', t: wt(i, /food/i)}]});
SHOT.ac_gone = {set: 'LOBBY', light: 'day', dof: 0, cam: i => mv(cm(LXc(0, 2.6, 6), LXc(0, 1, -2), 46), cm(LXc(-1, 2.8, 7), LXc(0, 1, -2), 48)),
  people: (t, i) => HOST(t, 'relief').concat([P('cop', LX - 2, 2.2, {expr: t > wt(i, /gone/i) - .2 ? 'shock' : 'stern', blink: blink(t, 1)}, {seed: 84}), P('cop2', LX + 2, 2.4, {expr: t > wt(i, /gone/i) - .2 ? 'dazed' : 'stern', blink: blink(t, 2)}, {seed: 85})]),
  ui: (t, i) => stampAt(960, 230, t, wt(i, /gone/i), 'ROBBERS: GONE', '#c0303a', 100, -6), sfx: i => [{k: 'impact', t: wt(i, /gone/i)}]};
const AC_SPLIT = i => wt(i, /leads/i) - .1;
SHOT.ac_hole = (function () { const v = VAULTSHOT({v: {hole: true, drawers: 14, out: .45}, cam: i => VW([.4, 2.4, 1.6, -1.2, 0, -1.2, 46], [-.6, 1.4, .2, -1.2, -.5, -1.2, 50])}),
  c = CUTSHOT({cut: CUT_AC, light: 'night', p: [1, 1], diggers: 0, cam: (e, u) => cm([CUT_AC.xs + 4, CUT_AC.ty + 1.2, 10 + u], [CUT_AC.xs + 3, CUT_AC.ty, 0], 40)});
  return {set: (t, i) => t < AC_SPLIT(i) ? 'VAULT' : 'CUT_AC', light: 'night', dof: 0,
    camFn: (t, i) => t < AC_SPLIT(i) ? camAt(t) : c.camFn(t, i), cam: v.cam,
    upd: (t, i) => { v.upd(t, i); c.upd(t, i) }, people: (t, i) => [],
    ui: (t, i) => labelAt(VXc(-1.2, .4, -1.2), PILL('🕳️ A HOLE', '#241726', '#ffd166'), t, wt(i, /hole/i) - .1, AC_SPLIT(i)) + (t > AC_SPLIT(i) ? labelAt([CUT_AC.xs - 1.2, CUT_AC.ty + 1.1, 0], PILL('🌧️ STORM DRAIN', '#35a862'), t, wt(i, /storm/i) - .1, nextStart(i)) : ''),
    sfx: i => [{k: 'pop', t: wt(i, /hole/i)}, {k: 'whoosh', t: AC_SPLIT(i), d: .5}, {k: 'pop', t: wt(i, /storm/i)}]} })();
SHOT.ac_hole.hard = true;
SHOT.ac_boat = RAFTSHOT({ui: (t, i) => pillAt(960, 200, t, wt(i, /dammed/i) - .1, wt(i, /escaped/i) - .1, '🧱 DAM → WATER RISES', '#3a4a8a') + pillAt(960, 200, t, wt(i, /escaped/i), nextStart(i), '🛶 ESCAPE BY RUBBER BOAT', '#e8702a'),
  sfx: i => [{k: 'pop', t: wt(i, /dammed/i)}, {k: 'whoosh', t: wt(i, /escaped/i), d: .8}]});
SHOT.ac_toys = {set: 'LOBBY', light: 'day', dof: 9, cam: i => mv(cm(LXc(-1.6, 1.7, 1.6), LXc(-3, 1.2, -3), 40), cm(LXc(-2.2, 1.6, .8), LXc(-3, 1.2, -3), 36)),
  people: (t, i) => [P('cop', LX - 3, -2.6, {expr: t > wt(i, /toys/i) - .2 ? 'laugh' : 'stern', blink: blink(t, 1)}, {seed: 84})],
  ui: (t, i) => stampAt(960, 260, t, wt(i, /toys/i), '🧸 TOY GUNS', '#e0a020', 100, -6), sfx: i => [{k: 'pop', t: wt(i, /guns/i)}, {k: 'impact', t: wt(i, /toys/i)}]};
SHOT.ac_loot = VAULTSHOT({v: (t, i) => ({hole: true, drawers: Math.round(14 * ez(cl(t, Lt(i).start, wt(i, /boxes/i)))), out: .45}), cam: i => VW([0, 2.0, 3.8, 0, 1.4, -4, 44], [1, 2.2, 4.6, 0, 1.4, -4, 48]),
  ui: (t, i) => counter(960, 200, t, UI0(i), wt(i, /around/i) - .1, UI0(i), wt(i, /boxes/i), 0, 145, NUMF('~', ' BOXES'), 110) + counter(960, 200, t, wt(i, /around/i), nextStart(i), wt(i, /around/i), wt(i, /dollars/i), 0, 19000000, NUMF('$'), 120),
  sfx: i => [{k: 'ding', t: wt(i, /boxes/i)}, {k: 'cash', t: wt(i, /dollars/i)}]});
SHOT.ac_note = VAULTSHOT({v: {hole: true, drawers: 14, out: .45, note: NOTE_AC}, cam: i => VW([-1.0, 2.5, .8, -1.0, 2.6, -4, 40], [-1.0, 2.55, -.2, -1.0, 2.6, -4, 38]),
  ui: (t, i) => pillAt(960, 210, t, wt(i, /rich/i) - .1, nextStart(i), '“…without weapons or grudges, it\'s just money, not love”', '#241726', '#fff', 36), sfx: i => [{k: 'pop', t: wt(i, /note/i)}, {k: 'pop', t: wt(i, /rich/i)}]});
SHOT.ac_end = STREETSHOT({st: Object.assign({police: true}, ACST), cam: i => STW([0, 2.2, 16, 4, 1.5, 0, 42], [4, 2.0, 13, 5, 1.6, 0, 40]),
  people: (t, i) => [P('cop', SX + 3, 1.2, {expr: 'stern', blink: blink(t, 1)}, {seed: 84}), P('thief', SX + 4.2, 1.0, {expr: 'pained', blink: blink(t, 2)}, {seed: 61}), P('wife', SX + 6.4, 1.6, {expr: 'stern', blink: blink(t, 3), look: -.6}, {seed: 89})],
  ui: (t, i) => stampAt(960, 220, t, wt(i, /caught/i), 'CAUGHT', '#3f6fb5', 110, -6) + labelAt(SXc(6.4, 3.0, 1.6), PILL('💔 A TIP FROM HIS WIFE', '#c25a7a', '#fff', 38), t, wt(i, /wife/i) - .1, nextStart(i)),
  sfx: i => [{k: 'impact', t: wt(i, /caught/i)}, {k: 'pop', t: wt(i, /wife/i)}]});

// ===================== #1 Fortaleza =====================
const FOST = {sign: 'GRASS & LAWN', bank: 'BANCO CENTRAL'};
SHOT.fo_title = STREETSHOT({st: FOST, cam: i => STW([-20, 3, 18, 2, 3, -4, 40], [-8, 2.4, 15, 4, 3.2, -4, 40])});
SHOT.fo_house = STREETSHOT({st: FOST, cam: i => STW([-9, 1.9, 7.5, -8.5, 2.4, -4, 40], [-8, 1.9, 6.5, -8.5, 2.6, -4, 38]),
  people: (t, i) => [P('thief', SX - 8.4, -2.6, {expr: 'smile', blink: blink(t, 1), wave: t > wt(i, /grass/i) ? .5 + .5 * Math.sin(t * 5) : undefined}, {seed: 61})],
  ui: (t, i) => labelAt(SXc(-8.5, 4.5, -3.9), PILL('🌱 ARTIFICIAL GRASS', '#35a862'), t, wt(i, /grass/i) - .1, nextStart(i)) + pillAt(960, 200, t, UI0(i), nextStart(i), '🏠 RENTED HOUSE', '#c07a3a'),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'pop', t: wt(i, /grass/i)}]});
SHOT.fo_dig = CUTSHOT({cut: CUT_FO, light: 'night', p: [0, .06], cam: 'start', diggers: 3,
  ui: (t, i) => stampAt(960, 220, t, wt(i, /cover/i), 'JUST A COVER', '#c0303a', 90, -6, wt(i, /underneath/i) - .1) + pillAt(960, 220, t, wt(i, /ten/i) - .1, nextStart(i), '⛏️ ~10 MEN DIGGING', '#c07a3a'),
  sfx: i => [{k: 'impact', t: wt(i, /cover/i)}, {k: 'thud', t: wt(i, /digging/i)}]});
SHOT.fo_cut = CUTSHOT({cut: CUT_FO, light: 'night', p: [.06, .95], cam: 'fly', counter: [/meters/i, 0, 80, NUMF('', ' M')],
  ui: (t, i) => pillAt(960, 330, t, UI0(i), nextStart(i), '🗓️ 3 MONTHS · BY HAND', '#3a4a8a', '#fff', 40), sfx: i => [{k: 'thud', t: Lt(i).start + .5}, {k: 'whoosh', t: Lt(i).start + 1.5, d: 1.2}, {k: 'ding', t: wt(i, /meters/i)}]});
SHOT.fo_ac = CUTSHOT({cut: CUT_FO, light: 'night', p: [.95, .95], cam: (e, u) => cm([CUT_FO.xs + 20 + 4 * u, CUT_FO.ty + .5, 3.6], [CUT_FO.xs + 18 + 4 * u, CUT_FO.ty + .1, -.8], 44), diggers: 0,
  ui: (t, i) => { const L = [['🪵 WOODEN WALLS', /wooden/i], ['💡 LIGHTS', /lights/i], ['❄️ AIR CONDITIONING', /air/i]]; let h = '';
    L.forEach(([s, re], k) => h += pillAt(460 + k * 500, 220, t, wt(i, re) - .1, nextStart(i), s, ['#c07a3a', '#e0a020', '#60a5fa'][k], '#fff', 42)); return h },
  sfx: i => [/wooden/i, /lights/i, /air/i].map(re => ({k: 'pop', t: wt(i, re)}))});
SHOT.fo_break = CUTSHOT({cut: CUT_FO, light: 'night', p: (t, i, u) => lerp(.95, 1, cl((t - wt(i, /break/i)) / .6, 0, 1)), cam: 'bank', diggers: 2,
  ui: (t, i) => pillAt(960, 200, t, UI0(i), nextStart(i), '🌙 SATURDAY NIGHT', '#3a4a8a') + burst(960, 340, t, wt(i, /vault/i), 'WE\'RE IN!', '#ffd166', 90, nextStart(i)),
  extra: {shake: i => wt(i, /vault/i)}, sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'impact', t: wt(i, /vault/i)}]});
SHOT.fo_cash = VAULTSHOT({v: (t, i) => ({hole: true, cash: 24}), cam: i => VW([2.0, 1.8, 3.0, -.8, .8, -2.5, 42], [.5, 2.6, 4.8, -.8, .8, -2.5, 46]),
  people: (t, i) => thieves(t, [-3.2, .9, 2.2], -.6, ['laugh', 'grin', 'laugh'], 'march'),
  ui: (t, i) => counter(960, 200, t, UI0(i), wt(i, /around/i) - .1, UI0(i), wt(i, /tons/i), 0, 3.5, v => v.toFixed(1) + ' TONS', 120) + counter(960, 200, t, wt(i, /around/i), nextStart(i), wt(i, /around/i), wt(i, /reais/i), 0, 165000000, NUMF('R$'), 120) + pillAt(960, 330, t, wt(i, /fifty/i) - .1, wt(i, /around/i), '💵 R$50 NOTES', '#35a862', '#fff', 42),
  sfx: i => [{k: 'thud', t: wt(i, /tons/i)}, {k: 'pop', t: wt(i, /fifty/i)}, {k: 'cash', t: wt(i, /reais/i)}]});
SHOT.fo_usd = VAULTSHOT({v: {hole: true, cash: 24}, cam: i => VW([-2.0, 1.6, 2.4, -.5, .8, -2.5, 42], [-1.0, 1.5, 1.6, -.5, .8, -2.5, 38]), dof: 0,
  ui: (t, i) => counter(960, 220, t, UI0(i), nextStart(i), UI0(i), wt(i, /dollars/i), 0, 70000000, NUMF('$'), 140), sfx: i => [{k: 'cash', t: wt(i, /dollars/i)}]});
SHOT.fo_monday = STREETSHOT({st: FOST, cam: i => STW([4, 1.8, 9, 6, 1.8, -3, 40], [5, 1.8, 7.5, 6, 1.9, -3, 38]), dof: 8,
  people: (t, i) => [P('guard', SX + 6, -2.4, {expr: t > wt(i, /monday/i) ? 'shock' : 'whistle', blink: blink(t, 1)}, {seed: 91})],
  ui: (t, i) => pillAt(960, 200, t, wt(i, /monday/i) - .2, nextStart(i), '☀️ MONDAY MORNING', '#3a4a8a') + stampAt(960, 340, t, wt(i, /morning/i) + .2, 'VAULT: EMPTY', '#c0303a', 90, -6),
  sfx: i => [{k: 'pop', t: wt(i, /monday/i)}, {k: 'impact', t: wt(i, /morning/i) + .2}]});
SHOT.fo_truck = STREETSHOT({st: Object.assign({truck: true}, FOST), cam: i => STW([-6, 2.4, 16, 0, 1.5, 3, 42], [2, 2.6, 15, 4, 1.5, 3, 42]),
  upd: (t, i) => { const s = Lt(i).start, st = wt(i, /stop/i) + .3; const x = t < st ? lerp(-26, -2, ez(cl((t - s) / (st - s), 0, 1))) : -2; TRUCK.position.set(SX + x, 0, 3.2) },
  people: (t, i) => t > wt(i, /stop/i) ? [P('cop', SX + 7, 1.2, {expr: 'stern', blink: blink(t, 1), wave: .9}, {seed: 84}), P('cop2', SX + 8.2, 1.4, {expr: t > wt(i, /hidden/i) ? 'shock' : 'stern', blink: blink(t, 2)}, {seed: 85})] : [],
  ui: (t, i) => pillAt(960, 200, t, wt(i, /stop/i) - .1, wt(i, /hidden/i) - .1, '🚔 STOP!', '#2e3a5e') + labelAt(SXc(-2, 3.2, 3.2), PILL('💵 IN THE SEATS', '#35a862', '#fff', 38), t, wt(i, /seats/i) - .1, nextStart(i)) + labelAt(SXc(1.2, 2.6, 4.6), PILL('🛞 SPARE TIRES', '#c07a3a', '#fff', 38), t, wt(i, /spare/i) - .1, nextStart(i)),
  sfx: i => [{k: 'whoosh', t: Lt(i).start + .3, d: 1.2}, {k: 'pop', t: wt(i, /stop/i)}, {k: 'pop', t: wt(i, /seats/i)}, {k: 'pop', t: wt(i, /spare/i)}]});
SHOT.fo_end = VAULTSHOT({v: {hole: true, cash: 8}, cam: i => VW([0, 2.2, 4.6, 0, 1.2, -3, 46], [0, 2.8, 6.0, 0, 1.2, -3, 48]),
  ui: (t, i) => stampAt(960, 220, t, wt(i, /convicted/i), '100+ CONVICTED', '#3f6fb5', 96, -6, wt(i, /only/i) - .2) + stampAt(960, 220, t, wt(i, /third/i), 'ONLY ⅓ RECOVERED', '#c0303a', 96, -6),
  sfx: i => [{k: 'impact', t: wt(i, /convicted/i)}, {k: 'impact', t: wt(i, /third/i)}]});

// ===================== Outro =====================
SHOT.outro = CUTSHOT({cut: CUT_FO, light: 'night', p: [1, 1], cam: 'wide', diggers: 2, cashOn: true,
  ui: (t, i) => { const a = Lt(i).start + .2, b = wt(i, /subscribe/i) - .1;
    const card = (e, l) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:150px;height:150px;border-radius:30px;background:#fff;border:7px solid ${OL};display:flex;align-items:center;justify-content:center;font-size:92px">${e}</div><div style="font:900 30px IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 3)}">${l}</div></div>`;
    let h = t < a ? '' : `<div style="position:absolute;left:0;right:0;top:110px;text-align:center;transform:scale(${pop(t, a)});z-index:2300"><div style="font:900 72px/1.1 IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 7)}">Which tunnel would you have dug? 👇</div>
      <div style="display:flex;justify-content:center;gap:34px;margin-top:26px">${card('📻', '#6')}${card('🚗', '#5')}${card('🚇', '#4')}${card('🐀', '#3')}${card('📜', '#2')}${card('💵', '#1')}</div></div>`;
    if (t > b) h += `<div style="position:absolute;left:960px;top:640px;transform:translate(-50%,-50%) scale(${pop(t, b)});background:#e0303a;border:7px solid ${OL};border-radius:24px;padding:12px 40px;font:900 60px IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 3)};z-index:2300">🔔 SUBSCRIBE</div>`;
    return h },
  sfx: i => [{k: 'pop', t: Lt(i).start + .2}, {k: 'pop', t: wt(i, /subscribe/i)}]});
