import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, Arc, BLU, Dot, Lbl, Pg, RightMark, Seg, Ticks, VIO, view, type Map } from './parts';

// ---------------------------------------------------------------------------------------------
// Figure P: the proof triangle. T = (0,0) (5,0) (2,3), scalene. ×2 and ×3 copies tiled by T and its half-turn G.
// ---------------------------------------------------------------------------------------------
export const T: Pt[] = [[0, 0], [5, 0], [2, 3]];
export const BIG2: Pt[] = [[0, 0], [10, 0], [4, 6]];
export const BIG3: Pt[] = [[0, 0], [15, 0], [6, 9]];
export const GAP: Pt[] = [[5, 0], [7, 3], [2, 3]]; // T turned half a turn
export const add = (p: Pt, v: Pt): Pt => [p[0] + v[0], p[1] + v[1]];
export const shift = (ps: Pt[], v: Pt): Pt[] => ps.map((p) => add(p, v));
export const scl = (ps: Pt[], k: number): Pt[] => ps.map((p) => [p[0] * k, p[1] * k]);
const cen = (ps: Pt[]): Pt => [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length];
export const ID: Map = (p) => p;
export const TEAL = '#14b8c4';
export const PINK = '#e056a8';

/** Pieces of the ×3 tiling, top row first. Rows (top → bottom) hold 1, 3, 5 pieces. */
export type Piece3 = { down: boolean; v: Pt; row: number };
export const PIECES3: Piece3[] = (() => {
  const out: Piece3[] = [];
  for (let j = 2; j >= 0; j--) {
    const row: { x: number; down: boolean; v: Pt }[] = [];
    for (let i = 0; i < 3 - j; i++) row.push({ x: 5 * i + 2 * j, down: false, v: [5 * i + 2 * j, 3 * j] });
    if (j < 2) for (let i = 0; i < 2 - j; i++) row.push({ x: 5 * i + 2 * j + 2, down: true, v: [5 * i + 2 * j, 3 * j] });
    row.sort((a, b) => a.x - b.x);
    row.forEach((r) => out.push({ down: r.down, v: r.v, row: 2 - j }));
  }
  return out;
})();
export const piece3Pts = (p: Piece3): Pt[] => shift(p.down ? GAP : T, p.v);

/** Tiling of the big triangle (k small sides), scaled by s (s = 1 → T itself): list of polygons. */
export const tiling = (k: number, s = 1): Pt[][] => {
  const out: Pt[][] = [];
  for (let j = 0; j < k; j++) for (let i = 0; i < k - j; i++) out.push(shift(scl(T, s), [(5 * i + 2 * j) * s, 3 * j * s]));
  for (let j = 0; j < k - 1; j++) for (let i = 0; i < k - 1 - j; i++) out.push(shift(scl(GAP, s), [(5 * i + 2 * j) * s, 3 * j * s]));
  return out;
};

/** Amber copy with a thin dark edge. */
export const Piece: React.FC<{ p: Pt[]; m: Map; o?: number; fo?: number; stroke?: string; w?: number; dash?: string; fill?: string }> = ({ p, m, o = 1, fo = 0.25, stroke = C.ink, w = 3.5, dash, fill = AMB }) => (
  <Pg p={p} m={m} fill={fill} fo={fo} stroke={stroke} w={w} o={o} dash={dash} />
);

/** A copy of T (stamp in map `from`) travelling to polygon `tgt` in map `to`: it turns (rotS 0→1 = half a turn about its centre) and slides
 * (mvS 0→1). Only rigid moves; at mvS = 1 and a half turn it is exactly the target. */
