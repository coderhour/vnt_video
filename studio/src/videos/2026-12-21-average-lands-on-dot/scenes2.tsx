import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { BLUE, Board, type CellFx, CHIME, ChoicePills, FOLDED, type Fold, L, Lbl, Mini, Mk, NEVER, PINK, RED, type Ring, Sticky, Tally, type TallyItem, TEAL, TexRow, tG, win, type Band } from './parts';

export const SLANT_A: [number, number][][] = [[[0, 0], [1, 1], [2, 2]], [[0, 1], [1, 2], [2, 0]], [[0, 2], [1, 0], [2, 1]]];
export const SLANT_B: [number, number][][] = [[[0, 2], [1, 1], [2, 0]], [[0, 0], [1, 2], [2, 1]], [[0, 1], [1, 0], [2, 2]]];
const BOX00: [number, number][] = [[0, 0], [3, 0], [0, 3], [3, 3]];
const TAGS_ON = [-999, -999, -999, -999, -999];
const SMALL: [number, number][] = [[2, 0], [2, 1], [0, 2], [1, 2], [2, 2]];

// ============================================================ sol1-fold
export const FoldScene: SceneComponent = ({ scene }) => {
  const fold: Fold = { c: L(scene, 0, 0.4), r: L(scene, 1, 0.05), s: L(scene, 1, 0.42) };
  const ringT = L(scene, 2, 0.3);
  const rings: Ring[] = [{ pts: BOX00, color: BLUE, t: ringT, end: L(scene, 3, 0) }];
  const cells: CellFx[] = [{ rx: 0, ry: 0, color: BLUE, t: L(scene, 2, 0.1), end: L(scene, 3, 0) }];
  return (
    <>
      <Board fold={fold} tags={TAGS_ON} rings={rings} cells={cells} badgeT={L(scene, 3, 0.04)} markTwo={L(scene, 3, 0.4)} markOne={L(scene, 3, 0.78)} />
      <Lbl x={950} y={260} start={L(scene, 0, 0.45)} end={L(scene, 1, 0.3)} size={48} color={C.muted}>columns 3, 4 slide left</Lbl>
      <Lbl x={950} y={260} start={L(scene, 1, 0.1)} end={L(scene, 1, 0.9)} size={48} color={C.muted}>rows 3, 4 slide down</Lbl>
      <TexRow x={950} y={260} tex={'\\text{box }(0,0)'} size={54} color={BLUE} start={L(scene, 2, 0.1)} />
      <TexRow x={950} y={350} tex={'(0,0),\\ (3,0),\\ (0,3),\\ (3,3)'} size={56} start={ringT} />
      <TexRow x={950} y={450} tex={'x \\in \\{0, 3\\},\\ y \\in \\{0, 3\\}'} size={56} start={L(scene, 2, 0.6)} />
      <TexRow x={950} y={550} tex={'2 \\times 2 = 4'} size={72} color={BLUE} start={L(scene, 2, 0.8)} />
      <TexRow x={950} y={640} tex={'4\\cdot 4 + 4\\cdot 2 + 1 = 25'} size={60} start={L(scene, 3, 0.8)} />
      <Sticky start={-999} />
    </>
  );
};

