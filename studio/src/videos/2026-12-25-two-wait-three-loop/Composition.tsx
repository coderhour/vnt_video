import { Fragment } from 'react';
import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import {
  AMB, AMBT, Badge, Card, Chain, Chime, Chip, ChoiceRow, DecRow, endOf, GRN, GREY, Hl, INK, L, Lbl, NEVER, OK, RED, Row, SLUG, Strike, Strip, T, Tiles, TICK, Tray, VIO, Verdict, win,
} from './parts';

export { SLUG };

const HL_A = '#ffe3b0';

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Strip x={700} y={250} start={0} label={T`\dfrac17 =`} block="142857" reps={1} tag={false} tileStart={(i) => 4 + i * 5} />
    <Chip x={1450} y={270} start={L(scene, 0, 0.3)} color={GRN} size={56}>6 digits loop</Chip>
    <Strip x={700} y={570} start={L(scene, 0, 0.45)} label={T`\dfrac1{12} =`} wait="08" block="3" reps={3} tileStart={(i) => L(scene, 0, 0.5 + i * 0.07)} />
    <Chip x={1450} y={590} start={L(scene, 0, 0.75)} color={GRN} size={56}>1 digit loops</Chip>
  </>
);

// ============================================================ question
const QCard: React.FC<{ scene: Scene; hl?: boolean; w?: number; size?: number; x?: number; y?: number }> = ({ scene, hl = true, w = 1680, size = 54, x = 120, y = 120 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  const k = (s: string) => <Tex tex={s} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      What is the smallest positive integer {k('n')} for which the decimal for {k(T`1/n`)} has <Hl on={h(1, 0.5)} color={HL_A}>exactly two digits before its repeating block</Hl>, and <Hl on={h(2, 0.4)}>the shortest repeating block has exactly 3 digits</Hl>?
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} />
    <ChoiceRow x={150} y={560} w={290} start={(i) => L(scene, 3, 0.3 + i * 0.13)} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Strip x={620} y={300} start={0} label={T`\dfrac1n =`} wait="??" block="abc" reps={2} tileStart={(i) => (i < 2 ? L(scene, 0, 0.3 + i * 0.1) : L(scene, 0, 0.55 + (i - 2) * 0.06))} />
    <Chip x={960} y={600} center start={L(scene, 1, 0.4)} color={VIO} size={64} solid>smallest n = ?</Chip>
  </>
);

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} hl={false} x={80} y={110} w={1180} size={42} />
    <ChoiceRow x={80} y={560} w={200} size={46} start={() => -99} />
    <Countdown scene={scene} seconds={5} x={1570} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-nines
const Nines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = L(scene, 3, 0);
  return (
    <>
      <DecRow y={130} label="x =" whole="0" frac={T`.123123123\ldots`} start={L(scene, 0, 0.5)} end={t3} xEq={870} />
      <DecRow y={250} label={T`1000x =`} whole="123" frac={T`.123123123\ldots`} start={L(scene, 1, 0.3)} end={t3} xEq={870} />
      <Chip x={1500} y={260} start={L(scene, 1, 0.4)} end={t3} color={VIO} size={44}>3 places</Chip>
      <Strike x={1000} y={176} w={470} start={L(scene, 2, 0.15)} end={t3} />
      <Strike x={1000} y={296} w={470} start={L(scene, 2, 0.15)} end={t3} />
      <div style={{ position: 'absolute', left: 340, top: 372, width: 1240, height: 6, background: INK, opacity: ease(f, L(scene, 2, 0.1), 8) * (1 - ease(f, t3, 8)) }} />
      <DecRow y={400} label={T`1000x - x = 999x =`} whole="123" frac="" start={L(scene, 2, 0.5)} end={t3} xEq={870} />
      <Row x={340} y={150} start={L(scene, 3, 0.1)} tex={T`x = \dfrac{123}{999}`} size={72} />
      <Card x={340} y={400} w={1000} start={L(scene, 3, 0.5)} color={GRN} size={50}>
        <Tex tex={T`0.\overline{abc} = \dfrac{abc}{999}`} size={64} />
      </Card>
      <Lbl x={340} y={680} start={L(scene, 3, 0.7)} size={40} color={C.muted} weight={700}>abc = the three-digit block, not a × b × c</Lbl>
    </>
  );
};

