// ===================== Sets: Ford 1913/14 (FA Fabrikhalle mit Fliessband, OF Lohn-Ankuendigung, GT Werkstor im Winter) =====================
LIGHT.hall = { sun: [.35, .85, .4], sunCol: '#fff0d8', sky: '#f0e2cc', gnd: '#8a7a64', fog: '#d8c8b0', fogN: 50, fogF: 180, shCol: '#7c80b8', bg: 'linear-gradient(#e8d6bc 0%,#f4e8d6 100%)' };
LIGHT.winter = { sun: [.45, .62, .5], sunCol: '#fff3e2', sky: '#dce8f4', gnd: '#e6eef6', fog: '#d6e2ee', fogN: 60, fogF: 240, shCol: '#8a9ad8', bg: 'linear-gradient(#7fa0cc 0%,#b8cde6 50%,#e6eef6 100%)' };
LIGHT.dawn = { sun: [.7, .35, .4], sunCol: '#ffd6b0', sky: '#d8d4e8', gnd: '#dfe4f0', fog: '#d4cce0', fogN: 60, fogF: 240, shCol: '#7f84c8', bg: 'linear-gradient(#4f6ab0 0%,#a7a8d0 45%,#f2c6a6 80%,#ffd9b0 100%)' };
const FA = 'FA', OF = [0, 0, -150], GT = [150, 0, 0];
const WT = [12, 0, -7.8];   // Ausgangstuer der Halle
// ---------- Fabrikhalle ----------
(function hall() {
  mk(FA, G.box(90, .6, 40, '#a8957a', { base: true }), { pos: [0, -.6, 4], outline: false });
  const B = [at(G.box(90, 12, .6, '#b55a3e', { base: true }), [0, 0, -8.3]), at(G.box(90, .8, .7, '#8a3f2c', { base: true }), [0, 9.6, -8.0])];
  for (let x = -40; x <= 40; x += 8) B.push(at(G.box(.9, 12, .9, '#9c4a33', { base: true }), [x, 0, -7.8]));
  mk(FA, merge(B).vary(.03, 7));
  // Fenster (hell)
  const F = []; for (let x = -36; x <= 36; x += 8) if (Math.abs(x - 12) > 3) for (const y of [2.6, 6.6]) F.push(at(G.box(5.2, 2.8, .1, '#fff1c8', { base: true }), [x, y, -7.95]));
  mk(FA, merge(F), { emis: .85, outline: false, cast: false });
  const FS = []; for (let x = -36; x <= 36; x += 8) if (Math.abs(x - 12) > 3) for (const y of [2.6, 6.6]) { FS.push(at(G.box(.14, 2.8, .14, '#5a3a2a', { base: true }), [x, y, -7.88]), at(G.box(5.2, .14, .14, '#5a3a2a', { base: true }), [x, y + 1.33, -7.88])) }
  mk(FA, merge(FS), { outline: false });
  // Tuer
  mk(FA, G.box(2.6, 3.6, .2, '#2a2228', { base: true }), { pos: [WT[0], 0, WT[2] - .05], outline: false });
  mk(FA, merge([at(G.box(3.2, .3, .3, '#6a3a2a', { base: true }), [WT[0], 3.6, WT[2]]), at(G.box(.3, 3.6, .3, '#6a3a2a', { base: true }), [WT[0] - 1.45, 0, WT[2]]), at(G.box(.3, 3.6, .3, '#6a3a2a', { base: true }), [WT[0] + 1.45, 0, WT[2]])]));
  texPlane(FA, 3.0, .7, () => tex(300, 70, (c, wd, ht) => { c.fillStyle = '#232838'; c.fillRect(0, 0, wd, ht); c.fillStyle = '#fff'; c.font = '900 44px IB,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT', wd / 2, ht / 2 + 3) }), { pos: [WT[0], 4.4, WT[2] + .05] });
  // Fliessband (entlang x bei z=0)
  const T = [at(G.box(70, .5, 2.4, '#4a4e5a', { base: true }), [0, 0, 0]), at(G.box(70, .12, 2.0, '#6a6e7a', { base: true }), [0, .5, 0])];
  for (let x = -34; x <= 34; x += 1.2) T.push(at(G.box(.14, .1, 2.0, '#2c2f38', { base: true }), [x, .56, 0]));
  mk(FA, merge(T), { outline: false });
  // Teile-Kisten + Raeder-Stapel am Rand
  const K = []; [[-7, 2.4], [-1, -2.4], [4, 2.5], [9, -2.5], [-12, -2.4]].forEach(([x, z], k) => K.push(at(G.box(1.2, .8, .9, k % 2 ? '#c49a62' : '#b48a56', { base: true }), [x, 0, z], [0, k * .4, 0])));
  mk(FA, merge(K).vary(.04, 2));
  const RW = []; for (let k = 0; k < 4; k++) RW.push(at(G.cyl(.42, .42, .14, 18, '#2c2626'), [-4.6, k * .15, -2.6]), at(G.cyl(.16, .16, .16, 10, '#c9a23c'), [-4.6, k * .15, -2.6]));
  mk(FA, merge(RW));
})();
// Wanduhr (Zeiger als drehbare Meshes)
const CK = [-2, 6.2, -7.85];
texPlane(FA, 3.2, 3.2, () => tex(320, 320, (c, wd) => { c.fillStyle = '#00000000'; c.clearRect(0, 0, wd, wd); c.beginPath(); c.arc(160, 160, 150, 0, 7); c.fillStyle = '#232838'; c.fill(); c.beginPath(); c.arc(160, 160, 132, 0, 7); c.fillStyle = '#fbf6ea'; c.fill();
  c.fillStyle = '#232838'; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832; c.save(); c.translate(160, 160); c.rotate(a); c.fillRect(-5, -126, 10, k % 3 ? 16 : 28); c.restore() } }), { pos: [CK[0], CK[1], CK[2] + .06], alpha: .999 });
