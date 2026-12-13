// ===================== Shots YT24 (Gold) =====================
// Welt-Mitten der portierten Sets
const PC = -19700, PEX = -21000, WSC = -22300, CEX = -23000, CIN = -23700, CPO = -25300, CAP = -26000, CVI = -26600;
const PW = camW(PC), PEW = camW(PEX), WW = camW(WSC), CEW = camW(CEX), CIW = camW(CIN), CPW = camW(CPO), CAW = camW(CAP), CVW = camW(CVI), TW = camW(TX), GW = camW(GX);
Object.assign(LOOK, {
  pierce: {jacket: '#3a2e3a', pants: '#2a2430', boots: '#18181e', hat: 'tophat', skin: SK[0]},
  agar: {jacket: '#2a3a4a', pants: '#24242e', boots: '#18181e', hat: 'tophat', skin: SK[1]},
  insider: {jacket: '#4a5a3a', pants: '#2a2e3a', boots: '#18181e', hat: 'cap', cap: '#2a3020', skin: SK[2]},
  railguard: {jacket: '#2e3a5e', pants: '#22283a', boots: '#18181e', hat: 'cap', cap: '#1e2640', skin: SK[1], buttons: '#ffd166'},
  fanny: {jacket: '#5a8fc2', pants: '#3b3f52', boots: '#4a3426', hat: 'bonnet', skin: SK[0], dress: '#5a8fc2'},
  governor: {jacket: '#1c1c24', pants: '#1c1c24', boots: '#1c1c24', hat: 'tophat', skin: SK[1]},
  official: {jacket: '#5a6478', pants: '#2f3442', boots: '#1d1d24', hat: 'tophat', skin: SK[2]},
  worker: {jacket: '#f2a33a', pants: '#3a3f55', boots: '#2a2018', hat: 'cap', cap: '#f2c94c', skin: SK[1]},
  worker2: {jacket: '#f2a33a', pants: '#3a3f55', boots: '#2a2018', hat: 'cap', cap: '#f2c94c', skin: SK[3]},
  driver: {jacket: '#6a7a8a', pants: '#2a2e3a', boots: '#18181e', hat: 'cap', cap: '#3a4a5a', skin: SK[2]},
  vis1: {jacket: '#3f6fb5', pants: '#3b3f52', boots: '#4a3426', hat: 'hair', hair: '#4a3020', skin: SK[0]},
  vis2: {jacket: '#c25a7a', pants: '#3b3f52', boots: '#4a3426', hat: 'hair', hair: '#d6a24a', skin: SK[1], dress: '#c25a7a'},
  vis3: {jacket: '#5d7a3a', pants: '#3b3f52', boots: '#4a3426', hat: 'hair', hair: '#2a2020', skin: SK[2]},
  mask: {jacket: '#2b2b36', pants: '#24242e', boots: '#18181e', hat: 'cap', cap: '#111118', skin: SK[0]},
  mask2: {jacket: '#33333f', pants: '#24242e', boots: '#18181e', hat: 'cap', cap: '#111118', skin: SK[2]},
});
// ---------- Set-Zustaende ----------
const FLOOD = G(new THREE.PlaneGeometry(8.6, 10), new THREE.MeshBasicMaterial({color: '#6fb6e8', transparent: true, opacity: .55, depthWrite: false, fog: false}), 300, .02, -1, TL.PAL);
FLOOD.rotation.x = -PI / 2; FLOOD.layers.set(C3.NOINK);
function palState(t, o = {}) { // mode full|smash|empty, winT, hamT, flood (0..1)
  const mode = o.mode || 'full', broken = mode == 'empty' || (mode == 'smash' && t >= o.winT);
  TL.WIN.glass.visible = !broken; TL.WIN.bars[1].visible = TL.WIN.bars[2].visible = !broken;
  const f = mode == 'smash' ? cl(t, o.winT, o.winT + .8) : 1;
  TL.WSHARDS.forEach(s => { s.visible = mode == 'smash' && broken && f < 1; const d = s.userData; s.position.set(d.x * (1 + .8 * f), d.y - 2.3 * f * f, .1 + 1.6 * ez(f)); s.rotation.set(d.a + f * 5, d.a, f * 3) });
  const gone = mode == 'empty' || (o.ripT && t > o.ripT);
  TL.PLINTH.visible = !gone; TL.PIPE.visible = gone; TL.HOLE.visible = gone;
  let tilt = 0; if (o.hamT && t > o.hamT && !gone) tilt = .14 * ez(cl(t, o.hamT, o.hamT + .2)) + .03 * Math.sin((t - o.hamT) * 30) * fade(t, o.hamT, o.hamT + .4);
  TL.TOI.rotation.set(0, 0, tilt);
  FLOOD.visible = (o.flood || 0) > 0; FLOOD.position.y = .02 + .08 * (o.flood || 0); FLOOD.material.opacity = .55 * Math.min(1, (o.flood || 0) * 2);
}
function palExState(t, o = {}) { // c1/c2 = [x,z,ry] lokal, gate 0..1, loot
  [[TL.CAR1, o.c1], [TL.CAR2, o.c2]].forEach(([c, p]) => { c.visible = !!p; if (p) { c.position.set(p[0], 0, p[1]); c.rotation.y = p[2] || 0 } });
  TL.CTOI.visible = !!o.loot; TL.GATEL.rotation.y = 1.5 * (o.gate || 0); TL.GATER.rotation.y = -1.5 * (o.gate || 0);
}
const FCOIN = CN.coin(CN.EX); FCOIN.visible = false;
function coinExState(t, o = {}) { CN.BAR.visible = !!o.bar; if (o.bar) { CN.BAR.position.set(o.bar[0], o.bar[1], o.bar[2]); CN.BAR.rotation.z = o.bar[3] || 0; CN.BAR.children[CN.BAR.children.length - 1].visible = o.barCoin !== false }
  FCOIN.visible = !!o.fcoin; if (o.fcoin) { FCOIN.position.set(o.fcoin[0], o.fcoin[1], o.fcoin[2]); FCOIN.rotation.set(o.fcoin[3] || 0, 0, o.fcoin[4] || 0) } }
function coinInState(t, o = {}) { const sm = o.smashT == null ? -1 : o.smashT, broken = o.broken || (o.smashT != null && t >= sm);
  CN.GLASS.visible = CN.GLASS.edge.visible = !broken; const fly = o.broken ? 1 : cl(t, sm, sm + .9);
  CN.SHARDS.forEach(s => { s.visible = broken; const d = s.userData, f = ez(fly); s.position.set(Math.cos(d.a) * (d.r + 1.4 * f), lerp(d.h, .03, Math.min(1, fly * fly * 1.2)), Math.sin(d.a) * (d.r + 1.4 * f)); s.rotation.set(d.a * 3 + fly * 6, d.a, fly * 4) });
  CN.HCOIN.visible = o.coin !== false }
function trainState(t, o = {}) { TRAIN.position.x = TX + (o.x || 0) }
const PALS = FAC('TL_PAL', 'day', palState), PEXS = FAC('TL_EX', 'night', palExState), WSS = FAC('TL_WS', 'day', (t, o) => wsState(o)),
  CEXS = FAC('CN_EX', 'night', coinExState), CINS = FAC('CN_IN', 'day', coinInState), CPOS = FAC('CN_PO', 'day', () => 0),
  CAPS = FAC('CG_AP', 'day', cargoState), CVIS = FAC('CG_IN', 'day', (t, o) => bmState(o)), TRS = FAC('TRAINX', 'golden', trainState), GVS = FAC('GVAN', 'day', (t, o) => gvanState(o));
const tp = (t, i, a, b, x0, x1, e = ss) => lerp(x0, x1, e(u01(t, i, a, b)));
const W0 = (lk, x, z, t, e = 'neutral', ex = {}, fo = {}) => F(lk, x, z, t, ex, Object.assign({expr: e}, fo));
function paper(t, t0, t1, fake) { if (t < t0 || t > t1) return ''; const k = pop(t, t0, .4) * fade(t, t1 - .2, t1), row = (a, b) => `<div style="display:flex;justify-content:space-between;border-bottom:4px dashed #c8c0a8;padding:10px 0;font:900 38px IB,Arial;color:${OL}"><span style="color:#8a8070">${a}</span><span>${b}</span></div>`;
  return `<div style="position:absolute;left:960px;top:430px;transform:translate(-50%,-50%) rotate(-3deg) scale(${k});width:640px;background:#fbf7ea;border:8px solid ${OL};border-radius:18px;box-shadow:0 16px 0 #2417264d;padding:26px 40px;z-index:1990">
   <div style="font:900 58px IB,Arial;color:${OL};text-align:center;margin-bottom:10px">AIR WAYBILL</div>${row('FROM', 'ZURICH')}${row('TO', 'TORONTO')}${row('CONTENTS', fake ? '🦞 SEAFOOD?' : '📦 CARGO')}${row('RELEASE TO', 'BEARER')}</div>` }
// Uhr-Pill
const clockPill = (x, y, t, t0, t1, txt) => pillAt(x, y, t, t0, t1, txt, '#3a4a8a', '#fff', 44);

// ===================== Hook: Brink's-Mat =====================
const HOOK_HTML = `<div style="display:inline-block;font:900 92px/1.02 IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 8)},0 12px 24px #0007">THEY CAME FOR £1M IN CASH…<br><span style="color:#ffd166;font-size:112px">…AND FOUND 3 TONNES OF GOLD</span></div>`;
const MASKED = (t, x0, z0, u, e = 'stern', walk = true) => [0, 1, 2, 3, 4, 5].map(k => F(k % 2 ? 'mask2' : 'mask', x0 + (k % 3) * 1.0 - 1, z0 + Math.floor(k / 3) * 1.1 - k * u * 0, t, {seed: 200 + k}, {expr: e, mode: walk ? 'march' : 'stand', phase: t * 1.4 + k * .3}));
SHOT.h_hook = CAPS({st: (t, i) => ({sign: 'UNIT 7', jet: false, van: [tp(t, i, 0, .35, -16, -9.5, ez), -6.8, 0]}),
  cam: i => CAW([-1.6, 1.9, 2.2, -1.2, 1.6, -6, 44], [-.8, 1.9, 1.4, -1.0, 1.6, -7, 42]),
  people: (t, i) => { const u = u01(t, i, .3, 1); return MASKED(t, CAP + lerp(-2.2, -.2, u), lerp(-4.6, -7.6, u), u, 'stern', u < 1) },
  ui: (t, i) => counter(960, 520, t, wt(i, /million/i) - .6, nextStart(i), wt(i, /about/i), wt(i, /cash/i), 0, 1000000, v => '£' + Math.round(v).toLocaleString('en-US') + ' 💵', 120) +
    clockPill(1600, 360, t, .3, nextStart(i), '🕡 6:40 A.M.'),
  sfx: i => [{k: 'whoosh', t: .1, d: .9}, {k: 'pop', t: .3}, {k: 'cash', t: wt(i, /cash/i)}]});
