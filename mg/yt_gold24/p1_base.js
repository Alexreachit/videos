// ===================== YT24 Gold Heists – Basis (c3-Look, 16:9) =====================
const W = 1920, H = 1080;
const {Engine, V, facadeHD, roofHD, cobbleHD, grassHD, stoneHD, planksHD, rep} = C3;
const {cl, ez, ei, bo, lerp} = MG, PI = Math.PI, OL = '#241726';
const $ = id => document.getElementById(id);
const stage = $('stage');
const E = new Engine(stage, {w: W, h: H});
E.renderer.domElement.style.zIndex = 1;
const shadowTxt = (c = OL, r = 5) => MG.outline(r).replace(/#000/g, c);
const ss = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10);
const L3 = (a, b, u) => a.map((v, k) => lerp(v, b[k], u));
const G = (g, m, x, y, z, p) => E.add(g, m, x, y, z, p);
const col = (k, c) => E.lam(k, {color: c});
const basic = c => new THREE.MeshBasicMaterial({color: c, fog: false});
function ctex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
const SETS = {};
function grp(name, x0 = 0) { const g = new THREE.Group(); E.root.add(g); SETS[name] = g; g.userData.x0 = x0; return g }
function showSet(n) { for (const k in SETS) SETS[k].visible = (k == n) }
const BOXT = (g, x0, y0, z0, x1, y1, z1, m, tile = 0) => E.box(x0, y0, z0, x1, y1, z1, m, tile, g);
// gerahmtes Bild an der Wand (Canvas-Textur)
function framed(g, x, y, z, w, h, tex, frame = '#c9a23c', ry = 0) {
  const f = new THREE.Group(); f.position.set(x, y, z); f.rotation.y = ry; g.add(f);
  G(new THREE.BoxGeometry(w + .16, h + .16, .06), col('frame' + frame, frame), 0, 0, 0, f);
  const p = G(new THREE.PlaneGeometry(w, h), E.lam('pic' + tex.uuid, {map: tex}), 0, 0, .035, f);
  f.pic = p; return f;
}
// Drehkoerper (Vase, Krug) aus Profil [[r,y],...]
function lathe(pts, mat, seg = 40) { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); return new THREE.Mesh(g, mat) }

// ---------- Figuren (c3 toon) ----------
const SK = ['#ffe2c2', '#f6d2b0', '#e8c09a', '#d9a87e'];
const LOOK = {
  thief: {jacket: '#2b2b36', pants: '#24242e', boots: '#18181e', hat: 'cap', cap: '#1c1c24', skin: SK[0]},
  thief2: {jacket: '#3a3a48', pants: '#24242e', boots: '#18181e', hat: 'cap', cap: '#30303c', skin: SK[1]},
  thief3: {jacket: '#4a3a2e', pants: '#2a2420', boots: '#18181e', hat: 'cap', cap: '#3a2e24', skin: SK[2]},
  digger: {jacket: '#c07a3a', pants: '#3a3f55', boots: '#2a2018', hat: 'cap', cap: '#ffd166', skin: SK[1]},
  digger2: {jacket: '#7a8a4a', pants: '#3a3f55', boots: '#2a2018', hat: 'cap', cap: '#ffd166', skin: SK[3]},
  cop: {jacket: '#2e3a5e', pants: '#22283a', boots: '#18181e', hat: 'cap', cap: '#1e2640', skin: SK[0], buttons: '#ffd166'},
  cop2: {jacket: '#2e3a5e', pants: '#22283a', boots: '#18181e', hat: 'cap', cap: '#1e2640', skin: SK[2], buttons: '#ffd166'},
  radio: {jacket: '#8a5a3a', pants: '#3b3f52', boots: '#2a2018', hat: 'hair', hair: '#4a3020', skin: SK[0]},
  photog: {jacket: '#c2b48a', pants: '#3b3f52', boots: '#2a2018', hat: 'hair', hair: '#2a2020', skin: SK[1]},
  judge: {jacket: '#1c1c24', pants: '#1c1c24', boots: '#1c1c24', hat: 'hair', hair: '#e8e8ee', skin: SK[1]},
  clerk: {jacket: '#5a6478', pants: '#2f3442', boots: '#1d1d24', hat: 'hair', hair: '#4a3020', skin: SK[1]},
  hostA: {jacket: '#c25a7a', pants: '#3b3f52', boots: '#4a3426', hat: 'hair', hair: '#d6a24a', skin: SK[1], dress: '#c25a7a'},
  hostB: {jacket: '#5d7a3a', pants: '#3b3f52', boots: '#4a3426', hat: 'hair', hair: '#2a2020', skin: SK[2]},
  hostC: {jacket: '#3f6fb5', pants: '#2f3442', boots: '#2a2018', hat: 'hair', hair: '#6a4a30', skin: SK[0]},
  wife: {jacket: '#e0a040', pants: '#3b3f52', boots: '#4a3426', hat: 'hair', hair: '#4a3020', skin: SK[1], dress: '#e0a040'},
  guard: {jacket: '#5a6478', pants: '#2f3442', boots: '#1d1d24', hat: 'cap', cap: '#2e3648', skin: SK[0], buttons: '#ffd166'},
};
const blink = (t, s) => { const x = ((t + s * 1.7) % 3.3); return x < .12 ? 1 : 0 };
// Figur: P(look, x, z, fo, extra)
const P = (o, x, z, fo = {}, ex = {}) => Object.assign({o: LOOK[o] || o, x, y: 0, z, fo: Object.assign({expr: 'neutral', mode: 'stand'}, fo), seed: ex.seed || (x * 7 + z * 3) | 0}, ex);

