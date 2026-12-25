import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Blocks, Chip, ChoiceRow, Lbl, NEVER, QCard, TICK, TexAt, WHO, Wall, Worker, keys, type BlockSpec, type TileSpec } from './base';

const L = at;
/** Which worker made tile i (round 1: Ann 0-3, Ben 4-6, Cal 7-8; round 2 the same; round 3 from tile 18). */
export const whoOf = (i: number) => (i <= 3 ? 0 : i <= 6 ? 1 : i <= 8 ? 2 : i <= 12 ? 0 : i <= 15 ? 1 : i <= 17 ? 2 : i <= 21 ? 0 : i <= 24 ? 1 : 2);
export const tilesOf = (a: number, b: number, atFn: (i: number) => number, end?: number): TileSpec[] =>
  Array.from({ length: b - a }, (_, k) => ({ i: a + k, who: whoOf(a + k), at: atFn(k), end }));
export const hourBlocks = (n: number, atFn: (k: number) => number, end?: number): BlockSpec[] =>
  Array.from({ length: n }, (_, k) => ({ label: 'ABC'[k % 3], who: k % 3, at: atFn(k), end }));

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (x: number) => L(scene, 0, x);
  const bx = keys(f, [[0, 1000], [t(0.3), 1000], [t(0.45), 1350], [t(0.65), 1350], [t(0.8), 1700], [t(1), 1700]]);
  const tiles = [...tilesOf(0, 4, (k) => t(0.05 + 0.04 * k)), ...tilesOf(4, 7, (k) => t(0.42 + 0.04 * k)), ...tilesOf(7, 9, (k) => t(0.7 + 0.04 * k))];
  return (
    <>
      <Wall x={130} y={220} T={100} tiles={tiles} />
      {['Ann', 'Ben', 'Cal'].map((n, i) => <Worker key={n} x={1000 + 350 * i} y={300} who={i} name={n} />)}
      <div style={{ position: 'absolute', left: bx - 20, top: 130, ...fadeUp(f, 0) }}>
        <div style={{ width: 40, height: 70, borderRadius: 10, background: '#c9a46b', transform: 'rotate(18deg)' }} />
        <div style={{ width: 52, height: 46, marginLeft: -6, marginTop: -8, borderRadius: '8px 8px 22px 22px', background: C.ink }} />
      </div>
    </>
  );
};

// ============================================================ question + try1
const HOURS_Y = 500;
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={100} w={1720} hours={[L(scene, 1, 0.45), L(scene, 1, 0.75), L(scene, 1, 0.95)]} />
    <ChoiceRow x={150} y={400} show={L(scene, 4, 0)} />
    <Wall x={150} y={HOURS_Y + 10} T={80} />
    {['Ann 6 h', 'Ben 8 h', 'Cal 12 h'].map((s, i) => (
      <Chip key={s} x={800 + i * 330} y={HOURS_Y} color={WHO[i]} solid start={L(scene, 1, 0.4 + 0.25 * i)}>{s}</Chip>
    ))}
    <Blocks x={800} y={HOURS_Y + 110} w={110} items={[
      { label: 'A', who: 0, at: L(scene, 2, 0.3) }, { label: 'B', who: 1, at: L(scene, 2, 0.45) }, { label: 'C', who: 2, at: L(scene, 2, 0.6) },
      { label: 'A', who: 0, at: L(scene, 2, 0.75) }, { label: '', at: L(scene, 2, 0.9), dots: true },
    ]} />
    <Lbl x={800} y={HOURS_Y + 240} size={72} color={C.red} start={L(scene, 3, 0.55)}>? minutes</Lbl>
  </>
);

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1250} />
    <ChoiceRow x={100} y={600} size={44} />
    <Countdown scene={scene} seconds={5} x={1590} y={540} tick={TICK} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0);
  const idx = f < L(scene, 0, 0.3) ? 0 : f < L(scene, 0, 0.6) ? 1 : 2;
  return (
    <>
      <Wall x={130} y={170} T={100} />
      {['Ann', 'Ben', 'Cal'].map((n, i) => <Worker key={n} x={1000 + 350 * i} y={250} who={i} name={n} dim={0.25 + 0.75 * ease(f, a + 2, 8) * (idx === i ? 1 : 0)} />)}
      <Blocks x={130} y={690} w={110} items={[
        { label: 'A', who: 0, at: 0 }, { label: 'B', who: 1, at: 0 }, { label: 'C', who: 2, at: 0 }, { label: '', at: 0, dots: true },
        { label: '', grey: true, at: L(scene, 1, 0.45), frac: 0.55 },
      ]} />
    </>
  );
};
export { NEVER, TexAt };