// ============================================================ sol1-slide
const Slide: SceneComponent = ({ scene }) => {
  const t2 = L(scene, 2, 0);
  const Q = T`{\color{#d98200}\square\square}`;
  return (
    <>
      <Strip x={560} y={170} start={0} end={t2 + 6} label={T`\dfrac1n =`} wait="??" block="abc" reps={2} tileStart={(i) => 2 + i * 2} />
      <Chip x={1480} y={180} start={L(scene, 0, 0.3)} end={t2 + 6} color={VIO} size={64} solid>× 100</Chip>
      <Row x={360} y={350} start={L(scene, 0, 0.55)} end={t2 + 6} tex={T`\dfrac{100}{n} = ${Q}.\overline{{\color{#0cc281}abc}}`} size={64} />
      <Row x={260} y={505} start={L(scene, 1, 0.1)} end={t2 + 6} tex={T`${Q} + 0.\overline{abc} = ${Q} + \dfrac{abc}{999}`} size={56} />
      <Row x={260} y={655} start={L(scene, 1, 0.55)} end={t2 + 6} tex={T`= \dfrac{${Q} \times 999 + abc}{999}`} size={56} />
      <Row x={560} y={200} start={t2 + 4} tex={T`\dfrac{100}{n} = \dfrac{K}{999}`} size={80} />
      <Row x={560} y={470} start={L(scene, 3, 0.1)} tex={T`n \times K = 100 \times 999`} size={72} />
      <Card x={560} y={640} w={900} start={L(scene, 3, 0.6)} color={GRN} size={52}>n divides <Tex tex={T`100 \times 999`} size={56} /></Card>
    </>
  );
};

// ============================================================ sol1-tiles
const Tiles1: SceneComponent = ({ scene }) => {
  const t2 = L(scene, 2, 0);
  const a = (n: number, t0: number) => ({ t: n === 2 ? '2' : '5', c: AMB, start: L(scene, 0, t0) });
  return (
    <>
      <Row x={300} y={170} start={L(scene, 0, 0.05)} end={t2 + 4} tex={T`100 =`} size={72} />
      <Tiles x={560} y={160} end={t2 + 4} items={[a(2, 0.35), a(2, 0.5), a(5, 0.65), a(5, 0.8)]} />
      <Row x={300} y={380} start={L(scene, 1, 0.05)} end={t2 + 4} tex={T`999 =`} size={72} />
      <Tiles x={560} y={370} end={t2 + 4} items={[{ t: '3', c: GRN, start: L(scene, 1, 0.3) }, { t: '3', c: GRN, start: L(scene, 1, 0.42) }, { t: '3', c: GRN, start: L(scene, 1, 0.54) }, { t: '37', c: GRN, start: L(scene, 1, 0.7) }]} />
      <Tray start={t2 + 4} />
      <Lbl x={960} y={720} center w={1400} start={L(scene, 2, 0.7)} size={52} color={VIO}>n is built only from these eight tiles</Lbl>
    </>
  );
};

