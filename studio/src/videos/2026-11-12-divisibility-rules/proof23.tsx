import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMBER, Cubes, F, FlatPic, GREEN, K, NEUTRAL, P_AMBER, P_GREEN, P_HOLE, P_NEUT, P_VIOLET, P_VIOLET2, SLATE, T, Tiles, VIOLET, cubeOf, digits, grid, tAm, tG, tVi, type Cube } from './blocks';
import { IsoBox, MiniFlat, PlaceHeader, headerX } from './figs';
import { Chime, Eq, Say } from './parts';

void ease;
void NEUTRAL;

// ======================================================================== proof2: four and eight
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc = scene;
  const split = F(f, at(sc, 0, 0.3), 24);
  const g = F(f, at(sc, 0, 0.45), 14);
  const toRow = F(f, at(sc, 1, 0.0), 10);
  const toBox = F(f, at(sc, 2, 0.0), 10);
  const flatO = 1 - toRow;
  const rowO = toRow * (1 - toBox);
  const HX = 140;
  const HY = 560;
  const inL3p = f >= at(sc, 2, 0.0);
  const grey = inL3p ? [F(f, at(sc, 3, 0.2), 10), 0, 0, 0] : [F(f, at(sc, 1, 0.35), 10), F(f, at(sc, 1, 0.35), 10), 0, 0];
  const a3 = F(f, at(sc, 3, 0.5), 10);
  const a2 = F(f, at(sc, 1, 0.68), 10);
  const amb = inL3p ? [0, a3, a3, a3] : [0, 0, a2, a2];
  const q = 12 * split;
  const cx = 140;
  const cy = 150;
  const labelsO = g;
  return (
    <>
      <Stage>
        {/* L1: flat splits into four 5x5 quarters */}
        <g opacity={flatO}>
          {[0, 1].flatMap((i) =>
            [0, 1].map((j) => {
              const x = cx + i * (5 * K + q);
              const y = cy + j * (5 * K + q);
              return (
                <g key={`${i}${j}`}>
                  <FlatPic x={x} y={y} cell={K} cols={5} rows={5} tint={P_NEUT} />
                  <FlatPic x={x} y={y} cell={K} cols={5} rows={5} tint={P_GREEN} o={g} />
                  <T x={x + 2.5 * K} y={y + 2.5 * K} text="25" size={56} color="#0a8f60" o={labelsO} />
                </g>
              );
            }),
          )}
        </g>
        {/* L2: a thousand = ten flats */}
        <g opacity={rowO}>
          {Array.from({ length: 10 }, (_, i) => (
            <MiniFlat key={i} x={140 + i * 78} y={170} s={70} o={F(f, at(sc, 1, 0.04 + i * 0.015), 8)} />
          ))}
          <T x={140 + 386} y={290} text="a thousand = 10 flats" size={48} o={F(f, at(sc, 1, 0.12), 10)} />
        </g>
        {/* L3: the 3D box */}
        <IsoBox x0={140} y0={250} s={220} d={90} tint={F(f, at(sc, 2, 0.4), 12)} split={F(f, at(sc, 2, 0.3), 16)} label="125" labelO={F(f, at(sc, 2, 0.75), 10)} o={toBox} />
      </Stage>
      <Eq x={640} y={230} start={at(sc, 0, 0.27)} out={at(sc, 1, 0.0)} tex={`100 = ${tG('4')} \\times ${tG('25')}`} size={72} />
      <Eq x={640} y={250} start={at(sc, 2, 0.3)} tex={`1000 = ${tG('8')} \\times ${tG('125')}`} size={72} />
      <Say x={640} y={380} start={at(sc, 3, 0.1)} size={48} color={C.muted} w={900}>bigger places = thousands</Say>
      <PlaceHeader x={HX} y={HY} o={F(f, at(sc, 1, 0.3), 10)} grey={grey} amb={amb} />
      <Say x={headerX(2, HX)} y={HY + 100} start={at(sc, 1, 0.7)} out={at(sc, 2, 0.0)} size={52} weight={900} color={AMBER} w={380} align="left">last 2 digits</Say>
      <Say x={headerX(1, HX)} y={HY + 100} start={at(sc, 3, 0.5)} size={52} weight={900} color={AMBER} w={600} align="left">last 3 digits</Say>
    </>
  );
};

// ======================================================================== proof3: eleven
const mk = (id: string, x: number, y: number): Cube => ({ id, x, y, ev: [] });

