import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, INK, NBar, NDot, NumLine, RED, SCH, TriFig, bump, prog, trueTri, type Tri } from './figs';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, Eq, EqRev, GRN, MarkIcon, Say, SLUG, TICK, Tag, VIO } from './parts';

export { SLUG };

const PX = 1000; // right panel x
const OK = C.green;
const CH = ['7', '8', '9', '10', '17'];
const xs = '\\textcolor{#7b61ff}{x}';
const f5 = '\\textcolor{#0cc281}{5x}';

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const NB: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;

/** Frame (scene-relative) of a phrase inside line i, estimated from its character position. */
const wt = (scene: Scene, i: number, phrase: string, d = 0): number => {
  const l = scene.lines[i];
  const txt = l.text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = txt.indexOf(phrase);
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${scene.id}`);
  return l.from + Math.round(l.frames * Math.min(0.96, 0.05 + 0.88 * (k / txt.length))) + 5 + d;
};
const sec = (scene: Scene, i: number, s: number) => at(scene, i) + Math.round(s * 30);

const SCH_LBL: [string, string, string] = ['x', '180 − 6x', '5x'];
const BOX = { x0: 260, x1: 760, y0: 290, y1: 620 };

/** Fades in at a, out at b (a < 0: already there). */
const win = (f: number, a: number, b?: number) => (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));

// ---------- question card ----------
const QCard: React.FC<{ y?: number; size?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ y = 150, size = 44, m1, m2, m3, m4 }) => {
  const M: React.FC<{ on?: number; children: React.ReactNode }> = ({ on, children }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <Card x={PX} y={y} w={880} start={-20} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 32px' }}>
      A triangle has <M on={m1}>three different angles</M>, each <M on={m2}>a whole number of degrees</M>. Its <M on={m3}>largest angle is 5 times its smallest angle</M>.{' '}
      <M on={m4}>How many such triangles <NB>(sets of angles)</NB> are possible?</M>
    </Card>
  );
};

// ---------- intro ----------
const QPop: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 92, height: 92, borderRadius: '50%', background: AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, transform: `scale(${s})` }}>?</div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const big = wt(scene, 0, 'Biggest');
  const small = wt(scene, 0, 'smallest');
  const five = wt(scene, 0, 'five times');
  const under = wt(scene, 0, 'every angle');
  return (
    <Bg>
      <Stage>
        <TriFig tri={SCH} labels={SCH_LBL} o={ease(f, 4, 14)} arcO={[ease(f, small, 8), 0, ease(f, big, 8)]} labO={[ease(f, small, 8), 0, ease(f, big, 8)]} />
      </Stage>
      <Tag x={PX} y={290} start={five} color={GRN} size={56}>biggest = 5 × smallest</Tag>
      <Tag x={PX} y={420} start={under} color={VIO} size={56}>every angle &lt; 90°</Tag>
      <QPop x={PX + 560} y={410} start={sec(scene, 0, 5.8)} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <TriFig tri={SCH} labels={SCH_LBL} arcO={[0, 0, 0]} />
    </Stage>
    <QCard m1={at(scene, 0, 0.3)} m2={at(scene, 0, 0.62)} m3={at(scene, 1, 0.08)} m4={at(scene, 1, 0.55)} />
    <ChoiceRow x={PX} y={640} items={CH} size={52} start={() => -20} pulse={(i) => at(scene, 2, 0.28 + 0.115 * i)} />
  </Bg>
);

// ---------- asked ----------
const Chip: React.FC<{ y: number; start: number; color: string; children: React.ReactNode }> = ({ y, start, color, children }) => (
  <Tag x={PX} y={y} start={start} color={color} size={44}>{children}</Tag>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fl = bump(f, wt(scene, 1, 'its angles'), wt(scene, 1, 'its angles') + 40);
  const arc = ease(f, wt(scene, 1, 'its angles'), 8);
  return (
    <Bg>
      <Stage>
        <TriFig tri={SCH} labels={SCH_LBL} arcO={[arc, arc, arc]} flash={fl} />
      </Stage>
      <QCard y={135} size={38} />
      <ChoiceRow x={PX} y={388} items={CH} size={44} start={() => -20} />
      <Chip y={480} start={wt(scene, 0, 'whole numbers')} color={VIO}>whole numbers</Chip>
      <Chip y={570} start={wt(scene, 0, 'all different')} color={AMB}>all different</Chip>
      <Chip y={660} start={wt(scene, 0, 'five times')} color={GRN}>biggest = 5 × smallest</Chip>
      <Chip y={750} start={wt(scene, 1, 'Plus one rule')} color={INK}>angles add to 180°</Chip>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <TriFig tri={SCH} labels={SCH_LBL} />
    </Stage>
    <QCard y={135} size={38} />
    <ChoiceRow x={PX} y={388} items={CH} size={44} start={() => -20} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '1440px 590px' }}>
      <Countdown scene={scene} seconds={5} x={1440} y={700} tick={TICK} />
    </div>
  </Bg>
);

// ---------- sol1-setup ----------
const SolSetup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const small = wt(scene, 0, 'smallest');
  const big = wt(scene, 0, 'biggest');
  const mid = wt(scene, 1, 'So the middle');
  return (
    <Bg>
      <Stage>
        <TriFig tri={SCH} labels={SCH_LBL} arcO={[ease(f, small, 8), ease(f, mid, 8), ease(f, big, 8)]} labO={[ease(f, small, 8), ease(f, mid, 8), ease(f, big, 8)]} />
      </Stage>
      <Tag x={PX} y={200} start={small} color={VIO} size={52}>smallest angle: x</Tag>
      <Tag x={PX} y={300} start={big} color={GRN} size={52}>biggest angle: 5x</Tag>
      <Eq x={PX} y={440} start={wt(scene, 1, 'All three')} tex={`${xs} + \\text{middle} + ${f5} = 180`} size={62} />
      <Eq x={PX} y={550} start={mid} tex="\text{middle} = 180 - 6x" size={62} />
    </Bg>
  );
};

// ---------- sol1-try ----------
const T20 = trueTri([20, 60, 100], BOX);
const T10 = trueTri([10, 120, 50], BOX);

const SolTry: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const showSch = Math.min(1 - ease(f, t(2), 10), 1) + ease(f, t(3), 10) * (1 - ease(f, t(4), 10));
  const l2 = ease(f, t(2), 10) * (1 - ease(f, t(3), 10));
  const l4 = ease(f, t(4), 10);
  const lab20: [number, number, number] = [ease(f, wt(scene, 2, 'Twenty,'), 8), ease(f, wt(scene, 2, 'sixty'), 8), ease(f, wt(scene, 2, 'one hundred'), 8)];
  const lab10: [number, number, number] = [ease(f, t(4, 0.05), 8), ease(f, wt(scene, 4, 'But one'), 8), ease(f, wt(scene, 4, 'five x'), 8)];
  return (
    <Bg>
      <Stage>
        <TriFig tri={SCH} labels={SCH_LBL} o={Math.min(1, showSch)} arcO={[1, 1, 1]} labO={[1, 1, 1]} />
        <TriFig tri={T20} labels={['20°', '60°', '100°']} o={l2} arcO={[1, 1, 1]} labO={lab20} />
        <TriFig tri={T10} labels={['10°', '120°', '50°']} o={l4} arcO={[1, 1, 1]} labO={lab10} />
      </Stage>
      {/* x = 20 */}
      <Tag x={PX} y={190} start={t(0, 0.02)} end={t(3)} color={VIO} size={56}>x = 20</Tag>
      <EqRev x={PX} y={290} start={wt(scene, 0, 'The biggest')} revAt={wt(scene, 0, 'one hundred')} end={t(3)} pre="5 \cdot 20 =" post="100" size={62} />
      <EqRev x={PX} y={390} start={wt(scene, 1, 'The middle')} revAt={wt(scene, 1, 'sixty')} end={t(3)} pre="180 - 6 \cdot 20 =" post="60" size={62} />
      <Eq x={PX} y={510} start={wt(scene, 2, 'They')} end={t(3)} tex="20 < 60 < 100" size={62} />
      <MarkIcon ok x={PX + 520} y={522} start={wt(scene, 2, 'in order')} end={t(3)} />
      <Eq x={PX} y={610} start={wt(scene, 2, 'they add')} end={t(3)} tex="20 + 60 + 100 = 180" size={62} />
      <MarkIcon ok x={PX + 690} y={622} start={wt(scene, 2, 'It works')} end={t(3)} />
      {/* x = 10 */}
      <Tag x={PX} y={190} start={t(3, 0.02)} color={VIO} size={56}>x = 10</Tag>
      <EqRev x={PX} y={290} start={wt(scene, 3, 'The biggest')} revAt={wt(scene, 3, 'fifty')} pre="5 \cdot 10 =" post="50" size={62} />
      <EqRev x={PX} y={390} start={wt(scene, 3, 'The middle')} revAt={wt(scene, 3, 'one hundred twenty')} pre="180 - 6 \cdot 10 =" post="120" size={62} />
      <Eq x={PX} y={520} start={wt(scene, 4, 'But one hundred twenty')} tex="120 > 50" size={66} color={RED} />
      <MarkIcon ok={false} x={PX + 330} y={532} start={wt(scene, 4, 'isn')} />
      <Say x={PX} y={630} start={wt(scene, 4, 'so five x')} size={48} color={RED}>5x is not the biggest</Say>
      {/* the 10/20 rows above are re-timed by their own start frames; earlier rows end at t(3) */}
    </Bg>
  );
};

// ---------- sol1-edges ----------
const NY = 700;
const SolEdges: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const nl = ease(f, t(0, 0.3), 14);
  const dot = (n: number, color: string, a: number, cross = false) => <NDot n={n} y={NY} color={color} o={ease(f, a, 8) * nl} cross={cross} />;
  return (
    <Bg>
      <Stage>
        <NumLine y={NY} o={nl} />
        {dot(25, OK, wt(scene, 2, 'It works'))}
        {dot(26, RED, wt(scene, 3, 'It fails'), true)}
        {dot(17, OK, wt(scene, 5, 'It works'))}
        {dot(16, RED, wt(scene, 6, 'It fails'), true)}
      </Stage>
      {/* what one step does */}
      <Eq x={150} y={190} start={wt(scene, 0, 'goes up')} tex={`${xs} \\;\\to\\; ${xs} + 1`} size={62} />
      <Eq x={150} y={290} start={wt(scene, 0, 'the middle drops')} tex="\text{middle} \ \downarrow\ 6" size={62} />
      <Eq x={150} y={390} start={wt(scene, 0, 'the biggest grows')} tex={`\\text{biggest} \\ \\uparrow\\ 5`} size={62} color={GRN} />
      {/* x = 25, 26 */}
      <EqRev x={PX} y={190} start={wt(scene, 1, 'one hundred eighty')} revAt={wt(scene, 2, 'thirty')} end={t(3)} pre="180 - 6 \cdot 25 =" post="30" size={62} />
      <Eq x={PX} y={290} start={wt(scene, 2, 'still above')} end={t(3)} tex="30 > 25" size={62} />
      <MarkIcon ok x={PX + 280} y={302} start={wt(scene, 2, 'still above')} end={t(3)} />
      <EqRev x={PX} y={190} start={wt(scene, 3, 'one hundred eighty')} revAt={wt(scene, 3, 'twenty-four')} end={t(4)} pre="180 - 6 \cdot 26 =" post="24" size={62} />
      <Eq x={PX} y={290} start={wt(scene, 3, "That's below")} end={t(4)} tex="24 < 26" size={62} />
      <MarkIcon ok={false} x={PX + 280} y={302} start={wt(scene, 3, 'It fails')} end={t(4)} />
      {/* x = 17 */}
      <EqRev x={PX} y={190} start={wt(scene, 4, 'six times')} revAt={wt(scene, 4, 'one hundred two')} end={t(6)} pre="6 \cdot 17 =" post="102" size={62} />
      <Eq x={PX} y={280} start={wt(scene, 5, 'So the middle')} end={t(6)} tex="180 - 102 = 78" size={62} />
      <EqRev x={PX} y={370} start={wt(scene, 5, 'The biggest')} revAt={wt(scene, 5, 'eighty-five')} end={t(6)} pre="5 \cdot 17 =" post="85" size={62} />
      <Eq x={PX} y={460} start={wt(scene, 5, 'Still in order')} end={t(6)} tex="17 < 78 < 85" size={62} />
      <MarkIcon ok x={PX + 500} y={472} start={wt(scene, 5, 'Still in order')} end={t(6)} />
      {/* x = 16 */}
      <EqRev x={PX} y={190} start={wt(scene, 6, 'one hundred eighty')} revAt={wt(scene, 6, 'eighty-four')} pre="180 - 6 \cdot 16 =" post="84" size={62} />
      <EqRev x={PX} y={280} start={wt(scene, 6, 'The biggest')} revAt={wt(scene, 6, 'only eighty')} pre="5 \cdot 16 =" post="80" size={62} />
      <Eq x={PX} y={380} start={wt(scene, 6, 'It fails')} tex="84 > 80" size={62} color={RED} />
      <MarkIcon ok={false} x={PX + 280} y={392} start={wt(scene, 6, 'It fails')} />
    </Bg>
  );
};

// ---------- sol1-count ----------
const T17 = trueTri([17, 78, 85], BOX);
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const nlO = 1 - ease(f, t(2), 10);
  const bar = prog(f, wt(scene, 0, 'from seventeen'), wt(scene, 0, 'Count them'));
  const rev = sec(scene, 1, 0.02);
  const tri = ease(f, t(2), 12);
  return (
    <Bg>
      <Stage>
        <NumLine y={NY} o={nlO} />
        <NBar y={NY} a={17} b={25} p={bar * nlO} />
        <NDot n={17} y={NY} color={OK} o={ease(f, wt(scene, 0, 'seventeen'), 8) * nlO} />
        <NDot n={25} y={NY} color={OK} o={ease(f, wt(scene, 0, 'twenty-five'), 8) * nlO} />
        <TriFig tri={T17} labels={['17°', '78°', '85°']} o={tri} arcO={[1, 1, 1]} labO={[ease(f, wt(scene, 2, 'seventeen we'), 8), ease(f, wt(scene, 2, 'seventy-eight'), 8), ease(f, wt(scene, 2, 'eighty-five'), 8)]} />
      </Stage>
      <EqRev x={PX} y={250} start={wt(scene, 0, 'Count them')} revAt={rev} end={t(2)} pre="25 - 17 + 1 =" post="9" size={84} postColor={GRN} />
      <Eq x={PX} y={250} start={wt(scene, 0, 'Count them')} end={rev} tex="\phantom{25 - 17 + 1 =}\ ?" size={84} color={AMB} />
      <Confetti x={1400} y={520} start={rev} seed={19} />
      <Badge x={1400} y={520} start={rev} end={t(2)} text="C · 9" />
      <Tag x={PX} y={420} start={wt(scene, 2, 'All under')} color={GRN} size={52}>all under 90°</Tag>
      <MarkIcon ok x={PX + 410} y={425} start={wt(scene, 2, 'All under')} />
      <Chime at={sec(scene, 1, 1.0)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const BREAD = '\\colorbox{#d5f6ea}{$\\text{middle}$}';
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const nlO = ease(f, t(5), 12) * (1 - ease(f, t(6), 10));
  const bar = prog(f, wt(scene, 5, 'Same range'), wt(scene, 5, 'Same range') + 22);
  const Y2 = 590;
  return (
    <Bg>
      <Stage>
        <NumLine y={Y2} o={nlO} />
        <NBar y={Y2} a={17} b={25} p={bar * nlO} />
        <NDot n={17} y={Y2} color={OK} o={nlO} />
        <NDot n={25} y={Y2} color={OK} o={nlO} />
      </Stage>
      {/* sandwich rows, left */}
      <Eq x={150} y={200} start={wt(scene, 0, 'sandwiched')} end={t(5)} tex={`x < ${BREAD} < 5x`} size={66} />
      <EqRev x={150} y={310} start={wt(scene, 1, 'If the middle')} revAt={wt(scene, 1, 'seven x')} end={t(5)} pre="x + x + 5x =" post="7x" size={62} />
      <EqRev x={150} y={400} start={wt(scene, 1, 'If it were')} revAt={wt(scene, 1, 'eleven x')} end={t(5)} pre="x + 5x + 5x =" post="11x" size={62} />
      <Eq x={150} y={520} start={wt(scene, 2, 'sits between')} end={t(5)} tex="7x < 180 < 11x" size={66} />
      {/* edges, right */}
      <EqRev x={PX} y={200} start={wt(scene, 3, 'Seven times twenty-five')} revAt={wt(scene, 3, 'one hundred seventy-five')} end={t(5)} pre="7 \cdot 25 =" post="175" size={62} />
      <MarkIcon ok x={PX + 420} y={212} start={wt(scene, 3, 'one hundred seventy-five')} end={t(5)} />
      <EqRev x={PX} y={290} start={wt(scene, 3, 'Seven times twenty-six')} revAt={wt(scene, 3, 'one hundred eighty-two')} end={t(5)} pre="7 \cdot 26 =" post="182" size={62} />
      <MarkIcon ok={false} x={PX + 420} y={302} start={wt(scene, 3, 'too big')} end={t(5)} />
      <Tag x={PX} y={390} start={wt(scene, 3, 'So x is')} end={t(5)} color={GRN} size={52}><Tex tex="x \le 25" size={56} /></Tag>
      <EqRev x={PX} y={500} start={wt(scene, 4, 'Eleven times sixteen')} revAt={wt(scene, 4, 'one hundred seventy-six')} end={t(5)} pre="11 \cdot 16 =" post="176" size={62} />
      <MarkIcon ok={false} x={PX + 460} y={512} start={wt(scene, 4, 'too small')} end={t(5)} />
      <EqRev x={PX} y={590} start={wt(scene, 4, 'Eleven times seventeen')} revAt={wt(scene, 4, 'one hundred eighty-seven')} end={t(5)} pre="11 \cdot 17 =" post="187" size={62} />
      <MarkIcon ok x={PX + 460} y={602} start={wt(scene, 4, 'one hundred eighty-seven')} end={t(5)} />
      {/* the same range */}
      <Tag x={380} y={200} start={wt(scene, 5, 'So x is at least')} end={t(6)} color={GRN} size={52}><Tex tex="x \ge 17" size={56} /></Tag>
      <Tag x={880} y={200} start={wt(scene, 5, 'So x is at least')} end={t(6)} color={GRN} size={52}><Tex tex="x \le 25" size={56} /></Tag>
      <Tag x={1000} y={330} center start={wt(scene, 5, 'same nine')} end={t(6)} color={OK} size={80}>9</Tag>
      {/* no ties */}
      <Eq x={300} y={260} start={wt(scene, 6, 'seven x')} end={t(7)} tex="7x = 180" size={72} />
      <Tag x={800} y={275} start={wt(scene, 6, 'No whole')} end={t(7)} color={RED} size={46}>no whole x</Tag>
      <Eq x={300} y={400} start={wt(scene, 6, 'eleven x')} end={t(7)} tex="11x = 180" size={72} />
      <Tag x={800} y={415} start={wt(scene, 6, 'No whole')} end={t(7)} color={RED} size={46}>no whole x</Tag>
      {/* when to use */}
      <Say x={1000} y={300} center start={wt(scene, 7, 'Pick the sandwich')} size={62} color={VIO}>trying values gets slow?</Say>
      <Say x={1000} y={420} center start={wt(scene, 7, 'A few quick')} size={76} color={GRN}>use the sandwich</Say>
    </Bg>
  );
};

// ---------- traps ----------
const TY = 640;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (a: number, b?: number) => win(f, a, b);
  const t1 = t(1), t2 = t(2), t3 = t(3), t4 = t(4), t5 = t(5);
  const seq = (n: number, a: number, k: number) => ease(f, a + 5 * (n - k), 6);
  return (
    <Bg>
      <Stage>
        <NumLine y={TY} />
        {/* E: the smallest angle, circled */}
        <NDot n={17} y={TY} color={OK} o={w(t(0, 0.1), t1)} ring={w(t(0, 0.3), t1)} />
        {/* B: the two ends */}
        <NDot n={17} y={TY} color={OK} o={w(wt(scene, 1, 'twenty-five'), t2)} />
        <NDot n={25} y={TY} color={OK} o={w(wt(scene, 1, 'twenty-five'), t2)} />
        {/* A: ends left out */}
        {[18, 19, 20, 21, 22, 23, 24].map((n) => (
          <NDot key={n} n={n} y={TY} color={OK} o={seq(n, wt(scene, 2, 'left out'), 18) * w(t2, t3)} />
        ))}
        <NDot n={17} y={TY} color={C.muted} hollow o={w(wt(scene, 2, 'left out'), t3)} />
        <NDot n={25} y={TY} color={C.muted} hollow o={w(wt(scene, 2, 'left out'), t3)} />
        {/* D: down to 16 */}
        {[17, 18, 19, 20, 21, 22, 23, 24, 25].map((n) => (
          <NDot key={n} n={n} y={TY} color={OK} o={w(wt(scene, 3, 'let x'), t5)} />
        ))}
        <NDot n={16} y={TY} color={OK} o={w(wt(scene, 3, 'down to'), t4)} />
        <NDot n={16} y={TY} color={RED} cross o={w(wt(scene, 4, 'sixteen'), t5)} />
        {/* the habit: both edges */}
        <NDot n={17} y={TY} color={OK} o={w(wt(scene, 5, 'test the'))} ring={w(wt(scene, 5, 'test the'))} />
        <NDot n={25} y={TY} color={OK} o={w(wt(scene, 5, 'test the'))} ring={w(wt(scene, 5, 'test the'))} />
      </Stage>
      {/* E */}
      <ChoiceChip x={160} y={180} letter="E" value="17" start={t(0, 0.05)} end={t1} size={64} />
      <Say x={470} y={190} start={wt(scene, 0, 'smallest')} end={t1} size={52} color={RED}>the smallest x, not the count</Say>
      {/* B */}
      <ChoiceChip x={160} y={180} letter="B" value="8" start={t1} end={t2} size={64} />
      <Eq x={160} y={310} start={wt(scene, 1, 'twenty-five minus')} end={t2} tex="25 - 17 = 8" size={72} />
      <Tag x={660} y={330} start={wt(scene, 1, 'forgot')} end={t2} color={RED} size={46}>forgot the + 1</Tag>
      {/* A */}
      <ChoiceChip x={160} y={180} letter="A" value="7" start={t2} end={t3} size={64} />
      <Say x={470} y={190} start={wt(scene, 2, 'left out')} end={t3} size={52} color={RED}>left out both ends</Say>
      {/* D */}
      <ChoiceChip x={160} y={180} letter="D" value="10" start={t3} end={t5} size={64} />
      <Say x={470} y={190} start={wt(scene, 3, 'let x')} end={t4} size={52} color={RED}>x goes down to 16</Say>
      {/* 16 fails */}
      <Eq x={160} y={310} start={wt(scene, 4, 'the middle')} end={t5} tex="\underset{\text{middle}}{84} > \underset{\text{biggest}}{80}" size={72} color={RED} />
      <MarkIcon ok={false} x={720} y={330} start={wt(scene, 4, 'bigger')} end={t5} />
      {/* habit */}
      <Say x={1000} y={260} center start={wt(scene, 5, 'always test')} size={64} color={GRN}>test the edge values</Say>
    </Bg>
  );
};

// ---------- variant ----------
const VAR_LBL: [string, string, string] = ['x', 'middle', '3x'];
const VCard: React.FC<{ start: number; y?: number; size?: number }> = ({ start, y = 150, size = 56 }) => (
  <Card x={PX} y={y} w={880} start={start} color={VIO} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.3, textAlign: 'center' }}>
    <div style={{ color: VIO, fontWeight: 900 }}>Your turn</div>
    Same rules, but the largest angle = 3 × smallest.
    <div style={{ color: GRN, fontWeight: 900 }}>How many triangles?</div>
  </Card>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lb = ease(f, wt(scene, 0, 'Same rules'), 10);
  return (
    <Bg>
      <Stage>
        <TriFig tri={SCH} labels={VAR_LBL} arcO={[lb, lb, lb]} labO={[lb, 0, lb]} />
      </Stage>
      <VCard start={at(scene, 0, 0.02)} y={240} />
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      <TriFig tri={SCH} labels={VAR_LBL} arcO={[1, 1, 1]} labO={[1, 0, 1]} />
    </Stage>
    <VCard start={-20} y={125} size={44} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '1440px 590px' }}>
      <Countdown scene={scene} seconds={5} x={1440} y={700} tick={TICK} />
    </div>
  </Bg>
);

// ---------- variant-answer ----------
const T36 = trueTri([36, 36, 108], BOX);
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const rev = sec(scene, 5, 0.02);
  const tri = ease(f, t(2), 12) * (1 - ease(f, t(4), 10));
  const redLab = ease(f, wt(scene, 3, 'Two angles'), 8);
  const lab36: [number, number, number] = [ease(f, wt(scene, 2, 'thirty-six, thirty-six'), 8), ease(f, wt(scene, 2, 'thirty-six, thirty-six'), 8), ease(f, wt(scene, 2, 'one hundred eight'), 8)];
  return (
    <Bg>
      <Stage>
        <TriFig tri={T36} labels={['36°', '36°', '108°']} o={tri} arcO={[1, 1, 1]} labO={lab36} flash={0} labColor={[redLab > 0.5 ? RED : VIO, redLab > 0.5 ? RED : INK, GRN]} />
      </Stage>
      {/* sandwich rows */}
      <Eq x={150} y={200} start={wt(scene, 0, 'sandwiched')} end={t(2)} tex="x < \text{middle} < 3x" size={66} />
      <Eq x={150} y={310} start={wt(scene, 0, 'So one hundred')} end={t(2)} tex="x + x + 3x = 5x" size={62} />
      <Eq x={150} y={400} start={wt(scene, 0, 'between five x')} end={t(2)} tex="x + 3x + 3x = 7x" size={62} />
      <Eq x={150} y={520} start={wt(scene, 0, 'and seven x')} end={t(2)} tex="5x < 180 < 7x" size={66} />
      {/* edges */}
      <EqRev x={PX} y={200} start={wt(scene, 1, 'Seven times twenty-five')} revAt={wt(scene, 1, 'one hundred seventy-five')} end={t(2)} pre="7 \cdot 25 =" post="175" size={62} />
      <MarkIcon ok={false} x={PX + 420} y={212} start={wt(scene, 1, 'too small')} end={t(2)} />
      <EqRev x={PX} y={290} start={wt(scene, 1, 'Seven times twenty-six')} revAt={wt(scene, 1, 'one hundred eighty-two')} end={t(2)} pre="7 \cdot 26 =" post="182" size={62} />
      <MarkIcon ok x={PX + 420} y={302} start={wt(scene, 1, 'So x starts')} end={t(2)} />
      <Tag x={PX} y={390} start={wt(scene, 1, 'So x starts')} end={t(2)} color={GRN} size={52}><Tex tex="x \ge 26" size={56} /></Tag>
      {/* the tie */}
      <Eq x={PX} y={200} start={wt(scene, 2, 'Five times thirty-six')} end={t(4)} tex="5 \cdot 36 = 180" size={66} />
      <Tag x={PX} y={300} start={wt(scene, 2, 'not below')} end={t(4)} color={AMB} size={46}>not below 180</Tag>
      <Tag x={PX} y={400} start={wt(scene, 3, 'must be different')} end={t(4)} color={RED} size={50}>must be different</Tag>
      <MarkIcon ok={false} x={PX + 520} y={400} start={wt(scene, 3, 'must be different')} end={t(4)} />
      <Tag x={PX} y={510} start={wt(scene, 3, 'So x stops')} end={t(4)} color={GRN} size={52}><Tex tex="x \le 35" size={56} /></Tag>
      {/* count */}
      <Tag x={PX} y={190} start={t(4, 0.02)} color={GRN} size={52}><Tex tex="x \ge 26" size={56} /></Tag>
      <Tag x={PX + 330} y={190} start={t(4, 0.1)} color={GRN} size={52}><Tex tex="x \le 35" size={56} /></Tag>
      <EqRev x={PX} y={320} start={wt(scene, 4, 'Thirty-five')} revAt={rev} pre="35 - 26 + 1 =" post="10" size={84} postColor={GRN} />
      <Eq x={PX} y={320} start={wt(scene, 4, 'Thirty-five')} end={rev} tex="\phantom{35 - 26 + 1 =}\ ?" size={84} color={AMB} />
      <Confetti x={1400} y={620} start={rev} seed={29} />
      <Badge x={1400} y={620} start={rev} text="10" />
      <Chime at={sec(scene, 5, 0.9)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <Bg>
      <Stage>
        <TriFig tri={SCH} labels={SCH_LBL} arcO={[1, 1, 1]} labO={[1, 0, 1]} />
      </Stage>
      <Tag x={PX} y={220} start={wt(scene, 0, 'name the smallest')} end={t(1)} color={VIO} size={50}>1 · name the smallest: x</Tag>
      <Tag x={PX} y={340} start={wt(scene, 0, 'write the others')} end={t(1)} color={AMB} size={50}>2 · write the others with x</Tag>
      <Tag x={PX} y={460} start={wt(scene, 0, 'then keep')} end={t(1)} color={GRN} size={50}>3 · keep them in order</Tag>
      <Tag x={PX} y={220} start={wt(scene, 1, 'two edges')} color={VIO} size={50}>two edges</Tag>
      <Tag x={PX} y={340} start={wt(scene, 1, 'Test each')} color={AMB} size={50}>test each edge</Tag>
      <Tag x={PX} y={460} start={wt(scene, 1, 'count both ends')} color={GRN} size={50}>count both ends</Tag>
      <SignOff start={t(2, 0.1)} text="Keep those angles in order!" />
      {f < 0 ? null : null}
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': SolSetup,
  'sol1-try': SolTry,
  'sol1-edges': SolEdges,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);
export type { Scene, Tri };

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">5× the</span>, <span key="b">Smallest,</span>, <span key="c" style={{ color: GRN }}>Still</span>, <span key="d" style={{ color: GRN }}>Acute?</span>]}>
    <svg viewBox="50 120 950 620" style={{ width: '100%', height: '100%' }}>
      <TriFig tri={SCH} labels={SCH_LBL} arcO={[1, 0, 1]} labO={[1, 0, 1]} labSize={120} labD={0.85} />
    </svg>
  </ThumbFrame>
);
