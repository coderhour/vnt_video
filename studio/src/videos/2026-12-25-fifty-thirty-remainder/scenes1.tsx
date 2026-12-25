import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { BoxRow, Card, Chime, Chip, Choices, FigA, G, Lbl, Mk, QCard, SwapCard, T, TexAt, TICK, V, win, NEVER } from './parts';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  return (
    <>
      <FigA top={'x^{50}+x^{30}'} pulse={L(scene, 0, 0.6)} />
      <Chip x={540} y={760} color={C.muted} size={60} start={l1 + 20}>positive ?</Chip>
      <Chip x={1060} y={760} color={C.muted} size={60} start={l1 + 26}>negative ?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const marks = [L(scene, 0, 0.5), L(scene, 1, 0.5), L(scene, 2, 0.5)];
  return (
    <>
      <QCard x={260} y={120} w={1400} size={54} marks={marks} />
      <Choices x={300} y={480} size={60} show={(i) => L(scene, 3, 0.12 + 0.17 * i)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dot = (cx: number, cy: number, col: string, o: number) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={22} fill={col} opacity={o} />;
  const l0 = L(scene, 0, 0.1), l1 = L(scene, 1, 0.1), l2 = L(scene, 2, 0.1);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {range(3).flatMap((r) => range(5).map((c) => dot(200 + c * 60, 170 + r * 60, C.violet, ease(f, l0 + r * 8 + c * 2, 8))))}
        {range(2).map((c) => dot(560 + c * 60, 170, TEAL_, ease(f, l0 + 40 + c * 6, 8)))}
      </svg>
      <TexAt x={780} y={150} start={L(scene, 0, 0.45)} w={600} align="left" size={72} tex={`17=${V('3')}\\cdot${V('5')}+${T('2')}`} />
      <TexAt x={960} y={380} start={l1} w={1500} size={56} tex={`x^{50}+x^{30}=${V('(x^2-2x+1)')}\\cdot(\\text{something})+${T('(ax+b)')}`} />
      <Lbl x={775} y={465} w={400} align="center" size={40} color={C.violet} start={l1 + 20}>↑ the divisor</Lbl>
      <TexAt x={960} y={560} start={l2} w={1000} size={68} tex={`${G('\\cancel{x^2}')}\\;+\\;ax+b`} />
      <Chip x={1240} y={560} color={C.red} size={44} start={l2 + 14}>could take out more</Chip>
      <Chip x={700} y={700} color={TEAL_} size={52} start={L(scene, 2, 0.6)}>we want b</Chip>
    </>
  );
};
const TEAL_ = '#0cc281';

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={140} w={1000} size={44} marks={[NEVER, NEVER, NEVER]} />
    <Choices x={110} y={520} size={46} />
    <Countdown scene={scene} seconds={5} x={1450} y={560} tick={TICK} />
  </>
);

// ============================================================ s1-swap
export const Swap1: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <TexAt x={960} y={150} start={0} end={l(1, 0)} size={110} tex={'x^2'} />
      <TexAt x={960} y={150} start={l(1, 0)} end={l(2, 0)} size={80} tex={`x^2=${V('(x^2-2x+1)')}+(2x-1)`} />
      <Lbl x={1200} y={170} w={360} size={52} color={C.violet} start={0} end={l(1, 0)}>leaves ?</Lbl>
      <TexAt x={960} y={320} start={l(1, 0.5)} end={l(2, 0)} size={56} tex={`-2x+2x=0\\qquad +1-1=0`} />
      <Chip x={460} y={430} color={C.muted} size={44} start={l(1, 0.65)} end={l(2, 0)}>check: the sides are equal</Chip>
      <TexAt x={960} y={150} start={l(2, 0)} size={80} tex={`x^2=${G('(x^2-2x+1)')}+(2x-1)`} />
      <Lbl x={430} y={278} w={600} size={44} color={C.muted} start={l(2, 0.1)}>whole divisor: drops out</Lbl>
      <Card x={640} y={560} w={640} start={l(2, 0.45)} border={C.violet} size={44}>
        <div style={{ fontSize: 36, color: C.muted }}>swap</div>
        <div style={{ textAlign: 'center' }}><Texx t={'x^2\\to 2x-1'} /></div>
      </Card>
    </>
  );
};
import { Tex } from '../../lib/Tex';
const Texx: React.FC<{ t: string; s?: number }> = ({ t, s = 80 }) => <Tex tex={t} size={s} />;

