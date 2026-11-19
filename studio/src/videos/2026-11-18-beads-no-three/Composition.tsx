import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Confetti, Mark } from '../../lib/ui';
import { BLU, BLU_D, Bead, Beads, Chip, Cross, Pills, RED, RED_D, Strip, WaysTable, blocksOf, main } from './beads';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqRev, GRN, OK, SLUG, Say, Strike, TICK, Tag, VIO, posAt, range, win } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame where `phrase` starts (w = 0) or ends (w = 1) in line i, from its share of the line's characters. */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.97, ((k + w * phrase.length) / t.length) * 0.94 + 0.02));
};

const ROW = 'RBBRRBRB';
const CH = ['11', '17', '22', '34', '68'];
const G1 = ['RBBRBBRR', 'RBBRBRBR', 'RBBRBRRB', 'RBBRRBBR', 'RBBRRBRB', 'RBRBBRBR', 'RBRBBRRB', 'RBRBRBBR', 'RBRBRBRB', 'RBRBRRBB', 'RBRRBBRB', 'RBRRBRBB'];
const G2 = ['RRBBRBBR', 'RRBBRBRB', 'RRBBRRBB', 'RRBRBBRB', 'RRBRBRBB'];
const RF = [...G1, ...G2];
const swap = (s: string) => [...s].map((c) => (c === 'R' ? 'B' : 'R')).join('');
const rowX = (n: number, size: number, pitch: number) => 960 - ((n - 1) * pitch + size) / 2;

const QText: React.FC<{ m1?: number; m2?: number; m3?: number }> = ({ m1, m2, m3 }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <>
      <M on={m1}>Zoe has 4 red beads and 4 blue beads. Beads of the same color look the same.</M> She puts all 8 beads in a row so that <M on={m2}>no three beads next to each other are the same color</M>. <M on={m3}>How many different rows can she make?</M>
    </>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, size, m1, m2, m3 }) => (
  <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    <QText m1={m1} m2={m2} m3={m3} />
  </Card>
);

