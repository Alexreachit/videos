// ===================== Neue Sets YT24 (Gold) =====================
// Goldbarren (Matcap), Ursprung Boden-Mitte
const BARGEO = new THREE.BoxGeometry(.26, .08, .12);
function goldBar(parent, x, y, z, ry = 0) { const m = G(BARGEO, GOLDM, x, y + .04, z, parent); m.rotation.y = ry; return m }
// Barrenpyramide (Breite nx, Tiefe nz, Hoehe ny) -> Liste
function barPile(parent, x0, z0, nx, nz, ny, sx = .3, sz = .15) { const r = [];
  for (let y = 0; y < ny; y++) for (let a = 0; a < nx - y; a++) for (let b = 0; b < nz - y; b++) r.push(goldBar(parent, x0 + (a + y * .5 - (nx - 1) / 2) * sx, y * .085, z0 + (b + y * .5 - (nz - 1) / 2) * sz));
  return r }
const LEADM = new THREE.MeshBasicMaterial({map: ctex(128, 128, (c, w) => { c.fillStyle = '#5a5e66'; c.fillRect(0, 0, w, w);
  for (let k = 0; k < 220; k++) { const x = MG.rnd(k * 1.3) * w, y = MG.rnd(k * 2.7) * w; c.fillStyle = k % 3 ? '#8a8e96' : '#3a3e46'; c.beginPath(); c.arc(x, y, 4 + 3 * MG.rnd(k), 0, 7); c.fill(); c.fillStyle = '#c8ccd4'; c.fillRect(x - 1, y - 2, 2, 2) } }), fog: false});

