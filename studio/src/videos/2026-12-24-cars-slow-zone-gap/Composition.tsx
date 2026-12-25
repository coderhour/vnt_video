import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { useCurrentFrame } from 'remotion';
import { C } from '../../lib/theme';
import { Card, Chime, Chip, FB, MUTED, SLUG, TICK, TexRow, Tick, Txt } from './kit';
import { AMBER, BLUE3, Bracket, Car, GREEN, NameTag, NoPass, OKC, PURPLE, RED, Speed, Stage, Zone, track } from './parts';

export { SLUG };

const L = at;
const VALS: [string, string][] = [['A', '2'], ['B', '8'], ['C', '12'], ['D', '20'], ['E', '24']];
const AMBER_DK = '#b45309';
const BLUE_DK = '#1d4ed8';
const PX = 16; // px per meter (main figure)
const LINE = 1000; // where the zone begins

const Choices: React.FC<{ y?: number; start: number; step?: number; on?: number[]; hi?: (i: number) => number }> = ({ y = 760, start, step = 0, hi }) => (
  <>
    {VALS.map(([l, v], i) => (
      <span key={l}>
        <Chip x={260 + i * 280} y={y} start={start + i * step} color={C.ink} size={48}>{l} · {v}</Chip>
        {hi && <Chip x={260 + i * 280} y={y} start={hi(i)} end={hi(i) + 40} color={C.blue} solid size={48}>{l} · {v}</Chip>}
      </span>
    ))}
  </>
);

const ZoneSign: React.FC<{ start: number; end?: number; text?: string; color?: string; x?: number; y?: number }> = ({ start, end, text = 'slow zone · 12 m/s', color = AMBER_DK, x = 1040, y = 340 }) => (
  <Txt x={x} y={y} start={start} end={end} size={52} color={color} weight={900}>{text}</Txt>
);

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Zone start={4} />
      <Car front={LINE - PX * 40} color={PURPLE} start={2} />
      <Car front={LINE + 60} color={GREEN} start={2} brake />
      <Speed x={LINE - PX * 40 - 40} label="20 m/s" start={L(scene, 0, 0.2)} />
    </Stage>
    <ZoneSign start={L(scene, 0, 0.3)} text="slow zone: 12 m/s" />
    <Chip x={620} y={130} start={L(scene, 0, 0.55)} color={RED} size={80}>space between cars?</Chip>
  </>
);

// ================================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = track(f, [[L(scene, 3, 0.2), LINE], [L(scene, 3, 0.6), LINE + 250]]);
  return (
    <>
      <Stage>
        <Zone start={L(scene, 3, 0.1)} />
        <Car front={LINE - PX * 40} color={PURPLE} end={L(scene, 3, 0.15)} />
        <Car front={g} color={GREEN} brake={f > L(scene, 3, 0.3)} />
        <Bracket x1={LINE - PX * 40} x2={LINE} label="40 m" color={C.ink} start={L(scene, 2, 0.6)} end={L(scene, 3, 0.1)} />
        <Bracket x1={g - 330} x2={g} label="? m" color={RED} fade start={L(scene, 5, 0.3)} />
      <Speed x={LINE - PX * 40 - 40} label="20 m/s" start={L(scene, 1, 0.6)} end={L(scene, 3, 0.15)} />
      <Speed x={LINE - 40} label="20 m/s" start={L(scene, 1, 0.75)} end={L(scene, 3, 0.15)} />
      <NoPass x={1560} y={250} start={L(scene, 4, 0.2)} />
      </Stage>
      <Txt x={260} y={112} start={6} end={L(scene, 1, 0.5)} size={50} color={MUTED}>cars in a line: 20 m/s</Txt>
      <Txt x={260} y={112} start={L(scene, 1, 0.5)} size={50}>cars in a line: 20 m/s</Txt>
      <Txt x={260} y={165} start={6} end={L(scene, 2, 0.4)} size={50} color={MUTED}>front to front: 40 m</Txt>
      <Txt x={260} y={165} start={L(scene, 2, 0.4)} size={50}>front to front: 40 m</Txt>
      <ZoneSign start={L(scene, 3, 0.45)} />
      <Txt x={260} y={218} start={6} end={L(scene, 3, 0.5)} size={50} color={MUTED}>in the zone: 12 m/s</Txt>
      <Txt x={260} y={218} start={L(scene, 3, 0.5)} size={50} color={AMBER_DK}>in the zone: 12 m/s</Txt>
      <Chip x={900} y={200} start={L(scene, 4, 0.5)} color={C.ink} size={44}>in as fast as they arrive</Chip>
      <Txt x={260} y={271} start={6} end={L(scene, 5, 0.1)} size={50} color={MUTED}>space in the zone: ?</Txt>
      <Txt x={260} y={271} start={L(scene, 5, 0.1)} size={50} color={RED}>space in the zone: ?</Txt>
      <Choices start={8} hi={(i) => L(scene, 6, 0.1 + 0.13 * i)} />
    </>
  );
};

