import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Choices, Mark } from '../../lib/ui';
import {
  AnswerPill, BigLamp, Card, DGREY, L, Lamp, LampGrid, LampRow, Marks, ORANGE, Pic, pr, PURPLE, SLUG, SmallCountdown, Strip, Sup, Txt,
} from './parts';
import type { Press, St } from './parts';

export { SLUG };

const RED = C.red, GRN = C.green;
const Q = 'A 4×4 grid of lamps starts all off. A move switches every lamp in one row, or every lamp in one column. How many different on-off patterns can appear, counting the starting one?';
const QV = 'Now 3 rows and 4 columns of lamps, all off. A move still switches one whole row or one whole column. How many different patterns can appear, counting the starting one?';
const CH = ['32', '64', '128', '256', '65536'];
const stOf = (map: Record<number, St>, dflt: St = 'und') => (b: number) => map[b] ?? dflt;
const only = (pressed: number[], skip: St = 'skip') => (b: number): St => (pressed.includes(b) ? 'press' : skip);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const presses = [pr('r', 2, L(scene, 0, 0.4)), pr('c', 3, L(scene, 0, 0.72))];
  return (
    <>
      <LampGrid tx={435} presses={presses} />
      <Txt x={1250} w={630} y={400} start={L(scene, 1, 0.1)} size={54} color={PURPLE} weight={900}>200: more or fewer?</Txt>
      <Txt x={1250} w={630} y={480} start={L(scene, 1, 0.6)} size={64} weight={900}>Guess now!</Txt>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tx = 435 * (1 - ease(f, 0, 18));
  return (
    <>
      <LampGrid tx={tx} outs={[{ k: 'r', i: 3, from: L(scene, 1, 0.3), to: L(scene, 1, 0.65) }, { k: 'c', i: 2, from: L(scene, 1, 0.65), to: L(scene, 2, 0) }]} />
      <Card x={1000} w={880} y={190} start={0} size={44} color={C.primary} style={{ fontWeight: 700 }}>
        A 4×4 grid of lamps starts all off. A move switches every lamp in one row, or every lamp in one column. How many{' '}
        <Mark on={L(scene, 2, 0.2)}>different</Mark> on-off patterns can appear, <Mark on={L(scene, 2, 0.55)}>counting the starting one</Mark>?
      </Card>
      <Choices x={820} y={600} start={(i) => [L(scene, 3, 0.25), L(scene, 3, 0.55), L(scene, 3, 0.85), L(scene, 4, 0.1), L(scene, 4, 0.55)][i]} items={CH} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const presses = [pr('r', 1, L(scene, 1, 0.15)), pr('c', 1, L(scene, 1, 0.45))];
  return (
    <>
      <LampGrid presses={presses} rings={[{ r: 1, c: 1, from: L(scene, 1, 0.7), to: l2, color: RED }]} />
      <BigLamp x={1400} y={430} flips={[L(scene, 0, 0.35), L(scene, 0, 0.72)]} end={l1} />
      <Txt y={610} x={1000} w={880} start={L(scene, 0, 0.3)} end={l1} size={56} align="center" color={C.muted}>flip = off ⇄ on</Txt>
      <Txt y={330} start={L(scene, 1, 0.7)} end={l2} size={56} color={RED}>corner lamp: 2 flips → off</Txt>
      <Card y={240} start={l2 + 4} size={52} color={PURPLE}>How many different pictures?</Card>
      <Pic x={1020} y={380} rows={['....', '....', '....', '....']} start={L(scene, 2, 0.4)} />
      <Pic x={1320} y={380} rows={['####', '....', '....', '....']} start={L(scene, 2, 0.6)} />
      <Pic x={1620} y={380} rows={['.###', '#...', '#...', '#...']} start={L(scene, 2, 0.8)} />
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <LampGrid />
    <Card x={1000} w={880} y={190} start={-99} size={38} color={C.primary} style={{ fontWeight: 700 }}>{Q}</Card>
    <Choices x={820} y={470} start={() => -99} items={CH} />
    <SmallCountdown scene={scene} x={1440} y={710} s={0.5} />
  </>
);

// ============================================================ sol1-plans
const SolPlans: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const presses = [pr('r', 2, L(scene, 1, 0.12)), pr('r', 2, L(scene, 1, 0.5))];
  const flick = (b: number, f: number): St => {
    const a = L(scene, 2, 0.45), z = L(scene, 2, 0.75);
    if (f < a) return 'und';
    if (f < z) return (Math.floor((f - a) / 6) + b) % 2 ? 'press' : 'skip';
    return 'q';
  };
  return (
    <>
      <LampGrid presses={presses} />
      <Pic x={1020} y={250} rows={['.###', '#...', '#...', '#...']} start={L(scene, 0, 0.2)} end={l1} />
      <Pic x={1380} y={250} rows={['.###', '#...', '#...', '#...']} start={L(scene, 0, 0.5)} end={l1} />
      <Txt x={948} w={380} y={480} start={L(scene, 0, 0.2)} end={l1} size={38} align="center">row 1, then col 1</Txt>
      <Txt x={1308} w={380} y={480} start={L(scene, 0, 0.5)} end={l1} size={38} align="center">col 1, then row 1</Txt>
      <Txt y={560} start={L(scene, 0, 0.75)} end={l1} size={52} color={PURPLE}>odd flips = on</Txt>
      <Card y={300} start={L(scene, 1, 0.6)} end={l2} size={56} color={PURPLE}>press or skip</Card>
      <Strip y={300} st={flick} from={l2} labels twos={L(scene, 2, 0.75)} />
      <Txt y={450} start={l3} size={72} weight={900}>2<Sup>8</Sup> = <span style={{ color: PURPLE }}>256</span> plans</Txt>
      <Txt x={1050} w={300} y={560} start={l4} size={52} color={PURPLE}>plans</Txt>
      <Txt x={1500} w={360} y={560} start={l4} size={52} color={C.primary}>patterns</Txt>
      <Card x={1050} w={300} y={640} start={L(scene, 4, 0.15)} size={44} color={PURPLE}>plan 1</Card>
      <Card x={1050} w={300} y={730} start={L(scene, 4, 0.3)} size={44} color={PURPLE}>plan 2</Card>
      <Txt x={1360} w={120} y={660} start={L(scene, 4, 0.5)} size={80} color={C.muted} align="center">→</Txt>
      <Txt x={1500} w={200} y={660} start={L(scene, 4, 0.6)} size={120} color={RED} weight={900}>?</Txt>
    </>
  );
};

// ============================================================ sol1-pairs
const SolPairs: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const presses: Press[] = [
    ...[1, 2, 3, 4].map((i) => pr('r', i, l(0, 0.1 + 0.18 * (i - 1)))),
    ...[1, 2, 3, 4].map((i) => pr('c', i, l(1, 0.1 + 0.2 * (i - 1)))),
    pr('r', 1, l(3, 0.45)),
    ...[1, 2, 3, 4].flatMap((i) => [pr('r', i, l(4, 0.35)), pr('c', i, l(4, 0.35))]),
  ];
  const resets = [l(3, 0.05)];
  const A = (b: number, f: number): St => (f < l(3, 0.15) ? 'und' : b === 0 ? 'press' : 'skip');
  const B = (b: number, f: number): St => (b === 0 ? (f < l(5, 0.5) ? 'x2' : 'skip') : 'press');
  const tick = (b: number) => ({ b, from: l(6, 0.2 + 0.05 * b), sym: '≠', color: ORANGE });
  return (
    <>
      <LampGrid presses={presses} resets={resets} />
      <Card y={300} start={l(2, 0.15)} end={l(3, 0)} size={50} color={PURPLE}>all 8 pressed = nothing changes</Card>
      <Strip y={300} st={A} from={l(3, 0.15)} labels />
      <Strip y={450} st={B} from={l(5, 0.1)} />
      <Marks y={375} items={[0, 1, 2, 3, 4, 5, 6, 7].map(tick)} size={52} />
      <Txt y={600} start={l(6, 0.55)} size={56} color={ORANGE}>opposite plans</Txt>
      <Txt y={700} start={l(6, 0.7)} size={56} color={C.primary}>← one picture</Txt>
    </>
  );
};

