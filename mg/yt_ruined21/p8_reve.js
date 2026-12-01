// ===================== #1 Le Reve (Set OFF) + Outro =====================
const COHEN = (t, x, z, e = 'smile', ex = {}) => P('cohen', x, z, {expr: e, blink: blink(t, 8), look: -.5}, Object.assign({seed: 81, mirror: true}, ex));
const WYNN = (t, x, z, e = 'smile', fo = {}) => P('wynn', x, z, Object.assign({expr: e, blink: blink(t, 1)}, fo), {seed: 3});
SHOT.r_title = {set: 'OFF', light: 'day', dof: 0,
  cam: i => mv(cm([-5.6, 2.4, 1.8], [-6.9, 2.6, -1.0], 50), cm([4.0, 2.4, 4.0], [-.5, 1.8, -5], 46)),
  upd: (t, i) => { HOLE.visible = false },
  people: (t, i) => [WYNN(t, -.8, -4.2, 'smile')]};
SHOT.r_office = {set: 'OFF', light: 'day', dof: 0,
  cam: i => mv(cm([.6, 2.0, -2.6], [0, 2.05, -6], 40), cm([.2, 2.05, -3.4], [0, 2.05, -6], 40)),
  upd: (t, i) => { HOLE.visible = false },
  ui: (t, i) => pillAt(960, 160, t, wt(i, /billionaire/i) - .1, wt(i, /famous/i) - .1, '🎰 CASINO BILLIONAIRE', '#241726', '#fff', 50) +
    pillAt(960, 160, t, wt(i, /famous/i) - .1, nextStart(i), '“LE RÊVE” · PABLO PICASSO · 1932', '#7a4ab0', '#fff', 50),
  sfx: i => [{k: 'pop', t: wt(i, /billionaire/i)}, {k: 'pop', t: wt(i, /famous/i)}]};
SHOT.r_bought = {set: 'OFF', light: 'day', dof: 9,
  cam: i => mv(cm([1.6, 1.8, -1.6], [-.2, 1.8, -5.5], 40), cm([1.2, 1.75, -2.4], [-.2, 1.8, -5.5], 38)),
  upd: (t, i) => { HOLE.visible = false },
  people: (t, i) => [WYNN(t, -.9, -4.8, 'grin', {look: .4})],
  ui: (t, i) => { const a = wt(i, /forty/i) - .1; return pillAt(960, 330, t, wt(i, /1997/i) - .1, nextStart(i), '📅 1997', '#3f6fb5', '#fff', 50) + counter(960, 190, t, a, nextStart(i), a, a + 1, 0, 48400000, fmt$, 120) },
  sfx: i => [{k: 'pop', t: wt(i, /1997/i)}, {k: 'cash', t: wt(i, /forty/i) + 1}]};
SHOT.r_sale = {set: 'OFF', light: 'day', dof: 0,
  cam: i => mv(cm([0, 1.9, 1.2], [0, 1.6, -5], 42), cm([0, 1.8, .2], [0, 1.6, -5], 40)),
  upd: (t, i) => { HOLE.visible = false },
  people: (t, i) => { const d = wt(i, /hundred/i); return [WYNN(t, -.75, -4.2, t > d ? 'grin' : 'smile', {look: .5, wave: t > d - .3 && t < d + .9 ? 1 : undefined}), COHEN(t, .75, -4.0, t > d ? 'grin' : 'smile', {})] },
  ui: (t, i) => { const a = wt(i, /hundred/i) - .1; return labelAt([.75, 2.15, -4.0], PILL('INVESTOR STEVEN COHEN', '#3a3f55', '#fff', 38), t, wt(i, /investor/i) - .1, a) + counter(960, 190, t, a, nextStart(i), a, a + 1.2, 0, 139000000, fmt$, 120, '#35e08a') + stampAt(960, 340, t, a + 1.3, 'DEAL!', '#35a862', 96, -6) },
  sfx: i => [{k: 'pop', t: wt(i, /investor/i)}, {k: 'cash', t: wt(i, /hundred/i) + 1.2}, {k: 'impact', t: wt(i, /hundred/i) + 1.3}]};