// ---------- Timeline-Helfer ----------
const Lt = i => MG.L(i), NL = () => MG.TL.lines.length, SPEC = i => MG.TL.lines[i].spec || {};
function wt(i, re, end) { const l = Lt(i); if (l.words) for (const x of l.words) if (re.test(x[0])) return l.start + (end ? x[2] : x[1]); return l.start + (l.end - l.start) * .4 }
const nextStart = i => i + 1 < NL() ? Lt(i + 1).start : MG.TL.dur + .5;
function lineAt(t) { let k = 0; for (let i = 0; i < NL(); i++) if (t >= Lt(i).start - .001) k = i; return k }
const pop = (t, t0, d = .35) => bo(cl(t, t0, t0 + d));
const fade = (t, t0, t1) => 1 - ez(cl(t, t0, t1));
function proj(p) { const v = new THREE.Vector3(...p).project(E.cam); return {x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, vis: v.z < 1 && v.z > -1} }
function stampAt(x, y, t, t0, txt, c, size = 100, rot = -8, t1 = 1e9) {
  if (t < t0 || t > t1) return '';
  return `<div style="position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(2.4, 1, ez(cl(t, t0, t0 + .15))) * fade(t, t1 - .2, t1)});border:10px solid ${c};border-radius:22px;padding:2px 30px;color:${c};background:#ffffffe8;font:900 ${size}px/1.0 IB,Arial;white-space:nowrap;z-index:2000">${txt}</div>`;
}
const PILL = (txt, bg, c = '#fff', fs = 44) => `<div class="pill" style="position:relative;display:inline-block;font-size:${fs}px;color:${c};background:${bg};${c == '#fff' ? 'text-shadow:' + shadowTxt(OL, 3) : ''}">${txt}</div>`;
function pillAt(x, y, t, t0, t1, txt, bg, c = '#fff', fs = 44) { if (t < t0 || t > t1) return ''; return `<div style="position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%) scale(${pop(t, t0) * fade(t, t1 - .2, t1)});z-index:2200">${PILL(txt, bg, c, fs)}</div>` }
function labelAt(p, html, t, t0, t1) { if (t < t0 || t > t1) return ''; const q = proj(p); if (!q.vis) return ''; return `<div style="position:absolute;left:${q.x}px;top:${q.y}px;transform:translate(-50%,-100%) scale(${pop(t, t0, .4) * fade(t, t1 - .2, t1)});transform-origin:50% 100%;z-index:2100">${html}</div>` }
function bigText(x, y, t, t0, t1, html, size = 120, c = '#fff', rot = 0) { if (t < t0 || t > t1) return ''; return `<div style="position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%) rotate(${rot}deg) scale(${pop(t, t0, .4) * fade(t, t1 - .2, t1)});font:900 ${size}px/1.02 IB,Arial;color:${c};text-align:center;white-space:nowrap;text-shadow:${shadowTxt(OL, 7)},0 10px 22px #0007;z-index:2300">${html}</div>` }
function counter(x, y, t, t0, t1, ta, tb, v0, v1, fmt, size = 120, c = '#ffd166') { if (t < t0 || t > t1) return ''; return bigText(x, y, t, t0, t1, fmt(lerp(v0, v1, ez(cl(t, ta, tb)))), size, c) }
const fmt$ = v => '$' + Math.round(v).toLocaleString('en-US');
function sparkles(p, t, n, R, a, seed = 1) { const q = proj(p); if (!q.vis || a <= 0) return ''; let h = '';
  for (let k = 0; k < n; k++) { const r1 = MG.rnd(seed + k * 3.1), r2 = MG.rnd(seed + k * 5.7), tw = .5 + .5 * Math.sin(t * 6 + k * 2.3), s = (10 + 22 * r2) * tw * a;
    const x = q.x + (r1 - .5) * 2 * R, y = q.y + (r2 - .5) * 2 * R;
    h += `<svg style="position:absolute;left:${x - s}px;top:${y - s}px;width:${2 * s}px;height:${2 * s}px;z-index:1500" viewBox="-10 -10 20 20"><path d="M0,-10 Q1.5,-1.5 10,0 Q1.5,1.5 0,10 Q-1.5,1.5 -10,0 Q-1.5,-1.5 0,-10Z" fill="#fff3b0" stroke="#e0a020" stroke-width="1.2"/></svg>` } return h }
