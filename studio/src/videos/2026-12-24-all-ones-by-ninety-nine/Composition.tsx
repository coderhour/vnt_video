import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import {
  AMB, Brace, Card, Chime, ChoicePills, Chip, Dots, endOf, GRN, INK, L, Lbl, Mk, NEVER, Ones, OK, QCard, RED, Row, SLUG, Strike, SVG, T, Tile, TICK, VIO, win,
} from './parts';

export { SLUG };

const TX = 300;
const DROP = 14;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Ones x={TX} y={300} start={4} stagger={DROP} drop />
    <Lbl x={1000} y={300} start={L(scene, 0, 0.6)} size={120} color={VIO} weight={900}>÷ 99 ?</Lbl>
    <Lbl x={TX} y={500} start={L(scene, 0, 0.7)} size={60} color={C.muted}>1, 11, 111, 1111…</Lbl>
  </>
);

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const ch = [0.1, 0.3, 0.5, 0.68, 0.85].map((t) => L(scene, 3, t));
  return (
    <>
      <Ones x={TX} y={150} />
      <Brace x1={TX} x2={TX + 640} y={280} label="n ones" start={L(scene, 1, 0.5)} />
      <QCard scene={scene} y={400} />
      <ChoicePills x={TX} y={650} start={(i) => ch[i]} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0.1);
  return (
    <>
      <Ones x={TX} y={150} end={t1} />
      <Brace x1={TX} x2={TX + 640} y={280} label="n = how many 1s" start={L(scene, 0, 0.45)} end={t1} />
      {[0, 1, 2].map((i) => <Tile key={i} x={TX + i * 130} y={200} d="1" start={t1 + i * 8} />)}
      <Brace x1={TX} x2={TX + 360} y={330} label="n = 3" start={L(scene, 1, 0.3)} />
      <Row x={900} y={215} tex={T`\Rightarrow\; 111`} start={L(scene, 1, 0.6)} size={110} />
    </>
  );
};

// ============================================================ try1 / try2
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} hl={false} x={80} y={130} w={1100} size={42} />
    <ChoicePills x={80} y={400} start={() => -99} w={200} size={44} />
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} hl={false} three x={80} y={130} w={1100} size={42} />
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1: the 9 test
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2);
  return (
    <>
      <Row x={TX} y={130} tex={T`99 = 9 \times 11`} start={L(scene, 0, 0.35)} size={88} />
      <Card x={TX} y={270} w={760} start={L(scene, 0, 0.55)} color={VIO} dim={0.3} dimT={t2 + 20}>Test for 9</Card>
      <Card x={TX + 800} y={270} w={760} start={L(scene, 0, 0.8)} color={AMB} dim={0.3} dimT={t2}>Test for 11</Card>
      <SVG>
        <Mk ok x={TX + 690} y={320} start={L(scene, 1, 0.35)} end={t2} />
        <Mk ok x={TX + 1470} y={320} start={L(scene, 1, 0.5)} end={t2} />
      </SVG>
      <Lbl x={TX} y={420} start={L(scene, 1, 0.3)} end={t2} size={56} color={OK} weight={900}>both pass ⇒ 99 divides it</Lbl>
      <Lbl x={TX} y={440} start={t2 + 6} size={52}>the digits add up to a multiple of 9</Lbl>
      <Row x={TX} y={540} tex={T`1 + 1 + 1 + \cdots + 1 = n`} start={L(scene, 3, 0.05)} size={80} />
      <Chip x={TX} y={700} start={L(scene, 3, 0.6)} color={VIO} size={60} solid>n is a multiple of 9</Chip>
      {f < 0 && null}
    </>
  );
};