// ================================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hot = L(scene, 1, 0.35);
  return (
    <>
      <Stage>
        <Zone start={-30} hot={hot} />
        <Car front={LINE - PX * 40} color={PURPLE} start={-30} />
        <Car front={LINE} color={GREEN} start={-30} brake={f > hot} />
      </Stage>
      <Txt x={260} y={110} start={L(scene, 0, 0.1)} size={60}>measure <span style={{ color: GREEN }}>flag</span> to <span style={{ color: PURPLE }}>flag</span></Txt>
      <Txt x={260} y={190} start={L(scene, 0, 0.55)} size={52} color={MUTED}>car length does not matter</Txt>
      <Txt x={260} y={270} start={L(scene, 1, 0.1)} size={56}>no waiting at the edge:</Txt>
      <Txt x={260} y={345} start={L(scene, 1, 0.35)} size={56} color={AMBER_DK}>slow down when the front arrives</Txt>
      <Card x={260} y={700} w={1300} start={L(scene, 1, 0.65)} size={52} color={C.green}>space in the zone: front to front = ?</Card>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Zone start={-30} />
      <Car front={LINE + 250} color={GREEN} start={-30} brake />
    </Stage>
    <Txt x={200} y={120} start={-30} size={56}>20 m/s · 40 m front to front</Txt>
    <Txt x={200} y={205} start={-30} size={56} color={AMBER_DK}>slow zone: 12 m/s</Txt>
    <Txt x={200} y={290} start={-30} size={56} color={RED}>space in the zone: ?</Txt>
    <Choices start={-30} />
    <Countdown scene={scene} seconds={5} x={1500} y={390} tick={TICK} />
  </>
);

// ================================================================ solution 1
const Follow: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Zone start={-30} hot={L(scene, 1, 0.5)} />
      <Car front={LINE - PX * 40} color={PURPLE} start={-30} />
      <Car front={LINE} color={GREEN} start={-30} />
      <Bracket x1={LINE - PX * 40} x2={LINE} label="40 m" start={L(scene, 2, 0.3)} />
      <NameTag x={LINE - PX * 40} label="Purple" color={PURPLE} start={L(scene, 0, 0.55)} end={L(scene, 2, 0.4)} />
      <NameTag x={LINE} label="Green" color={GREEN} start={L(scene, 0, 0.35)} end={L(scene, 2, 0.4)} />
      <Speed x={LINE - PX * 40 - 40} label="20 m/s" start={L(scene, 2, 0.5)} end={L(scene, 3, 0.3)} />
    </Stage>
    <Txt x={LINE - 560} y={150} start={L(scene, 1, 0.55)} end={L(scene, 3, 0.2)} size={52} color={AMBER_DK}>Green's front is at the line</Txt>
    <TexRow x={260} y={140} tex="\dfrac{40\text{ m}}{20\text{ m/s}} = 2\text{ s}" size={72} start={L(scene, 3, 0.35)} />
    <Txt x={1100} y={160} start={L(scene, 3, 0.7)} size={52} color={MUTED}>2 seconds to the line</Txt>
  </>
);

