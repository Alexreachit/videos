// ===================== Set FZ: Fitzwilliam-Treppe Cambridge (#5) =====================
const FX = 600, FZ = grp('FZ', FX);
const VASES = [], VSHARDS = [];
const PORC = ctex(512, 512, (c, w, h) => {         // Blau-Weiss-Porzellan
  c.fillStyle = '#f4f6fb'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a4aa0'; c.fillStyle = '#2a4aa0';
  c.lineWidth = 10; [40, 470].forEach(y => { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke() });
  c.lineWidth = 6; for (let k = 0; k < 6; k++) { const x = 40 + k * 86; c.beginPath(); c.arc(x, 250, 46, 0, 7); c.stroke(); c.beginPath(); c.arc(x, 250, 14, 0, 7); c.fill();
    for (let a = 0; a < 5; a++) { c.beginPath(); c.ellipse(x + Math.cos(a * 1.26) * 30, 250 + Math.sin(a * 1.26) * 30, 12, 6, a * 1.26, 0, 7); c.fill() } }
  c.lineWidth = 5; for (let x = 0; x < w; x += 36) { c.beginPath(); c.moveTo(x, 90); c.quadraticCurveTo(x + 18, 120, x + 36, 90); c.stroke(); c.beginPath(); c.moveTo(x, 420); c.quadraticCurveTo(x + 18, 390, x + 36, 420); c.stroke() }
});
const SILL = [FX + 3.05, .95, -1.0];          // Fensterbank (rechts unten an der Treppe), Vasen entlang z
const VZ = [-1.9, -1.0, -.1];
(function () {
  const g = FZ, stone = E.lam('fzstone', {map: rep(stoneHD(), 2, 2)}), marble = col('fzmarble', '#e9e2d4');
  BOXT(g, FX - 14, -.2, -14, FX + 14, 0, 14, E.lam('fzfloor', {map: rep(stoneHD(), 6, 6)}));
  // Treppe: 12 Stufen nach hinten (-z), Breite x -2..2.6
  for (let k = 0; k < 12; k++) BOXT(g, FX - 2, 0, -2.4 - k * .45 - .45, FX + 2.6, (k + 1) * .25, -2.4 - k * .45, marble);
  BOXT(g, FX - 2, 0, -12, FX + 2.6, 3.0, -7.8, marble);                      // Podest
  for (const x of [-2.1, 2.7]) for (let k = 0; k < 12; k++) { const rm = col('fzrail', '#a0704a');
    BOXT(g, FX + x - .06, (k + 1) * .25 + .85, -2.4 - k * .45 - .45, FX + x + .06, (k + 1) * .25 + .95, -2.4 - k * .45, rm);
    if (k % 2 == 0) BOXT(g, FX + x - .03, (k + 1) * .25, -2.4 - k * .45 - .26, FX + x + .03, (k + 1) * .25 + .9, -2.4 - k * .45 - .2, rm) }
  // Waende
  const wall = col('fzwall', '#d9c9e6');
  BOXT(g, FX - 8, 0, -12.5, FX + 8, 8, -12, wall);
  BOXT(g, FX + 3.3, 0, -12, FX + 3.8, 8, 8, wall);
  BOXT(g, FX - 7.4, 0, -12, FX - 6.9, 8, 8, wall);
  // Fenster rechts mit tiefer Fensterbank (Vasen)
  G(new THREE.PlaneGeometry(3.4, 3.0), basic('#cfe6ff'), FX + 3.28, 2.6, -1.0, g).rotation.y = -PI / 2;
  for (const z of [-2.75, -1.0, .75]) BOXT(g, FX + 3.15, 1.0, z - .06, FX + 3.3, 4.1, z + .06, col('fzwin', '#f2f2f2'));
  BOXT(g, FX + 2.7, .8, -2.8, FX + 3.3, .95, .8, col('fzsill', '#bfb3a0'));
  BOXT(g, FX + 2.75, 0, -2.75, FX + 3.3, .8, .75, stone);
  // Saeulen + Gemaelde
  for (const x of [-5, -3]) { G(new THREE.CylinderGeometry(.35, .35, 8, 20), marble, FX + x, 4, -9, g) }
  framed(g, FX - 4, 3.2, -11.95, 1.8, 1.3, ctex(360, 260, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8ab6e0'); gr.addColorStop(1, '#f0d8a8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#4a7a3a'; c.beginPath(); c.moveTo(0, 190); c.quadraticCurveTo(140, 120, 360, 200); c.lineTo(360, 260); c.lineTo(0, 260); c.fill() }));
  // Vasen: Deckeltopf + 2 Yan-Yan
  const pm = E.lam('porc', {map: PORC});
  const profs = [[[0, 0], [.1, 0], [.15, .1], [.17, .3], [.13, .48], [.09, .55], [.1, .62], [0, .66]],
                 [[0, 0], [.09, 0], [.12, .14], [.1, .3], [.07, .42], [.13, .58], [.17, .7], [.16, .72]],
                 [[0, 0], [.09, 0], [.12, .14], [.1, .3], [.07, .42], [.13, .58], [.17, .7], [.16, .72]]];
  profs.forEach((pr, k) => { const v = new THREE.Group(); v.position.set(SILL[0], SILL[1], VZ[k]); g.add(v);
    const m = lathe(pr, pm); m.material.side = THREE.DoubleSide; m.castShadow = true; v.add(m); v.userData.base = v.position.clone(); VASES.push(v) });
  for (let k = 0; k < 30; k++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(.03 + .05 * MG.rnd(k * 2.3)), pm); s.castShadow = true;
    s.userData = {v: k % 3, a: MG.rnd(k * 1.3) * PI * 2, r: .15 + .55 * MG.rnd(k * 4.1)}; g.add(s); VSHARDS.push(s) }
})();
// Sturz-Choreografie: Besucher faellt die Treppe hinunter (y,z entlang der Stufen) bis zur Fensterbank
const stairPos = u => { if (u > .85) { const v = (u - .85) / .15; return [FX + lerp(1.5, .9, v), 0, lerp(-2.3, -1.2, v)] } const z = lerp(-6.4, -2.3, u / .85), x = lerp(1.0, 1.7, u / .85); const k = Math.max(0, Math.min(12, (-2.4 - z) / .45)); return [FX + x, k * .25, z] };
const VHIT = i => [wt(i, /one/i), wt(i, /another/i), wt(i, /floor/i)];
function vaseState(t, st, i) {
  const sh = SPEC(lineAt(t)).shot; TRAYS.visible = sh == 'v_trays'; GLUEV.visible = sh == 'v_glue'; VCASE.visible = sh == 'v_case';
  VSHARDS.forEach(s => s.visible = false);
  VASES.forEach((v, k) => { v.visible = true; v.position.copy(v.userData.base); v.rotation.set(0, 0, 0) });
  if (st == 'smash') { const H = VHIT(i);
    VASES.forEach((v, k) => { const a = H[k] - .45, u = cl(t, a, H[k]); if (t >= H[k]) { v.visible = false; return } v.rotation.z = u * 1.4; v.position.x = SILL[0] - .7 * u; v.position.y = SILL[1] - SILL[1] * u * u });
    VSHARDS.forEach(s => { const d = s.userData, h = H[d.v]; if (t < h) return; s.visible = true; const f = ez(cl(t, h, h + .4));
      s.position.set(SILL[0] - .7 + Math.cos(d.a) * d.r * f, .03, VZ[d.v] + Math.sin(d.a) * d.r * f); s.rotation.set(d.a * 3, d.a + f * 3, d.a) }) }
  if (st == 'gone') VASES.forEach(v => v.visible = false);
}
const VISITOR = 'visitor';
SHOT.v_title = {set: 'FZ', light: 'day', dof: 0,
  cam: i => mv(cm([FX - 3, 2.4, 5.5], [FX + 1, 1.8, -5], 46), cm([FX - 2, 2.0, 4.0], [FX + 1.5, 1.5, -4], 44)),
  upd: (t, i) => vaseState(t, 'ok', i),
  people: (t, i) => [P(VISITOR, FX + 1.4, -8.6, {expr: 'smile', blink: blink(t, 1)}, {y: 3, seed: 41}), P('guestB', FX - 4.2, -3, {expr: 'neutral', blink: blink(t, 2), look: .5}, {seed: 42})],
  sfx: i => []};
SHOT.v_vases = {set: 'FZ', light: 'day', dof: 9, focus: () => [SILL[0], 1.3, -1.0],
  cam: i => mv(cm([FX + .6, 1.5, 1.6], [SILL[0], 1.2, -1.0], 38), cm([FX + 1.3, 1.4, .6], [SILL[0], 1.25, -1.0], 34)),
  upd: (t, i) => vaseState(t, 'ok', i),
  ui: (t, i) => pillAt(960, 200, t, UI0(i), wt(i, /three/i) - .15, '🏛️ FITZWILLIAM MUSEUM', '#5a4a7a') + pillAt(960, 200, t, wt(i, /three/i) - .1, wt(i, /more/i) - .1, '3 CHINESE VASES · QING DYNASTY', '#2a4aa0', '#fff', 50) +
    bigText(960, 210, t, wt(i, /three/i, true) + .9, nextStart(i), '300+ YEARS OLD', 104, '#ffd166'),
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'pop', t: wt(i, /three/i)}, {k: 'ding', t: wt(i, /more/i)}]};
SHOT.v_fall = {set: 'FZ', light: 'day', dof: 0,
  cam: i => mv(cm([FX - .6, 3.2, -.2], [FX + 1.6, 2.2, -6], 44), cm([FX - .2, 3.0, -1.0], [FX + 1.7, 1.9, -5.6], 42)),
  upd: (t, i) => vaseState(t, 'ok', i),
  people: (t, i) => { const f = wt(i, /falls/i), u = .9 * cl((t - Lt(i).start) / (f - Lt(i).start), 0, 1) * .25; const p = stairPos(u * .4);
    return [P(VISITOR, p[0], p[2], t < f ? {expr: 'smile', mode: 'march', phase: t * 1.2, blink: blink(t, 1)} : {expr: 'shock', mode: 'fall'}, {y: p[1], seed: 41, roll: t < f ? 0 : -.4 * ez(cl(t, f, f + .3))})] },
  ui: (t, i) => burst(1100, 380, t, wt(i, /falls/i), 'WHOA!', '#ffd166', 80, nextStart(i)),
  sfx: i => [{k: 'swish', t: wt(i, /falls/i) - .05, d: .3}]};
