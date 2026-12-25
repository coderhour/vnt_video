import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMB, Boxes, Card, CH, CHIME, Choices5, Chip, EdgeLab, G, Hatch, type ES, Lbl, lerp, Mk, NEVER, type NS, pos, QCard, Ring, SLUG, sinp, Svg, TexAt, TICK, V, Xp, Xs } from './parts';

export { SLUG };

const L = at;
const RC = { cx: 480, cy: 450, R: 270, r: 62 };
const TEAM_FILL = (k: number) => (k % 2 === 0 ? 'rgba(123,97,255,0.18)' : 'rgba(12,194,129,0.20)');
const TEAM_COL = (k: number) => (k % 2 === 0 ? V : G);
const teamNode = (k: number, op = 1): NS => ({ fill: TEAM_FILL(k), stroke: TEAM_COL(k), op });
const Chime: React.FC<{ at: number }> = ({ at: t }) => (
  <Sequence from={t} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const brk = ease(f, L(scene, 0, 0.25), 36);
  const { cx, cy } = RC;
  const a2 = L(scene, 1, 0.05);
  const w2 = (t: number) => ease(f, t, 12);
  return (
    <>
      <Svg>
        <Ring {...RC} nodes={range(6).map(() => ({ lab: 0 }))} />
        {range(6).map((k) => {
          const [px, py] = pos(k, cx, cy, RC.R);
          const sx = cx - 120 + k * 40 + 20, sy = cy;
          const tx = cx + (px - cx) * 0.52, ty = cy + (py - cy) * 0.52;
          const x = lerp(sx, tx, brk), y = lerp(sy, ty, brk);
          return <rect key={k} x={x - 20 + (brk * 0)} y={y - 32} width={brk > 0 ? 34 : 40} height={64} rx={6} fill={V} stroke="#fff" strokeWidth={4} transform={`rotate(${brk * (k % 2 ? 14 : -14)} ${x} ${y})`} />;
        })}
        <g opacity={1 - ease(f, L(scene, 0, 0.25), 10)}>
          <text x={cx} y={cy - 56} textAnchor="middle" fontSize={64} fontWeight={900} fill={V}>1</text>
        </g>
        {/* two cards */}
        <g opacity={w2(a2)} transform={`translate(0 ${(1 - w2(a2)) * 14})`}>
          <rect x={980} y={150} width={860} height={270} rx={28} fill="#fff" stroke={G} strokeWidth={5} />
          <text x={1020} y={225} fontSize={56} fontWeight={900} fill={G}>spread evenly</text>
          {range(6).map((k) => <rect key={k} x={1030 + k * 125} y={290} width={52} height={86} rx={8} fill={V} />)}
        </g>
        <g opacity={w2(a2 + 40)} transform={`translate(0 ${(1 - w2(a2 + 40)) * 14})`}>
          <rect x={980} y={470} width={860} height={310} rx={28} fill="#fff" stroke={AMB} strokeWidth={5} />
          <text x={1020} y={545} fontSize={56} fontWeight={900} fill={AMB}>pile it up</text>
          {[[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [1, 2]].map(([i, j], n) => <rect key={n} x={1040 + i * 66} y={700 - j * 62} width={56} height={56} rx={8} fill={V} />)}
          <text x={1480} y={690} fontSize={170} fontWeight={900} fill={AMB} textAnchor="middle">?</text>
        </g>
      </Svg>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const sh = [0.12, 0.3, 0.46, 0.62, 0.8].map((t) => L(scene, 3, t));
  return (
    <>
      <QCard x={100} y={110} w={1720} size={62} tSum={L(scene, 0, 0.1)} tProd={[0.12, 0.28, 0.42, 0.55, 0.68, 0.84].map((t) => L(scene, 1, t))} tGoal={L(scene, 2, 0.5)} />
      <Choices5 x={100} y={560} show={(i) => sh[i]} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = sinp(f, L(scene, 1, 0.55), 40);
  return (
    <>
      <Svg>
        <Ring
          {...RC}
          nodes={range(6).map((k) => ({ lab: ease(f, L(scene, 1, 0.05 + k * 0.07), 10), scale: k === 0 ? 1 + 0.18 * pulse : 1, stroke: k === 0 && pulse > 0 ? AMB : undefined }))}
          edges={range(6).map((e) => (e === 0 || e === 5 ? { color: ease(f, L(scene, 1, 0.55), 10) > 0 ? AMB : '#c9cfdc', w: 10 + 8 * ease(f, L(scene, 1, 0.55), 10) } : {}))}
        />
      </Svg>
      <Chip x={1000} y={230} color={V} start={L(scene, 2, 0.05)}>0 is allowed</Chip>
      <Chip x={1000} y={370} color={G} start={L(scene, 2, 0.3)}>fractions are allowed</Chip>
      <Chip x={1000} y={510} color={AMB} start={L(scene, 2, 0.62)}>sum = 1</Chip>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1200} size={42} tSum={NEVER} />
    <Choices5 x={100} y={370} w={1200} size={52} show={() => 0} />
    <Svg><Ring cx={330} cy={685} R={125} r={40} fs={40} /></Svg>
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-equal
const SolEqual: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Ring
          {...RC}
          nodes={range(6).map((k) => ({ txt: ease(f, L(scene, 0, 0.45 + k * 0.07), 8) > 0.3 ? '1/6' : null, op: 1, lab: 1, fill: ease(f, L(scene, 0, 0.45 + k * 0.07), 8) > 0.3 ? 'rgba(255,255,255,1)' : '#fff' }))}
        >
          {range(6).map((e) => <EdgeLab key={e} e={e} cx={RC.cx} cy={RC.cy} R={RC.R} txt="1/36" fs={48} op={ease(f, L(scene, 1, 0.05 + e * 0.08), 8)} />)}
        </Ring>
      </Svg>
      <TexAt x={1400} y={280} w={900} size={64} start={L(scene, 1, 0.62)} tex={'6\\times\\dfrac1{36}=\\dfrac6{36}=\\dfrac16'} />
      <Chip x={1000} y={520} color={AMB} start={L(scene, 2, 0.05)}>1/6 works. More?</Chip>
    </>
  );
};

// ============================================================ sol1-teams
const SolTeams: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Ring
          {...RC}
          nodes={range(6).map((k) => (ease(f, L(scene, 0, 0.25 + k * 0.1), 10) > 0.4 ? teamNode(k) : {}))}
          edges={range(6).map((e) => {
            const t = L(scene, 2, 0.1 + e * 0.12);
            return f >= t ? { two: [TEAM_COL(e), TEAM_COL(e + 1)] as [string, string], w: 10 + 12 * sinp(f, t, 22) } : {};
          })}
        />
      </Svg>
      <Card x={980} y={220} w={800} border={V} start={L(scene, 1, 0.1)}><Tex tex={'\\text{odd team: }x_1,\\ x_3,\\ x_5'} size={52} color={V} /></Card>
      <Card x={980} y={370} w={800} border={G} start={L(scene, 1, 0.55)}><Tex tex={'\\text{even team: }x_2,\\ x_4,\\ x_6'} size={52} color={G} /></Card>
      <TexAt x={1380} y={580} w={900} size={64} start={L(scene, 3, 0.15)} tex={'\\textcolor{#7b61ff}{(x_1+x_3+x_5)}\\,\\textcolor{#0cc281}{(x_2+x_4+x_6)}'} />
    </>
  );
};

