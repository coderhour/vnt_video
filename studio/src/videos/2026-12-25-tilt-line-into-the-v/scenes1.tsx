import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { aX, ALine, Axes, Card, CHIME, Choices5, Chip, Dot, G1, HitChip, HitDots, keys, Lbl, LineA, NEVER, OpenC, PL, Pin, QCard, Seg, Svg, TexAt, TICK, Vee, win, GOLD } from './parts';

const L = at;
const P1 = G1.P;
const Fig0: React.FC = () => <Svg><Axes /><Vee /><LineA a={0} /><Pin /></Svg>;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const pr = ease(f, L(scene, 1, 0.3), 24);
  const [sx, sy] = P1(7.2, 1);
  const up = `M ${sx} ${sy - 10} Q ${sx + 90} ${sy - 40} ${sx + 70} ${sy - 170}`;
  const dn = `M ${sx} ${sy + 10} Q ${sx + 90} ${sy + 40} ${sx + 70} ${sy + 170}`;
  return (
    <>
      <Svg>
        <Axes /><Vee /><LineA a={0} /><Pin />
        <Dot x={2} y={1} o={ease(f, L(scene, 0, 0.45), 10)} />
        <Dot x={4} y={1} o={ease(f, L(scene, 0, 0.62), 10)} />
        <g fill="none" stroke={C.red} strokeWidth={9} strokeLinecap="round">
          <path d={up} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pr} />
          <path d={dn} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pr} />
        </g>
        {pr > 0.9 && <path d={`M ${sx + 70} ${sy - 190} l -16 30 l 32 0 z`} fill={C.red} />}
        {pr > 0.9 && <path d={`M ${sx + 70} ${sy + 190} l -16 -30 l 32 0 z`} fill={C.red} />}
      </Svg>
      <Chip x={1000} y={300} color={C.green} solid size={64} start={L(scene, 0, 0.5)}>2 hits</Chip>
      <Lbl x={1000} y={450} w={880} size={56} color={C.muted} start={l1 + 40}>up or down?</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const marks = [L(scene, 1, 0.55), L(scene, 2, 0.35), L(scene, 3, 0.1)];
  return (
    <>
      <Fig0 />
      <QCard x={920} y={90} w={960} size={48} marks={marks} />
      <Choices5 x={920} y={560} size={50} w={960} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // no scale here: ticks would give away where p and q sit
  const y = 660, px = 1180, qx = 1620;
  const a = L(scene, 1, 0.1);
  return (
    <>
      <Fig0 />
      <Svg>
        <line x1={1000} y1={y} x2={1800} y2={y} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
        <line x1={px} y1={y} x2={qx} y2={y} stroke={C.violet} strokeWidth={16} strokeLinecap="round" opacity={ease(f, a + 20, 14)} />
        <OpenC x={px} y={y} o={ease(f, a, 10)} />
        <OpenC x={qx} y={y} o={ease(f, a + 6, 10)} />
        <path d={`M ${px} ${y - 60} v -26 h ${qx - px} v 26`} fill="none" stroke={C.ink} strokeWidth={5} opacity={ease(f, L(scene, 1, 0.6), 10)} />
      </Svg>
      <Chip x={960} y={110} color={C.green} size={52} start={L(scene, 0, 0.35)}>some a: 2 solutions</Chip>
      <Chip x={960} y={220} color={C.red} size={52} start={L(scene, 0, 0.6)}>other a: not 2</Chip>
      <TexAt x={1845} y={y - 40} w={80} size={56} color={C.muted} start={0} tex={'a'} />
      <TexAt x={px} y={y - 200} w={260} size={56} color={C.violet} start={a} tex={'p=?'} />
      <TexAt x={qx} y={y - 200} w={260} size={56} color={C.violet} start={a + 6} tex={'q=?'} />
      <TexAt x={(px + qx) / 2} y={y - 300} w={300} size={60} start={L(scene, 1, 0.6)} tex={'q-p'} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig0 />
    <QCard x={920} y={96} w={960} size={40} tight />
    <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-graph
export const SolGraph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const arms = ease(f, l(2, 0.25), 40);
  const sample = win(f, l(1, 0.3), l(1, 0.62));
  const [, axy] = P1(0, 0);
  void axy;
  return (
    <>
      <Svg>
        <Axes />
        <Vee tl={arms} tr={arms} />
        {/* line 1: distance from x to 3 */}
        <Dot x={3} y={0} color={C.primary} o={ease(f, l(1, 0.1), 8)} r={13} />
        <Seg a={[3, 0.5]} b={[5, 0.5]} color={C.ink} w={9} o={sample} prog={ease(f, l(1, 0.35), 10)} />
        <Dot x={5} y={0} color={C.ink} o={sample} />
        <Seg a={[1, 0]} b={[3, 0]} color={C.primary} w={1} o={0} />
        {/* line 2: slope steps */}
        <Seg a={[3, 0]} b={[4, 0]} color={C.amber} w={7} o={win(f, l(2, 0.1))} />
        <Seg a={[4, 0]} b={[4, 1]} color={C.amber} w={7} o={win(f, l(2, 0.15))} />
        <Seg a={[3, 0]} b={[2, 0]} color={C.amber} w={7} o={win(f, l(2, 0.1))} />
        <Seg a={[2, 0]} b={[2, 1]} color={C.amber} w={7} o={win(f, l(2, 0.15))} />
        {/* line 3-4: the pin and the flat line, then ghosts */}
        <Pin drop={ease(f, l(3, 0.55), 18)} o={win(f, l(3, 0.55))} />
        <LineA a={0} o={win(f, l(4, 0.3))} />
        <LineA a={1 / 3} o={0.25 * win(f, l(4, 0.55))} />
        <LineA a={-1 / 6} o={0.25 * win(f, l(4, 0.7))} />
      </Svg>
      <TexAt x={1000} y={110} w={880} align="left" size={64} color={C.primary} start={l(0, 0.3)} end={l(1, 0)} tex={'y=|x-3|'} />
      <TexAt x={1000} y={220} w={880} align="left" size={64} color={C.violet} start={l(0, 0.5)} end={l(1, 0)} tex={'y=ax+1'} />
      <Chip x={1000} y={340} color={C.ink} size={52} start={l(0, 0.75)} end={l(1, 0)}>meet = solution</Chip>
      <TexAt x={1000} y={110} w={880} align="left" size={56} start={l(1, 0.1)} end={l(2, 0)} tex={'x=3:\\ |x-3|=0'} />
      <Lbl x={1000} y={210} w={880} size={48} start={l(1, 0.3)} end={l(1, 0.62)}>sample x = 5: distance 2</Lbl>
      <PL at={[4, 0.5]} dy={-62} align="center" start={l(1, 0.5)} end={l(1, 0.62)} size={48} w={60} color={C.ink}>2</PL>
      <Lbl x={1000} y={210} w={880} size={48} start={l(1, 0.65)} end={l(2, 0)} color={C.primary}>x = 3: distance 0</Lbl>
      <PL at={[5.3, 2.0]} start={l(2, 0.55)} color={C.primary} size={44} w={220}>slope 1</PL>
      <PL at={[-2.9, 2.6]} start={l(2, 0.7)} color={C.primary} size={44} w={260}>slope −1</PL>
      <Lbl x={1000} y={210} w={880} size={48} start={l(2, 0.15)} end={l(3, 0)} color={C.amber}>each step from 3: 1 up</Lbl>
      <TexAt x={1000} y={110} w={880} align="left" size={60} start={l(3, 0.15)} tex={'x=0:\\ a\\cdot0+1=1'} />
      <PL at={[-2.9, 1]} dx={0} dy={16} start={l(4, 0.05)} color={GOLD} size={48} w={200} tex={'(0,1)'} />
      <Lbl x={1000} y={240} w={880} size={48} color={C.muted} start={l(4, 0.6)}>the line always passes through the pin</Lbl>
    </>
  );
};

// ============================================================ sol1-down
export const SolDown: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const a = keys(f, [[0, 0], [l(1, 0.1), 0], [l(1, 0.5), -1 / 6], [l(2, 0.05), -1 / 6], [l(2, 0.3), -1 / 3], [l(4, 0.1), -1 / 3], [l(4, 0.35), -1 / 2], [l(5, 0.05), -1 / 2], [l(5, 0.3), -2], [l(6, 0.1), -2]]);
  const y = 690;
  return (
    <>
      <Svg>
        <Axes /><Vee /><Pin />
        <Seg a={[2, 1]} b={[2, 0]} dash color={C.muted} w={4} o={win(f, l(0, 0.5), l(1, 0))} />
        <Seg a={[4, 1]} b={[4, 0]} dash color={C.muted} w={4} o={win(f, l(0, 0.65), l(1, 0))} />
        <LineA a={0} o={0.2 * win(f, l(1, 0.15), l(2, 0))} />
        <LineA a={a} o={1 - 0.7 * ease(f, l(6, 0.2), 10)} />
        <HitDots a={a} o={1 - 0.7 * ease(f, l(6, 0.2), 10)} />
        <Seg a={[2, 1]} b={[2.4, 0.6]} color={C.red} w={5} head o={win(f, l(1, 0.45), l(2, 0))} />
        <Seg a={[4, 1]} b={[3.45, 0.45]} color={C.red} w={5} head o={win(f, l(1, 0.45), l(2, 0))} />
        <Seg a={[0, 1]} b={[3, 1]} dash color={C.muted} w={5} o={win(f, l(2, 0.45), l(3, 0))} />
        <Seg a={[3, 1]} b={[3, 0]} dash color={C.muted} w={5} o={win(f, l(2, 0.6), l(3, 0))} />
        <Seg a={[3, -0.5]} b={[3, -0.08]} color={C.red} w={6} head o={win(f, l(4, 0.55), l(5, 0))} />
        <ALine y={y}>
          <OpenC x={aX(-1 / 3)} y={y} o={ease(f, l(3, 0.55), 10)} />
          <circle cx={aX(-1 / 3)} cy={y} r={0} />
        </ALine>
      </Svg>
      <HitChip x={1000} y={290} a={a} start={l(0, 0.45)} end={l(6, 0)} />
      <TexAt x={1000} y={110} w={880} align="left" size={64} start={l(0, 0.1)} end={l(1, 0.2)} tex={'a=0'} />
      <TexAt x={1000} y={110} w={880} align="left" size={64} start={l(1, 0.5)} end={l(2, 0.2)} tex={'a=-\\dfrac16'} />
      <TexAt x={1000} y={110} w={880} align="left" size={64} start={l(3, 0.3)} end={l(4, 0)} tex={'\\text{slope}=-\\dfrac13'} />
      <TexAt x={1000} y={110} w={880} align="left" size={64} start={l(4, 0.3)} end={l(5, 0)} tex={'a=-\\dfrac12'} />
      <TexAt x={1000} y={110} w={880} align="left" size={64} start={l(5, 0.3)} end={l(6, 0)} tex={'a=-2'} />
      <TexAt x={1000} y={400} w={880} align="left" size={56} start={l(0, 0.5)} end={l(1, 0.2)} tex={'x=2\\ \\text{ and }\\ x=4'} />
      <Lbl x={1000} y={400} w={880} size={50} color={C.muted} start={l(2, 0.5)} end={l(3, 0)}>from the pin: 3 right, 1 down</Lbl>
      <TexAt x={aX(-1 / 3)} y={y - 190} w={260} size={52} color={C.violet} start={l(3, 0.55)} tex={'-\\dfrac13'} />
      <Chip x={1000} y={400} color={C.muted} size={46} start={l(5, 0.55)} end={l(6, 0)}>behind the pin</Chip>
      <TexAt x={1000} y={300} w={880} align="left" size={72} color={C.violet} start={l(6, 0.15)} tex={'p=-\\dfrac13'} />
    </>
  );
};

