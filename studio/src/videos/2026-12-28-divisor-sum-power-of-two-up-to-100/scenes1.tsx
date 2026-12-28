import { useCurrentFrame } from 'remotion';
import { range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Choices } from '../../lib/ui';
import { BAD, CH, Chip, Card, Chime, col, Draw16, lineEnd, Lbl, Mk, P3, P7, P31, PC, QCard, QTEXT, Seq, sq, Tile, TexAt, TICK, OK, wf } from './parts';

const L = at;
const CHOICES = CH;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [t4, t8, , t16] = sq(scene, 0, 'four eight or sixteen'), l2 = L(scene, 1, 0);
  const n = f >= l2 ? 0 : f >= t16 ? 16 : f >= t8 ? 8 : f >= t4 ? 4 : 0;
  return (
    <>
      <Draw16 ox={300} oy={140} s={0.95} filled={(i) => i < n} start={0} />
      <Chip x={1300} y={260} color={P3} size={80} start={t4} end={l2}>{n >= 16 ? '4, 8, 16' : n >= 8 ? '4, 8' : '4'}</Chip>
      <Lbl x={1330} y={400} w={500} size={52} color={C.muted} start={t16} end={l2}>a perfect fit</Lbl>
      <Lbl x={1550} y={450} w={600} align="center" size={50} color={C.violet} start={wf(scene, 1, 'divisor sums')}>divisors → perfect fit?</Lbl>
    </>
  );
};

