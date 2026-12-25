import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-four-posts-round-garden';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const tx = String.raw;
const PANEL = 960;
const DEG = Math.PI / 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const bump = (f: number, s: number, d = 34) => (f < s || f > s + d ? 0 : Math.sin((Math.PI * (f - s)) / d));
const mir = (p: Pt, s: number, gx: number): Pt => [gx + s * (p[0] - gx), p[1]];
const T4 = [0, 0, 0, 0] as [number, number, number, number];
const SIDE_COL = [C.primary, C.violet, C.primary, C.violet];
const XC = C.amber; // x
const YC = C.blue; // y
const ZC = '#ea580c'; // z
const WC = '#14b8a6'; // w

// ---------- geometry (verify.py prints the same coordinates) ----------
type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; P: Pt; E: Pt; O: Pt; R: number; k: number; lp: Record<'A' | 'B' | 'C' | 'D' | 'E', Pt>; off: number[] };
const mkGeo = (ab: number, bc: number, cd: number, da: number, s: number, ctr: Pt, off: number[]): Geo => {
  const h = Math.hypot(ab, cd);
  const [m, n] = [da / h, bc / h];
  const M = { A: [-ab * m, 0], B: [0, -ab * n], C: [cd * n, 0], D: [0, cd * m] } as Record<string, Pt>;
  const oc: Pt = [(M.A[0] + M.C[0]) / 2, (M.B[1] + M.D[1]) / 2];
  const T = (p: Pt): Pt => [ctr[0] + s * (p[0] - oc[0]), ctr[1] - s * (p[1] - oc[1])];
  const [A, B, Cc, D] = [T(M.A), T(M.B), T(M.C), T(M.D)];
  const E: Pt = [2 * ctr[0] - D[0], D[1]];
  const R = (s * h) / 2;
  const k = s / 72;
  const rad = (p: Pt): Pt => {
    const l = Math.hypot(p[0] - ctr[0], p[1] - ctr[1]);
    return [ctr[0] + ((p[0] - ctr[0]) / l) * (R + 52 * k), ctr[1] + ((p[1] - ctr[1]) / l) * (R + 52 * k)];
  };
  const sg = D[0] < ctr[0] ? -1 : 1;
  return {
    A, B, C: Cc, D, E, P: T([0, 0]), O: ctr, R, k, off,
    lp: { A: rad(A), B: rad(B), C: rad(Cc), D: [D[0] + sg * 58 * k, D[1] - 6 * k], E: [E[0] - sg * 58 * k, E[1] - 6 * k] },
  };
};
const G = mkGeo(2, 6, 9, 7, 72, [470, 450], [56, 42, 50, 48]);
const GV = mkGeo(7, 3, 9, 11, 58, [470, 450], [46, 58, 50, 48]);
const GS = mkGeo(2, 6, 9, 7, 57.6, [1420, 365], [0, 0, 0, 0]); // small copy of the original figure (sol1-angles)

const sideLab = (g: Geo, p: Pt, q: Pt, off: number): Pt => {
  const m = lerp(p, q, 0.5);
  let [nx, ny] = [-(q[1] - p[1]), q[0] - p[0]];
  const l = Math.hypot(nx, ny);
  nx /= l;
  ny /= l;
  if (nx * (m[0] - g.P[0]) + ny * (m[1] - g.P[1]) < 0) [nx, ny] = [-nx, -ny];
  return [m[0] + nx * off, m[1] + ny * off];
};
const arcPts = (g: Geo, from: Pt, to: Pt, n = 50): Pt[] => {
  const a1 = Math.atan2(from[1] - g.O[1], from[0] - g.O[0]);
  const a2 = Math.atan2(to[1] - g.O[1], to[0] - g.O[0]);
  // the short way round (every arc used here is under half a circle)
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return Array.from({ length: n + 1 }, (_, i) => [g.O[0] + g.R * Math.cos(a1 + (d * i) / n), g.O[1] + g.R * Math.sin(a1 + (d * i) / n)] as Pt);
};
const partial = (pts: Pt[], t: number) => pts.slice(0, Math.max(2, Math.round(pts.length * t)));

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; progress?: number; dash?: string; opacity?: number }> = ({ a, b, color, w = 6, progress = 1, dash, opacity = 1 }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />
  );
const Dot: React.FC<{ p: Pt; color?: string; r?: number; opacity?: number }> = ({ p, color = C.ink, r = 11, opacity = 1 }) => (opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={opacity} />);
const Poly: React.FC<{ pts: Pt[]; fill?: string; opacity?: number; stroke?: string; w?: number; close?: boolean; dash?: string }> = ({ pts, fill = 'none', opacity = 1, stroke, w = 6, close = true, dash }) =>
  opacity <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')}${close ? ' Z' : ''}`} fill={fill} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} opacity={opacity} />;
const unit = (v: Pt, p: Pt): Pt => {
  const l = Math.hypot(p[0] - v[0], p[1] - v[1]);
  return [(p[0] - v[0]) / l, (p[1] - v[1]) / l];
};
const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; size?: number; color?: string; opacity?: number }> = ({ v, a, b, size = 28, color = C.ink, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const [ua, ub] = [unit(v, a), unit(v, b)];
  const [p1, p2, p3]: Pt[] = [[v[0] + ua[0] * size, v[1] + ua[1] * size], [v[0] + (ua[0] + ub[0]) * size, v[1] + (ua[1] + ub[1]) * size], [v[0] + ub[0] * size, v[1] + ub[1] * size]];
  return <Poly pts={[p1, p2, p3]} stroke={color} w={5} opacity={opacity} close={false} />;
};
/** Filled wedge between rays v→a and v→b. */
const Wedge: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; opacity?: number; ring?: boolean }> = ({ v, a, b, r, color, opacity = 1, ring = true }) => {
  if (opacity <= 0) return null;
  const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]);
  let d = Math.atan2(b[1] - v[1], b[0] - v[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const pts = Array.from({ length: 21 }, (_, i) => [v[0] + r * Math.cos(a1 + (d * i) / 20), v[1] + r * Math.sin(a1 + (d * i) / 20)] as Pt);
  return (
    <>
      <Poly pts={[v, ...pts]} fill={color} opacity={0.32 * opacity} />
      {ring && <Poly pts={pts} stroke={color} w={7} opacity={opacity} close={false} />}
    </>
  );
};
/** Point `d` from v along the bisector of angle a-v-b. */
const bis = (v: Pt, a: Pt, b: Pt, d: number): Pt => {
  const [ua, ub] = [unit(v, a), unit(v, b)];
  const s = Math.hypot(ua[0] + ub[0], ua[1] + ub[1]);
  return [v[0] + ((ua[0] + ub[0]) / s) * d, v[1] + ((ua[1] + ub[1]) / s) * d];
};
const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 54, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 52, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color = C.violet, size = 44, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10) }}>
      <div style={{ background: C.card, border: `5px solid ${color}`, borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{children}</div>
    </div>
  );
};
const Note: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 24, padding: '12px 32px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{children}</div>;
};

