// ===================== Neue Sets YT23 (Diamanten) =====================
// ---------- Materialien: Diamant + Gold (Matcap, glaenzt unabhaengig vom Licht) ----------
const DIACAP = ctex(256, 256, (c, w) => { c.fillStyle = '#3a6ab0'; c.fillRect(0, 0, w, w);
  const g = c.createRadialGradient(100, 86, 4, 128, 128, 128); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, '#e8f6ff'); g.addColorStop(.55, '#9fd2f5'); g.addColorStop(.8, '#5c9ce0'); g.addColorStop(1, '#2f5aa0');
  c.fillStyle = g; c.beginPath(); c.arc(128, 128, 128, 0, 7); c.fill();
  c.fillStyle = '#ffffff'; for (const [x, y, r] of [[170, 70, 10], [80, 170, 7], [190, 170, 6]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() } });
const DIA = new THREE.MeshMatcapMaterial({matcap: DIACAP, flatShading: true, fog: false});
const GOLDCAP = ctex(256, 256, (c, w) => { const g = c.createRadialGradient(95, 80, 6, 128, 128, 128); g.addColorStop(0, '#fffbe0'); g.addColorStop(.18, '#ffe07a'); g.addColorStop(.55, '#f5b82a'); g.addColorStop(.85, '#c98a14'); g.addColorStop(1, '#8a5a0a'); c.fillStyle = '#8a5a0a'; c.fillRect(0, 0, w, w); c.fillStyle = g; c.beginPath(); c.arc(128, 128, 128, 0, 7); c.fill() });
const GOLDM = new THREE.MeshMatcapMaterial({matcap: GOLDCAP, fog: false});
const GLASS = new THREE.MeshBasicMaterial({color: '#cfeaff', transparent: true, opacity: .2, depthWrite: false, fog: false});
const VELVET = () => col('velvet', '#24306a');
// Brillant (Krone + Pavillon), Ursprung = Rundiste
function gem(parent, s = .1, x = 0, y = 0, z = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  G(new THREE.CylinderGeometry(s * .58, s, s * .38, 8), DIA, 0, s * .19, 0, g);
  const p = G(new THREE.ConeGeometry(s, s * .9, 8), DIA, 0, -s * .45, 0, g); p.rotation.x = PI;
  return g;
}
function ring(parent, x, y, z, s = .07) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const r = G(new THREE.TorusGeometry(s, s * .22, 10, 24), GOLDM, 0, s, 0, g); gem(g, s * .55, 0, s * 2.05, 0); return g }
function necklace(parent, x, y, z, R = .28, n = 11) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  for (let k = 0; k < n; k++) { const a = PI * (.08 + .84 * k / (n - 1)); const d = gem(g, k == (n >> 1) ? .07 : .04, Math.cos(a) * R, 0, Math.sin(a) * R * .8); d.rotation.x = -PI / 2 }
  const ch = G(new THREE.TorusGeometry(R, .008, 6, 40, PI), GOLDM, 0, 0, 0, g); ch.rotation.x = -PI / 2; ch.scale.y = .8; return g }
function watch(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const f = G(new THREE.CylinderGeometry(.07, .07, .03, 24), GOLDM, 0, .02, 0, g); G(new THREE.CylinderGeometry(.055, .055, .032, 24), basic('#f4f6fa'), 0, .025, 0, g);
  G(new THREE.BoxGeometry(.06, .015, .26), GOLDM, 0, .008, 0, g); return g }
// Juwelen-Auslage auf einer Flaeche (Breite w, Tiefe d) -> Liste der Gruppen
function jewels(parent, x, y, z, w, d, seed = 1) { const r = [];
  r.push(necklace(parent, x, y + .02, z - d * .1, Math.min(.3, w * .22)));
  r.push(ring(parent, x - w * .32, y, z + d * .22)); r.push(ring(parent, x + w * .32, y, z + d * .2, .06));
  r.push(watch(parent, x + w * .3, y, z - d * .25)); const gg = gem(parent, .09, x - w * .3, y + .1, z - d * .22); r.push(gg); return r }
// Auto (Laenge x 4.2), Ursprung Boden-Mitte
function car(parent, c, o = {}) { const g = new THREE.Group(); parent.add(g);
  G(new THREE.BoxGeometry(4.2, .62, 1.8), col('car' + c, c), 0, .62, 0, g); G(new THREE.BoxGeometry(2.1, .52, 1.62), col('car' + c, c), -.25, 1.18, 0, g);
  G(new THREE.BoxGeometry(2.0, .4, 1.64), col('carwin', '#4a6a9a'), -.25, 1.2, 0, g).scale.set(.98, .9, 1.002);
  for (const [x, z] of [[1.35, .9], [1.35, -.9], [-1.35, .9], [-1.35, -.9]]) G(new THREE.CylinderGeometry(.35, .35, .26, 16), col('tyre', '#1c1c22'), x, .35, z, g).rotation.x = PI / 2;
  if (o.blue) { g.blue = [G(new THREE.BoxGeometry(.22, .14, .5), basic('#3a7aff'), -.25, 1.5, -.35, g), G(new THREE.BoxGeometry(.22, .14, .5), basic('#3a7aff'), -.25, 1.5, .35, g)] }
  if (o.taxi) G(new THREE.BoxGeometry(.6, .2, .3), basic('#ffd166'), -.25, 1.53, 0, g);
  return g }