const HM = mk(FA, merge([at(G.box(.16, .78, .05, '#232838'), [0, .3, 0])]), { pos: [CK[0], CK[1], CK[2] + .12], outline: false, cast: false });
const MH = mk(FA, merge([at(G.box(.1, 1.15, .05, '#e0303a'), [0, .48, 0])]), { pos: [CK[0], CK[1], CK[2] + .15], outline: false, cast: false });
// Model T (generisch, Teile als Kinder)
function modelT(set, full = true) {
  const body = full ? [at(G.box(1.2, .62, 1.2, '#2b2f3a', { base: true }), [.9, .78, 0]), at(G.box(1.3, .08, 1.3, '#1d2028', { base: true }), [-.45, 1.92, 0]),
    at(G.box(.08, 1.1, .08, '#1d2028', { base: true }), [-1.05, .82, .58]), at(G.box(.08, 1.1, .08, '#1d2028', { base: true }), [-1.05, .82, -.58]), at(G.box(.08, 1.1, .08, '#1d2028', { base: true }), [.12, .82, .58]), at(G.box(.08, 1.1, .08, '#1d2028', { base: true }), [.12, .82, -.58]),
    at(G.box(1.3, .7, 1.24, '#2b2f3a', { base: true }), [-.45, .78, 0]), at(G.box(.12, .7, .9, '#c9a23c', { base: true }), [1.5, .78, 0]), at(G.box(.06, .5, 1.0, '#cfe6ff', { base: true }), [.14, 1.3, 0])] : [];
  const m = mk(set, merge([at(G.box(3.4, .18, 1.0, '#1d2028', { base: true }), [0, .6, 0]), ...body]).vary(.01, 3), { pos: [0, .62, 0] });
  const wh = [];
  for (const [x, z] of [[1.1, .62], [1.1, -.78], [-1.1, .62], [-1.1, -.78]]) wh.push(mk(set, merge([at(G.cyl(.42, .42, .16, 18, '#2c2626'), [0, 0, 0], [PI / 2, 0, 0]), at(G.cyl(.15, .15, .18, 10, '#d6b04a'), [0, 0, .0], [PI / 2, 0, 0])]), { pos: [x, .5, z + .08], parent: m }));
  return m;
}
const CARS = []; for (let k = 0; k < 9; k++) CARS.push(modelT(FA, k % 3 != 0));
function lineMove(t, sp = .55) { CARS.forEach((m, k) => { m.pos = [-26 + ((t * sp + k * 6) % 54), .62, 0] }) }
// ---------- Buero / Ankuendigung ----------
(function office() {
  mk(FA, G.box(40, .6, 30, '#8a6040', { base: true }), { pos: [OF[0], -.6, OF[2]], outline: false });
  mk(FA, merge([at(G.box(40, 8, .5, '#3f6a58', { base: true }), [OF[0], 0, OF[2] - 4.5]), at(G.box(40, 1.2, .6, '#6a4630', { base: true }), [OF[0], 0, OF[2] - 4.3])]).vary(.02, 5), { outline: false });
  mk(FA, merge([at(G.box(7.2, 4.2, .2, '#6a4630', { base: true }), [OF[0] + .6, 1.1, OF[2] - 4.15]), at(G.box(6.6, 3.6, .2, '#24352e', { base: true }), [OF[0] + .6, 1.4, OF[2] - 4.0])]));
  mk(FA, merge([at(G.box(2.2, 1.1, 1.0, '#7a5034', { base: true }), [OF[0] - 3.4, 0, OF[2] - 1.0]), at(G.box(2.4, .1, 1.2, '#5a3a26', { base: true }), [OF[0] - 3.4, 1.1, OF[2] - 1.0])]));
  // Lampen
  texPlane(FA, 6.0, 1.0, () => tex(600, 100, (c, wd, ht) => { c.fillStyle = '#24352e'; c.fillRect(0, 0, wd, ht); c.fillStyle = '#f4f0e0'; c.font = '900 60px IB,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PAY PER DAY', wd / 2, ht / 2 + 4) }), { pos: [OF[0] + .6, 1.95, OF[2] - 3.88] });
})();
// ---------- Werkstor im Winter ----------
(function gate() {
  mk(FA, G.box(140, .6, 90, '#eef3f8', { base: true }), { pos: [GT[0], -.6, GT[2]], outline: false });
  const B = [at(G.box(46, 9, 6, '#b05a40', { base: true }), [GT[0], 0, GT[2] - 15]), at(G.box(47, .6, 6.6, '#7e3e2c', { base: true }), [GT[0], 9, GT[2] - 15])];
  [-15, -5, 5, 15].forEach(x => B.push(at(G.cyl(.95, .8, 11, 16, '#8a4632'), [GT[0] + x, 9.4, GT[2] - 16])));
  mk(FA, merge(B).vary(.03, 11));
  mk(FA, merge([-15, -5, 5, 15].map(x => at(G.cyl(1.0, 1.0, .25, 16, '#fbfdff'), [GT[0] + x, 20.3, GT[2] - 16]))), { outline: false });
  const F = []; for (let x = -20; x <= 20; x += 4) for (const y of [1.4, 5.2]) F.push(at(G.box(2.4, 2.6, .1, '#ffe2a0', { base: true }), [GT[0] + x, y, GT[2] - 11.95]));
  mk(FA, merge(F), { emis: .7, outline: false, cast: false });
  texPlane(FA, 16, 1.5, () => tex(1100, 104, (c, wd, ht) => { c.fillStyle = '#f4ead2'; c.fillRect(0, 0, wd, ht); c.strokeStyle = '#232838'; c.lineWidth = 10; c.strokeRect(5, 5, wd - 10, ht - 10); c.fillStyle = '#232838'; c.font = '900 62px IB,Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HIGHLAND PARK PLANT', wd / 2, ht / 2 + 4) }), { pos: [GT[0], 8.0, GT[2] - 11.88] });
  // Zaun mit Tor-Luecke
  const Z = [];
  for (let x = -24; x <= 24; x += .9) if (Math.abs(x) > 2.6) Z.push(at(G.box(.12, 2.6, .12, '#2a2e3a', { base: true }), [GT[0] + x, 0, GT[2] - 6]));
  Z.push(at(G.box(21.6, .14, .14, '#2a2e3a', { base: true }), [GT[0] - 13.4, 2.2, GT[2] - 6]), at(G.box(21.6, .14, .14, '#2a2e3a', { base: true }), [GT[0] + 13.4, 2.2, GT[2] - 6]));
  Z.push(at(G.box(.9, 3.4, .9, '#a4523a', { base: true }), [GT[0] - 3, 0, GT[2] - 6]), at(G.box(.9, 3.4, .9, '#a4523a', { base: true }), [GT[0] + 3, 0, GT[2] - 6]),
    at(G.box(1.1, .3, 1.1, '#eef3f8', { base: true }), [GT[0] - 3, 3.4, GT[2] - 6]), at(G.box(1.1, .3, 1.1, '#eef3f8', { base: true }), [GT[0] + 3, 3.4, GT[2] - 6]));
  mk(FA, merge(Z));
  // Schneehaufen
  mk(FA, merge([[-9, -5.2, 1.4], [8, -5.3, 1.6], [-16, -4.8, 1.2], [17, -5, 1.3], [-22, 3, 1.6], [23, 4, 1.4]].map(([x, z, s], k) => at(G.ico(s, 2, '#ffffff', .1, k), [GT[0] + x, 0, GT[2] + z], [0, k, 0], [1.6, .45, 1]))).smooth(), { outline: false });
})();
// ---------- Figuren-Looks ----------
const FLAT = c => `<path d="M40,50 Q40,14 100,12 Q160,14 160,50 Q100,40 40,50Z" fill="${c}" stroke="${OL}" stroke-width="6"/><path d="M36,48 Q100,30 168,50 Q172,60 100,58 Q32,60 36,48Z" fill="${c}" stroke="${OL}" stroke-width="5"/>`;
const BOWLER = `<path d="M50,44 Q50,0 100,0 Q150,0 150,44Z" fill="#2a2a30" stroke="${OL}" stroke-width="6"/><path d="M30,46 Q100,32 170,46 Q170,56 100,54 Q30,56 30,46Z" fill="#2a2a30" stroke="${OL}" stroke-width="5"/>`;
const SCARF = c => `<path d="M60,150 Q100,170 140,150 L140,166 Q100,186 60,166Z" fill="${c}" stroke="${OL}" stroke-width="4"/><path d="M120,160 L132,206 L114,208Z" fill="${c}" stroke="${OL}" stroke-width="4"/>`;
const BIB = `<path d="M74,160 L126,160 L128,230 L72,230Z" fill="#2f5a96" stroke="${OL}" stroke-width="4"/><circle cx="80" cy="168" r="4" fill="#ffd166"/><circle cx="120" cy="168" r="4" fill="#ffd166"/>`;
const COATS = ['#5a4636', '#3f4656', '#6a5a46', '#4a3a30', '#565a62', '#3a4a3e'];
Object.assign(LOOK, {
  worker: k => ({ sw: '#3f6fae', swd: '#2f5a96', pa: '#2f4f86', hat: FLAT(['#6a6e78', '#8a6a4a', '#4a4e5a'][k % 3]), mid: BIB }),
  jobman: k => ({ sw: COATS[k % 6], swd: '#00000030', pa: ['#2c2c34', '#3a342c', '#2a3040'][k % 3], hat: [FLAT('#5a5e6a'), BOWLER, HAT.beanie, FLAT('#7a5a3a')][k % 4], mid: SCARF(['#c0303a', '#e0a030', '#3f7fb5', '#8a6a4a'][k % 4]) + MID.buttons }),
  ford: { sw: '#4a4e5e', swd: '#3a3e4e', pa: '#3a3e4e', hat: HAT.grey, mid: MID.tie },
  guardg: { sw: '#2a3a6a', swd: '#1e2c54', pa: '#1e2c54', hat: HAT.cop, mid: MID.buttons },
});
const P_WRENCH = a => `<g transform="rotate(${a})"><rect x="-5" y="-58" width="10" height="60" rx="4" fill="#9aa2b0" stroke="${OL}" stroke-width="4"/><path d="M-14,-62 Q-14,-80 0,-80 Q14,-80 14,-62 L6,-62 L6,-72 L-6,-72 L-6,-62Z" fill="#9aa2b0" stroke="${OL}" stroke-width="4"/></g>`;
const P_HOSE = `<g transform="translate(-6,-8)"><rect x="0" y="0" width="60" height="20" rx="8" fill="#c9a23c" stroke="${OL}" stroke-width="4"/><rect x="56" y="3" width="20" height="14" fill="#9aa2b0" stroke="${OL}" stroke-width="3"/></g>`;
const P_PAPER = `<g transform="translate(-26,-40) rotate(-8)"><rect x="0" y="0" width="52" height="66" rx="3" fill="#fbf6ea" stroke="${OL}" stroke-width="4"/><path d="M10,16 L42,16 M10,28 L42,28 M10,40 L34,40" stroke="#8a8a90" stroke-width="4"/></g>`;
// Menge vor dem Tor
const CROWD = []; for (let k = 0; k < 34; k++) { const r = Math.floor(k / 9), c = k % 9; CROWD.push([GT[0] - 7.5 + c * 1.85 + (r % 2) * .9 + (G.hash(k, 3) - .5) * .6, GT[2] - 4.6 + r * 1.9 + (G.hash(k, 7) - .5) * .6]) }
function crowdFigs(t, o = {}) {
  let h = ''; const push = o.push || 0;
  CROWD.forEach(([x, z], k) => { if (o.narrow && Math.abs(x - GT[0]) > o.narrow) return; const d = Math.max(0, 1 - Math.abs(x - GT[0]) / 9);
    const zz = z + push * d * (1.6 + G.hash(k, 9));
    h += figk([x, 0, zz], 'jobman', k, { mouth: o.mouth ? o.mouth(k) : (k % 3 ? 'hmm' : 'sad'), blink: bl(t, k), look: [k % 2 ? -3 : 3, -3], sweat: o.sweat && k % 2 == 0,
      bob: o.shiver ? Math.abs(Math.sin(t * 30 + k)) * 2.5 : 0, hR: o.hands ? [170, 40 + 10 * Math.sin(t * 9 + k)] : null, hL: o.hands ? [30, 40 + 10 * Math.cos(t * 9 + k)] : null }) });
  return h;
}
function guards(t, hose = false) {
  let h = '';
  [-1.2, 1.2].forEach((x, k) => { h += figk([GT[0] + x, 0, GT[2] - 7.4], 'guardg', 0, { mouth: hose ? 'hmm' : 'hmm', blink: bl(t, k + 4), look: [0, 2], prop: hose ? P_HOSE : '', hR: hose ? [175, 150] : null }) });
  return h;
}
const L_ = (who, k) => { const v = LOOK[who]; return typeof v == 'function' ? v(k) : v };
function figk(p, who, k, o = {}, H3 = 1.75, clipY = null) { const look = L_(who, k); const sv = LOOK.__tmp; LOOK.__tmp = look; const h = fig(p, '__tmp', o, H3, clipY); LOOK.__tmp = sv; return h }
// Wasserstrahl (SVG-Tropfen entlang einer Parabel)
function waterJet(t, a, b, n = 26, hgt = 1.4) {
  let h = '';
  for (let k = 0; k < n; k++) { const s = ((k / n) + t * 1.6) % 1; const p = [lerp(a[0], b[0], s), lerp(a[1], b[1], s) + hgt * 4 * s * (1 - s), lerp(a[2], b[2], s)];
    const q = w.project(p); if (!q.vis) continue; const r = q.s * (.07 + .09 * s);
    h += `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${r.toFixed(1)}" fill="#bfe6ff" stroke="#3f7fb5" stroke-width="${(r * .25).toFixed(1)}" opacity=".9"/>` }
  const qb = w.project(b);
  for (let k = 0; k < 7; k++) { const u = ((k / 7) + t * 2.2) % 1, an = k * 2.4 + 1; const r = qb.s * (.05 + .05 * (1 - u));
    h += `<circle cx="${(qb.x + Math.cos(an) * u * qb.s * .7).toFixed(1)}" cy="${(qb.y - Math.abs(Math.sin(an)) * u * qb.s * .6).toFixed(1)}" r="${r.toFixed(1)}" fill="#e6f6ff" stroke="#3f7fb5" stroke-width="2" opacity="${(1 - u).toFixed(2)}"/>` }
  return h;
}
const SVGW = inner => `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;z-index:1600;overflow:visible">${inner}</svg>`;
// ---------- Shots ----------
const HERO_A = { pos: [GT[0] - 1.2, 1.9, GT[2] + 9.0], at: [GT[0], 2.4, GT[2] - 6], fov: 46 }, HERO_B = { pos: [GT[0] - .4, 1.8, GT[2] + 7.8], at: [GT[0], 2.3, GT[2] - 6], fov: 44 };
const HOOK_HTML = `<div style="display:inline-block;background:#232838d9;border:6px solid #fff;border-radius:36px;padding:18px 40px 22px;font:900 92px/1.04 IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 7)},0 12px 24px #0007">HE DOUBLED<br>THEIR PAY…<br><span style="font-size:150px;color:#ffd166">$2.34 → $5</span></div>`;
SHOT.hero = { set: FA, light: 'winter', cam: i => ({ a: HERO_A, b: HERO_B }), figs: (t, i) => crowdFigs(t, { shiver: true }) + guards(t), sfx: i => [{ k: 'pop', t: .2 }] };
SHOT.line = { set: FA, light: 'hall',
  cam: i => ({ a: { pos: [-6, 3.4, 9.5], at: [1, 1.2, -.5], fov: 50 }, b: { pos: [-2.5, 2.7, 7.6], at: [2.5, 1.2, -.5], fov: 48 } }),
  upd: (t, i) => lineMove(t),
  figs: (t, i) => { let h = ''; [[-4.2, 1.7], [-.6, 1.7], [3.0, 1.7], [-2.4, -1.8], [1.2, -1.8], [5, -1.8]].forEach(([x, z], k) => { const s = Math.sin(t * 7 + k * 1.3);
      h += figk([x, 0, z], 'worker', k, { mouth: 'hmm', blink: bl(t, k), look: [z > 0 ? 3 : -3, z > 0 ? -4 : 4], prop: P_WRENCH(60 + 30 * s), hR: [185, 200 + 15 * s] }) }); return h },
  ui: (t, i) => pillAt(540, 250, t, Lt(i).start + .1, nextStart(i), '📍 HIGHLAND PARK · DEC 1, 1913', '#232838', '#fff', 46) + pillAt(540, 380, t, wt(i, /moving/) - .1, nextStart(i), '⚙ MOVING ASSEMBLY LINE', '#ffd166', OL, 50),
  sfx: i => [{ k: 'pop', t: Lt(i).start + .1 }, { k: 'pop', t: wt(i, /moving/) }, { k: 'tick', t: wt(i, /car/), f: 600 }] };
