import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, BLUE, Card, Chime, ChoiceRow, Cnt, DT, ERR, Fx, GREY, Grid, MarkIcon, OK, Rw, SLUG, Strip, TEAL, TICK, Tag, VIO, Vis, W, X } from './parts';
import WORDS from './words.json';

export { SLUG };

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (t: string) => t.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of the nth occurrence of a spoken phrase in line i; throws if missing. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
/** Start of line i. */
const ln = (s: Scene, i: number) => s.lines[i].from;
/** End of line i (answer chimes go here). */
const le = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const tc = (col: string, s: string | number) => `\\textcolor{${col}}{${s}}`;
const vi = (s: string | number) => tc(VIO, s);

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const FIRST = [5, 6, 7, 8, 9];
const LAST = [1, 3, 5, 7, 9];
const SOFT = 'rgba(13, 148, 136, 0.20)';
const shared = (d: number) => FIRST.includes(d) && LAST.includes(d);

// ---------- question card ----------
const Prompt: React.FC<{ a?: number; b?: number; c?: number; br3?: boolean }> = ({ a = 1e9, b = 1e9, c = 1e9, br3 }) => (
  <>
    How many <Mark on={a}>odd</Mark> four-digit numbers{br3 ? <br /> : ' '}
    <Mark on={b}>greater than 5000</Mark>{br3 ? ' have' : <br />}
    {br3 ? <br /> : 'have '}
    <Mark on={c}>four different digits</Mark>?
  </>
);
const QCard: React.FC<{ marks?: { a?: number; b?: number; c?: number } }> = ({ marks = {} }) => (
  <Card x={120} y={140} w={1680} start={-99} style={{ padding: '20px 40px', textAlign: 'center', fontSize: 56, fontWeight: 600, lineHeight: 1.3 }}>
    <Prompt {...marks} />
  </Card>
);

/** Empty (or filled) slots in a row, centred at cx: first = blue, last = teal. */
const Slots: React.FC<{ y: number; cx?: number; d?: string[]; gap?: number }> = ({ y, cx = 960, d = ['?', '?', '?', '?'], gap = 200 }) => (
  <>
    {d.map((t, i) => {
      const col = i === 0 ? BLUE : i === d.length - 1 ? TEAL : GREY;
      return <DT key={i} x={cx + (i - (d.length - 1) / 2) * gap} y={y} t={t} dashed border={col} color={col} />;
    })}
  </>
);

// ---------- intro / question / asked / try1 ----------
const Intro: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard />
    <ChoiceRow cx={960} y={355} />
    <Slots y={590} />
    <Tag x={1260} y={730} c start={wf(scene, 0, 'odd')} size={56}>odd</Tag>
    <Tag x={660} y={730} c start={wf(scene, 0, 'big')} size={56}>big</Tag>
    <Tag x={960} y={730} c start={wf(scene, 0, 'no repeated')} size={56}>no repeats</Tag>
  </Bg>
);
const Question: SceneComponent = ({ scene }) => {
  const t = wf(scene, 2, 'here');
  return (
    <Bg>
      <QCard marks={{ a: wf(scene, 1, 'odd'), b: wf(scene, 1, 'greater'), c: wf(scene, 1, 'four different') }} />
      <ChoiceRow cx={960} y={355} pulse={[0, 1, 2, 3, 4].map((i) => t + 11 * i)} />
      <Slots y={640} />
    </Bg>
  );
};

