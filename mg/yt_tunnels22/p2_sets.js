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
// ---------- Querschnitt (Tunnel unter der Strasse) ----------
// cfg: {len, depth, start:'shop'|'garage'|'house'|'sewer', sl (Schild Start), bl (Schild Bank), mid (Anzahl Zwischenhaeuser), long}
const CUTS = {};
function makeCut(name, x0, cfg) {
  const g = grp(name, x0), len = cfg.len, ty = -(cfg.depth || 3), th = 1.7, y0 = ty - th / 2, y1 = ty + th / 2;
  const xs = x0, xb = x0 + len;   // Schacht Start / Bank-Tresor
  const soil = new THREE.MeshBasicMaterial({map: rep(SOILTEX, 1, 1), color: '#d8c8c0', fog: false}), tun = new THREE.MeshBasicMaterial({map: rep(TUNTEX, 1, 1), fog: false}), beam = WOOD();
  const X0 = xs - 14, X1 = xb + 16, D = -12;
  // Erde: oben, unten, Rueckwand (z -1.4 .. -1.2 = Tunnel-Rueckwand)
  const soilBox = (a, b, c, d) => E.box(a, b, -1.3, c, d, 0, soil, 3, g);
  soilBox(X0, D, X1, y0);                          // unter dem Tunnel
  soilBox(X0, y1, xs - .7, 0); soilBox(xs + .7, y1, xb - 2.6, 0);   // ueber dem Tunnel (Schacht bei xs frei)
  soilBox(xb + 2.6, y1, X1, 0);
  soilBox(X0, y0, xs - .7, y1);                    // links vom Schacht
  E.box(X0, D, -4, X1, 0, -1.3, tun, 2.5, g);        // Rueckwand (heller)
  // Schacht am Start (senkrecht von der Oberflaeche / vom Keller)
  // Tresorraum unter der Bank (x xb-2.6 .. xb+2.6, y y0 .. y1+1.4)
  const vy0 = y0, vy1 = y1 + 1.4;
  soilBox(xb - 2.6, vy1, xb + 2.6, 0);
  E.box(xb - 2.6, vy0, -4, xb + 2.6, vy1, -1.25, new THREE.MeshBasicMaterial({map: rep(BOXWALL, 1, 1), color: '#e8e8f0', fog: false}), 2.6, g);
  E.box(xb - 2.7, vy0 - .1, -1.3, xb + 2.7, vy0, 0, col('vaultfloor', '#8a8e96'), 0, g);
  E.box(xb + 2.4, vy0, -1.3, xb + 2.6, vy1, 0, col('vaultside', '#6a7078'), 0, g);
  // Filler (noch nicht gegrabener Teil) – wird ueber scale.x gesteuert
  const fill = new THREE.Mesh(new THREE.BoxGeometry(1, th, 1.3), soil); fill.position.set(0, ty, -.65); g.add(fill);
  // Stuetzbalken + Lampen entlang des Tunnels
  const beams = [], step = cfg.long ? 2.4 : 1.3;
  for (let x = xs + 1; x < xb - 2.7; x += step) {
    const b = new THREE.Group(); b.position.set(x, 0, 0); g.add(b);
    G(new THREE.BoxGeometry(.12, th, .12), beam, 0, ty, -1.15, b);
    G(new THREE.BoxGeometry(.14, .12, 1.2), beam, 0, y1 - .06, -.65, b);
    if (Math.round((x - xs) / step) % 3 == 0) G(new THREE.SphereGeometry(.07, 10, 8), basic('#ffe9a8'), 0, y1 - .2, -.9, b);
    beams.push(b);
  }
  // Oberflaeche: Gehweg/Strasse + Haeuser (Fassaden zeigen nach +z, Front bei z=-1.3)
  E.box(X0, -.05, -14, X1, 0, -1.3, col('pave', '#9a9aa4'), 0, g);
  const house = (a, b, h, wall, key, shutter = '#4a5a7a') => { const w = b - a, fac = facadeHD(key, w, h, {wall, shutter, door: false}), plain = col('hw' + wall, wall);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 8), [plain, plain, plain, plain, E.lam('hf' + key, {map: fac}), plain]); m.position.set((a + b) / 2, h / 2, -5.3); g.add(m); return m };
  // Startgebaeude
  const sW = cfg.start == 'garage' ? 7 : 5;
  if (cfg.start != 'sewer') {
    if (cfg.start == 'garage') { E.box(xs - sW / 2, 0, -9.3, xs + sW / 2, 3.2, -1.3, col('garage', '#8a8e96'), 0, g); E.box(xs - 2.2, .2, -1.32, xs + 1.2, 2.4, -1.28, col('garageopen', '#2a2e36'), 0, g) }
    else house(xs - sW / 2, xs + sW / 2, cfg.start == 'house' ? 4.2 : 7.5, cfg.start == 'house' ? '#e8d2a8' : '#d8b8a0', name + 's');
    const sg = G(new THREE.PlaneGeometry(3.6, .9), signMat(cfg.sl, '#241726', '#ffd166', 640, 160, cfg.sl.length > 10 ? 64 : 88), xs, cfg.start == 'garage' ? 2.75 : 3.2, -1.2, g);
    // Kellerschacht: Leiter
    for (const dx of [-.3, .3]) G(new THREE.BoxGeometry(.06, -y0, .06), beam, xs + dx, y0 / 2, -.5, g);
    for (let y = y0 + .3; y < -.1; y += .35) G(new THREE.BoxGeometry(.6, .05, .05), beam, xs, y, -.5, g);
  }
  // Zwischenhaeuser
  const nMid = Math.max(1, Math.floor((len - 7) / 7)), mw = (len - sW / 2 - 4.5) / nMid;
  const walls = ['#e8c8a0', '#c8d8e0', '#e0b8b8', '#d0e0c0', '#e8dcc0'];
  for (let k = 0; k < nMid; k++) house(xs + sW / 2 + k * mw + .05, xs + sW / 2 + (k + 1) * mw - .05, 6 + 2 * MG.rnd(k + x0), walls[k % 5], name + 'm' + k);
  // Bank (Saeulen + Schild)
  house(xb - 4.5, xb + 4.5, 9, '#e6dcc4', name + 'b', '#5a6a8a');
  for (let k = 0; k < 4; k++) G(new THREE.CylinderGeometry(.28, .3, 5, 14), col('bcol', '#f2ead8'), xb - 2.4 + k * 1.6, 2.5, -1.0, g);
  E.box(xb - 3.2, 5, -1.4, xb + 3.2, 5.6, -.7, col('bent', '#d8ccb0'), 0, g);
  G(new THREE.PlaneGeometry(5.2, 1.0), signMat(cfg.bl, '#f2ead8', '#241726', 900, 170, cfg.bl.length > 14 ? 70 : 96), xb, 6.3, -1.25, g);
  // Strasse vor den Haeusern (Front)
  E.box(X0, -.06, 0, X1, 0, 6, col('road', '#5a5e68'), 0, g);
  // Abwasserkanal (Nice / Acassuso): Rohr-Querschnitt unter dem Startpunkt
  if (cfg.start == 'sewer') { const c = G(new THREE.CylinderGeometry(1.4, 1.4, .1, 32), col('sewerin', '#3a4a4a'), xs - 1.2, ty - .4, -.02, g); c.rotation.x = PI / 2;
    const w = G(new THREE.CylinderGeometry(1.4, 1.4, .12, 32, 1, false, PI * .62, PI * .76), col('sewerwater', '#3f8f8a'), xs - 1.2, ty - .4, .0, g); w.rotation.x = PI / 2; w.rotation.z = PI; }
  if (cfg.rails) for (const z of [-.85, -.45]) E.box(xs + .7, y0 + .02, z - .03, xb - 2.6, y0 + .08, z + .03, col('rail', '#9aa0a8'), 0, g);
  const cash = [];
  if (cfg.cash) for (let k = 0; k < 10; k++) { const h = .3 + .4 * MG.rnd(k * 2.2); cash.push(G(new THREE.BoxGeometry(.42, h, .42), CASHMAT, xb - 1.8 + (k % 5) * .55, vy0 + h / 2, -.5 - Math.floor(k / 5) * .5, g)) }
  const o = {g, x0, xs, xb, ty, cash, y0, y1, len, fill, beams,
    setP(p) { const a = xs + .7, b = xb - 2.6, e = lerp(a, b, cl(p, 0, 1)); fill.visible = e < b - .01; fill.scale.x = Math.max(.01, b - e); fill.position.x = (e + b) / 2;
      beams.forEach(bm => bm.visible = bm.position.x < e); return e }};
  CUTS[name] = o; return o;
}
const CUT_BS = makeCut('CUT_BS', 1000, {len: 12, depth: 3, start: 'shop', sl: 'LE SAC', bl: 'LLOYDS BANK'});
const CUT_BE = makeCut('CUT_BE', 2000, {len: 30, depth: 3.2, start: 'garage', sl: 'PARKING', bl: 'VOLKSBANK'});
const CUT_SP = makeCut('CUT_SP', 3000, {len: 80, depth: 4, start: 'house', sl: 'FOR RENT', bl: 'BANCO DO BRASIL', long: true, rails: true});
const CUT_NI = makeCut('CUT_NI', 4000, {len: 9, depth: 4.5, start: 'sewer', sl: '', bl: 'SOCIETE GENERALE'});
const CUT_AC = makeCut('CUT_AC', 5000, {len: 9, depth: 3.5, start: 'sewer', sl: '', bl: 'BANCO RIO'});
const CUT_FO = makeCut('CUT_FO', 6000, {len: 50, depth: 4, start: 'house', sl: 'GRASS & LAWN', bl: 'BANCO CENTRAL', long: true, cash: true});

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

