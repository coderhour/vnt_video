import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Choices, Mark } from '../../lib/ui';
import { AnswerChip, Card, Chip, DCOL, Dot, FAINT, type Geo, GREEN, L, Lbl, Mk, NEUTRAL, P, PURPLE, RED, SLUG, SvgMk, TEAL, TexRow, TICK, win } from './parts';

export { SLUG };
const r = String.raw;
const INEQ = r`|x-1|+|y+2|\le 3`;
const INEQ2 = r`|x+5|+|y-2|\le 4`;
const AMBER = C.amber;

const G: Geo = { ox: 382, oy: 304, u: 58, m: 0 }; // x -4..6, y -7..3, center (1, -2)
const XR: [number, number] = [-4, 6];
const YR: [number, number] = [-6, 2];
const GV: Geo = { ox: 730, oy: 536, u: 58, m: 0 }; // x -10..0, y -3..7, center (-5, 2)
const XRV: [number, number] = [-10, 0];
const YRV: [number, number] = [-3, 7];

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>;
const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  return <g opacity={win(f, a, b)}>{children}</g>;
};

/** Labelled integer grid: faint dots at every point, axes through 0 where 0 is in range. */
const Board: React.FC<{ g: Geo; xr: [number, number]; yr: [number, number]; start?: number; end?: number }> = ({ g, xr, yr, start = -8, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [x0] = P(g, xr[0] - 0.75, 0);
  const [x1] = P(g, xr[1] + 0.75, 0);
  const [, ya] = P(g, 0, yr[0] - 0.75);
  const [, yb] = P(g, 0, yr[1] + 0.75);
  const col = TEAL;
  return (
    <g opacity={o}>
      {range(xr[1] - xr[0] + 1).flatMap((i) => range(yr[1] - yr[0] + 1).map((j) => { const [cx, cy] = P(g, xr[0] + i, yr[0] + j); return <circle key={`${i}-${j}`} cx={cx} cy={cy} r={4.5} fill={FAINT} />; }))}
      <line x1={x0} y1={g.oy} x2={x1} y2={g.oy} stroke={col} strokeWidth={5} strokeLinecap="round" />
      <line x1={g.ox} y1={ya} x2={g.ox} y2={yb} stroke={col} strokeWidth={5} strokeLinecap="round" />
      <path d={`M ${x1 + 6} ${g.oy} l -18 -10 l 0 20 z`} fill={col} />
      <path d={`M ${g.ox} ${yb - 6} l -10 18 l 20 0 z`} fill={col} />
      <text x={x1 + 20} y={g.oy + 16} fontSize={48} fontWeight={900} fontStyle="italic" fill={col}>x</text>
      <text x={g.ox + 20} y={yb + 4} fontSize={48} fontWeight={900} fontStyle="italic" fill={col}>y</text>
    </g>
  );
};

/** Dots of one step-count ring around (cx, cy), straight ones first, then the splits. */
const ring = (cx: number, cy: number, d: number, part: 'all' | 'straight' | number = 'all'): [number, number][] => {
  if (d === 0) return [[cx, cy]];
  const out: [number, number][] = [];
  if (part === 'all' || part === 'straight') out.push([cx + d, cy], [cx - d, cy], [cx, cy + d], [cx, cy - d]);
  for (let a = d - 1; a >= 1; a--) if (part === 'all' || part === a) out.push([cx + a, cy + d - a], [cx - a, cy + d - a], [cx + a, cy - d + a], [cx - a, cy - d + a]);
  return out;
};
const SOL: [number, number][] = range(11).flatMap((i) => range(11).map((j): [number, number] => [i - 4, j - 7])).filter(([x, y]) => Math.abs(x - 1) + Math.abs(y + 2) <= 3);

const Q = (s: string) => <span style={{ fontWeight: 800 }}>{s}</span>;
void Q;
const RING_TXT = (d: number, n: number) => String.raw`${d}\text{ step${d === 1 ? '' : 's'}: }\ ${d >= 2 ? Array(d).fill(4).join('+') + '=' : ''}${n}`;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = Math.sin((f / 30) * Math.PI * 2) * 5;
  const pc = pop(f, L(scene, 0, 0.3), 30);
  return (
    <>
      <Svg>
        <Fade a={L(scene, 0, 0.3)}>
          <line x1={720} y1={330} x2={840} y2={390} stroke={NEUTRAL} strokeWidth={5} strokeDasharray="10 9" />
          <line x1={1230} y1={330} x2={1080} y2={390} stroke={NEUTRAL} strokeWidth={5} strokeDasharray="10 9" />
        </Fade>
        {[900, 960, 1020].map((x, i) => <circle key={x} cx={x} cy={670} r={36 * pop(f, L(scene, 0, 0.45 + i * 0.1), 30)} fill={AMBER} stroke="#fff" strokeWidth={5} />)}
      </Svg>
      <TexRow x={300} y={260} tex={r`|x-1|`} start={L(scene, 0, 0.1)} size={104} box={TEAL} />
      <TexRow x={1240} y={260} tex={r`|y+2|`} start={L(scene, 0, 0.2)} size={104} box={PURPLE} />
      <div style={{ position: 'absolute', left: 840, top: 280, width: 240, height: 240, borderRadius: 120, background: AMBER, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, transform: `scale(${pc})`, boxShadow: '0 16px 40px rgba(245,158,11,0.35)' }}>3</div>
      <Lbl x={960} y={540} w={400} align="center" start={L(scene, 0, 0.35)} size={54} color={C.muted}>one budget</Lbl>
      {f >= L(scene, 0, 0.8) && <Lbl x={1480} y={560 + q} w={200} align="center" start={L(scene, 0, 0.8)} size={150} color={C.violet} weight={900}>?</Lbl>}
    </>
  );
};