const Verdict: React.FC<{ y: number; ok: boolean; at: number; children: React.ReactNode }> = ({ y, ok, at, children }) => (
  <Rw x={1180} y={y}><MarkIcon ok={ok} size={64} start={at} /><W size={60} color={ok ? C.ink : ERR} start={at}>{children}</W></Rw>
);
const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const six = wf(s, 1, 'six', 1);
  const at7 = [wf(s, 0, 'seven'), wf(s, 0, 'thousand'), wf(s, 0, 'forty'), wf(s, 0, 'forty') + 6];
  const at6 = [wf(s, 1, 'six'), wf(s, 1, 'one'), wf(s, 1, 'sixty'), wf(s, 1, 'sixty') + 6];
  return (
    <Bg>
      <QCard />
      <ChoiceRow cx={960} y={355} />
      <Vis b={ln(s, 1)}>
        {[7, 0, 4, 3].map((d, i) => <DT key={i} x={300 + 200 * i} y={650} t={d} color={C.ink} start={at7[i]} />)}
        <Verdict y={545} ok at={wf(s, 0, 'odd')}>odd</Verdict>
        <Verdict y={650} ok at={wf(s, 0, 'over')}>over 5000</Verdict>
        <Verdict y={755} ok at={wf(s, 0, 'different')}>all different</Verdict>
      </Vis>
      <Vis a={ln(s, 1)}>
        {[6, 1, 6, 3].map((d, i) => {
          const red = d === 6 && f >= six;
          return <DT key={i} x={300 + 200 * i} y={650} t={d} color={red ? ERR : C.ink} border={red ? ERR : undefined} start={at6[i]} />;
        })}
        <Verdict y={650} ok={false} at={wf(s, 1, 'out')}>out: 6 twice</Verdict>
      </Vis>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={150} w={1240} start={-99} style={{ padding: '24px 36px', textAlign: 'center', fontSize: 56, fontWeight: 600, lineHeight: 1.3 }}>
      <Prompt br3 />
    </Card>
    <ChoiceRow cx={720} y={465} />
    <Slots y={710} cx={720} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </Bg>
);

// ---------- the board: four slots, options under each ----------
const SX = [330, 750, 1170, 1590];
const ROWY = (i: number) => 345 + 100 * i;

const SlotsBoard: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const glow = f >= wf(s, 0, 'pickiest') && f < ln(s, 1);
  const firstAt = ['five', 'six', 'seven', 'eight', 'nine'].map((w) => wf(s, 1, w));
  const lastAt = ['one', 'three', 'five', 'seven', 'nine'].map((w) => wf(s, 3, w));
  const both = [{ d: 5, at: wf(s, 4, 'five') }, { d: 7, at: wf(s, 4, 'seven') }, { d: 9, at: wf(s, 4, 'nine') }];
  const amber = (d: number, base: string) => { const b = both.find((x) => x.d === d); return b && f >= b.at ? AMB : base; };
  const split = wf(s, 5, 'two cases');
  return (
    <Bg>
      <Vis b={split}>
        {SX.map((x, i) => {
          const edge = i === 0 || i === 3;
          const col = i === 0 ? BLUE : i === 3 ? TEAL : '#c4cad6';
          return <DT key={i} x={x} y={205} w={140} h={140} size={54} t={i === 0 ? '1st' : i === 3 ? 'last' : ''} color={col} dashed border={col} glow={edge && glow ? VIO : undefined} start={wf(s, 0, 'four') + 5 * i} />;
        })}
        <Vis b={ln(s, 1)}>
          <Tag x={SX[0]} y={310} c start={wf(s, 0, 'pickiest')} size={56}>picky!</Tag>
          <Tag x={SX[3]} y={310} c start={wf(s, 0, 'pickiest')} size={56}>picky!</Tag>
        </Vis>
        {FIRST.map((d, i) => <DT key={d} x={SX[0]} y={ROWY(i)} w={120} h={92} size={64} t={d} color={amber(d, BLUE)} start={firstAt[i]} />)}
        {LAST.map((d, i) => <DT key={d} x={SX[3]} y={ROWY(i)} w={120} h={92} size={64} t={d} color={amber(d, TEAL)} start={lastAt[i]} />)}
        <Vis a={ln(s, 2)} b={ln(s, 3)}>
          <Rw x={600} y={450}>
            <W size={88} weight={900} start={wf(s, 2, 'five thousand')}>5000</W>
            <W size={60} color={ERR} start={wf(s, 2, 'even')}>even</W>
          </Rw>
          <Rw x={600} y={610}>
            <W size={88} weight={900} start={wf(s, 2, 'odd')}>5001</W>
            <W size={60} color={OK} start={wf(s, 2, 'bigger')}>odd, and bigger</W>
          </Rw>
        </Vis>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {both.map(({ d, at }) => {
            const y1 = ROWY(FIRST.indexOf(d)), y2 = ROWY(LAST.indexOf(d));
            return <line key={d} x1={400} y1={y1} x2={400 + 1120 * ease(f, at, 14)} y2={y1 + (y2 - y1) * ease(f, at, 14)} stroke={AMB} strokeWidth={8} strokeLinecap="round" opacity={f >= at ? 1 : 0} />;
          })}
        </svg>
        <Tag x={960} y={283} c start={wf(s, 4, 'the count')} color={AMB} size={56}>the count changes!</Tag>
      </Vis>
      <Vis a={split}>
        {[{ x: 80, t: 'Case 1', n: 'odd first digit', d: [5, 7, 9], at: wf(s, 5, 'odd') }, { x: 990, t: 'Case 2', n: 'even first digit', d: [6, 8], at: wf(s, 5, 'even') }].map((p) => (
          <div key={p.t}>
            <Card x={p.x} y={240} w={850} start={split} style={{ height: 440 }}>{null}</Card>
            <Rw x={p.x + 425} y={320} c><W size={64} color={VIO} start={split}>{p.t}</W></Rw>
            <Rw x={p.x + 425} y={420} c><W size={60} start={p.at}>{p.n}</W></Rw>
            <Strip d={p.d} cx={p.x + 425} y={560} w={110} gap={140} start={p.at} color={() => BLUE} />
          </div>
        ))}
      </Vis>
    </Bg>
  );
};

