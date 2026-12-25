import { Sequence, useCurrentFrame } from 'remotion';
import { range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Choices } from '../../lib/ui';
import { BAD, CH, Chip, Card, Chime, col, Draw16, Lbl, Mk, NEVER, P3, P7, P31, PC, QCard, QTEXT, Svg, Tile, TexAt, TICK, OK } from './parts';

const L = at;
const CHOICES = CH;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = L(scene, 0, 0.05), t8 = L(scene, 0, 0.18), t16 = L(scene, 0, 0.36), l2 = L(scene, 1, 0);
  const n = f >= l2 ? 0 : f >= t16 ? 16 : f >= t8 ? 8 : f >= t4 ? 4 : 0;
  return (
    <>
      <Draw16 ox={300} oy={140} s={0.95} filled={(i) => i < n} start={0} />
      <Chip x={1300} y={260} color={P3} size={80} start={t4} end={l2}>4, 8, 16</Chip>
      <Lbl x={1570} y={400} w={560} align="center" size={52} color={C.muted} start={t16} end={l2}>a perfect fit</Lbl>
      <TexAt x={1540} y={300} w={700} size={72} start={l2 + 4} tex={'1 + 2 + 3 + 6 = ?'} />
      <Lbl x={1570} y={450} w={600} align="center" size={50} color={C.violet} start={L(scene, 1, 0.5)}>divisors → perfect fit?</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const m: [number, number, number] = [L(scene, 0, 0.3), L(scene, 2, 0.45), L(scene, 2, 0.75)];
  return (
    <>
      <QCard x={100} y={110} w={1720}>{QTEXT(m)}</QCard>
      <TexAt x={960} y={500} size={64} start={L(scene, 1, 0.1)} tex={'\\sigma(6) = 1 + 2 + 3 + 6 = 12'} />
      <Choices x={160} y={690} start={(i) => [L(scene, 3, 0.1), L(scene, 3, 0.4), L(scene, 3, 0.7), L(scene, 4, 0.05), L(scene, 4, 0.55)][i]} items={CHOICES} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chain = [1, 2, 4, 8, 16];
  const t = [0.18, 0.32, 0.46, 0.6, 0.76];
  const l1 = L(scene, 1, 0);
  return (
    <>
      {chain.map((v, i) => (
        <span key={v}>
          <TexAt x={190 + 290 * i} y={170} w={200} size={96} start={L(scene, 0, t[i])} tex={String(v)} color={C.violet} />
          {i < 4 && <TexAt x={335 + 290 * i} y={178} w={120} size={64} start={L(scene, 0, t[i + 1]) - 4} tex={'\\xrightarrow{\\times 2}'} color={C.muted} />}
        </span>
      ))}
      <TexAt x={1620} y={170} w={200} size={96} start={L(scene, 0, 0.92)} tex={'\\ldots'} color={C.muted} />
      <Draw16 ox={1150} oy={400} s={0.55} filled={(i) => i < 12} start={l1} />
      <TexAt x={300} y={470} w={760} size={84} start={L(scene, 1, 0.1)} tex={'\\sigma(6) = 12'} />
      <Mk x={540} y={492} ok={false} start={L(scene, 1, 0.45)} size={72} />
      <Lbl x={680} y={600} w={800} align="center" size={52} color={BAD} start={L(scene, 1, 0.5)}>so 6 is out</Lbl>
      <Lbl x={1420} y={810} w={500} align="center" size={42} color={C.muted} start={L(scene, 1, 0.3)}>12 players, 4 spots empty</Lbl>
      {f < 0 && null}
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1280} size={44}>{QTEXT()}</QCard>
    <Choices x={100} y={560} start={() => 0} items={CHOICES} />
    <Countdown scene={scene} seconds={5} x={1620} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-grid
export const SolGrid: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const cx = [420, 600], ry = [370, 500];
  const cell = (r: number, c: number) => [1, 3, 7, 21][r * 2 + c];
  return (
    <>
      <TexAt x={960} y={90} w={900} size={110} start={4} end={l1} tex={'n = 21'} />
      <TexAt x={600} y={110} w={1000} size={80} start={l1} tex={`21 = ${col(P3, '3')} \\times ${col(P7, '7')}`} />
      {[1, 3, 7, 21].map((v, i) => (
        <Chip key={v} x={170 + 190 * i} y={230} color={v === 3 ? P3 : v === 7 ? P7 : C.muted} size={64} start={L(scene, 1, 0.45 + 0.1 * i)} end={l2 + 6}>{v}</Chip>
      ))}
      {/* 2 x 2 grid */}
      {[0, 1].map((c) => <TexAt key={`c${c}`} x={cx[c] + 90} y={280} w={180} size={60} start={l2 + 4 + 4 * c} end={l4} color={c ? P3 : C.muted} tex={['1', '3'][c]} />)}
      {[0, 1].map((r) => <TexAt key={`r${r}`} x={300} y={ry[r] + 25} w={120} size={60} start={l2 + 8 + 4 * r} end={l4} color={r ? P7 : C.muted} tex={['1', '7'][r]} />)}
      {[0, 1].flatMap((r) => [0, 1].map((c) => (
        <Card key={`${r}${c}`} x={cx[c]} y={ry[r]} w={180} start={l2 + 10 + 4 * (r * 2 + c)} end={l4} border={r === 0 ? undefined : undefined} size={60}>
          <div style={{ textAlign: 'center', color: PC[cell(r, c)] ?? (cell(r, c) === 21 ? C.ink : C.muted) }}>{cell(r, c)}</div>
        </Card>
      )))}
      <TexAt x={850} y={400} w={700} size={60} align="left" start={L(scene, 2, 0.5)} end={l4} color={C.violet} tex={'1 + 3'} />
      <TexAt x={850} y={530} w={700} size={60} align="left" start={L(scene, 2, 0.75)} end={l4} color={C.violet} tex={'7 \\times (1 + 3)'} />
      <TexAt x={960} y={650} w={1500} size={68} start={l3 + 6} tex={`\\sigma(21) = (1 + ${col(P3, '3')}) \\times (1 + ${col(P7, '7')})`} />
      <TexAt x={960} y={740} w={1500} size={68} start={L(scene, 3, 0.55)} tex={'= 4 \\times 8 = 32'} />
      <TexAt x={1330} y={230} w={1100} size={56} start={l4} tex={'\\sigma(n) = (\\ldots) \\times (\\ldots) \\times \\cdots'} />
      <TexAt x={1330} y={340} w={1100} size={56} start={L(scene, 4, 0.4)} tex={`12 = ${col(C.violet, '2^2')} \\times ${col(P3, '3')}`} />
      <TexAt x={1330} y={440} w={1100} size={56} start={L(scene, 4, 0.55)} tex={`\\to (1 + 2 + 4) \\times (1 + 3)`} />
      <Lbl x={1330} y={550} w={900} align="center" size={44} color={C.muted} start={L(scene, 4, 0.7)}>a repeated prime: a longer bracket</Lbl>
    </>
  );
};

// ============================================================ sol1-rule
export const SolRule: SceneComponent = ({ scene }) => {
  const g = L(scene, 1, 0.1), bad = L(scene, 1, 0.5);
  return (
    <>
      <TexAt x={960} y={150} size={96} start={L(scene, 0, 0.35)} tex={'32 = 2 \\times 2 \\times 2 \\times 2 \\times 2'} />
      <Lbl x={960} y={290} w={1200} align="center" size={52} color={C.muted} start={L(scene, 0, 0.7)}>nothing but 2s</Lbl>
      <TexAt x={960} y={390} size={88} start={g} tex={`${col(C.violet, '(2 \\times 2)')} \\times ${col(C.primary, '(2 \\times 2 \\times 2)')} = ${col(C.violet, '4')} \\times ${col(C.primary, '8')}`} />
      <TexAt x={620} y={560} size={80} start={bad} tex={'4 \\times 6 = 24'} />
      <TexAt x={620} y={660} size={80} start={bad + 20} tex={`6 = 2 \\times ${col(BAD, '3')}`} />
      <Lbl x={1160} y={600} w={700} size={54} color={BAD} start={bad + 30}>one bad bracket</Lbl>
    </>
  );
};

// ============================================================ sol1-two
export const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0);
  return (
    <>
      <TexAt x={120} y={150} w={900} align="left" size={64} start={L(scene, 0, 0.35)} tex={`2:\\; ${col(C.muted, '1')} + 2 = 3`} />
      <TexAt x={120} y={270} w={900} align="left" size={64} start={L(scene, 1, 0.1)} tex={`4:\\; ${col(C.muted, '1')} + 2 + 4 = 7`} />
      <TexAt x={120} y={390} w={900} align="left" size={64} start={L(scene, 1, 0.3)} tex={`8:\\; ${col(C.muted, '1')} + 2 + 4 + 8 = 15`} />
      <Chip x={120} y={520} color={C.violet} size={50} start={L(scene, 1, 0.6)}>all terms after 1 are even</Chip>
      <Chip x={120} y={660} color={C.primary} size={54} solid start={l2 + 40}>n is odd</Chip>
      {range(99).map((i) => {
        const n = i + 2, r = Math.floor(i / 9), c = i % 9;
        const even = n % 2 === 0;
        const t = l2 + 20 + (even ? (i * 1.1) : 0);
        const gone = even && f >= t;
        return (
          <div key={n} style={{ position: 'absolute', left: 1100 + 66 * c, top: 120 + 62 * r, width: 58, height: 54, borderRadius: 10, background: gone ? 'transparent' : '#fff', border: `3px solid ${gone ? 'transparent' : C.line}`, color: gone ? 'transparent' : C.ink, fontSize: 30, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: f >= l2 - 10 ? 1 : 0 }}>{n}</div>
        );
      })}
    </>
  );
};

