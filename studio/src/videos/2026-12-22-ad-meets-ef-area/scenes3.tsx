import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  A, AMB, Badge, Base, BLU, Cc, Chime, Chip, Card, endOf, Fig, GRN, INK, L, Lbl, lp, M, MAIN, OK, PINK, Poly, Pulse, QV, RChip, RED, Row, SIDE, T, TEAL, TICK, Ticks, Tx, V1, VAR, VIO, DKG, B, type Pt,
} from './parts';

const RX = 1030;
const PURF = VIO;

// ============================================================ traps
const TV = { tx: 30, ty: 300, s: 0.6 };
const TCard: React.FC<{ i: number; start: number; head: string; color?: string; tex?: string; texStart?: number }> = ({ i, start, head, color = RED, tex, texStart }) => (
  <>
    <Card x={760} y={100 + i * 188} w={1110} start={start} color={color} size={46}>
      <div style={{ height: 128 }} />
    </Card>
    <Lbl x={790} y={112 + i * 188} start={start + 4} size={46} color={color}>{head}</Lbl>
    {tex && texStart !== undefined && <Row x={790} y={180 + i * 188} start={texStart} tex={tex} size={46} />}
  </>
);
export const Traps: SceneComponent = ({ scene }) => {
  const tC = L(scene, 0, 0.08), tCs = L(scene, 1, 0.1), tA = L(scene, 2, 0.05), tAs = L(scene, 2, 0.5), tB = L(scene, 3, 0.05), tBs = L(scene, 3, 0.45), tE = L(scene, 4, 0.05), tEs = L(scene, 4, 0.5);
  const Ep: Pt = lp(A, Cc, 0.25);
  return (
    <>
      <Fig v={TV}>
        {(u) => (
          <>
            <Base u={u} />
            <circle cx={M[0]} cy={M[1]} r={18 * u} fill="#fff" fillOpacity={0.7} stroke={RED} strokeWidth={6 * u} strokeDasharray={`${9 * u} ${7 * u}`} opacity={0} />
            <Tx u={u} p={[M[0] - 60 * u, M[1] + 6 * u]} t="t = 1/2" color={RED} size={50} start={tC + 10} end={tA} anchor="end" />
            <GhostRing u={u} p={M} start={tC + 6} end={tA} />
            <GhostRing u={u} p={Ep} start={tE + 6} />
            <Tx u={u} p={[Ep[0] + 56 * u, Ep[1] - 4 * u]} t="E?" color={RED} size={56} start={tE + 10} anchor="start" />
          </>
        )}
      </Fig>
      <TCard i={0} start={tC} head="C · 5/12: P at the middle, so t = 1/2" tex={T`1/2 \times 3/4 \times 2/3 = 1/4,\quad 2/3 - 1/4 = 5/12`} texStart={tCs} />
      <TCard i={1} start={tA} head="A · 25/78: used t = 9/13, but that is AP : PD" tex={T`9/13 \times 1/2 = 9/26,\quad 2/3 - 9/26 = 25/78`} texStart={tAs} />
      <TCard i={2} start={tB} head="B · 13/33: forgot the × 3/4" tex={T`9/22 \times 2/3 = 3/11,\quad 2/3 - 3/11 = 13/33`} texStart={tBs} />
      <TCard i={3} start={tE} head="E · 37/60: AE : EC = 1 : 3 gives t = 3/10" tex={T`3/10 \times 1/6 = 1/20,\quad 2/3 - 1/20 = 37/60`} texStart={tEs} />
    </>
  );
};
const GhostRing: React.FC<{ u: number; p: Pt; start: number; end?: number }> = ({ u, p, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || (end !== undefined && f >= end)) return null;
  return <circle cx={p[0]} cy={p[1]} r={20 * u} fill="#fff" fillOpacity={0.6} stroke={RED} strokeWidth={7 * u} strokeDasharray={`${10 * u} ${8 * u}`} opacity={ease(f, start, 8)} />;
};

