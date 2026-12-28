import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, Ans, BLU, Built, Cell, CheckBadge, Chime, Chip, Coin, SLUG, Tag, TICK, Txt, VIO, cue, lineEnd, tA, tB, tG, tK } from './kit';
import { Count } from './cnt';
import { Columns, Last } from './tab';

export { SLUG };

const INF = 1e9;
const RED = C.red;

// ---------- the question card and the five choices ----------
/** Highlight that never changes the text weight, so the card doesn't re-wrap when a phrase is marked. */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 170, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Hl on={on}>{c}</Hl>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two coin sizes <Tex tex="a < b" size={sz} /> have <Tex tex="a + b = 24" size={sz} /> and {mk(m1, 'no common factor greater than 1')}. {mk(m2, 'Exactly 60 positive amounts')} cannot be made with them. What is the {mk(m3, 'largest amount')} that cannot be made?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['59', '107', '119', '120', '143'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? C.green : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? C.green : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A coin that shows "?" until `sw`, then its letter / value. */
const CoinL: React.FC<{ x: number; y: number; r: number; color: string; q?: number; label: string; sw: number; start?: number; out?: number }> = ({ x, y, r, color, q = 0, label, sw, start = 0, out }) => {
  const f = useCurrentFrame();
  return <Coin x={x} y={y} r={r} color={color} label={f >= sw ? label : '?'} size={Math.max(48, r)} start={start + q} out={out} />;
};

const Fade: React.FC<{ out: number; children: React.ReactNode }> = ({ out, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, out, 8) }}>{children}</div>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Coin x={640} y={400} r={120} color={BLU} label="?" size={120} start={4} />
    <Coin x={1000} y={400} r={120} color={VIO} label="?" size={120} start={10} />
    <Chip x={820} y={565} anchor="c" start={cue(scene, 0, 'sixty')} color={AMB} size={64}>60 amounts they can't make</Chip>
    <Chip x={820} y={695} anchor="c" start={cue(scene, 0, 'biggest')} color={VIO} size={64}>largest = ?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['fifty nine', 'one hundred seven', 'one hundred nineteen', 'one hundred twenty', 'one hundred forty three'].map((p) => cue(scene, 4, p));
  const tA1 = cue(scene, 1, 'smaller');
  const tB1 = cue(scene, 1, 'larger');
  return (
    <>
      <QCard y={150} w={1800} sz={48} m1={cue(scene, 2, 'share no factor')} m2={cue(scene, 2, 'exactly')} m3={cue(scene, 3, 'largest amount')} />
      <CoinL x={125} y={474} r={64} color={BLU} label="a" sw={tA1} start={0} />
      <CoinL x={280} y={474} r={64} color={VIO} label="b" sw={tB1} start={4} />
      <Chip x={390} y={434} start={cue(scene, 1, 'add up')} color={C.violet}>a + b = 24</Chip>
      <Chip x={730} y={434} start={cue(scene, 1, 'smaller')} color={BLU}>a &lt; b</Chip>
      <Chip x={60} y={562} start={cue(scene, 2, 'share no factor')} color={C.green}>no common factor &gt; 1</Chip>
      <Chip x={705} y={562} start={cue(scene, 2, 'exactly')} color={AMB}>exactly 60 amounts</Chip>
      <Chip x={950} y={434} start={cue(scene, 3, 'largest amount')} color={VIO}>largest = ?</Chip>
      <ChoiceRow x={60} y={690} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard y={140} w={1800} sz={48} />
    <ChoiceRow x={60} y={400} size={48} />
    <Coin x={150} y={600} r={60} color={BLU} label="a" size={64} start={0} />
    <Coin x={310} y={600} r={60} color={VIO} label="b" size={64} start={0} />
    <Chip x={430} y={565} start={cue(scene, 0, 'as many')} color={C.violet}>any number of each</Chip>
    <Chip x={1025} y={565} start={cue(scene, 0, 'even none')} color={C.green}>0 is OK</Chip>
    <Chip x={60} y={690} start={cue(scene, 1, 'a gap')} color={AMB}>✗ gap = can't be made</Chip>
    <Chip x={725} y={690} start={cue(scene, 1, 'sixty gaps')} color={AMB}>60 gaps</Chip>
    <Chip x={1022} y={690} start={cue(scene, 1, 'the last one')} color={VIO}>last one = ?</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1290} sz={48} />
    <ChoiceRow x={60} y={600} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: finding the coins ----------