export const Mover: React.FC<{ from: Map; to: Map; tgt: Pt[]; rotS?: number; mvS: number; start?: Pt; o?: number; fo?: number }> = ({ from, to, tgt, rotS = 0, mvS, start, o = 1, fo = 0.25 }) => {
  if (o <= 0) return null;
  const c0 = from(cen(T));
  const cs = start ?? c0;
  const ct = to(cen(tgt));
  const r = T.map((p) => {
    const q = from(p);
    return [q[0] - c0[0], q[1] - c0[1]] as Pt;
  });
  const th = Math.PI * rotS;
  const c = [cs[0] + (ct[0] - cs[0]) * mvS, cs[1] + (ct[1] - cs[1]) * mvS];
  const pts = r.map((q): Pt => [c[0] + q[0] * Math.cos(th) - q[1] * Math.sin(th), c[1] + q[0] * Math.sin(th) + q[1] * Math.cos(th)]);
  return <Piece p={pts} m={ID} o={o} fo={fo} />;
};

/** Dot + equal ticks on both halves of the side pq (maths points) => "two small sides". */
export const Halves: React.FC<{ p: Pt; q: Pt; m: Map; o: number; color?: string }> = ({ p, q, m, o, color = VIO }) => {
  const mid: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  return (
    <g opacity={o}>
      <Ticks p={m(p)} q={m(mid)} n={1} color={C.ink} />
      <Ticks p={m(mid)} q={m(q)} n={1} color={C.ink} />
      <Dot p={m(mid)} color={color} r={11} />
    </g>
  );
};

/** Angle arcs of T's three angles (1, 2, 3 strokes) at the pixel vertices v = [V0, V1, V2] of a triangle shaped like T (same orientation). */
const ANG: [number, number, number][] = [[0, 56.31, 1], [135, 180, 2], [236.31, 315, 3]];
export const Angles: React.FC<{ v: Pt[]; o?: number | number[]; s?: number; w?: number; color?: string }> = ({ v, o = 1, s = 1, w = 5, color = C.ink }) => (
  <g>
    {ANG.map(([a0, a1, n], i) =>
      Array.from({ length: n }, (_, j) => <Arc key={`${i}${j}`} c={v[i]} r={(34 + j * 13) * s} a0={a0} a1={a1} color={color} w={w} o={Array.isArray(o) ? o[i] : o} />),
    )}
  </g>
);
export const verts = (m: Map, k: number): Pt[] => scl(T, k).map(m);

/** Two chevrons ">" along p→q at its middle (parallel mark), pixel points. */
export const ParMark: React.FC<{ p: Pt; q: Pt; o?: number; color?: string }> = ({ p, q, o = 1, color = C.red }) => {
  if (o <= 0) return null;
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const u: Pt = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  const n: Pt = [-u[1], u[0]];
  const c: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const ch = (d: number) => {
    const t: Pt = [c[0] + u[0] * (d + 12), c[1] + u[1] * (d + 12)];
    const a: Pt = [c[0] + u[0] * (d - 10) + n[0] * 16, c[1] + u[1] * (d - 10) + n[1] * 16];
    const b: Pt = [c[0] + u[0] * (d - 10) - n[0] * 16, c[1] + u[1] * (d - 10) - n[1] * 16];
    return `M ${a[0]} ${a[1]} L ${t[0]} ${t[1]} L ${b[0]} ${b[1]}`;
  };
  return (
    <g opacity={o} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
      <path d={ch(-10)} />
      <path d={ch(12)} />
    </g>
  );
};

/** Tiny iso cube icon (pixel position, size s). */
export const MiniCube: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 44, o = 1 }) => (
  <g opacity={o} stroke={C.ink} strokeWidth={3} strokeLinejoin="round">
    <polygon points={`${x},${y} ${x + s},${y} ${x + s},${y + s} ${x},${y + s}`} fill="#fbd48a" />
    <polygon points={`${x},${y} ${x + s * 0.45},${y - s * 0.35} ${x + s * 1.45},${y - s * 0.35} ${x + s},${y}`} fill="#fde8bd" />
    <polygon points={`${x + s},${y} ${x + s * 1.45},${y - s * 0.35} ${x + s * 1.45},${y + s * 0.65} ${x + s},${y + s}`} fill="#f0bd62" />
  </g>
);