// ============================================================ sol1-repeat
export const SolRepeat: SceneComponent = ({ scene }) => {
  const rows: [string, number, number, number][] = [
    ['9:\\; 1 + 3 + 9 = 13', 130, L(scene, 0, 0.3), L(scene, 0, 0.75)],
    ['25:\\; 1 + 5 + 25 = 31', 230, L(scene, 1, 0.05), L(scene, 1, 0.12)],
    ['49:\\; 1 + 7 + 49 = 57', 330, L(scene, 1, 0.15), L(scene, 1, 0.25)],
    ['81:\\; 1 + 3 + 9 + 27 + 81 = 121', 430, L(scene, 1, 0.3), L(scene, 1, 0.45)],
  ];
  return (
    <>
      {rows.map(([tex, y, s, m], i) => (
        <span key={i}>
          <TexAt x={120} y={y} w={1100} align="left" size={60} start={s} tex={tex} />
          <Mk x={[800, 880, 880, 1180][i]} y={y + 4} ok={false} start={m} />
        </span>
      ))}
      <Chip x={1200} y={280} color={BAD} size={40} start={L(scene, 1, 0.55)}>an odd number of odd terms</Chip>
      <Lbl x={1200} y={370} w={600} size={44} color={C.muted} start={L(scene, 1, 0.6)}>adds up to an odd sum</Lbl>
      <TexAt x={120} y={550} w={1100} align="left" size={60} start={L(scene, 2, 0.1)} tex={'27:\\; 1 + 3 + 9 + 27 = 40'} />
      <TexAt x={120} y={650} w={1100} align="left" size={60} start={L(scene, 2, 0.35)} tex={`40 = 8 \\times ${col(BAD, '5')}`} />
      <Mk x={620} y={662} ok={false} start={L(scene, 2, 0.5)} />
      <Chip x={1300} y={600} color={C.violet} size={54} solid start={L(scene, 2, 0.6)}>each prime once</Chip>
      <Lbl x={1150} y={720} w={700} size={40} color={C.muted} start={L(scene, 2, 0.7)}>(all the odd prime powers up to 100)</Lbl>
    </>
  );
};

