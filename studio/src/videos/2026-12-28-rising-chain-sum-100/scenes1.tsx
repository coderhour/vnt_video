import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Bar, CA, CB, CC, Card, Cuts, CHIME, Choices5, Chip, Item, Items, Lbl, Mk, NEVER, QCard, RunTable, Seq, TICK, TexAt, lineEnd, wf, win } from './parts';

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
  const l1 = wf(scene, 1, 'but');
  return (
    <>
      <BigCard cx={340} color={CA} txt="3" txt2="4" flip={l1} name="a first" />
      <BigCard cx={680} color={CB} txt="?" name="b middle" />
      <BigCard cx={1020} color={CC} txt="?" name="c last" />
      <Lbl x={510} y={320} w={80} align="center" size={110} color={C.muted} start={2}>{'<'}</Lbl>
      <Lbl x={850} y={320} w={80} align="center" size={110} color={C.muted} start={2}>{'<'}</Lbl>
      <Lbl x={1200} y={350} w={700} size={72} color={C.ink} start={4}>a + b + c = 100</Lbl>
      <Lbl x={340} y={640} w={500} align="center" size={50} color={C.red} start={wf(scene, 0, 'no answers')} end={l1}>no answers</Lbl>
      <Lbl x={340} y={640} w={560} align="center" size={50} color={C.green} start={wf(scene, 1, 'more than')}>the most answers</Lbl>
      <Lbl x={960} y={760} w={1400} align="center" size={56} color={C.ink} start={6}>each one divides the next</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [wf(scene, 3, 'seven'), wf(scene, 3, 'nine'), wf(scene, 3, 'ten'), wf(scene, 3, 'eleven'), wf(scene, 3, 'thirteen')];
  return (
    <>
      <QCard x={110} y={150} w={1700} t={[wf(scene, 2, 'how many'), wf(scene, 1, 'positive integers'), wf(scene, 1, 'growing'), wf(scene, 1, 'add up'), wf(scene, 2, 'first divides'), wf(scene, 2, 'middle one divides')]} />
      <Choices5 x={110} y={560} show={() => 6} light={(i) => sh[i]} />
    </>
  );
};

// ============================================================ asked
const Eq: React.FC<{ x: number; start: number; end?: number; tex: string; color?: string }> = ({ x, start, end, tex, color }) => (
  <TexAt x={x} y={720} w={560} size={56} start={start} end={end} tex={tex} color={color} />
);
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c20 = wf(scene, 2, 'twenty');
  return (
    <>
      <TexAt x={120} y={170} w={900} align="left" size={64} start={wf(scene, 0, 'divides')} tex={'a \\mid b \\;=\\; b \\text{ is a multiple of } a'} />
      <TexAt x={120} y={290} w={900} align="left" size={64} start={wf(scene, 0, 'multiple')} tex={'b \\mid c \\;=\\; c \\text{ is a multiple of } b'} />
      <Bar start={wf(scene, 1, 'four')} end={c20} segs={[{ v: 4, color: CA, name: 'a' }, { v: 8, color: CB, name: 'b' }, { v: 88, color: CC, name: 'c' }]} />
      <Eq x={380} start={wf(scene, 1, 'eight')} end={c20} tex={'8 = 2 \\times 4'} />
      <Eq x={900} start={wf(scene, 1, 'eighty eight')} end={c20} tex={'88 = 11 \\times 8'} />
      <Eq x={1450} start={wf(scene, 1, 'add up')} end={c20} tex={'4 + 8 + 88 = 100'} />
      <div style={{ opacity: win(f, 0, c20) }}><Mk x={1740} y={720} ok start={wf(scene, 1, 'hundred')} /></div>
      <Bar start={c20} segs={[{ v: 20, color: CA, name: 'a' }, { v: 40, color: CB, name: 'b' }, { v: 40, color: CC, name: 'c' }]} />
      <Eq x={900} start={wf(scene, 2, 'forty forty', 1)} tex={'40 = 40'} color={C.red} />
      <Chip x={1170} y={712} color={C.red} start={wf(scene, 2, 'is out')}>b = c ✗</Chip>
      <Chip x={1500} y={712} color={C.green} start={wf(scene, 2, 'bigger')}>a {'<'} b {'<'} c</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={150} w={1300} size={48} t={[0, 0, 0, 0, 0, 0].map(() => NEVER)} />
    <Choices5 x={100} y={640} w={1300} size={58} show={() => 0} light={() => 0} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-start
const U = 14;
const X0 = 260;
export const SolStart: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 3, 0);
  const l4 = L(scene, 4, 0);
  const bx = (v: number) => X0 + v * U;
  const cutB = [bx(4) + 56];
  const cutC8 = range(10).map((k) => bx(12) + 112 * (k + 1));
  const cutC4 = range(21).map((k) => bx(12) + 56 * (k + 1)).filter((x) => !cutC8.includes(x));
  const barO = (1 - ease(f, l3, 10) * 0.55) * (1 - ease(f, l4 - 6, 10));
  const rowT = [wf(scene, 4, 'one'), wf(scene, 4, 'two'), wf(scene, 4, 'four'), wf(scene, 4, 'five'), wf(scene, 4, 'ten'), wf(scene, 4, 'twenty'), wf(scene, 4, 'twenty five'), wf(scene, 4, 'fifty'), wf(scene, 4, 'one hundred')];
  return (
    <>
      <div style={{ opacity: barO }}>
        <Bar start={2} segs={[{ v: 4, color: CA, name: 'a' }, { v: 8, color: CB, name: 'b' }, { v: 88, color: CC, name: 'c' }]} hideNums={f > wf(scene, 0, 'the middle')} />
        <Cuts xs={cutB} t0={wf(scene, 0, 'built from')} t1={wf(scene, 0, 'first number')} />
        <Cuts xs={cutC8} t0={wf(scene, 1, 'built from')} t1={wf(scene, 1, 'of the middle')} />
        <Cuts xs={cutC4} t0={wf(scene, 1, 'so it\'s')} t1={wf(scene, 1, 'too')} />
      </div>
      <Lbl x={X0} y={470} w={1400} size={48} color={C.muted} start={wf(scene, 2, 'whole hundred')} end={l4 - 6}>25 equal tiles of 4</Lbl>
      <TexAt x={X0} y={722} w={900} align="left" size={64} start={wf(scene, 2, 'divides')} end={l4 - 6} tex={'a \\mid 100'} />
      <Card x={120} y={190} w={1000} start={wf(scene, 3, 'three fails')} end={l4 - 6} border={C.red} size={48}>
        <div>3 + 3 + 3 + …</div>
        <div><Tex tex={'33 \\times 3 = 99'} size={56} /> <span style={{ color: C.red }}>1 left over</span></div>
      </Card>
      <Lbl x={X0 + 300} y={738} w={900} size={48} color={C.red} start={wf(scene, 3, 'out of')} end={l4 - 6}>a = 3 can't work</Lbl>
      <TexAt x={120} y={330} w={900} align="left" size={72} start={l4 + 4} tex={'a \\mid 100'} />
      <Lbl x={120} y={450} w={1000} size={52} color={CA} start={l4 + 4}>so a is a factor of 100</Lbl>
      <RunTable t0={rowT[0] - 10} rowT={rowT} />
    </>
  );
};