SHOT.r_friends = {set: 'OFF', light: 'day', dof: 0,
  cam: i => mv(cm([3.6, 2.4, 3.6], [-.2, 1.6, -4.5], 46), cm([2.6, 2.1, 2.2], [-.2, 1.7, -4.8], 44)),
  upd: (t, i) => { HOLE.visible = false },
  people: (t, i) => { const u = cl((t - Lt(i).start) / 2.5, 0, 1); return [WYNN(t, -.33, -4.6, 'grin', {wave: .5 + .5 * Math.sin(t * 6), look: .4}), ...guests(t, 'smile', -1.6 * (1 - ez(u)))] },
  ui: (t, i) => pillAt(960, 190, t, Lt(i).start + .2, nextStart(i), '⏱️ 36 HOURS LATER', '#241726', '#fff', 52),
  sfx: i => [{k: 'pop', t: Lt(i).start + .2}]};
SHOT.r_elbow = {set: 'OFF', light: 'day', dof: 8,
  cam: i => two(i, /elbow/i, cm([2.0, 1.8, -2.2], [-.3, 1.75, -5.6], 40), cm([1.6, 1.8, -2.8], [-.3, 1.75, -5.6], 38),
    cm([-1.4, 1.7, -3.6], [-.1, 1.6, -5.9], 38, -.06), cm([-1.0, 1.75, -3.9], [-.1, 1.65, -5.9], 34, -.03), true, -.5),
  upd: (t, i) => holeOn(t, i),
  people: (t, i) => { const w = wynnBack(t, i); return [P('wynn', -.33, w.z, w.fo, {seed: 3}), ...guests(t, t > ELBOW_T(i) ? 'shock' : 'smile')] },
  shake: i => ELBOW_T(i),
  ui: (t, i) => burst(700, 380, t, ELBOW_T(i), 'RIP!', '#ff5d5d', 100, nextStart(i)),
  sfx: i => [{k: 'swish', t: ELBOW_T(i) - .3, d: .3}, {k: 'impact', t: ELBOW_T(i)}]};
SHOT.r_quote = {set: 'OFF', light: 'day', dof: 10,
  cam: i => mv(cm([.6, 1.75, -3.0], [-.33, 1.6, -5.4], 38, .03), cm([.3, 1.7, -3.6], [-.33, 1.6, -5.4], 32, .05)),
  upd: (t, i) => { HOLE.visible = true },
  people: (t, i) => [WYNN(t, -.33, -5.45, 'pained', {tilt: -.1})],
  ui: (t, i) => { const a = Lt(i).start + .3; if (t < a) return ''; return `<div style="position:absolute;left:1020px;top:150px;width:760px;transform:scale(${pop(t, a)});transform-origin:0% 100%;background:#fff;border:8px solid ${OL};border-radius:40px;padding:28px 36px;font:900 54px/1.12 IB,Arial;color:${OL};box-shadow:0 12px 0 #2417264d;z-index:2200">“The world's clumsiest and goofiest thing to do.”<div style="font-size:30px;color:#7a6a7a;margin-top:10px">— Steve Wynn, 2006</div></div>` },
  sfx: i => [{k: 'pop', t: Lt(i).start + .3}]};
SHOT.r_fix = {set: 'OFF', light: 'day', dof: 0,
  cam: i => mv(cm([.2, 1.75, -4.2], [-.05, 1.65, -6], 40), cm([.1, 1.7, -4.8], [-.05, 1.63, -6], 40)),
  upd: (t, i) => { HOLE.visible = true },
  ui: (t, i) => stampAt(960, 220, t, wt(i, /off/i) - .05, 'SALE OFF', '#c0303a', 110, -7, wt(i, /fixing/i) - .1) + bigText(960, 200, t, wt(i, /eighty/i) - .1, nextStart(i), '🧵 REPAIR: ~$85,000', 96, '#ffd166'),
  sfx: i => [{k: 'impact', t: wt(i, /off/i)}, {k: 'cash', t: wt(i, /eighty/i)}]};
