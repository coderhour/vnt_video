import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-11-15-folded-square-corner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const ORG = C.amber;
const RED = C.red;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const X = cl(ORG, 'x');
const Y = cl(VIO, 'y');

// ---------- maths -> pixels (y up) ----------
type Map = (p: Pt) => Pt;
const mk = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
const M0 = mk(150, 780, 58); // main figure, side 10
const MI = mk(640, 800, 64); // centred intro
const MV = mk(150, 770, 38); // variant, side 15

const A: Pt = [0, 0];
const B: Pt = [10, 0];
const CC: Pt = [10, 10];
const D: Pt = [0, 10];
const M: Pt = [5, 10];
const DP: Pt = [8, 6];
const P6: Pt = [0, 6];
const R6: Pt = [5, 6];

/** D rotated about the fold axis A-M by 180 deg * t (reflection when t = 1). */
const foldD = (d: Pt, a: Pt, mm: Pt, t: number): Pt => {
  const ux = mm[0] - a[0];
  const uy = mm[1] - a[1];
  const s = ((d[0] - a[0]) * ux + (d[1] - a[1]) * uy) / (ux * ux + uy * uy);
  const fx = a[0] + s * ux;
  const fy = a[1] + s * uy;
  const c = Math.cos(Math.PI * t);
  return [fx + (d[0] - fx) * c, fy + (d[1] - fy) * c];
};

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const add = (p: Pt, d: Pt): Pt => [p[0] + d[0], p[1] + d[1]];

// ---------- svg primitives (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />
  );

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 11, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={8} opacity={o} />);

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; p?: number; o?: number; label?: string; off?: Pt }> = ({ a, b, color, p = 1, o = 1, label, off = [0, -34] }) => {
  if (p <= 0 || o <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = (s: number) => `${e[0] - 22 * Math.cos(ang + s)} ${e[1] - 22 * Math.sin(ang + s)}`;
  const c = mid(a, b);
  return (
    <g opacity={o}>
      <g stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
        <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
        <path d={`M ${head(0.5)} L ${e[0]} ${e[1]} L ${head(-0.5)}`} />
      </g>
      {label && <Lbl p={add(c, off)} text={label} color={color} o={p > 0.6 ? 1 : 0} />}
    </g>
  );
};

/** Dimension line parallel to ab, pushed out by `off` px, with end ticks and a label. */
const Dim: React.FC<{ a: Pt; b: Pt; off: Pt; label: string; color: string; o?: number; labelOff?: Pt }> = ({ a, b, off, label, color, o = 1, labelOff }) => {
  if (o <= 0) return null;
  const a2 = add(a, off);
  const b2 = add(b, off);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nx = -(b[1] - a[1]) / l;
  const ny = (b[0] - a[0]) / l;
  const c = mid(a2, b2);
  const lo: Pt = labelOff ?? [off[0] * 0.9, off[1] * 0.9];
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      <line x1={a2[0]} y1={a2[1]} x2={b2[0]} y2={b2[1]} />
      <line x1={a2[0] - nx * 14} y1={a2[1] - ny * 14} x2={a2[0] + nx * 14} y2={a2[1] + ny * 14} />
      <line x1={b2[0] - nx * 14} y1={b2[1] - ny * 14} x2={b2[0] + nx * 14} y2={b2[1] + ny * 14} />
      <g stroke="none">
        <Lbl p={add(c, lo)} text={label} color={color} />
      </g>
    </g>
  );
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number; color?: string }> = ({ at: t, toward, along, o, s = 22, color = C.ink }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

/** Arc at `c` (pixels) between maths angles a1..a2 (degrees), radius r. */
const AngArc: React.FC<{ c: Pt; r: number; a1: number; a2: number; color: string; o?: number; w?: number }> = ({ c, r, a1, a2, color, o = 1, w = 9 }) => {
  if (o <= 0) return null;
  const pts = Array.from({ length: 21 }, (_, i) => {
    const th = ((a1 + ((a2 - a1) * i) / 20) * Math.PI) / 180;
    return `${c[0] + r * Math.cos(th)} ${c[1] - r * Math.sin(th)}`;
  });
  return <path d={`M ${pts.join(' L ')}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Self-drawing circle arc (centre, radius in maths units; angles in degrees, counter-clockwise). */
const CircleArc: React.FC<{ m: Map; c: Pt; r: number; a1: number; a2: number; color: string; p: number; o?: number; w?: number }> = ({ m, c, r, a1, a2, color, p, o = 1, w = 8 }) => {
  if (p <= 0 || o <= 0) return null;
  const pts = Array.from({ length: 61 }, (_, i) => {
    const th = ((a1 + ((a2 - a1) * i) / 60) * Math.PI) / 180;
    return m([c[0] + r * Math.cos(th), c[1] + r * Math.sin(th)]).join(' ');
  });
  return <path d={`M ${pts.join(' L ')}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const c = mid(p, q);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const s = (i - (n - 1) / 2) * 14;
        return <line key={i} x1={c[0] + ux * s - uy * 16} y1={c[1] + uy * s + ux * 16} x2={c[0] + ux * s + uy * 16} y2={c[1] + uy * s - ux * 16} />;
      })}
    </g>
  );
};

const Grid: React.FC<{ m: Map; s: number; o: number }> = ({ m, s, o }) =>
  o <= 0 ? null : (
    <g stroke={C.line} strokeWidth={3} opacity={o}>
      {Array.from({ length: s + 1 }, (_, i) => (
        <g key={i}>
          <line x1={m([i, 0])[0]} y1={m([i, 0])[1]} x2={m([i, s])[0]} y2={m([i, s])[1]} />
          <line x1={m([0, i])[0]} y1={m([0, i])[1]} x2={m([s, i])[0]} y2={m([s, i])[1]} />
        </g>
      ))}
    </g>
  );