const Boxes: React.FC<{ y: number; sum: string; prod: string; ts: number; tp: number; sumRow: string; prodRow: string; tr: number; w?: number }> = ({ y, sum, prod, ts, tp, sumRow, prodRow, tr, w = 500 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: y, width: w, height: 160, borderRadius: 26, border: `5px solid ${C.line}`, background: C.card, opacity: ease(f, ts, 10) }} />
      <div style={{ position: 'absolute', left: 120 + w + 60, top: y, width: w + 40, height: 160, borderRadius: 26, border: `5px solid ${C.line}`, background: C.card, opacity: ease(f, tp, 10) }} />
      <Txt x={150} y={y + 8} start={ts} color={C.muted}>sum <b style={{ color: C.ink }}>{sum}</b></Txt>
      <Txt x={120 + w + 90} y={y + 8} start={tp} color={C.muted}>product <b style={{ color: C.ink }}>{prod}</b></Txt>
      <Built x={150} y={y + 72} anchor="l" size={56} parts={[sumRow]} starts={[tr]} />
      <Built x={120 + w + 90} y={y + 72} anchor="l" size={56} parts={[prodRow]} starts={[tr + 14]} />
      <CheckBadge x={120 + w - 30} y={y + 120} start={tr + 20} />
      <CheckBadge x={120 + 2 * w + 60} y={y + 120} start={tr + 34} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean } = {}) => cue(scene, i, p, o);
  const hit = t(5, 'one hundred nineteen');
  const a1 = `(${tA('a')}-1)`;
  const b1 = `(${tB('b')}-1)`;
  const f = useCurrentFrame();
  const tTen = t(3, 'ten and twelve');
  return (
    <>
      <Chip x={1250} y={125} start={0} color={C.violet} size={56}>a + b = 24</Chip>
      <Coin x={1350} y={330} r={64} color={BLU} label={f >= t(4, 'is eleven') ? '11' : 'a'} size={64} start={4} />
      <Coin x={1560} y={330} r={64} color={VIO} label={f >= t(4, 'is thirteen') ? '13' : 'b'} size={64} start={8} />
      <Tag x={1250} y={430} start={t(4, 'they share')} color={C.green}>no common factor ✓</Tag>
      <Built x={120} y={128} anchor="l" size={56} parts={[`\\dfrac{${a1}${b1}}{2}`, `= ${tG('60')}`]} starts={[t(0, 'a minus one'), t(0, 'sixty', { last: true }) - 6]} />
      <Built x={120} y={278} anchor="l" size={56} parts={[`${a1}${b1}`, `= 120`]} starts={[t(1, 'a minus one'), t(1, 'one hundred twenty') - 6]} />
      <Built x={120} y={355} anchor="l" size={56} parts={[`${a1} + ${b1}`, `= 24 - 2`, `= 22`]} starts={[t(2, 'a minus one'), t(2, 'twenty four'), t(2, 'twenty two', { last: true })]} />
      <Boxes y={450} sum="22" prod="120" ts={t(3, 'two numbers')} tp={t(3, 'multiply')} sumRow={`10 + 12 = 22`} prodRow={`10 \\times 12 = 120`} tr={tTen} />
      <Built x={120} y={630} anchor="l" size={56} parts={[`${tA('11')}\\cdot${tB('13')} - ${tA('11')} - ${tB('13')}`, `= 143 - 11 - 13`, `= ${tG('119')}`]} starts={[t(5, 'eleven times'), t(5, 'one hundred forty three', { end: true }) - 6, hit - 10]} />
      <Ans x={1520} y={560} start={hit} chime={t(5, 'one hundred nineteen', { end: true })} size={112}>119</Ans>
      <ChoiceRow x={60} y={738} size={48} greenAt={t(6, 'choice c')} />
      <Confetti x={1520} y={640} start={t(6, 'choice c')} seed={11} />
    </>
  );
};

