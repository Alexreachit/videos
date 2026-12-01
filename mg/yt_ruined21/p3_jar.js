// ===================== Set JAR: Hecht-Museum Haifa (#6) =====================
const JX = 300, JAR = grp('JAR', JX);
let JARM, JARCRACK, JSHARDS = [];
const JARPOS = [JX, .58, -3.0];            // Fuss des Krugs (auf der Stufe)
(function () {
  const g = JAR;
  BOXT(g, JX - 14, -.2, -14, JX + 14, 0, 14, E.lam('jfloor', {map: rep(stoneHD(), 8, 8)}));
  const wall = col('jwall', '#efe0c0');
  BOXT(g, JX - 14, 0, -6.6, JX + 14, 6, -6, wall);
  BOXT(g, JX - 8, 0, -14, JX - 7.4, 6, 14, wall);
  BOXT(g, JX + 7.4, 0, -14, JX + 8, 6, 14, wall);
  // Eingang rechts (helles Tageslicht)
  G(new THREE.PlaneGeometry(2.4, 3.2), basic('#fff6dc'), JX + 7.35, 1.6, -2.0, g).rotation.y = -PI / 2;
  BOXT(g, JX + 7.2, 3.2, -3.4, JX + 7.4, 3.5, -.6, col('jdoor', '#6a4a34'));
  // Vitrinen an der Rueckwand (mit Glas – im Gegensatz zum Krug)
  for (const x of [-5, -2.2]) { BOXT(g, JX + x - .9, 0, -6, JX + x + .9, 1.0, -5.0, col('jcab', '#5a4a3a'));
    const gl = G(new THREE.BoxGeometry(1.7, 1.1, .9), new THREE.MeshBasicMaterial({color: '#cfeaff', transparent: true, opacity: .18, depthWrite: false, fog: false}), JX + x, 1.55, -5.5, g); gl.layers.set(C3.NOINK);
    for (let k = 0; k < 3; k++) G(new THREE.CylinderGeometry(.1, .14, .3 + .1 * k, 14), col('jpot' + k, ['#b8703a', '#9a5a30', '#c89050'][k]), JX + x - .5 + k * .5, 1.15 + .05 * k, -5.5, g) }
  // Wandtafel
  G(new THREE.PlaneGeometry(2.6, 1.3), E.lam('jboard', {map: ctex(520, 260, (c, w, h) => { c.fillStyle = '#3a5a7a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 54px IB,Arial'; c.textAlign = 'center'; c.fillText('BRONZE AGE', w / 2, 110); c.font = '900 36px IB,Arial'; c.fillText('2200 – 1500 BC', w / 2, 180) })}), JX + 2.6, 2.6, -5.95, g);
  // Stufe + Metallstaender, KEIN Glas
  BOXT(g, JX - .7, 0, -3.5, JX + .7, .5, -2.5, col('jstep', '#d8c8a8'));
  BOXT(g, JX - .74, .5, -3.54, JX + .74, .56, -2.46, col('jsteptop', '#c9b38c'));
  for (const a of [0, 2.1, 4.2]) { const l = G(new THREE.CylinderGeometry(.015, .015, .2, 6), col('jstand', '#3a3a46'), JX + Math.cos(a) * .15, .66, -3.0 + Math.sin(a) * .15, g) }
  G(new THREE.TorusGeometry(.16, .015, 6, 24), col('jstand', '#3a3a46'), JX, .76, -3.0, g).rotation.x = PI / 2;
  // Krug (Drehkoerper) in Gruppe, Pivot am Fuss
  JARM = new THREE.Group(); JARM.position.set(...JARPOS); JARM.scale.setScalar(.75); g.add(JARM);
  const prof = [[.0, 0], [.07, 0], [.1, .05], [.2, .22], [.27, .45], [.26, .66], [.19, .8], [.1, .88], [.08, .96], [.1, 1.02], [.13, 1.05], [.12, 1.07], [.07, 1.06]];
  const jm = E.lam('jar', {color: '#c98a52'});
  const body = lathe(prof, jm); body.material.side = THREE.DoubleSide; body.castShadow = true; JARM.add(body);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(.07, .022, 8, 16, PI), col('jar2', '#b8783e')); h.position.set(s * .25, .62, 0); h.rotation.z = s * PI / 2; JARM.add(h) }
  // Riss-Linien (nach der Reparatur sichtbar)
  JARCRACK = new THREE.Group(); JARM.add(JARCRACK);
  const cm2 = new THREE.LineBasicMaterial({color: '#3a2016'});
  for (let k = 0; k < 7; k++) { const pts = []; let a = k * .9, y = .15 + .1 * MG.rnd(k);
    for (let n = 0; n < 6; n++) { const r = .27 * Math.sin(PI * Math.min(.98, (y + .02) / 1.0)) + .02; pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); a += .18 * (MG.rnd(k * 9 + n) - .5); y += .12 }
    JARCRACK.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cm2)) }
  // Scherben
  for (let k = 0; k < 16; k++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(.05 + .06 * MG.rnd(k * 3.1)), jm); s.castShadow = true;
    s.userData = {a: k / 16 * PI * 2 + MG.rnd(k), r: .25 + .9 * MG.rnd(k * 1.7)}; g.add(s); JSHARDS.push(s) }
})();
const JFALL = i => wt(i, /tips/i);          // Kippen beginnt
const JHIT = i => wt(i, /smashes/i);        // Aufprall
// Zustand: 'stand' | 'pull'(wackelt) | 'fall' | 'broken' | 'fixed'
function jarState(t, st, i) {
  JARM.visible = true; JARCRACK.visible = st == 'fixed'; JSHARDS.forEach(s => s.visible = false);
  JARM.position.set(...JARPOS); JARM.rotation.set(0, 0, 0);
  if (st == 'pull') { const t0 = wt(i, /pull/i); JARM.rotation.z = .12 * ez(cl(t, t0 - .2, t0 + .3)) * (1 + .3 * Math.sin(t * 14)) }
  if (st == 'fall') { const a = JFALL(i), b = JHIT(i), u = cl(t, a, b);
    if (t < b) { JARM.rotation.z = lerp(.14, PI / 2, u * u); JARM.position.x = JX + .95 * u * u; JARM.position.y = lerp(.58, .12, u * u * u) }
    else { JARM.visible = false; st = 'broken' } }
  if (st == 'broken') { JARM.visible = false; const b = i >= 0 && SPEC(i).shot == 'j_smash' ? JHIT(i) : -1, f = b < 0 ? 1 : ez(cl(t, b, b + .5));
    JSHARDS.forEach(s => { s.visible = true; const d = s.userData; s.position.set(JX + .6 + Math.cos(d.a) * d.r * f, .03 + .3 * (1 - f) * Math.sin(f * PI), -2.4 + Math.sin(d.a) * d.r * .6 * f); s.rotation.set(d.a * 3, d.a * 2 + f * 4, d.a) }) }
}
const FAM = (t, e = 'smile', kidE = 'grin', dx = 0) => [P('mom', JX + 2.2 + dx, -1.2, {expr: e, blink: blink(t, 2), look: -.5}, {seed: 31, mirror: true}), P('dad', JX + 3.0 + dx, -1.6, {expr: e, blink: blink(t, 3), look: -.6}, {seed: 32, mirror: true})];
const KID = (x, z, fo, ex = {}) => P('kid', x, z, Object.assign({blink: 0}, fo), Object.assign({scale: .62, seed: 33}, ex));
SHOT.j_title = {set: 'JAR', light: 'day', dof: 0,
  cam: i => mv(cm([JX + 3.5, 2.8, 6.5], [JX, 1.0, -3], 44), cm([JX + 2.2, 2.2, 4.4], [JX + .4, 1.0, -3], 42)),
  upd: (t, i) => jarState(t, 'stand', i),
  people: (t, i) => { const u = cl((t - Lt(i).start) / 3, 0, 1); return [P('mom', JX + 5.4 - 2.6 * u, -1.6, {expr: 'smile', mode: 'stroll', phase: t * .9}, {seed: 31, mirror: true}),
    P('dad', JX + 6.2 - 2.6 * u, -2.0, {expr: 'smile', mode: 'stroll', phase: t * .9 + .3}, {seed: 32, mirror: true}), KID(JX + 4.6 - 2.6 * u, -1.0, {expr: 'grin', mode: 'march', phase: t * 1.3})] },
  sfx: i => []};