SHOT.h_gold = CVIS({st: (t, i) => ({door: ez(u01(t, i, 0, .3))}), dof: 0,
  cam: i => two(i, /never/i, cm([CVI + .2, 1.8, -1.0], [CVI + 3.7, 1.0, -8.3], 44), cm([CVI + 3.4, 1.7, -3.4], [CVI + 3.7, .6, -8.6], 42), cm([CVI + 4.2, 1.9, -4.4], [CVI + 3.7, .5, -8.6], 40), cm([CVI + 4.4, 2.3, -3.6], [CVI + 3.7, .5, -8.6], 44)),
  people: (t, i) => [F('mask', CVI + 2.3, -5.4, t, {seed: 200}, {expr: 'shock'}), F('mask2', CVI + 5.2, -5.0, t, {seed: 201}, {expr: 'shock', wave: 1})],
  ui: (t, i) => bigText(960, 330, t, wt(i, /three/i) - .1, wt(i, /never/i) - .2, '3 TONNES OF GOLD', 120, '#ffd166', -3) + sparkAt([CVI + 3.7, .5, -8.7], t, cl((t - wt(i, /gold/i)) * 3, 0, 1), 16, 220) + glow([CVI + 3.7, .4, -8.7], 300, .5) +
    stampAt(960, 330, t, wt(i, /never/i) - .05, 'NEVER FOUND', '#c0303a', 120, -7),
  sfx: i => [{k: 'whoosh', t: Lt(i).start, d: .6}, {k: 'ding', t: wt(i, /gold/i)}, {k: 'impact', t: wt(i, /never/i)}]});
SHOT.h_list = CVIS({st: {door: 1}, cam: i => CVW([4.0, 1.8, -3.8, 3.7, .7, -8.6, 42], [4.6, 2.4, -2.4, 3.7, .7, -8.6, 46]),
  people: (t, i) => [F('mask', CVI + 2.1, -7.4, t, {seed: 200}, {expr: 'grin'}), F('mask2', CVI + 5.4, -7.6, t, {seed: 201}, {expr: 'laugh'})],
  ui: (t, i) => stampAt(960, 300, t, wt(i, /one/i) - .05, '#1', '#c0303a', 150, -8, wt(i, /five/i) - .1) + bigText(960, 300, t, wt(i, /five/i) - .05, nextStart(i), '5 MORE BEFORE THAT…', 96, '#ffd166', -3),
  sfx: i => [{k: 'impact', t: wt(i, /one/i)}, {k: 'pop', t: wt(i, /five/i)}]});
const TEASE = [['🚂', /train/i], ['🚽', /toilet/i], ['💰', /coin/i], ['📄', /paper/i], ['🚓', /police/i]];
SHOT.h_teaser = TRS({st: (t, i) => ({x: tp(t, i, 0, 1, -10, 12, x => x)}), cam: i => TW([-34, 4, 22, -14, 2, 0, 42], [-6, 4, 22, 8, 2, 0, 42]),
  ui: (t, i) => { let h = steam(t, [TRAIN.position.x + 2.7, 4, 0]); TEASE.forEach(([e, re], k) => { const t0 = wt(i, re) - .1; h += iconCard(300 + k * 330, 360, t, t0, 1e9, e, '#' + (6 - k), k % 2 ? 4 : -4, 220) }); return h },
  sfx: i => TEASE.map(([e, re]) => ({k: 'pop', t: wt(i, re)}))});

// ===================== #6 Great Gold Robbery 1855 =====================
SHOT.gt_title = TRS({st: (t, i) => ({x: tp(t, i, 0, 1, -30, -8, x => x)}), cam: i => TW([-6, 6, 30, -20, 2, 0, 40], [2, 5, 26, -12, 2, 0, 40]),
  ui: (t, i) => steam(t, [TRAIN.position.x + 2.7, 4, 0])});
SHOT.gt_safe = SPLIT(
  TRS({st: (t, i) => ({x: tp(t, i, 0, .6, -6, 4, x => x)}), cam: i => TW([10, 2.6, 13, -4, 2, 0, 42], [12, 2.4, 11, 2, 2, 0, 40]),
    ui: (t, i) => steam(t, [TRAIN.position.x + 2.7, 4, 0]) + pillAt(960, 210, t, UI0(i), nextStart(i), '📍 LONDON → PARIS', '#3f6fb5', '#fff', 50) +
      labelAt([TRAIN.position.x - 18.2, 3.6, 1.1], PILL('🥇 GOLD ON BOARD', '#241726', '#ffd166', 40), t, wt(i, /gold/i) - .1, nextStart(i)),
    sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'pop', t: wt(i, /gold/i)}]}),
  GVS({st: {}, cam: i => GW([0, 1.8, 3.2, 0, .6, -1.3, 42], [0, 1.6, 2.4, 0, .6, -1.3, 40]),
    ui: (t, i) => labelAt([GX - 1.1, 1.1, -1.3], PILL('🔒🔒 2 LOCKS', '#3c4048', '#fff', 38), t, wt(i, /locks/i) - .2, nextStart(i) + 2) + labelAt([GX + 1.1, 1.1, -1.3], PILL('🔒🔒 2 LOCKS', '#3c4048', '#fff', 38), t, wt(i, /locks/i), nextStart(i) + 2) +
      pillAt(960, 210, t, wt(i, /iron/i) - .1, nextStart(i), 'IRON SAFES', '#241726', '#ffd166', 50),
    sfx: i => [{k: 'thud', t: wt(i, /iron/i)}, {k: 'tick', t: wt(i, /locks/i), f: 1}]}), /iron/i);
SHOT.gt_keys = GVS({st: {}, cam: i => GW([-1.6, 1.7, 2.6, 0, .7, -1.3, 44], [1.6, 1.7, 2.6, 0, .7, -1.3, 44]),
  ui: (t, i) => [['🗝️', 'LONDON', /split/i], ['🗝️', 'FOLKESTONE', /different/i], ['⚓', 'SHIP CAPTAIN', /route/i]].map(([e, l, re], k) => iconCard(560 + k * 400, 380, t, wt(i, re) - .1, nextStart(i), e, l, k % 2 ? 4 : -4, 190)).join(''),
  sfx: i => [{k: 'pop', t: wt(i, /split/i)}, {k: 'pop', t: wt(i, /different/i)}, {k: 'pop', t: wt(i, /route/i)}]});
SHOT.gt_gang = WSS({st: {cruc: false}, dof: 0, cam: i => WW([0, 2.0, 5.0, 0, 1.3, -2.4, 46], [0, 2.1, 4.2, 0, 1.3, -2.4, 44]),
  people: (t, i) => [W0('pierce', WSC - 2.0, -2.6, t, t > wt(i, /teams/i) ? 'grin' : 'stern', {seed: 1}), W0('agar', WSC - .7, -3.0, t, 'smile', {seed: 2}, {look: -.4}), W0('railguard', WSC + .7, -3.0, t, 'nervous', {seed: 3}), W0('insider', WSC + 2.0, -2.6, t, 'whistle', {seed: 4})],
  ui: (t, i) => labelAt([WSC - 2.0, 2.7, -2.6], PILL('PIERCE · SACKED', '#c0303a', '#fff', 34), t, wt(i, /pierce/i) - .2, nextStart(i)) + labelAt([WSC - .7, 2.7, -3.0], PILL('AGAR · CRIMINAL', '#241726', '#ffd166', 34), t, wt(i, /agar/i) - .2, nextStart(i)) +
    labelAt([WSC + 1.35, 2.7, -2.8], PILL('2 RAILWAY INSIDERS', '#3f6fb5', '#fff', 34), t, wt(i, /insiders/i) - .3, nextStart(i)),
  sfx: i => [{k: 'pop', t: wt(i, /pierce/i)}, {k: 'pop', t: wt(i, /agar/i)}, {k: 'pop', t: wt(i, /insiders/i)}]});
SHOT.gt_copy = WSS({st: {cruc: false}, dof: 9, cam: i => WW([-1.6, 2.0, 2.6, 0, 1.3, -2.4, 42], [-1.2, 1.9, 2.0, 0, 1.3, -2.4, 40]),
  people: (t, i) => [W0('agar', WSC - .1, -3.0, t, 'grin', {seed: 2}, {look: .2})],
  ui: (t, i) => iconCard(640, 380, t, wt(i, /copies/i) - .3, nextStart(i), '🗝️', 'KEY 1', -5, 180) + iconCard(1280, 380, t, wt(i, /both/i) - .1, nextStart(i), '🗝️', 'KEY 2', 5, 180) +
    bigText(960, 200, t, wt(i, /keys/i), nextStart(i), 'COPIED ✓', 90, '#35e08a', -3) + pillAt(960, 200, t, UI0(i), wt(i, /keys/i) - .1, '📅 MANY WEEKS', '#3a4a8a', '#fff', 46),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'pop', t: wt(i, /copies/i)}, {k: 'pop', t: wt(i, /both/i)}, {k: 'ding', t: wt(i, /keys/i)}]});
SHOT.gt_night = TRS({light: 'night', st: (t, i) => ({x: tp(t, i, .35, 1, 14, 20, x => x * x)}), cam: i => TW([-6, 2.0, 7, 0, 1.4, 0, 44], [-4, 2.0, 6.5, 2, 1.4, 0, 44]),
  people: (t, i) => { const vx = TRAIN.position.x - 18.2, u = u01(t, i, 0, .4); return [W0('agar', lerp(vx - 4, vx, ez(u)), lerp(3.2, 1.6, ez(u)), t, 'grin', {seed: 2, side: u < 1}, {mode: u < 1 ? 'march' : 'stand', phase: t * 1.5}), W0('railguard', vx + 1.4, 1.8, t, 'whistle', {seed: 3})].filter((p, k) => k == 1 || t < wt(i, /pulls/i) + .4) },
  ui: (t, i) => { const vx = TRAIN.position.x - 18.2; return steam(t, [TRAIN.position.x + 2.7, 4, 0]) + labelAt([vx, 3.5, 1.1], PILL("GUARD'S VAN", '#4a5a7a', '#fff', 36), t, wt(i, /guard/i) - .1, wt(i, /pulls/i)) +
    labelAt([vx + 1.4, 2.7, 1.8], PILL('🤫 IN ON IT', '#c0303a', '#fff', 36), t, wt(i, /guard/i, 1) > wt(i, /on/i) ? wt(i, /on/i) : wt(i, /it/i) - .4, nextStart(i)) },
  sfx: i => [{k: 'whoosh', t: wt(i, /slips/i), d: .5}, {k: 'pop', t: wt(i, /guard/i)}, {k: 'pop', t: wt(i, /it/i) - .4}]});
SHOT.gt_night.ui = (t, i) => { const vx = TRAIN.position.x - 18.2, t2 = Lt(i).end - .9; return steam(t, [TRAIN.position.x + 2.7, 4, 0]) + labelAt([vx, 3.5, 1.1], PILL("GUARD'S VAN", '#4a5a7a', '#fff', 36), t, wt(i, /guard/i) - .1, t2 - .1) +
  labelAt([vx + 1.4, 2.7, 1.8], PILL('🤫 GUARD IN ON IT', '#c0303a', '#fff', 36), t, t2, nextStart(i)) };
