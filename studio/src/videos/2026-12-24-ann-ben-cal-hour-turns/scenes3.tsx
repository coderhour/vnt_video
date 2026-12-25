import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Blocks, CHIME, Chip, ChoiceRow, Lbl, RoundBar, TICK, TexAt, WHO, Wall, Worker, type BlockSpec } from './base';
import { hourBlocks, tilesOf } from './scenes1';

const L = at;

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const W = 80, WX = 130, WY = 240;
  const tiles = [
    ...tilesOf(0, 22, () => 0),
    { i: 22, who: 1, at: l(1, 0.3) },
    { i: 23, who: 1, at: l(1, 0.3), end: l(4) },
    { i: 23, who: 1, at: l(5) },
  ];
  const benHour = [{ at: l(1, 0.1), end: l(4), frac: 0.67 }, { at: l(4), end: l(5), frac: 0.33 }, { at: l(5), frac: 0.67 }];
  const marks = [
    { i: 0, at: l(0, 0.3), end: l(1), color: C.red }, { i: 3, at: l(1, 0.3), end: l(4), color: C.red },
    { i: 1, at: l(4, 0.3), end: l(5), color: C.red }, { i: 4, at: l(5, 0.3), color: C.red },
  ];
  const l3 = l(3), l4 = l(4);
  return (
    <>
      <ChoiceRow x={130} y={120} marks={marks} />
      <Wall x={WX} y={WY} T={W} lines={0} tiles={tiles} hot={[{ i: 22, at: l(0, 0.5), end: l(1) }, { i: 23, at: l(0, 0.5), end: l(1) }, { i: 23, at: l(4, 0.2), end: l(5) }]} />
      <Blocks x={WX} y={620} w={80} h={76} items={hourBlocks(7, () => 0)} />
      {benHour.map((b, k) => <Blocks key={k} x={WX + 7 * 88} y={620} w={80} h={76} items={[{ label: '', who: 1, ...b }]} />)}
      <Lbl x={WX + 7 * 88 + 40} y={705} w={300} align="center" size={48} color={C.red} start={l(1, 0.5)} end={l(2)}>unused</Lbl>
      {/* 420 */}
      <Lbl x={900} y={250} size={80} color={C.red} start={l(0, 0.3)} end={l(1)}>420 min</Lbl>
      <Lbl x={900} y={360} size={52} color={C.red} start={l(0, 0.55)} end={l(1)}>2 pieces still waiting</Lbl>
      {/* 480 */}
      <Lbl x={900} y={250} size={80} color={C.red} start={l(1, 0.3)} end={l3}>480 min</Lbl>
      <Lbl x={900} y={360} size={52} color={C.red} start={l(1, 0.55)} end={l(2)}>Ben's last third unused</Lbl>
      <Lbl x={900} y={360} size={52} start={l(2, 0.1)} end={l3}>9 pieces: 3 hours</Lbl>
      <Lbl x={900} y={450} size={52} start={l(2, 0.45)} end={l3}>24 pieces: 8 hours</Lbl>
      {/* uneven round */}
      <RoundBar x={900} y={250} start={l3} end={l4} />
      <RoundBar x={900} y={370} parts={[3, 3, 3]} ghost start={l(3, 0.35)} end={l4} />
      <Lbl x={900} y={490} size={52} color={C.red} start={l(3, 0.6)} end={l4}>a round is not even</Lbl>
      {/* 440 */}
      <TexAt x={900} y={250} size={70} color={C.red} tex={'420 + 20 = 440'} start={l(4, 0.4)} end={l(5)} />
      <Lbl x={900} y={370} size={52} color={C.red} start={l(4, 0.6)} end={l(5)}>1 piece, not 2</Lbl>
      {/* 500 */}
      <TexAt x={900} y={250} size={70} color={C.red} tex={'480 + 20 = 500'} start={l(5, 0.5)} />
      <Lbl x={900} y={370} size={52} color={C.red} start={l(5, 0.7)}>wrong way: step BACK</Lbl>
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Dan can do a job alone in 5 hours, and Eve in 4 hours. They take turns working 1 hour each, Dan first. How many minutes does the job take?
  </div>
);
const DE = (n: number, atFn: (k: number) => number): BlockSpec[] => Array.from({ length: n }, (_, k) => ({ label: 'DE'[k % 2], who: k % 2, at: atFn(k) }));

export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={110} w={1720} />
    <Wall x={150} y={430} T={90} cols={5} rows={4} />
    <Chip x={800} y={440} color={WHO[0]} solid start={L(scene, 0, 0.35)}>Dan 5 h</Chip>
    <Chip x={1150} y={440} color={WHO[1]} solid start={L(scene, 0, 0.6)}>Eve 4 h</Chip>
    <Blocks x={800} y={550} w={110} items={[{ label: 'D', who: 0, at: L(scene, 1, 0.1) }, { label: 'E', who: 1, at: L(scene, 1, 0.2) }, { label: '', at: L(scene, 1, 0.3), dots: true }]} />
    <Lbl x={800} y={680} size={72} color={C.red} start={L(scene, 1, 0.7)}>? minutes</Lbl>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={110} w={1250} />
    <Countdown scene={scene} seconds={5} x={1590} y={540} tick={TICK} />
  </>
);

