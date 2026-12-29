import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Bag, Bars, Marble, Table, type Cell } from './figs';
import { BLU, Badge, Card, Chime, ChoiceChip, ChoiceRow, Eq, EqSeq, GRE, MarkIcon, OK, RED, SLUG, Say, TICK, Tag, VIO, lineEnd, seg, wf } from './parts';

export { SLUG };

const NOW = -20; // already on screen when the scene starts
const CH = [10, 15, 20, 25, 30];

/** Children fade out at frame b. */
const Until: React.FC<{ b: number; children: React.ReactNode }> = ({ b, children }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, b, 10);
  return o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- the question (and its variant): card + before / after bags ----------
type Q = { who: string; start: string; f1: [number, number]; f2: [number, number]; out: number };
const Q1: Q = { who: 'Kim', start: 'A', f1: [1, 3], f2: [2, 5], out: 10 };
const Q2: Q = { who: 'Rosa', start: 'Another', f1: [1, 4], f2: [2, 7], out: 4 };
type Marks = { f1?: number; out?: number; now?: number; f2?: number; same?: number; ask?: number };

const QCard: React.FC<{ q: Q; m?: Marks }> = ({ q, m = {} }) => {
  const f = useCurrentFrame();
  const hl = (on: number | undefined, text: string) => (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${(on === undefined ? 0 : ease(f, on, 18)) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{text}</span>
  );
  return (
    <Card x={40} y={122} w={1840} start={NOW} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.26, textWrap: 'balance', padding: '16px 24px' }}>
      {q.start} bag has red, blue and green marbles, and {hl(m.f1, `${q.f1.join('/')} of them are red`)}. {q.who} takes out {hl(m.out, `${q.out} blue marbles`)}. Now {hl(m.f2, `${q.f2.join('/')} of the marbles in the bag are red`)}, and there are {hl(m.same, 'as many blue marbles as green ones')}. {hl(m.ask, 'How many green marbles are in the bag?')}
    </Card>
  );
};
const Choices: React.FC<{ pulse?: (i: number) => number }> = ({ pulse }) => <ChoiceRow x={492} y={357} items={CH} size={50} start={() => NOW} pulse={pulse} />;