function blueBlink(c, t) { if (c.blue) c.blue.forEach((b, k) => b.material = ((Math.floor(t * 4) + k) % 2) ? BLUE_ON : BLUE_OFF) }
const BLUE_ON = basic('#5aa0ff'), BLUE_OFF = basic('#16306a');
// Palme
function palm(parent, x, z, h = 6, lean = .12) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.z = lean; parent.add(g);
  for (let k = 0; k < 6; k++) G(new THREE.CylinderGeometry(.17 - k * .01, .2 - k * .01, h / 6 + .02, 10), col('palmtr', k % 2 ? '#a07848' : '#8a6438'), 0, h / 6 * (k + .5), 0, g);
  for (let k = 0; k < 8; k++) { const l = new THREE.Group(); l.position.set(0, h, 0); l.rotation.y = k * PI / 4; g.add(l);
    const f = G(new THREE.SphereGeometry(1, 12, 6), col('palmlf', k % 2 ? '#3aa860' : '#2f9050'), 1.1, -.35, 0, l); f.scale.set(1.4, .12, .38); f.rotation.z = -.38 }
  return g }
function lampPost(parent, x, z, h = 4.4) { G(new THREE.CylinderGeometry(.07, .09, h, 10), col('lpost', '#2a2e3a'), x, h / 2, z, parent); return G(new THREE.SphereGeometry(.26, 14, 10), basic('#ffe2a0'), x, h + .2, z, parent) }