SHOT.clock = { set: FA, light: 'hall',
  cam: i => ({ a: { pos: [CK[0] + .6, 3.6, CK[2] + 9.5], at: [CK[0], 4.6, CK[2]], fov: 46 }, b: { pos: [CK[0] + .3, 4.0, CK[2] + 7.8], at: [CK[0], 4.9, CK[2]], fov: 44 } }),
  upd: (t, i) => { lineMove(t); const a = wt(i, /twelve/) - .1, b = wt(i, /ninety/) - .1; const sp = t < b ? 14 : 1.2; const ang = t < b ? (t - a) * sp : (b - a) * 14 + (t - b) * 1.2; MH.rot = [0, 0, -Math.max(0, ang)]; HM.rot = [0, 0, -Math.max(0, ang) / 12 - 1] },
  ui: (t, i) => { const a = wt(i, /twelve/) - .1, b = wt(i, /ninety/) - .15; let h = '';
    h += pillAt(540, 250, t, Lt(i).start + .05, nextStart(i), '🚗 ONE MODEL T', '#232838', '#fff', 54);
    if (t > a) { const s = b < t ? 1 : 0; const strike = ez(cl(t, b, b + .25));
      h += `<div style="position:absolute;left:0;right:0;top:${lerp(420, 380, s)}px;text-align:center;z-index:2300;transform:scale(${pop(t, a, .4) * lerp(1, .75, s)})"><span style="position:relative;display:inline-block;font:900 120px/1 IB,Arial;color:#ff5d5d;text-shadow:${shadowTxt(OL, 6)}">12½ HOURS<span style="position:absolute;left:-10px;top:50%;height:16px;width:${strike * 104}%;background:${OL};border-radius:8px"></span></span></div>`;
      if (t > b) h += bigText(540, 560, t, b, nextStart(i), '93 MIN', 170, '#35e08a', -3) }
    return h },
  sfx: i => [{ k: 'pop', t: Lt(i).start + .05 }, { k: 'tick', t: wt(i, /twelve/), f: 900 }, { k: 'tick', t: wt(i, /twelve/) + .3, f: 900 }, { k: 'impact', t: wt(i, /ninety/), g: .6 }, { k: 'ding', t: wt(i, /minutes/) }] };
