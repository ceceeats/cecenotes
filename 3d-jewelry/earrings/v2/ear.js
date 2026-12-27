// A right ear seen from the side, drawn at true size in mm. Average adult woman: 60 mm tall, 31 mm wide, lobe 18 mm tall and 18.5 mm wide (published ear measurements).
// 0,0 is the piercing, in the middle of the lobe, 9 mm above its lower edge. The face is to the right.
export const EAR = { h: 60, w: 31, lobeH: 18, lobeW: 18.5, holeUp: 9 };
const NS = 'http://www.w3.org/2000/svg';
export const E2 = (t, a = {}, ...kids) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); e.append(...kids); return e; };
let uid = 0;
export function drawEar(k = 1) { // k: ear size, 1 = average
  const id = 'er' + (++uid), g = E2('g'), defs = E2('defs'); g.append(defs);
  const blur = (n, d) => defs.append(E2('filter', { id: id + n, filterUnits: 'userSpaceOnUse', x: -45, y: -75, width: 90, height: 110 }, E2('feGaussianBlur', { stdDeviation: d })));
  blur('b1', 0.35); blur('b2', 0.9); blur('b3', 2.2); blur('b4', 5);
  const lg = (n, a, st) => defs.append(E2('linearGradient', { id: id + n, gradientUnits: 'userSpaceOnUse', ...a }, ...st.map(([o, c]) => E2('stop', { offset: o, 'stop-color': c }))));
  lg('sk', { x1: -20, y1: -45, x2: 14, y2: 12 }, [[0, '#F0CDB6'], [0.55, '#EBC3AA'], [1, '#EFC9B2']]); lg('fc', { x1: -40, y1: 0, x2: 60, y2: 0 }, [[0, '#E3B99F'], [0.45, '#EBC6AE'], [1, '#F3D6C2']]);
  // outline of the ear: helix from its root over the top, down the back edge, round the lobe, up to where the lobe meets the cheek
  const OUT = 'M10.6 -31 C11.6 -37 11.2 -43.6 6.6 -47.6 C1.6 -51.8 -6.4 -51.8 -11.6 -48 C-17.4 -43.8 -19.8 -36.6 -19.2 -29.4 C-18.7 -23 -16.6 -18.2 -14.2 -13.2 C-12.4 -9.4 -11 -6.2 -10.2 -2.4 C-9.2 2.6 -6.6 9 -0.6 9 C4.4 9 8.2 5.2 9.3 -0.6 C9.9 -4.2 10.2 -7.4 10.4 -10.4 L12.4 -14 L13 -27 Z';
  defs.append(E2('clipPath', { id: id + 'c' }, E2('path', { d: OUT }))); lg('ed', { x1: 9.8, y1: 0, x2: 13, y2: 0 }, [[0, '#fff'], [1, '#000']]);
  defs.append(E2('mask', { id: id + 'm', maskUnits: 'userSpaceOnUse', x: -40, y: -60, width: 80, height: 90 }, E2('rect', { x: -40, y: -60, width: 80, height: 90, fill: `url(#${id}ed)` }))); // the front of the ear melts into the cheek
  const P = (d, a) => E2('path', { d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...a }), F = n => `url(#${id}${n})`;
  // ear on the head: soft shadow behind it, then the skin
  const outer = g; { const inner = E2('g', { mask: `url(#${id}m)` }); outer.append(inner); inner.append(P(OUT, { fill: '#A8755A', opacity: 0.45, filter: F('b3'), transform: 'translate(-1.6 1.6)' }), P(OUT, { fill: F('sk') })); g.inner = inner; }
  const c = E2('g', { 'clip-path': F('c') }), S = (d, col, w, o, f) => c.append(P(d, { stroke: col, 'stroke-width': w, opacity: o, filter: F(f) })), A = (d, col, o, f) => c.append(P(d, { fill: col, opacity: o, filter: F(f) }));
  // scapha: the long groove between the outer rim and the inner ridge
  A('M6.4 -41.8 C1.2 -46.6 -7.4 -46.8 -11.6 -41.6 C-15.4 -36.6 -15.6 -30.2 -13.8 -24.2 C-12.2 -19.2 -9.6 -14.6 -8.4 -10 C-7.8 -13.6 -9.4 -18.4 -10.6 -23 C-12 -29 -11.6 -35.2 -8.2 -39.2 C-4.4 -43 1.8 -42.6 6.4 -41.8 Z', '#B67E62', 0.62, 'b2');
  // triangular fossa, the hollow between the two arms of the inner ridge
  A('M6.6 -39.8 C2.6 -41.6 -2.6 -41 -5 -37.4 C-6.2 -35 -5.8 -32.6 -4.4 -31 C-0.6 -33.6 4.4 -35.2 8.2 -35 Z', '#B87F63', 0.55, 'b2');
  // concha: the deep bowl, split by the root of the helix, with the ear canal hidden behind the tragus
  A('M9.4 -32.6 C4.6 -33.6 -1.4 -31 -3.6 -26.6 C-5.6 -22 -4.4 -16.4 -0.6 -13.2 C1.8 -11.2 4.6 -10.6 6 -11.4 C7.4 -13.4 8.6 -16 9.4 -19 Z', '#9A6045', 0.78, 'b2');
  A('M9 -24.6 C5.4 -24 3.6 -20.6 4.2 -17.4 C4.8 -14.8 6.6 -13.6 8 -14.6 C9.6 -17.4 9.8 -21.6 9 -24.6 Z', '#6E3E2B', 0.75, 'b2');
  S('M10.8 -29.4 C6.8 -28.8 2.6 -27.6 -0.8 -25.4', '#EDC4AB', 2.5, 0.95, 'b1'); S('M10.4 -30.2 C6.8 -29.8 3 -28.6 0 -26.6', '#FBE6D8', 0.8, 0.8, 'b1'); // crus of the helix
  // antihelix: the inner ridge, one stem that forks into two arms
  S('M-6.4 -9.4 C-9 -14 -9.8 -21 -7.8 -27 C-6.6 -31 -3 -33.8 1 -35.2 C4 -36.2 6.6 -36.6 8.6 -36.4', '#F3D2BC', 2.6, 0.9, 'b2'); S('M-7.6 -27.4 C-8.4 -32 -7.6 -36.4 -4.8 -39.8', '#F3D2BC', 2.4, 0.8, 'b2'); S('M-7.6 -13.6 C-8.8 -18.6 -8.4 -24.2 -6 -28.8', '#FFF1E6', 0.9, 0.75, 'b1');
  // helix: the rolled outer rim, lit along the top and back
  S('M10.4 -33 C10.6 -38.4 9 -43.2 5.2 -46 C0.6 -49.4 -6 -49.4 -10.8 -45.8 C-15.8 -42 -17.6 -35.6 -17 -29 C-16.4 -22.8 -14.4 -18.4 -12.2 -13.6', '#F6D7C3', 3.2, 0.95, 'b1'); S('M8.6 -41.4 C5.6 -47 -2.6 -49.6 -9.4 -45.8 C-14.8 -42.4 -17.2 -36.4 -16.8 -30', '#FFF3EA', 1.1, 0.85, 'b1');
  S('M7.4 -39 C4.4 -44.4 -3.8 -46.2 -9 -42.8 C-13.8 -39.2 -14.8 -32.8 -13.6 -26.8 C-12.8 -22.6 -11 -18.4 -9.6 -14.6', '#8E583F', 0.55, 0.6, 'b1');
  // tragus in front, antitragus behind, the notch between them
  A('M11.6 -25.4 C8.4 -24.8 6.6 -21.8 6.8 -18.4 C7 -15.8 8.6 -14 10.6 -13 L15 -13 L15 -26 Z', '#EDC6AE', 1, 'b1'); S('M9.6 -24 C7.6 -22.4 6.8 -20 7.2 -17.6 C7.5 -15.6 8.6 -14.2 9.9 -13.4', '#8A5139', 0.6, 0.65, 'b1'); S('M10.6 -23 C9.2 -21.4 8.8 -19.4 9.2 -17.4', '#FFF1E6', 1.1, 0.7, 'b1');
  A('M-4.6 -10.8 C-3.4 -14 0.2 -15.4 2.8 -13.6 C4.6 -12.2 4.6 -10 3 -8.8 C0.4 -7.4 -3.4 -8 -4.6 -10.8 Z', '#EFCAB3', 1, 'b2'); S('M-3 -12.2 C-1 -14 1.4 -13.8 3 -12.4', '#FFF1E6', 0.8, 0.7, 'b1'); S('M4.4 -13.4 C4 -11 5.4 -9.6 7 -10 C8.2 -10.4 8.8 -11.8 9 -13', '#8A5139', 0.7, 0.6, 'b1');
  // lobe: soft, no cartilage, gently round
  A('M-6 -3 C-4 -6 3 -6.4 6.4 -4 C8 -1 5 5.6 -0.4 6.2 C-4.6 6 -7 1 -6 -3 Z', '#F9DECD', 0.75, 'b3'); S('M-9.4 0 C-8 5 -5 8.2 -0.6 8.2 C4 8.2 7.6 4.6 8.6 -0.6', '#B47C61', 1.2, 0.42, 'b2'); S('M-9 -6 C-7.4 -8.6 -3 -8 0.4 -7', '#C08A6E', 0.9, 0.35, 'b2');
  g.inner.append(c); g.append(P('M10.6 -31 C11.6 -37 11.2 -43.6 6.6 -47.6 C1.6 -51.8 -6.4 -51.8 -11.6 -48 C-17.4 -43.8 -19.8 -36.6 -19.2 -29.4 C-18.7 -23 -16.6 -18.2 -14.2 -13.2 C-12.4 -9.4 -11 -6.2 -10.2 -2.4 C-9.2 2.6 -6.6 9 -0.6 9 C4.4 9 8.2 5.2 9.3 -0.6 C9.7 -3 10 -5.6 10.2 -8', { stroke: '#A9765C', 'stroke-width': 0.35, opacity: 0.75 }));
  g.setAttribute('transform', `scale(${k})`); return g; }