/** The paper: A B C M stays put; the flap A D M rotates about the crease AM (t = 0 flat, 1 folded). */
const Sheet: React.FC<{ m: Map; s?: number; dm?: number; t?: number; crease?: number; ghost?: number; tint?: number; flapOpacity?: number }> = ({ m, s = 10, dm = 5, t = 0, crease = 1, ghost = 1, tint = 1, flapOpacity = 1 }) => {
  const a: Pt = [0, 0];
  const d: Pt = [0, s];
  const mm: Pt = [dm, s];
  const dt = foldD(d, a, mm, t);
  const quad = [a, [s, 0], [s, s], mm].map((p) => m(p as Pt));
  const flap = [a, dt, mm].map(m);
  const tn = Math.min(1, t * 4) * tint;
  const path = (pts: Pt[], close: boolean) => `M ${pts.map((p) => p.join(' ')).join(' L ')}${close ? ' Z' : ''}`;
  return (
    <>
      <g style={{ filter: 'drop-shadow(0 8px 16px rgba(30,40,80,0.13))' }}>
        {t === 0 ? <path d={path([m(a), quad[1], quad[2], m(d)], true)} fill={C.card} /> : <path d={path(quad, true)} fill={C.card} />}
        {t !== 0 && <path d={path(flap, true)} fill={C.card} opacity={flapOpacity} />}
      </g>
      <path d={path(flap, true)} fill={VIO} fillOpacity={0.16 * tn * flapOpacity} />
      {t > 0.02 && ghost > 0 && <path d={path([a, d, mm].map(m), true)} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="12 12" opacity={ghost * Math.min(1, t * 6)} />}
      <path d={`M ${quad[3].join(' ')} L ${quad[2].join(' ')} L ${quad[1].join(' ')} L ${quad[0].join(' ')}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M ${flap[0].join(' ')} L ${flap[1].join(' ')} L ${flap[2].join(' ')}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" opacity={flapOpacity} />
      <Seg a={m(a)} b={m(mm)} color={C.ink} w={6} dash="16 12" p={crease} />
    </>
  );
};

type LetterO = { A?: number; B?: number; C?: number; D?: number; M?: number; Dp?: number | string };
/** Vertex letters for the side-10 figure (maths coordinates through `m`). */
const Letters: React.FC<{ m: Map; o: LetterO; dpText?: string; dpAt?: Pt; dpColor?: string }> = ({ m, o, dpText = "D′", dpAt = DP, dpColor = C.ink }) => (
  <>
    <Lbl p={add(m(A), [-40, 36])} text="A" o={o.A ?? 0} />
    <Lbl p={add(m(B), [40, 36])} text="B" o={o.B ?? 0} />
    <Lbl p={add(m(CC), [40, -34])} text="C" o={o.C ?? 0} />
    <Lbl p={add(m(D), [-42, -36])} text="D" o={o.D ?? 0} />
    <Lbl p={add(m(M), [0, -46])} text="M" o={o.M ?? 0} />
    <Lbl p={add(m(dpAt), [56, -4])} text={dpText} color={dpColor} o={typeof o.Dp === 'number' ? o.Dp : 0} />
  </>
);

// ---------- html helpers (right panel) ----------
const PX = 940;
const Eq: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number }> = ({ x = PX, y, start, end, tex, size = 58 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : fadeTo(f, end, 0, 10);
  const u = fadeUp(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...u, opacity: (u.opacity as number) * o }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Say: React.FC<{ x?: number; y: number; w?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x = PX, y, w = 900, start, end, color = C.ink, size = 50, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : fadeTo(f, end, 0, 10);
  const u = fadeUp(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, ...u, opacity: (u.opacity as number) * o }}>{children}</div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; end?: number; border?: string; children: React.ReactNode }> = ({ x = PX, y, w = 900, start, end, border, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : fadeTo(f, end, 0, 10);
  const u = fadeUp(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 26, padding: '20px 34px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', borderLeft: border ? `12px solid ${border}` : undefined, ...u, opacity: (u.opacity as number) * o }}>
      {children}
    </div>
  );
};

const Tx: React.FC<{ t: string; s?: number }> = ({ t, s = 52 }) => <Tex tex={t} size={s} />;

const Chips: React.FC<{ x: number; y: number; start: number; vals: string[]; pulseAt?: (i: number) => number }> = ({ x, y, start, vals, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {vals.map((v, i) => {
        const pz = pulseAt ? pulse(f, pulseAt(i), pulseAt(i) + 12) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 3, 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + pz * 0.12})` }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={48} />
          </div>
        );
      })}
    </div>
  );
};

const SmallAnswer: React.FC<{ x: number; y: number; text: string; start: number }> = ({ x, y, text, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 56, fontWeight: 900, transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 10px 26px rgba(33,196,93,0.32)' }}>
          {text}
        </div>
      )}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MI;
  const t = ease(f, at(scene, 1, 0), 38);
  const cr = ease(f, at(scene, 0, 0.45), 22);
  const dp = m(DP);
  return (
    <>
      <Stage>
        <Sheet m={m} t={t} crease={cr} ghost={1} />
        <Ring p={dp} color={VIO} o={pulse(f, at(scene, 1, 0.35), at(scene, 1, 0.5)) * (t > 0.9 ? 1 : 0)} r={34} />
        <g opacity={ease(f, at(scene, 1, 0.55), 12)}>
          <Seg a={dp} b={m([DP[0], 0])} color={VIO} w={7} dash="14 12" p={ease(f, at(scene, 1, 0.55), 16)} />
          <Lbl p={add(m([DP[0], 3]), [50, 0])} text="?" color={VIO} size={64} o={ease(f, at(scene, 1, 0.75), 10)} />
        </g>
      </Stage>
    </>
  );
};

const QText: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: 190, width: 930, background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 42, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Square <Tex tex="ABCD" size={44} /> has side <Tex tex="10" size={44} />, and <Tex tex="M" size={44} /> is the midpoint of side <Tex tex="CD" size={44} />. The square is folded along <Tex tex="AM" size={44} />, so that corner <Tex tex="D" size={44} /> lands at point{' '}
      <Tex tex="D'" size={44} /> inside the square. <Mark on={at(scene, 3, 0.15)}>How far is <Tex tex="D'" size={44} /> from side <Tex tex="AB" size={44} />?</Mark>
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const t = ease(f, at(scene, 2, 0.35), 36);
  const o1 = ease(f, at(scene, 1, 0.1), 10);
  const mo = ease(f, at(scene, 1, 0.55), 10);
  const hl = pulse(f, at(scene, 2, 0.05), at(scene, 2, 0.5));
  return (
    <>
      <Pill x={PX} y={118} color={VIO} style={fadeUp(f, 0)}>
        AMC 8-style
      </Pill>
      <QText scene={scene} />
      <Chips x={PX} y={640} start={at(scene, 0, 0.5)} vals={['5', '6', '7', '8', '10']} pulseAt={(i) => at(scene, 4, 0.12 + i * 0.16)} />
      <Stage>
        <Sheet m={m} t={t} crease={ease(f, at(scene, 2, 0.05), 20)} ghost={0.8} />
        <Seg a={m(A)} b={m(M)} color={GREEN} w={10} o={hl} />
        <Ticks p={m(D)} q={m(M)} n={1} color={GREEN} o={mo} />
        <Ticks p={m(M)} q={m(CC)} n={1} color={GREEN} o={mo} />
        <Letters m={m} o={{ A: o1, B: o1, C: o1, D: o1, M: mo, Dp: ease(f, at(scene, 2, 0.75), 10) }} />
        <Lbl p={add(mid(m(A), m(B)), [0, 48])} text="10" o={o1} />
        <Ring p={m(DP)} color={VIO} o={pulse(f, at(scene, 3, 0.2), at(scene, 3, 0.7))} />
      </Stage>
    </>
  );
};

