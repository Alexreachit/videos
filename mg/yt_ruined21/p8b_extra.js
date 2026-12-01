// ===================== Zusatz-Einstellungen v2 =====================
SHOT.j_rare = {set: 'JAR', light: 'day', dof: 8, focus: () => [JX, 1.0, -3],
  cam: i => mv(cm([JX - .9, 1.2, -1.3], [JX, 1.0, -3], 36), cm([JX + .9, 1.25, -1.3], [JX, 1.0, -3], 36)),
  upd: (t, i) => jarState(t, 'stand', i),
  ui: (t, i) => pillAt(960, 200, t, wt(i, /wine/i) - .15, wt(i, /only/i) - .15, '🍷 WINE OR OIL', '#8a2a3a', '#fff', 54) + bigText(960, 210, t, wt(i, /only/i) - .1, nextStart(i), 'ONE OF THE ONLY<br>COMPLETE ONES', 88, '#ffd166') +
    sparkles([JX, 1.0, -3], t, 10, 170, ez(cl(t, wt(i, /piece/i) - .3, wt(i, /piece/i))), 4),
  sfx: i => [{k: 'pop', t: wt(i, /wine/i)}, {k: 'ding', t: wt(i, /only/i)}, {k: 'shimmer', t: wt(i, /piece/i) - .2}]};
SHOT.v_decades = {set: 'FZ', light: 'day', dof: 0,
  cam: i => mv(cm([FX - 1.5, 1.9, 3.4], [SILL[0], 1.2, -1.0], 44), cm([FX - .6, 1.7, 2.6], [SILL[0], 1.2, -1.0], 42)),
  upd: (t, i) => vaseState(t, 'ok', i),
  people: (t, i) => [P('guestA', FX + 1.0 + .6 * cl((t - Lt(i).start) / 4, 0, 1), -1.8, {expr: 'smile', mode: 'stroll', phase: t * .9, blink: blink(t, 2), look: .6}, {seed: 45})],
  ui: (t, i) => { const a = wt(i, /1948/i) - .1; return pillAt(960, 200, t, wt(i, /decades/i) - .1, a, '⏳ FOR DECADES', '#5a4a7a', '#fff', 54) + bigText(960, 210, t, a, nextStart(i), 'SINCE 1948', 120, '#ffd166') },
  sfx: i => [{k: 'pop', t: wt(i, /decades/i)}, {k: 'ding', t: wt(i, /1948/i)}]};
SHOT.s_series = {set: 'LAB', light: 'day', dof: 0,
  cam: i => mv(cm([SX + 1.8, 2.4, 2.4], [SX, 3.0, -2.5], 46), cm([SX + 3.2, 2.8, 3.6], [SX, 2.6, -2.5], 46)),
  upd: (t, i) => satState(t, 'up', i), people: (t, i) => TECHS(t, 'smile'),
  ui: (t, i) => stampAt(960, 220, t, wt(i, /last/i) - .05, 'THE LAST ONE', '#3f6fb5', 96, -5) + pillAt(960, 360, t, wt(i, /polar/i) - .1, nextStart(i), '🌍 POLAR WEATHER SATELLITES', '#241726', '#fff', 48),
  sfx: i => [{k: 'impact', t: wt(i, /last/i)}, {k: 'pop', t: wt(i, /polar/i)}]};
SHOT.s_report = {set: 'LAB', light: 'day', dof: 9,
  cam: i => mv(cm([SX - 1.0, 1.7, 1.2], [SX - 2.6, 1.5, -1.8], 40), cm([SX - 1.4, 1.65, .4], [SX - 2.6, 1.5, -1.8], 36)),
  upd: (t, i) => satState(t, 'up', i),
  people: (t, i) => [P('tech', SX - 2.4, -1.6, {expr: 'nervous', blink: blink(t, 1), look: .5}, {seed: 61}), P('tech2', SX - 3.2, -2.6, {expr: 'pained', blink: blink(t, 2), look: .5}, {seed: 62})],
  ui: (t, i) => pillAt(960, 190, t, Lt(i).start + .15, nextStart(i), '📋 NASA INVESTIGATION', '#241726', '#fff', 50) + stampAt(960, 340, t, wt(i, /complacency/i) - .05, 'COMPLACENCY', '#c0303a', 100, -6) +
    bigText(960, 480, t, wt(i, /routine/i) - .1, nextStart(i), '“JUST ROUTINE…”', 80, '#fff'),
  sfx: i => [{k: 'pop', t: Lt(i).start + .15}, {k: 'impact', t: wt(i, /complacency/i)}, {k: 'pop', t: wt(i, /routine/i)}]};
