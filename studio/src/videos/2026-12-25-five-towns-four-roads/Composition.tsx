import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { Card, Chip, ChoiceRow, CHIME, comps, Icon, Lbl, Net, nodePos, PENT, QCard, SLUG, SQ, Svg, TexAt, TICK, tf, WASTE, win, type R } from './parts';

export { SLUG };

const L = at;
const SZ = 60;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const x = ease(f, L(scene, 0, 0.85), 10);
  return (
    <>
      <Svg>
        <Net pos={PENT} roads={[]} />
        <g stroke={C.red} strokeWidth={22} strokeLinecap="round">
          {x > 0 && <line x1={1140} y1={230} x2={1140 + 280 * x} y2={230 + 240 * x} />}
          {f > L(scene, 0, 0.85) + 6 && <line x1={1420} y1={230} x2={1420 - 280 * ease(f, L(scene, 0, 0.85) + 6, 10)} y2={230 + 240 * ease(f, L(scene, 0, 0.85) + 6, 10)} />}
        </g>
        {[0, 1, 2, 3].map((i) => {
          const p = ease(f, l1 + i * 6, 30);
          const fx = 1100 + (i % 2) * 230, fy = 560 + Math.floor(i / 2) * 70;
          return <rect key={i} x={fx + (1 - p) * 700} y={fy} width={170} height={28} rx={14} fill={C.primary} opacity={p} transform={`rotate(${(1 - p) * 14} ${fx} ${fy})`} />;
        })}
      </Svg>
      <Lbl x={1100} y={190} w={400} size={230} weight={900} start={L(scene, 0, 0.45)}>65</Lbl>
      <Lbl x={1040} y={700} w={820} size={60} color={C.violet} start={l1 + 20}>One shape is hiding</Lbl>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Svg><Net pos={tf(PENT, 0.62, -20, 60)} roads={[]} r={30} fs={38} /></Svg>
    <QCard x={600} y={110} w={1260} size={46} marks={[L(scene, 0, 0.3), L(scene, 0, 0.7), L(scene, 1, 0.3), L(scene, 2, 0.2)]} />
    <ChoiceRow x={600} y={500} size={54} start={0} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m1 = tf(PENT, 0.72, -130, 100), m2 = tf(PENT, 0.72, 470, 100);
  const a = L(scene, 1, 0), b = L(scene, 2, 0), half = L(scene, 2, 0.52);
  const rds = (ab: string[], s: number, e?: number): R[] => ab.map((x, i) => ({ ab: x, s: s + i * 8, e }));
  const k = interpolate(f, [L(scene, 2, 0.1), L(scene, 2, 0.28), L(scene, 2, 0.46)], [0, 1, 2], clamp);
  const [A, B, Cc] = [PENT.A, PENT.B, PENT.C];
  const car: [number, number] = k < 1 ? [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k] : [B[0] + (Cc[0] - B[0]) * (k - 1), B[1] + (Cc[1] - B[1]) * (k - 1)];
  return (
    <>
      <Svg>
        <g opacity={win(f, 0, a) + win(f, b)}>
          <Net pos={PENT} roads={[...rds(['AB', 'BC', 'CD', 'DE'], b + 6, half), { ab: 'AC', s: half + 6, color: C.primary }, { ab: 'BD', s: half + 14, color: C.primary }]} />
          <g opacity={win(f, L(scene, 2, 0.1), half)} transform={`translate(${car[0] - 32} ${car[1] - 52})`}>
            <rect y={14} width={64} height={26} rx={9} fill={C.violet} />
            <rect x={14} width={36} height={22} rx={8} fill={C.violet} />
            <circle cx={16} cy={42} r={8} fill="#333" /><circle cx={48} cy={42} r={8} fill="#333" />
          </g>
        </g>
        <g opacity={win(f, a, b)}>
          <Net pos={m1} roads={rds(['AB', 'BC', 'CD', 'DE'], a + 20)} r={32} fs={40} />
          <Net pos={m2} roads={rds(['AB', 'BC', 'CD', 'AE'], a + 40)} r={32} fs={40} />
        </g>
      </Svg>
      <Lbl x={110} y={720} w={1200} size={56} color={C.violet} start={L(scene, 1, 0.5)} end={b}>different towns joined = different way</Lbl>
      <Lbl x={1040} y={250} w={820} size={56} color={C.violet} start={L(scene, 2, 0.1)} end={half}>A to C, through B</Lbl>
      <Lbl x={1040} y={250} w={820} size={56} color={C.red} start={half + 10}>crossing: no turning here</Lbl>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1260} size={40} />
    <ChoiceRow x={100} y={440} size={46} />
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-groups
const SolGroups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const roads: R[] = [
    { ab: 'AB', s: L(scene, 1, 0.15), e: L(scene, 3, 0) },
    { ab: 'BC', s: L(scene, 2, 0.1), e: L(scene, 3, 0) }, { ab: 'CD', s: L(scene, 2, 0.3), e: L(scene, 3, 0) }, { ab: 'DE', s: L(scene, 2, 0.5), e: L(scene, 3, 0) },
    { ab: 'AB', s: L(scene, 3, 0.05) }, { ab: 'BC', s: L(scene, 3, 0.15) },
    { ab: 'AC', s: L(scene, 3, 0.3), color: WASTE, dash: true, tag: 'wasted', td: [-100, -10] },
    { ab: 'DE', s: L(scene, 3, 0.55) },
  ];
  const n = comps(f, roads).count;
  return (
    <>
      <Svg><Net pos={PENT} roads={roads} bubbles /></Svg>
      <Lbl x={1060} y={170} w={760} size={84} color={C.violet} start={0}>groups: {n}</Lbl>
      <Lbl x={1060} y={300} w={800} size={48} start={L(scene, 1, 0.4)} end={L(scene, 2, 0)}>1 road: at most 1 fewer group</Lbl>
      <TexAt x={1060} y={400} start={L(scene, 2, 0.65)} end={L(scene, 3, 0)} tex={'5 - 4 = 1 \\text{ group}'} size={72} />
      <Lbl x={1060} y={320} w={800} size={52} color={C.red} start={L(scene, 3, 0.65)}>not all joined</Lbl>
      <Chip x={1060} y={430} color={C.red} solid size={60} start={L(scene, 3, 0.8)}>no loops</Chip>
    </>
  );
};

