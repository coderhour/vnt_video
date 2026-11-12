import { Poly, type Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { NUNITO } from '../../lib/fonts';
import { AMB, Arc, Cross, Dot, GRN, Lbl, PINK, Pg, RightMark, Seg, VIO, kOf, type Map } from './parts';

const add = (p: Pt, q: Pt, t = 1): Pt => [p[0] + q[0] * t, p[1] + q[1] * t];
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

// =====================================================================================
// Figure 1: right triangle with the three squares (maths coords, y up)
// =====================================================================================
export const R0: Pt = [0, 0];
export const A1: Pt = [0, 3];
export const B1: Pt = [4, 0];
export const SQ: Pt[][] = [
  [[0, 0], [0, 3], [-3, 3], [-3, 0]], // on a (left)
  [[0, 0], [4, 0], [4, -4], [0, -4]], // on b (down)
  [[0, 3], [4, 0], [7, 4], [3, 7]], // on c (up-right, tilted)
];
export const SQCOL = [VIO, AMB, GRN];
/** Square grown out of its side by t (0..1). */
export const grow = (s: Pt[], t: number): Pt[] => [s[0], s[1], add(s[1], [s[2][0] - s[1][0], s[2][1] - s[1][1]], t), add(s[0], [s[3][0] - s[0][0], s[3][1] - s[0][1]], t)];
export const sqCenter = (i: number): Pt => [(SQ[i][0][0] + SQ[i][2][0]) / 2, (SQ[i][0][1] + SQ[i][2][1]) / 2];

export const TriSquares: React.FC<{
  m: Map;
  tri?: number;
  sq?: [number, number, number];
  glow?: [number, number, number];
  lab?: [number, number, number];
  text?: [string, string, string];
  side?: [number, number, number];
  right?: number;
  fs?: number;
  children?: React.ReactNode;
}> = ({ m, tri = 1, sq = [1, 1, 1], glow = [0, 0, 0], lab = [0, 0, 0], text = ['a', 'b', 'c'], side = [0, 0, 0], right = 0, fs = 52, children }) => {
  const tp: Pt[] = [R0, A1, B1];
  return (
    <>
      {SQ.map((s, i) =>
        sq[i] > 0 ? <Pg key={i} p={grow(s, sq[i])} m={m} fill={SQCOL[i]} fo={0.14 + 0.32 * glow[i]} stroke={SQCOL[i]} w={5 + 6 * glow[i]} o={Math.min(1, sq[i] * 2)} /> : null,
      )}
      <Poly pts={tp.map(m)} color={C.ink} width={7} fill={C.card} fillOpacity={1} progress={tri} />
      <Seg a={m(R0)} b={m(A1)} color={VIO} w={14} o={side[0]} />
      <Seg a={m(R0)} b={m(B1)} color={AMB} w={14} o={side[1]} />
      <Seg a={m(A1)} b={m(B1)} color={GRN} w={14} o={side[2]} />
      <RightMark at={m(R0)} toward={m(A1)} along={m(B1)} o={Math.max(right, tri > 0.95 ? 1 : 0)} s={kOf(m) * 0.32} />
      {children}
      <Lbl p={m([0.5, 1.95])} text={text[0]} color={VIO} o={lab[0]} size={fs} />
      <Lbl p={m([2.4, 0.5])} text={text[1]} color={AMB} o={lab[1]} size={fs} />
      <Lbl p={m([1.5, 1.15])} text={text[2]} color={GRN} o={lab[2]} size={fs} />
    </>
  );
};

/** n×n unit cells inside the square (origin o, step vectors u and v), drawn as faint lines. */
export const Cells: React.FC<{ m: Map; o: Pt; u: Pt; v: Pt; n: number; color: string; p: number }> = ({ m, o, u, v, n, color, p }) => {
  if (p <= 0) return null;
  const lines: React.ReactNode[] = [];
  for (let i = 0; i <= n; i++) {
    lines.push(<Seg key={`u${i}`} a={m(add(add(o, u, i), v, 0))} b={m(add(add(o, u, i), v, n))} color={color} w={3} o={p} />);
    lines.push(<Seg key={`v${i}`} a={m(add(add(o, v, i), u, 0))} b={m(add(add(o, v, i), u, n))} color={color} w={3} o={p} />);
  }
  return <>{lines}</>;
};

// =====================================================================================
// Figure 2: the proof (big square 8 x 8, a = 3, b = 5)
// =====================================================================================
type Name = 'BL' | 'BR' | 'TR' | 'TL';
export const TRI: Record<Name, Pt[]> = {
  BL: [[0, 0], [3, 0], [0, 5]],
  BR: [[8, 0], [3, 0], [8, 3]],
  TR: [[8, 8], [8, 3], [5, 8]],
  TL: [[0, 8], [5, 8], [0, 5]],
};
export const OFF: Record<Name, Pt> = { BL: [0, 3], BR: [0, 0], TR: [-5, 0], TL: [3, -5] };
export const GAP: Pt[] = [[3, 0], [8, 3], [5, 8], [0, 5]];
export const BIG: Pt[] = [[0, 0], [8, 0], [8, 8], [0, 8]];

const dist = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const ALPHA = (Math.atan2(5, 3) * 180) / Math.PI; // 59.04: T_BL's angle at (3,0), measured from -x
const BETA = (Math.atan2(3, 5) * 180) / Math.PI; // 30.96: T_BR's angle at (3,0), measured from +x

export const Proof: React.FC<{
  m: Map;
  big?: number;
  drop?: [number, number, number, number]; // BL, BR, TR, TL
  mv?: [number, number, number]; // TL, BL, TR slide progress (translations)
  edge?: number; // a / b labels on the outer edges
  gapFill?: number;
  cSides?: number;
  cLab?: number;
  c2?: number;
  rm?: number;
  arcs?: [number, number, number]; // alpha, beta, gap
  rects?: number;
  sqs?: number;
  mini?: boolean;
  edgeHL?: number;
  children?: React.ReactNode;
}> = ({ m, big = 1, drop = [1, 1, 1, 1], mv = [0, 0, 0], edge = 0, gapFill = 0, cSides = 0, cLab = 0, c2 = 0, rm = 0, arcs = [0, 0, 0], rects = 0, sqs = 0, mini = false, edgeHL = 0, children }) => {
  const k = kOf(m);
  const prog: Record<Name, number> = { BL: mv[1], BR: 0, TR: mv[2], TL: mv[0] };
  const order: Name[] = ['BL', 'BR', 'TR', 'TL'];
  const dr = { BL: drop[0], BR: drop[1], TR: drop[2], TL: drop[3] };
  const fs = mini ? 40 : 52;
  const P = (x: number, y: number) => m([x, y]);
  const Z: Pt = P(3, 0);
  return (
    <>
      <Pg p={BIG} m={m} fill={C.card} fo={big} stroke="none" o={Math.min(1, big * 3)} />
      <Pg p={GAP} m={m} fill={GRN} fo={0.34 * gapFill} stroke="none" />
      {sqs > 0 && (
        <>
          <Pg p={[[0, 0], [3, 0], [3, 3], [0, 3]]} m={m} fill={VIO} fo={0.3 * sqs} stroke={VIO} w={5} o={sqs} />
          <Pg p={[[3, 3], [8, 3], [8, 8], [3, 8]]} m={m} fill={AMB} fo={0.3 * sqs} stroke={AMB} w={5} o={sqs} />
        </>
      )}
      {order.map((n) => {
        const o = OFF[n];
        const p = prog[n];
        const dy = (1 - dr[n]) * 2.2;
        const T = TRI[n].map((q): Pt => [q[0] + o[0] * p, q[1] + o[1] * p + dy]);
        if (dr[n] <= 0) return null;
        const lifted = p > 0 && p < 1;
        return (
          <g key={n} opacity={Math.min(1, dr[n] * 2)} style={lifted ? { filter: 'drop-shadow(0 8px 10px rgba(30,40,80,0.25))' } : undefined}>
            <Pg p={T} m={m} fill={lifted ? '#a9bcf2' : n === 'BL' || n === 'TR' ? '#d9e0f4' : '#e4dbf3'} fo={1} />
            {[0, 1, 2].map((i) => {
              const q1 = T[i];
              const q2 = T[(i + 1) % 3];
              const L = dist(TRI[n][i], TRI[n][(i + 1) % 3]);
              const col = Math.abs(L - 3) < 1e-6 ? VIO : Math.abs(L - 5) < 1e-6 ? AMB : null;
              return col ? <Seg key={i} a={m(q1)} b={m(q2)} color={col} w={mini ? 7 : 14} /> : null;
            })}
            <Pg p={T} m={m} stroke={C.ink} w={mini ? 3 : 5} />
          </g>
        );
      })}
      <Pg p={BIG} m={m} stroke={C.ink} w={mini ? 4 : 7} o={big} />
      {/* a / b labels on the outer edges: every edge is one a plus one b */}
      <Lbl p={P(1.5, -0.55)} text="a" color={VIO} o={edge} size={fs} />
      <Lbl p={P(5.5, -0.55)} text="b" color={AMB} o={edge} size={fs} />
      <Lbl p={P(8.55, 1.5)} text="a" color={VIO} o={edge} size={fs} />
      <Lbl p={P(8.55, 5.5)} text="b" color={AMB} o={edge} size={fs} />
      <Lbl p={P(6.5, 8.55)} text="a" color={VIO} o={edge} size={fs} />
      <Lbl p={P(2.5, 8.55)} text="b" color={AMB} o={edge} size={fs} />
      <Lbl p={P(-0.55, 6.5)} text="a" color={VIO} o={edge} size={fs} />
      <Lbl p={P(-0.55, 2.5)} text="b" color={AMB} o={edge} size={fs} />
      {/* the gap: four sides of length c */}
      {cSides > 0 &&
        [0, 1, 2, 3].map((i) => <Seg key={i} a={m(GAP[i])} b={m(GAP[(i + 1) % 4])} color={GRN} w={12} o={cSides} />)}
      {[
        [5.5, 1.5, 0.55, 0.55],
        [6.5, 5.5, -0.55, 0.45],
        [2.5, 6.5, 0.4, -0.55],
        [1.5, 2.5, 0.55, 0.45],
      ].map(([x, y, dx, dy], i) => {
        // label inside the gap, nudged away from the side
        const cx = 4;
        const cy = 4;
        const vx = cx - x;
        const vy = cy - y;
        const l = Math.hypot(vx, vy);
        void dx;
        void dy;
        return <Lbl key={i} p={P(x + (vx / l) * 0.75, y + (vy / l) * 0.75)} text="c" color={GRN} o={cLab} size={fs} />;
      })}
      {c2 > 0 && <Lbl p={P(4, 4)} text="c²" color={GRN} o={c2} size={mini ? 56 : 90} />}
      {edgeHL > 0 && <Seg a={m([0, 0])} b={m([8, 0])} color={C.ink} w={14} o={edgeHL * 0.85} />}
      {rm > 0 && <RightMark at={Z} toward={P(0, 5)} along={P(8, 3)} o={rm} s={k * 0.4} />}
      {arcs[0] > 0 && (
        <>
          <Arc c={Z} r={k * 0.9} a0={180 - ALPHA} a1={180} color="#3c83f6" o={arcs[0]} />
          <Lbl p={[Z[0] + k * 1.65 * Math.cos(((180 - ALPHA / 2) * Math.PI) / 180), Z[1] - k * 1.65 * Math.sin(((180 - ALPHA / 2) * Math.PI) / 180)]} text="1" color="#3c83f6" o={arcs[0]} />
        </>
      )}
      {arcs[1] > 0 && (
        <>
          <Arc c={Z} r={k * 0.9} a0={0} a1={BETA} color={PINK} o={arcs[1]} />
          <Lbl p={[Z[0] + k * 2.0 * Math.cos(((BETA / 2) * Math.PI) / 180), Z[1] - k * 2.0 * Math.sin(((BETA / 2) * Math.PI) / 180)]} text="2" color={PINK} o={arcs[1]} />
        </>
      )}
      {arcs[2] > 0 && <Arc c={Z} r={k * 1.25} a0={BETA} a1={180 - ALPHA} color={GRN} o={arcs[2]} w={11} />}
      {rects > 0 && (
        <>
          <Pg p={[[0, 3], [3, 3], [3, 8], [0, 8]]} m={m} stroke={C.blue} w={7} o={rects} />
          <Pg p={[[3, 0], [8, 0], [8, 3], [3, 3]]} m={m} stroke={C.blue} w={7} o={rects} />
          {[P(1.5, 5.5), P(5.5, 1.5)].map((q, i) => (
            <g key={i} opacity={rects}>
              <rect x={q[0] - 78} y={q[1] - 34} width={156} height={68} rx={20} fill="#fff" stroke={C.line} strokeWidth={3} />
              <text x={q[0]} y={q[1]} fontFamily={NUNITO} fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central">
                <tspan fill={VIO}>a</tspan>
                <tspan fill={C.ink}> × </tspan>
                <tspan fill={AMB}>b</tspan>
              </text>
            </g>
          ))}
        </>
      )}
      {sqs > 0 && (
        <>
          <Lbl p={P(1.5, 1.5)} text="a²" color={VIO} o={sqs} size={mini ? 48 : 72} />
          <Lbl p={P(5.5, 5.5)} text="b²" color={AMB} o={sqs} size={mini ? 56 : 90} />
        </>
      )}
      {children}
    </>
  );
};

// =====================================================================================
// Figure 3: the ladder
// =====================================================================================
export const LF: Pt = [8, 0];
export const LT: Pt = [0, 15];
export const Ladder: React.FC<{
  m: Map;
  rm?: number;
  lad?: number; // ladder glows green
  leg?: number; // 8 and h glow
  lab?: number; // labels 17 / 8 / h
  h?: string;
  hGlow?: number;
  cross?: number;
}> = ({ m, rm = 1, lad = 0, leg = 0, lab = 1, h = 'h', hGlow = 0, cross = 0 }) => {
  const k = kOf(m);
  return (
    <>
      <Pg p={[[-2, -0.6], [10, -0.6], [10, 0], [-2, 0]]} m={m} fill="#c9cedc" fo={1} />
      <Pg p={[[-0.8, 0], [0, 0], [0, 16.5], [-0.8, 16.5]]} m={m} fill="#c9cedc" fo={1} />
      <Seg a={m([0, 0])} b={m([8, 0])} color={VIO} w={14} o={leg} />
      <Seg a={m([0, 0])} b={m([0, 15])} color={AMB} w={14} o={Math.max(leg, hGlow)} />
      <Seg a={m(LF)} b={m(LT)} color={lad > 0 ? GRN : C.ink} w={10 + 6 * lad} />
      <Dot p={m(LF)} color={C.ink} r={9} />
      <Dot p={m(LT)} color={C.ink} r={9} />
      <RightMark at={m([0, 0])} toward={m([0, 3])} along={m([3, 0])} o={rm} s={k * 0.9} />
      <Lbl p={m([5.7, 8.3])} text="17" color={GRN} o={lab} size={56} />
      <Lbl p={m([4, -1.4])} text="8" color={leg > 0 ? VIO : C.ink} o={lab} size={56} />
      <Lbl p={m([-1.7, 7.5])} text={h} color={leg > 0 || hGlow > 0 ? AMB : C.ink} o={lab} size={56} />
      <Cross at={m([2.35, 10.6])} o={cross} size={80} />
    </>
  );
};

// =====================================================================================
// Figure 4: two circles and a common tangent
// =====================================================================================
export const O1: Pt = [0, 4];
export const O2: Pt = [12, 9];
export const HH: Pt = [12, 4];
export const Circles: React.FC<{
  m: Map;
  hr?: number; // horizontal radii with labels 4 / 9
  line?: number; // tangent line, P, Q, "?"
  vr?: number; // vertical radii + right marks
  cc?: number; // O1O2 and its label
  ccText?: string;
  dash?: number; // O1H
  tri?: number; // triangle fill, right mark at H, label 13
  leg?: number; // O1H and PQ glow, = PQ
  five?: number; // 9 − 4 = 5
  pq12?: number; // "12" under PQ
  draw?: number; // circles drawn
}> = ({ m, hr = 0, line = 0, vr = 0, cc = 0, ccText = '4 + 9 = 13', dash = 0, tri = 0, leg = 0, five = 0, pq12 = 0, draw = 1 }) => {
  const k = kOf(m);
  const o1 = m(O1);
  const o2 = m(O2);
  const P = m([0, 0]);
  const Q = m([12, 0]);
  const H = m(HH);
  return (
    <>
      <circle cx={o1[0]} cy={o1[1]} r={4 * k} fill={VIO} fillOpacity={0.1 * draw} stroke={VIO} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(-90 ${o1[0]} ${o1[1]})`} />
      <circle cx={o2[0]} cy={o2[1]} r={9 * k} fill={AMB} fillOpacity={0.1 * draw} stroke={AMB} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform={`rotate(-90 ${o2[0]} ${o2[1]})`} />
      <Seg a={m([-5, 0])} b={m([22, 0])} color={C.ink} w={7} o={line} />
      <Pg p={[O1, HH, O2]} m={m} fill={GRN} fo={0.18} o={tri} />
      {/* horizontal radii: just to show the sizes 4 and 9 */}
      <Seg a={o1} b={m([-4, 4])} color={C.ink} w={6} o={hr} dash="12 9" />
      <Seg a={o2} b={m([21, 9])} color={C.ink} w={6} o={hr} dash="12 9" />
      <Lbl p={m([-2, 5])} text="4" o={hr} size={52} />
      <Lbl p={m([16.5, 10])} text="9" o={hr} size={52} />
      <Dot p={o1} color={C.ink} r={8} o={Math.max(hr, vr)} />
      <Dot p={o2} color={C.ink} r={8} o={Math.max(hr, vr)} />
      {/* vertical radii down to the line */}
      <Seg a={o1} b={P} color={C.ink} w={7} o={vr} />
      <Seg a={o2} b={Q} color={C.ink} w={7} o={vr} />
      <RightMark at={P} toward={o1} along={m([4, 0])} o={vr} s={26} />
      <RightMark at={Q} toward={o2} along={m([8, 0])} o={vr} s={26} />
      <Dot p={P} color={C.ink} r={9} o={line} />
      <Dot p={Q} color={C.ink} r={9} o={line} />
      <Lbl p={m([0, -1.4])} text="P" o={line} />
      <Lbl p={m([12, -1.4])} text="Q" o={line} />
      <Seg a={m([0, -0.7])} b={m([12, -0.7])} color={leg > 0 ? AMB : C.muted} w={leg > 0 ? 12 : 5} o={line * (1 - 0)} />
      <Lbl p={m([6, -1.5])} text="?" color={C.muted} o={line * (1 - pq12)} size={56} />
      <Lbl p={m([6, -1.5])} text="12" color={AMB} o={pq12} size={56} />
      {/* O1 O2 */}
      <Seg a={o1} b={o2} color={GRN} w={9} o={cc} />
      <Lbl p={m([5.4, 7.9])} text={ccText} color={GRN} o={cc} size={48} rot={-22.6} pill />
      {/* dashed O1 -> H and the 5 */}
      <Seg a={o1} b={H} color={leg > 0 ? AMB : C.ink} w={leg > 0 ? 12 : 6} o={dash} dash={leg > 0 ? undefined : '12 9'} />
      <Dot p={H} color={C.ink} r={8} o={dash} />
      <RightMark at={H} toward={o1} along={o2} o={tri} s={24} />
      <Lbl p={m([8.3, 5.0])} text="= PQ" color={AMB} o={leg} size={48} />
      <Lbl p={m([12.6, 6.6])} text="9 − 4 = 5" color={VIO} o={five} size={48} anchor="start" />
    </>
  );
};

// =====================================================================================
// Figure 5: the fold
// =====================================================================================
export const FA: Pt = [0, 0];
export const FB: Pt = [8, 0];
export const FC: Pt = [8, 10];
export const FD: Pt = [0, 10];
export const FE: Pt = [5, 10];
export const FDp: Pt = [8, 6];
/** D flipped over line AE by t (0 = D, 1 = D'): the part perpendicular to AE shrinks, flips sign and grows (a 3-D flip). */
export const flip = (t: number): Pt => {
  const s5 = Math.sqrt(5);
  const u: Pt = [1 / s5, 2 / s5];
  const n: Pt = [-2 / s5, 1 / s5];
  const par = FD[0] * u[0] + FD[1] * u[1];
  const perp = FD[0] * n[0] + FD[1] * n[1];
  const c = Math.cos(Math.PI * t);
  return [u[0] * par + n[0] * perp * c, u[1] * par + n[1] * perp * c];
};

export const Fold: React.FC<{
  m: Map;
  letters?: number;
  foldLine?: number;
  t?: number; // fold progress
  ghost?: number;
  tintTri?: number; // triangle A B D' tinted
  tintTri2?: number; // triangle E C D' tinted
  children?: React.ReactNode;
}> = ({ m, letters = 1, foldLine = 0, t = 0, ghost = 0, tintTri = 0, tintTri2 = 0, children }) => {
  const Dt = flip(t);
  return (
    <>
      {t <= 0 ? (
        <>
          <Pg p={[FA, FB, FC, FD]} m={m} fill={C.card} fo={1} stroke={C.ink} w={7} />
          <Pg p={[FA, FD, FE]} m={m} fill={VIO} fo={0.12 * foldLine} />
        </>
      ) : (
        <>
          <Pg p={[FA, FB, FC, FE]} m={m} fill={C.card} fo={1} stroke={C.ink} w={7} />
          <Pg p={[FA, FD, FE]} m={m} stroke={C.muted} w={5} o={ghost} dash="14 10" />
          <Pg p={[FA, Dt, FE]} m={m} fill={VIO} fo={0.12} stroke={C.ink} w={7} />
        </>
      )}
      <Pg p={[FA, FB, FDp]} m={m} fill={GRN} fo={0.2} o={tintTri} />
      <Pg p={[FE, FC, FDp]} m={m} fill={GRN} fo={0.2} o={tintTri2} />
      <Seg a={m(FA)} b={m(FE)} color={C.muted} w={7} o={foldLine} dash="14 10" />
      <Lbl p={m([-0.7, -0.6])} text="A" o={letters} />
      <Lbl p={m([8.7, -0.6])} text="B" o={letters} />
      <Lbl p={m([8.7, 10.6])} text="C" o={letters} />
      <Lbl p={m([-0.7, 10.6])} text="D" o={letters} />
      {children}
    </>
  );
};

export { mid };
