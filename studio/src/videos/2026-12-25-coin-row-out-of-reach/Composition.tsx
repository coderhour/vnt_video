import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Check, Choices, Mark } from '../../lib/ui';
import {
  AnswerPill, BigCoin, BLUE, Card, Chip, Coin, COLORS, Counts, DGREY, flipEv, L, Mini, NEVER, ORANGE, PURPLE, Row, SLUG, SmallCountdown, Sup, Txt,
} from './parts';
import type { Bracket, Ev } from './parts';

export { SLUG };

const RED = C.red, GRN = C.green;
const Q = 'Eight coins lie in a row, all heads up. A move turns over three coins that are next to each other. How many of the 256 heads-and-tails patterns of the row can be reached using any number of moves?';
const QV = 'Seven coins lie in a row, all heads up. A move turns over FOUR coins that are next to each other. How many different patterns can be reached, using any number of moves?';
const x7 = (k: number) => 360 + 200 * (k - 1);

const Colored: React.FC<{ c: number; children: React.ReactNode }> = ({ c, children }) => <span style={{ color: COLORS[c] }}>{children}</span>;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), strike = L(scene, 0, 0.72);
  const sw = ease(f, strike, 10) * 440;
  return (
    <>
      <Row evs={[flipEv(L(scene, 1, 0.08), 5, 1)]} />
      <Txt y={470} start={0} end={l1} size={230} weight={900}>256?</Txt>
      {f >= strike && f < l1 && <div style={{ position: 'absolute', left: 960 - sw / 2, top: 595, width: sw, height: 16, borderRadius: 8, background: RED, transform: 'rotate(-6deg)' }} />}
      <Txt y={540} start={L(scene, 1, 0.5)} size={170} color={RED} weight={900} style={{ transform: 'rotate(-6deg)', border: `14px solid ${RED}`, borderRadius: 28, left: 600, width: 720, lineHeight: 1.1 }}>NEVER</Txt>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Row pulse={L(scene, 0, 0.3)} brackets={[{ a: 2, from: L(scene, 1, 0.3), to: L(scene, 2, 0) }]} />
    <Card x={210} w={1500} y={490} start={0} size={44} color={C.primary} style={{ fontWeight: 700 }}>
      Eight coins lie in a row, all heads up. A move turns over three coins that are next to each other. How many of the{' '}
      <Mark on={L(scene, 2, 0.15)}>256</Mark> heads-and-tails patterns of the row can be reached using{' '}
      <Mark on={L(scene, 2, 0.6)}>any number of moves</Mark>?
    </Card>
    <Choices x={360} y={765} start={(i) => [L(scene, 3, 0.25), L(scene, 3, 0.55), L(scene, 3, 0.85), L(scene, 4, 0.1), L(scene, 4, 0.6)][i]} items={['8', '32', '64', '128', '256']} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const evs: Ev[] = [flipEv(L(scene, 1, 0.3), 2), { f: l2, set: 'HHHHHHHH' }];
  const fac = (k: number) => 260 + 200 * (k - 1);
  const eq = L(scene, 0, 0.78);
  return (
    <>
      <Row evs={evs} brackets={[{ a: 2, from: L(scene, 1, 0.1), to: l2 }]} rings={[{ coins: [6], from: L(scene, 1, 0.7), to: l2 }]} />
      {Array.from({ length: 8 }, (_, i) => (
        <Txt key={i} y={420} x={fac(i + 1) - 60} w={120} start={L(scene, 0, 0.12 + i * 0.07)} end={l1} size={64} color={PURPLE} weight={900}>2</Txt>
      ))}
      <Txt y={540} start={eq} end={l1} size={64}>2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 = <span style={{ color: PURPLE }}>256</span></Txt>
      <Txt y={540} start={L(scene, 1, 0.75)} end={l2} size={56} color={RED}>one coin alone ✗</Txt>
      <Txt y={540} start={L(scene, 2, 0.2)} size={60} color={GRN}>0 moves: this one counts</Txt>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Row />
    <Card x={100} w={1060} y={480} start={-99} size={38} color={C.primary} style={{ fontWeight: 700 }}>{Q}</Card>
    <Choices x={110} y={750} start={() => -99} items={['8', '32', '64', '128', '256']} />
    <SmallCountdown scene={scene} x={1530} y={690} />
  </>
);

// ============================================================ sol1-moves
const SolMoves: SceneComponent = ({ scene }) => {
  const br: Bracket[] = [{ a: 1, from: L(scene, 0, 0.5), to: L(scene, 1, 0.04), tag: 'move 1' }];
  for (let k = 1; k <= 6; k++) br.push({ a: k, from: L(scene, 1, 0.04 + (k - 1) * 0.1), to: k < 6 ? L(scene, 1, 0.04 + k * 0.1) : undefined, tag: `move ${k}` });
  return (
    <>
      <Row numFrom={0} brackets={br} />
      <Txt y={600} start={L(scene, 1, 0.85)} size={90} color={PURPLE} weight={900}>6 moves</Txt>
    </>
  );
};

// ============================================================ sol1-order
const SolOrder: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const chips = [1, 2, 3, 4, 5, 6];
  return (
    <>
      <Row numFrom={-99} />
      <BigCoin x={960} y={660} flips={[L(scene, 0, 0.35), L(scene, 0, 0.72)]} end={l1} />
      <Card y={500} start={l1} end={l2} color={C.primary}>even number of turns: back to heads</Card>
      <Card y={620} start={L(scene, 1, 0.5)} end={l2} color={SLATE_C}>odd number of turns: tails</Card>
      <Card x={160} w={1000} y={490} start={L(scene, 2, 0.05)} end={l3} color={PURPLE} size={46}>move 1 then 3 = move 3 then 1</Card>
      <Mini x={1260} y={505} faces="TTHTTHHH" start={L(scene, 2, 0.15)} end={l3} r={27} gap={6} />
      <Card x={160} w={1000} y={590} start={L(scene, 2, 0.35)} end={l3} color={RED} size={46}>
        <span style={{ position: 'relative' }}>move 1 twice<span style={{ position: 'absolute', left: 0, right: 0, top: '52%', height: 8, background: RED, borderRadius: 4, opacity: ease(useCurrentFrame(), L(scene, 2, 0.5), 8) }} /></span> = nothing
      </Card>
      {chips.map((k) => <Chip key={k} x={380 + (k - 1) * 232} y={690} w={190} label={`move ${k}`} start={L(scene, 2, 0.65 + k * 0.03)} q={false} />)}
      <Txt y={550} start={l3} size={72}>2 × 2 × 2 × 2 × 2 × 2 = 2<Sup>6</Sup> = <span style={{ color: PURPLE }}>64</span> sets of moves</Txt>
    </>
  );
};
const SLATE_C = '#7d8fa9';

