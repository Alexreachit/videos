// ===================== portierte Sets (automatisch aus port.py) =====================
function grp2(name, ox) { const g = new THREE.Group(); g.position.x = ox; E.root.add(g); SETS[name] = g; g.userData.x0 = ox; return g }
const TL = (function () {
  const OFFS = {PAL: -20000, EX: -21000, WS: -22000};
  const grp = n => grp2('TL_' + n, OFFS[n]);
  const col = (k, c) => E.lam('TL_' + k, {color: c});
// ---------- Gold-Toilette (Gruppe, Ursprung = Boden unter der Schuessel) ----------
const MATCAP = ctex(256, 256, (c, w) => { const g = c.createRadialGradient(95, 80, 6, 128, 128, 128); g.addColorStop(0, '#fffbe0'); g.addColorStop(.18, '#ffe07a'); g.addColorStop(.55, '#f5b82a'); g.addColorStop(.85, '#c98a14'); g.addColorStop(1, '#8a5a0a'); c.fillStyle = '#8a5a0a'; c.fillRect(0, 0, w, w); c.fillStyle = g; c.beginPath(); c.arc(128, 128, 128, 0, 7); c.fill() });
const GOLD = new THREE.MeshMatcapMaterial({matcap: MATCAP, fog: false}), GOLDDK = new THREE.MeshMatcapMaterial({matcap: MATCAP, color: '#e8b040', fog: false});
function toilet(parent) {
  const g = new THREE.Group(); parent.add(g);
  G(new THREE.CylinderGeometry(.13, .19, .3, 28), GOLD, 0, .15, .02, g);                       // Fuss
  const bowl = G(new THREE.CylinderGeometry(.22, .15, .16, 32), GOLD, 0, .34, .04, g); bowl.scale.z = 1.3;  // Schuessel
  const seat = G(new THREE.TorusGeometry(.18, .04, 14, 36), GOLDDK, 0, .44, .05, g); seat.rotation.x = PI / 2; seat.scale.y = 1.3;
  const inner = G(new THREE.CircleGeometry(.15, 28), col('water', '#9fd6f0'), 0, .43, .05, g); inner.rotation.x = -PI / 2; inner.scale.y = 1.25;
  const lid = G(new THREE.BoxGeometry(.4, .5, .03), GOLD, 0, .7, -.22, g); lid.rotation.x = -.12;     // offener Deckel
  G(new THREE.BoxGeometry(.5, .44, .2), GOLD, 0, .74, -.36, g);                                   // Spuelkasten
  G(new THREE.BoxGeometry(.54, .05, .24), GOLDDK, 0, .985, -.36, g);
  G(new THREE.BoxGeometry(.08, .03, .04), GOLDDK, -.17, .9, -.25, g);                            // Spuelhebel
  g.traverse(m => { if (m.isMesh) m.castShadow = true });
  return g;
}

// ===================== Set PAL: Palastzimmer =====================
const PAL = grp('PAL'), IX = 300;
let TOI, PLINTH, PIPE, HOLE, WIN, WSHARDS = [];
(function () {
  const marble = ctex(512, 512, (c, w) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? '#f3ede2' : '#2f3a4a'; c.fillRect(x * 128, y * 128, 128, 128) }
    c.strokeStyle = '#ffffff22'; c.lineWidth = 3; for (let k = 0; k < 9; k++) { c.beginPath(); c.moveTo(MG.rnd(k) * w, 0); c.bezierCurveTo(MG.rnd(k + 1) * w, w * .3, MG.rnd(k + 2) * w, w * .6, MG.rnd(k + 3) * w, w); c.stroke() } });
  E.box(IX - 14, -.2, -14, IX + 14, 0, 14, E.lam('TL_marble', {map: rep(marble, 7, 7)}), 0, PAL);
  const damask = ctex(256, 256, (c, w) => { c.fillStyle = '#9c2a35'; c.fillRect(0, 0, w, w); c.fillStyle = '#b8424c';
    for (const [x, y] of [[64, 64], [192, 192], [192, 64], [64, 192]]) { c.beginPath(); c.ellipse(x, y, 26, 44, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(x, y, 44, 14, 0, 0, 7); c.fill() } });
  const wall = E.lam('TL_damask', {map: rep(damask, 8, 4)}), trim = col('trim', '#e9d9b0'), gtrim = col('gtrim', '#d6a636');
  E.box(IX - 14, 0, -6.2, IX + 14, 7, -5.8, wall, 0, PAL);
  E.box(IX - 4.6, 0, -14, IX - 4.2, 7, 14, wall, 0, PAL);
  E.box(IX + 4.2, 0, -14, IX + 4.6, 7, 14, wall, 0, PAL);
  E.box(IX - 14, 0, -5.85, IX + 14, .5, -5.6, trim, 0, PAL);                    // Sockelleiste
  E.box(IX - 14, 6.4, -5.9, IX + 14, 7, -5.4, trim, 0, PAL);                    // Gesims
  for (const x of [-3.4, 3.4]) { E.box(IX + x - .32, 0, -5.8, IX + x + .32, 7, -5.45, trim, 0, PAL); E.box(IX + x - .4, 5.9, -5.8, IX + x + .4, 6.2, -5.4, gtrim, 0, PAL) }
  // Fenster (hinten links) mit Sprossen
  WIN = new THREE.Group(); WIN.position.set(IX - 1.9, 2.6, -5.78); PAL.add(WIN);
  G(new THREE.BoxGeometry(1.5, 2.4, .08), trim, 0, 0, -.02, WIN);
  const pane = G(new THREE.PlaneGeometry(1.3, 2.2), basic('#3a5a9a'), 0, 0, .03, WIN); WIN.pane = pane;
  const glass = G(new THREE.PlaneGeometry(1.3, 2.2), new THREE.MeshBasicMaterial({color: '#cfe8ff', transparent: true, opacity: .35, depthWrite: false, fog: false}), 0, 0, .06, WIN); glass.layers.set(C3.NOINK); WIN.glass = glass;
  WIN.bars = [G(new THREE.BoxGeometry(.06, 2.2, .06), trim, 0, 0, .07, WIN), G(new THREE.BoxGeometry(1.3, .06, .06), trim, 0, .3, .07, WIN), G(new THREE.BoxGeometry(1.3, .06, .06), trim, 0, -.5, .07, WIN)];
  for (let k = 0; k < 14; k++) { const r = MG.rnd(k * 5.1 + 2); const s = new THREE.Mesh(new THREE.PlaneGeometry(.14 + .12 * r, .1 + .1 * MG.rnd(k + 9)), new THREE.MeshBasicMaterial({color: '#dff2ff', transparent: true, opacity: .8, side: THREE.DoubleSide, fog: false}));
    s.layers.set(C3.NOINK); s.userData = {x: (r - .5) * 1.1, y: (MG.rnd(k * 3.3) - .5) * 1.8, a: r * 9}; WIN.add(s); WSHARDS.push(s) }
  // Gemaelde rechts
  const pt = ctex(320, 400, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fa6d6'); g.addColorStop(1, '#f0d8a8'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3a2a2a'; c.beginPath(); c.arc(w / 2, h * .42, 70, 0, 7); c.fill(); c.fillRect(w / 2 - 90, h * .55, 180, h * .45); c.fillStyle = '#f2d7b8'; c.beginPath(); c.arc(w / 2, h * .4, 52, 0, 7); c.fill();
    c.strokeStyle = '#c9a23c'; c.lineWidth = 26; c.strokeRect(0, 0, w, h) });
  G(new THREE.PlaneGeometry(1.3, 1.65), E.lam('TL_portrait', {map: pt}), IX + 1.9, 3.3, -5.76, PAL);
  // Kronleuchter
  G(new THREE.CylinderGeometry(.02, .02, 1.2, 6), gtrim, IX, 6.4, -2, PAL);
  G(new THREE.TorusGeometry(.5, .05, 8, 24), gtrim, IX, 5.8, -2, PAL).rotation.x = PI / 2;
  for (let k = 0; k < 6; k++) G(new THREE.SphereGeometry(.07, 10, 8), basic('#fff0c0'), IX + .5 * Math.cos(k), 5.9, -2 + .5 * Math.sin(k), PAL);
  // Podest + Toilette
  PLINTH = new THREE.Group(); PLINTH.position.set(IX, 0, -2); PAL.add(PLINTH);
  G(new THREE.BoxGeometry(1.3, .18, 1.3), col('plinth', '#e8e0d0'), 0, .09, 0, PLINTH);
  TOI = toilet(PLINTH); TOI.position.y = .18;
  PIPE = G(new THREE.CylinderGeometry(.05, .05, .25, 12), col('pipe', '#8a8a92'), IX, .3, -2.35, PAL);
  HOLE = G(new THREE.CircleGeometry(.55, 24), col('hole', '#3a3036'), IX, .185, -2, PAL); HOLE.rotation.x = -PI / 2;
  // Absperrung
})();