// ---------- Flughafen-Vorfeld (Brussels) ----------
const AX = -6000, APRON = grp('APRON', AX);
let PLANE, ATRUCK, BCARS = [], PARCELS = [], FENCEGAP;
(function () {
  const g = APRON;
  E.box(AX - 80, -.06, -60, AX + 80, 0, 40, col('tarmac', '#6c707a'), 0, g);
  for (let x = -60; x < 60; x += 6) E.box(AX + x, .001, 7.9, AX + x + 3, .012, 8.1, basic('#e8c040'), 0, g);
  // Terminal hinten
  const tw = 70, th = 9, fac = facadeHD('term', tw, th, {wall: '#c8d4dc', shutter: '#4a6a9a', door: false}), pl = col('termw', '#c8d4dc');
  const m = new THREE.Mesh(new THREE.BoxGeometry(tw, th, 10), [pl, pl, pl, pl, E.lam('termf', {map: fac}), pl]); m.position.set(AX - 5, th / 2, -34); g.add(m);
  G(new THREE.BoxGeometry(6, 14, 6), col('tower', '#b8c4cc'), AX + 22, 7, -30, g); G(new THREE.CylinderGeometry(3.4, 3, 2.6, 16), col('towtop', '#4a6a9a'), AX + 22, 15, -30, g);
  for (const x of [-30, -10, 10]) lampPost(g, AX + x, -18, 9);
  // Flugzeug (Rumpf entlang x, Nase bei +x)
  PLANE = new THREE.Group(); PLANE.position.set(AX, 0, -4); g.add(PLANE);
  const white = col('plw', '#f4f6fa'), red = col('plr', '#d8303a');
  const fus = G(new THREE.CylinderGeometry(1.3, 1.3, 22, 28), white, 0, 2.6, 0, PLANE); fus.rotation.z = PI / 2;
  const nose = G(new THREE.SphereGeometry(1.3, 24, 16), white, 11, 2.6, 0, PLANE); nose.scale.set(1.6, 1, 1);
  const tail = G(new THREE.ConeGeometry(1.3, 5, 24), white, -13.5, 2.9, 0, PLANE); tail.rotation.z = PI / 2;
  E.box(-11, 2.2, -1.31, 11, 2.5, 1.31, red, 0, PLANE);
  const fin = G(new THREE.BoxGeometry(3.2, 4.2, .25), red, -14, 5.6, 0, PLANE); fin.rotation.z = -.45;
  G(new THREE.BoxGeometry(2.4, .18, 6), white, -15.2, 7.4, 0, PLANE);
  G(new THREE.BoxGeometry(4, .22, 22), white, 1, 1.8, 0, PLANE);
  for (const z of [-1.9, 1.9]) { const e = G(new THREE.CylinderGeometry(.55, .55, 3, 18), col('pleng', '#c8ccd4'), -9, 3.2, z, PLANE); e.rotation.z = PI / 2 }
  for (let x = -8; x < 9; x += 1.1) for (const z of [-1.27, 1.27]) G(new THREE.BoxGeometry(.38, .42, .06), basic('#1e2a44'), x, 3.05, z, PLANE);
  G(new THREE.BoxGeometry(1.4, .5, .06), basic('#1e2a44'), 11.6, 3.15, 1.0, PLANE).rotation.y = -.5;
  for (const [x, z] of [[9, 0], [0, 1.6], [0, -1.6]]) { G(new THREE.CylinderGeometry(.06, .06, 1.2, 8), col('gear', '#3a3f46'), x, .9, z, PLANE); G(new THREE.CylinderGeometry(.35, .35, .3, 14), col('tyre', '#1c1c22'), x, .35, z, PLANE).rotation.x = PI / 2 }
  E.box(5, 1.3, 1.3, 7, 2.6, 1.34, col('hold', '#2a2e36'), 0, PLANE);   // offene Frachtluke (Seite +z)
  // Geldtransporter
  ATRUCK = new THREE.Group(); ATRUCK.position.set(AX + 6, 0, 1.8); g.add(ATRUCK);
  G(new THREE.BoxGeometry(4.2, 2.4, 2.2), col('atbox', '#5f6f64'), -.8, 1.6, 0, ATRUCK); G(new THREE.BoxGeometry(1.6, 1.8, 2.1), col('atcab', '#4e5c52'), 2.1, 1.3, 0, ATRUCK);
  G(new THREE.BoxGeometry(.06, .7, 1.8), col('atwin', '#4a6a9a'), 2.92, 1.7, 0, ATRUCK);
  const at = G(new THREE.PlaneGeometry(2.6, .55), signMat('ARMORED', '#4e5c52', '#ffd166', 640, 140, 92), -.8, 2.2, 1.11, ATRUCK);
  for (const [x, z] of [[1.9, 1.05], [1.9, -1.05], [-2, 1.05], [-2, -1.05]]) G(new THREE.CylinderGeometry(.42, .42, .3, 16), col('tyre', '#1c1c22'), x, .42, z, ATRUCK).rotation.x = PI / 2;
  // Pakete (Diamanten) zwischen Transporter und Luke
  for (let k = 0; k < 8; k++) PARCELS.push(G(new THREE.BoxGeometry(.4, .3, .3), col('parcel', '#b08a5a'), AX + 6.5 + (k % 4) * .45, .15 + Math.floor(k / 4) * .3, 3.4, g));
  // Zaun rechts (entlang z bei x=+26) mit Loch
  for (let z = -30; z < 30; z += 3) { G(new THREE.CylinderGeometry(.06, .06, 2.6, 8), col('fpost', '#8a8e96'), AX + 26, 1.3, z, g) }
  const mesh = ctex(128, 128, (c, w) => { c.strokeStyle = '#c8ccd4'; c.lineWidth = 3; for (let k = -w; k < 2 * w; k += 16) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + w, w); c.stroke(); c.beginPath(); c.moveTo(k + w, 0); c.lineTo(k, w); c.stroke() } });
  const fm = new THREE.MeshBasicMaterial({map: rep(mesh, 10, 1), transparent: true, fog: false, side: THREE.DoubleSide});
  const f1 = G(new THREE.PlaneGeometry(26, 2.5), fm, AX + 26, 1.3, -17, g); f1.rotation.y = PI / 2;
  const f2 = G(new THREE.PlaneGeometry(26, 2.5), new THREE.MeshBasicMaterial({map: rep(mesh, 10, 1), transparent: true, fog: false, side: THREE.DoubleSide}), AX + 26, 1.3, 19, g); f2.rotation.y = PI / 2;
  FENCEGAP = [AX + 26, 0, 4];
  // zwei schwarze Autos mit Blaulicht
  for (let k = 0; k < 2; k++) { const c = car(g, '#1c1e26', {blue: true}); BCARS.push(c) }
  g.traverse(m => { if (m.isMesh) m.castShadow = false });
  PLANE.traverse(m => { if (m.isMesh) m.castShadow = true }); ATRUCK.traverse(m => { if (m.isMesh) m.castShadow = true });
  BCARS.forEach(c => c.traverse(m => { if (m.isMesh) m.castShadow = true }));
})();
function apronState(t, o = {}) {
  ATRUCK.visible = o.truck !== false;
  PARCELS.forEach((p, k) => p.visible = k < (o.parcels == null ? 8 : o.parcels));
  BCARS.forEach((c, k) => { const p = o.cars ? o.cars[k] : null; c.visible = !!p; if (p) { c.position.set(AX + p[0], 0, p[1]); c.rotation.y = p[2] || 0; blueBlink(c, t + k * .13) } });
}