// ============================================================ sol1-shapes
const SolShapes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number) => L(scene, i, 0);
  const roads: R[] = [
    ...['AB', 'AC', 'AD', 'AE'].map((ab, i) => ({ ab, s: L(scene, 1, 0.2 + 0.06 * i), e: e(2) })),
    ...['AB', 'AD', 'AE'].map((ab, i) => ({ ab, s: L(scene, 2, 0.25 + 0.05 * i), e: e(3) })),
    { ab: 'BC', s: L(scene, 2, 0.7), e: e(3) },
    ...['AB', 'BC', 'CD', 'DE'].map((ab, i) => ({ ab, s: L(scene, 3, 0.2 + 0.08 * i), e: e(4) })),
    { ab: 'AB', s: L(scene, 4, 0.15) }, { ab: 'CD', s: L(scene, 4, 0.25) },
  ];
  const pulse = f > L(scene, 2, 0.45) && f < L(scene, 2, 0.7) ? 'C' : f > L(scene, 4, 0.3) ? 'E' : undefined;
  const rows: { y: number; lab: string; kind: 'star' | 'fork' | 'chain'; ox: number; name: string; line: number }[] = [
    { y: 270, lab: '4 roads', kind: 'star', ox: 1560, name: 'star', line: 1 },
    { y: 430, lab: '3 roads', kind: 'fork', ox: 1530, name: 'fork', line: 2 },
    { y: 590, lab: '2 roads', kind: 'chain', ox: 1450, name: 'chain', line: 3 },
  ];
  return (
    <>
      <Svg>
        <Net pos={PENT} roads={roads} pulse={pulse} />
        {rows.map((r) => <Icon key={r.name} kind={r.kind} ox={r.ox} oy={r.y} sc={0.42} r={20} o={ease(f, L(scene, r.line, 0.3), 12)} w={8} />)}
      </Svg>
      <Lbl x={1040} y={120} w={820} size={56} start={0} end={L(scene, 4, 0.75)}>Busiest town has...</Lbl>
      <Chip x={1040} y={120} color={C.violet} solid size={56} start={L(scene, 4, 0.8)}>3 shapes</Chip>
      {rows.map((r) => (
        <div key={r.name}>
          <Lbl x={1040} y={r.y - 32} w={300} size={54} color={C.violet} start={L(scene, r.line, 0.1)}>{r.lab}</Lbl>
          <Lbl x={r.ox + (r.kind === 'chain' ? 109 : r.kind === 'fork' ? 31 : 0)} y={r.y + 62} w={240} align="center" size={40} color={C.muted} start={L(scene, r.line, 0.3)}>{r.name}</Lbl>
        </div>
      ))}
      <Lbl x={300} y={765} w={700} size={46} color={C.red} start={L(scene, 2, 0.75)} end={e(3)}>A-C would give A a 4th road</Lbl>
      <Lbl x={1040} y={700} w={300} size={54} color={C.violet} start={L(scene, 4, 0.1)}>1 road</Lbl>
      <Lbl x={1260} y={700} w={500} size={54} color={C.red} strike start={L(scene, 4, 0.4)}>only pairs</Lbl>
    </>
  );
};