// ============================================================ sol1-up
export const SolUp: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const a = keys(f, [[0, 0], [l(0, 0.25), 0], [l(0, 0.45), 1 / 3], [l(0, 0.72), 1 / 3], [l(0, 0.93), 1 / 2], [l(2, 0.05), 1 / 2], [l(2, 0.3), 1], [l(3, 0.05), 1], [l(3, 0.3), 2], [l(4, 0.1), 2]]);
  const y = 690;
  const end4 = 1 - 0.7 * ease(f, l(4, 0.15), 10);
  return (
    <>
      <Svg>
        <Axes /><Vee /><Pin />
        <LineA a={0} o={0.2 * win(f, l(0, 0.3), l(2, 0))} />
        <LineA a={a} o={end4} />
        <HitDots a={a} o={end4} />
        <Seg a={[6, 3]} b={[7, 3]} color={C.amber} w={7} o={win(f, l(1, 0.3), l(2, 0))} />
        <Seg a={[7, 3]} b={[7, 4]} color={C.amber} w={7} o={win(f, l(1, 0.4), l(2, 0))} />
        <Seg a={[6, 4]} b={[7, 4]} color={C.violet} w={7} o={win(f, l(1, 0.5), l(2, 0))} />
        <Seg a={[7, 4]} b={[7, 4.5]} color={C.violet} w={7} o={win(f, l(1, 0.6), l(2, 0))} />
        <Seg a={[4, 1]} b={[4, 5]} color={C.red} w={7} o={win(f, l(2, 0.55), l(3, 0))} />
        <Seg a={[5, 2]} b={[5, 6]} color={C.red} w={7} o={win(f, l(2, 0.7), l(3, 0))} />
        <ALine y={y}>
          <OpenC x={aX(1)} y={y} o={ease(f, l(4, 0.3), 10)} />
          <OpenC x={aX(-1 / 3)} y={y} o={ease(f, l(4, 0.3), 10)} />
          <line x1={aX(0)} y1={y} x2={aX(1)} y2={y} stroke={C.green} strokeWidth={14} strokeLinecap="round" opacity={ease(f, l(4, 0.6), 12)} />
          <line x1={aX(0)} y1={y} x2={aX(-1 / 3)} y2={y} stroke={C.amber} strokeWidth={14} strokeLinecap="round" opacity={ease(f, l(4, 0.75), 12)} />
        </ALine>
      </Svg>
      <HitChip x={1000} y={290} a={a} start={l(0, 0.2)} end={l(4, 0)} />
      <TexAt x={1000} y={110} w={880} align="left" size={64} start={l(0, 0.45)} end={l(0, 0.72)} tex={'a=\\dfrac13'} />
      <TexAt x={1000} y={110} w={880} align="left" size={64} start={l(0, 0.93)} end={l(2, 0)} tex={'a=\\dfrac12'} />
      <TexAt x={1000} y={110} w={880} align="left" size={64} start={l(2, 0.3)} end={l(3, 0)} tex={'a=1'} />
      <TexAt x={1000} y={110} w={880} align="left" size={64} start={l(3, 0.3)} end={l(4, 0)} tex={'a=2'} />
      <TexAt x={1000} y={390} w={880} align="left" size={56} start={l(0, 0.02)} end={l(0, 0.25)} tex={'\\text{right hit: }x=4'} />
      <TexAt x={1000} y={390} w={880} align="left" size={56} start={l(0, 0.45)} end={l(0, 0.72)} tex={'\\text{right hit: }x=6'} />
      <TexAt x={1000} y={390} w={880} align="left" size={56} start={l(0, 0.93)} end={l(1, 0.3)} tex={'\\text{right hit: }x=8'} />
      <Lbl x={1000} y={390} w={880} size={50} color={C.muted} start={l(2, 0.08)} end={l(2, 0.28)}>right hit: off the screen →</Lbl>
      <Lbl x={1000} y={390} w={880} size={50} color={C.amber} start={l(1, 0.35)} end={l(2, 0)}>arm: 1 up</Lbl>
      <Lbl x={1000} y={470} w={880} size={50} color={C.violet} start={l(1, 0.55)} end={l(2, 0)}>line: only 1/2 up</Lbl>
      <PL at={[1.4, 4.6]} start={l(2, 0.3)} end={l(3, 0)} color={C.violet} size={56} w={80}>∥</PL>
      <PL at={[7.0, 3.0]} start={l(2, 0.3)} end={l(3, 0)} color={C.amber} size={56} w={80}>∥</PL>
      <TexAt x={1000} y={380} w={880} align="left" size={56} start={l(2, 0.35)} end={l(3, 0)} tex={'\\text{line: }x+1'} />
      <TexAt x={1000} y={460} w={880} align="left" size={56} start={l(2, 0.45)} end={l(3, 0)} tex={'\\text{arm: }x-3'} />
      <TexAt x={1000} y={540} w={880} align="left" size={60} color={C.red} start={l(2, 0.6)} end={l(3, 0)} tex={'\\text{gap: }4\\text{ always}'} />
      <PL at={[4, 3]} dx={14} dy={-22} start={l(2, 0.6)} end={l(3, 0)} color={C.red} size={48} w={60}>4</PL>
      <PL at={[5, 4]} dx={14} dy={-22} start={l(2, 0.75)} end={l(3, 0)} color={C.red} size={48} w={60}>4</PL>
      <TexAt x={1000} y={110} w={880} align="left" size={72} color={C.green} start={l(4, 0.25)} tex={'q=1'} />
      <TexAt x={aX(1)} y={y - 110} w={260} size={52} start={l(4, 0.6)} color={C.green} tex={'\\text{up: }1'} />
      <TexAt x={aX(-1 / 3) - 60} y={y - 200} w={300} size={52} start={l(4, 0.75)} color={C.amber} tex={'\\text{down: }\\dfrac13'} />
    </>
  );
};