// ===================== Set EX: Palast aussen + Tor (Nacht) =====================
const EX = grp('EX');
let GATEL, GATER;
(function () {
  E.box(-160, -.3, -160, 160, -.05, 160, E.lam('TL_grass', {map: rep(grassHD(), 50, 50)}), 0, EX);
  E.box(-3, -.2, -60, 3, 0, 80, E.lam('TL_gravel', {map: rep(cobbleHD(), 3, 60)}), 0, EX);
  // Palast: Mittelbau + Fluegel
  const fac = facadeHD('blen', 40, 16, {wall: '#dcc89a', shutter: '#6a5a3a', door: false});
  const plain = col('blenwall', '#d2bd8c');
  const mb = new THREE.Mesh(new THREE.BoxGeometry(40, 16, 20), [plain, plain, plain, plain, E.lam('TL_blenfac', {map: fac}), plain]);
  mb.position.set(0, 8, -48); mb.castShadow = mb.receiveShadow = true; EX.add(mb);
  E.box(-21, 16, -59, 21, 17, -37.4, col('blencorn', '#bfa878'), 0, EX);
  for (const x of [-30, 30]) { const w = new THREE.Mesh(new THREE.BoxGeometry(16, 12, 18), [plain, plain, plain, plain, E.lam('TL_blenfac2', {map: facadeHD('blen2', 16, 12, {wall: '#dcc89a', shutter: '#6a5a3a', door: false})}), plain]); w.position.set(x, 6, -44); EX.add(w) }
  // Portikus mit Saeulen + Giebel
  for (let k = 0; k < 6; k++) G(new THREE.CylinderGeometry(.55, .6, 12, 18), col('column', '#e6d6aa'), -6.25 + k * 2.5, 6, -37.2, EX);
  const ped = new THREE.Shape(); ped.moveTo(-8, 0); ped.lineTo(8, 0); ped.lineTo(0, 4); ped.closePath();
  G(new THREE.ExtrudeGeometry(ped, {depth: 1.2, bevelEnabled: false}), col('pediment', '#e0cc9c'), 0, 12, -38, EX);
  G(new THREE.PlaneGeometry(1.6, 2.4), basic('#ffd88a'), 0, 1.2, -37.95, EX);   // erleuchtete Tuer
  // Torpfeiler + Zaun bei z=10
  const st = E.lam('TL_pier', {map: rep(stoneHD(), 1, 2)});
  for (const x of [-3.6, 3.6]) { E.box(x - .6, 0, 9.4, x + .6, 3.6, 10.6, st, 0, EX); G(new THREE.SphereGeometry(.5, 16, 10), col('ball', '#cdbd9c'), x, 4.1, 10, EX) }
  const fence = col('fence', '#2a2e3a');
  for (const s of [-1, 1]) { E.box(s * 4.2, 1.7, 9.95, s * 60, 1.8, 10.05, fence, 0, EX); for (let x = 4.6; x < 60; x += .5) E.box(s * x - .03, 0, 9.97, s * x + .03, 1.9, 10.03, fence, 0, EX) }
  // Torfluegel aus Holz (Scharnier an den Pfeilern)
  const wood = E.lam('TL_gatewood', {map: rep(planksHD(), 1, 1)});
  GATEL = new THREE.Group(); GATEL.position.set(-3, 0, 10); EX.add(GATEL);
  GATER = new THREE.Group(); GATER.position.set(3, 0, 10); EX.add(GATER);
  G(new THREE.BoxGeometry(3, 2.6, .14), wood, 1.5, 1.4, 0, GATEL);
  G(new THREE.BoxGeometry(3, 2.6, .14), wood, -1.5, 1.4, 0, GATER);
  for (const [g, s] of [[GATEL, 1], [GATER, -1]]) { G(new THREE.BoxGeometry(3, .16, .2), col('gatebar', '#5a3a24'), s * 1.5, 2.3, 0, g); G(new THREE.BoxGeometry(3, .16, .2), col('gatebar', '#5a3a24'), s * 1.5, .6, 0, g) }
  // Baeume + Laternen
  for (const [x, z] of [[-14, 20], [12, 24], [-22, -4], [20, -2], [-34, 14], [30, 16], [-10, -20], [12, -24]]) {
    G(new THREE.CylinderGeometry(.3, .4, 3.2, 12), col('bark', '#6a4a34'), x, 1.6, z, EX);
    for (const [dx, dy, r] of [[0, 4, 2], [1, 3.4, 1.4], [-1, 3.3, 1.4]]) G(new THREE.SphereGeometry(r, 24, 14), col('leaf', '#4f8f4a'), x + dx, dy, z, EX);
  }
  for (const x of [-3.6, 3.6]) G(new THREE.SphereGeometry(.25, 14, 10), basic('#ffe2a0'), x, 4.75, 10, EX);
})();
// Autos
function car(color) {
  const g = new THREE.Group(); EX.add(g);
  const m = col('car' + color, color), dk = col('tyre', '#1c1c22');
  G(new THREE.BoxGeometry(1.8, .55, 4.2), m, 0, .62, 0, g);
  G(new THREE.BoxGeometry(1.6, .5, 2.0), m, 0, 1.13, .35, g);
  G(new THREE.BoxGeometry(1.5, .38, 1.9), col('carglass', '#4a6a9a'), 0, 1.16, .35, g);
  for (const [x, z] of [[-.9, 1.35], [.9, 1.35], [-.9, -1.35], [.9, -1.35]]) G(new THREE.CylinderGeometry(.34, .34, .25, 18), dk, x, .34, z, g).rotation.z = PI / 2;
  for (const x of [-.6, .6]) G(new THREE.BoxGeometry(.32, .16, .05), basic('#fff6c8'), x, .72, -2.11, g);   // Scheinwerfer (vorne = -z)
  for (const x of [-.65, .65]) G(new THREE.BoxGeometry(.3, .14, .05), basic('#ff3a3a'), x, .74, 2.11, g);
  g.traverse(k => { if (k.isMesh) k.castShadow = true });
  return g;
}
const CAR1 = car('#2f4f8f'), CAR2 = car('#e8e8ee');
const CTOI = toilet(CAR2); CTOI.position.set(0, .9, 1.25); CTOI.rotation.set(-.5, PI, .3); CTOI.scale.setScalar(.9);  // Beute im Kofferraum

