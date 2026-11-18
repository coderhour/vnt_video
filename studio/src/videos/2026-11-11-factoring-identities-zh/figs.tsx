import type React from 'react';
import { Poly, type Pt } from '../../lib/grid';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMB, Pg, Seg, VIO, type Map } from './parts';

export const BLUE = '#3c83f6';
export const GREY1 = '#eef0f6';
export const GREY2 = '#e2e6f0';

// ---------- geometry helpers (maths coords, y up) ----------
export type R4 = [number, number, number, number];
export const rp = (r: R4): Pt[] => [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

/** Point p of rect r after: translate (dx, dy), then rotate rot degrees CLOCKWISE about the moved centre. */
export const tf = (r: R4, p: Pt, dx = 0, dy = 0, rot = 0): Pt => {
  const cx = (r[0] + r[2]) / 2;
  const cy = (r[1] + r[3]) / 2;
  const t = (rot * Math.PI) / 180;
  const vx = p[0] - cx;
  const vy = p[1] - cy;
  return [cx + dx + vx * Math.cos(t) + vy * Math.sin(t), cy + dy - vx * Math.sin(t) + vy * Math.cos(t)];
};
const rotv = (n: Pt, rot: number): Pt => tf([0, 0, 0, 0], n, 0, 0, rot);

export const PRect: React.FC<{ r: R4; m: Map; dx?: number; dy?: number; rot?: number; fill?: string; fo?: number; stroke?: string; w?: number; o?: number; dash?: string }> = ({ r, m, dx = 0, dy = 0, rot = 0, fill = 'none', fo = 0.16, stroke = 'none', w = 5, o = 1, dash }) => (
  <Pg p={rp(r).map((p) => tf(r, p, dx, dy, rot))} m={m} fill={fill} fo={fo} stroke={stroke} w={w} o={o} dash={dash} />
);

// ---------- labels with mixed colours ----------
export type Parts = [string, string][];
export const L_A: Parts = [['a', VIO]];
export const L_B: Parts = [['b', AMB]];
export const L_AB: Parts = [['a', VIO], ['b', AMB]];
export const L_AmB: Parts = [['a', VIO], [' − ', C.ink], ['b', AMB]];
export const L_ApB: Parts = [['a', VIO], [' + ', C.ink], ['b', AMB]];
export const L_A2: Parts = [['a²', VIO]];
export const L_B2: Parts = [['b²', AMB]];
export const L_A2mB2: Parts = [['a²', VIO], [' − ', C.ink], ['b²', AMB]];

const wOf = (parts: Parts, size: number) => parts.reduce((s, [t]) => s + t.length, 0) * size * 0.52;

export const Tx: React.FC<{ p: Pt; parts: Parts; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, parts, size = 52, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} opacity={o} fontFamily={ZH_FONT} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {parts.map(([t, c], i) => (
        <tspan key={i} fill={c}>
          {t}
        </tspan>
      ))}
    </text>
  );

/** Label next to a maths point, pushed out along the (maths) unit normal n. */
export const Edge: React.FC<{ m: Map; p: Pt; n: Pt; parts: Parts; size?: number; o?: number; gap?: number }> = ({ m, p, n, parts, size = 52, o = 1, gap = 16 }) => {
  if (o <= 0) return null;
  const c = m(p);
  const hw = wOf(parts, size) / 2;
  const hh = size * 0.5;
  return <Tx p={[c[0] + n[0] * (hw + gap), c[1] - n[1] * (hh + gap)]} parts={parts} size={size} o={o} />;
};

const Tick: React.FC<{ m: Map; p: Pt; dir: 'h' | 'v'; o: number; len?: number }> = ({ m, p, dir, o, len = 0.22 }) => {
  const a: Pt = dir === 'h' ? [p[0] - len, p[1]] : [p[0], p[1] - len];
  const b: Pt = dir === 'h' ? [p[0] + len, p[1]] : [p[0], p[1] + len];
  return <Seg a={m(a)} b={m(b)} color={C.ink} w={5} o={o} />;
};

