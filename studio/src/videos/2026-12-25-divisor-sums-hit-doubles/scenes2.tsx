import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { BAD, Card, Chime, Chip, col, Lbl, Mk, NEVER, OK, P3, P7, P31, PC, QCard, Tile, TexAt, TICK } from './parts';

const L = at;

// ============================================================ sol2-cap
export const Sol2Cap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flip = f >= L(scene, 0, 0.5);
  const l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  return (
    <>
      <TexAt x={960} y={130} size={90} start={4} end={l3} tex={flip ? `${col(C.violet, '\\sigma(n)')} \\to n` : `n \\to ${col(C.violet, '\\sigma(n)')}`} />
      <Chip x={420} y={270} color={C.violet} size={54} start={L(scene, 1, 0.12)} end={l3}>odd</Chip>
      <Chip x={620} y={270} color={C.violet} size={54} start={L(scene, 1, 0.25)} end={l3}>no repeated prime</Chip>
      <TexAt x={960} y={390} size={72} start={L(scene, 1, 0.5)} end={l3} tex={'3 \\times 5 \\times 7 = 105 > 100'} />
      <Mk x={1480} y={405} ok={false} start={L(scene, 1, 0.8)} end={l3} />
      <TexAt x={960} y={540} size={72} start={l2 + 6} end={l3} tex={`n = p \\quad\\text{or}\\quad n = p \\times q`} />
      <TexAt x={960} y={660} size={72} start={L(scene, 2, 0.45)} end={l3} tex={`\\sigma(n) = (1 + p) \\quad\\text{or}\\quad (1 + p)(1 + q)`} />
      <TexAt x={120} y={135} w={1100} align="left" size={64} start={l3 + 6} end={l4} tex={`p = 3: \\quad 4 = \\dfrac{4}{3} \\times 3`} />
      <TexAt x={120} y={310} w={1100} align="left" size={64} start={L(scene, 3, 0.3)} end={l4} tex={`p = 7: \\quad 8 < \\dfrac{4}{3} \\times 7 = \\dfrac{28}{3}`} />
      <TexAt x={960} y={490} size={76} color={C.violet} start={L(scene, 3, 0.58)} end={l4} tex={`1 + p \\le \\dfrac{4}{3}\\, p`} />
      <Lbl x={960} y={705} w={1400} align="center" size={50} color={C.muted} start={L(scene, 3, 0.8)} end={l4}>adding 1 is at most a third of p</Lbl>
      <TexAt x={960} y={250} size={76} start={l4 + 6} tex={`\\dfrac{4}{3} \\times \\dfrac{4}{3} = \\dfrac{16}{9} < 2`} />
      <TexAt x={960} y={480} size={76} color={C.violet} start={L(scene, 4, 0.55)} tex={`\\sigma(n) < 2n \\le 200`} />
    </>
  );
};