SHOT.r_twist = {set: 'OFF', light: 'day', dof: 0,
  cam: i => mv(cm([0, 1.9, .6], [0, 1.7, -5], 42), cm([0, 1.8, -.6], [0, 1.7, -5], 40)),
  upd: (t, i) => { HOLE.visible = false },
  people: (t, i) => { const d = wt(i, /hundred/i); return [WYNN(t, -.75, -4.2, t > d ? 'grin' : 'smile', {look: .5}), COHEN(t, .75, -4.0, 'grin', {})] },
  ui: (t, i) => { const a = wt(i, /hundred/i) - .1; return pillAt(960, 330, t, wt(i, /seven/i) - .1, nextStart(i), '📅 2013', '#3f6fb5', '#fff', 50) + bigText(960, 190, t, wt(i, /twist/i) - .1, wt(i, /cohen/i) - .1, 'THE TWIST…', 110, '#fff') +
    counter(960, 190, t, a, nextStart(i), a, a + 1.4, 139000000, 155000000, fmt$, 120, '#35e08a') },
  sfx: i => [{k: 'pop', t: wt(i, /twist/i)}, {k: 'pop', t: wt(i, /seven/i)}, {k: 'cash', t: wt(i, /hundred/i) + 1.4}]};
SHOT.r_more = {set: 'OFF', light: 'day', dof: 0,
  cam: i => mv(cm([.3, 2.0, -3.0], [0, 2.05, -6], 40), cm([0, 2.2, -1.0], [0, 1.9, -6], 44)),
  upd: (t, i) => { HOLE.visible = false },
  ui: (t, i) => { const a = wt(i, /more/i) - .1; return sparkles([0, 2.05, -5.95], t, 14, 220, ez(cl(t, Lt(i).start, Lt(i).start + .5)), 3) + bigText(960, 190, t, a, nextStart(i), '+$16 MILLION 🤯', 120, '#35e08a') },
  sfx: i => [{k: 'ding', t: Lt(i).start + .2}, {k: 'cash', t: wt(i, /more/i)}]};
SHOT.outro = {set: 'OFF', light: 'day', dof: 0,
  cam: i => mv(cm([0, 2.4, 3.2], [0, 1.7, -5], 46), cm([0, 2.6, 5.0], [0, 1.7, -5], 46)),
  upd: (t, i) => { HOLE.visible = false },
  people: (t, i) => [WYNN(t, -.33, -4.6, 'smile', {wave: .5 + .5 * Math.sin(t * 5)}), ...guests(t, 'smile')],
  ui: (t, i) => { const a = Lt(i).start + .2, b = wt(i, /subscribe/i) - .1;
    const card = (e, l) => `<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><div style="width:150px;height:150px;border-radius:30px;background:#fff;border:7px solid ${OL};display:flex;align-items:center;justify-content:center;font-size:92px">${e}</div><div style="font:900 30px IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 3)}">${l}</div></div>`;
    let h = t < a ? '' : `<div style="position:absolute;left:0;right:0;top:110px;text-align:center;transform:scale(${pop(t, a)});z-index:2300"><div style="font:900 72px/1.1 IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 7)}">Which one would hurt the most? 👇</div>
      <div style="display:flex;justify-content:center;gap:34px;margin-top:26px">${card('🏺', '#6')}${card('🪜', '#5')}${card('🖼️', '#4')}${card('🛰️', '#3')}${card('💾', '#2')}${card('💪', '#1')}</div></div>`;
    if (t > b) h += `<div style="position:absolute;left:960px;top:640px;transform:translate(-50%,-50%) scale(${pop(t, b)});background:#e0303a;border:7px solid ${OL};border-radius:24px;padding:12px 40px;font:900 60px IB,Arial;color:#fff;text-shadow:${shadowTxt(OL, 3)};z-index:2300">🔔 SUBSCRIBE</div>`;
    return h },
  sfx: i => [{k: 'pop', t: Lt(i).start + .2}, {k: 'pop', t: wt(i, /subscribe/i)}]};