SHOT.j_jar = {set: 'JAR', light: 'day', dof: 8, focus: () => [JX, 1.1, -3],
  cam: i => mv(cm([JX + 1.6, 1.5, 1.0], [JX, 1.05, -3], 38), cm([JX + .5, 1.25, -1.2], [JX, 1.08, -3], 36)),
  upd: (t, i) => jarState(t, 'stand', i),
  people: (t, i) => FAM(t, 'smile'),
  ui: (t, i) => { const t0 = wt(i, /three/i) - .1; return pillAt(960, 200, t, UI0(i), wt(i, /clay/i) - .2, '🏛️ HECHT MUSEUM', '#3f6fb5') + counter(960, 220, t, t0, nextStart(i), t0, t0 + .9, 0, 3500, v => '~' + Math.round(v).toLocaleString('en-US') + ' YEARS OLD', 96) },
  sfx: i => [{k: 'pop', t: UI0(i)}, {k: 'ding', t: wt(i, /three/i) + .9}]};
SHOT.j_noglass = {set: 'JAR', light: 'day', dof: 8, focus: () => [JX, 1.1, -3],
  cam: i => mv(cm([JX - 1.4, 1.4, -.6], [JX, 1.05, -3], 40), cm([JX - .8, 1.6, .2], [JX + .2, 1.0, -3], 42)),
  upd: (t, i) => jarState(t, 'stand', i),
  people: (t, i) => [P('curator', JX - 1.0, -3.6, {expr: 'smile', blink: blink(t, 5), look: .5, wave: t > wt(i, /history/i) ? .5 + .5 * Math.sin(t * 6) : undefined}, {seed: 34})],
  ui: (t, i) => stampAt(960, 230, t, wt(i, /glass/i) - .05, '🚫 NO GLASS', '#c0303a', 96, -6) + labelAt([JX - 1.0, 2.0, -3.6], PILL('UP CLOSE 👀', '#35a862'), t, wt(i, /close/i) - .1, nextStart(i)),
  sfx: i => [{k: 'impact', t: wt(i, /glass/i)}, {k: 'pop', t: wt(i, /close/i)}]};
