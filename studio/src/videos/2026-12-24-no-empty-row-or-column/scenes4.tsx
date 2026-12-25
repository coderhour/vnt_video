import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { AMB, Box, Card, Chime, Chip, endOf, Grid, GRN, INK, L, Lbl, Mk, OK, RED, Row, Strike, Strip, SVG, T, TICK, VIO, win } from './parts';
import { C } from '../../lib/theme';

const NAMES4 = ['Mia', 'Leo', 'Zoe', 'Sam'];
const VX = 300, VY = 170, VC = 130;

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const ALL = ['000', '001', '010', '011', '100', '101', '110', '111'];
  const cx = 1650, cy = 560;
  const rot = 90 * ease(f, l(3, 0.45), 30);
  return (
    <>
      <SVG>
        {/* L1: the all-0 grid */}
        <Grid x={300} y={470} cell={100} rows={['000', '000', '000']} cellT={() => l(1, 0.5)} op={1 - ease(f, l(2), 8)} />
        {/* L3: grid turned on its side */}
        <g transform={`rotate(${rot} ${cx} ${cy})`} opacity={win(f, l(3, 0.35), l(4))}>
          <Grid x={cx - 105} y={cy - 105} cell={70} rows={['011', '010', '001']} />
        </g>
        {/* L4: two overlapping circles */}
        <g opacity={win(f, l(4, 0.05), l(5))}>
          <circle cx={760} cy={470} r={250} fill={RED} fillOpacity={0.12} stroke={RED} strokeWidth={8} />
          <circle cx={1000} cy={470} r={250} fill={AMB} fillOpacity={0.12} stroke={AMB} strokeWidth={8} />
        </g>
        <Grid x={781} y={371} cell={66} rows={['011', '001', '000']} cellT={() => l(4, 0.45)} op={1 - ease(f, l(5), 8)} />
        {/* L5: eight strips, 000 and 111 struck */}
        {ALL.map((p, i) => (
          <Strip key={p} x={300 + (i % 4) * 236} y={430 + Math.floor(i / 4) * 90} p={p} start={l(5, 0.1 + i * 0.05)} struck={p === '000' ? l(5, 0.25) : p === '111' ? l(5, 0.5) : undefined} />
        ))}
      </SVG>
      {/* L0: C */}
      <Chip x={300} y={130} start={l(0, 0.05)} end={l(1)} color={RED} size={72} solid>C  262</Chip>
      <Row x={300} y={280} tex={T`343 - 81 = 262`} start={l(0, 0.35)} end={l(1)} size={96} box={RED} />
      <Lbl x={300} y={470} start={l(0, 0.65)} end={l(1)} size={64} color={AMB}>+ 3 missing</Lbl>
      {/* L1: D */}
      <Chip x={300} y={130} start={l(1, 0.05)} end={l(2)} color={RED} size={72} solid>D  264</Chip>
      <Row x={300} y={280} tex={T`343 - 81 + 3 - 1 = 264`} start={l(1, 0.3)} end={l(2)} size={84} box={RED} />
      <Lbl x={640} y={540} start={l(1, 0.55)} end={l(2)} size={52} color={RED}>already gone: its rows are empty</Lbl>
      {/* L2-L3: A */}
      <Chip x={300} y={130} start={l(2, 0.05)} end={l(4)} color={RED} size={72} solid>A  174</Chip>
      <Row x={300} y={280} tex={T`2^9 = 512`} start={l(2, 0.35)} end={l(4)} size={90} />
      <Row x={300} y={440} tex={T`512 - 169 - 169 = 174`} start={l(3, 0.15)} end={l(4)} size={84} box={RED} />
      <Row x={300} y={610} tex={T`169 = 512 - 343`} start={l(3, 0.3)} end={l(4)} size={64} color={C.muted} />
      <Lbl x={1050} y={730} start={l(3, 0.5)} end={l(4)} size={46} color={VIO}>turn the grid on its side: same 169</Lbl>
      {/* L4: Venn */}
      <Lbl x={520} y={150} start={l(4, 0.1)} end={l(5)} size={50} color={RED}>empty row</Lbl>
      <Lbl x={1000} y={150} start={l(4, 0.1)} end={l(5)} size={50} color={AMB}>empty column</Lbl>
      <Lbl x={640} y={745} start={l(4, 0.5)} end={l(5)} size={56} color={INK}>both: subtracted twice!</Lbl>
      <Lbl x={1280} y={370} start={l(4, 0.75)} end={l(5)} size={48} color={INK}>91 fillings have both</Lbl>
      <Row x={1320} y={430} tex={T`174 + 91 = 265`} start={l(4, 0.75)} end={l(5)} size={52} color={INK} />
      {/* L5: B */}
      <Chip x={300} y={130} start={l(5, 0.02)} color={RED} size={72} solid>B  216</Chip>
      <Row x={300} y={260} tex={T`6 \times 6 \times 6 = 6^3 = 216`} start={l(5, 0.05)} size={64} />
      <Lbl x={1250} y={455} start={l(5, 0.6)} size={46} color={RED}>111 is allowed!</Lbl>
      <Lbl x={300} y={650} start={l(5, 0.75)} size={52} color={RED}>the columns never got checked</Lbl>
    </>
  );
};