const SWAP = (t, i) => ({open: [1, 1], gold: Math.round(8 * (1 - u01(t, i, .25, .7))), lead: t > wt(i, /lead/i) - .2});
SHOT.gt_swap = GVS({st: SWAP, cam: i => GW([-2.4, 2.6, 2.8, 0, .5, -1.3, 44], [-1.8, 2.6, 2.2, 0, .5, -1.3, 42]),
  people: (t, i) => [W0('agar', GX + .1, -.2, t, t > wt(i, /lead/i) ? 'grin' : 'stern', {seed: 2}, {wave: .5 + .5 * Math.sin(t * 6)})],
  ui: (t, i) => labelAt([GX - 1.1, 1.3, -1.3], PILL('🥇 GOLD OUT', '#e0a020', '#fff', 38), t, wt(i, /gold/i) - .1, nextStart(i)) + labelAt([GX + 1.1, 1.3, -1.3], PILL('⚫ LEAD SHOT IN', '#5a5e66', '#fff', 38), t, wt(i, /lead/i) - .1, nextStart(i)) +
    pillAt(960, 210, t, wt(i, /same/i) - .1, nextStart(i), '⚖️ SAME WEIGHT', '#241726', '#ffd166', 48) + sparkAt([GX - 1.1, .7, -1.3], t, cl((wt(i, /lead/i) - t) * 2, 0, 1), 8, 70),
  sfx: i => [{k: 'whoosh', t: wt(i, /opens/i), d: .4}, {k: 'pop', t: wt(i, /gold/i)}, {k: 'pop', t: wt(i, /lead/i)}, {k: 'ding', t: wt(i, /same/i)}]});
SHOT.gt_lock = GVS({st: (t, i) => ({open: [1 - ez(u01(t, i, 0, .25)), 1 - ez(u01(t, i, .05, .3))], gold: 0, lead: true}), cam: i => GW([0, 1.5, 3.0, 0, .7, -1.3, 40], [0, 1.9, 4.0, 0, .9, -1.3, 44]),
  people: (t, i) => [W0('agar', GX + 2.4, -.8, t, 'whistle', {seed: 2})],
  ui: (t, i) => counter(960, 300, t, wt(i, /hundred/i) - .5, nextStart(i), wt(i, /more/i), wt(i, /kilograms/i), 0, 100, v => Math.round(v) + '+ KG OF GOLD', 110) + stampAt(960, 450, t, wt(i, /gone/i) - .05, 'GONE', '#c0303a', 110, -7),
  sfx: i => [{k: 'thud', t: Lt(i).start + .3}, {k: 'thud', t: Lt(i).start + .5}, {k: 'ding', t: wt(i, /kilograms/i)}, {k: 'impact', t: wt(i, /gone/i)}]});
SHOT.gt_found = GVS({st: (t, i) => ({open: [0, t > wt(i, /opened/i) - .1 ? ez(cl((t - wt(i, /opened/i)) * 2, 0, 1)) : 0], gold: 0, lead: true, bags: false, scale: t < wt(i, /paris/i) - .15, needle: lerp(0, .9, ez(u01(t, i, .1, .3)))}),
  cam: i => two(i, /paris/i, cm([GX - 1.4, 1.7, 1.4], [GX - 2.4, 1.1, -1.2], 40), cm([GX - 1.6, 1.6, 1.0], [GX - 2.4, 1.2, -1.2], 38), cm([GX + 1.1, 2.4, 3.4], [GX + 1.1, .8, -1.3], 50), cm([GX + 1.1, 2.3, 2.8], [GX + 1.1, .7, -1.3], 48), true),
  people: (t, i) => t < wt(i, /paris/i) - .15 ? [W0('official', GX - 3.1, -1.6, t, 'nervous', {seed: 7})] : [W0('official', GX - .4, -1.2, t, t > wt(i, /lead/i) ? 'shock' : 'neutral', {seed: 7}), W0('railguard', GX + 2.6, -1.2, t, 'shock', {seed: 8})],
  ui: (t, i) => pillAt(960, 210, t, Lt(i).start + .1, wt(i, /paris/i) - .2, '📍 BOULOGNE', '#3f6fb5', '#fff', 50) + bigText(960, 340, t, wt(i, /less/i) - .1, wt(i, /paris/i) - .2, '⚖️ TOO LIGHT!', 100, '#ff5d5d', -3) +
    pillAt(960, 210, t, wt(i, /paris/i) - .1, nextStart(i), '📍 PARIS', '#3f6fb5', '#fff', 50) + stampAt(1500, 330, t, wt(i, /lead/i) - .05, 'LEAD!', '#5a5e66', 130, -7) + labelAt([GX + 1.1, 1.5, -1.3], PILL('⚫ LEAD SHOT', '#5a5e66', '#fff', 40), t, wt(i, /opened/i) + .3, nextStart(i)),
  sfx: i => [{k: 'pop', t: Lt(i).start + .1}, {k: 'tick', t: wt(i, /weighs/i), f: 1}, {k: 'impact', t: wt(i, /less/i)}, {k: 'pop', t: wt(i, /paris/i)}, {k: 'impact', t: wt(i, /lead/i)}]});
SHOT.gt_year = CTS({cam: i => KW([3.2, 1.9, 2.6, 5, 1.5, -1.9, 40], [3.8, 1.8, 1.8, 5, 1.5, -1.9, 38]),
  people: (t, i) => [F('judge', KX, -4.6, t, {seed: 5, y: .7}, {expr: 'stern'}), W0('agar', KX + 5, -1.9, t, t > wt(i, /prison/i) ? 'pained' : 'whistle', {seed: 2})],
  ui: (t, i) => counter(960, 210, t, Lt(i).start + .1, wt(i, /until/i) - .1, Lt(i).start + .2, wt(i, /year/i), 1855, 1856, v => '📅 ' + Math.round(v), 100) + bigText(960, 210, t, wt(i, /until/i), wt(i, /prison/i) - .1, '❓ WHO DID IT?', 90, '#fff', -2) +
    stampAt(960, 330, t, wt(i, /prison/i) - .05, 'PRISON', '#c0303a', 110, -6) + pillAt(960, 470, t, wt(i, /different/i) - .1, nextStart(i), 'FOR FORGERY', '#241726', '#ffd166', 46),
  sfx: i => [{k: 'tick', t: Lt(i).start + .2, f: 1}, {k: 'pop', t: wt(i, /until/i)}, {k: 'impact', t: wt(i, /prison/i)}, {k: 'pop', t: wt(i, /different/i)}]});
SHOT.gt_tell = SPLIT(
  WSS({st: {cruc: false, cash: true}, dof: 9, cam: i => WW([-1.4, 1.8, 1.6, .6, 1.2, -2.0, 40], [-1.0, 1.8, 1.2, .7, 1.2, -2.0, 38]),
    people: (t, i) => [W0('pierce', WSC + .3, -3.0, t, 'laugh', {seed: 1}, {look: .3})],
    ui: (t, i) => labelAt([WSC + .95, 1.9, -1.9], PILL("💷 AGAR'S MONEY", '#35a862', '#fff', 38), t, wt(i, /money/i) - .1, nextStart(i)) + labelAt([WSC + .3, 2.75, -3.0], PILL('PIERCE KEEPS IT', '#c0303a', '#fff', 36), t, wt(i, /keeps/i) - .1, nextStart(i)),
    sfx: i => [{k: 'cash', t: wt(i, /money/i)}, {k: 'pop', t: wt(i, /keeps/i)}]}),
  CPOS({light: 'day', cam: i => CPW([-1.6, 1.8, 3.4, 0, 1.4, -2.4, 42], [-.8, 1.8, 2.8, 0, 1.4, -2.4, 40]),
    people: (t, i) => [W0('fanny', CPO - 1.0, -2.8, t, 'stern', {seed: 9}), W0('governor', CPO + 1.1, -3.0, t, t > wt(i, /everything/i) ? 'shock' : 'neutral', {seed: 10})],
    ui: (t, i) => labelAt([CPO + 1.1, 2.8, -3.0], PILL('PRISON GOVERNOR', '#241726', '#ffd166', 34), t, wt(i, /governor/i) - .2, nextStart(i)) + bigText(960, 230, t, wt(i, /tells/i) - .1, nextStart(i), '🗣️ AGAR TELLS ALL', 96, '#fff', -3),
    sfx: i => [{k: 'pop', t: wt(i, /governor/i)}, {k: 'impact', t: wt(i, /tells/i)}]}), /so/i);
SHOT.gt_end = CTS({cam: i => KW([3, 2.0, 3.4, 4.6, 1.4, -1.9, 42], [3.6, 1.9, 2.6, 5, 1.4, -1.9, 40]),
  people: (t, i) => [F('judge', KX, -4.6, t, {seed: 5, y: .7}, {expr: 'stern'}), W0('pierce', KX + 5, -1.9, t, t > wt(i, /two/i) ? 'grin' : 'nervous', {seed: 1})],
  ui: (t, i) => stampAt(960, 230, t, wt(i, /two/i) - .05, 'ONLY 2 YEARS', '#3f6fb5', 96, -6, wt(i, /record/i) - .2) + stampAt(960, 230, t, wt(i, /recovered/i) - .3, 'GOLD: NEVER RECOVERED', '#c0303a', 84, -6) + labelAt([KX + 5, 2.7, -1.9], PILL('THE PLANNER', '#241726', '#ffd166', 36), t, wt(i, /planner/i) - .1, wt(i, /record/i)),
  sfx: i => [{k: 'pop', t: wt(i, /planner/i)}, {k: 'impact', t: wt(i, /two/i)}, {k: 'impact', t: wt(i, /recovered/i) - .3}]});

// ===================== #5 Goldene Toilette =====================
SHOT.tl_title = PEXS({light: 'day', st: {gate: 0}, cam: i => PEW([-14, 5, 34, 0, 8, -40, 42], [-6, 4, 28, 0, 8, -40, 42])});
const VISITORS = (t, i, e = 'smile') => [W0('vis1', PC - 1.0, -1.0, t, e, {seed: 11}, {look: -.4}), W0('vis2', PC + .9, -.8, t, 'laugh', {seed: 12}, {look: .4}), W0('vis3', PC + 2.6, -3.4, t, 'smile', {seed: 13})];
SHOT.tl_room = PALS({dof: 8, st: {}, cam: i => PW([-1.4, 1.7, 3.6, 0, 1.0, -2, 42], [1.2, 1.6, 2.8, 0, 1.0, -2, 40]),
  people: (t, i) => VISITORS(t, i, t > wt(i, /gold/i) ? 'shock' : 'smile'),
  ui: (t, i) => labelAt([PC, 1.65, -2], PILL('🚽 IT WORKS!', '#35a862', '#fff', 40), t, wt(i, /working/i) - .1, nextStart(i)) + bigText(960, 230, t, wt(i, /eighteen/i) - .1, nextStart(i), '18-CARAT SOLID GOLD', 100, '#ffd166', -3) + glow([PC, .8, -2], 260, .5) +
    pillAt(960, 230, t, UI0(i), wt(i, /eighteen/i) - .2, "🏰 CHURCHILL'S BIRTHPLACE", '#3f6fb5', '#fff', 46) + sparkAt([PC, .9, -2], t, cl((t - wt(i, /gold/i)) * 3, 0, 1), 12, 130),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'pop', t: wt(i, /working/i)}, {k: 'ding', t: wt(i, /gold/i)}]});
