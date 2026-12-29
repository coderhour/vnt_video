import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import {
  AMB, Brace, Card, Chime, ChoicePills, Chip, Dots, endOf, GRN, INK, L, Lbl, Mk, Ones, OK, QCard, RED, Row, SLUG, Strike, SVG, T, Tile, TICK, VIO, win, wf,
} from './parts';

export { SLUG };

const TX = 300;
const DROP = 14;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = wf(scene, 0, 'when');
  const k = ease(f, t, 12);
  const pts = Array.from({ length: 8 }, (_, i) => { const a = (Math.PI / 8) * (2 * i + 1); return `${1350 + 170 * Math.sin(a)},${420 - 170 * Math.cos(a)}`; }).join(' ');
  return (
    <>
      <Ones x={TX} y={300} start={4} stagger={DROP} drop />
      <Lbl x={TX} y={500} start={wf(scene, 0, 'more')} size={60} color={C.muted}>1, 11, 111, 1111…</Lbl>
      {k > 0 && (
        <SVG>
          <g opacity={k} transform={`translate(0 ${(1 - k) * 20})`}>
            <polygon points={pts} fill={RED} stroke="#fff" strokeWidth={8} />
            <text x={1350} y={430} textAnchor="middle" fontSize={78} fontWeight={900} fill="#fff">STOP</text>
          </g>
        </SVG>
      )}
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const like = wf(scene, 1, 'like');
  const ch = [wf(scene, 3, 'nine'), wf(scene, 3, 'eleven'), wf(scene, 3, 'eighteen'), wf(scene, 3, 'twenty two'), wf(scene, 3, 'ninety nine')];
  return (
    <>
      {[0, 1, 2, 3].map((i) => <Tile key={i} x={TX + i * 130} y={150} d="1" start={like + i * 6} />)}
      <QCard start={4} h={[wf(scene, 2, 'what'), wf(scene, 2, 'fewest'), wf(scene, 2, 'multiple')]} y={400} />
      <ChoicePills x={TX} y={640} start={(i) => 16 + i * 4} read={ch} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = wf(scene, 1, 'splits');
  return (
    <>
      {[0, 1, 2, 3].map((i) => <Tile key={i} x={TX + i * 130} y={150} d="1" end={cut - 4} />)}
      <Brace x1={TX} x2={TX + 490} y={290} label="four 1s" start={wf(scene, 0, 'has')} end={cut - 4} />
      <SVG>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} opacity={ease(f, cut + 4 + i * 6, 8)}>
            <rect x={TX + i * 220} y={150} width={210} height={110} rx={20} fill="#fff" stroke={VIO} strokeWidth={6} />
            <text x={TX + i * 220 + 105} y={206} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={VIO}>99</text>
          </g>
        ))}
      </SVG>
      <Dots x={TX + 1100} y={150} start={cut + 34} />
      <Lbl x={TX} y={294} start={cut + 4} size={56} color={VIO} weight={900}>multiple of 99</Lbl>
      <Chip x={TX + 460} y={282} start={wf(scene, 1, 'nothing')} color={OK} size={54} solid>nothing left over</Chip>
      <QCard y={400} />
      <ChoicePills x={TX} y={640} start={() => -99} />
    </>
  );
};

// ============================================================ try1 / try2
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard h={[-99, -99, -99]} start={-99} x={80} y={140} w={1750} />
    <ChoicePills x={80} y={440} start={() => -99} w={200} size={48} />
    <Ones x={80} y={600} />
    <Countdown scene={scene} seconds={5} x={1500} y={585} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard n="33" h={[-99, -99, -99]} start={-99} x={80} y={140} w={1750} />
    <Ones x={80} y={600} />
    <Countdown scene={scene} seconds={5} x={1500} y={585} tick={TICK} />
  </>
);

