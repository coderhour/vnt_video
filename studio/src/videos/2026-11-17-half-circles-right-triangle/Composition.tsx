import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-17-half-circles-right-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);


const GREY = '#d9d9d9';
const DARKGREY = '#8d93a5';
const BLUE = C.blue;
const AMBER = C.amber;
const VIOLET = C.violet;
const GREEN = C.primary;
const PX = 1000; // right panel x
const CHOICES = ['27', '36', '54', '72', '108'];

const tc = (col: string, s: string) => String.raw`\textcolor{${col}}{${s}}`;
const b9 = (s = '9') => tc(BLUE, s);
const a12 = (s = '12') => tc(AMBER, s);
const v15 = (s = '15') => tc(VIOLET, s);
const g54 = (s = '54') => tc(GREEN, s);

const pulse = (f: number, s: number, d = 24) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};

// ---------- geometry (screen coordinates, y down; 1 unit = 48 px) ----------
const f2 = (n: number) => Math.round(n * 100) / 100;
const pt = (p: Pt) => `${f2(p[0])} ${f2(p[1])}`;

/** Right triangle with the vertical leg a (C to A) and the horizontal leg b (C to B), plus the three half circles. */
const geo = (a: number, b: number) => {
  const Cc: Pt = [320, 540];
  const A: Pt = [320, 540 - 48 * a];
  const B: Pt = [320 + 48 * b, 540];
  const c = Math.hypot(a, b);
  const r1 = 24 * a;
  const r2 = 24 * b;
  const R = 24 * c;
  const arc = (p: Pt, q: Pt, r: number) => `M ${pt(p)} A ${f2(r)} ${f2(r)} 0 0 0 ${pt(q)}`;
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
  return {
    a, b, c, A, B, C: Cc, r1, r2, R,
    leftArc, botArc, bigArc, bigArcA, bigArcB, leftHalf, botHalf, bigHalf, capA, capB,
    moonA: `${leftHalf} ${capA}`,
    moonB: `${botHalf} ${capB}`,
    tri: `M ${pt(A)} L ${pt(Cc)} L ${pt(B)} Z`,
    mid: [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2] as Pt,
    botC: [320 + 24 * b, 540] as Pt,
    leftC: [320, 540 - 24 * a] as Pt,
  };
};
type G = ReturnType<typeof geo>;
const H = geo(9, 12);
const V = geo(5, 12); // the variant: legs 5 and 12, longest side 13 (its second leg is never shown before the answer)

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
  halfB?: number; // whole bottom half circle tints amber
  bigT?: number; // big half circle pale violet
  tri?: number; // triangle pale green (over the violet)
  capsT?: number; // caps darker violet
  capA?: number; // flash cap A
  capB?: number;
  capAColor?: string;
  capBColor?: string;
  moonA?: number; // moon A tint (blue)
  moonB?: number; // moon B tint (amber)
  moonsG?: number; // both moons green
  triG?: number; // triangle green (stronger)
  hlA?: number; // left arc outline blue
  hlB?: number; // bottom arc outline amber
  bigHi?: number; // big arc violet
  bigTr?: number; // how much of the big arc is drawn
  legA?: number; // leg CA blue
  legB?: number; // leg CB amber
  hyp?: number; // hypotenuse violet
  ink?: number; // moon outlines re-traced in thick ink
  sides?: number; // red trace around the triangle
  p9?: number;
  p12?: number;
  l9?: number;
  l12?: number;
  l15?: number;
  t9?: string;
  t12?: string;
  t15?: string;
  c9?: string;
  c12?: string;
  c15?: string;
  cDot?: number;
  children?: React.ReactNode;
};