// ============================================================ question
const CH = ['16', '24', '25', '28', '49'];
const Question: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={110} y={140} start={0} size={56} w={1700}>How many pairs of integers (x, y) make this true?</Lbl>
    <TexRow x={960} w={1700} y={310} tex={INEQ} start={L(scene, 0, 0.3)} size={110} />
    <Choices x={130} y={620} start={(i) => L(scene, 3, 0.08 + i * 0.17)} items={CH} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Chip x={400} y={130} start={L(scene, 0, 0.15)} color={TEAL} size={56}>x, y = …, −2, −1, 0, 1, 2, …</Chip>
    <TexRow x={560} y={260} tex={r`(x,y)=(2,0)`} start={L(scene, 1, 0.1)} size={70} />
    <TexRow x={560} y={370} tex={r`|2-1|=1`} start={L(scene, 1, 0.5)} size={70} />
    <TexRow x={560} y={480} tex={r`|0+2|=2`} start={L(scene, 1, 0.78)} size={70} />
    <TexRow x={560} y={600} tex={r`1+2=3`} start={L(scene, 2, 0.15)} size={80} />
    <Mk x={1000} y={615} ok start={L(scene, 2, 0.25)} />
    <div style={{ position: 'absolute', left: 560, top: 730, fontSize: 56, ...(win(useCurrentFrame(), L(scene, 2, 0.55)) <= 0 ? { opacity: 0 } : {}) }}>
      <Mark on={L(scene, 2, 0.6)}>≤ 3 includes exactly 3</Mark>
    </div>
  </>
);

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={110} y={125} start={0} size={52} w={1400}>How many pairs of integers (x, y) make this true?</Lbl>
    <TexRow x={110} y={250} tex={INEQ} start={0} size={90} />
    <Choices x={110} y={480} start={() => 0} items={CH} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-steps
