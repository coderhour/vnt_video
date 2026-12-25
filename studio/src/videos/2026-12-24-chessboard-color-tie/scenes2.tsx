import { useCurrentFrame } from 'remotion';
import { range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Box, CHIME, Cells, Chip, EVEN, Eq, G2, L, Lbl, Mk, N, NEU, NO, ODD, TIE, T, WTable, gx, pulse, tG, win, ease } from './parts';

const g = G2;
const PX = 900;
const BARY = g.oy - 40; // width bar above the board
const BARX = g.ox - 42; // height bar left of the board

// ================================================================== sol1-all
export const Sol1All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bar = (w: number, spot: number, a: number, b?: number) => (
    <rect x={g.ox + (spot - 1) * g.cs + 3} y={BARY} width={w * g.cs - 6} height={22} rx={11} fill={NEU} opacity={win(f, a, b)} />
  );
  const colStart = (k: number) => L(scene, 2, 0.12 + 0.085 * k);
  const barEnd = L(scene, 2, 0.3);
  const vb = win(f, L(scene, 3, 0.62));
  return (
    <>
      <Stage>
        <Cells g={g} rows={8} cols={8} />
        {bar(8, 1, L(scene, 1, 0.08), L(scene, 1, 0.42))}
        {bar(7, 1, L(scene, 1, 0.42), L(scene, 1, 0.65))}
        {bar(7, 2, L(scene, 1, 0.65), barEnd)}
        <rect x={BARX} y={g.oy + 3} width={22} height={8 * g.cs - 6} rx={11} fill={NEU} opacity={vb} />
      </Stage>
      <Eq x={PX} y={115} start={L(scene, 0, 0.35)} tex={'\\text{ties} = \\text{all} - (\\text{odd}\\times\\text{odd})'} size={56} />
      <Lbl x={PX} y={230} size={56} start={L(scene, 1, 0.1)} end={L(scene, 1, 0.45)} color={NEU}>width 8: 1 way</Lbl>
      <Lbl x={PX} y={230} size={56} start={L(scene, 1, 0.45)} end={colStart(0)} color={NEU}>width 7: 2 ways</Lbl>
      <WTable x={PX} y={230} colStart={colStart} />
      <Eq x={PX} y={430} start={L(scene, 3, 0.1)} tex={'1+2+\\cdots+8 = 36\\ \\text{widths}'} size={56} />
      <Eq x={PX} y={515} start={L(scene, 3, 0.68)} tex={'36\\ \\text{heights}'} size={56} />
      <Eq x={PX} y={620} start={L(scene, 4, 0.3)} tex={'36\\times 36 = 1296'} size={84} color={NEU} />
    </>
  );
};

// ================================================================== sol1-odd
export const Sol1Odd: SceneComponent = ({ scene }) => {
  const ringAt = [0.15, 0.4, 0.62, 0.82];
  return (
    <>
      <Stage>
        <Cells g={g} rows={8} cols={8} />
        <Box g={g} r={N.r} c={N.c} h={N.h} w={N.w} color={NO} start={L(scene, 2, 0.45)} end={L(scene, 3, 0.0)} />
      </Stage>
      <WTable x={PX} y={230} colStart={() => 0} dimAt={L(scene, 0, 0.12)} ring={(k) => ((8 - k) % 2 === 1 ? L(scene, 0, ringAt[(7 - k) / 2]) : undefined)} />
      <Eq x={PX} y={430} start={L(scene, 1, 0.1)} end={L(scene, 3, 0.0)} tex={'8+6+4+2 = 20\\ \\text{odd widths}'} size={56} />
      <Eq x={PX} y={515} start={L(scene, 1, 0.62)} end={L(scene, 3, 0.0)} tex={'20\\ \\text{odd heights}'} size={56} />
      <Eq x={PX} y={600} start={L(scene, 2, 0.25)} tex={'20\\times 20 = 400'} size={72} color={NEU} />
      <Lbl x={PX + 600} y={620} size={44} color={NO} start={L(scene, 2, 0.5)} end={L(scene, 3, 0.0)} w={320}>never tie</Lbl>
      <Eq x={PX} y={430} start={L(scene, 3, 0.1)} end={L(scene, 4, 0.0)} tex={'1296 - 400 = \\,?'} size={84} />
      <Eq x={PX} y={430} start={L(scene, 4, 0.08)} tex={'1296 - 400 = ' + tG('896')} size={84} />
      <Answer x={1650} y={700} value="D" start={L(scene, 4, 0.78)} chime={CHIME} />
      <Confetti x={1650} y={700} start={L(scene, 4, 0.78)} seed={7} />
    </>
  );
};