const FoldedBase: React.FC<{ m?: Map; children?: React.ReactNode; letters?: number; grid?: number; dp?: string }> = ({ m = M0, children, letters = 1, grid = 0, dp = "D′" }) => (
  <Stage>
    <Sheet m={m} t={1} />
    <Grid m={m} s={10} o={grid} />
    {children}
    <Letters m={m} o={{ A: letters, B: letters, C: letters, D: letters * 0.6, M: letters, Dp: letters }} dpText={dp} />
    <Lbl p={add(mid(m(A), m(B)), [0, 48])} text="10" o={letters} />
  </Stage>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const dp = m(DP);
  return (
    <>
      <FoldedBase m={m}>
        <Ring p={dp} color={VIO} o={pulse(f, at(scene, 0, 0.05), at(scene, 0, 0.35))} />
        <Seg a={m(A)} b={m(B)} color={GREEN} w={14} o={ease(f, at(scene, 0, 0.45), 10)} />
        <Lbl p={m([4.3, 0.8])} text="AB = bottom" color={GREEN} o={ease(f, at(scene, 0, 0.6), 10)} />
        <Seg a={dp} b={m([DP[0], 0])} color={VIO} w={8} dash="14 12" p={ease(f, at(scene, 1, 0.3), 16)} />
        <Lbl p={add(m([DP[0], 3]), [135, 0])} text="height = ?" color={VIO} o={ease(f, at(scene, 1, 0.5), 10)} />
      </FoldedBase>
      <Say y={260} start={at(scene, 1, 0.55)} size={54}>
        Find: distance from <Tex tex="D'" size={56} /> to <Tex tex="AB" size={56} />
      </Say>
    </>
  );
};

