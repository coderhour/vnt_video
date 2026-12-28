import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Confetti, Mark } from '../../lib/ui';
import { BLU, BLU_D, Bag, Chip, Cross, Marble, Marbles, Pills, RED, RED_D, Strip, WaysTable, blocksOf, main } from './marbles';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqRev, GRN, Lock, MarkIcon, OK, SLUG, Say, TICK, Tag, VIO, posAt, range, win } from './parts';
import WORDS from './words.json';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- word timing (words.json: frames of every spoken word, relative to the line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Frame (scene-relative) of the j-th spoken word of `phrase` in line i; throws if the phrase isn't spoken (nth = which match). */
const wn = (s: Scene, i: number, phrase: string, j = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, m) => ws[k + m][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + j][1];
    }
  }
  throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame where `phrase` starts (w = 0) or ends (w = 1) in line i. */
const wt = (s: Scene, i: number, phrase: string, w = 0, nth = 0) => {
  const a = wn(s, i, phrase, 0, nth);
  const t = toks(phrase);
  const b = wn(s, i, phrase, t.length - 1, nth) + 14;
  return Math.round(a + w * (b - a));
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const ROW = 'RBBRRBRB';
const CHT = ['\\dfrac{11}{35}', '\\dfrac{3}{7}', '\\dfrac{17}{35}', '\\dfrac{1}{2}', '\\dfrac{18}{35}'];
const CH = CHT.map((t) => <Tex key={t} tex={t} size={56} />);
const G1 = ['RBBRBBRR', 'RBBRBRBR', 'RBBRBRRB', 'RBBRRBBR', 'RBBRRBRB', 'RBRBBRBR', 'RBRBBRRB', 'RBRBRBBR', 'RBRBRBRB', 'RBRBRRBB', 'RBRRBBRB', 'RBRRBRBB'];
const G2 = ['RRBBRBBR', 'RRBBRBRB', 'RRBBRRBB', 'RRBRBBRB', 'RRBRBRBB'];
const rowX = (n: number, size: number, pitch: number) => 960 - ((n - 1) * pitch + size) / 2;

/** Empty dashed spot where a marble will land. */
const Spot: React.FC<{ x: number; y: number; size?: number; o?: number; ring?: string }> = ({ x, y, size = 64, o = 1, ring }) =>
  o < 0.01 ? null : <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: '50%', border: `4px ${ring ? 'solid' : 'dashed'} ${ring ?? C.muted}`, opacity: o }} />;

// ---------- the question card ----------
const QText: React.FC<{ m1?: number; m1b?: number; m2?: number; m3?: number }> = ({ m1, m1b, m2, m3 }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <>
      A bag has <M on={m1}>4 red and 4 blue marbles</M>. All eight are drawn <M on={m1b}>one at a time at random</M> <M on={m2}>without replacement</M>. <M on={m3}>What is the probability that three marbles of the same color are never drawn in a row?</M>
    </>
  );
};
const QCard: React.FC<{ m1?: number; m1b?: number; m2?: number; m3?: number }> = (p) => (
  <Card x={120} y={135} w={1680} start={-10} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    <QText {...p} />
  </Card>
);
const QUESTION_ROW = <ChoiceRow x={154} y={400} items={CH} size={56} start={() => -5} />;

