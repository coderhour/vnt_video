import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { AMB, AMBF, Box, Chime, Chip, endOf, Grid, GRN, INK, L, Lbl, Mk, OK, Row, Strip, SVG, T, VIO, GREY } from './parts';
import { C } from '../../lib/theme';
import { CELL, GX, GY, NUM } from './scenes1';

const GW = 3 * CELL;
const mini = (a: string, b: string) => [a, b];

export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  // grid stages: [from frame, rows, flip cell frame]
  const stages: [number, string[]][] = [
    [0, ['...', '...', '...']],
    [l(2), ['100', '100', '...']],
    [l(3, 0.2), ['100', '100', '?11']],
    [l(5), ['100', '110', '...']],
    [l(8), ['100', '110', '??1']],
    [l(10), ['110', '011', '...']],
  ];
  const rows = [...stages].reverse().find(([t]) => f >= t)![1];
  const flipT = f >= l(3, 0.2) && f < l(5) ? l(3, 0.7) : f >= l(8) && f < l(10) ? l(8, 0.7) : NEVER_F;
  const reached = f >= l(10) ? [0, 1, 2] : f >= l(5) ? [0, 1] : f >= l(2) ? [0] : [];
  const showDots = f >= l(2);
  // table
  const cx = [1022, 1280, 1519, 1756];
  const cell = (rowY: number, c: number, text: string, t: number, color = INK) => {
    const k = pop(f, t);
    if (f < t) return null;
    return <div key={rowY + '-' + c} style={{ position: 'absolute', left: cx[c] - 120, top: rowY, width: 240, textAlign: 'center', fontSize: 54, fontWeight: 900, color, transform: `scale(${Math.min(1.1, k)})` }}>{text}</div>;
  };
  const hdr = ['columns reached', 'top pairs', 'ways for row 3', 'fillings'];
  const ry = [225, 295, 365];
  const tE = endOf(scene, 12);
  return (
    <>
      <SVG>
        <Grid x={GX} y={GY} cell={CELL} rows={rows} cols={NUM} lab={52} names={['top', 'top', 'row 3']} rowTint={[VIO, VIO, undefined]} flipT={flipT} />
        <Box x={GX - 4} y={GY + 2 * CELL - 2} w={GW + 8} h={CELL + 4} color="#aab1c0" start={0} sw={5} />
        {showDots && [0, 1, 2].map((c) => {
          const ok = reached.includes(c);
          return ok
            ? <circle key={c} cx={GX + c * CELL + CELL / 2} cy={GY + GW + 55} r={24} fill={GRN} />
            : <circle key={c} cx={GX + c * CELL + CELL / 2} cy={GY + GW + 55} r={22} fill="none" stroke={AMBF} strokeWidth={8} />;
        })}
        <Box x={GX + CELL - 2} y={GY - 6} w={CELL + 4} h={GW + 12} color={AMBF} start={l(3, 0.1)} end={l(5)} />
        <Box x={GX + 2 * CELL - 2} y={GY - 6} w={CELL + 4} h={GW + 12} color={AMBF} start={l(3, 0.1)} end={l(5)} />
        <Box x={GX + 2 * CELL - 2} y={GY - 6} w={CELL + 4} h={GW + 12} color={AMBF} start={l(8, 0.1)} end={l(10)} />
        {/* table frame */}
        <line x1={880} y1={212} x2={1860} y2={212} stroke={C.line} strokeWidth={5} />
        {/* L2: three matching one-column pairs */}
        {[0, 1, 2].map((i) => <Grid key={'a' + i} x={880 + i * 230} y={450} cell={64} rows={mini(['100', '010', '001'][i], ['100', '010', '001'][i])} gap={6} cellT={() => l(2, 0.3 + i * 0.12)} op={f >= l(5) ? 0 : 1} />)}
        {/* L6: strips on columns 1, 2 */}
        {['100', '010', '110'].map((p, i) => <Strip key={p} x={880 + i * 230} y={540} p={p} start={l(6, 0.2 + i * 0.12)} op={f >= l(7) ? 0 : 1} />)}
        {/* L7: the two struck pairs */}
        {['100', '010'].map((p, i) => (
          <g key={'s' + p} opacity={f >= l(7) && f < l(8) ? 1 : 0}>
            <Grid x={880 + i * 250} y={540} cell={64} rows={[p, p]} gap={6} cellT={() => l(7, 0.1 + i * 0.12)} />
            <Mk x={880 + i * 250 + 224} y={604} start={l(7, 0.25 + i * 0.12)} size={22} />
          </g>
        ))}
        {/* L11: seven strips */}
        {['000', '001', '010', '011', '100', '101', '110', '111'].slice(1).map((p, i) => (
          <Strip key={'q' + p} x={880 + (i % 4) * 236} y={565 + Math.floor(i / 4) * 78} p={p} start={l(11, 0.1 + i * 0.07)} op={f >= l(12) ? 0 : 1} />
        ))}
      </SVG>
      {hdr.map((h, i) => <Lbl key={h} x={cx[i]} y={160} start={l(0, 0.5)} size={36} color={C.muted} w={300} center>{h}</Lbl>)}
      {cell(ry[0], 0, '1', l(2, 0.05))}{cell(ry[0], 1, '3', l(2, 0.7))}{cell(ry[0], 2, '2', l(3, 0.85))}{cell(ry[0], 3, '6', l(4, 0.6), OK)}
      {cell(ry[1], 0, '2', l(5, 0.05))}{cell(ry[1], 1, '21', l(7, 0.8))}{cell(ry[1], 2, '4', l(8, 0.8))}{cell(ry[1], 3, '84', l(9, 0.8), OK)}
      {cell(ry[2], 0, '3', l(10, 0.05))}{cell(ry[2], 1, '25', l(10, 0.85))}{cell(ry[2], 2, '7', l(11, 0.25))}{cell(ry[2], 3, '175', l(11, 0.9), OK)}

      <Lbl x={880} y={460} start={l(0, 0.3)} end={l(1)} size={52} color={VIO}>top two rows first, then row 3</Lbl>
      <Row x={880} y={460} tex={T`7 \times 7 = 49\ \text{top pairs}`} start={l(1, 0.5)} end={l(2)} size={60} />
      <Lbl x={880} y={600} start={l(2, 0.3)} end={l(5)} size={48} color={GRN}>both rows reach column 1 only</Lbl>
      <Lbl x={880} y={680} start={l(3, 0.6)} end={l(4, 0.5)} size={50} color={AMB}>row 3 = ? 1 1: the ? is free</Lbl>
      <Row x={880} y={690} tex={T`3 \times 2 = 6`} start={l(4, 0.4)} end={l(5)} size={64} />
      {['columns 1, 2', 'columns 1, 3', 'columns 2, 3'].map((c, i) => <Chip key={c} x={880 + i * 330} y={450} start={l(5, 0.4 + i * 0.15)} end={l(8)} color={VIO} size={38}>{c}</Chip>)}
      <Row x={880} y={690} tex={T`3 \times 3 = 9`} start={l(6, 0.7)} end={l(7)} size={64} />
      <Row x={880} y={690} tex={T`9 - 2 = 7`} start={l(7, 0.4)} end={l(8)} size={64} />
      <Row x={1280} y={690} tex={T`3 \times 7 = 21`} start={l(7, 0.75)} end={l(8)} size={64} />
      <Lbl x={880} y={470} start={l(8, 0.2)} end={l(10)} size={50} color={AMB}>row 3 = ? ? 1: two free cells</Lbl>
      <Row x={880} y={690} tex={T`2 \times 2 = 4`} start={l(8, 0.6)} end={l(10)} size={64} />
      <Row x={1280} y={690} tex={T`21 \times 4 = 84`} start={l(9, 0.5)} end={l(10)} size={64} />
      <Row x={880} y={475} tex={T`49 - 3 - 21 = 25`} start={l(10, 0.6)} end={l(12)} size={60} />
      <Row x={880} y={725} tex={T`25 \times 7 = 175`} start={l(11, 0.7)} end={l(12)} size={64} />
      <Row x={880} y={640} tex={T`6 + 84 + 175 = 265`} start={l(12, 0.45)} end={l(13)} size={78} box={OK} />
      <Chime start={tE} />
      <Chip x={880} y={470} start={l(13, 0.45)} color={VIO} size={56} solid>small grid</Chip>
      <Chip x={880} y={580} start={l(13, 0.7)} color={GRN} size={56} solid>double-check</Chip>
    </>
  );
};
const NEVER_F = 1e9;
void [ease, GREY];