export const VariantAnswer: SceneComponent = ({ scene }) => {
  const WX = 130, WY = 150, T = 100;
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const who = (i: number) => (i <= 3 ? 0 : i <= 8 ? 1 : i <= 12 ? 0 : 1);
  const tile = (i: number, a: number) => ({ i, who: i >= 18 ? 0 : who(i), at: a });
  const tiles = [
    ...Array.from({ length: 4 }, (_, k) => tile(k, L(scene, 1, 0.1 + 0.03 * k))), ...Array.from({ length: 5 }, (_, k) => tile(4 + k, L(scene, 1, 0.2 + 0.03 * k))),
    ...Array.from({ length: 4 }, (_, k) => tile(9 + k, L(scene, 1, 0.55 + 0.03 * k))), ...Array.from({ length: 5 }, (_, k) => tile(13 + k, L(scene, 1, 0.65 + 0.03 * k))),
    tile(18, L(scene, 2, 0.6)), tile(19, L(scene, 2, 0.65)),
  ];
  const blocks: BlockSpec[] = [...DE(4, (k) => L(scene, 1, 0.1 + 0.15 * k)), { label: 'D', who: 0, at: L(scene, 2, 0.1), frac: 0.5 }];
  const reveal = L(scene, 4, 0.7);
  return (
    <>
      <Wall x={WX} y={WY} T={T} cols={5} rows={4} lines={L(scene, 0, 0.3)} tiles={tiles} ghost={[18, 19]} ghostAt={L(scene, 2, 0.1)} />
      <Blocks x={WX} y={690} w={100} items={blocks} />
      <Lbl x={820} y={150} size={64} color={C.violet} start={L(scene, 0, 0.5)} end={l2}>20 pieces</Lbl>
      <Lbl x={820} y={250} size={56} color={WHO[0]} start={L(scene, 0, 0.7)} end={l2}>Dan: 4 an hour</Lbl>
      <Lbl x={820} y={340} size={56} color={WHO[1]} start={L(scene, 0, 0.85)} end={l2}>Eve: 5 an hour</Lbl>
      <TexAt x={820} y={430} size={62} tex={'4 + 5 = 9 \\text{ in } 2 \\text{ h}'} start={L(scene, 1, 0.3)} end={l2} />
      <TexAt x={820} y={540} size={62} tex={'18 \\text{ in } 4 \\text{ h}'} start={L(scene, 1, 0.65)} end={l2} />
      <Lbl x={820} y={170} size={64} color={C.violet} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)}>2 left</Lbl>
      <Lbl x={820} y={270} size={64} start={L(scene, 2, 0.45)} end={L(scene, 3, 0)}>half an hour</Lbl>
      <TexAt x={820} y={180} size={66} tex={'4 \\times 60 = 240'} start={L(scene, 3, 0.2)} />
      <Lbl x={BX2} y={BY2} w={300} align="center" size={48} color={WHO[0]} start={L(scene, 3, 0.1)}>30 min</Lbl>
      <TexAt x={820} y={300} size={66} tex={'240 + 30 = ?'} start={L(scene, 3, 0.6)} end={reveal} />
      <TexAt x={820} y={300} size={66} color={C.green} tex={'240 + 30 = 270'} start={reveal} />
      <Answer x={1600} y={470} value="270" start={reveal} chime={CHIME} />
      <Confetti x={1600} y={470} start={reveal} seed={270} />
    </>
  );
};
const BX2 = 130 + 4 * 108 + 50, BY2 = 790;

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const rounds: BlockSpec[] = [...hourBlocks(6, (k) => L(scene, 1, 0.05 + 0.08 * k)), { label: 'A', who: 0, at: L(scene, 1, 0.55) }, { label: '', who: 1, at: L(scene, 1, 0.65), frac: 0.55 }];
  return (
    <>
      <Lbl x={300} y={150} size={60} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)}>One round = 9 pieces</Lbl>
      <RoundBar x={300} y={250} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} />
      <Lbl x={300} y={370} size={48} color={C.muted} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)}>Ann 4 · Ben 3 · Cal 2</Lbl>
      <Blocks x={150} y={400} w={110} items={rounds} />
      <Lbl x={150} y={520} size={52} color={C.violet} start={L(scene, 1, 0.65)}>the last turn: only the part you need</Lbl>
      <SignOff start={L(scene, 2, 0.1)} text="Happy working!" />
    </>
  );
};
