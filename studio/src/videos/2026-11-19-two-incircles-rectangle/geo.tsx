import { useCurrentFrame } from 'remotion';
import { at, type Scene } from '../../lib/Explainer';
import type { Pt } from '../../lib/grid';
import { F, GRN, GRN_D, INK, VIO, W as WORD, lerp, Lbl, Seg, pts } from './kit';
import SEGS from './segs.json';

// ---------------------------------------------------------------- scene helpers
export const mk = (scene: Scene) => ({
  L: (i: number, t = 0) => at(scene, i, t),
  w: (i: number, word: string, n = 0, fb = 0.5) => WORD(scene, i, word, n, fb),
  /** start frame of the k-th voiced segment of line i (k < 0 counts from the end), from WAV silence gaps */
  sg: (i: number, k: number) => {
    const s = (SEGS as unknown as Record<string, number[][]>)[`${scene.id}:${i}`] ?? [];
    const e = s[k < 0 ? s.length + k : k];
    return e ? scene.lines[i].from + e[0] : at(scene, i, 0.8);
  },
  /** end frame of the last voiced segment of line i */
  se: (i: number) => {
    const s = (SEGS as unknown as Record<string, number[][]>)[`${scene.id}:${i}`] ?? [];
    const e = s[s.length - 1];
    return e ? scene.lines[i].from + e[1] + 2 : scene.lines[i].from + scene.lines[i].frames - 6;
  },
});
export const pulse = (f: number, a: number, b: number) => F(f, a, 8) * (1 - F(f, b, 10));

// ---------------------------------------------------------------- geometry (screen coords; maths y is up)
export const U = 38;
export const OX = 140;
export const OY = 735;
export const S = ([x, y]: Pt): Pt => [OX + U * x, OY - U * y];

export type G = {
  Wd: number; Hd: number; d: number; r: number; ri: number;
  A: Pt; B: Pt; C: Pt; D: Pt; O1: Pt; O2: Pt; P: Pt; Q: Pt; T1: Pt; T2: Pt; T3: Pt; T4: Pt; M: Pt;
  u: Pt; n: Pt; ang: number; AP: number; AQ: number;
  dp: (t: number, off?: number) => Pt;
};

/** Everything for a W-wide, H-tall drawing (units); the circles are the true incircles of that drawing. */
export const geom = (Wd: number, Hd: number): G => {
  const d = Math.hypot(Wd, Hd);
  const r = (Wd + Hd - d) / 2;
  const AP = Wd - r;
  const AQ = Hd - r;
  const A = S([0, 0]);
  const Cc = S([Wd, Hd]);
  const u: Pt = [(Cc[0] - A[0]) / (d * U), (Cc[1] - A[1]) / (d * U)];
  const n: Pt = [-u[1], u[0]]; // lower-right side of the diagonal
  const dp = (t: number, off = 0): Pt => [A[0] + u[0] * t * U + n[0] * off, A[1] + u[1] * t * U + n[1] * off];
  return {
    Wd, Hd, d, r, ri: r * U, A, B: S([Wd, 0]), C: Cc, D: S([0, Hd]),
    O1: S([Wd - r, r]), O2: S([r, Hd - r]), P: dp(AP), Q: dp(AQ),
    T1: S([Wd - r, 0]), T2: S([Wd, r]), T3: S([0, Hd - r]), T4: S([r, Hd]), M: S([Wd / 2, Hd / 2]),
    u, n, ang: (Math.atan2(u[1], u[0]) * 180) / Math.PI, AP, AQ, dp,
  };
};

/** Label rotated to lie along the diagonal. */
export const RLbl: React.FC<{ g: G; p: Pt; text: string; start: number; end?: number; color?: string; size?: number }> = ({ g, p, text, start, end, color = INK, size = 46 }) => (
  <g transform={`rotate(${g.ang} ${p[0]} ${p[1]})`}>
    <Lbl p={p} text={text} start={start} end={end} color={color} size={size} />
  </g>
);

