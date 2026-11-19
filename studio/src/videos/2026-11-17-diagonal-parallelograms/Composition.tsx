import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-17-diagonal-parallelograms';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry ----------
// Parallelogram ABCD from the bank figure; (u, v) are fractions along AB and AD. P = (t, t) on the diagonal AC.
type Q = (u: number, v: number) => Pt;
const mk = (ox: number, oy: number, s: number): Q => (u, v) => [ox + (u * 191.6 + v * 68.4) * s, oy - v * 164.2 * s];
const MAIN = mk(170, 710, 3.2);
const SMALL = mk(130, 650, 2.6);
const T0 = 3 / 7;
const AMBER = C.amber;
const PINK = '#e85d9a';
const PX = 1060; // right panel x

const rect = (q: Q, u0: number, u1: number, v0: number, v1: number): Pt[] => [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)];
const path = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
const WHOLE = (q: Q) => rect(q, 0, 1, 0, 1);
const cen = (q: Q, t: number) => ({
  A: q(t / 2, t / 2),
  C: q((1 + t) / 2, (1 + t) / 2),
  B: q((1 + t) / 2, t / 2),
  D: q(t / 2, (1 + t) / 2),
});

const pulse = (f: number, s: number, d = 24) => {
  const x = (f - s) / d;
  return x < 0 || x > 1 ? 0 : Math.sin(Math.PI * x);
};
const seen = (f: number, a: number, b = 1e9, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));
const sub = (p: number, a: number, b: number) => Math.max(0, Math.min(1, (p - a) / (b - a)));

// ---------- drawing helpers ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 56, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; progress?: number; opacity?: number; dashed?: boolean }> = ({ a, b, color, width = 8, progress = 1, opacity = 1, dashed }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dashed ? '14 12' : undefined} />
  );

const Poly: React.FC<{ pts: Pt[]; fill?: string; fillOp?: number; stroke?: string; width?: number; dashed?: boolean; opacity?: number }> = ({ pts, fill, fillOp = 0.25, stroke, width = 7, dashed, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      {fill && <path d={path(pts)} fill={fill} opacity={fillOp} />}
      {stroke && <path d={path(pts)} fill="none" stroke={stroke} strokeWidth={width} strokeLinejoin="round" strokeDasharray={dashed ? '16 12' : undefined} />}
    </g>
  );

/** Brace: ticks from a and b out by `off`, joined by a line (used for "3 tiles", "4 tiles" and the like). */
const Brk: React.FC<{ a: Pt; b: Pt; off: Pt; color: string; opacity?: number; width?: number }> = ({ a, b, off, color, opacity = 1, width = 6 }) =>
  opacity <= 0 ? null : (
    <path d={`M ${a[0]} ${a[1]} L ${a[0] + off[0]} ${a[1] + off[1]} L ${b[0] + off[0]} ${b[1] + off[1]} L ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />
  );

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; opacity?: number; width?: number }> = ({ a, b, color, opacity = 1, width = 9 }) => {
  if (opacity <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hd = (s: number) => [b[0] - 32 * Math.cos(ang + s), b[1] - 32 * Math.sin(ang + s)].join(' ');
  return (
    <g stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={opacity}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${hd(0.5)} L ${b[0]} ${b[1]} L ${hd(-0.5)}`} />
    </g>
  );
};

/** Tile grid lines. `V` lines u = k/N (k in ks) over v in [v0, v1]; `H` lines v = k/N over u in [u0, u1]. */
const GridV: React.FC<{ q: Q; n: number; ks: number[]; v0: number; v1: number; opacity?: number; color?: string }> = ({ q, n, ks, v0, v1, opacity = 1, color = C.ink }) =>
  opacity <= 0 ? null : (
    <g stroke={color} strokeWidth={3} opacity={0.4 * opacity}>
      {ks.map((k) => {
        const a = q(k / n, v0);
        const b = q(k / n, v1);
        return <line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
      })}
    </g>
  );
const GridH: React.FC<{ q: Q; n: number; ks: number[]; u0: number; u1: number; opacity?: number; color?: string }> = ({ q, n, ks, u0, u1, opacity = 1, color = C.ink }) =>
  opacity <= 0 ? null : (
    <g stroke={color} strokeWidth={3} opacity={0.4 * opacity}>
      {ks.map((k) => {
        const a = q(u0, k / n);
        const b = q(u1, k / n);
        return <line key={k} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
      })}
    </g>
  );

type FigP = { q: Q; t?: number; fa?: number; fc?: number; fs?: number; cuts?: number; diag?: number; diagW?: number; pDot?: number; letters?: number; pLab?: number; sw?: number; ls?: number; cutColor?: string; cutW?: number };

/** The figure: white parallelogram, tinted pieces, cuts through P, diagonal AC, letters A B C D P. */
const FigG: React.FC<FigP> = ({ q, t = T0, fa = 0, fc = 0, fs = 0, cuts = 1, diag = 1, diagW = 4, pDot = 1, letters = 1, pLab = 1, sw = 1, ls = 54, cutColor = C.muted, cutW = 4 }) => {
  const A = q(0, 0);
  const B = q(1, 0);
  const Cc = q(1, 1);
  const D = q(0, 1);
  const P = q(t, t);
  return (
    <g>
      <path d={path(WHOLE(q))} fill={C.card} />
      <path d={path(rect(q, 0, t, 0, t))} fill={C.primary} opacity={0.25 * fa} />
      <path d={path(rect(q, t, 1, t, 1))} fill={C.violet} opacity={0.25 * fc} />
      <path d={path(rect(q, t, 1, 0, t))} fill={AMBER} opacity={0.25 * fs} />
      <path d={path(rect(q, 0, t, t, 1))} fill={AMBER} opacity={0.25 * fs} />
      <Seg a={q(t, 0)} b={q(t, 1)} color={cutColor} width={cutW * sw} opacity={cuts} />
      <Seg a={q(0, t)} b={q(1, t)} color={cutColor} width={cutW * sw} opacity={cuts} />
      <Seg a={A} b={Cc} color={C.ink} width={diagW * sw} opacity={diag} />
      <path d={path(WHOLE(q))} fill="none" stroke={C.ink} strokeWidth={6 * sw} strokeLinejoin="round" />
      <circle cx={P[0]} cy={P[1]} r={11 * sw} fill={C.ink} opacity={pDot} />
      <Label p={[A[0] - 48, A[1] + 38]} text="A" size={ls} opacity={letters} />
      <Label p={[B[0] + 48, B[1] + 38]} text="B" size={ls} opacity={letters} />
      <Label p={[Cc[0] + 42, Cc[1] - 30]} text="C" size={ls} opacity={letters} />
      <Label p={[D[0] - 46, D[1] - 16]} text="D" size={ls} opacity={letters} />
      <Label p={[P[0] - 30, P[1] - 34]} text="P" size={ls} opacity={letters * pLab} />
    </g>
  );
};