// ---------- Juweliergeschaeft (innen) ----------
const JX = -7000, STORE = grp('STORE', JX);
let STORE_SIGN, CASES = [], STORE_DOOR;
(function () {
  const g = STORE;
  const mt = ctex(256, 256, (c, w) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? '#f2ece0' : '#d8ccb8'; c.fillRect(x * 128, y * 128, 128, 128) } c.strokeStyle = '#c9a23c'; c.lineWidth = 3; c.strokeRect(0, 0, 256, 256) });
  E.box(JX - 12, -.2, -12, JX + 12, 0, 12, col('stcarpet', '#8a2a3e'), 0, g);
  E.box(JX - 12, 0, -5.9, JX + 12, .01, -4.6, col('stmarble', '#e8e2d6'), 0, g);
  const wall = col('stwall', '#f6ead2'), pan = col('stpan', '#5a3a2a');
  E.box(JX - 12, 0, -6.4, JX + 12, 5, -6, wall, 0, g);
  E.box(JX - 12, 0, -6.0, JX + 12, 1.1, -5.9, pan, 0, g);
  E.box(JX - 12, 3.9, -6.0, JX + 12, 4.05, -5.9, GOLDM, 0, g);
  E.box(JX - 7.4, 0, -12, JX - 7, 5, 8, wall, 0, g);       // linke Wand
  E.box(JX - 7.0, 0, -6, JX - 6.9, 1.1, 8, pan, 0, g);
  // rechte Wand mit grossem Glasfenster + Glastuer zur Terrasse (Meerblick)
  const view = ctex(1024, 512, (c, w, h) => { const sk = c.createLinearGradient(0, 0, 0, h * .55); sk.addColorStop(0, '#6fb6ee'); sk.addColorStop(1, '#bfe2f8'); c.fillStyle = sk; c.fillRect(0, 0, w, h * .55);
    c.fillStyle = '#2a7ab8'; c.fillRect(0, h * .55, w, h * .2); c.fillStyle = '#e8d6a8'; c.fillRect(0, h * .75, w, h * .25);
    for (const x of [160, 520, 860]) { c.fillStyle = '#7a5a38'; c.fillRect(x - 8, h * .3, 16, h * .5); c.fillStyle = '#2f9050'; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * .9) * 60, h * .3 + Math.sin(k * .9) * 14, 70, 16, k * .9, 0, 7); c.fill() } } });
  const city = ctex(1024, 512, (c, w, h) => { const sk = c.createLinearGradient(0, 0, 0, h * .5); sk.addColorStop(0, '#7fbce8'); sk.addColorStop(1, '#cfe6f4'); c.fillStyle = sk; c.fillRect(0, 0, w, h);
    for (let k = 0; k < 9; k++) { const x = k * 118, bh = 220 + 140 * MG.rnd(k * 2.3); c.fillStyle = ['#e8d8bc', '#d8c8b0', '#f0e2c8'][k % 3]; c.fillRect(x, h - bh, 112, bh); c.fillStyle = '#4a6a9a'; for (let y = h - bh + 24; y < h - 40; y += 46) for (let xx = x + 14; xx < x + 100; xx += 32) c.fillRect(xx, y, 18, 26) }
    c.fillStyle = '#8a8e96'; c.fillRect(0, h * .9, w, h * .1) });
  STORE.views = {sea: view, city};
  STORE.vw = G(new THREE.PlaneGeometry(10, 3.6), new THREE.MeshBasicMaterial({map: city, fog: false}), JX + 7.2, 2.1, -.5, g); STORE.vw.rotation.y = -PI / 2;
  E.box(JX + 7.3, 0, -12, JX + 7.7, .3, 8, wall, 0, g); E.box(JX + 7.3, 3.9, -12, JX + 7.7, 5, 8, wall, 0, g);
  for (const z of [-5.5, -2.5, .5, 3.5]) E.box(JX + 7.25, .3, z - .08, JX + 7.4, 3.9, z + .08, GOLDM, 0, g);
  STORE_DOOR = G(new THREE.BoxGeometry(.06, 3.4, 2.6), GLASS, JX + 7.15, 1.95, -1, g);
  STORE_SIGN = G(new THREE.PlaneGeometry(5.6, 1.0), signMat('JEWELRY', '#241726', '#ffd166', 900, 160, 90), JX, 3.0, -5.88, g);
  // Wandvitrinen hinten
  for (const x of [-5, 5]) { E.box(JX + x - 1.4, 1.1, -5.9, JX + x + 1.4, 2.6, -5.3, VELVET(), 0, g); jewels(g, JX + x, 1.12, -5.6, 2.4, .5);
    G(new THREE.BoxGeometry(2.8, 1.5, .02), GLASS, JX + x, 1.85, -5.28, g) }
  // 4 Vitrinen-Tische
  [[-3.6, -2.2], [0, -2.6], [3.6, -2.2]].forEach(([x, z], k) => {
    const cs = {x: JX + x, z, glass: null, jw: []};
    E.box(JX + x - 1.2, 0, z - .55, JX + x + 1.2, .95, z + .55, pan, 0, g);
    E.box(JX + x - 1.15, .95, z - .5, JX + x + 1.15, 1.0, z + .5, VELVET(), 0, g);
    cs.jw = jewels(g, JX + x, 1.0, z, 2.2, 1.0, k);
    cs.glass = G(new THREE.BoxGeometry(2.3, .6, 1.05), GLASS, JX + x, 1.3, z, g);
    cs.frame = [E.box(JX + x - 1.2, 1.6, z - .55, JX + x + 1.2, 1.63, z + .55, GOLDM, 0, g)];
    CASES.push(cs) });
  // Kronleuchter
  const ch = new THREE.Group(); ch.position.set(JX, 4.3, -1); g.add(ch);
  const rr = G(new THREE.TorusGeometry(.8, .05, 8, 32), GOLDM, 0, 0, 0, ch); rr.rotation.x = PI / 2;
  for (let k = 0; k < 8; k++) { G(new THREE.SphereGeometry(.09, 10, 8), basic('#fff3c8'), Math.cos(k * PI / 4) * .8, .1, Math.sin(k * PI / 4) * .8, ch); gem(ch, .06, Math.cos(k * PI / 4 + .4) * .6, -.25, Math.sin(k * PI / 4 + .4) * .6) }
  G(new THREE.CylinderGeometry(.02, .02, 1.2, 6), GOLDM, 0, .6, 0, ch);
  g.traverse(m => { if (m.isMesh) m.castShadow = false });
})();
const STSIGNS = {};
function storeState(o = {}) {
  if (o.sign) { if (!STSIGNS[o.sign]) STSIGNS[o.sign] = signTex(o.sign, '#241726', '#ffd166', 900, 160, o.sign.length > 12 ? 62 : 90); STORE_SIGN.material.map = STSIGNS[o.sign]; STORE_SIGN.material.needsUpdate = true }
  const v = o.sea ? STORE.views.sea : STORE.views.city; if (STORE.vw.material.map !== v) { STORE.vw.material.map = v; STORE.vw.material.needsUpdate = true }
  CASES.forEach((c, k) => { const empty = o.empty && o.empty[k]; c.glass.visible = !(o.smash && o.smash[k]); c.jw.forEach(j => j.visible = !empty) });
}