const DOOR_A = { pos: [5.5, 3.0, 5.5], at: [11, 1.6, -6], fov: 50 }, DOOR_B = { pos: [7, 2.7, 4.6], at: [11.5, 1.6, -6], fov: 48 };
SHOT.quit = { set: FA, light: 'hall', cam: i => ({ a: DOOR_A, b: DOOR_B }), upd: (t, i) => lineMove(t),
  figs: (t, i) => { const t0 = Lt(i).start, q = wt(i, /quit/) - .3; let h = '';
    [[8.2, 1.7], [10.4, 1.7], [9.2, -1.8], [11.6, -1.8]].forEach(([x, z], k) => { const u = ez(cl((t - q - k * .25) / 2.2, 0, 1)), p = [lerp(x, WT[0] + (k - 1.5) * .5, u), 0, lerp(z, WT[2] + .8, u)];
      h += figk(p, 'worker', k + 2, Object.assign({ mouth: t > q ? 'sad' : 'hmm', blink: bl(t, k), look: [0, t > q ? -2 : 4], sweat: k % 2 == 0, prop: t > q ? '' : P_WRENCH(60 + 30 * Math.sin(t * 7 + k)), hR: t > q ? null : [185, 200] }, u > 0 && u < 1 ? walk(t + k, 8) : {})) }); return h },
  ui: (t, i) => pillAt(540, 250, t, wt(i, /hated/) - .1, nextStart(i), '😩 SAME MOVE · ALL DAY', '#232838', '#fff', 50) + stampAt(540, 430, t, wt(i, /quit/) - .05, 'I QUIT!', '#e0303a', 110, -6),
  sfx: i => [{ k: 'error', t: wt(i, /hated/) }, { k: 'impact', t: wt(i, /quit/), g: .5 }, { k: 'thud', t: wt(i, /droves/), g: .5 }] };