SHOT.v_crash = {set: 'FZ', light: 'day', dof: 0,
  cam: i => mv(cm([FX - 1.2, 2.6, 2.8], [FX + 2.0, 1.2, -3.4], 44), cm([FX - .6, 2.0, 2.2], [FX + 2.6, 1.0, -1.8], 42)),
  upd: (t, i) => vaseState(t, 'ok', i),
  people: (t, i) => { const s = Lt(i).start, h = wt(i, /crashes/i) + .2, u = cl((t - s) / (h - s), 0, 1); const p = stairPos(lerp(.1, 1, u));
    return [P(VISITOR, p[0], p[2], {expr: t < h ? 'shock' : 'dazed', mode: 'fall'}, {y: p[1] + .1, seed: 41, roll: t < h ? -t * 9 : -1.4})] },
  shake: i => wt(i, /crashes/i) + .2,
  ui: (t, i) => burst(1250, 520, t, wt(i, /crashes/i) + .2, 'CRASH!', '#ff5d5d', 100, nextStart(i)),
  sfx: i => [{k: 'thud', t: wt(i, /tumbles/i)}, {k: 'thud', t: wt(i, /steps/i)}, {k: 'impact', t: wt(i, /crashes/i) + .2}]};
SHOT.v_smash = {set: 'FZ', light: 'day', dof: 0,
  cam: i => mv(cm([FX + .4, 1.6, 2.6], [SILL[0] - .3, .8, -1.0], 42), cm([FX + .9, 1.4, 1.8], [SILL[0] - .3, .7, -1.0], 40)),
  upd: (t, i) => vaseState(t, 'smash', i),
  people: (t, i) => [P(VISITOR, FX + .9, -1.2, {expr: 'pained', mode: 'fall'}, {y: .1, seed: 41, roll: -1.4})],
  shake: i => VHIT(i)[2],
  ui: (t, i) => VHIT(i).map((h, k) => burst(560 + k * 420, 300, t, h, ['1', '2', '3'][k], '#ff5d5d', 90, nextStart(i))).join(''),
  sfx: i => VHIT(i).map(h => ({k: 'impact', t: h}))};