const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.2);
  const t1 = L(scene, 2, 0);
  const pro = track(f, [[t0, 0], [t1, 1]]); // 0..2 s
  const p = track(f, [[t0, LINE - PX * 40], [t1, LINE]]);
  const g = track(f, [[t0, LINE], [t1, LINE + 24 * PX], [L(scene, 4, 0.1), LINE + 24 * PX], [L(scene, 4, 0.9), LINE + 24 * PX + 456 - 384]]);
  // after the answer both move on at the same speed (G ends at 1840)
  const move = track(f, [[L(scene, 4, 0.1), 0], [L(scene, 4, 0.9), 456]]);
  const pp = p + move;
  const gg = LINE + (track(f, [[t0, 0], [t1, 24 * PX]])) + move;
  void g; void pro;
  const third = L(scene, 5, 0.25);
  return (
    <>
      <Stage>
        <Zone start={-30} />
        <Car front={pp} color={PURPLE} start={-30} brake={f > t1} />
        <Car front={gg} color={GREEN} start={-30} brake />
        <Car front={gg - 2 * 24 * PX} color={BLUE3} start={third} brake />
        <Bracket x1={LINE} x2={LINE + 24 * PX} label="2 × 12 = ?" color={C.ink} start={L(scene, 2, 0.45)} end={L(scene, 3, 0.15)} size={52} />
        <Bracket x1={LINE} x2={LINE + 24 * PX} label="24 m" color={OKC} start={L(scene, 3, 0.15)} end={L(scene, 4, 0.1)} size={56} />
        <Bracket x1={pp} x2={gg} label="24 m" color={OKC} start={L(scene, 4, 0.12)} size={52} />
        <Bracket x1={gg - 24 * PX * 2} x2={gg - 24 * PX} label="24 m" color={OKC} start={third + 6} size={52} />
      <Speed x={gg - 40} label="12 m/s" color={AMBER_DK} start={L(scene, 0, 0.5)} end={L(scene, 2, 0.1)} y={380} />
      <Speed x={pp - 40} label="20 m/s" start={L(scene, 0, 0.3)} end={L(scene, 2, 0.1)} y={380} />
      </Stage>
      <Txt x={260} y={110} start={L(scene, 0, 0.3)} end={L(scene, 2, 0.4)} size={60}>2 seconds</Txt>
      <TexRow x={260} y={110} tex="2 \times 12 = ?" size={72} start={L(scene, 2, 0.45)} end={L(scene, 3, 0.1)} />
      <TexRow x={260} y={110} tex="2 \times 12 = 24" size={72} start={L(scene, 3, 0.1)} end={L(scene, 4, 0.1)} color={OKC} />
      <Chip x={1250} y={110} start={L(scene, 3, 0.5)} color={C.green} solid size={60}>E · 24</Chip>
      <Tick x={1560} y={118} start={L(scene, 3, 0.6)} end={L(scene, 4, 0.1)} />
      <Chime at={L(scene, 3, 0.8)} />
      <Txt x={260} y={110} start={L(scene, 4, 0.2)} end={L(scene, 5, 0)} size={56}>same speed, same space</Txt>
      <Txt x={260} y={110} start={L(scene, 5, 0.1)} size={56}>every space in the zone: 24 m</Txt>
    </>
  );
};

// ================================================================ solution 2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = LINE - PX * 40;
  const m0 = L(scene, 1, 0.6);
  const m1 = L(scene, 2, 0.5);
  const p = track(f, [[m0, X0], [m1, LINE]]);
  const g = track(f, [[m0, LINE], [m1, LINE + 24 * PX]]);
  const k = L(scene, 1, 0.8);
  const k2 = L(scene, 2, 0.15);
  return (
    <>
      <Stage>
        <Zone start={-30} />
        <Car front={p} color={PURPLE} start={-30} />
        <Car front={g} color={GREEN} start={-30} brake />
        <Bracket x1={p} x2={g} label="40 m" start={L(scene, 0, 0.4)} end={k} />
        <Bracket x1={p} x2={g} label="32 m" start={k} end={k2} />
        <Bracket x1={p} x2={g} label="24 m" color={OKC} start={L(scene, 3, 0.1)} size={56} />
        <Bracket x1={LINE - 128} x2={LINE} y={730} label="8 m" color={RED} start={L(scene, 2, 0.35)} end={L(scene, 3, 0.3)} size={48} />
        <Bracket x1={LINE - 256} x2={LINE - 128} y={730} label="8 m" color={RED} start={L(scene, 2, 0.6)} end={L(scene, 3, 0.3)} size={48} />
        <Bracket x1={LINE - 256} x2={LINE} y={730} label="16 m" color={RED} start={L(scene, 3, 0.3)} end={L(scene, 4, 0)} size={50} dy={120} />
        <Speed x={p - 40} label="20 m/s" start={L(scene, 1, 0.1)} end={L(scene, 2, 0.5)} />
        <Speed x={g + 130} label="12 m/s" color={AMBER_DK} start={L(scene, 1, 0.1)} end={L(scene, 2, 0.5)} />
      </Stage>
      <Txt x={260} y={110} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)} size={60}>40 m, then it shrinks</Txt>
      <TexRow x={260} y={110} tex="20 - 12 = 8 \text{ m each second}" size={64} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} />
      <TexRow x={260} y={110} tex="8 + 8 = 16 \text{ m smaller}" size={64} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} />
      <TexRow x={260} y={110} tex="40 - 16 = 24" size={72} start={L(scene, 3, 0.1)} end={L(scene, 4, 0)} color={OKC} />
      <Card x={260} y={160} w={1400} start={L(scene, 4, 0.3)} size={52} color={C.blue}>the gap shrinks, so the cars bunch up</Card>
    </>
  );
};