// ============================================================ sol1-detective
const DET = 'TTHHHTHH';
const SolDetective: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  const evs: Ev[] = [flipEv(L(scene, 2, 0.6), 1), flipEv(L(scene, 4, 0.6), 3), flipEv(L(scene, 5, 0.6), 4)];
  const dim = (k: number, f: number) => {
    const settle = [L(scene, 3, 0.05), L(scene, 4, 0.05), L(scene, 5, 0.05), L(scene, 6, 0.05)][k - 1];
    return settle === undefined ? 1 : 1 - 0.55 * ease(f, settle, 10);
  };
  const xs = (k: number) => 330 + (k - 1) * 252;
  const st = (k: number): [number, 'used' | 'not'][] => {
    const m: Record<number, [number, 'used' | 'not']> = {
      1: [L(scene, 2, 0.4), 'used'], 2: [L(scene, 3, 0.55), 'not'], 3: [L(scene, 4, 0.4), 'used'],
      4: [L(scene, 5, 0.4), 'used'], 5: [L(scene, 6, 0.5), 'not'], 6: [L(scene, 6, 0.6), 'not'],
    };
    return [m[k]];
  };
  return (
    <>
      <Row init={DET} from={l1} numFrom={l1} dim={dim} evs={evs}
        rings={[
          { coins: [1], from: L(scene, 2, 0.15), to: L(scene, 3, 0) }, { coins: [2], from: L(scene, 3, 0.2), to: L(scene, 4, 0) },
          { coins: [3], from: L(scene, 4, 0.15), to: L(scene, 5, 0) }, { coins: [4], from: L(scene, 5, 0.15), to: L(scene, 6, 0) },
          { coins: [5, 6], from: L(scene, 6, 0.2) },
        ]} />
      {/* L0: two different sets, one pattern? */}
      <Card x={200} w={720} y={470} start={L(scene, 0, 0.15)} end={l1} color={PURPLE}>one set of moves</Card>
      <Card x={200} w={720} y={600} start={L(scene, 0, 0.35)} end={l1} color={PURPLE}>another set of moves</Card>
      <Txt y={540} x={940} w={140} start={L(scene, 0, 0.55)} end={l1} size={100} color={C.muted}>→</Txt>
      <Card x={1100} w={620} y={540} start={L(scene, 0, 0.6)} end={l1} color={RED}>same pattern? <span style={{ fontSize: 80 }}>?</span></Card>
      {[1, 2, 3, 4, 5, 6].map((k) => <Chip key={k} x={xs(k)} y={560} label={`move ${k}`} start={L(scene, 1, 0.5 + k * 0.05)} states={st(k)} />)}
    </>
  );
};