// =====================================================================================
// Figure 1: (a + b)^2 cut into four pieces. Big square (0,0)-(7,7), a = 5, b = 2.
// =====================================================================================
export type P1 = {
  draw?: number; // outline draws
  ab?: number; // "a + b" labels on the bottom and left
  seg?: number; // ticks + a / b segment labels on all four sides
  cuts?: number; // dashed cut lines draw
  tint?: number; // pieces tint (and get their own outlines)
  sep?: [number, number, number, number]; // 0..1 each: pieces slide 0.3 units apart
  lab?: number; // labels inside the pieces
  glow?: [number, number, number, number];
  centre?: number; // "(a+b)^2" in the middle
  fs?: number;
};
const PIECES1: { r: R4; d: Pt; col: string; label: Parts }[] = [
  { r: [0, 0, 5, 5], d: [-1, -1], col: VIO, label: L_A2 },
  { r: [5, 5, 7, 7], d: [1, 1], col: AMB, label: L_B2 },
  { r: [5, 0, 7, 5], d: [1, -1], col: BLUE, label: [['ab', BLUE]] },
  { r: [0, 5, 5, 7], d: [-1, 1], col: BLUE, label: [['ab', BLUE]] },
];
export const Proof1Fig: React.FC<{ m: Map; p: P1 }> = ({ m, p }) => {
  const { draw = 1, ab = 0, seg = 0, cuts = 0, tint = 0, sep = [0, 0, 0, 0], lab = 0, glow = [0, 0, 0, 0], centre = 0, fs = 52 } = p;
  const big: Pt[] = [[0, 0], [7, 0], [7, 7], [0, 7]];
  const cut1: [Pt, Pt] = [[5, 0], [5, 7]];
  const cut2: [Pt, Pt] = [[0, 5], [7, 5]];
  return (
    <>
      <g opacity={1 - tint}>
        <Poly pts={big.map(m)} color={C.ink} width={7} progress={draw} fill={C.ink} fillOpacity={0.04} />
      </g>
      {cuts > 0 && <Seg a={m(cut1[0])} b={m(lerp(cut1[0], cut1[1], cuts))} color={C.muted} w={5} dash="14 12" o={1 - tint} />}
      {cuts > 0 && <Seg a={m(cut2[0])} b={m(lerp(cut2[0], cut2[1], cuts))} color={C.muted} w={5} dash="14 12" o={1 - tint} />}
      {PIECES1.map((pc, i) => {
        const s = 0.3 * sep[i];
        return <PRect key={i} r={pc.r} m={m} dx={pc.d[0] * s} dy={pc.d[1] * s} fill={pc.col} fo={0.14 + 0.34 * glow[i]} stroke={pc.col} w={5 + 6 * glow[i]} o={tint} />;
      })}
      {PIECES1.map((pc, i) => {
        const s = 0.3 * sep[i];
        const cx = (pc.r[0] + pc.r[2]) / 2 + pc.d[0] * s;
        const cy = (pc.r[1] + pc.r[3]) / 2 + pc.d[1] * s;
        const lbl: Parts = pc.label[0][0] === 'ab' ? L_AB : pc.label;
        return <Tx key={i} p={m([cx, cy])} parts={lbl} size={fs + 8} o={lab} />;
      })}
      {/* a + b labels */}
      <Edge m={m} p={[3.5, 0]} n={[0, -1]} parts={L_ApB} size={fs} o={ab * (1 - seg)} />
      <Edge m={m} p={[0, 3.5]} n={[-1, 0]} parts={L_ApB} size={fs} o={ab * (1 - seg)} />
      {/* ticks + segment labels */}
      {([[5, 0, 'h'], [5, 7, 'h'], [0, 5, 'v'], [7, 5, 'v']] as [number, number, 'h' | 'v'][]).map(([x, y, d], i) => (
        <Tick key={i} m={m} p={[x, y]} dir={d} o={seg} />
      ))}
      <Edge m={m} p={[2.5, 0]} n={[0, -1]} parts={L_A} size={fs} o={seg} />
      <Edge m={m} p={[6, 0]} n={[0, -1]} parts={L_B} size={fs} o={seg} />
      <Edge m={m} p={[2.5, 7]} n={[0, 1]} parts={L_A} size={fs} o={seg} />
      <Edge m={m} p={[6, 7]} n={[0, 1]} parts={L_B} size={fs} o={seg} />
      <Edge m={m} p={[0, 2.5]} n={[-1, 0]} parts={L_A} size={fs} o={seg} />
      <Edge m={m} p={[0, 6]} n={[-1, 0]} parts={L_B} size={fs} o={seg} />
      <Edge m={m} p={[7, 2.5]} n={[1, 0]} parts={L_A} size={fs} o={seg} />
      <Edge m={m} p={[7, 6]} n={[1, 0]} parts={L_B} size={fs} o={seg} />
      <Tx p={m([3.5, 3.5])} parts={[['(', C.ink], ['a', VIO], [' + ', C.ink], ['b', AMB], [')²', C.ink]]} size={fs + 16} o={centre * (1 - tint)} />
    </>
  );
};

