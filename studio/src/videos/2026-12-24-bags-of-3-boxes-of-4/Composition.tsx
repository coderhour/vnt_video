import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Card, Chime, Chip, Cross, FB, GRN, MUTED, RED, SLUG, TICK, Tick, TexRow, Txt, cue } from './kit';
import { Arrow, BAG, BOX, Pack, PackRow, Pile, Strips, type Row } from './parts';

export { SLUG };

const L = at;
const VALS: [string, string][] = [['A', '2'], ['B', '3'], ['C', '4'], ['D', '5'], ['E', '12']];
const Bg = (t: string) => <span style={{ color: BAG }}>{t}</span>;
const Bx = (t: string) => <span style={{ color: BOX }}>{t}</span>;

const Choices: React.FC<{ y: number; start: number; step?: number }> = ({ y, start, step = 8 }) => (
  <>
    {VALS.map(([l, v], i) => (
      <Chip key={l} x={260 + i * 280} y={y} start={start + i * step} color={C.ink} size={48}>{l} · {v}</Chip>
    ))}
  </>
);

// the ranges: 1..100 table, rows k = full packs (bags of 3, boxes of 4)
const R3_4 = (k: number, show: number, mark?: number): Row => {
  const a: [number, number] = [3 * k, 3 * k + 2], b: [number, number] = [4 * k, 4 * k + 3];
  const m: Record<number, number[]> = { 0: [1, 2], 1: [4, 5], 2: [8], 3: [] };
  return { k, a, b, both: m[k], show, mark, cross0: k === 0 ? 1 : undefined, none: k === 3 ? 'no overlap' : undefined };
};
const R4_5 = (k: number, show: number, mark?: number): Row => {
  const m: Record<number, number[]> = { 0: [1, 2, 3], 1: [5, 6, 7], 2: [10, 11], 3: [15], 4: [] };
  const b: [number, number] = k === 4 ? [20, 20] : [5 * k, 5 * k + 4];
  return { k, a: [4 * k, 4 * k + 3], b, both: m[k], show, mark, cross0: k === 0 ? 1 : undefined, none: k === 4 ? 'no overlap' : undefined };
};

const Legend: React.FC<{ x: number; y: number; start: number; end?: number; a: string; b: string }> = ({ x, y, start, end, a, b }) => (
  <>
    <Chip x={x} y={y} start={start} end={end} color={BAG} solid size={44}>{a}</Chip>
    <Chip x={x} y={y + 80} start={start + 4} end={end} color={BOX} solid size={44}>{b}</Chip>
  </>
);

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Txt x={260} y={190} start={L(scene, 0, 0.05)} size={150} color={RED} weight={900}>?</Txt>
    <PackRow x={160} y={330} s={3} full={0} left={5} start={L(scene, 0, 0.05)} />
    <Arrow x={620} y={150} w={260} start={L(scene, 0, 0.3)} color={BAG} />
    <Arrow x={620} y={460} w={260} start={L(scene, 0, 0.45)} color={BOX} />
    <svg style={{ position: 'absolute', left: 930, top: 100 }} width={240} height={200} viewBox="-10 -10 120 120"><Pack x={0} y={0} kind="bag" n={3} /></svg>
    <svg style={{ position: 'absolute', left: 930, top: 400 }} width={240} height={200} viewBox="-10 -10 120 120"><Pack x={0} y={0} kind="box" n={4} /></svg>
    <Txt x={1200} y={150} start={L(scene, 0, 0.35)} size={90} color={BAG} weight={900}>3</Txt>
    <Txt x={1200} y={450} start={L(scene, 0, 0.5)} size={90} color={BOX} weight={900}>4</Txt>
    <Chip x={1380} y={290} start={L(scene, 0, 0.75)} color={RED} size={80}>tie?</Chip>
  </>
);