SHOT.tl_use = PALS({dof: 0, st: {}, cam: i => PW([-2.4, 1.9, 3.6, .6, 1.0, -2, 42], [-1.8, 1.8, 3.0, .6, 1.0, -2, 40]),
  people: (t, i) => [0, 1, 2, 3].map(k => W0(['vis1', 'vis2', 'vis3', 'visitor'][k], PC + 1.9 + k * .15, -1.2 + k * 1.0, t, ['smile', 'laugh', 'whistle', 'smile'][k], {seed: 20 + k})),
  ui: (t, i) => pillAt(960, 230, t, Lt(i).start + .1, wt(i, /weighs/i) - .2, '🎟️ BOOK A TIME SLOT', '#3f6fb5', '#fff', 50) + bigText(960, 230, t, wt(i, /hundred/i) - .2, nextStart(i), '≈ 100 KG', 130, '#ffd166', -3) + glow([PC, .8, -2], 260, .5),
  sfx: i => [{k: 'pop', t: Lt(i).start + .1}, {k: 'ding', t: wt(i, /hundred/i)}]});
SHOT.tl_gate = PEXS({light: 'night', st: (t, i) => { const hit = wt(i, /smash/i) + .1, s = Lt(i).start, z1 = lerp(46, 12.4, cl((t - s) / (hit - s), 0, 1)) - 8 * Math.max(0, t - hit); return {c1: [-.6, z1, 0], c2: [.7, z1 + 6.5, 0], gate: ez(cl(t, hit, hit + .35))} },
  cam: i => two(i, /smash/i, cm([PEX + 6, 2.2, 15], [PEX - 1, 1.2, 30], 44), cm([PEX + 5.5, 2.2, 15.5], [PEX - 1, 1.2, 26], 42), cm([PEX + 7, 2.2, 2.5], [PEX - .5, 1.3, 13], 46), cm([PEX + 6.2, 2.4, 1.0], [PEX - 1, 1.0, 5], 50), true, -.45),
  shake: i => wt(i, /smash/i) + .1,
  ui: (t, i) => pillAt(960, 230, t, Lt(i).start + .1, nextStart(i), '📅 2 DAYS LATER · 🕔 ~5 A.M.', '#3a4a8a', '#fff', 44) + labelAt([PEX, 2.6, TL.CAR1.position.z], PILL('🚗 STOLEN VEHICLES', '#c0303a', '#fff', 40), t, wt(i, /stolen/i) - .1, wt(i, /smash/i) - .2) +
    bigText(960, 420, t, wt(i, /smash/i) + .1, nextStart(i), 'CRASH!', 170, '#fff', -6),
  sfx: i => [{k: 'pop', t: Lt(i).start + .1}, {k: 'whoosh', t: wt(i, /stolen/i) - .2, d: .8}, {k: 'impact', t: wt(i, /smash/i) + .1}]});
const WIN_T = i => wt(i, /window/i) + .05, RIP_T = i => wt(i, /floor/i) - .1;
SHOT.tl_rip = PALS({light: 'night', dof: 0, st: (t, i) => ({mode: 'smash', winT: WIN_T(i), hamT: wt(i, /rip/i), ripT: RIP_T(i), flood: u01(t, i, .65, 1)}),
  cam: i => two(i, /rip/i, cm([PC + 1.4, 1.8, 1.6], [PC - 1.9, 2.4, -5.7], 44), cm([PC + 1.0, 1.8, 1.2], [PC - 1.8, 2.4, -5.7], 42), cm([PC + 1.6, 2.2, 2.6], [PC, .6, -2], 42), cm([PC + 1.2, 2.6, 3.4], [PC, .3, -2], 46, .04)),
  people: (t, i) => { const r = RIP_T(i), gone = t > r; return [W0('mask', PC - .8, gone ? -.4 : -1.6, t, gone ? 'grin' : 'stern', {seed: 3}, {prop: ['axe', t < wt(i, /rip/i) ? .3 : .5 + .5 * Math.sin(t * 9)]}), W0('mask2', PC + .9, gone ? -.2 : -2.7, t, t > RIP_T(i) ? 'shock' : 'nervous', {seed: 7})] },
  shake: i => wt(i, /rip/i),
  ui: (t, i) => labelAt([PC - 1.9, 4.2, -5.7], PILL('🪟 WINDOW', '#3f6fb5', '#fff', 40), t, wt(i, /window/i) - .1, wt(i, /rip/i) - .2) + bigText(960, 300, t, wt(i, /floods/i) - .2, nextStart(i), '💦 FLOOD!', 150, '#9fd2f5', -5) +
    labelAt([PC, 1.2, -2.35], PILL('🔧 PLUMBED IN', '#5a6478', '#fff', 38), t, wt(i, /plumbed/i) - .1, wt(i, /floods/i) - .2),
  sfx: i => [{k: 'impact', t: WIN_T(i)}, {k: 'impact', t: wt(i, /rip/i)}, {k: 'thud', t: RIP_T(i)}, {k: 'whoosh', t: wt(i, /floods/i), d: 1.0}]});
SHOT.tl_time = PEXS({light: 'night', st: (t, i) => { const z2 = lerp(4, 30, ei(u01(t, i, 0, 1))); return {c1: [-.6, z2 - 7, PI], c2: [.7, z2, PI], gate: 1, loot: true} },
  camFn: (t, i) => { const u = ss(u01(t, i)); return {pos: L3([PEX + 4.6, 1.9, 30], [PEX + 4.2, 1.6, 31], u), look: L3([PEX, 1.2, 10], [PEX - .2, 1.0, 25], u), fov: 46, roll: 0} },
  ui: (t, i) => { const s = Lt(i).start, m = wt(i, /minutes/i), mm = Math.min(5, 5 * ez(cl(t, s + .1, m)));
    return pillAt(960, 210, t, s + .1, wt(i, /toilet/i) - .2, '⏱ ' + Math.floor(mm) + ':' + String(Math.floor((mm % 1) * 60)).padStart(2, '0') + ' MIN', '#c0303a', '#fff', 58) +
      counter(960, 230, t, wt(i, /toilet/i) - .1, nextStart(i), wt(i, /four/i) - .2, wt(i, /pounds/i), 0, 4800000, v => '£' + Math.round(v).toLocaleString('en-US'), 120) + pillAt(960, 360, t, wt(i, /insured/i) - .1, nextStart(i), '🛡️ INSURED', '#3f6fb5', '#fff', 46) +
      glow([PEX + .7, 1.4, TL.CAR2.position.z + 1.25], 150, .7) },
  sfx: i => [{k: 'whoosh', t: Lt(i).start + .1, d: .9}, {k: 'pop', t: wt(i, /insured/i)}, {k: 'cash', t: wt(i, /pounds/i)}]});
const EVID = (t, i, list) => list.map(([e, l, re], k) => iconCard(460 + k * (1000 / Math.max(1, list.length - 1)), 360, t, wt(i, re) - .1, nextStart(i), e, l, k % 2 ? 4 : -4, 190)).join('');
SHOT.tl_caught = CPOS({cam: i => CPW([-2.4, 1.9, 3.6, .4, 1.6, -4, 44], [-1.6, 1.9, 3.0, .6, 1.6, -4, 42]),
  people: (t, i) => [F('cop', CPO + 2.0, -2.8, t, {seed: 21}, {expr: 'stern'})],
  ui: (t, i) => EVID(t, i, [['📹', 'CCTV', /cctv/i], ['📱', 'PHONE DATA', /phone/i], ['🧬', 'DNA', /dna/i], ['🔨', 'SLEDGEHAMMER', /sledgehammer/i]]),
  sfx: i => [{k: 'pop', t: wt(i, /cctv/i)}, {k: 'pop', t: wt(i, /phone/i)}, {k: 'pop', t: wt(i, /dna/i)}, {k: 'pop', t: wt(i, /sledgehammer/i)}]});
SHOT.tl_end = SPLIT(
  CTS({cam: i => KW([2, 2.2, 6, 4.5, 1.4, -1.8, 42], [3, 2.1, 5, 4.8, 1.4, -1.8, 40]),
    people: (t, i) => [F('judge', KX, -4.6, t, {seed: 5, y: .7}, {expr: 'stern'}), W0('mask', KX + 4.4, -1.9, t, 'pained', {seed: 3}), W0('mask2', KX + 5.6, -1.9, t, 'nervous', {seed: 7})],
    ui: (t, i) => stampAt(960, 260, t, wt(i, /prison/i) - .1, '2 MEN JAILED', '#3f6fb5', 100, -6), sfx: i => [{k: 'impact', t: wt(i, /prison/i)}]}),
  PALS({light: 'day', st: {mode: 'empty'}, cam: i => PW([1.4, 1.8, 2.8, 0, .4, -2, 42], [.4, 2.2, 4.0, 0, .5, -2, 46]),
    people: (t, i) => [W0('vis2', PC - 1.4, -.8, t, 'pained', {seed: 12}, {look: .5})],
    ui: (t, i) => stampAt(960, 260, t, wt(i, /seen/i) - .1, 'NEVER SEEN AGAIN', '#c0303a', 104, -7) + pillAt(960, 400, t, wt(i, /broken/i) - .1, nextStart(i), '🔨 BROKEN UP WITHIN DAYS', '#241726', '#ffd166', 46),
    sfx: i => [{k: 'impact', t: wt(i, /seen/i)}, {k: 'pop', t: wt(i, /broken/i)}]}), /toilet/i);

// ===================== #4 Big Maple Leaf =====================
SHOT.cn_title = CEXS({st: {}, cam: i => CEW([-24, 7, 22, -4, 7, -16, 42], [-16, 6, 18, -2, 7, -16, 42])});
SHOT.cn_coin = CINS({dof: 8, st: {}, cam: i => CIW([-3.2, 1.9, 4.0, 0, 1.4, -2, 44], [2.4, 1.8, 3.6, 0, 1.45, -2, 42]),
  people: (t, i) => [W0('vis1', CIN - 1.2, -.3, t, 'shock', {seed: 11}, {look: -.5}), W0('vis2', CIN + 1.3, -.5, t, 'smile', {seed: 12}, {look: .5}), W0('guard', CIN + 4.4, -5.6, t, 'neutral', {seed: 13})],
  ui: (t, i) => bigText(960, 230, t, wt(i, /hundred/i) - .1, wt(i, /face/i) - .2, '100 KG · PURE GOLD', 110, '#ffd166', -3) + bigText(960, 230, t, wt(i, /face/i) - .1, nextStart(i), 'C$1,000,000', 130, '#ffd166', -3) +
    pillAt(960, 360, t, wt(i, /face/i), nextStart(i), 'FACE VALUE', '#241726', '#fff', 44) + glow([CIN, 1.53, -2], 200, .55) + sparkAt([CIN, 1.53, -2], t, .7, 8, 80) + pillAt(960, 230, t, UI0(i), wt(i, /hundred/i) - .2, '🏛️ BODE MUSEUM', '#3f6fb5', '#fff', 48),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'ding', t: wt(i, /hundred/i)}, {k: 'cash', t: wt(i, /dollars/i)}]});