// ============================================================ sol1: the 9 test
const Sol1: SceneComponent = ({ scene }) => {
  const t2 = wf(scene, 2, 'digits') - 10;
  return (
    <>
      <Row x={TX} y={130} tex={T`99`} start={wf(scene, 0, 'ninety nine')} size={88} />
      <Row x={TX + 116} y={130} tex={T`{} = 9 \times 11`} start={wf(scene, 0, 'times')} size={88} />
      <Card x={TX} y={270} w={760} start={wf(scene, 0, 'test for nine')} color={VIO}>Test for 9</Card>
      <Card x={TX + 800} y={270} w={760} start={wf(scene, 0, 'eleven', 0, 1)} color={AMB} dim={0.3} dimT={t2}>Test for 11</Card>
      <SVG>
        <Mk ok x={TX + 690} y={320} start={wf(scene, 1, 'both')} end={t2} />
        <Mk ok x={TX + 1470} y={320} start={wf(scene, 1, 'divide')} end={t2} />
      </SVG>
      <Lbl x={TX} y={420} start={wf(scene, 1, 'ninety nine')} end={t2} size={56} color={OK} weight={900}>both pass ⇒ 99 divides it</Lbl>
      <Lbl x={TX} y={440} start={wf(scene, 2, 'digits')} size={52}>the digits add up to a multiple of 9</Lbl>
      <Row x={TX} y={540} tex={T`1 + 1 + 1 + \cdots + 1 = \text{count of 1s}`} start={wf(scene, 3, 'digit sum')} size={72} />
      <Chip x={TX} y={700} start={wf(scene, 3, 'multiple')} color={VIO} size={60} solid>count is a multiple of 9</Chip>
    </>
  );
};

// ============================================================ sol1-eleven
const S = 130; // slot step
const Eleven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const signs = ['+', '−', '+', '−', '+']; // slot 4 (rightmost) is the ones digit
  const signT = [wf(scene, 0, 'plus', 0, 0), wf(scene, 0, 'minus', 0, 0), wf(scene, 0, 'plus', 0, 1), wf(scene, 0, 'minus', 0, 1)]; // slots 4,3,2,1
  const oddT = wf(scene, 4, 'odd');
  const slot = (k: number) => TX + k * S;
  const pair = (a: number, b: number, t: number, col: string) => {
    const k = ease(f, t, 12);
    return <path key={a} d={`M${slot(a) + 50} 415 v30 H${slot(b) + 50} v-30`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" opacity={k} />;
  };
  return (
    <>
      {[0, 1, 2, 3, 4].map((k) => (
        <Tile key={k} x={slot(k)} y={290} d="1" start={k === 0 ? oddT : 0} color={k === 0 ? RED : GRN} />
      ))}
      {signs.map((s, k) => (
        <Lbl key={k} x={slot(k) + 28} y={170} start={k === 0 ? oddT + 4 : signT[4 - k]} size={84} weight={900} color={s === '+' ? OK : RED}>{s}</Lbl>
      ))}
      <SVG>
        {pair(3, 4, wf(scene, 2, 'minus'), VIO)}
        {pair(1, 2, wf(scene, 2, 'minus', 0, 1), VIO)}
        <Mk ok x={slot(5) + 390} y={345} start={wf(scene, 3, 'zero')} end={l(4)} size={34} />
        <Mk x={slot(5) + 390} y={345} start={wf(scene, 4, 'not')} size={34} />
      </SVG>
      <Lbl x={TX} y={470} start={wf(scene, 1, 'zero')} size={56} color={AMB} weight={900}>result: 0 or a multiple of 11</Lbl>
      <Lbl x={TX + 770} y={470} start={wf(scene, 1, 'divides')} size={56} color={AMB} weight={900}>⇒ 11 divides it</Lbl>
      <Row x={TX} y={570} tex={T`1 - 1 + 1 - 1`} start={wf(scene, 2, 'one')} end={l(4)} size={84} />
      <Row x={TX + 590} y={570} tex={T`{} = 0`} start={wf(scene, 2, 'zero')} end={l(4)} size={84} />
      <Row x={TX} y={570} tex={T`1 - 1 + 1 - 1 + 1`} start={wf(scene, 4, 'odd')} size={84} color={RED} />
      <Row x={TX + 766} y={570} tex={T`{} = 1`} start={wf(scene, 4, 'is one', 1)} size={84} color={RED} />
      <Lbl x={slot(5) + 20} y={180} start={wf(scene, 0, 'go')} end={l(3)} size={50} color={VIO} weight={900}>← start from the right</Lbl>
      <Lbl x={slot(5) + 20} y={312} start={wf(scene, 3, 'even')} end={l(4)} size={56} color={OK} weight={900}>even count</Lbl>
      <Lbl x={slot(5) + 20} y={312} start={oddT} size={56} color={RED} weight={900}>odd count</Lbl>
      <Lbl x={70} y={314} start={wf(scene, 4, 'left over')} size={50} color={RED}>left over</Lbl>
      <Chip x={TX} y={700} start={wf(scene, 5, 'must')} color={OK} size={66} solid>count must be even</Chip>
    </>
  );
};