// ---------- html helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; end?: number }> = ({ y, tex, start, x = PX, size = 56, color = C.ink, end = 1e9 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 8)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Two-part equation: the second part fades in later (the reveal after a pause). */
const EqSplit: React.FC<{ y: number; a: string; b: string; startA: number; startB: number; x?: number; size?: number; end?: number }> = ({ y, a, b, startA, startB, x = PX, size = 56, end = 1e9 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, startA);
  const s2 = fadeUp(f, startB);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 18, opacity: (s.opacity as number) * (1 - ease(f, end, 8)), transform: s.transform }}>
      <Tex tex={a} size={size} />
      <div style={{ opacity: s2.opacity as number, transform: s2.transform }}>
        <Tex tex={b} size={size + 6} color={C.green} />
      </div>
    </div>
  );
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, size = 48, color = C.ink, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', opacity, textShadow: `0 0 8px ${C.bg}, 0 0 8px ${C.bg}` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const Tag: React.FC<{ x: number; y: number; color: string; start: number; children: React.ReactNode; size?: number; opacity?: number; end?: number }> = ({ x, y, color, start, children, size = 44, opacity = 1, end = 1e9 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity * (1 - ease(f, end, 8)) }}>
      {children}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; end?: number; children: React.ReactNode }> = ({ x, y, w = 800, size = 50, color = C.ink, start, end = 1e9, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 8)) }}>
      {children}
    </Text>
  );
};

const CHOICES = ['25', '37', '49', '50', '64'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: (i: number) => number; good?: number }> = ({ x, y, start, hl = () => 0, good = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CHOICES.map((c, i) => {
        const g = i === 2 ? good : 0;
        const b = hl(i);
        return (
          <div
            key={c}
            style={{
              ...fadeUp(f, start(i), 10),
              background: g > 0.05 ? 'rgba(33,196,93,0.2)' : C.card,
              border: `4px solid ${g > 0.05 ? C.green : b > 0.05 ? C.violet : 'transparent'}`,
              transform: `scale(${1 + 0.08 * b})`,
              borderRadius: 18,
              padding: '6px 22px',
              fontSize: 48,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span style={{ color: C.muted, fontSize: 32 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const TrapCard: React.FC<{ letter: string; tex: string; start: number; end: number; x?: number; y?: number; bad?: boolean }> = ({ letter, tex, start, end, x = 820, y = 150, bad = true }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, background: C.card, borderRadius: 26, padding: '8px 30px 8px 12px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', border: `4px solid ${C.red}`, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, end, 8)) }}>
      <div style={{ background: C.red, color: '#fff', borderRadius: 18, width: 74, height: 74, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <Tex tex={tex} size={58} />
      {bad && <span style={{ color: C.red, fontSize: 64, fontWeight: 900 }}>✗</span>}
    </div>
  );
};

const Bad: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = 1e9 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, color: C.red, fontSize: 64, fontWeight: 900, opacity: ease(f, start, 8) * (1 - ease(f, end, 8)) }}>✗</div>;
};

// ---------- shared pieces of figure state ----------
const PieceLabels: React.FC<{ q: Q; t?: number; a?: string; c?: string; b?: string; d?: string; oa?: number; oc?: number; ob?: number; od?: number; size?: number; ca?: string; cc?: string }> = ({ q, t = T0, a, c, b, d, oa = 1, oc = 1, ob = 1, od = 1, size = 60, ca = C.ink, cc = C.ink }) => {
  const m = cen(q, t);
  return (
    <>
      {a && <Label p={m.A} text={a} size={size} opacity={oa} color={ca} />}
      {c && <Label p={m.C} text={c} size={size} opacity={oc} color={cc} />}
      {b && <Label p={m.B} text={b} size={size} opacity={ob} color={C.ink} />}
      {d && <Label p={m.D} text={d} size={size} opacity={od} color={C.ink} />}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const t = interpolate(f, [0.1 * L, 0.32 * L, 0.6 * L, 0.88 * L], [T0, 0.25, 0.7, T0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const hB = 1500 * t * (1 - t);
  const base = 640;
  const eqOn = ease(f, 0.15 * L, 12);
  return (
    <>
      <Stage>
        <FigG q={MAIN} t={t} fs={1} />
      </Stage>
      <div style={{ position: 'absolute', left: 1230, top: base - 450, opacity: eqOn }}>
        <svg width={520} height={560} viewBox="0 0 520 560">
          <rect x={20} y={450 - hB} width={150} height={hB} rx={10} fill={AMBER} opacity={0.35} stroke={AMBER} strokeWidth={5} />
          <rect x={350} y={450 - hB} width={150} height={hB} rx={10} fill={AMBER} opacity={0.35} stroke={AMBER} strokeWidth={5} />
          <text x={260} y={450 - hB / 2} fontFamily={NUNITO} fontWeight={900} fontSize={110} fill={C.ink} textAnchor="middle" dominantBaseline="middle">=</text>
          <text x={95} y={505} fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={C.ink} textAnchor="middle">B piece</text>
          <text x={425} y={505} fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={C.ink} textAnchor="middle">D piece</text>
        </svg>
      </div>
    </>
  );
};

const PROMPT = 'Point P is on diagonal AC of parallelogram ABCD. Two lines through P, parallel to the sides, cut ABCD into four parallelograms. The ones at corners A and C have areas 9 and 16. What is the area of ABCD?';

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, x = 0) => at(scene, i, x);
  const diagPulse = pulse(f, n(0, 0.55), 40);
  const cutPulse = pulse(f, n(1, 0.1), 70);
  const fills = ease(f, n(2, 0.2), 14);
  const wholePulse = pulse(f, n(3, 0.4), 50);
  const m = cen(SMALL, T0);
  return (
    <>
      <Stage>
        <FigG q={SMALL} fa={fills} fc={fills} diagW={4 + 8 * diagPulse} cutColor={cutPulse > 0.02 ? C.violet : C.muted} cutW={4 + 8 * cutPulse} />
        <circle cx={SMALL(T0, T0)[0]} cy={SMALL(T0, T0)[1]} r={11 + 14 * diagPulse} fill={C.primary} opacity={diagPulse} />
        <Label p={m.A} text="9" size={64} color={C.primary} opacity={ease(f, n(2, 0.15), 10)} />
        <Label p={m.C} text="16" size={64} color={C.violet} opacity={ease(f, n(2, 0.6), 10)} />
        <path d={path(WHOLE(SMALL))} fill="none" stroke={C.green} strokeWidth={14} opacity={wholePulse} strokeLinejoin="round" />
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 150, width: 960, ...fadeUp(f, n(0, 0.02)) }}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'relative', display: 'inline-block', fontSize: 38 }}>AMC 8-style</Pill>
        <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.3, marginTop: 18 }}>{PROMPT}</div>
      </div>
      <Tag x={900} y={650} color={C.green} start={n(3, 0.35)} size={46}>whole area = ?</Tag>
      <ChoiceRow x={900} y={735} start={() => n(0, 0.6)} hl={(i) => pulse(f, n(4, 0.15 + 0.16 * i), 36)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, x = 0) => at(scene, i, x);
  const p1 = pulse(f, n(1, 0.2), 40);
  const p2 = pulse(f, n(1, 0.62), 40);
  const m = cen(SMALL, T0);
  return (
    <>
      <Stage>
        <FigG q={SMALL} fa={1} fc={1} />
        <Label p={m.A} text="9" size={64 + 24 * p1} color={C.primary} />
        <Label p={m.C} text="16" size={64 + 24 * p2} color={C.violet} />
        <Label p={m.B} text="?" size={64} color={AMBER} opacity={ease(f, n(2, 0.15), 10)} />
        <Label p={m.D} text="?" size={64} color={AMBER} opacity={ease(f, n(2, 0.15), 10)} />
      </Stage>
      <Eq x={900} y={300} start={n(2, 0.5)} size={68} tex="9 + 16 + {?} + {?} = \text{whole}" />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = cen(SMALL, T0);
  return (
    <>
      <Stage>
        <FigG q={SMALL} fa={1} fc={1} fs={1} />
        <Label p={m.A} text="9" size={64} color={C.primary} />
        <Label p={m.C} text="16" size={64} color={C.violet} />
        <Label p={m.B} text="?" size={64} color={AMBER} />
        <Label p={m.D} text="?" size={64} color={AMBER} />
      </Stage>
      <Text x={900} y={290} w={460} size={54} weight={900} style={fadeUp(f, 6)}>
        whole area = ?
      </Text>
      <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
      <ChoiceRow x={900} y={735} start={() => 0} />
    </>
  );
};

