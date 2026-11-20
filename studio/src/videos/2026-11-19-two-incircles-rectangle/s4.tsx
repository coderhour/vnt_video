import { useCurrentFrame } from 'remotion';
import { type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { at } from '../../lib/Explainer';
import { AMB, Badge, Burst, Chip, Dot, Eq, F, GRN, GRN_D, INK, Lbl, RED, Seg, TICK, Tick, Tx, VIO, lerp, mid, pts } from './kit';
import { Corners, Fig, PQLabels, RLbl, SideNums, geom, mk, pulse } from './geo';
import { TrapHead } from './panel';

const g = geom(16, 12);
const PX = 1000;

const reflect = (p: Pt, a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  const fx = a[0] + t * dx;
  const fy = a[1] + t * dy;
  return [2 * fx - p[0], 2 * fy - p[1]];
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const Bp = reflect(g.B, g.A, g.C);
  const O1p = reflect(g.O1, g.A, g.C);
  const fl0 = w(0, 'mirror', 0, 0.5);
  const flip = F(f, fl0, 30);
  const gOut = L(2, 0);
  const bOut = L(3, 0);
  // inset square (L1)
  const s = 230;
  const x0 = PX;
  const y0 = 300;
  const rr = (2 * s - Math.hypot(s, s)) / 2;
  const ctr: Pt = [x0 + s / 2, y0 + s / 2];
  const sqIn = F(f, L(1, 0) + 20, 14) * (1 - F(f, L(2, 0), 10));
  return (
    <>
      <Stage>
        <Fig g={g} />
        <Corners g={g} starts={[-30, -30, -30, -30]} />
        <PQLabels g={g} pStart={-30} qStart={-30} />
        {/* A: the flip that does not land */}
        {flip > 0 && (
          <g opacity={1 - F(f, gOut, 12)}>
            <polygon points={pts(g.A, lerp(g.B, Bp, flip), g.C)} fill={RED} fillOpacity={0.12} stroke={RED} strokeWidth={7} strokeDasharray="14 10" strokeLinejoin="round" />
            <circle cx={O1p[0]} cy={O1p[1]} r={g.ri} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="14 10" opacity={F(f, fl0 + 28, 10)} />
            <Lbl p={lerp(g.B, Bp, flip)} text="B′" start={fl0 + 10} size={46} color={RED} />
          </g>
        )}
        {/* the inset square */}
        {sqIn > 0 && (
          <g opacity={sqIn}>
            <rect x={x0} y={y0} width={s} height={s} fill="#fff" stroke={INK} strokeWidth={6} />
            <line x1={x0} y1={y0 + s} x2={x0 + s} y2={y0} stroke={INK} strokeWidth={6} />
            <circle cx={x0 + s - rr} cy={y0 + s - rr} r={rr} fill={GRN} fillOpacity={0.15} stroke={GRN_D} strokeWidth={6} />
            <circle cx={x0 + rr} cy={y0 + rr} r={rr} fill={VIO} fillOpacity={0.15} stroke={VIO} strokeWidth={6} />
            <circle cx={ctr[0]} cy={ctr[1]} r={13} fill={AMB} stroke="#fff" strokeWidth={3} />
          </g>
        )}
        {/* B: only the middle to P */}
        <Dot p={g.dp(10)} start={w(2, 'middle', 0, 0.5)} end={bOut} color={INK} r={16} />
        <Seg a={g.dp(10)} b={g.dp(g.AP)} color={RED} w={16} start={w(2, 'middle', 0, 0.5)} end={bOut} />
        <RLbl g={g} p={g.dp(11, -78)} text="2" start={w(2, 'p', 0, 0.9)} end={bOut} size={52} color={RED} />
        <Seg a={g.dp(g.AQ)} b={g.dp(10)} color={AMB} w={16} start={w(2, 'adds', 0, 0.3)} end={bOut} />
        <RLbl g={g} p={g.dp(9, 78)} text="2" start={w(2, 'adds', 0, 0.3)} end={bOut} size={52} color={AMB} />
        {/* D: three away from the middle vs two */}
        {[7, 13].map((t, k) => (
          <g key={k}>
            <circle cx={g.dp(t)[0]} cy={g.dp(t)[1]} r={19} fill="#fff" fillOpacity={F(f, w(3, 'three', 0, 0.5), 10)} stroke={RED} strokeWidth={6} strokeDasharray="8 6" opacity={F(f, w(3, 'three', 0, 0.5), 10) * (1 - F(f, L(4, 0), 10))} />
            <XMark at={g.dp(t)} size={22} opacity={F(f, w(3, 'three', 0, 0.5) + 10, 8) * (1 - F(f, L(4, 0), 10))} />
          </g>
        ))}
        <RLbl g={g} p={g.dp(11, -78)} text="2" start={w(3, 'two', 0, 0.5)} end={L(4, 0)} size={52} color={GRN_D} />
        <RLbl g={g} p={g.dp(9, 78)} text="2" start={w(3, 'two', 0, 0.5) + 8} end={L(4, 0)} size={52} color={VIO} />
        {/* E: the shorter piece AQ */}
        <Seg a={g.A} b={g.dp(g.AQ)} color={RED} w={16} start={w(4, 'shorter', 0, 0.3)} end={L(5, 0)} />
        <RLbl g={g} p={g.dp(4, -76)} text="AQ = 8" start={w(4, 'a', 1, 0.6)} end={L(5, 0)} size={48} color={RED} />
        {/* the luck */}
        <Seg a={g.O1} b={g.T1} color={GRN_D} w={9} start={w(5, 'radius', 0, 0.4)} />
        <Lbl p={[g.T1[0] + 44, g.O1[1] + 76]} text="4" start={w(5, 'four', 0, 0.5)} size={52} color={GRN_D} />
        <Seg a={g.dp(g.AQ)} b={g.dp(g.AP)} color={AMB} w={16} start={w(5, 'gap', 0, 0.2)} />
      </Stage>
      <TrapHead x={PX} y={150} letter="A" val="0" start={L(0, 0)} end={gOut} />
      <Tx x={PX} y={250} start={fl0} end={L(1, 0)} size={48} weight={800} w={800} color={RED}>
        if AC were a mirror
      </Tx>
      <Tx x={x0 + s + 40} y={y0 + 20} start={L(1, 0) + 20} end={L(2, 0)} size={44} weight={800} w={560}>
        in a square, it does
      </Tx>
      <div style={{ position: 'absolute', left: x0 + s + 40, top: y0 + 120, opacity: F(f, w(1, 'sixteen', 0, 0.2), 10) * (1 - F(f, L(2, 0), 10)), whiteSpace: 'nowrap' }}>
        <Tex tex={'16 \\neq 12'} size={64} color={RED} />
      </div>
      <TrapHead x={PX} y={150} letter="B" val="2" start={L(2, 0)} end={bOut - 6} />
      <TrapHead x={PX} y={150} letter="D" val="6" start={L(3, 0) + 12} end={L(4, 0)} />
      <Eq x={PX} y={290} start={w(3, 'three', 0, 0.5)} end={L(4, 0)} tex={'3 + 3 = 6'} color={RED} />
      <div style={{ position: 'absolute', left: PX, top: 290 + 40, width: 300 * F(f, w(3, 'only', 0, 0.5), 10), height: 10, borderRadius: 10, background: RED, opacity: 1 - F(f, L(4, 0), 10) }} />
      <Eq x={PX} y={400} start={w(3, 'two', 0, 0.5)} end={L(4, 0)} tex={'2 + 2 = 4'} color={C.green} />
      <TrapHead x={PX} y={150} letter="E" val="8" start={L(4, 0)} end={L(5, 0)} note="shorter piece" />
      <Eq x={PX} y={200} start={w(5, 'radius', 0, 0.4)} tex={'r = 4'} />
      <Eq x={PX} y={310} start={w(5, 'sixteen', 0, 0.4)} tex={'PQ = 16 - 12 = 4'} />
      <Chip x={PX} y={430} start={w(5, 'luck', 0, 0.3)} bg={AMB} color="#fff" size={52}>just luck</Chip>
    </>
  );
};

// ---------------------------------------------------------------- variant (off-scale 15 x 11)
const GV = geom(15, 11);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w } = mk(scene);
  const gl = pulse(f, L(1, 0.4), scene.frames);
  return (
    <>
      <Stage>
        <Fig g={GV} ptGlow={gl} />
        <SideNums g={GV} w="15" h="8" start={w(0, 'fifteen', 0, 0.4)} />
        <Corners g={GV} starts={[-30, -30, -30, -30]} />
        <PQLabels g={GV} pStart={-30} qStart={-30} />
        <Seg a={GV.dp(GV.AP)} b={GV.dp(GV.AQ)} color={AMB} w={16} start={w(1, 'far', 0, 0.2)} />
      </Stage>
      <Tx x={930} y={230} start={w(0, 'rectangle', 0, 0.5)} size={66} weight={900} w={900}>
        A 15 by 8 rectangle
      </Tx>
      <Tx x={930} y={330} start={w(0, 'same', 0, 0.3)} size={52} weight={800} w={900} color={C.muted}>
        Same diagonal cut, same two circles.
      </Tx>
      <Chip x={930} y={470} start={w(1, 'apart', 0, 0.3)} size={64}>PQ = ?</Chip>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig g={GV} />
      <SideNums g={GV} w="15" h="8" start={-30} />
      <Corners g={GV} starts={[-30, -30, -30, -30]} />
      <PQLabels g={GV} pStart={-30} qStart={-30} />
      <Seg a={GV.dp(GV.AP)} b={GV.dp(GV.AQ)} color={AMB} w={16} start={-30} />
    </Stage>
    <Chip x={930} y={150} start={-30} size={64}>PQ = ?</Chip>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '1400px 560px' }}>
      <Countdown scene={scene} seconds={5} x={1400} y={560} tick={TICK} />
    </div>
  </>
);

