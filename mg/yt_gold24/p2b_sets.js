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
