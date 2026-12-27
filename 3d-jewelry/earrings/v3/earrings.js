// Earrings mode for Pendant Lab v3 (lab v29 and later). A stud flower, a jump ring and a pear drop that really swings, built from its own numbers (see geo.js).
// Metal, finish, views, swing, try-on (on an ear), mm grid, undo and STL export all work on it. Delete this folder and the Earrings button simply never appears.
import { build, layout, volume, pearLine, petalLine, PETALS, design, SHEET, SMALL } from './geo.js';
import { makeLook } from './look.js';
import { drawEar, drawFace, E2, EAR } from './ear.js';

const NAME = "Dominic and Jackie's", KEY = 'ear_dj';
const STONES = { quartz: ['Clear quartz', '#FBFAF8', 2.65, 1.545], wtop: ['White topaz', '#F6FAFD', 3.53, 1.62], rose: ['Rose quartz', '#F7CBD2', 2.65, 1.545], citrine: ['Citrine', '#F6BE4A', 2.65, 1.545], amethyst: ['Amethyst', '#A873CF', 2.65, 1.545], blue: ['Blue topaz', '#7CCBE8', 3.53, 1.62] };
const SIZES = [5, 6, 8, 12], forPear = design;
const f1 = n => n.toFixed(1), fmt = n => String(Math.round(n * 100) / 100);