// ============================================================ sol1-wait
const Wait: SceneComponent = ({ scene }) => {
  const t2 = L(scene, 2, 0), t3 = L(scene, 3, 0), t1 = L(scene, 1, 0);
  const tkF = L(scene, 3, 0.75);
  return (
    <>
      <Tray start={-99} dims={{ 1: L(scene, 0, 0.5), 3: L(scene, 0, 0.7) }} dimEnds={{ 1: L(scene, 2, 0.5), 3: L(scene, 2, 0.5) }} redims={{ 2: L(scene, 3, 0.4), 3: L(scene, 3, 0.4) }} brackets={[0, 1]} bracketsAt={t2 + 10} picked={[{ t: '4', c: AMB, start: tkF }]} />
      <Card x={560} y={130} w={800} start={L(scene, 0, 0.3)} end={t1 + 4} color={AMB} size={50}>at most one 2 and one 5</Card>
      <Strip x={620} y={200} s={0.8} start={t1 + 8} end={t2 + 4} label={T`\dfrac{10}{n} =`} lead="?" block="abc" reps={2} tag={false} labelW={330} />
      <Lbl x={1440} y={215} start={L(scene, 1, 0.7)} end={t2 + 4} size={40} color={GRN}>the loop has begun</Lbl>
      <Row x={560} y={700} start={L(scene, 1, 0.2)} end={t2 + 4} tex={T`n \mid 10 \times 999`} size={64} />
      <Verdict x={600} y={150} start={t2 + 4} ok={false} text="at most 1 digit waits: too few" size={50} />
      <Row x={300} y={700} start={L(scene, 3, 0.15)} tex={T`2 \times 2 = 4`} size={64} />
      <Row x={1050} y={700} start={L(scene, 3, 0.45)} tex={T`5 \times 5 = 25`} size={64} />
      <Verdict x={640} y={706} start={tkF - 10} ok size={44} />
      <Lbl x={1050} y={800} start={t3 + 8} size={36} color={C.muted} weight={700}>bigger</Lbl>
    </>
  );
};

// ============================================================ sol1-block
const Block: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0), t4 = L(scene, 4, 0);
  const tk = L(scene, 4, 0.75);
  return (
    <>
      <Tray start={-99} dims={{ 2: -99, 3: -99, 6: t2 + 20, 7: t2 + 30 }} dimEnds={{ 6: t3 + 6, 7: L(scene, 3, 0.4) }} redims={{ 7: L(scene, 4, 0.3) }} brackets={[2, 3]} bracketsAt={t3 + 10} picked={[{ t: '4', c: AMB, start: -99 }, { t: '27', c: GRN, start: tk, from: [560, 700] }]} />
      <Strip x={620} y={200} s={0.9} start={0} end={t1 + 4} label={T`\dfrac1n =`} block={'???'} reps={1} tag={false} tileStart={(i) => 6 + i * 4} />
      <Strip x={620} y={200} s={0.9} start={t1 + 4} end={t2 + 4} label={T`\dfrac79 =`} block="777" reps={1} tag={false} tileStart={(i) => t1 + 12 + i * 6} />
      <Lbl x={430} y={715} start={L(scene, 1, 0.5)} end={t2 + 4} size={44} color={C.muted} weight={700}>a shorter loop must fit into 3 evenly: only length 1</Lbl>
      <Row x={200} y={150} start={L(scene, 2, 0.1)} end={t3 + 4} tex={T`9 = 3 \times 3 \qquad \dfrac{100}{n} = \dfrac{K}{9}`} size={60} />
      <Lbl x={200} y={720} start={L(scene, 2, 0.5)} end={t3 + 4} size={46} color={GRN}>a one-digit loop, or it ends</Lbl>
      <Lbl x={400} y={720} start={L(scene, 3, 0.4)} end={t4 + 4} size={50} color={VIO}>all three 3s, or the 37</Lbl>
      <Row x={300} y={700} start={L(scene, 4, 0.15)} end={tk + 60} tex={T`3 \times 3 \times 3 = 27`} size={64} />
      <Row x={1050} y={700} start={L(scene, 4, 0.45)} tex={T`27 < 37`} size={64} />
      <Verdict x={640} y={800} start={tk - 10} ok size={44} />
    </>
  );
};

