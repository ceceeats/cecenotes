// Earring geometry (mm). Every metal part is a distance field turned into one closed skin, so joins are cast smooth and the STL is watertight.
// y up, x right, z toward the person looking at the ear. The centre of the flower is 0,0.
const { min, max, abs, hypot, sqrt, sin, cos, PI, floor, ceil, round } = Math;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const cap = (x, y, z, a, b, r) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1), 0, 1); return hypot(px - bx * t, py - by * t, pz - bz * t) - r; };

// ---------- flat outlines as distance tables ----------
function table(poly, x0, x1, y0, y1, h) { const nx = ceil((x1 - x0) / h) + 1, ny = ceil((y1 - y0) / h) + 1, a = new Float32Array(nx * ny), n = poly.length;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * h, y = y0 + j * h; let d = 1e9, ins = false;
    for (let k = 0, m = n - 1; k < n; m = k++) { const p = poly[m], q = poly[k], ex = q[0] - p[0], ey = q[1] - p[1], t = clamp(((x - p[0]) * ex + (y - p[1]) * ey) / (ex * ex + ey * ey || 1), 0, 1), dx = p[0] + ex * t - x, dy = p[1] + ey * t - y; d = min(d, dx * dx + dy * dy);
      if ((q[1] > y) !== (p[1] > y) && x < (p[0] - q[0]) * (y - q[1]) / (p[1] - q[1]) + q[0]) ins = !ins; }
    a[j * nx + i] = (ins ? -1 : 1) * sqrt(d); }
  return (x, y) => { const fx = clamp(x, x0, x1), fy = clamp(y, y0, y1), u = min((fx - x0) / h, nx - 1.001), v = min((fy - y0) / h, ny - 1.001), i = u | 0, j = v | 0, s = u - i, t = v - j, k = j * nx + i;
    return (a[k] * (1 - s) + a[k + 1] * s) * (1 - t) + (a[k + nx] * (1 - s) + a[k + nx + 1] * s) * t + hypot(x - fx, y - fy); }; }

// one frangipani petal on a unit radius: narrow at the heart, widest past the middle, a soft point at the tip
const PET = [[0, 0.07], [0.16, 0.13], [0.34, 0.245], [0.5, 0.306], [0.62, 0.3], [0.76, 0.215], [0.88, 0.108], [1, 0]];
const petHalf = u => { u = clamp(u, 0, 1); let i = 0; while (i < PET.length - 2 && u > PET[i + 1][0]) i++; const p = PET, P0 = p[max(0, i - 1)], P1 = p[i], P2 = p[i + 1], P3 = p[min(p.length - 1, i + 2)], w = P2[0] - P1[0], t = (u - P1[0]) / w, m1 = (P2[1] - P0[1]) / (P2[0] - P0[0] || 1) * w, m2 = i === p.length - 2 ? (P2[1] - P1[1]) : (P3[1] - P1[1]) / (P3[0] - P1[0]) * w, t2 = t * t, t3 = t2 * t;
  return max(0, (2 * t3 - 3 * t2 + 1) * P1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * P2[1] + (t3 - t2) * m2); };
export const petalLine = (n = 48) => { const a = []; for (let i = 0; i <= n; i++) a.push([i / n, -petHalf(i / n)]); for (let i = n; i >= 0; i--) a.push([i / n, petHalf(i / n)]); return a; };
let petTab = null;

// pear, point up, centred on its height
export function pearLine(L, W, m = 160) { const raw = []; let mx = 0; for (let k = 0; k < m; k++) { const t = k / m * 2 * PI, x = sin(t) * pow0(sin(t / 2), 1.0); raw.push([x, cos(t)]); mx = max(mx, abs(x)); }
  return raw.map(([x, y]) => [-x / mx * W / 2, y * L / 2]); }
const pow0 = (a, b) => abs(a) ** b;