// ---------- intro ----------
const FLICK: [string, boolean][] = [
  ['RBRBRBRB', true], ['RRRBBBBR', false], ['RBBRRBRB', true],
  ['RBBBRRRB', false], ['BBRBRRBR', true], ['BBBRRRBR', false],
  ['RRBRRBBB', false], ['RRBBRBBR', true], ['BRBRBRBR', true],
  ['BRRRBBBR', false], ['RBRBBBRR', false], ['RBRRBBRB', true],
];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const t = (x: number) => Math.round(L * x);
  return (
    <Bg>
      {range(8).map((i) => <Bead key={i} c={i % 2 === 0 ? 'R' : 'B'} x={rowX(8, 80, 120) + i * 120} y={170 + (i % 3) * 14} size={80} o={win(f, -12)} />)}
      {FLICK.map(([s, ok], k) => {
        const col = k % 3, row = Math.floor(k / 3);
        const x = 400 + col * 420, y = 330 + row * 100;
        const vanish = ok ? 0 : ease(f, t(0.78) + (k % 4) * 3, 10);
        return (
          <div key={k}>
            <Strip x={x} y={y} str={s} size={34} pitch={40} start={t(0.2) + k * 2} o={1 - vanish} />
            {!ok && <Cross x={x - 74} y={y - 8} start={t(0.5) + (k % 4) * 4} end={t(0.78) + (k % 4) * 3 + 6} size={52} />}
          </div>
        );
      })}
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const reds = [0, 3, 4, 6], blues = [1, 2, 5, 7];
  const l2 = at(scene, 1, 0.45);
  const X0 = rowX(8, 80, 100);
  return (
    <Bg>
      <QCard x={120} y={135} w={1680} size={52} m1={at(scene, 0, 0.1)} m2={wt(scene, 1, 'No three beads', 0)} m3={at(scene, 2, 0.05)} />
      <ChoiceRow x={250} y={470} items={CH} size={56} start={() => 4} pulse={(i) => at(scene, 2, 0.5 + 0.1 * i)} />
      {range(8).map((i) => {
        const red = i < 4;
        const k = red ? i : i - 4;
        const to = (red ? reds : blues)[k];
        const p = posAt(f, [[0, red ? 200 + k * 110 : 1060 + k * 110, 650], [l2, red ? 200 + k * 110 : 1060 + k * 110, 650], [l2 + 26, X0 + to * 100, 650, 40]]);
        return <Bead key={i} c={red ? 'R' : 'B'} x={p.x} y={p.y} size={80} o={win(f, at(scene, 0, 0.1 + 0.03 * i))} />;
      })}
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.2);
  return (
    <Bg>
      <QCard x={120} y={135} w={1680} size={34} />
      {[['RRR', 330], ['BBB', 1010]].map(([s, x], k) => (
        <div key={s as string}>
          <Beads x={x as number} y={330} str={s as string} size={90} pitch={110} startAt={(i) => at(scene, 0, 0.1 + 0.25 * k + 0.04 * i)} />
          <Cross x={(x as number) + 88} y={450} start={at(scene, 0, 0.3 + 0.35 * k)} size={90} />
        </div>
      ))}
      <Card x={300} y={620} w={1320} start={at(scene, 1, 0.12)} style={{ fontSize: 46, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        All 8 beads, and no 3 same-color beads side by side
      </Card>
      <div style={{ opacity: 0 * a * f }} />
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCard x={120} y={150} w={1060} size={42} />
      <ChoiceRow x={130} y={550} items={CH} size={44} start={() => -5} />
      {range(8).map((i) => <Bead key={i} c={i < 4 ? 'R' : 'B'} x={160 + i * 120} y={700} size={80} o={win(f, 4)} />)}
      <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
    </Bg>
  );
};

// ---------- sol1-blocks ----------
const S1B: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 96, P = 130, Y = 330;
  const X0 = rowX(8, SZ, P);
  const bl = blocksOf(ROW);
  const cx = (k: number) => X0 + (bl[k].start + (bl[k].len - 1) / 2) * P + SZ / 2;
  const starts = [wt(scene, 1, 'red, then'), wt(scene, 1, 'two blues'), wt(scene, 1, 'two reds'), wt(scene, 1, 'blue, red'), wt(scene, 1, 'blue, red', 1), wt(scene, 1, 'red, blue.', 0.5)];
  const l3 = at(scene, 2, 0), l4 = at(scene, 3, 0);
  return (
    <Bg>
      <Beads x={X0} y={Y} str={ROW} size={SZ} pitch={P} startAt={(i) => at(scene, 0, 0.35 + 0.05 * i)} />
      <Pills x={X0} y={Y} str={ROW} size={SZ} pitch={P} start={(k) => starts[k]} labelSize={46} />
      <Tag x={330} y={600} start={wt(scene, 2, 'one or two beads')} end={l4} size={44}>every block: 1 or 2 beads</Tag>
      <Beads x={1080} y={580} str="RRR" size={72} pitch={90} o={ease(f, wt(scene, 2, 'Never three') + 4, 10) * (1 - ease(f, l4, 10))} />
      <Cross x={1160} y={672} start={wt(scene, 2, 'Never three', 0.5)} end={l4} size={64} />
      <Tag x={1350} y={600} color={ERR} start={wt(scene, 2, 'Never three', 0.5)} end={l4} size={40}>3 or more: banned</Tag>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <marker id="ah" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={VIO} /></marker>
        </defs>
        {range(5).map((k) => {
          const a = cx(k), b = cx(k + 1);
          const o = ease(f, wt(scene, 3, 'a blue block') + 8 * k, 8);
          return <path key={k} d={`M ${a} ${Y - 22} Q ${(a + b) / 2} ${Y - 110} ${b - 8} ${Y - 26}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" markerEnd="url(#ah)" opacity={o * ease(f, l4, 6)} />;
        })}
      </svg>
      <Say x={960} y={620} center start={wt(scene, 3, 'the colors take turns') + 20} size={48} color={VIO}>colors take turns</Say>
      <div style={{ opacity: 0 * l3 }} />
    </Bg>
  );
};

// ---------- sol1-split ----------
const S1S: SceneComponent = ({ scene }) => {
  const l = [0, 1, 2, 3].map((i) => at(scene, i, 0));
  const chipY = [370, 460, 550, 640, 730];
  return (
    <Bg>
      <Tag x={110} y={150} start={at(scene, 0, 0.1)} size={46}>Step 1: split the 4 reds</Tag>
      <Beads x={110} y={245} str="RRRR" size={72} pitch={90} startAt={(i) => at(scene, 0, 0.45 + 0.1 * i)} />
      <Chip x={110} y={chipY[0]} parts={[2, 2]} c="R" start={wt(scene, 1, 'two and two')} />
      <Chip x={110} y={chipY[1]} parts={[1, 1, 2]} c="R" start={wt(scene, 2, 'one, one and two')} />
      <Chip x={110} y={chipY[2]} parts={[1, 2, 1]} c="R" start={wt(scene, 2, 'first')} />
      <Chip x={110} y={chipY[3]} parts={[2, 1, 1]} c="R" start={wt(scene, 2, 'last')} />
      <Chip x={110} y={chipY[4]} parts={[1, 1, 1, 1]} c="R" start={wt(scene, 3, 'one, one, one, one')} />
      <Tag x={760} y={chipY[4] + 4} start={wt(scene, 3, 'the very same way')} size={40}>blue: same way</Tag>
      <WaysTable head={[l[1], l[2], l[3]]} red={[wt(scene, 1, 'one way', 1), wt(scene, 2, 'Three ways', 1), wt(scene, 3, 'One way.', 1)]} blue={[wt(scene, 3, 'very same way', 0.6), wt(scene, 3, 'very same way', 0.7), wt(scene, 3, 'very same way', 0.8)]} blueRowAt={wt(scene, 3, 'The four blues')} start={at(scene, 0, 0.5)} />
    </Bg>
  );
};

// ---------- sol1-zip ----------
const ZIP2 = 'BBRBRRBR';
const S1Z: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 76, P = 100, X0 = 110, Y = 300;
  const z = ease(f, wt(scene, 0, 'colors take turns'), 22);
  const yOf = (c: string) => (c === 'R' ? -100 : 100) * (1 - z);
  const l2 = at(scene, 1, 0), l3 = at(scene, 2, 0);
  const rows2 = ease(f, wt(scene, 1, 'start with blue') - 6, 12);
  return (
    <Bg>
      <Tag x={110} y={150} start={at(scene, 0, 0.05)} end={l3} size={46}>Step 2: zip</Tag>
      <Beads x={X0} y={Y} str={ROW} size={SZ} pitch={P} yOf={yOf} o={1 - ease(f, l3, 10)} />
      <Pills x={X0} y={Y} str={ROW} size={SZ} pitch={P} start={() => 6} end={l3} labels={false} yOf={yOf} />
      <Tag x={110} y={520} start={wt(scene, 0, 'colors take turns')} end={l2} size={38}>block counts match, or one color has 1 extra</Tag>
      <Say x={930} y={Y + 8} start={wt(scene, 1, 'start with red')} end={l3} size={42} color={RED_D}>starts red</Say>
      <div style={{ opacity: rows2 * (1 - ease(f, l3, 10)) }}>
        <Beads x={X0} y={Y + 150} str={ZIP2} size={SZ} pitch={P} />
        <Pills x={X0} y={Y + 150} str={ZIP2} size={SZ} pitch={P} start={() => -5} labels={false} />
      </div>
      <Say x={930} y={Y + 158} start={wt(scene, 1, 'start with blue', 0.5)} end={l3} size={42} color={BLU_D}>starts blue</Say>
      <EqRev x={110} y={250} size={56} start={wt(scene, 2, 'Two blocks each')} revAt={wt(scene, 2, 'one times one', 1)} pre="2\ \text{each:}\ 1 \times 1 =" post="1" />
      <EqRev x={110} y={340} size={56} start={wt(scene, 2, 'Three each')} revAt={wt(scene, 2, 'is nine', 0.5)} pre="3\ \text{each:}\ 3 \times 3 =" post="9" />
      <EqRev x={110} y={430} size={56} start={wt(scene, 2, 'Four each')} revAt={wt(scene, 2, 'Four each: one times one', 0.8)} pre="4\ \text{each:}\ 1 \times 1 =" post="1" />
      <EqRev x={110} y={560} size={60} start={at(scene, 3, 0.0)} revAt={wt(scene, 3, 'is eleven', 0.6)} pre="1 + 9 + 1 =" post="11" />
      <EqRev x={110} y={655} size={60} start={wt(scene, 3, 'Times two')} revAt={wt(scene, 3, 'twenty-two', 0.5)} pre="11 \times 2 =" post="22" />
      <Tag x={620} y={665} start={wt(scene, 3, 'twenty-two')} size={40}>matching counts: 22</Tag>
      <WaysTable head={[-1, -1, -1]} red={[-1, -1, -1]} blue={[-1, -1, -1]} pulses={[[0, 0, wt(scene, 2, 'Two blocks each')], [1, 0, wt(scene, 2, 'Two blocks each')], [0, 1, wt(scene, 2, 'Three each')], [1, 1, wt(scene, 2, 'Three each')], [0, 2, wt(scene, 2, 'Four each')], [1, 2, wt(scene, 2, 'Four each')]]} />
    </Bg>
  );
};

// ---------- sol1-extra ----------
const S1E: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 76, P = 100, X0 = 110, Y = 190;
  const R1 = 'RBBRRBBR', R2 = 'RRBBBBRR';
  const l2 = at(scene, 1, 0), l3 = at(scene, 2, 0), l4 = at(scene, 3, 0), l5 = at(scene, 4, 0);
  const strikeAt = wt(scene, 2, 'Not allowed', 0);
  const end5 = l5 + Math.round(scene.lines[4].frames * 0.9);
  return (
    <Bg>
      <div style={{ opacity: 1 - ease(f, l3, 10) }}>
        <Beads x={X0} y={Y} str={R1} size={SZ} pitch={P} />
        <Pills x={X0} y={Y} str={R1} size={SZ} pitch={P} start={() => 4} labels={false} />
        <Tag x={X0} y={Y + 120} start={wt(scene, 0, 'starts red')} size={38} color={RED_D}>starts red</Tag>
        <Tag x={X0 + 5 * P} y={Y + 120} start={wt(scene, 0, 'ends red')} size={38} color={RED_D}>ends red</Tag>
      </div>
      <div style={{ opacity: ease(f, l3, 10) * (1 - ease(f, l4, 10)) }}>
        <Beads x={X0} y={Y} str={R2} size={SZ} pitch={P} />
        <Pills x={X0} y={Y} str={R2} size={SZ} pitch={P} start={() => l3 + 2} labels={false} struck={[1]} strikeAt={strikeAt} />
        <Tag x={X0 + 120} y={Y + 120} color={ERR} start={strikeAt} size={38}>4 blues together</Tag>
      </div>
      <EqRev x={110} y={450} size={54} start={wt(scene, 1, 'Three red blocks')} revAt={wt(scene, 1, 'three times one', 1)} end={l4} pre="3\ \text{red,}\ 2\ \text{blue:}\ 3 \times 1 =" post="3" />
      <EqRev x={110} y={540} size={54} start={wt(scene, 1, 'Four red with')} revAt={wt(scene, 1, 'one times three', 1)} end={l4} pre="4\ \text{red,}\ 3\ \text{blue:}\ 1 \times 3 =" post="3" />
      <Say x={110} y={650} start={wt(scene, 2, 'two red blocks')} end={l4} size={46}>2 red blocks, 1 blue block</Say>
      <EqRev x={110} y={240} size={60} start={l4 + 4} revAt={wt(scene, 3, 'is six', 1)} end={l5} pre="3 + 3 =" post="6" />
      <Tag x={560} y={362} start={wt(scene, 3, 'Blue with one extra')} end={l5} size={38}>blue extra: 6 more</Tag>
      <EqRev x={110} y={350} size={60} start={wt(scene, 3, 'six more')} revAt={wt(scene, 3, 'Twelve', 0.5)} end={l5} pre="6 + 6 =" post="12" />
      <EqRev x={110} y={520} size={74} start={l5 + 4} revAt={wt(scene, 4, 'thirty-four', 0.3)} pre="22 + 12 =" post="34" postColor={OK} />
      <Card x={1190} y={440} w={330} start={wt(scene, 4, 'Choice D', 0.4)} color={OK} style={{ fontSize: 60, fontWeight: 900, textAlign: 'center', padding: '10px 20px' }}>
        <span style={{ color: C.muted, fontSize: 44, marginRight: 14 }}>D</span>34
      </Card>
      <Confetti x={1500} y={700} start={end5} seed={7} />
      <Badge x={1500} y={700} start={end5} text="34" />
      <Chime at={end5} />
      <WaysTable head={[-1, -1, -1]} red={[-1, -1, -1]} blue={[-1, -1, -1]} pulses={[[0, 1, wt(scene, 1, 'Three red blocks')], [1, 0, wt(scene, 1, 'with two blue')], [0, 2, wt(scene, 1, 'Four red with')], [1, 1, wt(scene, 1, 'one times three')]]} />
    </Bg>
  );
};

// ---------- sol2 ----------
const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 110, Y0 = 280, CW = 330, RH = 56;
  const pos = (k: number) => ({ x: X0 + Math.floor(k / 6) * CW, y: Y0 + (k % 6) * RH });
  const t2 = (k: number) => at(scene, 1, 0.3 + 0.045 * k);
  const t3 = (k: number) => at(scene, 2, 0.1 + 0.08 * k);
  const st = (k: number) => (k < 12 ? t2(k) : t3(k - 12));
  const flip = (k: number) => ease(f, at(scene, 3, 0.35) + k * 2, 16);
  const n1 = G1.filter((_, k) => f >= t2(k)).length;
  const n2 = G2.filter((_, k) => f >= t3(k)).length;
  const fl = flip(0);
  const l5 = at(scene, 4, 0), l6 = at(scene, 5, 0);
  return (
    <Bg>
      <Tag x={110} y={150} start={at(scene, 0, 0.5)} end={at(scene, 1, 0)} size={46}>Rows that start with red</Tag>
      <div style={{ opacity: ease(f, at(scene, 1, 0.12), 10) }}>
        <div style={{ position: 'absolute', left: X0, top: 190, display: 'flex', alignItems: 'center', gap: 16, fontSize: 40, fontWeight: 800 }}>
          <Strip x={0} y={0} str="RB" size={40} pitch={46} flip={fl} /><span style={{ marginLeft: 100 }}>rows start</span>
        </div>
      </div>
      <div style={{ opacity: ease(f, at(scene, 2, 0.05), 10) }}>
        <div style={{ position: 'absolute', left: X0 + 2 * CW, top: 190, display: 'flex', alignItems: 'center', gap: 16, fontSize: 40, fontWeight: 800 }}>
          <Strip x={0} y={0} str="RR" size={40} pitch={46} flip={fl} /><span style={{ marginLeft: 100 }}>rows start</span>
        </div>
      </div>
      {RF.map((s, k) => <Strip key={k} x={pos(k).x} y={pos(k).y} str={s} start={st(k)} flip={flip(k)} />)}
      <Say x={1230} y={240} start={at(scene, 1, 0.3)} end={l5} size={130} color={GRN}>{n1}</Say>
      <Say x={1480} y={240} start={at(scene, 2, 0.1)} end={l5} size={130} color={VIO}>{n2}</Say>
      <EqRev x={1230} y={440} size={66} start={wt(scene, 2, 'Twelve plus five')} revAt={wt(scene, 2, 'seventeen', 0.3)} end={l5 + 20} pre="12 + 5 =" post="17" />
      <Tag x={1230} y={440} start={l5 + 24} end={l6} size={42} color={VIO}>17 blue-first rows</Tag>
      <EqRev x={1230} y={540} size={70} start={wt(scene, 4, 'Seventeen times two')} revAt={wt(scene, 4, 'thirty-four', 0.3)} pre="17 \times 2 =" post="34" postColor={OK} />
      <Check x={1230} y={640} start={wt(scene, 4, 'Same answer')}>Same answer!</Check>
      <Card x={110} y={720} w={600} start={at(scene, 5, 0.35)} color={GRN} style={{ whiteSpace: 'nowrap', fontSize: 36, fontWeight: 800, textAlign: 'center', padding: '12px 20px' }}>Solution 1: multiply the ways</Card>
      <Card x={750} y={720} w={600} start={at(scene, 5, 0.6)} color={VIO} style={{ whiteSpace: 'nowrap', fontSize: 36, fontWeight: 800, textAlign: 'center', padding: '12px 20px' }}>Solution 2: see every row</Card>
    </Bg>
  );
};

// ---------- hook-check ----------
const HC: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SZ = 90, P = 120, X0 = 110, Y = 280;
  const spots = [1, 2, 4, 5];
  const picks = [wt(scene, 0, 'eight'), wt(scene, 0, 'seven'), wt(scene, 0, 'six'), wt(scene, 0, 'five')];
  const nums = [8, 7, 6, 5];
  const l2 = at(scene, 1, 0), l3 = at(scene, 2, 0);
  const sh = wt(scene, 1, 'four times three');
  const perm = [[0, 1, 2, 3], [1, 0, 2, 3], [1, 2, 3, 0], [3, 2, 1, 0]];
  const out = 1 - ease(f, l3, 10);
  const half = 1000;
  const bw = 1300, gw = (34 / 70) * bw;
  const bar = ease(f, at(scene, 2, 0.0), 14);
  return (
    <Bg>
      <div style={{ opacity: out }}>
        {range(8).map((i) => {
          const k = spots.indexOf(i);
          const filled = k >= 0 ? ease(f, picks[k], 8) : 0;
          return <div key={i} style={{ position: 'absolute', left: X0 + i * P, top: Y, width: SZ, height: SZ, boxSizing: 'border-box', borderRadius: '50%', border: `4px dashed ${C.muted}`, opacity: 1 - 0.8 * filled }} />;
        })}
        {spots.map((sp, k) => {
          const t0 = sh + 8 * k;
          const seq = perm.map((p) => spots[p[k]]);
          const p = posAt(f, [[0, X0 + sp * P, Y], [sh + 4, X0 + sp * P, Y], [sh + 22, X0 + seq[1] * P, Y, 40], [sh + 44, X0 + seq[2] * P, Y, 40], [sh + 66, X0 + seq[3] * P, Y, 40]]);
          void t0;
          return <Bead key={k} c="R" x={p.x} y={p.y} size={SZ} o={ease(f, picks[k], 8)} s={0.6 + 0.4 * ease(f, picks[k], 8)} />;
        })}
        {spots.map((sp, k) => <Say key={k} x={X0 + sp * P + SZ / 2} y={Y - 80} center start={picks[k]} end={sh} size={56} color={RED_D}>{nums[k]}</Say>)}
        <Eq x={X0} y={400} size={54} start={sh} tex="4 \times 3 \times 2 \times 1 \ \text{orders}" />
        <EqRev x={X0} y={500} size={74} start={wt(scene, 1, 'So divide')} revAt={wt(scene, 1, 'seventy', 0.4)} pre="\dfrac{8 \times 7 \times 6 \times 5}{4 \times 3 \times 2 \times 1} =" post="70" />
      </div>
      <div style={{ opacity: bar }}>
        <div style={{ position: 'absolute', left: 110, top: 360, width: bw, height: 100, borderRadius: 24, overflow: 'hidden', background: '#d5d9e2', display: 'flex' }}>
          <div style={{ width: gw * ease(f, at(scene, 2, 0.05), 14), height: '100%', background: OK, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}>34 survive</div>
          <div style={{ flex: 1, background: '#ef7b7b', color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wt(scene, 2, 'thirty-six'), 10) }}>36 vanished</div>
        </div>
        <Say x={110 + bw / 2} y={260} center start={at(scene, 2, 0.02)} size={60} color={C.ink}>70 rows with no rule</Say>
        <div style={{ position: 'absolute', left: 110 + bw / 2 - 3, top: 335, width: 6, height: 150, background: C.ink, opacity: ease(f, wt(scene, 2, 'more than half'), 10) }} />
        <Say x={110 + bw / 2} y={495} center start={wt(scene, 2, 'more than half')} size={46} color={C.ink}>half</Say>
      </div>
      <div style={{ opacity: 0 * half }} />
    </Bg>
  );
};

// ---------- traps ----------
const TRAPS_CHIPS: [string, string][] = [['B', '17'], ['A', '11'], ['C', '22'], ['C', '22'], ['E', '68']];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = [0, 1, 2, 3, 4].map((i) => at(scene, i, 0));
  const pos = (k: number, x0: number) => ({ x: x0 + Math.floor(k / 6) * 190, y: 290 + (k % 6) * 46 });
  const ghost = ease(f, wt(scene, 0, 'Blue can go first'), 12);
  return (
    <Bg>
      <ChoiceChip x={110} y={150} letter="B" value="17" start={0} end={l[1]} />
      <ChoiceChip x={110} y={150} letter="A" value="11" start={l[1]} end={l[2]} />
      <ChoiceChip x={110} y={150} letter="C" value="22" start={l[2]} end={l[4]} />
      <ChoiceChip x={110} y={150} letter="E" value="68" start={l[4]} />
      {/* L1: 17 red-first and the ghost 17 blue-first */}
      <div style={{ opacity: 1 - ease(f, l[1], 10) }}>
        {RF.map((s, k) => <Strip key={k} x={pos(k, 110).x} y={pos(k, 110).y} str={s} size={19} pitch={22} start={wt(scene, 0, 'red-first rows') + k} />)}
        {RF.map((s, k) => <Strip key={k} x={pos(k, 800).x} y={pos(k, 800).y} str={swap(s)} size={19} pitch={22} gray start={wt(scene, 0, 'Blue can go first')} o={0.55 * ghost} />)}
        <Say x={110} y={580} start={wt(scene, 0, 'red-first rows')} size={46} color={RED_D}>red-first: 17</Say>
        <Say x={800} y={580} start={wt(scene, 0, 'Blue can go first')} size={46} color={C.muted}>blue-first: 17</Say>
        <Tag x={1400} y={400} start={wt(scene, 0, 'Blue can go first', 0.5)} color={ERR} size={44}>forgot these</Tag>
      </div>
      {/* L2: 1 + 9 + 1 = 11 */}
      <EqRev x={110} y={300} size={70} start={wt(scene, 1, 'one plus nine plus one')} revAt={wt(scene, 1, 'plus one:', 1)} end={l[2]} pre="1 + 9 + 1 =" post="11" />
      <Tag x={110} y={420} start={wt(scene, 1, 'never doubled')} end={l[2]} color={C.muted} size={44}>red first or blue first?  × 2?</Tag>
      {/* L3-L4: (1 + 9 + 1) x 2 = 22 */}
      <EqRev x={110} y={300} size={70} start={l[2] + 4} revAt={wt(scene, 2, 'block counts match', 0.5)} end={l[4]} pre="(1 + 9 + 1) \times 2 =" post="22" />
      <Tag x={110} y={410} start={wt(scene, 2, 'block counts match')} end={l[4]} color={C.muted} size={44}>matching counts only</Tag>
      <div style={{ opacity: ease(f, l[3], 10) * (1 - ease(f, l[4], 10)) }}>
        <Beads x={110} y={540} str="RBBRRBBR" size={66} pitch={90} />
        <Pills x={110} y={540} str="RBBRRBBR" size={66} pitch={90} start={() => l[3]} labels={false} />
        <div style={{ position: 'absolute', left: 110 + 7 * 90 - 16, top: 540 - 16, width: 98, height: 98, boxSizing: 'border-box', borderRadius: 999, border: `6px solid ${ERR}`, opacity: ease(f, wt(scene, 3, 'extra block'), 10) }} />
        <Tag x={110 + 6 * 90} y={660} start={wt(scene, 3, 'extra block')} color={ERR} size={40}>extra block!</Tag>
        <Tag x={900} y={565} start={wt(scene, 3, 'twelve')} color={ERR} size={46}>12 rows missed</Tag>
      </div>
      {/* L5: 34 x 2 = 68 struck */}
      <Eq x={110} y={300} size={80} start={l[4] + 4} tex="34 \times 2 = 68" />
      <Strike x={100} y={346} w={470} start={wt(scene, 4, 'doubling')} />
      <Tag x={110} y={440} start={wt(scene, 4, 'Both colors')} color={VIO} size={44}>34 already has red-first AND blue-first</Tag>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x?: number; y?: number; w?: number }> = ({ x = 120, y = 150, w = 1100 }) => (
  <Card x={x} y={y} w={w} start={-10} style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.3, padding: '22px 36px' }}>
    Now Zoe has 4 red beads and 3 blue beads. Same rule. How many rows?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Card x={610} y={150} w={700} start={4} color={GRN} style={{ textAlign: 'center', fontSize: 64, fontWeight: 900 }}>Your turn!</Card>
      <VCard x={260} y={300} w={1400} />
      {range(7).map((i) => <Bead key={i} c={i < 4 ? 'R' : 'B'} x={i < 4 ? 250 + i * 130 : 1000 + (i - 4) * 130} y={600} size={96} o={win(f, at(scene, 0, 0.35 + 0.06 * i))} s={0.7 + 0.3 * win(f, at(scene, 0, 0.35 + 0.06 * i))} />)}
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <VCard />
      {range(7).map((i) => <Bead key={i} c={i < 4 ? 'R' : 'B'} x={i < 4 ? 160 + i * 120 : 700 + (i - 4) * 120} y={520} size={80} o={win(f, 2)} />)}
      <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
    </Bg>
  );
};

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const l = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i, 0));
  const end6 = l[5] + Math.round(scene.lines[5].frames * 0.92);
  return (
    <Bg>
      <Chip x={110} y={190} parts={[1, 2]} c="B" start={wt(scene, 0, 'one and two')} end={l[2]} />
      <Chip x={110} y={290} parts={[2, 1]} c="B" start={wt(scene, 0, 'two and one')} end={l[2]} />
      <Chip x={110} y={390} parts={[1, 1, 1]} c="B" start={wt(scene, 1, 'one, one, one')} end={l[2]} />
      <EqRev x={110} y={200} size={60} start={l[2] + 4} revAt={wt(scene, 2, 'is five', 0.6)} pre="1 \times 2 + 3 \times 1 =" post="5" />
      <EqRev x={110} y={290} size={60} start={wt(scene, 2, 'Times two')} revAt={wt(scene, 2, 'ten', 0.4)} pre="5 \times 2 =" post="10" />
      <EqRev x={110} y={400} size={54} start={l[3] + 4} revAt={wt(scene, 3, 'six', 0.5)} pre="3\ \text{red,}\ 2\ \text{blue:}\ 3 \times 2 =" post="6" />
      <EqRev x={110} y={490} size={54} start={wt(scene, 3, 'Four red, three blue')} revAt={wt(scene, 3, 'one times one', 1)} pre="4\ \text{red,}\ 3\ \text{blue:}\ 1 \times 1 =" post="1" />
      <EqRev x={110} y={590} size={54} start={l[4] + 4} revAt={wt(scene, 4, 'one times one', 1)} pre="3\ \text{blue,}\ 2\ \text{red:}\ 1 \times 1 =" post="1" />
      <EqRev x={110} y={700} size={76} start={l[5] + 4} revAt={wt(scene, 5, 'eighteen', 0.3)} pre="10 + 6 + 1 + 1 =" post="18" postColor={OK} />
      <Confetti x={1500} y={640} start={end6} seed={5} />
      <Badge x={1500} y={640} start={end6} text="18" />
      <Chime at={end6} />
      <WaysTable head={[-1, -1, -1]} red={[-1, -1, -1]} blue={[wt(scene, 1, 'two ways'), wt(scene, 1, 'one way for three'), wt(scene, 1, 'one way for three', 1)]} blueVals={['2', '1', '—']} blueRowAt={wt(scene, 1, 'So blue')} />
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
        No 3 in a row: every block has 1 or 2 beads
      </Card>
      <Beads x={rowX(8, 60, P)} y={330} str={ROW} size={60} pitch={P} o={win(f, at(scene, 0, 0.4))} />
      <Pills x={rowX(8, 60, P)} y={330} str={ROW} size={60} pitch={P} start={(k) => at(scene, 0, 0.45 + 0.06 * k)} labelSize={36} />
      <Card x={160} y={520} w={1600} start={at(scene, 1, 0.1)} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
        Split each color, then zip so the colors take turns
      </Card>
      <Chip x={500} y={680} parts={[1, 2, 1]} c="R" start={at(scene, 1, 0.45)} size={44} />
      <Chip x={1000} y={680} parts={[2, 1, 1]} c="B" start={at(scene, 1, 0.55)} size={44} />
      <Say x={960} y={690} center start={at(scene, 1, 0.7)} size={56} color={VIO}>⇄</Say>
      <SignOff start={at(scene, 2, 0.1)} text="Line up some beads!" />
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
  sol2: S2,
  'hook-check': HC,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: one valid row with its block pills, and a banned RRR row ----------
export const Thumb: React.FC = () => {
  const row = ROW, P = 80, S = 70, X0 = 24, Y = 120;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">No <span style={{ color: RED }}>3</span> in</span>, <span key="b">a row<span style={{ color: BLU }}>?</span></span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {blocksOf(row).map((b, k) => (
          <rect key={k} x={X0 + b.start * P - 10} y={Y - 10} width={(b.len - 1) * P + S + 20} height={S + 20} rx={(S + 20) / 2} fill={main(b.c)} fillOpacity={0.14} stroke={main(b.c)} strokeWidth={7} />
        ))}
        {[...row].map((c, i) => (
          <g key={i}>
            <circle cx={X0 + i * P + S / 2} cy={Y + S / 2} r={S / 2 - 2} fill={main(c)} stroke={c === 'R' ? RED_D : BLU_D} strokeWidth={5} />
            <circle cx={X0 + i * P + S * 0.33} cy={Y + S * 0.3} r={S * 0.12} fill="#fff" fillOpacity={0.7} />
          </g>
        ))}
        <rect x={20} y={330} width={440} height={150} rx={75} fill="none" stroke={ERR} strokeWidth={9} strokeDasharray="4 18" strokeLinecap="round" />
        {range(3).map((i) => (
          <g key={i}>
            <circle cx={95 + i * 125} cy={405} r={54} fill={RED} stroke={RED_D} strokeWidth={7} />
            <circle cx={95 + i * 125 - 17} cy={388} r={14} fill="#fff" fillOpacity={0.7} />
          </g>
        ))}
        <circle cx={575} cy={405} r={62} fill={ERR} />
        <path d="M549 379 L601 431 M601 379 L549 431" stroke="#fff" strokeWidth={15} strokeLinecap="round" />
      </svg>
    </ThumbFrame>
  );
};
