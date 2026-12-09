// ===================== Vertrag / Draw =====================
window.setTimeline = tl => {
  MG.TL = tl; CAMS = []; for (let i = 0; i < NL(); i++) CAMS.push(camOf(i));
  CHAP.forEach(c => { c.i = MG.TL.lines.findIndex(l => (l.spec || {}).ui == c.line) });
};
window.ready = false;
document.fonts.load('900 40px IB').then(() => window.ready = true).catch(() => window.ready = true);
window.draw = function (t) {
  const i = lineAt(t), sh = SHOT[SPEC(i).shot] || {set: 'OFF', light: 'day'}, s = Lt(i).start, u = cl((t - s) / (nextStart(i) - s), 0, 1);
  showSet(typeof sh.set == 'function' ? sh.set(t, i) : sh.set);
  if (sh.upd) sh.upd(t, i);
  const c = sh.camFn ? sh.camFn(t, i) : camAt(t);
  if (sh.shake) { const m = sh.shake(i), f = (t - m) * 30; if (f >= 0 && f < 7) { const a = (1 - f / 7) * .05; c.pos = [c.pos[0] + a * Math.sin(f * 2.7), c.pos[1] + a * Math.cos(f * 3.3), c.pos[2]] } }
  const people = sh.people ? sh.people(t, i, u) : [];
  const focus = sh.focus ? sh.focus(t, i) : people.length && sh.dof ? [people[0].x, people[0].y + 1.6, people[0].z] : c.look;
  let fl = 0; cutTimes().forEach(x => { const f = (t - x) * 30; if (f >= -1 && f < 6) fl = Math.max(fl, .6 * (1 - Math.max(0, f) / 6)) });
  if (sh.shake) { const f = (t - sh.shake(i)) * 30; if (f >= 0 && f < 4) fl = Math.max(fl, .5 * (1 - f / 4)) }
  E.render(t, {light: typeof sh.light == 'function' ? sh.light(t, i) : sh.light, cam: c, dof: {cInf: sh.dof || 0, focus}, people, fx: sh.fx ? sh.fx(t, i) : [], flash: fl, shadowR: sh.shadowR || 30, clouds: sh.clouds, moon: sh.moon});
  $('ov').innerHTML = sh.ov ? sh.ov(t, i) : '';
  $('fx').innerHTML = '';
  let ui = chapterUI(t) + (sh.ui ? sh.ui(t, i) : '') + hookTitle(t);
  ui += MG.captions(t, {y: 905, size: 80, maxWords: 2, hl: '#ffd166', stageW: W}).replace(/'Arial Black',Arial/, 'IB,Arial');
  $('ui').innerHTML = ui;
};
function hookTitle(t) { const t1 = Lt(1).start + .1; if (t > t1) return ''; const o = fade(t, t1 - .25, t1); return `<div style="position:absolute;left:0;right:0;top:40px;text-align:center;opacity:${o};z-index:2350">${HOOK_HTML}</div>` }
window.sfxEvents = function () {
  const ev = [{k: 'whoosh', t: .05, d: .8}];
  cutTimes().forEach(x => ev.push({k: 'whoosh', t: x - .12, d: .45}));
  CHAP.forEach(c => { if (c.i >= 0) ev.push({k: 'impact', t: Lt(c.i).start + .1, g: .6}) });
  for (let i = 0; i < NL(); i++) { const s = SHOT[SPEC(i).shot]; if (s && s.sfx) s.sfx(i).forEach(e => { if (isFinite(e.t)) ev.push(e) }) }
  return ev;
};