// ---------- Hotel an der Promenade (Cannes) ----------
const HX = -8000, HOTEL = grp('HOTEL', HX);
let H_SIGN, H_DOOR;
(function () {
  const g = HOTEL;
  E.box(HX - 80, -.06, -20, HX + 80, 0, 4, col('htplaza', '#e8dcc4'), 0, g);
  E.box(HX - 80, -.07, 4, HX + 80, 0, 11, col('htroad', '#5a5e68'), 0, g);
  E.box(HX - 80, 0, 11, HX + 80, .15, 15, col('htprom', '#d8ccb0'), 0, g);
  E.box(HX - 80, -.2, 15, HX + 80, 0, 22, col('htsand', '#ecd8a8'), 0, g);
  const sea = G(new THREE.PlaneGeometry(300, 200), E.lam('htsea', {color: '#2f8ac8'}), HX, -.05, 120, g); sea.rotation.x = -PI / 2;
  // Hotel-Fassade (weiss), 2 Kuppeln
  const hw = 48, hh = 15, fac = facadeHD('hotel', hw, hh, {wall: '#f6f0e6', shutter: '#8ab0d0', door: false}), pl = col('hotw', '#f6f0e6');
  const m = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, 12), [pl, pl, pl, pl, E.lam('hotf', {map: fac}), pl]); m.position.set(HX, hh / 2, -16); g.add(m);
  for (const x of [-21, 21]) { E.box(HX + x - 3, hh, -12, HX + x + 3, hh + 1.5, -8.5, pl, 0, g); const d = G(new THREE.SphereGeometry(2.6, 24, 14, 0, PI * 2, 0, PI / 2), col('dome', '#5a6470'), HX + x, hh + 1.5, -10.2, g); d.scale.y = 1.3;
    G(new THREE.SphereGeometry(.25, 10, 8), GOLDM, HX + x, hh + 5, -10.2, g) }
  H_SIGN = G(new THREE.PlaneGeometry(9, 1.3), signMat('GRAND HOTEL', '#f6f0e6', '#241726', 1100, 160, 110), HX, hh - 1.2, -9.9, g);
  // Terrasse mit Gelaender, Glastueren
  E.box(HX - 18, 0, -10, HX + 18, .6, -4, col('terr', '#e0d2b8'), 0, g);
  for (let x = -18; x <= 18; x += .6) G(new THREE.CylinderGeometry(.05, .05, .8, 6), col('rail', '#f6f0e6'), HX + x, 1.0, -4.05, g);
  E.box(HX - 18, 1.35, -4.1, HX + 18, 1.45, -3.95, col('railtop', '#f6f0e6'), 0, g);
  for (const x of [-12, -6, 0, 6, 12]) { E.box(HX + x - 1.1, .6, -10.05, HX + x + 1.1, 3.6, -9.95, GOLDM, 0, g); G(new THREE.BoxGeometry(2.0, 2.9, .04), new THREE.MeshBasicMaterial({color: '#9fc8e8', fog: false}), HX + x, 2.08, -9.9, g) }
  H_DOOR = [HX, 2, -9.8];
  // Sonnenschirme auf der Terrasse
  for (const x of [-14, -3, 9]) { G(new THREE.CylinderGeometry(.05, .05, 2.4, 6), col('upole', '#f6f0e6'), HX + x, 1.8, -6.5, g); const u = G(new THREE.ConeGeometry(1.6, .7, 16), col('umb', '#f6f0e6'), HX + x, 3.1, -6.5, g) }
  // Palmen an der Promenade
  for (let x = -40; x <= 40; x += 8) palm(g, HX + x + (x % 16 ? 1 : 0), 13.5, 6 + (x % 3), (x % 16 ? .1 : -.1));
  for (const x of [-27, -16, 16, 27]) palm(g, HX + x, -2.2, 7, x < 0 ? .08 : -.08);
  g.traverse(m => { if (m.isMesh && m.geometry.type == 'PlaneGeometry') m.castShadow = false });
})();