// ============================================================ sol1-answer
const Answer: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0), tAns = endOf(scene, 1);
  return (
    <>
      <Tray start={-99} redims={{ 2: -99, 3: -99, 7: -99 }} picked={[{ t: '4', c: AMB, start: -99 }, { t: '27', c: GRN, start: -99 }]} result={{ t: '= 108', start: t1 + 20 }} />
      <Row x={450} y={140} start={L(scene, 0, 0.2)} end={t1 + 4} tex={T`n = 4 \times 27`} size={84} />
      <Row x={450} y={140} start={t1 + 8} tex={T`n = 4 \times 27 = 108`} size={84} />
      <Badge x={1640} y={220} value="108 · B" start={tAns} size={70} />
      <Confetti x={1640} y={220} start={tAns} seed={7} />
      <Chime start={tAns} />
      <Strip x={560} y={740} s={0.9} start={L(scene, 2, 0.1)} label={T`\dfrac1{108} =`} labelW={300} wait="00" block="925" reps={2} tileStart={(i) => L(scene, 2, 0.35 + i * 0.07)} />
    </>
  );
};

// ============================================================ sol2-rule
const Rule: SceneComponent = ({ scene }) => (
  <>
    <ChoiceRow x={245} y={190} w={260} start={(i) => L(scene, 0, 0.2 + i * 0.1)} ptr={L(scene, 0, 0.6)} />
    <Card x={260} y={360} w={1400} start={L(scene, 1, 0.2)} color={VIO} size={50}>
      <Tex tex={T`\text{remainder} \;\to\; \times 10, \text{ then } \div n \;\to\; \text{next digit + new remainder}`} size={60} />
    </Card>
    <Card x={260} y={660} w={1400} start={L(scene, 2, 0.2)} color={GRN} size={50}>same remainder again → same digits again, from its first appearance</Card>
  </>
);

// ============================================================ sol2-54 / sol2-108
const StepRows: React.FC<{ rows: string[]; cols: number[]; y: number; start: (i: number) => number; end?: number }> = ({ rows, cols, y, start, end }) => (
  <>
    {rows.map((r, i) => (
      <Row key={i} x={cols[i % cols.length]} y={y + Math.floor(i / cols.length) * 75} start={start(i)} end={end} tex={r} size={52} />
    ))}
  </>
);

const Sol54: SceneComponent = ({ scene }) => {
  const xs = [360, 660, 960, 1260];
  const st = (i: number) => L(scene, 0, 0.12 + i * 0.17);
  return (
    <>
      <ChoiceRow x={580} y={110} w={220} size={44} start={() => -99} strike={{ 0: L(scene, 2, 0.6) }} />
      <Chain rems={[1, 10, 46, 28]} digits={[0, 1, 8, 5]} back={1} xs={xs} cy={390} start={st} backAt={L(scene, 0, 0.85)} colors={{ at: L(scene, 1, 0.1), waits: 1 }} />
      <StepRows rows={[T`10 = 0 \cdot 54 + 10`, T`100 = 1 \cdot 54 + 46`, T`460 = 8 \cdot 54 + 28`, T`280 = 5 \cdot 54 + 10`]} cols={[300, 1000]} y={505} start={(i) => st(i + 1) + 6} />
      <Strip x={560} y={725} s={0.8} start={L(scene, 1, 0.3)} label={T`\dfrac1{54} =`} labelW={300} wait="0" block="185" reps={2} />
      <Verdict x={1380} y={730} start={L(scene, 2, 0.15)} ok={false} text="needs 2 to wait" size={46} />
    </>
  );
};