// ---------- sizes that follow from the design numbers ----------
export const SHEET = { F: 10, L: 12, W: 8.5, gap: 0, t: 0.7, cup: 1, wire: 0.7, back: 'closed', post: 10, postD: 0.8, stone: 'quartz' };
export const SMALL = { F: 6.5, L: 5, W: 3.5, gap: 0, t: 0.6, cup: 1, wire: 0.5, back: 'closed', post: 10, postD: 0.8, stone: 'quartz' };
export function layout(E) {
  const R = E.F / 2 / 0.951, w = E.wire, ri = w / 2 + 0.2, zL = max(0.12, ri + w - E.t / 2 - 0.12); // R: petal length, so F is the true width across the petals
  const yl = -(0.60 * R + ri + w / 2), jr = w + 0.22; // loop on the flower, then the jump ring's inside radius
  const top = yl - ri + w / 2, jc = top - jr - w / 2 - E.gap / 2, bot = jc - jr - w / 2 - E.gap / 2, yd = bot + w / 2 - ri;
  const Wm = min(E.W, E.L), gh = 0.02 * Wm, cr = 0.16 * Wm, pv = 0.42 * Wm, ball = clamp(0.085 * E.W, 0.36, 0.72), plate = E.back === 'closed' ? 0.5 : 0;
  const pc = yd - ri - w / 2 - ball * 0.75 - E.L / 2, zg = zL + 0.25 * pv; // pear centre height, girdle depth
  const yTop = R, yBot = pc - E.L / 2 - 0.12, hole = 0.1 * E.F;
  return { R, w, ri, zL, yl, jr, jc, top, bot, yd, gh, cr, pv, ball, plate, pc, zg, yTop, yBot, hole, total: yTop - yBot, below: hole - yBot, back: -E.t / 2 - 0.1 };
}

