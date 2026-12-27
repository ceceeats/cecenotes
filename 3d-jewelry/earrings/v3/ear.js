// A woman's right ear seen from the side, drawn at true size in mm: 59 mm tall, 31 mm wide, with a small round lobe (16 mm wide, 16 mm from the notch to its lower edge).
// 0,0 is the piercing, in the middle of the lobe, 7 mm above its lower edge. The face is to the right.
export const EAR = { h: 59, w: 31, lobeH: 16, lobeW: 16, holeUp: 7 };
const NS = 'http://www.w3.org/2000/svg';
export const E2 = (t, a = {}, ...kids) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); e.append(...kids); return e; };
let uid = 0;
export function drawEar(k = 1) { // k: ear size, 1 = average
  const id = 'er' + (++uid), g = E2('g'), defs = E2('defs'); g.append(defs);
  const blur = (n, d) => defs.append(E2('filter', { id: id + n, filterUnits: 'userSpaceOnUse', x: -45, y: -75, width: 90, height: 110 }, E2('feGaussianBlur', { stdDeviation: d })));
  blur('b1', 0.35); blur('b2', 0.9); blur('b3', 2.2); blur('b4', 5);
  const lg = (n, a, st) => defs.append(E2('linearGradient', { id: id + n, gradientUnits: 'userSpaceOnUse', ...a }, ...st.map(([o, c]) => E2('stop', { offset: o, 'stop-color': c }))));
  lg('sk', { x1: -20, y1: -45, x2: 14, y2: 12 }, [[0, '#F0CDB6'], [0.55, '#EBC3AA'], [1, '#EFC9B2']]); lg('fc', { x1: -40, y1: 0, x2: 60, y2: 0 }, [[0, '#E3B99F'], [0.45, '#EBC6AE'], [1, '#F3D6C2']]);
  // outline of the ear: over the top, down the back edge in one long curve, into a small round lobe that tucks back up to the cheek
  const EDGE = 'M11.2 -30 C12.2 -36 12 -43 7.6 -47.4 C2.8 -52 -5.6 -53 -11.4 -49 C-17.6 -44.8 -20 -37.6 -19.4 -30.6 C-19 -23.4 -17.6 -17.4 -14.6 -12 C-12.4 -8 -10.4 -5 -8.8 -1.6 C-7 2.4 -4.2 7 0.6 7 C5 7 8 3.4 9.4 -1 C10 -3 10.5 -5 10.9 -7', OUT = EDGE + ' L12.4 -13 L13 -27 Z';
  defs.append(E2('clipPath', { id: id + 'c' }, E2('path', { d: OUT }))); lg('ed', { x1: 9.8, y1: 0, x2: 13, y2: 0 }, [[0, '#fff'], [1, '#000']]);
  defs.append(E2('mask', { id: id + 'm', maskUnits: 'userSpaceOnUse', x: -40, y: -60, width: 80, height: 90 }, E2('rect', { x: -40, y: -60, width: 80, height: 90, fill: `url(#${id}ed)` }))); // the front of the ear melts into the cheek
  const P = (d, a) => E2('path', { d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...a }), F = n => `url(#${id}${n})`;
  // ear on the head: soft shadow behind it, then the skin
  const outer = g; { const inner = E2('g', { mask: `url(#${id}m)` }); outer.append(inner); inner.append(P(OUT, { fill: '#A8755A', opacity: 0.45, filter: F('b3'), transform: 'translate(-1.6 1.6)' }), P(OUT, { fill: F('sk') })); g.inner = inner; }
  const c = E2('g', { 'clip-path': F('c') }), S = (d, col, w, o, f) => c.append(P(d, { stroke: col, 'stroke-width': w, opacity: o, filter: F(f) })), A = (d, col, o, f) => c.append(P(d, { fill: col, opacity: o, filter: F(f) }));
  // scapha: the long soft groove between the outer rim and the inner ridge
  A('M7 -42 C1.6 -46.8 -7.2 -47.2 -11.6 -42.2 C-15.4 -37.4 -15.8 -31 -14.2 -25.2 C-12.8 -20.6 -10.4 -16.6 -8.8 -12.6 C-8.6 -15.6 -10 -19.4 -11 -23.6 C-12.2 -29.4 -11.8 -35.4 -8.4 -39.4 C-4.6 -43 2 -42.6 7 -42 Z', '#C0886C', 0.55, 'b2');
  A('M7 -39.8 C3 -41.8 -2.6 -41.2 -5 -37.6 C-6.2 -35.2 -5.8 -33 -4.4 -31.4 C-0.6 -34 4.6 -35.4 8.6 -35.2 Z', '#C48E72', 0.5, 'b2'); // triangular fossa
  A('M9.8 -32.8 C4.8 -33.8 -1.4 -31.2 -3.8 -26.8 C-5.8 -22.2 -4.8 -17 -1.2 -14 C1.2 -12.2 4.2 -11.8 6 -12.6 C7.6 -14.4 9 -17 9.8 -19.8 Z', '#A56B50', 0.68, 'b2'); // concha
  A('M9.2 -25 C5.8 -24.4 4 -21.2 4.6 -18.2 C5.2 -15.8 6.8 -14.8 8.2 -15.8 C9.8 -18.4 10 -22.2 9.2 -25 Z', '#7A4835', 0.62, 'b2');
  S('M11.2 -29.4 C7.2 -29 2.6 -27.8 -0.6 -25.8', '#EFC8B0', 2.3, 0.9, 'b2'); S('M10.6 -30.2 C7 -29.9 3 -28.8 0.4 -27.2', '#FCE9DC', 0.7, 0.7, 'b1'); // root of the rim
  S('M-6.8 -12.2 C-9.2 -16.4 -10 -22 -8 -27.6 C-6.6 -31.4 -3 -34.2 1.2 -35.6 C4.2 -36.6 6.8 -36.9 9 -36.7', '#F4D4BF', 2.6, 0.85, 'b2'); S('M-7.8 -27.8 C-8.6 -32.4 -7.8 -36.8 -5 -40.2', '#F4D4BF', 2.3, 0.75, 'b2'); S('M-8 -16 C-9 -20.4 -8.6 -25 -6.2 -29.2', '#FFF3E9', 0.8, 0.6, 'b2'); // inner ridge and its two arms
  S('M10.8 -33 C11.2 -38.6 9.6 -43.4 5.8 -46.2 C1 -49.8 -5.8 -50.2 -10.8 -46.8 C-16 -43 -17.9 -36.6 -17.3 -30 C-16.7 -24 -14.8 -19.4 -12.6 -15', '#F7DAC7', 3, 0.9, 'b2'); S('M9 -42 C6 -47.4 -2.4 -50.2 -9.4 -46.6 C-14.8 -43.2 -17.3 -37 -16.9 -30.6', '#FFF4EC', 1, 0.75, 'b1'); // outer rim
  S('M7.8 -39.4 C4.8 -44.8 -3.6 -46.8 -9 -43.4 C-13.8 -39.8 -15 -33.6 -13.9 -27.6 C-13.1 -23.6 -11.4 -19.6 -9.8 -15.8', '#9A6249', 0.5, 0.5, 'b1');
  A('M12 -25.8 C8.8 -25.2 7 -22.2 7.2 -19 C7.4 -16.6 9 -15 11 -14.2 L15 -14 L15 -26 Z', '#EEC8B1', 1, 'b1'); S('M10 -24.2 C8 -22.8 7.2 -20.4 7.6 -18.2 C7.9 -16.4 9 -15.2 10.2 -14.6', '#96604A', 0.5, 0.55, 'b1'); S('M11 -23 C9.7 -21.6 9.3 -19.8 9.6 -18', '#FFF3E9', 0.9, 0.55, 'b2'); // tragus
  A('M-5.2 -12.4 C-3.8 -15.4 -0.2 -16.6 2.6 -14.8 C4.4 -13.4 4.4 -11.4 2.8 -10.4 C0.2 -9.2 -4 -9.8 -5.2 -12.4 Z', '#F0CDB7', 1, 'b2'); S('M-3.4 -13.8 C-1.4 -15.4 1.2 -15.2 2.8 -13.8', '#FFF3E9', 0.7, 0.55, 'b2'); S('M4.4 -14.2 C4 -11.8 5.4 -9.4 7.2 -9.6 C8.6 -9.9 9.2 -11.8 9.5 -13.8', '#96604A', 0.6, 0.45, 'b1'); // antitragus and the notch
  // the lobe: small, round and soft, no cartilage
  A('M-4.4 -3.4 C-2.4 -6 3.6 -6 6 -3.6 C6.8 -0.6 4 4.2 0.2 4.4 C-3 4.2 -5 0 -4.4 -3.4 Z', '#FBE3D4', 0.7, 'b3'); S('M-7 0.6 C-5.4 4.2 -3 6.2 0.4 6.2 C4 6.2 7 3.4 8.4 -0.6', '#BC8469', 0.9, 0.35, 'b2');
  g.inner.append(c); g.append(P(EDGE, { stroke: '#B07D63', 'stroke-width': 0.28, opacity: 0.6 }));
  g.setAttribute('transform', `scale(${k})`); return g; }