// ----- Solution 1 -----
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, x = 0) => at(scene, i, x);
  const r1 = 1 - (1 - T0) * ease(f, n(1, 0.08), 100);
  const g1 = ease(f, n(0, 0.55), 14);
  const r2 = 1 - (1 - 4 / 7) * ease(f, n(2, 0.08), 100);
  const g2 = ease(f, n(2, 0.0), 10);
  const land1 = pulse(f, n(1, 0.78), 30);
  const land2 = pulse(f, n(2, 0.62), 30);
  const m = cen(MAIN, T0);
  const d1 = MAIN(r1, r1);
  const d2 = MAIN(1 - r2, 1 - r2);
  return (
    <>
      <Stage>
        <FigG q={MAIN} cuts={0.45} fa={ease(f, n(1, 0.78), 10) * 0.9} fc={ease(f, n(2, 0.62), 10) * 0.9} diag={0.7} />
        <Poly pts={rect(MAIN, 0, r1, 0, r1)} stroke={C.primary} dashed width={9} opacity={g1} />
        <circle cx={d1[0]} cy={d1[1]} r={17} fill={C.primary} opacity={g1 * (f < n(1, 0) ? 0 : 1)} />
        <Poly pts={rect(MAIN, 1 - r2, 1, 1 - r2, 1)} stroke={C.violet} dashed width={9} opacity={g2} />
        <circle cx={d2[0]} cy={d2[1]} r={17} fill={C.violet} opacity={g2 * (f < n(2, 0) ? 0 : 1)} />
        <Poly pts={rect(MAIN, 0, T0, 0, T0)} fill={C.primary} fillOp={0.5 * land1} />
        <Poly pts={rect(MAIN, T0, 1, T0, 1)} fill={C.violet} fillOp={0.5 * land2} />
        <Label p={m.A} text="9" size={72} color={C.primary} opacity={ease(f, n(1, 0.8), 8)} />
        <Label p={m.C} text="16" size={72} color={C.violet} opacity={ease(f, n(2, 0.65), 8)} />
      </Stage>
      <Tag x={PX + 20} y={320} color={C.primary} start={n(1, 0.78)} size={46}>copy of ABCD</Tag>
      <Tag x={PX + 20} y={420} color={C.violet} start={n(2, 0.62)} size={46}>copy of ABCD</Tag>
    </>
  );
};

