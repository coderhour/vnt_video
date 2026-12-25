import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-crescents-on-legs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREY = '#d9d9d9';
const DARKGREY = '#8d93a5';
const BLUE = C.blue;
const AMBER = C.amber;
const VIOLET = C.violet;
const GREEN = C.primary;
const PX = 1000; // right panel x
const CHOICES = ['27', '54', '81', '108', '144'];
const GOOD = 1;

const tc = (col: string, s: string) => String.raw`\textcolor{${col}}{${s}}`;
const b9 = (s = '9') => tc(BLUE, s);
const a12 = (s = '12') => tc(AMBER, s);
const v15 = (s = '15') => tc(VIOLET, s);
const g54 = (s = '54') => tc(GREEN, s);
const F81 = '\\dfrac{81}{8}\\pi';
const F144 = '\\dfrac{144}{8}\\pi';
const F225 = '\\dfrac{225}{8}\\pi';

const pulse = (f: number, s: number, d = 24) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};

// ---------- geometry (screen coordinates, y down; AB flat at the bottom, C on top) ----------
const f2 = (n: number) => Math.round(n * 100) / 100;
const pt = (p: Pt) => `${f2(p[0])} ${f2(p[1])}`;

/** Right angle at C, AC = a, BC = b, u px per unit. Half circles outward on AC and BC, the big one on AB through C. */
const geo = (a: number, b: number, u: number, ax: number) => {
  const c = Math.hypot(a, b);
  const A: Pt = [ax, 720];
  const B: Pt = [ax + c * u, 720];
  const Cc: Pt = [ax + ((a * a) / c) * u, 720 - ((a * b) / c) * u];
  const r1 = (a * u) / 2;
  const r2 = (b * u) / 2;
  const R = (c * u) / 2;
  const arc = (p: Pt, q: Pt, r: number) => `M ${pt(p)} A ${f2(r)} ${f2(r)} 0 0 1 ${pt(q)}`;
  const leftArc = arc(A, Cc, r1);
  const botArc = arc(Cc, B, r2);
  const bigArc = arc(A, B, R);
  const bigArcA = arc(A, Cc, R);
  const bigArcB = arc(Cc, B, R);
  const leftHalf = `${leftArc} Z`;
  const botHalf = `${botArc} Z`;
  const bigHalf = `${bigArc} Z`;
  const capA = `${bigArcA} Z`;
  const capB = `${bigArcB} Z`;
  const mA: Pt = [(A[0] + Cc[0]) / 2, (A[1] + Cc[1]) / 2];
  const mB: Pt = [(Cc[0] + B[0]) / 2, (Cc[1] + B[1]) / 2];
  const dA: Pt = [(Cc[0] - A[0]) / (a * u), (Cc[1] - A[1]) / (a * u)]; // unit A to C
  const dB: Pt = [(B[0] - Cc[0]) / (b * u), (B[1] - Cc[1]) / (b * u)]; // unit C to B
  const outA: Pt = [dA[1], -dA[0]]; // outward normal (up and left)
  const outB: Pt = [dB[1], -dB[0]]; // outward normal (up and right)
  const at2 = (m: Pt, n: Pt, k: number): Pt => [m[0] + n[0] * k, m[1] + n[1] * k];
  return {
    a, b, c, A, B, C: Cc, r1, r2, R,
    leftArc, botArc, bigArc, bigArcA, bigArcB, leftHalf, botHalf, bigHalf, capA, capB,
    moonA: `${leftHalf} ${capA}`,
    moonB: `${botHalf} ${capB}`,
    tri: `M ${pt(A)} L ${pt(Cc)} L ${pt(B)} Z`,
    outline: `M ${pt(A)} A ${f2(r1)} ${f2(r1)} 0 0 1 ${pt(Cc)} A ${f2(r2)} ${f2(r2)} 0 0 1 ${pt(B)} L ${pt(A)}`,
    pLabA: at2(mA, outA, -46), // inside, along AC
    pLabB: at2(mB, outB, -46), // inside, along BC
    pLabC: [(A[0] + B[0]) / 2, 720 + 56] as Pt, // under AB
    capAin: at2(mA, outA, (R - Math.hypot(R * 2 * 0 + (mA[0] - (A[0] + B[0]) / 2), mA[1] - 720)) / 2),
    capBin: at2(mB, outB, (R - Math.hypot(mB[0] - (A[0] + B[0]) / 2, mB[1] - 720)) / 2),
    capAout: at2(mA, outA, 110),
    capBout: at2(mB, outB, 180),
    capAlab: at2(mA, outA, 150),
    capBlab: at2(mB, outB, 225),
    uA: [-dA[0], -dA[1]] as Pt, // unit C to A
    uB: dB, // unit C to B
  };
};
type G = ReturnType<typeof geo>;
const H = geo(9, 12, 44, 190);
const V = geo(8, 15, 40, 180); // the variant: leg 8, longest side 17

