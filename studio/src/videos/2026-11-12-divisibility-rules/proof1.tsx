import { useCurrentFrame } from 'remotion';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMBER, Cubes, F, GREEN, K, P_AMBER, P_GREEN, SLATE, T, Tiles, VIOLET, cubeOf, digits, grid, tAm, tG, type Cube } from './blocks';
import { Chime, Eq, Tag } from './parts';

// Figure B (place-value blocks), shifted 20 px right of the brief so nothing is closer than 100 px to the frame edge.
export const FX = [100, 380, 660];
export const RX = [960, 1006, 1052, 1098];
export const UX = [1160, 1206];
export const BY = 410;
export const SY = 185;
export const SX = (i: number) => 1340 + i * 36 + (i >= 3 ? 16 : 0) + (i >= 7 ? 16 : 0);
export const TRAY = { x: 1320, y: 150, w: 500, h: 260 };

export const make342 = (): Cube[] => [
  ...FX.flatMap((x, i) => grid(`F${i}`, x, BY, 10, 10)),
  ...RX.flatMap((x, j) => grid(`R${j}`, x, BY, 1, 10)),
  ...UX.flatMap((x, k) => grid(`U${k}`, x, BY, 1, 1)),
];

const grpTime = (c: Cube, t: { F: number; R: number; U: number }) => (c.id[0] === 'F' ? t.F : c.id[0] === 'R' ? t.R : t.U);

