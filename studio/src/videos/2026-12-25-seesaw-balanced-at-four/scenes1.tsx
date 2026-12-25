import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Pill } from '../../lib/ui';
import { Card, Chip, ChoiceRow, Lbl, Mk, QCard, Svg, TexAt, TICK, keys, win } from './base';
import { AMB, Arc, GRN, PUR, Seesaw, StepsNote, TileMk, mkCfg, rot, tileCenter, type TileSpec } from './seesaw';

const L = at;
const BIG = mkCfg(false);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const tilt = keys(f, [[0, 0], [L(scene, 0, 0.75), 0], [L(scene, 0, 0.9), -6], [l1 + 14, -6], [l1 + 34, 3]]);
  const tray = range(12).map((i) => i + 1);
  const dropped: Record<number, number> = { 1: L(scene, 0, 0.15), 2: L(scene, 0, 0.35), 3: L(scene, 0, 0.55), 11: l1 + 4 };
  const tiles: TileSpec[] = [1, 2, 3, 11].map((n) => ({ n, at: dropped[n], from: [BIG.X(n), 250], border: n === 11 ? C.red : undefined }));
  return (
    <>
      <Svg>
        {tray.map((n) => <rect key={n} x={BIG.X(n) - 48} y={202} width={96} height={96} rx={16} fill="#fff" stroke={C.line} strokeWidth={4} />)}
        {tray.map((n) => <text key={`t${n}`} x={BIG.X(n)} y={250 + 20} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.muted} opacity={n in dropped && f >= dropped[n] ? 0.15 : 1}>{n}</text>)}
        <Seesaw cfg={BIG} tilt={tilt} tiles={tiles} />
      </Svg>
      <Pill x={700} y={110} color={GRN}>average = 4</Pill>
      <TileMk cfg={BIG} tilt={tilt} n={11} ok={false} start={l1 + 36} />
      <TexAt x={900} y={770} w={1200} size={64} start={l1 + 40} tex={'(1+2+3+11)\\div 4=4.25'} />
      <Chip x={1400} y={772} color={C.red} solid start={l1 + 56}>too big</Chip>
    </>
  );
};

// ============================================================ question + try1 (same card)
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={260} y={130} w={1400} marks={{ set: L(scene, 1, 0.45), ne: L(scene, 2, 0.2), avg: L(scene, 2, 0.6), num: L(scene, 2, 0.8) }} />
    <ChoiceRow x={340} y={520} show={L(scene, 3, 0)} light={(i) => L(scene, 3, 0.1 + 0.17 * i)} />
  </>
);

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={140} w={1200} size={48} />
    <ChoiceRow x={100} y={560} size={44} />
    <Countdown scene={scene} seconds={5} x={1590} y={540} tick={TICK} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (n: number) => 300 + 110 * (n - 1);
  const lift = (n: number) => ease(f, L(scene, 0, 0.2 + 0.1 * [1, 2, 9].indexOf(n)), 14);
  const picked = [1, 2, 9];
  const l1 = L(scene, 1, 0);
  const loopO = 1 - ease(f, l1 - 6, 8);
  const ne = L(scene, 0, 0.55);
  return (
    <>
      <Svg>
        {range(12).map((i) => {
          const n = i + 1, p = picked.includes(n) ? lift(n) : 0;
          const tx = 400 + 150 * picked.indexOf(n), cx = X(n) + (tx - X(n)) * p, cy = 270 + 210 * p;
          return (
            <g key={n}>
              <rect x={cx - 42} y={cy - 42} width={84} height={84} rx={14} fill={p > 0.5 ? PUR : '#fff'} stroke={p > 0.5 ? PUR : C.line} strokeWidth={4} />
              <text x={cx} y={cy + 19} textAnchor="middle" fontSize={52} fontWeight={900} fill={p > 0.5 ? '#fff' : C.muted}>{n}</text>
            </g>
          );
        })}
        <rect x={290} y={400} width={560} height={160} rx={40} fill="none" stroke={PUR} strokeWidth={6} strokeDasharray="14 12" opacity={ease(f, L(scene, 0, 0.2), 10)} />
        <rect x={1100} y={400} width={420} height={160} rx={40} fill="none" stroke={C.red} strokeWidth={6} strokeDasharray="14 12" opacity={ease(f, ne, 10) * loopO} />
      </Svg>
      <Lbl x={300} y={575} w={500} size={44} color={PUR} start={L(scene, 0, 0.3)} end={l1}>subset</Lbl>
      <Lbl x={1310} y={440} w={400} align="center" size={44} color={C.red} start={ne + 6} end={l1 - 6}>no numbers</Lbl>
      <div style={{ opacity: loopO }}><Mk x={1280} y={505} ok={false} start={ne + 10} size={64} /></div>
      <Chip x={1100} y={600} color={C.red} solid start={ne + 16} end={l1 - 6}>empty: not allowed</Chip>
      <Chip x={480} y={566} color={GRN} solid start={L(scene, 0, 0.3)} end={l1}>nonempty</Chip>
      <TexAt x={960} y={620} w={1200} size={72} start={L(scene, 1, 0.1)} tex={'1+2+9=12'} />
      <TexAt x={960} y={730} w={1200} size={72} start={L(scene, 1, 0.5)} tex={'12\\div 3=4'} />
      <Mk x={1320} y={738} ok start={L(scene, 1, 0.7)} size={64} />
    </>
  );
};