SHOT.hire = { set: FA, light: 'hall', cam: i => ({ a: DOOR_B, b: { pos: [8, 2.6, 3.8], at: [11.5, 1.6, -6], fov: 46 } }), upd: (t, i) => lineMove(t),
  figs: (t, i) => { let h = ''; for (let k = 0; k < 7; k++) { const u = ((t - Lt(i).start) * .45 + k / 7) % 1;
      const p = u < .5 ? [lerp(5.5, 9.4, u * 2), 0, lerp(-3.2, -3.6, u * 2)] : [lerp(9.4, WT[0], (u - .5) * 2), 0, lerp(-3.6, WT[2] + .7, (u - .5) * 2)];
      h += figk(p, 'worker', k, Object.assign({ mouth: u < .5 ? 'smile' : 'sad', blink: bl(t, k), look: [3, 0], prop: u < .5 ? P_PAPER : '', hR: u < .5 ? [170, 150] : null }, walk(t + k * .4, 8))) } return h },
  ui: (t, i) => { const a = wt(i, /nine/) - .1; let h = '';
    h += counter(540, 260, t, Lt(i).start + .05, nextStart(i), a, a + 1.0, 0, 963, v => '📝 HIRED: ' + MG.fmt(Math.round(v), 0, ''), '#e0303a', '#fff', 64);
    h += pillAt(540, 410, t, wt(i, /add/) - .1, nextStart(i), '✅ STAYED: 100', '#35a862', '#fff', 64);
    return h },
  sfx: i => [{ k: 'pop', t: Lt(i).start + .05 }, { k: 'ding', t: wt(i, /hundred/) }, { k: 'type', t: wt(i, /nine/) - .1, n: 8 }, { k: 'error', t: wt(i, /three/) + .2 }] };