// ============================================================ sol2-targets
type Cell = { tex: string; note?: string; ok: boolean; t: number };
export const Sol2Targets: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = [4, 8, 16, 32, 64, 128];
  const top = (i: number) => 175 + 95 * i;
  const one: (Cell | null)[] = [
    { tex: '3', ok: true, t: L(scene, 1, 0.3) }, { tex: '7', ok: true, t: L(scene, 1, 0.65) },
    { tex: '15', note: '3 × 5', ok: false, t: L(scene, 2, 0.15) }, { tex: '31', ok: true, t: L(scene, 3, 0.1) },
    { tex: '63', note: '7 × 9', ok: false, t: L(scene, 4, 0.1) }, { tex: '127', note: '> 100', ok: false, t: L(scene, 5, 0.08) },
  ];
  const two: (Cell | null)[][] = [
    [], [],
    [{ tex: '4 \\times 4', note: '3 twice', ok: false, t: L(scene, 2, 0.5) }],
    [{ tex: '4 \\times 8', note: '3 × 7', ok: true, t: L(scene, 3, 0.45) }],
    [{ tex: '4 \\times 16', note: '15', ok: false, t: L(scene, 4, 0.35) }, { tex: '8 \\times 8', note: '7 twice', ok: false, t: L(scene, 4, 0.6) }],
    [{ tex: '8 \\times 16', note: '15 again', ok: false, t: L(scene, 5, 0.5) }, { tex: '4 \\times 32', note: '3 × 31', ok: true, t: L(scene, 6, 0.2) }],
  ];
  const ns: [string, number][] = [['3', L(scene, 1, 0.45)], ['7', L(scene, 1, 0.8)], ['', 0], ['31, 21', L(scene, 3, 0.7)], ['', 0], ['93', L(scene, 6, 0.5)]];
  const l7 = L(scene, 7, 0);
  const pulse = f >= l7 ? 1 + 0.08 * Math.sin((f - l7) / 5) : 1;
  const cellView = (c: Cell, x: number, y: number, key: string) => (
    <span key={key}>
      <TexAt x={x} y={y + 6} w={300} align="left" size={52} start={c.t} tex={c.tex} color={c.ok ? C.ink : C.ink} />
      {c.note && <Lbl x={x + (c.tex.length > 4 ? 256 : 186)} y={y + 8} w={200} size={48} color={c.ok ? OK : BAD} weight={700} start={c.t + 6}>{c.note}</Lbl>}
      <Mk x={x + (c.tex.length > 4 ? 190 : 120)} y={y + 10} ok={c.ok} start={c.t + 4} size={46} />
    </span>
  );
  return (
    <>
      <Lbl x={190} y={122} w={200} align="center" size={40} color={C.muted} start={4}>sum</Lbl>
      <Lbl x={330} y={122} w={240} size={40} color={C.muted} start={4}>one bracket</Lbl>
      <Lbl x={720} y={122} w={400} size={40} color={C.muted} start={4}>two different brackets</Lbl>
      <Lbl x={1640} y={122} w={200} size={40} color={C.muted} start={4}>n</Lbl>
      {T.map((v, i) => <TexAt key={v} x={190} y={top(i) + 6} w={200} size={60} start={L(scene, 0, 0.3 + 0.1 * i)} tex={String(v)} color={C.violet} />)}
      <Lbl x={960} y={770} w={1200} align="center" size={50} color={C.muted} start={L(scene, 0, 0.8)} end={L(scene, 2, 0)}>smallest bracket: 1 + 3 = 4</Lbl>
      {one.map((c, i) => c && cellView(c, 330, top(i), `o${i}`))}
      {two.flatMap((cs, i) => cs.map((c, j) => cellView(c!, 720 + 470 * j, top(i), `t${i}${j}`)))}
      {ns.map(([t, s], i) => t && (
        <div key={i} style={{ position: 'absolute', left: 1640, top: top(i) + 6, opacity: ease(f, s, 10), transform: `scale(${pulse})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
          <Tex tex={t.replace(',', ',\\;')} size={56} color={C.primary} />
        </div>
      ))}
      <TexAt x={960} y={752} w={1500} size={60} start={l7 + 20} tex={'1 + 1 + 0 + 2 + 0 + 1 = 5'} />
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const l4 = L(scene, 4, 0);
  const W = 860;
  const Head: React.FC<{ k: string; v: string }> = ({ k, v }) => (
    <div style={{ display: 'flex', gap: 18, alignItems: 'baseline', marginBottom: 6 }}><span style={{ color: C.muted, fontSize: 38 }}>{k}</span><span style={{ fontSize: 60, fontWeight: 900 }}>{v}</span></div>
  );
  return (
    <>
      <Card x={80} y={130} w={W} start={L(scene, 0, 0.05)} end={l4} border={BAD}>
        <Head k="Choice A" v="3" />
        <Tex tex={`${col(P3, '3')}, ${col(P7, '7')}, ${col(P31, '31')} \\to 3`} size={56} />
        <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>{['3 × 7', '3 × 31'].map((g) => <span key={g} style={{ border: `3px dashed ${C.muted}`, color: C.muted, borderRadius: 999, padding: '2px 22px', fontSize: 48 }}>{g}</span>)}</div>
      </Card>
      <Card x={980} y={130} w={W} start={L(scene, 1, 0.05)} end={l4} border={BAD}>
        <Head k="Choice B" v="4" />
        <Tex tex={`3, 7, 21, 31 \\to 4`} size={56} />
        <div style={{ marginTop: 8 }}><span style={{ border: `3px dashed ${C.muted}`, color: C.muted, borderRadius: 999, padding: '2px 22px', fontSize: 48 }}>93 missing</span></div>
      </Card>
      <Card x={80} y={470} w={W} start={L(scene, 2, 0.05)} end={l4} border={BAD}>
        <Head k="Choice D" v="6" />
        <Tex tex={'5 + 1 = 6'} size={56} />
        <div style={{ marginTop: 6 }}><Tex tex={`\\sigma(1) = 1,\\quad ${col(BAD, '2 \\le n')}`} size={52} /></div>
      </Card>
      <Card x={980} y={470} w={W} start={L(scene, 3, 0.05)} border={BAD}>
        <Head k="Choice E" v="8" />
        <Tex tex={'5 + 3 = 8'} size={56} />
        <div style={{ display: 'flex', gap: 28, marginTop: 8 }}>
          {[['1', '2 - 1'], ['15', '16 - 1'], ['63', '64 - 1']].map(([a, b]) => (
            <div key={a} style={{ textAlign: 'center' }}>
              <span style={{ display: 'inline-block', color: BAD, border: `4px solid ${BAD}`, borderRadius: 999, padding: '0 24px', fontSize: 50, fontWeight: 900 }}>{a}</span>
              <div><Tex tex={b} size={48} color={C.muted} /></div>
            </div>
          ))}
        </div>
      </Card>
      <TexAt x={80} y={170} w={900} align="left" size={72} start={l4 + 4} tex={`\\sigma(15) = 4 \\times 6 = 24`} />
      <Mk x={820} y={185} ok={false} start={L(scene, 4, 0.35)} />
      <TexAt x={80} y={330} w={900} align="left" size={64} start={L(scene, 4, 0.4)} tex={`63 = 9 \\times 7`} />
      <TexAt x={80} y={430} w={900} align="left" size={64} start={L(scene, 4, 0.55)} tex={`\\sigma(63) = 13 \\times 8 = 104`} />
      <Mk x={830} y={445} ok={false} start={L(scene, 4, 0.85)} />
    </>
  );
};

// ============================================================ variant / try2
const VQ = (m: number) => (
  <>
    σ(n) = the sum of all positive divisors of <i>n</i>. For how many integers <i>n</i> with{' '}
    <span style={{ background: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(useCurrentFrame(), m, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' }}>100 ≤ n ≤ 400</span> is σ(n) a power of 2?
  </>
);
const VCard: React.FC<{ m: number }> = ({ m }) => <QCard x={100} y={260} w={1720}>{VQ(m)}</QCard>;
export const Variant: SceneComponent = ({ scene }) => <VCard m={L(scene, 0, 0.55)} />;
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1220} size={46}>{VQ(0)}</QCard>
    <Countdown scene={scene} seconds={5} x={1620} y={520} tick={TICK} />
  </>
);

// ============================================================ var-sol
export const VarSol: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l4 = L(scene, 4, 0);
  const rows: [string, number, number][] = [['27 \\to 40', 120, 150], ['125 \\to 156', 1000, 150], ['243 \\to 364', 120, 290], ['343 \\to 400', 1000, 290]];
  return (
    <>
      {rows.map(([t, x, y], i) => (
        <span key={t}>
          <TexAt x={x} y={y} w={600} align="left" size={68} start={L(scene, 0, 0.15 + 0.15 * i)} end={l1} tex={t} />
          <Mk x={x + 440} y={y + 8} ok={false} start={L(scene, 0, 0.25 + 0.15 * i)} end={l1} />
        </span>
      ))}
      <Lbl x={120} y={430} w={1500} size={50} color={C.muted} start={L(scene, 0, 0.8)} end={l1}>odd prime squares: odd sums</Lbl>
      <TexAt x={120} y={150} w={1000} align="left" size={72} start={l1 + 6} end={l4} tex={`127 + 1 = 128`} />
      <Mk x={720} y={165} ok start={L(scene, 1, 0.55)} end={l4} />
      <TexAt x={120} y={270} w={1200} align="left" size={68} start={L(scene, 2, 0.1)} end={l4} tex={`256 - 1 = 255 = 5 \\times 51`} />
      <Mk x={1000} y={282} ok={false} start={L(scene, 2, 0.35)} end={l4} />
      <TexAt x={120} y={380} w={1200} align="left" size={68} start={L(scene, 2, 0.6)} end={l4} tex={`512 - 1 = 511 > 400`} />
      <Mk x={1000} y={392} ok={false} start={L(scene, 2, 0.85)} end={l4} />
      <TexAt x={120} y={510} w={1200} align="left" size={72} start={L(scene, 3, 0.1)} end={l4} tex={`${col(P7, '7')} \\times ${col(P31, '31')} = 217`} />
      <Mk x={760} y={525} ok start={L(scene, 3, 0.35)} end={l4} />
      <TexAt x={120} y={630} w={1200} align="left" size={72} start={L(scene, 3, 0.55)} end={l4} tex={`${col(P3, '3')} \\times 127 = 381`} />
      <Mk x={760} y={645} ok start={L(scene, 3, 0.8)} end={l4} />
      {[['3 \\times 7 = 21', 120, 150, 'too small'], ['3 \\times 31 = 93', 960, 150, 'too small'], ['3 \\times 7 \\times 31 = 651', 120, 280, 'too big'], ['7 \\times 127 = 889', 960, 280, 'too big']].map(([t, x, y, n], i) => (
        <span key={t as string}>
          <TexAt x={x as number} y={y as number} w={800} align="left" size={56} color={C.muted} start={L(scene, 4, 0.05 + 0.1 * i)} tex={t as string} />
          <Lbl x={(x as number) + 20} y={(y as number) + 70} w={500} size={38} color={C.muted} weight={700} start={L(scene, 4, 0.1 + 0.1 * i)}>{n as string}</Lbl>
        </span>
      ))}
      {[127, 217, 381].map((v, i) => <Chip key={v} x={300 + 260 * i} y={470} color={C.violet} size={72} start={L(scene, 4, 0.5 + 0.1 * i)}>{v}</Chip>)}
      <Chip x={1200} y={460} color={OK} size={96} solid start={L(scene, 4, 0.82)}>3</Chip>
      <Chime at={L(scene, 4, 1)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  return (
    <>
      <TexAt x={960} y={160} size={110} start={L(scene, 0, 0.1)} tex={`32 = ${col(C.violet, '4')} \\times ${col(C.primary, '8')}`} />
      <Lbl x={960} y={330} w={1500} align="center" size={64} color={C.violet} start={L(scene, 0, 0.55)}>test one prime at a time</Lbl>
      {[3, 7, 31].map((p, i) => <Tile key={p} x={560 + 400 * i} y={450} p={p} start={L(scene, 0, 0.7 + 0.08 * i)} />)}
      <SignOff start={L(scene, 1, 0.1)} text="See you at the next one!" />
    </>
  );
};
