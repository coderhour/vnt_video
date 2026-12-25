import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Answer, Confetti } from '../../lib/ui';
import { Box, CHIME, Card, Cells, Chip, Dom, EVEN, Eq, G1, G3, type G, L, Lbl, Mk, N, NEU, NO, Ring, T, TICK, TIE, tG, tR, win } from './parts';

// ================================================================== traps
const PX = 900;
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const a0 = L(scene, 0, 0.08), a1 = L(scene, 1, 0.0);
  const b0 = L(scene, 1, 0.08), b1 = L(scene, 3, 0.0);
  const c0 = L(scene, 3, 0.08), c1 = L(scene, 5, 0.0);
  const e0 = L(scene, 5, 0.1);
  
  const cell = (ok: boolean, col: number, row: number, start: number) => (
    <div key={`${col}${row}`} style={{ position: 'absolute', left: PX + 270 + col * 270, top: 450 + row * 100, width: 260, height: 90, borderRadius: 16, background: ok ? 'rgba(33,196,93,0.18)' : 'rgba(239,67,67,0.18)', border: `5px solid ${ok ? TIE : NO}`, boxSizing: 'border-box', opacity: win(f, start, b1) }} />
  );
  return (
    <>
      <Stage>
        <Cells g={g} rows={8} cols={8} />
        <Box g={g} r={N.r} c={N.c} h={N.h} w={N.w} color={NO} start={L(scene, 0, 0.3)} end={a1} />
        {range(9).map((i) => (
          <line key={i} x1={g.ox + i * g.cs} x2={g.ox + i * g.cs} y1={g.oy - 8} y2={g.oy + 8 * g.cs + 8} stroke={EVEN} strokeWidth={10} opacity={0.85 * ease(f, L(scene, 4, 0.62), 10) * (1 - ease(f, c1, 8))} />
        ))}
        <Box g={g} r={1} c={1} h={8} w={8} color={NEU} start={L(scene, 5, 0.3)} />
      </Stage>
      {/* A */}
      <Eq x={PX} y={170} start={a0} end={a1} tex={'20\\times 20 = 400'} label="A" labelColor={NO} size={84} color={NO} />
      <Lbl x={PX} y={300} size={52} color={NO} start={L(scene, 0, 0.45)} end={a1}>odd {'\u00D7'} odd: these never tie</Lbl>
      {/* B */}
      <Eq x={PX} y={150} start={b0} end={b1} tex={'1296\\div 2 = 648'} label="B" labelColor={NO} size={84} color={NO} />
      <Lbl x={PX} y={290} size={52} color={TIE} start={L(scene, 2, 0.1)} end={b1}>a tie: 1 even side is enough</Lbl>
      {['even width', 'odd width'].map((t, i) => (
        <Lbl key={t} x={PX + 270 + i * 270 + 130} y={375} w={260} align="center" size={44} color={C.muted} start={L(scene, 2, 0.25)} end={b1}>{t}</Lbl>
      ))}
      {['even height', 'odd height'].map((t, i) => (
        <Lbl key={t} x={PX + 250} y={472 + i * 100} w={260} align="right" size={44} color={C.muted} start={L(scene, 2, 0.25)} end={b1}>{t}</Lbl>
      ))}
      {cell(true, 0, 0, L(scene, 2, 0.4))}
      {cell(true, 1, 0, L(scene, 2, 0.5))}
      {cell(true, 0, 1, L(scene, 2, 0.6))}
      {cell(false, 1, 1, L(scene, 2, 0.75))}
      <Mk x={PX + 270 + 270 + 100} y={452 + 100} ok={false} start={L(scene, 2, 0.8)} size={56} end={b1} />
      {/* C */}
      <Eq x={PX} y={150} start={c0} end={c1} tex={'28\\times 28 = 784'} label="C" labelColor={NO} size={84} color={NO} />
      <Eq x={PX} y={290} start={L(scene, 4, 0.12)} end={c1} tex={tR('8\\ \\text{lines}') + ': 8\\times 7\\div 2 = 28'} size={56} />
      <Mk x={PX + 760} y={290} ok={false} start={L(scene, 4, 0.42)} size={56} end={c1} />
      <Eq x={PX} y={410} start={L(scene, 4, 0.7)} end={c1} tex={'9\\ \\text{lines: } 9\\times 8\\div 2 = ' + tG('36')} size={56} />
      {/* E */}
      <Eq x={PX} y={170} start={e0} tex={'36\\times 36 = 1296'} label="E" labelColor={NO} size={84} color={NO} />
      <Lbl x={PX} y={310} size={64} color={NEU} start={L(scene, 5, 0.35)}>= ALL the rectangles</Lbl>
    </>
  );
};