// the side of the face behind the ear: cheek, the back of the jaw and the neck
export function drawFace(box, k = 1) { const id = 'fc' + (++uid), [x, y, w, h] = box, g = E2('g'), J = `M${x + w + 5} ${46 * k} C${34 * k} ${42 * k} ${14 * k} ${34 * k} ${5 * k} ${22 * k} C${1 * k} ${15 * k} ${1 * k} ${8 * k} ${2 * k} ${0}`;
  g.append(E2('defs', {}, E2('linearGradient', { id: id + 'g', x1: 0, x2: 1, y1: 0, y2: 0 }, E2('stop', { offset: 0, 'stop-color': '#DDB398' }), E2('stop', { offset: 0.5, 'stop-color': '#EBC5AD' }), E2('stop', { offset: 1, 'stop-color': '#F4D8C5' })), E2('filter', { id: id + 'f', x: '-30%', y: '-30%', width: '160%', height: '160%' }, E2('feGaussianBlur', { stdDeviation: 3.4 }))),
    E2('rect', { x: x - 60, y: y - 60, width: w + 120, height: h + 120, fill: `url(#${id}g)` }), E2('path', { d: J + ` L${2 * k} ${y + h + 40} L${x + w + 40} ${y + h + 40} Z`, fill: '#C08F74', opacity: 0.42, filter: `url(#${id}f)` }), E2('path', { d: J, fill: 'none', stroke: '#A87459', 'stroke-width': 2.4, opacity: 0.35, filter: `url(#${id}f)` }));
  return g; }
