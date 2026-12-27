// Earring geometry v3 (mm). The outlines are traced from the design sheet by pixel: petal width along its length, petal angles and tilt, the pear curve, bead, ring and prong sizes. L is the pear length.
// y up, x right, z toward the person looking at the ear. The heart of the flower is 0,0,0.
const { min, max, abs, hypot, sqrt, sin, cos, PI, floor, ceil, round, atan2 } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const cap = (x, y, z, a, b, r, r2 = r) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1), 0, 1); return hypot(px - bx * t, py - by * t, pz - bz * t) - r - (r2 - r) * t; };

function table(poly, x0, x1, y0, y1, h) { const nx = ceil((x1 - x0) / h) + 1, ny = ceil((y1 - y0) / h) + 1, a = new Float32Array(nx * ny), n = poly.length;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * h, y = y0 + j * h; let d = 1e9, ins = false;
    for (let k = 0, m = n - 1; k < n; m = k++) { const p = poly[m], q = poly[k], ex = q[0] - p[0], ey = q[1] - p[1], t = clamp(((x - p[0]) * ex + (y - p[1]) * ey) / (ex * ex + ey * ey || 1), 0, 1), dx = p[0] + ex * t - x, dy = p[1] + ey * t - y; d = min(d, dx * dx + dy * dy);
      if ((q[1] > y) !== (p[1] > y) && x < (p[0] - q[0]) * (y - q[1]) / (p[1] - q[1]) + q[0]) ins = !ins; }
    a[j * nx + i] = (ins ? -1 : 1) * sqrt(d); }
  return (x, y) => { const fx = clamp(x, x0, x1), fy = clamp(y, y0, y1), u = min((fx - x0) / h, nx - 1.001), v = min((fy - y0) / h, ny - 1.001), i = u | 0, j = v | 0, s = u - i, t = v - j, k = j * nx + i;
    return (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + nx] * (1 - s) + a[k + nx + 1] * s) * t + hypot(x - fx, y - fy); }; }

// ---------- one petal, on a unit radius ----------
// traced half width along the petal (u from heart to tip), averaged over all five petals of the sheet. The tip is round, not pointed.
const PET = [[0, 0.05], [0.1, 0.1], [0.2, 0.162], [0.3, 0.222], [0.4, 0.27], [0.5, 0.297], [0.6, 0.298], [0.65, 0.291], [0.7, 0.275], [0.75, 0.254], [0.8, 0.227], [0.85, 0.192], [0.9, 0.151], [0.94, 0.114], [0.97, 0.079], [1, 0]].map(([u, h]) => [1 - sqrt(1 - u), h]); // stored on a square root scale so the tip closes in a true curve
const petHalf = u0 => { const u = 1 - sqrt(1 - clamp(u0, 0, 1)); let i = 0; while (i < PET.length - 2 && u > PET[i + 1][0]) i++; const p = PET, P0 = p[max(0, i - 1)], P1 = p[i], P2 = p[i + 1], P3 = p[min(p.length - 1, i + 2)], w = P2[0] - P1[0], t = (u - P1[0]) / w, m1 = i ? (P2[1] - P0[1]) / (P2[0] - P0[0]) * w : (P2[1] - P1[1]), m2 = i === p.length - 2 ? (P2[1] - P1[1]) : (P3[1] - P1[1]) / (P3[0] - P1[0]) * w, t2 = t * t, t3 = t2 * t;
  return max(0, (2 * t3 - 3 * t2 + 1) * P1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * P2[1] + (t3 - t2) * m2); };
export const petalLine = (n = 48) => { const a = [], U = i => 1 - (1 - i / n) ** 2; for (let i = 0; i <= n; i++) a.push([U(i), -petHalf(U(i))]); for (let i = n - 1; i >= 0; i--) a.push([U(i), petHalf(U(i))]); return a; };
// the five petals as drawn: direction, length and width against the side petals, and how far the tip leans forward (side view)
export const PETALS = [[90, 0.9, 1.08, 0, 1], [11.5, 1, 1, 0.35, 0.68], [168.5, 1, 1, 0.35, 0.68], [-53.5, 0.96, 1.05, 0.33, 0.78], [-126.5, 0.96, 1.05, 0.33, 0.78]].map(([a, l, w, t, c]) => ({ a: a * PI / 180, l, w: w * l, t, c }));
// a spoon with no fold: a round bowl across, the tip curling up, and the whole petal leaning forward
const petZ = (u, v, c, t) => { const r = clamp(u, 0, 1.08), v2 = v * v; return c * (0.27 * (1 - 0.25 * max(0, r - 0.6)) * (v2 / 0.0876) * (0.72 + 0.28 * min(1.6, v2 / 0.0876)) * (0.3 + 0.7 * min(1, r * 2)) + 0.07 * max(0, (r - 0.35) / 0.65) ** 2) + t * r * r * (2.25 - 1.25 * r); };
let petTab = null, rimPts = null;

