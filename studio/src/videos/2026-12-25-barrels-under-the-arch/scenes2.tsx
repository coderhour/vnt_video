import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { BigV, Card, ChoiceRow, ChordV, Cr, Dt, Lbl, NEVER, PairV, Pulse, RA, Sg, Svg, TexAt, TICK, CHIME, U, V, W, win, Chip, type Pt } from './parts';

const L = at;
const O2 = V(0, 0), M2 = V(0, 7), F2 = V(0, 15), K2 = V(0, 25), P2 = V(8, 15), Q2 = V(-8, 15);

// ============================================================ sol2: the tallest spot
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const slide = f < l(4, 0.5) ? 0 : f < l(4, 0.75) ? ease(f, l(4, 0.5), 14) : 1 - ease(f, l(4, 0.78), 14);
  const ghostDx = 46 * slide;
  const pair = ease(f, l(5, 0.05), 12);
  const nine = win(f, l(4, 0.05), l(5, 0.0));
  return (
    <>
      <Svg>
        <BigV />
        <ChordV />
        <Sg a={M2} b={K2} color={C.muted} w={5} dash />
        <Sg a={O2} b={K2} color={C.violet} w={6} o={ease(f, l(1, 0.15), 12)} />
        <polyline points={`${O2[0] - 40},${O2[1]} ${O2[0] - 56},${O2[1]} ${O2[0] - 56},${K2[1]} ${O2[0] - 40},${K2[1]}`} stroke={C.violet} strokeWidth={6} fill="none" strokeLinecap="round" opacity={win(f, l(1, 0.15), l(4, 0))} />
        <Sg a={M2} b={K2} color={C.red} w={9} prog={ease(f, l(0, 0.3), 24)} o={1 - ease(f, l(1, 0.15), 8)} />
        <Sg a={M2} b={K2} color={C.green} w={10} o={ease(f, l(1, 0.7), 12)} />
        <polygon points={`${K2[0]},${K2[1] - 4} ${K2[0] - 14},${K2[1] + 26} ${K2[0] + 14},${K2[1] + 26}`} fill={C.red} opacity={ease(f, l(0, 0.3), 12) * (1 - ease(f, l(1, 0.15), 8))} />
        <Dt p={O2} r={13} /><Dt p={M2} r={10} o={ease(f, l(1, 0.4), 8)} /><Dt p={K2} r={11} color={C.green} o={ease(f, l(1, 0.1), 8)} />
        {/* r = 9 circle, drawn at its final size (never grown) */}
        <Cr c={V(0, 16)} r={162} color={C.violet} w={7} fill="none" dash o={nine} />
        <Pulse p={M2} start={l(4, 0.3)} color={C.violet} />
        <Pulse p={K2} start={l(4, 0.3)} color={C.violet} />
        <Cr c={[480 + ghostDx, 432]} r={162} color={C.red} w={7} fill="none" dash o={slide > 0.02 ? 0.9 : 0} />
        <PairV o={pair} />
        <Dt p={P2} color={C.primary} r={11} o={pair} /><Dt p={Q2} color={C.primary} r={11} o={pair} />
      </Svg>
      <Lbl x={K2[0] + 40} y={K2[1] + 150} w={100} size={96} color={C.red} start={l(0, 0.3)} end={l(1, 0.15)}>?</Lbl>
      <Lbl x={O2[0] - 66} y={440} w={80} align="right" size={52} color={C.violet} start={l(1, 0.15)} end={l(4, 0)}>25</Lbl>
      <Lbl x={O2[0] - 20} y={640} w={80} align="right" size={52} color={C.violet} start={l(1, 0.4)}>7</Lbl>
      <Lbl x={M2[0] + 18} y={410} w={420} size={48} color={C.green} start={l(1, 0.7)} end={l(4, 0.0)}>25 − 7 = 18</Lbl>
      <Lbl x={760} y={270} w={300} size={48} color={C.red} start={l(4, 0.62)} end={l(4, 0.85)}>too far!</Lbl>
      <ChoiceRow x={960} y={110} light={() => NEVER} cross={(i) => (i >= 2 ? l(3, 0.35 + (i - 2) * 0.22) : i === 1 ? l(5, 0.6) : NEVER)} green={l(5, 0.8)} />
      <TexAt x={980} y={260} size={64} start={l(2, 0.3)} tex="2r \le 18" />
      <TexAt x={980} y={350} size={64} start={l(2, 0.6)} tex="r \le 9" color={C.green} />
      <TexAt x={980} y={460} size={64} start={l(5, 0.2)} tex="r < 9" color={C.red} />
      <Chip x={980} y={620} color={C.violet} size={46} solid start={l(6, 0.1)}>choices → tallest spot</Chip>
      <Chip x={980} y={720} color={C.primary} size={46} solid start={l(6, 0.55)}>no choices → triangle</Chip>
    </>
  );
};