// ============================================================ sol1-both
const Both: SceneComponent = ({ scene }) => (
  <>
    <Card x={TX} y={150} w={620} start={wf(scene, 0, 'multiple')} color={VIO}>multiple of 9</Card>
    <Card x={TX + 700} y={150} w={620} start={wf(scene, 0, 'also')} color={AMB}>even</Card>
    <Tile x={TX} y={320} d="9" start={wf(scene, 1, 'nine')} color={VIO} />
    <SVG>
      <Strike x={TX} y={320} w={100} h={110} start={wf(scene, 1, 'fails')} />
      <Mk x={TX + 170} y={375} start={wf(scene, 1, 'odd')} size={30} />
    </SVG>
    <Lbl x={TX + 230} y={340} start={wf(scene, 1, 'odd')} size={56} color={RED}>odd</Lbl>
    <Tile x={TX + 520} y={320} d="?" start={wf(scene, 1, 'next')} end={wf(scene, 2, 'eighteen')} color={VIO} w={170} />
    <Tile x={TX + 520} y={320} d="18" start={wf(scene, 2, 'eighteen')} color={OK} w={170} />
    <Lbl x={TX + 740} y={332} start={wf(scene, 2, 'ones')} size={80} color={OK} weight={900}>ones</Lbl>
    <ChoicePills x={TX} y={600} start={() => -99} green={2} greenT={endOf(scene, 2) - 14} />
    <Chime start={endOf(scene, 2)} />
  </>
);

// ============================================================ sol2
const PW = 112;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const six = [0, 1, 2, 3, 4, 5];
  const l1 = wf(scene, 1, 'one hundred') - 8;
  const l6 = wf(scene, 6, 'single') - 8;
  const slide = ease(f, wf(scene, 3, 'we'), 22);
  const pairs = ['11', '22', '33', '44', '55', '66', '77', '89'];
  const q = wf(scene, 7, 'remainder');
  const qEnd = wf(scene, 8, 'dividing') - 8;
  return (
    <>
      <SVG>
        {[4, 2, 0].map((k, i) => (
          <line key={k} x1={TX + 143 + k * 110 - 10} y1={150} x2={TX + 143 + k * 110 - 10} y2={290} stroke={VIO} strokeWidth={8} strokeDasharray="14 10" strokeLinecap="round" opacity={win(f, wf(scene, 0, 'pairs') + i * 14, l1)} />
        ))}
      </SVG>
      <Dots x={TX} y={170} end={l1} />
      {six.map((k) => <Tile key={k} x={TX + 140 + k * 110} y={170} d="1" w={96} start={0} end={l1} />)}
      <Lbl x={TX} y={320} start={wf(scene, 0, 'starting')} end={l1} size={54} color={VIO}>pairs, from the right</Lbl>
      <Row x={TX} y={200} tex={T`100 = 99 + 1`} start={wf(scene, 1, 'one hundred')} end={l(2)} size={100} />
      <Row x={TX} y={380} tex={T`100 \text{ of it} = 99 \text{ of it} + 1 \text{ more}`} start={wf(scene, 1, 'so')} end={l(2)} size={64} />
      {[0, 1, 2, 3].map((k) => <Tile key={k} x={TX + k * 110} y={140} d="1" w={96} start={wf(scene, 2, 'take')} end={l(4)} />)}
      <Row x={TX} y={320} tex={T`1111 = 11 \times 100 + 11`} start={wf(scene, 2, "that's")} end={l(4)} size={72} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: win(f, wf(scene, 3, 'ninety nines'), l(4)) * (1 - 0.7 * slide), transform: `translate(0px, ${slide * 70}px)` }}>
        <Row x={TX} y={450} tex={T`= 11 \times 99`} start={wf(scene, 3, 'ninety nines')} size={72} box={VIO} />
      </div>
      <Row x={TX + 460} y={462} tex={T`{} + 11 + 11`} start={wf(scene, 3, 'is eleven')} end={l(4)} size={72} />
      <Lbl x={TX} y={680} start={wf(scene, 3, 'add')} end={l(4)} size={54} color={VIO}>just add the pairs!</Lbl>
      {[0, 1, 2].map((k) => <Tile key={k} x={TX + k * 200} y={160} d="11" w={PW + 40} size={60} color={VIO} start={wf(scene, 4, 'even') + k * 8} end={l(5)} />)}
      <Dots x={TX + 600} y={160} start={wf(scene, 4, 'even') + 24} end={l(5)} />
      <Row x={TX} y={330} tex={T`11 + 11 + 11 + \cdots`} start={wf(scene, 4, 'elevens')} end={l(5)} size={84} />
      <Lbl x={TX} y={500} start={wf(scene, 4, 'adding')} end={l(5)} size={56} color={VIO}>one 11 for each pair</Lbl>
      {Array.from({ length: 9 }, (_, k) => <Tile key={k} x={TX + k * PW} y={160} d="11" w={PW - 8} size={52} color={VIO} start={wf(scene, 5, 'nine elevens') + k * 6} end={l6} />)}
      <Row x={TX} y={330} tex={T`9 \times 11 = 99`} start={wf(scene, 5, 'make')} end={l6} size={84} />
      <Chip x={TX} y={520} start={wf(scene, 5, 'eighteen')} end={l6} color={OK} size={60} solid>9 pairs = 18 ones</Chip>
      <Tile x={TX} y={170} d="1" start={wf(scene, 6, 'single')} end={l(7)} color={RED} />
      {[0, 1, 2].map((k) => <Tile key={k} x={TX + 130 + k * 160} y={170} d="11" w={140} size={60} color={VIO} start={wf(scene, 6, 'sits')} end={l(7)} />)}
      <Dots x={TX + 610} y={170} start={wf(scene, 6, 'sits')} end={l(7)} />
      <Row x={TX} y={340} tex={T`1 + 11 + 11 + \cdots`} start={wf(scene, 6, 'plus')} end={l(7)} size={80} color={RED} />
      <Lbl x={TX} y={500} start={wf(scene, 6, 'never')} end={l(7)} size={54} color={RED}>never a multiple of 11</Lbl>
      <Row x={TX} y={170} tex={T`111111111111111111 \div 99`} start={wf(scene, 7, 'divide')} end={qEnd} size={72} />
      <Brace x1={TX} x2={TX + 784} y={290} label="eighteen 1s" start={wf(scene, 7, 'eighteen') + 6} end={qEnd} />
      <Lbl x={TX} y={410} start={q} end={qEnd} size={56} color={OK}>no remainder</Lbl>
      <div style={{ position: 'absolute', left: TX, top: 510, display: 'flex', gap: 20, fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ opacity: win(f, q, qEnd) }}>=</span>
        {pairs.map((p, i) => <span key={i} style={{ color: i % 2 ? VIO : GRN, opacity: win(f, q + 4 + i * 6, qEnd) }}>{p}</span>)}
      </div>
      <Lbl x={TX} y={190} start={wf(scene, 8, 'dividing')} size={72} color={VIO} weight={900}>÷ 99 → chop into pairs</Lbl>
      <Lbl x={TX} y={330} start={wf(scene, 8, 'pairs')} size={60}>pairs do both tests at once</Lbl>
    </>
  );
};

