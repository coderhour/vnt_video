import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Card, Choices, GREY, Lbl, NEVER, Pill, QCard, RIGHT, Route, ROUTE, routePos, Robot, Street, Svg, TexAt, TICK, TileBox, UP, px, py, win, Mk } from './parts';

const L = at;
export const chipX = (i: number) => 989 + 90 * i;
const LEN = (i: number) => 2 * i + 1;
const NEUTRAL = '#7d8aa8';
/** Ten length chips on the right panel (y 200). col(i) gives the colour, op(i) the opacity. */
export const Chips: React.FC<{ col: (i: number) => string; op?: (i: number) => number }> = ({ col, op }) => (
  <Svg>
    {range(10).map((i) => <TileBox key={i} x={chipX(i)} y={239} t={{ n: LEN(i), col: col(i), op: op ? op(i) : 1 }} />)}
  </Svg>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const p = interpolate(f, [8, L(scene, 0, 0.97)], [0, 6], clamp);
  const [rx, ry] = routePos(ROUTE, p);
  const pulse = 1 + 0.12 * Math.abs(Math.sin((f - l1) / 7)) * ease(f, l1, 6);
  const ar = ease(f, l1, 10);
  return (
    <>
      <Svg>
        <Street />
        <Route p={p} />
        <Robot x={px(rx)} y={py(ry)} />
        {ar > 0 && (
          <g opacity={ar} strokeWidth={9} strokeLinecap="round" fill="none">
            <path d={`M ${px(rx) + 30} ${py(ry) - 6} h 50 m -16 -16 l 16 16 l -16 16`} stroke={RIGHT} />
            <path d={`M ${px(rx) - 6} ${py(ry) - 60} v -50 m -16 16 l 16 -16 l 16 16`} stroke={UP} />
          </g>
        )}
        {ar > 0 && <text x={px(40)} y={py(60)} textAnchor="middle" dominantBaseline="central" fontSize={110} fontWeight={900} fill={C.red} transform={`translate(0 0) scale(${pulse})`} style={{ transformOrigin: `${px(40)}px ${py(60)}px` }}>?</text>}
      </Svg>
      <Lbl x={950} y={300} size={64} start={L(scene, 0, 0.1)} w={900}>10 moves, each longer</Lbl>
      <Lbl x={950} y={400} size={64} start={l1} color={C.violet} w={900}>right or up. Where to stop?</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Street />
    </Svg>
    <Ring0 scene={scene} />
    <QCard x={900} y={100} w={960} goalT={L(scene, 3, 0.1)} />
    <Pill x={900} y={600} color={C.violet} start={L(scene, 1, 0.45)} end={L(scene, 2, 0)}>10 moves</Pill>
    <Pill x={900} y={600} color={C.violet} start={L(scene, 2, 0.1)} end={L(scene, 2, 0.5)}>2k − 1 units</Pill>
    <Pill x={900} y={600} color={C.violet} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)}>either right or up</Pill>
    <Choices x={900} y={720} show={L(scene, 3, 0.6)} />
  </>
);
const Ring0: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const f = useCurrentFrame();
  const o = win(f, L(scene, 1, 0.1), L(scene, 2, 0));
  return (
    <Svg>
      <g opacity={o}><circle cx={180} cy={820} r={30} fill="none" stroke={C.amber} strokeWidth={8} /></g>
    </Svg>
  );
};