// ================================================================== sol2
const LX = (i: number) => g.ox + i * g.cs;
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0.55), l2 = L(scene, 2, 0.3);
  const colored = ease(f, l2, 12);
  const c5 = L(scene, 5, 0.0);
  const lineCol = (i: number) => (i % 2 === 0 ? EVEN : ODD);
  return (
    <>
      <Stage>
        <Cells g={g} rows={8} cols={8} />
        <Box g={g} r={T.r} c={T.c} h={T.h} w={T.w} color={TIE} start={l1} end={L(scene, 2, 0.1)} sw={6} />
        {range(9).map((i) => {
          const hot = i === 2 || i === 6;
          const o = hot ? win(f, l1, L(scene, 2, 0.1)) : 0;
          return (
            <g key={i}>
              <line x1={LX(i)} x2={LX(i)} y1={g.oy - 6} y2={g.oy + 8 * g.cs + 6} stroke={lineCol(i)} strokeWidth={8} opacity={colored} />
              <line x1={LX(i)} x2={LX(i)} y1={g.oy - 6} y2={g.oy + 8 * g.cs + 6} stroke={NEU} strokeWidth={10} opacity={o} />
            </g>
          );
        })}
      </Stage>
      {range(9).map((i) => (
        <Lbl key={i} x={LX(i)} y={g.oy - 62} w={60} align="center" size={48} weight={900} color={colored > 0.5 ? lineCol(i) : C.ink} start={L(scene, 1, 0.0)}>{i}</Lbl>
      ))}
      <Eq x={PX} y={185} start={L(scene, 1, 0.6)} end={c5} tex={'6 - 2 = 4'} label="gap" size={64} />
      <Eq x={PX} y={285} start={L(scene, 2, 0.35)} end={c5} tex={'\\text{even} - \\text{even} = \\text{even}'} size={56} color={EVEN} />
      <Eq x={PX} y={365} start={L(scene, 2, 0.75)} end={c5} tex={'\\text{odd} - \\text{odd} = \\text{even}'} size={56} color={ODD} />
      <Eq x={PX} y={470} start={L(scene, 3, 0.55)} end={c5} tex={'5\\times 4\\div 2 = 10'} label="even lines" size={60} color={EVEN} />
      <Eq x={PX} y={550} start={L(scene, 4, 0.2)} end={c5} tex={'4\\times 3\\div 2 = 6'} label="odd lines" size={60} color={ODD} />
      <Eq x={PX} y={640} start={L(scene, 4, 0.6)} end={c5} tex={'10 + 6 = 16\\ \\text{even widths}'} size={64} color={C.ink} />
      <Lbl x={PX} y={730} size={48} color={C.muted} start={L(scene, 4, 0.85)} end={c5}>16 even heights too</Lbl>
      <Eq x={PX} y={200} start={L(scene, 5, 0.3)} tex={'16\\times 36 = 576'} label="case 1" size={72} />
      <Eq x={PX} y={330} start={L(scene, 6, 0.35)} tex={'20\\times 16 = 320'} label="case 2" size={72} />
      <Eq x={PX} y={470} start={L(scene, 7, 0.25)} tex={'576 + 320 = ' + tG('896')} size={80} />
      <Mk x={1600} y={485} ok start={L(scene, 7, 0.6)} size={64} />
      <Chip x={PX} y={640} start={L(scene, 8, 0.5)} color={NEU} solid size={46}>a second count = a safety check</Chip>
    </>
  );
};
