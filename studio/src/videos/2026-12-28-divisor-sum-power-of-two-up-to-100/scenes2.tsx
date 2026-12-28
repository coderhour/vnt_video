import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { BAD, Card, Chime, Chip, col, lineEnd, Lbl, Mk, OK, P3, P7, P31, QCard, Seq, sq, Tile, TexAt, TICK, wf } from './parts';

const L = at;

// ============================================================ sol2-cap
export const Sol2Cap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flip = f >= wf(scene, 0, 'backwards') - 10;
  const l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const [t3, t5, t7] = sq(scene, 1, 'three five seven');
  const big = wf(scene, 1, 'too big');
  return (
    <>
      <TexAt x={960} y={130} size={90} start={4} end={l3} tex={flip ? `${col(C.violet, '\\text{sum}')} \\to n` : `n \\to ${col(C.violet, '\\text{sum}')}`} />
      <Chip x={420} y={270} color={C.violet} size={54} start={wf(scene, 1, 'is odd')} end={l3}>odd</Chip>
      <Chip x={620} y={270} color={C.violet} size={54} start={wf(scene, 1, 'no repeated')} end={l3}>no repeated prime</Chip>
      <Seq x={330} y={390} size={72} end={l3} parts={[['3', t3], ['\\times 5', t5], ['\\times 7', t7], ['= 105 > 100', big - 20]]} />
      <Mk x={1200} y={410} ok={false} start={big} end={l3} />
      <TexAt x={960} y={540} size={72} start={wf(scene, 2, 'two primes')} end={l3} tex={`n = p \\quad\\text{or}\\quad n = p \\times q`} />
      <TexAt x={960} y={660} size={64} start={wf(scene, 2, 'two brackets')} end={l3} tex={`\\text{sum} = (1 + p) \\quad\\text{or}\\quad (1 + p)(1 + q)`} />
      <TexAt x={120} y={135} w={1100} align="left" size={64} start={wf(scene, 3, 'is three')} end={l4} tex={`p = 3: \\quad 4 = \\dfrac{4}{3} \\times 3`} />
      <TexAt x={120} y={325} w={1100} align="left" size={64} start={wf(scene, 3, 'so each')} end={l4} tex={`p = 7: \\quad 8 < \\dfrac{4}{3} \\times 7 = \\dfrac{28}{3}`} />
      <TexAt x={960} y={510} size={76} color={C.violet} start={wf(scene, 3, 'four thirds')} end={l4} tex={`1 + p \\le \\dfrac{4}{3}\\, p`} />
      <Lbl x={960} y={730} w={1400} align="center" size={50} color={C.muted} start={wf(scene, 3, 'its prime')} end={l4}>adding 1 is at most a third of p</Lbl>
      <TexAt x={960} y={250} size={76} start={wf(scene, 4, 'sixteen ninths')} tex={`\\dfrac{4}{3} \\times \\dfrac{4}{3} = \\dfrac{16}{9} < 2`} />
      <TexAt x={960} y={480} size={76} color={C.violet} start={wf(scene, 4, 'sum is under')} tex={`\\text{sum} < 2n \\le 200`} />
    </>
  );
};