/** Header, the four slots, and the count discs with × between them. */
const CaseBoard: React.FC<{ title: string; d: ({ t: number; at: number } | undefined)[]; n: { n: number; at: number }[] }> = ({ title, d, n }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Rw x={960} y={165} c><W size={60} color={VIO} start={0}>{title}</W></Rw>
      {SX.map((x, i) => {
        const s = i === 0 ? d[0] : i === 3 ? d[1] : undefined;
        const col = i === 0 ? BLUE : i === 3 ? TEAL : '#c4cad6';
        const on = s && f >= s.at;
        return <DT key={i} x={x} y={300} w={140} h={150} size={on ? 96 : 54} t={on ? s.t : ['1st', '', '', 'last'][i]} color={col} dashed={!on} border={col} />;
      })}
      {n.map((c, i) => <Cnt key={i} x={SX[i]} y={600} n={c.n} at={c.at} />)}
    </>
  );
};
const Steps: React.FC<{ y: number; e: { l: string; r: number; a: number; b: number; end?: boolean }[] }> = ({ y, e }) => (
  <Rw x={960} y={y} c gap={90}>
    {e.map((p) => (
      <span key={p.l} style={{ display: 'inline-flex', gap: 18, alignItems: 'center' }}>
        <X tex={p.l} size={68} start={p.a} />
        <X tex={`= ${p.end ? vi(p.r) : p.r}`} size={68} start={p.b} />
      </span>
    ))}
  </Rw>
);

const CaseOdd: SceneComponent = ({ scene: s }) => {
  const leaves = wf(s, 0, 'that leaves');
  const used = wf(s, 2, 'two are');
  return (
    <Bg>
      <CaseBoard title="Case 1: odd first digit" d={[{ t: 7, at: leaves }, { t: 3, at: used }]}
        n={[{ n: 3, at: wf(s, 0, 'three options') }, { n: 8, at: wf(s, 1, 'eight') }, { n: 7, at: wf(s, 1, 'seven') }, { n: 4, at: wf(s, 0, 'four') }]} />
      <Strip d={[5, 7, 9]} cx={SX[0]} y={460} start={[wf(s, 0, 'five'), wf(s, 0, 'seven'), wf(s, 0, 'nine')]} color={() => AMB} ring={7} ringAt={leaves} />
      <Strip d={LAST} cx={SX[3]} y={460} start={leaves} color={(d) => (shared(d) ? AMB : TEAL)} strike={{ 7: leaves + 8 }} ring={3} ringAt={used} />
      <Strip d={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]} cx={960} y={460} w={70} gap={77} start={Array.from({ length: 10 }, (_, i) => wf(s, 2, 'zero') + 2 * i)} strike={{ 7: used, 3: used + 8 }} />
      <Rw x={SX[2]} y={682} c><W size={48} color={VIO} start={wf(s, 1, 'seven')}>one fewer</W></Rw>
      <Steps y={760} e={[
        { l: '3 \\times 4', r: 12, a: wf(s, 3, 'three'), b: wf(s, 3, 'twelve') },
        { l: '12 \\times 8', r: 96, a: wf(s, 3, 'times eight'), b: wf(s, 3, 'ninety') },
        { l: '96 \\times 7', r: 672, a: wf(s, 3, 'times seven'), b: wf(s, 3, 'six', 1), end: true },
      ]} />
    </Bg>
  );
};

