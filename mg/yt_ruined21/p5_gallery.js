// ===================== Set GAL: Ausstellung Taipeh (#4) =====================
const GX = 900, GAL = grp('GAL', GX);
let FLOW, FHOLE;
// generisches Blumen-Stillleben (eigene Zeichnung)
function flowerTex(seed, bg = '#3a2a22') { return ctex(400, 500, (c, w, h) => {
  const g = c.createRadialGradient(200, 200, 40, 200, 250, 320); g.addColorStop(0, '#5a4636'); g.addColorStop(1, bg); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#8a6a4a'; c.beginPath(); c.moveTo(150, 470); c.lineTo(250, 470); c.lineTo(270, 360); c.lineTo(130, 360); c.fill();
  c.strokeStyle = '#3a6a2a'; c.lineWidth = 8; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(200, 370); c.quadraticCurveTo(120 + 20 * k, 260, 70 + 32 * k + 20 * MG.rnd(seed + k), 120 + 60 * MG.rnd(seed * 3 + k)); c.stroke() }
  const cols = ['#e85a5a', '#ffd166', '#f4f0e8', '#e88aa8', '#ff9a4a'];
  for (let k = 0; k < 14; k++) { const x = 60 + 280 * MG.rnd(seed + k * 1.7), y = 80 + 230 * MG.rnd(seed + k * 2.9), r = 18 + 16 * MG.rnd(k + seed);
    c.fillStyle = cols[(k + seed) % 5]; for (let a = 0; a < 6; a++) { c.beginPath(); c.ellipse(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .6, r * .35, a, 0, 7); c.fill() }
    c.fillStyle = '#5a3a1a'; c.beginPath(); c.arc(x, y, r * .3, 0, 7); c.fill() } }) }
(function () {
  const g = GAL;
  BOXT(g, GX - 16, -.2, -14, GX + 16, 0, 14, E.lam('gfloor', {map: rep(planksHD(), 5, 5)}));
  const wall = col('gwall', '#2e4a6a'), wall2 = col('gwall2', '#8a2a3a');
  BOXT(g, GX - 16, 0, -6.6, GX + 16, 6, -6, wall);
  BOXT(g, GX - 9, 0, -14, GX - 8.4, 6, 14, wall2);
  BOXT(g, GX + 8.4, 0, -14, GX + 9, 6, 14, wall2);
  // viele Bilder (Rueck- und Seitenwand)
  for (let k = 0; k < 6; k++) { const x = -7 + k * 2.8; if (Math.abs(x) < 2) continue; framed(g, GX + x, 2.3, -5.95, 1.1, 1.4, flowerTex(k * 13 + 2), '#b8902c') }
  for (let k = 0; k < 4; k++) { const f = framed(g, GX - 8.35, 2.3, -4 + k * 2.6, 1.1, 1.4, flowerTex(k * 7 + 40), '#b8902c', PI / 2) }
  for (let k = 0; k < 4; k++) { const f = framed(g, GX + 8.35, 2.3, -4 + k * 2.6, 1.1, 1.4, flowerTex(k * 5 + 80), '#b8902c', -PI / 2) }
  // "Flowers" (Mitte) – groesser, mit Spot
  FLOW = framed(g, GX, 2.1, -5.95, 1.3, 1.65, flowerTex(7, '#2a1e18'), '#d0a43a');
  const ht = ctex(256, 256, (c) => { c.fillStyle = '#120a0a'; c.beginPath(); for (let a = 0; a < 16; a++) { const r = (a % 2 ? 40 : 84) + 10 * MG.rnd(a + 5), w = a / 16 * PI * 2; c.lineTo(128 + Math.cos(w) * r, 128 + Math.sin(w) * r * .85) } c.fill() });
  FHOLE = new THREE.Mesh(new THREE.PlaneGeometry(.26, .26), new THREE.MeshBasicMaterial({map: ht, transparent: true, alphaTest: .3, fog: false})); FHOLE.position.set(.28, -.42, .04); FLOW.add(FHOLE);
  // Podest/Kante vor der Wand
  BOXT(g, GX - 1.6, 0, -6, GX + 1.6, .12, -5.1, col('gplat', '#d8d0c0'));
  G(new THREE.PlaneGeometry(.7, .34), E.lam('gplaque', {map: ctex(280, 136, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.fillStyle = OL; c.font = '900 34px IB,Arial'; c.textAlign = 'center'; c.fillText('FLOWERS', w / 2, 56); c.font = '900 22px IB,Arial'; c.fillText('PAOLO PORPORA', w / 2, 98) })}), GX + 1.15, 1.25, -5.96, g);
  // Bank in der Mitte
  BOXT(g, GX - 1.5, 0, 1.0, GX + 1.5, .45, 1.6, col('gbench', '#4a3a2e'));
})();
const PHIT = i => wt(i, /punches/i);
const holeF = t => { const i = lineAt(t), sh = SPEC(i).shot; const order = ['p_title', 'p_hall', 'p_value', 'p_trip', 'p_hole', 'p_face', 'p_ok']; const k = order.indexOf(sh);
  FHOLE.visible = k > 4 || (k == 4 && t >= PHIT(i)) };
