import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { AMB, Dot, Eq, F, GRN, GRN_D, INK, Lbl, Seg, Tx, VIO, lerp, pts } from './kit';
import { Corners, Fig, PQLabels, RLbl, geom, mk } from './geo';
import { C } from '../../lib/theme';

const g = geom(16, 12);
const PX = 1060;
const GREY = '#8a91a0';

export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const t0 = w(0, 'spin', 0, 0.25);
  const rot = 180 * F(f, t0, 70);
  const ghost = F(f, t0 - 4, 6) * (1 - F(f, L(2, 0) - 6, 14));
  const swap = F(f, w(1, 'swap', 0, 0.5) - 10, 10) * (1 - F(f, L(2, 0) - 20, 14));
  const s2 = w(2, 'a', 0, 0.1);
  const tok = F(f, s2, 40);
  const pTok = F(f, w(2, 'p', 0, 0.35), 40);
  const mS = w(3, 'middle', 0, 0.1);
  return (
    <>
      <Stage>
        <Fig g={g} />
        <Corners g={g} starts={[-30, -30, -30, -30]} />
        <PQLabels g={g} pStart={-30} qStart={-30} />
        {/* the half turn */}
        <circle cx={g.M[0]} cy={g.M[1]} r={16} fill={INK} stroke="#fff" strokeWidth={4} opacity={F(f, w(0, 'center', 0, 0.8), 10)} />
        {ghost > 0 && (
          <g opacity={ghost} transform={`rotate(${rot} ${g.M[0]} ${g.M[1]})`}>
            <polygon points={pts(g.A, g.B, g.C)} fill={GRN} fillOpacity={0.12 + 0.3 * swap} stroke={GRN_D} strokeWidth={7} strokeDasharray="14 10" />
            <polygon points={pts(g.A, g.D, g.C)} fill={VIO} fillOpacity={0.12 + 0.3 * swap} stroke={VIO} strokeWidth={7} strokeDasharray="14 10" />
            <circle cx={g.O1[0]} cy={g.O1[1]} r={g.ri} fill="none" stroke={GRN_D} strokeWidth={9} strokeDasharray="14 10" />
            <circle cx={g.O2[0]} cy={g.O2[1]} r={g.ri} fill="none" stroke={VIO} strokeWidth={9} strokeDasharray="14 10" />
          </g>
        )}
        {/* L2: A lands on C, P lands on Q */}
        <Seg a={g.dp(0, 14)} b={g.dp(g.AP, 14)} color={GRN} w={12} start={w(2, 'twelve', 1, 0.8)} />
        <Seg a={g.dp(20, -14)} b={g.dp(g.AQ, -14)} color={VIO} w={12} start={w(2, 'twelve', 0, 0.4)} />
        {tok > 0 && tok < 1.0001 && (
          <>
            <Lbl p={lerp(g.dp(0, 116), g.dp(20, 116), tok)} text="A" start={s2} end={L(3, 0)} size={50} color={GRN_D} glow={1} />
            <Lbl p={lerp(g.dp(g.AP, 60), g.dp(g.AQ, 60), pTok)} text="P" start={w(2, 'p', 0, 0.35)} end={L(3, 0)} size={50} color={GRN_D} glow={1} />
          </>
        )}
        {/* L3: the middle, 10 from each end, 2 either side */}
        <Dot p={g.dp(10)} start={mS} color={INK} r={16} />
        <RLbl g={g} p={g.dp(5, 62)} text="10" start={w(3, 'ten', 0, 0.2)} size={52} color={AMB} />
        <RLbl g={g} p={g.dp(15, 62)} text="10" start={w(3, 'ten', 0, 0.2) + 8} size={52} color={AMB} />
        <Seg a={g.dp(10, -30)} b={g.dp(g.AP, -30)} color={GRN} w={12} start={w(3, 'two', 0, 0.5)} />
        <RLbl g={g} p={g.dp(11, -78)} text="2" start={w(3, 'two', 0, 0.5)} size={52} color={GRN_D} />
        <Seg a={g.dp(g.AQ, 30)} b={g.dp(10, 30)} color={VIO} w={12} start={w(3, 'two', 1, 0.8)} />
        <RLbl g={g} p={g.dp(9, 78)} text="2" start={w(3, 'two', 1, 0.8)} size={52} color={VIO} />
        <Seg a={g.dp(g.AQ)} b={g.dp(g.AP)} color={AMB} w={16} start={w(4, 'gap', 0, 0.6)} />
      </Stage>
      <Eq x={PX} y={180} start={w(2, 'twelve', 0, 0.4)} end={L(3, 0)} tex={'CQ = 12'} />
      <Eq x={PX} y={290} start={w(2, 'twelve', 1, 0.8)} end={L(3, 0)} tex={'AP = 12'} />
      <Eq x={PX} y={200} start={w(4, 'two', 0, 0.1)} tex={'2 + 2 = 4'} color={C.green} size={72} />
      <Tx x={PX} y={400} start={w(5, 'half', 0, 0.3)} size={50} weight={800} w={800}>
        Pick it when a <span style={{ color: VIO }}>half turn</span> fits the picture onto itself.
      </Tx>
    </>
  );
};

export const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const out = L(2, 0);
  void f;
  return (
    <>
      <Stage>
        <Fig g={g} />
        <Corners g={g} starts={[-30, -30, -30, -30]} />
        <PQLabels g={g} pStart={-30} qStart={-30} />
        <Seg a={g.dp(0, 14)} b={g.dp(g.AP, 14)} color={GRN} w={12} start={w(0, 'sixteen', 0, 0.5)} />
        <RLbl g={g} p={g.dp(6, 66)} text="16 − r" start={w(0, 'sixteen', 0, 0.5)} size={50} color={GRN_D} />
        <Seg a={g.dp(0, -14)} b={g.dp(g.AQ, -14)} color={VIO} w={12} start={w(0, 'twelve', 0, 0.5)} />
        <RLbl g={g} p={g.dp(3.6, -72)} text="12 − r" start={w(0, 'twelve', 0, 0.5)} size={46} color={VIO} />
        <Seg a={g.dp(g.AQ)} b={g.dp(g.AP)} color={AMB} w={16} start={w(1, 'gap', 0, 0.2)} />
      </Stage>
      <Eq x={900} y={170} start={w(0, 'sixteen', 0, 0.5)} end={out} tex={'AP = 16 - r'} />
      <Eq x={900} y={270} start={w(0, 'twelve', 0, 0.5)} end={out} tex={'AQ = 12 - r'} />
      <Eq x={900} y={370} start={w(0, 'remember', 0, 0.05)} end={out} tex={'r = 4'} color={GREY} />
      <Eq x={900} y={500} start={w(1, 'subtract', 0, 0.1)} end={out} tex={'PQ = (16 \\cancel{- r}) - (12 \\cancel{- r})'} />
      <Eq x={900} y={610} start={w(1, 'just', 0, 0.2)} end={out} tex={'PQ = 16 - 12 = 4'} color={C.green} />
      <Tx x={900} y={230} start={w(2, 'any', 0, 0.2)} size={52} weight={800} w={900}>
        In any rectangle cut this way:
      </Tx>
      <Eq x={900} y={330} start={w(2, 'gap', 0, 0.2)} tex={'\\text{gap} = \\text{long side} - \\text{short side}'} size={52} box boxColor="#fff" edge={AMB} />
    </>
  );
};
void GRN;