const Tiles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, x = 0) => at(scene, i, x);
  const q = MAIN;
  const mini = mk(1070, 500, 0.55);
  const big = mk(1340, 530, 1.65);
  const demoOut = 1 - ease(f, n(3, 0), 12);
  const m = cen(q, T0);
  const o1 = ease(f, n(1, 0.2), 14); // nine piece grid
  const o2 = ease(f, n(2, 0.15), 14); // sixteen piece grid
  const o4 = ease(f, n(4, 0.15), 14); // vertical lines through the B piece
  const o5 = ease(f, n(5, 0.1), 14); // horizontal lines through the D piece
  const ok = ease(f, n(7, 0.8), 8);
  const pick = ease(f, n(7, 0.74), 10);
  const brOff: Pt = [0, 34];
  const lOff: Pt = [-34, 0];
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const A = q(0, 0);
  const E = q(T0, 0);
  const Bc = q(1, 0);
  const H = q(0, T0);
  const D = q(0, 1);
  return (
    <>
      <Stage>
        <FigG q={q} cuts={0.5} fa={1} fc={1} fs={1} diag={0.6} />
        {/* tiles */}
        <GridV q={q} n={7} ks={[1, 2]} v0={0} v1={3 / 7} opacity={o1} />
        <GridH q={q} n={7} ks={[1, 2]} u0={0} u1={3 / 7} opacity={o1} />
        <GridV q={q} n={7} ks={[4, 5, 6]} v0={3 / 7} v1={1} opacity={o2} />
        <GridH q={q} n={7} ks={[4, 5, 6]} u0={3 / 7} u1={1} opacity={o2} />
        <GridV q={q} n={7} ks={[4, 5, 6]} v0={0} v1={3 / 7} opacity={o4} />
        <GridH q={q} n={7} ks={[4, 5, 6]} u0={0} u1={3 / 7} opacity={o5} />
        <Poly pts={WHOLE(q)} stroke={C.green} width={14} opacity={pulse(f, n(7, 0.05), 40) * 0.8} />
        <Poly pts={rect(q, T0, 1, 0, T0)} stroke={C.violet} width={10} opacity={pulse(f, n(4, 0.5), 50) * 0.9} />
        <Arrow a={q(5.5 / 7, 3 / 7 + 0.17)} b={q(5.5 / 7, 3 / 7 - 0.17)} color={C.violet} opacity={ease(f, n(4, 0.55), 10) * (1 - ease(f, n(5, 0), 10))} />
        {/* labels */}
        <Label p={m.A} text="9" size={64} color={C.primary} opacity={1 - ease(f, n(1, 0.95), 6) * 0} />
        <Label p={m.C} text="16" size={64} color={C.violet} opacity={ease(f, n(2, 0.15), 8) > 0 ? 1 : 1} />
        <Label p={m.B} text="?" size={64} color={AMBER} opacity={1 - ease(f, n(6, 0.1), 6)} />
        <Label p={m.D} text="?" size={64} color={AMBER} opacity={1 - ease(f, n(6, 0.1), 6)} />
        <Label p={m.B} text="3 × 4 = 12" size={46} color={C.ink} opacity={ease(f, n(6, 0.45), 8)} />
        <Label p={m.D} text="3 × 4 = 12" size={46} color={C.ink} opacity={ease(f, n(6, 0.6), 8)} />
        {/* braces along AB */}
        <Brk a={A} b={E} off={brOff} color={C.primary} opacity={ease(f, n(3, 0.15), 10)} />
        <Label p={[(A[0] + E[0]) / 2, A[1] + 90]} text="3" size={56} color={C.primary} opacity={ease(f, n(3, 0.15), 10)} />
        <Brk a={E} b={Bc} off={brOff} color={C.violet} opacity={ease(f, n(3, 0.55), 10)} />
        <Label p={[(E[0] + Bc[0]) / 2, A[1] + 90]} text="4" size={56} color={C.violet} opacity={ease(f, n(3, 0.55), 10)} />
        {/* braces along AD */}
        <Brk a={A} b={H} off={lOff} color={C.primary} opacity={ease(f, n(5, 0.1), 10)} />
        <Label p={[mid(A, H)[0] - 72, mid(A, H)[1]]} text="3" size={56} color={C.primary} opacity={ease(f, n(5, 0.1), 10)} />
        <Brk a={H} b={D} off={lOff} color={C.violet} opacity={ease(f, n(5, 0.35), 10)} />
        <Label p={[mid(H, D)[0] - 72, mid(H, D)[1]]} text="4" size={56} color={C.violet} opacity={ease(f, n(5, 0.35), 10)} />
        {/* the side demo (right) */}
        <g opacity={demoOut}>
          <Poly pts={WHOLE(mini)} stroke={C.green} width={6} fill={C.green} fillOp={0.15} opacity={ease(f, n(0, 0.12), 12)} />
          <g opacity={ease(f, n(0, 0.4), 12)}>
            <Poly pts={WHOLE(big)} stroke={C.green} width={7} fill={C.green} fillOp={0.1} />
            <GridV q={big} n={3} ks={[1, 2]} v0={0} v1={1} opacity={1.4} />
            <GridH q={big} n={3} ks={[1, 2]} u0={0} u1={1} opacity={1.4} />
          </g>
        </g>
      </Stage>
      <Tag x={PX - 20} y={590} color={C.green} start={n(0, 0.55)} size={44} end={n(3, 0)}>sides × 3, so 3 × 3 = 9 copies</Tag>
      <Tag x={PX - 20} y={668} color={C.primary} start={n(1, 0.45)} size={44} end={n(3, 0)}>9 tiles = area 9, so 1 tile = 1</Tag>
      <Tag x={PX - 20} y={746} color={C.violet} start={n(2, 0.3)} size={40} end={n(3, 0)}>4 × 4 = 16</Tag>
      <Tag x={PX + 270} y={746} color={C.violet} start={n(2, 0.5)} size={40} end={n(3, 0)}>each = 1</Tag>
      <Tag x={PX + 500} y={746} color={C.violet} start={n(2, 0.7)} size={40} end={n(3, 0)}>same tile</Tag>
      <Tag x={PX + 40} y={250} color={C.violet} start={n(5, 0.62)} size={64} end={n(7, 0)}>7 × 7</Tag>
      <EqSplit x={1020} y={260} a="7 \times 7 = 9 + 16 + 12 + 12" b="= 49" startA={n(7, 0.08)} startB={n(7, 0.6)} size={48} />
      <div style={{ opacity: pick }}>
        <ChoiceRow x={1020} y={400} start={() => n(7, 0.7)} good={ok} />
      </div>
      <Confetti x={1560} y={650} start={n(7, 0.86)} seed={11} />
      <Answer x={1560} y={650} value="49" start={n(7, 0.86)} chime={CHIME} />
    </>
  );
};

