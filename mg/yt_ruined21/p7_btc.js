// ===================== Sets HOME / DUMP / COURT: Newport (#2) =====================
const HX = 1500, HOME = grp('HOME', HX);
let DRAWER, DRIVE, BAG;
(function () {
  const g = HOME;
  BOXT(g, HX - 12, -.2, -12, HX + 12, 0, 12, E.lam('hfloor', {map: rep(planksHD(), 5, 5)}));
  const wall = col('hwall', '#b9d6c4');
  BOXT(g, HX - 12, 0, -5.6, HX + 12, 5, -5, wall); BOXT(g, HX - 6.6, 0, -12, HX - 6, 5, 12, wall); BOXT(g, HX + 6, 0, -12, HX + 6.6, 5, 12, wall);
  G(new THREE.PlaneGeometry(2.0, 1.6), basic('#cfe6ff'), HX - 2.6, 2.6, -4.98, g); BOXT(g, HX - 3.7, 1.7, -5.0, HX - 1.5, 1.8, -4.85, col('hsill', '#f2f2f2'));
  // Schreibtisch mit Schublade
  BOXT(g, HX - .2, 0, -4.4, HX + 2.2, .8, -3.4, col('hdesk', '#8a5a3a')); BOXT(g, HX - .3, .8, -4.5, HX + 2.3, .88, -3.3, col('hdesktop', '#6a4026'));
  DRAWER = new THREE.Group(); DRAWER.position.set(HX + 1.0, .55, -3.4); g.add(DRAWER);
  BOXT(DRAWER, -.5, -.18, -.8, .5, .18, 0, col('hdrawer', '#a06a42')); G(new THREE.BoxGeometry(.2, .05, .05), col('hknob', '#ffd166'), 0, 0, .03, DRAWER);
  DRIVE = new THREE.Group(); g.add(DRIVE);
  G(new THREE.BoxGeometry(.32, .05, .44), col('drive', '#9aa4b4'), 0, 0, 0, DRIVE); G(new THREE.CylinderGeometry(.12, .12, .01, 24), col('driveplat', '#d0d6e0'), 0, .03, -.06, DRIVE);
  // Kartons, Regal, Monitor
  for (const [x, z, s] of [[-3.8, -3.6, .7], [-3.0, -3.9, .55], [-3.4, -2.8, .6], [3.6, -4.0, .65]]) BOXT(g, HX + x - s / 2, 0, z - s / 2, HX + x + s / 2, s, z + s / 2, col('box', '#c8a06a'));
  BOXT(g, HX + .2, .88, -4.3, HX + 1.2, 1.5, -4.2, col('mon', '#2a2e3a')); G(new THREE.PlaneGeometry(.9, .52), basic('#3a5a8a'), HX + .7, 1.19, -4.18, g);
  BAG = new THREE.Group(); BAG.scale.setScalar(.6); g.add(BAG);
  G(new THREE.SphereGeometry(.42, 20, 14), col('bag', '#1e1e26'), 0, .38, 0, BAG).scale.set(1, 1.15, 1); G(new THREE.ConeGeometry(.12, .25, 12), col('bag', '#1e1e26'), 0, .9, 0, BAG);
})();
const DX = 1700, DUMP = grp('DUMP', DX);
let SPOT;
(function () {
  const g = DUMP;
  BOXT(g, DX - 140, -.3, -140, DX + 140, -.05, 140, E.lam('dgrass', {map: rep(grassHD(), 40, 40)}));
  // Muellberge: Halbkugeln mit Muell-Bloecken
  const tm = ['#6a6a5a', '#8a7a5a', '#5a6a7a', '#7a5a5a', '#c0b080', '#3a3a44'].map((c, k) => col('trash' + k, c));
  for (const [x, z, r] of [[0, -12, 9], [-14, -16, 8], [14, -18, 10], [-6, -26, 11], [10, -30, 9]]) {
    const m = G(new THREE.SphereGeometry(r, 28, 14, 0, PI * 2, 0, PI / 2), col('dmound', '#7a6a50'), DX + x, -.1, z, g); m.scale.y = .45;
    for (let k = 0; k < 40; k++) { const a = MG.rnd(k + x) * PI * 2, rr = r * Math.sqrt(MG.rnd(k * 3 + z)) * .95, h = .45 * Math.sqrt(Math.max(0, r * r - rr * rr));
      const s = .3 + .5 * MG.rnd(k * 7 + r); const b = G(new THREE.BoxGeometry(s, s * .7, s), tm[k % 6], DX + x + Math.cos(a) * rr, h, z + Math.sin(a) * rr, g); b.rotation.set(k, k * 2, 0) }
    for (let k = 0; k < 10; k++) { const a = MG.rnd(k * 9 + x) * PI * 2, rr = r * .8 * MG.rnd(k * 5 + z); const h = .45 * Math.sqrt(Math.max(0, r * r - rr * rr));
      G(new THREE.SphereGeometry(.4, 12, 10), col('bag', '#1e1e26'), DX + x + Math.cos(a) * rr, h + .2, z + Math.sin(a) * rr, g) } }
  // Zaun + Schild
  for (let x = -20; x <= 20; x += 2.5) { BOXT(g, DX + x - .05, 0, -2.05, DX + x + .05, 2.2, -1.95, col('fpost', '#5a6070')) }
  const net = G(new THREE.PlaneGeometry(40, 2.0), new THREE.MeshBasicMaterial({map: ctex(256, 64, (c, w, h) => { c.strokeStyle = '#8a94a4'; c.lineWidth = 2; for (let x = -64; x < w + 64; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 64, h); c.stroke(); c.beginPath(); c.moveTo(x + 64, 0); c.lineTo(x, h); c.stroke() } }), transparent: true, fog: false}), DX, 1.1, -2, g);
  net.material.map.wrapS = THREE.RepeatWrapping; net.material.map.repeat.set(16, 1); net.layers.set(C3.NOINK);
  G(new THREE.PlaneGeometry(2.2, 1.1), E.lam('dsign', {map: ctex(440, 220, (c, w, h) => { c.fillStyle = '#c0303a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 74px IB,Arial'; c.textAlign = 'center'; c.fillText('NO ENTRY', w / 2, 92); c.font = '900 40px IB,Arial'; c.fillText('LANDFILL SITE', w / 2, 160) })}), DX + 2.6, 1.3, -1.92, g);
  // Bulldozer
  const bz = new THREE.Group(); bz.position.set(DX - 7, 0, -9); bz.rotation.y = .5; g.add(bz);
  BOXT(bz, -1.4, .3, -.9, 1.4, 1.3, .9, col('dozer', '#f2b630')); BOXT(bz, -.6, 1.3, -.7, .7, 2.3, .7, col('dozercab', '#f2b630'));
  BOXT(bz, -1.6, 0, -1.0, 1.6, .5, -.7, col('track', '#2a2a30')); BOXT(bz, -1.6, 0, .7, 1.6, .5, 1.0, col('track', '#2a2a30')); BOXT(bz, 1.6, .1, -1.2, 1.9, 1.1, 1.2, col('blade', '#8a8a92'));
  SPOT = [DX + 3, 2.2, -14];
})();
const CX = 1900, COURT = grp('COURT', CX);
(function () { const g = COURT;
  BOXT(g, CX - 12, -.2, -12, CX + 12, 0, 12, E.lam('cfloor', {map: rep(planksHD(), 5, 5)}));
  BOXT(g, CX - 12, 0, -6, CX + 12, 6, -5.4, col('cwall', '#c9a27a')); BOXT(g, CX - 12, 2.2, -5.42, CX + 12, 2.3, -5.3, col('crail', '#c9a23c'));
  BOXT(g, CX - 2.2, 0, -4.6, CX + 2.2, 1.3, -3.4, col('bench', '#5a3a26')); BOXT(g, CX - 2.3, 1.3, -4.7, CX + 2.3, 1.4, -3.3, col('benchtop', '#4a2e1e'));
  BOXT(g, CX - .6, .0, -5.3, CX + .6, 1.9, -4.7, col('chair', '#7a2a2a'));
  G(new THREE.CircleGeometry(.7, 32), col('seal', '#c9a23c'), CX, 3.6, -5.38, g);
  BOXT(g, CX - 3, 0, -1, CX - .6, .8, 0, col('table', '#6a4a34')); BOXT(g, CX + .6, 0, -1, CX + 3, .8, 0, col('table', '#6a4a34'));
})();
const J = (x, z, fo, ex = {}) => P('james', x, z, Object.assign({blink: 0}, fo), Object.assign({seed: 71}, ex));
function homeState(t, st, i) {
  DRAWER.position.z = -3.4; DRIVE.visible = false; BAG.visible = false;
  if (st == 'drawer') { const o = ez(cl(t, Lt(i).start + .3, Lt(i).start + 1.0)); DRAWER.position.z = -3.4 + .55 * o; const d = ez(cl(t, wt(i, /hard/i) - .3, wt(i, /hard/i) + .3));
    DRIVE.visible = true; DRIVE.position.set(HX + 1.0, .62 + .55 * d, -3.6 + .7 * d); DRIVE.rotation.set(.6 * d, .4 * d, 0) }
  if (st == 'hold') { DRIVE.visible = true; DRIVE.position.set(HX + 1.0, 1.25, -2.85); DRIVE.rotation.set(.9, .3, 0) }
  if (st == 'bag') { BAG.visible = true; BAG.position.set(HX + 1.9, 0, -2.4); const a = Lt(i).start + .2, b = wt(i, /bag/i) + .1, u = cl((t - a) / (b - a), 0, 1);
    DRIVE.visible = u < 1; DRIVE.position.set(lerp(HX + 1.0, HX + 1.9, u), lerp(1.25, .9, u) + .4 * Math.sin(u * PI), lerp(-2.85, -2.4, u)); DRIVE.rotation.set(u * 6, u * 3, 0) }
}
const btcIcon = (s = 1) => `<span style="display:inline-flex;align-items:center;justify-content:center;width:${80 * s}px;height:${80 * s}px;border-radius:50%;background:#f7931a;border:${6 * s}px solid ${OL};color:#fff;font:900 ${52 * s}px/1 IB,Arial;text-shadow:${shadowTxt(OL, 3)}">₿</span>`;
SHOT.b_title = {set: 'HOME', light: 'day', dof: 0,
  cam: i => mv(cm([HX + 3.5, 2.6, 4.6], [HX, 1.2, -3.5], 44), cm([HX + 2.4, 2.2, 3.2], [HX + .4, 1.1, -3.5], 42)),
  upd: (t, i) => homeState(t, 'none', i),
  people: (t, i) => [J(HX - 2.6, -2.6, {expr: 'neutral', mode: 'stroll', phase: t * .9, blink: blink(t, 1)})]};
