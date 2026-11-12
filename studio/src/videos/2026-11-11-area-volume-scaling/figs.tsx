import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, Arc, BLU, Dot, Lbl, Pg, Seg, Ticks, VIO, type Map } from './parts';

// ---------------------------------------------------------------------------------------------
// Figure P: the proof triangle. T = (0,0) (4,0) (1,3); ×2 and ×3 copies tiled by T and its half-turn.
// ---------------------------------------------------------------------------------------------
export const T: Pt[] = [[0, 0], [4, 0], [1, 3]];
export const BIG2: Pt[] = [[0, 0], [8, 0], [2, 6]];
export const BIG3: Pt[] = [[0, 0], [12, 0], [3, 9]];
export const GAP: Pt[] = [[4, 0], [1, 3], [5, 3]]; // P4: T turned half a turn
export const V2: Pt[] = [[0, 0], [4, 0], [1, 3]]; // P1..P3 offsets of the ×2 tiling
export const TILE2: Pt[] = [[0, 0], [4, 0], [1, 3]];
export const add = (p: Pt, v: Pt): Pt => [p[0] + v[0], p[1] + v[1]];
export const shift = (ps: Pt[], v: Pt): Pt[] => ps.map((p) => add(p, v));
const cen = (ps: Pt[]): Pt => [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length];
export const ID: Map = (p) => p;

/** Pieces of the ×3 tiling, top row first: [kind, offset]. Rows (top → bottom) hold 1, 3, 5 pieces. */
export type Piece3 = { down: boolean; v: Pt; row: number };
export const PIECES3: Piece3[] = (() => {
  const out: Piece3[] = [];
  for (let j = 2; j >= 0; j--) {
    const row: { x: number; down: boolean; v: Pt }[] = [];
    for (let i = 0; i < 3 - j; i++) row.push({ x: 4 * i + j, down: false, v: [4 * i + j, 3 * j] });
    if (j < 2) for (let i = 0; i < 2 - j; i++) row.push({ x: 4 * i + j + 2, down: true, v: [4 * i + j, 3 * j] });
    row.sort((a, b) => a.x - b.x);
    row.forEach((r) => out.push({ down: r.down, v: r.v, row: 2 - j }));
  }
  return out;
})();
export const piece3Pts = (p: Piece3): Pt[] => shift(p.down ? GAP : T, p.v);

/** Amber copy with a thin dark edge. */
export const Piece: React.FC<{ p: Pt[]; m: Map; o?: number; fo?: number; stroke?: string; w?: number; dash?: string }> = ({ p, m, o = 1, fo = 0.25, stroke = C.ink, w = 3.5, dash }) => (
  <Pg p={p} m={m} fill={AMB} fo={fo} stroke={stroke} w={w} o={o} dash={dash} />
);

/** A copy of T (stamp spot in map `from`) travelling to polygon `tgt` in map `to`: first it turns (rotS 0→1 = half a turn about
 * its centre), then it slides (mvS 0→1). Only rigid moves; at mvS = 1 and a half turn it is exactly the target. */