SHOT.cn_tracks = CEXS({st: {}, cam: i => CEW([-9, 7.6, 1.5, -2, 6.6, -6.6, 42], [-6, 7.4, .5, 0, 6.6, -6.8, 40]),
  people: (t, i) => { const u = u01(t, i, 0, 1); return [0, 1, 2].map(k => ({o: LOOK[k % 2 ? 'mask2' : 'mask'], x: CEX - 7 + 4.5 * u - k * 1.1, y: 6.05, z: -6.8 + (k % 2) * .5, fo: {expr: ['grin', 'whistle', 'nervous'][k], mode: 'march', phase: t * 1.4 + k * .4, blink: blink(t, k)}, seed: 3 + k, side: true, scale: .95})) },
  ui: (t, i) => clockPill(960, 210, t, Lt(i).start + .1, nextStart(i), '🕒 ~3:00 A.M.') + labelAt([CEX - 1, 6.6, -4.6], PILL('🚆 RAILWAY TRACKS', '#6a7488', '#fff', 38), t, wt(i, /railway/i) - .1, nextStart(i)),
  sfx: i => [{k: 'pop', t: Lt(i).start + .1}, {k: 'pop', t: wt(i, /railway/i)}]});
const SMASH_T = i => wt(i, /smash/i) + .25;
SHOT.cn_axe = SPLIT(
  CEXS({st: {}, cam: i => CEW([-5.5, 5.0, 4.6, -.4, 7.4, -8.2, 46], [-3.6, 6.4, 2.2, -.2, 8.0, -8.8, 44]),
    people: (t, i) => { const u = u01(t, i, 0, .45), a = [0, 6.0, -6.2], b = [0, 6.0, -8.3], top = [0, 7.9, -9.6], p1 = u < .4 ? L3(a, b, u / .4) : L3(b, top, (u - .4) / .6);
      return [{o: LOOK.mask, x: CEX + p1[0] + .1, y: p1[1], z: p1[2], fo: {expr: 'grin', mode: 'march', phase: t * 1.4, blink: blink(t, 1)}, seed: 3, scale: .9}, {o: LOOK.mask2, x: CEX - 1.3, y: 6, z: -6.6, fo: {expr: 'whistle', mode: 'stand', blink: blink(t, 2)}, seed: 7, scale: .9}] },
    ui: (t, i) => labelAt([CEX, 9.6, -9.9], PILL('🪜 LADDER', '#b07a44', '#fff', 40), t, wt(i, /ladder/i) - .1, nextStart(i)), sfx: i => [{k: 'pop', t: wt(i, /ladder/i)}]}),
  CINS({light: 'night', dof: 0, st: (t, i) => ({smashT: SMASH_T(i)}), cam: i => CIW([.4, 1.8, 2.6, -.4, 1.45, -1.8, 42], [.4, 1.8, 3.0, -.3, 1.45, -1.8, 44]),
    people: (t, i) => { const m = SMASH_T(i), k = t < m - .3 ? .35 : t < m ? Math.pow(cl((t - (m - .3)) / .3, 0, 1), 2) : 1 - .25 * ez(cl(t, m, m + .5));
      return [W0('mask', CIN - .95, -1.55, t, t > m ? 'grin' : 'stern', {seed: 3}, {prop: ['axe', k]}), W0('mask2', CIN + 1.0, -3.0, t, t > m ? 'shock' : 'nervous', {seed: 7}, {look: -.6})] },
    shake: i => SMASH_T(i),
    ui: (t, i) => labelAt([CIN, 2.2, -2], PILL('BULLETPROOF', '#3f6fb5', '#fff', 40), t, wt(i, /bulletproof/i) - .1, SMASH_T(i)) + bigText(960, 300, t, SMASH_T(i), nextStart(i), 'SMASH!', 170, '#fff', -6) + glow([CIN, 1.53, -2], 200, .5),
    sfx: i => [{k: 'swish', t: SMASH_T(i) - .35, d: .3}, {k: 'impact', t: SMASH_T(i)}, {k: 'pop', t: wt(i, /bulletproof/i)}]}), /smash/i);
SHOT.cn_roll = SPLIT(
  CINS({light: 'night', st: {broken: true, coin: false}, cam: i => CIW([3, 1.6, 3, -2, 1, -2, 42], [1, 1.6, 3.4, -4, 1, -2, 42]),
    people: (t, i) => { const x = CIN + tp(t, i, 0, .4, 1.5, -3.5); return [W0('mask', x, -1.0, t, 'grin', {seed: 3, side: true, mirror: true}, {mode: 'push', pose: 1}), W0('mask2', x - 1.2, -1.6, t, 'nervous', {seed: 7, side: true, mirror: true}, {mode: 'march', phase: t * 1.5})] },
    ov: (t, i) => { const x = CIN + tp(t, i, 0, .4, 1.5, -3.5) - .6, q = proj([x, .3, -1.0]); return '' },
    ui: (t, i) => { const x = CIN + tp(t, i, 0, .4, 1.5, -3.5) - .7; return glow([x, .35, -1.0], 120, .7) + labelAt([x, .9, -1.0], PILL('💰 ROLLED', '#e0a020', '#fff', 36), t, wt(i, /roll/i), nextStart(i)) },
    sfx: i => [{k: 'whoosh', t: wt(i, /roll/i), d: .8}]}),
  CEXS({st: (t, i) => ({bar: [tp(t, i, .35, 1, -2.2, 6.8, x => x), 6.05, -6.8]}),
    cam: i => CEW([-3.0, 8.5, .2, -2.6, 6.9, -6.8, 44], [6.0, 8.5, .2, 6.4, 6.9, -6.8, 44]),
    people: (t, i) => { const x = CEX + CN.BAR.position.x; return [{o: LOOK.mask, x: x - 1.2, y: 6.05, z: -6.8, side: true, fo: {expr: 'grin', mode: 'push', pose: 1, blink: blink(t, 1)}, seed: 3, scale: .95},
      {o: LOOK.mask2, x: x - 2.1, y: 6.05, z: -6.0, fo: {expr: 'grin', mode: 'march', phase: t * 1.5, blink: blink(t, 2)}, seed: 7, scale: .95}] },
    ui: (t, i) => { const x = CEX + CN.BAR.position.x; return labelAt([x, 7.3, -6.8], PILL('🛒 WHEELBARROW', '#3f7fc0', '#fff', 38), t, wt(i, /wheelbarrow/i) - .15, nextStart(i)) + glow([x, 6.8, -6.8], 110, .6) },
    sfx: i => [{k: 'pop', t: wt(i, /wheelbarrow/i)}, {k: 'whoosh', t: wt(i, /push/i), d: .6}]}), /lower/i);
SHOT.cn_park = CEXS({st: (t, i) => { const d = wt(i, /drop/i), f = cl((t - d) / .8, 0, 1); return {bar: [6.8, 6.05, -6.8, t > d ? .5 : 0], barCoin: t < d, fcoin: t > d ? [6.8, lerp(6.6, .2, f * f), lerp(-6.8, -3.2, f), PI / 2 * (1 - f) + f * 4, 0] : null} },
  cam: i => CEW([16, 3.5, 9, 6.8, 4.5, -5.5, 50], [15, 3.2, 8.5, 6.8, 4, -5.5, 50]),
  people: (t, i) => [{o: LOOK.mask, x: CEX + 5.6, y: 6.05, z: -6.8, fo: {expr: 'grin', mode: 'stand', blink: blink(t, 1)}, seed: 3, scale: .95}],
  ui: (t, i) => { const d = wt(i, /drop/i) + .8; return labelAt([CEX + 9, 1.6, -2], PILL('🌳 PARK', '#35a862', '#fff', 40), t, wt(i, /park/i) - .1, nextStart(i)) + bigText(960, 260, t, d, wt(i, /drive/i) - .1, 'THUD!', 140, '#fff', -6) +
    pillAt(960, 260, t, wt(i, /drive/i) - .1, nextStart(i), '🚗 GETAWAY · 3:52 A.M.', '#3a4a8a', '#fff', 48) },
  sfx: i => [{k: 'whoosh', t: wt(i, /drop/i), d: .6}, {k: 'thud', t: wt(i, /drop/i) + .8}, {k: 'pop', t: wt(i, /drive/i)}]});
SHOT.cn_inside = CINS({light: 'night', dof: 10, st: {broken: true, coin: false}, cam: i => CIW([4.6, 1.75, 1.6, 4.4, 1.5, -3.6, 40], [4.4, 1.7, .4, 4.3, 1.55, -3.6, 36]),
  people: (t, i) => [W0('guard', CIN + 4.3, -3.6, t, t > wt(i, /guard/i) ? 'whistle' : 'neutral', {seed: 13}, {wave: t > wt(i, /inside/i) ? .5 + .5 * Math.sin(t * 8) : undefined})],
  ui: (t, i) => labelAt([CIN + 4.3, 2.6, -3.6], PILL('🤫 INSIDE MAN', '#c0303a', '#fff', 40), t, wt(i, /inside/i) - .1, nextStart(i)) + pillAt(960, 230, t, wt(i, /guard/i) - .1, nextStart(i), 'NEW SECURITY GUARD', '#5a6478', '#fff', 48),
  sfx: i => [{k: 'pop', t: wt(i, /inside/i)}, {k: 'pop', t: wt(i, /guard/i)}]});
SHOT.cn_caught = CPOS({cam: i => two(i, /gold/i, cm([CPO - 2.6, 1.8, 2.6], [CPO - .2, 1.2, -2], 44), cm([CPO - 1.8, 1.9, 1.6], [CPO, 1.1, -2], 42), cm([CPO - 1.0, 2.3, .2], [CPO, .99, -2.0], 40), cm([CPO - .4, 2.4, -.4], [CPO, .99, -2.0], 38)),
  people: (t, i) => [F('cop', CPO + 1.0, -3.6, t, {seed: 21}, {expr: t > wt(i, /convicted/i) ? 'whistle' : 'shock', look: -.7})],
  ui: (t, i) => sparkAt([CPO, 1.0, -2.0], t, ez(cl(t, wt(i, /dust/i) - .1, wt(i, /dust/i) + .3)), 16, 140, 5) + labelAt([CPO, 1.35, -2.0], PILL('✨ GOLD DUST', '#e0a020', '#fff', 50), t, wt(i, /dust/i), nextStart(i)) +
    stampAt(960, 260, t, wt(i, /convicted/i) - .1, '3 CONVICTED', '#3f6fb5', 110, -7),
  sfx: i => [{k: 'ding', t: wt(i, /dust/i)}, {k: 'impact', t: wt(i, /convicted/i)}]});
