import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import {
  Arc, BigJersey, Board, bump, Card, CHIME, Chip, Choices5, ColBox, colOf, DIM, GREEN, Heads, hx, KEEP, Lbl, Lock, Mk, PUR, QCard, SLUG, type St, Svg, TexAt, TICK, win,
} from './parts';

export { SLUG };
const L = at;
/** Keeps the result's space but hides it until it is spoken. */
const reveal = (lhs: string, res: string, on: boolean) => (on ? lhs + res : `${lhs}\\textcolor{transparent}{${res}}`);
const AMBER: St = { fill: 'rgba(245,159,10,0.2)', stroke: C.amber };
const keptCol = (c: number) => c <= 3;

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Board mode="crowd" />
    <Lbl x={490} y={124} w={600} align="center" size={56} color={C.violet} start={L(scene, 0, 0.3)}>jerseys 1 to 50</Lbl>
    <Card x={980} y={300} w={860} border={C.red} size={52} start={L(scene, 1, 0.55)}>
      <div>sum = multiple of 7</div>
      <div style={{ color: C.red }}>can't be teammates</div>
    </Card>
    <Mk x={1760} y={230} ok={false} start={L(scene, 1, 0.75)} size={72} />
  </>
);

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Board mode="crowd" />
    <QCard x={960} y={110} w={900} size={44} marks={[L(scene, 0, 0.3), L(scene, 1, 0.3), L(scene, 2, 0.35)]} />
    <Choices5 x={960} y={660} w={900} show={(i) => L(scene, 3, 0.15 + 0.17 * i)} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const rows = [
    { a: 3, b: 4, tex: '=7', ok: false, y: 90 },
    { a: 10, b: 11, tex: '=21=3\\times7', ok: false, y: 310 },
    { a: 3, b: 10, tex: '=13', ok: true, y: 530 },
  ];
  return (
    <>
      <Board mode="crowd" />
      {rows.map((r, i) => {
        const s = L(scene, i, 0.05);
        return (
          <div key={i}>
            <RowJ y={r.y} a={r.a} b={r.b} start={s} ok={r.ok} />
            <TexAt x={1440} y={r.y + 60} w={360} align="left" size={52} start={L(scene, i, 0.45)} tex={r.tex} />
            <Mk x={1810} y={r.y + 62} ok={r.ok} start={L(scene, i, 0.6)} size={56} />
          </div>
        );
      })}
      <Chip x={1000} y={760} color={C.green} solid size={54} start={L(scene, 3, 0.2)}>Biggest team, no clash</Chip>
    </>
  );
};
const RowJ: React.FC<{ y: number; a: number; b: number; start: number; ok: boolean }> = ({ y, a, b, start, ok }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const col = ok ? C.green : C.red;
  return (
    <Svg>
      <g opacity={o}>
        <BigJersey n={a} cx={1010} cy={y + 90} w={200} fill="#fff" stroke={col} />
        <text x={1160} y={y + 100} fontSize={80} fontWeight={900} textAnchor="middle" fill={C.ink}>+</text>
        <BigJersey n={b} cx={1310} cy={y + 90} w={200} fill="#fff" stroke={col} />
      </g>
    </Svg>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Board mode="crowd" />
    <QCard x={960} y={92} w={900} size={34} />
    <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-columns
const SolColumns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  const hop = [L(scene, 1, 0.35), L(scene, 1, 0.55), L(scene, 1, 0.75)];
  const st = (n: number): St => {
    let s: St = {};
    if ([3, 10, 17].includes(n)) s = { sc: 1 + 0.18 * Math.max(...hop.map((h) => bump(f, h))) };
    if ([1, 8, 15].includes(n) && f >= l2) s = { sc: 1 + 0.18 * bump(f, l2 + 14 + 14 * [1, 8, 15].indexOf(n)), ...KEEP };
    else if (colOf(n) === 1 && f >= l2) s = KEEP;
    if (colOf(n) === 7 && f >= l3) s = PUR;
    if ((n === 8 || n === 13) && f >= l4) s = { sc: 1 + 0.15 * bump(f, l4 + 6), fill: C.violetSoft, stroke: C.violet };
    return s;
  };
  return (
    <>
      <ColBox c={1} color={C.primary} start={l2} end={l4} />
      <ColBox c={7} color={C.violet} start={l3} />
      <Board mode="travel" start={L(scene, 0, 0.3)} per={7} st={st} />
      <Heads start={L(scene, 1, 0.8)} />
      <TexAt x={1400} y={250} w={880} size={60} start={L(scene, 1, 0.3)} end={l2} tex={'3\\xrightarrow{+7}10\\xrightarrow{+7}17\\xrightarrow{+7}24'} />
      <Chip x={1000} y={130} color={C.violet} size={46} start={L(scene, 1, 0.6)} end={l2}>same column, same remainder</Chip>
      <Chip x={1000} y={130} color={C.green} solid size={46} start={l2} end={l3}>column 1: remainder 1</Chip>
      <TexAt x={1400} y={250} w={880} size={60} start={L(scene, 2, 0.45)} end={l4} tex={'8=7+1'} />
      <TexAt x={1400} y={350} w={880} size={60} start={L(scene, 2, 0.7)} end={l4} tex={'15=7+7+1'} />
      <Chip x={1000} y={130} color={C.violet} solid size={46} start={l3} end={l4}>last column: remainder 0</Chip>
      <TexAt x={1400} y={250} w={880} size={60} start={L(scene, 4, 0.3)} end={l5} tex={'8+13=(7+1)+(7+6)'} />
      <TexAt x={1400} y={250} w={880} size={60} start={l5} tex={'8+13=(\\textcolor{#b5b9c4}{7}+1)+(\\textcolor{#b5b9c4}{7}+6)'} />
      <TexAt x={1400} y={380} w={880} size={64} color={C.red} start={L(scene, 5, 0.45)} tex={'1+6=7'} />
      <Mk x={1650} y={384} ok={false} start={L(scene, 5, 0.55)} size={56} />
      <TexAt x={1400} y={500} w={880} size={64} start={L(scene, 5, 0.7)} tex={'8+13=21'} />
      <Mk x={1650} y={504} ok={false} start={L(scene, 5, 0.8)} size={56} />
    </>
  );
};

// ============================================================ sol1-clash
const SolClash: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const st = (n: number): St => {
    const c = colOf(n);
    if (f >= l2 && c === 1) return KEEP;
    if (f >= l2 && c === 6) return DIM;
    if (f >= l4 && c === 7) return PUR;
    return {};
  };
  const pairs: [number, number][] = [[1, 6], [2, 5], [3, 4]];
  return (
    <>
      <ColBox c={7} color={C.violet} start={l4} />
      <Board mode="cal" st={st} />
      <Heads start={0} labelEnd={L(scene, 1, 0.05)} />
      <Card x={960} y={110} w={880} size={52} start={L(scene, 0, 0.45)} end={l3}>remainders add up to <span style={{ color: C.violet }}>7</span> = clash</Card>
      {pairs.map(([a, b], i) => (
        <div key={i}>
          <Arc x1={hx(a)} x2={hx(b)} y={174} h={50 - 18 * i} start={L(scene, 1, 0.1 + 0.28 * i)} end={l3} cross />
          <TexAt x={1400} y={260 + 100 * i} w={600} size={60} start={L(scene, 1, 0.12 + 0.28 * i)} end={l3} tex={`${a}+${b}=7`} />
        </div>
      ))}
      <Lbl x={1400} y={560} w={880} align="center" size={48} color={C.muted} start={L(scene, 2, 0.4)} end={l3}>one from each pair, never both</Lbl>
      {pairs.map(([a, b], i) => (
        <Card key={i} x={1000 + 0} y={150 + 130 * i} w={780} size={56} border={C.violet} start={l3 + 6 * i} end={l4}>
          <span style={{ color: C.primary }}>{a}</span> or <span style={{ color: C.primary }}>{b}</span>
        </Card>
      ))}
      <Lbl x={1000} y={570} w={860} size={48} color={C.muted} start={L(scene, 3, 0.5)} end={l4}>1 + 8 = 9: same column is fine</Lbl>
      <TexAt x={1400} y={300} w={600} size={72} color={C.violet} start={l4 + 14} tex={'7+14=21'} />
      <Mk x={1700} y={316} ok={false} start={l4 + 24} size={64} />
      <Lock x={900} y={500} start={L(scene, 5, 0.2)} />
      <Chip x={990} y={510} color={C.violet} solid size={46} start={L(scene, 5, 0.25)}>at most 1</Chip>
    </>
  );
};