// ============================================================ sol1-eleven
const S = 130; // slot step
const Eleven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const signs = ['+', '−', '+', '−', '+']; // slot 4 (rightmost) is the ones digit
  const oddT = l(4, 0.05);
  const slot = (k: number) => TX + k * S;
  const pair = (a: number, b: number, t: number, col: string) => {
    const k = ease(f, t, 12) * (1 - ease(f, l(3), 10));
    return <path key={a} d={`M${slot(a) + 50} 415 v30 H${slot(b) + 50} v-30`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" opacity={k} />;
  };
  return (
    <>
      {[0, 1, 2, 3, 4].map((k) => (
        <Tile key={k} x={slot(k)} y={290} d="1" start={k === 0 ? oddT : 0} color={k === 0 ? RED : GRN} />
      ))}
      {signs.map((s, k) => (
        <Lbl key={k} x={slot(k) + 28} y={170} start={k === 0 ? oddT + 4 : l(0, 0.25 + (4 - k) * 0.15)} size={84} weight={900} color={s === '+' ? OK : RED}>{s}</Lbl>
      ))}
      <SVG>
        {pair(1, 2, l(2, 0.45), VIO)}
        {pair(3, 4, l(2, 0.7), VIO)}
        {win(f, l(3, 0.2), l(4)) > 0 && <Mk ok x={slot(5) + 140} y={345} start={l(3, 0.5)} end={l(4)} size={34} />}
        {win(f, l(4, 0.5), l(5)) > 0 && <Mk x={slot(5) + 140} y={345} start={l(4, 0.5)} end={l(5)} size={34} />}
      </SVG>
      <Lbl x={TX} y={470} start={l(1, 0.5)} size={56} color={AMB} weight={900}>result: 0 or a multiple of 11</Lbl>
      <Row x={TX} y={570} tex={T`1 - 1 + 1 - 1 = 0`} start={l(2, 0.3)} end={l(4)} size={84} />
      <Row x={TX} y={570} tex={T`1 - 1 + 1 - 1 + 1 = 1`} start={l(4, 0.3)} size={84} color={RED} />
      <Lbl x={slot(5) + 20} y={180} start={l(0, 0.2)} end={l(3)} size={50} color={VIO} weight={900}>← start from the right</Lbl>
      <Lbl x={slot(5) + 20} y={310} start={l(3, 0.2)} end={l(4)} size={90} color={OK} weight={900}>0</Lbl>
      <Lbl x={slot(5) + 20} y={310} start={l(4, 0.4)} end={l(5)} size={90} color={RED} weight={900}>1</Lbl>
      <Lbl x={slot(5) + 210} y={315} start={l(4, 0.6)} end={l(5)} size={52} color={RED}>left over</Lbl>
      <Chip x={TX} y={700} start={l(5, 0.2)} color={OK} size={66} solid>n must be even</Chip>
    </>
  );
};

// ============================================================ sol1-both
const Both: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Card x={TX} y={150} w={620} start={l(0, 0.2)} color={VIO}>multiple of 9</Card>
      <Card x={TX + 700} y={150} w={620} start={l(0, 0.5)} color={AMB}>even</Card>
      <Tile x={TX} y={320} d="9" start={l(1, 0.1)} color={VIO} />
      <SVG>
        <Strike x={TX} y={320} w={100} h={110} start={l(1, 0.3)} />
        <Mk x={TX + 170} y={375} start={l(1, 0.35)} end={l(2)} size={30} />
      </SVG>
      <Lbl x={TX + 230} y={340} start={l(1, 0.35)} end={l(2)} size={56} color={RED}>odd</Lbl>
      <Lbl x={TX + 520} y={320} start={l(1, 0.6)} end={l(2, 0.35)} size={100} color={VIO} weight={900}>?</Lbl>
      <Tile x={TX + 520} y={320} d="18" start={l(2, 0.35)} color={OK} w={170} />
      <Lbl x={TX + 740} y={332} start={l(2, 0.35)} size={80} color={OK} weight={900}>n = 18</Lbl>
      <ChoicePills x={TX} y={600} start={() => -99} green={2} greenT={endOf(scene, 2) - 14} />
      <Chime start={endOf(scene, 2)} />
    </>
  );
};

