import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMB, BLU, Eq, GRN, SRow, Say, Tag, VIO, mkT, pulse, tA, tB, tG, tL } from './parts';
import { Box, Card, VennBase, VennCards, fly, slotsL, slotsM, slotsR, type Kind, type P2 } from './venn';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const M1 = slotsM(2)[0];
const M2 = slotsM(2)[1];
const LS = slotsL(1)[0];
const RS = slotsR(1)[0];

// =====================================================================================
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene, { 2: 0.62 });
  const dim = F(f, T(0, 0.1), 14) * (1 - F(f, T(1, 0.95), 14));
  const mGlow = F(f, T(0, 0.45), 10) * (1 - F(f, T(2, 0.0), 10));
  // copies of the middle cards slide down under the lens, then back
  const D = 30;
  const out = T(1, 0.15);
  const back = T(2, 0.0);
  const c1 = f < back ? fly(f, out, D, M1, [650, 790]) : fly(f, back, D, [650, 790], M1);
  const c2 = f < back ? fly(f, out, D, M2, [810, 790]) : fly(f, back, D, [810, 790], M2);
  const copiesO = f >= out - 2 && f < back + D + 2 ? 1 : 0;
  const pL = pulse(f, T(2, 0.28), T(2, 0.5));
  const pR = pulse(f, T(2, 0.62), T(2, 0.82));
  const trayO = 1 - 0.65 * F(f, T(3, 0.0), 12);
  const violet = F(f, T(3, 0.02), 30);
  const lit = (i: number) => pulse(f, T(3, 0.12 + i * 0.1), T(3, 0.22 + i * 0.1));
  const tr = (k: number, t: number) => F(f, T(2, t), 10);
  const cardLit = (kind: Kind, i: number) => (kind === 'L' ? lit(0) : kind === 'R' ? lit(3) : lit(1 + i));
  return (
    <>
      <Stage>
        <VennBase labels={['12', '18']} violet={violet} pulseL={pL} pulseR={pR} />
        <VennCards l={['2']} m={['2', '3']} r={['3']} dimSides={1 - 0.65 * dim} glowM={mGlow} lit={cardLit} />
        {copiesO > 0 && (
          <g>
            <Card x={c1.x} y={c1.y} t="2" kind="M" lift={c1.u > 0 && c1.u < 1 ? c1.lift : 0} />
            <Card x={c2.x} y={c2.y} t="3" kind="M" lift={c2.u > 0 && c2.u < 1 ? c2.lift : 0} />
          </g>
        )}
        <text x={430} y={550} fontFamily={NUNITO} fontWeight={800} fontSize={30} fill={BLU} textAnchor="middle" opacity={F(f, T(0, 0.15), 10) * dim}>only 12 has it</text>
        <text x={1020} y={550} fontFamily={NUNITO} fontWeight={800} fontSize={30} fill={AMB} textAnchor="middle" opacity={F(f, T(0, 0.25), 10) * dim}>only 18 has it</text>
        {/* trays: what a multiple needs */}
        <g opacity={trayO}>
          <Box x={1230} y={175} w={640} h={225} color={BLU} o={F(f, T(2, 0.28), 10)} />
          <Box x={1230} y={440} w={640} h={225} color={AMB} o={F(f, T(2, 0.62), 10)} />
          {(
            [
              ['2', 'L', 0.5],
              ['2', 'M', 0.56],
              ['3', 'M', 0.62],
            ] as [string, Kind, number][]
          ).map(([t, k, s], i) => <Card key={`a${i}`} x={1340 + i * 110} y={315} t={t} kind={k} o={tr(0, s)} s={0.5 + 0.5 * tr(0, s)} />)}
          {(
            [
              ['2', 'M', 0.83],
              ['3', 'M', 0.88],
              ['3', 'R', 0.93],
            ] as [string, Kind, number][]
          ).map(([t, k, s], i) => <Card key={`b${i}`} x={1340 + i * 110} y={580} t={t} kind={k} o={tr(0, s)} s={0.5 + 0.5 * tr(0, s)} />)}
        </g>
      </Stage>
      <Tag x={1190} y={250} start={T(0, 0.48)} out={T(1, 0.9)} color={GRN} size={36}>divides both: shared cards only</Tag>
      <div style={{ opacity: F(f, T(1, 0.7), 10) * (1 - F(f, back, 8)) }}>
        <Eq x={690} y={745} start={T(1, 0.7)} tex="\times" size={64} />
      </div>
      <Eq x={880} y={742} start={T(1, 0.88)} out={back} tex={`${tG('= 6')}`} size={72} />
      <div style={{ opacity: trayO }}>
        <Say x={1255} y={190} w={600} start={T(2, 0.3)} size={40} color={BLU} weight={900}>multiple of 12 needs</Say>
        <Say x={1255} y={455} w={600} start={T(2, 0.64)} size={40} color={AMB} weight={900}>multiple of 18 needs</Say>
      </div>
      <Eq x={1250} y={700} start={T(3, 0.8)} tex={`${tL('\\text{LCM}')} = 36`} size={76} />
    </>
  );
};