// ---------- Zug 1855 aussen (Abend, Gleis entlang x) ----------
const TX = -28000, TRAINX = grp('TRAINX', TX);
let TRAIN;
(function () {
  const g = TRAINX;
  E.box(TX - 200, -.3, -120, TX + 200, -.05, 120, E.lam('tgrass', {map: rep(grassHD(), 60, 40)}), 0, g);
  E.box(TX - 200, -.06, -1.6, TX + 200, .12, 1.6, col('tballast', '#8a7a6a'), 0, g);
  const slp = col('tsleep', '#6a4a34'), rail = col('trail', '#7a8088');
  for (let x = -200; x < 200; x += .8) E.box(TX + x - .12, .12, -1.1, TX + x + .12, .2, 1.1, slp, 0, g);
  for (const z of [-.72, .72]) E.box(TX - 200, .2, z - .05, TX + 200, .3, z + .05, rail, 0, g);
  // Telegrafenmasten + Huegel + Baeume
  for (let x = -180; x < 180; x += 12) { G(new THREE.CylinderGeometry(.08, .1, 5, 8), col('tpole', '#6a4a34'), TX + x, 2.5, -4, g); E.box(TX + x - .6, 4.6, -4.05, TX + x + .6, 4.7, -3.95, col('tpole', '#6a4a34'), 0, g) }
  for (let k = 0; k < 14; k++) { const x = -180 + k * 27, h = G(new THREE.SphereGeometry(18 + 8 * MG.rnd(k), 24, 12), col('thill', k % 2 ? '#6fa060' : '#5f9058'), TX + x, -8, -60 - 15 * MG.rnd(k * 3)); h.scale.y = .5 }
  for (const [x, z] of [[-40, -10], [-22, 9], [-6, -12], [14, 10], [30, -9], [52, 12], [70, -11], [-60, 10]]) {
    G(new THREE.CylinderGeometry(.3, .4, 3, 12), col('bark', '#6a4a34'), TX + x, 1.5, z, g);
    for (const [dx, dy, r] of [[0, 3.8, 1.8], [.9, 3.2, 1.3], [-.9, 3.1, 1.3]]) G(new THREE.SphereGeometry(r, 20, 12), col('leaf', '#4f8f4a'), TX + x + dx, dy, z, g) }
  // Zug (Gruppe, faehrt entlang +x; Lok vorne bei +x)
  TRAIN = new THREE.Group(); g.add(TRAIN);
  const blk = col('tloco', '#2a2e36'), red = col('tred', '#a8323a'), brass = col('tbrass', '#d6a636');
  const boil = G(new THREE.CylinderGeometry(.75, .75, 4.2, 24), col('tboil', '#2f5a3a'), 1.2, 1.85, 0, TRAIN); boil.rotation.z = PI / 2;
  for (const x of [-.4, .8, 2.0, 3.0]) { const b = G(new THREE.CylinderGeometry(.78, .78, .1, 24), brass, x, 1.85, 0, TRAIN); b.rotation.z = PI / 2 }
  G(new THREE.CylinderGeometry(.22, .3, 1.3, 14), blk, 2.7, 3.0, 0, TRAIN);
  G(new THREE.CylinderGeometry(.42, .26, .35, 14), blk, 2.7, 3.75, 0, TRAIN);
  G(new THREE.SphereGeometry(.32, 14, 10), brass, 1.4, 2.65, 0, TRAIN);
  E.box(-1.9, 1.0, -1.05, -.4, 3.1, 1.05, col('tcab', '#2f5a3a'), 0, TRAIN);
  E.box(-2.0, 3.1, -1.15, -.3, 3.25, 1.15, blk, 0, TRAIN);
  G(new THREE.BoxGeometry(.06, .6, .7), basic('#ffd88a'), -.38, 2.35, 0, TRAIN);
  E.box(-2.1, .7, -1.1, 3.6, 1.0, 1.1, red, 0, TRAIN);
  for (const x of [-1.2, .6, 2.4]) for (const z of [-.95, .95]) { const w = G(new THREE.CylinderGeometry(x == .6 ? .7 : .45, x == .6 ? .7 : .45, .12, 22), red, x, x == .6 ? .7 : .45, z, TRAIN); w.rotation.x = PI / 2 }
  G(new THREE.SphereGeometry(.2, 12, 8), basic('#fff3c4'), 3.4, 1.9, 0, TRAIN);
  // Wagen: 2 Personenwagen + Gepaeckwagen (guard's van) hinten
  const car = (x0, len, c, guard) => { const w = new THREE.Group(); w.position.x = x0; TRAIN.add(w);
    E.box(-len / 2, .9, -1.1, len / 2, 2.9, 1.1, col('twag' + c, c), 0, w); E.box(-len / 2 - .1, 2.9, -1.2, len / 2 + .1, 3.1, 1.2, col('troof', '#3a3a44'), 0, w);
    E.box(-len / 2, .6, -1.0, len / 2, .9, 1.0, blk, 0, w);
    for (const x of [-len / 2 + .8, len / 2 - .8]) for (const z of [-.95, .95]) G(new THREE.CylinderGeometry(.42, .42, .12, 20), blk, x, .45, z, w).rotation.x = PI / 2;
    if (!guard) for (let x = -len / 2 + .7; x < len / 2 - .4; x += 1.1) for (const z of [-1.11, 1.11]) G(new THREE.PlaneGeometry(.6, .7), basic('#ffe2a0'), x, 2.0, z, w).rotation.y = z > 0 ? 0 : PI;
    if (guard) { for (const z of [-1.11, 1.11]) G(new THREE.PlaneGeometry(.9, 1.6), col('tvdoor', '#5a3a24'), 0, 1.8, z, w).rotation.y = z > 0 ? 0 : PI;
      G(new THREE.PlaneGeometry(.4, .4), basic('#ffd88a'), -len / 2 + .6, 2.3, 1.115, w); G(new THREE.PlaneGeometry(.4, .4), basic('#ffd88a'), len / 2 - .6, 2.3, 1.115, w) }
    return w };
  car(-5.6, 6, '#7a3a2e'); car(-12.0, 6, '#7a3a2e'); TRAIN.van = car(-18.2, 5.6, '#4a5a7a', true);
  TRAIN.traverse(m => { if (m.isMesh) m.castShadow = true });
})();
// Dampfwolken (HTML) ueber dem Schornstein
function steam(t, p, a = 1) { const q = proj(p); if (!q.vis) return ''; let h = '';
  for (let k = 0; k < 8; k++) { const ph = ((t * .7 + k / 8) % 1), r = 30 + 90 * ph; h += `<div style="position:absolute;left:${q.x - r - 260 * ph}px;top:${q.y - r - 160 * ph}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:radial-gradient(circle,#ffffffcc 0%,#ffffff66 45%,#fff0 70%);opacity:${a * (1 - ph)};z-index:30"></div>` } return h }