// ============================================================ sol1-cases
export const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const picks = [0, 1, 2, 3].map((k) => L(scene, 0, 0.2 + k * 0.17));
  const rings: Ring[] = [];
  picks.forEach((t, k) => {
    const e = t + 26;
    rings.push({ pts: BOX00.filter((_, j) => j !== k), color: C.green, t, end: e });
    rings.push({ pts: [BOX00[k]], color: RED, t, end: e, kind: 'dim' });
  });
  const small: CellFx[] = SMALL.map(([rx, ry]) => ({ rx, ry, color: RED, t: L(scene, 1, 0.6), end: L(scene, 2, 0) }));
  const big: CellFx[] = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([rx, ry]) => ({ rx, ry, color: BLUE, t: L(scene, 1, 0.1), end: L(scene, 2, 0) }));
  const two: Ring = { pts: [[0, 0], [3, 3], [1, 0]], color: RED, t: L(scene, 2, 0.3), end: L(scene, 3, 0) };
  const bands: Band[] = [
    { kind: 'row', idx: 0, color: PINK, t: L(scene, 3, 0.35), end: L(scene, 4, 0) },
    { kind: 'col', idx: 0, color: PINK, t: L(scene, 4, 0.3) },
  ];
  const n = picks.filter((t) => f >= t).length;
  const items: TallyItem[] = [
    { label: 'same box', value: '16', tL: L(scene, 1, 0.1), tV: L(scene, 1, 0.5), color: BLUE },
    { label: 'rows', value: '?', tL: L(scene, 3, 0.4), tV: L(scene, 3, 0.5), color: PINK },
    { label: 'columns', value: '?', tL: L(scene, 4, 0.35), tV: L(scene, 4, 0.45), color: PINK },
  ];
  return (
    <>
      <Board fold={FOLDED} tags={TAGS_ON} badgeT={-999} rings={[...rings, two]} cells={[...big, ...small]} bands={bands} />
      <Lbl x={950} y={260} start={L(scene, 0, 0.05)} end={L(scene, 1, 0)} size={48} color={BLUE}>Case 1: all in one box</Lbl>
      <Lbl x={950} y={340} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} size={44} color={C.muted}>choose 3 of the 4 points</Lbl>
      {n > 0 && f < L(scene, 1, 0) && <Lbl x={950} y={420} start={picks[0]} w={500} size={96} weight={900} color={C.green}>×{n}</Lbl>}
      <TexRow x={950} y={290} tex={'4 \\times 4 = 16'} size={76} color={BLUE} start={L(scene, 1, 0.12)} end={L(scene, 2, 0)} />
      <Lbl x={950} y={420} start={L(scene, 1, 0.6)} end={L(scene, 2, 0)} size={42} color={RED}>boxes of 2 and 1:</Lbl>
      <Lbl x={950} y={470} start={L(scene, 1, 0.65)} end={L(scene, 2, 0)} size={42} color={RED}>can't hold 3</Lbl>
      <Lbl x={950} y={260} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} size={44} color={RED}>two share a box…</Lbl>
      <TexRow x={950} y={340} tex={'x:\\ 0 + 0 + 1 = 1'} size={52} start={L(scene, 2, 0.4)} end={L(scene, 3, 0)} />
      <Mk x={1450} y={348} ok={false} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} size={58} />
      <Lbl x={950} y={450} start={L(scene, 2, 0.7)} end={L(scene, 3, 0)} size={44} color={RED}>two alike → third must match</Lbl>
      <Lbl x={950} y={260} start={L(scene, 3, 0.05)} size={44} color={PINK}>Case 2: different boxes</Lbl>
      <Lbl x={950} y={330} start={L(scene, 3, 0.2)} end={L(scene, 4, 0)} size={42} color={C.muted}>one y remainder,</Lbl>
      <Lbl x={950} y={380} start={L(scene, 3, 0.25)} end={L(scene, 4, 0)} size={42} color={C.muted}>→ a whole row</Lbl>
      <Lbl x={950} y={330} start={L(scene, 4, 0.2)} size={42} color={C.muted}>one x remainder,</Lbl>
      <Lbl x={950} y={380} start={L(scene, 4, 0.25)} size={42} color={C.muted}>→ a whole column</Lbl>
      <Tally items={items} />
      <Sticky start={-999} />
    </>
  );
};