// ============================================================ sol1-grid
const GR = { cx: 330, cy: 440, R: 180, r: 50, fs: 48 };
const RH = [176, 154, 110];
const CW = [220, 198, 242];
const GX = 800, GY = 290;
// [row][col]: rows x1,x3,x5 ; cols x2,x4,x6
const NB: [number, number, number, number][] = [[0, 0, 1, 2], [1, 0, 3, 2], [1, 1, 3, 4], [2, 1, 5, 4], [2, 2, 5, 6], [0, 2, 1, 6]]; // r, c, row-x, col-x ; edge index = order
const NB_EDGE = [0, 1, 2, 3, 4, 5];
const SolGrid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nbT = (i: number) => L(scene, 2, 0.1 + i * 0.13);
  const oppT = (i: number) => L(scene, 3, 0.15 + i * 0.25);
  const cells = range(3).map((r) => range(3).map((c) => ({ lab: null as React.ReactNode, t: NEVER, opp: false })));
  NB.forEach(([r, c, rx, cxx], i) => { cells[r][c] = { lab: <Xp a={rx} b={cxx} fs={48} />, t: nbT(i), opp: false }; });
  ([[0, 1, 1, 4], [1, 2, 3, 6], [2, 0, 5, 2]] as const).forEach(([r, c, rx, cxx], i) => { cells[r][c] = { lab: <Xp a={rx} b={cxx} fs={48} />, t: oppT(i), opp: true }; });
  const dashPairs: [number, number][] = [[0, 3], [2, 5], [4, 1]];
  return (
    <>
      <Svg>
        <Hatch />
        <Ring
          {...GR}
          nodes={range(6).map((k) => teamNode(k))}
          edges={range(6).map((e) => {
            const i = NB_EDGE.indexOf(e);
            return f >= nbT(i) ? { color: AMB, w: 14 } : { two: [TEAM_COL(e), TEAM_COL(e + 1)] as [string, string], w: 8 };
          })}
        >
          {dashPairs.map(([a, b], i) => {
            const [ax, ay] = pos(a, GR.cx, GR.cy, GR.R), [bx, by] = pos(b, GR.cx, GR.cy, GR.R);
            const d = ease(f, oppT(i), 14);
            return <line key={i} x1={ax} y1={ay} x2={lerp(ax, bx, d)} y2={lerp(ay, by, d)} stroke="#8a91a0" strokeWidth={6} strokeDasharray="14 12" />;
          })}
        </Ring>
        <Boxes x0={GX} y0={GY} rh={RH} cw={CW} cells={cells} tOutline={L(scene, 0, 0.1)} tCuts={L(scene, 1, 0.1)} tLab={L(scene, 1, 0.4)} fs={48}
          rowLab={[<Xs i={1} fs={48} key="a" />, <Xs i={3} fs={48} key="b" />, <Xs i={5} fs={48} key="c" />]}
          colLab={[<Xs i={2} fs={48} key="a" />, <Xs i={4} fs={48} key="b" />, <Xs i={6} fs={48} key="c" />]} />
      </Svg>
      <TexAt x={GX + 330} y={150} w={700} size={50} color={G} start={L(scene, 0, 0.5)} tex={'\\text{width}=x_2+x_4+x_6'} />
      <TexAt x={GX + 660 + 20} y={GY + 150} w={420} size={48} color={V} align="left" start={L(scene, 0, 0.7)} tex={'\\text{height}'} />
      <TexAt x={GX + 660 + 20} y={GY + 215} w={420} size={48} color={V} align="left" start={L(scene, 0, 0.7)} tex={'=x_1+x_3+x_5'} />
      <TexAt x={1150} y={745} w={1200} size={48} start={L(scene, 4, 0.2)} tex={'\\text{total}=\\text{rectangle}-\\text{hatched}\\le\\text{rectangle}'} />
      <Chip x={90} y={735} color={AMB} start={L(scene, 4, 0.5)} size={48}>every box ≥ 0</Chip>
    </>
  );
};