const CaseEven: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const all = wf(s, 0, 'all five');
  const L2 = ln(s, 2);
  const ans = wf(s, 3, 'one');
  const mv = 130 * (1 - ease(f, wf(s, 2, 'add'), 20));
  return (
    <Bg>
      <Vis b={L2}>
        <CaseBoard title="Case 2: even first digit" d={[{ t: 6, at: all }]}
          n={[{ n: 2, at: wf(s, 0, 'two options') }, { n: 8, at: wf(s, 1, 'eight') }, { n: 7, at: wf(s, 1, 'seven') }, { n: 5, at: wf(s, 0, 'five') }]} />
        <Strip d={[6, 8]} cx={SX[0]} y={460} start={[wf(s, 0, 'six'), wf(s, 0, 'eight')]} color={() => BLUE} ring={6} ringAt={all} />
        <Strip d={LAST} cx={SX[3]} y={460} start={all} color={() => TEAL} />
        <Steps y={760} e={[
          { l: '2 \\times 5', r: 10, a: wf(s, 1, 'two'), b: wf(s, 1, 'ten') },
          { l: '10 \\times 8', r: 80, a: wf(s, 1, 'times eight'), b: wf(s, 1, 'eighty') },
          { l: '80 \\times 7', r: 560, a: wf(s, 1, 'times seven'), b: wf(s, 1, 'five', 1), end: true },
        ]} />
      </Vis>
      <Vis a={L2 + 6}>
        {[{ x: 620 - mv, t: 'Case 1: odd first', n: 672 }, { x: 1300 + mv, t: 'Case 2: even first', n: 560 }].map((p) => (
          <div key={p.n}>
            <Card x={p.x - 270} y={160} w={540} start={-99} style={{ height: 250 }}>{null}</Card>
            <Rw x={p.x} y={225} c><W size={54}>{p.t}</W></Rw>
            <Rw x={p.x} y={330} c><W size={110} weight={900} color={VIO}>{p.n}</W></Rw>
          </div>
        ))}
        <Rw x={960} y={285} c><W size={110} weight={900} start={wf(s, 2, 'plus')}>+</W></Rw>
        <Rw x={960} y={540} c><X tex={`= ${tc(OK, 1232)}`} size={140} start={ans} /></Rw>
        <ChoiceRow cx={960} y={680} size={60} starts={ln(s, 3)} lit={2} litAt={wf(s, 3, 'choice')} />
      </Vis>
      {f >= ans && <Confetti x={960} y={540} start={ans} seed={12} />}
      <Chime at={le(s, 3)} />
    </Bg>
  );
};

// ---------- solution 2: the grid ----------
const GridHeads: React.FC<{ x: number; y: number; cell: number; n?: number; r?: number; c?: number }> = ({ x, y, cell, n = 5, r = -99, c = -99 }) => (
  <>
    <Rw x={x + 2.5 * cell} y={y - 108} c><W size={50} color={TEAL} start={c}>last digit</W></Rw>
    <Rw x={x - 170} y={y + (n / 2) * cell} c><Fx start={r} style={{ fontSize: 50, fontWeight: 800, color: BLUE, textAlign: 'center', lineHeight: 1.15 }}>first<br />digit</Fx></Rw>
  </>
);