SHOT.j_pull = {set: 'JAR', light: 'day', dof: 9, focus: () => [JX + .45, .8, -2.3],
  cam: i => mv(cm([JX - 1.5, 1.0, .4], [JX + .25, .8, -2.7], 40), cm([JX - 1.0, .95, -.5], [JX + .25, .8, -2.7], 38)),
  upd: (t, i) => jarState(t, 'pull', i),
  people: (t, i) => [KID(JX + .45, -2.2, {expr: t > wt(i, /pull/i) ? 'whistle' : 'grin', blink: blink(t, 6), look: -.7, wave: t > wt(i, /little/i) - .3 ? 1 : undefined}), ...FAM(t, 'smile', 'grin', 1.5)],
  ui: (t, i) => labelAt([JX + .45, 1.15, -2.2], PILL('AGE 4', '#e05a4a'), t, wt(i, /four/i) - .1, wt(i, /curious/i) + .6) + burst(1150, 300, t, wt(i, /pull/i), 'TUG!', '#ffd166', 70, nextStart(i)),
  sfx: i => [{k: 'pop', t: wt(i, /four/i)}, {k: 'swish', t: wt(i, /pull/i) - .1, d: .25}]};
SHOT.j_smash = {set: 'JAR', light: 'day', dof: 0,
  cam: i => two(i, /smashes/i, cm([JX + 2.6, 1.3, 1.4], [JX + .4, .6, -2.8], 42), cm([JX + 2.3, 1.2, .9], [JX + .5, .5, -2.6], 40),
    cm([JX + 1.9, 1.7, .8], [JX + .6, .2, -2.5], 42, .06), cm([JX + 2.4, 2.0, 1.6], [JX + .6, .2, -2.5], 46, 0), false, -.05),
  upd: (t, i) => jarState(t, 'fall', i),
  people: (t, i) => { const hit = t > JHIT(i); return [KID(JX + 1.0, -1.9, {expr: hit ? 'shock' : 'nervous', blink: 0, look: -.6}), ...FAM(t, hit ? 'shock' : 'smile', '', 1.0)] },
  shake: i => JHIT(i),
  ui: (t, i) => burst(1000, 560, t, JHIT(i), 'SMASH!', '#ff5d5d', 110, nextStart(i)),
  sfx: i => [{k: 'swish', t: JFALL(i), d: .4}, {k: 'impact', t: JHIT(i)}, {k: 'thud', t: JHIT(i) + .05}]};