// Restaurierung: Tablett-Raster + Restauratorin
const TRAYS = new THREE.Group(); FZ.add(TRAYS);
(function () { const tm = col('tray', '#8a9ab0'), pm = E.lam('porc', {map: PORC});
  for (let k = 0; k < 24; k++) { const x = FX - 5.5 + (k % 6) * .9, z = 3 + Math.floor(k / 6) * .7; BOXT(TRAYS, x - .38, .8, z - .28, x + .38, .86, z + .28, tm);
    for (let n = 0; n < 5; n++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(.04 + .03 * MG.rnd(k * 5 + n)), pm); s.position.set(x + (MG.rnd(k * 7 + n) - .5) * .6, .89, z + (MG.rnd(k * 3 + n) - .5) * .4); s.rotation.set(n, k, n * k); TRAYS.add(s) } }
  BOXT(TRAYS, FX - 6, 0, 2.5, FX - 0.5, .8, 5.6, col('fztable', '#6a4a34'));
})();
const GLUEV = new THREE.Group(); FZ.add(GLUEV);
(function () { const pm = E.lam('porc', {map: PORC}); const m = lathe([[0, 0], [.1, 0], [.15, .1], [.17, .3], [.13, .48], [.09, .55], [.1, .62], [0, .66]], pm); m.material.side = THREE.DoubleSide; GLUEV.add(m); GLUEV.position.set(FX + 1.2, .86, 4.0) })();
BOXT(FZ, FX + .6, 0, 3.6, FX + 1.8, .86, 4.4, col('fzbench', '#5a6478'));
SHOT.v_trays = {set: 'FZ', light: 'day', dof: 0,
  cam: i => mv(cm([FX - 3.0, 4.6, 6.6], [FX - 3.0, .8, 4.0], 42), cm([FX - 3.0, 3.6, 6.2], [FX - 3.0, .8, 4.0], 46)),
  upd: (t, i) => vaseState(t, 'gone', i),
  ui: (t, i) => { const t0 = wt(i, /twenty/i) - .1; return counter(960, 200, t, t0, nextStart(i), t0, t0 + .8, 0, 24, v => Math.round(v) + ' TRAYS', 110) + pillAt(960, 330, t, wt(i, /thousands/i) - .1, nextStart(i), '+ THOUSANDS OF TINY FRAGMENTS', '#2a4aa0', '#fff', 46) },
  sfx: i => [{k: 'tick', t: wt(i, /twenty/i)}, {k: 'ding', t: wt(i, /twenty/i) + .8}, {k: 'pop', t: wt(i, /thousands/i)}]};
