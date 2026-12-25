import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { BrandMark, SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import { Ab, Brace, Card, ChRow, Cross, DRow, Dot, Gap, Lbl, NEVER, ON, OR, PU, GR, RD, SLUG, Svg, TICK, CHIME, Tile, TileRow, Trio, TY, tx, tx8, win, add, type Win } from './parts';

export { SLUG };
const L = at;
const Q1 = 'Choose some of the numbers from 1 to 10.';

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const xs = (n: number) => [0, 660, 960, 1260][n];
  return (
    <>
      <TileRow y={240} bob={(n) => L(scene, 0, 0) + (n - 1) * 5} />
      {[1, 2, 3].map((n) => <Tile key={n} n="?" blank x={xs(n)} y={640} start={L(scene, 1, 0.05 + 0.08 * n)} />)}
      <Svg><Trio a={1} b={2} c={3} xf={xs} top={580} start={L(scene, 1, 0.3)} /></Svg>
      <Lbl x={960} y={345} start={L(scene, 1, 0.35)} size={64} color={PU}>equal steps</Lbl>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={130} w={1720} start={ON} style={{ fontSize: 52, fontWeight: 700 }}>
        <div>{Q1}</div>
        <div>
          What is the <Mark on={L(scene, 1, 0.25)}>fewest</Mark> numbers you must choose <Mark on={L(scene, 1, 0.5)}>to be sure</Mark> that three of them form an <Mark on={L(scene, 1, 0.75)}>arithmetic sequence</Mark>?
        </div>
      </Card>
      <TileRow y={480} s={90} bob={(n) => L(scene, 0, 0.05) + (n - 1) * 4} />
      <ChRow x={285} y={610} start={(i) => L(scene, 2, 0.04 + 0.14 * i)} pulseAt={(i) => L(scene, 2, 0.04 + 0.14 * i)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const g: Record<number, Win> = { 4: [[L(scene, 1, 0.3)]], 7: [[L(scene, 1, 0.5)]] };
  const p: Record<number, Win> = { 2: [[L(scene, 0, 0.35)]], 5: [[L(scene, 0, 0.45)]], 8: [[L(scene, 0, 0.55)]] };
  return (
    <>
      <TileRow g={g} p={p} />
      <Svg><Trio a={2} b={5} c={8} start={L(scene, 0, 0.6)} label="+3" /></Svg>
      <Lbl x={960} y={120} start={L(scene, 0, 0.05)} size={58}>arithmetic sequence = equal steps</Lbl>
      <Lbl x={1560} y={250} start={L(scene, 1, 0.6)} size={52} color={GR}>any order</Lbl>
      <Lbl x={885} y={650} start={L(scene, 2, 0)} size={56} color={PU}>equal-step trio</Lbl>
      <Lbl x={540} y={725} start={L(scene, 2, 0.15)} size={56} color={C.muted}><span style={{ textDecoration: 'line-through', textDecorationColor: RD, textDecorationThickness: 7 }}>a lucky choice</span></Lbl>
      <Ab x={1260} y={710} start={L(scene, 2, 0.45)} align="center" style={{ border: `6px solid ${PU}`, borderRadius: 22, padding: '4px 30px', fontSize: 56, fontWeight: 900 }}>EVERY choice</Ab>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={130} w={1720} start={ON} style={{ fontSize: 46, fontWeight: 700 }}>
      {Q1} What is the fewest numbers you must choose to be sure that three of them form an arithmetic sequence?
    </Card>
    <ChRow x={100} y={400} start={() => ON} />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

// ============================================================ sol1-build
const SolBuild: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gs: [number, number][] = [[1, L(scene, 1, 0.1)], [2, L(scene, 1, 0.25)], [4, L(scene, 2, 0.1)], [5, L(scene, 2, 0.3)], [10, L(scene, 5, 0.1)]];
  const g: Record<number, Win> = {}, b: Record<number, Win> = {};
  gs.forEach(([n, t]) => add(g, n, [t]));
  ([[3, 1, 0.5], [6, 3, 0.15], [7, 3, 0.6], [8, 4, 0.15], [9, 4, 0.6]] as const).forEach(([n, l, t]) => add(b, n, [L(scene, l, t)]));
  const cnt = gs.filter(([, t]) => f >= t + 4).length;
  const T = (a: number, bb: number, c: number, l: number, t0: number, t1: number, lab: string) => <Trio a={a} b={bb} c={c} start={L(scene, l, t0)} end={L(scene, l, t1)} label={lab} />;
  return (
    <>
      <TileRow g={g} b={b} />
      <Svg>
        {T(1, 2, 3, 1, 0.35, 0.97, '+1')}
        {T(4, 5, 6, 3, 0.05, 0.5, '+1')}
        {T(1, 4, 7, 3, 0.55, 0.97, '+3')}
        {T(2, 5, 8, 4, 0.05, 0.5, '+3')}
        {T(1, 5, 9, 4, 0.55, 0.97, '+4')}
      </Svg>
      <Lbl x={100} y={125} start={L(scene, 0, 0.1)} size={54} align="left">Goal: no equal-step trio</Lbl>
      <Lbl x={1480} y={125} start={L(scene, 1, 0.05)} size={54} align="left" color={GR}>dodging: {cnt}</Lbl>
      <Lbl x={960} y={655} start={L(scene, 5, 0.4)} size={60} color={GR}>1, 2, 4, 5, 10 dodge</Lbl>
      <Lbl x={960} y={725} start={L(scene, 5, 0.7)} size={60}>5 is not enough</Lbl>
    </>
  );
};

// ============================================================ sol1-halves
const CUT = 960;
const D = -150;
const SolHalves: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Record<number, Win> = {}, b: Record<number, Win> = {};
  const flip = L(scene, 4, 0.08);
  [1, 2, 4, 5].forEach((n) => add(g, n, [L(scene, 2, 0.58), flip - 6]));
  add(b, 3, [L(scene, 2, 0.58), flip - 6]);
  const tagTxt: Record<number, string> = { 6: '4-5-6', 7: '1-4-7', 8: '2-5-8', 9: '1-5-9' };
  const tags: [number, number][] = [[6, 0.1], [7, 0.3], [8, 0.5], [9, 0.7]];
  tags.forEach(([n, t]) => add(b, n, [L(scene, 3, t), flip - 6]));
  [10, 9, 7, 6].forEach((n) => add(g, n, [flip + 6]));
  [8, 5, 4, 3, 2].forEach((n) => add(b, n, [flip + 6]));
  const o: Record<number, Win> = { 10: [[L(scene, 3, 0.8), flip - 6]], 1: [[flip + 6]] };
  const cut = ease(f, L(scene, 0, 0.05), 20);
  const mini = [[1, 2, 3, 4, 0, 2], [1, 2, 3, 5, 0, 2], [1, 3, 4, 5, 1, 3], [2, 3, 4, 5, 1, 3]];
  return (
    <>
      <TileRow y={TY + D} g={g} b={b} o={o} bob={(n) => (n === 3 ? L(scene, 2, 0.02) : undefined)} />
      <Svg>
        <line x1={CUT} y1={440 + D} x2={CUT} y2={440 + D + 240 * cut} stroke={C.muted} strokeWidth={6} strokeDasharray="14 12" />
      </Svg>
      {tags.map(([n, t]) => <Lbl key={n} x={tx(n)} y={430 + D} start={L(scene, 3, t + 0.05)} end={flip - 6} size={48} color={PU}>{tagTxt[n]}</Lbl>)}
      <Lbl x={585} y={668 + D} start={L(scene, 0, 0.3)} size={52} color={C.muted}>low half</Lbl>
      <Lbl x={1335} y={668 + D} start={L(scene, 0, 0.5)} size={52} color={C.muted}>high half</Lbl>
      <Lbl x={585} y={735 + D} start={L(scene, 1, 0.1)} end={L(scene, 2, 0.05)} size={52}>5? no</Lbl>
      <DRow d={[null, null, null, null]} x={585 - 160} y={795 + D} s={64} start={L(scene, 1, 0.4)} end={L(scene, 2, 0.05)} />
      <DRow d={[1, 2, 4, 5]} x={585 - 160} y={795 + D} s={64} start={L(scene, 2, 0.58)} end={L(scene, 3, 0.05)} />
      {mini.map(([a, bb, c, d, i, j], k) => (
        <DRow key={k} d={[a, bb, c, d]} x={215 + (k % 2) * 370} y={600 + Math.floor(k / 2) * 100} s={72} br={[[i, j]]} start={L(scene, 2, 0.08 + 0.1 * k)} end={L(scene, 2, 0.54)} />
      ))}
      <Lbl x={1335} y={735 + D} start={L(scene, 3, 0.85)} end={flip - 6} size={52} color={RD}>need 2 more</Lbl>
      <Lbl x={960} y={735 + D} start={L(scene, 4, 0.35)} end={L(scene, 4, 0.72)} size={56} color={RD}>4 + 2 fails · 2 + 4 fails</Lbl>
      <Lbl x={960} y={735 + D} start={L(scene, 4, 0.78)} size={80} color={GR} weight={900}>3 + 3</Lbl>
    </>
  );
};

// ============================================================ sol1-table
const xt = tx;
const RY = 400;
const CASES = [
  { t: [1, 4, 5], bl: [[6, '4-5-6'], [7, '1-4-7'], [9, '1-5-9']] as [number, string][], open: [8, 10], arc: null as null | [number, number, number, string] },
  { t: [1, 2, 4], bl: [[6, '2-4-6'], [7, '1-4-7']] as [number, string][], open: [8, 9, 10], arc: [8, 9, 10, '+1'] as [number, number, number, string] },
  { t: [1, 2, 5], bl: [[8, '2-5-8'], [9, '1-5-9']] as [number, string][], open: [6, 7, 10], arc: [2, 6, 10, '+4'] as [number, number, number, string] },
  { t: [2, 3, 5], bl: [[7, '3-5-7'], [8, '2-5-8']] as [number, string][], open: [6, 9, 10], arc: [3, 6, 9, '+3'] as [number, number, number, string] },
  { t: [2, 4, 5], bl: [[6, '2-4-6'], [8, '2-5-8']] as [number, string][], open: [7, 9, 10], arc: [5, 7, 9, '+2'] as [number, number, number, string] },
  { t: [1, 3, 4], bl: [[7, '1-4-7']] as [number, string][], open: [6, 8, 9, 10], arc: null as null | [number, number, number, string] },
];
const cardPos = (i: number) => ({ x: [150, 700, 1250][i % 3], y: [540, 690][Math.floor(i / 3)] });
const LOWTRIOS = ['1, 2, 3', '1, 2, 4', '1, 2, 5', '1, 3, 4', '1, 3, 5', '1, 4, 5', '2, 3, 4', '2, 3, 5', '2, 4, 5', '3, 4, 5'];
const OUT = [0, 4, 6, 9];

const SolTable: SceneComponent = ({ scene }) => {
  const g: Record<number, Win> = {}, b: Record<number, Win> = {}, o: Record<number, Win> = {};
  const tagsL: { n: number; s: string; a: number; e: number }[] = [];
  const arcs: { a: number; b: number; c: number; s: string; start: number; end: number }[] = [];
  CASES.forEach((c, i) => {
    const l = i + 1;
    const last = i === 5 ? 7 : l; // case 6 spans lines 6 and 7
    const s0 = L(scene, l, 0.02), e0 = L(scene, last, 0.97);
    c.t.forEach((n) => add(g, n, [s0, e0]));
    c.bl.forEach(([n, s], k) => {
      const t = L(scene, l, 0.2 + 0.15 * k);
      add(b, n, [t, i === 5 ? L(scene, 7, 0.55) : e0]);
      tagsL.push({ n, s, a: t, e: i === 5 ? L(scene, 7, 0.55) : e0 });
    });
    if (i < 5) {
      const ot = L(scene, l, 0.2 + 0.15 * c.bl.length + 0.05);
      c.open.forEach((n) => add(o, n, [ot, e0]));
      if (c.arc) arcs.push({ a: c.arc[0], b: c.arc[1], c: c.arc[2], s: c.arc[3], start: L(scene, l, 0.75), end: e0 });
    }
  });
  // case 6 (line 6): tile 6 joins, then 8 and 9 are lost; line 7: only 10 can join, then 6 leaves
  add(g, 6, [L(scene, 6, 0.5), L(scene, 7, 0.55)]);
  add(b, 8, [L(scene, 6, 0.65), L(scene, 7, 0.55)]);
  add(b, 9, [L(scene, 6, 0.85), L(scene, 7, 0.55)]);
  tagsL.push({ n: 8, s: '4-6-8', a: L(scene, 6, 0.68), e: L(scene, 7, 0.55) }, { n: 9, s: '3-6-9', a: L(scene, 6, 0.88), e: L(scene, 7, 0.55) });
  add(o, 6, [L(scene, 6, 0.3), L(scene, 6, 0.5)]);
  [8, 9, 10].forEach((n) => add(o, n, [L(scene, 7, 0.6), L(scene, 7, 0.97)]));
  add(o, 10, [L(scene, 6, 0.3), L(scene, 7, 0.55)]);
  arcs.push({ a: 8, b: 9, c: 10, s: '+1', start: L(scene, 7, 0.65), end: L(scene, 7, 0.97) });
  const f = useCurrentFrame();
  const xtt = (n: number) => xt(n);
  // line 8: the answer
  const t8 = L(scene, 8, 0);
  const crossAt = [L(scene, 1, 0.9), L(scene, 2, 0.9), L(scene, 3, 0.9), L(scene, 4, 0.9), L(scene, 5, 0.9), L(scene, 7, 0.9)];
  const caseLine = [1, 2, 3, 4, 5, 6];
  return (
    <>
      <TileRow xf={xtt} y={RY} s={96} g={g} b={b} o={o} />
      <Svg>
        {arcs.map((a, i) => <Trio key={i} a={a.a} b={a.b} c={a.c} xf={xtt} top={RY - 48} hs={0.6} start={a.start} end={a.end} label={a.s} />)}
      </Svg>
      {tagsL.map((t, i) => <Lbl key={i} x={xt(t.n)} y={RY + 58} start={t.a} end={t.e} size={48} color={PU}>{t.s}</Lbl>)}
      <Lbl x={1300} y={105} start={L(scene, 0, 0.55)} end={L(scene, 1, 0.1)} size={52} color={PU}>need three from the high half</Lbl>
      {/* L0: the ten low trios as chips */}
      {LOWTRIOS.map((s, i) => {
        const x = 250 + (i % 5) * 355, y = i < 5 ? 560 : 660;
        const out = OUT.includes(i);
        return (
          <Ab key={s} x={x} y={y} start={L(scene, 0, 0.1 + 0.03 * i)} end={L(scene, 0, 0.84)} align="center" style={{ background: '#fff', border: `4px solid ${out ? RD : PU}`, borderRadius: 999, padding: '4px 28px', fontSize: 52, fontWeight: 900, textDecoration: out ? 'none' : 'none' }}>
            {s}
          </Ab>
        );
      })}
      {OUT.map((i) => <Cross key={i} x={250 + (i % 5) * 355} y={(i < 5 ? 560 : 660) + 36} s={80} start={L(scene, 0, 0.55 + 0.04 * OUT.indexOf(i))} end={L(scene, 0, 0.84)} />)}
      {/* the six cases */}
      {CASES.map((c, i) => {
        const p = cardPos(i);
        const l = caseLine[i];
        const act = win(f, L(scene, l, 0), L(scene, i === 5 ? 7 : l, 0.97));
        return (
          <Card key={i} x={p.x} y={p.y} w={520} h={120} start={L(scene, 0, 0.84) + 9} end={L(scene, 8, 0.2)} border={act > 0.5 ? PU : undefined} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>
            {c.t.join(', ')}
          </Card>
        );
      })}
      {CASES.map((_, i) => <Cross key={i} x={cardPos(i).x + 450} y={cardPos(i).y + 60} s={90} start={crossAt[i]} end={L(scene, 8, 0.2)} />)}
      <Lbl x={1560} y={118} start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} size={52} color={RD}>only 2</Lbl>
      <Lbl x={1560} y={118} start={L(scene, 7, 0.05)} end={L(scene, 7, 0.5)} size={52} color={RD}>only 2</Lbl>
      {/* L8 */}
      <Lbl x={960} y={520} start={t8 + 8} size={68}>5 can dodge, 6 never can</Lbl>
      <ChRow x={260} y={630} start={() => t8 + 24} tick={L(scene, 8, 0.78)} />
      <Answer x={1560} y={650} value="6" start={L(scene, 8, 0.97)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2-gaps
const GapSet: React.FC<{ nums: number[]; yd: number; yc: number; start: number[]; cstart: number[]; end?: number; cend?: number[]; blank?: boolean; xf?: (n: number) => number }> = ({ nums, yd, yc, start, cstart, end, cend, blank, xf = tx }) => (
  <>
    {nums.map((n, i) => <Dot key={n} x={xf(n)} y={yd} n={blank ? undefined : n} start={start[i]} end={end} />)}
    {nums.slice(1).map((n, i) => {
      const a = xf(nums[i]), b = xf(n);
      return <Gap key={n} x={(a + b) / 2} y={yc} w={b - a - 30} v={blank ? undefined : n - nums[i]} start={cstart[i]} end={cend?.[i] ?? end} />;
    })}
  </>
);
const SolGaps: SceneComponent = ({ scene }) => {
  const A = [1, 2, 4, 5, 10], B = [1, 3, 4, 7];
  const ds = (l: number, t: number, k: number) => range(k).map((i) => L(scene, l, t + 0.1 * i));
  const CG = [0.64, 0.74, 0.84, 0.94].map((t) => L(scene, 1, t));
  const ix = (n: number) => ({ 1: 810, 2: 960, 3: 1110 }[n] as number);
  return (
    <>
      <Svg>
        <line x1={235} y1={560} x2={1685} y2={560} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
        {range(10).map((i) => <line key={i} x1={tx(i + 1)} y1={548} x2={tx(i + 1)} y2={572} stroke={C.line} strokeWidth={6} />)}
        <Trio a={1} b={2} c={3} xf={ix} top={240} start={L(scene, 2, 0.35)} end={L(scene, 3, 0)} label="d" ls={52} />
      </Svg>
      <GapSet nums={A} yd={560} yc={670} blank start={ds(0, 0.1, 5)} cstart={ds(0, 0.5, 4)} end={L(scene, 1, 0.05)} cend={CG} />
      <GapSet nums={A} yd={560} yc={670} start={ds(1, 0.0, 5).map((t) => t + 0)} cstart={CG} end={L(scene, 3, 0.05)} />
      {[810, 960, 1110].map((x, i) => <Dot key={i} x={x} y={270} r={30} start={L(scene, 2, 0.2)} end={L(scene, 3, 0)} />)}
      <Gap x={885} y={340} w={120} v="d" start={L(scene, 2, 0.35)} end={L(scene, 3, 0)} />
      <Gap x={1035} y={340} w={120} v="d" start={L(scene, 2, 0.45)} end={L(scene, 3, 0)} />
      <Lbl x={960} y={400} start={L(scene, 2, 0.55)} end={L(scene, 3, 0)} size={56} color={PU}>touching gaps must differ</Lbl>
      <GapSet nums={B} yd={560} yc={670} start={ds(3, 0.1, 4)} cstart={ds(3, 0.45, 3)} />
      <Svg><Trio a={1} b={4} c={7} top={518} start={L(scene, 4, 0.3)} label="+3" /></Svg>
      <Brace x1={300} x2={720} y={730} start={L(scene, 4, 0.05)} label="2 + 1 = 3" />
      <Brace x1={750} x2={1170} y={730} start={L(scene, 4, 0.2)} label="3" />
    </>
  );
};

// ============================================================ sol2-count
const ROWS3: number[][] = [[1, 2, 1, 2, 1], [1, 3, 1, 3, 1], [1, 2, 1, 3, 1], [1, 3, 1, 2, 1], [1, 2, 1, 4, 1], [1, 4, 1, 2, 1]];
const NOTES3: [number, number][][] = [[[0, 1], [2, 3]], [[0, 1], [2, 3]], [[1, 2], [3, 3]], [[1, 1], [2, 3]], [[0, 2], [3, 3]], [[1, 1], [2, 4]]];
const TXT3 = ['1+2 = 1+2', '1+3 = 1+3', '2+1 = 3', '3 = 1+2', '1+2+1 = 4', '4 = 1+2+1'];
const ROWS12 = ['31212', '32121', '13212', '23121', '12312', '12321', '21312', '21321', '12132', '21231', '12123', '21213'].map((s) => s.split('').map(Number));
/** For a row containing one 3: the touching pair of cells that adds to 3, plus the 3 itself. */
const threeBr = (r: number[]): [number, number][] => {
  const i = r.indexOf(3);
  const left = i >= 2 && r[i - 2] + r[i - 1] === 3;
  const right = i + 2 < r.length && r[i + 1] + r[i + 2] === 3;
  return left ? [[i - 2, i - 1], [i, i]] : right ? [[i + 1, i + 2], [i, i]] : [[i, i]];
};
const ROWS4 = ['1212', '2121', '1213', '1231', '1312', '1321', '2131', '3121'].map((s) => s.split('').map(Number));
const TXT4 = ['1+2 = 1+2', '2+1 = 2+1', '2+1 = 3', '1+2 = 3', '1+2 = 3', '2+1 = 3', '2+1 = 3', '1+2 = 3'];
const BR4 = [[[0, 1], [2, 3]], [[0, 1], [2, 3]], ...ROWS4.slice(2).map(threeBr)] as [number, number][][];

const SolCount: SceneComponent = ({ scene }) => {
  const dx = (i: number) => 360 + 240 * i;
  const strip = 960 - (5 * 118) / 2;
  return (
    <>
      {range(6).map((i) => <Dot key={i} x={dx(i)} y={330} start={L(scene, 0, 0.1 + 0.08 * i)} end={L(scene, 1, 0)} />)}
      {range(5).map((i) => <Gap key={i} x={dx(i) + 120} y={430} w={180} start={L(scene, 0, 0.35 + 0.06 * i)} end={L(scene, 1, 0)} />)}
      <Lbl x={960} y={550} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} size={62}>gaps add to at most 10 − 1 = 9</Lbl>
      {/* L1-L2: the strip */}
      <DRow d={[1, null, 1, null, 1]} x={strip} y={330} s={110} at={[L(scene, 1, 0.1), 0, L(scene, 1, 0.35), 0, L(scene, 1, 0.6)]} start={L(scene, 1, 0)} end={L(scene, 3, 0)} />
      <Lbl x={960} y={520} start={L(scene, 1, 0.65)} end={L(scene, 2, 0)} size={58} color={RD}><span style={{ textDecoration: 'line-through', textDecorationThickness: 7 }}>1, 1 touching</span></Lbl>
      <Lbl x={960} y={520} start={L(scene, 2, 0.15)} end={L(scene, 3, 0)} size={56}>9 − 3 = 6 left for two gaps, each 2 or more</Lbl>
      {/* L3: six rows */}
      {ROWS3.map((r, k) => (
        <DRow key={k} d={r} x={[110, 1000][Math.floor(k / 3)]} y={150 + (k % 3) * 175} s={72} br={NOTES3[k]} note={TXT3[k]} start={L(scene, 3, 0.04 + 0.09 * k)} end={L(scene, 3, 0.66)} />
      ))}
      <DRow d={ROWS3[4]} x={600} y={330} s={130} br={NOTES3[4]} note={TXT3[4]} noteSize={60} start={L(scene, 3, 0.72)} end={L(scene, 4, 0)} />
      {/* L4 */}
      <Lbl x={960} y={190} start={L(scene, 4, 0.05)} end={L(scene, 5, 0)} size={56}>9 − 2 = 7 left for three gaps, each 2 or more</Lbl>
      <DRow d={[2, 2, 2]} x={420} y={340} s={120} start={L(scene, 4, 0.3)} end={L(scene, 5, 0)} />
      <Lbl x={940} y={370} start={L(scene, 4, 0.4)} end={L(scene, 5, 0)} size={56} color={C.muted}>or</Lbl>
      <DRow d={[2, 2, 3]} x={1010} y={340} s={120} start={L(scene, 4, 0.5)} end={L(scene, 5, 0)} />
      {/* L5 */}
      <DRow d={[2, 1, 2, 1, 2]} x={640} y={300} s={120} br={[[0, 1], [2, 3]]} start={L(scene, 5, 0.05)} end={L(scene, 6, 0)} brStart={L(scene, 5, 0.55)} />
      <Lbl x={960} y={520} start={L(scene, 5, 0.7)} end={L(scene, 6, 0)} size={64} color={PU}>2 + 1 repeats!</Lbl>
      {/* L6: twelve rows */}
      {ROWS12.map((r, k) => (
        <DRow key={k} d={r} x={[110, 710, 1310][k % 3]} y={150 + Math.floor(k / 3) * 140} s={72} br={threeBr(r)} note={['1st', '1st', '2nd', '2nd', '3rd', '3rd', '3rd', '3rd', '4th', '4th', '5th', '5th'][k]} noteSize={48} start={L(scene, 6, 0.02 + 0.03 * k)} end={L(scene, 7, 0)} />
      ))}
      <Lbl x={960} y={740} start={L(scene, 6, 0.4)} end={L(scene, 7, 0)} size={56} color={PU}>where the 3 sits: 2 + 2 + 4 + 2 + 2 = 12</Lbl>
      {/* L7 */}
      <Card x={160} y={190} w={1600} start={L(scene, 7, 0.05)} end={L(scene, 8, 0)} style={{ fontSize: 52 }}>One 1: 9 − 1 = 8 = 2 + 2 + 2 + 2, so some 2s touch</Card>
      <Card x={160} y={370} w={1600} start={L(scene, 7, 0.55)} end={L(scene, 8, 0)} style={{ fontSize: 52 }}>No 1s: at least 5 × 2 = 10 &gt; 9</Card>
      {/* L8-L9 */}
      <Lbl x={960} y={260} start={L(scene, 8, 0.05)} end={L(scene, 9, 0.02)} size={64}>6 numbers always have an equal-step trio</Lbl>
      <Card x={150} y={200} w={760} start={L(scene, 9, 0.1)} border={GR} style={{ fontSize: 52, textAlign: 'center' }}>Halves: see every case</Card>
      <Card x={990} y={200} w={760} start={L(scene, 9, 0.4)} border={PU} style={{ fontSize: 52, textAlign: 'center' }}>Gaps: test a set</Card>
      <Answer x={1500} y={600} value="6" start={L(scene, 8, 0.97)} chime={CHIME} />
    </>
  );
};

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const g: Record<number, Win> = {};
  [1, 2, 4, 5].forEach((n) => add(g, n, [L(scene, 0, 0.1)]));
  add(g, 10, [L(scene, 1, 0.1)]);
  add(g, 9, [L(scene, 2, 0.1), L(scene, 3, 0.02)]);
  [7, 8].forEach((n) => add(g, n, [L(scene, 3, 0.1)]));
  const hl = (i: number): Win | undefined => {
    const l = [0, 1, -1, 2, 3][i];
    return l < 0 ? undefined : [[L(scene, l, 0), L(scene, l + 1, 0)]];
  };
  const strike = (s: string) => <span style={{ textDecoration: 'line-through', textDecorationColor: RD, textDecorationThickness: 7 }}>{s}</span>;
  return (
    <>
      <ChRow x={600} y={108} start={() => ON} hl={hl} tick={ON} size={42} />
      <TileRow g={g} />
      <Svg>
        <Trio a={1} b={5} c={9} start={L(scene, 2, 0.62)} end={L(scene, 3, 0)} label="+4" />
        <Trio a={1} b={4} c={7} start={L(scene, 3, 0.68)} label="+3" />
      </Svg>
      <Lbl x={960} y={680} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} size={56}>4 numbers can dodge</Lbl>
      <Lbl x={960} y={680} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} size={56}>5 dodge, 5 + 1 = 6</Lbl>
      <Lbl x={960} y={680} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} size={56}>{strike('6 + 1 = 7')}</Lbl>
      <Lbl x={960} y={680} start={L(scene, 3, 0.1)} size={56}>{strike('7 + 1 = 8')}</Lbl>
      <Lbl x={960} y={755} start={L(scene, 3, 0.4)} size={52} color={PU}>1, 4, 7 still has equal steps</Lbl>
    </>
  );
};