// ============================================================ sol1-square
const SolSquare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = 0.1 * (1 - ease(f, L(scene, 3, 0.35), 70));
  const U = 900, X0 = 1100, Y0 = 270;
  const W = (0.5 + t) * U, H = (0.5 - t) * U;
  const w1 = L(scene, 1, 0.1);
  return (
    <>
      <Svg>
        <rect x={X0} y={Y0} width={W} height={H} rx={6} fill="rgba(12,194,129,0.14)" stroke={C.ink} strokeWidth={7} />
      </Svg>
      <Lbl x={X0 + W / 2} y={Y0 - 80} w={500} align="center" size={50} color={G} start={L(scene, 0, 0.45)} end={w1}>width</Lbl>
      <Lbl x={X0 - 24} y={Y0 + H / 2 - 30} w={300} align="right" size={50} color={V} start={L(scene, 0, 0.45)} end={w1}>height</Lbl>
      <TexAt x={X0 + W / 2} y={Y0 - 100} w={500} size={54} color={G} start={w1} tex={'\\tfrac12+t'} />
      <TexAt x={X0 - 24} y={Y0 + H / 2 - 36} w={300} align="right" size={54} color={V} start={w1 + 20} tex={'\\tfrac12-t'} />
      <TexAt x={100} y={140} w={900} align="left" size={56} start={L(scene, 0, 0.15)} tex={'\\text{height}+\\text{width}=1'} />
      <TexAt x={100} y={235} w={900} align="left" size={56} start={L(scene, 2, 0.05)} tex={'\\left(\\tfrac12+t\\right)\\left(\\tfrac12-t\\right)'} />
      <TexAt x={100} y={335} w={900} align="left" size={56} start={L(scene, 2, 0.3)} end={L(scene, 2, 0.58)} tex={'=\\dfrac14-\\dfrac t2+\\dfrac t2-t^2'} />
      <TexAt x={100} y={335} w={900} align="left" size={56} start={L(scene, 2, 0.58)} tex={'=\\dfrac14-\\cancel{\\dfrac t2}+\\cancel{\\dfrac t2}-t^2'} />
      <TexAt x={100} y={485} w={900} align="left" size={56} start={L(scene, 2, 0.78)} tex={'=\\dfrac14-t^2'} />
      <TexAt x={100} y={645} w={900} align="left" size={56} color={G} start={L(scene, 3, 0.08)} tex={'\\dfrac14-t^2\\le\\dfrac14'} />
      <Chip x={1100} y={750} color={G} start={L(scene, 3, 0.7)} size={44}>square: t = 0</Chip>
    </>
  );
};