const CHOICES = ['15', '24', '30', '36', '60'];
const ChoiceRow: React.FC<{ y: number; pulse?: (i: number) => number; state?: (i: number) => 'neutral' | 'green' | 'red'; size?: number; x?: number; show?: number }> = ({ y, pulse, state, size = 46, x = PANEL, show = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: show }}>
    {CHOICES.map((c, i) => {
      const st = state?.(i) ?? 'neutral';
      const col = st === 'green' ? C.green : st === 'red' ? C.red : C.ink;
      return (
        <div key={i} style={{ transform: `scale(${1 + 0.16 * (pulse?.(i) ?? 0)})`, background: st === 'green' ? 'rgba(33,196,93,0.16)' : C.card, border: `4px solid ${st === 'neutral' ? 'transparent' : col}`, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, color: col, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      );
    })}
  </div>
);
const Chip: React.FC<{ x: number; y: number; letter: string; value: string; start: number }> = ({ x, y, letter, value, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10) }}>
      <div style={{ background: 'rgba(239,67,67,0.1)', border: `4px solid ${C.red}`, borderRadius: 18, padding: '10px 28px', fontSize: 56, fontWeight: 800, color: C.red, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
        <span style={{ color: C.muted, fontSize: 38 }}>{letter}</span>
        {value}
        <span style={{ fontSize: 60 }}>✗</span>
      </div>
    </div>
  );
};