const BOY = (x, z, fo, ex = {}) => P('teen', x, z, Object.assign({blink: 0}, fo), Object.assign({scale: .86, seed: 51}, ex));
const VIS2 = t => [P('guestA', GX - 4.2, -2.6, {expr: 'smile', blink: blink(t, 2), look: -.6}, {seed: 52}), P('guestC', GX + 4.6, -3.4, {expr: 'neutral', blink: blink(t, 3), look: .6}, {seed: 53, mirror: true})];
SHOT.p_title = {set: 'GAL', light: 'day', dof: 0,
  cam: i => mv(cm([GX - 5, 2.6, 6.5], [GX, 1.8, -5], 46), cm([GX - 3, 2.2, 5.0], [GX, 1.8, -5], 44)),
  upd: (t, i) => holeF(t), people: (t, i) => [...VIS2(t), BOY(GX + 1.5, -2.2, {expr: 'smile', mode: 'stroll', phase: t * .9}, {})]};
SHOT.p_hall = {set: 'GAL', light: 'day', dof: 0,
  cam: i => two(i, /flowers/i, cm([GX + 6.5, 2.0, 2.0], [GX + 8.4, 2.2, -2], 44), cm([GX + 3, 2.0, 1.0], [GX + 7, 2.2, -5], 44),
    cm([GX + 1.2, 1.9, 1.4], [GX, 2.0, -6], 40), cm([GX + .6, 2.0, -.6], [GX, 2.05, -6], 40)),
  upd: (t, i) => holeF(t), people: (t, i) => VIS2(t),
  ui: (t, i) => { const t0 = wt(i, /fifty/i) - .1; return counter(960, 200, t, t0, wt(i, /flowers/i) - .25, t0, t0 + .8, 0, 55, v => Math.round(v) + ' OLD PAINTINGS', 100) + pillAt(960, 200, t, wt(i, /flowers/i) - .1, nextStart(i), '🌸 “FLOWERS” · PAOLO PORPORA', '#8a2a3a', '#fff', 52) },
  sfx: i => [{k: 'tick', t: wt(i, /fifty/i)}, {k: 'pop', t: wt(i, /flowers/i)}]};
SHOT.p_value = {set: 'GAL', light: 'day', dof: 0,
  cam: i => mv(cm([GX + .5, 2.05, -1.8], [GX, 2.1, -6], 42), cm([GX + .2, 2.1, -2.8], [GX, 2.1, -6], 40)),
  upd: (t, i) => holeF(t),
  ui: (t, i) => { const a = wt(i, /three/i) - .1, b = wt(i, /valued/i) - .1; return bigText(960, 160, t, a, b, '~350 YEARS OLD', 100, '#fff') + counter(960, 160, t, b, nextStart(i), b, b + .9, 0, 1500000, fmt$, 120) },
  sfx: i => [{k: 'pop', t: wt(i, /three/i)}, {k: 'cash', t: wt(i, /valued/i) + .9}]};
