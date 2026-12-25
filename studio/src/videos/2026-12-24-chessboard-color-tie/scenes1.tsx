import { useCurrentFrame } from 'remotion';
import { pop, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Choices } from '../../lib/ui';
import { Box, Card, Cells, Chip, Dom, EVEN, Eq, G1, type G, L, Lbl, Mk, N, NEU, NO, ODD, Ring, T, TICK, TIE, Tally, WOOD, gx, gy, pulse, tR, win } from './parts';

const QUESTION = 'A rectangle is drawn along the grid lines of an 8×8 chessboard, so it is made of whole squares. For how many such rectangles is the number of black squares inside equal to the number of white squares inside?';
const CH = ['400', '648', '784', '896', '1296'];

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const pl = pulse(f, L(scene, 0, 0.6), 30);
  const toGreen = Math.min(1, Math.max(0, (f - L(scene, 1, 0.05)) / 14));
  return (
    <>
      <Stage>
        <Cells g={g} rows={8} cols={8} />
        <rect x={gx(g, T.c)} y={gy(g, T.r)} width={T.w * g.cs} height={T.h * g.cs} fill={`rgba(33,196,93,${0.3 * pl})`} />
        <rect x={gx(g, T.c)} y={gy(g, T.r)} width={T.w * g.cs} height={T.h * g.cs} fill="none" stroke={WOOD} strokeWidth={14} opacity={1 - toGreen} />
        <Box g={g} r={T.r} c={T.c} h={T.h} w={T.w} color={TIE} start={L(scene, 1, 0.05)} />
        <Box g={g} r={N.r} c={N.c} h={N.h} w={N.w} color={NO} start={L(scene, 1, 0.32)} />
      </Stage>
      <Tally x={900} y={190} nb={6} nw={6} ok start={L(scene, 0, 0.78)} />
      <Tally x={900} y={330} nb={5} nw={4} ok={false} start={L(scene, 1, 0.34)} />
      <Lbl x={900} y={520} size={120} color={NEU} weight={900} start={L(scene, 1, 0.68)}>How many?</Lbl>
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const g = G1;
  return (
    <>
      <Stage>
        <Cells g={g} rows={8} cols={8} />
        <Box g={g} r={T.r} c={T.c} h={T.h} w={T.w} color={TIE} start={L(scene, 1, 0.1)} draw={36} />
      </Stage>
      <Lbl x={g.ox + 4 * g.cs} y={70} w={200} align="center" size={52} color={NEU} start={L(scene, 1, 0.3)}>8</Lbl>
      <Lbl x={118} y={g.oy + 4 * g.cs - 30} w={80} align="center" size={52} color={NEU} start={L(scene, 1, 0.3)}>8</Lbl>
      <Card x={900} y={110} w={960} start={0}><span style={{ fontSize: 44 }}>{QUESTION}</span></Card>
      <Tally x={900} y={540} nb={6} nw={6} ok start={L(scene, 2, 0.5)} />
      <Choices x={900} y={680} start={(i) => [L(scene, 3, 0.05), L(scene, 3, 0.36), L(scene, 3, 0.7), L(scene, 4, 0.05), L(scene, 4, 0.55)][i]} items={CH} />
    </>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const g = G1;
  const s1 = L(scene, 1, 0.3), s2 = L(scene, 1, 0.55), s3 = L(scene, 1, 0.8);
  return (
    <>
      <Stage>
        <Cells g={g} rows={8} cols={8} />
        <Box g={g} r={1} c={1} h={1} w={1} color={NEU} start={s1} end={s2} />
        <Box g={g} r={T.r} c={T.c} h={T.h} w={T.w} color={TIE} start={s2} end={s3} />
        <Box g={g} r={1} c={1} h={8} w={8} color={NEU} start={s3} />
      </Stage>
      <Chip x={900} y={190} size={60} color={TIE} solid start={L(scene, 0, 0.45)}>counts when black = white</Chip>
      <Lbl x={900} y={330} size={56} color={NEU} start={s1} end={s2}>one square</Lbl>
      <Lbl x={900} y={330} size={56} color={TIE} start={s2} end={s3}>a frame that ties</Lbl>
      <Lbl x={900} y={330} size={56} color={NEU} start={s3}>the whole board</Lbl>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage><Cells g={G1} rows={8} cols={8} /></Stage>
    <div style={{ position: 'absolute', left: 900, top: 90, width: 960, lineHeight: 1.25, fontSize: 48, fontWeight: 800 }}>How many rectangles have as many black squares as white?</div>
    <Countdown scene={scene} seconds={5} x={1380} y={470} tick={TICK} />
    <Choices x={900} y={725} start={() => 0} items={CH} />
  </>
);

// ================================================================== rule-even
const CS = 130;
export const RuleEven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const one: G = { cs: CS, ox: 220, oy: 300 };
  const a: G = { cs: CS, ox: 220, oy: 250 }; // T enlarged: 3 rows x 4 cols, top-left cell black
  const ex: G = { cs: 100, ox: 1400, oy: 250 }; // 4 rows x 3 cols, vertical dominoes
  const cut = L(scene, 2, 0.02);
  const rowStart = [L(scene, 2, 0.45), L(scene, 2, 0.6), L(scene, 2, 0.75)];
  const hl = (k: number) => L(scene, 3, 0.1 + 0.1 * k);
  const cnt = range(6).filter((k) => f >= hl(k) + 4).length;
  const p4 = pulse(f, L(scene, 4, 0.12), 36);
  return (
    <>
      <Stage>
        <g opacity={win(f, 0, cut)}><Cells g={one} rows={1} cols={1} r0={1} c0={2} /></g>
        <g opacity={win(f, L(scene, 1, 0.0), cut)}><Cells g={{ ...one, ox: one.ox + CS }} rows={1} cols={1} r0={1} c0={3} /></g>
        <Dom x={one.ox} y={one.oy} w={2 * CS} h={CS} start={L(scene, 1, 0.6)} end={cut} />
        <g opacity={win(f, cut)}><Cells g={a} rows={3} cols={4} r0={T.r} c0={T.c} /></g>
        {range(3).flatMap((i) => range(2).map((j) => <Dom key={`a${i}${j}`} x={a.ox + 2 * j * CS} y={a.oy + i * CS} w={2 * CS} h={CS} start={rowStart[i] + j * 6} hl={hl(i * 2 + j)} />))}
        <g opacity={win(f, L(scene, 4, 0.35))}>
          <Cells g={ex} rows={4} cols={3} r0={1} c0={2} />
          {range(3).flatMap((j) => range(2).map((i) => <Dom key={`e${i}${j}`} x={ex.ox + j * ex.cs} y={ex.oy + 2 * i * ex.cs} w={ex.cs} h={2 * ex.cs} start={L(scene, 4, 0.5 + 0.06 * (j * 2 + i))} />))}
        </g>
      </Stage>
      <Tally x={900} y={300} nb={1} nw={0} ok={false} start={L(scene, 0, 0.55)} end={L(scene, 1, 0.0)} />
      <Tally x={900} y={300} nb={1} nw={1} ok start={L(scene, 1, 0.3)} end={cut} />
      <Lbl x={one.ox + CS} y={470} w={CS * 2} align="center" size={64} color={NEU} start={L(scene, 1, 0.82)} end={cut}>domino</Lbl>
      <Lbl x={150} y={a.oy + 1.5 * CS - 36} w={80} align="center" size={64} start={L(scene, 2, 0.2)}>3</Lbl>
      <Lbl x={a.ox + 2 * CS} y={a.oy - 90} w={400} align="center" size={64} color={EVEN} start={L(scene, 2, 0.2)} scale={1 + 0.18 * p4}>4 (even)</Lbl>
      <Tally x={220} y={700} nb={cnt} nw={cnt} start={L(scene, 3, 0.05)} size={60} />
      <Lbl x={900} y={705} size={64} color={TIE} start={L(scene, 3, 0.75)}>6 = 6</Lbl>
      <Mk x={1100} y={700} ok start={L(scene, 3, 0.78)} size={64} />
      <Lbl x={ex.ox - 120} y={ex.oy + 2 * ex.cs - 36} w={80} align="center" size={64} color={EVEN} start={L(scene, 4, 0.5)} scale={1 + 0.18 * p4}>4</Lbl>
      <Lbl x={ex.ox + 1.5 * ex.cs} y={ex.oy - 90} w={200} align="center" size={64} start={L(scene, 4, 0.5)}>3</Lbl>
    </>
  );
};

// ================================================================== rule-odd
export const RuleOdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a: G = { cs: CS, ox: 260, oy: 270 };
  const D = (i: number) => L(scene, 1, 0.06 + 0.1 * i);
  const aha = pop(f, L(scene, 3, 0.12), 30);
  return (
    <>
      <Stage>
        <Cells g={a} rows={3} cols={5} r0={N.r} c0={2} />
        {range(3).flatMap((i) => range(2).map((j) => <Dom key={`h${i}${j}`} x={a.ox + 2 * j * CS} y={a.oy + i * CS} w={2 * CS} h={CS} start={D(i * 2 + j)} />))}
        <Dom x={a.ox + 4 * CS} y={a.oy} w={CS} h={2 * CS} start={D(6)} />
        <Ring x={a.ox + 4 * CS} y={a.oy + 2 * CS} s={CS} start={L(scene, 1, 0.82)} />
      </Stage>
      <Lbl x={240} y={a.oy + 1.5 * CS - 30} w={200} align="right" size={52} color={ODD} start={L(scene, 0, 0.35)}>3 (odd)</Lbl>
      <Lbl x={a.ox + 2.5 * CS} y={a.oy - 90} w={500} align="center" size={60} color={ODD} start={L(scene, 0, 0.35)}>5 (odd)</Lbl>
      <Tally x={960} y={270} nb={7} nw={7} start={L(scene, 2, 0.15)} size={56} />
      <Eq x={960} y={370} start={L(scene, 2, 0.4)} tex={'+\\,1\\ \\text{black}\\ \\to\\ ' + tR('8\\ \\text{and}\\ 7')} size={56} />
      <Mk x={1700} y={376} ok={false} start={L(scene, 2, 0.5)} size={56} />
      <Lbl x={960} y={470} size={56} color={NO} start={L(scene, 2, 0.7)}>off by exactly 1</Lbl>
      <Card x={960} y={600} w={900} start={L(scene, 3, 0.12)} border={TIE} scale={0.88 + 0.12 * aha}>
        <div style={{ fontSize: 52, fontWeight: 900, textAlign: 'center', color: C.ink }}>
          {'\u25A0'} = {'\u25A1'} exactly when <span style={{ color: TIE }}>at least one side is even</span>
        </div>
      </Card>
    </>
  );
};
