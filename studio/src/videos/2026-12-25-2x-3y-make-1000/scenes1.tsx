import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Card, CHIME, ChoiceRow, Chip, EqPieces, Group, Lbl, LONG, M, Mark2, QCard, Seg, SHORT, Struck, Svg, TBox, TexAt, TICK, TileBar, TP } from './parts';

const L = at;

const Q: React.FC<{ marks?: [number, number, number]; t?: number }> = ({ marks = [1e9, 1e9, 1e9], t = 0 }) => (
  <QCard x={100} y={100} w={1720} t={t}>
    How many ordered pairs <Tex tex={'(x,y)'} size={56} /> of <M on={marks[0]}>positive integers</M> satisfy{' '}
    <M on={marks[1]}><Tex tex={'2x+3y=1000'} size={56} /></M> and <M on={marks[2]}><Tex tex={'\\gcd(x,y)=1'} size={56} /></M>?
  </QCard>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, 0, 20);
  return (
    <>
      <TexAt x={960} y={90} w={1200} size={120} start={0} tex={'2x+3y=1000'} />
      <Svg><TileBar a={e} b={e} c={0} oy={170} note={false} /></Svg>
      <Card x={1380} y={430} w={400} start={L(scene, 0, 0.3)} rot={7} border={C.red} size={110}>
        <div style={{ textAlign: 'center' }}><Struck on={L(scene, 0, 0.62)}>83</Struck></div>
      </Card>
      <Lbl x={1580} y={630} w={400} align="center" size={56} color={C.red} start={L(scene, 0, 0.75)}>wrong</Lbl>
      {[0, 1, 2].map((i) => (
        <Card key={i} x={200 + i * 400} y={640 + i * 6} w={340} start={L(scene, 1, 0.1) + i * 6} rot={[-4, 2, -2][i]} size={52}>
          <div style={{ textAlign: 'center' }}>(x, y)</div>
        </Card>
      ))}
      <Lbl x={960} y={780} w={1200} align="center" size={56} color={C.violet} start={L(scene, 1, 0.45)}>keep or throw away?</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <Q marks={[L(scene, 1, 0.1), L(scene, 1, 0.6), L(scene, 2, 0.25)]} />
    <ChoiceRow x={100} y={440} size={64} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={600} y={110} w={900} size={104} start={L(scene, 0, 0.1)} tex={'\\gcd(x,y)=1'} />
    <Lbl x={1000} y={134} w={800} size={56} color={C.primary} start={L(scene, 0, 0.4)}>no shared factor</Lbl>
    <Chip x={1500} y={130} color={C.violet} size={44} start={L(scene, 0, 0.55)}>bigger than 1</Chip>
    <TexAt x={480} y={400} w={640} size={80} start={L(scene, 1, 0.3)} tex={'(497,\\ 2)'} />
    <TexAt x={1180} y={410} w={900} size={60} start={L(scene, 1, 0.5)} tex={'2\\cdot497+3\\cdot2=994+6=1000'} />
    <Mark2 x={1760} y={430} start={L(scene, 1, 0.8)} r={36} />
    <TexAt x={480} y={600} w={640} size={80} color={C.red} start={L(scene, 2, 0.2)} tex={'(494,\\ 4)'} />
    <TexAt x={1180} y={610} w={900} size={60} start={L(scene, 2, 0.35)} tex={'988+12=1000'} />
    <Chip x={880} y={705} color={C.red} size={48} start={L(scene, 2, 0.55)}>both even</Chip>
    <Mark2 x={1760} y={630} start={L(scene, 2, 0.8)} ok={false} r={36} />
  </>
);

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={90} w={1250} size={46}>
      How many ordered pairs <Tex tex={'(x,y)'} size={46} /> of positive integers satisfy <Tex tex={'2x+3y=1000'} size={46} /> and <Tex tex={'\\gcd(x,y)=1'} size={46} />?
    </QCard>
    <ChoiceRow x={100} y={440} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-trade