// ----- Solution 2 -----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, x = 0) => at(scene, i, x);
  const q = MAIN;
  const A = q(0, 0);
  const Cc = q(1, 1);
  const t = T0;
  const m = cen(q, t);
  const lower = ease(f, n(1, 0.1), 14);
  const upper = ease(f, n(1, 0.45), 14);
  const h2 = ease(f, n(2, 0.15), 10);
  const cen4 = (a: number, b: number): Pt => q(a, b);
  const barH = 150;
  const eqOn = ease(f, n(3, 0.6), 10);
  return (
    <>
      <Stage>
        <FigG q={q} cuts={0.5} diag={1} diagW={4} letters={1} />
        <Seg a={A} b={Cc} color={C.ink} width={12} progress={ease(f, n(0, 0.25), 24)} />
        <Poly pts={[q(0, 0), q(1, 0), q(1, 1)]} fill={C.blue} fillOp={0.25 * lower} />
        <Poly pts={[q(0, 0), q(1, 1), q(0, 1)]} fill={PINK} fillOp={0.25 * upper} />
        <Poly pts={rect(q, 0, t, 0, t)} stroke={C.ink} width={3} dashed opacity={0.5 * lower} />
        <Poly pts={rect(q, t, 1, t, 1)} stroke={C.ink} width={3} dashed opacity={0.5 * lower} />
        <Label p={m.A} text="9" size={64} color={C.primary} opacity={ease(f, n(1, 0.0), 6) * (1 - h2)} />
        <Label p={m.C} text="16" size={64} color={C.violet} opacity={ease(f, n(1, 0.0), 6) * (1 - h2)} />
        <Label p={m.B} text="?" size={64} color={AMBER} opacity={1 - h2} />
        <Label p={m.D} text="?" size={64} color={AMBER} opacity={1 - h2} />
        <Label p={[m.B[0] + 0, m.B[1]]} text="B piece" size={46} color={C.ink} opacity={ease(f, n(2, 0.55), 8)} />
        <Label p={[m.D[0], m.D[1]]} text="D piece" size={46} color={C.ink} opacity={ease(f, n(2, 0.85), 8)} />
        <g opacity={eqOn}>
          <rect x={1620} y={780 - barH} width={80} height={barH} rx={8} fill={AMBER} opacity={0.4} stroke={AMBER} strokeWidth={4} />
          <rect x={1780} y={780 - barH} width={80} height={barH} rx={8} fill={AMBER} opacity={0.4} stroke={AMBER} strokeWidth={4} />
          <text x={1740} y={780 - barH / 2} fontFamily={NUNITO} fontWeight={900} fontSize={80} fill={C.ink} textAnchor="middle" dominantBaseline="middle">=</text>
        </g>
      </Stage>
      <TexAt x={cen4((0 + t + t) / 3, t / 3)[0] + 34} y={cen4((0 + t + t) / 3, t / 3)[1] + 22} tex="\tfrac12\cdot 9" size={46} color={C.blue} opacity={ease(f, n(2, 0.1), 8)} />
      <TexAt x={cen4((2 + t) / 3, (2 * t + 1) / 3)[0]} y={cen4((2 + t) / 3, (2 * t + 1) / 3)[1]} tex="\tfrac12\cdot 16" size={46} color={C.blue} opacity={ease(f, n(2, 0.28), 8)} />
      <TexAt x={cen4(t / 3, (2 * t) / 3)[0] - 26} y={cen4(t / 3, (2 * t) / 3)[1] - 22} tex="\tfrac12\cdot 9" size={46} color={PINK} opacity={ease(f, n(2, 0.62), 8)} />
      <TexAt x={cen4((2 * t + 1) / 3, (2 + t) / 3)[0]} y={cen4((2 * t + 1) / 3, (2 + t) / 3)[1]} tex="\tfrac12\cdot 16" size={46} color={PINK} opacity={ease(f, n(2, 0.75), 8)} />
      <Tag x={PX + 40} y={190} color={C.blue} start={n(1, 0.1)} size={42}>bottom triangle</Tag>
      <Tag x={PX + 40} y={270} color={PINK} start={n(1, 0.45)} size={42}>top triangle</Tag>
      <Eq y={380} start={n(2, 0.25)} size={50} tex="\text{bottom} = \tfrac12\cdot 9 + \tfrac12\cdot 16 + B" />
      <Eq y={480} start={n(2, 0.7)} size={50} tex="\text{top} = \tfrac12\cdot 9 + \tfrac12\cdot 16 + D" />
      <Tag x={PX + 40} y={590} color={C.ink} start={n(3, 0.12)} size={42}>bottom = top</Tag>
      <Eq y={690} start={n(3, 0.5)} size={70} color={C.green} tex="B = D" />
    </>
  );
};

