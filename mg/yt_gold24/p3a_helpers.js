// ===================== Shots YT23 =====================
function glow(p, r, a, c = '#ffd96a') { const q = proj(p); if (!q.vis || a <= 0) return ''; return `<div style="position:absolute;left:${q.x - r}px;top:${q.y - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:radial-gradient(circle,${c}cc 0%,${c}55 35%,${c}00 70%);opacity:${a};mix-blend-mode:screen;z-index:20"></div>` }
function fire(x, y, t, a = 1, s = 1) { if (a <= 0) return ''; let h = '';
  for (let k = 0; k < 10; k++) { const ph = ((t * 1.6 + k / 10) % 1), r = (40 + 50 * (1 - ph)) * s, xx = x + (MG.rnd(k * 3.3) - .5) * 80 * s + 14 * Math.sin(t * 9 + k), yy = y - 170 * ph * s;
    h += `<div style="position:absolute;left:${xx - r}px;top:${yy - r}px;width:${2 * r}px;height:${2 * r * 1.3}px;border-radius:50% 50% 45% 45%;background:radial-gradient(circle at 50% 60%,#fff3a0 0%,#ffb030 35%,#ff5020aa 60%,#ff502000 75%);opacity:${a * (1 - ph * .8)};mix-blend-mode:screen;z-index:1450"></div>` }
  for (let k = 0; k < 5; k++) { const ph = ((t * .4 + k / 5) % 1), r = (60 + 120 * ph) * s; h += `<div style="position:absolute;left:${x - r + 40 * Math.sin(k)}px;top:${y - 200 * s - 300 * ph * s - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;background:radial-gradient(circle,#3a3a44aa 0%,#3a3a4400 70%);opacity:${a * (1 - ph) * .8};z-index:1440"></div>` }
  return h }
function quoteCard(t, t0, t1, txt, who) { if (t < t0 || t > t1) return ''; return `<div style="position:absolute;left:260px;right:260px;top:150px;transform:scale(${pop(t, t0, .4) * fade(t, t1 - .2, t1)});background:#fff;border:8px solid ${OL};border-radius:34px;box-shadow:0 14px 0 #2417264d;padding:34px 46px;z-index:2300">
  <div style="font:900 62px/1.15 IB,Arial;color:${OL}">“${txt}”</div><div style="margin-top:18px;font:900 36px IB,Arial;color:#3f6fb5">— ${who}</div></div>` }
// Icon-Karte (Emoji gross in weisser Karte)
function iconCard(x, y, t, t0, t1, e, lab, rot = -4, s = 230) { if (t < t0 || t > t1) return ''; return `<div style="position:absolute;left:${x}px;top:${y}px;transform:translate(-50%,-50%) scale(${pop(t, t0) * fade(t, t1 - .2, t1)}) rotate(${rot}deg);z-index:2200;text-align:center"><div style="width:${s}px;height:${s}px;border-radius:40px;background:#fff;border:8px solid ${OL};box-shadow:0 12px 0 #2417264d;display:flex;align-items:center;justify-content:center;font-size:${s * .6}px">${e}</div>${lab ? `<div style="margin-top:12px">${PILL(lab, '#241726', '#ffd166', 40)}</div>` : ''}</div>` }
const NUMF = (pre = '', suf = '') => v => pre + Math.round(v).toLocaleString('en-US') + suf;
const sparkAt = (p, t, a = 1, n = 9, R = 90, seed = 3) => sparkles(p, t, n, R, a, seed);