// ============================================================ sol1-primes
export const SolPrimes: SceneComponent = ({ scene }) => {
  const xs = [230, 570, 910, 1250, 1590];
  const tg = [4, 8, 16, 32, 64], cd = [3, 7, 15, 31, 63];
  const l3 = L(scene, 3, 0);
  return (
    <>
      <TexAt x={960} y={110} size={72} start={L(scene, 0, 0.35)} tex={'\\text{prime } p \\to \\text{bracket } 1 + p'} />
      {tg.map((v, i) => <TexAt key={v} x={xs[i]} y={230} w={240} size={72} start={L(scene, 1, 0.35 + 0.1 * i)} tex={String(v)} color={C.violet} />)}
      {cd.map((v, i) => {
        const bad = v === 15 || v === 63;
        const t = L(scene, 2, 0.12 + 0.17 * i);
        return (
          <span key={v}>
            {PC[v] ? (
              <Tile x={xs[i]} y={340} p={v} start={t} sum={`1 + ${v} = ${v + 1}`} sumAt={l3 + 6} />
            ) : (
              <Chip x={xs[i] - 80} y={380} color={bad ? BAD : C.muted} size={72} start={t}>{v}</Chip>
            )}
            {bad && <TexAt x={xs[i]} y={570} w={240} size={56} color={BAD} start={l3 + 6} tex={v === 15 ? '3 \\times 5' : '7 \\times 9'} />}
            {bad && <Mk x={xs[i] + 70} y={360} ok={false} start={l3 + 14} />}
          </span>
        );
      })}
      <TexAt x={960} y={680} size={60} color={C.muted} start={L(scene, 2, 0.9)} tex={'128 - 1 = 127 > 100'} />
    </>
  );
};