SHOT.b_drawer = {set: 'HOME', light: 'day', dof: 9, focus: () => [HX + 1.0, .9, -3.2],
  cam: i => mv(cm([HX + 3.0, 1.8, .4], [HX + .8, .9, -3.4], 40), cm([HX + 2.5, 1.6, -.4], [HX + .8, .95, -3.2], 38)),
  upd: (t, i) => homeState(t, 'drawer', i),
  people: (t, i) => [J(HX - .5, -3.1, {expr: t > wt(i, /hard/i) ? 'neutral' : 'whistle', blink: blink(t, 1), look: .5})],
  ui: (t, i) => labelAt([HX + 1.0, 1.4, -2.9], PILL('💾 OLD HARD DRIVE', '#5a6478'), t, wt(i, /hard/i), nextStart(i)),
  sfx: i => [{k: 'swish', t: Lt(i).start + .3, d: .4}, {k: 'pop', t: wt(i, /hard/i)}]};
SHOT.b_coins = {set: 'HOME', light: 'day', dof: 10, focus: () => [HX + 1.0, 1.25, -2.85],
  cam: i => mv(cm([HX + 2.2, 1.55, -.7], [HX + .8, 1.3, -2.9], 40), cm([HX + 1.9, 1.45, -1.2], [HX + .8, 1.3, -2.9], 36)),
  upd: (t, i) => homeState(t, 'hold', i),
  people: (t, i) => [J(HX + .05, -3.2, {expr: 'neutral', blink: blink(t, 1), look: .4})],
  ui: (t, i) => { const a = wt(i, /eight/i) - .1, b = wt(i, /mined/i) - .1, c = wt(i, /nothing/i) - .1; let h = '';
    if (t > a) h += `<div style="position:absolute;left:960px;top:190px;transform:translate(-50%,-50%) scale(${pop(t, a)});display:flex;gap:22px;align-items:center;z-index:2300">${btcIcon(1.2)}<div style="font:900 120px/1 IB,Arial;color:#ffd166;text-shadow:${shadowTxt(OL, 7)}">${Math.round(lerp(0, 8000, ez(cl(t, a, a + .9)))).toLocaleString('en-US')} BTC</div></div>`;
    return h + pillAt(960, 330, t, b, c, '⛏️ MINED IN 2009', '#241726', '#fff', 50) + pillAt(960, 330, t, c, nextStart(i), 'WORTH: ALMOST $0', '#c0303a', '#fff', 50) },
  sfx: i => [{k: 'cash', t: wt(i, /eight/i) + .9}, {k: 'pop', t: wt(i, /mined/i)}, {k: 'pop', t: wt(i, /nothing/i)}]};