export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { L, w, sg, se } = mk(scene);
  const Hm = 11 - 3 * F(f, L(0, 0) + 8, 45);
  const gg = geom(15, Hm);
  const t = geom(15, 8);
  const seven = sg(0, -1);
  const out1 = L(2, 0);
  const out2 = L(3, 0);
  const chime = se(0);
  return (
    <>
      <Stage>
        <Fig g={gg} />
        <SideNums g={gg} w="15" h="8" start={-30} />
        <Corners g={gg} starts={[-30, -30, -30, -30]} />
        <PQLabels g={gg} pStart={-30} qStart={-30} />
        <RLbl g={t} p={t.dp(9.5, 68)} text="17" start={w(1, 'seventeen', 0, 0.8)} size={54} color={AMB} />
        <Seg a={t.dp(0, 12)} b={t.dp(t.AP, 12)} color={GRN} w={13} start={w(3, 'twelve', 0, 0.3)} />
        <RLbl g={t} p={t.dp(6, 66)} text="12" start={w(3, 'twelve', 0, 0.5)} size={54} color={GRN_D} />
        <Seg a={t.dp(0, -12)} b={t.dp(t.AQ, -12)} color={VIO} w={13} start={w(3, 'five', 0, 0.5)} />
        <RLbl g={t} p={t.dp(2.5, -66)} text="5" start={w(3, 'five', 0, 0.55)} size={54} color={VIO} />
        <Seg a={t.dp(t.AQ)} b={t.dp(t.AP)} color={AMB} w={16} start={w(3, 'gap', 0, 0.1)} />
      </Stage>
      <Burst x={1540} y={210} start={chime} seed={5} />
      <Eq x={900} y={170} start={w(0, 'fifteen', 0, 0.3)} end={seven} tex={'PQ = 15 - 8 = {?}'} />
      <Eq x={900} y={170} start={seven} tex={'PQ = 15 - 8 = 7'} color={C.green} />
      <Badge x={1500} y={135} start={chime}>7</Badge>
      <Eq x={900} y={290} start={w(1, 'eight', 0, 0.3)} end={out1} tex={'8^2 + 15^2 = 289'} />
      <Eq x={900} y={390} start={w(1, 'diagonal', 0, 0.3)} end={out1} tex={'\\sqrt{289} = 17'} />
      <Eq x={900} y={290} start={w(2, 'fifteen', 0, 0.2)} end={out2} tex={'(15 - r) + (8 - r) = 17'} />
      <Eq x={900} y={390} start={w(2, 'so', 0, 0.2)} end={out2} tex={'23 - 2r = 17'} />
      <Eq x={900} y={490} start={w(2, 'so', 0, 0.45)} end={out2} tex={'2r = 6'} />
      <Eq x={900} y={590} start={w(2, 'and', 0, 0.8)} end={out2} tex={'r = 3'} color={C.green} />
      <Eq x={900} y={290} start={w(3, 'fifteen', 0, 0.2)} tex={'AP = 15 - 3 = 12'} />
      <Eq x={900} y={390} start={w(3, 'eight', 0, 0.4)} tex={'AQ = 8 - 3 = 5'} />
      <Eq x={900} y={490} start={w(3, 'gap', 0, 0.2)} tex={'PQ = 12 - 5 = 7'} color={C.green} />
      <Chip x={900} y={620} start={w(4, 'radius', 0, 0.2)} size={50}>r = 3 and PQ = 7: not equal</Chip>
    </>
  );
};