// ============================================================ sol1-count
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const sw = L(scene, 0, 0.1);
  const st = (n: number): St => {
    const c = colOf(n), r = Math.floor((n - 1) / 7);
    let s: St = {};
    if (n <= 49 && f >= sw + r * 8 && f < sw + r * 8 + 16) s = { fill: 'rgba(60,131,246,0.16)', stroke: C.blue };
    if (f >= l2 && c === 1) s = KEEP;
    if (f >= l2 && c === 6) s = DIM;
    if (f >= l3 && (c === 2 || c === 3)) s = KEEP;
    if (f >= l3 && (c === 4 || c === 5)) s = DIM;
    if (n === 50 && f >= l1) s = { ...(f >= l2 ? KEEP : AMBER), sc: 1 + 0.25 * bump(f, l1 + 6) };
    if (f >= l4 && c === 7) s = n === 7 ? { ...PUR, sc: 1 + 0.2 * bump(f, l4 + 4) } : DIM;
    return s;
  };
  const cnt = (c: number) => {
    const kept = c === 1 || c === 2 || c === 3;
    const dimmed = f >= (c === 1 ? l2 : l3) && !kept;
    const grn = f >= (c === 1 ? l2 : l3) && kept;
    return { color: grn ? C.primary : C.ink, op: dimmed || (f >= l4 && c === 7 && false) ? 0.35 : 1 };
  };
  return (
    <>
      <Board mode="cal" st={st} />
      <Heads start={0} label={false} />
      {range(7).map((i) => {
        const c = i + 1, s0 = L(scene, 0, 0.5 + 0.06 * i);
        const k = cnt(c);
        return (
          <div key={c}>
            <Lbl x={hx(c)} y={120} w={100} align="center" size={48} color={k.color} start={s0} end={c === 1 ? l1 + 20 : undefined}><span style={{ opacity: k.op }}>7</span></Lbl>
            {c === 1 && <Lbl x={hx(1)} y={120} w={100} align="center" size={48} color={C.primary} start={l1 + 20}>8</Lbl>}
          </div>
        );
      })}
      <TexAt x={1400} y={190} w={880} size={64} start={L(scene, 0, 0.35)} tex={'7\\times7=49'} />
      <TexAt x={1400} y={300} w={880} size={64} start={L(scene, 1, 0.35)} tex={'49+1=50'} />
      <Lbl x={1000} y={420} w={820} size={50} color={C.primary} start={L(scene, 2, 0.35)}>8 beats 7: take column 1</Lbl>
      <Lbl x={1000} y={510} w={860} size={48} color={C.muted} start={L(scene, 3, 0.5)}>5 or 4 would work too: same size</Lbl>
      <TexAt x={1400} y={620} w={880} size={72} start={L(scene, 4, 0.45)} tex={reveal('\\textcolor{#0cc281}{8}+\\textcolor{#0cc281}{7}+\\textcolor{#0cc281}{7}+\\textcolor{#7b61ff}{1}', '=23', f >= L(scene, 4, 0.85))} />
    </>
  );
};

