import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { AMB, Box, Badge, Card, Chime, Chip, endOf, Grid, GRN, INK, L, Lbl, Mk, OK, RED, Row, Strip, SVG, T, VIO, ta, win } from './parts';
import { C } from '../../lib/theme';
import { CELL, GX, GY, NUM } from './scenes1';

const GW = 3 * CELL;
const gy = (r: number) => GY + r * CELL;
const COL1 = ['011', '010', '001'];
const ALL8 = ['000', '001', '010', '011', '100', '101', '110', '111'];

const Rule: React.FC<{ y: number; text: string; color: string; start: number; dimTo?: number; litT?: number; litColor?: string }> = ({ y, text, color, start, litT, litColor }) => {
  const f = useCurrentFrame();
  const lit = litT === undefined ? 1 : ease(f, litT, 10);
  const o = win(f, start);
  return (
    <div style={{ opacity: litT === undefined ? 1 : 0.4 + 0.6 * lit }}>
      <Card x={880} y={y} w={900} start={start} color={lit > 0.5 && litColor ? litColor : color} size={46}>{text}</Card>
      <span style={{ display: 'none' }}>{o}</span>
    </div>
  );
};

// ============================================================ sol1-rows
export const Rows: SceneComponent = ({ scene }) => {
  const t4 = L(scene, 4, 0.05);
  const tr = [0.05, 0.2, 0.35].map((t) => L(scene, 4, t));
  const st = (i: number) => L(scene, 1, 0.3 + i * 0.07);
  const sx = (i: number) => 880 + (i % 4) * 236;
  const sy = (i: number) => 400 + Math.floor(i / 4) * 90;
  return (
    <>
      <SVG>
        <Grid x={GX} y={GY} cell={CELL} rows={['...', '...', '...']} cols={NUM} lab={52} />
        <Grid x={GX} y={GY} cell={CELL} rows={COL1} cellT={(r) => tr[r]} />
        <Box x={GX - 6} y={gy(0) - 2} w={GW + 12} h={CELL + 4} start={L(scene, 1, 0.1)} end={L(scene, 3, 0.1)} />
        {ALL8.map((p, i) => (
          <Strip key={p} x={sx(i)} y={sy(i)} p={p} start={st(i)} end={L(scene, 3, 0.1)} struck={i === 0 ? L(scene, 2, 0.25) : undefined} />
        ))}
        {tr.map((t, r) => <Mk key={r} ok x={GX + GW + 56} y={gy(r) + CELL / 2} start={t + 12} />)}
        <Box x={GX - 2} y={GY - 6} w={CELL + 4} h={GW + 12} start={t4 + 40} color={RED} />
      </SVG>
      <Rule y={170} text="every row has a 1" color={GRN} start={L(scene, 0, 0.3)} />
      <Rule y={262} text="every column has a 1" color={C.line} start={L(scene, 0, 0.6)} litT={t4} litColor={RED} />
      <Row x={880} y={600} tex={T`2 \times 2 \times 2 = 8`} start={L(scene, 1, 0.1)} end={L(scene, 2, 0.45)} size={64} />
      <Lbl x={880} y={600} start={L(scene, 2, 0.5)} end={L(scene, 3, 0.05)} size={64} color={OK}>7 patterns</Lbl>
      {[0, 1, 2].map((r) => <Lbl key={r} x={GX + GW + 22} y={gy(r) + 44} start={L(scene, 3, 0.1 + r * 0.06)} end={t4} size={56} color={VIO} weight={900}>×7</Lbl>)}
      <Row x={880} y={440} tex={T`7 \times 7 \times 7 = 343`} start={L(scene, 3, 0.35)} size={80} box={GRN} />
      <Lbl x={880} y={620} start={t4 + 30} size={52} color={RED}>but column 1 has no 1!</Lbl>
    </>
  );
};

// ============================================================ sol1-remove
export const Remove: SceneComponent = ({ scene }) => {
  const t3 = L(scene, 3, 0);
  const t4 = L(scene, 4, 0.05);
  const pats = ['00', '01', '10', '11'];
  const mini = (red: number) => Array.from({ length: 3 }, () => ['.', '.', '.'].map((c, i) => (i === red ? '0' : c)).join(''));
  const mx = [880, 1200, 1520];
  return (
    <>
      <SVG>
        <Grid x={GX} y={GY} cell={CELL} rows={['0..', '0..', '0..']} cols={NUM} lab={52} red={[0]} redT={L(scene, 0, 0.3)} />
        {pats.map((p, i) => <Strip key={p} x={880 + i * 220} y={230} p={p} start={L(scene, 1, 0.1 + i * 0.1)} end={t3} struck={i === 0 ? L(scene, 1, 0.55) : undefined} />)}
        {mx.map((x, i) => <Grid key={i} x={x} y={190} cell={90} rows={mini(i)} red={[i]} redT={L(scene, 3, 0.1 + i * 0.12)} cellT={() => L(scene, 3, 0.1 + i * 0.12)} />)}
      </SVG>
      <Row x={880} y={350} tex={T`4 - 1 = 3`} start={L(scene, 1, 0.65)} end={t3} size={64} />
      <Row x={880} y={480} tex={T`3 \times 3 \times 3 = 27`} start={L(scene, 2, 0.35)} end={t3} size={72} box={GRN} />
      {mx.map((x, i) => <Lbl key={i} x={x + 70} y={468} start={L(scene, 3, 0.25 + i * 0.12)} size={60} color={RED}>27</Lbl>)}
      <Row x={880} y={572} tex={T`3 \times 27 = 81`} start={L(scene, 3, 0.65)} size={72} box={RED} />
      <Row x={880} y={715} tex={T`343 - 81\ ?`} start={t4} size={76} color={AMB} box={AMB} />
    </>
  );
};