// ============================================================ sol1-balance
export const SolBalance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  const t1 = L(scene, 1, 0.1), t2 = L(scene, 1, 0.4), t9 = L(scene, 1, 0.7);
  const swap = L(scene, 5, 0.12);
  const tilt = keys(f, [[swap, 0], [swap + 25, -3]]);
  const tiles: TileSpec[] = [
    { n: 1, at: t1 }, { n: 2, at: t2 },
    { n: 9, at: t9, end: swap },
    { n: 8, at: swap + 8 },
  ];
  const sumsO = win(f, l2, l3), eqO = win(f, l3, l4), canO = win(f, l4, l5);
  const r = (o: number, y: number, tex: string, size = 60, x = 960) => <TexAt x={x} y={y} w={1500} size={size} start={0} tex={tex} />;
  void r;
  return (
    <>
      <Svg>
        <Seesaw cfg={BIG} tilt={tilt} tiles={tiles} glow={0} glowEnd={t1} peg={f >= t1 && f < l2 + 30}>{null}</Seesaw>
        <Arc cfg={BIG} n={1} label="3" start={t1 + 8} end={l3} color={PUR} tilt={tilt} />
        <Arc cfg={BIG} n={2} label="2" start={t2 + 8} end={l3} color={PUR} />
        <Arc cfg={BIG} n={9} label="5" start={t9 + 8} end={l3} color={AMB} />
        <Arc cfg={BIG} n={8} label="4" start={swap + 20} end={NEVER_} color={AMB} tilt={tilt} />
      </Svg>
      <Chip x={1380} y={130} color={GRN} solid start={l2 + 20} end={l3}>balanced</Chip>
      <TexAt x={560} y={110} w={560} size={72} color={PUR} start={L(scene, 2, 0.15)} end={l3} tex={'3+2=5'} />
      <TexAt x={960} y={110} w={80} size={72} start={L(scene, 2, 0.3)} end={l3} tex={'='} />
      <TexAt x={1180} y={110} w={200} size={72} color={AMB} start={L(scene, 2, 0.5)} end={l3} tex={'5'} />
      {/* L3: three small rows */}
      <TexAt x={360} y={130} w={500} size={60} start={L(scene, 3, 0.1)} end={l4} tex={'1=4-3'} />
      <TexAt x={960} y={130} w={500} size={60} start={L(scene, 3, 0.4)} end={l4} tex={'2=4-2'} />
      <TexAt x={1560} y={130} w={500} size={60} start={L(scene, 3, 0.7)} end={l4} tex={'9=4+5'} />
      {/* L4 */}
      <TexAt x={960} y={110} w={1600} size={64} start={l4 + 4} end={l5} tex={'1+2+9=4+4+4\\ \\cancel{-3}\\ \\cancel{-2}\\ \\cancel{+5}'} />
      <TexAt x={960} y={215} w={1000} size={64} start={L(scene, 4, 0.55)} end={l5} tex={'4+4+4=12'} />
      <Chip x={730} y={320} color={GRN} solid start={L(scene, 4, 0.8)} end={l5}>average = 4</Chip>
      {/* L5 */}
      <TexAt x={960} y={105} w={1500} size={64} start={L(scene, 5, 0.25)} tex={'\\textcolor{#7b61ff}{3+2=5\\text{ below}},\\ \\textcolor{#f5a524}{4\\text{ above}}'} />
      <TexAt x={960} y={215} w={1000} size={64} start={L(scene, 5, 0.5)} tex={'1+2+8=11'} />
      <Chip x={1260} y={205} color={C.red} solid start={L(scene, 5, 0.7)}>average not 4</Chip>
      <StepsNote start={t1 + 8} end={l3} />
      {void (sumsO + eqO + canO)}
    </>
  );
};
const NEVER_ = 1e9;