// ============================================================ sol1-answer
const SolAnswer: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  const xs = (k: number) => 330 + (k - 1) * 252;
  const states: ('used' | 'not')[] = ['used', 'not', 'used', 'used', 'not', 'not'];
  return (
    <>
      <Row init={DET} numFrom={-99} />
      {states.map((s, i) => <Chip key={i} x={xs(i + 1)} y={510} label={`move ${i + 1}`} start={-99} states={[[-99, s]]} />)}
      <Card x={200} w={1520} y={660} start={L(scene, 0, 0.5)} end={l1} color={PURPLE}>one pattern → exactly one set of moves</Card>
      <Txt y={750} start={L(scene, 0, 0.7)} end={l1} size={42} color={C.muted}>always undo from the left</Txt>
      <Txt y={660} start={l1} size={72}>64 sets = 64 patterns</Txt>
      <AnswerPill x={960} y={750} w={420} text="C: 64" start={L(scene, 1, 0.55)} chimeAt={L(scene, 1, 0.95)} />
    </>
  );
};

// ============================================================ sol2-paint
const SolPaint: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const g = DGREY;
  return (
    <>
      <Row numFrom={-99} padEmpty={L(scene, 0, 0.1)} padFrom={(k) => L(scene, 1, 0.05 + 0.07 * (k - 1))} evs={[flipEv(L(scene, 2, 0.2), 2)]}
        brackets={[
          { a: 1, from: L(scene, 1, 0.62), to: L(scene, 1, 0.74), color: g }, { a: 4, from: L(scene, 1, 0.74), to: L(scene, 1, 0.87), color: g },
          { a: 6, from: L(scene, 1, 0.87), to: l2, color: g }, { a: 2, from: L(scene, 2, 0.05), color: g },
        ]} />
      <Txt y={560} x={120} w={520} start={L(scene, 1, 0.1)} size={50} color={ORANGE} weight={900}>orange: 1, 4, 7</Txt>
      <Txt y={560} x={700} w={520} start={L(scene, 1, 0.2)} size={50} color={BLUE} weight={900}>blue: 2, 5, 8</Txt>
      <Txt y={560} x={1280} w={520} start={L(scene, 1, 0.3)} size={50} color={PURPLE} weight={900}>purple: 3, 6</Txt>
      <Txt y={690} start={L(scene, 2, 0.45)} size={60}><Colored c={0}>1 orange</Colored>, <Colored c={1}>1 blue</Colored>, <Colored c={2}>1 purple</Colored></Txt>
    </>
  );
};

// ============================================================ sol2-parity
const PAR_EVS = (scene: Parameters<SceneComponent>[0]['scene']): Ev[] => [flipEv(L(scene, 1, 0.12), 2), flipEv(L(scene, 1, 0.58), 3)];
const SolParity: SceneComponent = ({ scene }) => {
  const evs = PAR_EVS(scene), g = DGREY;
  return (
    <>
      <Row numFrom={-99} padFrom={() => -99} evs={evs}
        brackets={[{ a: 2, from: L(scene, 1, 0.05), to: L(scene, 1, 0.5), color: g, tag: 'move 2', tagY: 482 }, { a: 3, from: L(scene, 1, 0.5), to: L(scene, 2, 0), color: g, tag: 'move 3', tagY: 482 }]} />
      <Counts evs={evs} y={527} start={-99} parFrom={L(scene, 0, 0.7)} />
      <Card x={420} w={1080} y={760} start={L(scene, 2, 0.35)} color={GRN} style={{ textAlign: 'center' }}>always all even, or all odd ✓</Card>
    </>
  );
};

