// ===================== Set OFF: Buero in Las Vegas (Hook + #1) =====================
const OFF = grp('OFF', 0);
let PAINT, HOLE, PATCH;
// generisches modernes Gemaelde (KEINE Kopie eines echten Werks): bunte Flaechen + Kurven
const ARTTEX = ctex(520, 680, (c, w, h) => {
  c.fillStyle = '#f2e2c8'; c.fillRect(0, 0, w, h);
  const blocks = [['#e85a8a', 0, 0, 260, 300], ['#5a7fd6', 260, 0, 260, 220], ['#ffd166', 300, 220, 220, 260], ['#7a4ab0', 0, 300, 220, 380], ['#35a862', 220, 480, 300, 200]];
  blocks.forEach(([f, x, y, bw, bh]) => { c.fillStyle = f; c.fillRect(x, y, bw, bh) });
  c.strokeStyle = '#241726'; c.lineWidth = 12;
  c.beginPath(); c.arc(260, 300, 150, 0, 7); c.stroke();
  c.fillStyle = '#ff8a5a'; c.beginPath(); c.ellipse(250, 290, 110, 130, .3, 0, 7); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(40, 620); c.bezierCurveTo(180, 420, 340, 640, 480, 420); c.stroke();
  c.fillStyle = '#241726'; c.beginPath(); c.arc(215, 270, 14, 0, 7); c.arc(290, 280, 14, 0, 7); c.fill();
});
// Stadt-Silhouette fuer das Fenster
const CITYTEX = ctex(1024, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a2a6a'); g.addColorStop(.6, '#c05a8a'); g.addColorStop(1, '#ffb06a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let k = 0; k < 26; k++) { const x = k * 40 + 10 * MG.rnd(k), bw = 26 + 20 * MG.rnd(k + 9), bh = 120 + 260 * MG.rnd(k * 3.3);
    c.fillStyle = k % 3 ? '#241a3a' : '#2e2248'; c.fillRect(x, h - bh, bw, bh);
    c.fillStyle = '#ffd88a'; for (let y = h - bh + 12; y < h - 10; y += 22) for (let xx = x + 5; xx < x + bw - 6; xx += 10) if (MG.rnd(xx * 1.3 + y) > .55) c.fillRect(xx, y, 5, 9) }
});
(function () {
  const g = OFF;
  BOXT(g, -12, -.2, -12, 12, 0, 12, E.lam('carpet', {map: rep(planksHD(), 6, 6)}));
  const wall = col('offwall', '#f3e4c4'), dark = col('offwalldk', '#7a4a34');
  BOXT(g, -12, 0, -6.4, 12, 6, -6, wall);
  BOXT(g, -7.4, 0, -12, -7, 6, 12, wall);
  BOXT(g, 7, 0, -12, 7.4, 6, 12, wall);
  BOXT(g, -12, 0, -6.05, 12, 1.0, -5.9, dark);                 // Holzvertaefelung
  BOXT(g, -12, 1.0, -6.0, 12, 1.08, -5.85, col('rail', '#c9a23c'));
  BOXT(g, -12, 5.5, -6.1, 12, 6, -5.8, dark);
  // Fenster links mit Skyline
  const win = G(new THREE.PlaneGeometry(4.2, 3.0), basic('#ffffff'), -6.95, 2.6, -1.0, g); win.material = new THREE.MeshBasicMaterial({map: CITYTEX, fog: false}); win.rotation.y = PI / 2;
  for (const z of [-3.15, 1.15]) BOXT(g, -7.0, 1.0, z - .08, -6.85, 4.2, z + .08, col('winframe', '#3a3046'));
  BOXT(g, -7.0, 1.0, -3.2, -6.85, 1.1, 1.2, col('winframe', '#3a3046')); BOXT(g, -7.0, 4.1, -3.2, -6.85, 4.2, 1.2, col('winframe', '#3a3046'));
  // Gemaelde (Mitte hinten), Rahmen gold
  PAINT = framed(g, 0, 2.05, -5.95, 1.3, 1.7, ARTTEX, '#c9a23c');
  // Loch (dunkler Riss mit Lappen) – erst nach dem Ellbogen sichtbar
  const ht = ctex(256, 256, (c) => { c.fillStyle = '#1a1016'; c.beginPath(); for (let a = 0; a < 14; a++) { const r = (a % 2 ? 56 : 96) + 14 * MG.rnd(a), w = a / 14 * PI * 2; c.lineTo(128 + Math.cos(w) * r, 128 + Math.sin(w) * r * .8) } c.fill();
    c.fillStyle = '#f2e2c8'; c.strokeStyle = '#241726'; c.lineWidth = 5; [[.3, 1], [2.2, -1], [4.0, 1]].forEach(([w, s]) => { c.beginPath(); c.moveTo(128 + Math.cos(w) * 40, 128 + Math.sin(w) * 34); c.lineTo(128 + Math.cos(w + .5 * s) * 100, 128 + Math.sin(w + .5 * s) * 80); c.lineTo(128 + Math.cos(w + .25 * s) * 70, 128 + Math.sin(w + .25 * s) * 50); c.closePath(); c.fill(); c.stroke() }) });
  HOLE = new THREE.Mesh(new THREE.PlaneGeometry(.34, .34), new THREE.MeshBasicMaterial({map: ht, transparent: true, alphaTest: .3, fog: false}));
  HOLE.position.set(-.05, -.42, .04); PAINT.add(HOLE);
  // Flicken (nach der Reparatur): kaum sichtbar
  // Schreibtisch rechts, Sofa links, Pflanze, Teppich
  BOXT(g, 3.2, 0, -3.6, 5.6, .85, -2.4, col('desk', '#6a4a34')); BOXT(g, 3.1, .85, -3.7, 5.7, .95, -2.3, col('desktop', '#4a3026'));
  G(new THREE.CylinderGeometry(.18, .22, .3, 16), col('lamp', '#c9a23c'), 5.1, 1.1, -3.2, g); G(new THREE.SphereGeometry(.22, 16, 10), basic('#fff1c0'), 5.1, 1.4, -3.2, g);
  BOXT(g, -5.6, 0, -4.9, -2.6, .5, -3.9, col('sofa', '#7a3a4a')); BOXT(g, -5.6, .5, -5.1, -2.6, 1.15, -4.7, col('sofa', '#7a3a4a'));
  G(new THREE.CylinderGeometry(.28, .22, .5, 14), col('pot', '#c0603a'), 6.2, .25, -5.2, g);
  for (const [dx, dy, r] of [[0, 1.0, .5], [.25, 1.35, .35], [-.2, 1.4, .32]]) G(new THREE.SphereGeometry(r, 18, 12), col('leaf', '#4f8f4a'), 6.2 + dx, dy, -5.2, g);
  const rug = G(new THREE.CircleGeometry(2.6, 40), col('rug', '#b05a3a'), 0, .012, -2.6, g); rug.rotation.x = -PI / 2;
  // Spots an der Decke (nur Optik)
  for (const x of [-1.2, 1.2]) G(new THREE.SphereGeometry(.09, 10, 8), basic('#fff6d8'), x, 4.6, -5.7, g);
})();
// Wynn-Position + Ellbogen-Zeitpunkt
const ELBOW_T = i => wt(i, /through/i) - .05;
function wynnBack(t, i) {           // spricht, gestikuliert, tritt zurueck -> Ellbogen ins Bild
  const s = Lt(i).start, m = ELBOW_T(i), k = ez(cl(t, m - 1.0, m));
  const hit = t >= m;
  return {x: -.38 + .05, z: lerp(-4.6, -5.7, k) + (hit ? .12 * ez(cl(t, m, m + .4)) : 0),
    fo: {expr: hit ? 'shock' : 'grin', mode: 'stand', wave: hit ? undefined : .5 + .5 * Math.sin(t * 7), blink: blink(t, 1), look: .3, tilt: hit ? -.12 : 0}};
}
function guests(t, e = 'smile', walk = 0) {
  return [P('guestA', -2.0, -2.2 - walk, {expr: e, blink: blink(t, 2), look: .6}, {seed: 21}),
    P('guestB', 1.7, -2.0 - walk, {expr: e, blink: blink(t, 3), look: -.6}, {seed: 22, mirror: true}),
    P('guestC', 2.8, -3.1 - walk, {expr: e == 'smile' ? 'grin' : e, blink: blink(t, 4), look: -.7}, {seed: 23, mirror: true})];
}
const HOOK_HTML = `<div style="display:inline-block;font:900 104px/1.0 IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 8)},0 12px 24px #0007"><span style="color:#ffd166">$139 MILLION</span><br><span style="font-size:70px">…AND ONE ELBOW</span></div>`;
const holeOn = (t, i) => { HOLE.visible = t >= ELBOW_T(i) };
// --- Hook ---
SHOT.h_elbow = {set: 'OFF', light: 'day', dof: 9,
  cam: i => two(i, /elbow/i, cm([.6, 1.9, -.6], [-.1, 1.9, -6], 38), cm([.9, 1.8, .4], [-.2, 1.75, -6], 40),
    cm([1.2, 1.8, -1.6], [-.3, 1.75, -5.8], 40), cm([.8, 1.8, -2.6], [-.35, 1.85, -5.9], 36, .05), false, -.6),
  upd: (t, i) => holeOn(t, i),
  people: (t, i) => { const w = wynnBack(t, i); return [P('wynn', -.33, w.z, w.fo, {seed: 3}), ...guests(t, t > ELBOW_T(i) ? 'shock' : 'smile')] },
  shake: i => ELBOW_T(i),
  ui: (t, i) => { const m = ELBOW_T(i); return labelAt([1.25, 1.4, -5.9], PILL('SOLD: $139,000,000', '#35a862', '#fff', 40), t, 1.2, m) + burst(1240, 560, t, m, 'RIP!', '#ff5d5d', 90, nextStart(i)) },
  sfx: i => [{k: 'cash', t: .5}, {k: 'swish', t: ELBOW_T(i) - .3, d: .3}, {k: 'impact', t: ELBOW_T(i)}]};