// pear, point up, centred on its height
export function pearLine(L, W, m = 160) { const raw = []; let mx = 0; for (let k = 0; k < m; k++) { const t = k / m * 2 * PI, x = sin(t) * abs(sin(t / 2)) ** 0.53; raw.push([x, cos(t)]); mx = max(mx, abs(x)); } return raw.map(([x, y]) => [-x / mx * W / 2, y * L / 2]); }

// ---------- sizes, as shares of the pear length ----------
export const design = L => ({ L, W: +(0.705 * L).toFixed(1), F: +(1.225 * L).toFixed(1), gap: 0, t: L < 10 ? 0.5 : 0.6, cup: 1, wire: +max(0.35, 0.053 * L).toFixed(2), prong: +max(0.28, 0.064 * L).toFixed(2), back: 'open', ring: 'drawn', post: L < 10 ? 9 : 8.5, postD: 0.75, stone: 'quartz' });
export const SHEET = design(12), SMALL = design(5);
export function layout(E) {
  const R = E.F / 1.96, Lf = R / 0.628, w = E.wire, t = E.t, rr = max(0.1, 0.033 * R), back = -t - 0.1, Wm = min(E.W, E.L), L = E.L, turned = E.ring === 'turned';
  const gh = 0.008 * Wm, cr = 0.31 * Wm, hb = 0.153 * Wm, hv = 0.115 * Wm, pv = 0.255 * Wm, rb = E.prong, rp = max(0.22, rb * 0.76), wi = max(0.42, 0.132 * E.W);
  // the loops stand edge on, the small round ring hangs between them, all as drawn. (turned: one slim link through two small eyes)
  const we = w * 1.12, iw = w / 2 + 0.05, wa = turned ? max(0.3, w * 0.76) : we, he = turned ? w / 2 + 0.07 : iw, eR = he + wa / 2, lz = turned ? wa / 2 + 0.06 + w / 2 : 0, zL = back + max(0.084 * Lf, turned ? lz + w / 2 + 0.03 : eR + wa / 2);
  let top, bot, jr = 0, jc = 0, yd, yf, lh = 0, tip;
  if (turned) { yf = -0.36 * Lf - eR * 0.4; top = yf - (he - w / 2); bot = top - max(wa * 2 + w + 0.12, 0.13 * Lf) - E.gap; yd = bot - (he - w / 2); jc = (top + bot) / 2; tip = yd - (eR * 0.62 + rb * 0.35); }
  else { jr = max(2 * we + 0.08, 0.125 * L) / 2 + w / 2; top = -0.479 * Lf; const b = top - w / 2 - we / 2, a = -0.35 * Lf; lh = max(0, (a - b) / 2 - eR); yf = b + eR + lh; jc = top - jr - E.gap / 2; bot = jc - jr - E.gap / 2; yd = bot + w / 2 + we / 2 - eR; tip = yd - eR * 0.95; }
  const pc = tip - L / 2, zg = zL + 0.071 * L, yTop = 0.9 * R, yBot = pc - L / 2 - 0.03, hole = 0.3 * R;
  return { R, w, wa, he, eR, lz, lh, zL, yf, jr, jc, top, bot, yd, gh, cr, pv, hb, hv, rb, rp, wi, rr, turned, ball: rb, tip, pc, zg, yTop, yBot, hole, total: yTop - yBot, below: hole - yBot, back };
}