const makePause = (prompt: React.ReactNode, base: React.ReactNode, vals: string[] = []): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {base}
      <Text x={PX} y={105} w={900} size={52} weight={800} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      {vals.length > 0 && <Chips x={PX} y={745} start={8} vals={vals} />}
      <Countdown scene={scene} seconds={5} x={1400} y={470} tick={TICK} />
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const a0 = at(scene, 0, 0);
  // replay: unfold quickly, then fold slowly
  const tt = f < a0 + 16 ? 1 - ease(f, a0, 12) : ease(f, a0 + 18, 62);
  const g = ease(f, at(scene, 3, 0), 16);
  const dpO = f > a0 + 80 ? 1 : 0;
  return (
    <>
      <Stage>
        <Sheet m={m} t={tt} ghost={1} />
        <Grid m={m} s={10} o={g * 0.9} />
        {/* AD = 10 and AD' = 10 */}
        <Seg a={m(A)} b={m(D)} color={GREEN} w={11} p={ease(f, at(scene, 1, 0.12), 14)} />
        <Lbl p={add(m([0, 5]), [-46, 0])} text="10" color={GREEN} o={ease(f, at(scene, 1, 0.3), 8)} />
        <Seg a={m(A)} b={m(DP)} color={GREEN} w={11} p={ease(f, at(scene, 1, 0.55), 14)} />
        <Lbl p={add(m([4, 3]), [-30, -38])} text="10" color={GREEN} o={ease(f, at(scene, 1, 0.75), 8)} />
        {/* MD = 5 and MD' = 5 */}
        <Seg a={m(D)} b={m(M)} color={VIO} w={11} p={ease(f, at(scene, 2, 0.1), 14)} o={fadeTo(f, at(scene, 3, 0), 0.35, 10)} />
        <Lbl p={add(m([2.5, 10]), [0, -44])} text="5" color={VIO} o={ease(f, at(scene, 2, 0.28), 8)} />
        <Seg a={m(M)} b={m(DP)} color={VIO} w={11} p={ease(f, at(scene, 2, 0.6), 14)} />
        <Lbl p={add(m([6.5, 8]), [44, -6])} text="5" color={VIO} o={ease(f, at(scene, 2, 0.78), 8)} />
        {/* grid + coordinates */}
        <Dot p={m(A)} color={GREEN} r={14} o={ease(f, at(scene, 3, 0.2), 8)} />
        <Arrow a={m(A)} b={m([5, 0])} color={ORG} p={ease(f, at(scene, 3, 0.55), 14)} label="5" off={[0, -36]} />
        <Arrow a={m([5, 0])} b={m([5, 9.85])} color={ORG} p={ease(f, at(scene, 3, 0.7), 18)} label="10" off={[54, -90]} />
        <Dot p={m(M)} color={VIO} r={14} o={ease(f, at(scene, 3, 0.45), 8)} />
        <Letters m={m} o={{ A: 1, B: 1, C: 1, D: 0.6, M: 1, Dp: dpO }} />
      </Stage>
      <Say y={170} start={at(scene, 0, 0.45)} color={VIO} size={56}>
        Folding keeps lengths
      </Say>
      <Eq y={290} start={at(scene, 1, 0.55)} tex={cl(GREEN, "AD' = AD = 10")} />
      <Eq y={400} start={at(scene, 2, 0.6)} tex={cl(VIO, "MD' = MD = 5")} />
      <Eq y={510} start={at(scene, 3, 0.5)} tex={'A = (0,\\,0),\\quad M = (5,\\,10)'} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const cA = ease(f, at(scene, 0, 0.1), 34);
  const cM = ease(f, at(scene, 0, 0.55), 30);
  const c1 = m([6, 8]);
  const c2 = m(DP);
  const one = (o: number) => o * fadeTo(f, at(scene, 5, 0.02), 0, 10);
  const d1 = ease(f, at(scene, 3, 0.3), 8);
  const dEnd = fadeTo(f, at(scene, 5, 0.02), 0, 10);
  const dpShown = f >= at(scene, 7, 0);
  return (
    <>
      <Stage>
        <Sheet m={m} t={1} ghost={1} />
        <Grid m={m} s={10} o={0.9} />
        <Letters m={m} o={{ A: 1, B: 1, C: 1, M: 1 }} />
        <CircleArc m={m} c={A} r={10} a1={0} a2={90} color={GREEN} p={cA} />
        <CircleArc m={m} c={M} r={5} a1={180} a2={360} color={VIO} p={cM} />
        {/* the two crossings */}
        <Ring p={m(D)} color={RED} o={pulse(f, at(scene, 1, 0.15), at(scene, 1, 0.4))} />
        <Ring p={m(DP)} color={VIO} o={pulse(f, at(scene, 1, 0.5), at(scene, 1, 0.8)) + pulse(f, at(scene, 7, 0.1), at(scene, 7, 0.45))} />
        <Lbl p={add(m(D), [100, -52])} text="D itself" color={RED} o={ease(f, at(scene, 1, 0.2), 10)} />
        <Lbl p={add(m(DP), [56, -4])} text={dpShown ? 'D′' : '?'} color={VIO} size={dpShown ? 52 : 60} o={ease(f, at(scene, 1, 0.55), 10)} />
        {/* candidate 1: (6, 8) */}
        <Arrow a={m(A)} b={m([6, 0])} color={GREEN} o={dEnd} p={ease(f, at(scene, 3, 0.05), 12)} label="6" off={[0, -34]} />
        <Arrow a={m([6, 0])} b={m([6, 8])} color={GREEN} o={dEnd} p={ease(f, at(scene, 3, 0.25), 14)} label="8" off={[44, 0]} />
        <Dot p={c1} color={GREEN} o={one(d1)} r={13} />
        <Arrow a={m(M)} b={m([6, 10])} color={VIO} o={dEnd} p={ease(f, at(scene, 3, 0.62), 10)} label="1" off={[26, -36]} />
        <Arrow a={m([6, 10])} b={m([6, 8.15])} color={VIO} o={dEnd} p={ease(f, at(scene, 3, 0.75), 10)} label="2" off={[34, 0]} />
        <XMark at={add(c1, [0, 0])} size={54} opacity={ease(f, at(scene, 4, 0.4), 8) * dEnd} />
        {/* candidate 2: (8, 6) */}
        <Arrow a={m(A)} b={m([8, 0])} color={GREEN} p={ease(f, at(scene, 5, 0.15), 14)} label="8" off={[0, -34]} />
        <Arrow a={m([8, 0])} b={m([8, 6])} color={GREEN} p={ease(f, at(scene, 5, 0.5), 14)} o={fadeTo(f, at(scene, 8, 0), 0, 8)} label="6" off={[-40, 0]} />
        <Dot p={c2} color={GREEN} r={13} o={ease(f, at(scene, 5, 0.6), 8)} />
        <Arrow a={m(M)} b={m([8, 10])} color={VIO} p={ease(f, at(scene, 6, 0.1), 12)} label="3" off={[0, 40]} />
        <Arrow a={m([8, 10])} b={m([8, 6.15])} color={VIO} p={ease(f, at(scene, 6, 0.3), 14)} label="4" off={[34, 0]} />
        {/* height */}
        <Seg a={c2} b={m([8, 0])} color={GREEN} w={12} p={ease(f, at(scene, 8, 0.1), 14)} />
        <Lbl p={add(m([8, 3]), [48, 0])} text="6" color={GREEN} size={64} o={ease(f, at(scene, 8, 0.2), 8)} />
      </Stage>
      <Card y={170} start={at(scene, 2, 0.4)}>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>A famous right triangle</div>
        <Tx t="6^2 + 8^2 = 10^2" s={62} />
      </Card>
      <Eq y={420} start={at(scene, 4, 0.1)} end={at(scene, 5, 0.02)} tex={'1^2 + 2^2 = 5'} />
      <Eq y={520} start={at(scene, 4, 0.35)} end={at(scene, 5, 0.02)} tex={`${cl(RED, '\\sqrt5 \\ne 5')}`} />
      <Eq y={420} start={at(scene, 5, 0.3)} end={at(scene, 7, 0)} tex={'8^2 + 6^2 = 10^2'} />
      <Eq y={520} start={at(scene, 6, 0.5)} end={at(scene, 7, 0)} tex={`3^2 + 4^2 = 25 = 5^2\\;${cl(C.green, '\\checkmark')}`} />
      <Say y={430} start={at(scene, 7, 0.35)} color={VIO} size={52}>
        <Tex tex="D'" size={56} /> = the only other crossing
      </Say>
      <Answer x={1400} y={705} value="6" start={at(scene, 8, 0.85)} chime={CHIME} />
      <Pill x={1560} y={670} color={C.green} style={fadeUp(f, at(scene, 8, 0.85))}>
        Choice B
      </Pill>
      <Confetti x={1400} y={680} start={at(scene, 8, 0.85)} seed={5} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const [a, dp, mm, d] = [A, DP, M, D].map(m);
  const p = m(P6);
  const r = m(R6);
  const tri = ease(f, at(scene, 4, 0.15), 16);
  return (
    <>
      <Stage>
        <Sheet m={m} t={1} ghost={1} />
        <RightMark at={d} toward={a} along={m(M)} o={ease(f, at(scene, 1, 0.1), 8) * 0.55} s={26} color={C.muted} />
        <RightMark at={dp} toward={a} along={mm} o={ease(f, at(scene, 1, 0.45), 8)} s={26} />
        <Lbl p={add(dp, [-125, 44])} text="90°" color={C.ink} o={ease(f, at(scene, 1, 0.55), 8) * (1 - ease(f, at(scene, 2, 0), 8))} />
        <Seg a={dp} b={p} color={ORG} w={8} dash="16 12" p={ease(f, at(scene, 2, 0.3), 18)} />
        <Lbl p={add(p, [-44, 0])} text="P" o={ease(f, at(scene, 2, 0.7), 8)} />
        <Seg a={mm} b={r} color={VIO} w={8} dash="16 12" p={ease(f, at(scene, 3, 0.3), 18)} />
        <Lbl p={add(r, [-32, 36])} text="R" o={ease(f, at(scene, 3, 0.7), 8)} />
        <Poly pts={[a, p, dp]} color={GREEN} width={7} fill={GREEN} fillOpacity={0.2} progress={tri} />
        <Poly pts={[dp, r, mm]} color={VIO} width={7} fill={VIO} fillOpacity={0.2} progress={tri} />
        <RightMark at={p} toward={a} along={dp} o={tri} s={24} />
        <RightMark at={r} toward={mm} along={dp} o={tri} s={24} />
        <Letters m={m} o={{ A: 1, B: 1, C: 1, D: 0.6, M: 1, Dp: 1 }} />
      </Stage>
      <Say y={170} start={at(scene, 0, 0.3)} color={VIO} size={54}>
        Works for any numbers
      </Say>
      <Say y={300} start={at(scene, 1, 0.5)} size={50}>
        Folding keeps angles: the corner at <Tex tex="D'" size={52} /> is a right angle
      </Say>
      <Say y={560} start={at(scene, 4, 0.4)} size={50} color={GREEN}>
        Two right triangles
      </Say>
    </>
  );
};

/** Maps the small triangle D'RM onto the big one A P D': quarter turn clockwise, doubled. */
const simTri = (u: number): Pt[] => {
  const th = (-Math.PI / 2) * u;
  const s = 1 + u;
  return [DP, R6, M].map((p) => {
    const vx = p[0] - DP[0];
    const vy = p[1] - DP[1];
    const rx = vx * Math.cos(th) - vy * Math.sin(th);
    const ry = vx * Math.sin(th) + vy * Math.cos(th);
    return [DP[0] + (A[0] - DP[0]) * u + s * rx, DP[1] + (A[1] - DP[1]) * u + s * ry] as Pt;
  });
};

const Sol2Fig: React.FC<{ m: Map; children?: React.ReactNode; tri?: number; pOff?: Pt | null }> = ({ m, children, tri = 1, pOff = [-44, 0] }) => {
  const [a, dp, mm] = [A, DP, M].map(m);
  const p = m(P6);
  const r = m(R6);
  return (
    <Stage>
      <Sheet m={m} t={1} ghost={1} />
      <Seg a={dp} b={p} color={C.muted} w={7} dash="16 12" />
      <Seg a={mm} b={r} color={C.muted} w={7} dash="16 12" />
      <Poly pts={[a, p, dp]} color={GREEN} width={7} fill={GREEN} fillOpacity={0.2} progress={tri} />
      <Poly pts={[dp, r, mm]} color={VIO} width={7} fill={VIO} fillOpacity={0.2} progress={tri} />
      <RightMark at={p} toward={a} along={dp} o={1} s={24} />
      <RightMark at={r} toward={mm} along={dp} o={1} s={24} />
      {pOff && <Lbl p={add(p, pOff)} text="P" />}
      <Lbl p={add(r, [-32, 36])} text="R" />
      <Letters m={m} o={{ A: 1, B: 1, C: 1, D: 0.6, M: 1, Dp: 1 }} />
      {children}
    </Stage>
  );
};

const Sol2b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const dp = m(DP);
  const a = m(A);
  const low = ease(f, at(scene, 0, 0.25), 10);
  const top = ease(f, at(scene, 0, 0.5), 10);
  const aOn = ease(f, at(scene, 1, 0.55), 10);
  const aPurple = ease(f, at(scene, 2, 0.45), 10);
  const u = ease(f, at(scene, 3, 0.2), 46);
  const copy = simTri(u).map(m);
  return (
    <>
      <Sol2Fig m={m}>
        <AngArc c={dp} r={74} a1={180} a2={216.87} color={ORG} o={low} />
        <AngArc c={dp} r={92} a1={126.87} a2={180} color={VIO} o={top} />
        <AngArc c={a} r={80} a1={36.87} a2={90} color={aPurple > 0 ? VIO : C.muted} o={aOn} />
        <Ring p={a} color={VIO} o={pulse(f, at(scene, 2, 0.5), at(scene, 2, 0.8)) * 0.8} r={46} />
        {u > 0 && u < 1 && <Poly pts={copy} color={VIO} width={8} fill={VIO} fillOpacity={0.3} />}
        <Lbl p={add(m([4, 3]), [26, 60])} text="10" color={GREEN} o={ease(f, at(scene, 4, 0.55), 8)} />
        <Lbl p={add(m([6.5, 8]), [48, -8])} text="5" color={VIO} o={ease(f, at(scene, 4, 0.8), 8)} />
      </Sol2Fig>
      <Eq y={170} start={at(scene, 0, 0.6)} tex={`${cl(ORG, '\\text{lower}')} + ${cl(VIO, '\\text{top}')} = 90^\\circ`} size={54} />
      <Eq y={290} start={at(scene, 1, 0.6)} tex={`\\angle A + ${cl(ORG, '\\text{lower}')} = 90^\\circ`} size={54} />
      <Eq y={410} start={at(scene, 2, 0.5)} tex={`\\angle A = ${cl(VIO, '\\text{top}')}`} size={58} />
      <Say y={540} start={at(scene, 3, 0.7)} color={VIO} size={54}>
        Same shape!
      </Say>
      <Eq y={650} start={at(scene, 4, 0.8)} tex={'10 \\div 5 = 2 \\;\\Rightarrow\\; \\text{doubled}'} size={54} />
    </>
  );
};