// ---------- Gepaeckwagen innen (guard's van) ----------
const GX = -29000, GVAN = grp('GVAN', GX);
let SAFES = [], BAGS = [];
(function () {
  const g = GVAN, wood = E.lam('gvwood', {map: rep(planksHD(), 1, 1)});
  E.box(GX - 6, -.2, -6, GX + 6, 0, 6, wood, 1.5, g);
  E.box(GX - 6, 0, -2.4, GX + 6, 3.2, -2.2, wood, 1.5, g);        // Rueckwand
  E.box(GX - 3.4, 0, -2.4, GX - 3.2, 3.2, 4, wood, 1.5, g);        // linke Wand
  E.box(GX + 3.2, 0, -2.4, GX + 3.4, 3.2, 4, wood, 1.5, g);        // rechte Wand
  for (const x of [-1.6, 1.6]) { G(new THREE.PlaneGeometry(.9, .6), basic('#3a4a7a'), GX + x, 2.1, -2.18, g); E.box(GX + x - .5, 1.75, -2.2, GX + x + .5, 1.8, -2.1, col('gvsill', '#5a3a24'), 0, g) }
  for (const x of [-1.6, 1.6]) for (let k = 0; k < 4; k++) G(new THREE.SphereGeometry(.03, 6, 4), basic('#ffffff'), GX + x - .35 + .23 * k, 2.2 + .1 * Math.sin(k * 2), -2.17, g);
  // Laterne
  G(new THREE.CylinderGeometry(.01, .01, .5, 6), col('gvcord', '#222'), GX, 2.95, -.6, g);
  E.box(GX - .12, 2.4, -.72, GX + .12, 2.7, -.48, col('gvlamp', '#3a3a44'), 0, g);
  G(new THREE.SphereGeometry(.09, 10, 8), basic('#fff0b0'), GX, 2.55, -.6, g);
  // Zwei eiserne Tresore (Deckel klappt nach hinten auf; Inhalt Gold oder Blei)
  for (const x of [-1.1, 1.1]) { const s = new THREE.Group(); s.position.set(GX + x, 0, -1.3); g.add(s);
    E.box(-.55, 0, -.38, .55, .7, .38, col('gviron', '#3c4048'), 0, s);
    E.box(-.6, 0, -.42, .6, .08, .42, col('gviron2', '#2a2e36'), 0, s);
    for (const bx of [-.3, .3]) G(new THREE.BoxGeometry(.08, .12, .02), basic('#d6a636'), bx, .5, .385, s);
    s.lid = new THREE.Group(); s.lid.position.set(0, .7, -.38); s.add(s.lid);
    G(new THREE.BoxGeometry(1.1, .1, .76), col('gviron', '#3c4048'), 0, .05, .38, s.lid);
    s.gold = []; for (let k = 0; k < 8; k++) s.gold.push(goldBar(s, -.36 + (k % 4) * .24, .62, -.12 + Math.floor(k / 4) * .2));
    s.lead = G(new THREE.BoxGeometry(.98, .04, .62), LEADM, 0, .66, 0, s); SAFES.push(s) }
  // Reisetaschen (carpetbags) mit Bleischrot
  for (const [x, z] of [[-2.4, .6], [2.3, .7]]) { const b = new THREE.Group(); b.position.set(GX + x, 0, z); g.add(b);
    const m = G(new THREE.SphereGeometry(.4, 18, 12), col('gvbag', '#8a3a4a'), 0, .32, 0, b); m.scale.set(1.2, .8, .7);
    G(new THREE.TorusGeometry(.18, .03, 8, 16, PI), col('gvhandle', '#3a2418'), 0, .62, 0, b); BAGS.push(b) }
  // Waage (Boulogne)
  const sc = new THREE.Group(); sc.position.set(GX - 2.4, 0, -1.2); g.add(sc); GVAN.scale_ = sc;
  E.box(-.4, 0, -.3, .4, .25, .3, col('gvscale', '#5a6a5a'), 0, sc); G(new THREE.CylinderGeometry(.04, .04, 1.1, 8), col('gvscale', '#5a6a5a'), 0, .8, -.25, sc);
  G(new THREE.CylinderGeometry(.22, .22, .05, 20), basic('#f4f0e0'), 0, 1.3, -.22, sc).rotation.x = PI / 2;
  sc.needle = G(new THREE.BoxGeometry(.02, .18, .02), basic('#c0303a'), 0, 1.38, -.19, sc);
  g.traverse(m => { if (m.isMesh) m.castShadow = false });
})();
function gvanState(o = {}) {
  SAFES.forEach((s, k) => { const op = (o.open || [0, 0])[k]; s.lid.rotation.x = -1.9 * op; const gold = o.gold == null ? 8 : o.gold; s.gold.forEach((b, j) => b.visible = j < gold); s.lead.visible = !!o.lead });
  BAGS.forEach(b => b.visible = o.bags !== false); GVAN.scale_.visible = !!o.scale; if (o.scale) GVAN.scale_.needle.rotation.z = o.needle || 0;
}