export const TrayBox: React.FC<{ o?: number }> = ({ o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={TRAY.x} y={TRAY.y} width={TRAY.w} height={TRAY.h} rx={22} fill="none" stroke={AMBER} strokeWidth={3.5} strokeDasharray="14 10" />
      <T x={TRAY.x + 12} y={TRAY.y - 30} text="extras" size={48} color={AMBER} anchor="start" />
    </g>
  );

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  const cubes = make342();
  const t1 = at(sc, 0, 0.3);
  const appearT = { F: t1, R: t1 + 22, U: t1 + 40 };

  // L3: rods' top cubes -> slots 3..6
  const tR = (j: number) => at(sc, 2, 0.5) + j * 16;
  RX.forEach((_, j) => {
    const top = cubeOf(cubes, `R${j}`, 0, 9);
    top.z = 2;
    top.ev.push({ t: tR(j), x: SX(3 + j), y: SY, d: 26, paint: P_AMBER });
    for (let r = 0; r < 9; r++) cubeOf(cubes, `R${j}`, 0, r).ev.push({ t: tR(j) + 14, paint: P_GREEN, d: 14 });
  });
  // L4: flats' corner cubes -> slots 0..2
  const tF = (i: number) => at(sc, 3, 0.5) + i * 16;
  FX.forEach((_, i) => {
    const c = cubeOf(cubes, `F${i}`, 9, 9);
    c.z = 2;
    c.ev.push({ t: tF(i), x: SX(i), y: SY, d: 26, paint: P_AMBER });
  });
  // L5: 99 = 11 nines on F0, then copied to F1, F2
  const s0 = at(sc, 4, 0.12);
  const step = Math.round(sc.lines[4].frames * 0.04);
  const strips: { name: string; cs: [number, number][]; rect: [number, number, number, number] }[] = [];
  for (let c = 0; c < 9; c++) strips.push({ name: `c${c}`, cs: Array.from({ length: 9 }, (_, r) => [c, r] as [number, number]), rect: [FX[0] + c * K, BY - 9 * K, K, 9 * K] });
  strips.push({ name: 'right', cs: Array.from({ length: 9 }, (_, r) => [9, r] as [number, number]), rect: [FX[0] + 9 * K, BY - 9 * K, K, 9 * K] });
  strips.push({ name: 'top', cs: Array.from({ length: 9 }, (_, c) => [c, 9] as [number, number]), rect: [FX[0], BY - 10 * K, 9 * K, K] });
  strips.forEach((s, k) => s.cs.forEach(([c, r]) => cubeOf(cubes, 'F0', c, r).ev.push({ t: s0 + k * step, paint: P_GREEN, d: 10 })));
  const copyT = at(sc, 4, 0.66);
  [1, 2].forEach((i) =>
    cubes
      .filter((c) => c.id.startsWith(`F${i}-`) && c.id !== `F${i}-9-9`)
      .forEach((c) => c.ev.push({ t: copyT, paint: P_GREEN, d: 14 })),
  );
  const nStrips = strips.filter((_, k) => f >= s0 + k * step).length;
  // L6: single cubes -> slots 7, 8
  const tU = (k: number) => at(sc, 5, 0.6) + k * 14;
  UX.forEach((_, k) => {
    const c = cubeOf(cubes, `U${k}`, 0, 0);
    c.z = 2;
    c.ev.push({ t: tU(k), x: SX(7 + k), y: SY, d: 26, paint: P_AMBER });
  });
  // L9: nine tray cubes snap into one rod of 9
  const snap = at(sc, 8, 0.4);
  const ROD_X = 1560;
  const trayCubes = [...FX.map((_, i) => `F${i}-9-9`), ...RX.map((_, j) => `R${j}-0-9`), 'U0-0-0', 'U1-0-0'];
  trayCubes.forEach((id, n) => {
    const c = cubes.find((q) => q.id === id)!;
    c.ev.push({ t: snap + n * 3, x: ROD_X, y: BY - (n + 1) * K, d: 22, lift: 18, paint: P_GREEN });
  });
  // L10: one rod of 9 (R3's nine) splits into three groups of three
  const t10 = at(sc, 9, 0.35);
  for (let r = 0; r < 9; r++) {
    const c = cubeOf(cubes, 'R3', 0, r);
    const g = Math.floor(r / 3);
    if (g > 0) c.ev.push({ t: t10, y: c.y - g * 12, d: 20, lift: 0 });
  }

  const nOut = 1 - F(f, at(sc, 7, 0.0), 10);
  const exCount = f >= tU(1) + 20 ? 9 : f >= tU(0) + 20 ? 8 : f >= tR(3) + 20 ? 7 : f >= tF(2) + 20 ? 3 : 0;
  const counter = f >= at(sc, 5, 0.9) ? 9 : f >= at(sc, 5, 0.45) ? 7 : f >= at(sc, 5, 0.1) ? 3 : 0;
  void exCount;
  const gx = [SX(1) + 13, (SX(3) + SX(6) + K) / 2, (SX(7) + SX(8) + K) / 2];
  const merge = F(f, at(sc, 6, 0.1), 22);
  const nx = [1440, 1560, 1680];
  const lab = (i: number, text: string, t: number, y: number) => {
    const x = gx[i] + (nx[i] - gx[i]) * merge;
    return <T key={i} x={x} y={y + (330 - y) * merge} text={text} size={56} color={AMBER} o={F(f, t, 8) * nOut * (1 - F(f, at(sc, 8, 0.0), 8))} />;
  };
  const fadeRows = 1 - F(f, at(sc, 6, 0.0), 8);
  const fadeRows2 = 1 - F(f, at(sc, 8, 0.0), 8);
  const tileGlow = (n: number) => Math.max(F(f, [at(sc, 1, 0.12), at(sc, 1, 0.45), at(sc, 1, 0.8)][n], 8), F(f, at(sc, 6, 0.1), 8)) * (1 - F(f, at(sc, 7, 0.0), 10));
  return (
    <>
      <Tiles x={420} y={60} s={0.64} start={at(sc, 0, 0.05)} tiles={digits('342').map((t, i) => ({ ...t, glow: tileGlow(i) }))} />
      <Stage>
        <TrayBox o={F(f, at(sc, 2, 0.0), 10)} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={SX(i)} y={SY} width={K} height={K} rx={3} fill="none" stroke={AMBER} strokeWidth={2.5} strokeDasharray="5 5" opacity={0.5 * F(f, at(sc, 2, 0.05), 10) * (1 - F(f, at(sc, 8, 0.0), 8))} />
        ))}
        <Cubes cubes={cubes} appear={(c) => grpTime(c, appearT) + (c.id[0] === 'F' ? 0 : 0)} />
        {strips.map((s, k) => (
          <rect key={s.name} x={s.rect[0] + 1} y={s.rect[1] + 1} width={s.rect[2] - 2} height={s.rect[3] - 2} fill="none" stroke="#fff" strokeWidth={4} opacity={F(f, s0 + k * step + 4, 6) * (1 - F(f, at(sc, 5, 0.0), 10))} rx={2} />
        ))}
        {/* labels under the groups (L2) */}
        {[
          { x: 510, text: '3 flats', t: at(sc, 1, 0.12) },
          { x: 1020, text: '4 rods', t: at(sc, 1, 0.45) },
          { x: 1235, text: '2 cubes', t: at(sc, 1, 0.8) },
        ].map((l, i) => (
          <T key={i} x={l.x} y={452} text={l.text} size={48} o={F(f, l.t, 8) * (1 - F(f, at(sc, 2, 0.0), 8))} />
        ))}
        {/* nines labels above rods */}
        {RX.map((x, j) => (
          <T key={j} x={x + 13} y={128} text="9" size={40} color={GREEN} o={F(f, tR(j) + 16, 8) * (1 - F(f, at(sc, 8, 0.0), 8))} />
        ))}
        {/* counter of the eleven strips */}
        <g opacity={F(f, s0, 6) * (1 - F(f, at(sc, 5, 0.0), 8))}>
          <rect x={FX[0] + 130 - 120} y={BY + 22} width={240} height={64} rx={32} fill={GREEN} />
          <text x={FX[0] + 130} y={BY + 55} fontSize={44} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{`${nStrips} nines`}</text>
        </g>
        {/* tray groups */}
        {lab(0, '3', at(sc, 5, 0.12), 262)}
        {lab(1, '4', at(sc, 5, 0.4), 262)}
        {lab(2, '2', at(sc, 5, 0.78), 262)}
        {[1500, 1620].map((x, i) => (
          <T key={i} x={x} y={330} text="+" size={56} color={AMBER} o={merge * nOut * (1 - F(f, at(sc, 8, 0.0), 8))} />
        ))}
        <T x={1780} y={230} text={String(counter)} size={80} color={AMBER} o={F(f, at(sc, 5, 0.1), 8) * (1 - F(f, at(sc, 6, 0.0), 10))} />
        {/* digit-sum bracket from tiles to the tray row */}
        {/* 9 rod 9 = 3 x 3 grouping */}
        <T x={ROD_X + K / 2} y={BY + 40} text="9" size={44} color={GREEN} o={F(f, snap + 40, 10) * (1 - F(f, at(sc, 9, 0.0), 6))} />
        <line x1={RX[0] - 20} x2={RX[3] + 50} y1={BY + 1} y2={BY + 1} stroke={SLATE} strokeWidth={2} opacity={0.5} />
      </Stage>
      <Tag x={640} y={72} start={at(sc, 6, 0.5)} color={AMBER} size={40} out={at(sc, 7, 0.0)}>digit sum</Tag>
      {/* rows */}
      <div style={{ opacity: fadeRows }}>
        <Eq x={100} y={525} start={at(sc, 2, 0.2)} tex="10 = 9 + 1" size={64} />
        <Eq x={100} y={620} start={at(sc, 3, 0.2)} tex="100 = 99 + 1" size={64} />
        <Eq x={100} y={715} start={at(sc, 4, 0.1)} tex={`99 = ${tG('11')} \\times ${tG('9')}`} size={64} />
      </div>
      <Eq x={100} y={480} start={at(sc, 7, 0.1)} out={at(sc, 8, 0.0)} tex="342 = 3 \times 100 + 4 \times 10 + 2" size={56} />
      <Eq x={100} y={565} start={at(sc, 7, 0.3)} out={at(sc, 8, 0.0)} tex="= 3 \times (99 + 1) + 4 \times (9 + 1) + 2" size={56} />
      <div style={{ opacity: fadeRows2 }}>
        <Eq x={100} y={650} start={at(sc, 7, 0.55)} tex={`= (${tG('3 \\times 99 + 4 \\times 9')}) + (${tAm('3 + 4 + 2')})`} size={56} />
        <Tag x={340} y={745} start={at(sc, 7, 0.6)} color={GREEN} size={40}>nines</Tag>
        <Tag x={800} y={745} start={at(sc, 7, 0.75)} color={AMBER} size={40}>extras</Tag>
      </div>
      <Eq x={100} y={525} start={at(sc, 8, 0.1)} tex={`${tAm('3 + 4 + 2')} = 9`} size={72} />
      <Eq x={100} y={630} start={at(sc, 8, 0.78)} tex={`342 = ${tG('9')} \\times 38`} size={72} color={C.green} />
      <Chime at={at(sc, 8, 0.97)} />
      <Eq x={960} y={525} start={at(sc, 9, 0.3)} tex={`${tG('9')} = 3 \\times 3`} size={72} />
      <Tag x={960} y={640} start={at(sc, 9, 0.6)} color={VIOLET} size={44}>same rule for 3</Tag>
    </>
  );
};