// =====================================================================================
// Figure 2: (a - b)^2 inside an a x a square (0,0)-(5,5): a = 5, b = 2
// =====================================================================================
export type P2 = {
  draw?: number;
  sideA?: number; // "a" on the bottom and left
  inA2?: number; // "a²" inside
  tgt?: number; // green (a-b) square + segment labels a-b and b
  topTint?: number;
  top?: number; // top strip slides up 2.6
  rightTint?: number;
  right?: number; // right strip slides right 2.6
  ghost?: number; // dashed b² on the right strip
  pulse?: number; // green square pulses
  centre?: number; // "(a-b)²" label in the green square
  fs?: number;
};
export const Proof2Fig: React.FC<{ m: Map; p: P2 }> = ({ m, p }) => {
  const { draw = 1, sideA = 0, inA2 = 0, tgt = 0, topTint = 0, top = 0, rightTint = 0, right = 0, ghost = 0, pulse = 0, centre = 0, fs = 52 } = p;
  const base: Pt[] = [[0, 0], [5, 0], [5, 5], [0, 5]];
  const topR: R4 = [0, 3, 5, 5];
  const rightR: R4 = [3, 0, 5, 3];
  const topDy = 2.6 * top;
  const rightDx = 2.6 * right;
  return (
    <>
      <Pg p={base} m={m} fill={VIO} fo={0.12 * (1 - topTint)} o={Math.min(1, draw * 3)} />
      <Pg p={base} m={m} stroke={VIO} w={7} o={Math.min(1, draw * 3) * (1 - 0.6 * Math.max(top, right))} />
      <Pg p={[[0, 0], [3, 0], [3, 3], [0, 3]]} m={m} fill={C.primary} fo={0.2 + 0.25 * pulse} stroke={C.primary} w={8 + 6 * pulse} o={tgt} />
      <PRect r={topR} m={m} dy={topDy} fill={BLUE} fo={0.16 * topTint} stroke={BLUE} w={5} o={topTint} />
      <PRect r={rightR} m={m} dx={rightDx} fill={BLUE} fo={0.08 * rightTint} stroke={BLUE} w={5} dash="14 10" o={rightTint} />
      <Pg p={[[5.6, 3], [7.6, 3], [7.6, 5], [5.6, 5]]} m={m} fill={AMB} fo={0.16} stroke={AMB} w={5} dash="12 10" o={ghost} />
      <Tx p={m([6.6, 4])} parts={L_B2} size={fs} o={ghost} />
      {/* labels */}
      <Tx p={m([3.9, 3.9])} parts={L_A2} size={fs + 16} o={inA2 * (1 - topTint)} />
      <Tx p={m([1.5, 1.5])} parts={[['(', C.ink], ['a', VIO], [' − ', C.ink], ['b', AMB], [')²', C.ink]]} size={fs} o={centre} />
      <Edge m={m} p={[2.5, 0]} n={[0, -1]} parts={L_A} size={fs} o={sideA * (1 - tgt)} />
      <Edge m={m} p={[0, 2.5]} n={[-1, 0]} parts={L_A} size={fs} o={sideA * (1 - tgt)} />
      <Tick m={m} p={[3, 0]} dir="h" o={tgt} />
      <Tick m={m} p={[0, 3]} dir="v" o={tgt} />
      <Edge m={m} p={[1.5, 0]} n={[0, -1]} parts={L_AmB} size={fs} o={tgt} />
      <Edge m={m} p={[4, 0]} n={[0, -1]} parts={L_B} size={fs} o={tgt} />
      <Edge m={m} p={[0, 1.5]} n={[-1, 0]} parts={L_AmB} size={fs} o={tgt} />
      <Edge m={m} p={[0, 4]} n={[-1, 0]} parts={L_B} size={fs} o={tgt} />
      {/* strip labels ride with the strips */}
      <Tx p={m([2.5, 4 + topDy])} parts={L_AB} size={fs + 8} o={topTint} />
      <Edge m={m} p={[6.6, 0]} n={[0, -1]} parts={L_B} size={fs} o={rightTint * right} />
      <Edge m={m} p={[7.6, 1.5]} n={[1, 0]} parts={L_AmB} size={fs} o={rightTint * right} />
    </>
  );
};

