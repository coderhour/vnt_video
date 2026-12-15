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

export const SLUG = '2026-12-15-swap-arcs-radius';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const tx = String.raw;
const PANEL = 1070;
const DEG = Math.PI / 180;

// ---------- geometry (screen px, y down; maths angles counter-clockwise; checked by verify.py) ----------
type Geo = { Rpx: number; k: number; c: Pt; sides: number[]; A: number; B: number; C: number; D: number; C2: number; pt: (deg: number) => Pt };

/** Cyclic quadrilateral with CD horizontal at the bottom; A, B, C, D run clockwise on screen. */
const mkGeo = (sides: number[], Ru: number, k: number, cx = 620, cy = 450): Geo => {
  const arc = (s: number) => (2 * Math.asin(s / (2 * Ru))) / DEG;
  const C0 = -90 + arc(sides[2]) / 2;
  const B = C0 + arc(sides[1]);
  const A = B + arc(sides[0]);
  const D = A + arc(sides[3]) - 360;
  const Rpx = Ru * k;
  return { Rpx, k, c: [cx, cy], sides, A, B, C: C0, D, C2: B - arc(sides[2]), pt: (d) => [cx + Rpx * Math.cos(d * DEG), cy - Rpx * Math.sin(d * DEG)] };
};
const G = mkGeo([1, 4, 8, 7], Math.sqrt(65) / 2, 90);
const GV = mkGeo([7, 15, 24, 20], 12.5, 29);

const ARC_COL = [C.blue, C.amber, C.violet, C.primary]; // AB, BC, CD, DA of the ORIGINAL order (cars 1, 4, 8, 7)
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; progress?: number; dash?: string; opacity?: number }> = ({ a, b, color, w = 6, progress = 1, dash, opacity = 1 }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; opacity?: number }> = ({ p, color = C.ink, r = 9, opacity = 1 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={opacity} />;

const Circ: React.FC<{ c: Pt; r: number; color: string; progress?: number; w?: number; opacity?: number; dash?: string; fill?: string }> = ({ c, r, color, progress = 1, w = 5, opacity = 1, dash, fill }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <circle cx={c[0]} cy={c[1]} r={r} fill={fill ?? 'none'} stroke={color} strokeWidth={w} opacity={opacity} strokeLinecap="round" transform={`rotate(-90 ${c[0]} ${c[1]})`} {...(dash ? { strokeDasharray: dash } : { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - progress })} />
  );

const circlePts = (c: Pt, r: number, from: number, to: number, n = 60): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = (from + ((to - from) * i) / n) * DEG;
    return [c[0] + r * Math.cos(t), c[1] - r * Math.sin(t)] as Pt;
  });

const ArcPts: React.FC<{ pts: Pt[]; color: string; w?: number; opacity?: number; dash?: string }> = ({ pts, color, w = 6, opacity = 1, dash }) =>
  opacity <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} strokeDasharray={dash} />;