const GridScene: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const m = ease(f, wf(s, 0, 'first'), 26);
  const rowsAt = wf(s, 1, 'five rows'), colsAt = wf(s, 1, 'five columns');
  const cr: Record<number, number> = { 5: wf(s, 2, 'five'), 7: wf(s, 2, 'seven'), 9: wf(s, 2, 'nine') };
  const good = wf(s, 3, 'twenty two');
  const L4 = ln(s, 4), L5 = ln(s, 5);
  const G = { x: 320, y: 290, cell: 110 };
  const RX = 1400;
  return (
    <Bg>
      <Vis b={ln(s, 1)}>
        {[0, 1, 2, 3].map((i) => {
          const edge = i === 0 || i === 3;
          const x0 = 660 + 200 * i;
          const x = i === 0 ? x0 + 210 * m : i === 3 ? x0 - 210 * m : x0;
          const col = i === 0 ? BLUE : i === 3 ? TEAL : '#c4cad6';
          return <DT key={i} x={x} y={270 + (edge ? 260 * m : 0)} t={edge ? (i === 0 ? '1st' : 'last') : ''} size={56} dashed border={col} color={col} />;
        })}
        <Tag x={960} y={660} c start={wf(s, 0, 'pair')} size={60}>a pair</Tag>
      </Vis>
      <Vis a={ln(s, 1)}>
        <GridHeads {...G} r={rowsAt} c={colsAt} />
        <Grid {...G} rows={FIRST} cols={LAST} rowsAt={rowsAt} colsAt={colsAt} cross={(r, c) => (r === c ? cr[r] : undefined)} fill={(r, c) => (r !== c && f >= good ? SOFT : undefined)} ring={{ r: 7, c: 3, at: L4, end: L5 }} />
      </Vis>
      <Vis a={ln(s, 1)} b={L5}>
        <Rw x={RX} y={220} c>
          <X tex="5 \times 5" size={76} start={colsAt + 20} />
          <X tex="= 25" size={76} start={wf(s, 1, 'twenty five')} />
          <W size={60} start={wf(s, 1, 'pairs')}>pairs</W>
        </Rw>
        <Rw x={RX} y={350} c>
          <X tex="25 - 3" size={76} start={ln(s, 3)} />
          <X tex={`= ${vi(22)}`} size={76} start={good} />
          <W size={60} start={wf(s, 3, 'good')}>good pairs</W>
        </Rw>
        <Vis a={L4}>
          {[0, 1, 2, 3].map((i) => <DT key={i} x={RX + (i - 1.5) * 170} y={530} w={130} h={150} size={88} t={i === 0 ? 7 : i === 3 ? 3 : ''} color={i === 0 ? BLUE : TEAL} dashed={i === 1 || i === 2} />)}
          <Cnt x={RX - 85} y={530} n={8} at={wf(s, 4, 'eight')} />
          <Cnt x={RX + 85} y={530} n={7} at={wf(s, 4, 'seven')} />
          <Rw x={RX} y={710} c>
            <X tex="8 \times 7" size={76} start={wf(s, 4, 'times')} />
            <X tex={`= ${vi(56)}`} size={76} start={wf(s, 4, 'fifty')} />
            <W size={60} start={wf(s, 4, 'ways')}>ways</W>
          </Rw>
        </Vis>
      </Vis>
      <Vis a={L5}>
        <Rw x={RX} y={200} c><W size={60} color={VIO}>22 pairs × 56 ways</W></Rw>
        <Rw x={RX} y={320} c>
          <X tex="22 \times 50" size={76} start={L5} />
          <X tex="= 1100" size={76} start={wf(s, 5, 'one')} />
        </Rw>
        <Rw x={RX} y={430} c>
          <X tex="22 \times 6" size={76} start={wf(s, 5, 'twenty two', 1)} />
          <X tex="= 132" size={76} start={wf(s, 5, 'one', 2)} />
        </Rw>
        <Rw x={RX} y={555} c>
          <X tex="1100 + 132" size={76} start={ln(s, 6)} />
          <X tex={`= ${tc(OK, 1232)}`} size={84} start={wf(s, 6, 'one')} />
          <MarkIcon ok size={64} start={wf(s, 6, 'again')} />
        </Rw>
        <Chime at={le(s, 6)} />
        <Card x={980} y={645} w={840} start={ln(s, 7)} color={VIO} style={{ textAlign: 'center', fontSize: 52, fontWeight: 800, lineHeight: 1.25, padding: '16px 24px' }}>
          Pick it when<br /><span style={{ color: VIO }}>only a few pairs clash</span>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = s.lines.map((l) => l.from);
  const G = { x: 330, y: 395, cell: 87 };
  const RX = 1340;
  const free = wf(s, 1, 'all five');
  const four = wf(s, 0, 'four');
  const all25 = wf(s, 2, 'all');
  const five2 = wf(s, 3, 'two fives');
  const gone: Record<number, number> = { 5: wf(s, 4, 'crossed'), 7: wf(s, 5, 'seven'), 9: wf(s, 5, 'nine') };
  // the wrong count of choice A: one ending taken away in every row, also after 6 and 8
  const missing = (r: number) => (shared(r) ? r : r === 6 ? 5 : 7);
  const x = (n: number) => 380 + ((n - 1176) / 56) * 1160;
  const lineAt = L[7];
  return (
    <Bg>
      <ChoiceRow cx={960} y={150} bad={[{ i: 0, at: 0 }, { i: 4, at: wf(s, 2, 'choice') }, { i: 3, at: wf(s, 4, 'choice') }, { i: 1, at: wf(s, 6, 'choice') }]} />
      <Vis b={L[6]}><GridHeads {...G} /></Vis>
      <Vis b={L[2]}>
        <Grid {...G} rows={FIRST} cols={LAST} cross={(r, c) => (c === missing(r) && (shared(r) || f < free) ? four + 4 * (r - 5) : undefined)}
          fill={(r) => (f >= free && !shared(r) ? 'rgba(33,196,93,0.35)' : f >= four ? SOFT : undefined)} />
        <Rw x={RX} y={400} c><W size={60} color={ERR} start={four}>4 endings every time</W></Rw>
        <Rw x={RX} y={520} c><X tex="5 \times 4 \times 56 = 1120" size={76} start={wf(s, 0, 'every')} /></Rw>
        <Rw x={RX} y={700} c><W size={60} color={OK} start={free}>after 6 or 8: all 5 are free</W></Rw>
      </Vis>
      <Vis a={L[2]} b={L[4]}>
        <Grid {...G} rows={FIRST} cols={LAST} fill={(r, c) => (f >= five2 && r === 5 && c === 5 ? '#f9a8a8' : f >= all25 ? SOFT : undefined)} />
        <Rw x={RX} y={350} c><W size={60} color={ERR} start={wf(s, 2, 'five')}>5 endings every time</W></Rw>
        <Rw x={RX} y={460} c>
          <X tex="25 \times 56" size={76} start={wf(s, 2, 'twenty five')} />
          <X tex="= 1400" size={76} start={wf(s, 2, 'fifty six') + 8} />
        </Rw>
        {[5, 1, 2, 5].map((d, i) => {
          const red = d === 5 && f >= five2;
          return <DT key={i} x={RX + (i - 1.5) * 160} y={620} w={130} h={150} size={92} t={d} color={red ? ERR : C.ink} border={red ? ERR : undefined} start={wf(s, 3, 'five thousand') + 5 * i} />;
        })}
        <Rw x={RX} y={760} c><MarkIcon ok={false} size={58} start={five2} /><W size={56} color={ERR} start={five2}>two 5s</W></Rw>
      </Vis>
      <Vis a={L[4]} b={L[6]}>
        <Grid {...G} rows={FIRST} cols={LAST} cross={(r, c) => (r === c ? gone[r] : undefined)} fill={(r, c) => (r !== c || f < gone[r] ? SOFT : undefined)} />
        <Rw x={RX} y={380} c><W size={60} color={ERR} start={wf(s, 4, 'just one')}>only 1 pair crossed out</W></Rw>
        <Rw x={RX} y={510} c>
          <X tex="24 \times 56" size={76} start={L[5]} />
          <X tex="= 1344" size={76} start={wf(s, 5, 'fifty six') + 8} />
        </Rw>
        <Rw x={RX} y={690} c><W size={60} color={OK} start={wf(s, 5, 'three')}>3 pairs must go: 5, 7, 9</W></Rw>
      </Vis>
      <Vis a={L[6]}>
        <Rw x={960} y={330} c><W size={60} start={wf(s, 6, 'each')}>each pair gives 56 numbers</W></Rw>
        <Rw x={960} y={430} c><W size={64} color={VIO} start={wf(s, 6, 'total')}>total = 56 × number of pairs</W></Rw>
        <Vis a={lineAt}>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={240} x2={1680} y1={680} y2={680} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            {[1176, 1200, 1232].map((n) => <line key={n} x1={x(n)} x2={x(n)} y1={656} y2={704} stroke={n === 1200 ? ERR : VIO} strokeWidth={10} strokeLinecap="round" opacity={ease(f, n === 1176 ? wf(s, 7, 'one thousand') : n === 1200 ? wf(s, 7, 'past') : wf(s, 7, 'jumps') + 14, 8)} />)}
            <path d={`M ${x(1176) + 10} 645 Q ${(x(1176) + x(1232)) / 2} 480 ${x(1232) - 10} 645`} pathLength={1} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, wf(s, 7, 'jumps'), 20)} opacity={f >= wf(s, 7, 'jumps') ? 1 : 0} />
          </svg>
          <Rw x={x(1204)} y={515} c><W size={52} color={VIO} start={wf(s, 7, 'one more')}>+1 pair</W></Rw>
          <Rw x={x(1176) - 125} y={615} c><W size={52} color={VIO} start={lineAt}>21 pairs</W></Rw>
          <Rw x={x(1232) + 125} y={615} c><W size={52} color={VIO} start={wf(s, 7, 'jumps') + 14}>22 pairs</W></Rw>
          <Rw x={x(1176)} y={755} c><W size={64} weight={900} start={wf(s, 7, 'one thousand')}>1176</W></Rw>
          <Rw x={x(1200)} y={755} c gap={14}><MarkIcon ok={false} size={54} start={wf(s, 7, 'past')} /><W size={64} weight={900} color={ERR} start={wf(s, 7, 'past')}>1200</W></Rw>
          <Rw x={x(1232)} y={755} c><W size={64} weight={900} start={wf(s, 7, 'jumps') + 14}>1232</W></Rw>
        </Vis>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x?: number; w?: number; br3?: boolean }> = ({ x = 120, w = 1680, br3 }) => (
  <Card x={x} y={160} w={w} start={-99} style={{ textAlign: 'center', fontSize: 58, fontWeight: 700, lineHeight: 1.35, padding: '26px 40px' }}>
    How many odd <span style={{ color: VIO }}>three-digit</span> numbers{br3 ? <br /> : ' '}
    <span style={{ color: VIO }}>greater than 600</span>{br3 ? ' have' : <br />}
    {br3 ? <br /> : 'have '}
    <span style={{ color: VIO }}>three different digits</span>?
  </Card>
);
const THREE = ['?', '?', '?'];
const Variant: SceneComponent = ({ scene: s }) => (
  <Bg>
    <VCard />
    <Slots y={530} d={THREE} gap={420} />
    <Tag x={1380} y={700} c start={wf(s, 0, 'odd')} size={56}>odd</Tag>
    <Tag x={540} y={700} c start={wf(s, 0, 'greater')} size={56}>over 600</Tag>
    <Tag x={960} y={700} c start={wf(s, 0, 'three', 1)} size={56}>3 different digits</Tag>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard x={100} w={1240} br3 />
    <Slots y={630} cx={720} d={THREE} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </Bg>
);