// ---------- the figure ----------
type Lb = { t: string; op?: number; size?: number; c?: string } | null;
type Fp = {
  g: Geo; circ?: number; circOp?: number; garden?: number; fill?: number;
  sideOp?: number[]; glow?: number[]; diag?: [number, number]; diagOp?: number; rm?: number; rmColor?: string;
  dots?: number[]; letters?: number[]; lab?: Lb[]; children?: React.ReactNode;
};
const ONE4 = [1, 1, 1, 1];
const Fig: React.FC<Fp> = ({ g, circ = 1, circOp = 1, garden = 0, fill = 0, sideOp = ONE4, glow = T4, diag = [1, 1], diagOp = 1, rm = 1, rmColor = C.ink, dots = ONE4, letters = ONE4, lab = [null, null, null, null], children }) => {
  const { A, B, C: Cc, D, P } = g;
  const V = [A, B, Cc, D];
  const sides: [Pt, Pt][] = [[A, B], [B, Cc], [Cc, D], [D, A]];
  const names = ['A', 'B', 'C', 'D'] as const;
  const sw = 7 + 8 * garden;
  return (
    <>
      <circle cx={g.O[0]} cy={g.O[1]} r={g.R} fill={`rgba(33,196,93,${0.17 * garden * circOp})`} />
      <Poly pts={V} fill={C.primary} opacity={0.22 * fill} />
      {circ > 0 && <circle cx={g.O[0]} cy={g.O[1]} r={g.R} fill="none" stroke={C.muted} strokeWidth={6} opacity={circOp} strokeDasharray={1} pathLength={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${g.O[0]} ${g.O[1]})`} />}
      {sides.map(([p, q], i) => (
        <g key={i}>
          {glow[i] > 0 && <Seg a={p} b={q} color={SIDE_COL[i]} w={32} opacity={0.25 * glow[i]} />}
          <Seg a={p} b={q} color={SIDE_COL[i]} w={sw + 8 * glow[i]} opacity={sideOp[i] * circOp} />
        </g>
      ))}
      {([[A, Cc], [B, D]] as [Pt, Pt][]).map(([p, q], i) => (
        <g key={i}>
          <Seg a={p} b={q} color={C.muted} w={6} progress={diag[i]} opacity={diagOp * (1 - garden)} />
          <Seg a={p} b={q} color="#d4a95a" w={13} progress={diag[i]} opacity={diagOp * garden} />
        </g>
      ))}
      <RightMark v={P} a={Cc} b={D} color={rmColor} opacity={rm * diag[0] * diag[1] * circOp} />
      {V.map((p, i) => (
        <g key={i}>
          <Dot p={p} r={(11 + 6 * garden) * Math.min(dots[i], 1.6)} opacity={Math.min(1, dots[i])} />
          <Lab p={g.lp[names[i]]} text={names[i]} size={Math.max(48, 54 * g.k)} opacity={letters[i]} />
        </g>
      ))}
      {lab.map((l, i) =>
        l ? <Lab key={i} p={sideLab(g, sides[i][0], sides[i][1], g.off[i])} text={l.t} color={l.c ?? SIDE_COL[i]} size={l.size ?? 58} opacity={l.op ?? 1} /> : null,
      )}
      {children}
    </>
  );
};
const L = (t: string, op = 1, size?: number, c?: string): Lb => ({ t, op, size, c });
const LABS = (ops: number[] = ONE4, q = '?', nums: string[] = ['2', '6', '9']): Lb[] => [L(nums[0], ops[0]), L(nums[1], ops[1]), L(nums[2], ops[2]), L(q, ops[3], q === '?' ? 68 : 58)];

// ---------- the flip: both pieces, drawn by points so nothing squashes ----------
type Flip = {
  g: Geo; e: number; sep?: number; ghost?: number; bdOp?: number; markLow?: number; dOp?: number; txt?: string[]; labOp?: number[];
  tintTop?: number; tintBot?: number; glow?: number[]; acGlow?: number; acOp?: number; bdLowOp?: number; letters?: number;
};
const FlipLayer: React.FC<Flip> = ({ g, e, sep = 0, ghost = 0, bdOp = 1, markLow = 0, dOp = 1, txt = ['2', '6', '9', '?'], labOp = ONE4, tintTop = 0.22, tintBot = 0.18, glow = T4, acGlow = 0, acOp = 1, bdLowOp = 1, letters = 1 }) => {
  const { A, B, C: Cc, D, P } = g;
  const s = 1 - 2 * e;
  const gx = g.O[0];
  const top = (p: Pt): Pt => {
    const m = mir(p, s, gx);
    return [m[0], m[1] - sep / 2];
  };
  const bot = (p: Pt): Pt => [p[0], p[1] + sep / 2];
  const lab: [number, Pt, string][] = [
    [0, bot(sideLab(g, A, B, g.off[0])), SIDE_COL[0]],
    [1, bot(sideLab(g, B, Cc, g.off[1])), SIDE_COL[1]],
    [2, top(sideLab(g, Cc, D, g.off[2])), SIDE_COL[2]],
    [3, top(sideLab(g, D, A, g.off[3])), SIDE_COL[3]],
  ];
  const dpt = top(D);
  return (
    <>
      {ghost > 0 && <Poly pts={[A, Cc, D].map((p) => [p[0], p[1] - sep / 2] as Pt)} stroke={C.muted} w={5} dash="14 12" opacity={ghost} />}
      <Poly pts={[bot(A), bot(B), bot(Cc)]} fill={C.blue} opacity={tintBot} />
      <Poly pts={[top(A), top(Cc), top(D)]} fill={C.amber} opacity={tintTop} />
      <Seg a={bot(A)} b={bot(Cc)} color={C.muted} w={6} opacity={acOp} />
      <Seg a={top(A)} b={top(Cc)} color={C.muted} w={6} opacity={acOp} />
      {acGlow > 0 && <Seg a={bot(A)} b={bot(Cc)} color={C.amber} w={22} opacity={0.5 * acGlow} />}
      {acGlow > 0 && <Seg a={top(A)} b={top(Cc)} color={C.amber} w={22} opacity={0.5 * acGlow} />}
      <Seg a={bot(P)} b={bot(B)} color={C.muted} w={6} opacity={bdLowOp} />
      <Seg a={top(P)} b={top(D)} color={C.muted} w={6} opacity={bdOp} />
      <RightMark v={bot(P)} a={bot(A)} b={bot(B)} opacity={markLow * bdLowOp} />
      <RightMark v={top(P)} a={top(Cc)} b={top(D)} opacity={bdOp} />
      {([[bot(A), bot(B), 0], [bot(B), bot(Cc), 1], [top(Cc), top(D), 2], [top(D), top(A), 3]] as [Pt, Pt, number][]).map(([p, q, i]) => (
        <g key={i}>
          {glow[i] > 0 && <Seg a={p} b={q} color={SIDE_COL[i]} w={32} opacity={0.28 * glow[i]} />}
          <Seg a={p} b={q} color={SIDE_COL[i]} w={8 + 8 * glow[i]} />
        </g>
      ))}
      <Dot p={bot(A)} />
      <Dot p={bot(B)} />
      <Dot p={bot(Cc)} />
      <Dot p={dpt} />
      {(['A', 'B', 'C'] as const).map((n, i) => (
        <Lab key={n} p={[g.lp[n][0], g.lp[n][1] + sep / 2]} text={n} opacity={letters} />
      ))}
      <Lab p={[g.lp.D[0], g.lp.D[1] - sep / 2]} text="D" opacity={dOp * letters} />
      {lab.map(([i, p, c]) => (
        <Lab key={i} p={p} text={txt[i]} color={c} size={txt[i] === '?' ? 68 : 58} opacity={labOp[i]} />
      ))}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const post = bump(f, at(scene, 0, 0.15), 40);
  const fence = bump(f, at(scene, 0, 0.45), 70);
  const fill = ease(f, at(scene, 1, 0.1), 24);
  return (
    <Stage>
      <Fig g={G} garden={1} fill={fill} dots={[1 + 0.5 * post, 1 + 0.5 * post, 1 + 0.5 * post, 1 + 0.5 * post]} glow={[fence, fence, fence, fence]} letters={[0, 0, 0, 0]} lab={LABS()} />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0.1);
  const garden = 1 - ease(f, 0, 26);
  const fill = Math.max(garden, ease(f, at(scene, 3, 0.08), 16));
  const letters = ease(f, at(scene, 0, 0.35), 10);
  const dots = bump(f, at(scene, 0, 0.55), 40);
  const ac = bump(f, at(scene, 1, 0.1), 36);
  const bd = bump(f, at(scene, 1, 0.38), 36);
  const rm = bump(f, at(scene, 1, 0.7), 30);
  const h = [bump(f, at(scene, 2, 0.1), 40), bump(f, at(scene, 2, 0.45), 40), bump(f, at(scene, 2, 0.75), 40)];
  const [P, A, B, Cc, D] = [G.P, G.A, G.B, G.C, G.D];
  return (
    <>
      <Stage>
        <Fig g={G} garden={garden} fill={fill} letters={[letters, letters, letters, letters]} dots={[1 + 0.6 * dots, 1 + 0.6 * dots, 1 + 0.6 * dots, 1 + 0.6 * dots]} rmColor={rm > 0.3 ? C.red : C.ink} lab={[L('2', 1, 58 + 18 * h[0]), L('6', 1, 58 + 18 * h[1]), L('9', 1, 58 + 18 * h[2]), L('?', 1)]} glow={[h[0], h[1], h[2], 0]}>
          <circle cx={G.O[0]} cy={G.O[1]} r={G.R} fill="none" stroke={C.primary} strokeWidth={10} opacity={0.7 * bump(f, l0, 40)} />
          <Seg a={A} b={Cc} color={C.amber} w={22} opacity={0.5 * ac} />
          <Seg a={B} b={D} color={C.blue} w={22} opacity={0.5 * bd} />
          <Dot p={P} r={10 + 12 * rm} color={C.red} opacity={rm} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 100, width: 880, background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 44, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Quadrilateral <Tex tex="ABCD" size={48} /> is <Mark on={l0}>inscribed in a circle</Mark>. Its diagonals <Mark on={at(scene, 1, 0.2)}><Tex tex="AC" size={48} /> and <Tex tex="BD" size={48} /> are perpendicular</Mark>. <Mark on={at(scene, 2, 0.1)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex={tx`AB = 2,\; BC = 6,\; CD = 9`} size={48} /></span></Mark>. What is the area of <Tex tex="ABCD" size={48} />?
      </div>
      <ChoiceRow y={560} pulse={(i) => bump(f, at(scene, 3, 0.45 + i * 0.1), 18)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [0.1, 0.27, 0.42, 0.6, 0.8].map((x) => at(scene, 1, x));
  const fill = ease(f, at(scene, 2, 0.1), 16);
  const hl = [0, 1, 2].map((i) => bump(f, t[i], 40));
  const da = bump(f, t[3], 40);
  const rm = bump(f, t[4], 40);
  const chips: [string, string, number][] = [['AB = 2', C.primary, t[0]], ['BC = 6', C.violet, t[1]], ['CD = 9', C.primary, t[2]], ['DA = ?', C.violet, t[3]], ['AC ⟂ BD', C.red, t[4]]];
  return (
    <>
      <Stage>
        <Fig g={G} fill={fill} lab={LABS()} glow={[hl[0], hl[1], hl[2], da]} rmColor={rm > 0.3 ? C.red : C.ink} />
      </Stage>
      {chips.map(([txt, col, st], i) => (
        <Tag key={i} x={PANEL} y={100 + i * 112} start={st} color={col} size={56}>{txt}</Tag>
      ))}
      <div style={{ position: 'absolute', left: PANEL, top: 690, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, at(scene, 2, 0.3)) }}>
        <Tex tex={tx`\text{area} = \;?`} size={84} />
      </div>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const g = variant ? GV : G;
  return (
    <>
      <Stage>
        <Fig g={g} lab={variant ? LABS(ONE4, '?', ['7', '3', '9']) : LABS()} />
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: variant ? 100 : 100, width: 880, textAlign: 'center', ...fadeUp(f, 6) }}>
        <Tex tex={variant ? tx`AB = 7,\; BC = 3,\; CD = 9` : tx`AB = 2,\; BC = 6,\; CD = 9`} size={50} />
        <br />
        <Tex tex={tx`AC \perp BD,\; \text{area} = \;?`} size={50} />
      </div>
      {!variant && <ChoiceRow y={330} x={PANEL + 20} size={46} show={ease(f, 12, 10)} />}
      <div style={{ position: 'absolute', inset: 0, transform: variant ? undefined : 'scale(0.62)', transformOrigin: '1440px 640px' }}>
        <Countdown scene={scene} seconds={5} x={1440} y={variant ? 560 : 640} tick={TICK} />
      </div>
    </>
  );
};

const SolFlip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc } = G;
  const cut = ease(f, at(scene, 0, 0.4), 10);
  const cutOp = cut * (1 - ease(f, at(scene, 1, 0.05), 10));
  const sep = 16 * (ease(f, at(scene, 0, 0.55), 14) - ease(f, at(scene, 2, 0.05), 18));
  const t0 = at(scene, 1, 0.28);
  const e = ease(f, t0, 36);
  const ghost = 0.6 * ease(f, t0 - 4, 6) * (1 - ease(f, at(scene, 3, 0.02), 10));
  const bd = 1 - 0.5 * cut - 0.5 * ease(f, at(scene, 4, 0.7), 20);
  const g1 = bump(f, at(scene, 3, 0.3), 64);
  const g2 = bump(f, at(scene, 4, 0.3), 64);
  return (
    <>
      <Stage>
        <Seg a={[A[0] - 50, A[1]]} b={[Cc[0] + 50, A[1]]} color={C.red} w={8} dash="18 12" opacity={cutOp} />
        <FlipLayer g={G} e={e} sep={sep} ghost={ghost} bdOp={bd} markLow={cut} dOp={1 - ease(f, t0, 10)} acGlow={bump(f, at(scene, 2, 0.25), 44)} glow={[g1, g2, g1, g2]} />
        <Dot p={A} r={12 + 22 * g1} color={C.primary} opacity={g1 > 0 ? 0.8 : 0} />
        <Dot p={Cc} r={12 + 22 * g2} color={C.violet} opacity={g2 > 0 ? 0.8 : 0} />
      </Stage>
      <Tag x={PANEL} y={110} start={at(scene, 0, 0.6)} color={C.amber}>top piece</Tag>
      <Tag x={PANEL} y={220} start={at(scene, 0, 0.8)} color={C.blue}>bottom piece</Tag>
      <Tag x={PANEL} y={400} start={at(scene, 2, 0.35)} color={C.green} size={52}>same area</Tag>
    </>
  );
};

const SolAngles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, E, P } = G;
  const S = GS;
  const tri1 = ease(f, at(scene, 0, 0.3), 14);
  const pulse1 = bump(f, at(scene, 0, 0.55), 40);
  const xy = ease(f, at(scene, 1, 0.3), 12);
  const wB = ease(f, at(scene, 2, 0.15), 12);
  const arcAD = ease(f, at(scene, 2, 0.3), 30);
  const wC = ease(f, at(scene, 2, 0.6), 12);
  const yC = ease(f, at(scene, 3, 0.6), 10);
  const same = ease(f, at(scene, 3, 0.2), 12);
  const arrow = ease(f, at(scene, 4, 0.05), 24) * (1 - ease(f, at(scene, 4, 0.3), 10));
  const yA = ease(f, at(scene, 4, 0.3), 12);
  const merge1 = ease(f, at(scene, 4, 0.7), 12);
  const tri2 = ease(f, at(scene, 5, 0.05), 14);
  const pulse2 = bump(f, at(scene, 5, 0.2), 36);
  const z = ease(f, at(scene, 5, 0.5), 12);
  const wB2 = ease(f, at(scene, 5, 0.62), 12);
  const arcCD = ease(f, at(scene, 6, 0.3), 30);
  const wA = ease(f, at(scene, 6, 0.55), 12);
  const wCm = ease(f, at(scene, 7, 0.3), 12);
  const merge2 = ease(f, at(scene, 7, 0.7), 12);
  const fadeAD = 1 - 0.65 * ease(f, at(scene, 4, 0.2), 14);
  const fadeAng = (m: number) => 1 - 0.7 * m;
  const arcADpts = arcPts(S, S.A, S.D);
  const arcCDpts = arcPts(S, S.C, S.D);
  const dirs = (v: Pt, a: Pt, b: Pt, d: number) => bis(v, a, b, d);
  return (
    <>
      <Stage>
        {/* main figure: the flipped shape */}
        <FlipLayer g={G} e={1} bdOp={0} markLow={1} dOp={0} labOp={[0, 0, 0, 0]} tintTop={0} tintBot={0} acOp={0.9} />
        <Poly pts={[A, B, P]} fill={C.amber} opacity={0.3 * tri1} />
        <Poly pts={[Cc, B, P]} fill={C.blue} opacity={0.26 * tri2} />
        <RightMark v={P} a={A} b={B} color={C.amber} size={30} opacity={Math.max(pulse1, 0)} />
        <RightMark v={P} a={Cc} b={B} color={C.blue} size={30} opacity={Math.max(pulse2, 0)} />
        <Wedge v={A} a={Cc} b={B} r={90} color={XC} opacity={xy * fadeAng(merge1)} />
        <Wedge v={A} a={Cc} b={E} r={110} color={YC} opacity={yA * fadeAng(merge1)} />
        <Lab p={bis(A, Cc, B, 62)} text="x" color={XC} size={48} opacity={xy * fadeAng(merge1)} />
        <Lab p={bis(A, Cc, E, 150)} text="y" color={YC} size={52} opacity={yA * fadeAng(merge1)} />
        <RightMark v={A} a={B} b={E} color={C.red} size={40} opacity={merge1} />
        <Wedge v={Cc} a={A} b={B} r={110} color={ZC} opacity={z * fadeAng(merge2)} />
        <Wedge v={Cc} a={A} b={E} r={100} color={WC} opacity={wCm * fadeAng(merge2)} />
        <Seg a={[Cc[0] - 80, Cc[1] + 12]} b={[Cc[0] - 70, Cc[1] + 52]} color={ZC} w={4} opacity={z * fadeAng(merge2)} />
        <Lab p={[Cc[0] - 70, Cc[1] + 80]} text="z" color={ZC} size={52} opacity={z * fadeAng(merge2)} />
        <Lab p={bis(Cc, A, E, 145)} text="w" color={WC} size={52} opacity={wCm * fadeAng(merge2)} />
        <RightMark v={Cc} a={B} b={E} color={C.red} size={40} opacity={merge2} />
        {/* replay arrow from C to A above AC */}
        {arrow > 0 && (
          <g opacity={arrow}>
            <Seg a={[Cc[0] - 30, A[1] - 34]} b={[Cc[0] - 30 - (Cc[0] - A[0] - 90) * arrow, A[1] - 34]} color={YC} w={7} />
            <Dot p={[Cc[0] - 30 - (Cc[0] - A[0] - 90) * arrow, A[1] - 34]} color={YC} r={13} />
          </g>
        )}
        {/* small original figure */}
        <Fig g={S} letters={[1, 1, 1, 1]} rm={1}>
          <Poly pts={[S.A, S.B, S.P]} fill={C.amber} opacity={0.3 * tri1} />
          <Poly pts={[S.C, S.B, S.P]} fill={C.blue} opacity={0.26 * tri2} />
          <RightMark v={S.P} a={S.A} b={S.B} color={C.amber} size={24} opacity={pulse1} />
          <RightMark v={S.P} a={S.C} b={S.B} color={C.blue} size={24} opacity={pulse2} />
          {arcAD > 0 && <Poly pts={partial(arcADpts, arcAD)} stroke={YC} w={16} opacity={fadeAD} close={false} />}
          {arcCD > 0 && <Poly pts={partial(arcCDpts, arcCD)} stroke={WC} w={16} close={false} />}
          <Wedge v={S.A} a={S.C} b={S.B} r={52} color={XC} opacity={xy} />
          <Wedge v={S.B} a={S.A} b={S.P} r={46} color={YC} opacity={xy} />
          <Lab p={[S.A[0] - 46, S.A[1] + 82]} text="x" color={XC} size={48} opacity={xy} />
          <Seg a={dirs(S.A, S.C, S.B, 38)} b={[S.A[0] - 36, S.A[1] + 62]} color={XC} w={4} opacity={xy} />
          <Lab p={dirs(S.B, S.A, S.P, 40)} text="y" color={YC} size={48} opacity={xy} />
          {wB > 0 && <Seg a={S.B} b={S.A} color={YC} w={11} opacity={wB * fadeAD} />}
          {wB > 0 && <Seg a={S.B} b={S.D} color={YC} w={11} opacity={wB * fadeAD} />}
          <Wedge v={S.B} a={S.A} b={S.D} r={110} color={YC} opacity={wB * fadeAD} ring={false} />
          {wC > 0 && <Seg a={S.C} b={S.A} color={YC} w={11} opacity={wC * fadeAD} />}
          {wC > 0 && <Seg a={S.C} b={S.D} color={YC} w={11} opacity={wC * fadeAD} />}
          <Wedge v={S.C} a={S.A} b={S.D} r={110} color={YC} opacity={wC * fadeAD} ring={false} />
          <Lab p={dirs(S.C, S.A, S.D, 80)} text="y" color={YC} size={52} opacity={yC} />
          <Wedge v={S.C} a={S.A} b={S.B} r={80} color={ZC} opacity={z} />
          <Seg a={[S.C[0] - 80, S.C[1] + 10]} b={[S.C[0] - 76, S.C[1] + 44]} color={ZC} w={4} opacity={z} />
          <Lab p={[S.C[0] - 76, S.C[1] + 68]} text="z" color={ZC} size={48} opacity={z} />
          {wB2 > 0 && <Seg a={S.B} b={S.D} color={WC} w={11} opacity={wB2} />}
          {wB2 > 0 && <Seg a={S.B} b={S.C} color={WC} w={11} opacity={wB2} />}
          <Wedge v={S.B} a={S.P} b={S.C} r={70} color={WC} opacity={wB2} />
          <Lab p={dirs(S.B, S.P, S.C, 50)} text="w" color={WC} size={48} opacity={wB2} />
          {wA > 0 && <Seg a={S.A} b={S.C} color={WC} w={11} opacity={wA} />}
          {wA > 0 && <Seg a={S.A} b={S.D} color={WC} w={11} opacity={wA} />}
          <Wedge v={S.A} a={S.C} b={S.D} r={70} color={WC} opacity={wA} />
          <Lab p={dirs(S.A, S.C, S.D, 50)} text="w" color={WC} size={48} opacity={wA} />
        </Fig>
      </Stage>
      <Eq x={PANEL + 10} y={676} start={at(scene, 1, 0.7)} tex={tx`x + y = 90^\circ`} size={52} color={C.amber} />
      <Eq x={PANEL + 450} y={676} start={at(scene, 5, 0.85)} tex={tx`z + w = 90^\circ`} size={52} color={WC} />
      <Tag x={PANEL + 10} y={748} start={at(scene, 3, 0.2)} color={YC} size={38}>same arc → same angle</Tag>
    </>
  );
};

const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, E } = G;
  const eLet = ease(f, at(scene, 0, 0.2), 8);
  const eb = ease(f, at(scene, 0, 0.45), 20);
  const tri = ease(f, at(scene, 0, 0.7), 14);
  const gA = bump(f, at(scene, 1, 0.1), 50);
  const gC = bump(f, at(scene, 2, 0.1), 50);
  const gEB = ease(f, at(scene, 2, 0.45), 12) * (1 - ease(f, at(scene, 3, 0.05), 10) * 0.6);
  const seven = f >= at(scene, 4, 0.87);
  const l5 = f >= at(scene, 5, 0.85);
  return (
    <>
      <Stage>
        <FlipLayer g={G} e={1} bdOp={0} markLow={0} dOp={0} tintTop={0} tintBot={0} acOp={0.2} bdLowOp={0.2} txt={['2', '6', '9', seven ? '7' : '?']} glow={[gA, gC, gA, gC]} />
        <Poly pts={[A, B, E]} fill={C.primary} opacity={0.22 * tri} />
        <Poly pts={[Cc, B, E]} fill={C.violet} opacity={0.2 * tri} />
        <Seg a={E} b={B} color={C.ink} w={9 + 10 * gEB} progress={eb} />
        <RightMark v={A} a={B} b={E} size={36} color={C.red} opacity={tri} />
        <RightMark v={Cc} a={B} b={E} size={36} color={C.red} opacity={tri} />
        <Lab p={G.lp.E} text="E" opacity={eLet} />
      </Stage>
      <Eq y={75} start={at(scene, 1, 0.45)} tex={tx`\dfrac12 \cdot 2 \cdot 9 = 9`} size={54} color={C.primary} />
      <Tag x={PANEL + 380} y={105} start={at(scene, 2, 0.55)} color={C.ink} size={42}>same long side EB</Tag>
      <Eq y={225} start={at(scene, 3, 0.4)} tex={tx`EB^2 = 2^2 + 9^2 = 4 + 81 = 85`} size={52} />
      <Eq y={300} start={at(scene, 4, 0.1)} tex={tx`?^2 = 85 - 6^2 = 85 - 36 = 49`} size={52} />
      <Eq y={375} start={at(scene, 4, 0.87)} tex={tx`? = 7`} size={60} color={C.green} />
      <Eq y={465} start={at(scene, 5, 0.1)} tex={tx`\dfrac12 \cdot 6 \cdot 7 = 21`} size={54} color={C.violet} />
      <Eq y={610} start={at(scene, 5, 0.72)} tex={tx`9 + 21 = 30`} size={66} color={C.green} />
      <ChoiceRow y={750} state={(i) => (i === 2 && l5 ? 'green' : 'neutral')} />
      <Chime start={at(scene, 5, 1)} />
      <Confetti x={1400} y={620} start={at(scene, 5, 1)} seed={9} />
    </>
  );
};

const SolBox: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, P } = G;
  const box = ease(f, at(scene, 0, 0.3), 24);
  const dim = ease(f, at(scene, 0, 0.5), 16);
  const [x0, x1, y0, y1] = [A[0], Cc[0], D[1], B[1]];
  const rects: [string, Pt[], Pt[], number, Pt][] = [
    ['TL', [A, P, D], [A, [x0, y0], D], at(scene, 1, 0.2), [x0 + 36, y0 + 150]],
    ['TR', [Cc, P, D], [Cc, [x1, y0], D], at(scene, 1, 0.35), [x1 - 130, y0 + 140]],
    ['BL', [A, P, B], [A, [x0, y1], B], at(scene, 1, 0.5), [0, 0]],
    ['BR', [Cc, P, B], [Cc, [x1, y1], B], at(scene, 1, 0.65), [0, 0]],
  ];
  const acT = ease(f, at(scene, 2, 0.5), 10);
  const bdT = ease(f, at(scene, 2, 0.75), 10);
  const area = tx`\text{area} = \dfrac12 \cdot {\color{${acT > 0 ? '#f59f0a' : '#333'}}AC} \cdot {\color{${bdT > 0 ? '#3c83f6' : '#333'}}BD}`;
  return (
    <>
      <Stage>
        <defs>
          <pattern id="hatch-box" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="16" stroke={C.muted} strokeWidth="5" />
          </pattern>
        </defs>
        {rects.map(([k, inn, out, st, tg]) => {
          const t = ease(f, st, 12);
          return (
            <g key={k}>
              <Poly pts={inn} fill={C.primary} opacity={0.4 * t} />
              <Poly pts={out} fill="url(#hatch-box)" opacity={0.8 * t} />
              {k !== 'BL' && k !== 'BR' && <Lab p={tg} text="½" size={60} opacity={ease(f, st + 10, 10)} />}
            </g>
          );
        })}
        <Poly pts={[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]} stroke={C.ink} w={6} dash="18 12" opacity={box} />
        <Fig g={G} circOp={1 - 0.55 * dim} fill={0}>
          <Seg a={A} b={Cc} color={C.amber} w={14} opacity={acT * 0.9} />
          <Seg a={B} b={D} color={C.blue} w={14} opacity={bdT * 0.9} />
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 2, 0.1)} tex={area} size={70} />
    </>
  );
};

const SolSide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, P } = G;
  const pulse = bump(f, at(scene, 0, 0.3), 50);
  const nm = ease(f, at(scene, 0, 0.55), 12);
  const hl = ease(f, at(scene, 1, 0.1), 12);
  const seven = f >= at(scene, 2, 0.8);
  const leg = (v: Pt, t: string, col: string, dx: number, dy: number) => <Lab p={[(v[0] + P[0]) / 2 + dx, (v[1] + P[1]) / 2 + dy]} text={t} color={col} size={50} opacity={nm} />;
  return (
    <>
      <Stage>
        <Fig g={G} lab={LABS(ONE4, seven ? '7' : '?')} rm={0.6}>
          {[[A, B], [B, Cc], [Cc, D], [D, A]].map(([p, q], i) => <Poly key={i} pts={[p, P, q]} fill={C.amber} opacity={0.2 * pulse + (i === 0 ? 0.28 * hl : 0)} />)}
          <Poly pts={[A, B, P]} stroke={C.amber} w={7} opacity={hl} />
          {leg(A, 'a', '#e11d8f', 0, -26)}
          {leg(B, 'b', C.blue, 26, 0)}
          {leg(Cc, 'c', ZC, 0, -26)}
          {leg(D, 'd', WC, 28, 0)}
        </Fig>
      </Stage>
      <Eq y={100} start={at(scene, 1, 0.1)} tex={tx`AB^2 = a^2 + b^2`} size={54} color={C.amber} />
      <Eq y={200} start={at(scene, 1, 0.45)} tex={tx`AB^2 + CD^2 = a^2 + b^2 + c^2 + d^2`} size={50} />
      <Eq y={295} start={at(scene, 1, 0.75)} tex={tx`BC^2 + DA^2 = b^2 + c^2 + d^2 + a^2`} size={50} />
      <Eq y={440} start={at(scene, 2, 0.25)} tex={tx`2^2 + 9^2 = 6^2 + DA^2`} size={54} />
      <Eq y={530} start={at(scene, 2, 0.55)} tex={tx`85 = 36 + DA^2`} size={54} />
      <Eq y={620} start={at(scene, 2, 0.8)} tex={tx`DA = 7`} size={66} color={C.green} />
    </>
  );
};

const SolPtolemy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = bump(f, at(scene, 1, 0.08), 40);
  const g2 = bump(f, at(scene, 1, 0.35), 40);
  const g3 = bump(f, at(scene, 1, 0.62), 50);
  const { A, B, C: Cc, D } = G;
  return (
    <>
      <Stage>
        <Fig g={G} lab={LABS(ONE4, '7')} glow={[g1, g2, g1, g2]}>
          <Seg a={A} b={Cc} color={C.amber} w={16} opacity={g3} />
          <Seg a={B} b={D} color={C.blue} w={16} opacity={g3} />
        </Fig>
      </Stage>
      <Tag x={PANEL} y={100} start={at(scene, 0, 0.15)} color={C.violet} size={54}>Ptolemy's theorem</Tag>
      <Note x={PANEL} y={215} start={at(scene, 0, 0.5)}>any four-sided shape inscribed in a circle</Note>
      <Eq y={310} start={at(scene, 1, 0.1)} tex={tx`AB \cdot CD + BC \cdot DA = AC \cdot BD`} size={50} />
      <Eq y={400} start={at(scene, 2, 0.2)} tex={tx`2 \cdot 9 + 6 \cdot 7 = 18 + 42 = 60`} size={54} />
      <Eq y={485} start={at(scene, 3, 0.1)} tex={tx`\dfrac12 \cdot 60 = 30`} size={64} color={C.green} />
      <Chime start={at(scene, 3, 1)} />
      <div style={{ position: 'absolute', left: PANEL, top: 650, display: 'flex', gap: 40, ...fadeUp(f, at(scene, 4, 0.25)) }}>
        <div style={{ background: C.card, borderRadius: 24, padding: '14px 30px', display: 'flex', alignItems: 'center', gap: 20, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <svg width={110} height={90} viewBox="0 0 110 90">
            <path d="M 10 80 L 20 14 L 100 80 Z" fill="rgba(12,194,129,0.2)" stroke={C.primary} strokeWidth={6} strokeLinejoin="round" />
            <path d="M 20 14 L 100 80" stroke={C.violet} strokeWidth={6} />
          </svg>
          <span style={{ fontSize: 44, fontWeight: 800 }}>see why</span>
        </div>
        <div style={{ background: C.card, borderRadius: 24, padding: '14px 30px', display: 'flex', alignItems: 'center', gap: 20, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 4, 0.55)) }}>
          <Tex tex={tx`2 \cdot 9 + 6 \cdot 7`} size={50} color={C.violet} />
          <span style={{ fontSize: 44, fontWeight: 800 }}>speed</span>
        </div>
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const idx = [0, 1, 2, 3, 4].filter((i) => f >= at(scene, i, 0)).pop() ?? 0;
  const da = idx === 2 ? L('9?', 1, 58, C.red) : idx === 3 ? L('5?', 1, 58, C.red) : L('7');
  const flash = 0.5 + 0.5 * Math.sin(f / 4);
  const cell = (st: number): React.CSSProperties => fadeUp(f, st);
  return (
    <>
      <Stage>
        <Fig g={G} lab={[L('2'), L('6'), L('9'), da]} rm={0.8} />
      </Stage>
      {idx === 0 && (
        <>
          <Chip x={PANEL} y={100} letter="E" value="60" start={at(scene, 0, 0.05)} />
          <div style={{ position: 'absolute', left: PANEL, top: 265, display: 'flex', alignItems: 'center', gap: 18, ...cell(at(scene, 0, 0.35)) }}>
            <div style={{ border: `5px dashed ${C.red}`, borderRadius: 18, padding: '4px 20px', fontSize: 56, fontWeight: 900, color: C.red, opacity: 0.35 + 0.65 * flash }}>½ ×</div>
            <Tex tex={tx`2 \cdot 9 + 6 \cdot 7 = 60`} size={56} />
          </div>
        </>
      )}
      {idx === 1 && (
        <>
          <Chip x={PANEL} y={100} letter="A" value="15" start={at(scene, 1, 0.05)} />
          <Eq y={265} start={at(scene, 1, 0.35)} tex={tx`\dfrac12 \cdot {\color{#ef4343}\dfrac12} \cdot 60 = 15`} size={60} />
        </>
      )}
      {idx === 2 && (
        <>
          <Chip x={PANEL} y={100} letter="D" value="36" start={at(scene, 2, 0.05)} />
          <Eq y={250} start={at(scene, 2, 0.25)} tex={tx`DA = 9\,?`} size={60} color={C.red} />
          <Eq y={335} start={at(scene, 2, 0.45)} tex={tx`\dfrac12(2 \cdot 9 + 6 \cdot 9)`} size={56} />
          <Eq y={470} start={at(scene, 2, 0.7)} tex={tx`= \dfrac12 \cdot 72 = 36`} size={56} />
        </>
      )}
      {idx === 3 && (
        <>
          <Chip x={PANEL} y={100} letter="B" value="24" start={at(scene, 3, 0.05)} />
          <Eq y={250} start={at(scene, 3, 0.2)} tex={tx`DA = 5\,?`} size={60} color={C.red} />
          <Eq y={335} start={at(scene, 3, 0.35)} tex={tx`\dfrac12(2 \cdot 9 + 6 \cdot 5)`} size={56} />
          <Eq y={470} start={at(scene, 3, 0.55)} tex={tx`= \dfrac12 \cdot 48 = 24`} size={56} />
          <Eq y={620} start={at(scene, 3, 0.8)} tex={tx`2 + 9 = 6 + 5`} size={56} color={C.amber} />
        </>
      )}
      {idx === 4 && (
        <>
          <Eq y={110} start={at(scene, 4, 0.1)} tex={tx`2^2 + 9^2 = 85`} size={60} />
          <Eq y={225} start={at(scene, 4, 0.3)} tex={tx`6^2 + 9^2 = 117 \;{\color{#ef4343}\times}`} size={56} />
          <Eq y={330} start={at(scene, 4, 0.45)} tex={tx`6^2 + 5^2 = 61 \;{\color{#ef4343}\times}`} size={56} />
          <Eq y={435} start={at(scene, 4, 0.65)} tex={tx`6^2 + 7^2 = 85 \;{\color{#21c45d}\checkmark}`} size={60} color={C.green} />
        </>
      )}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [0.12, 0.32, 0.52, 0.66, 0.85].map((x) => at(scene, 1, x));
  return (
    <>
      <Stage>
        <Fig g={GV} lab={[L('7', ease(f, t[0], 8)), L('3', ease(f, t[1], 8)), L('9', ease(f, t[2], 8)), L('?', ease(f, t[3], 8))]} glow={[bump(f, t[0], 40), bump(f, t[1], 40), bump(f, t[2], 40), bump(f, t[3], 40)]} rm={ease(f, at(scene, 0, 0.8), 8)} diag={[ease(f, 6, 14), ease(f, 14, 14)]} />
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 100, width: 880, background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 44, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.55)) }}>
        <Tex tex="ABCD" size={48} /> is inscribed in a circle,
        <br />
        <Tex tex={tx`AC \perp BD`} size={48} />
      </div>
      <Tag x={PANEL} y={320} start={t[0]} color={C.primary} size={54}>AB = 7</Tag>
      <Tag x={PANEL + 330} y={320} start={t[1]} color={C.violet} size={54}>BC = 3</Tag>
      <Tag x={PANEL} y={430} start={t[2]} color={C.primary} size={54}>CD = 9</Tag>
      <Tag x={PANEL + 330} y={430} start={t[3]} color={C.violet} size={54}>DA = ?</Tag>
      <Eq y={575} start={t[4]} tex={tx`\text{area} = \;?`} size={80} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, E } = GV;
  const e = ease(f, at(scene, 0, 0.1), 40);
  const mk = ease(f, at(scene, 0, 0.7), 10);
  const mk2 = ease(f, at(scene, 0, 0.82), 10);
  const eb = ease(f, at(scene, 0, 0.88), 14);
  const seven = f >= at(scene, 2, 0.87);
  return (
    <>
      <Stage>
        <FlipLayer g={GV} e={e} bdOp={0.5 * (1 - e)} markLow={1} dOp={1 - ease(f, at(scene, 0, 0.1), 10)} txt={['7', '3', '9', seven ? '11' : '?']} tintTop={0.2} tintBot={0.18} ghost={0} acOp={0.5} />
        <Poly pts={[A, B, E]} fill={C.primary} opacity={0.2 * eb} />
        <Poly pts={[Cc, B, E]} fill={C.violet} opacity={0.18 * eb} />
        <Seg a={E} b={B} color={C.ink} w={9} progress={eb} />
        <RightMark v={A} a={B} b={E} size={34} color={C.red} opacity={mk} />
        <RightMark v={Cc} a={B} b={E} size={34} color={C.red} opacity={mk2} />
        <Lab p={GV.lp.E} text="E" opacity={eb} />
      </Stage>
      <Eq y={120} start={at(scene, 1, 0.2)} tex={tx`7^2 + 9^2 = 49 + 81 = 130`} size={54} />
      <Eq y={220} start={at(scene, 1, 0.6)} tex={tx`130 - 3^2 = 121`} size={54} />
      <Eq y={330} start={at(scene, 2, 0.2)} tex={tx`11 \cdot 11 = 121`} size={54} />
      <Eq y={425} start={at(scene, 2, 0.87)} tex={tx`? = 11`} size={62} color={C.green} />
      <Eq y={540} start={at(scene, 3, 0.2)} tex={tx`7 \cdot 9 + 3 \cdot 11 = 63 + 33 = 96`} size={50} />
      <Eq y={640} start={at(scene, 4, 0.15)} tex={tx`\dfrac12 \cdot 96 = 48`} size={66} color={C.green} />
      <Chime start={at(scene, 4, 1)} />
      <Confetti x={1400} y={640} start={at(scene, 4, 1)} seed={4} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, E } = G;
  const e = ease(f, at(scene, 0, 0.12), 36);
  const mk = ease(f, at(scene, 0, 0.7), 10);
  return (
    <>
      <Stage>
        <FlipLayer g={G} e={e} bdOp={0.5 * (1 - e)} markLow={1} dOp={1 - ease(f, at(scene, 0, 0.12), 10)} txt={['2', '6', '9', '7']} tintTop={0.2} tintBot={0.18} acOp={0.5} />
        <RightMark v={A} a={B} b={E} size={34} color={C.red} opacity={mk} />
        <RightMark v={Cc} a={B} b={E} size={34} color={C.red} opacity={mk} />
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.3)} tex={tx`\text{area} = \dfrac12 \,(2 \cdot 9 + 6 \cdot 7)`} size={58} color={C.green} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-flip': SolFlip,
  'sol1-angles': SolAngles,
  'sol1-area': SolArea,
  'sol2-box': SolBox,
  'sol2-side': SolSide,
  'sol2-ptolemy': SolPtolemy,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): circle, ABCD filled, diagonals + right-angle mark, 2 / 6 / 9 and a red "?" on DA. No 7, no 30, no letters.