// ---------- Zusatzobjekte an der Frachthalle (CG.AP, lokale Koordinaten) ----------
function boxTruck(parent, c = '#e8e8ee') { const g = new THREE.Group(); parent.add(g);   // vorne = +x
  G(new THREE.BoxGeometry(4.6, 2.5, 2.3), col('bt' + c, c), -.6, 1.75, 0, g); G(new THREE.BoxGeometry(1.7, 1.9, 2.2), col('btcab', '#3f6fb5'), 2.55, 1.35, 0, g);
  G(new THREE.BoxGeometry(.06, .8, 1.9), col('btwin', '#7f9cc4'), 3.42, 1.85, 0, g);
  for (const [x, z] of [[2.5, 1.1], [2.5, -1.1], [-1.8, 1.1], [-1.8, -1.1], [-.6, 1.1], [-.6, -1.1]]) G(new THREE.CylinderGeometry(.44, .44, .3, 16), col('tyre', '#1c1c22'), x, .44, z, g).rotation.x = PI / 2;
  for (const z of [-.7, .7]) G(new THREE.BoxGeometry(.05, .2, .3), basic('#fff6c8'), 3.42, .9, z, g);
  g.traverse(m => { if (m.isMesh) m.castShadow = true }); return g }
function forklift(parent) { const g = new THREE.Group(); parent.add(g);            // Gabel = +x
  G(new THREE.BoxGeometry(1.6, .9, 1.1), col('fork', '#f2c94c'), 0, .75, 0, g);
  for (const z of [-.45, .45]) G(new THREE.BoxGeometry(.06, 1.6, .06), col('forkdk', '#2a2e36'), -.5, 1.9, z, g);
  E.box(-.53, 2.65, -.5, .3, 2.72, .5, col('forkdk', '#2a2e36'), 0, g);
  E.box(.85, 0, -.55, .95, 2.2, .55, col('forkdk', '#2a2e36'), 0, g);
  g.fork = new THREE.Group(); g.add(g.fork); for (const z of [-.3, .3]) E.box(.95, 0, z - .06, 2.0, .06, z + .06, col('forkdk', '#2a2e36'), 0, g.fork);
  for (const [x, z] of [[.5, .58], [.5, -.58], [-.5, .58], [-.5, -.58]]) G(new THREE.CylinderGeometry(.3, .3, .2, 14), col('tyre', '#1c1c22'), x, .3, z, g).rotation.x = PI / 2;
  g.traverse(m => { if (m.isMesh) m.castShadow = true }); return g }
function container(parent) { const g = new THREE.Group(); parent.add(g);
  E.box(-.8, 0, -.7, .8, 1.5, .7, col('cont', '#a8b0bc'), 0, g); E.box(-.82, 1.3, -.72, .82, 1.5, .72, col('contdk', '#7a8290'), 0, g);
  G(new THREE.PlaneGeometry(1.1, .3), signMat('SECURE', '#241726', '#ffd166', 480, 130, 80), 0, .9, .705, g);
  g.traverse(m => { if (m.isMesh) m.castShadow = true }); return g }
function pickup(parent, c = '#2a2e36') { const g = new THREE.Group(); parent.add(g);   // vorne = +x
  G(new THREE.BoxGeometry(4.4, .6, 1.9), col('pu' + c, c), 0, .7, 0, g); G(new THREE.BoxGeometry(1.8, .7, 1.8), col('pu' + c, c), .8, 1.35, 0, g);
  G(new THREE.BoxGeometry(1.7, .5, 1.82), col('puwin', '#7f9cc4'), .8, 1.4, 0, g).scale.set(.95, .9, 1.002);
  E.box(-2.2, .95, -.95, -.2, 1.35, -.85, col('pu' + c, c), 0, g); E.box(-2.2, .95, .85, -.2, 1.35, .95, col('pu' + c, c), 0, g); E.box(-2.25, .95, -.95, -2.15, 1.35, .95, col('pu' + c, c), 0, g);
  for (const [x, z] of [[1.4, .95], [1.4, -.95], [-1.4, .95], [-1.4, -.95]]) G(new THREE.CylinderGeometry(.38, .38, .26, 16), col('tyre', '#1c1c22'), x, .38, z, g).rotation.x = PI / 2;
  g.load = []; for (let k = 0; k < 6; k++) g.load.push(G(new THREE.BoxGeometry(.5, .32, .45), col('goldbox', '#8a6a4a'), -1.8 + (k % 3) * .6, 1.16, -.3 + Math.floor(k / 3) * .6, g));
  g.traverse(m => { if (m.isMesh) m.castShadow = true }); return g }