// ---------------------------------------------------------------------------------------------
// Figure S: the shadows. Tree (0,0)-(0,27) with shadow to (18,0); girl (24,0)-(24,6) with shadow to (28,0). Rays slope -3/2.
// ---------------------------------------------------------------------------------------------
export const SMAP = view(150, 770, 21);
const SUN = '#e6b800';
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export type FigSProps = {
  m: Map;
  g?: number; // girl's shadow growth 0..1
  t?: number; // tree's shadow growth 0..1
  l6?: number;
  l4?: number;
  l18?: number;
  lq?: number;
  q?: string;
  qColor?: string;
  girlTint?: number;
  treeLine?: number;
  treeFill?: number;
  right?: number;
  arcs?: number;
  sun?: number;
  size?: number;
  children?: React.ReactNode;
};
export const FigS: React.FC<FigSProps> = ({ m, g = 1, t = 1, l6 = 1, l4 = 1, l18 = 1, lq = 1, q = '?', qColor = C.muted, girlTint = 0, treeLine = 0, treeFill = 0, right = 0, arcs = 0, sun = 1, size = 48, children }) => {
  const u = m([1, 0])[0] - m([0, 0])[0];
  const P = (x: number, y: number) => m([x, y]);
  const lw = (v: number) => Math.max(2, (v * u) / 21);
  const rg = clamp01((g - 0.9) / 0.1);
  const rt = clamp01((t - 0.9) / 0.1);
  const sunC = P(-3.5, 29.5);
  return (
    <g>
      <Pg p={[[24, 0], [28, 0], [24, 6]]} m={m} fill={AMB} fo={0.28} stroke={AMB} w={lw(7)} o={girlTint} />
      <Pg p={[[0, 0], [18, 0], [0, 27]]} m={m} fill={C.green} fo={0.4 * treeFill} stroke={BLU} w={lw(8)} o={Math.max(treeLine, treeFill)} />
      {/* ground + shadows */}
      <Seg a={P(-2, 0)} b={P(31, 0)} color="#b5bac6" w={lw(5)} />
      {t > 0 && <Seg a={P(0, 0)} b={P(18 * t, 0)} color="#5b6170" w={lw(11)} o={0.75} />}
      {g > 0 && <Seg a={P(24, 0)} b={P(24 + 4 * g, 0)} color="#5b6170" w={lw(11)} o={0.75} />}
      {/* sun rays */}
      <Seg a={P(0, 27)} b={P(18, 0)} color={SUN} w={lw(5)} dash="12 10" o={rt} />
      <Seg a={P(24, 6)} b={P(28, 0)} color={SUN} w={lw(5)} dash="12 10" o={rg} />
      {/* tree */}
      <Seg a={P(0, 0)} b={P(0, 25.5)} color="#8b5e34" w={lw(11)} />
      <circle cx={P(0, 26.2)[0]} cy={P(0, 26.2)[1]} r={2.6 * u} fill="#86c79a" stroke="#4f9a68" strokeWidth={lw(4)} />
      {/* girl */}
      <Seg a={P(23.75, 0)} b={P(23.75, 2.5)} color="#555" w={lw(5)} />
      <Seg a={P(24.25, 0)} b={P(24.25, 2.5)} color="#555" w={lw(5)} />
      <polygon points={[P(23.2, 2.4), P(24.8, 2.4), P(24, 4.7)].map((p) => p.join(',')).join(' ')} fill={PINK} />
      <Seg a={P(23.3, 3.6)} b={P(24.7, 3.6)} color="#555" w={lw(5)} />
      <circle cx={P(24, 5.3)[0]} cy={P(24, 5.3)[1]} r={0.7 * u} fill="#f1c9a5" stroke="#555" strokeWidth={lw(3)} />
      {/* sun */}
      {sun > 0 && (
        <g opacity={sun}>
          <circle cx={sunC[0]} cy={sunC[1]} r={1.3 * u} fill="#fcd34d" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i * Math.PI) / 4;
            return <line key={i} x1={sunC[0] + Math.cos(a) * 1.8 * u} y1={sunC[1] + Math.sin(a) * 1.8 * u} x2={sunC[0] + Math.cos(a) * 2.4 * u} y2={sunC[1] + Math.sin(a) * 2.4 * u} stroke="#fcd34d" strokeWidth={lw(5)} strokeLinecap="round" />;
          })}
        </g>
      )}
      {/* right angles + sun angles */}
      <RightMark at={P(0, 0)} toward={P(0, 1)} along={P(1, 0)} o={right} s={Math.max(14, 1.1 * u)} />
      <RightMark at={P(24, 0)} toward={P(24, 1)} along={P(25, 0)} o={right} s={Math.max(14, 1.1 * u)} />
      {[18, 28].map((x) => (
        <g key={x}>
          <Arc c={P(x, 0)} r={2.8 * u} a0={123.69} a1={180} color={C.ink} w={lw(5)} o={arcs} />
          <Arc c={P(x, 0)} r={3.5 * u} a0={123.69} a1={180} color={C.ink} w={lw(5)} o={arcs} />
        </g>
      ))}
      {/* labels */}
      <Lbl p={P(22.8, 3)} text="6 ft" anchor="end" size={size} o={l6} />
      <Lbl p={P(26, -2.2)} text="4 ft" size={size} o={l4} />
      <Lbl p={P(9, -2.2)} text="18 ft" size={size} o={l18} />
      <Lbl p={q === '?' ? P(-1.6, 13.5) : P(1.4, 13.5)} text={q} anchor={q === '?' ? 'end' : 'start'} size={q === '?' ? size * 1.9 : size * 1.2} color={qColor} o={lq} />
      {children}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Figure E2: the square in the triangle. B (0,0), C (15,0), A (6,10), foot H (6,0); square side 6 (never labelled before the reveal).