SHOT.v_glue = {set: 'FZ', light: 'day', dof: 9, focus: () => [FX + 1.2, 1.2, 4.0],
  cam: i => mv(cm([FX - .6, 1.6, 6.6], [FX + 1.2, 1.1, 4.0], 38), cm([FX - .1, 1.5, 6.0], [FX + 1.2, 1.15, 4.0], 34)),
  upd: (t, i) => { vaseState(t, 'gone', i); const u = cl((t - Lt(i).start) / (nextStart(i) - Lt(i).start), 0, 1); GLUEV.scale.set(1, .25 + .75 * ez(u), 1) },
  people: (t, i) => [P('curator', FX + 2.0, 3.5, {expr: 'whistle', blink: blink(t, 3), look: -.6, wave: .5 + .5 * Math.sin(t * 5)}, {seed: 43, mirror: true})],
  ui: (t, i) => bigText(960, 200, t, wt(i, /seven/i) - .1, nextStart(i), '~7 MONTHS', 120, '#ffd166') + labelAt([FX + 1.2, 1.75, 4.0], PILL('🧩 PIECE BY PIECE', '#35a862'), t, wt(i, /piece/i) - .1, nextStart(i)),
  sfx: i => [{k: 'ding', t: wt(i, /seven/i)}, {k: 'pop', t: wt(i, /piece/i)}]};
// Vitrine fuer das Ende
const VCASE = new THREE.Group(); FZ.add(VCASE);
(function () { VCASE.position.set(FX - 4.5, 0, -2); BOXT(VCASE, -1.2, 0, -.5, 1.2, .9, .5, col('vplinth', '#3a3f55'));
  const gl = G(new THREE.BoxGeometry(2.3, 1.1, .95), new THREE.MeshBasicMaterial({color: '#cfeaff', transparent: true, opacity: .2, depthWrite: false, fog: false}), 0, 1.45, 0, VCASE); gl.layers.set(C3.NOINK);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.3, 1.1, .95)), new THREE.LineBasicMaterial({color: '#e8f6ff'})); e.position.set(0, 1.45, 0); VCASE.add(e);
  const pm = E.lam('porc', {map: PORC});
  [[[0, 0], [.1, 0], [.15, .1], [.17, .3], [.13, .48], [.09, .55], [.1, .62], [0, .66]], [[0, 0], [.09, 0], [.12, .14], [.1, .3], [.07, .42], [.13, .58], [.17, .7], [.16, .72]], [[0, 0], [.09, 0], [.12, .14], [.1, .3], [.07, .42], [.13, .58], [.17, .7], [.16, .72]]]
    .forEach((pr, k) => { const m = lathe(pr, pm); m.material.side = THREE.DoubleSide; m.position.set(-.7 + k * .7, .9, 0); VCASE.add(m) }) })();
SHOT.v_case = {set: 'FZ', light: 'day', dof: 8, focus: () => [FX - 4.5, 1.3, -2],
  cam: i => mv(cm([FX - 4.5, 1.6, 1.4], [FX - 4.5, 1.25, -2], 40), cm([FX - 2.4, 1.8, 2.2], [FX - 4.0, 1.2, -2], 44)),
  upd: (t, i) => vaseState(t, 'gone', i),
  people: (t, i) => [P('guestC', FX - 2.8, -1.4, {expr: 'smile', blink: blink(t, 2), look: -.6}, {seed: 44, mirror: true})],
  ui: (t, i) => stampAt(960, 220, t, wt(i, /windowsill/i) - .05, 'NOT ON THE SILL', '#c0303a', 84, -5, wt(i, /designed/i) - .2) + labelAt([FX - 4.5, 2.25, -2], PILL('🔒 SPECIAL CASE', '#35a862'), t, wt(i, /designed/i) - .1, nextStart(i)),
  sfx: i => [{k: 'impact', t: wt(i, /windowsill/i)}, {k: 'pop', t: wt(i, /designed/i)}]};