// ============================================================ traps
const D: React.FC<{ r?: number; o?: number }> = ({ o = 1 }) => (
  <>
    <circle cx={440} cy={480} r={350} fill="none" stroke={C.ink} strokeWidth={6} opacity={o} />
    <Sg a={U(-24, 7)} b={U(24, 7)} w={11} o={o} />
  </>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const v2a = win(f, 0, l(2, 0));
  const v1 = win(f, l(2, 0), l(3, 0));
  const v2b = win(f, l(3, 0));
  const single = win(f, 0, l(1, 0));
  const pairO = win(f, l(1, 0));
  return (
    <>
      <Svg>
        <g opacity={v2a + v2b > 0 ? Math.max(v2a, v2b) : 0}>
          <BigV />
          <ChordV />
        </g>
        <Cr c={V(0, 16)} r={162} color={C.red} w={9} fill="rgba(239,67,67,0.10)" o={single} />
        <Dt p={V(0, 16)} color={C.red} r={11} o={single} />
        <Sg a={V(0, 16)} b={V(0, 25)} color={C.red} w={7} o={single * ease(f, l(0, 0.55), 12)} dash />
        <g opacity={Math.min(pairO, v2a + v2b)}><PairV o={1} /></g>
        {/* trap E: a diameter across one small circle */}
        <Sg a={V(8, 15)} b={V(16, 15)} color={C.red} w={9} o={ease(f, l(4, 0.55), 12)} />
        <Sg a={V(0, 15)} b={V(8, 15)} color={C.red} w={9} o={ease(f, l(4, 0.55), 12)} />
        {/* View 1: two circles of radius 12 in the BIGGER region */}
        <g opacity={v1}>
          <D />
          <Cr c={U(-12, -5)} r={168} color={C.green} w={8} fill="rgba(33,196,93,0.10)" />
          <Cr c={U(12, -5)} r={168} color={C.green} w={8} fill="rgba(33,196,93,0.10)" />
          <Sg a={U(12, -5)} b={U(24, -5)} color={C.red} w={7} />
        </g>
      </Svg>
      <Lbl x={V(0, 16)[0] + 14} y={V(0, 20.5)[1] - 30} w={160} size={52} color={C.red} start={l(0, 0.35)} end={l(1, 0)}>9</Lbl>
      <Lbl x={U(18, -5)[0] - 40} y={U(18, -5)[1] - 66} w={100} align="center" size={52} color={C.red} start={l(2, 0.45)} end={l(3, 0)}>12</Lbl>
      <Lbl x={P2[0]} y={466} w={260} align="center" size={48} color={C.red} start={l(4, 0.6)}>16 = 2 × 8</Lbl>
      {/* B */}
      <Card x={980} y={130} w={880} start={l(0, 0.2)} end={l(1, 0)} border={C.red} size={44}>B: one circle, standing in the middle</Card>
      <TexAt x={980} y={290} size={60} start={l(0, 0.55)} end={l(1, 0)} tex="7 + 2r = 25" />
      <TexAt x={980} y={380} size={60} start={l(0, 0.75)} end={l(1, 0)} tex="r = 9" color={C.red} />
      {/* C */}
      <Card x={980} y={130} w={880} start={l(1, 0.1)} end={l(3, 0)} border={C.red} size={44}>C: a sign slip</Card>
      <TexAt x={980} y={260} size={56} start={l(1, 0.3)} end={l(2, 0)} tex="r^2 + (7 \,\textcolor{#ef4343}{-}\, r)^2 = (25 - r)^2" />
      <TexAt x={980} y={350} size={64} start={l(1, 0.7)} end={l(2, 0)} tex="r = 12" color={C.red} />
      <Card x={980} y={290} w={880} start={l(2, 0.4)} end={l(3, 0)} border={C.green} size={50}>bigger region: 12 ✓</Card>
      {/* D */}
      <Card x={980} y={130} w={880} start={l(3, 0.05)} end={l(4, 0)} border={C.red} size={44}>D: double the seven</Card>
      <TexAt x={980} y={250} size={60} start={l(3, 0.15)} end={l(4, 0)} tex="2 \times 7 = 14" />
      <TexAt x={980} y={340} size={60} start={l(3, 0.5)} end={l(4, 0)} tex="2 \times 14 = 28 > 18" color={C.red} />
      <Bars start={l(3, 0.6)} end={l(4, 0)} />
      {/* E */}
      <Card x={980} y={130} w={880} start={l(4, 0.05)} border={C.red} size={44}>E: the diameter, not the radius</Card>
      <TexAt x={980} y={260} size={60} start={l(4, 0.2)} tex="48 \div 3 = 16" />
      <TexAt x={980} y={350} size={60} start={l(4, 0.55)} tex="16 = 2 \times 8" color={C.red} />
    </>
  );
};
const Bars: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start + 4, 20);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 980, top: 470, width: 450 * p, height: 40, borderRadius: 20, background: C.green }} />
      <Lbl x={980 + 470} y={462} w={400} size={44} color={C.green} start={start + 14}>18 (the arch)</Lbl>
      <div style={{ position: 'absolute', left: 980, top: 560, width: 700 * p, height: 40, borderRadius: 20, background: C.red }} />
      <Lbl x={980 + 720} y={552} w={300} size={44} color={C.red} start={start + 20}>28</Lbl>
    </div>
  );
};