// ============================================================ sol2
const PW = 112;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const six = [0, 1, 2, 3, 4, 5];
  const slide = ease(f, l(3, 0.55), 22);
  const pairs = ['11', '22', '33', '44', '55', '66', '77', '89'];
  return (
    <>
      {/* L0: six tiles, dashed cuts every two digits from the right */}
      <SVG>
        {[2, 4].map((k, i) => (
          <line key={k} x1={TX + k * 110 - 5} y1={150} x2={TX + k * 110 - 5} y2={290} stroke={VIO} strokeWidth={8} strokeDasharray="14 10" strokeLinecap="round" opacity={win(f, l(0, 0.45 + i * 0.2), l(1))} />
        ))}
      </SVG>
      {six.map((k) => <Tile key={k} x={TX + k * 110} y={170} d="1" w={96} start={0} end={l(1)} />)}
      <Lbl x={TX} y={320} start={l(0, 0.6)} end={l(1)} size={54} color={VIO}>pairs, from the right</Lbl>
      {/* L1: 100 = 99 + 1 */}
      <Row x={TX} y={200} tex={T`100 = 99 + 1`} start={l(1, 0.35)} end={l(2)} size={100} />
      <Row x={TX} y={380} tex={T`100 \text{ of it} = 99 \text{ of it} + 1 \text{ more}`} start={l(1, 0.75)} end={l(2)} size={64} />
      {/* L2-L3: 1111 */}
      {[0, 1, 2, 3].map((k) => <Tile key={k} x={TX + k * 110} y={140} d="1" w={96} start={l(2, 0.05)} end={l(4)} />)}
      <Row x={TX} y={320} tex={T`1111 = 11 \times 100 + 11`} start={l(2, 0.4)} end={l(4)} size={72} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: win(f, l(3, 0.05), l(4)) * (1 - 0.7 * slide), transform: `translate(0px, ${slide * 70}px)` }}>
        <Row x={TX} y={450} tex={T`= 11 \times 99`} start={l(3, 0.05)} size={72} box={VIO} />
      </div>
      <Row x={TX + 460} y={462} tex={T`+ 11 + 11`} start={l(3, 0.05)} end={l(4)} size={72} />
      <Lbl x={TX} y={680} start={l(3, 0.75)} end={l(4)} size={54} color={VIO}>just add the pairs!</Lbl>
      {/* L4: nine pair tiles */}
      {Array.from({ length: 9 }, (_, k) => <Tile key={k} x={TX + k * PW} y={160} d="11" w={PW - 8} size={52} color={VIO} start={l(4, 0.05 + k * 0.05)} end={l(5)} />)}
      <Row x={TX} y={330} tex={T`11 \times 9 = 99`} start={l(4, 0.4)} end={l(5)} size={84} />
      <Chip x={TX} y={520} start={l(4, 0.7)} end={l(5)} color={OK} size={60} solid>9 pairs = 18 ones</Chip>
      {/* L5: odd */}
      <Tile x={TX} y={170} d="1" start={l(5, 0.05)} end={l(6)} color={RED} />
      {[0, 1, 2].map((k) => <Tile key={k} x={TX + 130 + k * 160} y={170} d="11" w={140} size={60} color={VIO} start={l(5, 0.12)} end={l(6)} />)}
      <Dots x={TX + 610} y={170} start={l(5, 0.12)} end={l(6)} />
      <Row x={TX} y={340} tex={T`1 + 11 + 11 + \cdots`} start={l(5, 0.35)} end={l(6)} size={80} color={RED} />
      <Lbl x={TX} y={500} start={l(5, 0.55)} end={l(6)} size={54} color={RED}>never a multiple of 11</Lbl>
      {/* L6: the division */}
      <Row x={TX} y={170} tex={T`111111111111111111 \div 99`} start={l(6, 0.1)} end={l(7)} size={72} />
      <Lbl x={TX} y={310} start={l(6, 0.3)} end={l(7)} size={56} color={OK}>no remainder</Lbl>
      <div style={{ position: 'absolute', left: TX, top: 400, display: 'flex', gap: 20, fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ opacity: win(f, l(6, 0.35), l(7)) }}>=</span>
        {pairs.map((p, i) => <span key={i} style={{ color: i % 2 ? VIO : GRN, opacity: win(f, l(6, 0.4 + i * 0.07), l(7)) }}>{p}</span>)}
      </div>
      {/* L7: when to pick */}
      <Lbl x={TX} y={190} start={l(7, 0.2)} size={72} color={VIO} weight={900}>÷ 99 → chop into pairs</Lbl>
      <Lbl x={TX} y={330} start={l(7, 0.55)} size={60}>pairs do both tests at once</Lbl>
    </>
  );
};