// ---------- the parts as distance fields ----------
const torus = (a, b, c, R, r) => hypot(hypot(a, b) - R, c) - r;
function flower(E, K) {
  if (!petTab) petTab = table(petalLine(90), -0.12, 1.12, -0.5, 0.5, 0.005);
  const { R, wa, eR, zL, yf, lh, hole, back, rr } = K, t = E.t, c = E.cup, k = 0.03 * R, NR = 72;
  // each petal in its own frame. Widths and lengths are the traced ones; the polished edge is a fine wire that follows the petal's curve all the way round the tip
  const P = PETALS.map(q => { const l = q.l * R, w = q.w * R, rin = rr / w, rim = []; for (let i = 0; i <= NR; i++) { const s = 1 - (1 - i / NR) ** 2, u = s * (1 - rr / l), h = max(0, petHalf(s) - rin); rim.push([u * l, i === NR ? 0 : h * w, petZ(u, h, c * q.c, q.t) * R - rr * 0.1]); } return { ...q, ca: cos(q.a), sa: sin(q.a), l, w, rim }; });
  const edge = (p, x, y, z) => { let d = 1e9; const m = p.rim; for (let i = 0; i < NR; i++) { const a = m[i], b = m[i + 1]; if (abs(x - a[0]) > 0.35 * R) continue; const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], j = clamp(((x - a[0]) * ex + (y - a[1]) * ey + (z - a[2]) * ez) / (ex * ex + ey * ey + ez * ez), 0, 1), dx = a[0] + ex * j - x, dy = a[1] + ey * j - y, dz = a[2] + ez * j - z, s = dx * dx + dy * dy + dz * dz; if (s < d) d = s; } return sqrt(d) - rr; };
  const petal = (p, X, Y, z) => { const u = X / p.l, v = abs(Y) / p.w, d2 = petTab(u, v) * p.w + rr * 0.45, q0 = clamp(-d2 / (4 * rr), 0, 1), ht = t * (0.3 + 0.2 * q0 * q0 * (3 - 2 * q0)), zm = petZ(u, v, c * p.c, p.t) * R, e = 0.01, gu = (petZ(u + e, v, c * p.c, p.t) - petZ(u - e, v, c * p.c, p.t)) / (2 * e) * R / p.l, gv = (petZ(u, v + e, c * p.c, p.t) - petZ(u, v - e, c * p.c, p.t)) / (2 * e) * R / p.w, dn = (z - zm) / sqrt(1 + gu * gu + gv * gv), body = smax(d2 * 0.94, abs(dn + ht) - ht, 0.09); return body > max(0.4, rr * 4) ? body - rr * 1.2 : smin(body, edge(p, X, abs(Y), z), 0.05); };
  const b0 = max(0.17, 0.062 * R), b1 = max(0.14, 0.05 * R), q = max(b0 + b1 * 0.98, 0.14 * R), beads = [[0, 0, b0 * 0.8 + 0.02 * R, b0]]; for (let i = 0; i < 6; i++) { const a = PI / 2 + i * PI / 3; beads.push([cos(a) * q, sin(a) * q, b1 * 0.6 + 0.02 * R, b1]); }
  const col = max(0.7, 0.13 * R), pr = E.postD / 2, zEnd = back - E.post, eye = K.turned ? (x, y, z) => torus(x, y - yf, z - zL, eR, wa / 2) : (x, y, z) => torus(max(0, abs(y - yf) - lh), z - zL, x, eR, wa / 2);
  const near = (x, y) => { const a = atan2(y, x); let b = null, m = 9; for (const p of P) { let d = abs(a - p.a); if (d > PI) d = 2 * PI - d; if (d < m) { m = d; b = p; } } return b; };
  return { box: [-R - 0.3, min(yf - lh - eR - wa, -0.86 * R) - 0.3, zEnd - 0.4, R + 0.3, 0.9 * R + 0.35, 0.86 * R * max(0.7, c) + rr + 0.3], satin: (x, y, z, nz) => { const p = near(x, y), X = x * p.ca + y * p.sa, Y = -x * p.sa + y * p.ca, u = X / p.l, v = Y / p.w, r = hypot(x, y); return [nz > 0.12 && r > q * 0.5 && z > petZ(u, abs(v), c * p.c, p.t) * R - 0.12 ? clamp((-petTab(u, abs(v)) * p.w - rr * 1.9) / 0.1, -2, min(2, (r - q) / (b1 * 1.1))) : -2, atan2(v, u + 0.12), u]; },
    f: (x, y, z) => { if (z < back - 1.1) { let d = smax(hypot(x, y - hole) - pr, zEnd - z, pr * 0.9); const g = hypot(hypot(x, y - hole) - pr - 0.03, z - zEnd - 1.8) - 0.1; return smax(d, -g, 0.05); }
      const r = hypot(x, y); let d = 1e9; for (const p of P) { const X = x * p.ca + y * p.sa; if (X < -0.06 * R && r > 0.1 * R) continue; const Y = -x * p.sa + y * p.ca; if (abs(Y) > 0.42 * p.w + 1) { d = min(d, abs(Y) - 0.32 * p.w); continue; } d = smin(d, petal(p, X, Y, z), k); }
      d = smin(d, smax(r - 0.13 * R, abs(z + t / 2 - 0.012 * R) - t / 2, 0.1), 0.08);
      if (r < q + b1 * 3) for (const p of beads) d = smin(d, hypot(x - p[0], y - p[1], z - p[2]) - p[3], 0.025);
      const h2 = hypot(x, y - hole); d = smin(d, smax(h2 - col, abs(z - (back - t * 0.8) / 2) - (-t * 0.8 - back) / 2, 0.08), 0.1); // a neat collar where the post is soldered
      d = smin(d, max(h2 - pr, z + t * 0.8, back - 1.6 - z), 0.14);
      d = smin(d, cap(x, y, z, [0, -0.1 * R, -t * 0.55], [0, yf + lh + eR, zL], wa * 0.5), 0.1); return smin(d, eye(x, y, z), 0.08); } };
}
function link(E, K) { const { w, zL, top, bot, jc, jr, turned, lz } = K; if (!turned) { const g = E.gap / 2; return { box: [-jr - w, jc - jr - g - w, zL - w, jr + w, jc + jr + g + w, zL + w], f: (x, y, z) => hypot(hypot(x, max(0, abs(y - jc) - g)) - jr, z - zL) - w / 2 }; }
  const g = (top - bot) / 2 - lz; return { box: [-w, bot - w, zL - lz - w, w, top + w, zL + lz + w], f: (x, y, z) => hypot(hypot(z - zL, max(0, abs(y - jc) - max(0, g))) - lz, x) - w / 2 }; }