// =====================================================================================
const ROW_X = (i: number) => 1400 + 96 * i;
const RY12 = 232;
const RY18 = 362;
const P1Y = 590;
const P2Y = 780;

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t: number) => at(scene, i, t);
  const D0 = 26;
  const s0 = T(0, 0.03);
  const st0 = (k: number) => s0 + k * 28;
  // line 0 copies: [from, to, text, kind]
  const A: [P2, P2, string, Kind][] = [
    [LS, [ROW_X(0), RY12], '2', 'L'],
    [M1, [ROW_X(1), RY12], '2', 'M'],
    [M2, [ROW_X(2), RY12], '3', 'M'],
    [M1, [ROW_X(0), RY18], '2', 'M'],
    [M2, [ROW_X(1), RY18], '3', 'M'],
    [RS, [ROW_X(2), RY18], '3', 'R'],
  ];
  // line 2 -> pile 1
  const D2 = 32;
  const s2 = T(2, 0.22);
  const st2 = (k: number) => s2 + k * 34;
  const P1: { row: number; slot: number }[] = [{ row: 0, slot: 0 }, { row: 0, slot: 1 }, { row: 0, slot: 2 }, { row: 1, slot: 2 }];
  // line 3 -> pile 2
  const D3 = 30;
  const s3 = T(3, 0.1);
  const st3 = (k: number) => s3 + k * 34;
  const P2s: { row: number; slot: number }[] = [{ row: 1, slot: 0 }, { row: 1, slot: 1 }];
  const rowsOut = 1 - F(f, T(4, 0.0), 12);
  const rowY = (r: number) => (r === 0 ? RY12 : RY18);

  const placeOf = (idx: number): P2 => {
    // where copy idx (0..5) currently is: row slot, or in a pile
    const row = idx < 3 ? 0 : 1;
    const slot = idx < 3 ? idx : idx - 3;
    const home: P2 = [ROW_X(slot), rowY(row)];
    const k1 = P1.findIndex((p) => p.row === row && p.slot === slot);
    if (k1 >= 0) {
      const p = fly(f, st2(k1), D2, home, [ROW_X(k1), P1Y]);
      return [p.x, p.y];
    }
    const k2 = P2s.findIndex((p) => p.row === row && p.slot === slot);
    if (k2 >= 0) {
      const p = fly(f, st3(k2), D3, home, [ROW_X(k2), P2Y]);
      return [p.x, p.y];
    }
    return home;
  };
  const liftOf = (idx: number): number => {
    const row = idx < 3 ? 0 : 1;
    const slot = idx < 3 ? idx : idx - 3;
    const k1 = P1.findIndex((p) => p.row === row && p.slot === slot);
    if (k1 >= 0) {
      const p = fly(f, st2(k1), D2, [0, 0], [1, 1]);
      return p.u > 0 && p.u < 1 ? p.lift : 0;
    }
    const k2 = P2s.findIndex((p) => p.row === row && p.slot === slot);
    if (k2 >= 0) {
      const p = fly(f, st3(k2), D3, [0, 0], [1, 1]);
      return p.u > 0 && p.u < 1 ? p.lift : 0;
    }
    return 0;
  };
  // Venn cards fade to 40 % once their first copy leaves
  const vo = (first: number) => 1 - 0.6 * F(f, st0(first), 8);
  const pulseMid = pulse(f, T(1, 0.08), T(1, 0.5));
  const midGlow = F(f, T(1, 0.05), 8) * (1 - F(f, T(1, 0.9), 12));
  const boxIn = F(f, T(2, 0.12), 10);
  const lab1 = f >= st2(3) + D2;
  const lab2 = f >= T(3, 0.62);
  return (
    <>
      <Stage>
        <VennBase labels={['12', '18']} />
        <Card x={LS[0]} y={LS[1]} t="2" kind="L" o={vo(0)} />
        <Card x={M1[0]} y={M1[1]} t="2" kind="M" o={Math.max(vo(1), midGlow)} glow={midGlow} />
        <Card x={M2[0]} y={M2[1]} t="3" kind="M" o={Math.max(vo(2), midGlow)} glow={midGlow} />
        <Card x={RS[0]} y={RS[1]} t="3" kind="R" o={vo(5)} />
        {/* panel boxes */}
        <g opacity={rowsOut}>
          <Box x={1340} y={RY12 - 58} w={340} h={116} color={BLU} o={F(f, s0 - 6, 10)} />
          <Box x={1340} y={RY18 - 58} w={340} h={116} color={AMB} o={F(f, s0 - 6, 10)} />
        </g>
        <Box x={1340} y={P1Y - 58} w={420} h={116} color={VIO} o={boxIn} />
        <Box x={1340} y={P2Y - 58} w={420} h={116} color={GRN} o={boxIn} />
        {A.map(([a, b, t, kind], i) => {
          const sMove = fly(f, st0(i), D0, a, b);
          if (f < st0(i)) return null;
          const inRow = f < st2(0) + 0 || true;
          void inRow;
          // after landing in a row it follows placeOf (row -> pile)
          const landed = sMove.u >= 1;
          const pos = landed ? placeOf(i) : [sMove.x, sMove.y];
          const o = landed ? (P1.some((p) => p.row === (i < 3 ? 0 : 1) && p.slot === (i < 3 ? i : i - 3)) || P2s.some((p) => p.row === (i < 3 ? 0 : 1) && p.slot === (i < 3 ? i : i - 3)) ? 1 : rowsOut) : 1;
          const lift = landed ? liftOf(i) : sMove.lift;
          const isMid = kind === 'M';
          const pl = isMid && landed ? pulse(f, T(1, 0.12), T(1, 0.5)) : 0;
          return <Card key={i} x={pos[0]} y={pos[1]} t={t} kind={kind} o={o} lift={sMove.u > 0 && sMove.u < 1 || landed ? lift : 0} glow={pl} s={1 + 0.12 * pl} />;
        })}
      </Stage>
      <div style={{ opacity: rowsOut }}>
        <Eq x={1330} y={104} start={s0 - 4} tex={`${tA('12')} \\times ${tB('18')}`} size={52} />
        <Say x={1235} y={RY12 - 38} w={100} start={s0 - 4} size={64} color={BLU} weight={900} align="left">12</Say>
        <Say x={1235} y={RY18 - 38} w={100} start={s0 - 4} size={64} color={AMB} weight={900} align="left">18</Say>
      </div>
      <Tag x={290} y={760} start={T(1, 0.08)} out={T(2, 0.0)} color={GRN} size={40}>middle cards: used twice</Tag>
      {/* pile labels */}
      <div style={{ opacity: boxIn }}>
        {!lab1 && <Eq x={1340} y={P1Y - 118} start={T(2, 0.12)} tex={`${tL('\\text{LCM}')}`} size={40} />}
        {!lab2 && <Eq x={1340} y={P2Y - 118} start={T(2, 0.12)} tex={`${tG('\\text{GCD}')}`} size={40} />}
      </div>
      {lab1 && <Eq x={1340} y={P1Y - 118} start={st2(3) + D2} tex={`${tL('\\text{LCM} = 2 \\times 2 \\times 3 \\times 3 = 36')}`} size={38} />}
      {lab2 && <Eq x={1340} y={P2Y - 118} start={T(3, 0.62)} tex={`${tG('\\text{GCD} = 2 \\times 3 = 6')}`} size={38} />}
      <SRow x={1240} y={RY12 - 50} size={64} parts={[[`${tA('12')} \\times ${tB('18')} =`, T(4, 0.45)], [`${tL('36')} \\times ${tG('6')}`, T(4, 0.78)]]} />
      <div style={{ position: 'absolute', left: 1250, top: 292, background: C.card, borderRadius: 26, padding: '10px 24px', fontSize: 38, whiteSpace: 'nowrap', fontWeight: 900, textAlign: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.09)', opacity: F(f, T(5, 0.6), 10), transform: `translateY(${(1 - F(f, T(5, 0.6), 10)) * 18}px)` }}>
        Same cards, counted two ways.
      </div>
      <div style={{ display: 'none' }}>{pulseMid}</div>
    </>
  );
};