const BTRUCK = boxTruck(CG.AP), FORK = forklift(CG.AP), CONT = container(CG.AP), PICK = pickup(CG.AP, '#3a4a5a');
const FCARS = [car(CG.AP, '#2a2e3a', {blue: true}), car(CG.AP, '#2a2e3a', {blue: true})];
const GBOXES = []; for (let k = 0; k < 8; k++) GBOXES.push(G(new THREE.BoxGeometry(.5, .32, .45), col('goldbox', '#8a6a4a'), 2.2 + (k % 4) * .55, .16 + Math.floor(k / 4) * .33, -7.5, CG.AP));
FCARS.forEach(c => { c.traverse(m => { if (m.isMesh) m.castShadow = true }); const tx = G(new THREE.PlaneGeometry(2.0, .32), signMat('POLÍCIA FEDERAL', '#2a2e3a', '#fff', 900, 140, 74), -.25, .7, .905, c) });
const CSIGNS = {};
function cargoState(t, o = {}) {
  if (o.sign) { if (!CSIGNS[o.sign]) CSIGNS[o.sign] = signTex(o.sign, '#1f3a6e', '#fff', 1024, 192, o.sign.length > 14 ? 76 : 104); CG.SIGN.material.map = CSIGNS[o.sign]; CG.SIGN.material.needsUpdate = true }
  const put = (obj, p) => { obj.visible = !!p; if (p) { obj.position.set(p[0], p[3] || 0, p[1]); obj.rotation.y = p[2] || 0 } };
  put(BTRUCK, o.truck); put(FORK, o.fork); put(CONT, o.cont); put(PICK, o.pick); CG.JET.visible = o.jet !== false;
  if (o.forkUp != null) FORK.fork.position.y = o.forkUp;
  FCARS.forEach((c, k) => { put(c, o.cars ? o.cars[k] : null); blueBlink(c, t + k * .13) });
  PICK.load.forEach((b, k) => b.visible = k < (o.pload || 0)); GBOXES.forEach((b, k) => b.visible = k < (o.gboxes || 0));
  CG.VAN.visible = !!o.van; if (o.van) { CG.VAN.position.set(o.van[0], 0, o.van[1]); CG.VAN.rotation.y = o.van[2] || 0 }
}
// ---------- Brink's-Mat Tresor: Goldbarren statt Geldkisten (CG.IN, lokal um IX 400) ----------
const BMBARS = []; [[3.0, -9.3], [4.4, -9.3], [3.0, -8.2], [4.4, -8.2]].forEach(([x, z]) => BMBARS.push(...barPile(CG.IN, 400 + x, z, 5, 4, 4)));
CG.IN.traverse(m => { if (m.isMesh) m.castShadow = false });
function bmState(o = {}) { CG.MONEY.forEach(b => b.visible = false); CG.JEWEL.forEach(b => b.visible = !!o.jewel); CG.vaultDoor(o.door || 0);
  const n = o.bars == null ? BMBARS.length : Math.round(o.bars * BMBARS.length); BMBARS.forEach((b, k) => b.visible = k < n) }
// ---------- Schmelztiegel in der Werkstatt (TL.WS, lokal um WX -300) ----------
const CRUC = new THREE.Group(); CRUC.position.set(-300 - 2.4, 0, -2.2); TL.WS.add(CRUC);
G(new THREE.CylinderGeometry(.55, .65, .9, 20), col('furn', '#4a4a52'), 0, .45, 0, CRUC);
G(new THREE.CylinderGeometry(.34, .26, .45, 20), col('cruc', '#2a2a30'), 0, 1.1, 0, CRUC);
CRUC.melt = G(new THREE.CircleGeometry(.3, 20), basic('#ffb020'), 0, 1.32, 0, CRUC); CRUC.melt.rotation.x = -PI / 2;
const COPPER = []; for (let k = 0; k < 5; k++) COPPER.push(G(new THREE.CylinderGeometry(.07, .07, .02, 16), basic('#c87a3a'), -300 + 1.0 - k * .17, 1.02, -1.6, TL.WS));
const NEWBARS = []; for (let k = 0; k < 6; k++) NEWBARS.push(goldBar(TL.WS, -300 - .7 + (k % 3) * .3, .98, -1.75 + Math.floor(k / 3) * .17));
function wsState(o = {}) { TL.CHUNKS.forEach(c => c.visible = !!o.chunks); TL.CASH.forEach(c => c.visible = !!o.cash); CRUC.visible = o.cruc !== false; COPPER.forEach(c => c.visible = !!o.copper); NEWBARS.forEach((b, k) => b.visible = k < (o.newbars || 0)) }