function setting(E, K) {
  const { zL, yd, gh, pv, cr, pc, zg, hb, hv, rb, rp, wi, wa, eR, turned, tip } = K, L = E.L, W = E.W, line = pearLine(L, W, 200), T = table(line, -W / 2 - 1.8, W / 2 + 1.8, -L / 2 - 1.8, L / 2 + 1.8, max(0.04, W / 110));
  const out = 0.03, zt = zg - gh * 1.5, zm = zt - hb, zb = zm - hv, y0 = pc - 0.334 * L, plate = 0.42; let px = 0; for (const p of line) if (abs(p[1] + 0.334 * L) < L * 0.012) px = max(px, p[0]);
  const nx = 0.82, ny = -0.57, foot = 0.8 * wi, pvS = pv / (W / 2), kf = max(0.1, 0.016 * L), zf = zg + max(0.135 * L - rb, rb * 0.6);
  const bar = (x, y, z, X, Y, NX, NY, r, rB) => { const o = r * 0.34, i = rB * 0.1, a = [X + NX * o, Y + NY * o, zb + r * 0.7], b = [X + NX * o, Y + NY * o, zg], c = [X + NX * (o - i), Y + NY * (o - i), zf]; // half sunk into the wall and flowing out of it, up over the stone's edge, ending in a round bead
    return min(cap(x, y, z, a, b, r), cap(x, y, z, b, c, r, rB), cap(x, y, z, a, [X - NX * foot, Y - NY * foot, zb + r * 0.45], r * 0.92, r * 0.62)); };
  return { box: [-W / 2 - rb * 2.4, pc - L / 2 - 0.5, zb - 0.3, W / 2 + rb * 2.4, yd + eR + wa + 0.2, zf + rb + 0.3],
    f: (x, y, z) => { const d2 = T(x, y - pc), below = max(0, zm - z), o = (d2 - out + 0.45 * below) * (below > 0 ? 0.92 : 1); let d = smax(smax(o, z - zt, 0.07), zb - z, 0.14); // a straight polished wall, then a bevel that turns in under the stone
      const inn = d2 + wi; d = smax(d, E.back === 'closed' ? -max(inn, zb + plate - z) : -inn, 0.1);
      if (E.back === 'closed') d = smin(d, smax(d2 + wi * 0.6, abs(z - (zb + plate / 2 - 0.16 * clamp(-d2 / (W / 2), 0, 1))) - plate / 2, 0.08), 0.03);
      d = smin(d, bar(abs(x), y, z, px, y0, nx, ny, rp, rb), kf); d = smin(d, bar(x, y, z, 0, tip - rb * 0.05, 0, 1, rp, rb * 0.96), kf);
      d = smin(d, turned ? torus(x, y - yd, z - zL, eR, wa / 2) : torus(y - yd, z - zL, x, eR, wa / 2), 0.09); if (!turned) d = smin(d, cap(x, y, z, [0, yd - eR, zL], [0, tip - 0.1, zL], wa * 0.6), 0.14);
      const ins = -d2, st = max(z - zg - gh, (zg - gh - z - ins * pvS) * 0.8, d2); return max(d, -(st + 0.0)); } }; // the seat is cut to the stone itself; the prong beads press onto the crown
}