// ============================================================ sol2-count
const TRIPLES = ['HHH', 'TTH', 'THT', 'HTT'];
const Col: React.FC<{ cx: number; c: number; head: string; triples: string[]; starts: number[]; headAt: number; label: string; labelAt: number; end: number }> = ({ cx, c, head, triples, starts, headAt, label, labelAt, end }) => (
  <>
    <Txt y={500} x={cx - 260} w={520} start={headAt} end={end} size={50} color={COLORS[c]} weight={900}>{head}</Txt>
    {triples.map((t, i) => {
      const w = t.length * 58;
      const two = triples.length === 4;
      const x = two ? cx - 195 + (i % 2) * 215 : cx - w / 2;
      const y = two ? 575 + Math.floor(i / 2) * 75 : 575 + i * 75;
      return <Mini key={i} x={x} y={y} faces={t} start={starts[i]} end={end} r={26} gap={6} />;
    })}
    <Txt y={730} x={cx - 260} w={520} start={labelAt} end={end} size={52} color={COLORS[c]}>{label}</Txt>
  </>
);
const SolCount: SceneComponent = ({ scene }) => {
  const l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const blueAt = L(scene, 2, 0.1), purAt = L(scene, 2, 0.5);
  const dim = (k: number, f: number) => {
    const c = (k - 1) % 3, on = c === 0 ? 0 : c === 1 ? blueAt : purAt;
    return 1 - 0.7 * (1 - ease(f, on, 10)) * (1 - ease(f, l3, 10));
  };
  return (
    <>
      <Row numFrom={-99} padFrom={() => -99} dim={dim} />
      <Col cx={360} c={0} head="orange · 3 coins" triples={TRIPLES} starts={[L(scene, 1, 0.1), L(scene, 1, 0.38), L(scene, 1, 0.5), L(scene, 1, 0.62)]} headAt={L(scene, 0, 0.5)} label="1 + 3 = 4" labelAt={L(scene, 1, 0.82)} end={l3} />
      <Col cx={960} c={1} head="blue · 3 coins" triples={TRIPLES} starts={[L(scene, 2, 0.12), L(scene, 2, 0.2), L(scene, 2, 0.28), L(scene, 2, 0.36)]} headAt={blueAt} label="4 ways" labelAt={L(scene, 2, 0.4)} end={l3} />
      <Col cx={1560} c={2} head="purple · 2 coins" triples={['HH', 'TT']} starts={[L(scene, 2, 0.65), L(scene, 2, 0.78)]} headAt={purAt} label="2 ways" labelAt={L(scene, 2, 0.9)} end={l3} />
      <Txt y={490} start={l3} end={l4} size={56}>all even: 4 × 4 × 2 = <span style={{ color: PURPLE }}>32</span></Txt>
      <Txt y={565} start={L(scene, 3, 0.55)} end={l4} size={56}>all odd: 4 × 4 × 2 = <span style={{ color: PURPLE }}>32</span></Txt>
      <Txt y={655} start={L(scene, 3, 0.35)} end={l4} size={48}>3 coins: 1 tail (3 ways) or 3 tails (1 way) = 4</Txt>
      <Txt y={725} start={L(scene, 3, 0.7)} end={l4} size={48}>2 coins: 1 tail = 2 ways</Txt>
      <Txt y={600} start={l4} size={90}>32 + 32 = <span style={{ color: PURPLE }}>64</span></Txt>
    </>
  );
};