// ---------- intro ----------
const BAGM: [string, number, number][] = [['R', 285, 500], ['B', 365, 500], ['R', 445, 500], ['B', 525, 500], ['B', 285, 590], ['R', 365, 590], ['B', 445, 590], ['R', 525, 590]];
const DRAWN = [0, 1, 4, 2, 5];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = rowX(8, 64, 90);
  return (
    <Bg>
      <Bag x={240} y={430} w={360} h={300} />
      {range(8).map((k) => <Spot key={k} x={X0 + k * 90} y={520} o={win(f, -12)} />)}
      {BAGM.map(([c, x, y], i) => {
        const k = DRAWN.indexOf(i);
        const t0 = at(scene, 0, 0.25 + 0.11 * k);
        const p = k < 0 ? { x, y } : posAt(f, [[0, x, y], [t0, x, y], [t0 + 24, X0 + k * 90, 520, 60]]);
        return <Marble key={i} c={c} x={p.x} y={p.y} size={64} />;
      })}
      <Say x={960} y={250} center start={wt(scene, 0, 'half')} size={120} weight={900} color={VIO}>half?</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
  <Bg>
    <QCard m1={wt(scene, 0, 'four red')} m1b={wt(scene, 0, 'at random')} m2={wt(scene, 1, 'never goes back')} m3={wt(scene, 2, 'what is the probability')} />
    {QUESTION_ROW}
    {range(8).map((i) => <Marble key={i} c={i < 4 ? 'R' : 'B'} x={rowX(8, 64, 90) + i * 90} y={700} size={64} o={win(f, f0(scene, i))} />)}
  </Bg>
  );
};
/** Frame a marble of the question row appears: the four reds on "four red", the four blues on "four blue". */
const f0 = (scene: Scene, i: number) => (i < 4 ? wn(scene, 0, 'four red', 0) + 4 * i : wn(scene, 0, 'and four blue', 1) + 4 * (i - 4));

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = rowX(8, 64, 90);
  const go = wt(scene, 1, 'in the order');
  return (
    <Bg>
      <QCard />
      {QUESTION_ROW}
      {[['RRR', 520, wn(scene, 0, 'red red red', 0)], ['BBB', 1060, wn(scene, 0, 'blue blue blue', 0)]].map(([s, x, t]) => (
        <div key={s as string}>
          <Marbles x={x as number} y={605} str={s as string} size={64} pitch={80} startAt={(i) => (t as number) + 8 * i} />
          <Cross x={(x as number) + 3 * 80 + 10} y={597} start={(t as number) + 34} size={80} />
        </div>
      ))}
      <Bag x={250} y={690} w={220} h={140} />
      {range(8).map((k) => <Spot key={k} x={X0 + k * 90} y={745} o={ease(f, at(scene, 1, 0), 10)} />)}
      {[...ROW].map((c, k) => {
        const t0 = go + 9 * k;
        const p = posAt(f, [[0, 330, 765], [t0, 330, 765], [t0 + 22, X0 + k * 90, 745, 40]]);
        return <Marble key={k} c={c} x={p.x} y={p.y} size={64} o={ease(f, t0 - 2, 4)} />;
      })}
      <Tag x={1380} y={737} start={wt(scene, 1, 'follows the rule')} size={48}>follows the rule?</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCard />
      {QUESTION_ROW}
      {range(8).map((i) => <Marble key={i} c={i < 4 ? 'R' : 'B'} x={160 + i * 100} y={700} size={64} o={win(f, 4)} />)}
      {/* 0.88: the full-size ring runs under the 2-line caption */}
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.88)', transformOrigin: '1530px 390px' }}>
        <Countdown scene={scene} seconds={5} x={1530} y={640} tick={TICK} />
      </div>
    </Bg>
  );
};