// ============================================================ sol1-two
const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const A = (b: number): St => (b === 0 ? 'q' : 'und');
  const eq = (b: number, from: number, to?: number) => ({ b, from, to, sym: '=', color: GRN });
  const ne = (b: number, from: number) => ({ b, from, to: l(5, 0), sym: '≠', color: ORANGE });
  const items = [
    eq(0, l(1, 0.5), l(3, 0.5)),
    ...[4, 5, 6, 7].map((b, n) => eq(b, l(2, 0.12 + 0.06 * n), l(3, 0.5))),
    ...[1, 2, 3].map((b, n) => eq(b, l(2, 0.62 + 0.1 * n), l(3, 0.5))),
    ne(0, l(3, 0.6)),
    ...[4, 5, 6, 7].map((b, n) => ne(b, l(4, 0.1 + 0.07 * n))),
    ...[1, 2, 3].map((b, n) => ne(b, l(4, 0.5 + 0.1 * n))),
  ];
  const lo = ease(f, l(0, 0.3), 10) * (1 - ease(f, l(1, 0), 8));
  return (
    <>
      <LampGrid rings={[{ r: 2, c: 3, from: l(0, 0.1), to: l(1, 0), color: RED }]} outs={[{ k: 'r', i: 1, from: l(2, 0.05), to: l(3, 0) }]} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: lo }}>
        <line x1={206} y1={430} x2={mxx(3) - 52} y2={430} stroke={PURPLE} strokeWidth={5} strokeDasharray="12 9" />
        <line x1={mxx(3)} y1={206} x2={mxx(3)} y2={430 - 52} stroke={PURPLE} strokeWidth={5} strokeDasharray="12 9" />
      </svg>
      <Card y={300} start={l(0, 0.4)} end={l(1, 0)} size={50} color={PURPLE}>lamp = its row + its column</Card>
      <Strip y={300} st={A} from={l(1, 0.1)} end={l(5, 0)} labels tag="plan A" />
      <Strip y={450} st={A} from={l(1, 0.15)} end={l(5, 0)} tag="plan B" />
      <Marks y={376} items={items} size={52} />
      <Txt y={570} start={l(2, 0.15)} end={l(3, 0)} size={48} color={PURPLE}>same lamp + same row → same column</Txt>
      <Txt y={570} start={l(4, 0.1)} end={l(5, 0)} size={48} color={PURPLE}>same lamp + other row → other column</Txt>
      <Txt y={650} start={l(3, 0.15)} end={l(3, 0.6)} size={60} color={GRN}>same plan</Txt>
      <Txt y={650} start={l(4, 0.7)} end={l(5, 0)} size={60} color={ORANGE}>opposite plan</Txt>
      <Txt y={300} start={l(5, 0.1)} size={72} weight={900}>256 plans</Txt>
      <Txt y={400} start={l(5, 0.35)} size={64} color={PURPLE}>2 plans → 1 pattern</Txt>
      <Txt y={500} start={l(5, 0.65)} size={72} weight={900}>256 ÷ 2</Txt>
      <Txt y={500} x={1290} w={500} start={l(6, 0.35)} size={72} weight={900}>= <span style={{ color: GRN }}>128</span></Txt>
      <AnswerPill x={1440} y={640} w={440} text="C  128" start={l(6, 0.6)} chimeAt={l(6, 1.0)} />
    </>
  );
};
const mxx = (c: number) => 330 + 130 * (c - 1);