/** The answer choices at 1.5x, all on screen from the first frame. */
const BigChoices: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(1.5)', transformOrigin: '100px 460px' }}>
    <Choices x={100} y={460} start={() => 0} items={CHOICES} />
  </div>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const m: [number, number, number] = [wf(scene, 0, 'up to'), wf(scene, 0, 'add up'), wf(scene, 1, 'power')];
  return (
    <>
      <QCard x={100} y={110} w={1720}>{QTEXT(m)}</QCard>
      <BigChoices />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const chain = [1, 2, 4, 8, 16];
  const [r0, , r2, r3, r4, r5] = sq(scene, 0, 'one one two four eight sixteen');
  const ts = [r0, r2, r3, r4, r5];
  const [six, one, two, three, six2, twelve, out] = sq(scene, 1, 'six one two three six twelve so');
  return (
    <>
      {chain.map((v, i) => (
        <span key={v}>
          <TexAt x={190 + 290 * i} y={170} w={200} size={96} start={ts[i]} tex={String(v)} color={C.violet} />
          {i < 4 && <TexAt x={335 + 290 * i} y={178} w={120} size={64} start={ts[i + 1] - 4} tex={'\\xrightarrow{\\times 2}'} color={C.muted} />}
        </span>
      ))}
      <TexAt x={1620} y={170} w={200} size={96} start={wf(scene, 0, 'those are')} tex={'\\ldots'} color={C.muted} />
      <Draw16 ox={1150} oy={400} s={0.55} filled={(i) => i < 12} start={twelve} />
      <Seq x={100} y={470} size={84} gap={22} parts={[['6:', six], ['1', one], ['+\\,2', two], ['+\\,3', three], ['+\\,6', six2], ['= 12', twelve]]} />
      <Mk x={1040} y={492} ok={false} start={out} size={72} />
      <Lbl x={480} y={600} w={800} align="center" size={52} color={BAD} start={out}>so 6 is out</Lbl>
      <Lbl x={1420} y={775} w={500} align="center" size={48} color={C.muted} start={twelve + 6}>12 players, 4 spots empty</Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1380} size={50}>{QTEXT()}</QCard>
    <BigChoices />
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

// ============================================================ sol1-grid
export const SolGrid: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const cx = [420, 600], ry = [370, 500];
  const cell = (r: number, c: number) => [1, 3, 7, 21][r * 2 + c];
  const [tw1, th, se] = sq(scene, 1, 'twenty three seven');
  const [d1, d3, d7, d21] = sq(scene, 1, 'divisors one three seven twenty').slice(1);
  const [one, seven] = [wf(scene, 2, 'one plus'), wf(scene, 2, 'seven times')];
  return (
    <>
      <TexAt x={960} y={90} w={900} size={110} start={wf(scene, 0, 'with twenty')} end={l1} tex={'n = 21'} />
      <TexAt x={960} y={300} w={1500} size={80} color={C.muted} start={2} end={l1} tex={'1,\\; 2,\\; 3,\\; \\ldots,\\; 100'} />
      <Lbl x={960} y={430} w={1200} align="center" size={52} color={C.muted} start={wf(scene, 0, 'divisors')} end={l1}>add up the divisors of each one?</Lbl>
      <Seq x={170} y={110} size={80} parts={[['21 =', tw1], [col(P3, '3'), th], [`\\times ${col(P7, '7')}`, se]]} end={l2} />
      {[1, 3, 7, 21].map((v, i) => (
        <Chip key={v} x={170 + 190 * i} y={230} color={v === 3 ? P3 : v === 7 ? P7 : C.muted} size={64} start={[d1, d3, d7, d21][i]} end={l2 + 6}>{v}</Chip>
      ))}
      {/* 2 x 2 grid */}
      {[0, 1].map((c) => <TexAt key={`c${c}`} x={cx[c] + 90} y={280} w={180} size={60} start={l2 + 4 + 4 * c} end={l4} color={c ? P3 : C.muted} tex={['1', '3'][c]} />)}
      {[0, 1].map((r) => <TexAt key={`r${r}`} x={300} y={ry[r] + 25} w={120} size={60} start={l2 + 8 + 4 * r} end={l4} color={r ? P7 : C.muted} tex={['1', '7'][r]} />)}
      {[0, 1].flatMap((r) => [0, 1].map((c) => (
        <Card key={`${r}${c}`} x={cx[c]} y={ry[r]} w={180} start={l2 + 10 + 4 * (r * 2 + c)} end={l4} size={60}>
          <div style={{ textAlign: 'center', color: PC[cell(r, c)] ?? (cell(r, c) === 21 ? C.ink : C.muted) }}>{cell(r, c)}</div>
        </Card>
      )))}
      <TexAt x={850} y={400} w={700} size={60} align="left" start={one} end={l4} color={C.violet} tex={'1 + 3'} />
      <TexAt x={850} y={530} w={700} size={60} align="left" start={seven} end={l4} color={C.violet} tex={'7 \\times (1 + 3)'} />
      <Seq x={330} y={650} size={68} parts={[[`\\text{sum}(21) = (1 + ${col(P3, '3')})`, wf(scene, 3, 'one plus')], [`\\times (1 + ${col(P7, '7')})`, wf(scene, 3, 'times one plus')]]} end={l4} />
      <Seq x={330} y={740} size={68} parts={[['= 4 \\times 8', wf(scene, 3, 'four times')], ['= 32', wf(scene, 3, 'thirty')]]} end={l4} />
      <TexAt x={960} y={230} w={1500} size={72} start={wf(scene, 4, 'one bracket')} tex={'\\text{divisor sum} = (\\ldots) \\times (\\ldots) \\times \\cdots'} />
      <TexAt x={960} y={370} w={1500} size={72} start={L(scene, 4, 0.55)} tex={`12 = ${col(C.violet, '2^2')} \\times ${col(P3, '3')}`} />
      <TexAt x={960} y={500} w={1500} size={72} start={L(scene, 4, 0.7)} tex={`\\to (1 + 2 + 4) \\times (1 + 3)`} />
      <Lbl x={960} y={640} w={900} align="center" size={48} color={C.muted} start={L(scene, 4, 0.85)}>a repeated prime: a longer bracket</Lbl>
    </>
  );
};

