import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Bar, CA, CB, CC, Card, Cuts, CHIME, Choices5, Chip, Item, Items, Lbl, Mk, NEVER, Pieces, QCard, RunTable, StrikeTex, TICK, TexAt, lineEnd, sq, wf, win } from './parts';

const L = at;

// ============================================================ intro
const BigCard: React.FC<{ cx: number; color: string; txt: React.ReactNode; name: string; flip?: number; txt2?: React.ReactNode }> = ({ cx, color, txt, name, flip = NEVER, txt2 }) => {
  const f = useCurrentFrame();
  const p = ease(f, flip, 14);
  const sx = Math.abs(Math.cos(p * Math.PI));
  const shown = p > 0.5 && txt2 !== undefined ? txt2 : txt;
  return (
    <>
      <div style={{ position: 'absolute', left: cx - 120, top: 230, width: 240, height: 300, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `8px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900, color, boxShadow: '0 8px 28px rgba(30,40,80,0.1)', transform: `scaleX(${sx})` }}>{shown}</div>
      <div style={{ position: 'absolute', left: cx - 150, top: 545, width: 300, textAlign: 'center', fontSize: 48, fontWeight: 900, color }}>{name}</div>
    </>
  );
};
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flip = wf(scene, 1, 'four');
  // The question card comes in before the scene ends; Question picks it up fully shown.
  const card = wf(scene, 1, 'start', 1, 16);
  if (f >= card) return <QuestionCard from={card} t={Array(6).fill(NEVER)} light={() => NEVER} />;
  return (
    <>
      <BigCard cx={480} color={CA} txt="3" txt2="4" flip={flip} name="a first" />
      <BigCard cx={820} color={CB} txt="?" name="b middle" />
      <BigCard cx={1160} color={CC} txt="?" name="c last" />
      <Lbl x={650} y={320} w={80} align="center" size={110} color={C.muted} start={0}>+</Lbl>
      <Lbl x={990} y={320} w={80} align="center" size={110} color={C.muted} start={0}>+</Lbl>
      <Lbl x={1330} y={340} w={400} size={100} color={C.ink} start={0}>= 100</Lbl>
      <Lbl x={480} y={640} w={500} align="center" size={50} color={C.red} start={wf(scene, 0, 'no answers')} end={flip}>no answers</Lbl>
      <Lbl x={480} y={640} w={560} align="center" size={50} color={C.green} start={wf(scene, 1, 'more than')}>the most answers</Lbl>
      <Lbl x={620} y={720} w={900} align="center" size={56} color={C.ink} start={0}>each one divides the next</Lbl>
      <TexAt x={1500} y={710} w={500} size={64} start={0} tex={'a < b < c'} />
    </>
  );
};

// ============================================================ question
const QuestionCard: React.FC<{ from: number; t: number[]; light: (i: number) => number }> = ({ from, t, light }) => (
  <>
    <QCard x={110} y={150} w={1700} from={from} t={t} />
    <Choices5 x={110} y={600} show={() => from} light={light} />
  </>
);
export const Question: SceneComponent = ({ scene }) => {
  const sh = sq(scene, 3, 'nine ten eleven thirteen sixteen');
  return (
    <QuestionCard from={-30} light={(i) => sh[i]} t={[wf(scene, 2, 'how many'), wf(scene, 1, 'positive integers'), wf(scene, 1, 'getting bigger'), wf(scene, 1, 'add up'), wf(scene, 2, 'divides'), wf(scene, 2, 'divides', 1)]} />
  );
};

// ============================================================ asked
const Eq: React.FC<{ x: number; start: number; end?: number; tex: string; color?: string }> = ({ x, start, end, tex, color }) => (
  <TexAt x={x} y={735} w={560} size={56} start={start} end={end} tex={tex} color={color} />
);
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0);
  const tA = wf(scene, 1, 'four');
  const tB = wf(scene, 1, 'eight');
  const tC = wf(scene, 1, 'eighty eight');
  const lab = (t: number, v: number): string => (f >= t ? String(v) : '');
  return (
    <>
      <TexAt x={120} y={170} w={900} align="left" size={64} start={wf(scene, 0, 'divides')} tex={'a \\mid b \\text{ means } b \\text{ is a multiple of } a'} />
      <TexAt x={120} y={290} w={900} align="left" size={64} start={wf(scene, 0, 'each number')} tex={'b \\mid c \\text{ means } c \\text{ is a multiple of } b'} />
      <Bar start={tA - 4} end={l2} segs={[{ v: 4, color: CA, name: 'a', label: lab(tA, 4) }, { v: 8, color: CB, name: 'b', label: lab(tB, 8) }, { v: 88, color: CC, name: 'c', label: lab(tC, 88) }]} />
      <Eq x={380} start={tB + 6} end={l2} tex={'8 = 2 \\times 4'} />
      <Eq x={900} start={tC + 6} end={l2} tex={'88 = 11 \\times 8'} />
      <Eq x={1450} start={wf(scene, 1, 'hundred')} end={l2} tex={'4 + 8 + 88 = 100'} />
      <div style={{ opacity: win(f, 0, l2) }}><Mk x={1740} y={735} ok start={wf(scene, 1, 'hundred', 0, 10)} /></div>
      <TexAt x={960} y={400} w={800} size={80} start={wf(scene, 2, 'bigger')} tex={'a < b < c'} />
      <StrikeTex x={700} y={560} w={190} size={72} start={wf(scene, 2, 'equal')} strike={wf(scene, 2, 'equal', 0, 8)} tex={'a = b'} />
      <StrikeTex x={1100} y={560} w={190} size={72} start={wf(scene, 2, 'neighbors')} strike={wf(scene, 2, 'neighbors', 0, 8)} tex={'b = c'} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={140} w={1200} size={48} t={[0, 0, 0, 0, 0, 0]} />
    <Choices5 x={100} y={600} w={1300} size={58} show={() => 0} light={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-start
const U = 14;
const X0 = 260;
export const SolStart: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0);
  const l3 = L(scene, 3, 0);
  const bx = (v: number) => X0 + v * U;
  const cutB = [bx(4) + 56];
  const cutC8 = range(10).map((k) => bx(12) + 112 * (k + 1));
  const cutC4 = range(21).map((k) => bx(12) + 56 * (k + 1)).filter((x) => !cutC8.includes(x));
  const barO = (1 - ease(f, l2, 10) * 0.55) * (1 - ease(f, l3 - 6, 10));
  const cB = wf(scene, 0, 'copies');
  const cC = wf(scene, 0, 'copies', 1);
  const c4 = wf(scene, 1, 'copies');
  const rt = sq(scene, 3, 'one two four five ten twenty twenty fifty one');
  return (
    <>
      <div style={{ opacity: barO }}>
        <Bar start={2} segs={[{ v: 4, color: CA, name: 'a' }, { v: 8, color: CB, name: 'b' }, { v: 88, color: CC, name: 'c' }]} hideNums={f > cB - 30} />
        <Cuts xs={cutB} t0={cB} t1={cB + 14} />
        <Cuts xs={cutC8} t0={cC} t1={cC + 30} />
        <Cuts xs={cutC4} t0={c4} t1={c4 + 60} />
      </div>
      <Lbl x={X0} y={460} w={1400} size={48} color={C.muted} start={wf(scene, 1, 'made')} end={l3 - 6}>25 equal tiles of 4</Lbl>
      <TexAt x={X0} y={722} w={900} align="left" size={64} start={wf(scene, 1, 'divides')} end={l3 - 6} tex={'a \\mid 100'} />
      <Card x={120} y={190} w={1000} start={wf(scene, 2, 'three')} end={l3 - 6} border={C.red} size={48}>
        <div>3 + 3 + 3 + …</div>
        <div><Tex tex={'33 \\times 3 = 99'} size={56} /> <span style={{ color: C.red }}>1 left over</span></div>
      </Card>
      <Lbl x={X0 + 300} y={738} w={900} size={48} color={C.red} start={wf(scene, 2, 'threes')} end={l3 - 6}>a = 3 can't work</Lbl>
      <RunTable t0={l3} rt={rt} />
      <TexAt x={150} y={330} w={900} align="left" size={80} start={l3 + 6} tex={'a \\mid 100'} />
      <Lbl x={150} y={460} w={900} size={52} color={C.muted} start={l3 + 6}>a = every factor of 100</Lbl>
    </>
  );
};

// ============================================================ sol1-one
const W7 = { x0: 150, u: 7, y: 230, h: 80 };
export const SolOne: SceneComponent = ({ scene }) => {
  const cp = wf(scene, 1, 'copies');
  const tiles = [{ v: 33, color: CB, name: 'b', label: '' }, { v: 33, color: CC, label: '' }, { v: 33, color: CC, label: '' }];
  const ts = sq(scene, 2, 'one three nine eleven thirty ninety');
  const sA = wf(scene, 3, "isn't");
  const sC = wf(scene, 3, 'zero');
  const it = (v: string, i: number): Item => ({ v, t: ts[i], strike: v === '1' ? sA : v === '99' ? sC : undefined });
  const four = wf(scene, 3, 'four');
  return (
    <>
      <Bar {...W7} start={2} end={cp} size={48} segs={[{ v: 1, color: CA, name: 'a' }, { v: 99, color: CB, stripe: true, label: 'b + c' }]} />
      <Bar {...W7} start={cp + 4} size={48} segs={[{ v: 1, color: CA, name: 'a' }, ...tiles]} />
      <Lbl x={612} y={318} w={80} align="center" size={48} color={CC} start={cp + 4}>c</Lbl>
      <TexAt x={150} y={380} w={600} align="left" size={56} start={wf(scene, 0, 'ninety nine')} tex={'b + c = 99'} />
      <TexAt x={150} y={470} w={600} align="left" size={56} start={wf(scene, 1, 'divides')} tex={'b \\mid 99'} />
      <Items x={150} y={560} size={48} items={['1', '3', '9', '11', '33', '99'].map(it)} />
      <Lbl x={150} y={645} w={300} size={48} color={C.red} start={sA}>= a</Lbl>
      <Lbl x={640} y={645} w={300} size={48} color={C.red} start={sC}>c = 0</Lbl>
      <RunTable t0={-100} ct={{ 0: four }} hi={[0, four]} />
    </>
  );
};

// ============================================================ sol1-two
export const SolTwo: SceneComponent = ({ scene }) => {
  const base = wf(scene, 1, 'ninety');
  const grey = wf(scene, 1, 'two', 0);
  const it = (v: string, i: number): Item => ({
    v,
    t: base + i * 8,
    grey: ['1', '7', '49'].includes(v) ? grey + 6 : undefined,
    green: v === '14' ? wf(scene, 2, 'fourteen') : undefined,
    strike: v === '2' ? wf(scene, 2, 'two') + 6 : v === '98' ? wf(scene, 2, 'out') : undefined,
  });
  const l1 = L(scene, 1, 0);
  const one = wf(scene, 2, 'one');
  return (
    <>
      <TexAt x={150} y={190} w={700} align="left" size={64} start={wf(scene, 0, 'ninety eight')} tex={'b + c = 98'} />
      <Chip x={150} y={300} color={C.muted} size={48} start={wf(scene, 0, 'jobs') - 20} end={l1}>job 1</Chip>
      <Chip x={420} y={300} color={C.muted} size={48} start={wf(scene, 0, 'jobs') - 6} end={l1}>job 2</Chip>
      <Chip x={150} y={300} color={CB} size={52} start={wf(scene, 1, 'divide')}>b ∣ 98</Chip>
      <Chip x={420} y={300} color={CA} size={52} start={wf(scene, 1, 'multiple')}>2 ∣ b</Chip>
      <Items x={150} y={460} size={48} items={['1', '2', '7', '14', '49', '98'].map(it)} />
      <Lbl x={262} y={545} w={300} size={48} color={C.red} start={wf(scene, 2, 'two') + 6}>= a</Lbl>
      <Lbl x={690} y={545} w={300} size={48} color={C.red} start={wf(scene, 2, 'out')}>c = 0</Lbl>
      <Lbl x={150} y={640} w={900} size={48} color={C.muted} start={grey + 6}>odd: not multiples of 2</Lbl>
      <RunTable t0={-100} ct={{ 0: 0, 1: one }} hi={[1, one]} />
    </>
  );
};

// ============================================================ sol1-four
export const SolFour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = wf(scene, 0, 'four', 1);
  const t96 = wf(scene, 0, 'ninety six', 1);
  const mid: [string, number][] = [['8', wf(scene, 1, 'eight')], ['12', wf(scene, 1, 'twelve')], ['16', wf(scene, 1, 'sixteen')], ['24', wf(scene, 1, 'twenty four')], ['32', wf(scene, 1, 'thirty two')], ['48', wf(scene, 1, 'forty eight')]];
  const s48 = wf(scene, 2, 'forty eight', 1);
  const items: Item[] = [
    { v: '4', t: t4, strike: t4 + 10 },
    ...mid.map(([v, t]): Item => ({ v, t, strike: v === '48' ? s48 : undefined })),
    { v: '96', t: t96, strike: t96 + 10 },
  ];
  const five = wf(scene, 2, 'five');
  void f;
  return (
    <>
      <TexAt x={150} y={190} w={700} align="left" size={64} start={wf(scene, 0, 'ninety six')} tex={'b + c = 96'} />
      <Chip x={150} y={300} color={CA} size={52} start={wf(scene, 0, 'multiples')}>4 ∣ b</Chip>
      <Chip x={420} y={300} color={CB} size={52} start={wf(scene, 0, 'divide')}>b ∣ 96</Chip>
      <Items x={130} y={470} pitch={124} size={48} items={items} />
      <Lbl x={130} y={560} w={300} size={48} color={C.red} start={t4 + 10}>= a</Lbl>
      <Lbl x={1000} y={560} w={300} size={48} color={C.red} start={t96 + 10}>c = 0</Lbl>
      <TexAt x={150} y={650} w={500} align="left" size={56} start={wf(scene, 2, 'leaves')} tex={'96 - 48 = 48'} />
      <Lbl x={640} y={655} w={300} size={48} color={C.red} start={wf(scene, 2, 'equal')}>c = b</Lbl>
      <RunTable t0={-100} ct={{ 0: 0, 1: 0, 2: five }} hi={[2, five]} />
      <Chip x={150} y={740} color={C.green} size={48} solid start={five}>biggest group</Chip>
    </>
  );
};

// ============================================================ sol1-rest
const Row: React.FC<{ y: number; tex: string; items: { v: string; t: number; kind: 'ok' | 'bad'; tag?: string; tagT?: number }[]; extra?: { tex: string; t: number }; res: number; resT: number; t0: number }> = ({ y, tex, items, extra, res, resT, t0 }) => (
  <>
    <TexAt x={110} y={y + 4} w={480} align="left" size={56} start={t0} tex={tex} />
    <Items x={620} y={y} pitch={140} size={48} items={items.map((i): Item => ({ v: i.v, t: i.t, green: i.kind === 'ok' ? i.t + 8 : undefined, strike: i.kind === 'bad' ? i.t + 8 : undefined }))} />
    {items.map((i, k) => i.tag && <Lbl key={k} x={620 + 140 * k} y={y + 76} w={140} size={48} color={C.red} start={i.tagT ?? i.t + 8}>{i.tag}</Lbl>)}
    {extra && <TexAt x={110} y={y + 72} w={480} align="left" size={56} start={extra.t} tex={extra.tex} color={C.muted} />}
    <Lbl x={1090} y={y + 8} w={140} size={48} color={res ? C.green : C.red} start={resT}>{`→ ${res}`}</Lbl>
  </>
);
export const SolRest: SceneComponent = ({ scene }) => {
  const r0 = wf(scene, 0, 'both');
  const r1 = wf(scene, 1, 'one');
  const r2 = wf(scene, 2, 'none');
  const o3 = wf(scene, 3, 'fifty', 0, 14);
  const o3b = o3 + 18;
  return (
    <>
      <Row y={124} t0={wf(scene, 0, 'ninety five')} tex={'100 - 5 = 95'} res={0} resT={r0}
        items={[{ v: '5', t: wf(scene, 0, 'be five', 0, 8), kind: 'bad', tag: '= a' }, { v: '95', t: wf(scene, 0, 'ninety five', 1), kind: 'bad', tag: 'c = 0' }]} />
      <Row y={268} t0={wf(scene, 1, 'ninety')} tex={'100 - 10 = 90'} res={1} resT={r1}
        items={[{ v: '10', t: wf(scene, 1, 'ten'), kind: 'bad', tag: '= a' }, { v: '30', t: wf(scene, 1, 'thirty'), kind: 'ok' }, { v: '90', t: wf(scene, 1, 'ninety', 0, 14), kind: 'bad', tag: 'c = 0' }]}
        extra={{ tex: '90 - 30 = 60', t: wf(scene, 1, 'sixty') }} />
      <Row y={412} t0={wf(scene, 2, 'eighty')} tex={'100 - 20 = 80'} res={0} resT={r2}
        items={[{ v: '20', t: wf(scene, 2, 'twenty'), kind: 'bad', tag: '= a' }, { v: '40', t: wf(scene, 2, 'forty'), kind: 'bad', tag: 'c = b', tagT: wf(scene, 2, 'equal') }, { v: '80', t: wf(scene, 2, 'eighty', 0, 14), kind: 'bad', tag: 'c = 0' }]}
        extra={{ tex: '80 - 40 = 40', t: wf(scene, 2, 'forty', 1) }} />
      <TexAt x={110} y={570} w={330} align="left" size={56} start={wf(scene, 3, 'twenty five')} tex={'a = 25:'} />
      <TexAt x={430} y={570} w={330} align="left" size={56} start={wf(scene, 3, 'fifty')} tex={'b \\ge 50'} />
      <TexAt x={760} y={570} w={330} align="left" size={56} start={o3} tex={'c \\le 25'} color={C.red} />
      <Mk x={1080} y={574} ok={false} start={o3 + 8} size={52} />
      <TexAt x={110} y={642} w={330} align="left" size={56} start={o3b} tex={'a = 50:'} />
      <TexAt x={430} y={642} w={330} align="left" size={56} start={o3b} tex={'b \\ge 100'} color={C.red} />
      <Mk x={1080} y={646} ok={false} start={o3b + 8} size={52} />
      <TexAt x={110} y={714} w={330} align="left" size={56} start={o3b + 12} tex={'a = 100:'} />
      <Lbl x={430} y={720} w={560} size={48} color={C.red} start={o3b + 12}>nothing left</Lbl>
      <Mk x={1080} y={718} ok={false} start={o3b + 20} size={52} />
      <RunTable t0={-100} ct={{ 0: 0, 1: 0, 2: 0, 3: r0, 4: r1, 5: r2, 6: o3, 7: o3b, 8: o3b + 12 }} />
    </>
  );
};

// ============================================================ sol1-answer
export const SolAnswer: SceneComponent = ({ scene }) => {
  const [t4, t1, t5, t1b] = sq(scene, 0, 'four one five one');
  const sh = wf(scene, 1, 'eleven');
  const mk = lineEnd(scene, 1);
  const q = wf(scene, 0, 'is');
  return (
    <>
      <RunTable t0={-100} ct={{ 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 }} />
      <Pieces x={110} y={190} size={72} parts={[['4', t4], ['+ \\;1', t1], ['+ \\;5', t5], ['+ \\;1', t1b], ['=', q]]} />
      <Lbl x={780} y={185} w={200} size={80} color={C.violet} start={q} end={sh}>?</Lbl>
      <Lbl x={780} y={185} w={200} size={80} color={C.green} start={sh}>11</Lbl>
      <Choices5 x={100} y={705} size={48} gap={18} w={1720} show={() => 0} light={() => NEVER} markC={mk} />
      <Answer x={500} y={470} value="C" start={mk} chime={CHIME} />
    </>
  );
};
void [win, Tex, Mk];