// ============================================================ sol1-one
const W7 = { x0: 150, u: 7, y: 230, h: 80 };
export const SolOne: SceneComponent = ({ scene }) => {
  const l1 = wf(scene, 1, 'both together');
  const tiles = [{ v: 33, color: CB, name: 'b' }, { v: 33, color: CC }, { v: 33, color: CC }];
  const fac = ['one', 'three', 'nine', 'eleven', 'thirty three', 'ninety nine itself'];
  const st = (v: string) => (v === '1' ? wf(scene, 3, 'repeats') : v === '99' ? wf(scene, 3, 'leaves zero') : undefined);
  const ringT = wf(scene, 4, 'three');
  const it = (v: string, i: number): Item => ({ v, t: wf(scene, 2, fac[i]), strike: st(v), ring: v === '3' ? ringT : undefined });
  const sumT = wf(scene, 4, 'one three');
  return (
    <>
      <Bar {...W7} start={wf(scene, 0, 'ninety nine')} end={l1} size={44} segs={[{ v: 1, color: CA, name: 'a' }, { v: 99, color: CB, stripe: true, label: 'b + c' }]} />
      <Bar {...W7} start={l1 + 4} size={44} segs={[{ v: 1, color: CA, name: 'a' }, ...tiles]} />
      <Lbl x={619} y={312} w={80} align="center" size={48} color={CC} start={l1 + 4}>c</Lbl>
      <TexAt x={150} y={380} w={600} align="left" size={56} start={wf(scene, 0, 'ninety nine')} tex={'b + c = 99'} />
      <TexAt x={150} y={470} w={600} align="left" size={56} start={wf(scene, 1, 'divides')} tex={'b \\mid 99'} />
      <Items x={150} y={560} size={48} items={['1', '3', '9', '11', '33', '99'].map(it)} />
      <Lbl x={150} y={650} w={330} size={48} color={C.red} start={wf(scene, 3, 'repeats')}>1: b = a</Lbl>
      <Lbl x={500} y={650} w={330} size={48} color={C.red} start={wf(scene, 3, 'leaves zero')}>99: c = 0</Lbl>
      <TexAt x={150} y={750} w={700} align="left" size={56} start={sumT} tex={'1 + 3 + 96 = 100'} />
      <Mk x={760} y={757} ok start={wf(scene, 4, 'yes')} size={48} />
      <RunTable t0={-100} ct={{ 0: wf(scene, 4, 'four') }} hi={[0, wf(scene, 4, 'four')]} />
    </>
  );
};