// ---------- drawing helpers ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; scale?: number }> = ({ p, text, color = C.ink, size = 48, opacity = 1, scale = 1 }) =>
  opacity <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${scale})`}>
      <text x={0} y={0} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={9} strokeLinejoin="round">
        {text}
      </text>
    </g>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; progress?: number; opacity?: number }> = ({ a, b, color, width = 9, progress = 1, opacity = 1 }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} />
  );

/** A stroke along an open path, drawn to `p` (0..1) of its length. */
const Trace: React.FC<{ d: string; color: string; width: number; p?: number; opacity?: number }> = ({ d, color, width, p = 1, opacity = 1 }) =>
  p <= 0 || opacity <= 0 ? null : <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p} 1.02`} opacity={opacity} />;

type FigProps = {
  g?: G;
  k?: number; // scale
  tx?: number; // translate (screen px, applied before the scale)
  ty?: number;
  sw?: number;
  glow?: number; // both moons darken
  halfA?: number; // whole left half circle tints blue
  halfB?: number; // whole right half circle tints amber
  bigT?: number; // big half circle pale violet
  tri?: number; // triangle pale green (over the violet)
  capsT?: number; // caps darker violet
  capA?: number; // flash cap A
  capB?: number;
  moonA?: number; // moon A tint (blue)
  moonB?: number; // moon B tint (amber)
  moonsG?: number; // both moons green
  triG?: number; // triangle green (stronger)
  hlA?: number; // left arc outline blue
  hlB?: number; // right arc outline amber
  bigHi?: number; // big arc violet
  bigTr?: number; // how much of the big arc is drawn
  legA?: number; // leg CA blue
  legB?: number; // leg CB amber
  hyp?: number; // hypotenuse violet
  sides?: number; // red trace around the triangle
  l9?: number;
  l12?: number;
  l15?: number;
  t9?: string;
  t12?: string;
  t15?: string;
  c12?: string;
  p9?: number;
  p12?: number;
  cDot?: number;
  children?: React.ReactNode;
};

