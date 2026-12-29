import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Arrow, Brace, NLine, RedX, Tile, WordSlot, cx } from './nl';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqRev, GRN, MarkIcon, OK, SLUG, Say, Strike, TICK, Tag, VIO, posAt, range } from './parts';
import WORDS from './words.json';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame where `phrase` is spoken in line i (`skip` = which word of the phrase, `nth` = which match). A phrase that is not there THROWS. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame (relative to the scene) a given number of frames before the end of line i (for the chime). */
const endOf = (s: Scene, i: number, before = 14) => s.lines[i].from + s.lines[i].frames - before;

const CH = ['10', '15', '20', '35', '56'];
const TS = 120; // tile size on the 8-tile lines
const TOPY = 280; // y of the upper line in the two-line scenes
const BOTY = 600; // y of the lower line
const cv = (i: number) => cx(i, 130, 310); // the 11-tile line of the variant
const VP = 130, VX = 310, VS = 104;

/** Several parts on one baseline, each fading in at its own frame; a part may swap its text at a later frame. Strings are KaTeX. */
type Part = { n: React.ReactNode; s: number; swap?: { n: React.ReactNode; at: number; color?: string } };
const Seq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number; color?: string }> = ({ x, y, parts, size = 64, center, end, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < parts[0].s || o < 0.01) return null;
  const node = (n: React.ReactNode, col: string) => (typeof n === 'string' ? <Tex tex={n} size={size} color={col} /> : n);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: o }}>
      {parts.map((p, i) => {
        const sw = p.swap && f >= p.swap.at;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, p.s, 8), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color }}>
            {sw ? node(p.swap!.n, p.swap!.color ?? color) : node(p.n, color)}
          </span>
        );
      })}
    </div>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number }> = ({ x, y, w, size, m1, m2 }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
      How many ways can you choose <M on={m1}>3 of the numbers 1 to 8</M> so that <M on={m2}>no two chosen numbers are consecutive</M>?
    </Card>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tNb = wf(scene, 0, 'next door');
  const st = (i: number, f: number) => (f >= tNb && (i === 4 || i === 5) ? 'grey' : 'plain');
  return (
    <Bg>
      <NLine n={8} y={330} size={TS} st={st} appear={(i) => wf(scene, 0, 'eight') + 2 * i} />
      {range(3).map((k) => (
        <WordSlot key={k} x={720 + k * 240} y={640} w={190} text="?" start={wf(scene, 0, 'three picks') + 6 * k} />
      ))}
      <Brace x1={cx(4)} x2={cx(5)} y={330 + TS + 30} below label="next door" color={ERR} start={tNb} />
      <RedX x={cx(4.5) + 190} y={330 + TS + 36} start={tNb + 6} />
      <Say x={960} y={190} center start={wf(scene, 0, 'how many trios')} size={80} color={C.ink}>How many trios?</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={140} w={1680} size={50} m1={wf(scene, 1, 'three of the numbers')} m2={wf(scene, 2, 'no two chosen')} />
    <NLine n={8} y={400} size={TS} appear={(i) => wf(scene, 1, 'one to eight') + 2 * i} />
    <ChoiceRow x={440} y={640} items={CH} size={68} start={() => -10} pulse={(i) => wf(scene, 2, 'here are the choices') + 8 * i} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const Y = 320;
  const t146 = wf(scene, 0, 'one four six');
  const t145 = wf(scene, 0, 'one four five');
  const tWorks = wf(scene, 0, 'works');
  const i1 = wf(scene, 1, 'matter'); // the bad trio 1, 4, 5 stays 2 s
  const tA = wf(scene, 1, 'six four one');
  const tB = wf(scene, 1, 'one four six');
  const tSame = wf(scene, 1, 'the same');
  const st = (i: number, f: number) => {
    if (f >= i1) return [1, 4, 6].includes(i) ? 'pick' : 'plain';
    if (f >= t145) return i === 1 || i === 4 ? 'pick' : i === 5 ? 'grey' : 'plain';
    if (f >= t146) return [1, 4, 6].includes(i) ? 'pick' : 'plain';
    return 'plain';
  };
  return (
    <Bg>
      <QCard x={120} y={130} w={1680} size={48} />
      <NLine n={8} y={Y} size={TS} st={st} />
      <Tag x={cx(1) - 60} y={Y + TS + 40} color={GRN} start={tWorks} end={t145} size={52}>works</Tag>
      <Brace x1={cx(4)} x2={cx(5)} y={Y + TS + 30} below label="next door" color={ERR} start={t145 + 14} end={i1} />
      <RedX x={cx(4.5) + 190} y={Y + TS + 36} start={t145 + 20} end={i1} />
      <Eq x={560} y={560} center start={tA} tex="\{6,\ 4,\ 1\}" size={72} />
      <Eq x={1200} y={560} center start={tB} tex="\{1,\ 4,\ 6\}" size={72} />
      <Say x={880} y={572} center start={tSame - 10} size={64} color={VIO}>=</Say>
      <Say x={1400} y={578} start={tSame} size={52} color={VIO}>same pick</Say>
      <ChoiceRow x={440} y={690} items={CH} size={68} start={() => -10} />
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={130} w={1680} size={48} />
    <NLine n={8} y={390} size={100} pitch={132} x0={180} />
    <ChoiceRow x={130} y={590} items={CH} size={68} start={() => -5} />
    <Countdown scene={scene} seconds={5} x={1530} y={585} tick={TICK} />
  </Bg>
);

// ---------- list ----------
const LY = 300;
const RowY = [452, 542, 632, 722];
/** One row of the list: "1, m, _" then the tiles for the biggest pick and its count. */
const ListRow: React.FC<{ y: number; mid: number; cands: number[]; starts: number[]; tStart: number; tWays: number; ways: string }> = ({ y, mid, cands, starts, tStart, tWays, ways }) => {
  const f = useCurrentFrame();
  return (
  <>
    <Say x={110} y={y + 8} start={tStart} size={56} color={C.ink}>{`1, ${mid}, _`}</Say>
    {cands.map((n, k) => (
      <Tile key={n} n={n} x={560 + k * 105} y={y} size={84} st="glow" o={ease(f, starts[k], 8)} />
    ))}
    <Say x={1010} y={y + 10} start={tWays} size={52} color={OK}>{ways}</Say>
  </>
  );
};
const List: SceneComponent = ({ scene }) => {
  const tOne = wf(scene, 0, 'start with one', 2);
  const tTwo = wf(scene, 1, 'two is blocked');
  const t38 = wf(scene, 1, 'three to eight');
  const t2 = at(scene, 2, 0), t3 = at(scene, 3, 0), t4 = at(scene, 4, 0);
  const tMid3 = wf(scene, 2, 'pick is three', 2);
  const c3 = [wf(scene, 2, 'five'), wf(scene, 2, 'six'), wf(scene, 2, 'seven'), wf(scene, 2, 'or eight', 1)];
  const tMid4 = wf(scene, 3, 'is four', 1);
  const tThere = wf(scene, 3, 'there are three ways');
  const tFive = wf(scene, 3, 'five gives');
  const tSix = wf(scene, 3, 'six gives');
  const st = (i: number, f: number) => {
    if (f >= t4) return i === 1 ? 'pick' : i === 7 ? 'mid' : i === 8 || i === 2 ? 'grey' : 'plain';
    if (f >= t3) {
      const m = f >= tSix ? 6 : f >= tFive ? 5 : 4;
      if (i === 1) return 'pick';
      if (i === 2 || i === m - 1 || i === m + 1) return 'grey';
      if (i === m) return f >= tMid4 ? 'mid' : 'plain';
      const lit = f >= (m === 4 ? tThere : m === 5 ? tFive : tSix);
      return lit && i >= m + 2 ? 'glow' : 'plain';
    }
    if (f >= t2) {
      if (i === 1) return 'pick';
      if (i === 2 || i === 4) return 'grey';
      if (i === 3) return f >= tMid3 ? 'mid' : 'plain';
      return i >= 5 && f >= c3[i - 5] ? 'glow' : 'plain';
    }
    if (f >= tTwo) {
      if (i === 1) return 'pick';
      if (i === 2) return 'grey';
      return f >= t38 && i >= 3 ? 'glow' : 'plain';
    }
    return i === 1 && f >= tOne ? 'pick' : 'plain';
  };
  return (
    <Bg>
      <Tag x={120} y={160} start={4} end={tOne} size={48}>sorted by the smallest</Tag>
      <Tag x={120} y={160} start={tOne} size={48}>smallest = 1</Tag>
      <NLine n={8} y={LY} size={TS} st={st} />
      <ListRow y={RowY[0]} mid={3} cands={[5, 6, 7, 8]} starts={c3} tStart={tMid3} tWays={wf(scene, 2, 'four ways')} ways="4 ways" />
      <ListRow y={RowY[1]} mid={4} cands={[6, 7, 8]} starts={[tThere - 14, tThere - 6, tThere + 2]} tStart={tMid4} tWays={wf(scene, 3, 'three ways', 0, 0)} ways="3 ways" />
      <ListRow y={RowY[2]} mid={5} cands={[7, 8]} starts={[tFive, tFive + 8]} tStart={tFive} tWays={wf(scene, 3, 'two ways')} ways="2 ways" />
      <ListRow y={RowY[3]} mid={6} cands={[8]} starts={[tSix]} tStart={tSix} tWays={wf(scene, 3, 'gives one', 1)} ways="1 way" />
      <RedX x={cx(8)} y={LY + TS + 12} start={wf(scene, 4, 'no room above')} />
      <Seq x={1270} y={540} size={60} parts={[
        { n: '4 +', s: wf(scene, 4, 'four plus') },
        { n: '3 +', s: wf(scene, 4, 'three plus') },
        { n: '2 +', s: wf(scene, 4, 'two plus') },
        { n: '1 =', s: wf(scene, 4, 'plus one', 1) },
        { n: '10', s: wf(scene, 4, 'ten') },
      ]} />
    </Bg>
  );
};

// ---------- rest ----------
const Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const LY2 = 300;
  const t1 = at(scene, 1, 0), t2 = at(scene, 2, 0), t3 = at(scene, 3, 0), t4 = at(scene, 4, 0);
  const tS2 = wf(scene, 0, 'be two', 1);
  const tL3 = wf(scene, 0, 'at least four', 2);
  const tS3 = wf(scene, 2, 'smallest three', 1);
  const tS4 = wf(scene, 2, 'smallest four', 1);
  const tS5 = wf(scene, 3, 'five');
  const tNine = wf(scene, 3, 'and nine');
  const tTooBig = wf(scene, 3, 'nine is too big');
  const st = (i: number, ff: number) => {
    if (ff >= t3) return i === 5 ? 'pick' : i === 6 ? 'grey' : i === 7 && ff >= wf(scene, 3, 'seven') ? 'glow' : 'plain';
    if (ff >= tS4) return [4, 6, 8].includes(i) ? 'pick' : 'plain';
    if (ff >= tS3) return i === 3 ? 'pick' : i === 4 ? 'grey' : i >= 5 ? 'glow' : 'plain';
    if (ff >= t1) return i === 2 ? 'pick' : i === 3 ? 'grey' : i >= 4 && i <= 6 ? 'glow' : 'plain';
    if (ff >= tL3) return i === 2 ? 'pick' : i === 3 ? 'grey' : i >= 4 ? 'glow' : 'plain';
    return i === 2 && ff >= tS2 ? 'pick' : 'plain';
  };
  const rows = [
    ['smallest 1: 10', wf(scene, 4, 'ten')],
    ['smallest 2: 6', wf(scene, 4, 'six')],
    ['smallest 3: 3', wf(scene, 4, 'three')],
    ['smallest 4: 1', wf(scene, 4, 'and one', 1)],
  ] as const;
  const tRev = wf(scene, 5, 'twenty');
  return (
    <Bg>
      <Tag x={120} y={160} start={tS2} end={tS3} size={48}>smallest = 2</Tag>
      <Tag x={120} y={160} start={tS3} end={tS4} size={48}>smallest = 3</Tag>
      <Tag x={120} y={160} start={tS4} end={tS5} size={48}>smallest = 4</Tag>
      <Tag x={120} y={160} color={ERR} start={tS5} end={t4} size={48}>smallest = 5</Tag>
      <NLine n={8} y={LY2} size={TS} st={st} end={t4} />
      {/* L0: the row of four ways is gone */}
      <Say x={cx(1)} y={500} start={wf(scene, 0, 'row of four ways')} end={t2} size={64} color={ERR}>4 ways</Say>
      <div style={{ opacity: 1 - ease(f, t2, 10) }}><Strike x={cx(1) - 6} y={540} w={230} start={wf(scene, 0, 'is gone')} /></div>
      {/* L1: ways under the middles 4, 5, 6 */}
      <Say x={cx(4)} y={LY2 + TS + 14} center start={wf(scene, 1, 'three plus')} end={t2} size={52} color={OK}>3</Say>
      <Say x={cx(5)} y={LY2 + TS + 14} center start={wf(scene, 1, 'two plus')} end={t2} size={52} color={OK}>2</Say>
      <Say x={cx(6)} y={LY2 + TS + 14} center start={wf(scene, 1, 'plus one', 1)} end={t2} size={52} color={OK}>1</Say>
      <Seq x={960} y={580} center size={72} end={t2} parts={[
        { n: '3 +', s: wf(scene, 1, 'three plus') },
        { n: '2 +', s: wf(scene, 1, 'two plus') },
        { n: '1 =', s: wf(scene, 1, 'plus one', 1) },
        { n: '6', s: wf(scene, 1, 'is six', 1) },
      ]} />
      {/* L2 */}
      <Seq x={960} y={580} center size={72} end={tS4 + 8} parts={[
        { n: '2 +', s: wf(scene, 2, 'two plus') },
        { n: '1 =', s: wf(scene, 2, 'plus one', 1) },
        { n: '3', s: wf(scene, 2, 'is three trios', 1) },
      ]} />
      <Eq x={960} y={580} center start={wf(scene, 2, 'four six eight')} end={t3 + 10} tex="\{4,\ 6,\ 8\}" size={72} />
      <Tag x={960} y={700} center color={OK} start={wf(scene, 2, 'one trio')} end={t3 + 10} size={52}>1 trio</Tag>
      {/* L3: five can't be the smallest */}
      <Tile n={9} x={cx(9)} y={LY2} size={TS} st="grey" o={0.6 * ease(f, tNine, 8) * (1 - ease(f, t4, 8))} />
      <RedX x={cx(9)} y={LY2 + TS + 14} start={tTooBig} end={t4} />
      <Say x={cx(9)} y={LY2 + TS + 80} center start={tTooBig} end={t4} size={48} color={ERR}>off the end</Say>
      {/* L4-L5: the total */}
      {rows.map(([t, s], k) => (
        <Say key={t} x={110} y={350 + 76 * k} start={s} size={52} color={C.ink}>{t}</Say>
      ))}
      <Seq x={560} y={440} size={68} parts={[
        { n: '10 +', s: rows[0][1] },
        { n: '6 +', s: rows[1][1] },
        { n: '3 +', s: rows[2][1] },
        { n: '1 =', s: rows[3][1] },
        { n: '?', s: wf(scene, 4, 'makes'), swap: { n: '20', at: tRev, color: OK } },
      ]} />
      <Confetti x={1560} y={520} start={tRev} seed={7} />
      <Badge x={1560} y={490} start={tRev + 20} text="C · 20" />
      <Chime at={endOf(scene, 5)} />
    </Bg>
  );
};

// ---------- squeeze ----------
const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = at(scene, 3, 0);
  const t146 = wf(scene, 0, 'one four six');
  const tPlain = wf(scene, 4, 'from one to six');
  const tGapEnd = wf(scene, 4, 'after the squeeze'); // both gap braces stay up together
  const tB = [wf(scene, 2, 'becomes one three four', 1), wf(scene, 2, 'becomes one three four', 2), wf(scene, 2, 'becomes one three four', 3)];
  const tEight = wf(scene, 4, 'at most eight', 2);
  const tSix = wf(scene, 4, 'at most six', 2);
  const topSt = (i: number, ff: number) => {
    if (i === 8 && ff >= tEight) return 'glow';
    if ([1, 4, 6].includes(i) && ff >= t146) return ff >= tB[[1, 4, 6].indexOf(i)] ? 'glow' : 'pick';
    return 'plain';
  };
  const botSt = (i: number, ff: number) => (i === 6 && ff >= tSix ? 'glow' : 'plain');
  const picks = [[1, 1], [4, 3], [6, 4]];
  const ay = TOPY + TS;
  return (
    <Bg>
      <Tag x={120} y={160} start={4} size={48}>squeeze the gaps</Tag>
      <NLine n={8} y={TOPY} size={TS} st={topSt} end={tPlain} />
      <NLine n={6} y={BOTY} size={TS} st={botSt} appear={(i) => (i <= 4 ? tB[0] - 10 : tSix - 4)} />
      {/* L1: shift arrows */}
      <Say x={cx(1)} y={ay + 36} center start={wf(scene, 1, 'keep the small')} end={t3} size={52} color={VIO}>−0</Say>
      <Arrow x1={cx(4)} y1={ay + 100} x2={cx(3)} y2={ay + 100} start={wf(scene, 1, 'take one off')} end={t3} label="−1" lx={cx(3.5)} ly={ay + 58} />
      <Arrow x1={cx(6)} y1={ay + 170} x2={cx(4)} y2={ay + 170} start={wf(scene, 1, 'two off')} end={t3} label="−2" lx={cx(5)} ly={ay + 128} />
      {/* L2: the picks drop to the lower line */}
      {picks.map(([a, b], k) => {
        const p = posAt(f, [[tB[k] - 2, cx(a), TOPY], [tB[k] + 24, cx(b), BOTY]]);
        const o = f >= tB[k] - 2 ? 1 : 0;
        return <Tile key={k} n={f < tB[k] + 12 ? a : b} x={p.x} y={p.y} size={TS} st="pick" o={o} />;
      })}
      <Tag x={960} y={750} center color={OK} start={wf(scene, 2, 'neighbors are allowed')} end={wf(scene, 3, 'each gap')} size={52}>neighbors are allowed</Tag>
      {/* L3: every gap shrinks by 1 */}
      <Brace x1={cx(4)} x2={cx(6)} y={TOPY - 24} label="2" color={VIO} start={wf(scene, 3, 'a gap of two', 3)} end={tGapEnd} />
      <Brace x1={cx(3)} x2={cx(4)} y={BOTY + TS + 26} below label="1" color={VIO} start={wf(scene, 3, 'leaves one', 1)} end={tGapEnd} />
      <Say x={1500} y={170} center start={wf(scene, 3, 'by exactly one', 2)} end={tGapEnd} size={52} color={VIO}>each gap shrinks by 1</Say>
      {/* L4: the big one */}
      <Arrow x1={cx(8)} y1={ay + 90} x2={cx(6)} y2={ay + 90} start={wf(scene, 4, 'after the squeeze')} end={tPlain} label="−2" lx={cx(7)} ly={ay + 48} />
      <EqRev x={330} y={ay + 62} start={wf(scene, 4, 'after the squeeze')} revAt={tSix} end={tPlain} pre="8 - 2 =" post="6" size={64} />
      <Say x={cx(6)} y={BOTY + TS + 14} center start={tSix} size={52} color={C.ink}>big: at most 6</Say>
      <Tag x={960} y={440} center start={tPlain + 8} size={52}>any 3 different numbers, 1 to 6</Tag>
    </Bg>
  );
};