// ============================================================ sol2-reach
const SolReach: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0), g = DGREY;
  const evs: Ev[] = [
    flipEv(L(scene, 1, 0.2), 2), flipEv(L(scene, 1, 0.45), 3), flipEv(L(scene, 1, 0.7), 6),
    flipEv(L(scene, 4, 0.18), 6), flipEv(L(scene, 4, 0.4), 3), flipEv(L(scene, 4, 0.62), 2),
  ];
  const br = (a: number, s: number, e?: number): Bracket => ({ a, from: s, to: e, color: g, tag: `move ${a}`, tagY: 490 });
  return (
    <>
      <Row init="HTHHTTTT" numFrom={-99} padFrom={() => -99} evs={evs}
        brackets={[br(2, L(scene, 1, 0.12), L(scene, 1, 0.38)), br(3, L(scene, 1, 0.38), L(scene, 1, 0.63)), br(6, L(scene, 1, 0.63), l2),
          br(6, L(scene, 4, 0.1), L(scene, 4, 0.33)), br(3, L(scene, 4, 0.33), L(scene, 4, 0.55)), br(2, L(scene, 4, 0.55), l5)]}
        covers={[{ coins: [7, 8], from: L(scene, 1, 0.62), to: L(scene, 3, 0.55) }]}
        rings={[
          { coins: [3, 6], from: L(scene, 2, 0.1), to: l3, color: PURPLE }, { coins: [7], from: L(scene, 3, 0.1), to: l4, color: ORANGE }, { coins: [8], from: L(scene, 3, 0.1), to: l4, color: BLUE },
        ]} />
      <Counts init="HTHHTTTT" evs={[]} y={530} start={L(scene, 0, 0.3)} end={l1} parFrom={L(scene, 0, 0.5)} />
      <Txt y={560} start={L(scene, 2, 0.15)} end={l3} size={54} color={PURPLE}>purple: 0 tails → even</Txt>
      <Txt y={650} start={L(scene, 2, 0.6)} end={l3} size={54} color={C.ink}>so orange and blue are even too</Txt>
      <Txt y={560} start={L(scene, 3, 0.2)} end={l4} size={54} color={RED}>coin 7: 1 tail = odd ✗</Txt>
      <Txt y={640} start={L(scene, 3, 0.4)} end={l4} size={54} color={RED}>coin 8: 1 tail = odd ✗</Txt>
      <Txt y={720} start={L(scene, 3, 0.7)} end={l4} size={54} color={GRN}>so coins 7 and 8 are heads ✓</Txt>
      <Txt y={600} start={L(scene, 4, 0.1)} end={l5} size={60} color={C.ink}>moves 6, 3, 2 from all heads</Txt>
      <Card x={300} w={1320} y={600} start={L(scene, 5, 0.1)} color={PURPLE}>Speed: count moves</Card>
      <Card x={300} w={1320} y={710} start={L(scene, 5, 0.5)} color={ORANGE}>What's impossible: paint colors</Card>
    </>
  );
};

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  return (
    <>
      <Row init="HHHHTHHH" from={L(scene, 3, 0.05)} numFrom={L(scene, 3, 0.05)} padFrom={() => L(scene, 3, 0.5)} rings={[{ coins: [5], from: L(scene, 4, 0.3), color: BLUE }]} />
      <Card y={490} start={0} end={l1} color={RED}>A: 8 = 2 × 2 × 2 labels</Card>
      <Txt y={600} start={L(scene, 0, 0.45)} end={l1} size={46} color={C.muted}>even or odd for each of 3 colors, not patterns</Txt>
      <Card y={490} start={l1} end={l2} color={RED}>B: 32 = the all-even patterns</Card>
      <Txt y={600} start={L(scene, 1, 0.45)} end={l2} size={46} color={RED}>all odd: 32 more, left out</Txt>
      <Card y={490} start={l2} end={l3} color={RED}>D: 128 = 256 ÷ 2</Card>
      <Txt y={600} start={L(scene, 2, 0.35)} end={l3} size={46} color={C.muted}>orange matches blue, purple not checked</Txt>
      <Txt y={680} start={L(scene, 2, 0.7)} end={l3} size={50} color={GRN}>purple must match too: 128 ÷ 2 = 64</Txt>
      <Card y={490} start={l3} color={RED}>E: 256 says every pattern works</Card>
      <Counts init="HHHHTHHH" evs={[]} y={570} start={L(scene, 4, 0.05)} parFrom={L(scene, 4, 0.4)} />
      <Txt y={640} x={1560} w={200} start={L(scene, 4, 0.7)} size={130} color={RED} weight={900}>✗</Txt>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Row n={7} brackets={[{ a: 2, w: 4, from: L(scene, 1, 0.3), to: L(scene, 2, 0) }]} />
    <Card x={210} w={1500} y={500} start={0} size={46} color={C.violet} style={{ fontWeight: 700 }}>{QV}</Card>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Row n={7} />
    <Card x={100} w={1060} y={480} start={-99} size={42} color={C.violet} style={{ fontWeight: 700 }}>{QV}</Card>
    <SmallCountdown scene={scene} x={1530} y={690} />
  </>
);