// ============================================================ sol2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const presses: Press[] = [
    pr('c', 1, l(1, 0.2)), pr('c', 3, l(1, 0.5)), pr('c', 2, l(2, 0.5)), pr('c', 2, l(2, 0.78)), pr('r', 2, l(4, 0.3)), pr('r', 4, l(6, 0.5)),
  ];
  const dim = (r: number, fr: number) => {
    if (r === 1) return 1;
    const u = r === 2 ? l(2, 0.05) : l(6, 0);
    return 1 - 0.7 * ease(fr, l(0, 0.3), 10) * (1 - ease(fr, u, 10));
  };
  const ticks = [1, 2, 3, 4].map((c) => {
    const o = ease(f, l(3, 0.1 + 0.18 * (c - 1)), 6);
    const ne = f >= l(4, 0.4);
    return (
      <div key={c} style={{ position: 'absolute', left: 330 + 130 * (c - 1) - 40, top: 346, width: 80, textAlign: 'center', fontSize: 38, fontWeight: 900, color: ne ? RED : GRN, opacity: o, lineHeight: 1 }}>{ne ? '≠' : '='}</div>
    );
  });
  const brackets = [1, 2, 3, 4].map((c) => {
    const o = ease(f, l(2, 0.2 + 0.07 * c), 8) * (1 - ease(f, l(3, 0), 8));
    return o > 0 ? <rect key={c} x={330 + 130 * (c - 1) - 60} y={300 - 60} width={120} height={130 + 120} rx={60} fill="none" stroke={PURPLE} strokeWidth={7} opacity={o} /> : null;
  });
  return (
    <>
      <LampGrid presses={presses} dim={dim} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{brackets}</svg>
      {ticks}
      <Txt y={300} start={l(1, 0.7)} end={l(9 - 1, 0)} size={68} weight={900}>2×2×2×2 = <span style={{ color: PURPLE }}>16</span></Txt>
      <Txt y={440} start={l(5, 0.2)} end={l(6, 0)} size={52} color={PURPLE}>copy</Txt>
      <LampRow x={1330} y={455} s="#.#." start={l(5, 0.25)} end={l(6, 0)} r={22} />
      <Txt y={520} start={l(5, 0.5)} end={l(6, 0)} size={52} color={RED}>opposite</Txt>
      <LampRow x={1330} y={535} s=".#.#" start={l(5, 0.55)} end={l(6, 0)} r={22} />
      <Txt x={810} w={140} y={395} start={l(5, 0.8)} size={52} color={PURPLE} weight={900}>× 2</Txt>
      <Txt x={810} w={140} y={525} start={l(6, 0.2)} size={52} color={PURPLE} weight={900}>× 2</Txt>
      <Txt x={810} w={140} y={655} start={l(6, 0.35)} size={52} color={PURPLE} weight={900}>× 2</Txt>
      <Txt y={420} start={l(7, 0)} size={64} weight={900}>16 × 2 × 2 × 2 =</Txt>
      <Txt y={420} x={1560} w={320} start={l(7, 0.7)} size={72} weight={900} color={GRN}>128</Txt>
      <Card y={560} start={l(8, 0.2)} size={46} color={PURPLE}>When to pick it: one row controls the others</Card>
    </>
  );
};

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const presses = [pr('r', 1, l(7, 0.05))];
  const bad = (txt: string, y: number, from: number, to?: number) => (
    <Card x={700} w={1180} y={y} start={from} end={to} color={RED} size={56}>{txt} <span style={{ color: RED }}>✗</span></Card>
  );
  const strike = (a: number) => ease(f, a, 8);
  return (
    <>
      <LampGrid s={0.7} tx={-20} ty={50} presses={presses} dots={l(1, 0.3)} dotsTo={l(2, 0)}
        pic={{ rows: ['#...', '....', '....', '....'], from: l(2, 0.1), to: l(4, 0) }}
        outs={[{ k: 'r', i: 2, from: l(2, 0.5), to: l(4, 0) }]}
        rings={[{ r: 1, c: 1, from: l(3, 0.6), to: l(4, 0), color: RED }]} />
      {/* D */}
      <Card x={700} w={1180} y={260} start={l(0, 0.2)} end={l(1, 0)} color={RED} size={56}>D 256 <span style={{ color: RED }}>✗</span></Card>
      <Txt x={700} w={1180} y={380} start={l(0, 0.4)} end={l(1, 0)} size={64} weight={900}>2<Sup>8</Sup> = 256 plans</Txt>
      <Txt x={700} w={1180} y={480} start={l(0, 0.65)} end={l(1, 0)} size={52} color={RED}>a plan and its opposite plan: counted twice</Txt>
      {/* E */}
      {bad('E 65536', 260, l(1, 0.15), l(4, 0))}
      <Txt x={700} w={1180} y={380} start={l(1, 0.4)} end={l(4, 0)} size={64} weight={900}>2<Sup>16</Sup> = 65536</Txt>
      <Txt x={700} w={1180} y={470} start={l(1, 0.7)} end={l(2, 0)} size={48} color={PURPLE}>16 buttons, one on each lamp?</Txt>
      <Txt x={700} w={1180} y={470} start={l(2, 0.15)} end={l(3, 0)} size={52} color={PURPLE}>only the corner lamp on: row 2 is all dark</Txt>
      <Txt x={560} w={150} y={350} start={l(2, 0.35)} end={l(4, 0)} size={64} color={RED} weight={900}>?</Txt>
      <Txt x={700} w={300} y={520} start={l(3, 0.1)} end={l(4, 0)} size={48} color={C.muted}>row 2</Txt>
      <LampRow x={1000} y={540} s="...." start={l(3, 0.1)} end={l(4, 0)} r={22} />
      <Txt x={700} w={300} y={600} start={l(3, 0.2)} end={l(4, 0)} size={48} color={PURPLE}>copy</Txt>
      <LampRow x={1000} y={620} s="#..." start={l(3, 0.25)} end={l(4, 0)} r={22} />
      <Txt x={1360} w={100} y={595} start={l(3, 0.45)} end={l(4, 0)} size={64} color={RED}>✗</Txt>
      <Txt x={700} w={300} y={680} start={l(3, 0.35)} end={l(4, 0)} size={48} color={RED}>opposite</Txt>
      <LampRow x={1000} y={700} s=".###" start={l(3, 0.4)} end={l(4, 0)} r={22} />
      <Txt x={1360} w={100} y={675} start={l(3, 0.55)} end={l(4, 0)} size={64} color={RED}>✗</Txt>
      {/* A */}
      {bad('A 32', 260, l(4, 0.15), l(6, 0))}
      <Txt x={700} w={1180} y={380} start={l(4, 0.4)} end={l(6, 0)} size={64} weight={900}>
        16 <span style={{ color: strike(l(5, 0.1)) > 0.5 ? RED : C.ink, textDecoration: strike(l(5, 0.1)) > 0.5 ? 'line-through' : 'none' }}>+</span> 16 = <span style={{ color: strike(l(5, 0.1)) > 0.5 ? C.muted : C.ink, textDecoration: strike(l(5, 0.1)) > 0.5 ? 'line-through' : 'none' }}>32</span>
      </Txt>
      <Txt x={700} w={1180} y={470} start={l(4, 0.55)} end={l(6, 0)} size={48} color={C.muted}>rows: 2<Sup>4</Sup> = 16 · columns: 2<Sup>4</Sup> = 16</Txt>
      <Txt x={700} w={1180} y={560} start={l(5, 0.3)} end={l(6, 0)} size={64} weight={900}>16 × 16 = 256</Txt>
      <Txt x={700} w={1180} y={660} start={l(5, 0.65)} end={l(6, 0)} size={64} weight={900}>256 ÷ 2 = <span style={{ color: GRN }}>128</span></Txt>
      {/* B */}
      {bad('B 64', 260, l(6, 0.15))}
      <Txt x={700} w={1180} y={380} start={l(6, 0.4)} size={64} weight={900}>256 ÷ 2 ÷ 2 = 64</Txt>
      <Strip x={1000} y={470} st={(b) => (b === 0 ? 'press' : 'skip')} from={l(7, 0.1)} />
      <Strip x={1000} y={570} st={(b) => (b === 0 ? 'skip' : 'press')} from={l(7, 0.25)} />
      <Txt x={700} w={300} y={490} start={l(7, 0.1)} size={40} color={C.muted}>plan</Txt>
      <Txt x={700} w={300} y={590} start={l(7, 0.25)} size={40} color={C.muted}>its opposite</Txt>
      <Txt x={700} w={1180} y={690} start={l(7, 0.55)} size={56} weight={900}>
        256 ÷ 2 <span style={{ color: RED, textDecoration: 'line-through' }}>÷ 2</span> → 256 ÷ 2 = <span style={{ color: GRN }}>128</span>
      </Txt>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <LampGrid R={3} Cn={4} outs={[{ k: 'r', i: 2, from: L(scene, 1, 0.25), to: L(scene, 1, 0.55) }, { k: 'c', i: 3, from: L(scene, 1, 0.6) }]} />
    <Card y={260} start={0} size={64} color={PURPLE}>3 rows, 4 columns</Card>
    <Card y={400} start={L(scene, 0, 0.5)} size={46} color={C.primary} style={{ fontWeight: 700 }}>A move switches one whole row or one whole column.</Card>
    <Txt y={560} start={L(scene, 1, 0.7)} size={56}>How many patterns?</Txt>
  </>
);