const Products: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, x = 0) => at(scene, i, x);
  const q = MAIN;
  const t = T0;
  const m = cen(q, t);
  const A = q(0, 0);
  const E = q(t, 0);
  const Bc = q(1, 0);
  const H = q(0, t);
  const D = q(0, 1);
  const lx = 100;
  const w = ease(f, n(0, 0.25), 12);
  const hh = ease(f, n(0, 0.55), 12);
  const rows = (i: number) => 270 + 85 * i;
  const sidesNow = ease(f, n(4, 0.35), 8);
  return (
    <>
      <Stage>
        <FigG q={q} cuts={0.6} fa={1} fc={1} fs={1} diag={0.6} />
        <Label p={m.A} text="9" size={64} color={C.primary} />
        <Label p={m.C} text="16" size={64} color={C.violet} />
        <Label p={m.B} text="B" size={64} color={C.ink} opacity={(1 - sidesNow) * ease(f, n(2, 0.1), 8) + (1 - ease(f, n(2, 0.1), 8)) * 0} />
        <Label p={m.D} text="D" size={64} color={C.ink} opacity={(1 - sidesNow) * ease(f, n(2, 0.1), 8)} />
        <Label p={m.B} text="?" size={64} color={AMBER} opacity={(1 - ease(f, n(2, 0.1), 8))} />
        <Label p={m.D} text="?" size={64} color={AMBER} opacity={(1 - ease(f, n(2, 0.1), 8))} />
        <Label p={m.B} text="12" size={64} color={C.ink} opacity={sidesNow} />
        <Label p={m.D} text="12" size={64} color={C.ink} opacity={sidesNow} />
        {/* widths along AB */}
        <Brk a={A} b={E} off={[0, 34]} color={C.primary} opacity={w} />
        <Label p={[(A[0] + E[0]) / 2, A[1] + 90]} text="x" size={56} color={C.primary} opacity={w} />
        <Brk a={E} b={Bc} off={[0, 34]} color={C.violet} opacity={w} />
        <Label p={[(E[0] + Bc[0]) / 2, A[1] + 90]} text="y" size={56} color={C.violet} opacity={w} />
        {/* perpendicular heights on the left */}
        <g opacity={hh}>
          <Seg a={[lx, A[1]]} b={[lx, H[1]]} color={C.primary} width={7} dashed />
          <Seg a={[lx, H[1]]} b={[lx, D[1]]} color={C.violet} width={7} dashed />
          <Seg a={[lx, A[1]]} b={[A[0], A[1]]} color={C.muted} width={4} dashed />
          <Seg a={[lx, H[1]]} b={[H[0], H[1]]} color={C.muted} width={4} dashed />
          <Seg a={[lx, D[1]]} b={[D[0], D[1]]} color={C.muted} width={4} dashed />
        </g>
        <Label p={[lx - 40, (A[1] + H[1]) / 2]} text="h" size={56} color={C.primary} opacity={hh} />
        <Label p={[lx - 40, (H[1] + D[1]) / 2]} text="k" size={56} color={C.violet} opacity={hh} />
      </Stage>
      <Tag x={PX + 20} y={170} color={C.ink} start={n(0, 0.7)} size={42}>area = base × height</Tag>
      <Eq y={rows(0) + 0} start={n(1, 0.1)} tex="9 = x \cdot h" end={n(4, 0)} />
      <Eq y={rows(1)} start={n(1, 0.55)} tex="16 = y \cdot k" end={n(4, 0)} />
      <Eq y={rows(2)} start={n(2, 0.1)} tex="B = y \cdot h" end={n(4, 0)} />
      <Eq y={rows(3)} start={n(2, 0.6)} tex="D = x \cdot k" end={n(4, 0)} />
      <Eq y={rows(4) + 20} start={n(3, 0.1)} tex="B \cdot D = x \cdot y \cdot h \cdot k" end={n(4, 0)} />
      <Eq y={rows(5) + 20} start={n(3, 0.5)} tex="= A \cdot C = 9 \cdot 16 = 144" end={n(4, 0)} />
      <Eq y={rows(0)} start={n(4, 0)} tex="B \cdot D = x \cdot y \cdot h \cdot k" end={n(5, 0)} />
      <Eq y={rows(1)} start={n(4, 0)} tex="= A \cdot C = 9 \cdot 16 = 144" end={n(5, 0)} />
      <Eq y={rows(2)} start={n(4, 0.05)} tex="B = D" color={C.green} end={n(5, 0)} />
      <Eq y={rows(3)} start={n(4, 0.2)} tex="B \cdot B = 144" end={n(5, 0)} />
      <Eq y={rows(4)} start={n(4, 0.5)} tex="12 \cdot 12 = 144, \text{ so } B = 12" end={n(5, 0)} />
      <Eq y={300} start={n(5, 0.2)} size={62} tex="9 + 16 + 12 + 12 = 49" end={n(6, 0)} />
      <div style={{ opacity: (1 - ease(f, n(6, 0), 8)) }}>
        <svg style={{ position: 'absolute', left: PX + 20, top: 400 }} width={80} height={80} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={C.primary} opacity={ease(f, n(5, 0.55), 8)} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, n(5, 0.55), 8)} />
        </svg>
      </div>
      <Eq y={270} start={n(6, 0.15)} size={96} color={C.violet} tex="B \cdot D = A \cdot C" />
      <Tag x={PX + 10} y={470} color={C.violet} start={n(6, 0.55)} size={42}>given a side piece? use B = D too</Tag>
    </>
  );
};