// ================================================================ question / asked / try1
const Question: SceneComponent = ({ scene }) => (
  <>
    <Txt x={260} y={130} start={6} size={56}>How many whole numbers n from 1 to 100?</Txt>
    <Txt x={260} y={240} start={12} size={60}>{Bg('n ÷ 3')}, rounded down</Txt>
    <Txt x={260} y={325} start={16} size={60}>=</Txt>
    <Txt x={260} y={410} start={18} size={60}>{Bx('n ÷ 4')}, rounded down</Txt>
    <Choices y={600} start={L(scene, 3, 0.2)} step={14} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <Txt x={60} y={160} start={L(scene, 0, 0.25)} size={52} color={BAG}>bags</Txt>
    <PackRow x={260} y={140} s={3} full={3} left={1} start={L(scene, 0, 0.25)} />
    <Chip x={1050} y={155} start={L(scene, 0, 0.6)} color={BAG} size={46}>n ÷ 3 rounded down = full bags</Chip>
    <Txt x={60} y={340} start={L(scene, 1, 0.25)} size={52} color={BOX}>boxes</Txt>
    <PackRow x={260} y={320} s={4} full={2} left={2} start={L(scene, 1, 0.25)} />
    <Chip x={1050} y={335} start={L(scene, 1, 0.55)} color={BOX} size={46}>n ÷ 4 rounded down = full boxes</Chip>
    <Txt x={260} y={540} start={L(scene, 2, 0.2)} size={44} color={MUTED}>grey = leftovers, they don't count</Txt>
    <Card x={260} y={620} w={1200} start={L(scene, 2, 0.35)} size={54} color={C.green}>full bags = full boxes ?</Card>
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Txt x={260} y={140} start={-30} size={56}>How many whole numbers n from 1 to 100?</Txt>
    <Txt x={260} y={230} start={-30} size={60}>{Bg('n ÷ 3')}, rounded down</Txt>
    <Txt x={260} y={315} start={-30} size={60}>=</Txt>
    <Txt x={260} y={400} start={-30} size={60}>{Bx('n ÷ 4')}, rounded down</Txt>
    <Choices y={600} start={-30} step={0} />
    <Countdown scene={scene} seconds={5} x={1400} y={300} tick={TICK} />
  </>
);

// ================================================================ sol1
const Sort: SceneComponent = ({ scene }) => (
  <>
    <Legend x={1250} y={100} start={L(scene, 0, 0.3)} a="bags of 3" b="boxes of 4" />
    <Strips rows={[R3_4(0, L(scene, 1, 0.1), L(scene, 2, 0.75)), R3_4(1, L(scene, 3, 0.2), L(scene, 3, 0.75)), R3_4(2, L(scene, 4, 0.2), L(scene, 4, 0.8))]} />
    <Txt x={760} y={110} start={L(scene, 2, 0.1)} size={48} color={MUTED}>starts at 1</Txt>
  </>
);

const Stop: SceneComponent = ({ scene }) => (
  <>
    <Legend x={1250} y={100} start={-30} a="bags of 3" b="boxes of 4" />
    <Strips rows={[R3_4(0, -30, -30), R3_4(1, -30, -30), R3_4(2, -30, -30), R3_4(3, L(scene, 0, 0.15), L(scene, 0, 0.8))]} />
    <Txt x={260} y={700} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} size={52} color={BAG}>bags: +3 each pack</Txt>
    <Txt x={260} y={775} start={L(scene, 1, 0.4)} end={L(scene, 2, 0)} size={52} color={BOX}>boxes: +4 each pack</Txt>
    <TexRow x={260} y={700} tex="2 + 2 + 1 = ?" size={72} start={L(scene, 2, 0.7)} end={L(scene, 3, 0.3)} />
    <Chip x={260} y={700} start={L(scene, 3, 0.25)} color={C.green} solid size={100}>5</Chip>
    <Chip x={560} y={715} start={L(scene, 3, 0.45)} color={C.green} size={56}>D · 5</Chip>
    <Tick x={860} y={723} start={L(scene, 3, 0.55)} />
    <Chime at={L(scene, 3, 0.95)} />
  </>
);

