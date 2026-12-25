import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { AMB, BLU, Card, Chip, Cross, GRN, INK, Lbl, M, Pills, Pulse, QCard, RED, Show, Svg, T, TICK, Tile, Trio, VIO, cg, cr, cv } from './parts';

const SX = (n: number) => 120 + 70 * (n - 1);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const cardStyle = (x: number, c: string): React.CSSProperties => ({ position: 'absolute', left: x, top: 130, width: 790, height: 420, boxSizing: 'border-box', background: '#fff', border: `6px solid ${c}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' });
  return (
    <>
      <Show a={-20}>
        <div style={cardStyle(90, GRN)} />
        <div style={cardStyle(1040, VIO)} />
      </Show>
      <Pulse a={l(0, 0.05)} cx={485} cy={340}>
        <Show a={-20}><Trio xs={[270, 485, 700]} y={400} nums={[2, 4, 6]} c={GRN} label="+2" size={120} lsize={52} /></Show>
      </Pulse>
      <Pulse a={l(0, 0.55)} cx={1435} cy={340}>
        <Show a={-20}><Trio xs={[1220, 1435, 1650]} y={400} nums={[2, 4, 8]} c={VIO} label="×2" size={120} lsize={52} /></Show>
      </Pulse>
      <Show a={l(1, 0.05)}>
        <Lbl center x={965} y={345} size={60} weight={900} color={C.muted}>VS</Lbl>
        <Lbl center x={485} y={150} size={80} weight={900} color={GRN}>?</Lbl>
        <Lbl center x={1435} y={150} size={80} weight={900} color={VIO}>?</Lbl>
      </Show>
      <Show a={l(1, 0.15)}>
        <Lbl center x={960} y={600} size={46} color={C.muted}>the numbers 1 to 25</Lbl>
        {Array.from({ length: 25 }, (_, i) => <Tile key={i} x={SX(i + 1)} y={720} s={60} n={i + 1} c={C.line} fs={34} />)}
      </Show>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={110} y={130} w={1700} size={52} n={25} a={0} hlSet={l(1, 0.5)} hlKind={l(2, 0.55)} />
      <Pills x={70} y={520} start={l(3, 0.05)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const xs = [200, 480, 760];
  const p = ease(f, l(2, 0.5), 24);
  const row2 = [6, 4, 2].map((n, k) => ({ n, x: interpolate(p, [0, 1], [xs[k], xs[2 - k]]) }));
  return (
    <>
      <Show a={l(0, 0.05)} b={l(2)}><Trio xs={[330, 610, 890]} y={430} nums={[2, 4, 6]} c={GRN} label="+2" size={130} lsize={56} /><Lbl center x={610} y={640} color={GRN} size={50}>arithmetic: add the same</Lbl></Show>
      <Show a={l(1, 0.05)} b={l(2)}><Trio xs={[1090, 1370, 1650]} y={430} nums={[2, 4, 8]} c={VIO} label="×2" size={130} lsize={56} /><Lbl center x={1370} y={640} color={VIO} size={50}>geometric: multiply by the same</Lbl></Show>
      <Show a={l(2, 0.02)}>
        <M x={110} y={200} tex={T`\{2,4,6\}`} size={64} />
        <M x={110} y={440} tex={T`\{6,4,2\}`} size={64} />
        {[2, 4, 6].map((n, k) => <Tile key={n} x={xs[k] + 500} y={230} s={110} n={n} c={GRN} />)}
        {row2.map((r) => <Tile key={r.n} x={r.x + 500} y={470} s={110} n={r.n} c={GRN} />)}
      </Show>
      <Show a={l(2, 0.7)}>
        <Lbl center x={1010} y={310} size={90} weight={900} color={INK}>=</Lbl>
        <Chip x={1450} y={300} color={OKC} solid size={60}>1 set</Chip>
      </Show>
    </>
  );
};
const OKC = C.green;

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={110} w={1130} size={42} n={25} a={-20} />
    <Pills x={80} y={500} start={-20} w={355} size={44} cols={3} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ s1-ends
export const Ends: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const X = (n: number) => 140 + 150 * (n - 1), Y = 520;
  const lit = (n: number, t: number, on: boolean) => on && f >= t;
  const phase = f < l(2) ? 1 : f < l(3) ? 2 : 3;
  const ends = phase === 1 ? [3, 11] : phase === 2 ? [3, 8] : [];
  const showMid = phase === 1 && f >= l(1, 0.55);
  return (
    <>
      <Show a={l(0, 0.05)} b={l(1, 0.05)}>
        <Tile x={600} y={280} s={130} n="" c={GRN} solid />
        <Tile x={960} y={280} s={130} n="?" c={C.muted} dash />
        <Tile x={1320} y={280} s={130} n="" c={GRN} solid />
        <Lbl center x={960} y={380} size={44} color={C.muted}>the middle is halfway</Lbl>
      </Show>
      <Show a={-20}>
        {Array.from({ length: 12 }, (_, i) => {
          const n = i + 1;
          const isEnd = ends.includes(n) && lit(n, phase === 1 ? l(1, 0.1) : l(2, 0.1), true);
          const isMid = n === 7 && showMid;
          const par = phase === 3 ? (n % 2 ? BLU : AMB) : INK;
          return <Tile key={n} x={X(n)} y={Y} s={96} n={n} c={isEnd ? GRN : isMid ? GRN : par} solid={isEnd} fs={48} />;
        })}
      </Show>
      <Show a={l(1, 0.5)} b={l(2)}>
        <Arc4 x1={X(3)} x2={X(7)} y={Y - 52} /><Arc4 x1={X(7)} x2={X(11)} y={Y - 52} />
        <M center x={X(7)} y={650} tex={T`(3+11)\div2=7`} size={64} />
      </Show>
      <Show a={l(2, 0.45)} b={l(3)}>
        <Svg>
          <line x1={815} y1={420} x2={815} y2={490} stroke={RED} strokeWidth={7} strokeDasharray="12 10" />
          <polygon points="815,495 800,468 830,468" fill={RED} />
        </Svg>
        <Lbl center x={815} y={345} color={RED} size={64} weight={900}>5½</Lbl>
        <M center x={960} y={650} tex={T`(3+8)\div2=5\dfrac{1}{2}`} size={64} />
      </Show>
      <Cross x={815} y={Y} a={l(2, 0.8)} />
      <Show a={l(3, 0.1)}>
        <Card x={260} y={250} w={1400} color={C.line} size={58}>
          <span style={{ whiteSpace: 'pre' }}><span style={{ color: BLU }}>odd</span> + <span style={{ color: BLU }}>odd</span> <span style={{ color: C.green }}>✓</span>
          {'    '}<span style={{ color: AMB }}>even</span> + <span style={{ color: AMB }}>even</span> <span style={{ color: C.green }}>✓</span>
          {'    '}<span style={{ color: BLU }}>odd</span> + <span style={{ color: AMB }}>even</span> <span style={{ color: RED }}>✗</span></span>
        </Card>
      </Show>
    </>
  );
};
const Arc4: React.FC<{ x1: number; x2: number; y: number }> = ({ x1, x2, y }) => {
  const m = (x1 + x2) / 2;
  return (
    <>
      <Svg>
        <path d={`M${x1 + 30} ${y} Q${m} ${y - 130} ${x2 - 40} ${y}`} stroke={GRN} strokeWidth={7} fill="none" strokeLinecap="round" />
        <g transform={`translate(${x2 - 40} ${y}) rotate(60)`}><polygon points="0,0 -24,-13 -24,13" fill={GRN} /></g>
      </Svg>
      <Lbl center x={m} y={y - 135 - 56} color={GRN} size={52} weight={900}>+4</Lbl>
    </>
  );
};

// ============================================================ s1-count
export const Count: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const split = ease(f, l(0, 0.45), 26);
  const swap = ease(f, l(2, 0.45), 20) * (1 - ease(f, l(3), 15));
  const pos = (n: number) => {
    const odd = n % 2 === 1;
    const k = odd ? (n - 1) / 2 : n / 2 - 1;
    return { x: interpolate(split, [0, 1], [SX(n), 120 + 70 * k]), y: interpolate(split, [0, 1], [400, odd ? 300 : 560]) };
  };
  return (
    <>
      <Show a={-20}>
        {Array.from({ length: 25 }, (_, i) => {
          const n = i + 1;
          let { x, y } = pos(n);
          if (n === 3) x += swap * (pos(11).x - pos(3).x) * (f > l(2, 0.45) ? 1 : 0);
          if (n === 11) x += swap * (pos(3).x - pos(11).x) * (f > l(2, 0.45) ? 1 : 0);
          const hot = (n === 3 || n === 11) && f >= l(2, 0.1) && f < l(3);
          return <Tile key={n} x={x} y={y} s={60} n={n} c={hot ? GRN : n % 2 ? BLU : AMB} solid={hot} fs={34} />;
        })}
      </Show>
      <Lbl x={120} y={195} a={l(0, 0.6)} size={44} color={BLU}>13 odd numbers</Lbl>
      <Lbl x={120} y={455} a={l(0, 0.75)} size={44} color={AMB}>12 even numbers</Lbl>
      <M x={1060} y={265} tex={T`13\times12\div2=78`} a={l(1, 0.35)} glow={l(2, 0.5)} size={60} />
      <Lbl x={1060} y={345} a={l(1, 0.55)} size={38} color={C.muted}>13 for one end, 12 left for the other</Lbl>
      <Lbl center x={330} y={375} a={l(2, 0.3)} b={l(3)} size={40} color={GRN}>same pair!</Lbl>
      <M x={1060} y={525} tex={T`12\times11\div2=66`} a={l(3, 0.35)} size={60} />
      <M x={1060} y={640} tex={T`78+66=144`} a={l(4, 0.3)} size={72} color={C.ink} />
      <Chip x={1440} y={105} a={l(4, 0.6)} color={GRN} size={38}>Arithmetic: 144</Chip>
    </>
  );
};

// ============================================================ s1-shrink
export const ArithChip: React.FC<{ a?: number }> = ({ a = -20 }) => <Chip x={1440} y={105} a={a} color={GRN} size={38}>Arithmetic: 144</Chip>;
export const RuleCard: React.FC<{ a: number; reason?: boolean; ay?: number }> = ({ a, reason }) => (
  <>
    <Card x={60} y={115} w={1330} a={a} color={VIO} size={44}>
      <span style={{ display: 'inline-flex', alignItems: 'center' }}><RuleTex /></span>
    </Card>
    {reason && <Lbl x={80} y={265} a={a + 36} size={38} color={C.muted}>p/q in lowest terms: p shares no factor with q, so it can’t cancel the q × q</Lbl>}
  </>
);
import { Tex } from '../../lib/Tex';
const RuleTex = () => <Tex size={46} tex={T`\text{biggest}\times\dfrac{p}{q}\times\dfrac{p}{q}\ \text{whole}\ \Rightarrow\ q^2\ \text{divides the biggest}`} />;

export const Shrink: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Show a={l(0, 0.1)} b={l(1)}>
        <Trio xs={[330, 800, 1170]} y={430} sizes={[190, 130, 90]} nums={['big', '', '']} c={VIO} dash={[false, true, true]} label={T`× ?`} lsize={60} arcH={80} />
      </Show>
      <Show a={l(1, 0.05)} b={l(2)}>
        <Trio xs={[330, 800, 1170]} y={380} lift={75} sizes={[130, 100, 76]} nums={[20, 10, 5]} c={VIO} label={<Tex size={52} color={VIO} tex={T`\times\dfrac12`} />} />
        <Trio xs={[330, 800, 1170]} y={680} lift={75} sizes={[130, 100, 76]} nums={[9, 6, 4]} c={VIO} label={<Tex size={52} color={VIO} tex={T`\times\dfrac23`} />} />
      </Show>
      <M center x={960} y={290} a={l(2, 0.05)} b={l(3)} tex={T`9\times\dfrac23\times\dfrac23=9\times\dfrac{2\times2}{3\times3}=4`} size={60} />
      <M center x={1120} y={480} a={l(2, 0.5)} b={l(3)} tex={T`3\times3=9`} size={64} color={'#d98200'} box="#d98200" />
      <Lbl center x={1120} y={600} a={l(2, 0.7)} b={l(3)} size={50} color={'#d98200'}>so the biggest is a multiple of 9</Lbl>
      <RuleCard a={l(3, 0.1)} reason />
      <ArithChip />
    </>
  );
};
void [cg, cv, cr, Pulse, Pills, QCard, Cross];