// ============================================================ sol1-check
const KeptBoard: React.FC = () => {
  const st = (n: number): St => {
    const c = colOf(n);
    if (keptCol(c)) return KEEP;
    if (n === 7) return PUR;
    return DIM;
  };
  return <Board mode="cal" st={st} />;
};
const Stack: React.FC<{ x: number; y: number; d: number; stack: boolean; start: number }> = ({ x, y, d, stack, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const col = stack ? C.primary : C.violet;
  return (
    <Svg>
      <g opacity={o} transform={`translate(${x},${y + (1 - o) * 14})`}>
        {(stack ? [2, 1] : []).map((k) => <rect key={k} x={k * 12} y={-k * 12} width={130} height={104} rx={18} fill="#fff" stroke={col} strokeWidth={5} />)}
        <rect x={0} y={0} width={130} height={104} rx={18} fill="rgba(255,255,255,1)" stroke={col} strokeWidth={6} />
        <text x={65} y={56} textAnchor="middle" dominantBaseline="central" fontSize={76} fontWeight={900} fill={col}>{d}</text>
      </g>
    </Svg>
  );
};
const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0);
  const nl = (v: number) => 1000 + 108 * v;
  return (
    <>
      <KeptBoard />
      <Heads start={0} />
      <Lbl x={980} y={58} w={700} size={48} weight={700} color={C.muted} start={L(scene, 0, 0.1)}>remainders we kept</Lbl>
      {[1, 2, 3].map((d, i) => <Stack key={d} x={990 + 190 * i} y={150} d={d} stack start={L(scene, 0, 0.25 + 0.12 * i)} />)}
      <Stack x={990 + 190 * 3} y={150} d={0} stack={false} start={L(scene, 0, 0.7)} />
      <Lock x={1705} y={174} start={L(scene, 0, 0.8)} size={56} />
      <TexAt x={1230} y={330} w={560} size={56} start={L(scene, 1, 0.1)} tex={'0+1=1'} />
      <Lbl x={1420} y={334} w={400} size={48} color={C.muted} start={L(scene, 1, 0.2)}>smallest</Lbl>
      <TexAt x={1230} y={410} w={560} size={56} start={L(scene, 1, 0.45)} tex={'3+3=6'} />
      <Lbl x={1420} y={414} w={400} size={48} color={C.muted} start={L(scene, 1, 0.55)}>biggest</Lbl>
      <Lbl x={1000} y={495} w={800} size={48} color={C.muted} start={L(scene, 1, 0.7)} end={l2}>for example 3 + 10 = 13</Lbl>
      <Svg>
        <g opacity={win(f, l2 - 6)}>
          <line x1={nl(0)} y1={620} x2={nl(7)} y2={620} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
          {range(8).map((v) => {
            const ok = v >= 1 && v <= 6;
            const o = ease(f, l2 + 4 + 4 * v, 8);
            return (
              <g key={v} opacity={o}>
                <circle cx={nl(v)} cy={620} r={ok ? 24 : 22} fill={ok ? C.green : '#fff'} stroke={ok ? C.green : C.red} strokeWidth={6} />
                {!ok && <path d={`M${nl(v) - 9} 611 L${nl(v) + 9} 629 M${nl(v) + 9} 611 L${nl(v) - 9} 629`} stroke={C.red} strokeWidth={5} strokeLinecap="round" />}
                <text x={nl(v)} y={690} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.ink}>{v}</text>
              </g>
            );
          })}
        </g>
      </Svg>
      <Lbl x={1000} y={520} w={800} size={48} color={C.green} start={l2 + 10}>sums 1 to 6: no multiple of 7</Lbl>
      <Choices5 x={980} y={745} w={880} size={46} show={() => l2 + 30} good={L(scene, 2, 0.88)} dim />
      <Answer x={1770} y={400} value="B" start={L(scene, 2, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2-pairs
const PairBoard: React.FC<{ focus: (f: number) => number; st?: (n: number, f: number) => St }> = ({ focus, st }) => (
  <Board mode="cal" st={(n, f) => {
    const r = Math.floor((n - 1) / 7), fo = focus(f);
    const base = st?.(n, f) ?? {};
    return fo < 0 || r === fo ? base : { ...base, op: 0.25 };
  }} />
);
const PAIRS: [number, number][] = [[1, 6], [2, 5], [3, 4]];
const SolPairs: SceneComponent = ({ scene }) => {
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const focus = (f: number) => (f < l2 ? 0 : f < l3 ? 1 : -1);
  const rowArcs = (r: number, e: number) =>
    PAIRS.map(([a, b], i) => (
      <Arc key={`${r}${i}`} x1={hx(a)} x2={hx(b)} y={244 + 72 * r} h={28 + 30 * (2 - i)} start={L(scene, r + 1, 0.1 + 0.2 * i)} end={e} />
    ));
  const sums = [7, 21, 35, 49, 63, 77, 91];
  return (
    <>
      <PairBoard focus={focus} />
      <Lbl x={1400} y={150} w={700} align="center" size={96} color={C.red} start={L(scene, 0, 0.3)}>Rivals</Lbl>
      {rowArcs(0, l2)}
      {rowArcs(1, l3)}
      <Lbl x={1400} y={300} w={700} align="center" size={56} color={C.red} start={L(scene, 1, 0.8)} end={l2}>each pair = 7</Lbl>
      <Lbl x={1400} y={300} w={700} align="center" size={56} color={C.red} start={L(scene, 2, 0.8)} end={l3}>each pair = 21</Lbl>
      {sums.map((s, k) => (
        <div key={s}>
          <Lbl x={905} y={276 + 72 * k - 26} w={110} size={48} color={C.red} start={L(scene, 3, 0.1 + 0.07 * k)}>{s}</Lbl>
          {k > 0 && <Lbl x={1020} y={276 + 72 * k - 62} w={120} size={48} color={C.muted} start={L(scene, 3, 0.1 + 0.07 * k)}>+14</Lbl>}
        </div>
      ))}
      <TexAt x={1500} y={450} w={600} size={72} start={L(scene, 3, 0.6)} tex={'14=2\\times7'} />
    </>
  );
};

// ============================================================ sol2-limit
const PC = ['#3c83f6', '#f59f0a', '#e0489b'];
const pairIdx = (c: number) => [0, 1, 2, 2, 1, 0][c - 1];
const SolLimit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const sw = L(scene, 0, 0.05);
  const st = (n: number): St => {
    const c = colOf(n), r = Math.floor((n - 1) / 7);
    if (f >= l2) {
      if (c === 7) return PUR;
      if (n === 50) return { ...AMBER, sc: 1 + 0.2 * bump(f, l2 + 40) };
      return DIM;
    }
    if (c < 7 && n !== 50 && f >= sw + r * 9) {
      const col = PC[pairIdx(c)];
      return { stroke: col, fill: col + '26' };
    }
    return {};
  };
  return (
    <>
      <Board mode="cal" st={st} />
      <TexAt x={1400} y={100} w={880} size={64} start={L(scene, 0, 0.5)} end={l4} tex={'7\\times3=21\\text{ pairs}'} />
      <Chip x={1000} y={210} color={C.red} size={46} start={L(scene, 1, 0.1)} end={l4}>rivals: only one of each pair</Chip>
      <TexAt x={1400} y={300} w={880} size={64} start={L(scene, 1, 0.5)} end={l4} tex={'\\text{at most }21'} />
      <Lock x={890} y={250} start={L(scene, 2, 0.5)} />
      <Chip x={1000} y={420} color={C.violet} solid size={44} start={L(scene, 2, 0.45)} end={l4}>multiples of 7: at most 1</Chip>
      <Chip x={1000} y={520} color={C.amber} solid size={44} start={L(scene, 2, 0.75)} end={l4}>jersey 50: at most 1</Chip>
      <Lbl x={230} y={750} w={560} size={48} color={C.amber} start={L(scene, 2, 0.8)} end={l4}>no partner</Lbl>
      <TexAt x={1400} y={620} w={880} size={72} start={L(scene, 3, 0.45)} end={l4} tex={reveal('21+1+1', '=23', f >= L(scene, 3, 0.8))} />
      <Lbl x={1000} y={740} w={800} size={48} color={C.muted} start={L(scene, 3, 0.8)} end={l4}>at most 23</Lbl>
      <Card x={960} y={150} w={880} border={C.red} size={50} start={l4 + 4}>Pairs: no team is bigger</Card>
      <Card x={960} y={330} w={880} border={C.green} size={50} start={L(scene, 4, 0.5)}>Columns: a team of 23 exists</Card>
    </>
  );
};

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [0, 1, 2, 3, 4].map((i) => L(scene, i, 0));
  const ph = t.filter((x) => f >= x).length - 1;
  const st = (n: number): St => {
    const c = colOf(n);
    const kept = c <= 3 || (ph === 3 && c === 4);
    if (ph === 0) return n === 50 ? { fill: '#d6d9e0', color: C.muted, stroke: C.red } : kept && c <= 3 ? KEEP : DIM;
    if (ph === 1) return (n === 7 || n === 14) ? PUR : kept ? KEEP : DIM;
    if (ph === 2) return c === 7 ? PUR : kept ? KEEP : DIM;
    if (ph === 3) return n === 7 ? PUR : kept ? KEEP : DIM;
    return c === 3 || c === 4 ? { fill: 'rgba(239,67,67,0.12)', stroke: C.red } : DIM;
  };
  const card = (i: number, y: number, h: number, letter: string, tex: string, extra?: string) => (
    <Card x={960} y={y} w={880} border={C.red} size={44} start={t[i]}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, minHeight: h }}>
        <span style={{ color: C.red, fontSize: 60, fontWeight: 900 }}>{letter}</span>
        <div>
          <Tex2 tex={tex} />
          {extra && <Tex2 tex={extra} small />}
        </div>
      </div>
    </Card>
  );
  return (
    <>
      <Board mode="cal" st={st} />
      <Heads start={t[4]} label={false} />
      {card(0, 100, 70, 'A', '7+7+7+1=22', '\\text{jersey 50 left out}')}
      {card(1, 300, 70, 'C', '8+7+7+2=24', '7+14=21\\ \\times')}
      {card(2, 500, 70, 'D', '8+7+7+7=29', '7+14=21\\ \\times')}
      {card(3, 700, 50, 'E', '8+7+7+7+1=30')}
      <Arc x1={hx(3)} x2={hx(4)} y={174} h={44} start={L(scene, 4, 0.5)} cross />
    </>
  );
};
const Tex2: React.FC<{ tex: string; small?: boolean }> = ({ tex, small }) => <div style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={small ? 48 : 52} color={small ? C.muted : C.ink} /></div>;

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Board n={60} mode="crowd" />
    <Card x={960} y={180} w={880} size={50} border={C.violet} start={L(scene, 0, 0.1)}>
      Jerseys 1 to 60. No two different numbers may add up to a multiple of 8. How big can the team be?
    </Card>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Board n={60} mode="crowd" />
    <Card x={960} y={110} w={880} size={36} border={C.violet} start={0}>Jerseys 1 to 60. No two different numbers may add up to a multiple of 8. How big can the team be?</Card>
    <Countdown scene={scene} seconds={5} x={1400} y={620} tick={TICK} />
  </>
);

