// Stones mode for Pendant Lab (v26 and later): one faceted birthstone in a bezel.
// The bezel is a normal lab piece (flat body, open frame window = the bezel wall), so every lab tool works on it:
// ring tab (drop ring, opening, wire, front or turned 90°, fit to chain), chain, metal, finish, depth and edges, try-on, mm grid, undo, export.
// Delete this folder and the Stones button simply never appears.

const STONE = {
  jan: ['Garnet', '#6E0F1E', 'Jan'], feb: ['Amethyst', '#8A4DB3', 'Feb'], mar: ['Aquamarine', '#A3D2EE', 'Mar'], apr: ['Lab diamond', '#E6EDF3', 'Apr'],
  may: ['Emerald', '#1E8A57', 'May'], jun: ['Alexandrite', '#8E70B6', 'Jun'], jul: ['Ruby', '#B80F37', 'Jul'], aug: ['Peridot', '#9BC23C', 'Aug'],
  sep: ['Sapphire', '#1E4CAD', 'Sep'], oct: ['Tourmaline', '#EE8BB4', 'Oct'], nov: ['Citrine', '#F0AE2E', 'Nov'], dec: ['Blue topaz', '#2BA3D8', 'Dec'],
  wtop: ['White topaz', '#E0E7EE', ''], pcz: ['Pink CZ', '#F2A2C3', ''], rhodo: ['Rhodolite', '#A8386A', ''], swiss: ['Swiss blue', '#2BA3D8', '']
};
const SHAPES = [['round', 'Round'], ['oval', 'Oval'], ['square', 'Square'], ['cushion', 'Cushion'], ['diamond', 'Diamond'], ['marquise', 'Marquise'], ['pear', 'Pear']];
const RATIO0 = { round: 1, oval: 1.35, square: 1, cushion: 1, diamond: 1.3, marquise: 2, pear: 1.5 };
const SIZES = [2, 2.5, 3, 3.5, 4, 5, 6, 8];
const DEF = { bz: true, x: 0, y: 0, shape: 'round', L: 3, ratio: 1, corner: 0.2, turn: 0, color: 'apr', wall: 0.3, grip: 0.12, top: 1, bot: 1, back: 'open', dbl: false, bID: 1.4, bW: 0.4 };

// ---------- outline maths (mm, y up, counter clockwise, centred) ----------
const area = a => { let s = 0; for (let i = 0; i < a.length; i++) { const p = a[i], q = a[(i + 1) % a.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; };
function resample(a, m) { const n = a.length, cum = [0]; for (let i = 1; i <= n; i++) cum.push(cum[i - 1] + Math.hypot(a[i % n][0] - a[i - 1][0], a[i % n][1] - a[i - 1][1]));
  const tot = cum[n], o = []; let j = 0; for (let k = 0; k < m; k++) { const s = k * tot / m; while (cum[j + 1] < s) j++; const u = (s - cum[j]) / ((cum[j + 1] - cum[j]) || 1), p = a[j], q = a[(j + 1) % n]; o.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); } return o; }
function rpoly(V, rc, seg = 12) { const out = [], n = V.length;
  for (let i = 0; i < n; i++) { const v = V[i], a = V[(i - 1 + n) % n], b = V[(i + 1) % n];
    let u1 = [a[0] - v[0], a[1] - v[1]], u2 = [b[0] - v[0], b[1] - v[1]]; const l1 = Math.hypot(...u1), l2 = Math.hypot(...u2); u1 = [u1[0] / l1, u1[1] / l1]; u2 = [u2[0] / l2, u2[1] / l2];
    const h = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1]))) / 2, d = Math.min(rc / Math.tan(h), 0.48 * Math.min(l1, l2)), r = d * Math.tan(h);
    const bx = u1[0] + u2[0], by = u1[1] + u2[1], bl = Math.hypot(bx, by) || 1, c = [v[0] + bx / bl * r / Math.sin(h), v[1] + by / bl * r / Math.sin(h)];
    const a1 = Math.atan2(v[1] + u1[1] * d - c[1], v[0] + u1[0] * d - c[0]), a2 = Math.atan2(v[1] + u2[1] * d - c[1], v[0] + u2[0] * d - c[0]);
    let da = a2 - a1; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    for (let k = 0; k <= seg; k++) { const t = a1 + da * k / seg; out.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]); } }
  return out; }