// ============================================================ sol1-two
export const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vs = ['1', '2', '7', '14', '49', '98'];
  const t0 = wf(scene, 1, 'ninety eight');
  const odd = wf(scene, 2, 'two');
  const it = (v: string, i: number): Item => ({
    v,
    t: t0 + i * 6,
    grey: ['1', '7', '49'].includes(v) ? odd + 4 : undefined,
    strike: v === '2' ? wf(scene, 2, 'repeats') : v === '98' ? wf(scene, 2, 'leaves zero') : undefined,
    green: v === '14' ? wf(scene, 2, 'one triple') : undefined,
  });
  void f;
  return (
    <>
      <TexAt x={150} y={190} w={700} align="left" size={64} start={wf(scene, 0, 'ninety eight')} tex={'b + c = 98'} />
      <Lbl x={150} y={290} w={300} size={48} color={C.muted} start={wf(scene, 0, 'two jobs')}>two jobs</Lbl>
      <Chip x={150} y={370} color={CB} size={52} start={wf(scene, 1, 'divide')}>b ∣ 98</Chip>
      <Chip x={470} y={370} color={CA} size={52} start={wf(scene, 1, 'multiple')}>2 ∣ b</Chip>
      <Items x={150} y={520} size={48} items={vs.map(it)} />
      <Lbl x={150} y={610} w={800} size={48} color={C.muted} start={odd + 4}>odd: not multiples of 2</Lbl>
      <Lbl x={150} y={680} w={300} size={48} color={C.red} start={wf(scene, 2, 'repeats')}>2: b = a</Lbl>
      <Lbl x={500} y={680} w={300} size={48} color={C.red} start={wf(scene, 2, 'leaves zero')}>98: c = 0</Lbl>
      <TexAt x={150} y={760} w={700} align="left" size={56} start={wf(scene, 2, 'leaves zero', 0, 14)} tex={'(2,\\, 14,\\, 84)'} />
      <RunTable t0={-100} ct={{ 0: 0, 1: wf(scene, 2, 'one triple') }} hi={[1, wf(scene, 2, 'one triple')]} />
    </>
  );
};

// ============================================================ sol1-four
export const SolFour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vs = ['4', '8', '12', '16', '24', '32', '48', '96'];
  const tt = [wf(scene, 1, 'four'), wf(scene, 1, 'eight'), wf(scene, 1, 'twelve'), wf(scene, 1, 'sixteen'), wf(scene, 1, 'twenty four'), wf(scene, 1, 'thirty two'), wf(scene, 1, 'forty eight'), wf(scene, 1, 'ninety six')];
  const gT = [wf(scene, 3, 'eight'), wf(scene, 3, 'twelve'), wf(scene, 3, 'sixteen'), wf(scene, 3, 'twenty four'), wf(scene, 3, 'thirty two')];
  const items = vs.map((v, i): Item => ({
    v,
    t: tt[i],
    strike: v === '4' ? wf(scene, 2, 'repeats') : v === '96' ? wf(scene, 2, 'leaves zero') : v === '48' ? wf(scene, 2, 'another forty eight') : undefined,
    green: i >= 1 && i <= 5 ? gT[i - 1] : undefined,
  }));
  return (
    <>
      <TexAt x={150} y={190} w={700} align="left" size={64} start={wf(scene, 0, 'ninety six')} tex={'b + c = 96'} />
      <Chip x={150} y={300} color={CB} size={52} start={wf(scene, 0, 'divide')}>b ∣ 96</Chip>
      <Chip x={470} y={300} color={CA} size={52} start={wf(scene, 0, 'multiples')}>4 ∣ b</Chip>
      <Items x={130} y={470} pitch={124} size={46} items={items} />
      <Lbl x={130} y={560} w={200} size={48} color={C.red} start={wf(scene, 2, 'repeats')}>b = a</Lbl>
      <Lbl x={850} y={560} w={200} size={48} color={C.red} start={wf(scene, 2, 'another forty eight')}>b = c</Lbl>
      <Lbl x={990} y={635} w={200} size={48} color={C.red} start={wf(scene, 2, 'leaves zero')}>c = 0</Lbl>
      <TexAt x={130} y={715} w={800} align="left" size={56} start={wf(scene, 2, 'another forty eight')} end={L(scene, 3, 0)} tex={'(4,\\, 48,\\, 48)'} color={C.red} />
      <div style={{ opacity: win(f, 0, L(scene, 3, 0)) }}><Mk x={500} y={730} ok={false} start={wf(scene, 2, 'a repeat')} size={48} /></div>
      <RunTable t0={-100} ct={{ 0: 0, 1: 0, 2: wf(scene, 3, 'five') }} hi={[2, wf(scene, 3, 'five')]} />
      <Chip x={130} y={715} color={C.green} size={48} solid start={wf(scene, 3, 'five triples')}>5 = the biggest group</Chip>
    </>
  );
};