// ================================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const turn = [L(scene, 0, 0.1), L(scene, 1, 0.1), L(scene, 3, 0.1), L(scene, 5, 0.1), 0]; // E is right: never red
  const sec = (a: number, b: number) => ({ start: L(scene, a, 0.1), end: L(scene, b, 0) });
  return (
    <>
      {VALS.map(([l, v], i) => (
        <span key={l}>
          <Chip x={260 + i * 280} y={130} start={-30} end={turn[i] || undefined} color={C.ink} size={48}>{l} · {v}</Chip>
          {turn[i] > 0 && <Chip x={260 + i * 280} y={130} start={turn[i]} color={RED} solid size={48}>{l} · {v}</Chip>}
        </span>
      ))}
      {/* A: seconds */}
      <TexRow x={260} y={300} tex="\dfrac{40\text{ m}}{20\text{ m/s}} = 2\text{ s}" size={72} {...sec(0, 1)} />
      <Txt x={260} y={520} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} size={52} color={RED}>that is seconds, not meters</Txt>
      {/* B: speed difference */}
      <TexRow x={260} y={300} tex="20 - 12 = 8" size={80} {...sec(1, 3)} />
      <Txt x={260} y={450} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} size={52} color={RED}>8 m is what Purple gains in 1 second</Txt>
      <Txt x={260} y={540} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)} size={52} color={RED}>not the space left</Txt>
      {/* C: one second */}
      <TexRow x={260} y={300} tex="1 \times 12 = 12" size={80} start={L(scene, 3, 0.1)} end={L(scene, 5, 0)} />
      <Txt x={260} y={450} start={L(scene, 3, 0.55)} end={L(scene, 5, 0)} size={52} color={RED}>that is one second of driving</Txt>
      <TexRow x={260} y={540} tex="2 \times 12 = 24" size={72} start={L(scene, 4, 0.35)} end={L(scene, 5, 0)} color={OKC} />
      {/* D: half of 40 */}
      <TexRow x={260} y={300} tex="40 \div 2 = 20" size={80} start={L(scene, 5, 0.1)} />
      <TexRow x={260} y={440} tex="20 \div 2 = 10 \ne 12" size={72} start={L(scene, 6, 0.35)} color={RED} />
      <Txt x={260} y={570} start={L(scene, 6, 0.6)} size={52} color={RED}>the speed did not halve: it is 12</Txt>
    </>
  );
};

// ================================================================ variant
const V8 = 8; // px per meter in the variant figures
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Zone start={L(scene, 2, 0.3)} tint={BLUE3} />
      <Car front={LINE - 45 * V8} color={PURPLE} start={L(scene, 0, 0.1)} end={L(scene, 2, 0.3)} />
      <Car front={LINE} color={GREEN} start={L(scene, 0, 0.1)} end={L(scene, 2, 0.3)} />
      <Speed x={LINE - 45 * V8 - 40} label="15 m/s" start={L(scene, 1, 0.1)} end={L(scene, 2, 0.3)} />
      <Bracket x1={LINE - 45 * V8} x2={LINE} label="45 m" start={L(scene, 1, 0.2)} end={L(scene, 2, 0.3)} />
      <Car front={LINE + 250} color={GREEN} start={L(scene, 2, 0.3)} />
      <Bracket x1={LINE + 250 - 330} x2={LINE + 250} label="? m" color={RED} fade start={L(scene, 3, 0.3)} />
    </Stage>
    <Txt x={260} y={110} start={L(scene, 0, 0.3)} size={60}>this time the cars speed up</Txt>
    <Txt x={260} y={200} start={L(scene, 1, 0.2)} size={60}>15 m/s · fronts 45 m apart</Txt>
    <ZoneSign start={L(scene, 2, 0.4)} text="fast zone · 25 m/s" color={BLUE_DK} />
    <Txt x={260} y={290} start={L(scene, 3, 0.1)} size={60} color={RED}>space in the fast zone: ?</Txt>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Zone start={-30} tint={BLUE3} />
      <Car front={LINE + 250} color={GREEN} start={-30} />
    </Stage>
    <Txt x={200} y={120} start={-30} size={56}>15 m/s · 45 m front to front</Txt>
    <Txt x={200} y={205} start={-30} size={56} color={BLUE_DK}>fast zone: 25 m/s</Txt>
    <Txt x={200} y={290} start={-30} size={56} color={RED}>space in the fast zone: ?</Txt>
    <Countdown scene={scene} seconds={5} x={1500} y={390} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.3);
  const t1 = L(scene, 1, 0);
  const t2 = L(scene, 1, 0.55);
  const p = track(f, [[t0, LINE - V8 * 45], [t1, LINE]]);
  const g = track(f, [[t0, LINE], [t1, LINE + 75 * V8]]);
  return (
    <>
      <Stage>
        <Zone start={-30} tint={BLUE3} />
        <Car front={p} color={PURPLE} start={-30} />
        <Car front={g} color={GREEN} start={-30} />
        <Bracket x1={LINE - V8 * 45} x2={LINE} label="45 m" start={L(scene, 0, 0.1)} end={t1} />
        <Bracket x1={LINE} x2={LINE + 75 * V8} label="3 × 25 = ?" start={t2} end={L(scene, 2, 0.1)} size={52} />
        <Bracket x1={LINE} x2={LINE + 75 * V8} label="75 m" color={OKC} start={L(scene, 2, 0.1)} size={56} />
      </Stage>
      <TexRow x={260} y={150} tex="\dfrac{45\text{ m}}{15\text{ m/s}} = 3\text{ s}" size={72} start={L(scene, 0, 0.35)} end={L(scene, 1, 0.5)} />
      <TexRow x={260} y={110} tex="3 \times 25 = ?" size={72} start={L(scene, 1, 0.5)} end={L(scene, 2, 0.1)} />
      <TexRow x={260} y={110} tex="3 \times 25 = 75" size={72} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} color={OKC} />
      <Chime at={L(scene, 2, 0.8)} />
      <Txt x={260} y={110} start={L(scene, 3, 0.1)} size={56}>still 3 seconds apart, more road</Txt>
    </>
  );
};

