// ===================== Set LAB: Reinraum Sunnyvale (#3) + Startrampe =====================
const SX = 1200, LAB = grp('LAB', SX);
const CARTP = [SX, 1.3, -2.5];   // Drehachse des Wendewagens
let CART, SAT, PLATE;
const FOIL = ctex(256, 256, (c, w, h) => { c.fillStyle = '#f2c23a'; c.fillRect(0, 0, w, h);
  for (let k = 0; k < 90; k++) { const x = 256 * MG.rnd(k * 1.3), y = 256 * MG.rnd(k * 2.7), r = 10 + 18 * MG.rnd(k * 4.1); c.fillStyle = ['#fff2a8', '#d89a20', '#ffd860', '#c08418'][k % 4]; c.globalAlpha = .55;
    c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y + r * .6); c.lineTo(x - r * .8, y + r * .4); c.fill() } c.globalAlpha = 1 });
const PANEL = ctex(256, 512, (c, w, h) => { c.fillStyle = '#1c2a5a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a8ad0'; c.lineWidth = 4; for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke() } for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke() } });
(function () {
  const g = LAB;
  BOXT(g, SX - 14, -.2, -14, SX + 14, 0, 14, col('labfloor', '#dfe6ee'));
  for (let k = -6; k <= 6; k++) BOXT(g, SX + k * 2 - .02, .001, -14, SX + k * 2 + .02, .006, 14, col('labline', '#b8c4d2'));
  const wall = col('labwall', '#f4f7fb');
  BOXT(g, SX - 14, 0, -8.6, SX + 14, 8, -8, wall);
  BOXT(g, SX - 10, 0, -14, SX - 9.4, 8, 14, wall); BOXT(g, SX + 9.4, 0, -14, SX + 10, 8, 14, wall);
  BOXT(g, SX - 14, 1.0, -8.05, SX + 14, 1.3, -7.95, col('labstripe', '#3f6fb5'));
  for (const x of [-6, -2, 2, 6]) G(new THREE.PlaneGeometry(2.6, .5), basic('#ffffff'), SX + x, 7.9, -3, g).rotation.x = PI / 2;
  G(new THREE.PlaneGeometry(4.2, 1.0), E.lam('labsign', {map: ctex(840, 200, (c, w, h) => { c.fillStyle = '#3f6fb5'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 92px IB,Arial'; c.textAlign = 'center'; c.fillText('CLEAN ROOM', w / 2, 132) })}), SX - 4.5, 5.2, -7.95, g);
  // Wendewagen (Basis + Stuetzen + drehbare Platte)
  const cm = col('cart', '#5a6478'), cy = col('cartY', '#ffd166');
  BOXT(g, SX - 1.6, .2, -3.6, SX + 1.6, .5, -1.4, cm);
  for (const [x, z] of [[-1.4, -3.4], [1.4, -3.4], [-1.4, -1.6], [1.4, -1.6]]) G(new THREE.CylinderGeometry(.15, .15, .2, 14), col('wheel', '#2a2e3a'), SX + x, .12, z, g).rotation.z = PI / 2;
  for (const x of [-1.25, 1.25]) BOXT(g, SX + x - .12, .5, -2.7, SX + x + .12, 1.4, -2.3, cy);
  CART = new THREE.Group(); CART.position.set(...CARTP); g.add(CART);
  PLATE = G(new THREE.CylinderGeometry(.95, .95, .14, 40), col('plate', '#8a94a8'), 0, .0, 0, CART);
  for (let k = 0; k < 24; k++) { const a = k / 24 * PI * 2; G(new THREE.CylinderGeometry(.035, .035, .02, 10), basic('#1a1a22'), Math.cos(a) * .82, .075, Math.sin(a) * .82, CART) }
  // Satellit (eigene Gruppe, sitzt auf der Platte)
  SAT = new THREE.Group(); g.add(SAT);
  const body = G(new THREE.BoxGeometry(1.5, 3.4, 1.5), E.lam('foil', {map: FOIL}), 0, 1.78, 0, SAT);
  G(new THREE.CylinderGeometry(.8, .8, .2, 30), col('satring', '#c0c8d8'), 0, .1, 0, SAT);
  G(new THREE.BoxGeometry(1.52, .3, 1.52), col('satband', '#e8ecf4'), 0, 3.0, 0, SAT);
  const pan = G(new THREE.BoxGeometry(.06, 2.8, 1.3), E.lam('panel', {map: PANEL}), .82, 1.9, 0, SAT);
  G(new THREE.CylinderGeometry(.45, .05, .3, 24), col('dish', '#f4f4f4'), 0, 3.65, 0, SAT);
  for (const [x, z] of [[-.5, .76], [.4, .76]]) G(new THREE.CylinderGeometry(.08, .08, .5, 12), col('sens', '#e8ecf4'), SX * 0 + x, 2.4, z, SAT).rotation.x = PI / 2;
  // Startrampe (fuer s_launch) weit weg
  const R = new THREE.Group(); R.position.set(SX + 60, 0, -30); g.add(R); LAB.userData.R = R;
})();
// Start-Set (draussen)
const PAD = grp('PAD', 1300);
let ROCKET;
(function () { const g = PAD, PX = 1300;
  BOXT(g, PX - 120, -.3, -120, PX + 120, -.05, 120, E.lam('padgrass', {map: rep(grassHD(), 40, 40)}));
  BOXT(g, PX - 8, -.05, -8, PX + 8, .3, 8, col('pad', '#9aa0aa'));
  for (const [x, z] of [[-3.2, 0]]) BOXT(g, PX + x - .6, 0, z - .6, PX + x + .6, 22, z + .6, col('tower', '#c0303a'));
  ROCKET = new THREE.Group(); ROCKET.position.set(PX, .3, 0); g.add(ROCKET);
  G(new THREE.CylinderGeometry(1.2, 1.2, 16, 32), col('rbody', '#f4f6fa'), 0, 8, 0, ROCKET);
  G(new THREE.CylinderGeometry(1.25, 1.25, 1.2, 32), col('rband', '#3f6fb5'), 0, 4, 0, ROCKET);
  G(new THREE.CylinderGeometry(1.3, 1.2, 3.5, 32), col('rfair', '#f4f6fa'), 0, 17.7, 0, ROCKET);
  G(new THREE.ConeGeometry(1.3, 2.6, 32), col('rnose', '#f4f6fa'), 0, 20.8, 0, ROCKET);
  for (const a of [0, 2.1, 4.2]) G(new THREE.CylinderGeometry(.45, .45, 7, 18), col('rboost', '#e8ecf4'), Math.cos(a) * 1.65, 3.5, Math.sin(a) * 1.65, ROCKET);
})();
const TILT0 = i => Lt(i).start + .3, SLIDE = i => wt(i, /slides/i), DROP = i => wt(i, /falls/i) + .25;
// Zustand des Satelliten: 'up' | 'fall' | 'down'
function satState(t, st, i) {
  SAT.visible = true;
  CART.rotation.set(0, 0, 0); SAT.position.set(CARTP[0], CARTP[1] + .07, CARTP[2]); SAT.rotation.set(0, 0, 0);
  if (st == 'fall' || st == 'down') { let a, drop;
    if (st == 'down') { a = 1; drop = 1 } else { a = cl((t - TILT0(i)) / (SLIDE(i) - TILT0(i)), 0, 1); drop = cl((t - SLIDE(i)) / (DROP(i) - SLIDE(i)), 0, 1) }
    const cart = .227 * a;                                 // 13 Grad
    CART.rotation.z = -cart;
    const r = -cart - (PI / 2 - .25 - cart) * drop * drop;
    SAT.rotation.z = r;
    SAT.position.set(CARTP[0] + 1.3 * drop * drop, lerp(CARTP[1] + .07, .78, drop * drop), CARTP[2]);
  }
}
const TECHS = (t, e = 'neutral', d = 0) => [P('tech', SX - 2.4, -1.6, {expr: e, blink: blink(t, 1), look: .6}, {seed: 61}), P('tech2', SX - 3.2, -2.6, {expr: e, blink: blink(t, 2), look: .6}, {seed: 62}), P('tech', SX + 2.6 + d, -1.2, {expr: e, blink: blink(t, 3), look: -.6}, {seed: 63, mirror: true})];
SHOT.s_title = {set: 'LAB', light: 'day', dof: 0, clouds: false,
  cam: i => mv(cm([SX + 5, 3.2, 7], [SX, 2.0, -2.5], 46), cm([SX + 3.5, 2.6, 5.5], [SX, 2.0, -2.5], 44)),
  upd: (t, i) => satState(t, 'up', i), people: (t, i) => TECHS(t)};
SHOT.s_lab = {set: 'LAB', light: 'day', dof: 0,
  cam: i => mv(cm([SX - 3.5, 2.2, 4.0], [SX, 2.6, -2.5], 44), cm([SX - 1.8, 2.0, 2.2], [SX, 2.8, -2.5], 46)),
  upd: (t, i) => satState(t, 'up', i), people: (t, i) => TECHS(t, 'smile'),
  ui: (t, i) => { const a = wt(i, /weather/i) - .1, b = wt(i, /worth/i) - .1; return labelAt([SX, 4.3, -2.5], PILL('🛰️ WEATHER SATELLITE', '#3f6fb5'), t, a, b) + counter(960, 200, t, b, nextStart(i), b, b + 1, 0, 200000000, v => fmt$(v) + '+', 110) },
  sfx: i => [{k: 'pop', t: wt(i, /weather/i)}, {k: 'cash', t: wt(i, /worth/i) + 1}]};
SHOT.s_cart = {set: 'LAB', light: 'day', dof: 0,
  cam: i => mv(cm([SX + .4, 1.6, 4.2], [SX, 1.8, -2.5], 44), cm([SX + .2, 1.4, 3.2], [SX, 1.5, -2.5], 44)),
  upd: (t, i) => satState(t, 'up', i), people: (t, i) => TECHS(t, 'neutral'),
  ui: (t, i) => labelAt([SX, .7, -1.4], PILL('SPECIAL CART', '#5a6478'), t, wt(i, /cart/i) - .1, wt(i, /tilt/i) - .1) + bigText(960, 200, t, wt(i, /tilt/i) - .1, nextStart(i), 'TILT IT ↻ 90°', 104, '#ffd166'),
  sfx: i => [{k: 'pop', t: wt(i, /cart/i)}, {k: 'whoosh', t: wt(i, /tilt/i), d: .5}]};
SHOT.s_bolts = {set: 'LAB', light: 'day', dof: 8, focus: () => [SX, 1.3, -2.5],
  cam: i => mv(cm([SX + 1.8, 2.3, -.4], [SX, 1.35, -2.5], 40), cm([SX + 1.2, 2.1, -.9], [SX, 1.35, -2.5], 36)),
  upd: (t, i) => { satState(t, 'up', i); SAT.visible = t < wt(i, /taken/i) || t > wt(i, /nobody/i) - .3 },
  ui: (t, i) => { const a = wt(i, /twenty/i) - .1, b = wt(i, /nobody/i) - .1; let h = '';
    if (t > a) { const n = Math.round(lerp(24, 0, ez(cl(t, a + .3, a + 1.3)))); h += bigText(960, 190, t, a, nextStart(i), `BOLTS: <span style="color:${n ? '#fff' : '#ff5d5d'}">${n}</span> / 24`, 100, '#fff') }
    return h + stampAt(960, 360, t, b, 'NOBODY CHECKED', '#c0303a', 84, -6) },
  sfx: i => [{k: 'pop', t: wt(i, /twenty/i)}, {k: 'tick', t: wt(i, /twenty/i) + .6}, {k: 'error', t: wt(i, /twenty/i) + 1.3}, {k: 'impact', t: wt(i, /nobody/i)}]};
SHOT.s_fall = {set: 'LAB', light: 'day', dof: 0,
  cam: i => two(i, /slides/i, cm([SX - 1.0, 2.0, 5.2], [SX + .2, 2.2, -2.5], 44), cm([SX - .4, 2.0, 4.6], [SX + .3, 2.0, -2.5], 44),
    cm([SX - .2, 2.0, 4.8], [SX + .8, 1.4, -2.5], 46, -.05), cm([SX + .3, 2.3, 5.6], [SX + 1.2, 1.0, -2.5], 48, 0), false, -.1),
  upd: (t, i) => satState(t, 'fall', i),
  people: (t, i) => TECHS(t, t > SLIDE(i) ? 'shock' : 'neutral', 2.2),
  shake: i => DROP(i),
  ui: (t, i) => bigText(960, 190, t, TILT0(i), SLIDE(i), Math.round(13 * cl((t - TILT0(i)) / (SLIDE(i) - TILT0(i)), 0, 1)) + '°', 110, '#ffd166') + burst(1320, 520, t, DROP(i), 'CRASH!', '#ff5d5d', 110, nextStart(i)) +
    pillAt(960, 330, t, wt(i, /meter/i) - .1, nextStart(i), '↓ ~1 METER', '#241726', '#fff', 50),
  sfx: i => [{k: 'whoosh', t: TILT0(i), d: 1}, {k: 'swish', t: SLIDE(i), d: .4}, {k: 'impact', t: DROP(i)}, {k: 'thud', t: DROP(i) + .05}]};
SHOT.s_bill = {set: 'LAB', light: 'day', dof: 0,
  cam: i => mv(cm([SX + 3.6, 2.6, 3.6], [SX + .8, 1.0, -2.5], 44), cm([SX + 2.6, 2.2, 2.4], [SX + .8, 1.0, -2.5], 42)),
  upd: (t, i) => satState(t, 'down', i), people: (t, i) => TECHS(t, 'pained', 2.2),
  ui: (t, i) => { const a = wt(i, /one/i) - .1; return counter(960, 200, t, a, nextStart(i), a, a + 1.4, 0, 135000000, fmt$, 120, '#ff5d5d') + pillAt(960, 330, t, wt(i, /repair/i) - .1, nextStart(i), '🔧 REPAIR BILL', '#241726', '#fff', 50) },
  sfx: i => [{k: 'pop', t: wt(i, /repair/i)}, {k: 'error', t: wt(i, /one/i) + 1.4}]};
SHOT.s_profit = {set: 'LAB', light: 'day', dof: 9,
  cam: i => mv(cm([SX - 2.4, 1.8, 2.4], [SX - 3.4, 1.5, -.8], 40), cm([SX - 2.0, 1.7, 1.6], [SX - 3.4, 1.5, -.8], 36)),
  upd: (t, i) => satState(t, 'down', i),
  people: (t, i) => [P('official', SX - 3.4, -.8, {expr: t > wt(i, /profit/i) ? 'pained' : 'neutral', blink: blink(t, 4), look: .4}, {seed: 64})],
  ui: (t, i) => pillAt(960, 190, t, wt(i, /manufacturer/i) - .1, nextStart(i), '🏭 THE MANUFACTURER', '#5a6478', '#fff', 50) + stampAt(960, 340, t, wt(i, /profit/i) - .05, 'PROFIT → $0', '#c0303a', 96, -6),
  sfx: i => [{k: 'pop', t: wt(i, /manufacturer/i)}, {k: 'impact', t: wt(i, /profit/i)}]};
SHOT.s_launch = {set: 'PAD', light: 'golden', dof: 0, shadowR: 60,
  cam: i => mv(cm([1300 - 24, 6, 34], [1300, 10, 0], 44), cm([1300 - 18, 4, 28], [1300, 26, 0], 50)),
  camFn: (t, i) => { const y = ROCKET.position.y, u = ss(cl((t - Lt(i).start) / (nextStart(i) - Lt(i).start), 0, 1)); return {pos: [1300 - 26 + 6 * u, 5 + .3 * y, 36 - 6 * u], look: [1300, 11 + y * .9, 0], fov: 46, roll: 0} },
  upd: (t, i) => { const a = wt(i, /launched/i) - .2; ROCKET.position.y = .3 + 40 * Math.pow(cl((t - a) / 4, 0, 1), 2) },
  ov: (t, i) => { const a = wt(i, /launched/i) - .5; if (t < a) return ''; const q = proj([1300, ROCKET.position.y - 2, 0]); const f = ez(cl(t, a, a + .4)) * (.9 + .1 * Math.sin(t * 40));
    return `<div style="position:absolute;left:${q.x - 260}px;top:${q.y - 120}px;width:520px;height:620px;border-radius:50%;background:radial-gradient(ellipse at 50% 30%,#fff6c0 0%,#ffb03acc 25%,#ff6a2a66 50%,#ff6a2a00 72%);opacity:${f};mix-blend-mode:screen"></div>` },
  ui: (t, i) => bigText(960, 190, t, wt(i, /2009/i) - .1, nextStart(i), '🚀 2009', 120, '#ffd166') + pillAt(960, 330, t, wt(i, /five/i) - .1, nextStart(i), '5+ YEARS AFTER THE FALL', '#241726', '#fff', 50),
  sfx: i => [{k: 'whoosh', t: wt(i, /launched/i) - .4, d: 1.5}, {k: 'impact', t: wt(i, /launched/i) - .3}, {k: 'ding', t: wt(i, /2009/i)}]};