// Comic-Einschlag (Sternform) an Bildschirmposition
function burst(x, y, t, t0, txt, c = '#ffd166', size = 90, t1 = 1e9) { if (t < t0 || t > t1) return ''; const k = pop(t, t0, .25) * fade(t, t1 - .2, t1); let pts = '';
  for (let a = 0; a < 16; a++) { const r = a % 2 ? 60 : 100, w = a / 16 * PI * 2; pts += `${(Math.cos(w) * r).toFixed(1)},${(Math.sin(w) * r * .75).toFixed(1)} ` }
  return `<div style="position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%) scale(${k}) rotate(-6deg);z-index:2250"><svg width="${size * 3.4}" height="${size * 2.6}" viewBox="-110 -80 220 160" style="position:absolute;left:${-size * 1.7}px;top:${-size * 1.3}px"><polygon points="${pts}" fill="${c}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/></svg><div style="position:relative;transform:translate(-50%,-50%);font:900 ${size}px/1 IB,Arial;color:#fff;white-space:nowrap;text-shadow:${shadowTxt(OL, 6)}">${txt}</div></div>` }

// ---------- Kamera: Keyframes je Zeile {t0, a:{pos,look,fov,roll}, b:{...}, cut} ----------
const SHOT = {};
let CAMS = [];
function camOf(i) { const s = SHOT[SPEC(i).shot]; if (!s) return [{t0: Lt(i).start, a: {pos: [0, 2, 8], look: [0, 1, 0]}, b: {pos: [0, 2, 8], look: [0, 1, 0]}}];
  if (!s.cam) return [{t0: Lt(i).start, a: {pos: [0, 2, 8], look: [0, 1, 0]}, b: {pos: [0, 2, 8], look: [0, 1, 0]}}];
  let c = s.cam(i); if (!Array.isArray(c)) c = [Object.assign({t0: Lt(i).start}, c)]; if (i == 0) c[0].t0 = 0; return c }
function camAt(t) {
  const i = lineAt(t), c = CAMS[i]; let k = 0; c.forEach((x, j) => { if (t >= x.t0 - .001) k = j });
  const s = c[k], t1 = k + 1 < c.length ? c[k + 1].t0 : nextStart(i), u = (s.ease || ss)(cl(t, s.t0, t1));
  return {pos: L3(s.a.pos, s.b.pos, u), look: L3(s.a.look, s.b.look, u), fov: lerp(s.a.fov || 40, s.b.fov || 40, u), roll: lerp(s.a.roll || 0, s.b.roll || 0, u)};
}
// harte Schnitte: Setwechsel zwischen Zeilen + markierte Keyframes (cut:true)
function cutTimes() { const r = []; for (let i = 1; i < NL(); i++) { const a = SHOT[SPEC(i - 1).shot], b = SHOT[SPEC(i).shot]; if (!a || !b || a.set != b.set || typeof b.set == 'function' || b.hard) r.push(Lt(i).start) }
  CAMS.forEach(c => c.slice(1).forEach(x => { if (x.cut) r.push(x.t0) })); return r }