// ================================================================ recap
const Mini: React.FC<{ y: number; gap: number; n: number; start: number; color: string; label: string; tint: string }> = ({ y, gap, n, start, color, label, tint }) => (
  <>
    <FB x={260} y={y - 28} start={start}><span style={{ fontSize: 52, fontWeight: 900, color: tint }}>{label}</span></FB>
    <svg style={{ position: 'absolute', left: 0, top: y - 604 + 40 }} width={1920} height={700} viewBox="0 0 1920 700">
      {Array.from({ length: n }, (_, k) => k).map((k) => <MiniCar key={k} front={1700 - k * gap} color={color} start={start + 3 * k} />)}
    </svg>
  </>
);
const MiniCar: React.FC<{ front: number; color: string; start: number }> = ({ front, color, start }) => <Car front={front} color={color} start={start} small flag={false} />;

const Recap: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={260} y={110} tex="\text{space} = \text{speed} \times \text{time gap}" size={68} start={L(scene, 0, 0.35)} />
    <Txt x={260} y={230} start={L(scene, 0, 0.7)} size={52} color={C.blue}>the time gap stays the same</Txt>
    <Mini y={480} gap={180} n={4} start={L(scene, 1, 0.1)} color={AMBER} label="slow: bunched up" tint={AMBER_DK} />
    <Mini y={700} gap={380} n={3} start={L(scene, 1, 0.55)} color={BLUE3} label="fast: spread out" tint={BLUE_DK} />
    <SignOff start={L(scene, 2, 0.5)} text="Enjoy the ride!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-follow': Follow,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: two cars 40 m apart before the line, one car in the zone with a fading "?" bracket. Hook "Mind the Space". */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Mind the</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>Space</span>]}>
    <svg width={640} height={480} viewBox="0 0 640 480">
      <rect x={330} y={150} width={310} height={200} fill={AMBER} opacity={0.18} />
      <line x1={330} x2={330} y1={130} y2={370} stroke={AMBER} strokeWidth={8} strokeDasharray="18 12" />
      <line x1={0} x2={640} y1={330} y2={330} stroke="#cbd5e1" strokeWidth={8} />
      <g transform="translate(0 0) scale(1)">
        <ThumbCar front={120} color={PURPLE} />
        <ThumbCar front={330} color={GREEN} />
      </g>
      <line x1={120} x2={330} y1={400} y2={400} stroke="#333" strokeWidth={9} strokeLinecap="round" />
      <line x1={120} x2={120} y1={384} y2={416} stroke="#333" strokeWidth={9} strokeLinecap="round" />
      <line x1={330} x2={330} y1={384} y2={416} stroke="#333" strokeWidth={9} strokeLinecap="round" />
      <text x={225} y={462} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={56} fill="#333">40 m</text>
      <text x={480} y={420} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={110} fill={RED}>?</text>
    </svg>
  </ThumbFrame>
);
const ThumbCar: React.FC<{ front: number; color: string }> = ({ front, color }) => (
  <g transform={`translate(${front} 330) scale(1.3) translate(${-front} -604)`}>
    <Car front={front} color={color} start={-30} />
  </g>
);