// ============================================================ variant-sol
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const br: Bracket[] = [1, 2, 3, 4].map((a) => ({ a, w: 4, from: L(scene, 0, 0.1 + (a - 1) * 0.2), to: a < 4 ? L(scene, 0, 0.1 + a * 0.2) : l1, tag: `move ${a}` }));
  const ringAt = (k: number) => L(scene, 2, 0.1 + (k - 1) * 0.22);
  return (
    <>
      <Row n={7} numFrom={0} brackets={br} rings={[1, 2, 3, 4].map((k) => ({ coins: [k], from: ringAt(k), color: PURPLE }))} />
      <Txt y={520} start={L(scene, 0, 0.82)} end={l1} size={72} color={PURPLE} weight={900}>4 moves</Txt>
      <Txt y={640} start={l1} size={60}>2 × 2 × 2 × 2 = 2<Sup>4</Sup> = <span style={{ color: PURPLE }}>16</span> sets of moves</Txt>
      {[1, 2, 3, 4].map((k) => (
        <Chip key={k} x={x7(k)} y={480} w={170} label={`move ${k}`} start={L(scene, 1, 0.5)} q={false} states={[[ringAt(k) + 6, 'maybe']]} />
      ))}
      <svg width={1920} height={760} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[1, 2, 3, 4].map((k) => <line key={k} x1={x7(k)} y1={418} x2={x7(k)} y2={478} stroke={PURPLE} strokeWidth={8} strokeDasharray="12 8" opacity={ease(f, ringAt(k), 8)} />)}
      </svg>
      <AnswerPill x={960} y={735} w={620} text="16 patterns" start={L(scene, 3, 0.5)} chimeAt={L(scene, 3, 0.95)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), g = DGREY;
  const evs: Ev[] = [flipEv(L(scene, 1, 0.25), 2), flipEv(L(scene, 1, 0.5), 3), flipEv(L(scene, 1, 0.75), 4)];
  return (
    <>
      <Row padFrom={() => l1} evs={evs}
        brackets={[{ a: 2, from: L(scene, 1, 0.2), to: L(scene, 1, 0.45), color: g }, { a: 3, from: L(scene, 1, 0.45), to: L(scene, 1, 0.7), color: g }, { a: 4, from: L(scene, 1, 0.7), to: l2, color: g }]} />
      <Card x={160} w={1600} y={500} start={L(scene, 0, 0.15)} end={l1} size={46} color={PURPLE}>order doesn't matter, repeats cancel → count sets of moves</Card>
      {f < l1 && <Check x={400} y={640} start={L(scene, 0, 0.65)}>no two sets match</Check>}
      <Counts evs={evs} y={530} start={l1} end={l2} parFrom={L(scene, 1, 0.1)} />
      <Txt y={775} start={L(scene, 1, 0.55)} end={l2} size={50} color={PURPLE}>every move changes all three counts</Txt>
      <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-moves': SolMoves, 'sol1-order': SolOrder, 'sol1-detective': SolDetective,
  'sol1-answer': SolAnswer, 'sol2-paint': SolPaint, 'sol2-parity': SolParity, 'sol2-count': SolCount, 'sol2-reach': SolReach, traps: Traps,
  variant: Variant, try2: Try2, 'variant-sol': VariantSol, recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: two rows of four coins (move 6 from all heads: three tails in a purple bracket). No answer, no colours. */
export const Thumb: React.FC = () => {
  const faces = 'HHHHHTTT', r = 64, gap = 156;
  const pos = (i: number) => [r + 20 + (i % 4) * gap, 110 + Math.floor(i / 4) * 200] as const;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Any</span>, <span key="b"><span style={{ color: RED }}>Pattern?</span></span>]}>
      <svg width={680} height={440} viewBox="0 0 680 440">
        <rect x={pos(5)[0] - r - 12} y={pos(5)[1] - r - 12} width={2 * gap + 2 * r + 24} height={2 * r + 24} rx={50} fill="none" stroke={PURPLE} strokeWidth={10} />
        {faces.split('').map((ch, i) => <Coin key={i} x={pos(i)[0]} y={pos(i)[1]} r={r} tails={ch === 'T'} />)}
      </svg>
    </ThumbFrame>
  );
};
void NEVER;