// ============================================================ try2
const Try2: SceneComponent = ({ scene }) => (
  <>
    <LampGrid R={3} Cn={4} />
    <Card x={1000} w={880} y={190} start={-99} size={40} color={C.primary} style={{ fontWeight: 700 }}>{QV}</Card>
    <SmallCountdown scene={scene} x={1440} y={640} />
  </>
);

// ============================================================ variant-sol
const VariantSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const presses = [pr('c', 1, l(3, 0.3)), pr('c', 2, l(3, 0.45)), pr('r', 1, l(3, 0.6))];
  const dim = (r: number, fr: number) => (r === 1 ? 1 : 1 - 0.7 * ease(fr, l(2, 0.1), 10) * (1 - ease(fr, l(3, 0.15), 10)));
  const p1 = (b: number): St => (b === 0 ? 'press' : 'skip');
  const p2 = (b: number): St => (b === 0 ? 'skip' : 'press');
  return (
    <>
      <LampGrid R={3} Cn={4} presses={presses} dim={dim} />
      <Txt y={290} start={l(0, 0.2)} end={l(1, 0)} size={64} weight={900}>3 + 4 = 7 buttons</Txt>
      <Txt y={400} start={l(0, 0.6)} end={l(1, 0)} size={64} weight={900}>2<Sup>7</Sup> = 128 plans</Txt>
      <Strip y={290} R={3} Cn={4} st={p1} from={l(1, 0.1)} end={l(2, 0)} />
      <Strip y={400} R={3} Cn={4} st={p2} from={l(1, 0.2)} end={l(2, 0)} />
      <Txt y={540} start={l(1, 0.45)} end={l(2, 0)} size={72} weight={900}>128 ÷ 2 = 64</Txt>
      <AnswerPill x={1600} y={525} w={240} text="64" start={l(1, 0.65)} chimeAt={l(1, 0.93)} end={l(2, 0)} />
      <Txt y={290} start={l(2, 0.4)} size={64} weight={900}>2×2×2×2 = <span style={{ color: PURPLE }}>16</span></Txt>
      <Txt y={380} start={l(2, 0.6)} size={44} color={C.muted}>top row: any pattern</Txt>
      <Txt y={450} x={1000} w={200} start={l(3, 0.55)} size={44} color={PURPLE}>row 2</Txt>
      <Txt y={450} x={1190} w={300} start={l(3, 0.55)} size={44} color={PURPLE}>copy or opposite</Txt>
      <Txt y={520} x={1000} w={200} start={l(3, 0.6)} size={44} color={PURPLE}>row 3</Txt>
      <Txt y={520} x={1190} w={300} start={l(3, 0.6)} size={44} color={PURPLE}>copy or opposite</Txt>
      <Txt y={620} start={l(3, 0.75)} size={64} weight={900}>16 × 2 × 2 = <span style={{ color: GRN }}>64</span> <span style={{ color: GRN }}>✓</span></Txt>
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const mix = (b: number): St => ([0, 2, 3, 5, 6].includes(b) ? 'press' : 'skip');
  const mixOpp = (b: number): St => ([0, 2, 3, 5, 6].includes(b) ? 'skip' : 'press');
  return (
    <>
      <LampGrid presses={[pr('r', 1, l(0, 0.7)), pr('r', 3, l(0, 0.7)), pr('r', 4, l(0, 0.7)), pr('c', 2, l(0, 0.7)), pr('c', 3, l(0, 0.7))]} />
      <Strip y={300} st={mix} from={l(0, 0.2)} end={l(2, 0)} labels />
      <Txt y={440} start={l(0, 0.6)} end={l(1, 0)} size={64} weight={900} color={PURPLE}>press or skip → 2<Sup>8</Sup> plans</Txt>
      <Strip y={450} st={mixOpp} from={l(1, 0.15)} end={l(2, 0)} />
      <Txt y={600} start={l(1, 0.5)} end={l(2, 0)} size={64} weight={900}>÷ 2</Txt>
      <SignOff start={l(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-plans': SolPlans, 'sol1-pairs': SolPairs, 'sol1-two': SolTwo,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-sol': VariantSol, recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the 4×4 grid with row 2 and column 3 pressed (picture from the intro). No answer. */
export const Thumb: React.FC = () => {
  const rows = ['..#.', '##.#', '..#.', '..#.'];
  const g = 104, x0 = 190, y0 = 175;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">How Many</span>, <span key="b" style={{ color: RED }}>Pictures?</span>]}>
      <svg width={640} height={560} viewBox="0 0 640 560">
        <rect x={x0 - 150} y={y0 + g - 36} width={64} height={72} rx={14} fill={PURPLE} />
        <text x={x0 - 118} y={y0 + g + 2} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={900} fill="#fff">→</text>
        <rect x={x0 + 2 * g - 36} y={y0 - 150} width={72} height={64} rx={14} fill={PURPLE} />
        <text x={x0 + 2 * g} y={y0 - 118} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={900} fill="#fff">↓</text>
        {rows.map((r, ri) => r.split('').map((ch, ci) => <Lamp key={`${ri}${ci}`} x={x0 + ci * g} y={y0 + ri * g} r={40} on={ch === '#'} />))}
      </svg>
    </ThumbFrame>
  );
};
void DGREY; void stOf; void only;