// ===================== Set WS: Werkstatt (Gold zerhackt) =====================
const WS = grp('WS'), WX = -300;
const CHUNKS = [], CASH = [];
(function () {
  E.box(WX - 12, -.2, -12, WX + 12, 0, 12, E.lam('TL_wsfloor', {map: rep(planksHD(), 4, 4)}), 0, WS);
  const brick = E.lam('TL_brick', {map: rep(stoneHD(), 3, 2)});
  E.box(WX - 12, 0, -5.6, WX + 12, 5, -5, brick, 0, WS);
  E.box(WX - 4.4, 0, -12, WX - 3.8, 5, 12, brick, 0, WS);
  E.box(WX - 1.4, 0, -2.6, WX + 1.4, .9, -1.4, col('bench', '#6a4a34'), 0, WS);
  E.box(WX - 1.5, .9, -2.7, WX + 1.5, 1.0, -1.3, col('benchtop', '#4a3426'), 0, WS);
  G(new THREE.CylinderGeometry(.04, .04, 2.2, 6), col('lampcord', '#222'), WX, 3.9, -2, WS);
  G(new THREE.ConeGeometry(.35, .3, 20, 1, true), col('lampshade', '#3f7a5a'), WX, 2.75, -2, WS);
  G(new THREE.SphereGeometry(.12, 12, 8), basic('#fff0b0'), WX, 2.62, -2, WS);
  for (let k = 0; k < 18; k++) { const r = MG.rnd(k * 2.7 + 4), q = MG.rnd(k * 4.1 + 1);
    const c = G(new THREE.BoxGeometry(.1 + .08 * r, .06 + .05 * q, .09 + .06 * q), basic(k % 3 ? '#ffc93a' : '#ffdf6a'), WX - .7 + 1.0 * r, 1.04, -2.3 + .7 * q, WS); c.rotation.y = r * 6; c.userData.k = k; CHUNKS.push(c) }
  const ct = ctex(256, 128, (c, w, h) => { c.fillStyle = '#5c9a5a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2f5a30'; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#2f5a30'; c.font = '900 70px IB,Arial'; c.textAlign = 'center'; c.fillText('£', w / 2, 92) });
  for (let k = 0; k < 8; k++) { const b = G(new THREE.BoxGeometry(.34, .09, .18), E.lam('TL_cash', {map: ct}), WX + .95, 1.05 + k * .09, -1.9, WS); CASH.push(b) }
})();

  return {toilet, PAL, TOI, PLINTH, PIPE, HOLE, WIN, WSHARDS, EX, GATEL, GATER, CAR1, CAR2, CTOI, WS, CHUNKS, CASH};
})();