// ============================================================ variant
const VS = VAR;
const VPDCE = [VS.P, VS.D, Cc, VS.E] as const;
const VarFig: React.FC<{ v: typeof V1; scene: Parameters<SceneComponent>[0]['scene']; marks?: boolean; shade?: number; q?: number; extra?: (u: number) => React.ReactNode }> = ({ v, marks, shade = -99, q, extra }) => (
  <Fig v={v}>
    {(u) => (
      <>
        <Poly u={u} p={VPDCE} fill={GRN} fo={0.35} start={shade} />
        <Base u={u} S={VS} />
        {marks && (
          <>
            <Ticks u={u} a={B} b={Cc} at={[0.25, 0.75]} start={0} color={SIDE.BC} />
            <Ticks u={u} a={A} b={Cc} at={[0.25, 0.75]} start={0} color={SIDE.AC} />
          </>
        )}
        {q !== undefined && <Tx u={u} p={[800, 620]} t="?" color={RED} size={90} start={q} />}
        {extra?.(u)}
      </>
    )}
  </Fig>
);
export const Variant: SceneComponent = ({ scene }) => {
  const t0 = L(scene, 0, 0.35), t1 = L(scene, 1, 0.1);
  return (
    <>
      <Fig v={V1}>
        {(u) => (
          <>
            <Poly u={u} p={VPDCE} fill={GRN} fo={0.35} start={t1 + 20} />
            <Base u={u} S={VS} />
            <Ticks u={u} a={B} b={Cc} at={[0.25, 0.75]} start={t0} color={SIDE.BC} />
            <Ticks u={u} a={A} b={Cc} at={[0.25, 0.75]} start={t0 + 10} color={SIDE.AC} />
            <RChip u={u} p={[VS.D[0] + 160, 700]} t="1 : 1" color={SIDE.BC} start={t0 + 14} />
            <RChip u={u} p={[1015, 440]} t="1 : 1" color={SIDE.AC} start={t0 + 24} />
            <Ticks u={u} a={A} b={B} at={[1 / 3, 2 / 3]} start={t1} color={SIDE.AB} />
            <RChip u={u} p={[330, 470]} t="1 : 2" color={SIDE.AB} start={t1 + 14} />
            <Tx u={u} p={[810, 610]} t="?" color={RED} size={90} start={t1 + 28} />
          </>
        )}
      </Fig>
      <Lbl x={RX} y={150} start={t0} size={52} color={BLU}>D = midpoint of BC</Lbl>
      <Lbl x={RX} y={240} start={t0 + 14} size={52} color={PINK}>E = midpoint of AC</Lbl>
      <Lbl x={RX} y={380} start={t1} size={52} color={TEAL}>AF : FB = 1 : 2</Lbl>
      <Row x={RX} y={520} start={t1 + 24} tex={T`[PDCE] = \ ?`} size={70} box={GRN} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig v={{ tx: -10, ty: 120, s: 0.8 }}>
      {(u) => (
        <>
          <Poly u={u} p={VPDCE} fill={GRN} fo={0.35} start={-99} />
          <Base u={u} S={VS} />
          <Ticks u={u} a={B} b={Cc} at={[0.25, 0.75]} start={-99} color={SIDE.BC} />
          <Ticks u={u} a={A} b={Cc} at={[0.25, 0.75]} start={-99} color={SIDE.AC} />
          <Ticks u={u} a={A} b={B} at={[1 / 3, 2 / 3]} start={-99} color={SIDE.AB} />
          <Tx u={u} p={[810, 610]} t="?" color={RED} size={90} start={-99} />
        </>
      )}
    </Fig>
    <Lbl x={930} y={150} start={0} size={52} color={BLU}>D = midpoint of BC</Lbl>
    <Lbl x={930} y={240} start={0} size={52} color={PINK}>E = midpoint of AC</Lbl>
    <Lbl x={930} y={330} start={0} size={52} color={TEAL}>AF : FB = 1 : 2</Lbl>
    <Row x={930} y={420} start={0} tex={T`[PDCE] = \ ?`} size={64} box={GRN} />
    <Countdown scene={scene} seconds={5} x={1560} y={620} tick={TICK} />
  </>
);

export const VariantAnswer: SceneComponent = ({ scene }) => {
  const t0 = L(scene, 0, 0.35), t1 = L(scene, 1, 0.1), t1b = L(scene, 1, 0.55), t2 = L(scene, 2, 0.15), t2b = L(scene, 2, 0.8), t3 = L(scene, 3, 0.0), t3a = L(scene, 3, 0.15), t3b = L(scene, 3, 0.5);
  const tAns = endOf(scene, 3) - 2;
  const gn = ease(useCurrentFrame(), tAns, 12);
  const VAFE = [A, VS.F, VS.E] as const;
  const VAFP = [A, VS.F, VS.P] as const;
  const VAPE = [A, VS.P, VS.E] as const;
  const VADC = [A, VS.D, Cc] as const;
  return (
    <>
      <Fig v={V1}>
        {(u) => (
          <>
            <Poly u={u} p={VAFP} fill={PURF} fo={0.3} start={t1b} end={t3a} />
            <Poly u={u} p={VAPE} fill={AMB} fo={0.4} start={t1b} end={t3a} />
            <Poly u={u} p={VAFE} stroke={INK} sw={6} start={t0} end={t3a} />
            <Poly u={u} p={VADC} stroke={BLU} dash sw={7} start={t3a} />
            <Poly u={u} p={VPDCE} fill={GRN} fo={0.25 + 0.3 * gn} start={t3b} />
            <Base u={u} S={VS} />
          </>
        )}
      </Fig>
      <Row x={RX} y={100} start={t0} end={t3} tex={T`[AFE] = \dfrac13 \times \dfrac12 = \dfrac16`} size={50} />
      <Row x={RX} y={240} start={t1} end={t3} tex={T`[ABD] = [ADC] = \dfrac12`} size={50} />
      <Row x={RX} y={380} start={t1b} end={t3} tex={T`[AFP] = \dfrac{t}{6},\quad [APE] = \dfrac{t}{4}`} size={50} />
      <Row x={RX} y={520} start={t2} end={t3} tex={T`\dfrac{t}{6} + \dfrac{t}{4} = \dfrac{5t}{12} = \dfrac16`} size={50} />
      <Row x={RX} y={665} start={t2b} tex={T`t = \dfrac25`} size={52} box={GRN} />
      <Row x={RX} y={115} start={t3a} tex={T`[APE] = \dfrac25 \times \dfrac14 = \dfrac{1}{10}`} size={56} />
      <Row x={RX} y={265} start={t3b} tex={T`[PDCE] = \dfrac12 - \dfrac{1}{10}`} size={56} />
      <Badge x={1560} y={560} value="2/5" start={tAns} size={110} />
      <Chime start={tAns} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const t0 = L(scene, 0, 0.25), t1 = L(scene, 1, 0.1), t1b = L(scene, 1, 0.4), t1c = L(scene, 1, 0.7);
  const AFP = [A, MAIN.F, MAIN.P] as const;
  const APE = [A, MAIN.P, MAIN.E] as const;
  const AFE = [A, MAIN.F, MAIN.E] as const;
  return (
    <>
      <Fig v={V1}>
        {(u) => (
          <>
            <Poly u={u} p={AFP} fill={PURF} fo={0.35} start={-99} />
            <Poly u={u} p={APE} fill={AMB} fo={0.45} start={-99} />
            <Poly u={u} p={AFE} stroke={INK} sw={6} start={-99} />
            <Base u={u} />
          </>
        )}
      </Fig>
      <Card x={RX} y={130} w={840} start={t0} end={t1} color={GRN} size={46}>cut-off triangle = sum of two pieces</Card>
      <Row x={RX} y={300} start={t0 + 10} end={t1} tex={T`[AFE] = [AFP] + [APE]`} size={64} />
      <Card x={RX} y={150} w={840} start={t1} color={VIO} size={50}>piece = known fraction × t</Card>
      <Card x={RX} y={330} w={840} start={t1b} color={GRN} size={50}>solve for t</Card>
      <Card x={RX} y={510} w={840} start={t1c} color={AMB} size={50}>subtract from the big triangle</Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};
void [Chip, Pulse, QV, OK, C, Tex, DKG, VarFig, TEAL, RChip, lp];