/** Figure H (or V): grey small half circles, the big white half circle on top, triangle inside. Returns a <g> to put inside a <Stage>. */
const FigH: React.FC<FigProps> = ({
  g = H, k = 1, tx = 0, ty = 0, sw = 3, glow = 0, halfA = 0, halfB = 0, bigT = 0, tri = 0, capsT = 0, capA = 0, capB = 0,
  moonA = 0, moonB = 0, moonsG = 0, triG = 0, hlA = 0, hlB = 0, bigHi = 0, bigTr = 1, legA = 0, legB = 0, hyp = 0, sides = 0,
  l9 = 1, l12 = 1, l15 = 0, t9 = '9', t12 = '12', t15 = '15', c12 = AMBER, p9 = 0, p12 = 0, cDot = 0, children,
}) => {
  const ls = 48 / k;
  const m = 34;
  const [ux, uy] = g.uA;
  const [vx, vy] = g.uB;
  const Cc = g.C;
  return (
    <g transform={`translate(${tx} ${ty}) scale(${k})`}>
      <path d={g.leftHalf} fill={GREY} />
      <path d={g.botHalf} fill={GREY} />
      <path d={g.moonA} fill={DARKGREY} fillRule="evenodd" opacity={0.55 * glow} />
      <path d={g.moonB} fill={DARKGREY} fillRule="evenodd" opacity={0.55 * glow} />
      <path d={g.bigHalf} fill={C.card} />
      <path d={g.bigHalf} fill={VIOLET} opacity={0.16 * bigT} />
      <path d={g.tri} fill={C.card} opacity={tri} />
      <path d={g.tri} fill={GREEN} opacity={0.28 * tri + 0.3 * triG} />
      <path d={g.capA} fill={VIOLET} opacity={0.32 * capsT} />
      <path d={g.capB} fill={VIOLET} opacity={0.32 * capsT} />
      <path d={g.capA} fill={BLUE} opacity={0.55 * capA} />
      <path d={g.capB} fill={AMBER} opacity={0.55 * capB} />
      <path d={g.moonA} fill={BLUE} fillRule="evenodd" opacity={0.4 * moonA} />
      <path d={g.moonB} fill={AMBER} fillRule="evenodd" opacity={0.4 * moonB} />
      <path d={g.moonA} fill={GREEN} fillRule="evenodd" opacity={0.5 * moonsG} />
      <path d={g.moonB} fill={GREEN} fillRule="evenodd" opacity={0.5 * moonsG} />
      <path d={g.leftHalf} fill={BLUE} opacity={0.3 * halfA} />
      <path d={g.botHalf} fill={AMBER} opacity={0.3 * halfB} />
      <g fill="none" stroke={C.ink} strokeWidth={sw} strokeLinejoin="round">
        <path d={g.leftHalf} />
        <path d={g.botHalf} />
        <path d={g.bigHalf} />
        <path d={g.tri} />
      </g>
      <Trace d={g.leftArc} color={BLUE} width={sw * 3} opacity={hlA} />
      <Trace d={g.botArc} color={AMBER} width={sw * 3} opacity={hlB} />
      <Trace d={g.bigArc} color={VIOLET} width={sw * 3} p={bigTr} opacity={Math.max(bigHi, bigTr < 1 ? 1 : 0)} />
      <Seg a={g.C} b={g.A} color={BLUE} width={sw * 3} opacity={legA} />
      <Seg a={g.C} b={g.B} color={AMBER} width={sw * 3} opacity={legB} />
      <Seg a={g.A} b={g.B} color={VIOLET} width={sw * 3} opacity={hyp} />
      <Trace d={`M ${pt(g.C)} L ${pt(g.A)} L ${pt(g.B)} Z`} color={C.red} width={sw * 3.4} p={sides} />
      <path d={`M ${Cc[0] + m * ux} ${Cc[1] + m * uy} L ${Cc[0] + m * (ux + vx)} ${Cc[1] + m * (uy + vy)} L ${Cc[0] + m * vx} ${Cc[1] + m * vy}`} fill="none" stroke={C.ink} strokeWidth={sw * 1.4} strokeLinejoin="round" />
      {cDot > 0 && (
        <>
          <circle cx={Cc[0]} cy={Cc[1]} r={26} fill={VIOLET} opacity={0.35 * cDot} />
          <circle cx={Cc[0]} cy={Cc[1]} r={11} fill={VIOLET} opacity={Math.min(1, cDot * 2)} />
        </>
      )}
      <Label p={g.pLabA} text={t9} color={BLUE} size={ls} opacity={l9} scale={1 + 0.3 * p9} />
      <Label p={g.pLabB} text={t12} color={c12} size={ls} opacity={l12} scale={1 + 0.3 * p12} />
      <Label p={g.pLabC} text={t15} color={VIOLET} size={ls} opacity={l15} />
      {children}
    </g>
  );
};

// ---------- panel pieces ----------
const Fade: React.FC<{ s: number; u?: number; children: React.ReactNode }> = ({ s, u, children }) => {
  const f = useCurrentFrame();
  const st = fadeUp(f, s);
  return <div style={{ ...st, opacity: (st.opacity as number) * (u === undefined ? 1 : 1 - ease(f, u, 10)) }}>{children}</div>;
};

/** A maths line on the right panel. */
const Eq: React.FC<{ y: number; tex: string; start: number; until?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, until, x = PX, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (until === undefined ? 1 : 1 - ease(f, until, 10)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; until?: number }> = ({ x, y, w, h, start, until }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) * (until === undefined ? 1 : 1 - ease(f, until, 10)) }} />;
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; until?: number; children: React.ReactNode; size?: number; w?: number }> = ({ x, y, color, start, until, children, size = 44, w }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: color, color: '#fff', borderRadius: w ? 36 : 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: w ? 'normal' : 'nowrap', textWrap: 'balance', lineHeight: 1.25, ...s, opacity: (s.opacity as number) * (until === undefined ? 1 : 1 - ease(f, until, 10)) }}>
      {children}
    </div>
  );
};

const Legend: React.FC<{ y: number; color: string; tex: string; start: number }> = ({ y, color, tex, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 46, height: 46, borderRadius: 12, background: color }} />
      <Tex tex={tex} size={50} />
    </div>
  );
};