// ============================================================ sol1-count
export const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sx = [400, 760, 1120];
  const shelf: [string, number, number, string][] = [
    ['3', 260, L(scene, 0, 0.2), P3], ['7', 420, L(scene, 0, 0.45), P7], ['31', 580, L(scene, 0, 0.7), P31],
    ['21', 790, L(scene, 1, 0.45), C.ink], ['93', 970, L(scene, 1, 0.95), C.ink],
  ];
  const l3 = L(scene, 3, 0);
  return (
    <>
      {[3, 7, 31].map((p, i) => <Tile key={p} x={sx[i]} y={170} p={p} start={2} sum={`1 + ${p}`} sumAt={2} />)}
      <TexAt x={560} y={440} w={1000} size={64} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} tex={`${col(P3, '3')} \\times ${col(P7, '7')} = 21`} />
      <TexAt x={560} y={530} w={1000} size={60} start={L(scene, 1, 0.22)} end={L(scene, 2, 0)} tex={'4 \\times 8 = 32'} />
      <TexAt x={1400} y={440} w={1000} size={64} start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} tex={`${col(P3, '3')} \\times ${col(P31, '31')} = 93`} />
      <TexAt x={1400} y={530} w={1000} size={60} start={L(scene, 1, 0.7)} end={L(scene, 2, 0)} tex={'4 \\times 32 = 128'} />
      <TexAt x={560} y={440} w={1000} size={60} color={BAD} start={L(scene, 2, 0.12)} tex={`${col(P7, '7')} \\times ${col(P31, '31')} = 217 > 100`} />
      <Mk x={900} y={450} ok={false} start={L(scene, 2, 0.35)} />
      <TexAt x={1400} y={440} w={1000} size={60} color={BAD} start={L(scene, 2, 0.5)} tex={'3 \\times 7 \\times 31 = 651 > 100'} />
      <Mk x={1840} y={450} ok={false} start={L(scene, 2, 0.8)} size={48} />
      <TexAt x={640} y={560} w={600} size={96} start={l3 + 6} tex={f >= L(scene, 3, 0.5) ? '3 + 2 = 5' : '3 + 2 \\phantom{{} = 5}'} />
      <Lbl x={1000} y={585} w={560} size={44} color={C.muted} start={l3 + 14}>3 primes + 2 products</Lbl>
      {shelf.map(([t, x, s, c]) => <Chip key={t} x={x} y={690} color={c} size={64} start={s}>{t}</Chip>)}
      <AnswerBadge start={L(scene, 3, 0.85)} chimeAt={L(scene, 3, 1)} />
    </>
  );
};

export const AnswerBadge: React.FC<{ start: number; chimeAt: number }> = ({ start, chimeAt }) => (
  <>
    <Chime at={chimeAt} />
    <Chip x={1400} y={670} color={OK} size={84} solid start={start}>5 (C)</Chip>
  </>
);