// ============================================================ variant
const VarGrid: React.FC<{ rows?: string[]; extra?: React.ReactNode }> = ({ rows = ['...', '...', '...', '...'], extra }) => (
  <Grid x={VX} y={VY} cell={VC} rows={rows} names={NAMES4} cols={['Art', 'Chess', 'Robots']} lab={36} />
);
const VarCard: React.FC<{ y?: number }> = ({ y = 110 }) => (
  <div style={{ position: 'absolute', left: 880, top: y, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <b>4 kids</b> (rows), <b>3 clubs</b> (columns). Every kid joins at least one club, and no club stays empty. How many ways?
  </div>
);
export const Variant: SceneComponent = ({ scene }) => {
  const rt = [0, 1, 2, 3].map((r) => L(scene, 1, 0.05 + r * 0.12));
  const ct = [0, 1, 2].map((c) => L(scene, 1, 0.55 + c * 0.12));
  return (
    <>
      <SVG>
        <VarGrid />
        {rt.map((t, r) => <Box key={r} x={VX - 6} y={VY + r * VC - 2} w={3 * VC + 12} h={VC + 4} start={t} end={ct[0]} />)}
        {ct.map((t, c) => <Box key={'c' + c} x={VX + c * VC - 2} y={VY - 6} w={VC + 4} h={4 * VC + 12} start={t} color={AMB} />)}
      </SVG>
      <VarCard y={L(scene, 0, 0) + 110} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <SVG><VarGrid /></SVG>
    <VarCard y={110} />
    <Countdown scene={scene} seconds={5} x={1370} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const single = (c: number) => Array.from({ length: 4 }, () => '000'.split('').map((_, i) => (i === c ? '1' : '0')).join(''));
  const px = [880, 1100, 1320];
  const tE = endOf(scene, 3);
  return (
    <>
      <SVG>
        <Grid x={VX} y={VY} cell={VC} rows={['...', '...', '...', '...']} names={NAMES4} cols={['Art', 'Chess', 'Robots']} lab={36} />
        <Grid x={VX} y={VY} cell={VC} rows={['0..', '0..', '0..', '0..']} cellT={() => l(1, 0.1)} red={[0]} redT={l(1, 0.1)} />
        {px.map((x, i) => <Grid key={i} x={x} y={500} cell={52} rows={single(i)} cellT={() => l(2, 0.1 + i * 0.12)} />)}
      </SVG>
      <Row x={880} y={150} tex={T`7 \times 7 \times 7 \times 7 = 2401`} start={l(0, 0.45)} size={64} />
      <Row x={880} y={260} tex={T`3 \times 3 \times 3 \times 3 = 81`} start={l(1, 0.15)} size={64} />
      <Lbl x={1560} y={275} start={l(1, 0.3)} size={46} color={AMB}>one column</Lbl>
      <Row x={880} y={370} tex={T`3 \times 81 = 243`} start={l(1, 0.65)} size={64} />
      <Row x={1560} y={540} tex={T`+\,3`} start={l(2, 0.55)} size={96} color={OK} />
      <Row x={880} y={740} tex={T`2401 - 243 + 3 = 2161`} start={l(3, 0.15)} size={72} box={OK} />
      <Chime start={tE} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={330} y={150} w={1260} start={L(scene, 0, 0.15)} end={L(scene, 2, 0.05)} color={GRN} size={62}>Rule 1: count directly</Card>
    <Lbl x={930} y={300} start={L(scene, 0, 0.5)} end={L(scene, 2, 0.05)} size={60} color={C.muted}>↓</Lbl>
    <Card x={330} y={390} w={1260} start={L(scene, 0, 0.6)} end={L(scene, 2, 0.05)} color={RED} size={62}>Rule 2: subtract what breaks it</Card>
    <Lbl x={930} y={540} start={L(scene, 1, 0.3)} end={L(scene, 2, 0.05)} size={60} color={C.muted}>↓</Lbl>
    <Card x={330} y={630} w={1260} start={L(scene, 1, 0.35)} end={L(scene, 2, 0.05)} color={OK} size={62}>Give back what you subtracted twice</Card>
    <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
  </>
);
void [Mk, Strike];