// ============================================================ traps
const ROWS: { c: number; v: string; n9: boolean; n11: boolean; a: [number, number]; b: [number, number] }[] = [
  { c: 0, v: '9', n9: true, n11: false, a: [0, 0.3], b: [0, 0.65] },
  { c: 1, v: '11', n9: false, n11: false, a: [1, 0.2], b: [1, 0.55] },
  { c: 3, v: '22', n9: false, n11: true, a: [2, 0.55], b: [2, 0.25] },
  { c: 4, v: '99', n9: true, n11: false, a: [3, 0.5], b: [4, 0.5] },
];
const Traps: SceneComponent = ({ scene }) => {
  const rowTop = (k: number) => 170 + k * 140;
  return (
    <>
      <SVG>
        {ROWS.map((r, k) => (
          <g key={r.c}>
            <Mk ok={r.n9} x={TX + 780} y={rowTop(k) + 55} start={L(scene, r.a[0], r.a[1])} />
            <Mk ok={r.n11} x={TX + 1330} y={rowTop(k) + 55} start={L(scene, r.b[0], r.b[1])} />
          </g>
        ))}
      </SVG>
      {ROWS.map((r, k) => (
        <div key={r.c}>
          <Chip x={TX} y={rowTop(k)} start={L(scene, k === 3 ? 3 : k)} color={RED} size={60} solid>{'ABCDE'[r.c]}  {r.v}</Chip>
          <Lbl x={TX + 380} y={rowTop(k) + 14} start={L(scene, k === 3 ? 3 : k, 0.15)} size={52}>test for 9</Lbl>
          <Lbl x={TX + 880} y={rowTop(k) + 14} start={L(scene, k === 3 ? 3 : k, 0.15)} size={52}>test for 11</Lbl>
        </div>
      ))}
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Ones x={TX} y={150} d="3" color={VIO} />
    <Brace x1={TX} x2={TX + 640} y={280} label="n threes" start={L(scene, 0, 0.5)} />
    <QCard scene={scene} three y={420} i1={0} i2={1} />
  </>
);

// ============================================================ variant-answer
const VAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Row x={TX} y={150} tex={T`3 - 3 + 3 - 3 = 0`} start={l(0, 0.3)} end={l(3)} size={88} />
      <Chip x={TX + 820} y={165} start={l(0, 0.7)} end={l(3)} color={AMB} size={56} solid>n is even</Chip>
      <Row x={TX} y={330} tex={T`3 + 3 + \cdots + 3 = 3 \times n`} start={l(1, 0.3)} end={l(3)} size={80} />
      <Chip x={TX} y={480} start={l(1, 0.7)} end={l(3)} color={VIO} size={56} solid>n is a multiple of 3</Chip>
      <Chip x={TX} y={650} start={l(2, 0.2)} end={l(3)} color={AMB} size={52}>even</Chip>
      <Chip x={TX + 230} y={650} start={l(2, 0.3)} end={l(3)} color={VIO} size={52}>multiple of 3</Chip>
      <Lbl x={TX + 680} y={655} start={l(2, 0.6)} end={l(3)} size={64} color={INK} weight={900}>n = ?</Lbl>
      {[0, 1, 2, 3, 4, 5].map((k) => <Tile key={k} x={TX + k * 120} y={170} d="3" w={104} color={VIO} start={l(3, 0.05 + k * 0.08)} />)}
      <Chip x={TX} y={350} start={l(3, 0.3)} color={OK} size={90} solid>n = 6</Chip>
      <Row x={TX} y={560} tex={T`99 \times 3367 = 333333`} start={l(4, 0.3)} size={88} />
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Row x={TX} y={130} tex={T`99 = 9 \times 11`} start={l(0, 0.1)} size={80} />
      <Card x={TX} y={290} w={640} start={l(0, 0.35)} color={VIO}>Test for 9</Card>
      <Card x={TX + 740} y={290} w={640} start={l(0, 0.6)} color={AMB}>Test for 11</Card>
      <SVG>
        <Mk ok x={TX + 580} y={340} start={l(0, 0.7)} size={26} />
        <Mk ok x={TX + 1320} y={340} start={l(0, 0.85)} size={26} />
      </SVG>
      <Lbl x={TX} y={450} start={l(1, 0.15)} size={64} color={VIO} weight={900}>add the digits</Lbl>
      <Lbl x={TX + 740} y={450} start={l(1, 0.55)} size={64} color={AMB} weight={900}>pair them up</Lbl>
      <SignOff start={l(2, 0.1)} text="See you soon!" />
    </>
  );
};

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

/** Thumb: 1 1 1 … 1 over 99. No pairs, no signs, no countable row. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Enough</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>ones?</span>]}>
    <svg width={640} height={560} viewBox="0 0 640 560">
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={10 + i * 130} y={100} width={110} height={130} rx={26} fill={GRN} />
          <text x={65 + i * 130} y={166} textAnchor="middle" dominantBaseline="central" fontSize={100} fontWeight={900} fill="#fff">1</text>
        </g>
      ))}
      <text x={455} y={166} textAnchor="middle" dominantBaseline="central" fontSize={100} fontWeight={900} fill={C.muted}>…</text>
      <rect x={510} y={100} width={110} height={130} rx={26} fill={GRN} />
      <text x={565} y={166} textAnchor="middle" dominantBaseline="central" fontSize={100} fontWeight={900} fill="#fff">1</text>
      <text x={320} y={440} textAnchor="middle" fontSize={190} fontWeight={900} fill={VIO}>÷ 99</text>
    </svg>
  </ThumbFrame>
);

void [NEVER, win];