// =====================================================================================
// Figure 3: a² − b² as an L-shape; (0,0)-(5,5), corner (3,3)-(5,5); R1 = (0,0)-(5,3), R2 = (0,3)-(3,5)
// =====================================================================================
export type P3 = {
  draw?: number;
  sideA?: number; // "a" labels on the bottom and left of the full square
  inA2?: number; // "a²" inside the square (before the corner goes)
  cornerLab?: number; // "b" labels on the corner
  ctint?: number; // corner turns amber
  cmove?: number; // corner slides right 5.5
  cfade?: number; // corner fades out
  ghost?: number; // dashed outline of the hole
  lab1?: number; // "a² − b²" label on the L
  cut?: number; // R1, R2 grey with outlines; dashed cut line
  edges?: number; // edge labels on R1, R2
  s1?: number; // R2 lift 1.2
  s2?: number; // R2 turn 90° clockwise
  s3?: number; // R2 slide right 4.5
  s4?: number; // R2 slide down 3.7
  green?: number; // green outline of (0,0)-(7,3)
  greenDash?: boolean;
  r2a?: number; // multiplier for R2's "a − b" label (default 1)
  fin?: number; // "a + b" / "a − b" labels on the finished rectangle
  fs?: number;
};
export const Proof3Fig: React.FC<{ m: Map; p: P3 }> = ({ m, p }) => {
  const { draw = 1, sideA = 0, inA2 = 0, cornerLab = 0, ctint = 0, cmove = 0, cfade = 0, ghost = 0, lab1 = 0, cut = 0, edges = 0, s1 = 0, s2 = 0, s3 = 0, s4 = 0, green = 0, greenDash = false, fin = 0, fs = 52, r2a = 1 } = p;
  const Lsh: Pt[] = [[0, 0], [5, 0], [5, 3], [3, 3], [3, 5], [0, 5]];
  const corner: R4 = [3, 3, 5, 5];
  const R1: R4 = [0, 0, 5, 3];
  const R2: R4 = [0, 3, 3, 5];
  const cdx = 5.5 * cmove;
  const co = 1 - cfade;
  const dx = 4.5 * s3;
  const dy = 1.2 * s1 - 3.7 * s4;
  const rot = 90 * s2;
  const t2 = (q: Pt) => tf(R2, q, dx, dy, rot);
  const moving = s1 > 0;
  return (
    <>
      <Pg p={Lsh} m={m} fill={VIO} fo={0.14} stroke={VIO} w={7} o={Math.min(1, draw * 3) * (1 - cut)} />
      {ghost > 0 && <Pg p={rp(corner)} m={m} stroke={AMB} w={5} dash="12 10" o={ghost * (1 - s1)} />}
      <PRect r={corner} m={m} dx={cdx} fill={VIO} fo={0.14} stroke={VIO} w={7} o={(1 - ctint) * co * Math.min(1, draw * 3)} />
      <PRect r={corner} m={m} dx={cdx} fill={AMB} fo={0.2} stroke={AMB} w={7} o={ctint * co} />
      {/* cut pieces */}
      <PRect r={R1} m={m} fill={GREY1} fo={0.95} stroke={C.ink} w={4} o={cut} />
      <PRect r={R2} m={m} dx={dx} dy={dy} rot={rot} fill={GREY2} fo={0.95} stroke={C.ink} w={4} o={cut} />
      {cut > 0 && !moving && <Seg a={m([0, 3])} b={m([3, 3])} color={C.ink} w={4} dash="12 10" o={cut} />}
      {green > 0 && <Pg p={rp([0, 0, 7, 3])} m={m} fill={greenDash ? 'none' : C.primary} fo={0.16} stroke={C.primary} w={9} dash={greenDash ? '18 12' : undefined} o={green} />}
      {/* labels */}
      <Tx p={m([1.8, 1.8])} parts={L_A2} size={fs + 16} o={inA2 * (1 - ctint)} />
      <Edge m={m} p={[2.5, 0]} n={[0, -1]} parts={L_A} size={fs} o={Math.max(sideA * (1 - cut), edges * (1 - fin))} />
      <Edge m={m} p={[0, 2.5]} n={[-1, 0]} parts={L_A} size={fs} o={sideA * (1 - cut)} />
      <Edge m={m} p={[4, 5]} n={[0, 1]} parts={L_B} size={fs} o={cornerLab * co} />
      <Edge m={m} p={[5 + cdx, 4]} n={[1, 0]} parts={L_B} size={fs} o={cornerLab * co} />
      <Tx p={m([4 + cdx, 4])} parts={L_B2} size={fs + 8} o={ctint * co} />
      <Tx p={m([2.5, 1.5])} parts={L_A2mB2} size={fs + 4} o={lab1 * (1 - s1)} />
      <Edge m={m} p={[5, 1.5]} n={[1, 0]} parts={L_AmB} size={fs} o={edges * (1 - Math.max(fin, Math.min(1, s3 * 5)))} />
      {/* R2 labels ride with the piece */}
      {([
        [[1.5, 5], [0, 1], L_AmB],
        [[0, 4], [-1, 0], L_B],
      ] as [Pt, Pt, Parts][]).map(([q, n, parts], i) => {
        const c = t2(q);
        const nn = rotv(n, rot);
        const cc = m(c);
        const hw = wOf(parts, fs) / 2;
        return <Tx key={i} p={[cc[0] + nn[0] * (hw + 16), cc[1] - nn[1] * (fs * 0.5 + 16)]} parts={parts} size={fs} o={edges * (i === 0 ? r2a : 1)} />;
      })}
      <Edge m={m} p={[3.5, 0]} n={[0, -1]} parts={L_ApB} size={fs} o={fin} />
      <Edge m={m} p={[0, 1.5]} n={[-1, 0]} parts={L_AmB} size={fs} o={fin} />
    </>
  );
};