// ============================================================ sol1-answer
export const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const mk = l(2, 1);
  const pin = G1.P(0, 1);
  const R = G1.P(12, 1 - 4), RU = G1.P(12, 13), LD = G1.P(-4, -3), LU = G1.P(-4, 1 + 4 / 3);
  const wedge = ease(f, l(0, 0.1), 16);
  return (
    <>
      <Svg>
        <clipPath id="wclip"><rect x={G1.P(-3, 6)[0]} y={G1.P(-3, 6)[1]} width={G1.P(8.5, 0)[0] - G1.P(-3, 6)[0]} height={G1.P(0, -1.5)[1] - G1.P(0, 6)[1]} /></clipPath>
        <Axes />
        <g clipPath="url(#wclip)" opacity={0.2 * wedge}>
          <path d={`M ${pin.join(',')} L ${R.join(',')} L ${RU.join(',')} Z`} fill={C.green} />
          <path d={`M ${pin.join(',')} L ${LU.join(',')} L ${LD.join(',')} Z`} fill={C.green} />
        </g>
        <Vee /><Pin />
        <LineA a={-1 / 3} color={C.green} o={wedge} w={6} dash />
        <LineA a={1} color={C.green} o={wedge} w={6} dash />
        <LineA a={1 / 3} o={win(f, l(0, 0.4))} />
        <HitDots a={1 / 3} o={win(f, l(0, 0.5))} />
      </Svg>
      <Lbl x={1000} y={130} w={880} size={50} color={C.green} start={l(0, 0.3)}>every slope in the wedge: 2 hits</Lbl>
      <Lbl x={1000} y={230} w={880} size={46} color={C.muted} start={l(0, 0.65)}>sample: passes above (3, 0) ✓</Lbl>
      <TexAt x={980} y={300} w={900} align="left" size={54} start={l(1, 0.15)} tex={'q-p=1-\\left(-\\dfrac13\\right)=1+\\dfrac13'} />
      <TexAt x={1000} y={470} w={600} align="left" size={80} color={C.green} start={l(2, 0.2)} tex={'=\\dfrac43'} />
      <Choices5 x={920} y={720} size={48} w={960} gap={10} show={l(2, 0.5)} markB={mk} dim />
      <Answer x={1720} y={590} value="B" start={mk} chime={CHIME} />
    </>
  );
};

void [NEVER, Card];