// ============================================================ asked
const Mini: React.FC<{ x0: number; pts: [number, number][]; p: number; tag?: boolean }> = ({ x0, pts, p }) => {
  const X = (x: number) => x0 + 36 * x;
  const Y = (y: number) => 640 - 36 * y;
  return (
    <g>
      <rect x={x0} y={Y(8)} width={288} height={288} fill="#fff" stroke={C.line} strokeWidth={3} />
      <Route pts={pts} p={p} w={9} X={X} Y={Y} />
      <circle cx={X(8)} cy={Y(8)} r={13} fill={p >= 4 ? C.blue : 'none'} />
    </g>
  );
};
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = ['k=1\\;\\to\\;1', 'k=2\\;\\to\\;3', 'k=3\\;\\to\\;5', '\\vdots', 'k=10\\;\\to\\;19'];
  const a = L(scene, 0, 0.05);
  const pr = interpolate(f, [L(scene, 1, 0.1), L(scene, 1, 0.5)], [0, 4], clamp);
  return (
    <>
      {rows.map((t, i) => <TexAt key={i} x={100} y={110 + 90 * i + (i === 4 ? 30 : 0)} start={a + i * 18} tex={t} size={56} color={i === 3 ? C.muted : C.ink} w={600} />)}
      <Chips col={() => NEUTRAL} op={(i) => ease(f, a + 10 + i * 10, 10)} />
      <Svg>
        <g opacity={ease(f, L(scene, 1, 0), 12)}>
          <Mini x0={960} pts={[[0, 0], [1, 0], [1, 3], [1, 8], [8, 8]]} p={pr} />
          <Mini x0={1380} pts={[[0, 0], [0, 1], [3, 1], [8, 1], [8, 8]]} p={pr} />
        </g>
      </Svg>
      <Lbl x={1100} y={680} size={48} start={L(scene, 1, 0.55)} color={C.blue} w={800}>2 routes, 1 end point</Lbl>
      <Pill x={100} y={650} color={C.violet} start={L(scene, 1, 0.7)}>count points, not routes</Pill>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={100} w={1250} size={42} />
    <Choices x={100} y={600} show={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-total
export const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [L(scene, 0, 0.05), L(scene, 0, 0.8)], [0, 10], clamp);
  const [rx, ry] = routePos(ROUTE, p);
  const l2 = L(scene, 2, 0);
  const l3 = L(scene, 3, 0);
  const pairs = [[0, 9], [1, 8], [2, 7], [3, 6], [4, 5]];
  return (
    <>
      <Svg>
        <Street />
        <line x1={px(0)} y1={py(100)} x2={px(100)} y2={py(0)} stroke={GREY} strokeWidth={4} strokeDasharray="14 10" opacity={ease(f, l3, 14) * 0.6} />
        <Route p={p} />
        <g opacity={1 - ease(f, l3 + 20, 12)}><Robot x={px(rx)} y={py(ry)} /></g>
        <g opacity={ease(f, l3 + 20, 12)}>
          <line x1={px(45)} y1={py(55)} x2={px(45)} y2={820} stroke={RIGHT} strokeWidth={5} strokeDasharray="8 8" />
          <circle cx={px(45)} cy={py(55)} r={15} fill={C.blue} />
          <text x={px(45) + 8} y={800} fontSize={48} fontWeight={900} fill={RIGHT}>45</text>
        </g>
      </Svg>
      <Chips col={(i) => (p > i + 0.9 ? (i % 2 === 0 ? RIGHT : UP) : NEUTRAL)} />
      <Svg>
        {pairs.map(([a, b], k) => {
          const d = 50 + 62 * (4 - k);
          const o = win(f, L(scene, 2, 0.15 + 0.12 * k), l3);
          const xa = chipX(a);
          const xb = chipX(b);
          return (
            <g key={k} opacity={o}>
              <path d={`M ${xa} 282 C ${xa} ${282 + d * 1.3}, ${xb} ${282 + d * 1.3}, ${xb} 282`} fill="none" stroke={C.violet} strokeWidth={6} />
              <rect x={(xa + xb) / 2 - 38} y={282 + d - 30} width={76} height={60} rx={16} fill="#fff" />
              <text x={(xa + xb) / 2} y={282 + d + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={C.violet}>20</text>
            </g>
          );
        })}
      </Svg>
      <TexAt x={950} y={330} start={L(scene, 0, 0.55)} end={l2} tex={'1+5+9+13+17=45'} size={52} color={RIGHT} w={900} />
      <TexAt x={950} y={410} start={L(scene, 0, 0.8)} end={l2} tex={'3+7+11+15+19=55'} size={52} color={UP} w={900} />
      <TexAt x={950} y={500} start={L(scene, 1, 0.05)} end={l2} tex={'45+55=100'} size={64} w={600} />
      <Lbl x={1450} y={510} size={56} start={L(scene, 1, 0.55)} end={l2} color={C.violet} w={400}>always?</Lbl>
      <TexAt x={1100} y={660} start={L(scene, 2, 0.85)} end={l3} tex={'5\\times 20=100'} size={64} w={600} />
      <TexAt x={950} y={340} start={l3 + 6} tex={'\\text{up}=100-\\text{right}'} size={64} w={800} />
      <Card x={950} y={470} w={880} start={L(scene, 4, 0.05)} border={C.violet} size={44}>Which totals can we make from 1, 3, 5, …, 19?<br /><span style={{ color: C.muted, fontSize: 40 }}>each length used at most once</span></Card>
    </>
  );
};
void NEVER; void Mk;