// ---------- weitere Figuren ----------
Object.assign(LOOK, {
  pilot: {jacket: '#1e2a44', pants: '#1e2a44', boots: '#111118', hat: 'cap', cap: '#1e2a44', skin: SK[1], buttons: '#ffd166'},
  fakecop: {jacket: '#1e2230', pants: '#1a1d28', boots: '#111118', hat: 'cap', cap: '#14161e', skin: SK[0], buttons: '#8a8e96'},
  fakecop2: {jacket: '#1e2230', pants: '#1a1d28', boots: '#111118', hat: 'cap', cap: '#14161e', skin: SK[2], buttons: '#8a8e96'},
  suit: {jacket: '#2a2e3a', pants: '#2a2e3a', boots: '#18181e', hat: 'hair', hair: '#3a2a20', skin: '#f2cfa8'},
  suit2: {jacket: '#3a3448', pants: '#2a2e3a', boots: '#18181e', hat: 'hair', hair: '#c8a060', skin: '#f2cfa8'},
  sales: {jacket: '#1c1c24', pants: '#1c1c24', boots: '#1c1c24', hat: 'hair', hair: '#6a4a30', skin: SK[1], dress: '#1c1c24'},
  sales2: {jacket: '#5a6478', pants: '#2f3442', boots: '#1d1d24', hat: 'hair', hair: '#d6a24a', skin: SK[0], dress: '#5a6478'},
  heels1: {jacket: '#c25a7a', pants: '#3b3f52', boots: '#c0303a', hat: 'hair', hair: '#f0d060', skin: SK[2], dress: '#c25a7a'},
  heels2: {jacket: '#3f6fb5', pants: '#3b3f52', boots: '#c0303a', hat: 'hair', hair: '#2a2020', skin: SK[1], dress: '#3f6fb5'},
  makeup: {jacket: '#e0a040', pants: '#3b3f52', boots: '#4a3426', hat: 'hair', hair: '#c0303a', skin: SK[0], dress: '#e0a040'},
  trader: {jacket: '#3a3f55', pants: '#2a2e3a', boots: '#18181e', hat: 'hair', hair: '#2a2020', skin: SK[1]},
  trader2: {jacket: '#5a4a3a', pants: '#2a2e3a', boots: '#18181e', hat: 'hair', hair: '#8a8a90', skin: SK[0]},
  capman: {jacket: '#3a3f46', pants: '#2a2e36', boots: '#18181e', hat: 'cap', cap: '#e8e8ee', skin: SK[0]},
  visitor: {jacket: '#e8e2d6', pants: '#3b3f52', boots: '#4a3426', hat: 'hair', hair: '#2a2020', skin: SK[2]},
});
const F = (o, x, z, t, ex = {}, fo = {}) => P(o, x, z, Object.assign({expr: 'neutral', blink: blink(t, (x * 3 + z) | 0)}, fo), ex);

// ---------- Shot-Fabriken ----------
const camW = X => (a, b) => mv(cm([X + a[0], a[1], a[2]], [X + a[3], a[4], a[5]], a[6] || 40), cm([X + b[0], b[1], b[2]], [X + b[3], b[4], b[5]], b[6] || 40));
const camC = X => a => cm([X + a[0], a[1], a[2]], [X + a[3], a[4], a[5]], a[6] || 40);
function FAC(set, light, state) { return o => ({set, light: o.light || light, dof: o.dof || 0, cam: o.cam, camFn: o.camFn, focus: o.focus,
  upd: (t, i) => { state(t, typeof o.st == 'function' ? o.st(t, i) : (o.st || {})); if (o.upd) o.upd(t, i) },
  people: o.people, ui: o.ui, sfx: o.sfx || (i => []), shake: o.shake, ov: o.ov, clouds: o.clouds, hard: o.hard}) }
const APS = FAC('APRON', 'day', apronState), CTS = FAC('COURT', 'day', () => 0), VTS = FAC('VAULT', 'day', (t, o) => vaultState(o)), STR = FAC('STREET', 'day', (t, o) => { streetState(o); street2(t, o) });


const AW = camW(AX), KW = camW(KX), VW = camW(VX), SW = camW(SX);
// zwei Einstellungen (auch Setwechsel) in einer Zeile: Wechsel bei Wort re
function SPLIT(a, b, re, dt = -.15) { const sp = i => wt(i, re) + dt, pick = (t, i) => t < sp(i) ? a : b;
  return {set: (t, i) => pick(t, i).set, light: (t, i) => pick(t, i).light, dof: a.dof || b.dof || 0,
    cam: i => { const ca = a.cam(i), cb = b.cam(i); return [{t0: Lt(i).start, a: ca.a, b: ca.b}, {t0: sp(i), a: cb.a, b: cb.b, cut: true}] },
    upd: (t, i) => { const s = pick(t, i); if (s.upd) s.upd(t, i) }, people: (t, i, u) => { const s = pick(t, i); return s.people ? s.people(t, i, u) : [] },
    ui: (t, i) => { const s = pick(t, i); return s.ui ? s.ui(t, i) : '' }, ov: (t, i) => { const s = pick(t, i); return s.ov ? s.ov(t, i) : '' },
    sfx: i => a.sfx(i).concat(b.sfx(i)), shake: b.shake || a.shake} }
// Strasse: Zusatz-Autos (Taxi, Fluchtautos)
const TAXI = car(STREET, '#1c1c22', {taxi: true}), GCAR1 = car(STREET, '#3f6fb5'), GCAR2 = car(STREET, '#c8ccd4');
[TAXI, GCAR1, GCAR2].forEach(c => c.traverse(m => { if (m.isMesh) m.castShadow = true }));
function street2(t, o) { [['taxi', TAXI], ['g1', GCAR1], ['g2', GCAR2]].forEach(([k, c]) => { const p = o[k]; c.visible = !!p; if (p) { c.position.set(SX + p[0], 0, p[1]); c.rotation.y = p[2] || 0 } }) }
const u01 = (t, i, a = 0, b = 1) => { const s = Lt(i).start, d = nextStart(i) - s; return cl((t - s - a * d) / ((b - a) * d), 0, 1) };

