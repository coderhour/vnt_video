import { useCurrentFrame } from 'remotion';
import { pop } from '../../../lib/anim';
import { at, type Scene, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { ZH_FONT } from '../../../lib/fonts';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AMBER, Cubes, F, GREEN, P_AMBER, P_GREEN, Tiles, VIOLET, cubeOf, digits, grid, tAm, tG, tVi, type Cube, type TileSpec } from '../blocks';
import { Chime, SLUG } from '../parts';

export { SLUG };

// Short, ~34 s: hook (342 blocks + "÷ 9 ?") -> proof (snap the extras, digit sum, one more nine) -> use (Example 1 only) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 342 = 3*100 + 4*10 + 2, 3 + 4 + 2 = 9, 342 = 9 * 38, 47?2 -> 5 via 13 -> 18).

const CB = 24; // cube size
const FXS = [160, 420, 680];
const FB = 920;
const RXS = [160, 205, 250, 295];
const UXS = [365, 410];
const RB = 1230;
const SLY = 1030;
const SLX = (i: number) => 530 + i * 34 + (i >= 3 ? 14 : 0) + (i >= 7 ? 14 : 0);
const ROD_X = 660;

const make = (): Cube[] => [
  ...FXS.flatMap((x, i) => grid(`F${i}`, x, FB, 10, 10, CB)),
  ...RXS.flatMap((x, j) => grid(`R${j}`, x, RB, 1, 10, CB)),
  ...UXS.flatMap((x, k) => grid(`U${k}`, x, RB, 1, 1, CB)),
];

const row = (f: number, y: number, tex: string, s: number, size = 84, out?: number) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10) * (out === undefined ? 1 : 1 - F(f, out, 8)) }}>
    <Tex tex={tex} size={size} />
  </div>
);

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
    </div>
  </>
);

const Q: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 372, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o }}>
    <Tex tex={`\\div ${tVi('9')} \\; ${tAm('?')}`} size={96} />
  </div>
);

const TILES_X = 344;
const TILES_Y = 500;
const tiles342 = (glow: number[] = [0, 0, 0]): TileSpec[] => digits('342').map((t, i) => ({ ...t, glow: glow[i] }));