const dfrac = ([a, b]: [number, number]) => `\\dfrac{${a}}{${b}}`;
const bump = (f: number, a?: number) => (a === undefined ? 0 : ease(f, a, 8) * (1 - ease(f, a + 40, 14)));
/** Before bag, the blue marbles taken out, after bag. `hot` = frames where the before side, the after side and "blue = green" pulse. */
const Fig: React.FC<{ q: Q; m?: Marks; noMid?: boolean; hot?: [number, number, number]; fewer?: number }> = ({ q, m = {}, noMid, hot, fewer }) => {
  const f = useCurrentFrame();
  const { f1 = NOW, out = NOW, now = NOW, f2 = NOW, same = NOW } = m;
  const pulse = (k: 0 | 1 | 2, ox: number, oy: number, children: React.ReactNode) => <div style={{ position: 'absolute', inset: 0, transform: `scale(${1 + 0.1 * bump(f, hot?.[k])})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</div>;
  const per = q.out / 2;
  return (
    <>
      <Stage>
        <Bag cx={260} base={738} s={0.95} />
        <Bag cx={1290} base={738} s={0.95} gone={1} o={ease(f, now, 12)} />
        {!noMid && (
          <>
            {range(q.out).map((i) => <Marble key={i} x={900 + ((i % per) - (per - 1) / 2) * 56} y={540 + Math.floor(i / per) * 56} r={26} c={BLU} o={ease(f, out + i * 2, 8)} />)}
            <path d="M 740 740 H 1050 M 1024 716 L 1052 740 L 1024 764" fill="none" stroke={C.muted} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, out, 12)} />
          </>
        )}
      </Stage>
      {pulse(0, 420, 840, <>
        <Tag x={260} y={751} center start={NOW} size={48}>before</Tag>
        <Eq x={440} y={535} start={f1} tex={`${dfrac(q.f1)}\\ \\text{red}`} size={62} color={RED} />
      </>)}
      {/* on the pause cards the countdown ring takes the marbles' place, so the words move beside it */}
      <Say x={noMid ? 575 : 900} y={noMid ? 752 : 632} center start={out} size={50} color={BLU}>{q.out} blue out</Say>
      {pulse(1, 1460, 840, <>
        <Tag x={1290} y={751} center start={now} size={48}>after</Tag>
        <Eq x={1475} y={495} start={f2} tex={`${dfrac(q.f2)}\\ \\text{red}`} size={62} color={RED} />
      </>)}
      {pulse(2, 1650, 700, <Tag x={1475} y={662} start={same} color="#0b7a55" size={48}>blue = green</Tag>)}
      {fewer !== undefined && <Say x={1475} y={755} start={fewer} size={48}>fewer marbles</Say>}
    </>
  );
};
const Ring: SceneComponent = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.72)', transformOrigin: '900px 465px' }}>
    <Countdown scene={scene} seconds={5} x={900} y={725} tick={TICK} />
  </div>
);

const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  // the red share really goes from 1/3 to 2/5; the rest stays grey, with no numbers
  const share = 1 / 3 + (2 / 5 - 1 / 3) * ease(f, wf(s, 0, 'goes'), 24);
  const a = share * 2 * Math.PI;
  const R = 210;
  return (
    <>
      <Stage>
        <Bag cx={520} base={800} s={2} gone={ease(f, wf(s, 0, 'out'), 75)} />
        <g transform="translate(1400 440)">
          <circle r={R} fill="#d5dae6" stroke="#fff" strokeWidth={10} />
          <path d={`M 0 0 V ${-R} A ${R} ${R} 0 0 1 ${R * Math.sin(a)} ${-R * Math.cos(a)} Z`} fill={RED} stroke="#fff" strokeWidth={10} strokeLinejoin="round" />
        </g>
      </Stage>
      <Say x={1400} y={690} center start={NOW} size={64} color={RED}>red marbles&apos; share</Say>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const m = { f1: wf(s, 2, 'one third'), out: wf(s, 3, 'ten'), now: seg(s, 3, 1, 2), f2: wf(s, 3, 'fifths') - 5, same: wf(s, 4, 'as many'), ask: wf(s, 5, 'how many') };
  return (
    <>
      <QCard q={Q1} m={m} />
      {/* one spoken segment per choice (the word times bunch up at "or thirty") */}
      <Choices pulse={(i) => seg(s, 5, i + 1, 6)} />
      <Fig q={Q1} m={m} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => (
  <>
    <QCard q={Q1} />
    <Choices />
    <Fig q={Q1} hot={[wf(s, 0, 'before'), wf(s, 0, 'fifths'), wf(s, 1, 'blue')]} fewer={wf(s, 0, 'fewer')} />
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard q={Q1} />
    <Choices />
    <Fig q={Q1} noMid />
    <Ring scene={scene} />
  </>
);

// ---------- solution 1 ----------
const FR1: [string, string, string] = ['\\dfrac13', '\\dfrac26', '\\dfrac25'];
const Sol1: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const l1 = s.lines[1].from;
  const bar1 = wf(s, 3, 'picture');
  const bar2 = wf(s, 4, 'picture');
  return (
    <>
      <Until b={l1 + 8}>
        <Stage><Bag cx={520} base={800} s={2} gone={ease(f, wf(s, 0, 'only'), 40)} /></Stage>
        <Say x={1010} y={250} start={wf(s, 0, 'what')} size={64}>What stays the same?</Say>
        <Tag x={1010} y={410} start={wf(s, 0, 'only')} color={BLU} size={60}>only blue leaves</Tag>
        <Tag x={1010} y={550} start={wf(s, 0, 'the red')} color={RED} size={60}>all the red marbles stay</Tag>
      </Until>
      <Stage>
        <Bag cx={820} base={390} s={0.85} o={ease(f, l1 + 8, 10) * (1 - ease(f, bar1, 10))} />
        <Bag cx={820} base={735} s={0.85} gone={1} o={ease(f, l1 + 8, 10) * (1 - ease(f, bar2, 10))} />
      </Stage>
      <Tag x={1060} y={424} start={wf(s, 1, "let's")} end={bar1} size={54}>make the top numbers match</Tag>
      <Say x={1060} y={260} start={wf(s, 2, 'same')} end={bar1} size={54}>top × 2, bottom × 2</Say>
      <Bars n={6} fr={FR1} part={10} t={{
        f1: wf(s, 1, 'one third'), f1b: wf(s, 2, 'two sixths'), f2: wf(s, 1, 'two fifths'),
        bar1, red1: wf(s, 3, 'two'), bar2, red2: wf(s, 4, 'two'), join: wf(s, 5, 'the same red'), same: [wf(s, 5, 'same size')],
      }} />
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene: s }) => {
  const check = s.lines[5].from + 26; // just before "Before", so "choice B" stays 2 s
  const five = s.lines[5];
  return (
    <>
      <Until b={check}>
        <Bars n={6} fr={FR1} part={10} t={{
          f1: NOW, f1b: NOW, f2: NOW, bar1: NOW, red1: NOW, bar2: NOW, red2: NOW, join: NOW, same: [NOW, wf(s, 1, 'red')],
          lift: wf(s, 0, 'missing'), liftNum: wf(s, 0, 'ten'), each: wf(s, 1, 'ten'), redSum: wf(s, 1, 'twenty'),
          hot: wf(s, 2, 'three'), restSum: wf(s, 2, 'thirty'), cut: wf(s, 3, 'split'), ask: wf(s, 3, 'number'), half: wf(s, 4, 'fifteen'),
        }} />
        <Badge x={1340} y={456} w={500} h={130} size={76} start={wf(s, 4, 'fifteen')} text="15 green" />
        <Say x={1655} y={598} start={wf(s, 4, "that's")} size={56} color={OK}>choice B</Say>
      </Until>
      <Chime at={lineEnd(s, 4)} />
      {/* the table's parts start at `check`; its number cues are the spoken segments */}
      <After a={check}>
        <Table y={140} pitch={230}
          t1={[wf(s, 5, 'twenty'), seg(s, 5, 2, 6), seg(s, 5, 3, 6), wf(s, 5, 'sixty')]}
          t2={[wf(s, 6, 'twenty'), seg(s, 6, 2, 7), seg(s, 6, 3, 7), wf(s, 6, 'fifty')]} />
        <Eq x={1610} y={246} start={wf(s, 5, 'third')} tex="60 \div 3" size={60} />
        <Eq x={1610} y={316} start={five.from + 257} tex="=\,20" size={60} color={RED} />
        <MarkIcon ok x={1795} y={326} start={five.from + 266} />
        <Eq x={1610} y={455} start={wf(s, 6, 'out')} tex="\dfrac{20}{50}" size={60} color={RED} />
        <Eq x={1712} y={455} start={wf(s, 6, 'two')} tex="=\,\dfrac25" size={60} color={RED} />
        <MarkIcon ok x={1690} y={640} size={90} start={wf(s, 6, 'works')} />
        <Say x={1010} y={655} start={wf(s, 6, 'it')} size={64} color={OK}>It works: 15 green</Say>
      </After>
    </>
  );
};
const After: React.FC<{ a: number; children: React.ReactNode }> = ({ a, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10);
  return o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const now = wf(s, 4, 'now');
  const later = wf(s, 1, 'later');
  const x = 560;
  return (
    <>
      <Stage><Bag cx={300} base={520} s={1.25} gone={ease(f, wf(s, 1, "what's"), 36)} /></Stage>
      <Say x={300} y={545} center start={wf(s, 0, 't')} end={wf(s, 1, 'minus')} size={54}><i>T</i> marbles</Say>
      <Say x={300} y={545} center start={wf(s, 1, 'minus')} size={54}><i>T</i> − 10 left</Say>
      <Say x={x} y={250} start={NOW} end={wf(s, 0, 'let')} size={64}>Second way: an equation</Say>
      <Say x={x} y={118} start={wf(s, 0, 't')} size={56} color={VIO}><i>T</i> = total marbles at first</Say>
      <Tag x={x} y={200} start={s.lines[1].from} color={RED} size={48}>red before</Tag>
      <Tag x={x + 330} y={200} start={later} color={RED} size={48}>red after</Tag>
      <Eq x={x + 20} y={300} start={wf(s, 1, 'one')} tex="\dfrac13\,T" size={64} />
      <Eq x={x + 215} y={300} start={wf(s, 2, 'equal')} tex="\vphantom{\dfrac13}=" size={64} color={VIO} />
      <EqSeq x={x + 330} y={300} size={64} segs={[{ tex: '\\dfrac25', a: wf(s, 1, 'two') }, { tex: '\\,(T-10)', a: wf(s, 1, 't', "that's") }]} />
      <Tag x={1350} y={335} start={wf(s, 3, 'both')} end={now} size={48}>× 15 on both sides</Tag>
      <EqSeq x={x + 20} y={475} size={64} segs={[{ tex: '5T', a: wf(s, 3, 'five') }, { tex: '\\;=\\;', a: wf(s, 3, 'right') }, { tex: '6T', a: wf(s, 3, 'six') }, { tex: '\\,-\\,60', a: wf(s, 3, 'minus') }]} />
      <Say x={1350} y={440} start={wf(s, 3, 'five')} end={now} size={50} color={C.ink}>15 × 1/3 = 5</Say>
      <Say x={1350} y={515} start={wf(s, 3, 'six')} end={now} size={50} color={C.ink}>15 × 2/5 = 6</Say>
      <Say x={1350} y={590} start={wf(s, 3, 'sixty')} end={now} size={50} color={C.ink}>6 × 10 = 60</Say>
      <EqSeq x={x + 20} y={570} size={64} segs={[{ tex: '5T\\;=\\;5T', a: wf(s, 4, 'one') }, { tex: '\\,+\\,T\\,-\\,60', a: wf(s, 4, 'extra'), color: VIO }]} />
      <Eq x={x + 20} y={665} start={wf(s, 4, 'sixty')} tex="T\;=\;60" size={68} color={VIO} />
      <Say x={1350} y={440} start={now + 8} size={52}>60 − 10 = 50 left</Say>
      <Say x={1350} y={520} start={wf(s, 4, 'twenty')} size={52} color={RED}>60 ÷ 3 = 20 red</Say>
      <Say x={1350} y={600} start={wf(s, 5, 'thirty')} size={52}>50 − 20 = 30</Say>
      <Say x={1350} y={680} start={wf(s, 5, 'fifteen')} size={52} color={OK}>30 ÷ 2 = 15 green</Say>
      <Chime at={lineEnd(s, 5)} volume={0.2} />
      <Tag x={x} y={754} start={wf(s, 6, 'when the')} size={48}>Good when the top numbers are hard to match</Tag>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene: s }) => {
  const from = s.lines.map((l) => l.from);
  const T: { l: string; v: string; w: string; idea: string; say: string; cell: Cell }[] = [
    { l: 'A', v: '10', w: 'ten', idea: 'one part: the blue marbles Kim took', say: 'one part', cell: 'out' },
    { l: 'C', v: '20', w: 'twenty', idea: 'the red marbles, not the green ones', say: 'the red', cell: 'red' },
    { l: 'D', v: '25', w: 'twenty-five', idea: 'the blue marbles before Kim took any', say: 'the blue', cell: 'blue0' },
    { l: 'E', v: '30', w: 'thirty', idea: 'blue + green, not split in half', say: 'what', cell: 'rest' },
  ];
  return (
    <>
      <Table y={235} pitch={245} out ring={[...T.map((t, i): [Cell, number, number] => [t.cell, wf(s, i, t.w), from[i + 1] - 4]), ['green', wf(s, 4, 'after')]]} />
      {T.map((t, i) => (
        <div key={t.l}>
          <ChoiceChip x={110} y={130} letter={t.l} value={t.v} start={i ? from[i] - 4 : NOW} vstart={wf(s, i, t.w)} end={from[i + 1] - 4} />
          <Say x={480} y={143} start={wf(s, i, t.say)} end={from[i + 1] - 4} size={56}>{t.idea}</Say>
        </div>
      ))}
      <Say x={110} y={143} start={from[4] - 4} size={56}>Ask yourself:</Say>
      <Tag x={520} y={135} start={wf(s, 4, 'which')} size={56}>Which color?</Tag>
      <Tag x={970} y={135} start={wf(s, 4, 'is it')} size={56}>Before or after?</Tag>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene: s }) => {
  const m = { f1: wf(s, 0, 'one fourth'), out: wf(s, 1, 'four'), now: seg(s, 1, 1, 4), f2: seg(s, 1, 2, 4), same: wf(s, 1, 'blue and green'), ask: wf(s, 2, 'how many') };
  return (
    <>
      <QCard q={Q2} m={m} />
      <Fig q={Q2} m={m} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard q={Q2} />
    <Fig q={Q2} noMid />
    <Ring scene={scene} />
  </>
);
const VAns: SceneComponent = ({ scene: s }) => {
  const b1 = wf(s, 0, 'two parts');
  const b2 = wf(s, 0, 'two', 'then');
  return (
    <>
      <Stage><VBag cx={820} base={390} end={b1 - 4} /><VBag cx={820} base={735} end={b2 - 4} gone /></Stage>
      <Bars n={8} fr={['\\dfrac14', '\\dfrac28', '\\dfrac27']} part={4} t={{
        f1: NOW, f1b: wf(s, 0, 'two'), f2: NOW, bar1: b1 - 4, red1: b1, bar2: b2 - 4, red2: b2, join: b2 + 20,
        lift: wf(s, 1, 'part'), liftNum: wf(s, 1, 'four'), each: wf(s, 1, 'four', 'every'),
        hot: wf(s, 2, 'five'), restSum: wf(s, 2, 'twenty'), cut: wf(s, 2, 'green', 'half'), ask: wf(s, 2, 'so'), half: wf(s, 3, 'ten'),
      }} />
      <Badge x={1340} y={456} w={500} h={130} size={76} start={wf(s, 3, 'ten')} text="10 green" />
      <Chime at={s.lines[3].from + 40} />
    </>
  );
};
const VBag: React.FC<{ cx: number; base: number; end: number; gone?: boolean }> = ({ cx, base, end, gone }) => {
  const f = useCurrentFrame();
  return <Bag cx={cx} base={base} s={0.85} gone={gone ? 1 : 0} o={1 - ease(f, end, 10)} />;
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => {
  const top = wf(s, 0, 'top');
  return (
    <>
      <Tag x={X_MID} y={135} center start={wf(s, 0, 'one color')} color={RED} size={60}>one color stays the same</Tag>
      <Eq x={310} y={250} start={NOW} tex="\dfrac13" size={84} color={RED} />
      <Eq x={410} y={250} start={wf(s, 0, 'fractions')} tex="=\,\dfrac{2}{6}" size={84} color={RED} />
      <Eq x={408} y={570} start={NOW} tex="\phantom{=\,}\dfrac25" size={84} color={RED} />
      <Say x={680} y={420} start={top} size={60}>same top number</Say>
      <Say x={680} y={520} start={wf(s, 0, 'then')} size={60} color={OK}>same size parts</Say>
      <Stage>
        {[[6, 290], [5, 620]].map(([n, y]) => range(n).map((i) => <rect key={`${n}${i}`} x={680 + i * 170} y={y} width={170} height={100} fill={i < 2 ? RED : '#d5dae6'} stroke="#fff" strokeWidth={6} />))}
      </Stage>
      <SignOff start={s.lines[1].from + 20} text="See you at the next puzzle!" />
    </>
  );
};
const X_MID = 960;

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail: blue marbles fly out of the bag ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['1/3 to', <span key="b" style={{ color: RED }}>2/5?</span>]}>
    <AbsoluteFill style={{ position: 'relative' }}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <Bag cx={290} base={620} s={1.75} />
        {[[420, 130], [500, 70], [590, 130], [520, 190], [610, 230]].map(([x, y]) => <Marble key={`${x}`} x={x} y={y} r={42} c={BLU} />)}
      </svg>
    </AbsoluteFill>
  </ThumbFrame>
);