// ================================================================ sol2
/** k boxes of three (one cookie lifted out of each) and the pile; r plain leftovers in the pile. */
const Case: React.FC<{ y: number; k: number; r: number; start: number; end?: number; n?: string; fill?: boolean }> = ({ y, k, r, start, end, n, fill }) => (
  <>
    <Txt x={60} y={y + 25} start={start} end={end} size={48}>{k} {k === 1 ? 'box' : 'boxes'}</Txt>
    {k > 0 && <PackRow x={300} y={y} s={3} full={k} start={start} end={end} />}
    <Pile x={300 + Math.max(k, 1) * 130 + 70} y={y + 28} lifted={k} plain={r} start={start + 4} end={end} />
    {n && <Txt x={1300} y={y + 20} start={start + 12} end={end} size={56} color={GRN}>{n}</Txt>}
    {fill && <Txt x={1300} y={y + 20} start={start + 12} end={end} size={52} color={RED}>fills a bag</Txt>}
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const e = (i: number) => L(scene, i, 0);
  const five = [1, 2, 4, 5, 8];
  return (
    <>
      {/* 0: boxes of four, one cookie lifted from each */}
      {[0, 1, 2].map((i) => (
        <FB key={i} x={300 + i * 200} y={200} start={L(scene, 0, 0.1 + 0.08 * i)} end={e(1)}>
          <svg style={{ overflow: 'visible' }} width={130} height={200} viewBox="-10 -70 120 180"><Pack x={0} y={0} kind="box" n={4} lift={[0]} ring={RED} /></svg>
        </FB>
      ))}
      <Txt x={300} y={130} start={L(scene, 0, 0.15)} end={e(1)} size={52}>boxes of 4</Txt>
      <Txt x={300} y={440} start={cue(scene, 0, 'take one')} end={e(1)} size={50} color={RED}>one cookie out of each</Txt>
      {/* 1-3: three each, loose pile, versus an empty bag */}
      <Txt x={300} y={130} start={e(1) + 4} end={e(4)} size={52}>boxes now hold 3, like a bag</Txt>
      <PackRow x={300} y={200} s={3} full={3} start={e(1) + 4} end={e(4)} />
      <Pile x={880} y={225} lifted={3} plain={2} start={cue(scene, 1, 'cookies you took')} end={e(4)} />
      <Txt x={880} y={290} start={cue(scene, 1, 'cookies you took')} end={e(4)} size={44} color={MUTED}>loose pile</Txt>
      <Txt x={880} y={360} start={L(scene, 2, 0.5)} end={L(scene, 3, 0.3)} size={40} color={RED}>5 loose: fills a bag</Txt>
      <FB x={1500} y={205} start={L(scene, 2, 0.1)} end={e(4)}><svg style={{ overflow: 'visible' }} width={120} height={120} viewBox="-10 -10 120 120"><Pack x={0} y={0} kind="bag" n={0} /></svg></FB>
      <Txt x={1470} y={330} start={L(scene, 2, 0.3)} end={e(4)} size={44} color={BAG}>empty bag</Txt>
      <Card x={300} y={470} w={1100} start={L(scene, 2, 0.4)} end={e(4)} size={50} color={C.green}>tie: the pile can't fill a bag</Card>
      <Card x={300} y={620} w={1100} start={L(scene, 3, 0.3)} end={e(4)} size={52} color={RED}>loose pile ≤ 2</Card>
      {/* 4-7: cases */}
      <Case y={160} k={0} r={1} start={L(scene, 4, 0.2)} end={e(5)} n="n = 1" />
      <Case y={330} k={0} r={2} start={L(scene, 4, 0.55)} end={e(5)} n="n = 2" />
      <Case y={160} k={1} r={0} start={L(scene, 5, 0.2)} end={e(6)} n="n = 4" />
      <Case y={330} k={1} r={1} start={L(scene, 5, 0.6)} end={e(6)} n="n = 5" />
      <Case y={200} k={2} r={0} start={L(scene, 6, 0.3)} end={e(7)} n="n = 8" />
      <Case y={200} k={3} r={0} start={L(scene, 7, 0.2)} end={e(8)} fill />
      <Cross x={1230} y={218} start={L(scene, 7, 0.7)} end={e(8)} />
      {/* 8-9: the five numbers, 100 fades */}
      {five.map((n, i) => (
        <Chip key={n} x={300 + i * 200} y={220} start={L(scene, 8, 0.2 + 0.1 * i)} color={C.green} solid size={84}>{n}</Chip>
      ))}
      <Chip x={620} y={460} start={L(scene, 9, 0.1)} color={BOX} size={72} strike={cue(scene, 9, 'never')}>1 to 100</Chip>
    </>
  );
};

// ================================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const turn = [L(scene, 0, 0.1), L(scene, 2, 0.1), L(scene, 1, 0.1), 0, L(scene, 3, 0.1)]; // A B C D E (D is right: never red)
  return (
    <>
      {VALS.map(([l, v], i) => (
        <span key={l}>
          <Chip x={260 + i * 280} y={130} start={-30} end={turn[i] || undefined} color={C.ink} size={48}>{l} · {v}</Chip>
          {turn[i] > 0 && <Chip x={260 + i * 280} y={130} start={turn[i]} color={RED} solid size={48}>{l} · {v}</Chip>}
        </span>
      ))}
      {/* A: row 0 only */}
      <Strips rows={[{ ...R3_4(0, L(scene, 0, 0.3), L(scene, 0, 0.5)), end: L(scene, 1, 0) }]} y0={290} />
      <Txt x={260} y={490} start={L(scene, 0, 0.6)} end={L(scene, 1, 0)} size={52} color={RED}>only row 0: bigger numbers tie too</Txt>
      {/* C: 8 missing */}
      <TexRow x={260} y={300} tex="8 \div 3 = 2\text{ r }2" size={68} start={L(scene, 1, 0.35)} end={L(scene, 2, 0)} color={BAG} />
      <TexRow x={260} y={410} tex="8 \div 4 = 2" size={68} start={L(scene, 1, 0.65)} end={L(scene, 2, 0)} color={BOX} />
      <Txt x={260} y={530} start={L(scene, 1, 0.85)} end={L(scene, 2, 0)} size={52} color={RED}>they tie, so 8 counts!</Txt>
      {/* B: tied values 0, 1, 2 */}
      <Txt x={260} y={290} start={L(scene, 2, 0.4)} end={L(scene, 3, 0)} size={56}>tied values:</Txt>
      {[0, 1, 2].map((v, i) => <Chip key={v} x={620 + i * 150} y={285} start={L(scene, 2, 0.5 + 0.08 * i)} end={L(scene, 3, 0)} color={RED} size={60}>{v}</Chip>)}
      <Txt x={260} y={410} start={L(scene, 2, 0.8)} end={L(scene, 3, 0)} size={52} color={RED}>3 values, not 3 numbers n</Txt>
      {/* E: 12 cookies */}
      <PackRow x={260} y={290} s={3} full={4} start={L(scene, 3, 0.35)} />
      <PackRow x={260} y={470} s={4} full={3} start={L(scene, 3, 0.6)} />
      <Txt x={880} y={310} start={L(scene, 3, 0.45)} size={52} color={BAG}>4 bags</Txt>
      <Txt x={880} y={490} start={L(scene, 3, 0.7)} size={52} color={BOX}>3 boxes</Txt>
      <Cross x={1150} y={400} start={L(scene, 3, 0.85)} />
    </>
  );
};