// ---------- distance field to closed mesh (surface nets, skipping empty blocks) ----------
export function mesh({ f, box }, h) {
  const B = 8, nx = ceil((box[3] - box[0]) / h) + 2, ny = ceil((box[4] - box[1]) / h) + 2, nz = ceil((box[5] - box[2]) / h) + 2, X = box[0], Y = box[1], Z = box[2], F = new Float32Array(nx * ny * nz), sy = nx, sz = nx * ny, live = [], lim = h * B * 0.87 * 1.55;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) { const c = f(X + (i + 3.5) * h, Y + (j + 3.5) * h, Z + (k + 3.5) * h), i1 = min(nx, i + B), j1 = min(ny, j + B), k1 = min(nz, k + B), skip = abs(c) > lim; if (!skip) live.push([i, j, k]);
    for (let c2 = k; c2 < k1; c2++) for (let b = j; b < j1; b++) { let q = c2 * sz + b * sy + i; if (skip) F.fill(c, q, q + i1 - i); else for (let a = i; a < i1; a++) F[q++] = f(X + a * h, Y + b * h, Z + c2 * h); } }
  // one point per skin patch in a cell; where two skins pass through the same cell each gets its own point, so the mesh never pinches
  const vi = new Int32Array(nx * ny * nz).fill(-1), multi = new Map(), pos = [], idx = [], v = new Float32Array(8), lab = new Int8Array(8);
  const label = (want, diag) => { let n = 0; for (let m = 0; m < 8; m++) { if ((v[m] < 0) !== want || lab[m] >= 0) continue; const st = [m]; lab[m] = n; while (st.length) { const a = st.pop(); for (let o = 0; o < 8; o++) { const x = a ^ o, one = x === 1 || x === 2 || x === 4; if ((v[o] < 0) === want && lab[o] < 0 && (one || (diag && x !== 7))) { lab[o] = n; st.push(o); } } } n++; } return n; };
  const point = (i, j, k, on) => { let n = 0, ax = 0, ay = 0, az = 0; for (let m = 0; m < 8; m++) for (let e = 0; e < 3; e++) { const o = m | (1 << e); if (o === m || (v[m] < 0) === (v[o] < 0) || (on && !on(m, o))) continue; const t = v[m] / (v[m] - v[o]); ax += (m & 1) + (e === 0 ? t : 0); ay += (m >> 1 & 1) + (e === 1 ? t : 0); az += (m >> 2) + (e === 2 ? t : 0); n++; }
    pos.push(X + (i + ax / n) * h, Y + (j + ay / n) * h, Z + (k + az / n) * h); return pos.length / 3 - 1; };
  const cell = (i, j, k) => { const q = k * sz + j * sy + i; v[0] = F[q]; v[1] = F[q + 1]; v[2] = F[q + sy]; v[3] = F[q + sy + 1]; v[4] = F[q + sz]; v[5] = F[q + sz + 1]; v[6] = F[q + sz + sy]; v[7] = F[q + sz + sy + 1]; let s = 0; for (let m = 0; m < 8; m++) if (v[m] < 0) s |= 1 << m; if (s === 0 || s === 255) return;
    lab.fill(-1); const ni = label(true, false), no = label(false, true); if (ni * no === 1) { vi[q] = point(i, j, k); return; }
    const L2 = lab.slice(), S2 = v.slice(), key = (m, o) => { const a = S2[m] < 0 ? m : o, b = a === m ? o : m; return L2[a] * 8 + L2[b]; }, ks = new Map(), ed = new Int32Array(24).fill(-1);
    for (let m = 0; m < 8; m++) for (let e = 0; e < 3; e++) { const o = m | (1 << e); if (o === m || (v[m] < 0) === (v[o] < 0)) continue; const kk = key(m, o); if (!ks.has(kk)) ks.set(kk, point(i, j, k, (a, b) => key(a, b) === kk)); ed[m * 3 + e] = ks.get(kk); }
    vi[q] = ks.values().next().value; multi.set(q, ed); };
  const at = (q, m, e) => { const d = multi.get(q); return d ? d[m * 3 + e] : vi[q]; };
  const seen = new Uint8Array(ceil(nx / B) * ceil(ny / B) * ceil(nz / B)), bx = ceil(nx / B), by = ceil(ny / B), mark = (a, b, c) => { if (a >= 0 && b >= 0 && c >= 0 && a < bx && b < by && c < ceil(nz / B)) seen[(c * by + b) * bx + a] = 1; }; // cells just outside a live block matter too
  for (const [i, j, k] of live) for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) mark(i / B + a, j / B + b, k / B + c);
  const each = fn => { for (let c = 0; c * B < nz; c++) for (let b = 0; b < by; b++) for (let a = 0; a < bx; a++) if (seen[(c * by + b) * bx + a]) for (let k = c * B; k < min(nz - 1, c * B + B); k++) for (let j = b * B; j < min(ny - 1, b * B + B); j++) for (let i = a * B; i < min(nx - 1, a * B + B); i++) fn(i, j, k); };
  each(cell);
  const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fl) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c); };
  each((i, j, k) => { const q = k * sz + j * sy + i, s = F[q] < 0; if (i && j && k) {
    if (s !== F[q + 1] < 0) quad(at(q - sy - sz, 6, 0), at(q - sz, 4, 0), at(q, 0, 0), at(q - sy, 2, 0), s);
    if (s !== F[q + sy] < 0) quad(at(q - 1 - sz, 5, 1), at(q - 1, 1, 1), at(q, 0, 1), at(q - sz, 4, 1), s);
    if (s !== F[q + sz] < 0) quad(at(q - 1 - sy, 3, 2), at(q - sy, 2, 2), at(q, 0, 2), at(q - 1, 1, 2), s); } });
  { const n = pos.length / 3, par = new Int32Array(n), root = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; }, cnt = new Int32Array(n); for (let i = 0; i < n; i++) par[i] = i; for (let i = 0; i < idx.length; i += 3) { par[root(idx[i])] = root(idx[i + 1]); par[root(idx[i + 2])] = root(idx[i + 1]); }
    for (let i = 0; i < idx.length; i += 3) cnt[root(idx[i])]++; let big = 0; for (let i = 0; i < n; i++) if (cnt[i] > cnt[big]) big = i; if (cnt[big] * 3 < idx.length) { let o = 0; for (let i = 0; i < idx.length; i += 3) if (root(idx[i]) === big) { idx[o++] = idx[i]; idx[o++] = idx[i + 1]; idx[o++] = idx[i + 2]; } idx.length = o; } } // keep the piece itself, drop any trapped speck
  const P = new Float32Array(pos), N = new Float32Array(pos.length), e = h * 0.6;
  for (let i = 0; i < P.length; i += 3) for (let it = 0; it < 2; it++) { const x = P[i], y = P[i + 1], z = P[i + 2], a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e); let gx = a - b - c + d, gy = -a - b + c + d, gz = -a + b - c + d; const l = hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
    if (it) { N[i] = gx; N[i + 1] = gy; N[i + 2] = gz; } else { const s = clamp((a + b + c + d) / 4, -h * 0.4, h * 0.4); P[i] -= gx * s; P[i + 1] -= gy * s; P[i + 2] -= gz * s; } }
  return { pos: P, nor: N, idx: new Uint32Array(idx) };
}