const CN = (function () {
  const OFFS = {EX: -23000, IN: -24000, PO: -25000};
  const grp = n => grp2('CN_' + n, OFFS[n]);
  const col = (k, c) => E.lam('CN_' + k, {color: c});
// ---------- Muenze (Textur: Ahornblatt + Schrift) ----------
const leafPath = (c, s) => { c.beginPath(); const P = [[0,-1],[.13,-.62],[.32,-.72],[.28,-.38],[.62,-.52],[.55,-.28],[.82,-.2],[.5,.05],[.58,.2],[.18,.12],[.1,.35],[.04,.35],[.04,.62],[-.04,.62],[-.04,.35],[-.1,.35],[-.18,.12],[-.58,.2],[-.5,.05],[-.82,-.2],[-.55,-.28],[-.62,-.52],[-.28,-.38],[-.32,-.72],[-.13,-.62]];
  P.forEach(([x, y], k) => k ? c.lineTo(x * s, y * s) : c.moveTo(x * s, y * s)); c.closePath() };
const COINTEX = ctex(1024, 1024, (c, w) => {
  const g = c.createRadialGradient(400, 380, 40, 512, 512, 520); g.addColorStop(0, '#fff3b0'); g.addColorStop(.45, '#f5c842'); g.addColorStop(1, '#c98f1c');
  c.fillStyle = g; c.fillRect(0, 0, w, w);
  c.strokeStyle = '#a8741a'; c.lineWidth = 26; c.beginPath(); c.arc(512, 512, 470, 0, 7); c.stroke();
  c.lineWidth = 6; c.beginPath(); c.arc(512, 512, 420, 0, 7); c.stroke();
  c.save(); c.translate(512, 470); c.fillStyle = '#e0a82a'; leafPath(c, 300); c.fill(); c.strokeStyle = '#9a6a14'; c.lineWidth = 12; c.stroke(); c.restore();
  c.fillStyle = '#9a6a14'; c.font = '900 64px IB,Arial'; c.textAlign = 'center'; c.fillText('CANADA', 512, 200); c.fillText('1 000 000 $', 512, 880);
  c.fillStyle = '#ffffff88'; c.beginPath(); c.ellipse(360, 300, 120, 50, -.6, 0, 7); c.fill();
});
const COINMAT = [new THREE.MeshBasicMaterial({color: '#d9a631', fog: false}), new THREE.MeshBasicMaterial({map: COINTEX, fog: false}), new THREE.MeshBasicMaterial({map: COINTEX, fog: false})];
const COINGEO = new THREE.CylinderGeometry(.265, .265, .03, 64);
function coin(parent) { const m = new THREE.Mesh(COINGEO, COINMAT); m.castShadow = true; parent.add(m); return m }

// ===================== Set EX: Museum aussen + Hochbahn (Nacht) =====================
const EX = grp('EX');
(function () {
  E.box(-120, -.3, -120, 120, -.05, 120, E.lam('CN_grass', {map: rep(grassHD(), 40, 40)}), 0, EX);
  E.box(-60, -.2, -3, 60, 0, 14, E.lam('CN_cob', {map: rep(cobbleHD(), 30, 8)}), 0, EX);
  // Museum (Stein, Fenster)
  const fac = facadeHD('bode', 34, 15, {wall: '#d8c8a8', shutter: '#4a5a7a', door: false});
  const plain = col('bodewall', '#cdbd9c');
  const mb = new THREE.Mesh(new THREE.BoxGeometry(34, 15, 26), [plain, plain, plain, plain, E.lam('CN_bodefac', {map: fac}), plain]);
  mb.position.set(-2, 7.5, -23); mb.castShadow = mb.receiveShadow = true; EX.add(mb);
  E.box(-19.5, 15, -36.5, 15.5, 15.8, -9.6, col('cornice', '#b8a888'), 0, EX);
  // Kuppel
  G(new THREE.CylinderGeometry(4.6, 4.6, 3, 32), col('drum', '#cdbd9c'), -12, 17.3, -16, EX);
  G(new THREE.SphereGeometry(4.6, 40, 20, 0, PI * 2, 0, PI / 2), col('dome', '#6fae9c'), -12, 18.8, -16, EX);
  G(new THREE.CylinderGeometry(.5, .7, 1.6, 16), col('lantern', '#6fae9c'), -12, 24, -16, EX);
  // Einstiegsfenster (warm, offen) bei x=0
  G(new THREE.PlaneGeometry(1.6, 2.2), basic('#ffd88a'), 0, 9.1, -9.97, EX);
  E.box(-1, 7.9, -10.1, 1, 8.05, -9.75, col('sill', '#9a8a70'), 0, EX);
  E.box(-1, 10.2, -10.1, 1, 10.4, -9.8, col('sill', '#9a8a70'), 0, EX);
  // Hochbahn-Viadukt (Deck y=6, z -9..-4.5)
  const st = E.lam('CN_vstone', {map: rep(stoneHD(), 1, 1)});
  E.box(-60, 5.2, -9, 60, 6, -4.5, st, 2, EX);
  for (let x = -54; x <= 54; x += 7) E.box(x - .7, 0, -9, x + .7, 5.2, -4.5, st, 2, EX);
  const rail = col('rail', '#7a8088'), slp = col('sleeper', '#6a4a34');
  for (const z of [-7.4, -6.1]) E.box(-60, 6.1, z - .05, 60, 6.22, z + .05, rail, 0, EX);
  for (let x = -58; x <= 58; x += .9) E.box(x - .12, 6, -7.9, x + .12, 6.1, -5.6, slp, 0, EX);
  E.box(-60, 6, -4.7, 60, 6.3, -4.55, col('parapet', '#8a8a92'), 0, EX);
  // Leiter vom Deck zum Fenster
  const lad = new THREE.Group(); lad.position.set(0, 6.05, -8.6); lad.rotation.x = -Math.atan2(1.4, 2.1); EX.add(lad);
  const wood = col('ladder', '#b07a44');
  for (const x of [-.32, .32]) G(new THREE.BoxGeometry(.08, 2.6, .08), wood, x, 1.3, 0, lad);
  for (let y = .25; y < 2.6; y += .32) G(new THREE.BoxGeometry(.64, .05, .06), wood, 0, y, 0, lad);
  // Laternen
  for (const x of [-14, 8, 26]) { G(new THREE.CylinderGeometry(.08, .1, 4.5, 10), col('post', '#2a2e3a'), x, 2.25, 4, EX); G(new THREE.SphereGeometry(.32, 16, 10), basic('#ffe2a0'), x, 4.7, 4, EX) }
  // Park + Fluchtauto
  for (const [x, z] of [[24, -18], [31, -14], [38, -20], [28, -26], [44, -12], [20, 18], [-30, 20]]) {
    G(new THREE.CylinderGeometry(.3, .4, 3.2, 12), col('bark', '#6a4a34'), x, 1.6, z, EX);
    for (const [dx, dy, r] of [[0, 4, 2], [1, 3.4, 1.4], [-1, 3.3, 1.4]]) G(new THREE.SphereGeometry(r, 24, 14), col('leaf', '#4f8f4a'), x + dx, dy, z, EX);
  }
})();
// Schubkarre (Gruppe, Muenze liegt drin)
const BAR = new THREE.Group(); EX.add(BAR);
(function () {
  const m = col('barrow', '#3f7fc0'), dk = col('barrowdk', '#2a2e3a');
  G(new THREE.BoxGeometry(.95, .32, .62), m, 0, .55, 0, BAR);
  G(new THREE.CylinderGeometry(.2, .2, .1, 20), dk, .55, .22, 0, BAR).rotation.x = PI / 2;
  for (const z of [-.25, .25]) { const h = G(new THREE.BoxGeometry(1.5, .05, .05), col('handle', '#a0703a'), -.35, .5, z, BAR); h.rotation.z = .22 }
  for (const z of [-.22, .22]) G(new THREE.BoxGeometry(.05, .4, .05), dk, -.25, .2, z, BAR);
  const c = coin(BAR); c.position.set(0, .74, 0); c.rotation.z = .12;
})();

// ===================== Set IN: Museumssaal =====================
const IN = grp('IN'), IX = 300;
let CASE, GLASS, SHARDS = [], HCOIN;
(function () {
  E.box(IX - 14, -.2, -14, IX + 14, 0, 14, E.lam('CN_parq', {map: rep(planksHD(), 4, 4)}), 0, IN);
  const wall = col('hallwall', '#b9a88e'), pil = E.lam('CN_pil', {map: rep(stoneHD(), 1, 2)});
  E.box(IX - 14, 0, -8.6, IX + 14, 9, -8, wall, 0, IN);
  E.box(IX - 7, 0, -14, IX - 6.4, 9, 14, wall, 0, IN);
  E.box(IX + 6.4, 0, -14, IX + 7, 9, 14, wall, 0, IN);
  for (const x of [-4.5, -1.5, 1.5, 4.5]) E.box(IX + x - .35, 0, -8.1, IX + x + .35, 9, -7.7, pil, 1, IN);
  E.box(IX - 14, 8.4, -8.2, IX + 14, 9, -7.4, col('cornin', '#a8987e'), 0, IN);
  // Gemaelde an den Waenden
  const pt = (seed, a, b) => ctex(320, 240, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#3a5a3a'; c.beginPath(); c.moveTo(0, h * .7); c.quadraticCurveTo(w * .3, h * (.45 + seed * .05), w * .6, h * .65); c.quadraticCurveTo(w * .8, h * .55, w, h * .7); c.lineTo(w, h); c.lineTo(0, h); c.fill(); c.strokeStyle = '#c9a23c'; c.lineWidth = 22; c.strokeRect(0, 0, w, h) });
  [[-3, '#7fa6d6', '#f0d8a8'], [3, '#d6906a', '#f6e0b0']].forEach(([x, a, b], k) => G(new THREE.PlaneGeometry(1.8, 1.35), E.lam('CN_ptg' + k, {map: pt(k, a, b)}), IX + x, 3.6, -7.66, IN));
  // Vitrine
  CASE = new THREE.Group(); CASE.position.set(IX, 0, -2); IN.add(CASE);
  G(new THREE.BoxGeometry(1.0, 1.1, 1.0), col('plinth', '#3a3f55'), 0, .55, 0, CASE);
  G(new THREE.BoxGeometry(1.06, .08, 1.06), col('plinthtop', '#c9a23c'), 0, 1.12, 0, CASE);
  G(new THREE.BoxGeometry(.3, .12, .14), col('stand', '#2a2e3a'), 0, 1.2, 0, CASE);
  HCOIN = coin(CASE); HCOIN.position.set(0, 1.53, 0); HCOIN.rotation.x = PI / 2;
  GLASS = new THREE.Mesh(new THREE.BoxGeometry(.96, .9, .96), new THREE.MeshBasicMaterial({color: '#cfeaff', transparent: true, opacity: .16, depthWrite: false, fog: false}));
  GLASS.position.set(0, 1.62, 0); GLASS.layers.set(C3.NOINK); CASE.add(GLASS);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(.96, .9, .96)), new THREE.LineBasicMaterial({color: '#e8f6ff'})); edge.position.copy(GLASS.position); CASE.add(edge); GLASS.edge = edge;
  for (let k = 0; k < 14; k++) { const r = MG.rnd(k * 7.3 + 1); const s = new THREE.Mesh(new THREE.PlaneGeometry(.12 + .1 * r, .08 + .08 * MG.rnd(k + 3)), new THREE.MeshBasicMaterial({color: '#dff2ff', transparent: true, opacity: .7, side: THREE.DoubleSide, fog: false}));
    s.layers.set(C3.NOINK); s.userData = {a: k / 14 * PI * 2, r: .3 + .25 * r, h: 1.3 + .5 * MG.rnd(k * 2.1)}; CASE.add(s); SHARDS.push(s) }
  // Absperrung
  for (const [x, z] of [[-1.2, 1.1], [1.2, 1.1]]) { G(new THREE.CylinderGeometry(.05, .05, 1, 10), col('brass', '#c9a23c'), IX + x, .5, -2 + z, IN); G(new THREE.CylinderGeometry(.16, .18, .06, 16), col('brass', '#c9a23c'), IX + x, .03, -2 + z, IN) }
  E.box(IX - 1.2, .86, -.95, IX + 1.2, .92, -.85, col('rope', '#a02a3a'), 0, IN);
})();

// ===================== Set PO: Polizei / Labor =====================
const PO = grp('PO'), PX = -300;
(function () {
  E.box(PX - 12, -.2, -12, PX + 12, 0, 12, col('pofloor', '#8a8e9a'), 0, PO);
  E.box(PX - 12, 0, -6.6, PX + 12, 6, -6, col('powall', '#9fb6c8'), 0, PO);
  E.box(PX - 5.6, 0, -12, PX - 5, 6, 12, col('powall', '#9fb6c8'), 0, PO);
  // Tisch mit Jacke + Lampe
  E.box(PX - 1.2, 0, -2.6, PX + 1.2, .9, -1.4, col('desk', '#6a5a4a'), 0, PO);
  E.box(PX - 1.3, .9, -2.7, PX + 1.3, .98, -1.3, col('desktop', '#4a3a2e'), 0, PO);
  const jt = ctex(512, 512, (c, w) => { c.fillStyle = '#2b2b36'; c.beginPath(); c.moveTo(90, 60); c.lineTo(200, 30); c.lineTo(312, 30); c.lineTo(422, 60); c.lineTo(500, 260); c.lineTo(430, 290); c.lineTo(400, 200); c.lineTo(400, 480); c.lineTo(112, 480); c.lineTo(112, 200); c.lineTo(82, 290); c.lineTo(12, 260); c.closePath(); c.fill(); c.strokeStyle = '#11111a'; c.lineWidth = 10; c.stroke(); c.strokeStyle = '#555'; c.lineWidth = 6; c.beginPath(); c.moveTo(256, 40); c.lineTo(256, 480); c.stroke() });
  const jk = G(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshLambertMaterial({map: jt, transparent: true, alphaTest: .5}), PX, .995, -2.0, PO); jk.rotation.x = -PI / 2;
  E.box(PX - 4.6, 0, -5.8, PX - 3.0, 2.2, -4.8, col('cab', '#6a7488'), 0, PO);
  // Tafel "EVIDENCE"
  G(new THREE.PlaneGeometry(3.2, 1.6), E.lam('CN_board', {map: ctex(640, 320, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.strokeStyle = OL; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); c.fillStyle = OL; c.font = '900 70px IB,Arial'; c.textAlign = 'center'; c.fillText('EVIDENCE', w / 2, 100); c.fillStyle = '#c0303a'; [[140, 210], [320, 230], [500, 200]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill() }); c.strokeStyle = '#c0303a'; c.lineWidth = 5; c.beginPath(); c.moveTo(140, 210); c.lineTo(320, 230); c.lineTo(500, 200); c.stroke() })}), PX + 1.5, 3.2, -5.95, PO);
})();

  return {coin, EX, BAR, IN, CASE, GLASS, SHARDS, HCOIN, PO};
})();