const Fig0: React.FC = () => {
  const cubes = make();
  return (
    <>
      <Tiles x={TILES_X} y={TILES_Y} s={1.36} gap={12} tiles={tiles342()} />
      <Stage>
        <Cubes cubes={cubes} size={CB} />
      </Stage>
    </>
  );
};

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <Q />
    <PushIn frames={scene.frames} origin="540px 560px">
      <Fig0 />
    </PushIn>
  </>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  const cubes = make();
  // L2: rods' top cubes, then flats' corners, to the tray
  const tR = (j: number) => at(sc, 1, 0.14) + j * 9;
  RXS.forEach((_, j) => {
    const c = cubeOf(cubes, `R${j}`, 0, 9);
    c.z = 2;
    c.ev.push({ t: tR(j), x: SLX(3 + j), y: SLY, d: 20, paint: P_AMBER });
    for (let r = 0; r < 9; r++) cubeOf(cubes, `R${j}`, 0, r).ev.push({ t: tR(j) + 12, paint: P_GREEN, d: 10 });
  });
  const tF = (i: number) => at(sc, 1, 0.36) + i * 9;
  FXS.forEach((_, i) => {
    const c = cubeOf(cubes, `F${i}`, 9, 9);
    c.z = 2;
    c.ev.push({ t: tF(i), x: SLX(i), y: SLY, d: 20, paint: P_AMBER });
  });
  // 99 = 11 nines on F0 (fast), then F1, F2
  const s0 = at(sc, 1, 0.58);
  const step = 3;
  const strips: { cs: [number, number][]; rect: [number, number, number, number] }[] = [];
  for (let c = 0; c < 9; c++) strips.push({ cs: Array.from({ length: 9 }, (_, r) => [c, r] as [number, number]), rect: [FXS[0] + c * CB, FB - 9 * CB, CB, 9 * CB] });
  strips.push({ cs: Array.from({ length: 9 }, (_, r) => [9, r] as [number, number]), rect: [FXS[0] + 9 * CB, FB - 9 * CB, CB, 9 * CB] });
  strips.push({ cs: Array.from({ length: 9 }, (_, c) => [c, 9] as [number, number]), rect: [FXS[0], FB - 10 * CB, 9 * CB, CB] });
  strips.forEach((s, k) => s.cs.forEach(([c, r]) => cubeOf(cubes, 'F0', c, r).ev.push({ t: s0 + k * step, paint: P_GREEN, d: 8 })));
  const copy = s0 + 11 * step + 4;
  [1, 2].forEach((i) => cubes.filter((c) => c.id.startsWith(`F${i}-`) && c.id !== `F${i}-9-9`).forEach((c) => c.ev.push({ t: copy, paint: P_GREEN, d: 12 })));
  // L3: units to slots 7, 8
  const tU = (k: number) => at(sc, 2, 0.12) + k * 10;
  UXS.forEach((_, k) => {
    const c = cubeOf(cubes, `U${k}`, 0, 0);
    c.z = 2;
    c.ev.push({ t: tU(k), x: SLX(7 + k), y: SLY, d: 20, paint: P_AMBER });
  });
  // L4: nine extras snap into one green rod of 9
  const snap = at(sc, 3, 0.1);
  const ids = [...FXS.map((_, i) => `F${i}-9-9`), ...RXS.map((_, j) => `R${j}-0-9`), 'U0-0-0', 'U1-0-0'];
  ids.forEach((id, n) => cubes.find((q) => q.id === id)!.ev.push({ t: snap + n * 3, x: ROD_X, y: RB - (n + 1) * CB, d: 18, lift: 14, paint: P_GREEN }));
  const hit = at(sc, 3, 0.55);

  const glowT = [F(f, at(sc, 0, 0.22), 8), F(f, at(sc, 0, 0.5), 8), F(f, at(sc, 0, 0.8), 8)];
  const tilesG = [0, 1, 2].map((i) => Math.max(glowT[i] * (1 - F(f, at(sc, 1, 0.0), 8)), F(f, at(sc, 2, 0.4), 8)));
  const nStrips = strips.filter((_, k) => f >= s0 + k * step).length;
  const counter = f >= tU(1) + 14 ? 9 : f >= tU(0) + 14 ? 8 : f >= tF(2) + 14 ? 7 : f >= tR(3) + 14 ? 4 : 0;
  const gx = [SLX(1) + 12, (SLX(3) + SLX(6) + CB) / 2, (SLX(7) + SLX(8) + CB) / 2];
  const labO = (t: number) => F(f, t, 8) * (1 - F(f, snap - 2, 6));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[0, 2].map((j) => <Sfx key={`r${j}`} at={tR(j)} src={SFX.click} volume={0.25} />)}
      <Sfx at={tF(0)} src={SFX.whoosh} volume={0.2} />
      <Sfx at={snap} src={SFX.whoosh} volume={0.2} />
      <Chime at={hit + 10} />
      <Header />
      <Q o={1 - F(f, at(sc, 1, 0.0), 8)} />
      {row(f, 372, `${tAm('3 + 4 + 2')}`, at(sc, 2, 0.4), 88, snap)}
      {row(f, 372, `${tAm('3 + 4 + 2')} = ${tG('9')}`, snap + 4, 88, hit - 12)}
      {row(f, 372, `342 = ${tG('9')} \\times 38`, hit, 88)}
      <Tiles x={TILES_X} y={TILES_Y} s={1.36} gap={12} tiles={tiles342(tilesG)} />
      <div style={{ position: 'absolute', left: 770, top: 548, background: AMBER, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 44, fontWeight: 900, opacity: F(f, at(sc, 2, 0.8), 8) }}>数字和</div>
      <Stage>
        <rect x={500} y={960} width={420} height={270} rx={22} fill="none" stroke={AMBER} strokeWidth={3.5} strokeDasharray="14 10" opacity={F(f, tR(0) - 6, 8)} />
        <text x={520} y={992} fontSize={40} fontWeight={900} fill={AMBER} dominantBaseline="central" opacity={F(f, tR(0) - 6, 8)}>多出来的</text>
        <text x={900} y={992} fontSize={56} fontWeight={900} fill={AMBER} textAnchor="end" dominantBaseline="central" opacity={(counter > 0 ? 1 : 0) * (1 - F(f, snap - 2, 6))}>{counter}</text>
        <Cubes cubes={cubes} size={CB} />
        {strips.map((s, k) => (
          <rect key={k} x={s.rect[0] + 1} y={s.rect[1] + 1} width={s.rect[2] - 2} height={s.rect[3] - 2} rx={2} fill="none" stroke="#fff" strokeWidth={3.5} opacity={F(f, s0 + k * step + 3, 5) * (1 - F(f, snap, 10))} />
        ))}
        {[['3', gx[0], 0.25], ['4', gx[1], 0.5], ['2', gx[2], 0.8]].map(([t, x, a]) => (
          <text key={String(t)} x={Number(x)} y={1100} fontSize={56} fontWeight={900} fill={AMBER} textAnchor="middle" dominantBaseline="central" opacity={labO(at(sc, 2, Number(a)))}>
            {t}
          </text>
        ))}
        <g opacity={F(f, s0, 6) * (1 - F(f, snap - 2, 8))}>
          <rect x={FXS[0] + 120 - 110} y={FB + 12} width={220} height={52} rx={26} fill={GREEN} />
          <text x={FXS[0] + 120} y={FB + 38} fontSize={36} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{`${nStrips}个9`}</text>
        </g>
      </Stage>
    </>
  );
};

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 0, 0.9);
  const filled = f >= hit;
  const tiles: TileSpec[] = [
    { ch: '4' },
    { ch: '7' },
    filled ? { ch: '5', fill: 'rgba(33,196,93,0.3)', ring: C.green } : { ch: '?', kind: 'box', ring: AMBER },
    { ch: '2' },
  ];
  const chip = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 0, 0.97)} />
      <Header />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 372, display: 'flex', justifyContent: 'center', opacity: F(f, 2, 8) }}>
        <Tex tex={`\\div ${tVi('9')}`} size={96} />
      </div>
      <Tiles x={282} y={TILES_Y} s={1.36} gap={12} tiles={tiles} start={2} />
      {row(f, 640, `4 + 7 + 2 = ${tAm('13')}`, at(scene, 0, 0.3), 88)}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 770, display: 'flex', justifyContent: 'center', opacity: F(f, at(scene, 0, 0.5), 10) }}>
        <div style={{ background: VIOLET, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 40, fontWeight: 900 }}>下一个9的倍数</div>
      </div>
      {row(f, 855, `18 - 13 = ${filled ? tG('5') : '{\\color{transparent}5}'}`, at(scene, 0, 0.58), 88)}
      {chip > 0 && (
        <div style={{ position: 'absolute', left: 540 - 90, top: 1010, width: 180, height: 180, borderRadius: '50%', background: C.green, color: '#fff', fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${chip})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>5</div>
      )}
      <Confetti x={540} y={1050} start={hit + 4} seed={3} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fade = 1 - F(f, scene.frames - 20, 10);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Q />
      <Fig0 />
      <div style={{ opacity: fade }}>
        <CtaPill start={at(scene, 0)} y={1470} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void VIOLET;