// ---------- the parts as distance fields ----------
function flower(E, K) {
  if (!petTab) petTab = table(petalLine(), -0.12, 1.12, -0.5, 0.5, 0.008);
  const { R, w, ri, zL, yl, hole } = K, t = E.t, H = 0.24 * R * E.cup, C = 0.12 * R * E.cup, rr = t * 0.42, br = max(0.2, 0.036 * E.F), hub = 0.2 * R, k = 0.05 * R, A = [];
  for (let i = 0; i < 5; i++) { const a = PI / 2 + i * 2 * PI / 5; A.push([cos(a), sin(a)]); }
  const beads = [[0, 0, t * 0.5 + 0.09 * R + br * 0.5]]; for (let i = 0; i < 6; i++) { const a = PI / 6 + i * PI / 3, q = max(br * 2.05, 0.125 * R); beads.push([cos(a) * q, sin(a) * q, t * 0.5 + 0.055 * R + br * 0.25]); }
  const petal = (u, v, z) => { const r = clamp(u, 0, 1), hw = max(0.1, petHalf(r)), q = min(1.15, abs(v) / hw), zm = H * (1.5 * r - 0.85 * r ** 2.4) + C * q * q * min(1, r * 2.2) - 0.0022 * R * cos(v / max(r, 0.12) * 26) * clamp((r - 0.1) * 4, 0, 1) * clamp((1 - q) * 3, 0, 1);
    const d2 = petTab(u, v) * R, dz = z - zm, body = smax(d2 + 0.02, abs(dz) * 0.88 - t * 0.4, t * 0.35), rim = hypot(min(0, d2 + rr) + max(0, d2 + rr), dz * 0.94 - t * 0.3) - rr; return smin(body, rim, 0.05); };
  const loopTop = [0, yl + ri + w / 2, zL], back = K.back;
  return { box: [-R - 0.5, yl - ri - w - 0.3, back - E.post - 0.6, R + 0.5, R + 0.5, H + C + t + 1.4],
    f: (x, y, z) => { let d;
      const pz = back - z; // distance behind the flower
      const post = max(hypot(x, y - hole) - E.postD / 2, z - 0.1, -(z - (back - E.post)) );
      if (pz > 0.9) d = post; else { d = 1e9; const rh = hypot(x, y);
        for (const [ca, sa] of A) { const u = (x * ca + y * sa) / R, v = (-x * sa + y * ca) / R; if (u < -0.15) continue; d = smin(d, petal(u, v, z), k); }
        d = smin(d, smax(rh - hub, abs(z - 0.02 * R) - t * 0.55, t * 0.5), 0.12); // the heart
        for (const b of beads) d = smin(d, hypot(x - b[0], y - b[1], z - b[2]) - br, 0.05);
        d = smin(d, smax(hypot(x, y - hole) - max(1.1, 0.11 * E.F), abs(z - back - t * 0.3) - t * 0.3, 0.1), 0.1); // flat pad that rests on the ear
        d = smin(d, cap(x, y, z, [0, -0.1 * R, back + w * 0.55], loopTop, w * 0.5), 0.18); // stem between the two lower petals
        d = smin(d, hypot(hypot(y - yl, z - zL) - ri - w / 2, x) - w / 2, 0.08); // loop, turned
        d = smin(d, post, 0.35); }
      const gz = z - (back - E.post + 1.8), gr = hypot(x, y - hole) - E.postD / 2; d = smax(d, -(hypot(gz, gr) - 0.13), 0.04); // groove the clutch clicks into
      return smax(d, back - E.post - z, 0.3); } };
}
function jumpRing(E, K) { const { w, jr, jc, zL } = K, g = E.gap / 2, r = jr + w / 2; return { box: [-r - w, jc - r - g - w, zL - w, r + w, jc + r + g + w, zL + w], f: (x, y, z) => hypot(hypot(x, max(0, abs(y - jc) - g)) - r, z - zL) - w / 2 }; }
function setting(E, K) {
  const { w, ri, zL, yd, gh, pv, cr, ball, plate, pc, zg } = K, L = E.L, W = E.W, line = pearLine(L, W), T = table(line, -W / 2 - 1.6, W / 2 + 1.6, -L / 2 - 1.6, L / 2 + 1.6, max(0.045, W / 90));
  const wall = clamp(0.05 * W + 0.22, 0.36, 0.62), out = 0.1, zs = zg - gh, zt = zs - 0.06, zb = E.back === 'closed' ? zt - pv - 0.08 - plate : zt - max(0.9, pv * 0.62), H = zt - zb, tip = [0, pc + L / 2 - ball * 0.25];
  const y0 = pc - 0.33 * L; let px = 0; for (const p of line) if (abs(p[1] + 0.33 * L) < L * 0.02) px = max(px, p[0]); const pr = ball * 0.72, zp = zg + gh + ball * 0.3;
  const pavSlope = 0.86, clr = 0.03; // the seat is cut to the stone's own underside
  return { line, box: [-W / 2 - 1.5, pc - L / 2 - 0.8, zb - 0.4, W / 2 + 1.5, yd + ri + w + 0.3, zg + gh + cr + ball + 0.5],
    f: (x, y, z) => { const d2 = T(x, y - pc), tz = clamp((zt - z) / H, 0, 1), o = d2 - out + 0.1 * tz * tz * H * 0.6; let d = smax(o, abs(z - (zt + zb) / 2) - H / 2, 0.18);
      const inn = o + wall; if (E.back === 'closed') d = smax(d, -max(inn, zb + plate - z), 0.06); else d = smax(d, -inn, 0.12);
      { const c = (d2 + clr >= 0 ? 1 : (zs - z) - (-d2) * pavSlope); d = max(d, -max(d2 + clr * 0, c * 0.75, -1e9)); }
      const ax = abs(x);
      d = smin(d, cap(ax, y, z, [px + 0.02, y0, zb + pr], [px + 0.06, y0, zp], pr), 0.1); d = smin(d, hypot(ax - px + ball * 0.12, y - y0, z - zp) - ball, 0.08);
      d = smin(d, cap(x, y, z, [0, tip[1] + ball * 0.5, zb + pr], [0, tip[1] + ball * 0.45, zp], pr), 0.1); d = smin(d, hypot(x, y - tip[1] - ball * 0.1, z - zp) - ball, 0.08);
      d = smin(d, cap(x, y, z, [0, tip[1] + ball * 0.6, zL], [0, yd - ri - w * 0.45, zL], w * 0.55), 0.15);
      return smin(d, hypot(hypot(y - yd, z - zL) - ri - w / 2, x) - w / 2, 0.08); } };
}
function clutch(E, K) { const z0 = K.back - 2.2, y0 = K.hole, pl = 0.13; // butterfly back, shown only (bought ready made)
  return { box: [-1.7, y0 - 2.9, z0 - 2.4, 1.7, y0 + 2.9, z0 + 0.5], f: (x, y, z) => { const yy = abs(y - y0), e = abs(x) - 1.45 * (1 - 0.12 * yy); let d = min(max(yy - 2.0, abs(z - z0) - pl), abs(hypot(yy - 1.25, z - z0 + 1.0) - 1.0) - pl); d = smax(d, e, 0.14); return max(d, -(hypot(x, y - y0) - E.postD / 2 - 0.02)); } }; }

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
  const P = new Float32Array(pos), N = new Float32Array(pos.length), e = h * 0.35;
  for (let i = 0; i < P.length; i += 3) for (let it = 0; it < 2; it++) { const x = P[i], y = P[i + 1], z = P[i + 2], a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e); let gx = a - b - c + d, gy = -a - b + c + d, gz = -a + b - c + d; const l = hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
    if (it) { N[i] = gx; N[i + 1] = gy; N[i + 2] = gz; } else { const s = clamp((a + b + c + d) / 4, -h * 0.4, h * 0.4); P[i] -= gx * s; P[i + 1] -= gy * s; P[i + 2] -= gz * s; } }
  return { pos: P, nor: N, idx: new Uint32Array(idx) };
}