// ============================================================ ladder (left table)
const Ladder: React.FC<{ rows: { p: string; r: string; rc?: string; at: number }[]; color?: number }> = ({ rows, color = NEVER }) => {
  const f = useCurrentFrame();
  const cp = ease(f, color, 12);
  return (
    <>
      <Lbl x={140} y={220} w={260} size={44} color={C.muted} start={0}>power</Lbl>
      <Lbl x={440} y={220} w={360} size={44} color={C.muted} start={0}>leaves</Lbl>
      <div style={{ position: 'absolute', left: 120, top: 280, width: 650, height: 5, background: C.line }} />
      {rows.map((r, i) => (
        <div key={i}>
          <TexAt x={150} y={300 + i * 105} start={0} w={260} align="left" size={64} tex={r.p} />
          <TexAt x={440} y={300 + i * 105} start={r.at} w={380} align="left" size={64} tex={r.r} />
          {cp > 0 && r.rc && <div style={{ position: 'absolute', left: 440, top: 300 + i * 105, opacity: cp, background: C.bg }}><Tex tex={r.rc} size={64} /></div>}
        </div>
      ))}
    </>
  );
};
const rows = (a3: number, a4: number) => [
  { p: 'x^2', r: '2x-1', rc: `${V('2')}x-${T('1')}`, at: 0 },
  { p: 'x^3', r: '3x-2', rc: `${V('3')}x-${T('2')}`, at: a3 },
  { p: 'x^4', r: '4x-3', rc: `${V('4')}x-${T('3')}`, at: a4 },
];

// ============================================================ s1-climb
export const Climb: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <SwapCard start={0} />
      <Ladder rows={rows(l(2, 0.5), l(3, 0.7))} />
      <TexAt x={880} y={290} start={l(0, 0.2)} w={1000} align="left" size={48} tex={`x^3=x\\cdot x^2\\to x(2x-1)=2x^2-x`} />
      <Lbl x={880} y={360} w={980} size={44} color={C.muted} start={l(0, 0.55)}>x copies of the divisor drop out</Lbl>
      <TexAt x={880} y={430} start={l(1, 0.2)} w={980} align="left" size={52} tex={`2x^2\\to 2(2x-1)=4x-2`} />
      <TexAt x={880} y={510} start={l(2, 0.2)} w={980} align="left" size={52} tex={`4x-2-x=3x-2`} />
      <TexAt x={880} y={600} start={l(3, 0.2)} w={980} align="left" size={52} tex={`x(3x-2)=3x^2-2x`} />
      <TexAt x={880} y={690} start={l(3, 0.45)} w={980} align="left" size={52} tex={`\\to(6x-3)-2x=4x-3`} />
    </>
  );
};

// ============================================================ s1-pattern
export const Pattern: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <SwapCard start={0} end={L(scene, 4, 0.95)} />
      <Ladder rows={rows(0, 0)} color={l(0, 0.25)} />
      <Lbl x={140} y={640} w={650} size={44} color={TEAL_} start={l(0, 0.45)}>one less than the power</Lbl>
      <TexAt x={150} y={700} start={l(0, 0.8)} w={700} align="left" size={56} tex={`x^n\\to ${V('n')}x-${T('(n-1)')}`} />
      <TexAt x={880} y={300} start={l(1, 0.2)} w={980} align="left" size={56} tex={`x^{10}\\to 10x-9`} />
      <Chip x={1450} y={310} color={C.violet} size={40} start={l(1, 0.55)}>test one climb</Chip>
      <TexAt x={880} y={390} start={l(2, 0.2)} w={980} align="left" size={52} tex={`x(10x-9)=10x^2-9x`} />
      <TexAt x={880} y={475} start={l(3, 0.2)} w={980} align="left" size={52} tex={`10(2x-1)-9x=20x-10-9x`} />
      <TexAt x={880} y={560} start={l(3, 0.55)} w={980} align="left" size={52} tex={`=11x-10`} />
      <TexAt x={880} y={660} start={l(4, 0.2)} w={980} align="left" size={50} tex={`n(2x-1)-(n-1)x=(n+1)x-n`} />
      <Chip x={1380} y={745} color={C.green} size={40} solid start={l(4, 0.5)}>any power n</Chip>
    </>
  );
};

// ============================================================ s1-answer
export const Answer1: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const fill = l(3, 0.78);
  return (
    <>
      <TexAt x={160} y={150} start={l(0, 0.2)} w={900} align="left" size={72} tex={`x^{50}\\to ${V('50x')}-${T('49')}`} />
      <TexAt x={160} y={270} start={l(1, 0.2)} w={900} align="left" size={72} tex={`x^{30}\\to ${V('30x')}-${T('29')}`} />
      <div style={{ position: 'absolute', left: 140, top: 390, width: 1100, height: 5, background: C.line }} />
      <BoxRow x={160} y={430} start={l(2, 0.45)} tex={V('50x+30x=80x')} fill={fill} value="-78" ok />
      <TexAt x={160} y={600} start={l(3, 0.15)} w={900} align="left" size={72} tex={`${T('-49-29')}`} />
      <Choices x={1480} y={140} size={52} vertical show={() => 0} green={fill + 6} />
      <Chip x={1470} y={730} color={C.green} size={52} start={fill + 10}>negative ✓</Chip>
      <Chime at={l(3, 1)} />
    </>
  );
};
void [Mk, win];