// ============================================================ variant (View 3)
const O3 = W(0, 0);
const Fig3: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g opacity={o}>
    <circle cx={440} cy={480} r={352} fill="none" stroke={C.ink} strokeWidth={6} />
    <Sg a={W(-Math.sqrt(63), 1)} b={W(Math.sqrt(63), 1)} w={11} />
    <Cr c={W(-3, 4)} r={132} />
    <Cr c={W(3, 4)} r={132} />
  </g>
);
const VQ: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ position: 'absolute', left: 960, top: 100, width: 920, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <b>Radius <Tex tex="8" size={size} />, chord <Tex tex="1" size={size} /> from the center.</b> Two equal circles in the smaller region touch each other, the chord, and the arc. Radius = ?
  </div>
);
export const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const rp = ease(f, l(0, 0.35), 16);
  const touch: Pt[] = [W(0, 4), W(-3, 1), W(3, 1), W(-4.8, 6.4), W(4.8, 6.4)];
  return (
    <>
      <Svg>
        <Fig3 o={ease(f, 0, 12)} />
        <Dt p={O3} o={ease(f, l(0, 0.3), 8)} />
        <Sg a={O3} b={[O3[0] - 249, O3[1] + 249]} w={7} prog={rp} />
        <Sg a={O3} b={W(0, 1)} w={7} color={C.violet} prog={ease(f, l(0, 0.7), 12)} />
        {touch.map((p, i) => <Pulse key={i} p={p} start={l(1, 0.45) + i * 12} />)}
      </Svg>
      <Lbl x={O3[0] - 190} y={O3[1] + 100} w={100} align="center" size={52} start={l(0, 0.45)}>8</Lbl>
      <Lbl x={O3[0] + 24} y={444} w={60} size={52} color={C.violet} start={l(0, 0.75)}>1</Lbl>
      <VQ size={40} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig3 /></Svg>
    <VQ size={36} />
    <Countdown scene={scene} seconds={5} x={1420} y={610} tick={TICK} />
  </>
);
export const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const A3 = W(0, 0), F3 = W(0, 4), P3 = W(3, 4);
  const tri = ease(f, l(0, 0.1), 16);
  const fin = l(3, 0.0);
  return (
    <>
      <Svg>
        <Fig3 />
        <polygon points={`${A3} ${F3} ${P3}`} fill={C.violet} opacity={0.2 * tri} />
        <Sg a={A3} b={F3} color={C.violet} w={8} o={tri} />
        <Sg a={F3} b={P3} color={C.violet} w={8} o={tri} />
        <Sg a={A3} b={P3} color={C.violet} w={8} o={tri} />
        <RA v={F3} d1={[1, 0]} d2={[0, 1]} o={tri} s={22} />
        <Dt p={A3} /><Dt p={P3} color={C.primary} /><Dt p={F3} r={9} />
      </Svg>
      <Lbl x={F3[0] - 22} y={345} w={160} align="right" size={52} color={C.violet} start={l(0, 0.4)} end={fin}>1 + r</Lbl>
      <Lbl x={F3[0] - 22} y={345} w={160} align="right" size={52} color={C.violet} start={fin + 4}>4</Lbl>
      <Lbl x={F3[0] + 66} y={F3[1] - 66} w={100} align="center" size={52} color={C.violet} start={l(0, 0.15)} end={fin}>r</Lbl>
      <Lbl x={F3[0] + 66} y={F3[1] - 66} w={100} align="center" size={52} color={C.violet} start={fin + 4}>3</Lbl>
      <Lbl x={A3[0] + 44} y={446} w={200} size={52} color={C.violet} start={l(0, 0.65)} end={fin}>8 − r</Lbl>
      <Lbl x={A3[0] + 44} y={446} w={200} size={52} color={C.violet} start={fin + 4}>5</Lbl>
      <TexAt x={980} y={130} size={56} start={l(1, 0.15)} end={fin} tex="r^2 + (1+r)^2 = (8-r)^2" />
      <TexAt x={980} y={225} size={52} start={l(1, 0.5)} end={fin} tex="2r^2 + 2r + 1 = 64 - 16r + r^2" />
      <TexAt x={980} y={320} size={56} start={l(1, 0.85)} tex="r^2 + 18r = 63" />
      <TexAt x={980} y={415} size={56} start={l(2, 0.3)} tex="r(r + 18) = 63" />
      <TexAt x={980} y={510} size={56} start={l(2, 0.65)} color={C.green} tex="3 \times 21 = 63 \;\checkmark" />
      <TexAt x={980} y={620} size={64} start={l(3, 0.12)} color={C.green} tex="r = 3" />
      <TexAt x={980} y={720} size={52} start={l(3, 0.6)} tex="3^2 + 4^2 = 5^2" />
      <Answer x={1700} y={640} value="3" start={l(3, 1.0)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const glow = ease(f, l(1, 0.55), 20);
  return (
    <>
      <Svg>
        <BigV />
        <ChordV />
        <PairV o={0.8} />
        <polygon points={`${O2} ${F2} ${P2}`} fill={C.violet} opacity={0.12 + 0.3 * glow} />
        <Sg a={Q2} b={P2} color={C.red} w={9} o={ease(f, l(0, 0.3), 14)} />
        <Sg a={O2} b={P2} color={C.violet} w={9} o={ease(f, l(1, 0.1), 14)} />
        <Sg a={O2} b={F2} color={C.violet} w={8} o={glow} /><Sg a={F2} b={P2} color={C.violet} w={8} o={glow} />
        <RA v={F2} d1={[1, 0]} d2={[0, 1]} o={glow} />
        <Dt p={O2} r={13} /><Dt p={P2} color={C.primary} r={13} /><Dt p={Q2} color={C.primary} r={13} />
      </Svg>
      <Lbl x={F2[0]} y={F2[1] - 72} w={200} align="center" size={52} color={C.red} start={l(0, 0.4)} end={l(1, 0)}>8 + 8</Lbl>
      <Lbl x={O2[0] + 98} y={606} w={260} size={52} color={C.violet} start={l(1, 0.2)}>25 − 8</Lbl>
      <Card x={980} y={170} w={880} start={l(0, 0.3)} border={C.red} size={50}>touch from outside: <b>add</b> the radii</Card>
      <Card x={980} y={360} w={880} start={l(1, 0.1)} border={C.violet} size={50}>touch from inside: <b>subtract</b>, then find the triangle</Card>
      <SignOff start={l(2, 0.1)} text="See you at the next one!" />
    </>
  );
};
void [Chip, NEVER];