// ---------- sol1-blocks ----------
const S1B: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 80, P = 112, Y = 330;
  const X0 = rowX(8, SZ, P);
  const bl = blocksOf(ROW);
  const cx = (k: number) => X0 + (bl[k].start + (bl[k].len - 1) / 2) * P + SZ / 2;
  const starts = [wt(scene, 2, 'has red'), wt(scene, 2, 'two blues'), wt(scene, 2, 'two reds'), wt(scene, 2, 'blue red'), wn(scene, 2, 'red blue', 0), wn(scene, 2, 'red blue', 1)];
  const l1 = at(scene, 1, 0);
  const never = wt(scene, 3, 'never three');
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 960, top: 300, transform: 'translateX(-50%)', opacity: ease(f, wt(scene, 0, 'count the rows'), 12) * (1 - ease(f, l1, 10)) }}>
        <Tex tex="\dfrac{\text{rows that follow the rule}}{\text{all rows}}" size={72} />
      </div>
      <Marbles x={X0} y={Y} str={ROW} size={SZ} pitch={P} startAt={(i) => l1 + 20 + 4 * i} />
      <Pills x={X0} y={Y} str={ROW} size={SZ} pitch={P} start={(k) => starts[k]} labelSize={48} />
      <Tag x={330} y={600} start={wt(scene, 3, 'one or two')} size={48}>every block: 1 or 2 marbles</Tag>
      <Marbles x={1060} y={580} str="RRR" size={64} pitch={80} o={ease(f, never + 4, 10)} />
      <Cross x={1140} y={662} start={never + 10} size={64} />
      <Tag x={1330} y={600} color={ERR} start={never + 14} size={48}>3 or more: banned</Tag>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <marker id="ah" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={VIO} /></marker>
        </defs>
        {range(5).map((k) => {
          const a = cx(k), b = cx(k + 1);
          const o = ease(f, wt(scene, 4, 'after a red block') + 10 * k, 8);
          return <path key={k} d={`M ${a} ${Y - 22} Q ${(a + b) / 2} ${Y - 110} ${b - 8} ${Y - 26}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" markerEnd="url(#ah)" opacity={o} />;
        })}
      </svg>
      <Say x={960} y={755} center start={wt(scene, 4, 'colors take turns', 1)} size={52} color={VIO}>colors take turns</Say>
    </Bg>
  );
};

// ---------- sol1-split ----------
const S1S: SceneComponent = ({ scene }) => {
  const l = [0, 1, 2, 3].map((i) => at(scene, i, 0));
  const chipY = [370, 460, 550, 640, 730];
  return (
    <Bg>
      <Tag x={110} y={150} start={at(scene, 0, 0.1)} size={48}>Step 1: split the 4 reds</Tag>
      <Marbles x={110} y={245} str="RRRR" size={72} pitch={90} startAt={(i) => wt(scene, 0, 'the four reds') + 10 * i} />
      <Chip x={110} y={chipY[0]} parts={[2, 2]} c="R" start={wt(scene, 1, 'two and two')} />
      <Chip x={110} y={chipY[1]} parts={[2, 1, 1]} c="R" start={wt(scene, 2, 'first')} />
      <Chip x={110} y={chipY[2]} parts={[1, 2, 1]} c="R" start={wt(scene, 2, 'middle')} />
      <Chip x={110} y={chipY[3]} parts={[1, 1, 2]} c="R" start={wt(scene, 2, 'last')} />
      <Chip x={110} y={chipY[4]} parts={[1, 1, 1, 1]} c="R" start={wn(scene, 3, 'one one one one', 0)} />
      <Tag x={760} y={chipY[4] + 4} start={wt(scene, 3, 'the very same way')} size={48}>blue: same way</Tag>
      <WaysTable head={[l[1], l[2], l[3]]} red={[wt(scene, 1, 'one way', 1), wt(scene, 2, 'three ways', 1), wt(scene, 3, 'one way', 1)]} blue={[wt(scene, 3, 'very same way', 0.6), wt(scene, 3, 'very same way', 0.7), wt(scene, 3, 'very same way', 0.8)]} blueRowAt={wt(scene, 3, 'the four blues')} start={at(scene, 0, 0.5)} />
    </Bg>
  );
};

// ---------- sol1-zip ----------
const ZIP2 = 'BBRBRRBR';
const S1Z: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 76, P = 100, X0 = 80, Y = 365;
  const z = ease(f, wt(scene, 0, 'colors take turns'), 22);
  const yOf = (c: string) => (c === 'R' ? -100 : 100) * (1 - z);
  const l2 = at(scene, 2, 0), l3 = at(scene, 3, 0);
  const rows2 = ease(f, wt(scene, 2, 'start with blue') - 6, 12);
  const t11 = wt(scene, 3, 'one times one', 1, 0), t11b = wt(scene, 3, 'one times one', 1, 1);
  return (
    <Bg>
      <Tag x={110} y={150} start={at(scene, 0, 0.05)} end={l3} size={48}>Step 2: zip</Tag>
      <Marbles x={X0} y={Y} str={ROW} size={SZ} pitch={P} yOf={yOf} o={1 - ease(f, l3, 10)} />
      <Pills x={X0} y={Y} str={ROW} size={SZ} pitch={P} start={() => 6} end={l3} labelSize={48} yOf={yOf} />
      <Tag x={110} y={620} start={wt(scene, 1, 'differ by')} end={l2} size={48}>block counts: equal, or 1 apart</Tag>
      <Say x={880} y={Y + 8} start={wt(scene, 2, 'start with red')} end={l3} size={48} color={RED_D}>red first</Say>
      <div style={{ opacity: rows2 * (1 - ease(f, l3, 10)) }}>
        <Marbles x={X0} y={Y + 190} str={ZIP2} size={SZ} pitch={P} />
        <Pills x={X0} y={Y + 190} str={ZIP2} size={SZ} pitch={P} start={() => -5} labelSize={48} />
      </div>
      <Say x={880} y={Y + 198} start={wt(scene, 2, 'start with blue', 0.5)} end={l3} size={48} color={BLU_D}>blue first</Say>
      <EqRev x={110} y={250} size={56} start={wt(scene, 3, 'two blocks each')} revAt={t11} pre="2\ \text{each:}\ 1 \times 1 =" post="1" />
      <EqRev x={110} y={340} size={56} start={wt(scene, 3, 'three each')} revAt={wt(scene, 3, 'is nine', 0.5)} pre="3\ \text{each:}\ 3 \times 3 =" post="9" />
      <EqRev x={110} y={430} size={56} start={wt(scene, 3, 'four each')} revAt={t11b} pre="4\ \text{each:}\ 1 \times 1 =" post="1" />
      <EqRev x={110} y={560} size={60} start={at(scene, 4, 0)} revAt={wt(scene, 4, 'is eleven', 0.6)} pre="1 + 9 + 1 =" post="11" />
      <EqRev x={110} y={655} size={60} start={wt(scene, 4, 'times two')} revAt={wt(scene, 4, 'twenty two', 0.5)} pre="11 \times 2 =" post="22" />
      <Tag x={620} y={665} start={wt(scene, 4, 'twenty two')} size={48}>matching counts: 22</Tag>
      <WaysTable head={[-1, -1, -1]} red={[-1, -1, -1]} blue={[-1, -1, -1]} pulses={[[0, 0, wt(scene, 3, 'two blocks each')], [1, 0, wt(scene, 3, 'two blocks each')], [0, 1, wt(scene, 3, 'three each')], [1, 1, wt(scene, 3, 'three each')], [0, 2, wt(scene, 3, 'four each')], [1, 2, wt(scene, 3, 'four each')]]} />
    </Bg>
  );
};

// ---------- sol1-extra ----------
const S1E: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 76, P = 100, X0 = 110, Y = 190;
  const R1 = 'RBBRRBBR', R2 = 'RRBBBBRR';
  const l3 = at(scene, 2, 0), l4 = at(scene, 3, 0), l5 = at(scene, 4, 0);
  const strikeAt = wt(scene, 2, 'not allowed');
  return (
    <Bg>
      <div style={{ opacity: 1 - ease(f, l3, 10) }}>
        <Marbles x={X0} y={Y} str={R1} size={SZ} pitch={P} />
        <Pills x={X0} y={Y} str={R1} size={SZ} pitch={P} start={() => 4} labels={false} />
        <Tag x={X0} y={Y + 120} start={wt(scene, 0, 'starts red')} size={48} color={RED_D}>starts red</Tag>
        <Tag x={X0 + 5 * P} y={Y + 120} start={wt(scene, 0, 'ends red')} size={48} color={RED_D}>ends red</Tag>
      </div>
      <div style={{ opacity: ease(f, l3, 10) * (1 - ease(f, l4, 10)) }}>
        <Marbles x={X0} y={Y} str={R2} size={SZ} pitch={P} />
        <Pills x={X0} y={Y} str={R2} size={SZ} pitch={P} start={() => l3 + 2} labels={false} struck={[1]} strikeAt={strikeAt} />
        <Tag x={X0 + 120} y={Y + 120} color={ERR} start={strikeAt} size={48}>4 blues together</Tag>
      </div>
      <EqRev x={110} y={450} size={56} start={wt(scene, 1, 'three red blocks')} revAt={wt(scene, 1, 'three times one', 1)} end={l4} pre="3\ \text{red,}\ 2\ \text{blue:}\ 3 \times 1 =" post="3" />
      <EqRev x={110} y={540} size={56} start={wt(scene, 1, 'four red with')} revAt={wt(scene, 1, 'one times three', 1)} end={l4} pre="4\ \text{red,}\ 3\ \text{blue:}\ 1 \times 3 =" post="3" />
      <Say x={110} y={650} start={wt(scene, 2, 'two red blocks')} end={l4} size={48}>2 red blocks, 1 blue block</Say>
      <EqRev x={110} y={240} size={60} start={l4 + 4} revAt={wt(scene, 3, 'is six', 1)} pre="3 + 3 =" post="6" />
      <Tag x={560} y={362} start={wt(scene, 3, 'blue with one extra')} size={48}>blue extra: 6 more</Tag>
      <EqRev x={110} y={350} size={60} start={wt(scene, 3, 'six more')} revAt={wt(scene, 3, 'twelve', 0.5)} pre="6 + 6 =" post="12" />
      <EqRev x={110} y={520} size={74} start={l5 + 4} revAt={wt(scene, 4, 'thirty four', 0.3)} pre="22 + 12 =" post="34" postColor={OK} />
      <Card x={1190} y={518} w={600} start={wt(scene, 4, 'good rows', 0)} color={OK} style={{ fontSize: 52, fontWeight: 900, textAlign: 'center', padding: '14px 20px', whiteSpace: 'nowrap' }}>
        good rows: 34
      </Card>
      <WaysTable head={[-1, -1, -1]} red={[-1, -1, -1]} blue={[-1, -1, -1]} pulses={[[0, 1, wt(scene, 1, 'three red blocks')], [1, 0, wt(scene, 1, 'with two blue')], [0, 2, wt(scene, 1, 'four red with')], [1, 1, wt(scene, 1, 'one times three')]]} />
    </Bg>
  );
};

// ---------- sol1-total ----------
const S1T: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 80, P = 120, X0 = 110, Y = 330;
  const spots = [1, 2, 4, 5];
  const picks = [wt(scene, 0, 'eight'), wt(scene, 0, 'seven'), wt(scene, 0, 'six'), wt(scene, 0, 'five')];
  const nums = [8, 7, 6, 5];
  const l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const sh = wt(scene, 1, 'four times three');
  const perm = [[0, 1, 2, 3], [1, 0, 2, 3], [1, 2, 3, 0], [3, 2, 1, 0]];
  const out = 1 - ease(f, l3, 10);
  const div = wt(scene, 3, 'divide the top');
  const end4 = lineEnd(scene, 4);
  return (
    <Bg>
      <Tag x={110} y={150} start={at(scene, 0, 0.05)} end={l3} size={48}>Step 3: count ALL the rows</Tag>
      <div style={{ opacity: out }}>
        {range(8).map((i) => {
          const k = spots.indexOf(i);
          const filled = k >= 0 ? ease(f, picks[k], 8) : 0;
          return <Spot key={i} x={X0 + i * P} y={Y} size={SZ} o={1 - 0.8 * filled} />;
        })}
        {spots.map((sp, k) => {
          const seq = perm.map((p) => spots[p[k]]);
          const p = posAt(f, [[0, X0 + sp * P, Y], [sh + 4, X0 + sp * P, Y], [sh + 22, X0 + seq[1] * P, Y, 40], [sh + 44, X0 + seq[2] * P, Y, 40], [sh + 66, X0 + seq[3] * P, Y, 40]]);
          return <Marble key={k} c="R" x={p.x} y={p.y} size={SZ} o={ease(f, picks[k], 8)} s={0.6 + 0.4 * ease(f, picks[k], 8)} />;
        })}
        {spots.map((sp, k) => <Say key={k} x={X0 + sp * P + SZ / 2} y={Y - 85} center start={picks[k]} end={sh} size={56} color={RED_D}>{nums[k]}</Say>)}
        <Eq x={X0} y={450} size={56} start={sh} tex="4 \times 3 \times 2 \times 1 \ \text{orders}" />
        <EqRev x={X0} y={560} size={76} start={wt(scene, 1, 'so divide')} revAt={wt(scene, 1, 'seventy', 0.4)} pre="\dfrac{8 \times 7 \times 6 \times 5}{4 \times 3 \times 2 \times 1} =" post="70" />
      </div>
      <Tag x={1060} y={614} start={wt(scene, 2, 'every set')} end={l3} size={48}>random: 70 equally likely rows</Tag>
      <Eq x={960} y={320} center size={100} start={wt(scene, 3, 'thirty four')} end={div} tex="\dfrac{34}{70}" />
      <Eq x={960} y={320} center size={88} start={div} end={l4 + 6} tex="\dfrac{34 \div 2}{70 \div 2} =\ ?" />
      <EqRev x={960} y={320} center size={88} start={l4} revAt={wt(scene, 4, 'seventeen', 0.3)} pre="\dfrac{34 \div 2}{70 \div 2} =" post="\dfrac{17}{35}" postColor={OK} />
      <ChoiceRow x={477} y={660} items={CH} size={56} start={() => wt(scene, 4, 'seventeen')} green={(i) => (i === 2 ? wt(scene, 4, 'choice c') : 99999)} />
      <Confetti x={1560} y={430} start={end4} seed={7} />
      <Badge x={1560} y={430} start={end4} text="17/35" />
      <Chime at={end4} />
    </Bg>
  );
};

// ---------- sol2 ----------
const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 110, Y0 = 280, CW = 300, RH = 56;
  const pos = (k: number) => ({ x: X0 + Math.floor(k / 6) * CW, y: Y0 + (k % 6) * RH });
  const t4 = (k: number) => at(scene, 4, 0.45 + 0.04 * k);
  const t5 = (k: number) => at(scene, 5, 0.35 + 0.05 * k);
  const st = (k: number) => (k < 12 ? t4(k) : t5(k - 12));
  const n1 = G1.filter((_, k) => f >= t4(k) + 5).length;
  const n2 = G2.filter((_, k) => f >= t5(k) + 5).length;
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l4 = at(scene, 4, 0), l6 = at(scene, 6, 0);
  const X8 = rowX(8, 64, 90);
  const swapAt = wt(scene, 0, 'swap');
  const p = ease(f, swapAt + 4, 22);
  const o2 = ease(f, swapAt - 8, 8);
  const dim = ease(f, wt(scene, 1, 'use only'), 12);
  const g2 = [2, 4, 5];
  return (
    <Bg>
      {/* L0: a good row and its color swap */}
      <div style={{ opacity: 1 - ease(f, l1, 10) }}>
        <Marbles x={X8} y={300} str={ROW} size={64} pitch={90} />
        <MarkIcon ok x={1380} y={298} start={wt(scene, 0, 'good row', 1, 0)} />
        <Tag x={960} y={410} center start={swapAt - 8} size={48}>swap red and blue</Tag>
        {[...ROW].map((c, i) => <Marble key={i} c={p > 0.5 ? (c === 'R' ? 'B' : 'R') : c} x={X8 + i * 90} y={520} size={64} o={o2} sx={Math.max(0.06, Math.abs(Math.cos(p * Math.PI)))} />)}
        <MarkIcon ok x={1380} y={518} start={wt(scene, 0, 'another good row', 1)} />
      </div>
      {/* L1: red-first vs blue-first */}
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, l1 + 4, 10) * (1 - ease(f, l2, 10)) }}>
        <Card x={240} y={300} w={640} start={-10} color={RED} style={{ fontSize: 56, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
          <Marble inline c="R" size={64} />red-first rows
        </Card>
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - 0.7 * dim, filter: `grayscale(${dim})` }}>
          <Card x={1040} y={300} w={640} start={-10} color={BLU} style={{ fontSize: 56, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
            <Marble inline c="B" size={64} />blue-first rows
          </Card>
        </div>
        <Say x={960} y={470} center start={wt(scene, 1, 'just as likely')} size={52}>just as likely to be good</Say>
        <Tag x={960} y={600} center start={wt(scene, 1, 'use only')} size={52} color={GRN}>use only red-first</Tag>
      </div>
      {/* L2-L3: the first marble is red; choose spots for the other three */}
      <div style={{ opacity: ease(f, l2, 10) * (1 - ease(f, l4, 10)) }}>
        {range(8).map((i) => <Spot key={i} x={X8 + i * 90} y={330} o={i === 0 ? 0 : 1} />)}
        <Marble c="R" x={X8} y={330} size={64} o={ease(f, wt(scene, 2, 'first marble'), 8)} />
        <Lock x={X8 + 4} y={255} start={wt(scene, 2, 'is red')} size={56} />
        {g2.map((i, k) => <Marble key={i} c="R" x={X8 + i * 90} y={330} size={64} o={ease(f, wt(scene, 2, 'three more reds') + 8 * k, 8)} />)}
        <Say x={960} y={450} center start={wt(scene, 2, 'three more reds')} size={52}>3 more reds go in the 7 spots left</Say>
        <EqRev x={960} y={560} center size={80} start={wt(scene, 3, 'seven times six')} revAt={wt(scene, 3, 'thirty five', 0.2)} pre="\dfrac{7 \times 6 \times 5}{3 \times 2 \times 1} =" post="35" postColor={OK} />
      </div>
      {/* L4-L6: the good red-first rows */}
      <div style={{ position: 'absolute', left: 110, top: 190, display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 800, opacity: ease(f, wt(scene, 4, 'rows that start'), 10) }}>
        <span style={{ marginRight: 8 }}>rows starting</span><Marble inline c="R" size={44} /><Marble inline c="B" size={44} />
      </div>
      <div style={{ position: 'absolute', left: 760, top: 190, display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 800, opacity: ease(f, wt(scene, 5, 'start red red'), 10) }}>
        <span style={{ marginRight: 8 }}>rows starting</span><Marble inline c="R" size={44} /><Marble inline c="R" size={44} />
      </div>
      {[...G1, ...G2].map((s, k) => <Strip key={k} x={pos(k).x} y={pos(k).y} str={s} start={st(k)} />)}
      <Say x={110} y={622} start={l4 + 6} size={48}>all red-first rows: 35</Say>
      <Say x={1230} y={240} start={t4(0) + 5} end={l6} size={130} color={GRN}>{n1}</Say>
      <Say x={1480} y={240} start={t5(0) + 5} end={l6} size={130} color={VIO}>{n2}</Say>
      <EqRev x={1230} y={410} size={66} start={wt(scene, 5, 'twelve plus five')} revAt={wt(scene, 5, 'seventeen', 0.3)} pre="12 + 5 =" post="17" />
      <Eq x={1230} y={520} size={90} start={wt(scene, 6, 'out of')} tex="\dfrac{17}{35}" color={OK} />
      <Check x={1400} y={600} start={wt(scene, 6, 'again')}>Same answer!</Check>
      <Card x={110} y={700} w={1000} start={wt(scene, 7, 'both colors')} color={VIO} style={{ whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, textAlign: 'center', padding: '14px 20px' }}>equal colors + a short list</Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = [0, 1, 2, 3, 4].map((i) => at(scene, i, 0));
  const MISSED = ['RRBBRRBB', 'BBRRBBRR', 'RBRBRBRB', 'BRBRBRBR'];
  const BW = 1300, gw = (34 / 70) * BW, bar = ease(f, wt(scene, 3, 'would need'), 14);
  const E_ROW = 'BBRRRBRB';
  return (
    <Bg>
      <ChoiceChip x={110} y={150} letter="A" value="11/35" start={0} end={l[2]} />
      <ChoiceChip x={110} y={150} letter="B" value="3/7" start={l[2]} end={l[3]} />
      <ChoiceChip x={110} y={150} letter="D" value="1/2" start={l[3]} end={l[4]} />
      <ChoiceChip x={110} y={150} letter="E" value="18/35" start={l[4]} />
      {/* A */}
      <div style={{ opacity: 1 - ease(f, l[2], 10) }}>
        <EqRev x={110} y={290} size={72} start={wt(scene, 0, 'twenty two over seventy')} revAt={wt(scene, 0, 'only the rows')} pre="\dfrac{22}{70} =" post="\dfrac{11}{35}" />
        <Tag x={110} y={500} start={wt(scene, 0, 'matching block counts')} color={C.muted} size={48}>matching counts only</Tag>
        <div style={{ opacity: ease(f, l[1], 10) }}>
          <Marbles x={110} y={620} str="RBBRRBBR" size={66} pitch={90} />
          <Pills x={110} y={620} str="RBBRRBBR" size={66} pitch={90} start={() => l[1]} labels={false} />
          <div style={{ position: 'absolute', left: 110 + 7 * 90 - 16, top: 620 - 16, width: 98, height: 98, boxSizing: 'border-box', borderRadius: 999, border: `6px solid ${ERR}`, opacity: ease(f, wt(scene, 1, 'extra block'), 10) }} />
          <Tag x={850} y={612} start={wt(scene, 1, 'extra block')} color={ERR} size={48}>extra block!</Tag>
          <Tag x={110} y={730} start={wt(scene, 1, 'twelve')} color={ERR} size={48}>6 + 6 = 12 rows missed</Tag>
        </div>
      </div>
      {/* B */}
      <EqRev x={110} y={290} size={72} start={l[2] + 4} revAt={wt(scene, 2, 'thirty over seventy', 0.5)} end={l[3]} pre="\dfrac{30}{70} =" post="\dfrac{3}{7}" />
      {MISSED.map((s, k) => <Strip key={s} x={110} y={520 + k * 70} str={s} size={44} pitch={54} start={wt(scene, 2, "that's what") + 8 * k} o={1 - ease(f, l[3], 10)} />)}
      <Tag x={640} y={600} start={wt(scene, 2, 'missed these four rows')} end={l[3]} color={ERR} size={48}>4 rows missed</Tag>
      {/* D */}
      <div style={{ opacity: bar * (1 - ease(f, l[4], 10)) }}>
        <div style={{ position: 'absolute', left: 110, top: 300, width: BW, height: 100, borderRadius: 24, overflow: 'hidden', background: '#d5d9e2' }}>
          <div style={{ width: gw * ease(f, wt(scene, 3, 'we have'), 14), height: '100%', background: OK, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}>34 good rows</div>
        </div>
        <Say x={110 + BW / 2} y={200} center start={wt(scene, 3, 'would need')} size={52}>all 70 rows</Say>
        <div style={{ position: 'absolute', left: 110 + BW / 2 - 3, top: 280, width: 6, height: 140, background: C.ink }} />
        <Say x={110 + BW / 2} y={430} center start={wt(scene, 3, 'would need')} size={52}>half = 35</Say>
        <Tag x={110 + BW / 2} y={540} center start={wt(scene, 3, 'just under half')} size={52} color={GRN}>just under half</Tag>
      </div>
      {/* E */}
      <EqRev x={110} y={290} size={72} start={l[4] + 4} revAt={wt(scene, 4, 'thirty six over seventy', 0.5)} pre="\dfrac{36}{70} =" post="\dfrac{18}{35}" />
      <div style={{ opacity: ease(f, wt(scene, 4, 'the chance you'), 10) * ease(f, l[4], 1) }}>
        <Marbles x={110} y={560} str={E_ROW} size={66} pitch={90} />
        <div style={{ position: 'absolute', left: 110 + 2 * 90 - 14, top: 560 - 14, width: 2 * 90 + 66 + 28, height: 94, boxSizing: 'border-box', borderRadius: 999, border: `6px solid ${ERR}` }} />
        <Tag x={110} y={690} color={ERR} start={wt(scene, 4, 'three in a row')} size={48}>3 in a row DOES happen</Tag>
      </div>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x?: number; y?: number; w?: number }> = ({ x = 100, y = 150, w = 1720 }) => (
  <Card x={x} y={y} w={w} start={-10} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.3, padding: '22px 36px' }}>
    Now the bag has 3 red and 3 blue marbles, all 6 drawn at random. What is the probability that you never draw 3 of the same color in a row?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 520;
  const inBag: [string, number, number][] = [['R', 285, 650], ['B', 345, 650], ['R', 405, 650], ['B', 285, 710], ['R', 345, 710], ['B', 405, 710]];
  return (
    <Bg>
      <Card x={610} y={150} w={700} start={4} color={GRN} style={{ textAlign: 'center', fontSize: 64, fontWeight: 900 }}>Your turn!</Card>
      <VCard y={325} />
      <Bag x={240} y={600} w={260} h={190} />
      {inBag.map(([c, x, y], i) => <Marble key={i} c={c} x={x} y={y} size={52} o={win(f, c === 'R' ? wt(scene, 0, 'three red') + 6 * Math.floor(i / 2) : wt(scene, 0, 'three blue') + 6 * Math.floor(i / 2))} />)}
      {range(6).map((i) => <Spot key={i} x={X0 + i * 90} y={650} o={ease(f, wt(scene, 0, 'all six'), 10)} />)}
      <div style={{ opacity: ease(f, wt(scene, 1, 'never draw'), 10) }}>
        {[['RRR', 1200], ['BBB', 1200]].map(([s, x], k) => (
          <div key={k}>
            <Marbles x={x as number} y={k ? 720 : 630} str={s as string} size={52} pitch={64} />
            <Cross x={(x as number) + 200} y={(k ? 720 : 630) - 8} start={wt(scene, 1, 'three of the same') + 8 * k} size={68} />
          </div>
        ))}
      </div>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <VCard />
      {range(6).map((i) => <Marble key={i} c={i < 3 ? 'R' : 'B'} x={520 + i * 100} y={560} size={64} o={win(f, 2)} />)}
      <Countdown scene={scene} seconds={5} x={1530} y={610} tick={TICK} />
    </Bg>
  );
};

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const l = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i, 0));
  const end6 = lineEnd(scene, 6);
  return (
    <Bg>
      <Chip x={110} y={190} parts={[1, 2]} c="R" start={wt(scene, 0, 'one and two')} end={l[2]} />
      <Chip x={110} y={290} parts={[2, 1]} c="R" start={wt(scene, 0, 'two and one')} end={l[2]} />
      <Chip x={110} y={390} parts={[1, 1, 1]} c="R" start={wt(scene, 1, 'one one one')} end={l[2]} />
      <EqRev x={110} y={200} size={60} start={l[2] + 4} revAt={wt(scene, 2, 'is five', 0.6)} pre="2 \times 2 + 1 \times 1 =" post="5" />
      <EqRev x={110} y={290} size={60} start={wt(scene, 2, 'times two starting')} revAt={wt(scene, 2, 'ten', 0.4)} pre="5 \times 2 =" post="10" />
      <EqRev x={110} y={392} size={56} start={l[3] + 4} revAt={wn(scene, 3, 'times two two', 2)} pre="3\ \text{red,}\ 2\ \text{blue:}\ 1 \times 2 =" post="2" />
      <Tag x={830} y={393} start={wt(scene, 3, 'blue with an extra')} size={48} color={VIO}>blue extra: 2 more</Tag>
      <EqRev x={110} y={480} size={60} start={l[4] + 4} revAt={wt(scene, 4, 'fourteen', 0.3)} pre="10 + 2 + 2 =" post="14" />
      <EqRev x={110} y={595} size={70} start={l[5] + 4} revAt={wt(scene, 5, 'twenty', 0.3)} pre="\dfrac{6 \times 5 \times 4}{3 \times 2 \times 1} =" post="20" />
      <EqRev x={900} y={610} size={76} start={l[6] + 4} revAt={wt(scene, 6, 'seven over ten')} pre="\dfrac{14}{20} =" post="\dfrac{7}{10}" postColor={OK} />
      <Confetti x={1580} y={660} start={end6} seed={5} />
      <Badge x={1580} y={660} start={end6} text="7/10" />
      <Chime at={end6} />
      <WaysTable cols={[2, 3]} redVals={['2', '1']} blueVals={['2', '1']} head={[wt(scene, 0, 'two blocks'), wt(scene, 1, 'three blocks')]} red={[wt(scene, 0, 'two ways', 1), wt(scene, 1, 'one way', 1)]} blue={[wt(scene, 1, 'very same way', 0.7), wt(scene, 1, 'very same way', 0.9)]} blueRowAt={wt(scene, 1, 'three blues')} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = 70;
  return (
    <Bg>
      <Card x={160} y={150} w={1600} start={at(scene, 0, 0.1)} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
        No 3 in a row: every block has 1 or 2 marbles
      </Card>
      <Marbles x={rowX(8, 60, P)} y={330} str={ROW} size={60} pitch={P} o={win(f, at(scene, 0, 0.4))} />
      <Pills x={rowX(8, 60, P)} y={330} str={ROW} size={60} pitch={P} start={(k) => wn(scene, 0, 'every block has one or two', 0) + 12 * k} labelSize={48} />
      <Card x={160} y={520} w={1600} start={at(scene, 1, 0.1)} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
        Split each color, zip the blocks, count, then divide
      </Card>
      <Chip x={500} y={700} parts={[1, 2, 1]} c="R" start={wt(scene, 1, 'split each color')} size={44} />
      <Chip x={1000} y={700} parts={[2, 1, 1]} c="B" start={wt(scene, 1, 'zip')} size={44} />
      <Say x={960} y={705} center start={wt(scene, 1, 'zip the blocks', 0.5)} size={56} color={VIO}>⇄</Say>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-blocks': S1B,
  'sol1-split': S1S,
  'sol1-zip': S1Z,
  'sol1-extra': S1E,
  'sol1-total': S1T,
  sol2: S2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null);

// ---------- thumbnail: the bag, a few marbles rolling into a row of empty spots ----------
export const Thumb: React.FC = () => {
  const bag: [string, number, number][] = [['R', 80, 345], ['B', 160, 345], ['R', 240, 345], ['B', 120, 435], ['R', 200, 435]];
  const spots = range(8).map((i) => 24 + i * 80);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Over or</span>, <span key="b">Under</span>, <span key="c"><span style={{ color: RED }}>Half</span>?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {spots.map((x, i) => (i < 3 ? null : <circle key={i} cx={x + 32} cy={110} r={30} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="10 9" />))}
        {[['R', 0], ['B', 1], ['B', 2]].map(([c, i]) => (
          <g key={i as number}>
            <circle cx={24 + (i as number) * 80 + 32} cy={110} r={32} fill={main(c as string)} stroke={c === 'R' ? RED_D : BLU_D} strokeWidth={6} />
            <circle cx={24 + (i as number) * 80 + 22} cy={98} r={8} fill="#fff" fillOpacity={0.7} />
          </g>
        ))}
        <path d="M 200 246 Q 205 180 262 146" fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" />
        <rect x={50} y={290} width={300} height={270} rx={70} fill="#c98a4b" stroke="#8a5d27" strokeWidth={8} />
        <rect x={110} y={262} width={180} height={50} rx={22} fill="#b9833f" stroke="#8a5d27" strokeWidth={8} />
        {bag.map(([c, x, y], i) => (
          <g key={i}>
            <circle cx={x + 40} cy={y + 40} r={36} fill={main(c)} stroke={c === 'R' ? RED_D : BLU_D} strokeWidth={6} />
            <circle cx={x + 28} cy={y + 28} r={9} fill="#fff" fillOpacity={0.7} />
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};