// ============================================================ sol2-targets
type Cell = { tex: string; note?: string; ok: boolean; t: number };
export const Sol2Targets: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = [4, 8, 16, 32, 64, 128];
  const top = (i: number) => 180 + 95 * i;
  const one: (Cell | null)[] = [
    { tex: '3', ok: true, t: wf(scene, 1, 'four gives three', 2) }, { tex: '7', ok: true, t: wf(scene, 1, 'eight gives seven', 2) },
    { tex: '15', note: '3 × 5', ok: false, t: wf(scene, 2, 'fifteen') }, { tex: '31', ok: true, t: wf(scene, 3, 'gives thirty', 1) },
    { tex: '63', note: '7 × 9', ok: false, t: wf(scene, 4, 'sixty', 0, 1) }, { tex: '127', note: '> 100', ok: false, t: wf(scene, 5, 'prime over') },
  ];
  const two: Cell[][] = [
    [], [],
    [{ tex: '4 \\times 4', note: '3 twice', ok: false, t: wf(scene, 2, 'three used') }],
    [{ tex: '4 \\times 8', note: '3 × 7', ok: true, t: wf(scene, 3, 'four times') }],
    [{ tex: '4 \\times 16', note: '15', ok: false, t: wf(scene, 4, 'or fifteen', 1) }, { tex: '8 \\times 8', note: '7 twice', ok: false, t: wf(scene, 4, 'seven used') }],
    [{ tex: '8 \\times 16', note: '15', ok: false, t: wf(scene, 5, 'eight times') }, { tex: '4 \\times 32', note: '3 × 31', ok: true, t: wf(scene, 6, 'gives three') }],
  ];
  const ns: [number, string, number, number][] = [
    [0, '3', one[0]!.t + 10, 0], [1, '7', one[1]!.t + 10, 0], [3, '31', one[3]!.t + 10, 0], [3, '21', wf(scene, 3, 'twenty'), 90], [5, '93', wf(scene, 6, 'ninety'), 0],
  ];
  const l7 = L(scene, 7, 0);
  const five = wf(scene, 7, 'five');
  const pulse = f >= five ? 1 + 0.08 * Math.sin((f - five) / 5) : 1;
  const cellView = (c: Cell, x: number, y: number, key: string) => (
    <span key={key}>
      <TexAt x={x} y={y + 6} w={300} align="left" size={56} start={c.t} tex={c.tex} />
      {c.note && <Lbl x={x + (c.tex.length > 4 ? 285 : 192)} y={y + 8} w={200} size={48} color={c.ok ? OK : BAD} weight={700} start={c.t + 6}>{c.note}</Lbl>}
      <Mk x={x + (c.tex.length > 4 ? 226 : 132)} y={y + 10} ok={c.ok} start={c.t + 4} size={46} />
    </span>
  );
  return (
    <>
      <Lbl x={140} y={120} w={200} align="center" size={48} color={C.muted} start={4}>sum</Lbl>
      <Lbl x={250} y={120} w={300} size={48} color={C.muted} start={4}>bracket − 1</Lbl>
      <Lbl x={620} y={120} w={600} size={48} color={C.muted} start={4}>two different brackets</Lbl>
      <Lbl x={1600} y={120} w={200} size={48} color={C.muted} start={4}>n</Lbl>
      {T.map((v, i) => <TexAt key={v} x={140} y={top(i) + 6} w={200} size={60} start={L(scene, 0, 0.3 + 0.1 * i)} tex={String(v)} color={C.violet} />)}
      <Lbl x={960} y={775} w={1200} align="center" size={50} color={C.muted} start={wf(scene, 0, 'smallest bracket')} end={L(scene, 2, 0)}>smallest bracket: 1 + 3 = 4</Lbl>
      {one.map((c, i) => c && cellView(c, 250, top(i), `o${i}`))}
      {two.flatMap((cs, i) => cs.map((c, j) => cellView(c, 620 + 470 * j, top(i), `t${i}${j}`)))}
      {ns.map(([row, t, s, dx], i) => (
        <div key={i} style={{ position: 'absolute', left: 1600 + dx, top: top(row) + 6, opacity: ease(f, s, 10), transform: `scale(${pulse})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
          <Tex tex={dx ? `,\\; ${t}` : t} size={56} color={C.primary} />
        </div>
      ))}
      <TexAt x={960} y={762} w={1500} size={60} start={l7 + 20} tex={'1 + 1 + 0 + 2 + 0 + 1 = 5'} />
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const W = 860;
  const Head: React.FC<{ k: string; v: string }> = ({ k, v }) => (
    <div style={{ display: 'flex', gap: 18, alignItems: 'baseline', marginBottom: 6 }}><span style={{ color: C.muted, fontSize: 48 }}>{k}</span><span style={{ fontSize: 60, fontWeight: 900 }}>{v}</span></div>
  );
  const ghost = (g: string, dashed = true) => <span key={g} style={{ border: `3px ${dashed ? 'dashed' : 'solid'} ${C.muted}`, color: C.muted, borderRadius: 999, padding: '2px 22px', fontSize: 48 }}>{g}</span>;
  return (
    <>
      <Card x={80} y={130} w={W} start={L(scene, 0, 0.05)} border={BAD}>
        <Head k="Choice A" v="2" />
        <Tex tex={'21, 93 \\to 2'} size={56} />
        <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>{['3', '7', '31'].map((g) => ghost(g))}</div>
      </Card>
      <Mk x={80 + W - 80} y={146} ok={false} start={wf(scene, 0, 'only')} />
      <Card x={980} y={130} w={W} start={L(scene, 1, 0.05)} border={BAD}>
        <Head k="Choice B" v="3" />
        <Tex tex={`${col(P3, '3')}, ${col(P7, '7')}, ${col(P31, '31')} \\to 3`} size={56} />
        <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>{['3 × 7', '3 × 31'].map((g) => ghost(g))}</div>
      </Card>
      <Mk x={980 + W - 80} y={146} ok={false} start={wf(scene, 1, 'misses')} />
      <Card x={80} y={470} w={W} start={L(scene, 2, 0.05)} border={BAD}>
        <Head k="Choice C" v="4" />
        <Tex tex={'3, 7, 21, 31 \\to 4'} size={56} />
        <div style={{ marginTop: 8 }}>{ghost('93', true)}</div>
      </Card>
      <Mk x={80 + W - 80} y={486} ok={false} start={wf(scene, 2, 'missed')} />
      <Card x={980} y={470} w={W} start={L(scene, 3, 0.05)} border={BAD}>
        <Head k="Choice E" v="6" />
        <Tex tex={'5 + 1 = 6'} size={56} />
        <div style={{ marginTop: 8 }}><span style={{ border: `4px solid ${BAD}`, color: BAD, borderRadius: 999, padding: '2px 24px', fontSize: 48, fontWeight: 900 }}>n = 1, sum 1</span></div>
        <div style={{ marginTop: 10, fontSize: 48, fontWeight: 800 }}>sum <span style={{ color: BAD }}>not greater than 1</span></div>
      </Card>
      <Mk x={980 + W - 80} y={486} ok={false} start={wf(scene, 3, 'n equals one')} />
    </>
  );
};

// ============================================================ variant / try2
const VQ = (m: number) => (
  <>
    How many positive integers have divisors that add up to{' '}
    <span style={{ background: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(useCurrentFrame(), m, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', whiteSpace: 'nowrap' }}>exactly 1024</span>?
  </>
);
export const Variant: SceneComponent = ({ scene }) => <QCard x={100} y={260} w={1720}>{VQ(wf(scene, 0, 'exactly'))}</QCard>;
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1300} size={50}>{VQ(0)}</QCard>
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

// ============================================================ var-sol
export const VarSol: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l4 = L(scene, 4, 0);
  const cubes = wf(scene, 0, 'cubes'), fifth = wf(scene, 0, 'fifth');
  const rows: [string, number, number, number][] = [['27 \\to 40', 120, 150, cubes], ['125 \\to 156', 1000, 150, cubes + 14], ['343 \\to 400', 120, 290, cubes + 28], ['243 \\to 364', 1000, 290, fifth]];
  const [b4, b8, b32, b128] = sq(scene, 1, 'four eight thirty hundred');
  const bs = [b4, b8, b32, b128];
  const exps = sq(scene, 2, 'two three five seven');
  const tx = [260, 560, 860, 1160];
  const [two1] = sq(scene, 3, 'two plus three');
  const struck = [['15', '3 \\times 5'], ['63', '7 \\times 9'], ['255', '5 \\times 51'], ['511', '7 \\times 73'], ['1023', '3 \\times 341']];
  const sx = [120, 620, 1120, 120, 700], sy = [540, 540, 540, 630, 630];
  const [r3a, r3b, r3c, r3d] = sq(scene, 4, 'three seven thirty seven one');
  const l5 = l4;
  return (
    <>
      {rows.map(([t, x, y, s], i) => (
        <span key={t}>
          <TexAt x={x} y={y} w={600} align="left" size={68} start={s} end={l1} tex={t} />
          <Mk x={x + 440} y={y + 8} ok={false} start={s + 14} end={l1} />
        </span>
      ))}
      <Lbl x={120} y={430} w={1700} size={50} color={C.muted} start={wf(scene, 0, 'squares')} end={l1}>squares, 4th and 6th powers: odd sums</Lbl>
      <Lbl x={120} y={510} w={1700} size={50} color={C.muted} start={wf(scene, 0, 'fail too')} end={l1}>11 × 11 × 11 → 1464, already over 1024</Lbl>
      <TexAt x={120} y={125} w={900} align="left" size={56} color={C.muted} start={wf(scene, 1, 'one less')} end={l5} tex={'\\text{bracket} - 1 \\text{ must be prime}'} />
      {struck.map((t, i) => (
        <TexAt key={t[0]} x={sx[i]} y={sy[i]} w={600} align="left" size={56} color={C.muted} start={wf(scene, 1, 'must be prime') + 6 * i} end={l2} tex={`${col(BAD, `\\cancel{${t[0]}}`)} = ${t[1]}`} />
      ))}
      {[3, 7, 31, 127].map((p, i) => (
        <span key={p}>
          <TexAt x={tx[i]} y={205} w={240} size={72} color={C.violet} start={bs[i]} end={l5} tex={String([4, 8, 32, 128][i])} />
          <Tile x={tx[i]} y={300} p={p} start={bs[i] + 4} end={l5} />
        </span>
      ))}
      {exps.map((s, i) => <TexAt key={i} x={tx[i]} y={465} w={240} size={60} start={s} end={l5} tex={`2^{${col(C.violet, String([2, 3, 5, 7][i]))}}`} />)}
      <TexAt x={1580} y={300} w={540} size={72} start={wf(scene, 2, 'ten twos')} end={l5} tex={'1024 = 2^{10}'} />
      <TexAt x={1580} y={420} w={540} size={64} start={two1} end={l5} tex={'2 + 3 + 5 = 10'} />
      <TexAt x={1580} y={520} w={540} size={64} start={wf(scene, 3, 'so does')} end={l5} tex={'3 + 7 = 10'} />
      <Lbl x={1580} y={620} w={540} align="center" size={48} color={C.muted} start={wf(scene, 3, 'no other')} end={l5}>each at most once</Lbl>
      <Seq x={120} y={200} size={72} parts={[['4 \\times 8 \\times 32 \\to', l4 + 4], [col(P3, '3'), r3a], [`\\times ${col(P7, '7')}`, r3b], [`\\times ${col(P31, '31')}`, r3c], [`${col(C.muted, '= 651')}`, r3c + 20]]} />
      <Seq x={120} y={380} size={72} parts={[['8 \\times 128 \\to', wf(scene, 4, 'or seven') - 10], [col(P7, '7'), r3d - 0], [`\\times ${col('#2f80ed', '127')}`, wf(scene, 4, 'one hundred')], [`${col(C.muted, '= 889')}`, wf(scene, 4, 'twenty seven', 1) + 20]]} />
      <Chip x={120} y={560} color={OK} size={96} solid start={wf(scene, 4, 'two numbers')}>2 numbers</Chip>
      <Chime at={lineEnd(scene, 4)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  return (
    <>
      <TexAt x={960} y={160} size={110} start={wf(scene, 0, 'if a product')} tex={`32 = ${col(C.violet, '4')} \\times ${col(C.primary, '8')}`} />
      <Lbl x={960} y={330} w={1500} align="center" size={64} color={C.violet} start={wf(scene, 0, 'test one')}>test one prime at a time</Lbl>
      {[3, 7, 31].map((p, i) => <Tile key={p} x={560 + 400 * i} y={450} p={p} start={wf(scene, 0, 'test one') + 12 + 10 * i} />)}
      <SignOff start={L(scene, 1, 0.1)} text="See you at the next one!" />
    </>
  );
};