const param = (fx, fy, n = 360) => { const o = []; for (let k = 0; k < n; k++) { const t = k / n * Math.PI * 2; o.push([fx(t), fy(t)]); } return o; };
function outline(shape, L, W, corner) {
  let o; const a = W / 2, b = L / 2, sg = Math.sign;
  if (shape === 'round') o = param(t => a * Math.cos(t), t => a * Math.sin(t));
  else if (shape === 'oval') o = param(t => a * Math.cos(t), t => b * Math.sin(t));
  else if (shape === 'square') o = rpoly([[-a, -b], [a, -b], [a, b], [-a, b]], Math.max(0.05, corner * Math.min(a, b) * 0.9));
  else if (shape === 'cushion') { const e = 2 / (2.4 + (1 - corner) * 3.2); o = param(t => a * sg(Math.cos(t)) * Math.abs(Math.cos(t)) ** e, t => b * sg(Math.sin(t)) * Math.abs(Math.sin(t)) ** e); }
  else if (shape === 'diamond') o = rpoly([[0, -b], [a, 0], [0, b], [-a, 0]], Math.max(0.04, corner * Math.min(a, b) * 0.6));
  else if (shape === 'marquise') { const e = 1.75 - corner * 0.6; o = param(t => a * sg(Math.cos(t)) * Math.abs(Math.cos(t)) ** e, t => b * Math.sin(t)); }
  else { const raw = param(t => Math.sin(t) * Math.sin(t / 2) ** (1.1 - corner * 0.5), t => Math.cos(t)); let mx = 0; raw.forEach(p => mx = Math.max(mx, Math.abs(p[0]))); o = raw.map(p => [-p[0] / mx * a, p[1] * b]); }
  if (area(o) < 0) o.reverse();
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of o) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return o.map(([x, y]) => [x - (x0 + x1) / 2, y - (y0 + y1) / 2]); }
const rot = (o, deg) => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180); return o.map(([x, y]) => [x * c - y * s, x * s + y * c]); };
const normals = a => { const n = a.length; return a.map((c, i) => { const p = a[(i - 1 + n) % n], q = a[(i + 1) % n], tx = q[0] - p[0], ty = q[1] - p[1], l = Math.hypot(tx, ty) || 1; return [ty / l, -tx / l]; }); };
const offset = (a, d) => { const n = normals(a); return a.map((p, i) => [p[0] + n[i][0] * d, p[1] + n[i][1] * d]); };
const bboxOf = a => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of a) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0 }; };
const dims = st => { const W = st.shape === 'round' ? st.L : st.L / st.ratio, Wm = Math.min(W, st.L); return { W, Wm, gh: 0.015 * Wm, cr: 0.16 * Wm, pv: 0.43 * Wm }; };
const stoneLine = st => { const { W } = dims(st); return rot(outline(st.shape, st.L, W, st.corner), st.turn); };
const outerLine = st => offset(stoneLine(st), st.wall);
// outline dots for the lab: about 44 dots, sharp ones marked as corners so the lab keeps the points
function dotsOf(st) { const o = resample(outerLine(st), 44), n = o.length;
  return o.map((p, i) => { const a = o[(i - 1 + n) % n], b = o[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], w = [b[0] - p[0], b[1] - p[1]];
    const turn = Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / ((Math.hypot(...u) * Math.hypot(...w)) || 1)))); return { x: +p[0].toFixed(3), y: +p[1].toFixed(3), c: turn > 0.75 }; }); }