const Sol108: SceneComponent = ({ scene }) => {
  const xs = [300, 600, 900, 1200, 1500];
  const st = (i: number) => L(scene, 0, 0.1 + i * 0.12);
  const t3 = L(scene, 3, 0);
  return (
    <>
      <ChoiceRow x={580} y={110} w={220} size={44} start={() => -99} strike={{ 0: -99 }} green={1} greenT={L(scene, 2, 0.5)} dim={{ 2: L(scene, 2, 0.1), 3: L(scene, 2, 0.1), 4: L(scene, 2, 0.1) }} />
      <Chain rems={[1, 10, 100, 28, 64]} digits={[0, 0, 9, 2, 5]} back={2} xs={xs} cy={390} start={st} backAt={L(scene, 0, 0.9)} colors={{ at: L(scene, 1, 0.1), waits: 2 }} loopFrom={2} />
      <StepRows rows={[T`10 = 0 \cdot 108 + 10`, T`100 = 0 \cdot 108 + 100`, T`1000 = 9 \cdot 108 + 28`, T`280 = 2 \cdot 108 + 64`, T`640 = 5 \cdot 108 + 100`]} cols={[60, 660, 1260]} y={505} start={(i) => st(i + 1) + 6} end={t3 + 4} />
      <Strip x={560} y={725} s={0.8} start={L(scene, 1, 0.3)} label={T`\dfrac1{108} =`} labelW={300} wait="00" block="925" reps={2} />
      <Lbl x={1560} y={198} start={L(scene, 2, 0.15)} size={40} color={C.muted} weight={700}>bigger</Lbl>
      <Badge x={1700} y={740} value="108 · B" start={L(scene, 2, 0.6)} size={60} />
      <Card x={100} y={520} w={900} start={L(scene, 3, 0.15)} color={VIO} size={46}>choices given: test, smallest first</Card>
      <Card x={1040} y={520} w={720} start={L(scene, 3, 0.55)} color={GRN} size={46}>no choices: build it</Card>
    </>
  );
};