// ============================================================ sol1-reach
const SolReach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals = ['1/2', '1/2', '0', '0', '0', '0'];
  return (
    <>
      <Svg>
        <Ring
          {...RC}
          nodes={range(6).map((k) => {
            const on = ease(f, L(scene, 1, 0.2 + k * 0.1), 8) > 0.3;
            return { ...(on ? { txt: vals[k], txtSize: 48 } : {}), ...(on && k < 2 ? { fill: 'rgba(255,193,60,0.25)', stroke: AMB } : {}) };
          })}
          edges={range(6).map((e) => (e === 0 && f >= L(scene, 2, 0.1) ? { color: AMB, w: 16 } : {}))}
        >
          <EdgeLab e={0} cx={RC.cx} cy={RC.cy} R={RC.R} txt="1/4" fs={44} op={ease(f, L(scene, 2, 0.15), 8)} />
          {range(5).map((e) => <EdgeLab key={e} e={e + 1} cx={RC.cx} cy={RC.cy} R={RC.R} txt="0" fs={44} op={ease(f, L(scene, 2, 0.5 + e * 0.06), 8)} />)}
        </Ring>
      </Svg>
      <TexAt x={1400} y={170} w={900} size={52} start={L(scene, 0, 0.35)} tex={'x_1x_4=0,\\ x_3x_6=0,\\ x_5x_2=0'} />
      <TexAt x={1400} y={270} w={900} size={60} start={L(scene, 2, 0.1)} tex={'\\dfrac12\\times\\dfrac12=\\dfrac14'} />
      <TexAt x={1400} y={440} w={900} size={52} start={L(scene, 2, 0.5)} tex={'\\text{other five products}=0'} />
      <TexAt x={980} y={530} w={900} align="left" size={48} color={C.muted} start={L(scene, 2, 0.8)} tex={'x_1=x_2=\\tfrac12\\text{ is one way to do it}'} />
      <Choices5 x={930} y={640} w={940} size={52} show={() => L(scene, 3, 0.02)} markC={L(scene, 3, 0.93)} />
      <Chime at={L(scene, 3, 0.95)} />
    </>
  );
};

// ============================================================ sol2-idea
const Sol2Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pu = sinp(f, L(scene, 0, 0.2), 40);
  const [ax, ay] = pos(0, RC.cx, RC.cy, RC.R), [bx, by] = pos(3, RC.cx, RC.cy, RC.R);
  const d = ease(f, L(scene, 0, 0.3), 16);
  const e1 = f >= L(scene, 1, 0.15), e2 = f >= L(scene, 1, 0.5);
  return (
    <>
      <Svg>
        <Ring
          {...RC}
          nodes={range(6).map((k) => (k === 0 || k === 3 ? { scale: 1 + 0.18 * pu, stroke: pu > 0 || ease(f, L(scene, 0, 0.2), 8) > 0 ? V : undefined, fill: 'rgba(123,97,255,0.14)' } : {}))}
          edges={range(6).map((e) => ((e === 0 || e === 5) && e1) || ((e === 2 || e === 3) && e2) ? { color: AMB, w: 16 } : {})}
        >
          <line x1={ax} y1={ay} x2={lerp(ax, bx, d)} y2={lerp(ay, by, d)} stroke="#8a91a0" strokeWidth={6} strokeDasharray="14 12" />
        </Ring>
        <g opacity={ease(f, L(scene, 0, 0.45), 12)}>
          <rect x={350} y={418} width={260} height={64} rx={14} fill="#fff" />
          <text x={480} y={450} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={C.muted}>no product</text>
        </g>
        <g opacity={ease(f, L(scene, 2, 0.1), 12)}>
          <path d="M 1300 400 L 1300 330" stroke={AMB} strokeWidth={10} strokeLinecap="round" />
          <path d="M 1280 350 L 1300 322 L 1320 350" stroke={AMB} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Svg>
      <Card x={980} y={190} w={820} border={AMB} start={L(scene, 2, 0.1)}><Tex tex={'\\text{neighbors of }x_1:\\ x_6+x_2'} size={52} /></Card>
      <Card x={980} y={420} w={820} border={C.line} start={L(scene, 2, 0.3)}><Tex tex={'\\text{neighbors of }x_4:\\ x_3+x_5'} size={52} /></Card>
      <Lbl x={1340} y={340} w={500} size={44} color={AMB} start={L(scene, 2, 0.35)}>slide to the bigger</Lbl>
      <TexAt x={980} y={580} w={900} align="left" size={48} start={L(scene, 2, 0.6)} tex={'\\text{change}=\\text{amount moved}'} />
      <TexAt x={980} y={670} w={900} align="left" size={48} start={L(scene, 2, 0.7)} tex={'\\times(\\text{bigger sum}-\\text{smaller sum})\\ge0'} />
    </>
  );
};