// ============================================================ sol1-rest
type RI = { v: string; t: string; kind: 'bad' | 'good'; at: string; skip?: number };
const REST: { tex: string; li: number; eqT: string; items: RI[]; cnt: string; n: number; row: number }[] = [
  { tex: '100 - 5 = 95', li: 0, eqT: 'ninety five', items: [{ v: '5', t: 'five repeats', kind: 'bad', at: 'five repeats' }, { v: '95', t: 'ninety five leaves', kind: 'bad', at: 'leaves zero' }], cnt: 'none', n: 0, row: 3 },
  { tex: '100 - 10 = 90', li: 1, eqT: 'start with', items: [{ v: '10', t: 'ten repeats', kind: 'bad', at: 'ten repeats' }, { v: '30', t: 'thirty', kind: 'good', at: 'works' }, { v: '90', t: 'ninety leaves', kind: 'bad', at: 'leaves zero' }], cnt: 'one triple', n: 1, row: 4 },
  { tex: '100 - 20 = 80', li: 2, eqT: 'start with', items: [{ v: '20', t: 'twenty repeats', kind: 'bad', at: 'twenty repeats' }, { v: '40', t: 'forty leaves', kind: 'bad', at: 'another forty' }, { v: '80', t: 'eighty leaves', kind: 'bad', at: 'leaves zero' }], cnt: 'none', n: 0, row: 5 },
  { tex: '100 - 25 = 75', li: 3, eqT: 'twenty five', items: [{ v: '25', t: 'only repeat', kind: 'bad', at: 'only repeat' }, { v: '75', t: 'or leave zero', kind: 'bad', at: 'leave zero' }], cnt: 'leave zero', n: 0, row: 6 },
  { tex: '100 - 50 = 50', li: 3, eqT: 'fifty', items: [{ v: '50', t: 'only repeat', kind: 'bad', at: 'only repeat' }], cnt: 'leave zero', n: 0, row: 7 },
  { tex: '100 - 100 = 0', li: 3, eqT: 'one hundred', items: [], cnt: 'nothing', n: 0, row: 8 },
];
export const SolRest: SceneComponent = ({ scene }) => {
  const ct: Record<number, number> = { 0: 0, 1: 0, 2: 0 };
  REST.forEach((r) => { ct[r.row] = wf(scene, r.li, r.cnt, 0, r.cnt === 'nothing' ? 14 : 6); });
  return (
    <>
      {REST.map((r, i) => {
        const y = 140 + 110 * i;
        return (
          <div key={i}>
            <TexAt x={110} y={y + 2} w={420} align="left" size={56} start={wf(scene, r.li, r.eqT)} tex={r.tex} />
            <Items x={540} y={y} pitch={120} size={48} items={r.items.map((q): Item => {
              const t = wf(scene, r.li, q.t);
              const a = wf(scene, r.li, q.at);
              return q.kind === 'good' ? { v: q.v, t, green: a } : { v: q.v, t, strike: Math.max(a, t + 8) };
            })} />
            <Lbl x={1100} y={y + 8} w={120} size={48} color={r.n ? C.green : C.red} start={ct[r.row]}>{`→ ${r.n}`}</Lbl>
          </div>
        );
      })}
      <RunTable t0={-100} ct={ct} hi={undefined} />
    </>
  );
};

// ============================================================ sol1-answer
export const SolAnswer: SceneComponent = ({ scene }) => {
  const mk = lineEnd(scene, 1);
  const sh = wf(scene, 1, 'eleven');
  const [t4, t1a, t5, t1b] = [wf(scene, 0, 'four'), wf(scene, 0, 'plus one'), wf(scene, 0, 'plus five'), wf(scene, 0, 'plus one', 1, 0, 1)];
  return (
    <>
      <RunTable t0={-100} ct={{ 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 }} />
      <Seq x={110} y={190} size={72} parts={[['4', t4], ['+\\,1', t1a + 4], ['+\\,5', t5 + 4], ['+\\,1', t1b], ['=', wf(scene, 0, 'is')]]} />
      <Lbl x={700} y={185} w={200} size={80} color={C.violet} start={wf(scene, 0, 'is')} end={sh + 2}>?</Lbl>
      <Lbl x={700} y={185} w={200} size={80} color={C.green} start={sh}>11</Lbl>
      <Choices5 x={100} y={705} size={48} gap={18} w={1720} show={() => 0} light={() => NEVER} markC={mk} />
      <Answer x={1000} y={400} value="D" start={mk} chime={CHIME} />
    </>
  );
};
void [win, Tex, Mk];