// ============================================================ sol1-star
const SolStar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [0, 1, 2, 3, 4].map((i) => L(scene, 0, 0.28 + 0.13 * i));
  const roads: R[] = [...'ABCDE'].flatMap((m, i) => [...'ABCDE'].filter((o) => o !== m).map((o, j) => ({ ab: m + o, s: t[i] + j * 2, e: t[i + 1] })));
  const cur = Math.max(0, t.filter((x) => f >= x).length - 1);
  const mid = 'ABCDE'[cur];
  const others = [...'ABCDE'].filter((o) => o !== mid);
  return (
    <>
      <Svg>
        <Net pos={PENT} roads={roads} />
        <Icon kind="star" ox={1450} oy={600} sc={1.05} r={36} fs={42} w={12} o={ease(f, t[0], 10)} letters={{ m: mid, l1: others[0], l2: others[1], l3: others[2], l4: others[3] }} />
      </Svg>
      <Lbl x={1060} y={150} w={700} size={96} color={C.violet} start={t[0]}>star {cur + 1}</Lbl>
      <Lbl x={1060} y={290} w={700} size={96} color={C.green} start={L(scene, 0, 0.9)}>stars: 5</Lbl>
      <Lbl x={1450} y={790} w={300} align="center" size={40} color={C.muted} start={t[0]}>star</Lbl>
    </>
  );
};

// ============================================================ sol1-chain
const SolChain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = L(scene, 1, 0), s2 = L(scene, 2, 0);
  const sc = 1.5, ox = 480, oy = 260;
  const letters: Record<string, [string, number]> = Object.fromEntries(['A', 'B', 'C', 'D', 'E'].map((l, i) => ['c' + i, [l, L(scene, 0, 0.12 + 0.14 * i)]]));
  const rev: Record<string, [string, number]> = Object.fromEntries(['E', 'D', 'C', 'B', 'A'].map((l, i) => ['c' + i, [l, L(scene, 2, 0.3)]]));
  const fwd: Record<string, [string, number]> = Object.fromEntries(['A', 'B', 'C', 'D', 'E'].map((l, i) => ['c' + i, [l, L(scene, 2, 0.05)]]));
  return (
    <>
      <Svg>
        <g opacity={win(f, 0, s2)}><Icon kind="chain" ox={ox} oy={oy} sc={sc} r={42} fs={48} w={14} slots letters={letters} /></g>
        <g opacity={win(f, s2)}>
          <Icon kind="chain" ox={120} oy={230} sc={0.9} r={30} fs={38} w={10} letters={fwd} />
          <Icon kind="chain" ox={120} oy={370} sc={0.9} r={30} fs={38} w={10} letters={rev} />
          <Net pos={tf(PENT, 0.6, 830, 150)} r={30} fs={36} roads={['AB', 'BC', 'CD', 'DE'].map((ab, i) => ({ ab, s: L(scene, 2, 0.55) + i * 6, w: 10 }))} />
        </g>
      </Svg>
      <Lbl x={ox + 260 * sc} y={316} w={300} align="center" size={40} color={C.muted} start={L(scene, 0, 0.1)} end={s2}>chain</Lbl>
      {[5, 4, 3, 2, 1].map((n, i) => (
        <Lbl key={i} x={nodePos('chain', 'c' + i, ox, oy, sc)[0]} y={365} w={120} align="center" size={72} color={C.violet} start={L(scene, 1, 0.1 + 0.13 * i)} end={s2}>{n}</Lbl>
      ))}
      <TexAt x={960} y={480} w={1500} align="center" size={70} start={L(scene, 1, 0.65)} end={s2} tex={'5 \\times 4 \\times 3 \\times 2 \\times 1 = 120 \\text{ orders}'} />
      <Lbl x={700} y={205} w={80} size={80} color={C.violet} start={L(scene, 2, 0.5)}>→</Lbl>
      <Lbl x={700} y={345} w={80} size={80} color={C.violet} start={L(scene, 2, 0.5)}>→</Lbl>
      <Lbl x={1190} y={620} w={600} align="center" size={56} color={C.green} start={L(scene, 2, 0.75)}>same 4 roads</Lbl>
      <TexAt x={960} y={700} w={1200} align="center" size={76} start={L(scene, 3, 0.4)} tex={'120 \\div 2 = 60 \\text{ chains}'} />
    </>
  );
};