SHOT.h_list = {set: 'OFF', light: 'day', dof: 0,
  cam: i => mv(cm([.9, 1.9, -3.4], [-.35, 1.8, -5.9], 36), cm([0, 2.6, 4.5], [0, 1.6, -4], 46)),
  upd: (t, i) => { HOLE.visible = true },
  people: (t, i) => [P('wynn', -.33, -5.58, {expr: 'pained', blink: blink(t, 1), tilt: -.1}, {seed: 3}), ...guests(t, 'shock')],
  ui: (t, i) => stampAt(960, 300, t, wt(i, /one/i) - .05, '#1', '#c0303a', 150, -8, wt(i, /five/i) - .1) +
    bigText(960, 300, t, wt(i, /five/i) - .05, nextStart(i), '5 MORE BEFORE THAT…', 96, '#ffd166', -3),
  sfx: i => [{k: 'impact', t: wt(i, /one/i)}, {k: 'pop', t: wt(i, /five/i)}]};
const TEASE = [['🏺', 'boy'], ['🪜', 'stairs'], ['🖼️', 'trip'], ['🔩', 'bolts'], ['🗑️', 'trash']];
SHOT.h_teaser = {set: 'OFF', light: 'day', dof: 0,
  cam: i => mv(cm([0, 2.6, 4.5], [0, 1.6, -4], 46), cm([-1.5, 2.2, 2.2], [0, 1.8, -5], 42)),
  upd: (t, i) => { HOLE.visible = true },
  people: (t, i) => [P('wynn', -.33, -5.58, {expr: 'nervous', blink: blink(t, 1)}, {seed: 3}), ...guests(t, 'nervous')],
  ui: (t, i) => { let h = '';
    TEASE.forEach(([e, re], k) => { const t0 = wt(i, new RegExp(re, 'i')) - .1; if (t < t0) return;
      h += `<div style="position:absolute;left:${300 + k * 330}px;top:300px;transform:translate(-50%,-50%) scale(${pop(t, t0)}) rotate(${(k % 2 ? 4 : -4)}deg);width:250px;height:250px;border-radius:40px;background:#fff;border:8px solid ${OL};box-shadow:0 12px 0 #2417264d;display:flex;align-items:center;justify-content:center;font-size:150px;z-index:2200">${e}</div>`;
      h += `<div style="position:absolute;left:${300 + k * 330}px;top:470px;transform:translate(-50%,-50%) scale(${pop(t, t0 + .1)});z-index:2210">${PILL('#' + (6 - k), '#241726', '#ffd166', 46)}</div>` });
    return h },
  sfx: i => TEASE.map(([e, re]) => ({k: 'pop', t: wt(i, new RegExp(re, 'i'))}))};