// ============================================================ sol1-lines
export const Lines: SceneComponent = ({ scene }) => {
  const e0 = L(scene, 1, 0);
  const e4 = L(scene, 4, 0);
  const e6 = L(scene, 6, 0);
  const cells: CellFx[] = [
    ...[[0, 0], [1, 0], [2, 0]].map(([rx, ry]) => ({ rx, ry, color: PINK, t: L(scene, 1, 0.1), end: L(scene, 2, 0) })),
    ...[[0, 1], [1, 1], [2, 1]].map(([rx, ry]) => ({ rx, ry, color: PINK, t: L(scene, 2, 0.1), end: L(scene, 2, 0.5) })),
    ...[[0, 2], [1, 2], [2, 2]].map(([rx, ry]) => ({ rx, ry, color: PINK, t: L(scene, 2, 0.45), end: L(scene, 3, 0) })),
    ...[[0, 0], [1, 1], [2, 2]].map(([rx, ry]) => ({ rx, ry, color: TEAL, t: L(scene, 4, 0.1), end: e6 })),
  ];
  const bands: Band[] = [
    { kind: 'col', idx: 0, color: PINK, t: L(scene, 3, 0.1), end: L(scene, 3, 0.4) },
    { kind: 'col', idx: 1, color: PINK, t: L(scene, 3, 0.35), end: L(scene, 3, 0.65) },
    { kind: 'col', idx: 2, color: PINK, t: L(scene, 3, 0.6), end: L(scene, 4, 0) },
  ];
  const items: TallyItem[] = [
    { label: 'same box', value: '16', tL: -999, tV: -999, color: BLUE },
    { label: 'rows', value: '68', tL: -999, tV: L(scene, 2, 0.8), color: PINK },
    { label: 'columns', value: '68', tL: -999, tV: L(scene, 3, 0.5), color: PINK },
    { label: 'spread-out', value: '96', tL: L(scene, 0, 0.7), tV: L(scene, 5, 0.9), color: TEAL },
  ];
  const mi = (list: [number, number][][], x0: number, y0: number, t0: number) =>
    list.map((cl, i) => <Mini key={`${y0}${i}`} x={x0 + i * 170} y={y0} cell={46} cells={cl} color={TEAL} start={t0 + i * 14} end={e0} />);
  return (
    <>
      <Board fold={FOLDED} tags={TAGS_ON} badgeT={-999} cells={cells} bands={bands} />
      <Lbl x={950} y={250} start={L(scene, 0, 0.1)} end={e0} size={44} color={TEAL}>one way</Lbl>
      {mi(SLANT_A, 950, 300, L(scene, 0, 0.2))}
      <Lbl x={950} y={440} start={L(scene, 0, 0.4)} end={e0} size={44} color={TEAL}>the other way</Lbl>
      {mi(SLANT_B, 950, 490, L(scene, 0, 0.45))}
      <TexRow x={950} y={650} tex={'3 \\times 2 \\times 1 = 6'} size={68} color={TEAL} start={L(scene, 0, 0.78)} end={e0} />
      <Lbl x={950} y={250} start={L(scene, 1, 0.05)} end={e4} size={44} color={PINK}>row 0</Lbl>
      <TexRow x={1110} y={246} tex={'4 \\times 4 \\times 2 = 32'} size={46} start={L(scene, 1, 0.45)} end={e4} />
      <Lbl x={950} y={330} start={L(scene, 2, 0.1)} end={e4} size={44} color={PINK}>row 1</Lbl>
      <TexRow x={1110} y={326} tex={'32'} size={46} start={L(scene, 2, 0.2)} end={e4} />
      <Lbl x={950} y={410} start={L(scene, 2, 0.45)} end={e4} size={44} color={PINK}>row 2</Lbl>
      <TexRow x={1110} y={406} tex={'2 \\times 2 \\times 1 = 4'} size={46} start={L(scene, 2, 0.55)} end={e4} />
      <TexRow x={950} y={500} tex={'32 + 32 + 4 = 68'} size={52} color={PINK} start={L(scene, 2, 0.78)} end={e4} />
      <Lbl x={950} y={590} start={L(scene, 3, 0.3)} end={e4} size={46} color={PINK}>columns = rows</Lbl>
      <Lbl x={950} y={250} start={L(scene, 4, 0.1)} end={e6} size={42} color={C.muted}>x count × y count</Lbl>
      <TexRow x={950} y={315} tex={'(0,0):\\ 2 \\times 2'} size={52} start={L(scene, 4, 0.3)} end={e6} />
      <TexRow x={950} y={390} tex={'(1,1):\\ 2 \\times 2'} size={52} start={L(scene, 4, 0.55)} end={e6} />
      <TexRow x={950} y={465} tex={'(2,2):\\ 1 \\times 1'} size={52} start={L(scene, 4, 0.8)} end={e6} />
      <TexRow x={950} y={600} tex={'(2\\times2\\times1)\\times(2\\times2\\times1)=16'} size={50} color={TEAL} start={L(scene, 5, 0.1)} end={e6} />
      <TexRow x={950} y={690} tex={'6 \\times 16 = 96'} size={68} color={TEAL} start={L(scene, 5, 0.68)} end={e6} />
      <TexRow x={950} y={580} tex={'16+68+68+96'} size={64} start={L(scene, 6, 0.35)} />
      <TexRow x={1590} y={580} tex={`=${tG('248')}`} size={64} start={L(scene, 6, 0.88)} />
      <ChoicePills x={950} y={700} start={() => L(scene, 6, 0.1)} size={40} gap={12} green={2} greenT={L(scene, 6, 0.92)} />
      <Answer x={1130} y={380} value="248" start={L(scene, 6, 0.92)} chime={CHIME} />
      <Tally items={items} />
      <Sticky start={-999} />
    </>
  );
};
void [ease, win, NEVER];