// the side of the face behind the ear: cheek, the back of the jaw and the neck
export function drawFace(box, k = 1) { const id = 'fc' + (++uid), [x, y, w, h] = box, g = E2('g'), J = `M${x + w + 5} ${46 * k} C${34 * k} ${42 * k} ${14 * k} ${34 * k} ${5 * k} ${22 * k} C${1 * k} ${15 * k} ${1 * k} ${8 * k} ${2 * k} ${0}`;
  g.append(E2('defs', {}, E2('linearGradient', { id: id + 'g', x1: 0, x2: 1, y1: 0, y2: 0 }, E2('stop', { offset: 0, 'stop-color': '#DDB398' }), E2('stop', { offset: 0.5, 'stop-color': '#EBC5AD' }), E2('stop', { offset: 1, 'stop-color': '#F4D8C5' })), E2('filter', { id: id + 'f', x: '-30%', y: '-30%', width: '160%', height: '160%' }, E2('feGaussianBlur', { stdDeviation: 3.4 }))),
    E2('rect', { x: x - 60, y: y - 60, width: w + 120, height: h + 120, fill: `url(#${id}g)` }), E2('path', { d: J + ` L${2 * k} ${y + h + 40} L${x + w + 40} ${y + h + 40} Z`, fill: '#C08F74', opacity: 0.42, filter: `url(#${id}f)` }), E2('path', { d: J, fill: 'none', stroke: '#A87459', 'stroke-width': 2.4, opacity: 0.35, filter: `url(#${id}f)` }));
  return g; }