const VFIRST = [6, 7, 8, 9];
const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L1 = ln(s, 1);
  const G = { x: 320, y: 300, cell: 120 };
  const RX = 1410;
  const cr: Record<number, number> = { 7: wf(s, 1, 'seven'), 9: wf(s, 1, 'nine') };
  const left = wf(s, 1, 'eighteen');
  const ans = wf(s, 3, 'one');
  return (
    <Bg>
      <Vis b={L1}>
        {[500, 960, 1420].map((x, i) => <DT key={x} x={x} y={300} t={['1st', '', 'last'][i]} size={56} dashed border={[BLUE, '#c4cad6', TEAL][i]} color={[BLUE, GREY, TEAL][i]} />)}
        <Strip d={VFIRST} cx={500} y={520} w={96} gap={108} start={['six', 'seven', 'eight', 'nine'].map((w) => wf(s, 0, w))} color={() => BLUE} />
        <Strip d={LAST} cx={1420} y={520} w={96} gap={108} start={LAST.map((_, i) => wf(s, 0, 'five') + 5 * i)} color={() => TEAL} />
      </Vis>
      <Vis a={L1}>
        <GridHeads {...G} n={4} />
        <Grid {...G} rows={VFIRST} cols={LAST} cross={(r, c) => (r === c ? cr[r] : undefined)} fill={(r, c) => (r !== c && f >= left ? SOFT : undefined)} />
        <Rw x={RX} y={240} c>
          <X tex="4 \times 5" size={76} start={L1} />
          <X tex="= 20" size={76} start={wf(s, 1, 'twenty')} />
          <W size={60} start={wf(s, 1, 'pairs')}>pairs</W>
        </Rw>
        <Rw x={RX} y={360} c>
          <X tex="20 - 2" size={76} start={wf(s, 1, 'cross')} />
          <X tex={`= ${vi(18)}`} size={76} start={left} />
          <W size={60} start={left}>pairs left</W>
        </Rw>
        <Rw x={RX} y={500} c><W size={60} start={wf(s, 2, 'eight')}>middle digit: <span style={{ color: VIO }}>8</span> choices</W></Rw>
        <Rw x={RX} y={670} c>
          <X tex="18 \times 8" size={88} start={wf(s, 2, 'eighteen')} />
          <X tex={`= ${tc(OK, 144)}`} size={110} start={ans} />
        </Rw>
      </Vis>
      {f >= ans && <Confetti x={RX + 130} y={670} start={ans} seed={5} />}
      <Chime at={le(s, 3)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const share = wf(s, 0, 'share');
  const cases = wf(s, 1, 'split'), pairs = wf(s, 1, 'count'), mult = wf(s, 1, 'multiply');
  return (
    <Bg>
      {[0, 1, 2, 3].map((i) => {
        const edge = i === 0 || i === 3;
        const col = i === 0 ? BLUE : i === 3 ? TEAL : '#c4cad6';
        return <DT key={i} x={480 + 320 * i} y={345} w={140} h={150} size={54} t={['1st', '', '', 'last'][i]} dashed border={edge && f >= share ? AMB : col} color={edge && f >= share ? AMB : col} />;
      })}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 480 240 Q 960 100 1440 240" pathLength={1} fill="none" stroke={AMB} strokeWidth={9} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, share, 24)} opacity={f >= share ? 1 : 0} />
      </svg>
      <Rw x={960} y={216} c><W size={54} color={AMB} start={share + 10}>share digits</W></Rw>
      <Card x={200} y={450} w={740} start={cases} style={{ height: 260 }}>{null}</Card>
      <Rw x={570} y={496} c><W size={58} start={cases}>split into cases</W></Rw>
      <Rw x={570} y={620} c gap={40}>
        <Fx start={cases + 6} style={{ border: `5px solid ${BLUE}`, borderRadius: 20, padding: '6px 34px', fontSize: 54, fontWeight: 800, color: BLUE }}>odd</Fx>
        <Fx start={cases + 12} style={{ border: `5px solid ${BLUE}`, borderRadius: 20, padding: '6px 34px', fontSize: 54, fontWeight: 800, color: BLUE }}>even</Fx>
      </Rw>
      <Card x={980} y={450} w={740} start={pairs} style={{ height: 260 }}>{null}</Card>
      <Rw x={1350} y={496} c><W size={58} start={pairs}>count good pairs</W></Rw>
      <Vis a={pairs}><Grid x={1275} y={550} cell={30} rows={FIRST} cols={LAST} heads={false} cross={(r, c) => (r === c ? pairs : undefined)} fill={() => SOFT} /></Vis>
      <Tag x={960} y={730} c start={mult} size={58}>then × the middle choices</Tag>
      <SignOff start={wf(s, 2, 'and')} text="See you at the next one!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  slots: SlotsBoard,
  'case-odd': CaseOdd,
  'case-even': CaseEven,
  grid: GridScene,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Fill</span>, <span key="b">These</span>, <span key="c" style={{ color: C.red }}>Slots!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 480 }}>
      <Slots y={170} cx={330} gap={168} />
      <div style={{ position: 'absolute', left: 330, top: 320, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '0 54px', fontSize: 92, fontWeight: 900, lineHeight: '124px', whiteSpace: 'nowrap' }}>&gt; 5000</div>
    </div>
  </ThumbFrame>
);