export const Proof3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  // --- L1: rod of ten + 11-slot outline
  const KB = 34;
  const rod = grid('r', 420, 480, 1, 10, KB);
  const solid = F(f, at(sc, 0, 0.6), 12);
  rod.forEach((c) => c.ev.push({ t: at(sc, 0, 0.62), paint: P_VIOLET, d: 14 }));
  // --- L2: flat of 100
  const flat = grid('p', 260, 480, 10, 10, KB);
  const corner = cubeOf(flat, 'p', 9, 9);
  corner.z = 2;
  corner.glyph = '+';
  const tc = at(sc, 1, 0.12);
  corner.ev.push({ t: tc, x: 670, y: 360, d: 24, paint: P_AMBER });
  for (let i = 0; i < 9; i++) {
    const p = i % 2 === 0 ? P_VIOLET : P_VIOLET2;
    const tl = at(sc, 1, 0.3) + i * 6;
    for (let x = 0; x < 10; x++) cubeOf(flat, 'p', x, i).ev.push({ t: tl, paint: p, d: 8 });
    const top = cubeOf(flat, 'p', i, 9);
    top.z = 1;
    top.ev.push({ t: tl, paint: p, d: 8 });
    top.ev.push({ t: tl + 24, x: 260 + 10 * KB, y: 480 - (i + 1) * KB, d: 16, lift: 20 });
  }
  const inL1 = 1 - F(f, at(sc, 1, 0.0), 8);
  const inL2 = F(f, at(sc, 1, 0.0), 8) * (1 - F(f, at(sc, 2, 0.0), 8));
  const inL3 = F(f, at(sc, 2, 0.0), 8) * (1 - F(f, at(sc, 3, 0.0), 8));

  // --- L5: 935
  const KS = 24;
  const f0 = at(sc, 4, 0.0);
  const FL = Array.from({ length: 9 }, (_, i) => 100 + i * 108);
  const RD = [1084, 1118, 1152];
  const UN = Array.from({ length: 5 }, (_, i) => 1180 + i * 30);
  const BYY = 410;
  const ones = UN.map((x, i) => mk(`o${i}`, x, BYY - KS));
  const holes = RD.map((x, j) => { const c = mk(`h${j}`, x, BYY - 100 - KS); c.glyph = '−'; return c; });
  const exts = FL.map((x, i) => { const c = mk(`e${i}`, x + 100 - KS, BYY - 100); c.glyph = '+'; return c; });
  const tOne = (i: number) => at(sc, 4, 0.27) + i * 3;
  const tHole = (j: number) => at(sc, 4, 0.37) + j * 6;
  const tExt = (i: number) => at(sc, 4, 0.5) + i * 2;
  const rowX = (n: number) => 1360 + n * 32;
  const cancelT = at(sc, 4, 0.68);
  const snapT = cancelT + 30;
  ones.forEach((c, i) => {
    c.z = 2;
    c.ev.push({ t: tOne(i), x: rowX(i), y: 190, d: 16, paint: P_AMBER });
    c.ev.push({ t: snapT, x: 1360 + i * 24, y: 262, d: 22, lift: 14, paint: P_VIOLET });
  });
  holes.forEach((c, j) => {
    c.z = 2;
    c.ev.push({ t: 0, hide: true });
    c.ev.push({ t: tHole(j) - 8, hide: false, paint: P_HOLE, d: 1 });
    c.ev.push({ t: tHole(j), x: rowX(j), y: 250, d: 16, paint: P_HOLE });
    c.ev.push({ t: cancelT + j * 6, scale: 0, d: 8 });
  });
  exts.forEach((c, i) => {
    c.z = 2;
    c.ev.push({ t: 0, hide: true });
    c.ev.push({ t: tExt(i) - 8, hide: false, paint: P_AMBER, d: 1 });
    c.ev.push({ t: tExt(i), x: rowX(i), y: 310, d: 18, paint: P_AMBER });
    if (i < 3) c.ev.push({ t: cancelT + i * 6, scale: 0, d: 8 });
    else c.ev.push({ t: snapT, x: 1360 + (i - 3 + 5) * 24, y: 262, d: 22, lift: 14, paint: P_VIOLET });
  });
  const fig5 = F(f, f0, 10);
  return (
    <>
      <Stage>
        {/* L1 */}
        <g opacity={inL1}>
          <rect x={420} y={480 - 11 * KB} width={KB} height={11 * KB} rx={4} fill="none" stroke={VIOLET} strokeWidth={solid > 0.5 ? 5 : 3} strokeDasharray={solid > 0.5 ? undefined : '9 7'} />
          <rect x={420 + 2} y={480 - 11 * KB + 2} width={KB - 4} height={KB - 4} rx={3} fill="rgba(245,159,10,0.08)" stroke={AMBER} strokeWidth={3} strokeDasharray="6 4" opacity={F(f, at(sc, 0, 0.35), 10) * (1 - solid * 0.0)} />
          <T x={420 + KB / 2} y={480 - 10.5 * KB + 1} text="−" size={36} color={AMBER} o={F(f, at(sc, 0, 0.35), 10)} />
          <Cubes cubes={rod} size={KB} />
          <T x={420 + KB / 2} y={480 + 44} text="11" size={52} color={VIOLET} o={solid} />
        </g>
        {/* L2 */}
        <g opacity={inL1 * 0 + inL2}>
          <Cubes cubes={flat} size={KB} />
          <T x={260 + 10 * KB + KB + 52} y={480 - KB / 2} text="11" size={48} color={VIOLET} o={F(f, at(sc, 1, 0.78), 10)} />
        </g>
        {/* L3 */}
        <IsoBox x0={140} y0={250} s={220} d={90} o={inL3} />
        <g opacity={inL3}>
          <rect x={500} y={330} width={64} height={64} rx={6} fill="rgba(245,159,10,0.08)" stroke={VIOLET} strokeWidth={4} strokeDasharray="9 7" opacity={F(f, at(sc, 2, 0.4), 10)} />
          <T x={532} y={362} text="−" size={52} color={AMBER} o={F(f, at(sc, 2, 0.55), 10)} />
          <T x={532} y={440} text="−1" size={52} color={AMBER} o={F(f, at(sc, 2, 0.55), 10)} />
        </g>
        {/* L5 */}
        <g opacity={fig5}>
          {FL.map((x, i) => (
            <FlatPic key={i} x={x} y={BYY - 100} cell={10} tint={P_VIOLET2} gridO={0.35} />
          ))}
          {RD.map((x, j) => (
            <g key={j}>
              <rect x={x} y={BYY - 100} width={22} height={100} fill="rgba(123,97,255,0.16)" stroke={VIOLET} strokeWidth={2} />
            </g>
          ))}
          <rect x={1340} y={150} width={480} height={260} rx={22} fill="none" stroke={AMBER} strokeWidth={3.5} strokeDasharray="14 10" />
          <T x={1352} y={118} text="extras" size={48} color={AMBER} anchor="start" />
          <Cubes cubes={[...ones, ...holes, ...exts]} size={KS} appear={(c) => (c.id[0] === 'o' ? f0 + 4 : -40)} />
          <T x={1745} y={203} text="+5" size={48} color={AMBER} o={F(f, tOne(4) + 12, 8) * (1 - F(f, cancelT, 8))} />
          <T x={1745} y={263} text="−3" size={48} color={AMBER} o={F(f, tHole(2) + 12, 8) * (1 - F(f, cancelT, 8))} />
          <T x={1745} y={323} text="+9" size={48} color={AMBER} o={F(f, tExt(8) + 14, 8) * (1 - F(f, cancelT, 8))} />
        </g>
      </Stage>
      <Tiles x={420} y={60} s={0.64} start={f0} tiles={digits('935')} />
      <Eq x={760} y={260} start={at(sc, 0, 0.35)} out={at(sc, 1, 0.0)} tex={`10 = ${tVi('11')} - 1`} size={72} />
      <Eq x={780} y={200} start={at(sc, 1, 0.12)} out={at(sc, 2, 0.0)} tex="100 = 99 + 1" size={72} />
      <Eq x={780} y={320} start={at(sc, 1, 0.35)} out={at(sc, 2, 0.0)} tex={`99 = 9 \\times ${tVi('11')}`} size={72} />
      <Eq x={640} y={230} start={at(sc, 2, 0.15)} out={at(sc, 3, 0.0)} tex={`1001 = ${tVi('11')} \\times 91`} size={64} />
      <Eq x={640} y={340} start={at(sc, 2, 0.55)} out={at(sc, 3, 0.0)} tex="1000 = 1001 - 1" size={72} />
      <PlaceHeader
        x={140}
        y={300}
        o={F(f, at(sc, 3, 0.0), 10) * (1 - F(f, at(sc, 4, 0.0), 8))}
        signs={[
          { text: '…', o: F(f, at(sc, 3, 0.8), 8) },
          { text: '+', o: F(f, at(sc, 3, 0.62), 8) },
          { text: '−', o: F(f, at(sc, 3, 0.45), 8) },
          { text: '+', o: F(f, at(sc, 3, 0.25), 8) },
        ]}
      />
      <Eq x={100} y={445} start={at(sc, 4, 0.06)} tex="935 = 9 \times (99 + 1) + 3 \times (11 - 1) + 5" size={48} />
      <Eq x={100} y={520} start={at(sc, 4, 0.64)} tex={`= (9 \\times 99 + 3 \\times ${tVi('11')}) + (${tAm('5 - 3 + 9')})`} size={48} />
      <Eq x={100} y={600} start={at(sc, 4, 0.7)} tex={`5 - 3 + 9 = ${tVi('11')}`} size={72} />
      <Eq x={100} y={705} start={at(sc, 4, 0.9)} tex="935 = 11 \times 85" size={72} color={C.green} />
      <Chime at={at(sc, 4, 0.99)} />
    </>
  );
};
void P_NEUT;
void SLATE;