const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gs = L(scene, 3, 0.05);
  const nl = (v: number) => 520 + v * 90; // x number line: value 1 at 610
  const vl = (v: number) => 480 - v * 70; // y line: -2 at 620
  const [cx, cy] = P(G, 1, -2);
  const [wx, wy] = P(G, 3, -2);
  const [ex, ey] = P(G, 3, -1);
  return (
    <>
      <Lbl x={960} y={130} w={1700} align="center" start={L(scene, 0, 0.35)} end={L(scene, 3, 0)} size={64} color={C.violet}>absolute value = distance</Lbl>
      {/* number line for x */}
      <Svg>
        <Fade a={L(scene, 1, 0.1)} b={L(scene, 3, 0)}>
          <line x1={nl(-2)} y1={420} x2={nl(5)} y2={420} stroke={TEAL} strokeWidth={6} strokeLinecap="round" />
          {range(8).map((i) => <circle key={i} cx={nl(i - 2)} cy={420} r={9} fill={TEAL} />)}
        </Fade>
        <Fade a={L(scene, 1, 0.55)} b={L(scene, 3, 0)}><circle cx={nl(1)} cy={420} r={22} fill={AMBER} stroke="#fff" strokeWidth={5} /></Fade>
        <Fade a={L(scene, 2, 0.1)} b={L(scene, 3, 0)}>
          <line x1={1500} y1={vl(-4)} x2={1500} y2={vl(1)} stroke={PURPLE} strokeWidth={6} strokeLinecap="round" />
          {range(6).map((i) => <circle key={i} cx={1500} cy={vl(i - 4)} r={9} fill={PURPLE} />)}
        </Fade>
        <Fade a={L(scene, 2, 0.6)} b={L(scene, 3, 0)}><circle cx={1500} cy={vl(-2)} r={22} fill={AMBER} stroke="#fff" strokeWidth={5} /></Fade>
        <Board g={G} xr={XR} yr={YR} start={gs} />
        {f >= L(scene, 3, 0.5) && <Dot g={G} x={1} y={-2} start={L(scene, 3, 0.5)} r={20} fill={AMBER} stroke="#fff" />}
        <Fade a={L(scene, 4, 0.3)}>
          <line x1={cx} y1={cy} x2={wx} y2={wy} stroke={AMBER} strokeWidth={8} strokeLinecap="round" />
          <line x1={wx} y1={wy} x2={ex} y2={ey} stroke={AMBER} strokeWidth={8} strokeLinecap="round" />
        </Fade>
        <Dot g={G} x={3} y={-1} start={L(scene, 4, 0.35)} r={16} fill={DCOL[3]} stroke="#fff" />
      </Svg>
      <TexRow x={nl(-2) - 10} y={225} tex={r`|x-1|`} start={L(scene, 1, 0.1)} end={L(scene, 3, 0)} size={72} color={TEAL} />
      <Lbl x={nl(-2) - 10} y={470} start={L(scene, 1, 0.55)} end={L(scene, 3, 0)} size={50} w={700}>steps from 1</Lbl>
      <Lbl x={nl(1)} y={330} align="center" start={L(scene, 1, 0.55)} end={L(scene, 3, 0)} size={52} w={60} color={AMBER}>1</Lbl>
      <TexRow x={1180} y={250} tex={r`|y+2|`} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} size={72} color={PURPLE} />
      <Lbl x={1020} y={470} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} size={50} w={300}>steps from −2</Lbl>
      <Lbl x={1530} y={vl(-2) - 28} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} size={52} w={120} color={AMBER}>−2</Lbl>
      <TexRow x={960} y={110} tex={INEQ} start={L(scene, 3, 0.1)} size={72} />
      <Lbl x={cx + 36} y={cy + 8} start={L(scene, 3, 0.55)} size={48} color={AMBER} w={300}>(1, −2)</Lbl>
      <Lbl x={960} y={240} start={L(scene, 3, 0.6)} size={52} color={C.muted} w={800}>center</Lbl>
      <TexRow x={960} y={330} tex={r`2+1=3\text{ steps}`} start={L(scene, 4, 0.55)} size={68} color={DCOL[3]} />
      <Lbl x={960} y={450} start={L(scene, 4, 0.7)} size={52} w={800}>3 steps or fewer</Lbl>
    </>
  );
};