// ---------- Gruenes Gewoelbe (innen, nachts) ----------
const MX = -9000, MUSEUM = grp('MUSEUM', MX);
let M_BARS = [], M_CASE, M_JW = [], M_WIN;
(function () {
  const g = MUSEUM, green = col('mgreen', '#46b878'), dkg = col('mdkg', '#2f8a5a');
  const mt = ctex(256, 256, (c, w) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? '#e8e2d6' : '#8a7a68'; c.fillRect(x * 128, y * 128, 128, 128) } });
  E.box(MX - 12, -.2, -12, MX + 12, 0, 12, E.lam('mfloor', {map: rep(mt, 10, 10)}), 0, g);
  E.box(MX - 12, 0, -6.4, MX + 12, 6, -6, green, 0, g);
  // goldene Rahmen + Spiegel an der Rueckwand
  for (const x of [-6, -2, 2, 6]) { E.box(MX + x - 1.4, 1.0, -6.0, MX + x + 1.4, 5.0, -5.92, GOLDM, 0, g); E.box(MX + x - 1.2, 1.2, -5.92, MX + x + 1.2, 4.8, -5.88, col('mirror', '#a8c8d8'), 0, g);
    for (let k = 0; k < 3; k++) { E.box(MX + x - .9, 1.9 + k * 1.0, -5.88, MX + x + .9, 1.96 + k * 1.0, -5.6, GOLDM, 0, g); gem(g, .07, MX + x - .5, 2.1 + k, -5.75); gem(g, .07, MX + x + .5, 2.1 + k, -5.75); ring(g, MX + x, 1.97 + k, -5.75, .06) } }
  E.box(MX - 12, 5.6, -5.95, MX + 12, 5.8, -5.7, GOLDM, 0, g);
  // linke Wand mit Fenster + Gitter
  E.box(MX - 8.4, 0, -12, MX - 8, 6, 8, green, 0, g);
  M_WIN = G(new THREE.PlaneGeometry(2.4, 2.8), new THREE.MeshBasicMaterial({color: '#0f1a3a', fog: false}), MX - 7.97, 3.0, -1.5, g); M_WIN.rotation.y = PI / 2;
  E.box(MX - 7.99, 1.5, -2.9, MX - 7.9, 1.6, -.1, col('sill', '#d8ccb0'), 0, g);
  for (let k = 0; k < 6; k++) { const b = G(new THREE.CylinderGeometry(.04, .04, 2.8, 8), col('bar', '#3a3f46'), MX - 7.88, 3.0, -2.5 + k * .4, g); M_BARS.push(b) }
  E.box(MX - 7.9, 4.35, -2.75, MX - 7.84, 4.45, -.25, col('bar', '#3a3f46'), 0, g); E.box(MX - 7.9, 1.6, -2.75, MX - 7.84, 1.7, -.25, col('bar', '#3a3f46'), 0, g);
  // Vitrine mit Garnitur in der Mitte
  E.box(MX - 1.4, 0, -2.2, MX + 1.4, 1.0, -.8, dkg, 0, g); E.box(MX - 1.35, 1.0, -2.15, MX + 1.35, 1.05, -.85, VELVET(), 0, g);
  M_JW = jewels(g, MX, 1.05, -1.5, 2.4, 1.2, 7).concat([gem(g, .12, MX, 1.2, -1.9), necklace(g, MX + .7, 1.07, -1.3, .2, 9)]);
  M_CASE = G(new THREE.BoxGeometry(2.7, 1.1, 1.4), GLASS, MX, 1.6, -1.5, g);
  G(new THREE.BoxGeometry(2.8, .06, 1.5), GOLDM, MX, 2.18, -1.5, g);
  g.traverse(m => { if (m.isMesh) m.castShadow = false });
})();
function museumState(o = {}) { M_CASE.visible = !o.smash; M_JW.forEach(j => j.visible = !o.empty);
  M_BARS.forEach((b, k) => { const gap = o.cut && (k == 2 || k == 3); b.visible = !gap }) }