SHOT.b_bag = {set: (t, i) => t < wt(i, /landfill/i) - .3 ? 'HOME' : 'DUMP', light: 'day', dof: 0,
  cam: i => two(i, /landfill/i, cm([HX + 3.0, 1.8, 1.0], [HX + 1.4, .9, -2.6], 42), cm([HX + 2.6, 1.6, .2], [HX + 1.6, .7, -2.4], 40),
    cm([DX - 10, 9, 14], [DX, 2, -16], 46), cm([DX - 6, 7, 10], [DX, 2, -16], 46), true, -.3),
  upd: (t, i) => homeState(t, 'bag', i),
  people: (t, i) => t < wt(i, /landfill/i) - .3 ? [J(HX + .6, -2.8, {expr: 'neutral', blink: blink(t, 1), look: .6})] : [],
  ui: (t, i) => labelAt([HX + 1.9, 1.3, -2.4], PILL('🗑️ TRASH', '#241726'), t, wt(i, /trash/i) - .1, wt(i, /landfill/i) - .3) + pillAt(960, 190, t, wt(i, /landfill/i), nextStart(i), '📍 LOCAL LANDFILL', '#5a6070', '#fff', 52),
  sfx: i => [{k: 'swish', t: Lt(i).start + .3, d: .4}, {k: 'thud', t: wt(i, /bag/i) + .1}, {k: 'pop', t: wt(i, /landfill/i)}]};