const Sol2c: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const [a, dp, mm] = [A, DP, M].map(m);
  const p = m(P6);
  const r = m(R6);
  const l1 = ease(f, at(scene, 1, 0.1), 10);
  const l3 = ease(f, at(scene, 3, 0), 10);
  return (
    <>
      <Sol2Fig m={m} pOff={null}>
        {/* small triangle legs */}
        <Lbl p={add(mid(r, dp), [0, -44])} text="x" color={ORG} o={ease(f, at(scene, 0, 0.25), 8)} />
        <Lbl p={add(mid(r, mm), [-34, 0])} text="y" color={VIO} o={ease(f, at(scene, 0, 0.35), 8)} />
        {/* big triangle legs */}
        <Dim a={p} b={dp} off={[0, 56]} label="2y" color={VIO} o={ease(f, at(scene, 0, 0.6), 8)} labelOff={[0, 44]} />
        <Dim a={a} b={p} off={[-52, 0]} label="2x" color={ORG} o={ease(f, at(scene, 0, 0.8), 8)} labelOff={[-48, 0]} />
        {/* along the flat line: P to R is 5 */}
        <Dim a={p} b={r} off={[0, -34]} label="5" color={C.ink} o={ease(f, at(scene, 1, 0.25), 8) * (1 - l3)} labelOff={[0, -40]} />
        <Dim a={p} b={m(D)} off={[-52, 0]} label="y" color={VIO} o={ease(f, at(scene, 1, 0.65), 8) * (1 - l3)} labelOff={[-48, 0]} />
      </Sol2Fig>
      <Eq y={170} start={at(scene, 0, 0.35)} end={at(scene, 1, 0.05)} tex={`D'R = ${X},\\quad RM = ${Y}`} size={56} />
      <Eq y={290} start={at(scene, 0, 0.65)} end={at(scene, 1, 0.05)} tex={`PD' = 2${Y},\\quad AP = 2${X}`} size={56} />
      <Eq y={170} start={at(scene, 1, 0.3)} end={at(scene, 3, 0)} tex={`2${Y} = 5 + ${X}`} />
      <Eq y={290} start={at(scene, 1, 0.7)} end={at(scene, 3, 0)} tex={`2${X} + ${Y} = 10`} />
      <Eq y={410} start={at(scene, 2, 0.5)} end={at(scene, 3, 0)} tex={`${Y} = 10 - 2${X}`} />
      <Say y={510} start={at(scene, 2, 0.45)} end={at(scene, 3, 0)} color={VIO} size={46}>
        swap it into the first row
      </Say>
      <Eq y={170} start={at(scene, 3, 0.1)} tex={`2(10 - 2${X}) = 5 + ${X}`} size={54} />
      <Eq y={265} start={at(scene, 3, 0.35)} tex={`20 - 4${X} = 5 + ${X}`} size={54} />
      <Eq y={360} start={at(scene, 3, 0.6)} tex={`5${X} = 15`} size={54} />
      <Eq y={455} start={at(scene, 3, 0.8)} tex={`${X} = 3,\\quad ${Y} = 4`} size={54} />
      <Eq y={580} start={at(scene, 4, 0.55)} tex={`\\text{height} = 2${X} = ${cl(C.green, '6')}`} size={58} />
      <SmallAnswer x={1450} y={566} text="Choice B = 6" start={at(scene, 4, 0.9)} />
      <Card y={700} start={at(scene, 5, 0.55)} border={GREEN} w={940}>
        <div style={{ fontSize: 40, fontWeight: 800 }}>Right angle? Look for similar triangles.</div>
      </Card>
    </>
  );
};