export function volume({ pos: p, idx: ix }) { let v = 0; for (let i = 0; i < ix.length; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3; v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); } return v / 6; }

// ---------- butterfly back: one polished ribbon, flat in the middle and rolled at both ends (bought ready made, shown only) ----------
function butterfly(E, K) { const s = clamp(E.F / 11, 0.82, 1), th = 0.14 * s, r = 0.98 * s, a = r + E.postD / 2 + th * 0.4, z0 = K.back - 4.6 * s, P = [], N = 34; // centre line in y,z
  for (let i = N; i >= 0; i--) { const t = i / N, an = PI / 2 - t * PI * 1.86, q = r * (1 - 0.2 * t * t); P.push([a + cos(an) * q, -r + sin(an) * q + (i ? 0 : 0)]); } const half = P.slice(), all = [...half, ...half.slice().reverse().map(([y, z]) => [-y, z])];
  const pos = [], nor = [], idx = [], M = 20, wd = i => { const t = abs(i / (all.length - 1) * 2 - 1); return (1.2 - 0.25 * t * t) * s; }; // a little narrower at the rolls
  all.forEach((p, i) => { const q = all[max(0, i - 1)], n = all[min(all.length - 1, i + 1)]; let ty = n[0] - q[0], tz = n[1] - q[1]; const l = hypot(ty, tz); ty /= l; tz /= l; const ny = -tz, nz = ty, hw = wd(i);
    for (let j = 0; j < M; j++) { const g = j / M * 2 * PI, cx = abs(cos(g)) ** 0.28 * Math.sign(cos(g)), sx = abs(sin(g)) ** 0.8 * Math.sign(sin(g)), x = cx * hw, h = sx * th; pos.push(x, p[0] + ny * h + K.hole, p[1] + nz * h + z0); const e = abs(cx) > 0.93 ? (abs(cx) - 0.93) / 0.07 : 0, m = Math.sign(sx) * (1 - e) || 0, L = hypot(e, m) || 1; nor.push(Math.sign(cx) * e / L, ny * m / L, nz * m / L); } });
  for (let i = 0; i < all.length - 1; i++) for (let j = 0; j < M; j++) { const a1 = i * M + j, b1 = i * M + (j + 1) % M, c1 = a1 + M, d1 = b1 + M; idx.push(a1, b1, c1, b1, d1, c1); } for (const o of [0, (all.length - 1) * M]) for (let j = 1; j < M - 1; j++) idx.push(o, o + j, o + j + 1);
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: new Uint32Array(idx) }; }