// ---------- Abwasserkanal (Blick entlang des Kanals, -z) ----------
const WX = -3000, SEWER = grp('SEWER', WX);
let RAFT;
(function () {
  const g = SEWER, brick = E.lam('swbrick', {map: rep(stoneHD(), 2, 6)});
  const arch = new THREE.CylinderGeometry(2.6, 2.6, 80, 28, 1, true, -PI / 2, PI); arch.rotateX(PI / 2);
  const a = new THREE.Mesh(arch, brick); a.material.side = THREE.DoubleSide; a.position.set(WX, 1.2, -30); a.rotation.z = 0; g.add(a);
  E.box(WX - 2.6, -.4, -70, WX - 1.3, .3, 10, col('swwalk', '#7a7a82'), 0, g);
  E.box(WX + 1.3, -.4, -70, WX + 2.6, .3, 10, col('swwalk', '#7a7a82'), 0, g);
  const water = G(new THREE.PlaneGeometry(2.6, 80), E.lam('swwater', {map: ctex(128, 512, (c, w, h) => { c.fillStyle = '#2f6f6a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#5fa8a0'; c.lineWidth = 3; for (let y = 10; y < h; y += 26) { c.beginPath(); c.moveTo(10 + 30 * MG.rnd(y), y); c.lineTo(50 + 60 * MG.rnd(y + 1), y); c.stroke() } })}), WX, -.1, -30, g); water.rotation.x = -PI / 2;
  E.box(WX - 2.6, -1, -70, WX + 2.6, -.3, 10, col('swbed', '#2a3a3a'), 0, g);
  for (let z = 4; z > -66; z -= 7) G(new THREE.SphereGeometry(.1, 10, 8), basic('#ffe9a8'), WX - 2.2, 2.4, z, g);
  RAFT = new THREE.Group(); g.add(RAFT);
  const r = G(new THREE.TorusGeometry(.55, .22, 10, 24), col('raft', '#e8702a'), 0, .05, 0, RAFT); r.rotation.x = PI / 2; r.scale.set(1, 1.7, 1);
  G(new THREE.BoxGeometry(.9, .08, 1.6), col('raftfloor', '#c0601f'), 0, -.05, 0, RAFT);
  G(new THREE.BoxGeometry(.5, .35, .5), col('loot', '#3a3f46'), 0, .2, .35, RAFT);
})();