/** Rectangle + diagonal + both incircles. */
export const Fig: React.FC<{
  g: G; tint?: number; circ?: number; pq?: number; circGlow?: number; ptGlow?: number; wGlow?: number; rightMarks?: boolean;
}> = ({ g, tint = 1, circ = 1, pq = 1, circGlow = 0, ptGlow = 0, wGlow = 0, rightMarks = true }) => {
  const { A, B, C: Cc, D, O1, O2, ri, P, Q } = g;
  const s = 28;
  return (
    <g>
      <polygon points={pts(A, B, Cc)} fill={GRN} fillOpacity={0.12 * tint} />
      <polygon points={pts(A, D, Cc)} fill={VIO} fillOpacity={0.12 * tint} />
      <circle cx={O1[0]} cy={O1[1]} r={ri} fill={GRN} fillOpacity={0.12 * circ} />
      <circle cx={O2[0]} cy={O2[1]} r={ri} fill={VIO} fillOpacity={0.12 * circ} />
      {circGlow > 0 && (
        <>
          <circle cx={O1[0]} cy={O1[1]} r={ri} fill="none" stroke={GRN} strokeWidth={20} opacity={circGlow * 0.55} />
          <circle cx={O2[0]} cy={O2[1]} r={ri} fill="none" stroke={VIO} strokeWidth={20} opacity={circGlow * 0.55} />
        </>
      )}
      {wGlow > 0 && <polygon points={pts(A, B, Cc, D)} fill="none" stroke="#f59f0a" strokeWidth={18} strokeLinejoin="round" opacity={wGlow * 0.6} />}
      <circle cx={O1[0]} cy={O1[1]} r={ri} fill="none" stroke={GRN_D} strokeWidth={7} opacity={circ} />
      <circle cx={O2[0]} cy={O2[1]} r={ri} fill="none" stroke={VIO} strokeWidth={7} opacity={circ} />
      <polygon points={pts(A, B, Cc, D)} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <line x1={A[0]} y1={A[1]} x2={Cc[0]} y2={Cc[1]} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      {rightMarks && (
        <>
          <path d={`M ${B[0] - s} ${B[1]} L ${B[0] - s} ${B[1] - s} L ${B[0]} ${B[1] - s}`} fill="none" stroke={INK} strokeWidth={5} />
          <path d={`M ${D[0] + s} ${D[1]} L ${D[0] + s} ${D[1] + s} L ${D[0]} ${D[1] + s}`} fill="none" stroke={INK} strokeWidth={5} />
        </>
      )}
      {pq > 0 && (
        <>
          {ptGlow > 0 && (
            <>
              <circle cx={P[0]} cy={P[1]} r={30} fill="#f59f0a" opacity={ptGlow * 0.5} />
              <circle cx={Q[0]} cy={Q[1]} r={30} fill="#f59f0a" opacity={ptGlow * 0.5} />
            </>
          )}
          <circle cx={P[0]} cy={P[1]} r={14 * pq} fill={GRN_D} stroke="#fff" strokeWidth={3} />
          <circle cx={Q[0]} cy={Q[1]} r={14 * pq} fill={VIO} stroke="#fff" strokeWidth={3} />
        </>
      )}
    </g>
  );
};

/** Corner letters A B C D (outside the corners). */
export const Corners: React.FC<{ g: G; starts: [number, number, number, number]; end?: number }> = ({ g, starts, end }) => (
  <>
    <Lbl p={[g.A[0] - 42, g.A[1] + 40]} text="A" start={starts[0]} end={end} size={54} />
    <Lbl p={[g.B[0] + 42, g.B[1] + 40]} text="B" start={starts[1]} end={end} size={54} />
    <Lbl p={[g.C[0] + 42, g.C[1] - 40]} text="C" start={starts[2]} end={end} size={54} />
    <Lbl p={[g.D[0] - 42, g.D[1] - 40]} text="D" start={starts[3]} end={end} size={54} />
  </>
);

/** P (lower-right of the diagonal) and Q (upper-left). */
export const PQLabels: React.FC<{ g: G; pStart: number; qStart: number; end?: number }> = ({ g, pStart, qStart, end }) => (
  <>
    <Lbl p={g.dp(g.AP, 60)} text="P" start={pStart} end={end} size={54} color={GRN_D} />
    <Lbl p={g.dp(g.AQ, -60)} text="Q" start={qStart} end={end} size={54} color={VIO} />
  </>
);

/** Side numbers: bottom and right. */
export const SideNums: React.FC<{ g: G; w: string; h: string; start: number; end?: number; hEnd?: number; wEnd?: number; glow?: number }> = ({ g, w, h, start, end, hEnd, wEnd, glow = 0 }) => (
  <>
    <Lbl p={[(g.A[0] + g.B[0]) / 2, g.A[1] + 56]} text={w} start={start} end={wEnd ?? end} size={52} glow={glow} />
    <Lbl p={[g.B[0] + 62, (g.B[1] + g.C[1]) / 2]} text={h} start={start} end={hEnd ?? end} size={52} glow={glow} />
  </>
);

export { lerp };

/** The P-Q gap: a thick segment on the diagonal and its label (? or PQ) on a leader, clear of the P and Q letters. */
export const GapMark: React.FC<{ g: G; start: number; end?: number; text?: string; off?: number; size?: number; labelStart?: number }> = ({ g, start, end, text = '?', off = 140, size = 70, labelStart }) => {
  const m = (g.AP + g.AQ) / 2;
  return (
    <>
      <Seg a={g.dp(g.AP)} b={g.dp(g.AQ)} color="#f59f0a" w={16} start={start} end={end} />
      <Seg a={g.dp(m, 20)} b={g.dp(m, off - size * 0.6)} color="#f59f0a" w={5} dash="8 8" start={labelStart ?? start + 4} end={end} />
      <Lbl p={g.dp(m, off)} text={text} start={labelStart ?? start + 4} end={end} size={size} color="#f59f0a" />
    </>
  );
};