// ============================================================ sol2-slide
const START = [1, 1, 1, 1, 1, 1];
const MOVES = [{ a: 3, b: 0, ln: 1, tm: 0.25 }, { a: 4, b: 1, ln: 2, tm: 0.6 }, { a: 2, b: 0, ln: 3, tm: 0.3 }, { a: 5, b: 1, ln: 4, tm: 0.3 }];
const SCORES = [6, 6, 8, 9, 9];
const FLIGHT = 26;
const ROWS = [
  '\\text{equal shares: }1+1+1+1+1+1=6',
  'x_4:\\ 1+1=2\\quad x_1:\\ 1+1=2\\quad\\text{tie}',
  'x_5:\\ 0+1=1\\quad x_2:\\ 2+1=3',
  'x_3:\\ 2+0=2\\quad x_1:\\ 1+2=3',
  'x_6:\\ 0+3=3\\quad x_2:\\ 3+0=3\\quad\\text{tie}',
];
const Discs: React.FC<{ n: number; cx: number; cy: number; op?: number }> = ({ n, cx, cy, op = 1 }) => {
  const sp: [number, number][][] = [[], [[0, 0]], [[-24, 0], [24, 0]], [[-24, 14], [24, 14], [0, -22]], [[-24, -22], [24, -22], [-24, 22], [24, 22]]];
  return <>{(sp[Math.min(n, 4)] ?? []).map(([dx, dy], i) => <circle key={i} cx={cx + dx} cy={cy + dy} r={n > 2 ? 20 : 24} fill={AMB} stroke="#fff" strokeWidth={4} opacity={op} />)}</>;
};
const Sol2Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = MOVES.map((m) => ({ ...m, t0: L(scene, m.ln, m.tm) }));
  const cnt = START.map((s, k) => s - mv.filter((m) => m.a === k && f >= m.t0).length + mv.filter((m) => m.b === k && f >= m.t0 + FLIGHT).length);
  const landed = mv.filter((m) => f >= m.t0 + FLIGHT).length;
  const score = SCORES[landed];
  const sp = landed > 0 ? ease(f, mv[landed - 1].t0 + FLIGHT, 10) : ease(f, L(scene, 0, 0.1), 10);
  return (
    <>
      <Svg>
        <Ring {...RC} outer nodes={range(6).map((k) => ({ fill: '#fff' }))} />
        {range(6).map((k) => { const [x, y] = pos(k, RC.cx, RC.cy, RC.R); return <Discs key={k} n={cnt[k]} cx={x} cy={y} />; })}
        {mv.map((m, i) => {
          const p = ease(f, m.t0, FLIGHT);
          if (p <= 0 || p >= 1) return null;
          const [ax, ay] = pos(m.a, RC.cx, RC.cy, RC.R), [bx, by] = pos(m.b, RC.cx, RC.cy, RC.R);
          return <circle key={i} cx={lerp(ax, bx, p)} cy={lerp(ay, by, p)} r={26} fill={AMB} stroke="#fff" strokeWidth={4} />;
        })}
        <g opacity={sp} transform={`translate(${RC.cx} ${RC.cy}) scale(${0.9 + 0.1 * sp})`}>
          <rect x={-130} y={-78} width={260} height={156} rx={26} fill="#fff" stroke={V} strokeWidth={6} />
          <text y={-34} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={800} fill={C.muted}>score</text>
          <text y={28} textAnchor="middle" dominantBaseline="central" fontSize={76} fontWeight={900} fill={V}>{score}<tspan fontSize={50} fill={C.muted}>/36</tspan></text>
        </g>
      </Svg>
      <TexAt x={920} y={190 + 2 * 135 + 62} w={560} align="left" size={48} color={C.green} start={mv[1].t0 + FLIGHT} tex={'6+(3-1)=8'} />
      <TexAt x={920} y={190 + 3 * 135 + 62} w={560} align="left" size={48} color={C.green} start={mv[2].t0 + FLIGHT} tex={'8+(3-2)=9'} />
      {ROWS.map((r, i) => <TexAt key={i} x={920} y={190 + i * 135} w={940} align="left" size={48} start={i === 0 ? L(scene, 0, 0.5) : L(scene, i, i === 1 ? 0.1 : 0.05)} tex={r} />)}
    </>
  );
};