SHOT.pay = { set: FA, light: 'indoorWarm',
  cam: i => { const c = wt(i, /five/i, false); return [{ t0: Lt(i).start, a: { pos: [OF[0] - .5, 2.6, OF[2] + 9.5], at: [OF[0] - .5, 2.4, OF[2] - 3], fov: 50 }, b: { pos: [OF[0] - .3, 2.4, OF[2] + 8.2], at: [OF[0] - .3, 2.4, OF[2] - 3], fov: 48 } }] },
  figs: (t, i) => { const d = wt(i, /doubled/) - .1, f5 = wt(i, /five/i, false) + .4; let h = '';
    h += fig([OF[0] - 1.5, 0, OF[2] + .4], 'ford', { mouth: t > d ? 'grin' : 'smile', talk: tk(t, i), blink: bl(t, 1), look: [5, 0], hR: t > d ? [200, 10] : [170, 160] }, 1.72);
    for (let k = 0; k < 3; k++) { const up = t > f5; h += figk([OF[0] + .3 + k * 1.1, 0, OF[2] + 2.8 + (k % 2) * .5], 'worker', k, { mouth: up ? 'grin' : 'o', blink: bl(t, k + 2), look: [-3, -4], bob: up ? Math.abs(Math.sin(t * 9 + k)) * 14 : 0, hR: up ? [185, -10 + 10 * Math.sin(t * 9 + k)] : null, hL: up ? [15, -10 + 10 * Math.cos(t * 9 + k)] : null }) }
    return h },
  ui: (t, i) => { const t0 = Lt(i).start, a = wt(i, /two/) - .1, f5 = wt(i, /five/i, false) - .1; let h = '';
    h += pillAt(540, 250, t, t0 + .05, nextStart(i), '📅 JANUARY 5, 1914', '#232838', '#fff', 54);
    const strike = ez(cl(t, f5, f5 + .25));
    if (t > a) h += `<div style="position:absolute;left:0;right:0;top:${lerp(400, 360, strike)}px;text-align:center;z-index:2300;transform:scale(${pop(t, a, .4) * lerp(1, .7, strike)})"><span style="position:relative;display:inline-block;font:900 130px/1 IB,Arial;color:#ff5d5d;text-shadow:${shadowTxt(OL, 6)}">$2.34<span style="position:absolute;left:-10px;top:50%;height:16px;width:${strike * 110}%;background:${OL};border-radius:8px"></span></span></div>`;
    if (t > f5) h += bigText(540, 590, t, f5, nextStart(i), '$5 <span style="font-size:80px">A DAY</span>', 200, '#ffd166', -3);
    return h },
  sfx: i => [{ k: 'pop', t: Lt(i).start + .05 }, { k: 'pop', t: wt(i, /two/) }, { k: 'cash', t: wt(i, /five/i, false) }, { k: 'impact', t: wt(i, /five/i, false) + .05, g: .7 }] };