// ============================================================ variant-ans
const VariantAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const k = 8;
  const st = (n: number): St => {
    const c = colOf(n, k);
    if (f >= l4) return c <= 3 || c === 4 && n === 4 || n === 8 ? (n === 4 || n === 8 ? { ...PUR, sc: 1 + 0.2 * bump(f, l4 + 4) } : KEEP) : DIM;
    if (f >= l3) return c <= 3 ? KEEP : c <= 4 || c === 8 ? {} : DIM;
    return {};
  };
  const drop = (n: number) => (n > 56 ? l2 + 30 + 14 * (n - 57) : undefined);
  return (
    <>
      <ColBox c={4} k={8} color={C.violet} start={l1} />
      <ColBox c={8} k={8} color={C.violet} start={L(scene, 1, 0.6)} />
      <Board n={60} k={8} mode="cal" st={st} drop={drop} />
      <Heads k={8} start={0} label={false} />
      {[[1, 7], [2, 6], [3, 5]].map(([a, b], i) => (
        <Arc key={i} x1={hx(a, 8)} x2={hx(b, 8)} y={174} h={50 - 18 * i} start={L(scene, 0, 0.45 + 0.15 * i)} end={l1} cross />
      ))}
      {['1+7=8', '2+6=8', '3+5=8'].map((t, i) => (
        <TexAt key={t} x={1400} y={170 + 90 * i} w={600} size={60} start={L(scene, 0, 0.45 + 0.15 * i)} end={l1} tex={t} />
      ))}
      <TexAt x={1400} y={150} w={700} size={64} start={L(scene, 1, 0.3)} end={l2} tex={'4+4=8'} />
      <Mk x={1650} y={160} ok={false} start={L(scene, 1, 0.4)} end={l2} size={56} />
      <TexAt x={1400} y={250} w={700} size={56} start={L(scene, 1, 0.55)} end={l2} tex={'4+12=16'} />
      <Mk x={1650} y={256} ok={false} start={L(scene, 1, 0.65)} end={l2} size={48} />
      <TexAt x={1400} y={340} w={700} size={56} start={L(scene, 1, 0.8)} end={l2} tex={'8+16=24'} />
      <Mk x={1650} y={346} ok={false} start={L(scene, 1, 0.9)} end={l2} size={48} />
      <Chip x={900} y={450} color={C.violet} solid size={44} start={L(scene, 1, 0.45)} end={l2}>column 4 and the last: at most 1 each</Chip>
      <Lock x={1776} y={446} start={L(scene, 1, 0.5)} end={l2} size={60} />
      <TexAt x={1400} y={150} w={700} size={64} start={l2 + 6} end={l3} tex={'7\\times8=56'} />
      {[1, 2, 3].map((c, i) => <Lbl key={c} x={hx(c, 8)} y={118} w={100} align="center" size={50} color={C.primary} start={L(scene, 3, 0.3 + 0.1 * i)}>8</Lbl>)}
      {[5, 6, 7].map((c, i) => <Lbl key={c} x={hx(c, 8)} y={118} w={100} align="center" size={48} color={C.muted} start={L(scene, 3, 0.45 + 0.1 * i)}>7</Lbl>)}
      <Lbl x={960} y={160} w={880} size={48} color={C.ink} start={l4 + 4}>biggest remainder sum: 3 + 4 = 7</Lbl>
      <Lbl x={960} y={230} w={880} size={48} color={C.ink} start={l4 + 24}>smallest: 0 + 1 = 1. Never 0 or 8.</Lbl>
      <TexAt x={1400} y={440} w={880} size={72} start={L(scene, 5, 0.1)} tex={reveal('3\\times8+1+1', '=26', f >= L(scene, 5, 0.85))} />
      <Answer x={1400} y={700} value="26" start={L(scene, 5, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = L(scene, 1, 0);
  const tilt = ease(f, s1 + 6, 20);
  return (
    <>
      <KeptBoard />
      <Heads start={0} label={false} />
      <Arc x1={hx(1)} x2={hx(6)} y={174} h={50} start={L(scene, 0, 0.5)} cross />
      <Svg>
        <g opacity={win(f, s1 + 6)} transform="translate(1400,470)">
          <path d="M0 40 L-50 140 L50 140 Z" fill={C.line} />
          <g transform={`rotate(${-12 * tilt})`}>
            <rect x={-300} y={20} width={600} height={16} rx={8} fill={C.ink} />
            <circle cx={-250} cy={-30} r={50} fill={C.primary} /><text x={-250} y={-20} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">8</text>
            <circle cx={250} cy={-12} r={40} fill={C.muted} /><text x={250} y={0} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff">7</text>
          </g>
        </g>
      </Svg>
      <Lbl x={1100} y={250} w={600} align="center" size={50} color={C.primary} start={s1 + 10}>bigger group</Lbl>
      <Lock x={1700} y={610} start={s1 + 40} size={80} />
      <Lbl x={1470} y={635} w={220} size={46} color={C.violet} start={s1 + 44}>just one</Lbl>
      <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-columns': SolColumns,
  'sol1-clash': SolClash,
  'sol1-count': SolCount,
  'sol1-check': SolCheck,
  'sol2-pairs': SolPairs,
  'sol2-limit': SolLimit,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: two big jerseys 10 and 11 with a red cross between them, a faded crowd of blank jerseys behind. No sum, no columns, no 50, no 23. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Biggest', <span key="t" style={{ color: C.red }}>Team?</span>]}>
    <svg width={620} height={620} viewBox="0 0 620 620">
      {range(20).map((i) => {
        const [x, y] = [70 + (i % 5) * 120, 60 + Math.floor(i / 5) * 130];
        return <BigJersey key={i} n="" cx={x} cy={y} w={80} fill="#fff" stroke={C.line} op={0.6} />;
      })}
      <BigJersey n={10} cx={165} cy={330} w={300} fill="#fff" stroke={GREEN} size={120} />
      <BigJersey n={11} cx={455} cy={330} w={300} fill="#fff" stroke={GREEN} size={120} />
      <circle cx={310} cy={330} r={46} fill={C.red} />
      <path d="M290 310 L330 350 M330 310 L290 350" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
    </svg>
  </ThumbFrame>
);