// ============================================================ sol2-finish
const Sol2Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTry = L(scene, 1, 0.55), tBack = L(scene, 1, 0.9);
  const tryOn = ease(f, tTry, 8) * (1 - ease(f, tBack, 8));
  const fl = sinp(f, tTry + 14, 40);
  const [x1x, x1y] = pos(0, RC.cx, RC.cy, RC.R), [x3x, x3y] = pos(2, RC.cx, RC.cy, RC.R);
  const two = ease(f, L(scene, 1, 0.1), 10);
  const out = 1 - ease(f, L(scene, 3, 0.02), 12);
  const [fx, fy] = [(x1x + x3x) / 2, (x1y + x3y) / 2];
  return (
    <>
      <Svg>
        <Ring
          {...RC}
          nodes={range(6).map((k) => {
            if (k < 2) return { fill: two > 0.3 ? 'rgba(255,193,60,0.25)' : '#fff', stroke: two > 0.3 ? AMB : '#b5bccd' };
            if (k === 2) return { op: 1 - 0.65 * two + 0.65 * tryOn * 0, fill: tryOn > 0.3 ? 'rgba(255,193,60,0.25)' : '#fff', stroke: tryOn > 0.3 ? AMB : '#b5bccd' };
            return { op: 1 - 0.65 * two };
          })}
          edges={range(6).map((e) => (e === 0 && two > 0.3 ? { color: AMB, w: 16 } : {}))}
        >
          {fl > 0 && <line x1={x1x} y1={x1y} x2={x3x} y2={x3y} stroke={C.red} strokeWidth={8} strokeDasharray="12 12" opacity={fl} />}
          {fl > 0 && <g transform={`translate(${fx} ${fy}) scale(${fl})`}><circle r={30} fill={C.red} /><path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={7} strokeLinecap="round" /></g>}
        </Ring>
      </Svg>
      <Lbl x={980} y={200} w={880} size={50} color={C.ink} start={L(scene, 0, 0.1)} end={L(scene, 1, 0.1)}>stuck = every number left</Lbl>
      <Lbl x={980} y={270} w={880} size={50} color={C.ink} start={L(scene, 0, 0.1)} end={L(scene, 1, 0.1)}>is a neighbor of every other</Lbl>
      <TexAt x={1420} y={240} w={900} size={60} start={L(scene, 2, 0.2)} end={L(scene, 3, 0.02)} tex={'a+b=1\\ \\Rightarrow\\ ab\\le\\dfrac14'} />
      <TexAt x={1420} y={400} w={900} size={60} start={L(scene, 2, 0.6)} end={L(scene, 3, 0.02)} tex={'\\dfrac{9}{36}=\\dfrac14'} />
      <Chip x={980} y={250} color={V} start={L(scene, 3, 0.12)} size={46}>two teams → rectangle</Chip>
      <Chip x={980} y={420} color={G} start={L(scene, 3, 0.45)} size={46}>no two teams → slide</Chip>
      <Svg>
        <g opacity={ease(f, L(scene, 3, 0.55), 12)}>
          {range(5).map((k) => {
            const a = (k / 5) * Math.PI * 2 - Math.PI / 2, b = (((k + 1) % 5) / 5) * Math.PI * 2 - Math.PI / 2;
            return <line key={`e${k}`} x1={1680 + Math.cos(a) * 90} y1={710 + Math.sin(a) * 90} x2={1680 + Math.cos(b) * 90} y2={710 + Math.sin(b) * 90} stroke={k === 4 ? C.red : '#c9cfdc'} strokeWidth={k === 4 ? 12 : 8} strokeLinecap="round" />;
          })}
          {range(5).map((k) => {
            const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
            return <circle key={k} cx={1680 + Math.cos(a) * 90} cy={710 + Math.sin(a) * 90} r={30} fill="#fff" stroke="none" />;
          })}
          {range(5).map((k) => {
            const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
            return <circle key={k} cx={1680 + Math.cos(a) * 90} cy={710 + Math.sin(a) * 90} r={30} fill={k % 2 ? TEAM_FILL(1) : TEAM_FILL(0)} stroke={k % 2 ? G : V} strokeWidth={6} />;
          })}
        </g>
      </Svg>
      <Lbl x={980} y={520} w={600} size={44} weight={700} color={C.muted} start={L(scene, 3, 0.6)}>a ring of five: colors clash</Lbl>
      {out < 0 && null}
    </>
  );
};

// ============================================================ traps-equal
const TrapsEqual: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CS = 150, X = 140, Y = 290;
  const opp = [[0, 1], [1, 2], [2, 0]];
  return (
    <>
      <Svg>
        <Hatch />
        {ease(f, L(scene, 1, 0.1), 12) > 0 && (
          <g opacity={ease(f, L(scene, 1, 0.1), 12)}>
            {range(9).map((n) => {
              const r = Math.floor(n / 3), c = n % 3;
              const o = opp.some(([a, b]) => a === r && b === c);
              return <rect key={n} x={X + c * CS} y={Y + r * CS} width={CS} height={CS} fill={o ? 'url(#hatch-owr)' : 'rgba(12,194,129,0.20)'} stroke={C.ink} strokeWidth={4} />;
            })}
            <rect x={X} y={Y} width={3 * CS} height={3 * CS} fill="none" stroke={C.ink} strokeWidth={8} />
          </g>
        )}
      </Svg>
      <Lbl x={X + 1.5 * CS} y={Y - 80} w={500} align="center" size={46} color={C.muted} start={L(scene, 1, 0.1)}>side 1/2, boxes 1/6 × 1/6</Lbl>
      <Card x={920} y={170} w={900} border={C.red} start={L(scene, 0, 0.1)} tag="A"><Tex tex={'6\\times\\dfrac1{36}=\\dfrac16'} size={60} /></Card>
      <TexAt x={1370} y={385} w={900} size={60} start={L(scene, 1, 0.45)} tex={'\\dfrac14-\\dfrac{3}{36}=\\dfrac16'} />
      <Card x={920} y={600} w={900} border={C.red} start={L(scene, 2, 0.35)} tag="B"><Tex tex={'\\dfrac16<\\dfrac15<\\dfrac14'} size={60} /></Card>
      <Mk x={1730} y={190} ok={false} start={L(scene, 0, 0.5)} />
      <Mk x={1730} y={620} ok={false} start={L(scene, 2, 0.8)} />
    </>
  );
};

