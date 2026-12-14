// ======================= BIS ZUM ERDKERN – Tag 17 (realistisch): Overlays ueber Blender-Bildern =======================
const Lt = i => MG.L(i);
function wt(i, re) { const l = Lt(i); if (!l.words) return l.start; for (const x of l.words) if (re.test(x[0])) return l.start + x[1]; return l.start }
const pop = (t, t0, d = .35) => bo(cl(t, t0, t0 + d)), fade = (t, t0, t1) => 1 - ez(cl(t, t0, t1));
const SH = (r = 4, c = 'rgba(0,0,0,.85)') => `0 0 ${r}px ${c},0 ${r / 2}px ${r * 2}px ${c}`;
const PINK = '#ff4fb3', ORANGE = '#ff8a1e', GREEN = '#3ee08f', RED = '#ff4a3d', GOLD = '#ffd23f', DIA = '#8fe6ff';
const fr = t => Math.max(0, Math.min(TT.nf - 1, Math.round(t * TT.fps)));
const zs = t => (t >= TT.zoomEnd && t < TT.back) ? 1 + .025 * (t - TT.zoomEnd) : 1;   // Erde: langsamer Zoom, damit das Bild nicht steht
const anc = (k, t) => { const p = ANCH[k][MAP[fr(t)]], z = zs(t); return (p && z !== 1) ? [540 + (p[0] - 540) * z, 960 + (p[1] - 960) * z] : p };
const inSpace = t => t >= TT.space && t < TT.back;
const fmtDepth = d => d >= 10000 ? (d / 1000).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' km' : d >= 100 ? Math.round(d).toLocaleString('de-DE') + ' m' : d.toFixed(1).replace('.', ',') + ' m';
let lastBg = -1;
async function setBg(t) {
  const f = fr(t); if (f === lastBg) return; lastBg = f;
  const im = $('bg'); im.src = 'bg/' + String(MAP[f]).padStart(5, '0') + '.jpg'; try { await im.decode() } catch (e) { }
}
function tagAt(p, html, s) { if (!p || s <= .01) return ''; return `<div style="position:absolute;left:${p[0]}px;top:${p[1]}px;transform:translate(-50%,-100%) scale(${s});transform-origin:50% 100%">${html}</div>` }
function dayTag(t) {
  const s = pop(t, .05, .4) * fade(t, Lt(1).start - .2, Lt(1).start + .1); if (s <= .01) return '';
  return `<div class="glass" style="left:50%;top:430px;transform:translateX(-50%) scale(${s});padding:18px 44px 22px;text-align:center">
    <div style="font-size:40px;letter-spacing:6px;color:${ORANGE}">BIS ZUM ERDKERN</div><div style="font-size:128px;line-height:1">TAG 18</div></div>`;
}
// Arbeiter- und Tiefen-Anzeige
const desc = t => t > TT.d0 && t < TT.d1 + .6;
function hud(t) {
  if (inSpace(t)) return '';
  const hide = t < Lt(2).start - .15 || (t > Lt(4).start - .15 && t < TT.d0) || (t > TT.up - .05 && t < TT.back + .3);
  const tn = wt(2, /1\.198/) - .25, n = Math.round(lerp(1054, 1198, ez(cl((t - tn) / 1.1, 0, 1)))), bumpN = t > tn + 1 && t < tn + 1.4 ? 1 + .2 * Math.sin((t - tn - 1) / .4 * Math.PI) : 1;
  const d = TT.depth[MAP[fr(t)]], s = pop(t, Lt(2).start - .1, .4) * (hide ? 0 : 1); if (s <= .01) return '';
  const D = desc(t);
  return `<div class="glass" style="left:34px;top:190px;transform:scale(${s * (D ? 0 : 1) * bumpN});transform-origin:0 0;padding:14px 28px 16px">
      <div class="sub" style="font-size:28px">ARBEITER</div><div style="font-size:84px;line-height:1">👷 ${n.toLocaleString('de-DE')}</div></div>
    <div class="glass" style="${D ? 'left:50%;transform:translateX(-50%) scale(' + s * 1.35 + ');transform-origin:50% 0' : 'right:34px;transform:scale(' + s + ');transform-origin:100% 0'};top:190px;padding:14px 28px 16px;text-align:${D ? 'center' : 'right'};min-width:${D ? 430 : 0}px">
      <div class="sub" style="font-size:28px">TIEFE</div><div style="font-size:84px;line-height:1;color:${D ? ORANGE : '#fff'}">${fmtDepth(d)}</div>
      <div class="sub" style="font-size:26px;margin-top:4px">Ziel: 6.370 km</div></div>`;
}
function calcCard(t) {
  const t0 = Lt(4).start - .05, t1 = Lt(5).start - .15, s = pop(t, t0, .35) * fade(t, t1, t1 + .2); if (s <= .01) return '';
  const r = (re, html) => { const p = pop(t, wt(4, re) - .25, .35); return `<div style="display:flex;align-items:center;gap:22px;margin-top:12px;opacity:${.15 + .85 * Math.min(1, p)};transform:scale(${.7 + .3 * p});transform-origin:0 50%">${html}</div>` };
  const ic = e => `<div style="width:92px;height:92px;flex:none;border-radius:50%;background:rgba(255,255,255,.12);font:900 52px/92px IB,Arial;text-align:center">${e}</div>`;
  const tot = pop(t, wt(4, /^Schaufeln/) - .55, .4);
  return `<div class="glass" style="left:50%;top:190px;width:900px;transform:translateX(-50%) scale(${s});padding:20px 34px 26px">` +
    r(/^241/, ic('❤️') + `<div style="font-size:56px">241 Likes <span class="sub" style="font-size:40px">× 1 =</span> 241</div>`) +
    r(/^21$/, ic('↗️') + `<div style="font-size:56px">21 Shares <span class="sub" style="font-size:40px">× 5 =</span> 105</div>`) +
    `<div style="height:3px;background:rgba(255,255,255,.3);margin:18px 0 10px"></div>
     <div style="text-align:center;transform:scale(${.6 + .4 * tot});opacity:${Math.min(1, tot)}"><div style="font-size:96px;line-height:1;color:${ORANGE}">346 Schaufeln</div><div class="sub">pro Arbeiter</div></div></div>`;
}
function newestFollower(t) {
  const l = Lt(3); if (t < l.start - .1 || t > TT.und) return '';
  const p = anc('fosa', t); if (!p) return '';
  const s = pop(t, l.start, .45) * fade(t, TT.und - .3, TT.und), X = p[0], Y = p[1] + 150;
  const pulse = 1 + .08 * Math.sin(t * 9), ring = pop(t, wt(3, /^Huss$/) - .25, .4), TX = 540, TY = Math.min(Y + 420, 1180);
  return `<div style="position:absolute;left:${X}px;top:${Y}px;width:300px;height:420px;transform:translate(-50%,-50%) scale(${ring * pulse});border:7px solid ${GOLD};border-radius:50%;box-shadow:0 0 30px ${GOLD}, inset 0 0 20px rgba(255,210,63,.5);opacity:${Math.min(1, s)}"></div>
    <svg width="1080" height="1920" style="position:absolute;left:0;top:0;opacity:${Math.min(1, ring * s)}"><line x1="${X}" y1="${Y + 215}" x2="${TX}" y2="${TY}" stroke="${GOLD}" stroke-width="6"/></svg>
    <div class="glass" style="left:${TX}px;top:${TY}px;transform:translate(-50%,0) scale(${s});transform-origin:50% 0;padding:14px 32px 18px;text-align:center;border-color:${GOLD}">
      <div class="sub" style="font-size:28px;color:${GOLD}">NEUESTER ARBEITER</div>
      <div style="font-size:76px;line-height:1.05;margin-top:4px;white-space:nowrap">Huss Huss</div><div class="sub" style="font-size:30px;margin-top:4px">wollte eine Schaufel ⛏️ – hier ist sie!</div></div>`;
}
// Meilensteine beim Abstieg
function dayCard(t) {
  const t0 = Lt(7).start + .35, t1 = wt(7, /^Jetzt/i) - .2, s = pop(t, t0, .4) * fade(t, t1, t1 + .15); if (s <= .01) return '';
  return `<div class="glass" style="left:50%;top:560px;width:900px;transform:translateX(-50%) scale(${s});padding:20px 30px 24px;text-align:center">
    <div class="sub" style="font-size:30px">heute</div><div style="font-size:96px;line-height:1.05;color:${ORANGE}">+212,9 km</div>
    <div class="sub" style="font-size:26px;margin-top:6px">1.196 × 346 × <b style="color:#fff">20 cm</b> + Blake 88 m + Emilio 88 m<br>+ Riesenbohrer 10 km + <b style="color:#fff">🧨 30.000 Sprengsätze 120 km</b></div></div>`;
}
function hundredCard(t) {
  const t0 = wt(7, /^Jetzt/i) - .25, t1 = TT.up - .2, s = pop(t, t0, .4) * fade(t, t1, t1 + .15); if (s <= .01) return '';
  return `<div class="glass" style="left:50%;top:560px;width:900px;transform:translateX(-50%) scale(${s});padding:22px 34px 26px;text-align:center">
    <div class="sub">gesamt</div><div style="font-size:110px;line-height:1.05;color:${ORANGE}">1.440,9 km</div><div class="sub" style="font-size:28px">tief</div><div style="font-size:46px;margin-top:8px;color:${GOLD};opacity:${Math.min(1, pop(t, wt(7, /^1\.441/) - .1, .4))}">über 1.400 km! 🎉</div></div>`;
}
// Tag 18: alle machen den Trend – "huss, huss, huss" (gehauchtes Keuchen); letzte 3 Woerter von Zeile 3
function hussT(k) { const l = Lt(3); const w = l.words && l.words[l.words.length - 3 + k]; return w ? l.start + w[1] : TT.und + 1.2 + k * .5 }
function trioMarks(t) {
  if (t < TT.und - .1 || t > Lt(4).start) return '';
  let h = '';
  for (let i = 0; i < 3; i++) {
    const s = pop(t, hussT(i) - .08, .3) * fade(t, Lt(4).start - .25, Lt(4).start); if (s <= .01) continue;
    h += `<div style="position:absolute;left:${[250, 540, 830][i]}px;top:${[690, 540, 690][i]}px;transform:translate(-50%,-50%) rotate(${[-8, 0, 8][i]}deg) scale(${s * (1 + .08 * Math.sin(t * 14 + i))});font:900 112px/1 IB,Arial;color:#fff;text-shadow:0 0 26px rgba(160,220,255,.9),0 8px 0 rgba(0,0,0,.45);white-space:nowrap">HUSS${i < 2 ? ',' : '!'}</div>`;
  }
  return h;
}
// Tag 18: Louis (Top-Kommentar) darf zuenden
function truckCard(t) {
  const l = Lt(5); if (t < l.start - .1 || t > TT.dyn0) return '';
  const s = pop(t, l.start, .4) * fade(t, TT.dyn0 - .2, TT.dyn0); if (s <= .01) return '';
  const g = pop(t, wt(5, /^zündest/i) - .2, .45);
  return `<div class="glass" style="left:50%;top:190px;width:900px;transform:translateX(-50%) scale(${s});transform-origin:50% 0;padding:18px 30px 24px;text-align:center;border-color:${GOLD}">
      <div class="sub" style="font-size:30px;color:${GOLD}">🏆 TOP-KOMMENTAR-BELOHNUNG</div>
      <div style="font-size:84px;line-height:1.1;white-space:nowrap">🔴 <span style="color:#ffd23f">LOUIS</span> ZÜNDET!</div>
      <div style="font-size:46px;margin-top:6px;opacity:${Math.min(1, g)};transform:scale(${.7 + .3 * g})">🧨 <span style="color:${ORANGE}">30.000 Sprengsätze</span></div></div>`;
}
function eliasTag(t) {
  const l = Lt(5); if (t < l.start || t > TT.dyn0) return '';
  return tagAt(anc('t2', t), `<div class="tag" style="font-size:44px;background:#7b2fa8">🔴 ELIAS</div>`, pop(t, l.start + .2, .4) * fade(t, TT.dyn0 - .2, TT.dyn0));
}
// Hook: Laster voller Riesen-Boeller
function hookUI(t) {
  const l = Lt(0); if (t > Lt(1).start) return '';
  let h = ''; const s = pop(t, wt(0, /^30\.000/) - .3, .45) * fade(t, Lt(1).start - .25, Lt(1).start);
  const sj = pop(t, wt(0, /^Joel$/i) - .2, .4) * fade(t, wt(0, /^Konsti/i) - .45, wt(0, /^Konsti/i) - .2), sk = pop(t, wt(0, /^Konsti/i) - .2, .4) * fade(t, wt(0, /^30\.000/) - .45, wt(0, /^30\.000/) - .25);
  if (sj > .01) h += `<div class="glass" style="left:50%;top:760px;transform:translateX(-50%) scale(${sj});padding:14px 36px 18px;text-align:center"><div style="font-size:64px;white-space:nowrap">🚚 JOEL + KONSTI LIEFERN:</div></div>`;
  if (sk > .01) h += `<div class="glass" style="left:50%;top:760px;transform:translateX(-50%) scale(${sk});padding:14px 36px 18px;text-align:center"><div style="font-size:64px;white-space:nowrap"><span style="color:${ORANGE}">3 LADUNGEN</span> SPRENGSTOFF</div></div>`;
  if (s > .01) h += `<div class="glass" style="left:50%;top:980px;transform:translateX(-50%) scale(${s * (1 + .05 * Math.sin(t * 12))});padding:16px 40px 20px;text-align:center;border-color:#e0301e">
      <div style="font-size:50px;white-space:nowrap">HEUTE ZÜNDEN WIR:</div><div style="font-size:112px;line-height:1;color:#ff4a30;white-space:nowrap">30.000 🧨</div></div>`;
  const b = pop(t, .35, .4) * fade(t, Lt(1).start - .25, Lt(1).start), p = anc('bomb', t);
  if (false) h += tagAt([p[0], p[1] - 20], `<div class="tag" style="font-size:46px;background:#c0141a">💣 100 KM</div>`, b);
  return h;
}
// Tag 17: Riesen-Boeller – Countdown + Knall
function dynUI(t) {
  const l = Lt(6); if (t < l.start - .1 || t > TT.d0) return '';
  let h = '';
  const s = pop(t, wt(6, /^Achtung/) - .1, .4) * fade(t, TT.boom - .1, TT.boom);
  if (s > .01) h += `<div class="glass" style="left:50%;top:200px;transform:translateX(-50%) scale(${s});transform-origin:50% 0;padding:14px 40px 18px;text-align:center;border-color:#e0301e"><div style="font-size:66px;white-space:nowrap;color:#ff4a30;letter-spacing:2px">🧨 30.000 SPRENGSÄTZE</div></div>`;
  [[/^Drei/, '3'], [/^zwei/, '2'], [/^eins/, '1']].forEach(([re, n], i) => {
    const t0 = wt(6, re) - .05, t1 = i < 2 ? wt(6, [/^zwei/, /^eins/][i]) - .05 : TT.boom; if (t < t0 || t > t1) return;
    const u = (t - t0) / Math.max(.1, t1 - t0), sc = 1.5 - .5 * ez(Math.min(1, u * 3));
    h += `<div style="position:absolute;left:540px;top:820px;transform:translate(-50%,-50%) scale(${sc});font:900 400px/1 IB,Arial;color:#fff;text-shadow:0 0 40px #ff3a10,0 10px 0 rgba(0,0,0,.5);opacity:${1 - .4 * u}">${n}</div>`;
  });
  const b = pop(t, TT.boom + .05, .35) * fade(t, Lt(7).start + .2, Lt(7).start + .4);
  if (b > .01) h += `<div class="glass" style="left:50%;top:220px;transform:translateX(-50%) scale(${b});transform-origin:50% 0;padding:16px 40px 22px;text-align:center;border-color:${ORANGE}"><div style="font-size:72px;white-space:nowrap">💥 BOOOM!</div><div style="font-size:110px;line-height:1.05;color:${ORANGE};white-space:nowrap">+120 km</div></div>`;
  return h;
}
const shake = t => (t > TT.boom && t < TT.d0) ? 30 * Math.exp(-(t - TT.boom) * 1.8) * Math.sin(t * 71) : 0;
function missionCard(t) {
  const t0 = wt(0, /loch/i) - .25, s = pop(t, t0, .4) * fade(t, wt(0, /^Joel$/i) - .45, wt(0, /^Joel$/i) - .25); if (s <= .01) return '';
  const g = pop(t, wt(0, /erdkern/i) - .2, .4);
  return `<div class="glass" style="left:50%;top:1010px;width:900px;transform:translateX(-50%) scale(${s});padding:22px 30px 26px;text-align:center">
    <div class="sub">die Mission</div><div style="font-size:74px;line-height:1.05">Ein Loch bis zum</div>
    <div style="font-size:112px;line-height:1.05;color:${ORANGE};transform:scale(${.6 + .4 * g});opacity:${Math.min(1, g)}">ERDKERN ⛏️</div>
    <div class="sub" style="margin-top:6px;opacity:${Math.min(1, g)}">6.370 km tief</div></div>`;
}
function rulesCard(t) {
  const t0 = Lt(1).start - .05, t1 = Lt(2).start - .15, s = pop(t, t0, .4) * fade(t, t1, t1 + .15); if (s <= .01) return '';
  const r = (re, ic, html) => { const p = pop(t, wt(1, re) - .25, .35); return `<div style="display:flex;align-items:center;gap:22px;margin-top:14px;opacity:${.15 + .85 * Math.min(1, p)};transform:scale(${.7 + .3 * p});transform-origin:0 50%"><div style="width:92px;height:92px;flex:none;border-radius:50%;background:rgba(255,255,255,.12);font:900 52px/92px IB,Arial;text-align:center">${ic}</div><div style="font-size:54px">${html}</div></div>` };
  return `<div class="glass" style="left:50%;top:330px;width:900px;transform:translateX(-50%) scale(${s});padding:20px 34px 28px">
    <div style="text-align:center;font-size:44px;letter-spacing:3px;color:${ORANGE}">DIE REGELN</div>` +
    r(/folgen/i, '👷', `Folgen = <span style="color:${ORANGE}">Arbeiter</span>`) +
    r(/like/i, '❤️', `1 Like = 1 Schaufel`) +
    r(/share/i, '↗️', `1 Share = 5 Schaufeln`) + `</div>`;
}
function workerTags(t) {
  let h = '';
  const L6 = Lt(6).start;
  const L5 = Lt(5).start;
  if (t > TT.back) { h += tagAt(anc('blake', t), `<div class="tag" style="font-size:36px;background:#1a8fb0">💎 BLAKE</div>`, pop(t, TT.back + .3, .4));
    h += tagAt(anc('lena', t), `<div class="tag" style="font-size:36px;background:${PINK}">🩷 LENA</div>`, pop(t, TT.back + .45, .4));
    h += tagAt(anc('rmin', t), `<div class="tag" style="font-size:36px;background:#b8860b">⛑️ rmin</div>`, pop(t, TT.back + .6, .4));
    const gp = anc('gab', t); if (gp && gp[0] > 80 && gp[0] < 1000 && gp[1] > 300 && gp[1] < 1400) h += tagAt(gp, `<div class="tag" style="font-size:36px;background:#b8860b">🏆 GABRIEL</div>`, pop(t, TT.back + .75, .4)); }
  return h;
}
function earthUI(t) {
  if (!inSpace(t)) return '';
  const pin = anc('pin', t), cen = anc('center', t); let h = '';
  const sp = pop(t, TT.space + .25, .4);
  if (pin && sp > .01) h += `<div style="position:absolute;left:${pin[0]}px;top:${pin[1]}px;transform:translate(-50%,-50%) scale(${sp})"><div style="width:30px;height:30px;border-radius:50%;background:${RED};border:5px solid #fff;box-shadow:0 0 24px ${RED}"></div></div>`
    + `<div class="glass" style="left:${pin[0] + 34}px;top:${pin[1] + 10}px;transform:translate(0,-50%) scale(${sp});transform-origin:0 50%;padding:8px 20px 10px;text-align:left"><div style="font-size:40px">WIR</div><div class="sub" style="font-size:28px">1.440,9 km tief</div></div>`;
  const dl = cl((t - TT.zoomEnd + .1) / .9, 0, 1);
  if (pin && cen && dl > 0) { const x = lerp(pin[0], cen[0], dl), y = lerp(pin[1], cen[1], dl);
    h += `<svg width="1080" height="1920" style="position:absolute;left:0;top:0"><line x1="${pin[0]}" y1="${pin[1]}" x2="${x}" y2="${y}" stroke="#fff" stroke-width="7" stroke-dasharray="18 12" stroke-linecap="round"/><circle cx="${pin[0]}" cy="${pin[1]}" r="4" fill="${ORANGE}"/></svg>`; }
  const no = cl((t - TT.zoomEnd - .8) / .5, 0, 1); if (no > 0) h += `<div class="lbl" style="left:0;width:1080px;top:1720px;font:700 26px P,Arial;color:rgba(255,255,255,.6);opacity:${no}">Erdbild: NASA · Schichten vereinfacht</div>`;
  return h;
}
function restCard(t) {
  const s = pop(t, wt(8, /über/i) - .2, .4) * fade(t, TT.back - .15, TT.back); if (s <= .01 || !inSpace(t)) return '';
  return `<div class="glass" style="left:50%;top:190px;transform:translateX(-50%) scale(${s});padding:14px 44px 18px;text-align:center"><div class="sub">es fehlen noch über</div><div style="font-size:120px;line-height:1;color:${ORANGE};white-space:nowrap">4.929 km</div></div>`;
}
function commentCard(t) {
  const t0 = Lt(9).start - .05, s = pop(t, t0, .45); if (t < t0) return '';
  const txt = 'Schreib es in die Kommentare', n = Math.floor(cl((t - wt(9, /schreib/i) + .1) / 1.2, 0, 1) * txt.length);
  return `<div class="glass" style="left:50%;top:1110px;width:880px;transform:translateX(-50%) scale(${s});padding:20px 26px;display:flex;align-items:center;gap:22px">
    <div style="width:96px;height:96px;flex:none;border-radius:50%;background:rgba(255,255,255,.12);font:900 56px/96px IB,Arial;text-align:center">⛏️</div>
    <div><div class="sub">Was sprengen wir als Nächstes? 💥</div><div style="font:800 44px P,Arial">${txt.slice(0, n)}<span style="opacity:${Math.sin(t * 10) > 0 ? 1 : 0}">|</span></div></div></div>`;
}
function flash(t) {
  let a = Math.max(1 - Math.abs(t - TT.back) / .18, 1 - Math.abs(t - TT.up) / .18, 1 - Math.abs(t - TT.d0) / .18);
  if (t > TT.space - .45 && t < TT.space) a = Math.max(a, ez((t - TT.space + .45) / .45)); if (t >= TT.space) a = Math.max(a, 1 - (t - TT.space) / .22);
  const ab = t >= TT.boom - .03 ? Math.max(0, 1 - Math.abs(t - TT.boom - .03) / .32) : 0;
  let h = a > 0 ? `<div style="position:absolute;inset:0;background:#fff;opacity:${Math.min(1, Math.max(0, a)) * .92}"></div>` : '';
  if (ab > 0) h += `<div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 45%,#fff3c0 0%,#ff9a20 45%,rgba(255,80,0,0) 85%);opacity:${ab * .75}"></div>`;
  return h;
}
window.setTimeline = tl => { MG.TL = tl };
window.draw = async function (t) {
  await setBg(t); const sk = shake(t); $('bg').style.transform = (zs(t) !== 1 ? `scale(${zs(t)})` : '') + (sk ? ` translate(${sk * .4}px,${sk}px) scale(1.02)` : '');
  $('ov').innerHTML = trioMarks(t) + workerTags(t) + earthUI(t) + newestFollower(t);
  let ui = dayTag(t) + missionCard(t) + hookUI(t) + rulesCard(t) + hud(t) + calcCard(t) + dayCard(t) + hundredCard(t) + truckCard(t) + dynUI(t) + restCard(t) + commentCard(t);
  ui += MG.captions(t, { y: 1500, size: 80, maxWords: 3, hl: '#ffb347', upper: true, stageW: 1080 }).replace(/'Arial Black',Arial/, 'IB,Arial');
  $('ui').innerHTML = ui; $('fx').innerHTML = flash(t);
};
window.sfxEvents = function () {
  const E = [], L = Lt;
  E.push({ k: 'whoosh', t: .05, d: 1.4 }, { k: 'riser', t: .3, d: wt(0, /^Joel$/i) - .3 }, { k: 'impact', t: wt(0, /erdkern/i) - .1 }, { k: 'impact', t: wt(0, /^Joel$/i) - .2 }, { k: 'pop', t: .35 });
  for (let x = .5; x < TT.d0; x += .55) E.push({ k: 'thud', t: x, g: .22 });
  E.push({ k: 'swish', t: L(1).start, d: .4 }, { k: 'pop', t: wt(1, /folgen/i) - .25 }, { k: 'pop', t: wt(1, /like/i) - .25 }, { k: 'pop', t: wt(1, /share/i) - .25 });
  const tn = wt(2, /1\.198/) - .25; for (let k = 0; k < 12; k++) E.push({ k: 'pop', t: tn + k * .12, g: .4 }); E.push({ k: 'bell', t: tn + 1.1 });
  E.push({ k: 'pop', t: wt(3, /^Huss$/) - .25 }, { k: 'chime', t: wt(3, /^Huss$/) }); for (let i = 0; i < 3; i++) E.push({ k: 'whoosh', t: hussT(i) - .05, d: .35, g: .5 });
  E.push({ k: 'swish', t: L(4).start, d: .4 }, { k: 'pop', t: wt(4, /^241/) - .25 }, { k: 'pop', t: wt(4, /^21$/) - .25 }, { k: 'chime', t: wt(4, /^Schaufeln/) - .5 });
  E.push({ k: 'swish', t: L(5).start, d: .4 }, { k: 'chime', t: L(5).start + .2 }, { k: 'bell', t: wt(5, /^zündest/i) - .1 });
  E.push({ k: 'swish', t: L(6).start, d: .4 }, { k: 'impact', t: wt(6, /^Achtung/) - .1 }, { k: 'whoosh', t: TT.dyn0 + .2, d: TT.drop - TT.dyn0 }, { k: 'click', t: TT.press });
  for (const re of [/^Drei/, /^zwei/, /^eins/]) E.push({ k: 'pop', t: wt(6, re) - .05 }, { k: 'thud', t: wt(6, re) - .05, g: .5 });
  E.push({ k: 'kaboom', t: TT.boom, d: 3.6 }, { k: 'impact', t: TT.boom }, { k: 'impact', t: TT.boom + .05 }, { k: 'impact', t: TT.boom + .15 }, { k: 'whoosh', t: TT.boom, d: 1.8 });
  for (let x = TT.boom + .1; x < TT.d0; x += .07) E.push({ k: 'thud', t: x, g: .35 });
  for (let k = 0; k < 9; k++) E.push({ k: 'pop', t: TT.boom + .15 + k * .2, g: .9 }, { k: 'impact', t: TT.boom + .17 + k * .2, g: .45 });   // Feuerwerk
  E.push({ k: 'impact', t: TT.d0 }, { k: 'whoosh', t: TT.d0 + .05, d: TT.d1 - TT.d0 }, { k: 'impact', t: TT.d1 - .05 });
  for (let x = TT.d1; x < TT.up; x += .09) E.push({ k: 'thud', t: x, g: .12 });
  E.push({ k: 'bell', t: wt(7, /^Jetzt/i) - .2 }, { k: 'chime', t: wt(7, /^1\.441/) });
  E.push({ k: 'impact', t: TT.space }, { k: 'whoosh', t: TT.space + .1, d: 1.8 }, { k: 'error', t: wt(8, /über/i) - .2 });
  E.push({ k: 'impact', t: TT.back }, { k: 'swish', t: L(9).start, d: .4 }, { k: 'type', t: wt(9, /schreib/i), n: 12 });
  return E;
};
</script></body></html>