// ============================================================ sol1-rule
export const SolRule: SceneComponent = ({ scene }) => {
  const g = wf(scene, 1, 'every bracket'), bad = wf(scene, 1, 'one bad');
  return (
    <>
      <TexAt x={960} y={150} size={96} start={wf(scene, 0, 'power of two')} tex={'32 = 2 \\times 2 \\times 2 \\times 2 \\times 2'} />
      <Lbl x={960} y={290} w={1200} align="center" size={52} color={C.muted} start={wf(scene, 0, 'nothing else')}>nothing but 2s</Lbl>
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
  const rm = wf(scene, 2, 'no even');
  const one = wf(scene, 3, 'equals one');
  return (
    <>
      <TexAt x={120} y={120} w={780} align="left" size={64} start={wf(scene, 0, 'one plus two')} tex={`2:\\; ${col(C.muted, '1')} + 2 = 3`} />
      <Lbl x={960} y={330} w={1200} align="center" size={96} color={C.violet} start={2} end={wf(scene, 0, 'one plus two')}>prime 2?</Lbl>
      <TexAt x={120} y={220} w={780} align="left" size={64} start={wf(scene, 1, 'more twos')} tex={`4:\\; ${col(C.muted, '1')} + 2 + 4 = 7`} />
      <TexAt x={120} y={320} w={780} align="left" size={64} start={wf(scene, 1, 'only add')} tex={`8:\\; ${col(C.muted, '1')} + 2 + 4 + 8 = 15`} />
      <Chip x={120} y={420} color={C.violet} size={50} start={wf(scene, 1, 'always odd')}>all terms after 1 are even</Chip>
      <Chip x={120} y={520} color={C.primary} size={54} solid start={rm + 50}>n is odd</Chip>
      {range(100).map((i) => {
        const n = i + 1, r = Math.floor(i / 10), c = i % 10;
        const even = n % 2 === 0;
        const gone = (even && f >= rm + 20 + i * 0.5) || (n === 1 && f >= L(scene, 3, 0.9));
        const lit = n === 1 && f >= one && !gone;
        return (
          <div key={n} style={{ position: 'absolute', left: 930 + 94 * c, top: 110 + 68 * r, width: 90, height: 62, borderRadius: 10, background: gone ? 'transparent' : lit ? C.primarySoft : '#fff', border: `3px solid ${gone ? 'transparent' : lit ? C.primary : C.line}`, color: gone ? 'transparent' : C.ink, fontSize: 48, letterSpacing: n === 100 ? -4 : undefined, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: f >= l2 ? 1 : 0 }}>{n}</div>
        );
      })}
      <TexAt x={120} y={620} w={780} align="left" size={60} start={one + 10} tex={'1:\\; \\text{sum} = 1'} />
      <Chip x={120} y={720} color={BAD} size={50} start={wf(scene, 3, 'more than one')}>not greater than 1</Chip>
    </>
  );
};

// ============================================================ sol1-repeat
export const SolRepeat: SceneComponent = ({ scene }) => {
  const [n9, o1, t3, n9b, th13] = sq(scene, 0, 'nine one three nine thirteen');
  const [f5, n49, e81] = sq(scene, 1, 'five nine one');
  const sums = wf(scene, 1, 'odd sums');
  const rows: [string, number, number][] = [
    ['25:\\; 1 + 5 + 25 = 31', 230, f5], ['49:\\; 1 + 7 + 49 = 57', 330, n49], ['81:\\; 1 + 3 + 9 + 27 + 81 = 121', 430, e81],
  ];
  const [tt, fo] = sq(scene, 2, 'twenty forty');
  return (
    <>
      <Seq x={120} y={130} size={60} parts={[['9:', n9], ['1', o1], ['+\\,3', t3], ['+\\,9', n9b], ['= 13', th13]]} />
      <Mk x={700} y={134} ok={false} start={th13 + 8} />
      {rows.map(([tex, y, s], i) => (
        <span key={i}>
          <TexAt x={120} y={y} w={1100} align="left" size={60} start={s} tex={tex} />
          <Mk x={[820, 820, 1180][i]} y={y + 4} ok={false} start={sums + 4 * i} />
        </span>
      ))}
      <Chip x={1300} y={250} color={BAD} size={48} start={wf(scene, 1, 'odd count')}>3 or 5 odd terms</Chip>
      <Lbl x={1300} y={340} w={560} size={48} color={C.muted} start={wf(scene, 1, 'adds up')}>→ odd sum</Lbl>
      <TexAt x={120} y={550} w={1100} align="left" size={60} start={tt} tex={'27:\\; 1 + 3 + 9 + 27 = 40'} />
      <TexAt x={120} y={650} w={1100} align="left" size={60} start={fo} tex={`40 = 8 \\times ${col(BAD, '5')}`} />
      <Mk x={520} y={662} ok={false} start={wf(scene, 2, 'not a')} />
      <Chip x={1300} y={600} color={C.violet} size={54} solid start={wf(scene, 2, 'no prime')}>each prime once</Chip>
      <Lbl x={120} y={770} w={1700} size={48} color={C.muted} start={wf(scene, 2, 'can repeat')}>(every way an odd prime can repeat, up to 100)</Lbl>
    </>
  );
};

// ============================================================ sol1-primes
export const SolPrimes: SceneComponent = ({ scene }) => {
  const xs = [230, 570, 910, 1250, 1590];
  const tg = [4, 8, 16, 32, 64], cd = [3, 7, 15, 31, 63];
  const cs = sq(scene, 2, 'three seven fifteen thirty sixty');
  const [fi, si, le] = [wf(scene, 3, 'fifteen'), wf(scene, 3, 'sixty'), wf(scene, 3, 'leaves')];
  const f = useCurrentFrame();
  return (
    <>
      <Lbl x={960} y={330} w={1200} align="center" size={72} color={C.violet} start={2} end={wf(scene, 1, 'power of two')}>each prime once</Lbl>
      <TexAt x={960} y={110} size={72} start={wf(scene, 0, 'one plus the')} tex={'\\text{prime } p \\to \\text{bracket } 1 + p'} />
      {tg.map((v, i) => <TexAt key={v} x={xs[i]} y={230} w={240} size={72} start={wf(scene, 1, 'power of two') + 18 * i} tex={String(v)} color={C.violet} />)}
      {cd.map((v, i) => {
        const bad = v === 15 || v === 63;
        const t = cs[i];
        const sb = v === 15 ? fi : si;
        return (
          <span key={v}>
            {PC[v] ? (
              <Tile x={xs[i]} y={340} p={v} start={le} sum={`1 + ${v} = ${v + 1}`} />
            ) : null}
            {(bad || f < le + 8) && (
              <Chip x={xs[i] - (v < 10 ? 53 : 75)} y={360} color={bad && f >= sb ? BAD : C.muted} size={72} start={t} end={bad ? undefined : le}>{v}</Chip>
            )}
            {bad && <TexAt x={xs[i]} y={500} w={240} size={56} color={BAD} start={sb + 10} tex={v === 15 ? '3 \\times 5' : '7 \\times 9'} />}
            {bad && <Mk x={xs[i] + 80} y={335} ok={false} start={sb + 10} />}
          </span>
        );
      })}
      <TexAt x={960} y={680} size={60} color={C.muted} start={wf(scene, 2, 'next candidate')} tex={'128 - 1 = 127 > 100'} />
    </>
  );
};

// ============================================================ sol1-count
export const SolCount: SceneComponent = ({ scene }) => {
  const sx = [400, 760, 1120];
  const [t21, t93] = [wf(scene, 1, 'twenty'), wf(scene, 1, 'ninety')];
  const shelf: [string, number, number, string][] = [
    ['3', 260, L(scene, 0, 0.2), P3], ['7', 420, L(scene, 0, 0.45), P7], ['31', 580, L(scene, 0, 0.7), P31],
    ['21', 790, t21, C.ink], ['93', 970, t93, C.ink],
  ];
  const l2 = L(scene, 2, 0);
  const hund = wf(scene, 2, 'two hundred');
  return (
    <>
      {[3, 7, 31].map((p, i) => <Tile key={p} x={sx[i]} y={170} p={p} start={2} sum={`1 + ${p}`} sumAt={2} />)}
      <Seq x={210} y={440} size={64} end={l2} parts={[[`${col(P3, '3')} \\times ${col(P7, '7')}`, wf(scene, 1, 'times seven')], ['= 21', t21]]} />
      <TexAt x={385} y={530} w={600} size={60} start={t21 + 20} end={l2} tex={'4 \\times 8 = 32'} />
      <Seq x={1040} y={440} size={64} end={l2} parts={[[`${col(P3, '3')} \\times ${col(P31, '31')}`, wf(scene, 1, 'times thirty')], ['= 93', t93]]} />
      <TexAt x={1235} y={530} w={600} size={60} start={t93 + 14} end={l2} tex={'4 \\times 32 = 128'} />
      <Seq x={150} y={440} size={60} color={BAD} parts={[[`${col(P7, '7')} \\times ${col(P31, '31')}`, wf(scene, 2, 'seven times')], ['= 217 > 100', hund]]} />
      <Mk x={800} y={450} ok={false} start={wf(scene, 2, 'too big')} />
      <Seq x={960} y={440} size={60} color={BAD} parts={[['3 \\times 7 \\times 31', wf(scene, 2, 'all three')], ['= 651 > 100', wf(scene, 2, 'even bigger')]]} />
      <Mk x={1755} y={454} ok={false} start={wf(scene, 2, 'even bigger') + 16} size={48} />
      <Seq x={400} y={545} size={88} parts={[['3 + 2', wf(scene, 3, 'three primes')], ['= 5', wf(scene, 3, 'five numbers')]]} />
      <Lbl x={1000} y={585} w={760} size={48} color={C.muted} start={wf(scene, 3, 'plus')}>3 primes + 2 products</Lbl>
      {shelf.map(([t, x, s, c]) => <Chip key={t} x={x} y={690} color={c} size={64} start={s}>{t}</Chip>)}
      <AnswerBadge start={wf(scene, 3, 'is d', 1)} chimeAt={lineEnd(scene, 3)} />
    </>
  );
};

export const AnswerBadge: React.FC<{ start: number; chimeAt: number }> = ({ start, chimeAt }) => (
  <>
    <Chime at={chimeAt} />
    <Chip x={1400} y={670} color={OK} size={84} solid start={start}>5 (D)</Chip>
  </>
);