export const Mover: React.FC<{ from: Map; to: Map; tgt: Pt[]; rotS?: number; mvS: number; start?: Pt; o?: number; fo?: number }> = ({ from, to, tgt, rotS = 0, mvS, start, o = 1, fo = 0.25 }) => {
  if (o <= 0) return null;
  const cs = start ?? from(cen(T));
  const ct = to(cen(tgt));
  const r = T.map((p) => {
    const q = from(p);
    const c0 = from(cen(T));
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

// ---------------------------------------------------------------------------------------------
// Cubes (oblique drawing): (x, y, z) -> (x + 0.45 z, y + 0.35 z)
// ---------------------------------------------------------------------------------------------
export const ob = (m: Map) => (x: number, y: number, z: number): Pt => m([x + 0.45 * z, y + 0.35 * z]);
export type Shade = [string, string, string]; // front, top, right
export const SH_AMB: Shade = ['#f59f0a', '#fcd073', '#c97f00'];
export const SH_BLU: Shade = ['#3c83f6', '#8db8fa', '#2563c9'];
export const SH_WAT: Shade = ['#bcd6fb', '#dbe9fd', '#9dc0f4']; // water in the big tank
export const SH_WAM: Shade = ['#fbd48a', '#fde8bd', '#f0bd62']; // water in the small tank

const faces = (m: Map, x: number, y: number, z: number, w: number, h: number, d: number): [Pt[], Pt[], Pt[]] => {
  const P = ob(m);
  return [
    [P(x, y, z), P(x + w, y, z), P(x + w, y + h, z), P(x, y + h, z)],
    [P(x, y + h, z), P(x + w, y + h, z), P(x + w, y + h, z + d), P(x, y + h, z + d)],
    [P(x + w, y, z), P(x + w, y, z + d), P(x + w, y + h, z + d), P(x + w, y + h, z)],
  ];
};
const pp = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');

/** One unit cube at (x, y, z), `dy` px above its spot while dropping. */
export const CubeAt: React.FC<{ m: Map; x: number; y: number; z: number; sh: Shade; o?: number; dy?: number; edge?: string; w?: number }> = ({ m, x, y, z, sh, o = 1, dy = 0, edge = C.ink, w = 3 }) => {
  if (o <= 0) return null;
  const f = faces(m, x, y, z, 1, 1, 1);
  return (
    <g opacity={o} transform={`translate(0 ${-dy})`}>
      {f.map((q, i) => (
        <polygon key={i} points={pp(q)} fill={sh[i]} stroke={edge} strokeWidth={w} strokeLinejoin="round" />
      ))}
    </g>
  );
};

/** The 3 visible faces of an a×b×c box as outlines (optional unit grid lines, optional tint). */
export const BoxOutline: React.FC<{ m: Map; n?: [number, number, number]; color: string; o?: number; w?: number; grid?: boolean; tint?: number; label?: boolean }> = ({ m, n = [1, 1, 1], color, o = 1, w = 7, grid = false, tint = 0, label }) => {
  if (o <= 0) return null;
  const [a, b, c] = n;
  const f = faces(m, 0, 0, 0, a, b, c);
  const P = ob(m);
  void label;
  return (
    <g opacity={o}>
      {tint > 0 && f.map((q, i) => <polygon key={`t${i}`} points={pp(q)} fill={color} fillOpacity={tint * [1, 1.4, 0.7][i]} />)}
      {grid && (
        <g stroke={color} strokeWidth={3} opacity={0.7}>
          {Array.from({ length: a - 1 }, (_, i) => (
            <g key={`gx${i}`}>
              <line x1={P(i + 1, 0, 0)[0]} y1={P(i + 1, 0, 0)[1]} x2={P(i + 1, b, 0)[0]} y2={P(i + 1, b, 0)[1]} />
              <line x1={P(i + 1, b, 0)[0]} y1={P(i + 1, b, 0)[1]} x2={P(i + 1, b, c)[0]} y2={P(i + 1, b, c)[1]} />
            </g>
          ))}
          {Array.from({ length: b - 1 }, (_, i) => (
            <g key={`gy${i}`}>
              <line x1={P(0, i + 1, 0)[0]} y1={P(0, i + 1, 0)[1]} x2={P(a, i + 1, 0)[0]} y2={P(a, i + 1, 0)[1]} />
              <line x1={P(a, i + 1, 0)[0]} y1={P(a, i + 1, 0)[1]} x2={P(a, i + 1, c)[0]} y2={P(a, i + 1, c)[1]} />
            </g>
          ))}
          {Array.from({ length: c - 1 }, (_, i) => (
            <g key={`gz${i}`}>
              <line x1={P(0, b, i + 1)[0]} y1={P(0, b, i + 1)[1]} x2={P(a, b, i + 1)[0]} y2={P(a, b, i + 1)[1]} />
              <line x1={P(a, 0, i + 1)[0]} y1={P(a, 0, i + 1)[1]} x2={P(a, b, i + 1)[0]} y2={P(a, b, i + 1)[1]} />
            </g>
          ))}
        </g>
      )}
      {f.map((q, i) => <polygon key={i} points={pp(q)} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" />)}
    </g>
  );
};

/** Cell order for an n×n×n stack: bottom layer first, back to front. */
export const CELLS = (n: number): [number, number, number][] => {
  const out: [number, number, number][] = [];
  for (let y = 0; y < n; y++) for (let z = n - 1; z >= 0; z--) for (let x = 0; x < n; x++) out.push([x, y, z]);
  return out;
};

// ---------------------------------------------------------------------------------------------
// Figure E: the parallel line. A = (3,9), B = (0,0), C = (12,0), D = (2,6), E = (6,6)
// ---------------------------------------------------------------------------------------------
export const FA: Pt = [3, 9];
export const FB: Pt = [0, 0];
export const FC: Pt = [12, 0];
export const FD: Pt = [2, 6];
export const FE: Pt = [6, 6];
export const TEAL = '#14b8c4';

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

export type FigEProps = {
  m: Map;
  tri?: number; // outline progress
  de?: number; // DE segment progress
  letters?: number;
  par?: number; // parallel marks
  shared?: number; // arc at A
  arcDB?: number; // arcs at D and B
  arcEC?: number; // arcs at E and C
  tint?: number; // ADE amber tint + outline
  big?: number; // ABC blue outline
  trap?: number; // dashed trapezoid DBCE
  trapFill?: number; // green trapezoid
  glowAD?: number;
  glowAB?: number;
  size?: number;
  children?: React.ReactNode;
};
export const FigE: React.FC<FigEProps> = ({ m, tri = 1, de = 1, letters = 1, par = 0, shared = 0, arcDB = 0, arcEC = 0, tint = 0, big = 0, trap = 0, trapFill = 0, glowAD = 0, glowAB = 0, size = 52, children }) => {
  const [A, B, Cc, D, E] = [FA, FB, FC, FD, FE].map(m) as Pt[];
  const r = 56 * (m([1, 0])[0] - m([0, 0])[0]) / 55;
  const px = (m([1, 0])[0] - m([0, 0])[0]) / 55; // scale vs the U = 55 layout
  const LB = (p: Pt, text: string, dx: number, dy: number) => <Lbl p={[p[0] + dx * px, p[1] + dy * px]} text={text} o={letters} size={size} />;
  return (
    <g>
      <Pg p={[FD, FB, FC, FE]} m={m} fill={C.green} fo={0.35} stroke="none" o={trapFill} />
      <Pg p={[FA, FD, FE]} m={m} fill={AMB} fo={0.3} stroke={AMB} w={8} o={tint} />
      <Pg p={[FA, FB, FC]} m={m} stroke={C.ink} w={7} o={tri} />
      <Pg p={[FA, FB, FC]} m={m} stroke={BLU} w={9} o={big} />
      <Pg p={[FD, FB, FC, FE]} m={m} stroke={C.ink} w={7} dash="14 12" o={trap} />
      {de > 0 && <Seg a={D} b={[D[0] + (E[0] - D[0]) * de, D[1]]} color={C.ink} w={7} />}
      <Seg a={A} b={D} color={AMB} w={14} o={glowAD} />
      <Seg a={A} b={B} color={BLU} w={14} o={glowAB} />
      <Arc c={A} r={64 * px} a0={251.57} a1={315} color={VIO} w={9} o={shared} />
      <Arc c={B} r={70 * px} a0={0} a1={71.57} color={'#e056a8'} w={9} o={arcDB} />
      <Arc c={D} r={70 * px} a0={0} a1={71.57} color={'#e056a8'} w={9} o={arcDB} />
      <Arc c={E} r={70 * px} a0={135} a1={180} color={TEAL} w={9} o={arcEC} />
      <Arc c={Cc} r={70 * px} a0={135} a1={180} color={TEAL} w={9} o={arcEC} />
      <ParMark p={D} q={E} o={par} />
      <ParMark p={B} q={Cc} o={par} />
      {LB(A, 'A', 0, -42)}
      {LB(B, 'B', -38, 26)}
      {LB(Cc, 'C', 38, 26)}
      {LB(D, 'D', -40, 0)}
      {LB(E, 'E', 40, 0)}
      {children}
      <g display="none">{r}</g>
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Figure C: the cone cup. apex (0,0), rim y = 12 (rx 4, ry 1), water surface y = 9 (rx 3, ry 0.75)
// ---------------------------------------------------------------------------------------------
const ell = (m: Map, cy: number, rx: number, ry: number, front: boolean) => {
  const a = m([-rx, cy]);
  const b = m([rx, cy]);
  const u = m([1, 0])[0] - m([0, 0])[0];
  return `M ${a[0]} ${a[1]} A ${rx * u} ${ry * u} 0 0 ${front ? 0 : 1} ${b[0]} ${b[1]}`;
};
export type CupProps = {
  m: Map;
  level?: number; // water depth 0..9 (px of the cone is proportional)
  waterEdge?: string; // outline colour of the water cone
  cupEdge?: string;
  cross?: number; // 0 = 3D cup, 1 = flat cross-section (ellipses gone)
  par?: number;
  dims?: number;
  dim9?: number;
  full?: number; // "full: 64 mL" label
  children?: React.ReactNode;
};
export const Cup: React.FC<CupProps> = ({ m, level = 9, waterEdge, cupEdge = C.ink, cross = 0, par = 0, dims = 1, dim9 = 1, full = 1, children }) => {
  const u = m([1, 0])[0] - m([0, 0])[0];
  const ap = m([0, 0]);
  const L = Math.max(0, level);
  const hw = L / 3;
  const wp = `M ${ap[0]} ${ap[1]} L ${m([-hw, L]).join(' ')} ${hw > 0 ? ell(m, L, hw, hw / 4, true).replace(/^M [^A]*/, '') : ''} Z`;
  const rim = m([4, 12]);
  void rim;
  const dx = (xm: number) => ap[0] + xm * u;
  return (
    <g>
      <path d={`M ${m([-4, 12]).join(' ')} L ${ap.join(' ')} L ${m([4, 12]).join(' ')}`} fill={C.card} stroke="none" />
      <polygon points={[m([-4, 12]), ap, m([4, 12])].map((p) => p.join(',')).join(' ')} fill={C.card} />
      {L > 0 && <path d={wp} fill={BLU} fillOpacity={0.3} stroke={waterEdge ?? 'none'} strokeWidth={9} strokeLinejoin="round" />}
      {L > 0 && cross < 1 && (
        <path d={ell(m, L, hw, hw / 4, true) + ' ' + ell(m, L, hw, hw / 4, false).replace('M', 'L')} fill={BLU} fillOpacity={0.22 * (1 - cross)} stroke={waterEdge ?? BLU} strokeOpacity={0.9 * (1 - cross)} strokeWidth={5} />
      )}
      <path d={`M ${m([-4, 12]).join(' ')} L ${ap.join(' ')} L ${m([4, 12]).join(' ')}`} fill="none" stroke={cupEdge} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
      <g opacity={1 - cross}>
        <path d={ell(m, 12, 4, 1, true)} fill="none" stroke={cupEdge} strokeWidth={9} />
        <path d={ell(m, 12, 4, 1, false)} fill="none" stroke={cupEdge} strokeWidth={9} />
      </g>
      {cross > 0 && <line x1={m([-4, 12])[0]} y1={m([-4, 12])[1]} x2={m([4, 12])[0]} y2={m([4, 12])[1]} stroke={cupEdge} strokeWidth={9} strokeLinecap="round" opacity={cross} />}
      {cross > 0 && L > 0 && <line x1={m([-hw, L])[0]} y1={m([-hw, L])[1]} x2={m([hw, L])[0]} y2={m([hw, L])[1]} stroke={waterEdge ?? BLU} strokeWidth={9} strokeLinecap="round" opacity={cross} />}
      <ParMark p={m([-hw, L])} q={m([hw, L])} o={par} />
      <ParMark p={m([-4, 12])} q={m([4, 12])} o={par} />
      {dims > 0 && (
        <g opacity={dims} stroke={C.ink} strokeWidth={5} fill="none">
          <line x1={dx(7.2)} y1={m([0, 0])[1]} x2={dx(7.2)} y2={m([0, 12])[1]} />
          <line x1={dx(7.2) - 12} y1={m([0, 0])[1]} x2={dx(7.2) + 12} y2={m([0, 0])[1]} />
          <line x1={dx(7.2) - 12} y1={m([0, 12])[1]} x2={dx(7.2) + 12} y2={m([0, 12])[1]} />
        </g>
      )}
      <Lbl p={[dx(7.2) + 46, m([0, 6])[1]]} text="12" o={dims} size={56} />
      {dim9 > 0 && (
        <g opacity={dim9} stroke={C.ink} strokeWidth={5} fill="none">
          <line x1={dx(4.6)} y1={m([0, 0])[1]} x2={dx(4.6)} y2={m([0, 9])[1]} />
          <line x1={dx(4.6) - 12} y1={m([0, 9])[1]} x2={dx(4.6) + 12} y2={m([0, 9])[1]} />
        </g>
      )}
      <Lbl p={[dx(4.6) + 40, m([0, 4.5])[1]]} text="9" o={dim9} size={56} />
      <Lbl p={[ap[0], m([0, 12])[1] - 90]} text="full: 64 mL" o={full} size={52} />
      {children}
    </g>
  );
};

// ---------------------------------------------------------------------------------------------
// Figure T: the trapezoid (apex P = (6,17), base (0,0)–(17,0))
// ---------------------------------------------------------------------------------------------
export const TP: Pt = [6, 17];
export const TA0: Pt = [0, 0];
export const TB0: Pt = [17, 0];
export const TTL: Pt = [60 / 17, 10];
export const TTR: Pt = [179 / 17, 10];
export const CUTL: Pt = [24 / 17, 4];
export const CUTR: Pt = [245 / 17, 4];
export const HL: Pt = [30 / 17, 5];
export const HR: Pt = [234 / 17, 5];
export const TINT_TOP = '#e056a8';
export const TINT_BOT = TEAL;

export type FigTProps = {
  m: Map;
  cut?: number; // green cut progress
  cutText?: string | null;
  tints?: number; // two equal-looking tints
  strongBottom?: number;
  ext?: number; // legs extended to P
  nest?: [number, number, number]; // base-7 (amber), base-x (green), base-17 (blue) triangles
  par?: number;
  half?: number;
  top?: number; // tint of top piece alone
  bottom?: number;
  baseLabels?: number;
  children?: React.ReactNode;
};
export const FigT: React.FC<FigTProps> = ({ m, cut = 1, cutText = 'x', tints = 0, ext = 0, nest = [0, 0, 0], par = 0, half = 0, top = 0, bottom = 0, strongBottom = 0, baseLabels = 1, children }) => {
  const g = (p: Pt) => m(p);
  const px = m([1, 0])[0] - m([0, 0])[0];
  void px;
  return (
    <g>
      <Pg p={[CUTL, CUTR, TTR, TTL]} m={m} fill={TINT_TOP} fo={0.2} stroke="none" o={Math.max(tints, top)} />
      <Pg p={[TA0, TB0, CUTR, CUTL]} m={m} fill={TINT_BOT} fo={0.2 + 0.18 * strongBottom} stroke="none" o={Math.max(tints, bottom)} />
      <Pg p={[TP, TTL, TTR]} m={m} fill={AMB} fo={0.25} stroke={AMB} w={8} o={nest[0]} />
      <Pg p={[TP, CUTL, CUTR]} m={m} stroke={C.primary} w={8} o={nest[1]} />
      <Pg p={[TP, TA0, TB0]} m={m} stroke={BLU} w={9} o={nest[2]} />
      {ext > 0 && (
        <g stroke={C.ink} strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" opacity={ext}>
          <line x1={g(TTL)[0]} y1={g(TTL)[1]} x2={g(TTL)[0] + (g(TP)[0] - g(TTL)[0]) * ext} y2={g(TTL)[1] + (g(TP)[1] - g(TTL)[1]) * ext} />
          <line x1={g(TTR)[0]} y1={g(TTR)[1]} x2={g(TTR)[0] + (g(TP)[0] - g(TTR)[0]) * ext} y2={g(TTR)[1] + (g(TP)[1] - g(TTR)[1]) * ext} />
        </g>
      )}
      <Pg p={[TA0, TB0, TTR, TTL]} m={m} stroke={C.ink} w={7} />
      {cut > 0 && <Seg a={g(CUTL)} b={[g(CUTL)[0] + (g(CUTR)[0] - g(CUTL)[0]) * cut, g(CUTL)[1]]} color={C.primary} w={11} />}
      {half > 0 && <Seg a={g(HL)} b={g(HR)} color={C.muted} w={7} dash="14 12" o={half} />}
      <ParMark p={g(TTL)} q={g(TTR)} o={par} />
      <ParMark p={g(CUTL)} q={g(CUTR)} o={par} />
      <ParMark p={g(TA0)} q={g(TB0)} o={par} />
      {children}
      <g display="none">{baseLabels}{cutText}</g>
    </g>
  );
};