SHOT.queue = { set: FA, light: 'dawn',
  cam: i => ({ a: { pos: [GT[0] + 7, 8, GT[2] + 17], at: [GT[0], 1.4, GT[2] - 3], fov: 50 }, b: { pos: [GT[0] + 4, 5, GT[2] + 12.5], at: [GT[0], 1.6, GT[2] - 4], fov: 48 } }),
  figs: (t, i) => crowdFigs(t, { shiver: true }) + guards(t),
  ui: (t, i) => { const a = wt(i, /ten/) - .2; let h = '';
    h += counter(540, 600, t, a, nextStart(i), a, a + 1.0, 0, 10000, v => '👥 ' + MG.fmt(Math.round(v / 10) * 10, 0, '') + ' MEN', '#232838', '#fff', 70);
    h += pillAt(540, 750, t, wt(i, /cold/) - .1, nextStart(i), '🥶 BITTER COLD', '#60a5fa', '#fff', 60);
    return h },
  sfx: i => [{ k: 'pop', t: Lt(i).start + .05 }, { k: 'tick', t: wt(i, /ten/), f: 700 }, { k: 'ding', t: wt(i, /men/) }, { k: 'whoosh', t: wt(i, /cold/) - .1, d: .6 }] };
SHOT.hose = { set: FA, light: 'winter',
  cam: i => ({ a: { pos: [GT[0] + 1.5, 4.6, GT[2] + 11], at: [GT[0], 1.3, GT[2] - 3], fov: 50 }, b: { pos: [GT[0] + .5, 4.0, GT[2] + 9.6], at: [GT[0], 1.3, GT[2] - 3], fov: 48 } }),
  figs: (t, i) => { const c = wt(i, /turned/) - .2, r = wt(i, /riots/) - .1; const push = ez(cl((t - c) / 1.6, 0, 1));
    let h = crowdFigs(t, { mouth: k => t > c ? 'o' : (k % 2 ? 'o' : 'hmm'), hands: t > r, sweat: t > c, push, narrow: 2.2 });
    [-1, 1].forEach((sd, k) => { h += figk([GT[0] + sd * 3.0, 0, GT[2] - 2.6], 'guardg', 0, { mouth: 'hmm', blink: bl(t, k + 4), look: [-sd * 5, 2], prop: t > c ? P_HOSE : '', hR: t > c ? [sd < 0 ? 200 : 150, 150] : null }) });
    if (t > c + .1) { let s2 = ''; [-1, 1].forEach((sd, k) => { s2 += waterJet(t + k * .3, [GT[0] + sd * 2.6, 1.15, GT[2] - 2.4], [GT[0] + sd * .9, 1.4, GT[2] - 2.6 + push * 1.6], 24, 1.0) }); h += SVGW(s2) }
    return h },
  ui: (t, i) => { const c = wt(i, /turned/) - .1; let h = '';
    h += stampAt(540, 300, t, wt(i, /riots/) - .05, 'RIOTS!', '#e0303a', 110, -6, c);
    h += stampAt(540, 300, t, c, '🚒 FIRE HOSES', '#3f7fb5', 100, 4);
    h += pillAt(540, 470, t, wt(i, /hoses/) + .3, nextStart(i), '❄ ICY JANUARY', '#60a5fa', '#fff', 56);
    return h },
  sfx: i => [{ k: 'impact', t: wt(i, /riots/), g: .6 }, { k: 'whoosh', t: wt(i, /turned/) - .1, d: 1.2 }, { k: 'swish', t: wt(i, /hoses/), d: .8 }, { k: 'pop', t: wt(i, /hoses/) + .3 }] };