const TrapCard: React.FC<{ y: number; start: number; letter: string; children: React.ReactNode }> = ({ y, start, letter, children }) => (
  <Card y={y} start={start} border={RED} w={910}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
      <div style={{ fontSize: 80, fontWeight: 900, color: RED, lineHeight: 1 }}>✗</div>
      <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.25 }}>
        <span style={{ color: C.muted }}>{letter}</span> {children}
      </div>
    </div>
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const dp = m(DP);
  const fade = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
  const diagEnd = (p: number): Pt => m([7.4 * p, 7.4 * p]);
  const q7 = m([7.071, 7.071]);
  const t6 = ease(f, at(scene, 6, 0), 10);
  return (
    <>
      <Say y={110} x={PX} start={0} color={RED} size={54}>
        Common traps
      </Say>
      <TrapCard y={190} start={at(scene, 0, 0.1)} letter="A">
        <Tex tex="5" size={46} /> = <Tex tex="MD'" size={44} />, real but slanted
      </TrapCard>
      <TrapCard y={330} start={at(scene, 1, 0.1)} letter="E">
        <Tex tex="10" size={46} /> = <Tex tex="AD'" size={44} />, slanted too
      </TrapCard>
      <TrapCard y={470} start={at(scene, 2, 0.1)} letter="D">
        <Tex tex="8" size={46} />: distance to <Tex tex="AD" size={44} />, not <Tex tex="AB" size={44} />
      </TrapCard>
      <TrapCard y={610} start={at(scene, 4, 0.1)} letter="C">
        <Tex tex="7" size={46} />: if <Tex tex="D'" size={44} /> sat on the diagonal
      </TrapCard>
      <Say y={640} start={at(scene, 3, 0.3)} end={at(scene, 4, 0)} color={C.muted} size={46}>
        The twin point is <Tex tex="\sqrt5" size={50} /> from M
      </Say>
      <Eq y={745} x={PX + 24} start={at(scene, 5, 0.3)} tex={'10 / \\sqrt{2} \\approx 7.07'} size={52} />
      <Stage>
        <Sheet m={m} t={1} ghost={1} />
        <Letters m={m} o={{ A: 1, B: 1, C: 1, D: 0.6, M: 1, Dp: 1 }} />
        <Lbl p={add(mid(m(A), m(B)), [0, 48])} text="10" />
        <Seg a={m(M)} b={dp} color={RED} w={12} o={fade(at(scene, 0, 0.1), at(scene, 1, 0))} />
        <Seg a={m(A)} b={dp} color={RED} w={12} o={fade(at(scene, 1, 0.1), at(scene, 2, 0))} />
        <Seg a={dp} b={m(P6)} color={RED} w={9} dash="14 12" o={fade(at(scene, 2, 0.1), at(scene, 3, 0))} />
        <Lbl p={add(m([1.4, 6]), [0, -40])} text="8" color={RED} o={fade(at(scene, 2, 0.4), at(scene, 3, 0))} />
        {/* twin point (6, 8) */}
        <g opacity={ease(f, at(scene, 3, 0.1), 10) * (1 - ease(f, at(scene, 4, 0), 10))}>
          <Dot p={m([6, 8])} color={C.muted} r={13} />
          <Seg a={m([6, 8])} b={m([6, 0])} color={RED} w={9} dash="14 12" />
          <Lbl p={add(m([6, 4]), [42, 0])} text="8" color={RED} />
        </g>
        {/* diagonal and the point 10 from A */}
        <Seg a={m(A)} b={diagEnd(1)} color={C.muted} w={7} dash="12 12" p={ease(f, at(scene, 4, 0.3), 24)} o={1 - t6} />
        <Dot p={q7} color={RED} r={13} o={ease(f, at(scene, 4, 0.75), 8)} />
        <Seg a={q7} b={m([7.071, 0])} color={RED} w={9} dash="14 12" p={ease(f, at(scene, 5, 0.35), 16)} />
        <Lbl p={add(m([7.071, 2]), [60, 0])} text="≈ 7" color={RED} o={ease(f, at(scene, 5, 0.6), 8)} />
        {/* its distance to M */}
        <CircleArc m={m} c={M} r={5} a1={180} a2={360} color={VIO} p={ease(f, at(scene, 6, 0.1), 24)} o={0.9} />
        <XMark at={q7} size={52} opacity={ease(f, at(scene, 6, 0.7), 8)} />
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MV;
  const s = 15;
  const t = ease(f, at(scene, 2, 0.45), 36);
  const o = (i: number, t0 = 0) => ease(f, at(scene, i, t0), 10);
  const Dv: Pt = [0, s];
  const Mv: Pt = [5, s];
  const dpv = foldD(Dv, A, Mv, t);
  return (
    <>
      <Stage>
        <Sheet m={m} s={s} dm={5} t={t} crease={ease(f, at(scene, 2, 0.15), 20)} ghost={0.8} />
        <Lbl p={add(m(A), [-40, 36])} text="A" o={o(0, 0.3)} />
        <Lbl p={add(m([s, 0]), [40, 36])} text="B" o={o(0, 0.3)} />
        <Lbl p={add(m([s, s]), [40, -34])} text="C" o={o(0, 0.3)} />
        <Lbl p={add(m(Dv), [-42, -36])} text="D" o={o(0, 0.3)} />
        <Lbl p={add(mid(m(A), m([s, 0])), [0, 48])} text="15" o={o(0, 0.55)} />
        <Dot p={m(Mv)} color={VIO} r={13} o={o(1, 0.15)} />
        <Lbl p={add(m(Mv), [14, -48])} text="M" o={o(1, 0.15)} />
        <Seg a={m(Dv)} b={m(Mv)} color={VIO} w={11} p={ease(f, at(scene, 1, 0.3), 12)} />
        <Lbl p={add(m([2.5, s]), [0, -44])} text="5" color={VIO} o={o(1, 0.4)} />
        {t > 0.95 && <Dot p={m(dpv)} color={VIO} r={16} />}
        <Lbl p={add(m(dpv), [48, -6])} text="?" color={VIO} size={60} o={ease(f, at(scene, 2, 0.8), 8)} />
      </Stage>
      <Pill x={PX} y={250} color={RED} style={fadeUp(f, at(scene, 1, 0.5))}>
        M is NOT the midpoint
      </Pill>
      <Card y={380} start={at(scene, 2, 0.1)}>
        <div style={{ fontSize: 50, fontWeight: 800 }}>
          How far is <Tex tex="D'" size={54} /> from <Tex tex="AB" size={54} />?
        </div>
      </Card>
    </>
  );
};