// ---------------------------------------------------------------------------------------------
export const E2A: Pt = [6, 10];
export const E2B: Pt = [0, 0];
export const E2C: Pt = [15, 0];
export const E2H: Pt = [6, 0];
export const SQ: Pt[] = [[3.6, 0], [9.6, 0], [9.6, 6], [3.6, 6]];
export const E2TOP: Pt[] = [[6, 10], [3.6, 6], [9.6, 6]];

export const FigE2: React.FC<{
  m: Map;
  id?: string;
  tri?: number;
  h?: number; // dashed height
  sq?: number; // square rises 0..1
  letters?: number;
  top?: number; // amber top triangle
  big?: number; // blue outline of ABC
  par?: number;
  split?: number; // green top part of the height
  ghost?: number;
  children?: React.ReactNode;
}> = ({ m, id = 'e2', tri = 1, h = 1, sq = 1, letters = 1, top = 0, big = 0, par = 0, split = 0, ghost = 0, children }) => {
  const u = m([1, 0])[0] - m([0, 0])[0];
  const A = m(E2A);
  const B = m(E2B);
  const Cc = m(E2C);
  const H = m(E2H);
  const lb = (p: Pt, text: string, dx: number, dy: number) => <Lbl p={[p[0] + dx, p[1] + dy]} text={text} o={letters} size={52} />;
  const top0 = m([0, 6 * sq])[1];
  const sqTop = m([0, 6])[1];
  return (
    <g>
      <defs>
        <clipPath id={`${id}-sq`}>
          <rect x={m([3, 0])[0]} y={top0 - 2} width={7 * u} height={Math.max(0, B[1] - top0 + 4)} />
        </clipPath>
        <clipPath id={`${id}-gh`}>
          <rect x={0} y={112} width={1920} height={1000} />
        </clipPath>
      </defs>
      <Pg p={E2TOP} m={m} fill={AMB} fo={0.3} stroke={AMB} w={8} o={top} />
      <g clipPath={`url(#${id}-sq)`}>
        <Pg p={SQ} m={m} fill="#d9dde6" fo={0.85} stroke={C.ink} w={6} />
      </g>
      <Pg p={[E2A, E2B, E2C]} m={m} stroke={C.ink} w={7} o={tri} />
      <Pg p={[E2A, E2B, E2C]} m={m} stroke={BLU} w={9} o={big} />
      {h > 0 && <Seg a={A} b={[A[0], A[1] + (H[1] - A[1]) * h]} color={C.ink} w={5} dash="12 10" />}
      <Seg a={m([6, 10])} b={m([6, 6])} color={C.primary} w={12} o={split} />
      <g clipPath={`url(#${id}-gh)`} opacity={ghost}>
        <Pg p={[[1, 0], [11, 0], [11, 10], [1, 10]]} m={m} stroke={C.red} w={7} dash="16 12" />
        <Pg p={[[0, 0], [15, 0], [15, 15], [0, 15]]} m={m} stroke={C.red} w={7} dash="16 12" />
      </g>
      <ParMark p={m([3.6, 6])} q={m([9.6, 6])} o={par} />
      <ParMark p={B} q={Cc} o={par} />
      {lb(A, 'A', 0, -44)}
      {lb(B, 'B', -40, 28)}
      {lb(Cc, 'C', 40, 28)}
      {children}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Figure E3: the bowtie trapezoid. A (0,0), B (10,0), C (7,8), D (1,8); diagonals meet at P = (35/8, 5).
// Areas (true to scale): DPC 9, APB 25, APD 15, BPC 15, total 64.
// ---------------------------------------------------------------------------------------------
export const E3A: Pt = [0, 0];
export const E3B: Pt = [10, 0];
export const E3C: Pt = [7, 8];
export const E3D: Pt = [1, 8];
export const E3P: Pt = [35 / 8, 5];

export const FigE3: React.FC<{
  m: Map;
  tri?: number;
  diag?: number;
  letters?: number;
  p?: number; // P label + dot
  dpc?: number; // amber tint
  apb?: number; // blue tint
  apd?: number; // green tint
  bpc?: number;
  full?: number; // success fill of the whole trapezoid
  par?: number;
  size?: number;
  children?: React.ReactNode;
}> = ({ m, tri = 1, diag = 1, letters = 1, p = 1, dpc = 0, apb = 0, apd = 0, bpc = 0, full = 0, par = 0, size = 52, children }) => {
  const [A, B, Cc, D, Pp] = [E3A, E3B, E3C, E3D, E3P].map(m) as Pt[];
  const lb = (q: Pt, text: string, dx: number, dy: number) => <Lbl p={[q[0] + dx, q[1] + dy]} text={text} o={letters} size={size} />;
  const k = (m([1, 0])[0] - m([0, 0])[0]) / 60;
  return (
    <g>
      <Pg p={[E3A, E3B, E3C, E3D]} m={m} fill={C.green} fo={0.4} stroke="none" o={full} />
      <Pg p={[E3D, E3P, E3C]} m={m} fill={AMB} fo={0.3} stroke={AMB} w={7} o={dpc} />
      <Pg p={[E3A, E3P, E3B]} m={m} fill={BLU} fo={0.22} stroke={BLU} w={7} o={apb} />
      <Pg p={[E3A, E3P, E3D]} m={m} fill={C.primary} fo={0.3} stroke={C.primary} w={7} o={apd} />
      <Pg p={[E3B, E3P, E3C]} m={m} fill={C.primary} fo={0.3} stroke={C.primary} w={7} o={bpc} />
      <Pg p={[E3A, E3B, E3C, E3D]} m={m} stroke={C.ink} w={7} o={tri} />
      {diag > 0 && <Seg a={A} b={[A[0] + (Cc[0] - A[0]) * diag, A[1] + (Cc[1] - A[1]) * diag]} color={C.ink} w={6} />}
      {diag > 0 && <Seg a={B} b={[B[0] + (D[0] - B[0]) * diag, B[1] + (D[1] - B[1]) * diag]} color={C.ink} w={6} />}
      <Dot p={Pp} color={C.ink} r={9} o={p} />
      <ParMark p={A} q={B} o={par} />
      <ParMark p={D} q={Cc} o={par} />
      {lb(A, 'A', -40 * k, 30 * k)}
      {lb(B, 'B', 40 * k, 30 * k)}
      {lb(Cc, 'C', 40 * k, -30 * k)}
      {lb(D, 'D', -40 * k, -30 * k)}
      <Lbl p={[Pp[0] - 44 * k, Pp[1] + 4 * k]} text="P" o={p} size={size} />
      {children}
    </g>
  );
};