export function install(L) {
  const { S, SHAPE, GROUPS, TABS, $, THREE } = L;
  const keyOf = k => 'bz_' + k; let last = { ...DEF };
  for (const [k, n] of SHAPES) { const st = { ...DEF, shape: k, ratio: RATIO0[k] }, pts = dotsOf(st);
    SHAPE[keyOf(k)] = { name: n + ' bezel', style: 'flat', sym: false, pts, extra: {}, bz: k }; }
  GROUPS.stone = [['Bezel stones', SHAPES.map(([k, n]) => [keyOf(k), n + ' bezel'])]];
  const cur = () => (S.stones || []).find(s => s.bz);
  const wrap = (name, fn) => { const prev = L.hooks[name]; L.hooks[name] = (...a) => { if (S.kind === 'stone') return fn(...a); if (prev) return prev(...a); }; };
  const also = (name, fn) => { const prev = L.hooks[name]; L.hooks[name] = (...a) => { let r; if (prev) r = prev(...a); fn(...a); return r; }; };

  // ---------- the piece: outline, depth, window and rings follow the stone ----------
  function depthFor(st) { const { gh, cr, pv } = dims(st); return 2 * gh + cr * st.top + pv * st.bot; }
  function apply(st, ringsToo) {
    S.stones = [st]; last = { ...st }; S.pts = dotsOf(st); S.sym = false;
    const o = outerLine(st), b = bboxOf(o), small = Math.min(b.w, b.h);
    const top = o.reduce((a, q) => q[1] > a[1] ? q : a, o[0]), bot = o.reduce((a, q) => q[1] < a[1] ? q : a, o[0]);
    S.ringAt = [+top[0].toFixed(3), +top[1].toFixed(3)];
    S.extra = st.dbl ? [{ at: [+bot[0].toFixed(3), +bot[1].toFixed(3)], v: { ringID: st.bID, wire: st.bW } }] : [];
    L.writeAll({ thick: +depthFor(st).toFixed(3), puff: 0, back: 'flat', side: 0, edgeShape: 1, edgeR: +Math.min(0.25, st.wall * 0.45, small * 0.08).toFixed(3), soften: 0.04, wobble: 0, tilt: 0, cornerR: 0.1,
      rimOn: false, frameOn: false, beadMode: 'off', ribs: 0, archOn: false, winType: st.back === 'open' ? 'frame' : 'none', winW: +(st.wall + st.grip).toFixed(3) });
    if (ringsToo) { L.writeAll({ ringShape: 'drop', ringRatio: 1.35, ringID: 1.0, wire: 0.4, chain: 'ca22', attach: 'grow', neckH: 0.6, neckW: 1.0, ringProf: 'round' }); L.fitRingNow(); }
  }
  const redo = (st, ringsToo) => { apply(st, ringsToo); L.syncUI(); L.rebuild(false); L.commit(); paint(); };

  wrap('loadShape', (k, s) => { if (!s.bz) return; apply({ ...last, shape: s.bz, ratio: last.shape === s.bz ? last.ratio : RATIO0[s.bz] }, true); });
  wrap('setSize', n => {}); // stone mode sizes the stone itself (Stone tab and the size buttons)

  // ---------- the stone, set into the window after the body is built ----------
  const gemMats = {}; const gemMat = c => gemMats[c] || (gemMats[c] = new THREE.MeshPhysicalMaterial({ color: STONE[c] ? STONE[c][1] : '#eee', metalness: 0.55, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0, iridescence: 0.3, envMapIntensity: 1.8, flatShading: true, side: THREE.DoubleSide }));
  function gemGeo(O, gh, cr, pv) { const K = O.length, mid = i => [(O[i][0] + O[(i + 1) % K][0]) / 2, (O[i][1] + O[(i + 1) % K][1]) / 2];
    const R0 = O.map(p => [p[0] * .56, p[1] * .56, gh + cr]), R1 = O.map((p, i) => { const m = mid(i); return [m[0] * .86, m[1] * .86, gh + cr * .42]; });
    const R2 = O.map(p => [p[0], p[1], gh]), R3 = O.map(p => [p[0], p[1], -gh]), R4 = O.map((p, i) => { const m = mid(i); return [m[0] * .5, m[1] * .5, -gh - pv * .5]; });
    const tp = [0, 0, gh + cr], cul = [0, 0, -gh - pv], v = [], t = (a, b, c) => v.push(...a, ...b, ...c);
    for (let i = 0; i < K; i++) { const j = (i + 1) % K; t(tp, R0[i], R0[j]); t(R0[i], R1[i], R0[j]); t(R0[j], R1[i], R1[j]); t(R1[i], R2[j], R1[j]); t(R1[i], R2[i], R2[j]);
      t(R2[i], R3[i], R3[j]); t(R2[i], R3[j], R2[j]); t(R3[i], R4[i], R3[j]); t(R3[j], R4[i], R4[j]); t(R4[i], cul, R4[j]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; }
  let placed = null; // where the stone ended up, for the grid and try-on
  wrap('afterBody', ({ O, bodyR, add }) => {
    placed = null; const st = cur(); if (!st) return;
    // follow the body: if the outline was moved or stretched on the grid, the stone moves and scales with it
    const want = bboxOf(outerLine(st)), got = bboxOf(O.base), kx = got.w / want.w, ky = got.h / want.h, k = Math.sqrt(kx * ky);
    const cx = (got.x0 + got.x1) / 2 - (want.x0 + want.x1) / 2 * kx, cy = (got.y0 + got.y1) / 2 - (want.y0 + want.y1) / 2 * ky;
    const line = stoneLine(st).map(([x, y]) => [cx + x * kx, cy + y * ky]), { gh, cr, pv } = dims(st), s = k;
    bodyR.g.computeBoundingBox(); const bb = bodyR.g.boundingBox, zTop = bb.max.z;
    const g = gemGeo(resample(line.map(([x, y]) => [x - cx, y - cy]), st.shape === 'round' || st.shape === 'oval' ? 32 : 40), gh * s, cr * s, pv * s);
    g.translate(cx, cy, zTop - gh * s - cr * s * st.top); add(g, false, gemMat(st.color));
    placed = { line, color: st.color };
  });
  wrap('grid', ({ svg, el, ink }) => { if (!placed) return; svg.append(el('path', { d: 'M' + placed.line.filter((p, i) => i % 3 === 0).map(([x, y]) => x.toFixed(2) + ' ' + (-y).toFixed(2)).join('L') + 'Z', fill: STONE[placed.color][1], 'fill-opacity': 0.85, stroke: ink, 'stroke-width': 0.05 })); });
  wrap('tryPiece', ({ g, E2, tx }) => { if (!placed) return; g.append(E2('path', { d: 'M' + placed.line.filter((p, i) => i % 3 === 0).map(q => tx(q).map(n => n.toFixed(2)).join(' ')).join('L') + 'Z', fill: STONE[placed.color][1], stroke: '#9C7A3C', 'stroke-width': 0.1 })); });
  wrap('scaled', () => {}); wrap('beforeBody', ({ v }) => { v.relT = null; v.bendF = null; });

  // ---------- the Stones button, next to Charm, Pendant, Signet ring and Catalogue ----------
  const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'modeB'; btn.textContent = 'Stones'; btn.setAttribute('aria-pressed', 'false');
  ($('modeK') || $('modeS')).after(btn);
  const enter = () => { if (S.kind === 'stone') return; if (S.mode !== 'pendant') L.setMode('pendant'); S.kind = 'stone'; S.size = 0; L.fillPresets(); L.redrawPresets(); L.loadShape(keyOf(last.shape)); L.showTab('stone'); L.commit(); L.syncUI(); };
  btn.onclick = enter;

  // ---------- the Stone tab ----------
  const css = document.createElement('style'); css.textContent = `
  #modeB[aria-pressed="true"]{background:var(--act);color:var(--onact)}
  #bzShapes{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}#bzStones{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px}#bzShapes .pk{width:auto;min-width:0;height:auto;padding:4px 5px 3px;display:flex;flex-direction:column;gap:1px;font:500 10px/1.1 var(--ui)}#bzShapes .pk svg{width:22px;height:22px}
  #bzStones .pk{width:auto;min-width:0;height:auto;padding:4px 4px 3px;display:flex;flex-direction:column;gap:2px;font:500 9.5px/1.05 var(--ui);text-align:center}
  #bzStones .sw{width:18px;height:18px;border-radius:50%;display:block;border:1px solid rgba(0,0,0,.18)}
  #bzSizes{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px}#bzSizes .b{padding:0;min-width:0}
  @media (min-width:561px){#bzShapes .pk{font-size:8.5px;letter-spacing:-.02em;padding:4px 0 3px}#bzShapes .pk svg{width:20px;height:20px}#bzSizes .b{font-size:11.5px}}
  .picks .pk[aria-pressed="true"]{border-color:var(--act);box-shadow:0 0 0 1.5px var(--act) inset}
  .bznote{font-size:11.5px;line-height:1.4;color:var(--soft);margin:4px 0 0}
  @media (max-width:560px){#bzShapes .pk{font-size:9px;padding:4px 1px 3px}#bzShapes .pk svg{width:19px;height:19px}#bzStones .pk{font-size:9px;padding:3px 1px}}`;
  document.head.append(css);
  const tab = document.createElement('button'); tab.type = 'button'; tab.setAttribute('role', 'tab'); tab.dataset.tab = 'stone'; tab.setAttribute('aria-selected', 'false'); tab.id = 'stoneTab'; tab.hidden = true;
  tab.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12l4 6-10 11L2 10z"/><path d="M2 10h20M9 4l3 6 3-6M12 10v11"/></svg>Stone';
  $('tipsBtn').before(tab); tab.addEventListener('click', () => L.showTab('stone', true)); TABS.stone = ['stone'];
  const row = (id, label, min, max, step, unit) => `<div class="row"><label for="${id}">${label}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}"><input type="text" id="${id}N" inputmode="decimal" autocomplete="off" class="num" aria-label="${label}${unit ? ' in ' + unit : ''}"></div>`;
  const panel = document.createElement('section'); panel.className = 'panel'; panel.dataset.title = 'Stone'; panel.dataset.panel = 'stone'; panel.hidden = true;
  panel.innerHTML = `
  <div class="grp" data-g="Stone shape"><div class="picks" id="bzShapes"></div>
    <div class="btns" id="bzSizes" style="margin-top:6px"></div>
    ${row('bzL', 'Stone size', 1.5, 10, 0.1, 'mm')}${row('bzRatio', 'Long : wide', 1, 2.4, 0.05, '')}${row('bzCorner', 'Corners', 0, 1, 0.01, '')}${row('bzTurn', 'Turn stone °', -90, 90, 1, '°')}
    <p class="bznote">Stone size is the long side of the stone, not counting the bezel. Turn 45 on a square sets it on point.</p></div>
  <div class="grp" data-g="Birthstone"><div class="picks" id="bzStones"></div></div>
  <div class="grp" data-g="Bezel">
    ${row('bzWall', 'Wall', 0.15, 1.6, 0.01, 'mm')}${row('bzGrip', 'Grip', 0, 0.4, 0.01, 'mm')}${row('bzTop', 'Top', 0, 1.3, 0.01, '')}${row('bzBot', 'Bottom', 0, 1.15, 0.01, '')}
    <div class="btns"><button type="button" class="b" id="bzFlush">Flush top and tip</button><button type="button" class="b" data-back="open">Open back</button><button type="button" class="b" data-back="closed">Closed back</button></div>
    <p class="bznote">Top 1 = metal level with the top of the stone. Bottom 1 = level with the tip. Grip is how far the metal holds over the stone's edge. Edge rounding and puff are in Depth.</p></div>
  <div class="grp" data-g="Rings"><div class="btns"><button type="button" class="b" data-dbl="0">Dangle, one ring</button><button type="button" class="b" data-dbl="1">Double, top and bottom</button></div>
    <div id="bzBottom">${row('bzBID', 'Bottom opening', 0.6, 4, 0.05, 'mm')}${row('bzBW', 'Bottom wire', 0.3, 1.2, 0.01, 'mm')}</div>
    <p class="bznote">The top ring is in the Ring tab: shape, opening, wire, faces front or turned 90°, fit to chain. Drag a ring on the grid to move it round the bezel.</p></div>`;
  document.querySelector('[data-panel="finish"]').after(panel);

  const fmt = n => (Math.round(n * 100) / 100).toString();
  const shapeSvg = k => { const o = outline(k, 12, 12 / RATIO0[k], 0.2); let m = 0; o.forEach(p => m = Math.max(m, Math.abs(p[0]), Math.abs(p[1])));
    return `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M${o.filter((p, i) => i % 4 === 0).map(p => (p[0] / m * 10).toFixed(2) + ' ' + (-p[1] / m * 10).toFixed(2)).join('L')}Z" fill="rgba(201,161,92,.25)" stroke="currentColor" stroke-width="1.5"/></svg>`; };
  $('bzShapes').innerHTML = SHAPES.map(([k, n]) => `<button type="button" class="pk" data-k="${k}" title="${n}">${shapeSvg(k)}${n}</button>`).join('');
  $('bzShapes').querySelectorAll('.pk').forEach(b => b.onclick = () => { L.loadShape(keyOf(b.dataset.k)); L.commit(); paint(); });
  $('bzSizes').innerHTML = SIZES.map((n, i) => `<button type="button" class="b" data-n="${n}">${n}</button>`).join('');
  $('bzSizes').querySelectorAll('.b').forEach(b => b.onclick = () => { const st = cur(); if (st) redo({ ...st, L: +b.dataset.n }); });
  $('bzStones').innerHTML = Object.entries(STONE).map(([k, [n, c, m]]) => `<button type="button" class="pk" data-c="${k}" title="${n}"><span class="sw" style="background:${c}"></span>${m || n.split(' ')[0].slice(0, 5)}</button>`).join('');
  $('bzStones').querySelectorAll('.pk').forEach(b => b.onclick = () => { const st = cur(); if (!st) return; st.color = b.dataset.c; last.color = st.color; L.rebuild(false); L.commit(); paint(); });
  const nums = { bzL: 'L', bzRatio: 'ratio', bzCorner: 'corner', bzTurn: 'turn', bzWall: 'wall', bzGrip: 'grip', bzTop: 'top', bzBot: 'bot', bzBID: 'bID', bzBW: 'bW' };
  for (const [id, key] of Object.entries(nums)) { const r = $(id), n = $(id + 'N'), set = (x, final) => { const st = cur(); if (!st) return; x = Math.min(+r.max, Math.max(+r.min, x)); r.value = x; n.value = fmt(x); const s2 = { ...st, [key]: x }; apply(s2, false); L.rebuild(!final); if (final) { L.syncUI(); L.commit(); } };
    r.addEventListener('input', () => set(+r.value, false)); r.addEventListener('change', () => set(+r.value, true));
    n.addEventListener('change', () => { const x = parseFloat(String(n.value).replace(',', '.')); if (isFinite(x)) set(x, true); else n.value = r.value; }); }
  $('bzFlush').onclick = () => { const st = cur(); if (st) redo({ ...st, top: 1, bot: 1 }); };
  panel.querySelectorAll('[data-back]').forEach(b => b.onclick = () => { const st = cur(); if (st) redo({ ...st, back: b.dataset.back }); });
  panel.querySelectorAll('[data-dbl]').forEach(b => b.onclick = () => { const st = cur(); if (st) redo({ ...st, dbl: b.dataset.dbl === '1' }); });

  function paint() { const st = cur(); if (!st) return;
    $('bzShapes').querySelectorAll('.pk').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === st.shape)));
    $('bzStones').querySelectorAll('.pk').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === st.color)));
    $('bzSizes').querySelectorAll('.b').forEach(b => b.setAttribute('aria-pressed', String(Math.abs(+b.dataset.n - st.L) < 0.01)));
    panel.querySelectorAll('[data-back]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.back === st.back)));
    panel.querySelectorAll('[data-dbl]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.dbl === '1') === !!st.dbl)));
    for (const [id, key] of Object.entries(nums)) { $(id).value = st[key]; $(id + 'N').value = fmt(st[key]); }
    $('bzRatio').closest('.row').style.opacity = st.shape === 'round' ? 0.35 : 1; $('bzRatio').disabled = st.shape === 'round';
    $('bzCorner').closest('.row').style.opacity = ['round', 'oval'].includes(st.shape) ? 0.35 : 1; $('bzCorner').disabled = ['round', 'oval'].includes(st.shape);
    $('bzBottom').hidden = !st.dbl; }

  // ---------- size buttons above the view: stone sizes in this mode ----------
  wrap('sizes', seg => { const st = cur(); seg.replaceChildren(...[2, 3, 4, 5].map((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n + (i === 0 ? ' mm stone' : ''); b.setAttribute('aria-pressed', String(!!st && Math.abs(st.L - n) < 0.01));
    b.onclick = e => { e.stopPropagation(); const s2 = cur(); if (s2) redo({ ...s2, L: n }); }; return b; })); });

  // ---------- keep the button, tab and panel in step with the mode ----------
  const sync = () => { const on = S.kind === 'stone' && S.mode === 'pendant'; btn.setAttribute('aria-pressed', String(on)); tab.hidden = !on;
    if (!on && tab.getAttribute('aria-selected') === 'true') L.showTab('shape'); if (on) paint(); };
  also('sync', sync); also('mode', sync);
  sync();
  if (/[?&#]stones?\b/.test(location.search + location.hash)) setTimeout(enter, 0);
}