// ---------- the stone: a real pear cut, described by its facet planes [nx, ny, nz, d] with n·p <= d ----------
export function planes(E, K) { const { gh, cr, pv, zg, pc } = K, line = pearLine(E.L * 0.968, E.W * 0.958, 400), n = line.length, cy = -0.12 * E.L, sup = (a, s) => { let m = -1e9; for (const p of line) m = max(m, p[0] * a[0] * s + (cy + (p[1] - cy) * s) * a[1]); return m; };
  const cum = [0]; for (let i = 1; i <= n; i++) cum.push(cum[i - 1] + hypot(line[i % n][0] - line[i - 1][0], line[i % n][1] - line[i - 1][1])); const dir = t => { const s = ((t % 1) + 1) % 1 * cum[n]; let i = 0; while (cum[i + 1] < s) i++; const p = line[(i + n - 3) % n], q = line[(i + 4) % n], x = q[1] - p[1], y = -(q[0] - p[0]), l = hypot(x, y); let a = [x / l, y / l]; if (a[0] * line[i][0] + a[1] * (line[i][1] - cy) < 0) a = [-a[0], -a[1]]; return a; };
  const out = [[0, 0, 1, zg + gh + cr]], add = (a, h1, z1, h2, z2) => { let nx = abs(z2 - z1), nz = (h1 - h2) * Math.sign(z2 - z1); const l = hypot(nx, nz); nx /= l; nz /= l; out.push([a[0] * nx, a[1] * nx, nz, nx * (h1 + a[1] * pc) + nz * (zg + z1)]); }, N = 12, tb = 0.54;
  for (let i = 0; i < N; i++) { const a = dir(i / N); add(a, sup(a, 1), gh, sup(a, tb), gh + cr); const b = dir((i + 0.5) / N); add(b, sup(b, tb) * 1.0 + 0.0, gh + cr * 1.0, sup(b, tb) - 0.3 * E.W, gh + cr * 1.42); for (const o of [0.25, 0.75]) { const c = dir((i + o) / N); add(c, sup(c, 1), gh, sup(c, 0.9), gh + cr * 0.6); } }
  for (let i = 0; i < N; i++) { const a = dir(i / N), hc = cy * a[1]; add(a, sup(a, 1), -gh, hc, -gh - pv); for (const o of [0.25, 0.75]) { const c = dir((i + o) / N), h = cy * c[1]; add(c, sup(c, 1), -gh, h + (sup(c, 1) - h) * 0.2, -gh - pv * 0.87); } }
  return out; }