// =====================================================================================
// Example 3 picture: square of side n + 50 split at n (a = n, b = 50), the corner 50² is missing
// =====================================================================================
export const Ex3Fig: React.FC<{ m: Map; ticks: number; fill: number; fs?: number }> = ({ m, ticks, fill, fs = 44 }) => {
  const n50: Parts = [['50', AMB], ['n', VIO]];
  return (
    <>
      <Pg p={rp([0, 0, 5, 5])} m={m} fill={VIO} fo={0.14} stroke={VIO} w={5} o={ticks} />
      <Pg p={rp([5, 0, 7, 5])} m={m} fill={BLUE} fo={0.14} stroke={BLUE} w={5} o={ticks} />
      <Pg p={rp([0, 5, 5, 7])} m={m} fill={BLUE} fo={0.14} stroke={BLUE} w={5} o={ticks} />
      <Pg p={rp([5, 5, 7, 7])} m={m} fill={AMB} fo={0.2 * fill} stroke={AMB} w={5} dash={fill < 1 ? '12 10' : undefined} o={ticks} />
      <Tx p={m([2.5, 2.5])} parts={[['n²', VIO]]} size={fs + 8} o={ticks} />
      <Tx p={m([6, 2.5])} parts={n50} size={fs} o={ticks} />
      <Tx p={m([2.5, 6])} parts={n50} size={fs} o={ticks} />
      <Tx p={m([6, 6])} parts={[['50²', AMB]]} size={fs} o={ticks} />
      <Edge m={m} p={[2.5, 0]} n={[0, -1]} parts={[['n', VIO]]} size={fs} o={ticks} gap={10} />
      <Edge m={m} p={[6, 0]} n={[0, -1]} parts={[['50', AMB]]} size={fs} o={ticks} gap={10} />
    </>
  );
};
