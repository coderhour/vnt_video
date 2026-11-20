import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { AMB, Badge, Burst, Dot, Eq, F, Fill, GRN, GRN_D, INK, Lbl, RA2, Seg, Tick, Tx, VIO, lerp, mid, off } from './kit';
import { Corners, Fig, PQLabels, RLbl, geom, mk } from './geo';
import { Choices5 } from './panel';
import { C } from '../../lib/theme';
import type { Pt } from '../../lib/grid';

const g = geom(16, 12);
const PX = 1060;
const M_ = '#8a91a0';

/** A label that slides from `a` to `b` while turning to the diagonal's angle. */
const MoveLbl: React.FC<{ a: Pt; b: Pt; text: string; start: number; end?: number; color: string; ang: number }> = ({ a, b, text, start, end, color, ang }) => {
  const f = useCurrentFrame();
  const t = F(f, start, 26);
  if (t <= 0) return null;
  const p = lerp(a, b, t);
  return (
    <g transform={`rotate(${ang * t} ${p[0]} ${p[1]})`}>
      <Lbl p={p} text={text} start={start} end={end} size={50} color={color} glow={t < 1 ? 1 : 0} />
    </g>
  );
};

export const Tangents: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w, sg, se } = mk(scene);
  const l1 = w(1, 'a', 0, 0.1);
  const arrive = l1 + 26;
  const cOut = L(2, 0);
  const rowOut = L(5, 0);
  const row7Out = L(7, 0);
  const t5 = w(5, 'same', 0, 0.2);
  const rot = 180 * F(f, t5, 50);
  const ghost = F(f, t5 - 4, 6) * (1 - F(f, t5 + 62, 12));
  const sq5 = w(5, 'radius', 0, 0.6);
  const four = sg(7, -2);
  const q = w(7, 'q', 0, 0.4);
  return (
    <>
      <Stage>
        <Fig g={g} tint={1} />
        <Corners g={g} starts={[-30, -30, -30, -30]} />
        <PQLabels g={g} pStart={-30} qStart={-30} />
        {/* the pieces from the setup, still there */}
        <Fill p={[g.T1, g.B, g.T2, g.O1]} color={GRN} start={-30} a={0.3} />
        <Lbl p={off(mid(g.T1, g.B), 0, 56)} text="r" start={-30} end={w(4, 'sixteen', 0, 0.2)} size={54} color={GRN_D} />
        <Lbl p={off(mid(g.B, g.T2), 58, 0)} text="r" start={-30} end={w(4, 'sixteen', 0, 0.2)} size={54} color={GRN_D} />
        <Lbl p={off(mid(g.A, g.T1), 0, 58)} text="16 − r" start={-30} size={50} color={GRN_D} />
        <Lbl p={[g.B[0] + 150, mid(g.C, g.T2)[1]]} text="12 − r" start={-30} size={50} color={GRN_D} />
        {/* L0: equal tangent pieces at A */}
        <Seg a={g.A} b={g.T1} color={GRN} w={16} start={-30} />
        <Seg a={g.C} b={g.T2} color={GRN} w={16} start={-30} />
        <Seg a={g.A} b={g.dp(g.AP)} color={GRN} w={14} start={w(0, 'corner', 0, 0.3)} end={L(4, 0)} />
        <Tick a={g.A} b={g.T1} start={w(0, 'equal', 0, 0.8)} color={INK} n={2} />
        <Tick a={g.A} b={g.dp(g.AP)} start={w(0, 'equal', 0, 0.8)} color={INK} n={2} />
        {/* L1: copy the labels onto the diagonal pieces */}
        <MoveLbl a={off(mid(g.A, g.T1), 0, 58)} b={g.dp(6, 58)} text="16 − r" start={l1} end={w(4, 'sixteen', 0, 0.2)} color={GRN_D} ang={g.ang} />
        <Seg a={g.C} b={g.dp(g.AP)} color={GRN} w={14} start={w(1, 'c', 0, 0.55)} end={L(4, 0)} />
        <MoveLbl a={[g.B[0] + 150, mid(g.C, g.T2)[1]]} b={g.dp(15.5, 58)} text="12 − r" start={w(1, 'c', 0, 0.55)} end={w(4, 'and', 0, 0.4)} color={GRN_D} ang={g.ang} />
        {/* L4: the numbers on the diagonal pieces */}
        <RLbl g={g} p={g.dp(6, 58)} text="12" start={w(4, 'twelve', 0, 0.55)} size={54} color={GRN_D} />
        <RLbl g={g} p={g.dp(16.5, 58)} text="8" start={w(4, 'eight', 0, 0.9)} size={54} color={GRN_D} />
        {/* L5: ghost of the lower triangle half-turns onto the upper one */}
        {ghost > 0 && (
          <g opacity={ghost} transform={`rotate(${rot} ${g.M[0]} ${g.M[1]})`}>
            <polygon points={[g.A, g.B, g.C].map((p) => p.join(',')).join(' ')} fill={GRN} fillOpacity={0.3} stroke={GRN_D} strokeWidth={7} strokeDasharray="14 10" />
            <circle cx={g.O1[0]} cy={g.O1[1]} r={g.ri} fill="none" stroke={GRN_D} strokeWidth={7} strokeDasharray="14 10" />
          </g>
        )}
        <Fill p={[g.D, g.T3, g.O2, g.T4]} color={VIO} start={sq5} a={0.38} />
        <Seg a={g.O2} b={g.T3} color={VIO} w={9} start={sq5} />
        <Seg a={g.O2} b={g.T4} color={VIO} w={9} start={sq5 + 8} />
        <Dot p={g.T3} start={sq5} color={VIO} />
        <Dot p={g.T4} start={sq5 + 8} color={VIO} />
        <RA2 p={g.T3} u={[0, -1]} v={[1, 0]} start={sq5 + 12} />
        <RA2 p={g.T4} u={[0, 1]} v={[-1, 0]} start={sq5 + 16} />
        <Lbl p={mid(g.D, g.O2)} text="r = 4" start={w(5, 'four', 0, 0.9)} size={42} color={VIO} />
        {/* L6: the edge from A up, then A to Q on the diagonal */}
        <Seg a={g.A} b={g.D} color={VIO} w={16} start={w(6, 'edge', 0, 0.2)} />
        <Lbl p={[g.A[0] - 64, mid(g.A, g.D)[1]]} text="12" start={w(6, 'twelve', 0, 0.4)} size={54} />
        <Seg a={g.A} b={g.T3} color={AMB} w={16} start={w(6, 'minus', 0, 0.5)} end={w(6, 'eight', 0, 0.9) + 20} />
        <Seg a={g.A} b={g.dp(g.AQ)} color={VIO} w={14} start={w(6, 'eight', 0, 0.9)} />
        <RLbl g={g} p={g.dp(4, -62)} text="8" start={w(6, 'eight', 0, 0.9) + 8} size={54} color={VIO} />
        {/* L7: the gap */}
        <Seg a={g.dp(g.AQ)} b={g.dp(g.AP)} color={AMB} w={16} start={sg(7, -3)} />
        <RLbl g={g} p={g.dp((g.AP + g.AQ) / 2, 66)} text="?" start={sg(7, -3)} end={four} size={64} color={AMB} />
        <RLbl g={g} p={g.dp((g.AP + g.AQ) / 2, 66)} text="4" start={four} size={64} color={AMB} />
      </Stage>
      {/* panel */}
      <Tx x={PX} y={160} start={L(0, 0)} end={cOut} size={50} weight={800} w={800}>
        From a corner, the two distances to the circle's touch points are <span style={{ color: GRN_D }}>equal</span>.
      </Tx>
      <Eq x={PX} y={180} start={w(2, 'sixteen', 0, 0.3)} end={rowOut} tex={'(16 - r) + (12 - r) = 20'} />
      <Eq x={PX} y={290} start={w(3, 'twenty', 0, 0.2)} end={rowOut} tex={'28 - 2r = 20'} />
      <Eq x={PX} y={390} start={w(3, 'so', 0, 0.5)} end={rowOut} tex={'2r = 8'} />
      <Eq x={PX} y={490} start={w(3, 'and', 0, 0.8)} end={rowOut} tex={'r = 4'} color={C.green} />
      <Eq x={PX} y={590} start={w(4, 'sixteen', 0, 0.3)} end={rowOut} tex={'AP = 16 - 4 = 12'} />
      <Eq x={PX} y={690} start={w(4, 'and', 0, 0.55)} end={rowOut} tex={'CP = 12 - 4 = 8'} />
      <Eq x={PX} y={180} start={q} end={row7Out} tex={'AQ = 12 - 4 = 8'} />
      <Eq x={PX} y={180} start={w(7, 'p', 0, 0.1)} tex={'AP = 12'} />
      <Eq x={PX} y={280} start={w(7, 'q', 0, 0.4)} tex={'AQ = 8'} />
      <Eq x={PX} y={380} start={sg(7, -3)} end={four} tex={'PQ = 12 - 8 = {?}'} />
      <Eq x={PX} y={380} start={four} tex={'PQ = 12 - 8 = 4'} color={C.green} />
      <Choices5 x={PX} y={680} size={44} start={four - 10} green={F(f, four, 6) > 0.5 ? 2 : -1} />
      <Burst x={1300} y={570} start={se(7)} seed={7} />
      <Badge x={PX} y={510} start={se(7)}>
        4
      </Badge>
    </>
  );
};
void M_;