export function install(L) {
  const { S, SHAPE, GROUPS, TABS, $, THREE, renderer, scene, camera, controls, group } = L;
  { const o = [], R = 5; for (const q of PETALS.slice().sort((a, b) => b.a - a.a)) { const a = q.a; for (const [u, v] of petalLine(6).filter(p => p[0] > 0.3)) o.push({ x: +((u * Math.cos(a) - v * Math.sin(a)) * R).toFixed(2), y: +((u * Math.sin(a) + v * Math.cos(a)) * R).toFixed(2), c: false }); }
    SHAPE[KEY] = { name: NAME, style: 'flat', sym: false, pts: o, extra: {}, ear: true }; }
  GROUPS.earring = [['Earrings', [[KEY, NAME]]]];
  const on = () => S.kind === 'earring' && S.mode === 'pendant', cur = () => S.ear || (S.ear = { ...SMALL });
  const wrap = (n, fn) => { const prev = L.hooks[n]; L.hooks[n] = (...a) => on() ? fn(...a) : prev && prev(...a); }, also = (n, fn) => { const prev = L.hooks[n]; L.hooks[n] = (...a) => { const r = prev && prev(...a); fn(...a); return r; }; };

  // ---------- build ----------
  const toGeo = m => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3)); if (m.nor) g.setAttribute('normal', new THREE.BufferAttribute(m.nor, 3)); else g.computeVertexNormals(); g.setIndex(new THREE.BufferAttribute(m.idx, 1)); return g; };
  const LK = makeLook(THREE, renderer), tone = () => { LK.metal.color.set('#e9e7e4'); { const m = L.METAL[$('metal').value][0], c = [(m >> 16) / 255, (m >> 8 & 255) / 255, (m & 255) / 255]; LK.toneU.value.setRGB(...($('metal').value === 's925' ? [1, 1, 1] : c.map(x => Math.min(1.12, x / 0.86)))); } LK.metal.roughness = 0.06 + 0.9 * Math.max(0, L.mat.roughness - 0.16); };
  const cache = new Map(), made = (E, q) => { const { stone, ...rest } = E, k = JSON.stringify(rest) + q; let b = cache.get(k); if (!b) { b = build(E, q, q !== 0.7); cache.set(k, b); if (cache.size > 8) cache.delete(cache.keys().next().value); } return b; };
  const toMesh = m => { const g = toGeo(m); g.setAttribute('shade', new THREE.BufferAttribute(m.shade || new Float32Array(m.pos.length / 3 * 4).map((_, i) => i % 4 === 0 ? 1 : i % 4 === 1 ? -2 : 0), 4)); return g; };
  const meshes = (b, E, raw) => { tone(); const o = {}; for (const k of ['flower', 'ring', 'setting', 'clutch', 'stone']) if (b[k]) { o[k] = new THREE.Mesh(raw || k === 'stone' ? toGeo(b[k]) : toMesh(b[k]), k === 'stone' ? (raw ? L.mat : LK.gem(b.planes, STONES[E.stone][1], STONES[E.stone][3], E.back === 'closed')) : LK.metal); o[k].userData.part = k; if (k === 'stone' && !raw) o[k].onBeforeRender = (r, sc, cam, g, m) => LK.aim(r, sc, cam, g, m, o[k]); } return o; };
  const facts = (b, E, dens) => { const g = (volume(b.flower) + volume(b.ring) + volume(b.setting)) / 1000 * dens, st = volume(b.stone) / 1000 * STONES[E.stone][2]; return { metal: g, stone: st, ct: st * 5, all: g + st }; };
  let now = null;
  wrap('buildPiece', ({ v, coarse, dens, lab }) => {
    const E = cur(), b = made(E, coarse ? 2.1 : 1), K = b.K, m = meshes(b, E), F = facts(b, E, dens), info = L.info(); for (const x of Object.values(m)) group.add(x);
    L.setParts([m.flower, m.ring, m.setting]); now = { E, K, F, m };
    Object.assign(info, { h: K.total, w: Math.max(E.F, E.W), vol: 0, g: F.metal, thick: K.zg + K.gh + K.cr - K.back, total: K.below, lab, pivot: [0, K.top, K.zL], base: pearLine(E.L, E.W, 24).map(([x, y]) => [x, y + K.pc]), an: [0, 0], ring: null, grow: null, arch: null });
    $('shapeTitle').textContent = NAME; L.showRead(v); $('rGL').textContent = v.metal === 's925' ? 'Silver g' : 'Gold g';
    const box = new THREE.Box3(new THREE.Vector3(-info.w / 2, K.yBot, K.back - 2), new THREE.Vector3(info.w / 2, K.yTop, K.zg + K.cr)); L.setBox(box);
    const big = K.total, c = [0, (K.yTop + K.yBot) / 2, 0], lf = L.fitState(); if (!lf || Math.abs(big - lf.big) / lf.big > 0.08 || Math.abs(c[1] - lf.c[1]) > 1) L.refit(c, big);
    $('specs').innerHTML = `<b>Earring</b>${f1(K.total)} × ${f1(info.w)} mm<br><b>Pear</b>${fmt(E.L)} × ${fmt(E.W)} mm · ${F.ct.toFixed(2)} ct<br><b>One ear</b>${F.all.toFixed(2)} g with stone`;
    drawPlan(); note(); if (!$('tryon').hidden) L.hooks.tryOn($('trysvg')); if (L.swinging()) L.hooks.swingPose(null);
  });
  let sw = { ax: 0, az: 0, ox: 0, oz: 0 };
  wrap('swingPose', s => { if (s) sw = s; if (!now) return; const { m, K } = now, set = (o, py, k) => { if (!o) return; const r = new THREE.Euler(sw.ax * k, 0, sw.az * k), p = new THREE.Vector3(0, py, K.zL), q = p.clone().applyEuler(r); o.rotation.copy(r); o.position.copy(p.sub(q)); return o.position.clone(); };
    set(m.ring, K.top, 0.8); const j = new THREE.Vector3(0, K.bot - K.top, 0).applyEuler(new THREE.Euler(sw.ax * 0.8, 0, sw.az * 0.8)), hang = new THREE.Vector3(j.x, K.top + j.y - K.bot, j.z); // the ring turns in the flower's loop, the drop turns in the ring
    for (const o of [m.setting, m.stone]) if (o) { set(o, K.bot, 1); o.position.add(hang); } });

  // ---------- true-size picture of the piece, seen straight on, for the ear ----------
  const pics = new Map();
  function picture(E) { const key = JSON.stringify(E) + L.mat.color.getHexString() + L.mat.roughness; if (pics.has(key)) return pics.get(key);
    const b = made(E, 1), K = b.K, g2 = new THREE.Group(), m = meshes(b, E); g2.add(m.flower, m.ring, m.setting, m.stone); scene.add(g2); group.visible = false;
    const pad = 0.6, w = Math.max(E.F, E.W + K.rb * 3) + pad * 2, h = K.total + pad * 2, cam = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 200); cam.position.set(0, (K.yTop + K.yBot) / 2, 60);
    const px = Math.min(1500, 1100), rt = new THREE.Vector2(); renderer.getSize(rt); const pr = renderer.getPixelRatio(); renderer.setPixelRatio(1); renderer.setSize(Math.round(px * w / h), px, false); renderer.render(scene, cam); const url = renderer.domElement.toDataURL('image/png');
    renderer.setPixelRatio(pr); renderer.setSize(rt.x, rt.y, false); scene.remove(g2); g2.children.forEach(o => o.geometry.dispose()); group.visible = true; renderer.render(scene, camera);
    const p = { url, x: -w / 2, y: -(K.yTop + pad) + K.hole, w, h, K }; pics.set(key, p); if (pics.size > 10) pics.delete(pics.keys().next().value); return p; }
  const FIT = { ear: 1 };
  function earScene(E, box, label) { const g = E2('g'), p = picture(E), k = FIT.ear, id = 'ds' + Math.random().toString(36).slice(2, 7); g.append(drawFace(box, k), drawEar(k));
    g.append(E2('defs', {}, E2('filter', { id, x: '-40%', y: '-20%', width: '180%', height: '140%' }, E2('feGaussianBlur', { in: 'SourceAlpha', stdDeviation: 0.8 }), E2('feOffset', { dx: -0.6, dy: 0.9 }), E2('feComponentTransfer', {}, E2('feFuncA', { type: 'linear', slope: 0.32 })), E2('feMerge', {}, E2('feMergeNode', {}), E2('feMergeNode', { in: 'SourceGraphic' })))));
    g.append(E2('image', { href: p.url, x: p.x, y: p.y, width: p.w, height: p.h, filter: `url(#${id})` }));
    const X = 15.5 * k, yb = p.K.below, le = EAR.holeUp * k, st = { stroke: '#76413A', 'stroke-width': 0.28 }, tx = (x, y, t, a = 'start', s = 2.5) => { const e = E2('text', { x, y, 'font-size': s, fill: '#5A2F29', 'font-family': 'Jost,system-ui,sans-serif', 'font-weight': 500, 'text-anchor': a }); e.textContent = t; return e; };
    const y0 = -(p.K.yTop - p.K.hole), bar = (x, a, b, t) => g.append(E2('path', { d: `M${x - 1} ${a}h2M${x} ${a}V${b}M${x - 1} ${b}h2`, fill: 'none', ...st }), tx(x + 1.4, b + 3.4, t, 'end'));
    bar(X, y0, yb, `${f1(p.K.total)} mm`); g.append(E2('path', { d: `M${box[0] + 1.4} ${le}H${X - 2}`, ...st, 'stroke-dasharray': '0.9 0.7', fill: 'none' }), tx(box[0] + 1.4, le - 1, 'lobe ends', 'start', 2.2));
    if (label) g.append(tx(box[0] + 2, box[1] + box[3] - 2.6, label, 'start', 3)); return g; }
  const past = (K, k = 1) => K.below - EAR.holeUp * k;
  wrap('tryOn', svg => { const E = cur(); $('tryon').classList.add('ear'); buildEarCtl(); { const K = layout(E), k = FIT.ear, over = past(K, k); let cap = $('tryCap'); if (!cap) { cap = document.createElement('div'); cap.id = 'tryCap'; cap.className = 'trycap'; $('tryon').append(cap); } if ($('tryDim')) $('tryDim').textContent = '';
      cap.textContent = `Pear ${fmt(E.L)} × ${fmt(E.W)} mm · flower ${fmt(E.F)} mm · ${over > 0 ? f1(over) + ' mm past the lobe' : 'stays on the lobe'}`; $('tryNote').textContent = `True scale. Ear ${Math.round(EAR.h * k)} mm tall, lobe ${Math.round(EAR.lobeH * k)} mm.`; }
    svg.replaceChildren(); const r = svg.getBoundingClientRect(), asp = Math.max(0.4, r.width / Math.max(1, r.height)), wide = asp > 1.25; // captions are in place, so this is the room the picture really has
    const list = wide ? [E, ...[5, 8, 12].filter(n => Math.abs(n - E.L) > 0.6).slice(-2).map(n => ({ ...forPear(n), stone: E.stone, back: E.back, ring: E.ring }))].sort((a, b) => a.L - b.L) : [E], H = Math.max(84, 47 / asp), y0 = -53 - (H - 84) / 2, wv = H * asp / list.length;
    svg.setAttribute('viewBox', `0 0 ${wv * list.length} ${H}`); list.forEach((e, i) => { const box = [-wv / 2 - 0.5, y0, wv, H], s = E2('svg', { x: i * wv, y: 0, width: wv - (list.length > 1 ? 0.6 : 0), height: H, viewBox: `${box[0]} ${box[1]} ${wv} ${H}`, preserveAspectRatio: 'xMidYMid slice' }); s.append(earScene(e, box, list.length > 1 ? `${'ABC'[i]}  ${fmt(e.L)} mm pear${e === E ? ' · yours' : ''}` : '')); svg.append(s); }); });
  function buildEarCtl() { let c = $('earCtl'); if (!c) { c = document.createElement('div'); c.id = 'earCtl'; c.style.display = 'contents'; $('tryX').before(c);
      c.innerHTML = '<span class="seg" id="earPear"></span><span class="seg" id="earBig"><button type="button" data-k="0.9">Small</button><button type="button" data-k="1">Average</button><button type="button" data-k="1.1">Large</button></span>';
      c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { FIT.ear = +b.dataset.k; L.hooks.tryOn($('trysvg')); }); }
    c.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.k === FIT.ear))); sizeBtns($('earPear')); }

  // ---------- the mm plan: drag the dots to size the parts ----------
  const plan = E2('svg', { id: 'earPlan', role: 'img', 'aria-label': 'The earring on a millimetre grid with an average lobe behind it. Drag a dot to size a part.' }); $('grid').after(plan);
  let vb = null, zoom = 1, drag = null;
  function drawPlan() { if (!now) return; const { E, K } = now, r = plan.getBoundingClientRect(); if (!r.width) return; const asp = r.width / r.height; let h = Math.max(K.total + 4, 15) / zoom, w = h * asp; const need = Math.max(E.F, E.W, E.L < 7 ? 13 : 19) + 2.5; if (w < need / zoom) { w = need / zoom; h = w / asp; } const cy = -(K.yTop + K.yBot) / 2; vb = [-w / 2, cy - h / 2, w, h]; if (drag) { vb = drag.vb; [, , w, h] = vb; } // the grid holds still while you drag
    plan.setAttribute('viewBox', vb.join(' ')); const G = []; for (let x = Math.ceil(vb[0]); x < vb[0] + w; x++) G.push(E2('path', { d: `M${x} ${vb[1]}v${h}`, stroke: x % 5 ? 'var(--grid)' : 'var(--grid5)', 'stroke-width': 0.05 })); for (let y = Math.ceil(vb[1]); y < vb[1] + h; y++) G.push(E2('path', { d: `M${vb[0]} ${y}h${w}`, stroke: y % 5 ? 'var(--grid)' : 'var(--grid5)', 'stroke-width': 0.05 }));
    const ink = { fill: 'rgba(201,161,92,.16)', stroke: 'var(--ink)', 'stroke-width': 0.12, 'stroke-linejoin': 'round' }, path = (a, o = {}) => E2('path', { d: 'M' + a.map(p => p[0].toFixed(2) + ' ' + (-p[1]).toFixed(2)).join('L') + 'Z', ...ink, ...o });
    G.push(E2('path', { d: 'M-14.6 -12 C-12.4 -8 -10.4 -5 -8.8 -1.6 C-7 2.4 -4.2 7 0.6 7 C5 7 8 3.4 9.4 -1 C10 -3 10.5 -5 10.9 -7', transform: `translate(0 ${-K.hole})`, fill: 'none', stroke: 'var(--red)', 'stroke-width': 0.14, 'stroke-dasharray': '0.7 0.5', opacity: 0.75 }));
    for (const q of PETALS) { const a = q.a; G.push(path(petalLine(30).map(([u, v]) => [(u * q.l * Math.cos(a) - v * q.w * Math.sin(a)) * K.R, (u * q.l * Math.sin(a) + v * q.w * Math.cos(a)) * K.R]))); }
    G.push(K.turned ? E2('rect', { x: -K.w / 2, y: -K.top - K.w / 2, width: K.w, height: K.top - K.bot + K.w, rx: K.w / 2, fill: 'var(--gold)' }) : E2('ellipse', { cx: 0, cy: -K.jc, rx: K.jr, ry: K.jr + E.gap / 2, fill: 'none', stroke: 'var(--gold)', 'stroke-width': K.w }), path(pearLine(E.L, E.W, 60).map(([x, y]) => [x, y + K.pc]), { fill: STONES[E.stone][1], 'fill-opacity': 0.75 }));
    for (const [x, y] of [[0, K.pc + E.L / 2], [E.W * 0.46, K.pc - 0.35 * E.L], [-E.W * 0.46, K.pc - 0.35 * E.L]]) G.push(E2('circle', { cx: x, cy: -y, r: K.ball, fill: 'var(--gold)', opacity: 0.85 }));
    G.push(E2('circle', { cx: 0, cy: -K.hole, r: E.postD / 2, fill: '#fff', stroke: 'var(--red)', 'stroke-width': 0.14 }));
    const u = w / Math.max(1, r.width), t = (x, y, s, a = 'middle') => { const e = E2('text', { x, y, 'font-size': 10.5 * u, 'text-anchor': a, fill: 'var(--act)', 'font-family': 'Jost,system-ui', 'font-weight': 500, stroke: '#fff', 'stroke-width': 3 * u, 'paint-order': 'stroke' }); e.textContent = s; return e; };
    G.push(t(0, -K.yTop - 6 * u, fmt(E.F) + ' mm'), t(E.W / 2 + K.ball + 5 * u, -K.pc + 3 * u, `${fmt(E.L)} × ${fmt(E.W)}`, 'start'));
    const rr = 5.5 * u, dot = (x, y, id) => G.push(E2('circle', { cx: x, cy: y, r: rr, fill: '#fff', stroke: 'var(--act)', 'stroke-width': 1.6 * u, 'pointer-events': 'none' }), E2('circle', { cx: x, cy: y, r: 16 * u, fill: 'transparent', 'data-h': id, style: 'cursor:grab' }));
    dot(K.R * 0.98, -K.R * 0.2, 'F'); dot(0, -(K.pc - E.L / 2), 'L'); dot(-E.W / 2 - K.ball, -(K.pc - E.L * 0.1), 'W'); dot(-Math.max(K.jr + K.w, 9 * u), -K.jc, 'gap'); plan.replaceChildren(...G); }
  const LIM = { F: [4, 16], L: [4, 14], W: [2.5, 11], gap: [0, 8] }, pt = e => { const r = plan.getBoundingClientRect(); return [vb[0] + (e.clientX - r.left) / r.width * vb[2], vb[1] + (e.clientY - r.top) / r.height * vb[3]]; };
  let raf = 0, idle = 0; const soon = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; L.rebuild(true); }); clearTimeout(idle); idle = setTimeout(() => L.rebuild(false), 320); };
  const put = (k, x, final) => { const E = cur(), [a, b] = LIM[k] || [-1e9, 1e9]; S.ear = { ...E, [k]: +Math.min(b, Math.max(a, x)).toFixed(2) }; if (final) { clearTimeout(idle); L.rebuild(false); L.commit(); } else soon(); paint(); };
  plan.addEventListener('pointerdown', e => { const h = e.target.getAttribute('data-h'); if (!h) return; e.preventDefault(); drag = { h, p: pt(e), E: { ...cur() }, vb: vb.slice() }; plan.setPointerCapture(e.pointerId); });
  plan.addEventListener('pointermove', e => { if (!drag) return; const p = pt(e), dx = p[0] - drag.p[0], dy = p[1] - drag.p[1], E = drag.E; put(drag.h, drag.h === 'F' ? E.F + dx * 2 : drag.h === 'L' ? E.L + dy : drag.h === 'W' ? E.W - dx * 2 : E.gap + dy); });
  const drop = () => { if (!drag) return; drag = null; clearTimeout(idle); L.rebuild(false); L.commit(); }; plan.addEventListener('pointerup', drop); plan.addEventListener('pointercancel', drop); new ResizeObserver(() => on() && drawPlan()).observe(plan);
  for (const [id, f] of [['zgin', 1.4], ['zgout', 1 / 1.4], ['zgfit', 0]]) $(id).addEventListener('click', () => { if (!on()) return; zoom = f ? Math.min(5, Math.max(1, zoom * f)) : 1; drawPlan(); });

  // ---------- button, tab and panel ----------
  const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'modeE'; btn.textContent = 'Earrings'; ($('modeB') || $('modeK') || $('modeS')).after(btn);
  const enter = () => { if (S.kind === 'earring') return; if (S.mode !== 'pendant') L.setMode('pendant'); S.kind = 'earring'; S.ear = { ...SMALL }; S.marks = []; S.size = 0; L.fillPresets(); L.redrawPresets(); L.loadShape(KEY); L.showTab('earring'); L.commit(); };
  btn.onclick = enter; wrap('loadShape', () => { S.ear = { ...SMALL }; S.gsel = null; L.writeAll({ metal: 's925', finish: 'polish' }); });
  const css = document.createElement('style'); css.textContent = `
  #earPlan{display:none;position:absolute;inset:0;width:100%;height:100%;touch-action:none;background:var(--paper)}
  body.earmode .stage{background:radial-gradient(110% 90% at 50% 30%,#FBF7F3,#E3D9CF)}
  body.earmode #earPlan{display:block}body.earmode #grid,body.earmode #selTools{visibility:hidden}
  body.earmode [data-tab=shape],body.earmode [data-tab=hang],body.earmode [data-tab=depth],body.earmode [data-tab=surface],body.earmode [data-tab=acc],body.earmode [data-tab=engrave],body.earmode [data-tab=stone],body.earmode [data-tab=sheet],body.earmode .seg:has(#symM){display:none!important}
  body.earmode .read input{pointer-events:none;border-bottom-color:transparent}
  body.earmode .tryctl .seg:has(#tryN),body.earmode #tryLen,body.earmode #trySize,body:not(.earmode) #earCtl{display:none!important}
  body.earmode #tryDim{display:none}
  .earst{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px}.earst .pk{width:auto!important;min-width:0!important;font:500 9px/1.1 var(--ui);letter-spacing:-.01em;text-align:center;padding:5px 1px 4px!important}
  .earst .sw{width:18px;height:18px;border-radius:50%;display:block;border:1px solid rgba(0,0,0,.18)}
  .earfit{font-size:12.5px;line-height:1.5;color:var(--ink);margin:0}.earfit b{color:var(--act);font-weight:600}
  .two{display:grid;grid-template-columns:1fr 1fr;gap:4px}.two .b{padding:0 6px}
  #modeE[aria-pressed="true"]{background:var(--act);color:var(--onact)}
  @media (min-width:821px){.earst .pk{font-size:8.5px;letter-spacing:-.03em}}
  @media (max-width:560px){body.earmode .tools{gap:5px;flex-wrap:wrap}body.earmode .tools .seg{padding:1px}body.earmode .tools>.seg:not(:has(#modeC)) button{padding:0 7px;font-size:11px}body.earmode .tools>.seg:has(#modeC){order:5}body.earmode #tryBtn .ic{display:none}body.earmode .tools>.seg:not(:has(#modeC)){flex:1 1 auto;justify-content:space-around}#earCtl .seg button{min-height:32px;padding:0 9px}body.earmode .tryctl{padding:8px 8px 4px}}`; document.head.append(css);
  const tab = document.createElement('button'); tab.type = 'button'; tab.setAttribute('role', 'tab'); tab.dataset.tab = 'earring'; tab.setAttribute('aria-selected', 'false'); tab.hidden = true;
  tab.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.5" r="2.5"/><path d="M12 7v3M12 10c-3 4-4.5 6-4.5 8a4.5 4.5 0 0 0 9 0c0-2-1.500-4-4.500-8z"/></svg>Earring'; $('tipsBtn').before(tab); tab.addEventListener('click', () => L.showTab('earring', true)); TABS.earring = ['earring'];
  const NUM = { eF: ['F', 'Flower width', 4, 16, 0.1], eT: ['t', 'Petal metal', 0.4, 1, 0.05], ePr: ['prong', 'Prong bead', 0.28, 0.9, 0.01], eCup: ['cup', 'Petal curve', 0, 1.6, 0.05], eL: ['L', 'Pear length', 4, 14, 0.1], eW: ['W', 'Pear width', 2.5, 11, 0.1], eG: ['gap', 'Longer link', 0, 8, 0.1], eWi: ['wire', 'Link wire', 0.35, 1, 0.01], eP: ['post', 'Post length', 8, 13, 0.5], ePd: ['postD', 'Post wire', 0.7, 1, 0.05] };
  const row = id => { const [, l, a, b, s] = NUM[id]; return `<div class="row"><label for="${id}">${l}</label><input type="range" id="${id}" min="${a}" max="${b}" step="${s}"><input type="text" id="${id}N" inputmode="decimal" autocomplete="off" class="num" aria-label="${l} in mm"></div>`; };
  const panel = document.createElement('section'); panel.className = 'panel'; panel.dataset.title = 'Earring'; panel.dataset.panel = 'earring'; panel.hidden = true;
  panel.innerHTML = `<div class="grp" data-g="Size"><div class="two"><button type="button" class="b" data-size="small">Small, 5 mm pear</button><button type="button" class="b" data-size="sheet">As the sheet, 12 mm</button></div>${row('eL')}${row('eW')}${row('eF')}${row('ePr')}${row('eG')}</div>
  <div class="grp" data-g="On an average ear"><p class="earfit" id="earFit"></p><div class="two"><button type="button" class="b main" id="earTryB">See it on an ear</button><button type="button" class="b main" id="earStl">Export STL</button></div></div>
  <div class="grp" data-g="Stone and back"><div class="picks earst">${Object.entries(STONES).map(([k, [n, c]]) => `<button type="button" class="pk" data-c="${k}" title="${n}"><span class="sw" style="background:${c}"></span>${{ quartz: 'Quartz', wtop: 'Topaz', rose: 'Rose', citrine: 'Citrine', amethyst: 'Amethyst', blue: 'Blue' }[k]}</button>`).join('')}</div><div class="two" style="margin-top:4px"><button type="button" class="b" data-back="open">Open back, bright</button><button type="button" class="b" data-back="closed">Closed back</button><button type="button" class="b" data-ring="drawn">Ring as the sheet</button><button type="button" class="b" data-ring="turned">Link edge on</button></div><p class="earfit" style="margin-top:6px">Open back: light comes through the stone. The 925 goes on the frame by laser, never across the stone.</p></div>
  <div class="grp" data-g="Metal and post">${row('eT')}${row('eCup')}${row('eWi')}${row('eP')}${row('ePd')}</div>`; document.querySelector('[data-panel="finish"]').after(panel);
  const redo = E => { S.ear = E; L.rebuild(false); L.commit(); paint(); };
  for (const [id, [k]] of Object.entries(NUM)) { const r = $(id), n = $(id + 'N'); r.addEventListener('input', () => { n.value = fmt(+r.value); put(k, +r.value); }); r.addEventListener('change', () => put(k, +r.value, true)); n.addEventListener('change', () => { const x = parseFloat(String(n.value).replace(',', '.')); if (isFinite(x)) put(k, Math.min(+r.max, Math.max(+r.min, x)), true); else paint(); }); }
  panel.querySelectorAll('[data-size]').forEach(b => b.onclick = () => redo({ ...(b.dataset.size === 'sheet' ? SHEET : SMALL), stone: cur().stone, back: cur().back, ring: cur().ring }));
  panel.querySelectorAll('[data-c]').forEach(b => b.onclick = () => redo({ ...cur(), stone: b.dataset.c })); for (const k of ['back', 'ring']) panel.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => redo({ ...cur(), [k]: b.dataset[k] }));
  $('earTryB').onclick = () => $('tryBtn').click(); const sayStl = $('earStl'); sayStl.onclick = async () => { sayStl.textContent = 'Making it…'; await new Promise(r => setTimeout(r, 30)); await $('exportBtn').onclick(); sayStl.textContent = 'Saved, 5 STL files'; setTimeout(() => sayStl.textContent = 'Export STL', 3500); };
  const same = (a, b) => ['F', 'L', 'W', 'gap'].every(k => Math.abs(a[k] - b[k]) < 0.01);
  function paint() { const E = cur(); for (const [id, [k]] of Object.entries(NUM)) { $(id).value = E[k]; if (document.activeElement !== $(id + 'N')) $(id + 'N').value = fmt(E[k]); }
    panel.querySelectorAll('[data-size]').forEach(b => b.setAttribute('aria-pressed', String(same(E, b.dataset.size === 'sheet' ? SHEET : SMALL)))); panel.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === E.stone))); for (const k of ['back', 'ring']) panel.querySelectorAll(`[data-${k}]`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[k] === E[k]))); }
  function note() { const { E, K, F } = now, over = past(K), pearTop = K.hole - (K.pc + E.L / 2); $('earFit').innerHTML = `<b>${Math.round(E.F / EAR.lobeW * 100)}%</b> of the lobe's width is flower. The tip hangs <b>${f1(K.below)} mm</b> below the hole, ${over > 0 ? `<b>${f1(over)} mm</b> past the lobe` : 'still on the lobe'}. ${pearTop >= EAR.holeUp - 1 ? 'The whole pear hangs free under the lobe.' : 'The pear starts on the lobe, so its back touches skin.'} One ear: <b>${F.all.toFixed(2)} g</b> (metal ${F.metal.toFixed(2)}, stone ${F.stone.toFixed(2)}).`; }
  const sizeBtns = seg => { const E = cur(); seg.replaceChildren(...SIZES.map((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n + (i === 0 ? ' mm' : ''); b.setAttribute('aria-pressed', String(Math.abs(E.L - n) < 0.05)); b.onclick = e => { e.stopPropagation(); redo({ ...forPear(n), stone: cur().stone, back: cur().back, ring: cur().ring }); }; return b; })); };
  wrap('sizes', sizeBtns); wrap('reset', () => { paint(); });

  // ---------- STL: each cast part on its own, the stone for reference, and the whole earring together ----------
  wrap('files', ({ stlBytes }) => { const E = cur(), b = made(E, 0.7), m = meshes(b, E, true), base = `Dominic and Jackies ${fmt(E.L)}mm pear`, enc = new TextEncoder(), K = b.K;
    const files = [['1 flower with post', [m.flower]], ['2 link', [m.ring]], ['3 pear setting', [m.setting]], ['stone for reference', [m.stone]], ['whole earring', [m.flower, m.ring, m.setting, m.stone]]].map(([n, p]) => ({ name: `${base} - ${n}.stl`, data: stlBytes(p) }));
    files.push({ name: `${base} - settings.json`, data: enc.encode(JSON.stringify({ design: NAME, units: 'mm', pieces: 'one ear, cast two of each', ...E, total_length: +K.total.toFixed(2), below_piercing: +K.below.toFixed(2) }, null, 1)) }); return { base, files }; });

  const sync = () => { const o = on(); document.body.classList.toggle('earmode', o); btn.setAttribute('aria-pressed', String(o)); tab.hidden = !o; for (const id of ['rH', 'rW', 'rT', 'rG']) $(id).readOnly = o; document.querySelector('#cellL .k').textContent = o ? 'Below hole' : 'With ring';
    if (!o && tab.getAttribute('aria-selected') === 'true') L.showTab('shape'); if (o) { $('modeP').setAttribute('aria-pressed', 'false'); $('symM').parentElement.hidden = false; paint(); drawPlan(); } };
  also('sync', sync); also('mode', sync); sync(); if (/[?&#]earrings?\b/.test(location.search + location.hash)) setTimeout(enter, 0);
}