// ---------- Funkraum (Baker Street) ----------
const RX = -4000, RADIO = grp('RADIO', RX);
let REELS = [];
(function () {
  const g = RADIO;
  E.box(RX - 8, -.2, -8, RX + 8, 0, 8, E.lam('rrfloor', {map: rep(planksHD(), 4, 4)}), 0, g);
  E.box(RX - 8, 0, -4.4, RX + 8, 4, -4, col('rrwall', '#c8b89a'), 0, g);
  E.box(RX - 4.4, 0, -8, RX - 4, 4, 8, col('rrwall2', '#b8a88a'), 0, g);
  E.box(RX - 1.6, 0, -3.6, RX + 1.6, .85, -2.6, col('rrdesk', '#6a4a34'), 0, g);
  E.box(RX - 1.7, .85, -3.7, RX + 1.7, .93, -2.5, col('rrdesktop', '#4a3426'), 0, g);
  const rt = ctex(512, 256, (c, w, h) => { c.fillStyle = '#3a3f46'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2e2a8'; c.fillRect(30, 30, 300, 90); c.strokeStyle = '#241726'; c.lineWidth = 4;
    for (let x = 50; x < 320; x += 24) { c.beginPath(); c.moveTo(x, 90); c.lineTo(x, 110); c.stroke() } c.strokeStyle = '#e8303a'; c.lineWidth = 6; c.beginPath(); c.moveTo(200, 40); c.lineTo(200, 115); c.stroke();
    c.fillStyle = '#c8ced6'; for (const [x, y] of [[400, 80], [460, 80], [400, 180], [460, 180], [80, 190], [180, 190]]) { c.beginPath(); c.arc(x, y, 24, 0, 7); c.fill() } });
  const radio = new THREE.Mesh(new THREE.BoxGeometry(1.2, .6, .45), [col('rbx', '#3a3f46'), col('rbx', '#3a3f46'), col('rbx', '#3a3f46'), col('rbx', '#3a3f46'), E.lam('rface', {map: rt}), col('rbx', '#3a3f46')]);
  radio.position.set(RX - .7, 1.23, -3.3); g.add(radio);
  G(new THREE.CylinderGeometry(.015, .015, 1.4, 6), col('ant', '#2a2e3a'), RX - 1.1, 2.2, -3.4, g);
  E.box(RX + .2, .93, -3.5, RX + 1.3, 1.15, -2.9, col('tape', '#8a8e96'), 0, g);
  for (const x of [.45, 1.05]) { const r = G(new THREE.CylinderGeometry(.2, .2, .04, 20), col('reel', '#241726'), RX + x, 1.18, -3.2, g); REELS.push(r) }
  const win = G(new THREE.PlaneGeometry(2.2, 1.6), new THREE.MeshBasicMaterial({map: ctex(512, 360, (c, w, h) => { c.fillStyle = '#1b2c5a'; c.fillRect(0, 0, w, h); for (let k = 0; k < 14; k++) { const x = k * 38, bh = 80 + 180 * MG.rnd(k * 2.3); c.fillStyle = '#0d1633'; c.fillRect(x, h - bh, 34, bh); c.fillStyle = '#ffd88a'; for (let y = h - bh + 10; y < h; y += 22) if (MG.rnd(k + y) > .5) c.fillRect(x + 8, y, 8, 10) } }), fog: false}), RX + 2.6, 2.3, -3.95, g);
  E.box(RX + 1.4, 1.4, -4.0, RX + 3.8, 1.5, -3.9, col('sill', '#9a8a70'), 0, g);
  g.traverse(m => { if (m.isMesh) m.castShadow = false });
})();