export function gem(E, K) { const Q = planes(E, K), pos = [], idx = [], key = new Map(), V = p => { const k = p.map(v => round(v * 2000)).join(); if (!key.has(k)) { key.set(k, pos.length / 3); pos.push(...p); } return key.get(k); };
  Q.forEach((q, i) => { const n = q, u = abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], a = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]], l = hypot(...a), b = a.map(v => v / l), c = [n[1] * b[2] - n[2] * b[1], n[2] * b[0] - n[0] * b[2], n[0] * b[1] - n[1] * b[0]], c0 = [0, K.pc, K.zg], h = q[3] - (n[0] * c0[0] + n[1] * c0[1] + n[2] * c0[2]), o = c0.map((v, k) => v + n[k] * h), Z = E.L * 4; let poly = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t]) => o.map((v, k) => v + (b[k] * s + c[k] * t) * Z));
    Q.forEach((m, j) => { if (j === i || !poly.length) return; const r = [], D = p => p[0] * m[0] + p[1] * m[1] + p[2] * m[2] - m[3]; poly.forEach((p, k) => { const w = poly[(k + 1) % poly.length], d1 = D(p), d2 = D(w); if (d1 <= 1e-9) r.push(p); if ((d1 <= 1e-9) !== (d2 <= 1e-9)) { const t = d1 / (d1 - d2); r.push(p.map((v, x) => v + (w[x] - v) * t)); } }); poly = r; });
    const id = poly.map(V).filter((v, k, s) => v !== s[(k + 1) % s.length]); for (let k = 1; k < id.length - 1; k++) idx.push(id[0], id[k], id[k + 1]); });
  const g = { pos: new Float32Array(pos), idx: new Uint32Array(idx) }; if (volume(g) < 0) for (let i = 0; i < idx.length; i += 3) { const t = g.idx[i + 1]; g.idx[i + 1] = g.idx[i + 2]; g.idx[i + 2] = t; } return g; }

// soft shading: how open each point is to the light, read from the shape itself; and which skin is satin
function dress(m, { f, satin }, s) { const n = m.pos.length / 3, sh = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const p = i * 3, x = m.pos[p], y = m.pos[p + 1], z = m.pos[p + 2], a = m.nor[p], b = m.nor[p + 1], c = m.nor[p + 2]; let o = 0, w = 1; for (const h of [0.06, 0.16, 0.36, 0.75]) { const k = h * s; o += w * max(0, k - f(x + a * k, y + b * k, z + c * k)) / k; w *= 0.72; } sh[i * 4] = clamp(1 - o * 0.42, 0.12, 1); sh[i * 4 + 1] = -2; if (satin) { const q = satin(x, y, z, c); sh[i * 4 + 1] = q[0]; sh[i * 4 + 2] = q[1]; sh[i * 4 + 3] = q[2]; } } m.shade = sh; return m; }
export function build(E, q = 1, looks = true) { const K = layout(E), part = (d, h) => { const m = mesh(d, h); return looks ? dress(m, d, clamp(E.L / 6, 0.8, 2)) : m; };
  return { K, flower: part(flower(E, K), clamp(K.R / 82, 0.036, 0.09) * q), ring: part(link(E, K), 0.045 * q), setting: part(setting(E, K), clamp(E.W / 72, 0.046, 0.11) * q), clutch: looks ? butterfly(E, K) : null, stone: gem(E, K), planes: planes(E, K) }; }