// ============================================================ sol1-rings
const NR = [1, 4, 8, 12];
const Rings: SceneComponent = ({ scene }) => {
  const dotStart = (d: number, part: 'straight' | number, k: number) => {
    if (d === 0) return L(scene, 0, 0.3);
    if (d === 1) return L(scene, 1, 0.15 + k * 0.09);
    if (d === 2) return part === 'straight' ? L(scene, 2, 0.12 + k * 0.05) : L(scene, 2, 0.55 + k * 0.05);
    return part === 'straight' ? L(scene, 3, 0.12 + k * 0.05) : part === 2 ? L(scene, 3, 0.55 + k * 0.05) : L(scene, 4, 0.1 + k * 0.05);
  };
  const parts: [number, 'straight' | number][] = [[0, 'straight'], [1, 'straight'], [2, 'straight'], [2, 1], [3, 'straight'], [3, 2], [3, 1]];
  const rowLine = [0, 1, 2, 4];
  return (
    <>
      <Svg>
        <Board g={G} xr={XR} yr={YR} start={-8} />
        {parts.map(([d, part]) => ring(1, -2, d, d === 0 ? 'all' : part).map(([x, y], k) => <Dot key={`${d}-${part}-${k}`} g={G} x={x} y={y} start={dotStart(d, part, k)} r={d === 0 ? 20 : 15} fill={DCOL[d]} stroke={d === 0 ? '#fff' : undefined} />))}
      </Svg>
      {NR.map((n, d) => <TexRow key={d} x={950} y={130 + d * 105} tex={RING_TXT(d, n)} start={L(scene, rowLine[d], 0.7)} size={64} color={DCOL[d]} />)}
      <TexRow x={950} y={600} tex={r`1+4+8+12`} start={L(scene, 5, 0.45)} end={L(scene, 6, 0.12)} size={72} />
      <TexRow x={950} y={600} tex={r`1+4+8+12=25`} start={L(scene, 6, 0.12)} size={72} />
      <AnswerChip x={950} y={710} value="25 · C" start={L(scene, 6, 0.8)} size={96} />
    </>
  );
};