// ---------- Schalterhalle (Acassuso) ----------
const LX = -5000, LOBBY = grp('LOBBY', LX);
(function () {
  const g = LOBBY;
  const mt = ctex(256, 256, (c, w) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? '#e8e2d6' : '#c8c0b0'; c.fillRect(x * 128, y * 128, 128, 128) } });
  E.box(LX - 10, -.2, -10, LX + 10, 0, 10, E.lam('lbfloor', {map: rep(mt, 8, 8)}), 0, g);
  E.box(LX - 10, 0, -5.4, LX + 10, 4.5, -5, col('lbwall', '#d8e4ea'), 0, g);
  E.box(LX - 5.4, 0, -10, LX - 5, 4.5, 10, col('lbwall2', '#c8d4da'), 0, g);
  E.box(LX - 4, 0, -3.6, LX + 4, 1.1, -2.8, col('counter', '#6a4a34'), 0, g);
  E.box(LX - 4.1, 1.1, -3.7, LX + 4.1, 1.2, -2.7, col('countertop', '#c9a23c'), 0, g);
  for (let k = 0; k < 4; k++) G(new THREE.PlaneGeometry(1.6, .5), signMat(['CAJA 1', 'CAJA 2', 'CAJA 3', 'CAJA 4'][k], '#3f6fb5', '#fff', 400, 120, 70), LX - 3 + k * 2, 2.6, -4.95, g);
  for (const x of [-2, 2]) G(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({color: '#9fc8e8', fog: false}), LX + x, 2.0, 4.9, g).rotation.y = PI;
})();