// ================================================================== variant
const VQ = 'Your turn: a checkerboard 6 squares across and 5 squares tall. How many rectangles along its grid lines have equal black and white squares?';
const VBoard: React.FC<{ g?: G }> = ({ g = G3 }) => (
  <>
    <Stage><Cells g={g} rows={5} cols={6} /></Stage>
    <Lbl x={g.ox + 3 * g.cs} y={g.oy - 66} w={200} align="center" size={52} color={NEU} start={0}>6</Lbl>
    <Lbl x={g.ox - 52} y={g.oy + 2.5 * g.cs - 32} w={80} align="center" size={52} color={NEU} start={0}>5</Lbl>
  </>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VBoard />
    <Card x={PX + 40} y={170} w={920} start={L(scene, 1, 0.0)}><span style={{ fontSize: 46 }}>A checkerboard is 6 squares across and 5 squares tall. How many rectangles along its grid lines have equal black and white squares?</span></Card>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VBoard />
    <div style={{ position: 'absolute', left: PX + 40, top: 110, width: 920, lineHeight: 1.25, fontSize: 46, fontWeight: 800 }}>6 across, 5 tall: how many rectangles have equal black and white?</div>
    <Countdown scene={scene} seconds={5} x={1400} y={540} tick={TICK} />
  </>
);

export const VariantAnswer: SceneComponent = ({ scene }) => (
  <>
    <VBoard />
    <Eq x={PX} y={120} start={L(scene, 0, 0.1)} tex={'1+2+\\cdots+6 = 21\\ \\text{widths}'} size={56} />
    <Eq x={PX} y={200} start={L(scene, 0, 0.55)} tex={'1+2+\\cdots+5 = 15\\ \\text{heights}'} size={56} />
    <Eq x={PX} y={290} start={L(scene, 1, 0.3)} tex={'21\\times 15 = 315'} size={72} color={NEU} />
    <Eq x={PX} y={400} start={L(scene, 2, 0.1)} tex={'6+4+2 = 12'} label="odd widths" size={56} />
    <Eq x={PX} y={480} start={L(scene, 2, 0.55)} tex={'5+3+1 = 9'} label="odd heights" size={56} />
    <Eq x={PX} y={565} start={L(scene, 3, 0.1)} tex={'12\\times 9 = 108'} size={64} />
    <Eq x={PX} y={660} start={L(scene, 3, 0.62)} end={L(scene, 4, 0.05)} tex={'315 - 108 = \\,?'} size={80} />
    <Eq x={PX} y={660} start={L(scene, 4, 0.1)} tex={'315 - 108 = ' + tG('207')} size={80} />
    <Sequence from={L(scene, 4, 0.78)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    <Confetti x={1700} y={380} start={L(scene, 4, 0.78)} seed={11} />
  </>
);

// ================================================================== recap
export const Recap: SceneComponent = ({ scene }) => {
  const a: G = { cs: 100, ox: 280, oy: 230 };
  const b: G = { cs: 100, ox: 820, oy: 230 };
  return (
    <>
      <Stage>
        <Cells g={a} rows={3} cols={4} r0={T.r} c0={T.c} />
        {range(3).flatMap((i) => range(2).map((j) => <Dom key={`a${i}${j}`} x={a.ox + 2 * j * 100} y={a.oy + i * 100} w={200} h={100} start={L(scene, 0, 0.1 + 0.05 * (i * 2 + j))} />))}
        <Cells g={b} rows={3} cols={5} r0={N.r} c0={2} />
        {range(3).flatMap((i) => range(2).map((j) => <Dom key={`b${i}${j}`} x={b.ox + 2 * j * 100} y={b.oy + i * 100} w={200} h={100} start={L(scene, 0, 0.5 + 0.05 * (i * 2 + j))} />))}
        <Dom x={b.ox + 400} y={b.oy} w={100} h={200} start={L(scene, 0, 0.85)} />
        <Ring x={b.ox + 400} y={b.oy + 200} s={100} start={L(scene, 0, 0.9)} />
      </Stage>
      <Lbl x={a.ox + 200} y={570} w={500} align="center" size={50} color={TIE} start={L(scene, 0, 0.35)}>even side {'\u2192'} tie</Lbl>
      <Lbl x={b.ox + 250} y={570} w={700} align="center" size={50} color={NO} start={L(scene, 0, 0.92)}>odd {'\u00D7'} odd {'\u2192'} 1 left over</Lbl>
      <Eq x={520} y={700} start={L(scene, 1, 0.2)} tex={'\\text{ties} = \\text{all} - (\\text{odd}\\times\\text{odd})'} size={64} color={NEU} />
      <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