SHOT.cn_end = CINS({dof: 8, st: {broken: true, coin: false}, cam: i => CIW([1.6, 1.8, 2.4, 0, 1.3, -2, 40], [-.4, 2.1, 3.6, 0, 1.3, -2, 44]),
  people: (t, i) => [W0('vis3', CIN - 1.3, -.6, t, 'pained', {seed: 31}, {look: .5})],
  ui: (t, i) => counter(960, 230, t, wt(i, /worth/i) - .1, wt(i, /never/i) - .2, wt(i, /four/i) - .3, wt(i, /dollars/i), 0, 4000000, v => fmt$(v) + '+', 120) + stampAt(960, 260, t, wt(i, /never/i) - .05, 'NEVER FOUND', '#c0303a', 120, -7) +
    pillAt(960, 420, t, wt(i, /melted/i) - .3, nextStart(i), '🔥 CUT UP & MELTED?', '#e05a20', '#fff', 50),
  sfx: i => [{k: 'cash', t: wt(i, /dollars/i)}, {k: 'impact', t: wt(i, /never/i)}, {k: 'pop', t: wt(i, /melted/i) - .3}]});

// ===================== #3 Toronto Pearson =====================
const AIRCARGO = 'AIRLINE CARGO';
SHOT.pe_title = APS({st: {parcels: 0}, cam: i => AW([-30, 6, 34, 0, 3, -4, 40], [-18, 5, 28, 4, 3, -4, 40])});
SHOT.pe_plane = APS({st: (t, i) => ({parcels: 8}), cam: i => two(i, /board/i, cm([AX + 16, 2.8, 12], [AX + 4, 3, -4], 42), cm([AX + 13, 2.6, 10], [AX + 4, 3, -4], 40), cm([AX + 9.2, 1.6, 7.6], [AX + 7.2, .4, 3.4], 40), cm([AX + 8.6, 1.5, 6.6], [AX + 7.2, .4, 3.4], 38)),
  people: (t, i) => [F('worker', AX + 5.4, 3.8, t, {seed: 41}, {expr: 'whistle'}), F('worker2', AX + 9.2, 3.6, t, {seed: 42}, {expr: 'neutral'})],
  ui: (t, i) => labelAt([AX + 2, 5, -4], PILL('✈️ FROM ZURICH', '#3f6fb5'), t, UI0(i), wt(i, /board/i) - .2) + bigText(960, 230, t, wt(i, /four/i) - .1, nextStart(i), '≈ 400 KG OF GOLD', 110, '#ffd166', -3) + sparkAt([AX + 7.2, .5, 3.4], t, cl((t - wt(i, /gold/i)) * 3, 0, 1), 14, 160),
  sfx: i => [{k: 'whoosh', t: Lt(i).start + .2, d: 1.2}, {k: 'pop', t: UI0(i)}, {k: 'ding', t: wt(i, /gold/i)}]});
SHOT.pe_store = CAPS({st: (t, i) => { const x = tp(t, i, .1, .9, 8, 1.2); return {sign: AIRCARGO, fork: [x - 2.4, -5, PI], cont: [x - 4.2, -5, 0, .25], forkUp: .25} },
  cam: i => CAW([10, 3.2, 10, 0, 2.2, -8, 44], [6, 2.8, 8, 0, 2.2, -8, 42]),
  people: (t, i) => [F('worker', CAP - 3.6, -6.6, t, {seed: 51}, {expr: 'neutral', wave: .6})],
  ui: (t, i) => labelAt([CAP, 7.9, -9.9], PILL('📦 CARGO BUILDING', '#241726', '#ffd166', 40), t, wt(i, /cargo/i) - .1, nextStart(i)) + labelAt([CAP + FORK.position.x - 1.8, 2.3, -5], PILL('🥇 GOLD CONTAINER', '#e0a020', '#fff', 36), t, Lt(i).start + .2, wt(i, /cargo/i) - .2),
  sfx: i => [{k: 'pop', t: Lt(i).start + .2}, {k: 'whoosh', t: Lt(i).start + .4, d: 1}, {k: 'pop', t: wt(i, /cargo/i)}]});
SHOT.pe_truck = CAPS({st: (t, i) => ({sign: AIRCARGO, cont: [0, -7.2, 0], fork: [2.2, -7.2, PI], truck: [lerp(-29, -9, ez(u01(t, i, 0, .45))), -4.2, 0]}),
  cam: i => two(i, /driver/i, cm([CAP - 2, 2.4, 9], [CAP - 8, 1.6, -4], 44), cm([CAP - 1, 2.4, 8], [CAP - 6, 1.6, -4], 44), cm([CAP - 2.6, 1.8, -.4], [CAP - 2.6, 1.5, -6.0], 40), cm([CAP - 2.6, 1.75, -1.0], [CAP - 2.6, 1.5, -6.0], 36)),
  people: (t, i) => t < wt(i, /driver/i) - .15 ? [] : [W0('driver', CAP - 3.4, -5.6, t, 'smile', {seed: 61}, {wave: 1}), W0('worker', CAP - 1.8, -6.2, t, 'neutral', {seed: 51})],
  ui: (t, i) => clockPill(960, 210, t, Lt(i).start + .1, wt(i, /driver/i) - .2, '🕡 6:32 P.M.') + iconCard(1400, 400, t, wt(i, /paper/i) - .2, nextStart(i), '📄', '1 PIECE OF PAPER', 5, 190),
  sfx: i => [{k: 'pop', t: Lt(i).start + .1}, {k: 'whoosh', t: Lt(i).start + .3, d: 1.4}, {k: 'pop', t: wt(i, /paper/i)}]});
SHOT.pe_paper = CAPS({dof: 10, st: {sign: AIRCARGO, cont: [0, -7.2, 0], fork: [2.2, -7.2, PI], truck: [-9, -4.2, 0]},
  cam: i => CAW([-2.6, 1.75, -1.0, -2.6, 1.5, -6, 36], [-2.6, 1.75, -1.4, -2.6, 1.5, -6, 32]),
  people: (t, i) => [W0('driver', CAP - 3.4, -5.6, t, 'grin', {seed: 61}), W0('worker', CAP - 1.8, -6.2, t, 'neutral', {seed: 51})],
  ui: (t, i) => paper(t, Lt(i).start, nextStart(i), t > wt(i, /seafood/i) - .1) + stampAt(1240, 330, t, wt(i, /fake/i), 'FAKE', '#c0303a', 120, -12) + pillAt(960, 790, t, wt(i, /copy/i) - .1, nextStart(i), '📋 COPIED FROM A REAL ONE', '#241726', '#ffd166', 42),
  sfx: i => [{k: 'whoosh', t: Lt(i).start, d: .4}, {k: 'impact', t: wt(i, /fake/i)}, {k: 'pop', t: wt(i, /copy/i)}, {k: 'pop', t: wt(i, /seafood/i)}]});
SHOT.pe_load = CAPS({st: (t, i) => { const l = u01(t, i, .05, .45), d = u01(t, i, .6, 1); const cx = lerp(0, -8.6, ez(l)), tx = -9 - 26 * d * d;
    return {sign: AIRCARGO, jet: false, fork: [cx + 2.2, -7.2 + 1.2 * ez(l), PI], forkUp: lerp(.25, 1.0, ez(l)), cont: d > 0 ? null : [cx, -7.2 + 1.2 * ez(l), 0, lerp(.25, 1.0, ez(l))], truck: [tx, -4.2, 0]} },
  cam: i => CAW([0, 3.0, 7, -8, 1.5, -5, 44], [-4, 3.0, 8, -14, 1.5, -5, 44]),
  people: (t, i) => [W0('worker', CAP + .6, -7.6, t, 'whistle', {seed: 51})],
  ui: (t, i) => labelAt([CAP + FORK.position.x, 3.2, FORK.position.z], PILL('🚜 FORKLIFT', '#e0a020', '#fff', 38), t, wt(i, /forklift/i) - .1, wt(i, /simply/i)) + bigText(960, 230, t, wt(i, /drives/i) - .1, nextStart(i), '👋 BYE!', 130, '#fff', -5),
  sfx: i => [{k: 'pop', t: wt(i, /forklift/i)}, {k: 'thud', t: Lt(i).start + 1.2}, {k: 'whoosh', t: wt(i, /drives/i), d: 1.0}]});
SHOT.pe_value = CAPS({st: {sign: AIRCARGO, jet: false, fork: [2.2, -7.2, PI]}, cam: i => CAW([0, 3, 12, 0, 3, -8, 44], [0, 3.6, 15, 0, 3.4, -8, 48]),
  people: (t, i) => [W0('worker', CAP + 1.2, -6.4, t, 'shock', {seed: 51})],
  ui: (t, i) => counter(960, 230, t, Lt(i).start, nextStart(i), Lt(i).start + .1, wt(i, /dollars/i), 0, 20000000, v => 'C$' + Math.round(v).toLocaleString('en-US') + '+', 120) + stampAt(960, 400, t, wt(i, /largest/i) - .1, '🏆 BIGGEST IN CANADA', '#c0303a', 84, -6),
  sfx: i => [{k: 'cash', t: wt(i, /dollars/i)}, {k: 'impact', t: wt(i, /largest/i)}]});
SHOT.pe_caught = CPOS({cam: i => CPW([-2.6, 2.0, 4.4, .6, 2.6, -6, 44], [-1.6, 2.2, 3.4, 1.0, 2.8, -6, 42]),
  people: (t, i) => [F('cop', CPO - 1.2, -3.8, t, {seed: 21}, {expr: 'stern'}), F('cop2', CPO + 3.2, -3.6, t, {seed: 22}, {expr: 'whistle'})],
  ui: (t, i) => counter(960, 230, t, wt(i, /nine/i) - .4, nextStart(i), wt(i, /nine/i) - .4, wt(i, /people/i), 0, 9, v => Math.round(v) + ' CHARGED', 120) + pillAt(960, 360, t, wt(i, /airline/i) - .1, nextStart(i), '✈️ FORMER AIRLINE STAFF', '#3f6fb5', '#fff', 46),
  sfx: i => [{k: 'ding', t: wt(i, /people/i)}, {k: 'pop', t: wt(i, /airline/i)}]});
SHOT.pe_end = WSS({st: {cruc: true}, dof: 0, cam: i => WW([-3.2, 2.9, 1.4, -2.4, 1.1, -2.2, 42], [-2.9, 2.7, .7, -2.4, 1.2, -2.2, 38]),
  ui: (t, i) => (q => fire(q.x, q.y, t, 1, .7))(proj([WSC - 2.4, 1.35, -2.2])) + glow([WSC - 2.4, 1.35, -2.2], 260, 1, '#ffb020') + stampAt(960, 260, t, wt(i, /none/i) - .1, 'ALMOST NOTHING RECOVERED', '#c0303a', 80, -6, wt(i, /melted/i) - .2) + bigText(960, 260, t, wt(i, /melted/i) - .1, nextStart(i), '🔥 MELTED DOWN', 120, '#ffd166', -4),
  sfx: i => [{k: 'impact', t: wt(i, /none/i)}, {k: 'whoosh', t: wt(i, /melted/i), d: .8}]});