export const SolTrade: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mix = 1 - ease(f, L(scene, 1, 0.05), 20); // L0 mixed bar, L1 back to all short
  const a = Math.max(mix, ease(f, L(scene, 2, 0.12), 26));
  const b = Math.max(mix, ease(f, L(scene, 3, 0.05), 26));
  const pulse = f > L(scene, 0, 0.35) && f < L(scene, 0, 0.95) ? 1 : 0;
  const p = (x: number, y: number, s: number, e: number | undefined, tex: string, col?: string) => <TexAt x={x} y={y} w={520} size={60} start={s} end={e} tex={tex} color={col} />;
  return (
    <>
      <Svg><TileBar a={a} b={b} c={0} pulse={pulse} /></Svg>
      <Lbl x={200} y={470} w={300} size={44} color={SHORT} start={L(scene, 0, 0.35)} end={L(scene, 0, 0.95)}>short tile: 2</Lbl>
      <Lbl x={760} y={470} w={300} size={44} color={LONG} start={L(scene, 0, 0.55)} end={L(scene, 0, 0.95)}>long tile: 3</Lbl>
      {p(1580, 250, L(scene, 1, 0.3), L(scene, 2, 0.4), 'x=500')}
      {p(1580, 350, L(scene, 1, 0.3), L(scene, 2, 0.4), 'y=0')}
      {p(1580, 250, L(scene, 2, 0.4), L(scene, 3, 0.1), 'x=497')}
      {p(1580, 350, L(scene, 2, 0.4), L(scene, 3, 0.1), 'y=2')}
      {p(1580, 250, L(scene, 3, 0.1), undefined, 'x=494')}
      {p(1580, 350, L(scene, 3, 0.1), undefined, 'y=4')}
      <Lbl x={1580} y={175} w={500} align="center" size={44} color={C.muted} start={L(scene, 1, 0.3)}>after the trades</Lbl>
      <Group a={L(scene, 2, 0.3)} b={L(scene, 3, 0.5)}>
        <TexAt x={760} y={540} w={900} size={80} start={L(scene, 2, 0.3)} tex={'2+2+2=6=3+3'} />
      </Group>
      <div style={{ position: 'absolute', left: 360, top: 530, width: 1200, whiteSpace: 'nowrap', border: `5px solid ${C.blue}`, borderRadius: 24, background: '#fff', padding: '8px 0', textAlign: 'center', opacity: ease(f, L(scene, 3, 0.5), 10) }}>
        <Tex tex={'y=2t,\\ x=500-3t'} size={84} />
      </div>
      <Lbl x={960} y={690} w={1200} align="center" size={56} start={L(scene, 3, 0.7)}><TP /> = number of trades</Lbl>
    </>
  );
};

// ============================================================ sol1-range
const EqRow: React.FC<{ s: number; e?: number }> = ({ s, e }) => (
  <>
    <EqPieces y={120} start={s} end={e} />
  </>
);
export const SolRange: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = ease(f, L(scene, 3, 0.1), 26);
  return (
    <>
      <TBox />
      <Group b={L(scene, 2, 0)}>
        <EqRow s={4} />
        <Chip x={415} y={240} start={L(scene, 0, 0.45)} color={C.green} size={44}>even</Chip>
        <Chip x={1085} y={240} start={L(scene, 0, 0.6)} color={C.green} size={44}>even</Chip>
        <Chip x={735} y={240} start={L(scene, 0, 0.82)} color={C.violet} size={44}>even</Chip>
        <Lbl x={960} y={340} w={1500} align="center" size={52} start={L(scene, 1, 0.1)}>3 is odd, so 3y even means y is even</Lbl>
        <TexAt x={760} y={450} w={600} size={96} start={L(scene, 1, 0.55)} tex={'y=2t'} />
        <Mark2 x={1040} y={485} start={L(scene, 1, 0.8)} r={38} />
      </Group>
      <Group a={L(scene, 2, 0)} b={L(scene, 3, 0)}>
        <TexAt x={760} y={230} w={900} size={96} color={C.red} start={L(scene, 2, 0.2)} tex={'t=0:\\ (500,\\ 0)'} />
        <Lbl x={1220} y={250} w={640} size={52} color={C.red} start={L(scene, 2, 0.45)}>0 is not positive</Lbl>
        <TexAt x={960} y={420} w={700} size={104} color={C.green} start={L(scene, 2, 0.7)} tex={'t\\ge1'} />
      </Group>
      <Group a={L(scene, 3, 0)} b={L(scene, 4, 0)}>
        <Svg><TileBar a={1} b={1} c={n} oy={60} note={false} /></Svg>
        <TexAt x={760} y={560} w={1300} size={72} start={L(scene, 3, 0.5)} tex={'x=500-3\\cdot166=500-498=2'} />
      </Group>
      <Group a={L(scene, 4, 0)}>
        <Svg>
          <line x1={300} y1={420} x2={1620} y2={420} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {[300, 1620].map((x, i) => <circle key={i} cx={x} cy={420} r={22} fill={C.green} stroke="#fff" strokeWidth={5} />)}
          {range(11).map((i) => <line key={i} x1={300 + i * 132} y1={405} x2={300 + i * 132} y2={435} stroke={C.muted} strokeWidth={4} />)}
        </Svg>
        <Lbl x={300} y={455} w={200} align="center" size={56} color={C.green} start={L(scene, 4, 0.2)}>1</Lbl>
        <Lbl x={1620} y={455} w={300} align="center" size={56} color={C.green} start={L(scene, 4, 0.5)}>166</Lbl>
        <TexAt x={960} y={580} w={900} size={96} start={L(scene, 4, 0.5)} tex={'1\\le t\\le166'} />
      </Group>
    </>
  );
};