// ============================================================ traps
const TrapCell: React.FC<{ scene: Scene; i: number; x: number; y: number; letter: string; tex: string; wait: string; block: string; note: string; noteOk?: boolean }> = ({ scene, i, x, y, letter, tex, wait, block, note }) => {
  const t = L(scene, i, 0.05);
  const te = endOf(scene, i);
  return (
    <>
      <Chip x={x} y={y} start={t} color={VIO} size={48} solid>{letter}</Chip>
      <Row x={x + 130} y={y - 2} start={t + 4} tex={tex} size={56} />
      <Strike x={x + 130} y={y + 6} w={letter === 'A' ? 75 : 105} h={60} start={te - 10} />
      <Strip x={x + 20} y={y + 160} s={0.8} start={L(scene, i, 0.3)} wait={wait} block={block} reps={2} tag={false} />
      <Verdict x={x} y={y + 290} start={L(scene, i, 0.6)} ok={false} text={note} size={40} />
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCell scene={scene} i={0} x={80} y={120} letter="A" tex={T`54 = 2 \times 27`} wait="0" block="185" note="waits 1, needs 2" />
    <TrapCell scene={scene} i={1} x={1000} y={120} letter="C" tex={T`135 = 5 \times 27`} wait="0" block="074" note="waits 1, needs 2" />
    <TrapCell scene={scene} i={2} x={80} y={500} letter="D" tex={T`148 = 4 \times 37`} wait="00" block="675" note="fits, but 4 × 27 is smaller" />
    <TrapCell scene={scene} i={3} x={1000} y={500} letter="E" tex={T`675 = 25 \times 27`} wait="00" block="148" note="fits, but 4 × 27 is smaller" />
  </>
);

// ============================================================ variant
const VCard: React.FC<{ x?: number; y?: number; w?: number; size?: number }> = ({ x = 160, y = 120, w = 1600, size = 50 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Now exactly <b style={{ color: AMBT }}>3 digits wait</b>, and the shortest repeating block has exactly <b style={{ color: GRN }}>2 digits</b>. What is the smallest <Tex tex="n" size={size} />?
  </div>
);
const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Strip x={560} y={480} start={L(scene, 0, 0.3)} label={T`\dfrac1n =`} wait="???" block="ab" reps={2} tileStart={(i) => (i < 3 ? L(scene, 0, 0.35 + i * 0.1) : L(scene, 0, 0.6 + (i - 3) * 0.06))} />
    <Chip x={960} y={760} center start={L(scene, 1, 0.4)} color={VIO} size={60} solid>smallest n = ?</Chip>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={80} y={150} w={1180} size={44} />
    <Countdown scene={scene} seconds={5} x={1570} y={500} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const t4 = L(scene, 4, 0);
  const tA = endOf(scene, 3);
  const T2 = (s: number) => ({ t: '2', c: AMB, start: L(scene, 0, s) });
  const T5 = (s: number) => ({ t: '5', c: AMB, start: L(scene, 0, s) });
  const t3 = (s: number, d?: number, de?: number) => ({ t: '3', c: GRN, start: L(scene, 1, s), dim: d, dimEnd: de });
  return (
    <>
      <Row x={160} y={150} start={L(scene, 0, 0.05)} tex={T`1000 =`} size={64} />
      <Tiles x={420} y={130} size={88} items={[T2(0.2), T2(0.3), T2(0.4), T5(0.5), T5(0.6), T5(0.7)]} />
      <Row x={160} y={270} start={L(scene, 0, 0.75)} tex={T`2 \times 2 \times 2 = 8`} size={56} />
      <Verdict x={580} y={276} start={L(scene, 0, 0.92)} ok size={40} />
      <Row x={900} y={270} start={L(scene, 0, 0.8)} tex={T`5 \times 5 \times 5 = 125`} size={56} />
      <Row x={160} y={420} start={L(scene, 1, 0.1)} tex={T`99 =`} size={64} />
      <Tiles x={420} y={400} size={88} items={[t3(0.3), t3(0.45), { t: '11', c: GRN, start: L(scene, 1, 0.65), dim: L(scene, 2, 0.05), dimEnd: L(scene, 2, 0.6) }]} />
      <Lbl x={900} y={430} start={L(scene, 1, 0.5)} size={40} color={C.muted} weight={700}>a loop of two goes over 99</Lbl>
      <Verdict x={160} y={570} start={L(scene, 2, 0.2)} end={L(scene, 2, 0.62)} ok={false} text="only ninths: a one-digit loop" size={44} />
      <Verdict x={160} y={570} start={L(scene, 2, 0.65)} ok text="needs the 11" size={44} />
      <Strip x={500} y={730} s={0.85} start={L(scene, 3, 0.3)} end={t4 + 4} label={T`\dfrac1{88} =`} labelW={300} wait="011" block="36" reps={2} tileStart={(i) => L(scene, 3, 0.35 + i * 0.06)} />
      <Row x={1000} y={560} start={L(scene, 3, 0.1)} tex={T`8 \times 11 = 88`} size={64} />
      <Badge x={1700} y={690} value="88" start={tA} size={80} />
      <Chime start={tA} />
      <Card x={160} y={560} w={760} start={t4 + 6} color={RED} size={48}><Tex tex={T`72 = 8 \times 9`} size={56} /> loop of 1</Card>
      <Strip x={500} y={730} s={0.85} start={t4 + 10} label={T`\dfrac1{72} =`} labelW={300} wait="013" block="8" reps={4} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={140} y={170} w={800} start={L(scene, 0, 0.1)} color={AMB} size={54}><b style={{ color: AMBT }}>2s and 5s</b> → how many digits wait</Card>
    <Card x={980} y={170} w={800} start={L(scene, 0, 0.5)} color={GRN} size={54}><b style={{ color: GRN }}>other primes</b> → how long the loop is</Card>
    <Row cx={960} y={420} start={L(scene, 1, 0.15)} tex={T`\text{smallest piece} \times \text{smallest piece}`} size={72} />
    <Row cx={960} y={580} start={L(scene, 1, 0.55)} tex={T`4 \times 27 = 108`} size={56} color={GREY} />
    <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-nines': Nines,
  'sol1-slide': Slide,
  'sol1-tiles': Tiles1,
  'sol1-wait': Wait,
  'sol1-block': Block,
  'sol1-answer': Answer,
  'sol2-rule': Rule,
  'sol2-54': Sol54,
  'sol2-108': Sol108,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: one big strip, two amber "?" tiles then three blank green tiles under a loop arrow. No digits, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 92, whiteSpace: 'nowrap' }}>Smallest</span>, <span key="b" style={{ color: RED }}>One?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 560 }}>
      <Strip x={170} y={260} s={0.82} start={-99} label={T`\dfrac1n =`} labelW={150} wait="??" block={'\u00a0\u00a0\u00a0'} reps={1} tag={false} />
    </div>
  </ThumbFrame>
);
void [Fragment, NEVER, OK, win, Verdict];