// Kurs-Chart (SVG) fuer b_realize
function chartUI(t, a, b) { if (t < a) return ''; const u = ez(cl(t, a, b)); let d = 'M0,300';
  for (let k = 1; k <= 60; k++) { const x = k / 60; if (x > u) break; const y = 300 - 280 * Math.pow(x, 3.2) - 18 * Math.sin(k * 1.7) * x; d += ` L${(x * 640).toFixed(0)},${Math.max(10, y).toFixed(0)}` }
  return `<div style="position:absolute;left:1180px;top:120px;width:660px;height:400px;background:#fff;border:8px solid ${OL};border-radius:30px;box-shadow:0 12px 0 #2417264d;transform:scale(${pop(t, a)});z-index:2200">
    <div style="position:absolute;left:24px;top:14px;font:900 40px IB,Arial;color:${OL}">₿ BITCOIN 📈</div>
    <svg style="position:absolute;left:10px;top:70px" width="640" height="310" viewBox="0 0 640 310"><path d="${d}" fill="none" stroke="#35a862" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/></svg></div>` }
SHOT.b_realize = {set: 'HOME', light: 'day', dof: 9,
  cam: i => mv(cm([HX - .6, 1.6, 0.4], [HX - 1.6, 1.4, -2.6], 40), cm([HX - .9, 1.5, -.4], [HX - 1.6, 1.45, -2.6], 34)),
  upd: (t, i) => homeState(t, 'none', i),
  people: (t, i) => [J(HX - 1.6, -2.6, {expr: t > wt(i, /realizes/i) ? 'shock' : 'neutral', blink: blink(t, 1), look: .3})],
  ui: (t, i) => chartUI(t, wt(i, /price/i) - .2, wt(i, /explodes/i) + .4) + burst(500, 300, t, wt(i, /realizes/i), 'NOOO!', '#ff5d5d', 90, nextStart(i)),
  sfx: i => [{k: 'pop', t: wt(i, /price/i)}, {k: 'whoosh', t: wt(i, /explodes/i), d: .6}, {k: 'impact', t: wt(i, /realizes/i)}]};