// ============================================================ sol2
const GRP = (x: number) => Math.abs(x - 1);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lineOf = (d: number) => 1 + d; // |x-1| = d, spoken on line 1 + d
  const lit = (d: number) => L(scene, lineOf(d), 0.45);
  const colH = (x: number) => 7 - 2 * GRP(x);
  const rows: [number, string, string][] = [[0, r`x=1:\ 7`, ''], [1, r`x=0,\ 2:\ 5+5=10`, ''], [2, r`x=-1,\ 3:\ 3+3=6`, ''], [3, r`x=-2,\ 4:\ 1+1=2`, '']];
  return (
    <>
      <Svg>
        <Board g={G} xr={XR} yr={YR} start={-8} />
        {SOL.map(([x, y], i) => {
          const d = GRP(x);
          const on = f >= lit(d);
          const [cx, cy] = P(G, x, y);
          const s = pop(f, L(scene, 0, 0.1 + (i % 25) * 0.02), 30);
          return <circle key={i} cx={cx} cy={cy} r={(on ? 17 : 12) * s} fill={on ? DCOL[d] : NEUTRAL} />;
        })}
      </Svg>
      {range(7).map((i) => {
        const x = [1, 0, 2, -1, 3, -2, 4][i];
        const [px, py] = P(G, x, -7.2);
        return <Lbl key={x} x={px} y={py - 28} w={60} align="center" start={lit(GRP(x)) + 4} size={48} color={DCOL[GRP(x)]}>{colH(x)}</Lbl>;
      })}
      {rows.map(([d, tex]) => <TexRow key={d} x={950} y={150 + d * 110} tex={tex} start={lit(d) + 6} size={62} color={DCOL[d]} />)}
      <TexRow x={950} y={620} tex={r`7+10+6+2=25`} start={L(scene, 5, 0.3)} size={78} />
      <Card x={950} y={740} w={880} start={L(scene, 6, 0.5)} color={C.violet} size={46}>one short list for each column</Card>
    </>
  );
};

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const sA = L(scene, 0, 0), sB = L(scene, 2, 0), sD = L(scene, 3, 0), sE = L(scene, 4, 0);
  const tag = (txt: string, a: number, b?: number) => <Chip x={950} y={130} start={a + 4} end={b} color={RED} solid size={64}>{txt}</Chip>;
  const inSol = (x: number, y: number) => Math.abs(x - 1) + Math.abs(y + 2) <= 3;
  const rowN = (y: number) => 7 - 2 * Math.abs(y + 2);
  const sq: [number, number][] = range(7).flatMap((i) => range(7).map((j): [number, number] => [i - 2, j - 5]));
  const [rx] = P(G, 6, 0);
  return (
    <>
      <Svg>
        {/* A: 16 */}
        <Board g={G} xr={XR} yr={YR} start={sA} end={sB} />
        <Fade a={sA} b={sB}>
          {SOL.map(([x, y], i) => {
            const top = y >= -2;
            return <Dot key={i} g={G} x={x} y={y} start={top ? L(scene, 0, 0.45 + (y + 2) * 0.1) : L(scene, 1, 0.58 + (-y - 3) * 0.05)} r={14} fill={top ? AMBER : RED} />;
          })}
        </Fade>
        {/* B: 24 */}
        <Board g={G} xr={XR} yr={YR} start={sB} end={sD} />
        <Fade a={sB} b={sD}>
          {SOL.filter(([x, y]) => !(x === 1 && y === -2)).map(([x, y], i) => <Dot key={i} g={G} x={x} y={y} start={sB + 4} r={14} fill={C.primary} />)}
          <Dot g={G} x={1} y={-2} start={sB + 4} end={L(scene, 2, 0.8)} r={18} fill={RED} hollow />
          <Dot g={G} x={1} y={-2} start={L(scene, 2, 0.8)} r={18} fill={GREEN} stroke="#fff" />
        </Fade>
        {/* D: 28 */}
        <Board g={G} xr={XR} yr={YR} start={sD} end={sE} />
        <Fade a={sD} b={sE}>
          {SOL.map(([x, y], i) => <Dot key={i} g={G} x={x} y={y} start={sD + 4} r={14} fill={C.primary} />)}
          {ring(1, -2, 4).map(([x, y], i) => <Dot key={`r${i}`} g={G} x={x} y={y} start={L(scene, 3, 0.62) + i * 2} r={15} fill={RED} hollow />)}
        </Fade>
        {/* E: 49 */}
        <Board g={G} xr={XR} yr={YR} start={sE} />
        <Fade a={sE}>
          <polygon points={[[-2.5, 1.5], [4.5, 1.5], [4.5, -5.5], [-2.5, -5.5]].map(([x, y]) => P(G, x, y).join(',')).join(' ')} fill={`${RED}12`} stroke={RED} strokeWidth={6} strokeLinejoin="round" opacity={ease(useCurrentFrame(), L(scene, 4, 0.15), 24)} />
          {sq.map(([x, y], i) => <Dot key={i} g={G} x={x} y={y} start={L(scene, 4, 0.2) + Math.round(i * 0.4)} r={13} fill={inSol(x, y) ? C.primary : RED} />)}
          <SvgMk g={G} x={4} y={1} ok={false} start={L(scene, 5, 0.25)} r={22} />
        </Fade>
      </Svg>
      {/* A text */}
      {tag('A · 16', sA, sB)}
      <Lbl x={950} y={250} start={L(scene, 0, 0.5)} end={sB} size={50} color={AMBER} w={900}>middle row and rows above</Lbl>
      {[1, 0, -1, -2].map((y, i) => <Lbl key={y} x={rx + 155} y={P(G, 0, y)[1] - 28} start={L(scene, 1, 0.05 + i * 0.09)} end={sB} size={48} color={AMBER} w={70}>{rowN(y)}</Lbl>)}
      <TexRow x={950} y={340} tex={r`7+5+3+1=16`} start={L(scene, 1, 0.42)} end={sB} size={66} color={AMBER} />
      {[-3, -4, -5].map((y) => <Lbl key={y} x={rx + 155} y={P(G, 0, y)[1] - 28} start={L(scene, 1, 0.65)} end={sB} size={48} color={RED} w={70}>{rowN(y)}</Lbl>)}
      <TexRow x={950} y={470} tex={r`5+3+1=9\text{ more}`} start={L(scene, 1, 0.78)} end={sB} size={66} color={RED} />
      {/* B text */}
      {tag('B · 24', sB, sD)}
      <Lbl x={950} y={250} start={L(scene, 2, 0.35)} end={sD} size={50} color={RED} w={900}>the center is left out</Lbl>
      <TexRow x={950} y={350} tex={r`0+0=0\le 3`} start={L(scene, 2, 0.65)} end={sD} size={66} />
      <Mk x={1470} y={362} ok start={L(scene, 2, 0.72)} end={sD} />
      <Lbl x={950} y={470} start={L(scene, 2, 0.82)} end={sD} size={50} color={GREEN} w={900}>the center counts</Lbl>
      {/* D text */}
      {tag('D · 28', sD, sE)}
      <Lbl x={950} y={250} start={L(scene, 3, 0.4)} end={sE} size={50} color={C.primary} w={900}>every dot within 3 steps</Lbl>
      <Lbl x={950} y={340} start={L(scene, 3, 0.65)} end={sE} size={50} color={RED} w={900}>the next ring is 4 steps</Lbl>
      <TexRow x={950} y={430} tex={r`4>3`} start={L(scene, 3, 0.8)} end={sE} size={70} color={RED} />
      <Mk x={1180} y={445} ok={false} start={L(scene, 3, 0.85)} end={sE} />
      {/* E text */}
      {tag('E · 49', sE)}
      <TexRow x={950} y={250} tex={r`7\times 7=49`} start={L(scene, 4, 0.6)} size={72} />
      <Lbl x={950} y={360} start={L(scene, 4, 0.75)} size={48} color={RED} w={900}>red dots are over budget</Lbl>
      <Lbl x={P(G, 4, 1)[0] + 34} y={P(G, 4, 1)[1] - 80} start={L(scene, 5, 0.25)} size={48} color={RED} w={200}>(4, 1)</Lbl>
      <TexRow x={950} y={470} tex={r`|4-1|+|1+2|=3+3=6`} start={L(scene, 5, 0.42)} size={58} />
      <Lbl x={950} y={580} start={L(scene, 5, 0.75)} size={52} color={RED} w={900}>6 steps is too many</Lbl>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={960} w={1800} y={260} tex={INEQ2} start={L(scene, 0, 0.3)} size={104} />
    <Lbl x={960} y={470} w={1700} align="center" start={L(scene, 1, 0.1)} size={62}>How many pairs of integers (x, y) fit?</Lbl>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={110} y={260} tex={INEQ2} start={0} size={96} />
    <Lbl x={110} y={450} start={0} size={56} w={1300}>How many pairs of integers (x, y) fit?</Lbl>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VariantAnswer: SceneComponent = ({ scene }) => {
  const st = (d: number, part: 'straight' | number, k: number) => {
    if (d === 4) return part === 'straight' ? L(scene, 2, 0.12 + k * 0.04) : L(scene, 2, 0.4 + (3 - (part as number)) * 0.15 + k * 0.03);
    if (d === 0) return L(scene, 0, 0.55);
    return L(scene, 1, 0.1 + d * 0.1 + k * 0.01);
  };
  const parts: [number, 'straight' | number][] = [[0, 'straight'], [1, 'straight'], [2, 'straight'], [2, 1], [3, 'straight'], [3, 2], [3, 1], [4, 'straight'], [4, 3], [4, 2], [4, 1]];
  const NV = [1, 4, 8, 12, 16];
  return (
    <>
      <Svg>
        <Board g={GV} xr={XRV} yr={YRV} start={L(scene, 0, 0.1)} />
        {parts.map(([d, part]) => ring(-5, 2, d, d === 0 ? 'all' : part).map(([x, y], k) => <Dot key={`${d}-${part}-${k}`} g={GV} x={x} y={y} start={st(d, part, k)} r={d === 0 ? 20 : 15} fill={DCOL[d]} stroke={d === 0 ? '#fff' : undefined} />))}
      </Svg>
      <Lbl x={150} y={735} start={L(scene, 0, 0.6)} size={48} color={DCOL[0]} w={400}>center (−5, 2)</Lbl>
      {NV.map((n, d) => <TexRow key={d} x={950} y={120 + d * 100} tex={RING_TXT(d, n)} start={d < 4 ? L(scene, 1, 0.55 + d * 0.1) : L(scene, 2, 0.85)} size={62} color={DCOL[d]} />)}
      <TexRow x={950} y={650} tex={r`1+4+8+12+16`} start={L(scene, 3, 0.45)} end={L(scene, 4, 0.12)} size={68} />
      <TexRow x={950} y={650} tex={r`1+4+8+12+16=41`} start={L(scene, 4, 0.12)} size={68} />
      <AnswerChip x={950} y={760} value="41" start={L(scene, 4, 0.7)} size={90} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Board g={G} xr={XR} yr={YR} start={4} />
      {[0, 1, 2, 3].map((d) => ring(1, -2, d).map(([x, y], k) => <Dot key={`${d}-${k}`} g={G} x={x} y={y} start={L(scene, 0, 0.25 + d * 0.15) + k} r={d === 0 ? 20 : 15} fill={DCOL[d]} stroke={d === 0 ? '#fff' : undefined} />))}
    </Svg>
    <TexRow x={950} y={180} tex={r`|x-1|=\text{distance}`} start={L(scene, 0, 0.15)} size={68} />
    <Card x={950} y={340} w={880} start={L(scene, 0, 0.45)} color={C.violet} size={52}>center first, then ring by ring</Card>
    <SignOff start={L(scene, 1, 0.1)} text="See you next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-steps': Steps,
  'sol1-rings': Rings,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;


/** Thumb: the inequality over a blank grid with a few scattered dots and a "?". No center, no diamond, never the answer. */
export const Thumb: React.FC = () => {
  const g: Geo = { ox: 260, oy: 230, u: 38, m: 0 };
  const pts: [number, number][] = [[3, -1], [-2, -4], [5, -3], [0, 2], [-4, 1]];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Who</span>, <span key="b" style={{ color: C.red }}>fits?</span>]}>
      <div style={{ position: 'relative', width: 600, height: 650 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap', lineHeight: 1.15 }}>
          <Tex2 tex={r`|x-1|+`} /><Tex2 tex={r`|y+2|\le 3`} />
        </div>
        <svg style={{ position: 'absolute', left: 0, top: 170 }} width={600} height={480} viewBox="0 0 600 480">
          {range(11).flatMap((i) => range(11).map((j) => { const [cx, cy] = P(g, i - 5, j - 5); return <circle key={`${i}-${j}`} cx={cx - 20} cy={cy + 20} r={7} fill={FAINT} />; }))}
          {pts.map(([x, y], i) => <circle key={i} cx={P(g, x, y)[0] - 20} cy={P(g, x, y)[1] + 20} r={15} fill={PURPLE} />)}
        </svg>
        <div style={{ position: 'absolute', left: 455, top: 300, fontSize: 190, fontWeight: 900, color: C.violet }}>?</div>
      </div>
    </ThumbFrame>
  );
};
import { Tex } from '../../lib/Tex';
const Tex2: React.FC<{ tex: string }> = ({ tex }) => <Tex tex={tex} size={64} />;
