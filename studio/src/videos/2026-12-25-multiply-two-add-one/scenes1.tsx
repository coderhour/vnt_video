import { useCurrentFrame } from 'remotion';
import { ease, mulberry32, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Arc, Card, Chip, Choices, Lbl, QCard, Strip, Svg, TexAt, TICK, Tile, tc, type Geo, type TileSpec } from './parts';

const L = at;

// ============================================================ intro
const INTRO_W = [100, 100, 100, 100, 130, 170, 220, 330, 520, 600];
const INTRO_V = ['1', '2', '3', '7', '22', '155', '3411', '528706', '…', ''];
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Geo = { x: 0, y: 330, w: 100, gap: 16 };
  let x = 50;
  const xs = INTRO_W.map((w) => { const r = x; x += w + 16; return r; });
  const l0 = L(scene, 0, 0.05), l1 = L(scene, 1, 0);
  const rnd = mulberry32(7);
  const bars = range(60).map((i) => ({ x: 60 + i * 30, w: 10 + Math.floor(rnd() * 14), h: 12 + Math.floor(rnd() * 22) }));
  return (
    <>
      {INTRO_W.map((w, i) => <Tile key={i} g={g} i={xs[i]} t={{ v: INTRO_V[i], w, show: 4 + i * 4, k: 'num' }} />)}
      <Lbl x={760} y={470} w={400} size={56} color={C.violet} align="center" start={l0}>spot 30 ↓</Lbl>
      <Svg>
        <g opacity={ease(f, l0, 14)} transform={`translate(0 ${(1 - ease(f, l0, 14)) * -40})`}>
          <rect x={50} y={550} width={1820} height={110} rx={26} fill="#fff" stroke={C.violet} strokeWidth={6} />
          <g filter="url(#blur6)">
            {bars.map((b, i) => <rect key={i} x={b.x} y={580 + (i % 2) * 24} width={b.w} height={b.h} rx={5} fill={C.ink} opacity={0.55} />)}
          </g>
        </g>
        <defs><filter id="blur6"><feGaussianBlur stdDeviation={5} /></filter></defs>
        <path d={`M50 262 L50 280 L${xs[9] + 700} 280 L${xs[9] + 700} 262`} fill="none" stroke={C.green} strokeWidth={7} strokeLinecap="round" opacity={ease(f, l1, 12)} />
      </Svg>
      <Lbl x={960} y={690} w={1200} size={72} color={C.red} align="center" start={l0 + 20}>over 200,000 digits</Lbl>
      <Lbl x={960} y={196} w={1200} size={64} color={C.green} align="center" start={l1}>2,026 numbers</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const marks = [L(scene, 0, 0.25), L(scene, 0, 0.45), L(scene, 0, 0.7), L(scene, 1, 0.45)];
  return (
    <>
      <QCard x={180} y={150} w={1560} size={60} marks={marks} />
      <Choices x={300} y={650} show={0} size={56} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const g: Geo = { x: 130, y: 320, w: 220, gap: 25 };
  const s = (i: number) => i + 1;
  const a = [L(scene, 0, 0.05), L(scene, 0, 0.2), L(scene, 0, 0.5), L(scene, 0, 0.88)];
  const tiles: TileSpec[] = [
    { v: '1', show: 0, spot: s(0) },
    { v: '2', show: 0, fill: a[1], spot: s(1) },
    { v: '3', show: 0, fill: a[2], spot: s(2) },
    { v: '7', show: 0, fill: a[3], hit: L(scene, 1, 0.1), spot: s(3) },
    { v: '22', show: 0, fill: L(scene, 2, 0.35), spot: s(4) },
    { v: '155', show: 0, fill: L(scene, 2, 0.55), spot: s(5) },
    { v: '3411', show: 0, fill: L(scene, 2, 0.8), spot: s(6) },
  ];
  const rows: [string, number, number][] = [
    ['1 \\times 2 + 1 = 3', a[2] - 6, a[3] - 6],
    ['2 \\times 3 + 1 = 7', a[3] - 6, L(scene, 1, 0)],
    ['3 \\times 7 + 1 = 22', L(scene, 2, 0.28), L(scene, 2, 0.5)],
    ['7 \\times 22 + 1 = 155', L(scene, 2, 0.5), L(scene, 2, 0.75)],
    ['22 \\times 155 + 1 = 3411', L(scene, 2, 0.75), L(scene, 3, 0)],
  ];
  const arcs: [number, number, number, number, number][] = [[0, 1, 2, rows[0][1], rows[0][2]], [1, 2, 3, rows[1][1], rows[1][2]], [2, 3, 4, rows[2][1], rows[2][2]], [3, 4, 5, rows[3][1], rows[3][2]], [4, 5, 6, rows[4][1], rows[4][2]]];
  const ex: [number, number][] = [[731, 883], [731, 883], [710, 862], [666, 840], [623, 839]];
  return (
    <>
      <Strip g={g} tiles={tiles} />
      <Svg>
        {arcs.map(([i, j, k, st, en]) => (
          <g key={k}>
            <Arc x1={tc(g, i)} y1={g.y + 120} x2={ex[k - 2][0]} y2={562} start={st} end={en} bulge={0} w={5} color={C.violet} />
            <Arc x1={tc(g, j)} y1={g.y + 120} x2={ex[k - 2][1]} y2={562} start={st + 4} end={en} bulge={0} w={5} color={C.violet} />
          </g>
        ))}
      </Svg>
      {rows.map(([tex, st, en], i) => <TexAt key={i} x={960} y={575} w={1200} size={72} start={st} end={en} tex={tex} />)}
      <Chip x={tc(g, 3) - 120} y={200} start={L(scene, 1, 0.3)} color={C.green} size={44} solid>7 = 7 × 1</Chip>
      <Chip x={760} y={660} start={L(scene, 3, 0.45)} color={C.violet} size={64} solid>÷ 7 ?</Chip>
      <Chip x={1060} y={660} start={L(scene, 3, 0.6)} color={C.green} size={64}>yes</Chip>
      <Chip x={1260} y={660} start={L(scene, 3, 0.7)} color={C.red} size={64}>no</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1060} size={42} helper={false} />
    <Choices x={60} y={640} show={0} size={40} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-idea
const OX = 330, OY = 270, U = 54;
const px = (u: number) => OX + u * U;
const py = (u: number) => OY + u * U;
export const SolIdea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = (i: number) => ease(f, L(scene, 3, i), 12);
  const l3 = [0.12, 0.42, 0.7].map((t) => L(scene, 3, t));
  const l4 = L(scene, 4, 0.3);
  const vcut = px(7), hcut = py(7);
  return (
    <>
      <Svg>
        <g opacity={ease(f, L(scene, 2, 0.05), 12)}>
          <rect x={OX} y={OY} width={10 * U} height={9 * U} fill="#fff" stroke={C.ink} strokeWidth={5} />
          {range(9).map((i) => <line key={'v' + i} x1={px(i + 1)} y1={OY} x2={px(i + 1)} y2={OY + 9 * U} stroke={C.line} strokeWidth={2} />)}
          {range(8).map((i) => <line key={'h' + i} x1={OX} y1={py(i + 1)} x2={OX + 10 * U} y2={py(i + 1)} stroke={C.line} strokeWidth={2} />)}
          <rect x={OX} y={OY} width={7 * U} height={7 * U} fill={C.violet} opacity={sh(0.12) * 0.28} />
          <rect x={vcut} y={OY} width={3 * U} height={7 * U} fill={C.violet} opacity={sh(0.42) * 0.28} />
          <rect x={OX} y={hcut} width={7 * U} height={2 * U} fill={C.violet} opacity={sh(0.7) * 0.28} />
          <rect x={vcut} y={hcut} width={3 * U} height={2 * U} fill={C.amber} opacity={ease(f, l4, 12) * 0.5} />
          <line x1={vcut} y1={OY} x2={vcut} y2={OY + 9 * U} stroke={C.ink} strokeWidth={6} />
          <line x1={OX} y1={hcut} x2={OX + 10 * U} y2={hcut} stroke={C.ink} strokeWidth={6} />
          <path d={`M${OX} ${OY - 22} L${vcut} ${OY - 22}`} stroke={C.violet} strokeWidth={8} strokeLinecap="round" />
          <path d={`M${vcut} ${OY - 22} L${OX + 10 * U} ${OY - 22}`} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
          <path d={`M${OX - 22} ${OY} L${OX - 22} ${hcut}`} stroke={C.violet} strokeWidth={8} strokeLinecap="round" />
          <path d={`M${OX - 22} ${hcut} L${OX - 22} ${OY + 9 * U}`} stroke={C.amber} strokeWidth={8} strokeLinecap="round" />
        </g>
      </Svg>
      <Lbl x={(OX + OX + 7 * U) / 2 - 20} y={OY - 82} w={40} align="center" size={48} color={C.violet} start={L(scene, 2, 0.1)}>7</Lbl>
      <Lbl x={(vcut + OX + 10 * U) / 2 - 20} y={OY - 82} w={40} align="center" size={48} color={C.amber} start={L(scene, 2, 0.1)}>3</Lbl>
      <Lbl x={OX - 76} y={(OY + hcut) / 2 - 28} w={40} align="center" size={48} color={C.violet} start={L(scene, 2, 0.45)}>7</Lbl>
      <Lbl x={OX - 76} y={(hcut + OY + 9 * U) / 2 - 28} w={40} align="center" size={48} color={C.amber} start={L(scene, 2, 0.45)}>2</Lbl>
      <Lbl x={OX + 5 * U} y={OY - 150} w={560} align="center" size={48} start={L(scene, 2, 0.1)}>10 = 7 + 3</Lbl>
      <Lbl x={OX - 250} y={(OY + OY + 9 * U) / 2 - 62} w={140} align="center" size={44} start={L(scene, 2, 0.45)}>9 =</Lbl>
      <Lbl x={OX - 250} y={(OY + OY + 9 * U) / 2} w={140} align="center" size={44} start={L(scene, 2, 0.45)}>7 + 2</Lbl>
      <TexAt x={px(3.5)} y={py(3.5) - 34} w={360} size={52} color={C.violet} start={l3[0]} tex={'7 \\times 7 = 49'} />
      <TexAt x={px(8.5)} y={py(1.5) - 40} w={150} size={44} color={C.violet} start={l3[1]} tex={'3 \\times 7'} />
      <TexAt x={px(8.5)} y={py(1.5) + 18} w={150} size={44} color={C.violet} start={l3[1]} tex={'= 21'} />
      <TexAt x={px(3.5)} y={py(8) - 36} w={360} size={48} color={C.violet} start={l3[2]} tex={'7 \\times 2 = 14'} />
      <TexAt x={px(8.5)} y={py(8) - 34} w={150} size={44} color={'#9a6200'} start={l4} tex={'3 \\times 2'} />
      <Card x={1010} y={150} w={850} size={50} start={L(scene, 0, 0.1)} end={L(scene, 2, 0)} border={C.violet}>divisible by 7 = remainder 0 when divided by 7</Card>
      <Card x={1010} y={350} w={850} size={50} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)}>small remainders instead of huge numbers?</Card>
      <Chip x={1010} y={150} start={l3[2] + 20} color={C.violet} size={50}>each divisible by 7</Chip>
      <TexAt x={1010} y={230} w={860} align="left" size={64} start={L(scene, 2, 0.75)} tex={'10 \\times 9 = 90 = 84 + 6'} />
      <TexAt x={1010} y={330} w={860} align="left" size={56} color={'#9a6200'} start={l4 + 14} tex={'3 \\times 2 = 6'} />
      <Chip x={1010} y={420} start={l4 + 24} color={C.amber} size={52} solid>remainder 6</Chip>
      <Card x={1010} y={520} w={870} size={40} start={L(scene, 5, 0.15)} border={C.violet}>1. multiply the two remainders, add 1</Card>
      <Card x={1010} y={690} w={870} size={40} start={L(scene, 6, 0.15)} border={C.violet}>2. seven or more? take the remainder again</Card>
    </>
  );
};