const CG = (function () {
  const OFFS = {AP: -26000, IN: -27000};
  const grp = n => grp2('CG_' + n, OFFS[n]);
  const col = (k, c) => E.lam('CG_' + k, {color: c});
// ===================== Set AP: Frachtgebaeude 261 am Flughafen (Nacht) =====================
const AP = grp('AP'); let SIGN, JET;
(function () {
  const asph = ctex(256, 256, (c, w, h) => { c.fillStyle = '#5a5e6c'; c.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { c.fillStyle = MG.rnd(k) > .5 ? '#646878' : '#525664'; c.fillRect(MG.rnd(k * 3.1) * w, MG.rnd(k * 7.7) * h, 3, 3) } });
  E.box(-200, -.2, -200, 200, 0, 60, E.lam('CG_apasph', {map: rep(asph, 60, 40)}), 0, AP);
  // gelbe Fahrbahnlinien
  for (let k = 0; k < 14; k++) E.box(-60 + k * 9, 0, 1.6, -56 + k * 9, .02, 1.8, basic('#f2c94c'), 0, AP);
  // Frachthalle: Front bei z=-10
  const corr = ctex(256, 256, (c, w, h) => { c.fillStyle = '#e2d8c4'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { c.fillStyle = '#cdc2ac'; c.fillRect(x, 0, 6, h) } });
  E.box(-22, 0, -34, 22, 9, -10, E.lam('CG_hall', {map: rep(corr, 18, 3)}), 0, AP);
  E.box(-22.3, 9, -34, 22.3, 9.6, -9.7, col('hallroof', '#8a6a52'), 0, AP);
  // Rolltore (eins beleuchtet offen)
  for (const x of [-12, -6, 6, 12]) { E.box(x - 2, 0, -10.05, x + 2, 4.2, -9.95, col('door', '#d9dee8'), 0, AP); for (let y = .4; y < 4.2; y += .45) E.box(x - 2, y, -9.96, x + 2, y + .05, -9.94, col('doorl', '#b8c0cf'), 0, AP) }
  const lit = G(new THREE.PlaneGeometry(4, 4.2), basic('#ffd98a'), 0, 2.1, -9.94, AP);
  // Schild (austauschbar)
  SIGN = G(new THREE.PlaneGeometry(12, 2.25), new THREE.MeshBasicMaterial({map: signTex('CARGO', '#1f3a6e', '#fff', 1024, 192, 104), fog: false}), 0, 6.6, -9.93, AP);
  // Lampen ueber den Toren
  for (const x of [-12, -6, 0, 6, 12]) G(new THREE.BoxGeometry(.8, .2, .5), basic('#fff3c4'), x, 4.8, -9.8, AP);
  // Flutlichtmasten
  for (const [x, z] of [[-16, -2], [16, -2]]) { G(new THREE.CylinderGeometry(.12, .16, 10, 10), col('mast', '#6a7080'), x, 5, z, AP); E.box(x - .8, 10, z - .3, x + .8, 10.6, z + .3, basic('#fff6d0'), 0, AP) }
  // Flugzeug links vor der Halle (Rumpf entlang x)
  const jet = new THREE.Group(); AP.add(jet); JET = jet; jet.position.set(-30, 0, -2);
  const wh = col('jetw', '#f2f4f8'), bl = col('jetb', '#2f5fb5');
  G(new THREE.CylinderGeometry(2.0, 2.0, 26, 28), wh, 0, 3.2, 0, jet).rotation.z = PI / 2;
  G(new THREE.SphereGeometry(2.0, 28, 16), wh, 13, 3.2, 0, jet).scale.set(1.6, 1, 1);
  G(new THREE.BoxGeometry(26.2, .5, 4.1), bl, 0, 2.6, 0, jet);
  G(new THREE.BoxGeometry(6, .3, 24), wh, -1, 2.4, 0, jet);
  G(new THREE.BoxGeometry(4, 6, .4), wh, -12, 6.5, 0, jet);
  G(new THREE.BoxGeometry(3.6, .25, 9), wh, -12, 4, 0, jet);
  for (const z of [-5, 5]) G(new THREE.CylinderGeometry(.9, .9, 3, 20), col('eng', '#c9ced8'), 0, 1.4, z, jet).rotation.z = PI / 2;
  for (let k = 0; k < 10; k++) for (const s of [-1, 1]) G(new THREE.CylinderGeometry(.22, .22, .05, 14), col('win', '#26324a'), 9 - k * 2, 3.7, s * 1.99, jet).rotation.x = PI / 2;
  for (const [x, z] of [[9, 0], [-2, -2], [-2, 2]]) G(new THREE.CylinderGeometry(.5, .5, .5, 16), col('tyre', '#1c1c22'), x, .5, z, jet).rotation.x = PI / 2;
  jet.traverse(k => { if (k.isMesh) k.castShadow = true });
})();
// ---------- schwarzer Lieferwagen (vorne = -x) ----------
function van(parent) {
  const g = new THREE.Group(); parent.add(g);
  const m = col('van', '#3a3c4a'), dk = col('tyre', '#16161a'), gl = col('vanglass', '#7f9cc4');
  G(new THREE.BoxGeometry(4.8, 1.9, 2.0), m, 0, 1.35, 0, g);
  G(new THREE.BoxGeometry(1.2, 1.0, 1.9), m, -2.9, .95, 0, g);
  G(new THREE.BoxGeometry(.06, .7, 1.7), gl, -2.42, 1.85, 0, g).rotation.z = -.25;
  for (const z of [-1.01, 1.01]) G(new THREE.BoxGeometry(.9, .6, .04), gl, -1.9, 1.75, z, g);
  for (const [x, z] of [[-2.3, -1], [-2.3, 1], [1.6, -1], [1.6, 1]]) G(new THREE.CylinderGeometry(.42, .42, .3, 18), dk, x, .42, z, g).rotation.x = PI / 2;
  for (const z of [-.65, .65]) G(new THREE.CylinderGeometry(.14, .14, .05, 14), basic('#fff6c8'), -3.51, .95, z, g).rotation.z = PI / 2;
  for (const z of [-.75, .75]) G(new THREE.BoxGeometry(.05, .3, .2), basic('#ff3a3a'), 2.41, 1.1, z, g);
  g.traverse(k => { if (k.isMesh) k.castShadow = true });
  return g;
}
const VAN = van(AP);
function vanAt(x = 0, z = -5.2) { VAN.visible = true; VAN.position.set(x, 0, z); VAN.rotation.y = 0 }

// ===================== Set IN: Frachthalle innen (Pausenraum + Tresor) =====================
const IN = grp('IN'), IX = 400;
const MONEY = [], JEWEL = [];
let VDOOR;
(function () {
  const conc = ctex(256, 256, (c, w, h) => { c.fillStyle = '#b9bcc4'; c.fillRect(0, 0, w, h); for (let k = 0; k < 300; k++) { c.fillStyle = MG.rnd(k) > .5 ? '#c3c6cd' : '#aeb1ba'; c.fillRect(MG.rnd(k * 3.1) * w, MG.rnd(k * 7.7) * h, 4, 4) } });
  E.box(IX - 16, -.2, -16, IX + 16, 0, 16, E.lam('CG_infloor', {map: rep(conc, 8, 8)}), 0, IN);
  const wallM = col('inwall', '#e6dcc6');
  // Rueckwand z=-6 mit Tresoroeffnung x IX+2.6..IX+4.8
  E.box(IX - 16, 0, -6.3, IX + 2.6, 6, -6, wallM, 0, IN);
  E.box(IX + 4.8, 0, -6.3, IX + 16, 6, -6, wallM, 0, IN);
  E.box(IX + 2.6, 2.7, -6.3, IX + 4.8, 6, -6, wallM, 0, IN);
  E.box(IX - 16, 0, -6.3, IX + 16, .5, -5.98, col('inbase', '#7b6f62'), 0, IN);   // Sockel
  E.box(IX - 9, 0, -16, IX - 8.6, 6, 16, col('inwall2', '#d8ccb2'), 0, IN);
  // Tresor-Rahmen (Stahl)
  const steel = col('steel', '#8d96a6');
  E.box(IX + 2.4, 0, -6.4, IX + 2.6, 2.9, -5.9, steel, 0, IN); E.box(IX + 4.8, 0, -6.4, IX + 5.0, 2.9, -5.9, steel, 0, IN); E.box(IX + 2.4, 2.7, -6.4, IX + 5.0, 2.9, -5.9, steel, 0, IN);
  // Tresorraum dahinter
  E.box(IX + 1.4, 0, -10.5, IX + 6, 3, -10.2, col('vwall', '#9aa3b2'), 0, IN);
  E.box(IX + 1.4, 0, -10.5, IX + 1.6, 3, -6.3, col('vwall', '#9aa3b2'), 0, IN);
  E.box(IX + 5.8, 0, -10.5, IX + 6, 3, -6.3, col('vwall', '#9aa3b2'), 0, IN);
  G(new THREE.BoxGeometry(.8, .1, .8), basic('#fff6d0'), IX + 3.7, 2.95, -8.3, IN);
  // Geldkisten (gruen, MeshBasic) + Schmuckkaesten
  const cash = ctex(128, 96, (c, w, h) => { c.fillStyle = '#4caf6a'; c.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 16) { c.fillStyle = '#3d9258'; c.fillRect(0, y, w, 8) } c.fillStyle = '#e8f5d6'; c.fillRect(w / 2 - 10, 0, 20, h) });
  const cm = new THREE.MeshBasicMaterial({map: cash, fog: false});
  for (let k = 0; k < 18; k++) { const r = Math.floor(k / 6), cI = k % 6, x = IX + 2.0 + (cI % 3) * 1.25 + (cI > 2 ? .6 : 0), z = -9.6 + (cI > 2 ? 1.1 : 0), y = .3 + r * .6;
    const b = G(new THREE.BoxGeometry(1.0, .55, .8), cm, x, y, z, IN); MONEY.push(b) }
  const jm = new THREE.MeshBasicMaterial({color: '#7a2a3a', fog: false});
  for (let k = 0; k < 3; k++) { const b = G(new THREE.BoxGeometry(.5, .3, .4), jm, IX + 2.3 + k * 1.4, .15, -7.0, IN); JEWEL.push(b) }
  // Tresortuer: Pivot am linken Rahmen
  VDOOR = new THREE.Group(); IN.add(VDOOR); VDOOR.position.set(IX + 2.6, 0, -6.0);
  G(new THREE.BoxGeometry(2.2, 2.7, .35), col('vdoor', '#a7b0c0'), 1.1, 1.35, .1, VDOOR);
  const wheel = G(new THREE.TorusGeometry(.38, .06, 10, 28), col('vwheel', '#e0c060'), 1.1, 1.4, .32, VDOOR);
  for (let k = 0; k < 3; k++) { const s = G(new THREE.BoxGeometry(.9, .06, .06), col('vwheel', '#e0c060'), 1.1, 1.4, .32, VDOOR); s.rotation.z = k * PI / 3 }
  // Pausenraum: Tisch + Kaffeemaschine + Uhr
  E.box(IX - 3.2, 0, -3.1, IX - .2, .78, -2.1, col('table', '#c79a5c'), 0, IN);
  G(new THREE.CylinderGeometry(.08, .08, .14, 12), col('cup', '#fff'), IX - 2.4, .85, -2.5, IN); G(new THREE.CylinderGeometry(.08, .08, .14, 12), col('cup', '#fff'), IX - 1.0, .85, -2.4, IN);
  const clock = ctex(128, 128, (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.strokeStyle = '#241726'; c.lineWidth = 8; c.stroke();
    c.lineWidth = 7; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + 30, 64); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 18); c.stroke() });   // 3:00
  G(new THREE.PlaneGeometry(.9, .9), new THREE.MeshBasicMaterial({map: clock, fog: false}), IX + 1.0, 3.3, -5.97, IN);
  // Kisten links
  for (let k = 0; k < 6; k++) E.box(IX - 8.4 + (k % 3) * 1.3, Math.floor(k / 3) * 1.1, -5.8, IX - 7.3 + (k % 3) * 1.3, 1.0 + Math.floor(k / 3) * 1.1, -4.7, col('crate', '#b5874e'), 0, IN);
  // Wuerfeltisch (Insider)
  E.box(IX - 6.6, 0, -1.6, IX - 5.0, .74, -.6, col('table2', '#3e7a4e'), 0, IN);
  for (const [x, r] of [[-5.95, .3], [-5.6, -.5]]) { const d = G(new THREE.BoxGeometry(.16, .16, .16), col('dice', '#fff'), IX + x, .82, -1.05, IN); d.rotation.y = r }
  IN.traverse(k => { if (k.isMesh) k.castShadow = false });
})();
function vaultDoor(a) { VDOOR.rotation.y = -1.75 * a }
  return {AP, SIGN, JET, van, VAN, IN, MONEY, JEWEL, VDOOR, vaultDoor};
})();