SHOT.b_council = {set: 'DUMP', light: 'day', dof: 0,
  cam: i => mv(cm([DX - 1.0, 1.8, 4.2], [DX + 1.0, 1.4, -2], 42), cm([DX - .2, 1.7, 3.2], [DX + 1.0, 1.4, -2], 40)),
  people: (t, i) => [J(DX - .4, -.6, {expr: 'pained', blink: blink(t, 1), look: .6, wave: .5 + .5 * Math.sin(t * 5)}), P('official', DX + 2.0, -1.2, {expr: 'stern', blink: blink(t, 4), look: -.6}, {seed: 72, mirror: true})],
  ui: (t, i) => { const a = wt(i, /no/i, true) - .1; let h = pillAt(960, 190, t, wt(i, /council/i) - .1, nextStart(i), '🏛️ CITY COUNCIL', '#5a6478', '#fff', 50);
    if (t > a) for (let k = 0; k < 3; k++) h += stampAt(600 + k * 360, 360 + (k % 2) * 40, t, a + k * .22, 'NO', '#c0303a', 96, -8 + k * 6); return h },
  sfx: i => [{k: 'pop', t: wt(i, /council/i)}, ...[0, 1, 2].map(k => ({k: 'impact', t: wt(i, /no/i, true) - .1 + k * .22}))]};
SHOT.b_court = {set: 'COURT', light: 'day', dof: 0,
  cam: i => mv(cm([CX + .9, 1.9, 2.0], [CX, 2.0, -4.5], 38), cm([CX + .4, 2.0, .9], [CX, 2.1, -4.5], 36)),
  people: (t, i) => { const g = wt(i, /threw/i); return [P('judge', CX, -4.9, {expr: 'stern', blink: blink(t, 4), wave: t > g - .3 && t < g + .3 ? 1 - ez(cl(t, g - .3, g)) : undefined}, {seed: 73, y: .9}), J(CX - 1.1, -1.6, {expr: t > g ? 'pained' : 'nervous', blink: blink(t, 1), look: .5})] },
  shake: i => wt(i, /threw/i),
  ui: (t, i) => pillAt(960, 190, t, wt(i, /january/i) - .1, nextStart(i), '⚖️ JANUARY 2025', '#241726', '#fff', 50) + stampAt(960, 360, t, wt(i, /threw/i), 'CASE DISMISSED', '#c0303a', 96, -6),
  sfx: i => [{k: 'pop', t: wt(i, /january/i)}, {k: 'impact', t: wt(i, /threw/i)}]};
SHOT.b_value = {set: 'DUMP', light: 'day', dof: 0, shadowR: 60,
  cam: i => mv(cm([DX - 16, 16, 18], [DX, 2, -16], 46), cm([DX - 4, 9, 6], [DX + 3, 2, -14], 44)),
  ui: (t, i) => { const a = wt(i, /seven/i) - .1, b = wt(i, /hard/i) - .1; return counter(960, 190, t, a, nextStart(i), a, a + 1.4, 0, 750000000, v => '~' + fmt$(v), 120) +
    (t > b ? sparkles(SPOT, t, 10, 60, ez(cl(t, b, b + .4)), 9) + labelAt(SPOT, PILL('💾 SOMEWHERE IN HERE…', '#241726', '#fff', 42), t, b, nextStart(i)) : '') },
  sfx: i => [{k: 'cash', t: wt(i, /seven/i) + 1.4}, {k: 'ding', t: wt(i, /hard/i)}]};