export const Recap: SceneComponent = ({ scene }) => {
  const { L, w } = mk(scene);
  const o = 12;
  const lo = (t: number) => g.dp(t, o);
  const up = (t: number) => g.dp(t, -o);
  const s0 = w(0, 'corner', 0, 0.4);
  return (
    <>
      <Stage>
        <Fig g={g} />
        <Corners g={g} starts={[-30, -30, -30, -30]} />
        <PQLabels g={g} pStart={-30} qStart={-30} />
        {/* equal pieces: same colour and the same ticks */}
        <Seg a={g.A} b={g.T1} color={GRN} w={14} start={s0} />
        <Seg a={lo(0)} b={lo(g.AP)} color={GRN} w={14} start={s0} />
        <Tick a={g.A} b={g.T1} start={s0 + 14} color={INK} n={1} />
        <Tick a={lo(0)} b={lo(g.AP)} start={s0 + 14} color={INK} n={1} />
        <Seg a={g.C} b={g.T2} color={GRN} w={14} start={s0 + 24} />
        <Seg a={lo(20)} b={lo(g.AP)} color={GRN} w={14} start={s0 + 24} />
        <Tick a={g.C} b={g.T2} start={s0 + 38} color={INK} n={2} />
        <Tick a={lo(20)} b={lo(g.AP)} start={s0 + 38} color={INK} n={2} />
        <Seg a={g.A} b={g.T3} color={VIO} w={14} start={s0 + 48} />
        <Seg a={up(0)} b={up(g.AQ)} color={VIO} w={14} start={s0 + 48} />
        <Tick a={g.A} b={g.T3} start={s0 + 62} color={INK} n={3} />
        <Tick a={up(0)} b={up(g.AQ)} start={s0 + 62} color={INK} n={3} />
        <Seg a={g.C} b={g.T4} color={VIO} w={14} start={s0 + 72} />
        <Seg a={up(20)} b={up(g.AQ)} color={VIO} w={14} start={s0 + 72} />
        <Tick a={g.C} b={g.T4} start={s0 + 86} color={INK} n={4} />
        <Tick a={up(20)} b={up(g.AQ)} start={s0 + 86} color={INK} n={4} />
        {/* L1: the diagonal in three pieces */}
        <RLbl g={g} p={g.dp(4, -80)} text="8" start={w(1, 'label', 0, 0.2)} size={54} color={VIO} />
        <RLbl g={g} p={g.dp(10, -80)} text="4" start={w(1, 'gap', 0, 0.3)} size={54} color={AMB} />
        <RLbl g={g} p={g.dp(16, -80)} text="8" start={w(1, 'right', 0, 0.2)} size={54} color={GRN_D} />
        <Seg a={g.dp(g.AQ)} b={g.dp(g.AP)} color={AMB} w={16} start={w(1, 'gap', 0, 0.3)} />
      </Stage>
      <Tx x={1060} y={170} start={L(0, 0)} size={52} weight={800} w={800}>
        From a corner, the two distances to the circle's touch points are <span style={{ color: GRN_D }}>equal</span>.
      </Tx>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
void mid;