// ---------- the stone: a pear brilliant sitting in the seat ----------
export function gem(E, K) { const line = pearLine(E.L, E.W, 32), n = line.length, z = K.zg, y0 = K.pc, mid = i => { const a = line[i], b = line[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, cy = -0.1 * E.L; // the table and the tip sit low, over the belly of the pear
  const at = (p, s, h) => [p[0] * s, y0 + cy + (p[1] - cy) * s, z + h], { gh, cr, pv } = K, pos = [], idx = []; const add = p => { pos.push(...p); return pos.length / 3 - 1; };
  const ring = (fn) => line.map((p, i) => add(fn(p, i))), tb = line.map((p, i) => i % 2 ? null : add(at(p, 0.55, gh + cr))), st = line.map((p, i) => i % 2 ? add(at(p, 0.80, gh + cr * 0.55)) : null), gt = ring(p => at(p, 0.985, gh)), gb = ring(p => at(p, 0.985, -gh)), pm = line.map((p, i) => i % 4 === 0 ? add(at(p, 0.46, -gh - pv * 0.6)) : null), ct = add(at([0, cy], 0, gh + cr)), cu = add(at([0, cy], 0, -gh - pv));
  const t = (a, b, c) => idx.push(a, b, c);
  for (let i = 0; i < n; i += 2) { const j = (i + 2) % n, k = i + 1, h = (i + 3) % n; t(ct, tb[i], tb[j]); t(tb[i], st[k], tb[j]); t(tb[j], st[k], st[h]); t(st[k], gt[k], gt[j]); t(st[k], gt[j], st[h]); t(st[h], gt[j], gt[h]); }
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; t(gt[i], gb[i], gb[j]); t(gt[i], gb[j], gt[j]); }
  for (let i = 0; i < n; i += 4) { const j = (i + 4) % n; t(pm[i], cu, pm[j]); t(gb[i], pm[i], gb[i + 1]); t(gb[i + 1], pm[i], gb[i + 2]); t(gb[i + 2], pm[i], pm[j]); t(gb[i + 2], pm[j], gb[i + 3]); t(gb[i + 3], pm[j], gb[j]); }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) }; }
export function volume({ pos: p, idx: ix }) { let v = 0; for (let i = 0; i < ix.length; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3; v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); } return v / 6; }
export function build(E, q = 1) { const K = layout(E), h = clamp(E.F / 95, 0.06, 0.1) * q; // q: 1 for looking, bigger while dragging, smaller for the STL
  return { K, flower: mesh(flower(E, K), h), ring: mesh(jumpRing(E, K), min(h, 0.09)), setting: mesh(setting(E, K), clamp(E.L / 80, 0.055, 0.1) * q), clutch: q > 0.7 ? mesh(clutch(E, K), 0.1) : null, stone: gem(E, K) }; }

// how the stone looks: the same facets, with the inner reflections you see through the table painted on (for the picture only, never exported)
export function sparkle(E, K) { const g = gem(E, K), pos = [], col = []; let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, put = (a, b, c, k) => { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) col.push(k, k, k); }, P = i => [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]], top = K.zg + K.gh + K.cr;
  for (let i = 0; i < g.idx.length; i += 3) { const a = P(g.idx[i]), b = P(g.idx[i + 1]), c = P(g.idx[i + 2]); if (abs(a[2] - top) < 1e-4 && abs(b[2] - top) < 1e-4 && abs(c[2] - top) < 1e-4) continue; put(a, b, c, 0.62 + 0.75 * rnd()); }
  const line = pearLine(E.L, E.W, 32), cy = -0.1 * E.L, at = (i, s) => { const p = line[(i + 32) % 32]; return [p[0] * s, K.pc + cy + (p[1] - cy) * s, top]; }, o = at(0, 0), S = [0.17, 0.36, 0.55];
  for (let i = 0; i < 32; i += 4) { put(o, at(i, S[0]), at(i + 4, S[0]), 0.55 + 0.8 * rnd()); put(at(i, S[0]), at(i + 2, S[1]), at(i + 4, S[0]), 0.5 + 0.9 * rnd()); put(at(i, S[0]), at(i - 2, S[1]), at(i + 2, S[1]), 0.5 + 0.9 * rnd()); put(at(i - 2, S[1]), at(i, S[2]), at(i + 2, S[1]), 0.5 + 0.9 * rnd()); }
  for (let i = 0; i < 32; i += 4) for (const j of [0, 2]) { if (j === 0) put(at(i, S[2]), at(i + 2, S[2]), at(i + 2, S[1]), 0.5 + 0.9 * rnd()); else put(at(i + 2, S[2]), at(i + 4, S[2]), at(i + 2, S[1]), 0.5 + 0.9 * rnd()); }
  return { pos: new Float32Array(pos), col: new Float32Array(col) }; }