// ============================================================ sol1-fork
const SolFork: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ox = 620, oy = 450, sc = 1.5;
  const P = (n: string) => nodePos('fork', n, ox, oy, sc);
  const letters = { busy: ['A', L(scene, 1, 0.5)], far: ['C', L(scene, 2, 0.5)], link: ['B', L(scene, 3, 0.2)], l1: ['D', L(scene, 3, 0.65)], l2: ['E', L(scene, 3, 0.8)] } as Record<string, [string, number]>;
  const t5 = L(scene, 5, 0);
  const tag = (n: string, txt: string, col: string, st: number, end?: number) => <Lbl key={n} x={P(n)[0]} y={P(n)[1] + 62} w={260} align="center" size={46} color={col} start={st} end={end}>{txt}</Lbl>;
  const cnt = (n: string, txt: string, st: number) => <Lbl key={'c' + n} x={P(n)[0]} y={P(n)[1] - 130} w={120} align="center" size={72} color={C.violet} start={st}>{txt}</Lbl>;
  return (
    <>
      <Svg>
        <Icon kind="fork" ox={ox} oy={oy} sc={sc} r={40} fs={46} w={14} slots={f < L(scene, 3, 0.65)} letters={letters} />
        <g opacity={win(f, L(scene, 2, 0.3))}>
          <path d={`M ${P('busy')[0]} ${P('busy')[1] + 130} Q ${P('link')[0]} ${P('link')[1] + 250} ${P('far')[0]} ${P('far')[1] + 130}`} fill="none" stroke={C.muted} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" />
        </g>
      </Svg>
      {tag('busy', 'busy', C.violet, L(scene, 1, 0.1), t5)}
      {tag('far', 'far', C.amber, L(scene, 2, 0.1), t5)}
      {tag('link', 'link', C.blue, L(scene, 3, 0), t5)}
      {cnt('busy', '5', L(scene, 1, 0.6))}
      {cnt('far', '4', L(scene, 2, 0.65))}
      {cnt('link', '3', L(scene, 3, 0.3))}
      <Lbl x={P('link')[0]} y={P('link')[1] + 205} w={300} align="center" size={44} color={C.muted} start={L(scene, 2, 0.35)}>not joined</Lbl>
      <Lbl x={1160} y={250} w={700} size={52} color={C.violet} start={L(scene, 3, 0.7)} end={L(scene, 4, 0)}>the last two: 1 way</Lbl>
      <TexAt x={960} y={735} w={1200} align="center" size={76} start={L(scene, 4, 0.55)} tex={'5 \\times 4 \\times 3 = 60 \\text{ forks}'} />
      <Lbl x={1160} y={180} w={700} size={50} color={C.violet} start={t5}>busy: 3 roads</Lbl>
      <Lbl x={1160} y={250} w={700} size={50} color={C.blue} start={t5 + 12}>link: 2 roads</Lbl>
      <Lbl x={1160} y={320} w={700} size={50} color={C.amber} start={t5 + 24}>far: joined to the link</Lbl>
      <Lbl x={1160} y={440} w={700} size={48} color={C.green} start={L(scene, 5, 0.5)}>each fork counted once,</Lbl>
      <Lbl x={1160} y={500} w={700} size={48} color={C.green} start={L(scene, 5, 0.5) + 8}>no halving</Lbl>
    </>
  );
};