// ----- Traps -----
const qT = mk(100, 560, 2.4);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, x = 0) => at(scene, i, x);
  const tMid = ease(f, n(4, 0.3), 10) * (1 - ease(f, n(7, 0), 10));
  const t = T0 + (0.5 - T0) * tMid;
  const m = cen(qT, t);
  const real = f < n(4, 0.2) || f >= n(7, 0);
  const sideLab = f < n(2, 0) ? (f < n(0, 0.4) ? '' : f < n(1, 0.2) ? 'forgotten' : '12') : f < n(3, 0) ? '?' : f < n(3, 0.65) ? '12½' : '12';
  const showReal = f < n(4, 0.2);
  const mid16 = ease(f, n(5, 0.2), 8) * (1 - ease(f, n(7, 0), 8));
  const aStrike = ease(f, n(6, 0.45), 8) * (1 - ease(f, n(7, 0), 8));
  const blk = mk(1420, 720, 1.9);
  const dFlash = pulse(f, n(1, 0.5), 40);
  const bFlash = pulse(f, n(0, 0.4), 50) + pulse(f, n(0, 0.55), 50);
  return (
    <>
      <Stage>
        <FigG q={qT} t={t} fa={1} fc={1} fs={1} sw={0.8} ls={46} letters={0} diag={0.8} />
        <Poly pts={rect(qT, T0, 1, 0, T0)} stroke={AMBER} width={12} opacity={Math.min(1, bFlash) * 0.9 * (f < n(1, 0) ? 1 : 0)} />
        <Poly pts={rect(qT, 0, T0, T0, 1)} stroke={AMBER} width={12} opacity={Math.min(1, bFlash) * 0.9 * (f < n(1, 0) ? 1 : 0) + dFlash * 0.9} />
        {showReal && <Label p={m.A} text="9" size={54} color={C.primary} />}
        {showReal && <Label p={m.C} text="16" size={54} color={C.violet} />}
        {!real && mid16 > 0 && (
          <>
            <Label p={m.A} text="16" size={54} color={C.violet} opacity={mid16} />
            <Label p={m.B} text="16" size={54} color={C.violet} opacity={mid16} />
            <Label p={m.C} text="16" size={54} color={C.violet} opacity={mid16} />
            <Label p={m.D} text="16" size={54} color={C.violet} opacity={mid16} />
          </>
        )}
        {real && sideLab !== '' && f < n(7, 0) && (
          <>
            <Label p={m.B} text={sideLab} size={sideLab === 'forgotten' ? 34 : 54} color={sideLab === 'forgotten' ? C.red : C.ink} opacity={f < n(1, 0.2) ? 1 : 1} />
            <Label p={m.D} text={sideLab === 'forgotten' ? 'forgotten' : f < n(1, 0.2) ? '' : f < n(1, 0.55) ? '' : sideLab} size={sideLab === 'forgotten' ? 34 : 54} color={sideLab === 'forgotten' ? C.red : C.ink} />
          </>
        )}
        {aStrike > 0 && (
          <g opacity={aStrike}>
            <line x1={m.A[0] - 56} y1={m.A[1] - 30} x2={m.A[0] + 56} y2={m.A[1] + 30} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
            <line x1={m.A[0] - 56} y1={m.A[1] + 30} x2={m.A[0] + 56} y2={m.A[1] - 30} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
          </g>
        )}
        {/* real: 3 × 4 tile block */}
        <g opacity={ease(f, n(3, 0.7), 10) * (1 - ease(f, n(4, 0), 8))}>
          <Poly pts={rect(blk, 0, 3 / 7, 0, 4 / 7)} fill={AMBER} fillOp={0.25} stroke={C.ink} width={5} />
          <GridV q={blk} n={7} ks={[1, 2]} v0={0} v1={4 / 7} />
          <GridH q={blk} n={7} ks={[1, 2, 3]} u0={0} u1={3 / 7} />
        </g>
      </Stage>
      <TrapCard letter="A" tex="9 + 16 = 25" start={n(0, 0.05)} end={n(1, 0)} />
      <TrapCard letter="B" tex="9 + 16 + 12 = 37" start={n(1, 0.05)} end={n(2, 0)} />
      <TrapCard letter="D" tex="50" start={n(2, 0.05)} end={n(4, 0)} bad={false} />
      <Note x={820} y={270} w={1000} size={52} color={C.ink} start={n(2, 0.4)} end={n(3, 0)}>halfway between 9 and 16?</Note>
      <Eq x={820} y={270} start={n(3, 0.1)} size={56} tex="12\tfrac12 + 12\tfrac12 = 25" end={n(4, 0)} />
      <Eq x={820} y={360} start={n(3, 0.3)} size={56} tex="9 + 16 + 25 = 50" end={n(4, 0)} />
      <Bad x={1370} y={348} start={n(3, 0.38)} end={n(4, 0)} />
      <Eq x={820} y={470} start={n(3, 0.65)} size={56} tex="\text{real: } 3 \times 4 = 12" color={C.green} end={n(4, 0)} />
      <TrapCard letter="E" tex="64" start={n(4, 0.05)} end={n(7, 0)} bad={false} />
      <Eq x={820} y={290} start={n(5, 0.45)} size={60} tex="4 \times 16 = 64" end={n(7, 0)} />
      <Bad x={1300} y={278} start={n(5, 0.62)} end={n(7, 0)} />
      <Eq x={820} y={400} start={n(6, 0.4)} size={60} tex="9 \ne 16" color={C.red} end={n(7, 0)} />
      <div style={{ position: 'absolute', left: 820, top: 250, width: 1000, ...fadeUp(f, n(7, 0.2)) }}>
        <div style={{ background: C.card, border: `5px solid ${C.primary}`, borderRadius: 28, padding: '24px 36px', fontSize: 58, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
          Point on a diagonal?
          <br />
          <span style={{ color: C.primary }}>Look for shrunken copies.</span>
        </div>
      </div>
    </>
  );
};

// ----- Variant -----
const T4 = 4 / 9;
const VarFig: React.FC<{ labels: { a?: boolean; b?: boolean; c?: string; d?: string; dop?: number; cop?: number }; extra?: React.ReactNode }> = ({ labels, extra }) => {
  const m = cen(MAIN, T4);
  return (
    <Stage>
      <FigG q={MAIN} t={T4} fa={1} fc={1} fs={1} />
      <Label p={m.A} text="16" size={64} color={C.primary} />
      <Label p={m.B} text="20" size={64} color={C.ink} opacity={labels.b ? 1 : 0} />
      {labels.c && <Label p={m.C} text={labels.c} size={64} color={C.violet} opacity={labels.cop ?? 1} />}
      {labels.d && <Label p={m.D} text={labels.d} size={64} color={C.ink} opacity={labels.dop ?? 1} />}
      {extra}
    </Stage>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, x = 0) => at(scene, i, x);
  const m = cen(MAIN, T4);
  const bOn = ease(f, n(1, 0.12), 8);
  const unk = ease(f, n(1, 0.5), 8);
  return (
    <>
      <Stage>
        <FigG q={MAIN} t={T4} fa={ease(f, n(0, 0.3), 12)} fc={unk} fs={ease(f, n(1, 0.05), 10)} />
        <Label p={m.A} text="16" size={72} color={C.primary} opacity={ease(f, n(0, 0.55), 8)} />
        <Label p={m.B} text="20" size={72} color={C.ink} opacity={bOn} />
        <Label p={m.C} text="?" size={72} color={C.violet} opacity={unk} />
        <Label p={m.D} text="?" size={72} color={AMBER} opacity={unk} />
      </Stage>
      <Tag x={PX + 20} y={250} color={C.green} start={n(1, 0.55)} size={46}>whole area = ?</Tag>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VarFig labels={{ b: true, c: '?', d: '?' }} />
      <Text x={PX + 20} y={190} w={700} size={60} weight={900} style={fadeUp(f, 6)}>
        whole area = ?
      </Text>
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, x = 0) => at(scene, i, x);
  const q = MAIN;
  const m = cen(q, T4);
  const A = q(0, 0);
  const E = q(T4, 0);
  const Bc = q(1, 0);
  const g = ease(f, n(4, 0.15), 14);
  const g5 = ease(f, n(5, 0.1), 10);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <>
      <Stage>
        <FigG q={q} t={T4} fa={1} fc={1} fs={1} />
        <GridV q={q} n={9} ks={[1, 2, 3]} v0={0} v1={4 / 9} opacity={g} />
        <GridH q={q} n={9} ks={[1, 2, 3]} u0={0} u1={4 / 9} opacity={g} />
        <GridV q={q} n={9} ks={[5, 6, 7, 8]} v0={4 / 9} v1={1} opacity={g} />
        <GridH q={q} n={9} ks={[5, 6, 7, 8]} u0={4 / 9} u1={1} opacity={g} />
        <GridV q={q} n={9} ks={[5, 6, 7, 8]} v0={0} v1={4 / 9} opacity={g5} />
        <GridH q={q} n={9} ks={[5, 6, 7, 8]} u0={0} u1={4 / 9} opacity={g5} />
        <Label p={m.A} text="16" size={64} color={C.primary} />
        <Label p={m.B} text="20" size={g5 > 0.5 ? 0.01 : 64} color={C.ink} />
        <Label p={m.B} text="4 × 5 = 20" size={52} color={C.ink} opacity={g5} />
        <Label p={m.D} text="20" size={64} color={C.ink} opacity={ease(f, n(0, 0.45), 8)} />
        <Label p={m.D} text="?" size={64} color={AMBER} opacity={1 - ease(f, n(0, 0.45), 8)} />
        <Label p={m.C} text="25" size={64} color={C.violet} opacity={ease(f, n(2, 0.7), 8)} />
        <Label p={m.C} text="?" size={64} color={C.violet} opacity={1 - ease(f, n(2, 0.7), 8)} />
        <Brk a={A} b={E} off={[0, 34]} color={C.primary} opacity={g5} />
        <Label p={[mid(A, E)[0], A[1] + 90]} text="4" size={56} color={C.primary} opacity={g5} />
        <Brk a={E} b={Bc} off={[0, 34]} color={C.violet} opacity={ease(f, n(5, 0.3), 10)} />
        <Label p={[mid(E, Bc)[0], A[1] + 90]} text="5" size={56} color={C.violet} opacity={ease(f, n(5, 0.3), 10)} />
        <g opacity={ease(f, n(5, 0.5), 8)}>
          <circle cx={m.B[0] + 190} cy={m.B[1]} r={26} fill={C.primary} />
          <path d={`M ${m.B[0] + 178} ${m.B[1] + 1} L ${m.B[0] + 187} ${m.B[1] + 10} L ${m.B[0] + 204} ${m.B[1] - 9}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <Eq y={270} start={n(0, 0.5)} size={64} color={C.green} tex="B = D" end={n(3, 0)} />
      <Eq y={365} start={n(1, 0.1)} tex="20 \cdot 20 = 400" end={n(3, 0)} />
      <Eq y={460} start={n(1, 0.55)} tex="B \cdot D = A \cdot C = 16 \cdot C" end={n(3, 0)} />
      <Eq y={555} start={n(2, 0.15)} tex="C = 400 \div 16 = 25" end={n(3, 0)} />
      <EqSplit y={300} a="16 + 25 + 20 + 20 =" b="81" startA={n(3, 0.1)} startB={n(3, 0.55)} size={58} end={n(4, 0)} />
      <Confetti x={1560} y={600} start={n(3, 0.82)} seed={5} />
      {f < n(4, 0) && <Answer x={1560} y={600} value="81" start={n(3, 0.82)} chime={CHIME} />}
      <Eq y={270} start={n(4, 0.35)} tex="16 = 4 \times 4" color={C.primary} />
      <Eq y={365} start={n(4, 0.65)} tex="25 = 5 \times 5" color={C.violet} />
      <Eq y={480} start={n(5, 0.35)} tex="4 + 5 = 9" />
      <Eq y={575} start={n(5, 0.6)} tex="9 \times 9 = 81" color={C.green} />
    </>
  );
};

// ----- Recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, x = 0) => at(scene, i, x);
  const q = MAIN;
  const A = q(0, 0);
  const E = q(T0, 0);
  const Bc = q(1, 0);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const g = ease(f, n(0, 0.35), 14);
  const b3 = ease(f, n(1, 0.1), 10);
  const b4 = ease(f, n(1, 0.3), 10);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, n(2, 0.1), 10) }}>
        <Stage>
          <FigG q={q} cuts={0.5} fa={0.8} fc={0.8} fs={1} diag={0.6} />
          <Poly pts={rect(q, 0, T0, 0, T0)} stroke={C.primary} width={9} dashed opacity={g} />
          <Poly pts={rect(q, T0, 1, T0, 1)} stroke={C.violet} width={9} dashed opacity={g} />
          <Brk a={A} b={E} off={[0, 34]} color={C.primary} opacity={b3} />
          <Label p={[mid(A, E)[0], A[1] + 90]} text="3" size={56} color={C.primary} opacity={b3} />
          <Brk a={E} b={Bc} off={[0, 34]} color={C.violet} opacity={b4} />
          <Label p={[mid(E, Bc)[0], A[1] + 90]} text="4" size={56} color={C.violet} opacity={b4} />
        </Stage>
        <Note x={PX} y={230} w={780} size={54} color={C.ink} start={n(0, 0.4)} end={n(1, 0)}>
          corner pieces on the diagonal = <span style={{ color: C.primary }}>shrunken copies</span>
        </Note>
        <Eq y={300} start={n(1, 0.15)} size={64} tex="3 + 4 = 7" />
        <Eq y={400} start={n(1, 0.6)} size={64} tex="7 \times 7 = 49" color={C.green} />
      </div>
      <SignOff start={n(2, 0.1)} text="Keep slicing shapes!" />
      <Confetti x={960} y={380} start={n(2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-tiles': Tiles,
  sol2: Sol2,
  'sol2-products': Products,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the cut parallelogram with 9, 16 and two "?". No answer.
export const Thumb: React.FC = () => {
  const q = mk(20, 500, 2.55);
  const m = cen(q, T0);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Find the', 'whole', 'area']}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <FigG q={q} fa={1} fc={1} fs={1} sw={1.7} ls={60} letters={0} cuts={1} diagW={4} />
        <Label p={m.A} text="9" size={92} color={C.primary} />
        <Label p={m.C} text="16" size={92} color={C.violet} />
        <Label p={m.B} text="?" size={100} color={C.red} />
        <Label p={m.D} text="?" size={100} color={C.red} />
      </svg>
    </ThumbFrame>
  );
};