// ================================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Txt x={260} y={140} start={L(scene, 0, 0.5)} size={56}>How many whole numbers n from 1 to 200?</Txt>
    <Txt x={260} y={270} start={L(scene, 1, 0.2)} size={60}>{Bg('n ÷ 4')}, rounded down</Txt>
    <Txt x={260} y={355} start={L(scene, 1, 0.45)} size={60}>=</Txt>
    <Txt x={260} y={440} start={L(scene, 1, 0.55)} size={60}>{Bx('n ÷ 5')}, rounded down</Txt>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Txt x={260} y={140} start={-30} size={56}>How many whole numbers n from 1 to 200?</Txt>
    <Txt x={260} y={230} start={-30} size={60}>{Bg('n ÷ 4')}, rounded down</Txt>
    <Txt x={260} y={315} start={-30} size={60}>=</Txt>
    <Txt x={260} y={400} start={-30} size={60}>{Bx('n ÷ 5')}, rounded down</Txt>
    <Countdown scene={scene} seconds={5} x={1400} y={300} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const rows = [R4_5(0, L(scene, 0, 0.2), L(scene, 0, 0.75)), R4_5(1, L(scene, 1, 0.1), L(scene, 1, 0.75)), R4_5(2, L(scene, 2, 0.1), L(scene, 2, 0.75)), R4_5(3, L(scene, 3, 0.1), L(scene, 3, 0.7)), R4_5(4, L(scene, 4, 0.1), L(scene, 4, 0.7))];
  return (
    <>
      <Legend x={1450} y={130} start={L(scene, 0, 0.2)} end={L(scene, 5, 0.3)} a="packs of 4" b="packs of 5" />
      <Strips rows={rows} x0={260} y0={140} cw={76} ch={56} pitch={130} />
      <TexRow x={1150} y={140} tex="3 + 3 + 2 + 1 = ?" size={64} start={L(scene, 5, 0.3)} end={L(scene, 6, 0.3)} />
      <Chip x={1150} y={250} start={L(scene, 6, 0.3)} color={C.green} solid size={90}>9</Chip>
      <Chime at={L(scene, 6, 0.95)} />
    </>
  );
};

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Strips rows={[R3_4(1, L(scene, 0, 0.1), L(scene, 0, 0.5)), R3_4(2, L(scene, 0, 0.2), L(scene, 0, 0.7)), R3_4(3, L(scene, 1, 0.1), L(scene, 1, 0.5))]} y0={140} pitch={165} />
    <Card x={260} y={700} w={1300} start={L(scene, 1, 0.5)} size={52} color={C.blue}>line up the ranges, count the overlap</Card>
    <SignOff start={L(scene, 2, 0.1)} text="Keep packing!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-sort': Sort,
  'sol1-stop': Stop,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: a bag of 3 and a box of 4, "?" between them. Hook "Equal packs?" (no n, no answer). */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Equal</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>packs?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <svg style={{ position: 'absolute', left: 0, top: 140 }} width={300} height={300} viewBox="-10 -10 120 120"><Pack x={0} y={0} kind="bag" n={3} /></svg>
      <svg style={{ position: 'absolute', left: 340, top: 140 }} width={300} height={300} viewBox="-10 -10 120 120"><Pack x={0} y={0} kind="box" n={4} /></svg>
      <div style={{ position: 'absolute', left: 90, top: 440, background: BAG, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 56, fontWeight: 900 }}>3</div>
      <div style={{ position: 'absolute', left: 440, top: 440, background: BOX, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 56, fontWeight: 900 }}>4</div>
      <div style={{ position: 'absolute', left: 270, top: 20, fontSize: 150, fontWeight: 900, color: '#ef4343', lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);