// ============================================================ traps-three
const TrapsThree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const triOp = ease(f, L(scene, 0, 0.05), 12) * (1 - ease(f, L(scene, 1, 0.05), 12));
  const ringOp = ease(f, L(scene, 1, 0.05), 12);
  const tri: [number, number][] = [[480, 220], [240, 640], [720, 640]];
  const vals = ['1/3', '1/3', '1/3', '0', '0', '0'];
  const [x1x, x1y] = pos(0, RC.cx, RC.cy, RC.R), [x3x, x3y] = pos(2, RC.cx, RC.cy, RC.R);
  const cr = ease(f, L(scene, 1, 0.45), 10);
  return (
    <>
      <Svg>
        <g opacity={triOp}>
          {[[0, 1], [1, 2], [2, 0]].map(([a, b], i) => <line key={i} x1={tri[a][0]} y1={tri[a][1]} x2={tri[b][0]} y2={tri[b][1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" />)}
          {tri.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><circle r={62} fill="#fff" stroke="#b5bccd" strokeWidth={7} /><text textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900}>1/3</text></g>)}
          {[[0, 1], [1, 2], [2, 0]].map(([a, b], i) => <g key={i} transform={`translate(${(tri[a][0] + tri[b][0]) / 2} ${(tri[a][1] + tri[b][1]) / 2})`}><rect x={-70} y={-32} width={140} height={64} rx={14} fill="#fff" stroke={C.line} strokeWidth={3} /><text textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900}>1/9</text></g>)}
        </g>
        <g opacity={ringOp}>
          <Ring
            {...RC}
            nodes={range(6).map((k) => ({ txt: vals[k], txtSize: 48, ...(k < 3 ? { fill: 'rgba(255,193,60,0.25)', stroke: AMB } : {}) }))}
            edges={range(6).map((e) => (e < 2 ? { color: AMB, w: 16 } : {}))}
          >
            <line x1={x1x} y1={x1y} x2={x3x} y2={x3y} stroke={C.red} strokeWidth={7} strokeDasharray="12 12" opacity={cr} />
            <g transform={`translate(${(x1x + x3x) / 2} ${(x1y + x3y) / 2}) scale(${cr})`}><circle r={30} fill={C.red} /><path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={7} strokeLinecap="round" /></g>
          </Ring>
        </g>
      </Svg>
      <Card x={960} y={140} w={880} border={C.red} start={L(scene, 0, 0.3)} tag="D"><Tex tex={'\\dfrac19+\\dfrac19+\\dfrac19=\\dfrac13'} size={56} /></Card>
      <Card x={960} y={350} w={880} border={C.green} start={L(scene, 1, 0.55)}><Tex tex={'\\dfrac19+\\dfrac19=\\dfrac29'} size={56} /></Card>
      <Card x={960} y={560} w={880} border={C.red} start={L(scene, 2, 0.35)} tag="E"><Tex tex={'\\dfrac12\\times\\dfrac12=\\dfrac14\\ne\\dfrac12'} size={56} /></Card>
    </>
  );
};

// ============================================================ variant (row of five)
const LET = ['a', 'b', 'c', 'd', 'e'];
const RowFig: React.FC<{ y: number; x0?: number; dx?: number; r?: number; nodes?: NS[]; edges?: ES[]; txts?: (string | null)[] }> = ({ y, x0 = 300, dx = 330, r = 62, nodes = [], edges = [], txts = [] }) => (
  <>
    {range(4).map((e) => {
      const es = edges[e] ?? {};
      return <line key={e} x1={x0 + e * dx} y1={y} x2={x0 + (e + 1) * dx} y2={y} stroke={es.color ?? '#c9cfdc'} strokeWidth={es.w ?? 10} strokeLinecap="round" />;
    })}
    {range(5).map((k) => {
      const ns = nodes[k] ?? {};
      return (
        <g key={k} transform={`translate(${x0 + k * dx} ${y})`} opacity={ns.op ?? 1}>
          <circle r={r} fill="#fff" />
          <circle r={r} fill={ns.fill ?? '#fff'} stroke={ns.stroke ?? '#b5bccd'} strokeWidth={7} />
          <text textAnchor="middle" dominantBaseline="central" fontSize={txts[k] != null ? 60 : 56} fontWeight={900} fill={C.ink}>{txts[k] ?? LET[k]}</text>
        </g>
      );
    })}
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = ease(f, L(scene, 0, 0.1), 14);
  return (
    <>
      <Svg>
        <g opacity={o}>
          <RowFig y={250} edges={range(4).map((e) => (f >= L(scene, 1, 0.15 + e * 0.15) ? { color: AMB, w: 16 } : {}))} />
        </g>
      </Svg>
      <Lbl x={960} y={380} w={1200} align="center" size={44} weight={700} color={C.muted} start={L(scene, 0, 0.7)}>no link from e back to a</Lbl>
      <TexAt x={960} y={480} w={1200} size={68} start={L(scene, 0, 0.55)} tex={'a+b+c+d+e=10'} />
      <TexAt x={960} y={620} w={1200} size={68} start={L(scene, 1, 0.3)} tex={'ab+bc+cd+de=\\,?'} />
    </>
  );
};