const cm = (pos, look, fov = 40, roll = 0) => ({pos, look, fov, roll});
const mv = (a, b) => ({a, b});
// Einstellung in zwei Teilen: Wechsel bei Wort re (glatte Fahrt, oder Schnitt mit cut=true)
const two = (i, re, a1, b1, a2, b2, cut = false, dt = -.15) => [{t0: Lt(i).start, a: a1, b: b1}, {t0: wt(i, re) + dt, a: a2, b: b2, cut}];

// ---------- Kapitel (#6 ... #1) ----------
const CHAP = [   // line = spec.ui der Titelzeile
  {line: 'n6', n: 6, title: 'Gold Swapped for Lead', place: 'England', year: '1855'},
  {line: 'n5', n: 5, title: 'The Golden Toilet', place: 'Blenheim Palace', year: '2019'},
  {line: 'n4', n: 4, title: 'The Giant Gold Coin', place: 'Berlin', year: '2017'},
  {line: 'n3', n: 3, title: 'One Piece of Paper', place: 'Toronto', year: '2023'},
  {line: 'n2', n: 2, title: 'Fake Police at the Airport', place: 'São Paulo', year: '2019'},
  {line: 'n1', n: 1, title: '3 Tonnes of Gold', place: 'London', year: '1983'},
];
function chapterUI(t) {
  let h = '', cur = null; CHAP.forEach(c => { if (c.i >= 0 && t >= Lt(c.i).start) cur = c });
  if (!cur) return '';
  const t0 = Lt(cur.i).start, big = t < t0 + 2.6;
  if (big) {
    const k = pop(t, t0 + .05, .45), o = fade(t, t0 + 2.3, t0 + 2.6);
    h += `<div style="position:absolute;left:0;right:0;top:110px;text-align:center;opacity:${o};z-index:2400">
      <div style="display:inline-block;transform:scale(${k}) rotate(-3deg);font:900 230px/1 IB,Arial;color:#ffd166;text-shadow:${shadowTxt(OL, 10)},0 16px 30px #0008">#${cur.n}</div>
      <div style="margin-top:8px;transform:scale(${pop(t, t0 + .35, .4)});font:900 78px/1.05 IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 7)}">${cur.title}</div></div>`;
  } else {
    const k = ez(cl(t, t0 + 2.4, t0 + 2.8));
    h += `<div style="position:absolute;left:40px;top:34px;opacity:${k};z-index:2400;display:flex;gap:14px;align-items:center">
      <div style="font:900 64px/1 IB,Arial;color:#ffd166;text-shadow:${shadowTxt(OL, 5)}">#${cur.n}</div>
      ${PILL(cur.place + ' · ' + cur.year, '#241726cc', '#fff', 34)}</div>`;
  }
  return h;
}
const UI0 = i => Lt(i).start + (CHAP.some(c => c.i == i) ? 2.7 : .15);   // Labels erst nach der Kapitelkarte
// Ueberwachungskamera-Rahmen (REC)
function cctv(t, t0, t1, label = 'CAM 02') { if (t < t0 || t > t1) return ''; const on = Math.floor(t * 2) % 2 == 0;
  return `<div style="position:absolute;inset:0;z-index:1900;pointer-events:none;box-shadow:inset 0 0 0 14px #ffffff55;background:repeating-linear-gradient(0deg,#ffffff08 0 2px,#0000 2px 6px)">
   <div style="position:absolute;left:60px;top:150px;font:900 44px IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 3)}">${on ? '<span style="color:#ff3a3a">●</span>' : '&nbsp;&nbsp;'} REC</div>
   <div style="position:absolute;right:60px;bottom:200px;font:900 36px IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 3)}">${label}</div></div>` }