// ---------- Schloss aussen (nachts) + Tiefgarage ----------
const CX = -10000, CASTLE = grp('CASTLE', CX);
let C_LAMPS = [], C_BOX, C_GCAR, C_WINBARS = [];
(function () {
  const g = CASTLE, st = E.lam('cstone', {map: rep(stoneHD(), 6, 2)});
  E.box(CX - 60, -.06, -4, CX + 60, 0, 14, col('cplaza', '#8a8a92'), 0, g);
  E.box(CX - 40, 0, -16, CX + 20, 14, -4, st, 0, g);
  E.box(CX - 40, 14, -16, CX + 20, 15, -4.5, col('ctrim', '#c8bca8'), 0, g);
  G(new THREE.CylinderGeometry(3, 3, 26, 20), st, CX + 14, 13, -8, g); G(new THREE.ConeGeometry(3.6, 7, 20), col('croof', '#3a5a4a'), CX + 14, 29.5, -8, g);
  for (const x of [-30, -20, -10, 0]) for (const y of [2.2, 7.5, 11.5]) { E.box(CX + x - 1.1, y, -4.02, CX + x + 1.1, y + 2.4, -3.98, basic('#141c34'), 0, g) }
  // Fenster mit Gitter (Erdgeschoss x=-10)
  for (let k = 0; k < 6; k++) C_WINBARS.push(G(new THREE.CylinderGeometry(.045, .045, 2.4, 8), col('cbar', '#b8bcc4'), CX - 10.9 + k * .36, 3.4, -3.85, g));
  // Strassenlaternen
  for (const x of [-34, -22, -4, 8]) C_LAMPS.push(lampPost(g, CX + x, 2.5));
  // Stromkasten an der Bruecke (rechts)
  C_BOX = new THREE.Group(); C_BOX.position.set(CX + 4, 0, 6); g.add(C_BOX);
  G(new THREE.BoxGeometry(1.2, 1.6, .6), col('pbox', '#8a9098'), 0, .8, 0, C_BOX); G(new THREE.PlaneGeometry(.5, .5), signMat('⚡', '#ffd166', '#241726', 128, 128, 100), 0, 1.2, .31, C_BOX);
  for (let x = 0; x < 30; x += .7) G(new THREE.CylinderGeometry(.06, .06, 1, 6), col('brail', '#c8bca8'), CX + 6 + x, .5, 7.5, g);
  E.box(CX + 6, 1, 7.4, CX + 36, 1.15, 7.6, col('brail', '#c8bca8'), 0, g);
  // Tiefgarage (x +60)
  const gx = CX + 60;
  E.box(gx - 14, -.1, -10, gx + 14, 0, 10, col('gfloor', '#5a5e66'), 0, g);
  E.box(gx - 14, 0, -10.4, gx + 14, 3.2, -10, col('gwall', '#8a8e96'), 0, g);
  for (const x of [-8, 0, 8]) E.box(gx + x - .35, 0, -4.35, gx + x + .35, 3.2, -3.65, col('gpil', '#a8acb4'), 0, g);
  for (let x = -12; x < 13; x += 3) E.box(gx + x, .002, -9, gx + x + .1, .012, -5, basic('#e8e8e8'), 0, g);
  C_GCAR = car(g, '#3a3f4a'); C_GCAR.position.set(gx, 0, -6.8);
})();
function castleState(t, o = {}) { C_LAMPS.forEach(l => l.material = o.dark ? LAMP_OFF : LAMP_ON); C_WINBARS.forEach((b, k) => b.visible = !(o.cut && (k == 2 || k == 3))) }
const LAMP_ON = basic('#ffe2a0'), LAMP_OFF = basic('#3a3a44');
const GX = CX + 60;

