// ===================== Sets =====================
// Textur-Helfer: Schild mit Text
function signTex(txt, bg = '#241726', fg = '#ffd166', w = 640, h = 160, fs = 92) {
  return ctex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 10; c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = fg; c.font = `900 ${fs}px IB,Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 4) });
}
const signMat = (txt, bg, fg, w, h, fs) => new THREE.MeshBasicMaterial({map: signTex(txt, bg, fg, w, h, fs), fog: false});
// Erdschichten-Textur (Querschnitt)
const SOILTEX = ctex(512, 512, (c, w, h) => {
  const bands = ['#8a5a3a', '#7a4e32', '#6c442c', '#5e3a26', '#523222'];
  bands.forEach((b, k) => { c.fillStyle = b; c.fillRect(0, k * h / 5, w, h / 5 + 1) });
  for (let k = 0; k < 160; k++) { const x = MG.rnd(k * 1.7) * w, y = MG.rnd(k * 2.9) * h, r = 3 + 9 * MG.rnd(k * 4.1); c.fillStyle = k % 3 ? '#9a7a5a' : '#4a2e1e'; c.beginPath(); c.ellipse(x, y, r * 1.4, r, MG.rnd(k) * 3, 0, 7); c.fill() }
});
const TUNTEX = ctex(256, 256, (c, w, h) => { c.fillStyle = '#b08058'; c.fillRect(0, 0, w, h); for (let k = 0; k < 60; k++) { c.fillStyle = k % 2 ? '#c09068' : '#9a6c48'; c.beginPath(); c.arc(MG.rnd(k * 3.3) * w, MG.rnd(k * 5.1) * h, 4 + 10 * MG.rnd(k), 0, 7); c.fill() } });
const BOXWALL = ctex(512, 512, (c, w, h) => { c.fillStyle = '#7a8088'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { const X = x * 85 + 4, Y = y * 64 + 4; c.fillStyle = '#b8bec6'; c.fillRect(X, Y, 77, 56); c.strokeStyle = '#5a6068'; c.lineWidth = 3; c.strokeRect(X, Y, 77, 56);
    c.fillStyle = '#3a3f46'; c.beginPath(); c.arc(X + 62, Y + 28, 6, 0, 7); c.fill(); c.fillStyle = '#d9a631'; c.fillRect(X + 10, Y + 22, 22, 12) } });
const WOOD = () => E.lam('beam', {map: rep(planksHD(), 1, 1)});

const CASHTEX = ctex(128, 128, (c, w) => { c.fillStyle = '#5fae5a'; c.fillRect(0, 0, w, w); c.fillStyle = '#3f8a42'; for (let y = 0; y < w; y += 12) c.fillRect(0, y, w, 3); c.fillStyle = '#f2e6b8'; c.fillRect(0, 52, w, 22) });
const CASHMAT = new THREE.MeshBasicMaterial({map: CASHTEX, fog: false});
// ---------- Tresorraum (generisch) ----------
const VX = -1000, VAULT = grp('VAULT', VX);
let VDOOR, VHOLE, VNOTE, VCASH = [], VDRAW = [];
(function () {
  const g = VAULT, bw = E.lam('boxwall', {map: rep(BOXWALL, 1, 1)});
  E.box(VX - 8, -.2, -8, VX + 8, 0, 8, col('vfloor', '#8a8e96'), 0, g);
  E.box(VX - 4, 0, -4.4, VX + 4, 3.6, -4, bw, 2.4, g);
  E.box(VX - 4.4, 0, -4.4, VX - 4, 3.6, 4, bw, 2.4, g);
  E.box(VX + 4, 0, -4.4, VX + 4.4, 3.6, 4, col('vside', '#6a7078'), 0, g);
  // runde Tresortuer rechts
  VDOOR = new THREE.Group(); VDOOR.position.set(VX + 3.95, 1.6, -1.2); g.add(VDOOR);
  const d = G(new THREE.CylinderGeometry(1.25, 1.25, .25, 40), col('vdoor', '#b8bec6'), 0, 0, 0, VDOOR); d.rotation.z = PI / 2;
  const hub = G(new THREE.CylinderGeometry(.25, .25, .3, 20), col('vhub', '#d9a631'), -.12, 0, 0, VDOOR); hub.rotation.z = PI / 2;
  for (let k = 0; k < 3; k++) { const s = G(new THREE.BoxGeometry(.06, 1.1, .08), col('vspoke', '#d9a631'), -.2, 0, 0, VDOOR); s.rotation.x = k * PI / 3 }
  // Loch im Boden
  VHOLE = G(new THREE.CircleGeometry(.6, 24), basic('#1a1016'), VX - 1.2, .01, -1.2, g); VHOLE.rotation.x = -PI / 2;
  VHOLE.rim = []; for (let k = 0; k < 9; k++) { const r = G(new THREE.BoxGeometry(.22, .1, .16), col('rubble', '#9a9aa4'), VX - 1.2 + .72 * Math.cos(k * .7), .05, -1.2 + .72 * Math.sin(k * .7), g); r.rotation.y = k; VHOLE.rim.push(r) }
  // herausgezogene Schliessfaecher (sichtbar je nach Shot)
  for (let k = 0; k < 14; k++) { const x = VX - 3.4 + (k % 7) * 1.0, y = .6 + Math.floor(k / 7) * 1.25;
    const b = G(new THREE.BoxGeometry(.5, .3, .5), col('drawer', '#c8ced6'), x, y, -3.75, g); VDRAW.push(b) }
  // Geldstapel (Fortaleza)
  for (let k = 0; k < 24; k++) { const x = VX - 2.6 + (k % 6) * .55, z = -2.6 + Math.floor(k / 6) * .55; const h = .25 + .5 * MG.rnd(k * 3.1);
    const c = G(new THREE.BoxGeometry(.42, h, .42), CASHMAT, x, h / 2, z, g); VCASH.push(c) }
  // Botschaft an der Wand
  VNOTE = G(new THREE.PlaneGeometry(4.4, 1.17), new THREE.MeshBasicMaterial({transparent: true, fog: false}), VX - 1.0, 2.6, -3.95, g); VNOTE.visible = false;
  // Lampe
  G(new THREE.SphereGeometry(.12, 12, 8), basic('#fff6d8'), VX, 3.5, -1, g);
  E.box(VX - 4.4, 3.6, -4.4, VX + 4.4, 3.8, 4, col('vceil', '#5a6068'), 0, g);
  g.traverse(m => { if (m.isMesh) m.castShadow = false });
})();
const NOTE_NI = ctex(1024, 270, (c, w, h) => { c.font = '900 78px IB,Arial'; c.fillStyle = '#e8303a'; c.textAlign = 'center'; c.fillText('SANS ARMES, NI HAINE,', w / 2, 110); c.fillText('NI VIOLENCE', w / 2, 220) });
const NOTE_AC = ctex(1024, 270, (c, w, h) => { c.fillStyle = '#f4efe2'; c.fillRect(0, 0, w, h); c.font = '900 50px IB,Arial'; c.fillStyle = '#241726'; c.textAlign = 'center';
  c.fillText('EN BARRIO DE RICACHONES,', w / 2, 80); c.fillText('SIN ARMAS NI RENCORES,', w / 2, 150); c.fillText('ES SOLO PLATA Y NO AMORES', w / 2, 220) });
function vaultState(o = {}) {
  VHOLE.visible = !!o.hole; VHOLE.rim.forEach(r => r.visible = !!o.hole);
  VDRAW.forEach((b, k) => { b.visible = k < (o.drawers || 0); b.position.z = -3.75 + (o.out || .25) });
  VCASH.forEach((c, k) => { c.visible = k < (o.cash || 0) });
  VNOTE.visible = !!o.note; if (o.note) { VNOTE.material.map = o.note; VNOTE.material.needsUpdate = true }
}

// ---------- Strasse (generisch, Tag/Nacht) ----------
const SX = -2000, STREET = grp('STREET', SX);
let ST_SIGN, ST_BSIGN, POLICE = [], TRUCK, MOTO, STCAR;
(function () {
  const g = STREET;
  E.box(SX - 60, -.06, -2, SX + 60, 0, 14, col('stroad', '#5a5e68'), 0, g);
  E.box(SX - 60, 0, -4, SX + 60, .15, -2, col('stwalk', '#a8a8b0'), 0, g);
  for (let x = -58; x < 60; x += 4) E.box(SX + x, .001, 5.9, SX + x + 2, .01, 6.1, basic('#e8e8e8'), 0, g);
  const house = (a, b, h, wall, key) => { const w = b - a, fac = facadeHD(key, w, h, {wall, shutter: '#4a5a7a', door: false}), plain = col('sw' + wall, wall);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 10), [plain, plain, plain, plain, E.lam('sf' + key, {map: fac}), plain]); m.position.set(SX + (a + b) / 2, h / 2, -9); g.add(m) };
  house(-30, -12, 9, '#e8c8a0', 'st1'); house(-12, -5, 8, '#d8b8a0', 'st2');      // Laden / Haus links (x -12..-5)
  house(-5, 1, 7, '#c8d8e0', 'st3');                                               // Zwischenhaus
  house(1, 11, 10, '#e6dcc4', 'st4'); house(11, 30, 8, '#e0b8b8', 'st5');           // Bank x 1..11
  for (let k = 0; k < 5; k++) G(new THREE.CylinderGeometry(.3, .32, 5.5, 14), col('stcol', '#f2ead8'), SX + 2.2 + k * 1.9, 2.75, -3.6, g);
  E.box(SX + 1.4, 5.5, -4.2, SX + 10.6, 6.1, -3.3, col('stent', '#d8ccb0'), 0, g);
  ST_BSIGN = G(new THREE.PlaneGeometry(6, 1.1), signMat('BANK', '#f2ead8', '#241726', 900, 170, 96), SX + 6, 6.9, -3.95, g);
  ST_SIGN = G(new THREE.PlaneGeometry(4.4, 1.0), signMat('SHOP', '#241726', '#ffd166'), SX - 8.5, 3.4, -3.95, g);
  E.box(SX - 10.2, .15, -4.02, SX - 6.8, 2.6, -3.98, col('stdoor', '#3a2e3a'), 0, g);
  for (const x of [-20, -2, 14, 26]) { G(new THREE.CylinderGeometry(.07, .09, 4.2, 10), col('stpost', '#2a2e3a'), SX + x, 2.1, -2.4, g); G(new THREE.SphereGeometry(.26, 14, 10), basic('#ffe2a0'), SX + x, 4.4, -2.4, g) }
  // Polizeiautos
  for (let k = 0; k < 3; k++) { const c = new THREE.Group(); c.position.set(SX + 1 + k * 5, 0, 3 + (k % 2) * 1.6); c.rotation.y = .3 - k * .3; g.add(c);
    G(new THREE.BoxGeometry(4.2, .6, 1.8), col('pcar', '#f2f4f8'), 0, .62, 0, c); G(new THREE.BoxGeometry(2.0, .5, 1.6), col('pcar2', '#2e3a5e'), -.3, 1.15, 0, c);
    for (const [x, z] of [[1.3, .9], [1.3, -.9], [-1.3, .9], [-1.3, -.9]]) G(new THREE.CylinderGeometry(.34, .34, .25, 16), col('tyre', '#1c1c22'), x, .34, z, c).rotation.x = PI / 2;
    c.light = G(new THREE.BoxGeometry(.5, .14, .3), basic('#3a7aff'), -.3, 1.47, 0, c); POLICE.push(c) }
  // Autotransporter mit Pickups
  TRUCK = new THREE.Group(); g.add(TRUCK);
  G(new THREE.BoxGeometry(2.4, 2.2, 2.4), col('cab', '#e05a3a'), 6.2, 1.5, 0, TRUCK); G(new THREE.BoxGeometry(.1, .9, 2.0), col('cabwin', '#4a6a9a'), 7.42, 2.0, 0, TRUCK);
  E.box(-6, .7, -1.2, 5, .95, 1.2, col('trailer', '#5a5e68'), 0, TRUCK);
  for (const x of [-4.6, -1.4, 3, 6.2]) for (const z of [-1.1, 1.1]) G(new THREE.CylinderGeometry(.45, .45, .3, 16), col('tyre', '#1c1c22'), x, .45, z, TRUCK).rotation.x = PI / 2;
  TRUCK.picks = [];
  for (const [x, c] of [[-3.6, '#3f6fb5'], [.2, '#e8e8ee'], [3.2, '#35a862']]) { const p = new THREE.Group(); p.position.set(x, .95, 0); TRUCK.add(p);
    G(new THREE.BoxGeometry(3.0, .5, 1.5), col('pk' + c, c), 0, .45, 0, p); G(new THREE.BoxGeometry(1.2, .5, 1.4), col('pk' + c, c), .55, .95, 0, p);
    for (const [xx, z] of [[1, .7], [1, -.7], [-1, .7], [-1, -.7]]) G(new THREE.CylinderGeometry(.28, .28, .2, 14), col('tyre', '#1c1c22'), xx, .25, z, p).rotation.x = PI / 2; TRUCK.picks.push(p) }
  // geparktes Auto + Motorrad (Nice)
  STCAR = new THREE.Group(); STCAR.position.set(SX - 8.5, 0, -.8); g.add(STCAR);
  G(new THREE.BoxGeometry(4.0, .6, 1.8), col('stcar', '#c0303a'), 0, .62, 0, STCAR); G(new THREE.BoxGeometry(2.0, .55, 1.6), col('stcar', '#c0303a'), -.2, 1.2, 0, STCAR);
  for (const [x, z] of [[1.3, .9], [1.3, -.9], [-1.3, .9], [-1.3, -.9]]) G(new THREE.CylinderGeometry(.34, .34, .25, 16), col('tyre', '#1c1c22'), x, .34, z, STCAR).rotation.x = PI / 2;
  MOTO = new THREE.Group(); g.add(MOTO);
  for (const x of [-.6, .6]) G(new THREE.TorusGeometry(.3, .07, 8, 20), col('tyre', '#1c1c22'), x, .37, 0, MOTO);
  G(new THREE.BoxGeometry(1.1, .25, .3), col('moto', '#ffd166'), 0, .75, 0, MOTO);
  G(new THREE.BoxGeometry(.08, .5, .5), col('motobar', '#2a2e3a'), .55, 1.0, 0, MOTO);
})();
const SIGNS = {};
function streetState(o = {}) {
  if (o.sign) { if (!SIGNS[o.sign]) SIGNS[o.sign] = signTex(o.sign, '#241726', '#ffd166', 640, 160, o.sign.length > 10 ? 64 : 88); ST_SIGN.material.map = SIGNS[o.sign]; ST_SIGN.material.needsUpdate = true }
  if (o.bank) { const k = 'b' + o.bank; if (!SIGNS[k]) SIGNS[k] = signTex(o.bank, '#f2ead8', '#241726', 900, 170, o.bank.length > 14 ? 70 : 96); ST_BSIGN.material.map = SIGNS[k]; ST_BSIGN.material.needsUpdate = true }
  POLICE.forEach(c => c.visible = !!o.police);
  TRUCK.visible = !!o.truck; STCAR.visible = !!o.car; MOTO.visible = !!o.moto;
}