// ============================================================ icon trio (total, traps, recap)
const CX = [400, 960, 1520];
const Trio: React.FC<{ y: number; o?: number[]; start?: number }> = ({ y, o = [1, 1, 1], start = 0 }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 12);
  return (
    <>
      <Icon kind="star" ox={CX[0]} oy={y} sc={0.8} r={24} w={9} o={o[0] * e} />
      <Icon kind="chain" ox={CX[1] - 130} oy={y} sc={0.5} r={24} w={9} o={o[1] * e} />
      <Icon kind="fork" ox={CX[2] - 45} oy={y} sc={0.6} r={24} w={9} o={o[2] * e} />
    </>
  );
};
const Names: React.FC<{ y: number; start: number; end?: number }> = ({ y, start, end }) => (
  <>{['star', 'chain', 'fork'].map((n, i) => <Lbl key={n} x={CX[i]} y={y} w={300} align="center" size={44} color={C.muted} start={start} end={end}>{n}</Lbl>)}</>
);

// ============================================================ sol1-total
const SolTotal: SceneComponent = ({ scene }) => (
  <>
    <Svg><Trio y={340} /></Svg>
    <Names y={420} start={0} />
    <ChoiceRow x={720} y={100} size={44} tick={L(scene, 0, 0.82)} />
    {['5', '60', '60'].map((n, i) => <Lbl key={i} x={CX[i]} y={480} w={300} align="center" size={90} color={C.violet} start={L(scene, 0, 0.1 + 0.18 * i)}>{n}</Lbl>)}
    <TexAt x={880} y={630} w={1100} align="center" size={92} start={L(scene, 0, 0.62)} tex={'5 + 60 + 60 = 125'} />
    <Answer x={1640} y={720} value="E" start={L(scene, 0, 0.82)} chime={CHIME} />
  </>
);

// ============================================================ sol2-all
const SolAll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = L(scene, 4, 0);
  const all = ['AB', 'AC', 'AD', 'AE'].map((ab, i) => ({ ab, s: L(scene, 1, 0.1 + 0.08 * i), e: L(scene, 4, 0.45) } as R));
  const rest = ['BC', 'BD', 'BE', 'CD', 'CE', 'DE'].map((ab, i) => ({ ab, s: L(scene, 1, 0.5) + i * 3, w: 6, color: C.muted, e: L(scene, 4, 0.45) } as R));
  const loop = ['AB', 'BC', 'AC'].map((ab, i) => ({ ab, s: L(scene, 4, 0.55) + i * 8, color: WASTE, dash: true } as R));
  void f; void l4;
  return (
    <>
      <Svg><Net pos={PENT} roads={[...all, ...rest, ...loop]} /></Svg>
      <Lbl x={1060} y={130} w={800} size={SZ + 10} color={C.violet} start={0}>ALL − bad = good</Lbl>
      <TexAt x={1060} y={240} start={L(scene, 1, 0.55)} size={SZ} tex={'5 \\times 4 \\div 2 = 10 \\text{ roads}'} />
      <TexAt x={1060} y={340} start={L(scene, 2, 0.5)} size={SZ} tex={'10 \\times 9 \\times 8 \\times 7 = 5040'} />
      <TexAt x={1060} y={440} start={L(scene, 3, 0.2)} size={SZ - 8} tex={'4 \\times 3 \\times 2 \\times 1 = 24 \\text{ orders}'} />
      <TexAt x={1060} y={540} start={L(scene, 3, 0.7)} size={SZ} tex={'5040 \\div 24'} />
      <TexAt x={1060} y={540} start={L(scene, 4, 0.1)} size={SZ} tex={'5040 \\div 24 = 210 \\text{ choices}'} />
      <Lbl x={1060} y={650} w={800} size={56} color={C.red} start={L(scene, 4, 0.5)}>bad = has a loop</Lbl>
    </>
  );
};