const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; size?: number; color?: string; opacity?: number }> = ({ v, a, b, size = 26, color = C.ink, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const u = (p: Pt): Pt => {
    const l = Math.hypot(p[0] - v[0], p[1] - v[1]);
    return [((p[0] - v[0]) / l) * size, ((p[1] - v[1]) / l) * size];
  };
  const [ua, ub] = [u(a), u(b)];
  return <path d={`M ${v[0] + ua[0]} ${v[1] + ua[1]} L ${v[0] + ua[0] + ub[0]} ${v[1] + ua[1] + ub[1]} L ${v[0] + ub[0]} ${v[1] + ub[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={opacity} />;
};

const AngleArc: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; opacity?: number }> = ({ v, a, b, r = 56, color, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]);
  const a2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const pts = Array.from({ length: 31 }, (_, i) => [v[0] + r * Math.cos(a1 + (d * i) / 30), v[1] + r * Math.sin(a1 + (d * i) / 30)] as Pt);
  return <ArcPts pts={pts} color={color} w={8} opacity={opacity} />;
};

const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 52, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

const TexAt: React.FC<{ p: Pt; tex: string; size?: number; color?: string; opacity?: number }> = ({ p, tex, size = 48, color = C.ink, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', opacity, background: 'rgba(246,247,251,0.85)', borderRadius: 10, padding: '0 8px', fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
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

const bump = (f: number, s: number, d = 34) => (f < s || f > s + d ? 0 : Math.sin((Math.PI * (f - s)) / d));
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];

/** Label position beside the side p–q, pushed away from the polygon centroid. */
const sidePos = (p: Pt, q: Pt, cen: Pt, off: number): Pt => {
  const m = lerpPt(p, q, 0.5);
  let nx = -(q[1] - p[1]);
  let ny = q[0] - p[0];
  const l = Math.hypot(nx, ny);
  nx /= l;
  ny /= l;
  if (nx * (m[0] - cen[0]) + ny * (m[1] - cen[1]) < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [m[0] + nx * off, m[1] + ny * off];
};

// ---------- the figure: circle + quadrilateral (+ coloured arcs, labels, letters) ----------
type Arc = { from: number; to: number; color: string; op?: number; w?: number; dr?: number };
type LabSpec = { t: string; op: number; color?: string; size?: number };
type FigProps = {
  g?: Geo;
  cAng?: number;
  cName?: string;
  circ?: number;
  quad?: number;
  fill?: number;
  arcs?: Arc[];
  labs?: (LabSpec | null)[];
  hl?: number[];
  hlColor?: string;
  hlW?: number;
  letters?: number;
  oOp?: number;
  radOp?: number;
  radGreen?: boolean;
  circOpacity?: number;
  circColor?: string;
  children?: React.ReactNode;
};

const Fig: React.FC<FigProps> = ({ g = G, cAng, cName = 'C', circ = 1, quad = 1, fill = 0.07, arcs = [], labs = [], hl = [], hlColor = C.amber, hlW = 14, letters = 1, oOp = 0, radOp = 0, circOpacity = 1, circColor = C.muted, children }) => {
  const ca = cAng ?? g.C;
  const V: Pt[] = [g.pt(g.A), g.pt(g.B), g.pt(ca), g.pt(g.D)];
  const cen: Pt = [(V[0][0] + V[1][0] + V[2][0] + V[3][0]) / 4, (V[0][1] + V[1][1] + V[2][1] + V[3][1]) / 4];
  const d = `M ${V.map((p) => p.join(' ')).join(' L ')} Z`;
  const lp = (i: number, off: number) => {
    const len = Math.hypot(V[(i + 1) % 4][0] - V[i][0], V[(i + 1) % 4][1] - V[i][1]);
    const sag = g.Rpx - Math.sqrt(Math.max(0, g.Rpx * g.Rpx - (len / 2) ** 2));
    return sidePos(V[i], V[(i + 1) % 4], cen, sag < 120 ? sag + 40 : off); // short chords: label just outside the arc
  };
  const letterPos = (a: number, shift: number): Pt => {
    const r = g.Rpx + 48;
    const t = (a + shift) * DEG;
    const y = g.c[1] - r * Math.sin(t);
    return y > 826 ? [g.c[0] + r * Math.cos(t) + 52, 826] : [g.c[0] + r * Math.cos(t), y];
  };
  return (
    <>
      <Circ c={g.c} r={g.Rpx} color={circColor} progress={circ} opacity={circOpacity} />
      {quad > 0 && <path d={d} fill={C.ink} fillOpacity={fill * Math.min(1, quad * 1.4)} stroke="none" />}
      {quad > 0 && <path d={d} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - quad} />}
      {arcs.map((a, i) => (
        <ArcPts key={i} pts={circlePts(g.c, g.Rpx + (a.dr ?? 0), a.from, a.to, 70)} color={a.color} w={a.w ?? 16} opacity={a.op ?? 1} />
      ))}
      {hl.map((o, i) => (o > 0 ? <Seg key={i} a={V[i]} b={V[(i + 1) % 4]} color={hlColor} w={hlW} opacity={o} /> : null))}
      {labs.map((l, i) => (l && l.op > 0 ? <Lab key={i} p={lp(i, 52)} text={l.t} color={l.color ?? C.ink} size={l.size ?? 56} opacity={l.op} /> : null))}
      {letters > 0 && (
        <>
          <Lab p={letterPos(g.A, 14)} text="A" size={46} opacity={letters} />
          <Lab p={letterPos(g.B, -10)} text="B" size={46} opacity={letters} />
          <Lab p={letterPos(ca, 0)} text={cName} size={46} opacity={letters} />
          <Lab p={letterPos(g.D, 0)} text="D" size={46} opacity={letters} />
        </>
      )}
      {radOp > 0 && <Seg a={g.c} b={g.pt(g.A)} color={C.muted} w={7} dash="14 10" opacity={radOp} />}
      {oOp > 0 && <Dot p={g.c} color={C.muted} r={9} opacity={oOp} />}
      {oOp > 0 && <Lab p={[g.c[0] - 26, g.c[1] + 4]} text="O" size={42} color={C.muted} opacity={oOp} />}
      {children}
    </>
  );
};

/** The four coloured "train car" arcs, with the BC / CD cars trading places as `e` goes 0 → 1 (C slides to C′). */
const trainArcs = (g: Geo, e: number, op = 1, w = 16, lift = 0): Arc[] => {
  const ca = mix(g.C, g.C2, e);
  return [
    { from: g.B, to: g.A, color: ARC_COL[0], op },
    { from: ca, to: g.B, color: ARC_COL[1], op: op * (1 - e), w: w + lift, dr: lift ? 14 : 0 },
    { from: ca, to: g.B, color: ARC_COL[2], op: op * e, w: w + lift, dr: lift ? 14 : 0 },
    { from: g.D, to: ca, color: ARC_COL[2], op: op * (1 - e), w: w + lift, dr: lift ? 14 : 0 },
    { from: g.D, to: ca, color: ARC_COL[1], op: op * e, w: w + lift, dr: lift ? 14 : 0 },
    { from: g.A, to: g.D + 360, color: ARC_COL[3], op },
  ];
};

const labsOf = (g: Geo, op: number | number[], texts?: string[], colors?: (string | undefined)[]): LabSpec[] =>
  (texts ?? g.sides.map(String)).map((t, i) => ({ t, op: Array.isArray(op) ? op[i] : op, color: colors?.[i] }));

// ---------- small UI ----------
const GuessChip: React.FC<{ x: number; y: number; text: string; start: number; color?: string; state?: 'neutral' | 'yes' | 'no'; size?: number }> = ({ x, y, text, start, color = C.violet, state = 'neutral', size = 64 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const col = state === 'yes' ? C.green : state === 'no' ? C.muted : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...s, opacity: (s.opacity as number) * (state === 'no' ? 0.6 : 1) }}>
      <div style={{ background: state === 'yes' ? 'rgba(33,196,93,0.16)' : C.card, border: `5px solid ${col}`, borderRadius: 999, padding: '10px 40px', fontSize: size, fontWeight: 900, color: col, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', textDecoration: state === 'no' ? 'line-through' : 'none' }}>
        {text}
      </div>
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; tex: string; start: number; letter: string; state?: 'neutral' | 'green' | 'red' | 'dim'; size?: number }> = ({ x, y, tex, start, letter, state = 'neutral', size = 48 }) => {
  const f = useCurrentFrame();
  const col = state === 'green' ? C.green : state === 'red' ? C.red : C.ink;
  const s = fadeUp(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...s, opacity: (s.opacity as number) * (state === 'dim' ? 0.45 : 1) }}>
      <div style={{ background: state === 'green' ? 'rgba(33,196,93,0.16)' : state === 'red' ? 'rgba(239,67,67,0.1)' : C.card, border: `4px solid ${state === 'neutral' || state === 'dim' ? 'transparent' : col}`, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, color: col, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
        <span style={{ color: C.muted, fontSize: 34, marginRight: 14 }}>{letter}</span>
        <Tex tex={tex} size={size} color={col} />
      </div>
    </div>
  );
};

/** The four "train cars" (1, 4, 8, 7); `e` swaps cars 2 and 3. */
const Train: React.FC<{ x: number; y: number; e: number; lift?: number; op?: number }> = ({ x, y, e, lift = 0, op = 1 }) => {
  const W = 190;
  const GAP = 14;
  const cars = [
    { t: '1', col: ARC_COL[0], slot: 0 },
    { t: '4', col: ARC_COL[1], slot: mix(1, 2, e) },
    { t: '8', col: ARC_COL[2], slot: mix(2, 1, e) },
    { t: '7', col: ARC_COL[3], slot: 3 },
  ];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 4 * (W + GAP), height: 120, opacity: op }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 108, height: 8, borderRadius: 4, background: C.line }} />
      {cars.map((c, i) => {
        const lifted = (i === 1 || i === 2) && lift > 0 ? lift * 22 : 0;
        const sw = i === 1 || i === 2 ? Math.sin(Math.PI * e) * 26 : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: c.slot * (W + GAP), top: 14 - lifted - sw, width: W, height: 86, borderRadius: 18, background: c.col, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.15)' }}>
            {c.t}
          </div>
        );
      })}
    </div>
  );
};

// ---------- glue panel (centre (1450, 400), 58 px per unit) ----------
const GP: Pt = [1216.2, 400];
const GQ: Pt = [1683.8, 400];
const GX: Pt = [1223.4, 342.4];
const GY: Pt = [1568.7, 601.4];
const GC: Pt = [1450, 400];
const GR = 233.8;

const Glued: React.FC<{ t1?: number; t2?: number; walk?: number; circ?: number; diam?: number; marks?: number; nums?: number; numSize?: number; extra?: React.ReactNode }> = ({ t1 = 1, t2 = 1, walk = 0, circ = 0, diam = 0, marks = 1, nums = 1, numSize = 50 }) => {
  const cen: Pt = [(GP[0] + GX[0] + GQ[0] + GY[0]) / 4, (GP[1] + GX[1] + GQ[1] + GY[1]) / 4];
  const hot = (i: number) => (walk > 0 ? Math.max(0, 1 - Math.abs(walk * 4.2 - (i + 0.5)) * 1.4) : 0);
  const sides: [Pt, Pt, string, string][] = [
    [GP, GX, '1', ARC_COL[0]],
    [GX, GQ, '8', ARC_COL[2]],
    [GQ, GY, '4', ARC_COL[1]],
    [GY, GP, '7', ARC_COL[3]],
  ];
  const tri = (pts: Pt[], col: string, p: number) => {
    const d = `M ${pts.map((q) => q.join(' ')).join(' L ')} Z`;
    return (
      <g opacity={p}>
        <path d={d} fill={col} fillOpacity={0.14} />
        <path d={d} fill="none" stroke={col} strokeWidth={6} strokeLinejoin="round" />
      </g>
    );
  };
  return (
    <>
      {circ > 0 && <Circ c={GC} r={GR} color={C.muted} progress={circ} w={6} />}
      {t1 > 0 && tri([GP, GX, GQ], C.primary, t1)}
      {t2 > 0 && tri([GQ, GY, GP], C.violet, t2)}
      {diam > 0 && <Seg a={GP} b={GQ} color={C.amber} w={13} opacity={diam} />}
      <RightMark v={GX} a={GP} b={GQ} opacity={marks * t1} />
      <RightMark v={GY} a={GQ} b={GP} opacity={marks * t2} />
      {sides.map(([p, q, t, col], i) => {
        const o = i < 2 ? t1 : t2;
        const lp = sidePos(p, q, cen, i === 0 ? 40 : 46);
        return <Lab key={i} p={lp} text={t} color={hot(i) > 0.2 ? col : C.ink} size={numSize + hot(i) * 14} opacity={o * nums} />;
      })}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cd = bump(f, at(scene, 0, 0.45), 40);
  return (
    <>
      <Stage>
        <Fig circ={ease(f, 0, 10)} quad={ease(f, 0, 10)} labs={labsOf(G, [1, 1, 1 - 0 * cd, 1]).map((l, i) => (i === 2 ? { ...l, color: cd > 0.3 ? C.primary : C.ink, size: 56 + cd * 22 } : l))} hl={[0, 0, cd, 0]} hlColor={C.primary} hlW={14 + cd * 8} />
      </Stage>
      <Eq y={170} x={1180} start={at(scene, 0, 0.35)} tex="CD = 8" size={84} />
      <Eq y={300} x={1180} start={at(scene, 1, 0.08)} tex={tx`r = \;?`} size={110} color={C.red} />
      <GuessChip x={1170} y={520} text="exactly 4?" start={at(scene, 1, 0.45)} />
      <GuessChip x={1170} y={660} text="bigger?" start={at(scene, 1, 0.65)} color={C.primary} />
    </>
  );
};

const CH = [tx`\dfrac{\sqrt{17}}{2}`, '4', tx`\dfrac{\sqrt{65}}{2}`, tx`\sqrt{17}`, tx`\sqrt{65}`];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hs = [at(scene, 1, 0.12), at(scene, 1, 0.34), at(scene, 1, 0.56), at(scene, 1, 0.8)];
  return (
    <>
      <Stage>
        <Fig hl={hs.map((s) => bump(f, s, 40))} labs={labsOf(G, hs.map((s) => (f >= s ? 1 : 0.9)), undefined, hs.map((s) => (bump(f, s, 40) > 0.2 ? C.primary : undefined)))} />
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 110, width: 800, background: C.card, borderRadius: 32, padding: '26px 38px', fontSize: 42, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Quadrilateral <Tex tex="ABCD" size={42} /> has all <Mark on={at(scene, 0, 0.5)}>four corners on a circle</Mark>, with <Mark on={hs[0]}><Tex tex="AB = 1" size={42} /></Mark>, <Mark on={hs[1]}><Tex tex="BC = 4" size={42} /></Mark>,{' '}
        <Mark on={hs[2]}><Tex tex="CD = 8" size={42} /></Mark> and <Mark on={hs[3]}><Tex tex="DA = 7" size={42} /></Mark>. What is the <Mark on={at(scene, 2, 0.4)}>radius</Mark> of the circle?
      </div>
      <Chip x={PANEL} y={470} letter="A" tex={CH[0]} start={at(scene, 3, 0.2)} />
      <Chip x={PANEL + 290} y={470} letter="B" tex={CH[1]} start={at(scene, 3, 0.45)} />
      <Chip x={PANEL + 470} y={470} letter="C" tex={CH[2]} start={at(scene, 3, 0.65)} />
      <Chip x={PANEL} y={680} letter="D" tex={CH[3]} start={at(scene, 4, 0.1)} />
      <Chip x={PANEL + 290} y={680} letter="E" tex={CH[4]} start={at(scene, 4, 0.5)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = [0.08, 0.3, 0.52, 0.74].map((t) => bump(f, at(scene, 0, t), 36));
  const o = ease(f, at(scene, 1, 0.3), 10);
  const r = ease(f, at(scene, 1, 0.55), 14);
  return (
    <>
      <Stage>
        <Fig hl={glow} hlColor={C.primary} labs={labsOf(G, 1, undefined, glow.map((x) => (x > 0.3 ? C.primary : undefined)))} oOp={o} radOp={r} />
        {r > 0 && <Lab p={[G.c[0] + 185, G.c[1] - 100]} text="r = ?" color={C.red} size={50} opacity={r} />}
      </Stage>
      <Eq y={180} start={at(scene, 0, 0.1)} tex={tx`AB = 1,\; BC = 4`} />
      <Eq y={290} start={at(scene, 0, 0.5)} tex={tx`CD = 8,\; DA = 7`} />
      <Pill x={PANEL} y={470} color={C.red} style={{ ...fadeUp(f, at(scene, 1, 0.55)), fontSize: 54, padding: '12px 44px' }}>
        find the radius r
      </Pill>
    </>
  );
};

const makePause = (prompt: string[], variant = false): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const g = variant ? GV : G;
  return (
    <>
      <Stage>
        <Fig g={g} oOp={variant ? 0 : 1} radOp={variant ? 0 : 1} labs={labsOf(g, 1)}>
          {!variant && <Lab p={[G.c[0] + 185, G.c[1] - 100]} text="r = ?" color={C.red} size={50} />}
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 1040, top: 100, width: 840, textAlign: 'center', ...fadeUp(f, 6) }}>
        {prompt.map((p, i) => <div key={i} style={{ marginBottom: 10 }}><Tex tex={p} size={54} /></div>)}
      </div>
      <Countdown scene={scene} seconds={5} x={1460} y={600} tick={TICK} />
    </>
  );
};

const SolSwap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, at(scene, 3, 0.3), 70);
  const sliding = e > 0 && e < 1;
  const lift = ease(f, at(scene, 2, 0.1), 12) * (1 - ease(f, at(scene, 3, 0.2), 10));
  const chord = ease(f, at(scene, 0, 0.45), 14) * (1 - ease(f, at(scene, 1, 0.05), 10));
  const arcOp = ease(f, at(scene, 1, 0.3), 16);
  const labOp = sliding ? 0 : 1;
  const done = e >= 1;
  const texts = done ? ['1', '8', '4', '7'] : ['1', '4', '8', '7'];
  const cols = done ? [ARC_COL[0], ARC_COL[2], ARC_COL[1], ARC_COL[3]] : ARC_COL;
  const labOps = [labOp, labOp, labOp, labOp];
  const ca = mix(G.C, G.C2, e);
  return (
    <>
      <Stage>
        <Fig
          cAng={ca}
          cName={done ? 'C′' : 'C'}
          oOp={0.6}
          arcs={trainArcs(G, e, arcOp, 16, lift)}
          labs={labsOf(G, labOps, texts, arcOp > 0.5 ? cols : undefined)}
          letters={sliding ? 1 : 1}
        >
          {chord > 0 && <ArcPts pts={circlePts(G.c, G.Rpx + 6, G.C, G.B, 60)} color={C.amber} w={18} opacity={chord} />}
          {chord > 0 && <Seg a={G.pt(G.B)} b={G.pt(G.C)} color={C.amber} w={14} opacity={chord} />}
        </Fig>
      </Stage>
      <Train x={PANEL - 20} y={150} e={e} lift={lift} op={ease(f, at(scene, 1, 0.3), 14)} />
      <Pill x={PANEL} y={330} color={C.amber} style={{ ...fadeUp(f, at(scene, 0, 0.4)), fontSize: 46, opacity: chord > 0 || f < at(scene, 1, 0.05) ? ease(f, at(scene, 0, 0.4), 12) : 0 }}>
        chord ⟷ arc
      </Pill>
      <Pill x={PANEL} y={330} color={C.violet} style={{ fontSize: 46, opacity: ease(f, at(scene, 2, 0.15), 12) * (1 - ease(f, at(scene, 4, 0.05), 10)) }}>
        swap two cars
      </Pill>
      <Pill x={PANEL} y={330} color={C.primary} style={{ fontSize: 46, opacity: ease(f, at(scene, 4, 0.2), 12) }}>
        same circle, same sides
      </Pill>
      <Eq y={470} start={at(scene, 4, 0.5)} tex={tx`1,\; 8,\; 4,\; 7`} size={80} />
    </>
  );
};

const FigSwapped: React.FC<{ hl?: number[]; fill?: number; hlColor?: string; oOp?: number }> = ({ hl = [], fill, hlColor, oOp = 0 }) => (
  <Fig cAng={G.C2} cName="C′" labs={labsOf(G, 1, ['1', '8', '4', '7'])} hl={hl} fill={fill} hlColor={hlColor} oOp={oOp} />
);

const SolSquares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h0 = bump(f, at(scene, 0, 0.3), 70);
  const h1 = bump(f, at(scene, 1, 0.3), 70);
  return (
    <>
      <Stage>
        <FigSwapped hl={[h0, h0, h1, h1]} />
      </Stage>
      <Eq y={250} start={at(scene, 0, 0.1)} tex={tx`1^2 + 8^2 = 1 + 64 = \boxed{65}`} size={60} />
      <Eq y={450} start={at(scene, 1, 0.1)} tex={tx`4^2 + 7^2 = 16 + 49 = \boxed{65}`} size={60} />
    </>
  );
};

const SolGlue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = ease(f, at(scene, 0, 0.1), 24);
  const t2 = ease(f, at(scene, 1, 0.1), 24);
  const walk = ease(f, at(scene, 2, 0.35), 60);
  const walkOn = walk > 0 && walk < 1 ? walk : 0;
  const circ = ease(f, at(scene, 3, 0.3), 40);
  const diam = ease(f, at(scene, 3, 0.15), 14);
  const four = ease(f, at(scene, 4, 0.2), 14);
  return (
    <>
      <Stage>
        <g opacity={0.3}>
          <Fig cAng={G.C2} letters={0} circ={1} />
        </g>
        <Glued t1={t1} t2={t2} walk={walkOn} circ={circ} diam={diam} />
      </Stage>
      <TexAt p={[1450, 438]} tex={tx`\sqrt{65}`} size={50} opacity={t1 * 0.999} color={C.amber} />
      <Eq y={700} x={1210} start={at(scene, 4, 0.2)} tex={tx`\text{diameter} = \sqrt{65}`} size={58} opacity={four} />
    </>
  );
};

const bigger = (Ru: number) => {
  // chords 1, 8, 4, 7 laid on a circle of radius Ru (units), starting at A and going clockwise
  const k = Ru / (G.Rpx / G.k);
  const arcs = [1, 8, 4, 7].map((s) => (2 * Math.asin(s / (2 * Ru))) / DEG);
  return { Rpx: G.Rpx * k, arcs };
};

const GhostCircle: React.FC<{ Rpx: number; arcs: number[]; op: number; reveal: number }> = ({ Rpx, arcs, op, reveal }) => {
  const cols = [ARC_COL[0], ARC_COL[2], ARC_COL[1], ARC_COL[3]];
  let a = G.A;
  const segs: { from: number; to: number; col: string }[] = [];
  arcs.forEach((d, i) => {
    segs.push({ from: a - d, to: a, col: cols[i] });
    a -= d;
  });
  const end = a;
  const start = G.A - 360;
  const total = arcs.reduce((s, x) => s + x, 0);
  // reveal draws the arcs one by one
  return (
    <g opacity={op}>
      <Circ c={G.c} r={Rpx} color={C.muted} w={4} dash="10 10" opacity={0.7} />
      {segs.map((s, i) => {
        const p = Math.max(0, Math.min(1, reveal * 4 - (3 - i) * 0 - i));
        if (p <= 0) return null;
        return <ArcPts key={i} pts={circlePts(G.c, Rpx, s.to - (s.to - s.from) * p, s.to, 50)} color={s.col} w={14} />;
      })}
      {reveal > 0.98 && (
        <>
          <ArcPts pts={circlePts(G.c, Rpx, Math.min(end, start), Math.max(end, start), 40)} color={C.red} w={26} opacity={0.9} />
          <Dot p={[G.c[0] + Rpx * Math.cos(end * DEG), G.c[1] - Rpx * Math.sin(end * DEG)]} color={C.red} r={14} />
          {total > 0 && <Dot p={G.pt(G.A)} color={C.ink} r={9} />}
        </>
      )}
    </g>
  );
};

const SolOnly: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P0 = GP;
  const Pf = G.pt(G.A);
  const m = ease(f, at(scene, 0, 0.3), 50);
  const s = mix(1, 90 / 58, m);
  const ang = mix(0, Math.atan2(G.pt(G.C2)[1] - Pf[1], G.pt(G.C2)[0] - Pf[0]) / DEG - 0, m); // GQ - GP points right (0°)
  const Pt_ = lerpPt(P0, Pf, m);
  const landed = m >= 0.999;
  const fadeGlue = ease(f, at(scene, 0, 0.3) + 50, 8);
  const gb = bigger(4.1);
  const gs = bigger(4.0);
  const o1 = ease(f, at(scene, 1, 0.05), 10) * (1 - ease(f, at(scene, 2, 0.02), 10));
  const o2 = ease(f, at(scene, 2, 0.08), 10) * (1 - ease(f, at(scene, 3, 0.02), 10));
  const r1 = ease(f, at(scene, 1, 0.1), 50);
  const r2 = ease(f, at(scene, 2, 0.15), 50);
  const rev = ease(f, at(scene, 3, 0.45), 14);
  const l4 = ease(f, at(scene, 4, 0.05), 12);
  return (
    <>
      <Stage>
        <g opacity={mix(0.3, 1, m)}>
          <Fig cAng={G.C2} cName="C′" letters={landed ? 1 : 0} circ={1} quad={landed ? 1 : 0.0001} fill={landed ? 0.07 : 0} />
        </g>
        {!landed && (
          <g transform={`translate(${Pt_[0]} ${Pt_[1]}) rotate(${ang}) scale(${s}) translate(${-P0[0]} ${-P0[1]})`} opacity={1 - fadeGlue}>
            <Glued circ={1} diam={1} nums={0} />
          </g>
        )}
        <GhostCircle Rpx={gb.Rpx} arcs={gb.arcs} op={o1} reveal={r1} />
        <GhostCircle Rpx={gs.Rpx} arcs={gs.arcs} op={o2} reveal={r2} />
        {rev > 0 && <Seg a={G.pt(G.A)} b={G.pt(G.C2)} color={C.amber} w={11} opacity={0.9 * (1 - ease(f, at(scene, 3, 0.45), 6) * 0)} />}
        <Dot p={G.c} color={C.muted} r={9} opacity={ease(f, at(scene, 3, 0.2), 10)} />
      </Stage>
      <Pill x={PANEL + 30} y={150} color={C.red} style={{ opacity: o1, fontSize: 46, width: 780, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.3 }}>
        bigger circle: the arcs fall short
      </Pill>
      <Pill x={PANEL + 30} y={150} color={C.red} style={{ opacity: o2, fontSize: 46, width: 780, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.3 }}>
        smaller circle: the arcs overshoot
      </Pill>
      <Eq y={110} x={1130} start={at(scene, 3, 0.4)} tex={tx`r = \dfrac{\sqrt{65}}{2}`} size={90} color={C.green} />
      <Pill x={1610} y={190} color={C.green} style={{ ...fadeUp(f, at(scene, 3, 0.7)), fontSize: 56 }}>Choice C</Pill>
      <Eq y={370} x={1130} start={at(scene, 4, 0.05)} tex={tx`\sqrt{65} \approx 8.06`} size={58} />
      <Eq y={460} x={1130} start={at(scene, 4, 0.3)} tex={tx`r \approx 4.03`} size={58} />
      <GuessChip x={1130} y={590} text="exactly 4?" start={at(scene, 4, 0.05)} state="no" size={52} />
      <GuessChip x={1130} y={690} text="bigger ✓" start={at(scene, 4, 0.55)} state="yes" size={52} />
      <Pill x={1500} y={640} color={C.primary} style={{ ...fadeUp(f, at(scene, 4, 0.6)), fontSize: 46, opacity: l4 }}>just over 4</Pill>
      <Chime start={at(scene, 3, 0.9)} />
    </>
  );
};

// ---------- solution 2 ----------
const DIAG = [G.pt(G.A), G.pt(G.C)] as const;

const Sol2Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ac = ease(f, at(scene, 1, 0.3), 20);
  const arcs = ease(f, at(scene, 2, 0.3), 14);
  const A_ = G.pt(G.A), B_ = G.pt(G.B), C_ = G.pt(G.C), D_ = G.pt(G.D);
  return (
    <>
      <Stage>
        <Fig labs={labsOf(G, 1)}>
          <Seg a={DIAG[0]} b={DIAG[1]} color={C.blue} w={9} progress={ac} />
          <AngleArc v={B_} a={A_} b={C_} r={50} color={C.amber} opacity={arcs} />
          <AngleArc v={D_} a={A_} b={C_} r={64} color={C.violet} opacity={arcs} />
        </Fig>
      </Stage>
      <Pill x={PANEL} y={150} color={C.primary} style={{ ...fadeUp(f, at(scene, 0, 0.3)), fontSize: 46 }}>this way always works</Pill>
      <Eq y={290} start={at(scene, 2, 0.3)} tex={tx`\angle B + \angle D = 180^\circ`} size={56} />
      <Eq y={430} start={at(scene, 3, 0.3)} tex={tx`\cos B = c`} size={60} color={C.amber} />
      <Eq y={540} start={at(scene, 3, 0.6)} tex={tx`\cos D = -c`} size={60} color={C.violet} />
    </>
  );
};

const Sol2Cos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = ease(f, at(scene, 0, 0.1), 14) * (1 - ease(f, at(scene, 1, 0.1), 10) * 0.6);
  const t2 = ease(f, at(scene, 1, 0.1), 14);
  const A_ = G.pt(G.A), B_ = G.pt(G.B), C_ = G.pt(G.C), D_ = G.pt(G.D);
  const tri = (pts: Pt[], col: string, o: number) => <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={col} fillOpacity={0.2 * o} stroke={col} strokeOpacity={o} strokeWidth={6} />;
  return (
    <>
      <Stage>
        <Fig labs={labsOf(G, 1)} fill={0.02}>
          {tri([A_, B_, C_], C.amber, t1 * (1 - ease(f, at(scene, 2, 0.1), 10)))}
          {tri([A_, D_, C_], C.violet, t2 * (1 - ease(f, at(scene, 2, 0.1), 10)))}
          <Seg a={A_} b={C_} color={C.blue} w={9} />
        </Fig>
      </Stage>
      <Eq y={95} start={at(scene, 0, 0.2)} tex={tx`AC^2 = 1^2 + 4^2 - 2 \cdot 1 \cdot 4 \cdot c`} size={48} />
      <Eq y={170} start={at(scene, 0, 0.55)} tex={tx`= 17 - 8c`} size={52} color={C.amber} />
      <Eq y={265} start={at(scene, 1, 0.2)} tex={tx`AC^2 = 8^2 + 7^2 - 2 \cdot 8 \cdot 7 \cdot (-c)`} size={48} />
      <Eq y={340} start={at(scene, 1, 0.55)} tex={tx`= 113 + 112c`} size={52} color={C.violet} />
      <Eq y={440} start={at(scene, 2, 0.1)} tex={tx`17 - 8c = 113 + 112c`} size={52} />
      <Eq y={515} start={at(scene, 2, 0.4)} tex={tx`-96 = 120c`} size={52} />
      <Eq y={585} start={at(scene, 2, 0.7)} tex={tx`c = -\dfrac{4}{5}`} size={56} color={C.green} />
      <Eq y={715} start={at(scene, 3, 0.3)} tex={tx`AC^2 = 17 + \dfrac{32}{5} = \dfrac{117}{5}`} size={50} />
    </>
  );
};

const Sol2Sines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const old = ease(f, at(scene, 4, 0.05), 12);
  const A_ = G.pt(G.A), B_ = G.pt(G.B), C_ = G.pt(G.C);
  return (
    <>
      <Stage>
        <Fig labs={labsOf(G, 1)}>
          <Seg a={A_} b={C_} color={C.blue} w={9} />
          <AngleArc v={B_} a={A_} b={C_} r={50} color={C.amber} />
        </Fig>
        {/* 3-4-5 triangle icon */}
        <g opacity={ease(f, at(scene, 0, 0.55), 12) * (1 - old)}>
          <path d="M 1650 340 L 1650 230 L 1800 340 Z" fill={C.primary} fillOpacity={0.14} stroke={C.primary} strokeWidth={6} strokeLinejoin="round" />
          <Lab p={[1625, 285]} text="3" size={44} />
          <Lab p={[1725, 362]} text="4" size={44} />
          <Lab p={[1740, 265]} text="5" size={44} />
        </g>
      </Stage>
      <Eq y={115} start={at(scene, 0, 0.1)} tex={tx`\sin^2 B = 1 - \dfrac{16}{25} = \dfrac{9}{25}`} size={46} opacity={1 - old} />
      <Eq y={265} start={at(scene, 0, 0.45)} tex={tx`\sin B = \dfrac{3}{5}`} size={54} opacity={1 - old} />
      <Eq y={405} start={at(scene, 1, 0.3)} tex={tx`\dfrac{AC}{\sin B} = 2r`} size={52} opacity={1 - old} />
      <Eq y={545} start={at(scene, 2, 0.15)} tex={tx`(2r)^2 = \dfrac{117}{5} \times \dfrac{25}{9} = 65`} size={48} opacity={1 - old} />
      <Eq y={690} start={at(scene, 3, 0.15)} tex={tx`2r = \sqrt{65}`} size={54} opacity={1 - old} />
      <Eq x={PANEL + 400} y={625} start={at(scene, 3, 0.6)} tex={tx`r = \dfrac{\sqrt{65}}{2}`} size={64} color={C.green} opacity={1 - old} />
      <Pill x={PANEL} y={200} color={C.primary} style={{ ...fadeUp(f, at(scene, 4, 0.3)), fontSize: 44, opacity: ease(f, at(scene, 4, 0.3), 12) }}>Solution 1: the squares pair up</Pill>
      <Pill x={PANEL} y={320} color={C.violet} style={{ fontSize: 44, opacity: ease(f, at(scene, 4, 0.6), 12) }}>Solution 2: works every time</Pill>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; tex: string; note?: string; x: number; y: number; start: number; color?: string; out?: number }> = ({ letter, tex, note, x, y, start, color = C.red, out = 0 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...s, opacity: (s.opacity as number) * (1 - out) }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 22, background: color === C.red ? 'rgba(239,67,67,0.09)' : 'rgba(33,196,93,0.14)', border: `5px solid ${color}`, borderRadius: 24, padding: '10px 32px', whiteSpace: 'nowrap' }}>
        <span style={{ color, fontSize: 40, fontWeight: 900 }}>Choice {letter}</span>
        <Tex tex={tex} size={56} color={color} />
        {note && <span style={{ color: C.muted, fontSize: 34, fontWeight: 800 }}>{note}</span>}
      </div>
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, fontSize: 44, fontWeight: 800, ...s }}>
      <span style={{ color: C.red, fontSize: 56, fontWeight: 900 }}>✗</span>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A_ = G.pt(G.A), B_ = G.pt(G.B), C_ = G.pt(G.C), D_ = G.pt(G.D);
  const cardA = f < at(scene, 3, 0);
  const cardD = f >= at(scene, 3, 0) && f < at(scene, 4, 0);
  const cardB = f >= at(scene, 4, 0) && f < at(scene, 6, 0);
  const cardE = f >= at(scene, 6, 0);
  const swap = (a: boolean) => (a ? 1 : 0);
  const faked = ease(f, at(scene, 0, 0.5), 14) * swap(cardA);
  const angB = ease(f, at(scene, 1, 0.2), 14) * swap(cardA);
  const small = ease(f, at(scene, 2, 0.2), 16);
  const fakeCirc = ease(f, at(scene, 4, 0.35), 24) * swap(cardB);
  const oShow = ease(f, at(scene, 5, 0.3), 12) * swap(cardB);
  const oMid = G.c;
  const cdMid: Pt = lerpPt(C_, D_, 0.5);
  const diam = ease(f, at(scene, 6, 0.2), 20) * swap(cardE);
  const opp = G.pt(G.A + 180);
  const mid2 = lerpPt(A_, opp, 0.5);
  return (
    <>
      <Stage>
        <Fig labs={labsOf(G, cardE ? 0 : 1)} oOp={oShow} fill={0.05}>
          {faked > 0 && <Seg a={A_} b={C_} color={C.red} w={9} dash="18 12" opacity={faked} />}
          {angB > 0 && <AngleArc v={B_} a={A_} b={C_} r={58} color={C.red} opacity={angB} />}
          {fakeCirc > 0 && <Circ c={cdMid} r={G.Rpx * (4 / (Math.sqrt(65) / 2))} color={C.red} w={7} dash="16 12" opacity={fakeCirc} />}
          {fakeCirc > 0 && <Seg a={C_} b={D_} color={C.red} w={14} opacity={fakeCirc} />}
          {oShow > 0 && <Seg a={oMid} b={cdMid} color={C.green} w={12} opacity={oShow} />}
          {diam > 0 && <Seg a={A_} b={opp} color={C.amber} w={11} progress={diam} />}
          {diam > 0 && <Dot p={opp} color={C.amber} r={11} opacity={diam} />}
          {diam > 0 && <Dot p={mid2} color={C.muted} r={9} opacity={diam} />}
        </Fig>
      </Stage>
      {cardA && (
        <>
          <TrapHead letter="A" tex={tx`\dfrac{\sqrt{17}}{2} \approx 2.06`} x={PANEL} y={110} start={at(scene, 0, 0.3)} />
          <Cross x={PANEL} y={300} start={at(scene, 0, 0.5)}>treats AC as a diameter</Cross>
          <Eq y={385} start={at(scene, 1, 0.1)} tex={tx`\text{needs } \angle B = 90^\circ`} size={48} color={C.red} />
          <Eq y={470} start={at(scene, 1, 0.5)} tex={tx`\text{but } \cos B = -\dfrac{4}{5}`} size={52} color={C.ink} />
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: small }}>
            <Circ c={[1430, 700]} r={93} color={C.red} w={7} />
            <Seg a={[1250, 700]} b={[1610, 700]} color={C.ink} w={10} />
            <Lab p={[1675, 700]} text="8" size={52} />
            <Lab p={[1430, 822]} text="doesn’t fit!" color={C.red} size={46} />
          </svg>
        </>
      )}
      {cardD && (
        <>
          <TrapHead letter="D" tex={tx`\sqrt{17} \approx 4.12`} x={PANEL} y={110} start={at(scene, 3, 0.1)} />
          <Cross x={PANEL} y={260} start={at(scene, 3, 0.25)}>the same slip: AC as a diameter</Cross>
          <Cross x={PANEL} y={360} start={at(scene, 3, 0.6)}>and it forgets to halve</Cross>
        </>
      )}
      {cardB && (
        <>
          <TrapHead letter="B" tex={tx`4 = 8 \div 2`} x={PANEL} y={110} start={at(scene, 4, 0.1)} />
          <Cross x={PANEL} y={260} start={at(scene, 4, 0.3)}>treats CD as a diameter</Cross>
          <Eq y={360} start={at(scene, 4, 0.55)} tex={tx`2r = \sqrt{65}`} size={56} />
          <Eq y={470} start={at(scene, 5, 0.1)} tex={tx`\sqrt{64} = 8 < \sqrt{65}`} size={56} color={C.red} />
          <Pill x={PANEL} y={620} color={C.green} style={{ ...fadeUp(f, at(scene, 5, 0.4)), fontSize: 42, opacity: oShow }}>the center sits just above CD</Pill>
        </>
      )}
      {cardE && (
        <>
          <TrapHead letter="E" tex={tx`\sqrt{65}`} note="= the diameter" x={PANEL} y={110} start={at(scene, 6, 0.05)} />
          <Eq y={270} start={at(scene, 6, 0.4)} tex={tx`\sqrt{65} \div 2`} size={60} />
          <Eq y={390} start={at(scene, 6, 0.65)} tex={tx`r = \dfrac{\sqrt{65}}{2}`} size={80} color={C.green} />
        </>
      )}
    </>
  );
};

// ---------- variant ----------
const VariantScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={GV} labs={labsOf(GV, 1)} />
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.35)} tex={tx`7,\; 15,\; 24,\; 20`} size={84} />
      <Eq y={290} start={at(scene, 1, 0.1)} tex={tx`r = \;?`} size={100} color={C.red} />
      <GuessChip x={1130} y={520} text="exactly 12?" start={at(scene, 1, 0.55)} />
      <GuessChip x={1130} y={660} text="bigger?" start={at(scene, 1, 0.8)} color={C.primary} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, at(scene, 0, 0.1), 60);
  const sliding = e > 0 && e < 1;
  const done = e >= 1;
  const ca = mix(GV.C, GV.C2, e);
  const dia = ease(f, at(scene, 2, 0.2), 20);
  const A_ = GV.pt(GV.A);
  const opp = GV.pt(GV.A + 180);
  return (
    <>
      <Stage>
        <Fig g={GV} cAng={ca} cName={done ? 'C′' : 'C'} labs={labsOf(GV, sliding ? 0 : 1, done ? ['7', '24', '15', '20'] : undefined)} hl={[bump(f, at(scene, 0, 0.7), 40), 0, 0, 0]} hlColor={C.amber}>
          {dia > 0 && <Seg a={A_} b={opp} color={C.amber} w={11} progress={dia} />}
        </Fig>
      </Stage>
      <Eq y={130} start={at(scene, 0, 0.6)} tex={tx`7^2 + 24^2 = 49 + 576 = \boxed{625}`} size={48} />
      <Eq y={240} start={at(scene, 1, 0.15)} tex={tx`15^2 + 20^2 = 225 + 400 = \boxed{625}`} size={48} />
      <Eq y={350} start={at(scene, 2, 0.15)} tex={tx`\sqrt{625} = 25`} size={64} />
      <Pill x={PANEL + 420} y={360} color={C.amber} style={{ ...fadeUp(f, at(scene, 2, 0.4)), fontSize: 42 }}>diameter</Pill>
      <Eq y={480} start={at(scene, 3, 0.35)} tex={tx`r = \dfrac{25}{2}`} size={90} color={C.green} />
      <Pill x={PANEL + 330} y={600} color={C.green} style={{ ...fadeUp(f, at(scene, 3, 0.6)), fontSize: 50 }}>{"12.5 > 12"}</Pill>
      <Chime start={at(scene, 3, 0.9)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, at(scene, 0, 0.3), 50);
  const l1 = ease(f, at(scene, 1, 0.05), 14);
  return (
    <>
      <Stage>
        <g opacity={1 - l1 * 0.7}>
          <Fig cAng={mix(G.C, G.C2, e)} cName={e >= 1 ? 'C′' : 'C'} arcs={trainArcs(G, e, 1, 16)} labs={labsOf(G, 0)} />
        </g>
        <g opacity={l1}>
          <Glued circ={1} diam={1} nums={1} />
        </g>
      </Stage>
      <Train x={PANEL - 20} y={150} e={e} op={(1 - l1) * ease(f, 0, 10)} />
      <Pill x={PANEL} y={330} color={C.violet} style={{ fontSize: 46, opacity: ease(f, at(scene, 0, 0.5), 12) * (1 - l1) }}>swap arcs, same circle</Pill>
      <Pill x={1330} y={700} color={C.green} style={{ ...fadeUp(f, at(scene, 1, 0.6)), fontSize: 60 }}>÷ 2 → r</Pill>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause([tx`AB = 1,\; BC = 4`, tx`CD = 8,\; DA = 7`, tx`r = \;?`]),
  'sol1-swap': SolSwap,
  'sol1-squares': SolSquares,
  'sol1-glue': SolGlue,
  'sol1-only': SolOnly,
  'sol2-setup': Sol2Setup,
  'sol2-cosines': Sol2Cos,
  'sol2-sines': Sol2Sines,
  traps: Traps,
  variant: VariantScene,
  try2: makePause([tx`7,\; 15,\; 24,\; 20`, tx`r = \;?`], true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-15-swap-arcs-radius-thumb`): circle + quadrilateral 1, 4, 8, 7, side 8 thick, dashed r = ?. No answer.
export const Thumb: React.FC = () => {
  const g = mkGeo([1, 4, 8, 7], Math.sqrt(65) / 2, 66, 340, 322);
  const V: Pt[] = [g.pt(g.A), g.pt(g.B), g.pt(g.C), g.pt(g.D)];
  const cen: Pt = [V.reduce((s, p) => s + p[0], 0) / 4, V.reduce((s, p) => s + p[1], 0) / 4];
  const lp = (i: number, off: number) => sidePos(V[i], V[(i + 1) % 4], cen, off);
  const d = `M ${V.map((p) => p.join(' ')).join(' L ')} Z`;
  const end = g.pt(-45);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="x">It’s <span style={{ color: C.red }}>4</span>?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Circ c={g.c} r={g.Rpx} color={C.muted} w={7} />
        <path d={d} fill={C.ink} fillOpacity={0.07} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <Seg a={V[2]} b={V[3]} color={C.primary} w={20} />
        <Seg a={g.c} b={end} color={C.red} w={8} dash="14 11" />
        <Lab p={lp(0, 58)} text="1" size={80} />
        <Lab p={lp(1, 78)} text="4" size={80} />
        <Lab p={lp(2, 54)} text="8" size={92} color={C.primary} />
        <Lab p={lp(3, 52)} text="7" size={80} />
        <Lab p={[g.c[0] - 30, g.c[1] + 195]} text="r = ?" size={66} color={C.red} />
      </svg>
    </ThumbFrame>
  );
};