// ===================== #2 Sao Paulo Guarulhos =====================
const GUS = 'CARGO TERMINAL';
const FC_AT = [[-3.2, -3.4, .2], [1.6, -2.6, -.1]];
SHOT.gu_title = CAPS({light: 'day', st: {sign: GUS, gboxes: 8}, cam: i => CAW([-18, 6, 22, 0, 4, -10, 42], [-10, 5, 18, 0, 4, -10, 42])});
SHOT.gu_cars = CAPS({light: 'day', st: (t, i) => { const u = ez(u01(t, i, .1, .8)); return {sign: GUS, gboxes: 8, cars: [[lerp(-30, FC_AT[0][0], u), FC_AT[0][1], FC_AT[0][2]], [lerp(-24, FC_AT[1][0], u), FC_AT[1][1], FC_AT[1][2]]]} },
  cam: i => CAW([8, 2.6, 9, -6, 1.2, -3, 44], [6, 2.4, 8, -2, 1.2, -3, 42]),
  ui: (t, i) => pillAt(960, 210, t, Lt(i).start + .1, nextStart(i), '☀️ BROAD DAYLIGHT', '#e0a020', '#fff', 50) + labelAt([CAP + FCARS[1].position.x, 2.6, FCARS[1].position.z], PILL('🚓 FAKE POLICE CARS', '#c0303a', '#fff', 38), t, wt(i, /federal/i) - .2, nextStart(i)),
  sfx: i => [{k: 'pop', t: Lt(i).start + .1}, {k: 'whoosh', t: Lt(i).start + .4, d: 1.4}, {k: 'pop', t: wt(i, /federal/i)}]});
SHOT.gu_men = CAPS({light: 'day', st: {sign: GUS, gboxes: 8, cars: FC_AT}, cam: i => CAW([0, 2.0, 7, -.5, 1.4, -4, 44], [.4, 2.1, 6, -.5, 1.4, -4, 42]),
  people: (t, i) => [0, 1, 2, 3].map(k => { const p = F(k % 2 ? 'fakecop2' : 'fakecop', CAP - 2 + k * 1.1, -1.2 - (k % 2) * .6, t, {seed: 100 + k}, {expr: 'stern', wave: k % 2 ? .7 : undefined}); p.x += (1 - ez(cl((t - Lt(i).start - k * .12) * 2, 0, 1))) * 1.2; return p }),
  ui: (t, i) => pillAt(960, 210, t, wt(i, /outfits/i) - .2, wt(i, /not/i) - .1, '👮 POLICE OUTFITS', '#2e3a5e', '#fff', 48) + stampAt(960, 300, t, wt(i, /shot/i) - .05, '0 SHOTS FIRED', '#35a862', 100, -6),
  sfx: i => [{k: 'thud', t: Lt(i).start + .3}, {k: 'pop', t: wt(i, /outfits/i)}, {k: 'impact', t: wt(i, /shot/i)}]});
SHOT.gu_load = CAPS({light: 'day', st: (t, i) => { const n = Math.round(6 * u01(t, i, .2, .9)); return {sign: GUS, gboxes: 8 - n, pload: n, cars: FC_AT, pick: [3.5, -6.0, PI]} },
  cam: i => CAW([8, 3.2, 3.5, 3.5, .9, -6.5, 44], [7, 3.0, 2.6, 3.5, .9, -6.6, 42]),
  people: (t, i) => [W0('worker', CAP + 2.8, -7.0, t, 'nervous', {seed: 51}, {wave: .5 + .5 * Math.sin(t * 6)}), W0('worker2', CAP + 4.6, -7.1, t, 'nervous', {seed: 52}), W0('fakecop', CAP + 6.4, -5.0, t, 'stern', {seed: 100}, {wave: 1})],
  ui: (t, i) => labelAt([CAP + 3.5, 2.3, -6], PILL('🛻 PICKUP', '#3a4a5a', '#fff', 38), t, wt(i, /pickup/i) - .1, nextStart(i)) + sparkAt([CAP + 3.5, 1.3, -6], t, .7, 8, 90),
  sfx: i => [0, 1, 2, 3, 4, 5].map(k => ({k: 'thud', t: Lt(i).start + (nextStart(i) - Lt(i).start) * (.2 + .7 * k / 6)}))});
SHOT.gu_loot = CAPS({light: 'day', st: (t, i) => { const d = u01(t, i, .1, 1); return {sign: GUS, pload: 6, pick: [3.5 - 34 * d * d, -6.0 + 3 * d, PI], cars: FC_AT.map(([x, z, r]) => [x - 30 * Math.max(0, d - .2) ** 2, z, r])} },
  cam: i => CAW([0, 4, 14, -4, 1, -4, 44], [-4, 4, 14, -10, 1, -4, 44]),
  ui: (t, i) => counter(960, 210, t, Lt(i).start, wt(i, /worth/i) - .1, Lt(i).start + .1, wt(i, /kilograms/i), 0, 700, v => Math.round(v) + '+ KG', 120) + counter(960, 210, t, wt(i, /worth/i), wt(i, /gone/i) - .1, wt(i, /thirty/i) - .3, wt(i, /dollars/i), 0, 30000000, v => '≈ ' + fmt$(v), 120) +
    stampAt(960, 300, t, wt(i, /gone/i) - .05, 'GONE IN MINUTES', '#c0303a', 100, -6),
  sfx: i => [{k: 'whoosh', t: Lt(i).start + .3, d: 1.2}, {k: 'ding', t: wt(i, /kilograms/i)}, {k: 'cash', t: wt(i, /dollars/i)}, {k: 'impact', t: wt(i, /gone/i)}]});
SHOT.gu_hostage = STR({st: {sign: 'HOME', bank: 'SÃO PAULO'}, cam: i => SW([-12, 2.6, 10, -8.5, 2.0, -3, 42], [-9, 2.4, 8, -8.5, 2.0, -3, 40]),
  ui: (t, i) => pillAt(960, 210, t, Lt(i).start + .1, nextStart(i), '📅 THE DAY BEFORE', '#3a4a8a', '#fff', 50) + iconCard(700, 420, t, wt(i, /hostage/i) - .2, nextStart(i), '🏠', 'FAMILY HELD HOSTAGE', -4, 190) +
    iconCard(1220, 420, t, wt(i, /arrive/i) - .5, nextStart(i), '📅', 'WHEN DOES THE GOLD ARRIVE?', 4, 190),
  sfx: i => [{k: 'pop', t: Lt(i).start + .1}, {k: 'impact', t: wt(i, /hostage/i)}, {k: 'pop', t: wt(i, /arrive/i) - .3}]});
SHOT.gu_twist = CPOS({dof: 9, cam: i => CPW([-1.0, 1.8, 2.4, .2, 1.5, -2.6, 38], [-.6, 1.75, 1.8, .2, 1.5, -2.6, 34]),
  people: (t, i) => [W0('worker', CPO + .2, -2.6, t, t > wt(i, /confessed/i) ? 'nervous' : 'pained', {seed: 51}), F('cop', CPO + 2.0, -3.4, t, {seed: 21}, {expr: 'stern'})],
  ui: (t, i) => counter(960, 210, t, Lt(i).start + .1, wt(i, /one/i) - .1, Lt(i).start + .1, wt(i, /employees/i), 0, 3, v => '🚔 ARRESTS', 70) + labelAt([CPO + .2, 2.7, -2.6], PILL('😢 "I WAS A HOSTAGE"', '#3f6fb5', '#fff', 40), t, wt(i, /hostage/i) - .2, wt(i, /confessed/i) - .2) +
    stampAt(960, 300, t, wt(i, /confessed/i) - .05, 'PART OF THE GANG', '#c0303a', 100, -6),
  sfx: i => [{k: 'pop', t: Lt(i).start + .1}, {k: 'pop', t: wt(i, /hostage/i)}, {k: 'impact', t: wt(i, /confessed/i)}]});
SHOT.gu_end = CAPS({light: 'day', st: {sign: GUS}, cam: i => CAW([2, 2.2, 8, 3, 1, -7, 42], [1, 2.6, 10, 3, 1, -7, 46]),
  people: (t, i) => [W0('worker', CAP + 2.4, -6.8, t, 'pained', {seed: 51})],
  ui: (t, i) => stampAt(960, 260, t, wt(i, /never/i) - .05, 'NEVER RECOVERED', '#c0303a', 120, -7), sfx: i => [{k: 'impact', t: wt(i, /never/i)}]});

// ===================== #1 Brink's-Mat =====================
SHOT.bm_title = CAPS({st: {sign: 'UNIT 7', jet: false}, cam: i => CAW([-14, 6, 24, 0, 4, -10, 42], [-8, 5, 20, 0, 4, -10, 42])});
SHOT.bm_enter = CAPS({st: {sign: 'UNIT 7', jet: false, van: [-9.5, -6.8, 0]}, cam: i => two(i, /security/i, cm([CAP - 3, 2.2, 6], [CAP - 1.5, 1.6, -8], 44), cm([CAP - 2.4, 2.1, 4.5], [CAP - 1, 1.6, -9], 42), cm([CAP + 2.4, 1.8, -5.6], [CAP + .9, 1.6, -9], 38), cm([CAP + 2.2, 1.8, -6.2], [CAP + .9, 1.6, -9], 34)),
  people: (t, i) => { const u = u01(t, i, 0, .55); return t < wt(i, /security/i) - .15 ? MASKED(t, CAP + lerp(-3.2, -.6, u), lerp(-3.6, -7.4, u), u, 'stern', u < 1) : [W0('guard', CAP + .9, -9.4, t, 'grin', {seed: 13}, {wave: .5 + .5 * Math.sin(t * 7)})] },
  ui: (t, i) => clockPill(960, 210, t, Lt(i).start + .1, wt(i, /security/i) - .2, '🕡 ~6:40 A.M.') + pillAt(960, 330, t, wt(i, /six/i) - .1, wt(i, /security/i) - .2, '6 MASKED MEN', '#241726', '#fff', 48) +
    labelAt([CAP + .9, 2.7, -9.4], PILL('🤫 INSIDE MAN', '#c0303a', '#fff', 40), t, wt(i, /inside/i) - .1, nextStart(i)),
  sfx: i => [{k: 'pop', t: Lt(i).start + .1}, {k: 'pop', t: wt(i, /six/i)}, {k: 'pop', t: wt(i, /inside/i)}]});