/** The reminder chip (small half circles add up to the big one), top of the right panel. */
const SUM_TEX = `${b9(F81)} + ${a12(F144)} = ${v15(F225)}`;
const SumChip: React.FC<{ start: number; hot?: number }> = ({ start, hot = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: 90, background: C.card, borderRadius: 24, padding: '10px 26px', whiteSpace: 'nowrap', border: `5px solid ${hot > 0.05 ? VIOLET : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <Tex tex={SUM_TEX} size={48} />
    </div>
  );
};

const ChoicePanel: React.FC<{ x: number; y: number; start?: (i: number) => number; good?: number; hot?: number }> = ({ x, y, start = () => 0, good = 0, hot = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, display: 'flex', flexWrap: 'nowrap', gap: 12 }}>
      {CHOICES.map((c, i) => {
        const g = i === GOOD ? good : 0;
        const hl = hot === i;
        return (
          <div
            key={c}
            style={{
              ...fadeUp(f, start(i), 10),
              background: g > 0.05 ? 'rgba(33,196,93,0.22)' : hl ? C.primarySoft : C.card,
              border: `4px solid ${g > 0.05 ? C.green : hl ? C.primary : 'transparent'}`,
              borderRadius: 18,
              padding: '4px 16px',
              fontSize: 48,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span style={{ color: C.muted, fontSize: 34 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} />
            {g > 0.05 && <span style={{ color: C.green, fontSize: 44 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (t: number) => at(scene, 0, t);
  const glow = Math.max(pulse(f, L(0.1), 34), pulse(f, L(0.35), 34), pulse(f, L(0.6), 34));
  return (
    <>
      <Stage>
        <FigH glow={glow} />
      </Stage>
      <Tag x={PX} y={400} w={800} color={VIOLET} start={L(0.5)} size={58}>
        Two crescents. One total area.
      </Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const off = at(scene, 2, 0);
  return (
    <>
      <Stage>
        <FigH
          p9={pulse(f, at(scene, 0, 0.45), 36)}
          p12={pulse(f, at(scene, 0, 0.75), 36)}
          hlA={ease(f, at(scene, 1, 0.3), 14) * (1 - ease(f, off, 10))}
          hlB={ease(f, at(scene, 1, 0.6), 14) * (1 - ease(f, off, 10))}
          bigTr={f >= at(scene, 2, 0.2) && f < at(scene, 3, 0) ? Math.min(0.999, ease(f, at(scene, 2, 0.2), 40)) : 1}
          bigHi={f >= at(scene, 2, 0.2) && f < at(scene, 3, 0) ? 1 : 0}
          glow={pulse(f, at(scene, 3, 0.1), 50)}
        />
      </Stage>
      <div style={{ position: 'absolute', left: PX - 40, top: 110, width: 920, background: C.card, borderRadius: 32, padding: '26px 38px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        A right triangle has <Mark on={at(scene, 0, 0.4)}>legs 9 and 12</Mark>. Half circles are drawn outward <Mark on={at(scene, 1, 0.25)}>on the two legs</Mark>, and a third half circle is drawn on the{' '}
        <Mark on={at(scene, 2, 0.15)}>longest side, toward the right angle</Mark>. What is the <Mark on={at(scene, 3, 0.05)}>total area of the two shaded crescents</Mark>?
      </div>
      <ChoicePanel x={PX - 40} y={650} start={(i) => at(scene, 3, 0.55 + i * 0.07)} />
      <Tag x={PX - 40} y={770} color={VIOLET} start={at(scene, 3, 0.25)} size={46}>
        crescent = moon shape
      </Tag>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = ease(f, at(scene, 0, 0.3), 30) * (1 - ease(f, at(scene, 1, 0.02), 8));
  const l2 = ease(f, at(scene, 1, 0.1), 14);
  return (
    <>
      <Stage>
        <FigH
          cDot={Math.max(pulse(f, at(scene, 0, 0.1), 40), pulse(f, at(scene, 0, 0.45), 40))}
          bigTr={f < at(scene, 1, 0) ? Math.min(0.999, Math.max(0.001, L1)) : 1}
          bigHi={f < at(scene, 1, 0) ? (L1 > 0 ? 1 : 0) : l2}
          hlA={l2}
          hlB={l2}
          glow={pulse(f, at(scene, 1, 0.2), 50)}
        />
      </Stage>
      <Tag x={PX} y={250} color={VIOLET} start={at(scene, 0, 0.1)} until={at(scene, 1, 0.02)} size={50}>
        on the big arc
      </Tag>
      <Eq y={300} start={at(scene, 1, 0.55)} size={60} tex={String.raw`\text{crescents, total} = \,?`} />
    </>
  );
};

const makePause = (withMoons: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <FigH />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1420} y={390} tick={TICK} />
      <div style={{ position: 'absolute', left: PX, top: 640, ...fadeUp(f, 6) }}>
        <Tex tex={String.raw`\text{crescents, total} = \,?`} size={56} />
      </div>
      {withMoons && <ChoicePanel x={PX - 40} y={740} />}
    </>
  );
};

// ----- Solution 1 -----

const Hyp: SceneComponent = ({ scene }) => {
  return (
    <>
      <Stage>
        <FigH l15={ease(useCurrentFrame(), at(scene, 2, 0.5), 10)} />
      </Stage>
      <Eq y={180} start={at(scene, 0, 0.55)} tex={String.raw`${b9()}^2 + ${a12()}^2`} />
      <Eq y={300} start={at(scene, 1, 0.1)} tex={String.raw`${b9('81')} + ${a12('144')} = ${v15('225')}`} />
      <Eq y={420} start={at(scene, 2, 0.1)} tex={String.raw`${v15('225')} = ${v15('15')}^2`} />
      <Eq y={565} start={at(scene, 2, 0.6)} tex={String.raw`\text{longest side} = ${v15()}`} />
    </>
  );
};

const Halves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const bigGlow = pulse(f, n(5, 0.45), 40);
  const smallGlow = pulse(f, n(5, 0.1), 40);
  const eqBadge = ease(f, n(5, 0.6), 10);
  return (
    <>
      <Stage>
        <FigH
          l15={1}
          halfA={Math.max(ease(f, n(3, 0.2), 14) * (1 - ease(f, n(5, 0), 10)), smallGlow * 0.8)}
          halfB={Math.max(ease(f, n(3, 0.65), 14) * (1 - ease(f, n(5, 0), 10)), smallGlow * 0.8)}
          bigT={Math.max(ease(f, n(4, 0.55), 14) * (1 - ease(f, n(5, 0), 10)), bigGlow)}
          bigHi={Math.max(ease(f, n(4, 0.55), 14), bigGlow)}
        />
      </Stage>
      {/* L1: the circle formula */}
      <Eq y={165} until={n(1, 0)} start={n(0, 0.45)} tex={String.raw`\text{circle} = \pi \times r \times r`} />
      <Eq y={275} until={n(1, 0)} start={n(0, 0.8)} tex={String.raw`\text{half circle} = \dfrac{1}{2} \times \text{circle}`} />
      {/* L2: radius is half the side */}
      <Eq y={165} until={n(2, 0)} start={n(1, 0.12)} tex={String.raw`r = \text{side} \div 2`} />
      <Eq y={275} until={n(2, 0)} start={n(1, 0.5)} size={52} tex={String.raw`\left(\text{side} \div 2\right)^2 = \dfrac{1}{4} \times \text{side}^2`} />
      {/* L3: take half */}
      <Eq y={150} until={n(3, 0)} start={n(2, 0.1)} tex={String.raw`\dfrac{1}{2} \times \dfrac{1}{4} = \dfrac{1}{8}`} />
      <Eq y={340} until={n(3, 0)} start={n(2, 0.5)} size={52} tex={String.raw`\text{half circle} = \dfrac{\pi}{8} \times \text{side} \times \text{side}`} />
      <Boxed x={PX - 24} y={324} w={870} h={150} start={n(2, 0.85)} until={n(3, 0)} />
      {/* L4: the legs */}
      <Legend y={200} color={BLUE} start={n(3, 0.2)} tex={String.raw`${b9('9')} \times ${b9('9')} = ${b9('81')} \;\to\; ${b9(F81)}`} />
      <Legend y={330} color={AMBER} start={n(3, 0.65)} tex={String.raw`${a12('12')} \times ${a12('12')} = ${a12('144')} \;\to\; ${a12(F144)}`} />
      {/* L5: add them, and side 15 */}
      <Eq y={470} start={n(4, 0.1)} size={50} tex={SUM_TEX} />
      <Legend y={600} color={VIOLET} start={n(4, 0.6)} tex={String.raw`${v15('15')} \times ${v15('15')} = ${v15('225')} \;\to\; ${v15(F225)}`} />
      {/* L6: equal */}
      <div style={{ position: 'absolute', left: PX, top: 720, width: 110, height: 110, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: eqBadge, transform: `scale(${0.7 + 0.3 * eqBadge})` }}>=</div>
      <Eq y={730} x={PX + 150} start={n(5, 0.6)} size={52} tex={String.raw`\text{small halves} = \text{big half}`} />
    </>
  );
};

const Outline: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const g = H;
  const trace = ease(f, n(0, 0.2), 50);
  const fillA = ease(f, n(1, 0.25), 14) * (1 - ease(f, n(2, 0.25), 14));
  const fillB = ease(f, n(2, 0.25), 14) * (1 - ease(f, n(5, 0.3), 14));
  const fillG = ease(f, n(5, 0.3), 14);
  const l7 = n(6, 0.93);
  const good = ease(f, n(6, 0.3), 10);
  return (
    <>
      <Stage>
        <path d={g.leftHalf} fill={BLUE} opacity={0.35 * fillA} />
        <path d={g.botHalf} fill={AMBER} opacity={0.35 * fillA} />
        <path d={g.tri} fill={GREEN} opacity={0.35 * fillA} />
        <path d={g.bigHalf} fill={C.card} opacity={fillB} />
        <path d={g.moonA} fill={GREY} fillRule="evenodd" opacity={fillB} />
        <path d={g.moonB} fill={GREY} fillRule="evenodd" opacity={fillB} />
        <path d={g.bigHalf} fill={GREEN} opacity={0.3 * fillG} />
        <path d={g.moonA} fill={GREEN} fillRule="evenodd" opacity={0.45 * fillG} />
        <path d={g.moonB} fill={GREEN} fillRule="evenodd" opacity={0.45 * fillG} />
        {/* inside lines dim */}
        <g fill="none" stroke={C.ink} strokeWidth={3} opacity={0.3}>
          <path d={g.bigArc} />
          <path d={`M ${pt(g.A)} L ${pt(g.C)} L ${pt(g.B)}`} />
        </g>
        {/* the whole outline, drawn thick: left arc, right arc, then the longest side */}
        <Trace d={g.outline} color={C.ink} width={12} p={trace} />
      </Stage>
      <Eq y={170} start={n(1, 0.3)} until={n(3, 0.45)} tex={String.raw`\text{triangle} + \text{small halves}`} />
      <Eq y={280} start={n(2, 0.3)} until={n(3, 0.4)} tex={String.raw`\phantom{= }\text{big half} + \text{crescents}`} />
      <Eq y={170} start={n(3, 0.4)} until={n(4, 0.45)} tex={String.raw`\begin{array}{l}\text{triangle} + \text{small halves} \\[0.4em] =\ \text{big half} + \text{crescents}\end{array}`} />
      <Eq y={170} start={n(4, 0.45)} until={n(5, 0.4)} tex={String.raw`\begin{array}{l}\text{triangle}\;\;\cancel{{}+ \text{small halves}} \\[0.4em] =\ \cancel{\text{big half} + {}}\;\;\text{crescents}\end{array}`} />
      <Eq y={170} start={n(5, 0.4)} tex={String.raw`\begin{array}{l}\text{triangle} \\[0.4em] =\ \text{crescents}\end{array}`} />
      <div style={{ position: 'absolute', left: PX, top: 400 }}>
        <Fade s={n(4, 0.05)}>
          <div style={{ background: C.card, borderRadius: 24, padding: '10px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <Tex tex={SUM_TEX} size={48} />
          </div>
        </Fade>
      </div>
      <Eq y={565} start={n(5, 0.7)} until={n(6, 0.1)} tex={String.raw`\dfrac{1}{2} \times ${b9()} \times ${a12()}`} />
      <Eq y={565} start={n(6, 0.15)} color={C.green} tex={String.raw`\dfrac{1}{2} \times 9 \times 12 = 54`} />
      <ChoicePanel x={PX - 40} y={690} start={() => n(6, 0.3)} good={good} />
      <Confetti x={1740} y={345} start={l7} seed={7} />
      <Answer x={1740} y={330} value="54" start={l7} chime={CHIME} />
    </>
  );
};

// ----- Solution 2 -----

const Caps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const g = H;
  const tint = ease(f, n(0, 0.15), 14) * (1 - ease(f, n(2, 0), 10));
  const capsOn = ease(f, n(0, 0.55), 14);
  const lab = ease(f, n(0, 0.8), 10);
  const aOn = ease(f, n(1, 0.1), 8) * (1 - ease(f, n(1, 0.45), 8));
  const bOn = ease(f, n(1, 0.5), 8) * (1 - ease(f, n(2, 0), 10));
  const aPulse = pulse(f, n(1, 0.1), 28);
  const bPulse = pulse(f, n(1, 0.5), 28);
  const bigOn = ease(f, n(2, 0.2), 14);
  const triOn = ease(f, n(3, 0.45), 14);
  const green = triOn;
  return (
    <>
      <Stage>
        <FigH
          l15={1}
          halfA={tint * 0.6}
          halfB={tint * 0.6}
          bigT={bigOn * (1 - triOn)}
              triG={green}
          capsT={capsOn * (1 - triOn)}
          capA={aPulse}
          capB={bPulse}
          legA={aOn}
          legB={bOn}
        >
          <g opacity={lab * (1 - ease(f, n(2, 0), 10))}>
            <Seg a={g.capAin} b={g.capAout} color={VIOLET} width={5} />
            <Label p={g.capAlab} text="cap" color={VIOLET} size={44} />
            <Seg a={g.capBin} b={g.capBout} color={VIOLET} width={5} />
            <Label p={g.capBlab} text="cap" color={VIOLET} size={44} />
          </g>
          <Label p={[490, 650]} text="54" color={GREEN} size={80} opacity={ease(f, n(4, 0.6), 10)} />
        </FigH>
      </Stage>
      <SumChip start={0} />
      <Eq y={255} size={52} start={n(2, 0.4)} tex={String.raw`\text{crescents} = \text{big half} - \text{caps}`} />
      <Eq y={360} size={52} start={n(3, 0.15)} tex={String.raw`\text{big half} = \text{triangle} + \text{caps}`} />
      <Eq y={465} size={52} start={n(3, 0.55)} tex={String.raw`\text{crescents} = \text{triangle}`} />
      <Eq y={570} start={n(4, 0.1)} color={C.green} tex={String.raw`\dfrac{1}{2} \times 9 \times 12 = 54`} />
      <Tag x={PX} y={765} w={860} color={VIOLET} start={n(5, 0.4)} size={48}>
        follow each piece
      </Tag>
    </>
  );
};

// ----- Traps -----

const TK = 0.6;
const TX = 10;
const TY = 150;

const TrapCard: React.FC<{ letter: string; value: string; start: number; until?: number; h?: number; letter2?: string; value2?: string; children: React.ReactNode }> = ({ letter, value, start, until, h = 300, letter2, value2, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 640, top: 150, width: 1220, background: C.card, borderRadius: 32, overflow: 'hidden', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...s, opacity: (s.opacity as number) * (until === undefined ? 1 : 1 - ease(f, until, 10)) }}>
      <div style={{ background: C.red, color: '#fff', padding: '12px 36px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 900 }}>
        <span style={{ width: 66, height: 66, borderRadius: 18, background: '#fff', color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</span>
        <Tex tex={value} size={56} color="#fff" />
        {letter2 && (
          <>
            <span style={{ width: 40 }} />
            <span style={{ width: 66, height: 66, borderRadius: 18, background: '#fff', color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter2}</span>
            <Tex tex={value2 ?? ''} size={56} color="#fff" />
          </>
        )}
      </div>
      <div style={{ padding: '14px 36px 24px', height: h, position: 'relative' }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const inD = f >= n(0, 0) && f < n(1, 0);
  const inA = f >= n(1, 0) && f < n(3, 0);
  const inCE = f >= n(3, 0);
  const total = ease(f, n(2, 0.3), 12);
  return (
    <>
      <Stage>
        <FigH
          k={TK}
          tx={TX}
          ty={TY}
          sw={4}
          l15={0}
          tri={inD ? ease(f, n(0, 0.5), 12) : 0}
          moonA={inA ? (f >= n(2, 0) ? total : ease(f, n(1, 0.2), 12)) : 0}
          moonB={inA ? total : 0}
          legA={inCE ? ease(f, n(3, 0.3), 12) : 0}
          legB={inCE ? ease(f, n(3, 0.5), 12) : 0}
        />
      </Stage>

      <TrapCard letter="D" value="108" start={n(0, 0.05)} until={n(1, 0.0)}>
        <Eq x={36} y={30} start={n(0, 0.2)} color={C.red} tex={String.raw`9 \times 12 = 108`} />
        <Eq x={36} y={150} start={n(0, 0.55)} color={C.green} tex={String.raw`\dfrac{1}{2} \times 9 \times 12 = 54`} />
      </TrapCard>

      <TrapCard letter="A" value="27" start={n(1, 0.05)} until={n(3, 0.0)} h={380}>
        <Eq x={36} y={30} start={n(1, 0.2)} color={C.red} tex={String.raw`54 \div 2 = 27`} />
        <div style={{ position: 'absolute', left: 36, top: 160, width: 1150 }}>
          <Fade s={n(2, 0.1)}>
            <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.35 }}>
              What is the <span style={{ borderBottom: `7px solid ${C.red}`, fontWeight: 900 }}>total</span> area of the two shaded crescents?
            </div>
          </Fade>
        </div>
        <Tag x={36} y={290} color={C.red} start={n(2, 0.45)} size={44}>
          the two crescents are not the same size
        </Tag>
      </TrapCard>

      <TrapCard letter="C" value="81" letter2="E" value2="144" start={n(3, 0.05)} h={400}>
        <Eq x={36} y={20} start={n(3, 0.3)} tex={String.raw`${b9('9')}^2 + ${a12('12')}^2 = 225`} />
        <Eq x={36} y={130} start={n(3, 0.6)} color={C.red} tex={String.raw`${b9('9')}^2 = 81 \qquad ${a12('12')}^2 = 144`} />
        <Tag x={36} y={265} color={C.red} start={n(4, 0.3)} size={46}>
          a step, not the area
        </Tag>
      </TrapCard>
    </>
  );
};

// ----- Variant -----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <FigH g={V} t9="8" t12="?" t15="17" l15={ease(f, at(scene, 0, 0.5), 10)} c12={C.red} />
      </Stage>
      <Eq y={300} start={at(scene, 1, 0.4)} size={60} tex={String.raw`\text{total shaded} = \,?`} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const end4 = n(3, 0.93);
  const out = n(2, 0.0);
  const green = ease(f, n(2, 0.15), 14);
  const q = 1 - ease(f, n(1, 0.6), 8);
  const fifteen = ease(f, n(1, 0.6), 8);
  return (
    <>
      <Stage>
        <FigH g={V} t9="8" t12="" t15="17" l15={1} moonsG={green} triG={green}>
          <Label p={V.pLabB} text="?" color={C.red} size={48} opacity={q} />
          <Label p={V.pLabB} text="15" color={AMBER} size={48} opacity={fifteen} />
        </FigH>
      </Stage>
      <Confetti x={1750} y={640} start={end4} seed={11} />
      <Answer x={1750} y={640} value="60" start={end4} chime={CHIME} />
      <Eq y={180} until={out} start={n(0, 0.55)} tex={String.raw`${v15('17')}^2 - ${b9('8')}^2`} />
      <Eq y={290} until={out} start={n(1, 0.1)} tex={String.raw`289 - 64 = 225`} />
      <Eq y={400} until={out} start={n(1, 0.6)} tex={String.raw`225 = ${a12('15')}^2`} />
      <Eq y={180} start={n(2, 0.1)} tex={String.raw`\text{crescents} = \text{triangle}`} />
      <Eq y={295} start={n(2, 0.5)} tex={String.raw`\dfrac{1}{2} \times ${b9('8')} \times ${a12('15')}`} />
      <Eq y={450} start={n(3, 0.3)} color={C.green} tex={String.raw`= 60`} />
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const cardOut = fadeTo(f, n(2, 0.02));
  const g2 = ease(f, n(1, 0.1), 14);
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Stage>
          <FigH l15={1} halfA={ease(f, n(0, 0.2), 14) * (1 - g2)} halfB={ease(f, n(0, 0.3), 14) * (1 - g2)} bigHi={ease(f, n(0, 0.45), 14)} bigT={ease(f, n(0, 0.45), 14) * (1 - g2)} moonsG={g2} triG={g2} />
        </Stage>
        <Eq y={200} start={n(0, 0.35)} until={n(1, 0.15)} tex={String.raw`${b9('\\text{half on leg}')} + ${a12('\\text{half on leg}')} = ${v15('\\text{big half}')}`} size={48} />
        <Eq y={200} start={n(1, 0.2)} tex={String.raw`\text{crescents} = \text{triangle}`} />
        <Tag x={PX} y={420} w={870} color={VIOLET} start={n(1, 0.5)} size={46}>
          small ones bulge out, big one bulges in
        </Tag>
      </div>
      <SignOff start={n(2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={n(2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(true),
  hyp: Hyp,
  halves: Halves,
  outline: Outline,
  caps: Caps,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Stage>
          <FigH g={V} t9="8" t12="?" t15="17" l15={1} c12={C.red} />
        </Stage>
        <Countdown scene={scene} seconds={5} x={1420} y={390} tick={TICK} />
        <div style={{ position: 'absolute', left: PX, top: 640, ...fadeUp(f, 6) }}>
          <Tex tex={String.raw`\text{total shaded} = \,?`} size={56} />
        </div>
      </>
    );
  },
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the crescents figure and "Measure the Moons". No 15, no caps, no 54.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[<span key="a">Measure</span>, <span key="b">the <span style={{ color: C.red }}>Moons</span></span>]}
  >
    <svg viewBox="70 280 860 520" style={{ width: '100%', height: '100%' }}>
      <FigH sw={6} glow={0.7} />
    </svg>
  </ThumbFrame>
);