// ============================================================ traps
type Mark = [number, string];
const ROWS: { c: number; v: string; n9: boolean; n11: boolean; a: Mark; b: Mark; why: string }[] = [
  { c: 0, v: '9', n9: true, n11: false, a: [0, 'passes'], b: [0, 'fails'], why: 'odd' },
  { c: 1, v: '11', n9: false, n11: false, a: [1, 'left'], b: [1, 'odd'], why: 'odd' },
  { c: 3, v: '22', n9: false, n11: true, a: [2, 'not'], b: [2, 'even'], why: 'sum 22' },
  { c: 4, v: '99', n9: true, n11: false, a: [4, 'ninety nine'], b: [4, 'odd'], why: 'odd' },
];
const Traps: SceneComponent = ({ scene }) => {
  const rowTop = (k: number) => 170 + k * 140;
  return (
    <>
      <SVG>
        {ROWS.map((r, k) => (
          <g key={r.c}>
            <Mk ok={r.n9} x={TX + 690} y={rowTop(k) + 50} start={wf(scene, r.a[0], r.a[1])} />
            <Mk ok={r.n11} x={TX + 1360} y={rowTop(k) + 50} start={wf(scene, r.b[0], r.b[1])} />
          </g>
        ))}
      </SVG>
      {ROWS.map((r, k) => {
        const t = wf(scene, k === 3 ? 3 : k, 'choice');
        return (
          <div key={r.c}>
            <Chip x={TX} y={rowTop(k)} start={t} color={RED} size={60} solid>{'ABCDE'[r.c]}  {r.v}</Chip>
            <Lbl x={TX + 380} y={rowTop(k) + 14} start={t + 6} size={52}>test for 9</Lbl>
            <Lbl x={TX + 1030} y={rowTop(k) + 14} start={t + 6} size={52}>test for 11</Lbl>
            <Lbl x={TX + (r.why === 'odd' ? 1430 : 770)} y={rowTop(k) + 14} start={r.why === 'odd' ? wf(scene, r.b[0], 'odd') : wf(scene, 2, 'twenty two', 0, 1)} size={52} color={RED}>{r.why}</Lbl>
          </div>
        );
      })}
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Ones x={TX} y={150} start={wf(scene, 0, 'again')} />
    <QCard n="33" start={wf(scene, 1, 'what')} h={[wf(scene, 0, 'only'), wf(scene, 1, 'fewest'), wf(scene, 1, 'multiple')]} y={340} />
  </>
);

// ============================================================ variant-answer
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Row x={TX} y={150} tex={T`33 = 3 \times 11`} start={wf(scene, 0, 'thirty three')} end={l(3)} size={88} />
      <Chip x={TX + 700} y={165} start={wf(scene, 0, 'even')} end={l(3)} color={AMB} size={56} solid>count is even</Chip>
      <Lbl x={TX} y={284} start={wf(scene, 1, 'digits')} end={l(3)} size={52}>the digits add up to a multiple of 3</Lbl>
      <Chip x={TX} y={380} start={wf(scene, 1, 'multiple', 0, 1)} end={l(3)} color={VIO} size={56} solid>count is a multiple of 3</Chip>
      <Tile x={TX} y={520} d="3" start={wf(scene, 2, 'three')} end={l(3)} color={VIO} />
      <SVG><g opacity={win(f, wf(scene, 2, 'fails'), l(3))}><Strike x={TX} y={520} w={100} h={110} start={wf(scene, 2, 'fails')} /></g></SVG>
      <Lbl x={TX + 180} y={540} start={wf(scene, 2, 'odd')} end={l(3)} size={56} color={RED}>odd</Lbl>
      <Tile x={TX + 520} y={520} d="?" start={wf(scene, 2, 'next')} end={l(3)} color={VIO} w={170} />
      {[0, 1, 2, 3, 4, 5].map((k) => <Tile key={k} x={TX + k * 120} y={170} d="1" w={104} start={wf(scene, 3, 'six') + k * 6} />)}
      <Chip x={TX} y={350} start={wf(scene, 3, 'six')} color={OK} size={80} solid>6 ones</Chip>
      <Row x={TX} y={560} tex={T`33 \times 3367 =`} start={wf(scene, 4, 'thirty three')} size={88} />
      <Row x={TX + 584} y={560} tex={T`111111`} start={wf(scene, 4, 'is')} size={88} />
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Row x={TX} y={130} tex={T`99 = 9 \times 11`} start={wf(scene, 0, 'ninety nine')} size={80} />
    <Card x={TX} y={290} w={640} start={wf(scene, 0, 'into nine', 1)} color={VIO}>Test for 9</Card>
    <Card x={TX + 740} y={290} w={640} start={wf(scene, 0, 'and eleven', 1)} color={AMB}>Test for 11</Card>
    <SVG>
      <Mk ok x={TX + 580} y={340} start={wf(scene, 0, 'pass')} size={26} />
      <Mk ok x={TX + 1320} y={340} start={wf(scene, 0, 'pass')} size={26} />
    </SVG>
    <Lbl x={TX} y={450} start={wf(scene, 1, 'adds')} size={64} color={VIO} weight={900}>add the digits</Lbl>
    <Lbl x={TX + 740} y={450} start={wf(scene, 1, 'pairs')} size={64} color={AMB} weight={900}>pair them up</Lbl>
    <SignOff start={wf(scene, 2, 'catch')} text="Catch you next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-eleven': Eleven,
  'sol1-both': Both,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: 1 1 1 … running toward a 99 tag. No pairs, no signs, no countable row, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>When</span>, <span key="c" style={{ whiteSpace: 'nowrap' }}>Do You</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>Stop?</span>]}>
    <svg width={640} height={560} viewBox="0 0 640 560">
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={10 + i * 130} y={100} width={110} height={130} rx={26} fill={GRN} />
          <text x={65 + i * 130} y={166} textAnchor="middle" dominantBaseline="central" fontSize={100} fontWeight={900} fill="#fff">1</text>
        </g>
      ))}
      <text x={455} y={166} textAnchor="middle" dominantBaseline="central" fontSize={100} fontWeight={900} fill={C.muted}>…</text>
      <text x={320} y={440} textAnchor="middle" fontSize={190} fontWeight={900} fill={VIO}>÷ 99</text>
    </svg>
  </ThumbFrame>
);

void [INK];