SHOT.bm_petrol = CVIS({st: {door: 0}, dof: 0, cam: i => CVW([-1.6, 2.0, 3.4, -1.0, 1.1, -2.6, 44], [-1.0, 2.0, 2.6, -.6, 1.1, -2.6, 40]),
  people: (t, i) => [W0('guard', CVI - 2.4, -3.6, t, 'shock', {seed: 13}), W0('clerk', CVI - 1.2, -3.8, t, 'nervous', {seed: 14}), W0('mask', CVI + .6, -1.6, t, 'stern', {seed: 200}, {wave: 1}), W0('mask2', CVI - 3.6, -1.4, t, 'stern', {seed: 201})],
  ui: (t, i) => [['🪢', 'TIED UP', /tie/i], ['⛽', 'PETROL', /petrol/i], ['🔥', 'A MATCH', /match/i]].map(([e, l, re], k) => iconCard(560 + k * 400, 300, t, wt(i, re) - .1, wt(i, /until/i) - .1, e, l, k % 2 ? 4 : -4, 170)).join('') +
    bigText(960, 300, t, wt(i, /codes/i) - .3, nextStart(i), '🔢 VAULT CODES', 110, '#ffd166', -3),
  sfx: i => [{k: 'pop', t: wt(i, /tie/i)}, {k: 'pop', t: wt(i, /petrol/i)}, {k: 'pop', t: wt(i, /match/i)}, {k: 'ding', t: wt(i, /codes/i)}]});
SHOT.bm_gold = CVIS({st: (t, i) => ({door: ez(cl((t - wt(i, /instead/i) + .2) * 1.5, 0, 1))}), dof: 0,
  cam: i => two(i, /instead/i, cm([CVI + 1.0, 1.7, -2.4], [CVI + 3.7, 1.4, -6.0], 42), cm([CVI + 1.2, 1.7, -2.8], [CVI + 3.7, 1.4, -6.0], 40), cm([CVI + 3.9, 1.8, -3.4], [CVI + 3.7, .5, -8.6], 42), cm([CVI + 3.8, 1.5, -4.6], [CVI + 3.7, .4, -8.7], 40)),
  people: (t, i) => [F('mask', CVI + 2.3, -5.0, t, {seed: 200}, {expr: t > wt(i, /instead/i) ? 'shock' : 'grin'})],
  ui: (t, i) => pillAt(960, 210, t, wt(i, /expected/i) - .1, wt(i, /instead/i) - .1, 'EXPECTED: £1M IN CASH 💵', '#35a862', '#fff', 50) +
    counter(960, 230, t, wt(i, /seven/i) - .3, nextStart(i), wt(i, /almost/i), wt(i, /bars/i), 0, 7000, v => '≈ ' + Math.round(v).toLocaleString('en-US') + ' GOLD BARS', 110) + sparkAt([CVI + 3.7, .5, -8.7], t, cl((t - wt(i, /instead/i)) * 2, 0, 1), 16, 220) + glow([CVI + 3.7, .4, -8.7], 300, cl((t - wt(i, /instead/i)) * 2, 0, .5)),
  sfx: i => [{k: 'pop', t: wt(i, /expected/i)}, {k: 'whoosh', t: wt(i, /instead/i), d: .6}, {k: 'ding', t: wt(i, /bars/i)}]});
SHOT.bm_value = CVIS({st: {door: 1, jewel: true}, cam: i => CVW([3.7, 1.3, -5.8, 3.7, .5, -8.7, 40], [4.4, 1.9, -4.8, 3.7, .5, -8.7, 44]),
  ui: (t, i) => bigText(960, 210, t, Lt(i).start + .1, wt(i, /twenty/i) - .2, '3 TONNES + 💎', 120, '#ffd166', -3) +
    counter(960, 210, t, wt(i, /twenty/i) - .2, wt(i, /about/i) - .1, wt(i, /twenty/i) - .2, wt(i, /pounds/i), 0, 26000000, v => '£' + Math.round(v).toLocaleString('en-US'), 120) + pillAt(960, 330, t, wt(i, /back/i) - .1, wt(i, /about/i) - .1, 'IN 1983', '#241726', '#fff', 46) +
    counter(960, 210, t, wt(i, /about/i), nextStart(i), wt(i, /about/i), wt(i, /today/i), 26000000, 290000000, v => '≈ £' + Math.round(v).toLocaleString('en-US'), 130, '#ff5d5d') + pillAt(960, 330, t, wt(i, /today/i) - .1, nextStart(i), "IN TODAY'S MONEY", '#c0303a', '#fff', 46) + sparkAt([CVI + 3.7, .5, -8.7], t, 1, 16, 260),
  sfx: i => [{k: 'ding', t: Lt(i).start + .1}, {k: 'cash', t: wt(i, /pounds/i)}, {k: 'impact', t: wt(i, /today/i)}]});
SHOT.bm_caught = CPOS({cam: i => CPW([-2.6, 2.0, 4.4, .6, 2.6, -6, 44], [-1.6, 2.2, 3.4, 1.0, 2.8, -6, 42]),
  people: (t, i) => [W0('guard', CPO - 1.0, -3.2, t, 'nervous', {seed: 13}), F('cop', CPO + 1.4, -3.4, t, {seed: 21}, {expr: 'stern'})],
  ui: (t, i) => labelAt([CPO - 1.0, 2.7, -3.2], PILL('INSIDE MAN: DISCOVERED', '#c0303a', '#fff', 36), t, wt(i, /discovered/i) - .2, nextStart(i)) +
    counter(960, 210, t, wt(i, /ten/i) - .4, nextStart(i), wt(i, /within/i), wt(i, /days/i), 0, 10, v => '📅 ' + Math.round(v) + ' DAYS', 110) + stampAt(960, 330, t, wt(i, /arrested/i) - .05, '2 ARRESTED', '#3f6fb5', 100, -6),
  sfx: i => [{k: 'pop', t: wt(i, /discovered/i)}, {k: 'tick', t: wt(i, /within/i), f: 1}, {k: 'impact', t: wt(i, /arrested/i)}]});
SHOT.bm_court = CTS({cam: i => KW([3, 2.0, 3.4, 4.8, 1.4, -1.9, 42], [3.6, 1.9, 2.6, 5, 1.4, -1.9, 40]),
  people: (t, i) => [F('judge', KX, -4.6, t, {seed: 5, y: .7}, {expr: 'stern'}), W0('mask', KX + 4.4, -1.9, t, 'pained', {seed: 200}), W0('mask2', KX + 5.6, -1.9, t, 'shock', {seed: 201})],
  ui: (t, i) => stampAt(960, 260, t, wt(i, /twenty/i) - .05, '25 YEARS EACH', '#3f6fb5', 110, -6), sfx: i => [{k: 'impact', t: wt(i, /twenty/i)}]});
SHOT.bm_melt = WSS({st: (t, i) => ({cruc: true, copper: t > wt(i, /copper/i) - .2 && t < wt(i, /sold/i), newbars: t > wt(i, /sold/i) - .5 ? 6 : 0}), dof: 0,
  cam: i => two(i, /sold/i, cm([WSC - 3.4, 2.9, 1.8], [WSC - 1.6, 1.1, -2.0], 44), cm([WSC - 3.0, 2.7, 1.2], [WSC - 1.2, 1.1, -2.0], 42), cm([WSC - .4, 2.0, 1.0], [WSC - .4, 1.0, -1.8], 40), cm([WSC - .2, 1.8, .5], [WSC - .4, 1.0, -1.8], 36)),
  people: (t, i) => [W0('mask', WSC + .9, -3.0, t, t > wt(i, /sold/i) ? 'laugh' : 'stern', {seed: 200})],
  ui: (t, i) => (t < wt(i, /sold/i) - .15 ? (q => fire(q.x, q.y, t, 1, .7))(proj([WSC - 2.4, 1.35, -2.2])) : '') + glow([WSC - 2.4, 1.35, -2.2], 240, 1, '#ffb020') + labelAt([WSC - 2.4, 1.9, -2.2], PILL('🔥 MELTED', '#e05a20', '#fff', 38), t, wt(i, /melted/i) - .1, wt(i, /sold/i) - .2) +
    labelAt([WSC + .7, 1.5, -1.6], PILL('+ COPPER', '#c87a3a', '#fff', 38), t, wt(i, /copper/i) - .1, wt(i, /sold/i) - .2) + bigText(960, 230, t, wt(i, /trace/i) - .1, wt(i, /sold/i) - .2, '🚫 UNTRACEABLE', 100, '#fff', -3) +
    pillAt(960, 230, t, wt(i, /legal/i) - .2, nextStart(i), '💷 BACK ON THE LEGAL MARKET', '#35a862', '#fff', 48) + sparkAt([WSC - .4, 1.0, -1.7], t, cl((t - wt(i, /sold/i)) * 2, 0, 1), 10, 110),
  sfx: i => [{k: 'whoosh', t: wt(i, /melted/i), d: .8}, {k: 'pop', t: wt(i, /copper/i)}, {k: 'pop', t: wt(i, /trace/i)}, {k: 'cash', t: wt(i, /legal/i)}]});
SHOT.bm_end = CVIS({st: (t, i) => ({door: 1, bars: t < wt(i, /most/i) - .2 ? 1 : 1 - .85 * ez(cl((t - wt(i, /most/i)) * 1.2, 0, 1))}), cam: i => CVW([3.7, 1.6, -4.2, 3.7, .6, -8.6, 42], [3.6, 2.4, -2.0, 3.7, .6, -8.6, 46]),
  ui: (t, i) => pillAt(960, 210, t, wt(i, /money/i) - .1, wt(i, /most/i) - .2, '⚖️ SOME MONEY WON BACK IN COURT', '#3f6fb5', '#fff', 46) + stampAt(960, 280, t, wt(i, /never/i) - .05, 'MOST NEVER FOUND', '#c0303a', 110, -7),
  sfx: i => [{k: 'pop', t: wt(i, /money/i)}, {k: 'impact', t: wt(i, /never/i)}]});

// ===================== Outro =====================
SHOT.outro = TRS({light: 'golden', st: (t, i) => ({x: tp(t, i, 0, 1, -20, 20, x => x)}), cam: i => TW([-30, 4, 24, -10, 3, 0, 46], [10, 4, 24, 10, 3, 0, 46]),
  ui: (t, i) => { const a = Lt(i).start + .2, b = wt(i, /subscribe/i) - .1;
    const card = (e, l) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:150px;height:150px;border-radius:30px;background:#fff;border:7px solid ${OL};display:flex;align-items:center;justify-content:center;font-size:92px">${e}</div><div style="font:900 30px IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 3)}">${l}</div></div>`;
    let h = t < a ? '' : `<div style="position:absolute;left:0;right:0;top:110px;text-align:center;transform:scale(${pop(t, a)});z-index:2300"><div style="font:900 72px/1.1 IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 7)}">Which heist was the most clever? 👇</div>
      <div style="display:flex;justify-content:center;gap:34px;margin-top:26px">${card('🚂', '#6')}${card('🚽', '#5')}${card('💰', '#4')}${card('📄', '#3')}${card('🚓', '#2')}${card('🥇', '#1')}</div></div>`;
    if (t > b) h += `<div style="position:absolute;left:960px;top:640px;transform:translate(-50%,-50%) scale(${pop(t, b)});background:#e0303a;border:7px solid ${OL};border-radius:24px;padding:12px 40px;font:900 60px IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 3)};z-index:2300">🔔 SUBSCRIBE</div>`;
    return h + steam(t, [TRAIN.position.x + 2.7, 4, 0]) },
  sfx: i => [{k: 'pop', t: Lt(i).start + .2}, {k: 'pop', t: wt(i, /subscribe/i)}]});