// ============================================================ try2
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><RowFig y={200} x0={160} dx={200} r={52} /></Svg>
    <TexAt x={600} y={330} w={900} size={64} start={0} tex={'a+b+c+d+e=10'} />
    <TexAt x={600} y={450} w={900} size={64} start={0} tex={'ab+bc+cd+de=\\,?'} />
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VRH = [120, 100, 90], VCW = [250, 210];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const col = ease(f, L(scene, 0, 0.15), 10);
  const nodes = range(5).map((k): NS => (col > 0.3 ? { fill: k % 2 === 0 ? 'rgba(123,97,255,0.18)' : 'rgba(12,194,129,0.20)', stroke: k % 2 === 0 ? V : G } : {}));
  const vals = ease(f, L(scene, 3, 0.15), 8) > 0.3 ? ['0', '5', '5', '0', '0'] : [];
  const cells: { lab: React.ReactNode; t: number; opp?: boolean }[][] = [
    [{ lab: 'ab', t: L(scene, 1, 0.15) }, { lab: 'ad', t: L(scene, 1, 0.6), opp: true }],
    [{ lab: 'cb', t: L(scene, 1, 0.3) }, { lab: 'cd', t: L(scene, 1, 0.42) }],
    [{ lab: 'eb', t: L(scene, 1, 0.75), opp: true }, { lab: 'ed', t: L(scene, 1, 0.52) }],
  ];
  return (
    <>
      <Svg>
        <Hatch />
        <RowFig y={190} x0={300} dx={330} r={58} nodes={nodes} txts={vals} />
        <Boxes x0={300} y0={400} rh={VRH} cw={VCW} cells={cells} tOutline={L(scene, 1, 0.05)} tCuts={L(scene, 1, 0.08)} tLab={L(scene, 1, 0.1)} fs={48}
          rowLab={['a', 'c', 'e']} colLab={['b', 'd']} />
      </Svg>
      <TexAt x={1380} y={400} w={900} size={60} start={L(scene, 2, 0.25)} tex={'(a+c+e)+(b+d)=10'} />
      <TexAt x={1380} y={540} w={900} size={60} start={L(scene, 2, 0.6)} tex={'\\text{biggest: }5\\times5'} />
      <TexAt x={1380} y={680} w={900} size={84} color={C.green} start={L(scene, 3, 0.8)} tex={'5\\times5=25'} />
      <Chime at={L(scene, 3, 0.93)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = 0.1 * (1 - ease(f, L(scene, 1, 0.3), 60));
  const U = 1000, X0 = 860, Y0 = 250;
  const W = (0.5 + t) * U, H = (0.5 - t) * U;
  const ar = ease(f, L(scene, 0, 0.35), 14);
  return (
    <>
      <Svg>
        <Ring cx={340} cy={430} R={180} r={50} fs={44} nodes={range(6).map((k) => teamNode(k))} edges={range(6).map((e) => ({ two: [TEAM_COL(e), TEAM_COL(e + 1)] as [string, string], w: 8 }))} />
        <g opacity={ar}>
          <path d="M 640 430 L 780 430" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
          <path d="M 756 404 L 784 430 L 756 456" stroke={C.ink} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <rect x={X0 + 40} y={Y0} width={W} height={H} rx={6} fill="rgba(12,194,129,0.14)" stroke={C.ink} strokeWidth={7} opacity={ar} />
      </Svg>
      <TexAt x={1260} y={120} w={1100} size={52} start={L(scene, 0, 0.5)} tex={'\\text{total}\\le\\text{odd team}\\times\\text{even team}'} />
      <Card x={1420} y={330} w={440} start={L(scene, 1, 0.1)} size={44}>equal teams, then check you can reach it</Card>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-equal': SolEqual,
  'sol1-teams': SolTeams,
  'sol1-grid': SolGrid,
  'sol1-square': SolSquare,
  'sol1-reach': SolReach,
  'sol2-idea': Sol2Idea,
  'sol2-slide': Sol2Slide,
  'sol2-finish': Sol2Finish,
  'traps-equal': TrapsEqual,
  'traps-three': TrapsThree,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the big two-team ring, no answer. */
export const Thumb: React.FC = () => {
  const c = 310, R = 205, r = 66;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">it&apos;s <span style={{ color: C.red }}>1/6</span>?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        {range(6).map((e) => {
          const [ax, ay] = pos(e, c, c, R), [bx, by] = pos((e + 1) % 6, c, c, R);
          return (
            <g key={e}>
              <line x1={ax} y1={ay} x2={(ax + bx) / 2} y2={(ay + by) / 2} stroke={TEAM_COL(e)} strokeWidth={22} strokeLinecap="round" />
              <line x1={(ax + bx) / 2} y1={(ay + by) / 2} x2={bx} y2={by} stroke={TEAM_COL(e + 1)} strokeWidth={22} strokeLinecap="round" />
            </g>
          );
        })}
        {range(6).map((k) => {
          const [x, y] = pos(k, c, c, R);
          return (
            <g key={k} transform={`translate(${x} ${y})`}>
              <circle r={r} fill={TEAM_COL(k)} stroke="#fff" strokeWidth={8} />
              <text textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill="#fff"><Xs i={k + 1} fs={64} /></text>
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};

void CH; void fadeUp;