// ---------- back ----------
const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0), t2 = at(scene, 2, 0), t3 = at(scene, 3, 0), t4 = at(scene, 4, 0), t5 = at(scene, 5, 0), t6 = at(scene, 6, 0);
  const tAdd = wf(scene, 0, 'add');
  const topT = [wf(scene, 0, 'becomes three five eight', 1), wf(scene, 0, 'becomes three five eight', 2), wf(scene, 0, 'becomes three five eight', 3)];
  const topSt = (i: number, ff: number) => (ff >= topT[[3, 5, 8].indexOf(i)] && [3, 5, 8].includes(i) ? 'pick' : 'plain');
  const botSt = (i: number, ff: number) => ([3, 4, 6].includes(i) && ff >= tAdd ? 'pick' : 'plain');
  const arrows: [number, number, string, number][] = [[3, 3, '+0', wf(scene, 0, 'zero')], [4, 5, '+1', wf(scene, 0, 'one')], [6, 8, '+2', wf(scene, 0, 'two')]];
  const SX = [740, 1040, 1340];
  const orders = ['346', '364', '436', '463', '634', '643'];
  const tOrd = wf(scene, 4, 'can go first');
  const tRev = wf(scene, 5, 'twenty');
  const tipFrom = wf(scene, 6, 'when the range');
  return (
    <Bg>
      <NLine n={8} y={TOPY} size={TS} st={topSt} appear={() => 0} end={t2} />
      <NLine n={6} y={BOTY} size={TS} st={botSt} end={wf(scene, 2, 'one to six') - 10} />
      {arrows.map(([a, b, lab, t]) => {
        const xa = cx(a), xb = cx(b);
        const dx = xb - xa;
        return <Arrow key={lab} x1={xa} y1={BOTY - 10} x2={xb} y2={TOPY + TS + 10} start={t} end={t1} label={lab} lx={xa + dx / 2 + (dx === 0 ? 60 : dx > 0 ? 80 : -80)} ly={(BOTY + TOPY + TS) / 2} />;
      })}
      <Brace x1={cx(3)} x2={cx(5)} y={TOPY - 24} label="+1" start={wf(scene, 1, 'grows by one', 2)} end={t2} />
      <Brace x1={cx(5)} x2={cx(8)} y={TOPY - 24} label="+1" start={wf(scene, 1, 'grows by one', 2, 0, 10)} end={t2} />
      <Seq x={960} y={500} center size={64} end={wf(scene, 2, 'one to six') - 10} parts={[
        { n: <span>gap: at least 1</span>, s: wf(scene, 1, 'at least one') },
        { n: <span>→ at least 2</span>, s: wf(scene, 1, 'to at least two', 2) },
      ]} />
      {/* L2: pick in order */}
      <Tag x={120} y={160} start={wf(scene, 2, 'one to six', 0)} end={t3} size={48}>trios from 1 to 6</Tag>
      <NLine n={6} y={520} size={TS} appear={() => wf(scene, 2, 'one to six', 0)} end={t3} />
      {['1st', '2nd', '3rd'].map((t, k) => (
        <div key={t}>
          <Say x={SX[k]} y={186} center start={t2 + 6 + 6 * k} end={t3} size={48} color={C.muted}>{t}</Say>
          <Card x={SX[k] - 100} y={250} w={200} start={t2 + 8 + 6 * k} end={t3} style={{ height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, padding: 0 }}>
            <span style={{ opacity: ease(f, [wf(scene, 2, 'order six', 1), wf(scene, 2, 'then five', 1), wf(scene, 2, 'then four', 1)][k] + 4, 8), color: VIO }}>{[6, 5, 4][k]}</span>
          </Card>
        </div>
      ))}
      {/* L3: times */}
      <Seq x={960} y={290} center size={76} end={t5} parts={[
        { n: '6 \\times', s: wf(scene, 3, 'six') },
        { n: '5 \\times', s: wf(scene, 3, 'five') },
        { n: '4 =', s: wf(scene, 3, 'four') },
        { n: '120', s: wf(scene, 3, 'one hundred twenty') },
      ]} />
      <Tag x={960} y={430} center color={VIO} start={wf(scene, 3, 'each trio')} end={t4} size={48}>each trio counted once per order</Tag>
      {/* L4: the six orders of 3, 4, 6 */}
      {orders.map((o, k) => (
        <div key={o} style={{ position: 'absolute', left: 190 + k * 260, top: 450, opacity: ease(f, tOrd + 7 * k, 8) * (1 - ease(f, t5, 10)) }}>
          <div style={{ background: C.card, borderRadius: 20, padding: '8px 28px', fontSize: 64, fontWeight: 900, color: VIO, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', letterSpacing: 4 }}>{o}</div>
        </div>
      ))}
      <Seq x={960} y={640} center size={72} end={tRev} parts={[
        { n: '3 \\times', s: wf(scene, 4, 'the three', 1) },
        { n: '2 \\times', s: wf(scene, 4, 'of two', 1) },
        { n: '1 =', s: wf(scene, 4, 'last one', 1) },
        { n: '6', s: wf(scene, 4, 'six orders') },
      ]} />
      {/* L5: divide */}
      <EqRev x={960} y={410} center start={t5 + 3} revAt={tRev} end={t6 + 50} pre="\dfrac{120}{6} =" post="20" size={84} postColor={OK} />
      <div style={{ opacity: ease(f, tRev + 10, 10) * (1 - ease(f, t6 + 50, 10)) }}>
        <MarkIcon ok x={1300} y={440} />
        <Say x={1370} y={430} start={tRev + 10} end={t6 + 50} size={52} color={OK}>20 again</Say>
      </div>
      <Chime at={endOf(scene, 5)} />
      {/* L6: when to use it */}
      <Card x={260} y={440} w={1400} start={tipFrom - 6} style={{ textAlign: 'center', fontSize: 56, fontWeight: 800, lineHeight: 1.3, padding: '24px 40px' }}>
        Use it when the range is huge, or when you pick more than 3 numbers
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const l = range(5).map((i) => at(scene, i, 0));
  const Y = 340;
  const rows = ['smallest 1: 10', 'smallest 2: 6', 'smallest 3: 3', 'smallest 4: 1'];
  const tA = wf(scene, 3, 'a ten'); // D stays until "A" is said
  const tDrop = wf(scene, 1, 'dropped');
  const tGaps = wf(scene, 2, 'two gaps');
  const st = (i: number, ff: number) => {
    if (ff >= l[2]) return [1, 4, 6].includes(i) && ff >= wf(scene, 2, 'three numbers') ? 'pick' : i === 8 && ff >= wf(scene, 2, 'drops by two') ? 'glow' : 'plain';
    return i === 8 && ff >= tDrop ? 'grey' : 'plain';
  };
  return (
    <Bg>
      <ChoiceChip x={110} y={150} letter="E" value="56" start={0} end={l[1]} />
      <ChoiceChip x={110} y={150} letter="D" value="35" start={l[1]} end={tA} />
      <ChoiceChip x={110} y={150} letter="A" value="10" start={tA} end={l[4]} />
      <ChoiceChip x={110} y={150} letter="B" value="15" start={l[4]} />
      {/* L0: choice E */}
      <EqRev x={960} y={330} center start={wf(scene, 0, 'eight times seven')} revAt={wf(scene, 0, 'over six') + 16} end={l[1]} pre="\dfrac{8 \times 7 \times 6}{6} =" post="56" size={84} postColor={ERR} />
      <Tag x={960} y={640} center color={ERR} start={wf(scene, 0, 'skips the rule')} end={l[1]} size={52}>no gap rule</Tag>
      {/* L1-L2: choice D */}
      <NLine n={8} y={Y} size={TS} st={st} appear={() => l[1]} end={tA} />
      <EqRev x={960} y={520} center start={tDrop} revAt={wf(scene, 1, 'one to seven', 2)} end={tGaps} pre="8 - 1 =" post="7" size={72} postColor={ERR} />
      <Tag x={960} y={680} center color={ERR} start={wf(scene, 1, 'any trio')} end={tGaps} size={52}>any 3 from 1 to 7</Tag>
      <Brace x1={cx(1)} x2={cx(4)} y={Y - 24} label="−1" color={VIO} start={tGaps} end={tA} />
      <Brace x1={cx(4)} x2={cx(6)} y={Y - 24} label="−1" color={VIO} start={wf(scene, 2, 'each gap')} end={tA} />
      <Arrow x1={cx(8)} y1={Y + TS + 60} x2={cx(6)} y2={Y + TS + 60} start={wf(scene, 2, 'drops by two')} end={tA} label="−2" lx={cx(7)} ly={Y + TS + 20} />
      <Tag x={960} y={680} center color={VIO} start={wf(scene, 2, 'drops by two')} end={tA} size={52}>8 → 6</Tag>
      {/* L3: choice A */}
      {rows.map((t, k) => (
        <Say key={t} x={600} y={290 + 96 * k} start={tA + 10 + 4 * k} end={l[4]} size={56} color={k === 0 ? OK : C.muted}>{t}</Say>
      ))}
      <Tag x={1010} y={284} color={ERR} start={wf(scene, 3, 'stopped')} end={l[4]} size={52}>list stopped here</Tag>
      {/* L4: choice B */}
      <NLine n={6} y={530} size={TS} appear={() => wf(scene, 4, 'squeezed to six')} />
      <EqRev x={960} y={270} center start={wf(scene, 4, 'squeezed to six', 2)} revAt={wf(scene, 4, 'then picked')} pre="\dfrac{6 \times 5}{2} =" post="15" size={84} postColor={ERR} />
      <Tag x={960} y={690} center color={ERR} start={wf(scene, 4, 'only two')} size={52}>only 2 picks</Tag>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const Y = 420;
  const tFour = wf(scene, 0, 'four');
  const tNo = wf(scene, 0, 'with no two');
  const tCons = wf(scene, 0, 'consecutive');
  return (
    <Bg>
      <Card x={610} y={150} w={700} start={4} color={GRN} style={{ textAlign: 'center', fontSize: 56, fontWeight: 900, padding: '10px 30px' }}>Your turn!</Card>
      <NLine n={11} y={Y} size={VS} pitch={VP} x0={VX} appear={(i) => wf(scene, 0, 'one to eleven') + 2 * i} />
      <Say x={960} y={290} center start={tFour} end={tNo} size={60} color={VIO}>choose 4</Say>
      <Say x={960} y={290} center start={tNo} size={60} color={VIO}>no two consecutive</Say>
      {range(4).map((k) => (
        <WordSlot key={k} x={600 + k * 240} y={680} w={190} text="" start={tFour + 8 * k} />
      ))}
      <Brace x1={cv(5)} x2={cv(6)} y={Y + VS + 30} below label="neighbors" color={ERR} start={tCons} />
      <RedX x={(cv(5) + cv(6)) / 2 + 200} y={Y + VS + 36} start={tCons + 6} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1680} start={-10} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.3, padding: '22px 36px' }}>
      Choose 4 of the numbers 1 to 11 so that no two chosen numbers are consecutive. How many ways?
    </Card>
    <NLine n={11} y={420} size={88} pitch={106} x0={164} />
    {range(4).map((k) => <WordSlot key={k} x={334 + k * 240} y={640} w={190} text="" start={-5} />)}
    <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = at(scene, 2, 0), t4 = at(scene, 4, 0);
  const TV = 250;
  const ay = TV + VS;
  const ex = [1, 3, 5, 7];
  const dest = [1, 2, 3, 4];
  const tArr = [wf(scene, 0, 'zero'), wf(scene, 0, 'one'), wf(scene, 0, 'two'), wf(scene, 0, 'three')];
  const tRev = wf(scene, 5, 'seventy');
  return (
    <Bg>
      <Tag x={120} y={140} start={4} size={48}>squeeze again</Tag>
      <NLine n={11} y={TV} size={VS} pitch={VP} x0={VX} st={(i, ff) => (ex.includes(i) ? (ff >= tArr[ex.indexOf(i)] + 12 ? 'glow' : 'pick') : 'plain')} end={t2} />
      <NLine n={8} y={BOTY} size={VS} pitch={VP} x0={VX} end={t2} appear={(i) => (i <= 4 ? tArr[0] : wf(scene, 1, 'is eight') + 3 * i)} />
      {/* L0: shift arrows */}
      <Say x={cv(1)} y={ay + 30} center start={tArr[0]} end={t2} size={52} color={VIO}>−0</Say>
      <Arrow x1={cv(3)} y1={ay + 96} x2={cv(2)} y2={ay + 96} start={tArr[1]} end={t2} label="−1" lx={cv(2.5)} ly={ay + 56} />
      <Arrow x1={cv(5)} y1={ay + 150} x2={cv(3)} y2={ay + 150} start={tArr[2]} end={t2} label="−2" lx={cv(4)} ly={ay + 110} />
      <Arrow x1={cv(7)} y1={ay + 204} x2={cv(4)} y2={ay + 204} start={tArr[3]} end={t2} label="−3" lx={cv(5.5)} ly={ay + 164} />
      {ex.map((a, k) => {
        const t0 = tArr[k] + 8;
        const p = posAt(f, [[t0, cv(a), TV], [t0 + 26, cv(dest[k]), BOTY]]);
        const o = f >= t0 ? 1 - ease(f, t2, 8) : 0;
        return <Tile key={k} n={f < t0 + 13 ? a : dest[k]} x={p.x} y={p.y} size={VS} st="pick" o={o} />;
      })}
      {/* L1: 11 - 3 = 8 */}
      <EqRev x={1100} y={440} start={wf(scene, 1, 'eleven minus')} revAt={wf(scene, 1, 'is eight')} end={t2} pre="11 - 3 =" post="8" size={64} />
      <Tag x={960} y={720} center start={wf(scene, 1, 'from one to eight')} end={t2} size={50}>any 4 different numbers, 1 to 8</Tag>
      {/* L2-L5 */}
      <Seq x={960} y={170} center size={76} parts={[
        { n: '8 \\times', s: wf(scene, 2, 'eight') },
        { n: '7 \\times', s: wf(scene, 2, 'seven') },
        { n: '6 \\times', s: wf(scene, 2, 'six') },
        { n: '5 =', s: wf(scene, 2, 'five') },
        { n: '1680', s: wf(scene, 2, 'one thousand') },
      ].map((p, i) => (i === 0 ? { ...p, s: Math.max(p.s, t2 + 4) } : p))} />
      <Seq x={960} y={330} center size={76} parts={[
        { n: '4 \\times', s: wf(scene, 3, 'four') },
        { n: '3 \\times', s: wf(scene, 3, 'three') },
        { n: '2 \\times', s: wf(scene, 3, 'two') },
        { n: '1 =', s: wf(scene, 3, 'times one', 1) },
        { n: '24', s: wf(scene, 3, 'twenty four') },
      ]} />
      <Tag x={960} y={470} center color={VIO} start={wf(scene, 3, 'orders')} end={t4} size={48}>orders of each group</Tag>
      <Seq x={500} y={560} size={96} parts={[
        { n: '\\dfrac{1680}{24} =', s: t4 + 4 },
        { n: '?', s: t4 + 4, swap: { n: '70', at: tRev, color: OK } },
      ]} />
      <Confetti x={1480} y={660} start={tRev} seed={11} />
      <Badge x={1480} y={660} start={tRev + 4} text="70" />
      <Chime at={endOf(scene, 5)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tOff = wf(scene, 0, 'take off');
  return (
    <Bg>
      <Seq x={960} y={150} center size={60} parts={[
        { n: <span>No two neighbors?</span>, s: wf(scene, 0, 'no two picks') },
        { n: <span>Take off</span>, s: tOff },
        { n: <span>0,</span>, s: wf(scene, 0, 'zero') },
        { n: <span>1,</span>, s: wf(scene, 0, 'one') },
        { n: <span>2,</span>, s: wf(scene, 0, 'one two', 1) },
        { n: <span>and so on</span>, s: wf(scene, 0, 'and so on') },
      ]} />
      {[1, 4, 6].map((n, k) => <Tile key={n} n={n} x={440 + k * 130} y={450} size={100} st="pick" o={ease(f, tOff + 6 * k, 8)} />)}
      <Say x={960} y={416} center start={tOff + 20} size={100} color={VIO}>→</Say>
      {[1, 3, 4].map((n, k) => <Tile key={n} n={n} x={1160 + k * 130} y={450} size={100} st="pick" o={ease(f, tOff + 26 + 6 * k, 8)} />)}
      <Card x={160} y={640} w={1600} start={wf(scene, 1, 'plain picks')} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
        Plain picks from a smaller range: the gap rule is gone
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Happy squeezing!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  list: List,
  rest: Rest,
  squeeze: Squeeze,
  back: Back,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail: "No Touching!" over the numbers 1 to 8 with a too-close pair ----------
export const Thumb: React.FC = () => {
  const P = 150, S = 130, X0 = 40;
  const c = (i: number) => X0 + ((i - 1) % 4) * P + S / 2;
  const ry = (i: number) => (i <= 4 ? 120 : 300);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">No</span>, <span key="b" style={{ color: ERR }}>Touching!</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {range(8).map((k) => {
          const i = k + 1;
          const bad = i === 2 || i === 3;
          return (
            <g key={i}>
              <rect x={c(i) - S / 2} y={ry(i)} width={S} height={S} rx={26} fill={bad ? 'rgba(239,67,67,0.16)' : '#fff'} stroke={bad ? ERR : '#c4cad6'} strokeWidth={bad ? 8 : 5} />
              <text x={c(i)} y={ry(i) + 90} textAnchor="middle" fontSize={72} fontWeight={900} fill={bad ? ERR : C.ink}>{i}</text>
            </g>
          );
        })}
        <circle cx={(c(2) + c(3)) / 2} cy={ry(2) + S / 2} r={30} fill={ERR} />
        <path d={`M ${(c(2) + c(3)) / 2 - 12} ${ry(2) + S / 2 - 12} l 24 24 m 0 -24 l -24 24`} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
      </svg>
    </ThumbFrame>
  );
};