// ============================================================ sol1-low
export const SolLow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const tilt = keys(f, [[l1 + 20, 0], [l1 + 45, -6]]);
  const lo = [1, 2, 3];
  const tiles: TileSpec[] = [
    ...range(12).map((i) => i + 1).filter((n) => ![1, 2, 3, 4, 11, 12].includes(n)).map((n): TileSpec => ({ n, at: 0, mode: 'ghost' })),
    ...lo.map((n): TileSpec => ({ n, at: L(scene, 0, 0.2 + 0.15 * n), mode: 'light' })),
    { n: 4, at: 0, mode: 'ghost', end: l3 },
    { n: 11, at: 0, mode: 'ghost', grey: L(scene, 2, 0.45) }, { n: 12, at: 0, mode: 'ghost', grey: L(scene, 2, 0.45) },
  ];
  const on = lo.map((n): TileSpec => ({ n, at: l1 + 4 + 8 * n, mode: 'solid' }));
  const tl = [...tiles, ...on];
  const sl = ease(f, l3 + 10, 26), fo = ease(f, l3, 8);
  const wx = 660 + sl * 1020, wy = 508 - sl * 288;
  const e11 = L(scene, 2, 0.05), e12 = L(scene, 2, 0.55);
  return (
    <>
      <Svg>
        <Seesaw cfg={BIG} tilt={tilt} tiles={tl} />
        <Arc cfg={BIG} n={1} label="3" start={l1 + 20} end={l2} color={PUR} tilt={-6} />
        <Arc cfg={BIG} n={2} label="2" start={l1 + 34} end={l2} color={PUR} tilt={-6} />
        <Arc cfg={BIG} n={3} label="1" start={l1 + 48} end={l2} color={PUR} tilt={-6} />
        <Arc cfg={BIG} n={11} label="7" start={e11} end={e12} color={AMB} tilt={-6} />
        <Arc cfg={BIG} n={12} label="8" start={e12} end={l3} color={AMB} tilt={-6} />
        <g opacity={fo}>
          <rect x={wx - 48} y={wy - 48} width={96} height={96} rx={16} fill={GRN} />
          <text x={wx} y={wy + 20} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff">4</text>
        </g>
        <rect x={1632} y={172} width={96} height={96} rx={16} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="10 8" opacity={sl} />
        <g opacity={win(f, L(scene, 0, 0.55), l1)}>
          <path d={`M ${BIG.X(1) - 52} 440 v -22 H ${BIG.X(3) + 52} v 22`} fill="none" stroke={PUR} strokeWidth={6} />
        </g>
      </Svg>
      <Lbl x={(BIG.X(1) + BIG.X(3)) / 2} y={360} w={400} align="center" size={44} color={PUR} start={L(scene, 0, 0.55)} end={l1}>short side</Lbl>
      <TexAt x={430} y={105} w={560} size={64} start={l1 + 60} end={l3} tex={'3+2+1=6'} />
      <Lbl x={430} y={195} w={560} align="center" size={44} color={PUR} start={L(scene, 1, 0.7)} end={l3}>most possible</Lbl>
      <TexAt x={1450} y={105} w={420} size={64} color={C.red} start={e11 + 30} end={e12} tex={'7>6'} />
      <TexAt x={1450} y={105} w={420} size={64} color={C.red} start={e12 + 30} end={l3} tex={'8>6'} />
      <TileMk cfg={BIG} tilt={tilt} n={11} ok={false} start={e11 + 40} />
      <TileMk cfg={BIG} tilt={tilt} n={12} ok={false} start={e12 + 40} />
      <StepsNote start={l1 + 20} end={l3} />
      <Lbl x={1680} y={278} w={300} align="center" size={44} color={C.muted} start={l3 + 30}>waiting</Lbl>
    </>
  );
};