SHOT.end = { set: FA, light: 'winter', cam: i => ({ a: HERO_B, b: HERO_A }), figs: (t, i) => crowdFigs(t, { shiver: true }) + guards(t),
  ui: (t, i) => { const t0 = Lt(i).start, k = pop(t, t0 + .1, .4);
    const btn = (txt, bg, d) => `<div style="flex:1;text-align:center;font:900 64px/1 IB,Arial;color:#fff;background:${bg};border:7px solid ${OL};border-radius:26px;padding:22px 0;text-shadow:${shadowTxt(OL, 3)};transform:scale(${pop(t, t0 + d, .3)})">${txt}</div>`;
    const o = fade(t, MG.TL.dur - .35, MG.TL.dur - .05);
    return `<div style="position:absolute;left:90px;right:90px;top:250px;opacity:${o};transform:scale(${k});background:#fff;border:8px solid ${OL};border-radius:34px;box-shadow:0 14px 0 #2328384d;padding:30px 34px;text-align:center;z-index:2200">
    <div style="font:900 60px/1.1 IB,Arial;color:${OL}">Would you have stood in that line? 🥶</div>
    <div style="display:flex;gap:30px;margin-top:26px">${btn('YES', '#35a862', .35)}${btn('NO', '#e0303a', .5)}</div></div>` },
  sfx: i => [{ k: 'pop', t: Lt(i).start + .1 }, { k: 'pop', t: Lt(i).start + .45 }, { k: 'pop', t: Lt(i).start + .6 }] };