/** Figure H (or V): grey small half circles, the big white half circle on top, triangle inside. Returns a <g> to put inside a <Stage>. */
const FigH: React.FC<FigProps> = ({
  g = H, k = 1, tx = 0, ty = 0, sw = 3, glow = 0, halfA = 0, halfB = 0, bigT = 0, tri = 0, capsT = 0, capA = 0, capB = 0, capAColor = BLUE, capBColor = AMBER,
  moonA = 0, moonB = 0, moonsG = 0, triG = 0, hlA = 0, hlB = 0, bigHi = 0, bigTr = 1, legA = 0, legB = 0, hyp = 0, ink = 0, sides = 0,
  p9 = 0, p12 = 0, l9 = 1, l12 = 1, l15 = 0, t9 = '9', t12 = '12', t15 = '15', c9 = BLUE, c12 = AMBER, c15 = VIOLET, cDot = 0, children,
}) => {
  const ls = 48 / k;
  const nrm = (g.a ** 2 + g.b ** 2) ** 0.5;
  const p15: Pt = [g.mid[0] + 55 * (g.a / nrm), g.mid[1] - 55 * (g.b / nrm)];
  const m = 34;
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
      <path d={g.capA} fill={capAColor} opacity={0.55 * capA} />
      <path d={g.capB} fill={capBColor} opacity={0.55 * capB} />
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
      <Trace d={g.leftArc} color={C.ink} width={sw * 3} p={ink} />
      <Trace d={g.bigArcA} color={C.ink} width={sw * 3} p={ink} />
      <Trace d={g.botArc} color={C.ink} width={sw * 3} p={ink} />
      <Trace d={g.bigArcB} color={C.ink} width={sw * 3} p={ink} />
      <Trace d={g.leftArc} color={BLUE} width={sw * 3} opacity={hlA} />
      <Trace d={g.botArc} color={AMBER} width={sw * 3} opacity={hlB} />
      <Trace d={g.bigArc} color={VIOLET} width={sw * 3} p={bigTr} opacity={Math.max(bigHi, bigTr < 1 ? 1 : 0)} />
      <Seg a={g.C} b={g.A} color={BLUE} width={sw * 3} opacity={legA} />
      <Seg a={g.C} b={g.B} color={AMBER} width={sw * 3} opacity={legB} />
      <Seg a={g.A} b={g.B} color={VIOLET} width={sw * 3} opacity={hyp} />
      <Trace d={`M ${pt(g.C)} L ${pt(g.A)} L ${pt(g.B)} Z`} color={C.red} width={sw * 3.4} p={sides} />
      <path d={`M ${g.C[0] + m} ${g.C[1]} L ${g.C[0] + m} ${g.C[1] - m} L ${g.C[0]} ${g.C[1] - m}`} fill="none" stroke={C.ink} strokeWidth={sw * 1.4} strokeLinejoin="round" />
      {cDot > 0 && (
        <>
          <circle cx={g.C[0]} cy={g.C[1]} r={26} fill={VIOLET} opacity={0.35 * cDot} />
          <circle cx={g.C[0]} cy={g.C[1]} r={11} fill={VIOLET} opacity={Math.min(1, cDot * 2)} />
        </>
      )}
      <Label p={[g.C[0] + 42, (g.A[1] + g.C[1]) / 2 + 6]} text={t9} color={c9} size={ls} opacity={l9} scale={1 + 0.3 * p9} />
      <Label p={[g.botC[0], g.C[1] - 36]} text={t12} color={c12} size={ls} opacity={l12} scale={1 + 0.3 * p12} />
      <Label p={p15} text={t15} color={c15} size={ls} opacity={l15} />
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
const SUM_TEX = String.raw`${b9('\\dfrac{81}{8}\\pi').replace(/\\\\/g, '\\')} + ${a12('\\dfrac{144}{8}\\pi').replace(/\\\\/g, '\\')} = ${v15('\\dfrac{225}{8}\\pi').replace(/\\\\/g, '\\')}`;
const SumChip: React.FC<{ start: number; hot?: number }> = ({ start, hot = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: 104, background: C.card, borderRadius: 24, padding: '4px 26px', whiteSpace: 'nowrap', border: `5px solid ${hot > 0.05 ? VIOLET : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <Tex tex={SUM_TEX} size={44} />
    </div>
  );
};

const ChoicePanel: React.FC<{ x: number; y: number; start?: (i: number) => number; good?: number; hot?: number }> = ({ x, y, start = () => 0, good = 0, hot = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, display: 'flex', flexWrap: 'nowrap', gap: 12 }}>
      {CHOICES.map((c, i) => {
        const g = i === 2 ? good : 0;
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
  const glow = Math.max(pulse(f, L(0.1), 34), pulse(f, L(0.3), 34));
  const ink = ease(f, L(0.4), 44) * (1 - ease(f, L(0.9), 10));
  const chip = ease(f, L(0.8), 10);
  return (
    <>
      <Stage>
        <FigH glow={glow} ink={ink} />
      </Stage>
      <div style={{ position: 'absolute', left: 1130, top: 270, width: 300, height: 260, borderRadius: 40, background: C.card, boxShadow: '0 8px 30px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: chip, transform: `scale(${0.7 + 0.3 * chip})` }}>
        <Tex tex="\pi" size={190} color={C.red} />
        <svg width={300} height={260} viewBox="0 0 300 260" style={{ position: 'absolute', inset: 0 }}>
          <line x1={50} y1={215} x2={250} y2={45} stroke={C.red} strokeWidth={20} strokeLinecap="round" />
        </svg>
      </div>
    </>
  );
};

const QUESTION = 'A right triangle has legs 9 and 12. Half circles are drawn outward on the two legs, and a half circle is drawn on the longest side, toward the right angle. What is the total area of the two shaded regions?';

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void QUESTION;
  return (
    <>
      <Stage>
        <FigH
          p9={pulse(f, at(scene, 0, 0.45), 36)}
          p12={pulse(f, at(scene, 0, 0.75), 36)}
          hlA={ease(f, at(scene, 1, 0.3), 14) * (1 - ease(f, at(scene, 2, 0.05), 10))}
          hlB={ease(f, at(scene, 1, 0.6), 14) * (1 - ease(f, at(scene, 2, 0.05), 10))}
          bigTr={f >= at(scene, 2, 0.2) && f < at(scene, 3, 0) ? Math.min(0.999, ease(f, at(scene, 2, 0.2), 40)) : 1}
          bigHi={f >= at(scene, 2, 0.2) && f < at(scene, 3, 0) ? 1 : 0}
          glow={pulse(f, at(scene, 3, 0.1), 50)}
        />
      </Stage>
      <div style={{ position: 'absolute', left: PX - 40, top: 150, width: 920, background: C.card, borderRadius: 32, padding: '26px 38px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        A right triangle has <Mark on={at(scene, 0, 0.4)}>legs 9 and 12</Mark>. Half circles are drawn outward <Mark on={at(scene, 1, 0.25)}>on the two legs</Mark>, and a half circle is drawn on the{' '}
        <Mark on={at(scene, 2, 0.15)}>longest side, toward the right angle</Mark>. What is the <Mark on={at(scene, 3, 0.05)}>total area of the two shaded regions</Mark>?
      </div>
      <ChoicePanel x={PX - 40} y={690} start={(i) => at(scene, 3, 0.55 + i * 0.07)} />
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
      <Tag x={430} y={560} color={VIOLET} start={at(scene, 0, 0.1)} until={at(scene, 1, 0.02)} size={46}>
        on the big arc
      </Tag>
      <Eq y={300} start={at(scene, 2, 0.35)} size={60} tex={String.raw`\text{moons, total} = \,?`} />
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
        <Tex tex={String.raw`\text{moons, total} = \,?`} size={56} />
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
        <FigH l15={ease(useCurrentFrame(), at(scene, 2, 0.5), 10)} hyp={0} />
      </Stage>
      <Eq y={180} start={at(scene, 0, 0.55)} tex={String.raw`${b9()}^2 + ${a12()}^2`} />
      <Eq y={300} start={at(scene, 1, 0.1)} tex={String.raw`${b9('81')} + ${a12('144')} = ${v15('225')}`} />
      <Eq y={420} start={at(scene, 2, 0.1)} tex={String.raw`${v15('225')} = ${v15('15')}^2`} />
      <Eq y={540} start={at(scene, 2, 0.6)} tex={String.raw`\text{longest side} = ${v15()}`} />
    </>
  );
};

const Halves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const g1 = n(3, 0); // group 1 clears
  const g2 = n(5, 0);
  const g3 = n(6, 0);
  const rad = ease(f, n(1, 0.45), 20);
  const radOut = 1 - ease(f, n(3, 0), 10);
  const bigGlow = pulse(f, n(9, 0.45), 40);
  const smallGlow = pulse(f, n(9, 0.1), 40);
  const eqBadge = ease(f, n(9, 0.6), 10);
  return (
    <>
      <Stage>
        <FigH
          l15={1}
          halfB={ease(f, n(2, 0.5), 14)}
          halfA={Math.max(ease(f, n(6, 0.5), 14), smallGlow * 0.8)}
          bigT={bigGlow}
          bigHi={Math.max(ease(f, n(7, 0.5), 14) * (1 - ease(f, n(8, 0), 10)), bigGlow)}
        >
          <Seg a={[608, 540]} b={[608, 540 + 288]} color={AMBER} width={9} progress={rad} opacity={radOut} />
          <Label p={[650, 760]} text="6" color={AMBER} size={52} opacity={ease(f, n(1, 0.5), 8) * radOut} />
        </FigH>
      </Stage>
      {/* group 1: the circle formula, radius 6, 18 pi */}
      <Eq y={165} until={g1} start={n(0, 0.45)} tex={String.raw`\text{circle} = \pi \times r \times r`} />
      <Eq y={275} until={g1} start={n(0, 0.8)} tex={String.raw`\text{half circle} = \dfrac{1}{2} \times \text{circle}`} />
      <Eq y={415} until={g1} start={n(1, 0.5)} tex={String.raw`r = ${a12()} \div 2 = ${a12('6')}`} />
      <Eq y={530} until={g1} start={n(2, 0.1)} tex={String.raw`\pi \times ${a12('6')} \times ${a12('6')} = ${a12('36')}\pi`} />
      <Eq y={640} until={g1} start={n(2, 0.6)} tex={String.raw`\dfrac{${a12('36')}\pi}{2} = ${a12('18')}\pi`} />
      {/* group 2: the shortcut */}
      <Eq y={182} until={g2} start={n(3, 0.4)} tex={String.raw`\text{half circle} = \dfrac{\pi}{8} \times \text{side} \times \text{side}`} size={54} />
      <Boxed x={PX - 24} y={166} w={850} h={140} start={n(3, 0.85)} until={g2} />
      <Eq y={345} until={g2} start={n(4, 0.15)} tex={String.raw`\left(\text{side} \div 2\right)^2 = \dfrac{\text{side}^2}{4}`} />
      <Eq y={505} until={g2} start={n(4, 0.55)} tex={String.raw`\dfrac{1}{2} \times \dfrac{1}{4} = \dfrac{1}{8}`} />
      {/* group 3: check and the legend */}
      <Eq y={170} until={g3} start={n(5, 0.1)} tex={String.raw`${a12()} \times ${a12()} = ${a12('144')}`} />
      <Eq y={280} until={g3} start={n(5, 0.55)} tex={String.raw`\dfrac{${a12('144')}}{8} = ${a12('18')}\ \checkmark`} />
      <Legend y={440} color={AMBER} start={n(5, 0.88)} tex={String.raw`${a12('\\dfrac{144}{8}\\pi').replace(/\\\\/g, '\\')}`} />
      <Legend y={550} color={BLUE} start={n(6, 0.35)} tex={String.raw`${b9('9')} \times ${b9('9')} = ${b9('81')} \;\to\; ${b9('\\dfrac{81}{8}\\pi').replace(/\\\\/g, '\\')}`} />
      <Legend y={660} color={VIOLET} start={n(7, 0.35)} tex={String.raw`${v15('15')} \times ${v15('15')} = ${v15('225')} \;\to\; ${v15('\\dfrac{225}{8}\\pi').replace(/\\\\/g, '\\')}`} />
      <Eq y={165} start={n(8, 0.3)} tex={String.raw`${b9('81')} + ${a12('144')} = ${v15('225')}`} />
      <Eq y={280} start={n(9, 0.05)} tex={SUM_TEX} size={50} />
      <div style={{ position: 'absolute', left: 1720, top: 320, width: 110, height: 110, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: eqBadge, transform: `scale(${0.7 + 0.3 * eqBadge})` }}>=</div>
    </>
  );
};

const Caps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const big = ease(f, n(0, 0.15), 14);
  const tri = ease(f, n(0, 0.5), 14);
  const lab = ease(f, n(0, 0.75), 10);
  const aOn = ease(f, n(1, 0.1), 8) * (1 - ease(f, n(1, 0.45), 8));
  const bOn = ease(f, n(1, 0.5), 8) * (1 - ease(f, n(2, 0), 10));
  const aPulse = Math.max(pulse(f, n(1, 0.1), 28), 0);
  const bPulse = pulse(f, n(1, 0.5), 28);
  return (
    <>
      <Stage>
        <FigH
          l15={1}
          bigT={big}
          tri={tri}
          capsT={tri}
          capA={aPulse}
          capB={bPulse}
          legA={aOn}
          legB={bOn}
          halfA={aOn * 0.6}
          halfB={bOn * 0.6}
        >
          <g opacity={lab}>
            <Seg a={[196, 324]} b={[284, 324]} color={VIOLET} width={5} />
            <Label p={[176, 324]} text="cap" color={VIOLET} size={44} />
            <Seg a={[608, 722]} b={[608, 672]} color={VIOLET} width={5} />
            <Label p={[608, 765]} text="cap" color={VIOLET} size={44} />
          </g>
          <Label p={[512, 400]} text="54" color={GREEN} size={80} opacity={ease(f, n(2, 0.6), 10)} />
        </FigH>
      </Stage>
      <SumChip start={0} />
      <Eq y={245} start={n(2, 0.35)} tex={String.raw`\dfrac{1}{2} \times ${b9()} \times ${a12()} = ${g54()}`} />
      <Eq y={385} start={n(3, 0.4)} tex={String.raw`\text{caps} = ${v15('\\dfrac{225}{8}\\pi').replace(/\\\\/g, '\\')} - ${g54()}`} />
    </>
  );
};

const Shaded: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const cut = ease(f, n(0, 0.35), 20);
  const l5end = n(4, 0.93);
  const green = ease(f, n(4, 0.15), 14);
  const cancelOn = ease(f, n(3, 0.75), 10);
  const answer = ease(f, l5end, 10);
  return (
    <>
      <Stage>
        <FigH
          l15={1}
          bigT={1}
          tri={1}
          capsT={1 - cut}
          moonA={cut * (1 - green)}
          moonB={cut * (1 - green)}
          moonsG={green}
          halfA={pulse(f, n(1, 0.3), 40)}
          halfB={pulse(f, n(1, 0.3), 40)}
        />
      </Stage>
      <Confetti x={820} y={260} start={l5end} seed={7} />
      <Answer x={820} y={260} value="54" start={l5end} chime={CHIME} />
      <SumChip start={0} hot={pulse(f, n(1, 0.3), 40) > 0.3 ? 1 : 0} />
      <Eq y={240} size={50} start={n(2, 0.4)} tex={String.raw`\text{moons} = ${v15('\\dfrac{225}{8}\\pi').replace(/\\\\/g, '\\')} - \text{caps}`} />
      <Eq y={385} size={50} start={n(3, 0.2)} tex={String.raw`= \dfrac{225}{8}\pi - \left(\dfrac{225}{8}\pi - 54\right)`} />
      <Eq y={545} size={50} start={n(3, 0.5)} until={n(3, 0.75)} tex={String.raw`= \dfrac{225}{8}\pi - \dfrac{225}{8}\pi + 54`} />
      <Eq y={545} size={50} start={n(3, 0.75)} tex={String.raw`= \cancel{\dfrac{225\pi}{8}} - \cancel{\dfrac{225\pi}{8}} + 54`} />
      <Eq y={680} start={n(4, 0.1)} color={C.green} size={60} tex={String.raw`= 54`} />
      <ChoicePanel x={PX - 40} y={770} start={() => n(4, 0.4)} good={answer} />
      <div style={{ display: 'none' }}>{cancelOn}</div>
    </>
  );
};

// ----- Solution 2 -----

const Outline: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const g = H;
  const trace = ease(f, n(0, 0.3), 70);
  const fillA = ease(f, n(1, 0.25), 14) * (1 - ease(f, n(2, 0.25), 14));
  const fillB = ease(f, n(2, 0.25), 14) * (1 - ease(f, n(5, 0.3), 14));
  const fillG = ease(f, n(5, 0.3), 14);
  const outer = `${g.leftArc} ${g.botArc.replace(/^M [\d. ]+/, 'L ' + pt(g.C).replace(/^/, '') + ' M ' + pt(g.C) + ' ')}`;
  void outer;
  return (
    <>
      <Stage>
        {/* fills */}
        <path d={g.leftHalf} fill={BLUE} opacity={0.35 * fillA} />
        <path d={g.botHalf} fill={AMBER} opacity={0.35 * fillA} />
        <path d={g.tri} fill={GREEN} opacity={0.35 * fillA} />
        <path d={g.bigHalf} fill={VIOLET} opacity={0.28 * fillB} />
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
        {/* the whole outline, drawn thick: left arc, bottom arc, hypotenuse */}
        <Trace d={`${g.leftArc} ${g.botArc.replace(/^M \S+ \S+/, `M ${pt(g.C)}`)} L ${pt(g.A)}`} color={C.ink} width={12} p={trace} />
      </Stage>
      <Eq y={170} start={n(1, 0.3)} until={n(3, 0.45)} tex={String.raw`\text{triangle} + \text{small halves}`} />
      <Eq y={280} start={n(2, 0.3)} until={n(3, 0.4)} tex={String.raw`\phantom{= }\text{big half} + \text{moons}`} />
      <Eq y={170} start={n(3, 0.4)} until={n(4, 0.45)} tex={String.raw`\begin{array}{l}\text{triangle} + \text{small halves} \\[0.4em] =\ \text{big half} + \text{moons}\end{array}`} />
      <Eq y={170} start={n(4, 0.45)} until={n(5, 0.4)} tex={String.raw`\begin{array}{l}\text{triangle} \cancel{+ \text{small halves}} \\[0.4em] =\ \cancel{\text{big half} +} \text{moons}\end{array}`} />
      <Eq y={170} start={n(5, 0.4)} tex={String.raw`\begin{array}{l}\text{triangle} \\[0.4em] =\ \text{moons}\end{array}`} />
      <div style={{ position: 'absolute', left: PX, top: 400 }}>
        <Fade s={n(4, 0.05)}>
          <div style={{ background: C.card, borderRadius: 24, padding: '6px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <Tex tex={SUM_TEX} size={50} />
          </div>
        </Fade>
      </div>
      <Eq y={550} start={n(5, 0.4)} color={C.green} size={62} tex={String.raw`\text{triangle} = \text{moons} = 54`} />
      <Tag x={PX} y={690} w={860} color={VIOLET} start={n(6, 0.3)} size={48}>
        curvy parts match → cross them off, no π needed
      </Tag>
    </>
  );
};

// ----- Traps -----

const TK = 0.6;
const TX = 10;
const TY = 150;

const TrapCard: React.FC<{ letter: string; value: string; start: number; until?: number; h?: number; children: React.ReactNode }> = ({ letter, value, start, until, h = 300, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 640, top: 150, width: 1220, background: C.card, borderRadius: 32, overflow: 'hidden', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...s, opacity: (s.opacity as number) * (until === undefined ? 1 : 1 - ease(f, until, 10)) }}>
      <div style={{ background: C.red, color: '#fff', padding: '12px 36px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 900 }}>
        <span style={{ width: 66, height: 66, borderRadius: 18, background: '#fff', color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</span>
        <Tex tex={value} size={56} color="#fff" />
      </div>
      <div style={{ padding: '14px 36px 24px', height: h, position: 'relative' }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const sideTrace = ease(f, n(3, 0.1), 40) * (1 - ease(f, n(5, 0), 10));
  const inB = f >= n(3, 0) && f < n(5, 0);
  const inA = f >= n(1, 0) && f < n(3, 0);
  const inD = f >= n(5, 0) && f < n(7, 0);
  const total = ease(f, n(2, 0.3), 12);
  return (
    <>
      <Stage>
        <FigH
          k={TK}
          tx={TX}
          ty={TY}
          sw={4}
          l15={inB ? 1 : 0}
          moonA={inA ? (f >= n(2, 0) ? total : ease(f, n(1, 0.2), 12)) : 0}
          moonB={inA ? total : 0}
          sides={inB ? sideTrace : 0}
          legB={inD ? ease(f, n(5, 0.5), 12) : 0}
        />
      </Stage>

      <TrapCard letter="E" value="108" start={n(0, 0.05)} until={n(1, 0.0)}>
        <Eq x={36} y={30} start={n(0, 0.2)} color={C.red} tex={String.raw`9 \times 12 = 108`} />
        <Eq x={36} y={150} start={n(0, 0.55)} color={C.green} tex={String.raw`\dfrac{1}{2} \times 9 \times 12 = 54`} />
      </TrapCard>

      <TrapCard letter="A" value="27" start={n(1, 0.05)} until={n(3, 0.0)} h={380}>
        <Eq x={36} y={30} start={n(1, 0.2)} color={C.red} tex={String.raw`54 \div 2 = 27`} />
        <div style={{ position: 'absolute', left: 36, top: 160, width: 1150 }}>
          <Fade s={n(2, 0.1)}>
            <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.35 }}>
              What is the <span style={{ borderBottom: `7px solid ${C.red}`, fontWeight: 900 }}>total</span> area of the two shaded regions?
            </div>
          </Fade>
        </div>
        <Tag x={36} y={290} color={C.red} start={n(2, 0.45)} size={44}>
          the two moons are not the same size
        </Tag>
      </TrapCard>

      <TrapCard letter="B" value="36" start={n(3, 0.05)} until={n(5, 0.0)}>
        <Eq x={36} y={30} start={n(3, 0.45)} color={C.red} tex={String.raw`${b9()} + ${a12()} + ${v15()} = 36`} />
        <Tag x={36} y={160} color={C.red} start={n(4, 0.25)} size={46}>
          length, not area
        </Tag>
      </TrapCard>

      <TrapCard letter="D" value="72" start={n(5, 0.05)} until={n(7, 0.0)} h={420}>
        <Eq x={36} y={30} start={n(5, 0.35)} color={C.red} tex={String.raw`\dfrac{1}{2} \times ${a12()} \times ${a12()} = 72`} />
      </TrapCard>

      {/* L7: the real triangle (legs 9 and 12) next to the one the 72 uses (legs 12 and 12), inside the D card */}
      <Stage>
        <g opacity={ease(f, n(6, 0.15), 12) * (1 - ease(f, n(7, 0), 10))}>
          <path d="M 800 600 L 800 474 L 968 600 Z" fill={GREEN} opacity={0.2} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 800 600 L 800 474 L 968 600 Z" fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          <Label p={[760, 537]} text="9" color={BLUE} size={48} />
          <Label p={[884, 636]} text="12" color={AMBER} size={48} />
          <path d="M 1250 600 L 1250 432 L 1418 600 Z" fill={C.red} opacity={0.12} />
          <path d="M 1250 600 L 1250 432 L 1418 600 Z" fill="none" stroke={C.red} strokeWidth={5} strokeLinejoin="round" />
          <Label p={[1208, 516]} text="12" color={AMBER} size={48} />
          <Label p={[1334, 636]} text="12" color={AMBER} size={48} />
          <g stroke={C.red} strokeWidth={14} strokeLinecap="round" opacity={ease(f, n(6, 0.55), 10)}>
            <line x1={1520} y1={480} x2={1580} y2={540} />
            <line x1={1580} y1={480} x2={1520} y2={540} />
          </g>
        </g>
      </Stage>

      <Tag x={PX - 120} y={380} w={880} color={VIOLET} start={n(7, 0.25)} size={52}>
        half circles on a right triangle → Pythagoras on their areas
      </Tag>
    </>
  );
};

// ----- Variant -----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <FigH g={V} t9="5" t12="?" t15="13" l15={ease(f, at(scene, 0, 0.5), 10)} c12={C.red} />
      </Stage>
      <Eq y={300} start={at(scene, 1, 0.4)} size={60} tex={String.raw`\text{total shaded} = \,?`} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = (i: number, t = 0) => at(scene, i, t);
  const end2 = n(2, 0.93);
  const out = n(2, 0.0);
  const green = ease(f, n(2, 0.15), 14);
  const q = 1 - ease(f, n(1, 0.5), 8);
  const twelve = ease(f, n(1, 0.5), 8);
  const out4 = n(3, 0);
  void out4;
  return (
    <>
      <Stage>
        <FigH g={V} t9="5" t12="" t15="13" l15={1} moonsG={green} triG={green}>
          <Label p={[V.botC[0], V.C[1] - 36]} text="?" color={AMBER} size={48} opacity={q} />
          <Label p={[V.botC[0], V.C[1] - 36]} text="12" color={AMBER} size={48} opacity={twelve} />
        </FigH>
      </Stage>
      <Confetti x={840} y={240} start={end2} seed={11} />
      <Answer x={840} y={240} value="30" start={end2} chime={CHIME} />
      <Eq y={180} until={out} start={n(0, 0.55)} tex={String.raw`${v15('13')}^2 - ${b9('5')}^2`} />
      <Eq y={290} until={out} start={n(1, 0.1)} tex={String.raw`169 - 25 = 144`} />
      <Eq y={400} until={out} start={n(1, 0.5)} tex={String.raw`144 = ${a12('12')}^2`} />
      <Eq y={180} start={n(2, 0.1)} tex={String.raw`\text{moons} = \text{triangle}`} />
      <Eq y={295} start={n(2, 0.45)} tex={String.raw`\dfrac{1}{2} \times ${b9('5')} \times ${a12('12')}`} />
      <Eq y={470} start={n(3, 0.35)} color={C.primary} tex={String.raw`25 + 144 = 169 = 13^2\ \checkmark`} />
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
        <Eq y={200} start={n(0, 0.35)} until={n(1, 0.15)} tex={String.raw`${b9('\\text{half on leg}')} + ${a12('\\text{half on leg}')} = ${v15('\\text{big half}')}`.replace(/\\\\/g, '\\')} size={48} />
        <Eq y={200} start={n(1, 0.2)} tex={String.raw`\text{moons} = \text{triangle}`} />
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
  caps: Caps,
  shaded: Shaded,
  outline: Outline,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Stage>
          <FigH g={V} t9="5" t12="?" t15="13" l15={1} c12={C.red} />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the moons figure and "Where did π go?". No 54, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[<span key="a">Where did</span>, <span key="b"><span style={{ color: C.red }}>π</span> go?</span>]}
  >
    <svg viewBox="60 70 880 800" style={{ width: '100%', height: '100%' }}>
      <FigH sw={6} ink={0} bigHi={1} />
    </svg>
  </ThumbFrame>
);