SHOT.j_invite = {set: 'JAR', light: 'day', dof: 8,
  cam: i => [{t0: Lt(i).start, a: cm([JX + 1.6, 1.3, 2.0], [JX + 1.0, 1.0, -1.6], 40), b: cm([JX + 1.4, 1.25, 1.6], [JX + 1.0, 1.0, -1.6], 39)},
    {t0: wt(i, /cameras/i) - .2, a: cm([JX + 4.5, 4.2, 2.5], [JX + .8, .3, -2.2], 52), b: cm([JX + 4.3, 4.1, 2.3], [JX + .8, .3, -2.2], 52), cut: true},
    {t0: wt(i, /invited/i) - .15, a: cm([JX + 1.4, 1.25, 1.6], [JX + 1.0, 1.0, -1.6], 39), b: cm([JX + 1.2, 1.2, 1.2], [JX + 1.0, .95, -1.6], 38), cut: true}],
  upd: (t, i) => jarState(t, 'broken', -1),
  people: (t, i) => { const ok = t > wt(i, /invited/i); return [KID(JX + .9, -1.6, {expr: ok ? 'smile' : 'pained', blink: blink(t, 6), look: .6}), P('curator', JX + 1.9, -2.0, {expr: ok ? 'smile' : 'stern', blink: blink(t, 5), look: -.5, wave: ok ? .5 + .5 * Math.sin(t * 6) : undefined}, {seed: 34, mirror: true})] },
  ui: (t, i) => bigText(960, 220, t, wt(i, /furious/i) - .1, wt(i, /cameras/i) - .4, 'FURIOUS? 😠', 110, '#ff5d5d') + cctv(t, wt(i, /cameras/i) - .2, wt(i, /invited/i) - .15, 'HECHT MUSEUM · CAM 1') + stampAt(960, 300, t, wt(i, /vandalism/i) - .1, 'NOT VANDALISM', '#35a862', 84, -5, wt(i, /invited/i) - .15) + bigText(960, 220, t, wt(i, /invited/i) - .1, nextStart(i), 'INVITED BACK! 🎉', 110, '#35e08a'),
  sfx: i => [{k: 'pop', t: wt(i, /furious/i)}, {k: 'ding', t: wt(i, /invited/i)}]};
SHOT.j_back = {set: 'JAR', light: 'day', dof: 8, focus: () => [JX, 1.1, -3],
  cam: i => mv(cm([JX + .6, 1.25, -1.4], [JX, 1.1, -3], 34), cm([JX + 2.2, 1.6, 1.8], [JX + .3, 1.0, -3], 42)),
  upd: (t, i) => jarState(t, 'fixed', i),
  people: (t, i) => [KID(JX - .95, -2.2, {expr: 'grin', blink: blink(t, 6), look: .6})],
  ui: (t, i) => { const a = wt(i, /weeks/i) - .1, b = wt(i, /cracks/i) - .1, c = wt(i, /still/i) - .1;
    return pillAt(960, 200, t, a, b, '📅 < 3 WEEKS LATER', '#3f6fb5', '#fff', 54) + labelAt([JX, 1.45, -3], PILL('CRACKS & ALL', '#c98a52'), t, b, c) + stampAt(960, 220, t, c, 'STILL NO GLASS', '#35a862', 90, -5) },
  sfx: i => [{k: 'pop', t: wt(i, /weeks/i)}, {k: 'pop', t: wt(i, /cracks/i)}, {k: 'impact', t: wt(i, /still/i)}]};