// ---------- solution 2: skip the coins ----------
const BX = 260;
const BW = 1400;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean } = {}) => cue(scene, i, p, o);
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const slide = ease(f, t(0, 'never'), 20);
  const cx = (a: number, b: number) => a + (b - a) * slide;
  const made = (j: number, top: boolean) => ((j === 0) === top ? -100 : undefined); // 0 is made, 1-3 are gaps (both coins are bigger), so L is a gap and L-1..L-3 are made
  const gap = (j: number, top: boolean) => ((j === 0) === top ? undefined : -100);
  return (
    <>
      <Coin x={cx(840, 150)} y={cx(450, 215)} r={60} color={BLU} label="a" size={64} start={0} />
      <Coin x={cx(1080, 320)} y={cx(450, 215)} r={60} color={VIO} label="b" size={64} start={4} />
      {/* L1: a short strip of pairs */}
      <Fade out={L[2]}>
        {[0, 1, 2, 3].map((j) => (
          <div key={j}>
            <Cell x={560 + 170 * j} y={135} w={150} h={76} n={j} show={L[1] + j * 5} g={made(j, true)} a={gap(j, true)} />
            <Cell x={560 + 170 * j} y={220} w={150} h={76} n={j === 0 ? 'L' : `L−${j}`} show={L[1] + j * 5} g={made(j, false)} a={gap(j, false)} />
          </div>
        ))}
        <Chip x={560} y={315} start={L[1] + 20} color={C.green} size={48}>no common factor bigger than 1</Chip>
        <Txt x={1260} y={228} start={L[1] + 10} color={C.muted}>L = last gap</Txt>
      </Fade>
      {/* L2-L4: the bar from 0 to the last gap */}
      <Fade out={L[5]}>
        <div style={{ position: 'absolute', left: BX, top: 380, width: BW / 2, height: 100, boxSizing: 'border-box', borderRadius: '20px 0 0 20px', background: 'rgba(245,159,10,0.2)', border: `5px solid ${AMB}`, opacity: ease(f, L[2], 10), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>
          {f >= t(2, 'half') ? '✗ gaps' : ''}
        </div>
        <div style={{ position: 'absolute', left: BX + BW / 2, top: 380, width: BW / 2, height: 100, boxSizing: 'border-box', borderRadius: '0 20px 20px 0', background: C.primarySoft, border: `5px solid ${C.primary}`, opacity: ease(f, L[2], 10), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>
          {f >= t(2, 'half') ? 'can be made' : ''}
        </div>
        <Fade out={t(4, 'start counting')}>
          <Txt x={BX} y={495} anchor="c" start={L[2]}>0</Txt>
          <Txt x={BX + BW} y={495} anchor="c" start={L[2]}>last gap</Txt>
        </Fade>
        <Fade out={L[4]}>
          <Txt x={960} y={548} anchor="c" start={t(2, 'exactly')} color={C.muted}>not a map of where the gaps are</Txt>
          <Txt x={BX + BW / 4} y={288} anchor="c" start={t(3, 'sixty gaps')} color={AMB} size={72}>60</Txt>
          <Txt x={BX + (3 * BW) / 4} y={288} anchor="c" start={t(3, 'sixty amounts')} color={C.primary} size={72}>60</Txt>
          <Built x={640} y={618} size={64} parts={[`60 + 60`, `= 120`]} starts={[t(3, 'sixty amounts'), t(3, 'one hundred twenty')]} />
          <Tag x={940} y={625} start={t(3, 'one hundred twenty') + 12} color={C.violet} light>0 is one of the 120</Tag>
        </Fade>
        <Built x={960} y={500} size={56} parts={[`0,`, `1,`, `2,`, `\\ldots,`, `119`]} starts={[t(4, 'zero'), t(4, 'zero') + 14, t(4, 'zero') + 28, t(4, 'zero') + 42, t(4, 'one hundred nineteen')]} />
        <Built x={960} y={610} size={64} parts={[`120 - 1`, `= ${tG('119')}`]} starts={[t(4, 'start counting'), t(4, 'one hundred nineteen')]} />
      </Fade>
      {/* L5: the test pair */}
      <Tag x={120} y={320} start={L[5]} color={C.violet} light>test: 5 and 7</Tag>
      <Built x={960} y={350} size={72} parts={[`12 + 12`, `= 24`]} starts={[t(5, 'twelve gaps'), t(5, 'twenty four')]} />
      <Built x={960} y={465} size={72} parts={[`24 - 1`, `= 23`, tK('\\checkmark')]} starts={[t(5, 'and the last'), t(5, 'twenty three', { last: true }), t(5, 'it works')]} />
      <Chip x={960} y={605} anchor="c" start={t(6, 'when you know')} color={VIO} size={48}>know how many gaps, not the coins → use this</Chip>
      <ChoiceRow x={60} y={738} size={48} greenAt={t(4, 'choice c')} />
      <Chime at={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => cue(scene, i, p);
  const rowY = (i: number) => 150 + 125 * i;
  const chip = (i: number, grey: number | undefined, green?: boolean) => {
    const g = !green && grey !== undefined && f >= grey;
    return (
      <div style={{ position: 'absolute', left: 100, top: rowY(i), minWidth: 250, ...fadeUp(f, 0, 10), background: green ? C.green : g ? '#d9dce4' : C.card, color: green ? '#fff' : g ? C.muted : C.ink, borderRadius: 20, padding: '8px 26px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', textDecoration: g ? 'line-through' : undefined }}>
        <span style={{ opacity: 0.6, fontSize: 48, marginRight: 12 }}>{LET[i]}</span>
        {VAL[i]}
      </div>
    );
  };
  const t1 = scene.lines[1].from;
  return (
    <>
      {chip(0, t(0, 'fifty nine'))}
      <Built x={420} y={rowY(0) + 4} anchor="l" size={56} parts={[`60 - 1 = 59`]} starts={[t(0, 'forgot')]} out={t1} />
      <Tag x={800} y={rowY(0) + 8} start={t(0, 'forgot')} out={t1} color={RED}>forgot to double</Tag>
      <Built x={420} y={rowY(0) + 4} anchor="l" size={56} parts={[`2 \\cdot ${tB('13')} + 3 \\cdot ${tA('11')} = 26 + 33 = 59`]} starts={[t(1, 'two thirteens')]} />
      <Tag x={1330} y={rowY(0) + 8} start={t(1, 'two thirteens') + 60} color={C.green}>✓ can be made</Tag>
      {chip(1, t(1, 'one hundred seven'))}
      <Built x={420} y={rowY(1) + 4} anchor="l" size={56} parts={[`4 \\cdot ${tB('13')} + 5 \\cdot ${tA('11')} = 52 + 55 = 107`]} starts={[t(1, 'four thirteens')]} />
      <Tag x={1400} y={rowY(1) + 8} start={t(1, 'four thirteens') + 60} color={C.green}>✓ can be made</Tag>
      {chip(2, undefined, true)}
      {chip(3, t(2, 'one hundred twenty'))}
      <Tag x={420} y={rowY(3) + 8} start={t(2, 'forget')} color={RED}>forgot − 1</Tag>
      {chip(4, t(2, 'choice e'))}
      <Built x={420} y={rowY(4) + 4} anchor="l" size={56} parts={[`${tA('11')} \\times ${tB('13')} = 143`]} starts={[t(2, 'is just')]} />
      <Tag x={950} y={rowY(4) + 8} start={t(2, 'is just')} color={RED}>just a × b</Tag>
    </>
  );
};

// ---------- the variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Coin x={200} y={290} r={70} color={BLU} label="a" size={72} start={0} />
    <Coin x={400} y={290} r={70} color={VIO} label="b" size={72} start={4} />
    <Built x={560} y={255} anchor="l" size={72} parts={[`${tA('a')} + ${tB('b')} = 22`]} starts={[cue(scene, 0, 'add up')]} />
    <Chip x={120} y={440} start={cue(scene, 0, 'share no factor')} color={C.green} size={56}>no common factor bigger than 1</Chip>
    <Chip x={120} y={570} start={cue(scene, 1, 'largest amount')} color={AMB} size={56}>largest amount that can't be made = 95</Chip>
    <Chip x={120} y={700} start={cue(scene, 1, 'what are')} color={VIO} size={56}>a = ?   b = ?</Chip>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 170, width: 1290, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      Two coin sizes <Tex tex="a < b" size={48} /> add up to 22 and share no common factor greater than 1. The largest amount that can't be made is 95. What are the two sizes?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean } = {}) => cue(scene, i, p, o);
  const tNine = t(2, 'nine and thirteen');
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={1250} y={125} start={0} color={C.violet} size={56}>a + b = 22</Chip>
      <Coin x={1350} y={330} r={64} color={BLU} label={f >= tNine ? '9' : 'a'} size={64} start={4} />
      <Coin x={1560} y={330} r={64} color={VIO} label={f >= t(2, 'thirteen', { last: true }) ? '13' : 'b'} size={64} start={8} />
      <Tag x={1250} y={430} start={tNine + 24} color={C.green}>no common factor ✓</Tag>
      <Built x={120} y={125} anchor="l" size={64} parts={[`${tA('a')}${tB('b')} - (${tA('a')} + ${tB('b')})`, `= ${tA('a')}${tB('b')} - 22`]} starts={[t(0, 'a times b'), t(0, 'together')]} />
      <Built x={120} y={240} anchor="l" size={64} parts={[`${tA('a')}${tB('b')} - 22`, `= ${tG('95')}`]} starts={[t(1, 'a times b'), t(1, 'ninety five')]} />
      <Built x={120} y={340} anchor="l" size={64} parts={[`${tA('a')}${tB('b')}`, `= 95 + 22`, `= 117`]} starts={[t(1, 'add it back'), t(1, 'add it back'), t(1, 'one hundred seventeen')]} />
      <Boxes y={470} sum="22" prod="117" ts={t(2, 'two numbers')} tp={t(2, 'multiply')} sumRow={`9 + 13 = 22`} prodRow={`9 \\times 13 = 117`} tr={tNine} />
      <Chime at={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Built x={150} y={170} anchor="l" size={72} parts={[`(${tA('a')}-1) + (${tB('b')}-1)`]} starts={[cue(scene, 0, 'the sum')]} out={L2 + 400} />
      <Tag x={1000} y={185} start={cue(scene, 0, 'the sum')} out={L2 + 400} color={C.violet} light>= sum − 2</Tag>
      <Built x={150} y={320} anchor="l" size={72} parts={[`(${tA('a')}-1)(${tB('b')}-1)`]} starts={[cue(scene, 0, 'number of gaps')]} out={L2 + 400} />
      <Tag x={1000} y={335} start={cue(scene, 0, 'number of gaps')} out={L2 + 400} color={AMB} light>= gaps × 2</Tag>
      <Built x={150} y={480} anchor="l" size={72} parts={[`\\text{last gap} = 2 \\times \\text{gaps} - 1`]} starts={[at(scene, 1)]} out={L2 + 400} />
      <Chip x={150} y={620} start={cue(scene, 1, 'both need')} out={L2 + 400} color={C.green} size={56}>no common factor bigger than 1</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-columns': Columns,
  'sol1-last': Last,
  'sol1-count': Count,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two big coins, "sum 24" and "60 gaps". No answer, no choices, no 11 / 13 / table.
const BigCoin: React.FC<{ color: string; label: string }> = ({ color, label }) => (
  <div style={{ width: 230, height: 230, borderRadius: '50%', background: color, border: '10px solid rgba(255,255,255,0.55)', boxShadow: '0 10px 28px rgba(30,40,80,0.2)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900 }}>{label}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find the', 'Last', <span key="g" style={{ color: RED }}>Gap</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
      <div style={{ display: 'flex', gap: 40 }}>
        <BigCoin color={BLU} label="a" />
        <BigCoin color={VIO} label="b" />
      </div>
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 64, fontWeight: 900 }}>sum 24</div>
      <div style={{ background: '#fff', border: `6px solid ${AMB}`, color: AMB, borderRadius: 28, padding: '6px 36px', fontSize: 72, fontWeight: 900 }}>✗ 60 gaps</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