SHOT.p_trip = {set: 'GAL', light: 'day', dof: 0,
  cam: i => mv(cm([GX + 2.8, 1.6, -1.0], [GX + .4, 1.4, -5.4], 42), cm([GX + 2.4, 1.5, -1.8], [GX + .4, 1.3, -5.4], 40)),
  upd: (t, i) => holeF(t),
  people: (t, i) => { const tr = wt(i, /trips/i), k = ez(cl(t, tr, tr + .5)); return [BOY(GX + .35, -4.6 + .1 * k, {expr: t < tr ? 'smile' : 'shock', mode: t < tr ? 'stand' : 'fall', blink: t < tr ? blink(t, 7) : 0, look: -.3}, {roll: .5 * k})] },
  ui: (t, i) => labelAt([GX + .35, 1.75, -4.6], PILL('AGE 12', '#35a862'), t, wt(i, /twelve/i) - .1, wt(i, /trips/i) - .2) + burst(1250, 300, t, wt(i, /trips/i), 'OOPS!', '#ffd166', 80, nextStart(i)),
  sfx: i => [{k: 'pop', t: wt(i, /twelve/i)}, {k: 'swish', t: wt(i, /trips/i), d: .3}]};
SHOT.p_hole = {set: 'GAL', light: 'day', dof: 0,
  cam: i => two(i, /punches/i, cm([GX + 2.4, 1.5, -2.2], [GX + .3, 1.5, -5.9], 42), cm([GX + 2.0, 1.5, -2.8], [GX + .3, 1.5, -5.9], 40),
    cm([GX + 1.7, 1.5, -3.0], [GX + .3, 1.5, -5.9], 40, -.05), cm([GX + 1.9, 1.55, -2.6], [GX + .3, 1.5, -5.9], 42, 0), false, -.08),
  upd: (t, i) => holeF(t),
  people: (t, i) => { const h = PHIT(i); return [BOY(GX + .5, -5.25, {expr: t < h ? 'shock' : 'pained', mode: 'fall'}, {roll: .7})] },
  shake: i => PHIT(i),
  ui: (t, i) => burst(1560, 330, t, PHIT(i), 'PUNCH!', '#ff5d5d', 100, nextStart(i)) + labelAt([GX + .28, 1.55, -5.9], PILL('FIST-SIZED HOLE', '#c0303a', '#fff', 40), t, wt(i, /fist/i) - .1, nextStart(i)),
  sfx: i => [{k: 'swish', t: PHIT(i) - .25, d: .25}, {k: 'impact', t: PHIT(i)}]};
SHOT.p_face = {set: 'GAL', light: 'day', dof: 10,
  cam: i => mv(cm([GX + 1.6, 1.45, -2.6], [GX + .6, 1.35, -4.9], 40, .04), cm([GX + 1.2, 1.4, -3.4], [GX + .6, 1.35, -4.9], 32, .07)),
  upd: (t, i) => holeF(t),
  people: (t, i) => [BOY(GX + .6, -4.9, {expr: 'nervous', blink: blink(t, 7), look: .5, tilt: .1})],
  ui: (t, i) => burst(1350, 300, t, wt(i, /all/i), '😬', '#fff', 90, nextStart(i)),
  sfx: i => [{k: 'pop', t: wt(i, /all/i)}]};
SHOT.p_ok = {set: 'GAL', light: 'day', dof: 0,
  cam: i => mv(cm([GX + 3.2, 1.9, 1.0], [GX + .6, 1.4, -4.8], 42), cm([GX + 2.4, 1.8, .2], [GX + .6, 1.4, -4.8], 40)),
  upd: (t, i) => holeF(t),
  people: (t, i) => { const ok = t > wt(i, /blamed/i); return [BOY(GX + .2, -4.4, {expr: ok ? 'relief' : 'nervous', blink: blink(t, 7), look: .5}), P('official', GX + 1.4, -4.0, {expr: 'smile', blink: blink(t, 3), look: -.5, wave: ok ? .5 + .5 * Math.sin(t * 6) : undefined}, {seed: 54, mirror: true})] },
  ui: (t, i) => stampAt(960, 220, t, wt(i, /insured/i) - .05, 'INSURED ✓', '#35a862', 96, -5, wt(i, /family/i) - .2) + bigText(960, 220, t, wt(i, /cent/i) - .1, nextStart(i), '$0 FOR THE FAMILY', 104, '#35e08a'),
  sfx: i => [{k: 'impact', t: wt(i, /insured/i)}, {k: 'ding', t: wt(i, /cent/i)}]};