// ============================================================ sol2-loops
const SolLoops: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e2 = L(scene, 2, 0), e3 = L(scene, 3, 0);
  const red = (ab: string, s: number, e?: number): R => ({ ab, s, e, color: WASTE, dash: true });
  const roads: R[] = [
    red('AB', L(scene, 0, 0.15), e2), red('BC', L(scene, 0, 0.22), e2), red('AC', L(scene, 0, 0.29), e2),
    ...['AD', 'AE', 'BD', 'BE', 'CD', 'CE', 'DE'].map((ab, i) => ({ ab, s: L(scene, 1, 0.05 + 0.1 * i), e: L(scene, 1, 0.05 + 0.1 * i) + 22, color: C.amber, w: 10 } as R)),
    ...['AB', 'BC', 'AC', 'CD', 'AD'].map((ab, i) => red(ab, L(scene, 2, 0.1 + 0.05 * i), e3)),
    ...['AB', 'BC', 'CD', 'AD'].map((ab, i) => red(ab, L(scene, 3, 0.15 + 0.05 * i))),
  ];
  const mute = f < L(scene, 1, 0) ? 'DE' : f >= e3 ? 'E' : '';
  const sq = tf(SQ, 0.42, 0, 375);
  const sets: [string[], string][] = [[['AB', 'BC', 'CD', 'AD'], 'C'], [['AC', 'BC', 'BD', 'AD'], 'B'], [['AB', 'BD', 'CD', 'AC'], 'D']];
  return (
    <>
      <Svg>
        <Net pos={PENT} roads={roads} mute={mute} />
        {sets.map(([ab, _], i) => (
          <g key={i} opacity={win(f, L(scene, 4, 0))}><Net pos={tf(sq, 1, 872 + 280 * i, 0)} towns="ABCD" r={30} fs={40} roads={ab.map((x, j) => ({ ab: x, s: L(scene, 4, 0.1 + 0.18 * i) + j * 5, color: WASTE, dash: true, w: 9 }))} /></g>
        ))}
      </Svg>
      <Lbl x={430} y={760} w={240} align="center" size={40} color={C.muted} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)}>left out</Lbl>
      <Lbl x={324} y={440} w={240} align="center" size={40} color={C.muted} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)}>left out</Lbl>
      <Lbl x={324} y={440} w={240} align="center" size={40} color={C.muted} start={L(scene, 3, 0.1)}>left out</Lbl>
      <Lbl x={1060} y={120} w={800} size={46} start={0}>10 pairs to leave out</Lbl>
      <Lbl x={1060} y={175} w={800} size={56} color={C.red} start={L(scene, 0, 0.5)}>= 10 triangles</Lbl>
      <TexAt x={1060} y={250} start={L(scene, 1, 0.65)} size={66} tex={'10 \\times 7 = 70'} />
      <Lbl x={1060} y={370} w={400} size={72} start={L(scene, 2, 0.35)} end={e3}>5 roads</Lbl>
      <Lbl x={1060} y={450} w={800} size={52} color={C.red} start={L(scene, 2, 0.65)} end={e3}>we only have 4</Lbl>
      <Lbl x={1060} y={370} w={800} size={52} color={C.violet} start={L(scene, 3, 0.45)} end={L(scene, 4, 0)}>leave one out: 5 ways</Lbl>
      <Lbl x={1060} y={370} w={800} size={48} start={L(scene, 4, 0.1)}>across from A</Lbl>
      {sets.map(([, a], i) => (
        <Lbl key={i} x={1124 + 280 * i} y={688} w={240} align="center" size={48} color={C.red} start={L(scene, 4, 0.1 + 0.18 * i)}>A – {a}</Lbl>
      ))}
      <TexAt x={1060} y={755} start={L(scene, 4, 0.7)} size={66} tex={'5 \\times 3 = 15'} />
    </>
  );
};

