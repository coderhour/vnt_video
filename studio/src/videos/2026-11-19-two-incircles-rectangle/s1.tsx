import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { AMB, Chip, Dot, Eq, F, GRN, GRN_D, INK, Lbl, RA2, Fill, Seg, TICK, Tx, VIO, mid, off } from './kit';
import { Corners, Fig, GapMark, PQLabels, RLbl, SideNums, geom, mk, pulse } from './geo';
import { Choices5, QCard } from './panel';

const G0 = geom(16, 14); // off-scale drawing shown before the pause

export const Intro: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  return (
    <>
      <Stage>
        <Fig g={G0} />
        <SideNums g={G0} w="16" h="12" start={-30} />
        <GapMark g={G0} start={w(0, 'touch', 0, 0.3)} />
      </Stage>
      <Tx x={930} y={330} start={w(0, 'two', 0, 0.2)} size={74} weight={900} w={900}>
        Find the gap.
      </Tx>
      <Tx x={930} y={440} start={w(0, 'really', 0, 0.2)} size={60} weight={800} color={VIO} w={900}>
        Where do the circles touch?
      </Tx>
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const hi = [0, 1, 2].map((k) => pulse(f, L(k, 0), k < 2 ? L(k + 1, 0) : L(3, 0)));
  const words = ['zero', 'two', 'four', 'six', 'eight'];
  const glow = words.map((wd) => pulse(f, w(3, wd, 0, 0.5), w(3, wd, 0, 0.5) + 26));
  return (
    <>
      <Stage>
        <Fig g={G0} circGlow={hi[1]} ptGlow={hi[2]} />
        <SideNums g={G0} w="16" h="12" start={-30} glow={hi[0] > 0.4 ? 1 : 0} />
      </Stage>
      <QCard x={900} y={150} w={960} size={44} hi={hi} start={-30} />
      <Choices5 x={900} y={600} glow={glow} start={-30} />
    </>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const hi = pulse(f, L(2, 0), scene.frames);
  return (
    <>
      <Stage>
        <Fig g={G0} />
        <SideNums g={G0} w="16" h="12" start={-30} />
        <Corners g={G0} starts={[w(1, 'a', 0, 0.3), w(1, 'b', 0, 0.4), w(1, 'c', 0, 0.5), w(1, 'd', 0, 0.55)]} />
        <PQLabels g={G0} pStart={w(1, 'p', 0, 0.85)} qStart={w(1, 'q', 0, 0.95)} />
        <GapMark g={G0} start={w(2, 'distance', 0, 0.3)} labelStart={w(2, 'from', 0, 0.5)} />
      </Stage>
      <QCard x={900} y={130} w={960} size={40} hi={[0, 0, hi]} start={-30} />
      <Choices5 x={900} y={520} size={42} start={-30} />
      <Chip x={900} y={660} start={w(2, 'distance', 0, 0.3)} size={60}>PQ = ?</Chip>
    </>
  );
};

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig g={G0} />
      <SideNums g={G0} w="16" h="12" start={-30} />
      <Corners g={G0} starts={[-30, -30, -30, -30]} />
      <PQLabels g={G0} pStart={-30} qStart={-30} />
      <GapMark g={G0} start={-30} />
    </Stage>
    <QCard x={900} y={110} w={960} size={36} start={-30} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '1380px 600px' }}>
      <Countdown scene={scene} seconds={5} x={1380} y={600} tick={TICK} />
    </div>
  </>
);

// ---------------------------------------------------------------- Solution 1, setup (true scale)
export const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const Hm = 14 - 2 * F(f, w(0, 'redraw', 0, 0.4), 40);
  const g = geom(16, Hm);
  const t = geom(16, 12); // final true geometry for the pieces that only appear after the redraw
  const rowOut = L(2, 0);
  const sqStart = w(3, 'square', 0, 0.4);
  return (
    <>
      <Stage>
        <Fig g={g} />
        <SideNums g={g} w="16" h="12" start={-30} wEnd={w(4, 'along', 0, 0.2)} hEnd={w(5, 'up', 0, 0.2)} />
        <Corners g={g} starts={[-30, -30, -30, -30]} />
        <PQLabels g={g} pStart={-30} qStart={-30} />
        {/* L1: the diagonal */}
        <Seg a={t.A} b={t.C} color={AMB} w={14} start={w(1, 'diagonal', 0, 0.2)} end={L(2, 0)} />
        <RLbl g={t} p={t.dp(5, 70)} text="20" start={w(1, 'twenty', 0, 0.8)} size={54} color={AMB} />
        {/* L2: radii to the touch points, right angles */}
        <Seg a={t.O1} b={t.T1} color={GRN_D} w={9} start={w(2, 'radius', 0, 0.35)} />
        <Seg a={t.O1} b={t.T2} color={GRN_D} w={9} start={w(2, 'radius', 0, 0.35) + 10} />
        <Dot p={t.T1} start={w(2, 'radius', 0, 0.35)} color={GRN_D} />
        <Dot p={t.T2} start={w(2, 'radius', 0, 0.35) + 10} color={GRN_D} />
        <RA2 p={t.T1} u={[0, -1]} v={[1, 0]} start={w(2, 'right', 0, 0.7)} />
        <RA2 p={t.T2} u={[0, 1]} v={[-1, 0]} start={w(2, 'right', 0, 0.7) + 6} />
        {/* L3: the little square, sides r */}
        <Fill p={[t.T1, t.B, t.T2, t.O1]} color={GRN} start={sqStart} a={0.38} />
        <Lbl p={off(mid(t.T1, t.B), 0, 56)} text="r" start={w(3, 'radius', 0, 0.9)} size={54} color={GRN_D} />
        <Lbl p={off(mid(t.B, t.T2), 58, 0)} text="r" start={w(3, 'radius', 0, 0.9) + 8} size={54} color={GRN_D} />
        {/* L4: A to the touch point on the bottom */}
        <Seg a={t.A} b={t.T1} color={GRN} w={16} start={w(4, 'along', 0, 0.2)} />
        <Lbl p={off(mid(t.A, t.T1), 0, 58)} text="16 − r" start={w(4, 'sixteen', 0, 0.5)} size={50} color={GRN_D} />
        {/* L5: C down to the touch point on the right side */}
        <Seg a={t.C} b={t.T2} color={GRN} w={16} start={w(5, 'up', 0, 0.2)} />
        <Lbl p={[t.B[0] + 150, mid(t.C, t.T2)[1]]} text="12 − r" start={w(5, 'twelve', 0, 0.5)} size={50} color={GRN_D} />
      </Stage>
      <Tx x={930} y={160} start={w(0, 'redraw', 0, 0.4)} end={L(1, 0)} size={56} weight={900} w={900} color={'#8a91a0'}>
        Redrawn to scale
      </Tx>
      <Eq x={1060} y={180} start={w(1, 'sixteen', 0, 0.2)} end={rowOut} tex={'16^2 + 12^2 = 400'} />
      <Eq x={1060} y={290} start={w(1, 'diagonal', 1, 0.7)} end={rowOut} tex={'\\sqrt{400} = 20'} />
    </>
  );
};
void INK;
void VIO;
void GRN;