const GT = mkGeo(2, 6, 9, 7, 62, [340, 322], [60, 40, 46, 46]);
export const Thumb: React.FC = () => {
  const { A, B, C: Cc, D, P } = GT;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap', fontSize: 92 }}>How Much</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap', fontSize: 100 }}>Ground?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <circle cx={GT.O[0]} cy={GT.O[1]} r={GT.R} fill="rgba(33,196,93,0.1)" stroke={C.muted} strokeWidth={7} />
        <Poly pts={[A, B, Cc, D]} fill="rgba(12,194,129,0.28)" />
        <Seg a={A} b={Cc} color={C.muted} w={6} />
        <Seg a={B} b={D} color={C.muted} w={6} />
        <Seg a={A} b={B} color={C.primary} w={14} />
        <Seg a={B} b={Cc} color={C.violet} w={14} />
        <Seg a={Cc} b={D} color={C.primary} w={14} />
        <Seg a={D} b={A} color={C.violet} w={14} />
        <RightMark v={P} a={Cc} b={D} size={24} />
        {[A, B, Cc, D].map((p, i) => <Dot key={i} p={p} r={10} />)}
        <Lab p={sideLab(GT, A, B, GT.off[0])} text="2" size={90} color={C.primary} />
        <Lab p={sideLab(GT, B, Cc, GT.off[1])} text="6" size={78} color={C.violet} />
        <Lab p={sideLab(GT, Cc, D, GT.off[2])} text="9" size={78} color={C.primary} />
        <Lab p={sideLab(GT, D, A, GT.off[3])} text="?" size={100} color="#ef4343" />
      </svg>
    </ThumbFrame>
  );
};