const VariantFig: React.FC<{ children?: React.ReactNode; grid?: number; hide?: boolean }> = ({ children, grid = 0 }) => {
  const m = MV;
  const s = 15;
  return (
    <Stage>
      <Sheet m={m} s={s} dm={5} t={1} ghost={1} />
      <Grid m={m} s={s} o={grid} />
      <Lbl p={add(m(A), [-40, 36])} text="A" />
      <Lbl p={add(m([s, 0]), [40, 36])} text="B" />
      <Lbl p={add(m([s, s]), [40, -34])} text="C" />
      <Lbl p={add(m([0, s]), [-42, -36])} text="D" o={0.6} />
      <Lbl p={add(m([5, s]), [14, -48])} text="M" />
      <Lbl p={add(mid(m(A), m([s, 0])), [0, 48])} text="15" />
      {children}
    </Stage>
  );
};

const VDP: Pt = [9, 12];

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MV;
  return (
    <>
      <VariantFig>
        <Dot p={m(VDP)} color={VIO} r={16} />
        <Lbl p={add(m(VDP), [48, -6])} text="?" color={VIO} size={60} />
      </VariantFig>
      <Text x={PX} y={130} w={900} size={52} weight={800} style={fadeUp(f, 6)}>
        Variant: how far is <Tex tex="D'" size={54} /> from <Tex tex="AB" size={54} />?
      </Text>
      <Countdown scene={scene} seconds={5} x={1400} y={470} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = MV;
  const dEnd = fadeTo(f, at(scene, 2, 0), 0, 10);
  const smallO = ease(f, at(scene, 3, 0.1), 14);
  const bigO = ease(f, at(scene, 3, 0.35), 14);
  const pP: Pt = [0, 12];
  const rR: Pt = [5, 12];
  const dpx = m(VDP);
  const panelEnd = at(scene, 4, 0);
  return (
    <>
      <VariantFig grid={ease(f, at(scene, 0, 0.3), 16) * 0.9}>
        <Seg a={m([0, 0])} b={dpx} color={C.muted} w={7} dash="14 12" o={ease(f, at(scene, 0, 0.5), 10) * 0.8} />
        <Seg a={m([5, 15])} b={dpx} color={C.muted} w={7} dash="14 12" o={ease(f, at(scene, 0, 0.5), 10) * 0.8} />
        {/* candidate (12, 9) */}
        <Arrow a={m(A)} b={m([12, 0])} color={GREEN} o={dEnd} p={ease(f, at(scene, 1, 0.12), 12)} label="12" off={[0, -34]} />
        <Arrow a={m([12, 0])} b={m([12, 9])} color={GREEN} o={dEnd} p={ease(f, at(scene, 1, 0.3), 12)} label="9" off={[-36, 0]} />
        <Arrow a={m([5, 15])} b={m([12, 15])} color={VIO} o={dEnd} p={ease(f, at(scene, 1, 0.55), 12)} label="7" off={[0, -34]} />
        <Arrow a={m([12, 15])} b={m([12, 9.3])} color={VIO} o={dEnd} p={ease(f, at(scene, 1, 0.7), 12)} label="6" off={[34, 0]} />
        <XMark at={m([12, 9])} size={50} opacity={ease(f, at(scene, 1, 0.88), 8) * dEnd} />
        {/* candidate (9, 12) */}
        <Arrow a={m(A)} b={m([9, 0])} color={GREEN} o={fadeTo(f, at(scene, 3, 0), 0, 8)} p={ease(f, at(scene, 2, 0.1), 12)} label="9" off={[0, -34]} />
        <Arrow a={m([9, 0])} b={m([9, 12])} color={GREEN} o={fadeTo(f, at(scene, 3, 0), 0, 8)} p={ease(f, at(scene, 2, 0.2), 14)} label="12" off={[-36, 0]} />
        <Arrow a={m([5, 15])} b={m([9, 15])} color={VIO} o={fadeTo(f, at(scene, 3, 0), 0, 8)} p={ease(f, at(scene, 2, 0.45), 12)} label="4" off={[0, -34]} />
        <Arrow a={m([9, 15])} b={m([9, 12.3])} color={VIO} o={fadeTo(f, at(scene, 3, 0), 0, 8)} p={ease(f, at(scene, 2, 0.6), 12)} label="3" off={[32, 0]} />
        <Dot p={dpx} color={GREEN} r={14} o={ease(f, at(scene, 2, 0.35), 8)} />
        {/* similar triangles */}
        <Poly pts={[m(VDP), m(rR), m([5, 15])]} color={VIO} width={7} fill={VIO} fillOpacity={0.22} progress={smallO} />
        <Poly pts={[m(A), m(pP), m(VDP)]} color={GREEN} width={7} fill={GREEN} fillOpacity={0.2} progress={bigO} />
        <Lbl p={add(mid(m(rR), m(VDP)), [0, 44])} text="4" color={VIO} o={ease(f, at(scene, 3, 0.2), 8)} />
        <Lbl p={add(mid(m(rR), m([5, 15])), [34, 0])} text="3" color={VIO} o={ease(f, at(scene, 3, 0.25), 8)} />
        <Lbl p={add(m([4.5, 6]), [40, 40])} text="×3" color="#0a7a52" size={64} o={ease(f, at(scene, 3, 0.55), 8)} />
        {/* height */}
        <Seg a={dpx} b={m([9, 0])} color={GREEN} w={12} o={ease(f, at(scene, 4, 0.5), 8)} />
        <Lbl p={add(m([9, 5]), [54, 0])} text="12" color={GREEN} size={64} o={ease(f, at(scene, 4, 0.6), 8)} />
      </VariantFig>
      <Eq y={170} start={at(scene, 0, 0.25)} end={panelEnd} tex={cl(GREEN, "AD' = 15")} size={54} />
      <Eq y={255} start={at(scene, 0, 0.55)} end={panelEnd} tex={cl(VIO, "MD' = 5")} size={54} />
      <Eq y={340} start={at(scene, 0, 0.85)} end={panelEnd} tex={'M = (5,\\,15)'} size={54} />
      <Card y={450} start={at(scene, 1, 0.05)} end={panelEnd} w={760}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>9–12–15 triangle</div>
        <Tx t="9^2 + 12^2 = 15^2" s={52} />
      </Card>
      <Eq y={650} start={at(scene, 1, 0.85)} end={at(scene, 2, 0.05)} tex={`7^2 + 6^2 = 85 \\ne 25`} size={54} />
      <Eq y={650} start={at(scene, 2, 0.75)} end={panelEnd} tex={`4^2 + 3^2 = 25 = 5^2\\;${cl(C.green, '\\checkmark')}`} size={54} />
      <Eq y={750} start={at(scene, 3, 0.55)} end={panelEnd} tex={`\\text{big} = 3 \\times \\text{small}`} size={52} />
      <Eq y={520} x={PX + 40} start={at(scene, 4, 0.55)} tex={'3 \\times 4 = 12'} size={62} />
      <Answer x={1400} y={300} value="12" start={at(scene, 4, 0.85)} chime={CHIME} />
      <Confetti x={1400} y={260} start={at(scene, 4, 0.85)} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M0;
  const a0 = at(scene, 0, 0);
  const t = f < a0 + 20 ? 1 - ease(f, a0, 16) : ease(f, a0 + 28, 70);
  const second = ease(f, at(scene, 1, 0.1), 16);
  const dpO = f > a0 + 100 ? 1 : 0;
  return (
    <>
      <Stage>
        <Sheet m={m} t={t} ghost={1} />
        <CircleArc m={m} c={A} r={10} a1={0} a2={90} color={GREEN} p={second} o={0.9} w={7} />
        <CircleArc m={m} c={M} r={5} a1={180} a2={360} color={VIO} p={second} o={0.9} w={7} />
        <Letters m={m} o={{ A: 1, B: 1, C: 1, D: 0.6, M: 1, Dp: dpO }} />
      </Stage>
      <Card y={200} start={at(scene, 0, 0.3)} end={at(scene, 2, 0)} border={VIO}>
        <div style={{ fontSize: 48, fontWeight: 800 }}>A fold is a mirror: lengths and angles stay</div>
      </Card>
      <Card y={430} start={at(scene, 1, 0.3)} end={at(scene, 2, 0)} border={GREEN}>
        <div style={{ fontSize: 48, fontWeight: 800 }}>Find the moved corner by its distances to the two ends of the fold</div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Try the fold yourself!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(
    <>
      How far is <Tex tex="D'" size={54} /> from <Tex tex="AB" size={54} />?
    </>,
    <FoldedBase />,
    ['5', '6', '7', '8', '10'],
  ),
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  sol2b: Sol2b,
  sol2c: Sol2c,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the fold, the question mark, never the answer.
const MT = mk(100, 590, 50);
export const Thumb: React.FC = () => {
  const dp = MT(DP);
  const d = MT(D);
  const st: Pt = [d[0] + 26, d[1] + 12];
  const en: Pt = [dp[0] - 26, dp[1] - 12];
  const ctrl: Pt = [(st[0] + en[0]) / 2 + 14, (st[1] + en[1]) / 2 - 46];
  const ang = Math.atan2(en[1] - ctrl[1], en[0] - ctrl[0]);
  const head = (a: number) => `${en[0] - 34 * Math.cos(ang + a)} ${en[1] - 34 * Math.sin(ang + a)}`;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Where', 'does it', 'land?']}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Sheet m={MT} t={1} ghost={1} />
        <path d={`M ${st[0]} ${st[1]} Q ${ctrl[0]} ${ctrl[1]} ${en[0]} ${en[1]}`} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" />
        <path d={`M ${head(0.55)} L ${en[0]} ${en[1]} L ${head(-0.55)}`} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <Seg a={dp} b={MT([DP[0], 0])} color={VIO} w={9} dash="14 11" />
        <Lbl p={add(MT([DP[0], 3]), [48, 0])} text="?" color={VIO} size={80} />
        <Dot p={dp} color={VIO} r={13} />
        <Letters m={MT} o={{ A: 1, M: 1, D: 0.6, Dp: 1 }} />
        <Lbl p={add(mid(MT(A), MT(B)), [0, 48])} text="10" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