// ============================================================ sol1-addback
export const Addback: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.4), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0), t4 = L(scene, 4, 0), t5 = L(scene, 5, 0.05);
  const single = (c: number) => Array.from({ length: 3 }, () => '000'.split('').map((_, i) => (i === c ? '1' : '0')).join(''));
  const px = [880, 1200, 1520];
  return (
    <>
      <SVG>
        <Grid x={GX} y={GY} cell={CELL} rows={['00.', '00.', '00.']} cols={NUM} lab={52} red={[0, 1]} redT={L(scene, 0, 0.35)} />
        <Grid x={GX} y={GY} cell={CELL} rows={['001', '001', '001']} cellT={(r, c) => (c === 2 ? t1 + r * 8 : -99)} />
        <Grid x={GX} y={GY} cell={CELL} rows={['000', '000', '000']} cellT={() => t5} />
        {[0, 1, 2].map((r) => <Mk key={r} x={GX + GW + 56} y={gy(r) + CELL / 2} start={t5 + 12 + r * 8} />)}
        {[0, 1].map((i) => <Grid key={i} x={px[i]} y={190} cell={90} rows={['001', '001', '001']} red={[i]} redT={t2 + 6} cellT={() => t2 + i * 8} op={1 - ease(f, t3, 8)} />)}
        {px.map((x, i) => <Grid key={'s' + i} x={x} y={190} cell={90} rows={single(i)} cellT={() => t3 + i * 10} op={1 - ease(f, t5 - 6, 8)} />)}
      </SVG>
      <Chip x={880} y={290} start={t1 + 20} end={t2} color={GRN} size={72}>1 filling</Chip>
      <Lbl x={880} y={480} start={t2 + 10} end={t3} size={46} color={RED}>column 1 empty</Lbl>
      <Lbl x={1300} y={480} start={t2 + 18} end={t3} size={46} color={RED}>column 2 empty</Lbl>
      <Chip x={1010} y={580} start={L(scene, 2, 0.55)} end={t3} color={AMB} size={64}>counted 2×</Chip>
      {px.map((x, i) => <Lbl key={'l' + i} x={x + 20} y={480} start={t3 + 20 + i * 10} end={t4} size={46} color={INK}>1 filling</Lbl>)}
      {px.map((x, i) => <Chip key={'p' + i} x={x + 60} y={470} start={L(scene, 4, 0.1 + i * 0.15)} end={t5 - 6} color={OK} size={52}>+1</Chip>)}
      <Row x={1000} y={600} tex={T`+\,3`} start={L(scene, 4, 0.7)} end={t5 - 6} size={100} box={OK} />
      <Chip x={880} y={330} start={t5 + 20} color={RED} size={72}>0 fillings</Chip>
    </>
  );
};

// ============================================================ sol1-total
export const Total: SceneComponent = ({ scene }) => {
  const tE = endOf(scene, 1);
  const tx = [L(scene, 0, 0.1), L(scene, 0, 0.4), L(scene, 0, 0.7)];
  return (
    <>
      <Row x={160} y={260} tex={T`343`} start={tx[0]} size={120} />
      <Row x={620} y={260} tex={T`-\ 81`} start={tx[1]} size={120} color={RED} />
      <Row x={1060} y={260} tex={T`+\ 3`} start={tx[2]} size={120} color={OK} />
      <Lbl x={160} y={430} start={tx[0] + 8} size={46} color={GRN}>rows OK</Lbl>
      <Lbl x={620} y={430} start={tx[1] + 8} size={46} color={RED}>a column empty</Lbl>
      <Lbl x={1060} y={430} start={tx[2] + 8} size={46} color={OK}>counted twice</Lbl>
      <Row x={1420} y={260} tex={T`=\ 265`} start={L(scene, 1, 0.12)} size={120} color={OK} />
      <Badge x={1620} y={620} value="E" start={tE} size={130} />
      <Chime start={tE} />
      <Card x={250} y={560} w={1150} start={L(scene, 2, 0.1)} color={VIO} size={56}>
        <div style={{ fontSize: 64, fontWeight: 900, color: VIO }}>Inclusion–exclusion</div>
        <div style={{ fontSize: 48 }}>subtract, then fix the double counts</div>
      </Card>
    </>
  );
};
void [fadeUp, ta];