SHOT.b_offer = {set: 'DUMP', light: 'day', dof: 0,
  cam: i => mv(cm([DX + .6, 1.7, 3.0], [DX + .2, 1.5, -2], 40), cm([DX + 1.2, 1.8, 3.8], [DX + .2, 1.5, -2], 42)),
  people: (t, i) => { const n = wt(i, /still/i); return [J(DX - .6, -.6, {expr: t > n ? 'pained' : 'grin', blink: blink(t, 1), look: .6, wave: t < n ? .5 + .5 * Math.sin(t * 6) : undefined}), P('official', DX + .9, -1.0, {expr: 'stern', blink: blink(t, 4), look: -.6}, {seed: 72, mirror: true})] },
  ui: (t, i) => { const a = wt(i, /quarter/i) - .1, n = wt(i, /still/i) - .05;
    return (t > a ? `<div style="position:absolute;left:960px;top:200px;transform:translate(-50%,-50%) scale(${pop(t, a) * fade(t, n - .2, n)});display:flex;gap:20px;align-items:center;z-index:2300">${btcIcon(1.1)}<div style="font:900 104px/1 IB,Arial;color:#ffd166;text-shadow:${shadowTxt(OL, 7)}">25% FOR YOU?</div></div>` : '') + stampAt(960, 230, t, n, 'STILL NO.', '#c0303a', 120, -7) },
  sfx: i => [{k: 'cash', t: wt(i, /quarter/i)}, {k: 'impact', t: wt(i, /still/i)}]};
SHOT.r_portrait = {set: 'OFF', light: 'day', dof: 0,
  cam: i => mv(cm([-.6, 2.0, -3.2], [0, 2.05, -6], 40), cm([-.3, 2.1, -3.9], [0, 2.1, -6], 38)),
  upd: (t, i) => { HOLE.visible = false },
  ui: (t, i) => pillAt(960, 160, t, wt(i, /portrait/i) - .1, nextStart(i), '🖼️ PORTRAIT OF MARIE-THÉRÈSE WALTER', '#7a4ab0', '#fff', 50),
  sfx: i => [{k: 'pop', t: wt(i, /portrait/i)}]};
SHOT.r_guests = {set: 'OFF', light: 'day', dof: 0,
  cam: i => mv(cm([0, 1.9, 3.4], [.3, 1.4, -3], 42), cm([.4, 1.85, 2.5], [.3, 1.4, -3], 40)),
  upd: (t, i) => { HOLE.visible = false },
  people: (t, i) => guests(t, 'grin'),
  ui: (t, i) => pillAt(960, 170, t, wt(i, /screenwriter/i) - .1, nextStart(i), '✍️ NORA EPHRON · SCREENWRITER', '#c25a7a', '#fff', 46) + pillAt(960, 270, t, wt(i, /journalist/i) - .3, nextStart(i), '📺 BARBARA WALTERS · TV JOURNALIST', '#3f6fb5', '#fff', 46),
  sfx: i => [{k: 'pop', t: wt(i, /screenwriter/i)}, {k: 'pop', t: wt(i, /journalist/i)}]};
// p_face: erst Ueberwachungsbild, dann Gesicht
SHOT.p_face.cam = i => [{t0: Lt(i).start, a: cm([GX + 3.6, 4.0, -1.6], [GX + .5, .9, -5.0], 52), b: cm([GX + 3.4, 3.9, -1.8], [GX + .5, .9, -5.0], 52)},
  {t0: wt(i, /face/i) - .25, a: cm([GX + 1.6, 1.45, -2.6], [GX + .6, 1.35, -4.9], 40, .04), b: cm([GX + 1.2, 1.4, -3.4], [GX + .6, 1.35, -4.9], 32, .07), cut: true}];
SHOT.p_face.ui = (t, i) => cctv(t, Lt(i).start, wt(i, /face/i) - .25, 'EXHIBITION · CAM 3') + burst(1350, 300, t, wt(i, /all/i), '😬', '#fff', 90, nextStart(i));