// ---------- Autobahnrand (Antwerpen, Muell + Sandwich) ----------
const RDX = -11000, ROADSIDE = grp('ROADSIDE', RDX);
let SANDWICH, TRASHBAG;
(function () {
  const g = ROADSIDE;
  E.box(RDX - 80, -.1, -60, RDX + 80, 0, 30, E.lam('rgrass', {map: rep(grassHD(), 20, 12)}), 0, g);
  E.box(RDX - 80, -.05, -8, RDX + 80, .02, 0, col('hwy', '#5a5e68'), 0, g);
  for (let x = -76; x < 80; x += 6) E.box(RDX + x, .025, -4.1, RDX + x + 3, .03, -3.9, basic('#e8e8e8'), 0, g);
  E.box(RDX - 80, .5, .2, RDX + 80, .75, .35, col('grail', '#c8ccd4'), 0, g);
  for (let x = -78; x < 80; x += 3) E.box(RDX + x, 0, .22, RDX + x + .12, .6, .32, col('grpost', '#8a8e96'), 0, g);
  for (let k = 0; k < 16; k++) { const x = -40 + k * 6 + 2 * MG.rnd(k), z = -14 - 6 * MG.rnd(k * 2); G(new THREE.CylinderGeometry(.15, .2, 1.6, 8), col('trunk', '#7a5a38'), RDX + x, .8, z, g); G(new THREE.ConeGeometry(1.3, 3.4, 10), col('pine', k % 2 ? '#2f7a44' : '#3a8a4a'), RDX + x, 3, z, g) }
  for (let k = 0; k < 8; k++) { const b = G(new THREE.SphereGeometry(.7, 12, 10), col('bush', '#4a9a4a'), RDX + (k < 4 ? -14 + k * 2.2 : 6 + k * 2.2), .4, 1.6 + MG.rnd(k * 5) * 1.5, g); b.scale.y = .7 }
  // Muellsack
  TRASHBAG = new THREE.Group(); TRASHBAG.position.set(RDX, 0, 2.2); g.add(TRASHBAG);
  const b = G(new THREE.SphereGeometry(.45, 18, 14), col('tbag', '#2a3a2e'), 0, .38, 0, TRASHBAG); b.scale.set(1, .85, .9);
  G(new THREE.ConeGeometry(.14, .3, 10), col('tbag', '#2a3a2e'), 0, .86, 0, TRASHBAG);
  // halb gegessenes Sandwich (auf dem Boden vor dem Sack)
  SANDWICH = new THREE.Group(); SANDWICH.position.set(RDX + .75, 0, 2.75); SANDWICH.rotation.y = -.5; g.add(SANDWICH);
  const bread = col('bread', '#e0a860'), crumb = col('crumb', '#f4e2b8');
  G(new THREE.BoxGeometry(.5, .08, .32), bread, 0, .05, 0, SANDWICH); G(new THREE.BoxGeometry(.3, .08, .32), bread, -.1, .2, 0, SANDWICH);
  for (let k = 0; k < 3; k++) G(new THREE.CylinderGeometry(.09, .09, .03, 14), col('salami', '#c04050'), -.15 + k * .14, .12, .03, SANDWICH);
  G(new THREE.BoxGeometry(.52, .03, .34), col('lettuce', '#6ac050'), 0, .1, 0, SANDWICH);
})();

// ---------- Gerichtssaal ----------
const KX = -12000, COURT = grp('COURT', KX);
(function () {
  const g = COURT, wood = col('cwood', '#7a5236'), dk = col('cwdk', '#5a3a26');
  E.box(KX - 12, -.2, -12, KX + 12, 0, 12, E.lam('cfloor', {map: rep(planksHD(), 6, 6)}), 0, g);
  E.box(KX - 12, 0, -6.4, KX + 12, 6, -6, col('cwall', '#d8c8a8'), 0, g);
  E.box(KX - 12, 0, -6.0, KX + 12, 2.2, -5.9, wood, 0, g);
  for (const x of [-9, -5, 5, 9]) E.box(KX + x - .4, 0, -5.9, KX + x + .4, 6, -5.6, dk, 0, g);
  E.box(KX - 3, 0, -5.2, KX + 3, 1.6, -3.8, wood, 0, g);     // Richterbank
  E.box(KX - 3.1, 1.6, -5.3, KX + 3.1, 1.72, -3.7, dk, 0, g);
  E.box(KX - .6, 0, -5.9, KX + .6, 4.4, -5.85, col('ccrest', '#c9a23c'), 0, g);
  const sc = G(new THREE.CircleGeometry(.55, 24), GOLDM, KX, 3.7, -5.83, g);
  E.box(KX + 3.6, 0, -1.2, KX + 6.4, 1.1, -1.0, wood, 0, g);   // Anklagebank (Front)
  E.box(KX + 3.6, 0, -2.6, KX + 3.8, 1.1, -1.0, wood, 0, g); E.box(KX + 6.2, 0, -2.6, KX + 6.4, 1.1, -1.0, wood, 0, g);
  G(new THREE.CylinderGeometry(.06, .06, .5, 8), dk, KX + 1.6, 1.97, -4.4, g).rotation.z = PI / 2;   // Hammer
  g.traverse(m => { if (m.isMesh) m.castShadow = false });
})();
const KXc = (x, y, z) => [KX + x, y, z];