// ============================================================ variant
const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <TileRow ids={range(8).map((i) => i + 1)} xf={tx8} start={L(scene, 0, 0.05)} />
    <Card x={160} y={140} w={1600} start={L(scene, 1, 0.05)} style={{ fontSize: 56 }}>Choose from 1 to 8. Fewest to be sure of an equal-step trio?</Card>
  </>
);
const xs8 = (n: number) => 150 + 110 * (n - 1);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={130} w={1200} start={ON} style={{ fontSize: 52 }}>Choose from 1 to 8. Fewest to be sure of an equal-step trio?</Card>
    <TileRow ids={range(8).map((i) => i + 1)} xf={xs8} y={440} s={90} />
    <Countdown scene={scene} seconds={5} x={1560} y={620} tick={TICK} />
  </>
);
const VariantSol: SceneComponent = ({ scene }) => {
  const g: Record<number, Win> = {};
  [1, 2, 4, 5].forEach((n) => add(g, n, [L(scene, 0, 0.1), L(scene, 1, 0)]));
  const dx = (i: number) => 480 + 240 * i;
  const nums = [1, 2, 4, 5];
  return (
    <>
      <TileRow ids={range(8).map((i) => i + 1)} xf={tx8} g={g} end={L(scene, 1, 0)} />
      {nums.slice(1).map((n, i) => <Gap key={n} x={(tx8(nums[i]) + tx8(n)) / 2} y={670} w={tx8(n) - tx8(nums[i]) - 30} v={n - nums[i]} start={L(scene, 0, 0.5 + 0.12 * i)} end={L(scene, 1, 0)} />)}
      {range(5).map((i) => <Dot key={i} x={dx(i)} y={300} start={L(scene, 1, 0.1 + 0.08 * i)} end={L(scene, 2, 0)} />)}
      {range(4).map((i) => <Gap key={i} x={dx(i) + 120} y={410} w={180} start={L(scene, 1, 0.3 + 0.06 * i)} end={L(scene, 2, 0)} />)}
      <Lbl x={960} y={520} start={L(scene, 1, 0.45)} end={L(scene, 2, 0)} size={62}>gaps add to at most 8 − 1 = 7</Lbl>
      <Lbl x={960} y={610} start={L(scene, 1, 0.75)} end={L(scene, 2, 0)} size={62} color={OR}>at most two 1s</Lbl>
      {ROWS4.map((r, k) => (
        <DRow key={k} d={r} x={[120, 1000][Math.floor(k / 4)]} y={150 + (k % 4) * 150} s={72} br={BR4[k]} note={TXT4[k]} start={L(scene, 2, 0.02 + 0.1 * k)} end={L(scene, 3, 0)} />
      ))}
      <Card x={160} y={180} w={1400} start={L(scene, 3, 0.05)} style={{ fontSize: 52 }}>One 1: 7 − 1 = 6 = 2 + 2 + 2, so 2s touch</Card>
      <Card x={160} y={350} w={1400} start={L(scene, 3, 0.4)} style={{ fontSize: 52 }}>No 1s: 4 × 2 = 8 &gt; 7</Card>
      <Lbl x={960} y={560} start={L(scene, 3, 0.8)} size={80} color={GR} weight={900}>4 + 1 = 5</Lbl>
      <Answer x={1560} y={640} value="5" start={L(scene, 3, 0.95)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const RecapLine: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: win(f, start) }}><line x1={235} y1={540} x2={1685} y2={540} stroke={C.line} strokeWidth={8} strokeLinecap="round" /></svg>;
};
const Recap: SceneComponent = ({ scene }) => (
  <>
    {['1. Find the biggest set that dodges', '2. Prove no bigger set can', '3. Add 1'].map((s, i) => (
      <Lbl key={i} x={220} y={130 + i * 85} start={L(scene, 0, 0.1 + 0.28 * i)} size={58} align="left" color={i === 2 ? GR : C.ink}>{s}</Lbl>
    ))}
    <RecapLine start={L(scene, 1, 0)} />
    <GapSet nums={[1, 3, 4, 7]} yd={540} yc={650} start={range(4).map((i) => L(scene, 1, 0.05 + 0.08 * i))} cstart={range(3).map((i) => L(scene, 1, 0.3 + 0.08 * i))} />
    <Brace x1={300} x2={720} y={710} start={L(scene, 1, 0.55)} label="2 + 1 = 3" />
    <Brace x1={750} x2={1170} y={710} start={L(scene, 1, 0.65)} label="3" />
    <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-build': SolBuild,
  'sol1-halves': SolHalves,
  'sol1-table': SolTable,
  'sol2-gaps': SolGaps,
  'sol2-count': SolCount,
  traps: Traps,
  variant: VariantQ,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: one row of ten tickets, 1-4-7 joined by two equal arcs. No answer, no choices. */
export const Thumb: React.FC = () => {
  const X = (i: number) => 100 + 120 * i;
  const ty = 540, s = 104;
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: NUNITO, color: C.ink }}>
      <div style={{ position: 'absolute', left: 60, top: 48, background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 40, fontWeight: 800 }}>AMC 10 Practice</div>
      <div style={{ position: 'absolute', left: 60, top: 130, fontSize: 112, fontWeight: 900, lineHeight: 1.05, whiteSpace: 'nowrap' }}>
        Dodge the <span style={{ color: RD }}>trio?</span>
      </div>
      <svg width={1280} height={720} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[[0, 3], [3, 6]].map(([a, b], k) => {
          const w = X(b) - X(a), h = 40 + 0.35 * w;
          return <path key={k} d={`M${X(a)} ${ty - s / 2} Q${(X(a) + X(b)) / 2} ${ty - s / 2 - 2 * h} ${X(b)} ${ty - s / 2}`} stroke={PU} strokeWidth={14} fill="none" strokeLinecap="round" />;
        })}
      </svg>
      {range(10).map((i) => (
        <div key={i} style={{ position: 'absolute', left: X(i) - s / 2, top: ty - s / 2, width: s, height: s, boxSizing: 'border-box', borderRadius: 18, background: [0, 3, 6].includes(i) ? PU : '#fff', color: [0, 3, 6].includes(i) ? '#fff' : C.ink, border: `4px solid ${[0, 3, 6].includes(i) ? PU : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{i + 1}</div>
      ))}
      <div style={{ position: 'absolute', left: 60, top: 625 }}><BrandMark size={44} /></div>
    </AbsoluteFill>
  );
};