// ============================================================ sol2-total
const SolTotal2: SceneComponent = ({ scene }) => (
  <>
    <ChoiceRow x={720} y={110} size={44} tick={L(scene, 1, 0.85)} />
    <TexAt x={780} y={250} w={900} align="center" size={96} start={L(scene, 0, 0.1)} tex={'70 + 15 = 85'} />
    <TexAt x={780} y={390} w={1000} align="center" size={96} start={L(scene, 1, 0.15)} tex={'210 - 85 = 125'} />
    <Answer x={1620} y={420} value="E" start={L(scene, 1, 0.85)} chime={CHIME} />
    <Card x={100} y={560} w={800} size={46} border={C.violet} start={L(scene, 2, 0.05)}>few shapes: sort by shape</Card>
    <Card x={1020} y={560} w={800} size={46} border={C.primary} start={L(scene, 2, 0.5)}>bad ones easier: subtract</Card>
  </>
);

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const idx = Math.max(0, [0, 1, 2, 3].filter((i) => f >= L(scene, i, 0)).length - 1);
  const miss: boolean[][] = [[true, false, true], [false, false, true], [false, false, false], [true, false, false]];
  const cnt: (string | null)[][] = [[null, '60', null], ['5', '60', null], ['5', '60', '60 / 2 = 30'], [null, '60', '60']];
  const m = miss[idx], c = cnt[idx];
  const sums = ['\\text{chains: } 60', '60 + 5 = 65', '5 + 60 + 30 = 95', '60 + 60 = 120'];
  return (
    <>
      <Svg><Trio y={340} o={m.map((x) => (x ? 0.25 : 1))} /></Svg>
      <ChoiceRow x={440} y={100} size={44} tick={0} />
      <Names y={420} start={0} />
      {[0, 1, 2].map((i) => (
        m[i]
          ? <Lbl key={i} x={CX[i]} y={480} w={300} align="center" size={52} color={C.red} start={L(scene, idx, 0.2)} end={L(scene, idx + 1, 0)}>missing</Lbl>
          : <Lbl key={i} x={CX[i]} y={480} w={380} align="center" size={i === 2 && idx === 2 ? 56 : 84} color={i === 2 && idx === 2 ? C.red : C.violet} strike={i === 2 && idx === 2} start={L(scene, idx, 0.15)} end={L(scene, idx + 1, 0)}>{c[i]}</Lbl>
      ))}
      {sums.map((t, i) => <TexAt key={i} x={960} y={620} w={1300} align="center" size={84} start={L(scene, i, 0.35)} end={L(scene, i + 1, 0)} tex={t} />)}
      <Lbl x={960} y={750} w={1200} align="center" size={46} color={C.red} start={L(scene, 2, 0.55)} end={L(scene, 3, 0)}>forks don't read the same backwards</Lbl>
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ full: boolean; s0: number; s1: number }> = ({ full, s0, s1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 700, top: 100, width: 1160, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: 50, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div><Mark on={s0}>Four towns</Mark>, <Mark on={s0 + 14}>exactly 3 two-way roads</Mark>.</div>
      <div style={{ opacity: full ? 1 : ease(f, s1, 10) }}>You can drive from any town to any other. How many ways?</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg><Net pos={tf(SQ, 1, -250, 0)} towns="ABCD" roads={[]} /></Svg>
    <VCard full={false} s0={L(scene, 0, 0.35)} s1={L(scene, 1, 0)} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Net pos={tf(SQ, 1, -250, 0)} towns="ABCD" roads={[]} /></Svg>
    <VCard full s0={NEVERF} s1={0} />
    <Countdown scene={scene} seconds={5} x={1300} y={640} tick={TICK} />
  </>
);
const NEVERF = 1e9;

// ============================================================ variant-sol
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m1 = tf(SQ, 0.6, -120, 150), m2 = tf(SQ, 0.6, 280, 150);
  const out = L(scene, 4, 0) + 20;
  return (
    <>
      <Svg>
        <g opacity={1 - ease(f, out, 8)}>
          <Net pos={m1} towns="ABCD" r={34} fs={40} roads={['AB', 'AC', 'AD'].map((ab, i) => ({ ab, s: L(scene, 0, 0.2 + 0.1 * i), w: 10 }))} />
          <Net pos={m2} towns="ABCD" r={34} fs={40} roads={['AB', 'BC', 'CD'].map((ab, i) => ({ ab, s: L(scene, 0, 0.3 + 0.1 * i), w: 10 }))} />
        </g>
      </Svg>
      <Lbl x={60} y={215} w={300} size={46} color={C.violet} start={L(scene, 0, 0.55)} end={out}>3 roads</Lbl>
      <Lbl x={760} y={215} w={300} align="center" size={46} color={C.violet} start={L(scene, 0, 0.7)} end={out}>2 roads</Lbl>
      <Lbl x={240} y={575} w={300} align="center" size={42} color={C.muted} start={L(scene, 0, 0.3)} end={out}>star</Lbl>
      <Lbl x={640} y={575} w={300} align="center" size={42} color={C.muted} start={L(scene, 0, 0.4)} end={out}>chain</Lbl>
      <Lbl x={960} y={190} w={800} size={SZ + 12} color={C.green} start={L(scene, 1, 0.3)} end={out}>4 stars</Lbl>
      <TexAt x={960} y={290} start={L(scene, 2, 0.2)} end={out} size={SZ + 6} tex={'4 \\times 3 \\times 2 \\times 1 = 24'} />
      <TexAt x={960} y={390} start={L(scene, 2, 0.6)} end={out} size={SZ + 6} tex={'24 \\div 2 = 12 \\text{ chains}'} />
      <TexAt x={960} y={520} start={L(scene, 3, 0.4)} end={out} size={96} tex={'4 + 12 = 16'} />
      <div style={{ opacity: 1 - ease(f, out, 8) }}><Answer x={1740} y={600} value="16" start={L(scene, 3, 0.97)} chime={CHIME} /></div>
      <TexAt x={960} y={180} w={1500} align="center" size={76} start={L(scene, 4, 0.25)} tex={'4 \\text{ towns: } 4 \\times 4 = 16'} />
      <TexAt x={960} y={300} w={1500} align="center" size={76} start={L(scene, 4, 0.55)} tex={'5 \\text{ towns: } 5 \\times 5 \\times 5 = 125'} />
      <TexAt x={960} y={420} w={1700} align="center" size={76} start={L(scene, 5, 0.15)} tex={'6 \\text{ towns: } 6 \\times 6 \\times 6 \\times 6 = 1296'} />
      <Lbl x={960} y={560} w={1400} align="center" size={52} color={C.violet} start={L(scene, 5, 0.5)}>always 2 fewer copies than towns</Lbl>
      <Chip x={700} y={650} color={C.violet} solid size={58} start={L(scene, 5, 0.75)}>Cayley's formula</Chip>
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const letters = (s: string, st: number): Record<string, [string, number]> => Object.fromEntries([...s].map((l, i) => ['c' + i, [l, st]]));
  return (
    <>
      <Svg>
        <g opacity={win(f, 0, l1)}><Trio y={260} /></g>
        <g opacity={win(f, l1)}>
          <Icon kind="chain" ox={700} oy={230} sc={1} r={32} fs={40} w={10} letters={letters('ABCDE', l1 + 4)} />
          <Icon kind="chain" ox={700} oy={380} sc={1} r={32} fs={40} w={10} letters={letters('EDCBA', l1 + 24)} />
        </g>
      </Svg>
      <Names y={335} start={L(scene, 0, 0.1)} end={l1} />
      <Lbl x={960} y={470} w={1200} align="center" size={64} start={L(scene, 0, 0.4)} end={l1}>1. find every shape</Lbl>
      <Lbl x={960} y={560} w={1200} align="center" size={64} start={L(scene, 0, 0.65)} end={l1}>2. place the towns</Lbl>
      <Lbl x={960} y={530} w={1200} align="center" size={72} color={C.violet} start={L(scene, 1, 0.5)}>same map twice?</Lbl>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1,
  'sol1-groups': SolGroups, 'sol1-shapes': SolShapes, 'sol1-star': SolStar, 'sol1-chain': SolChain, 'sol1-fork': SolFork, 'sol1-total': SolTotal,
  'sol2-all': SolAll, 'sol2-loops': SolLoops, 'sol2-total': SolTotal2,
  traps: Traps, variant: Variant, try2: Try2, 'variant-sol': VariantSol, recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: five towns, one road AB, three loose road strips in the middle. No shape finished, no numbers. */
export const Thumb: React.FC = () => {
  const T = (l: string): [number, number] => [(PENT[l][0] - 324) * 0.9 + 70, (PENT[l][1] - 180) * 0.9 + 75];
  const strips: [number, number, number][] = [[260, 280, -22], [350, 330, 28], [280, 390, 4]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Connect', 'them', <span key="a" style={{ color: C.red }}>all</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        <line x1={T('A')[0]} y1={T('A')[1]} x2={T('B')[0]} y2={T('B')[1]} stroke={C.primary} strokeWidth={16} strokeLinecap="round" />
        {strips.map(([x, y, r], i) => <rect key={i} x={x - 70} y={y - 11} width={140} height={22} rx={11} fill={C.primary} transform={`rotate(${r} ${x} ${y})`} />)}
        {[...'ABCDE'].map((l) => <circle key={l} cx={T(l)[0]} cy={T(l)[1]} r={42} fill="#fff" stroke="#333" strokeWidth={7} />)}
      </svg>
    </ThumbFrame>
  );
};
