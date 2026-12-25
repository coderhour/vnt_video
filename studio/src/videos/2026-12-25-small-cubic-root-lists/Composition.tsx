import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import {
  BR, Card, CaseBar, CHIME, Choices5, Chip, col, Gates, Hl, kf, Lbl, Mk, NEVER, PAIR, POLY, PROD, QCard, RootCard, SLUG, SUM, stats, TexAt, TICK, tokCx, Tokens, win, fmt,
} from './parts';

export { SLUG };
const L = at;
const NEG = -10; // visible from frame 0

/** Value columns of a list row (relative to the card's left edge): centres of sum / pair sum / product. */
const VC = [401, 591, 781];
/** A card plus its sum / pair sum / product in three fixed columns, ok or bad from the numbers themselves. */
const ListRow: React.FC<{ x: number; y: number; roots: number[]; start: number; end?: number; size?: number }> = ({ x, y, roots, start, end, size = 48 }) => {
  const st = stats(roots);
  const bad = st.some((v) => Math.abs(v) > 2);
  const c3 = [SUM, PAIR, PROD];
  return (
    <>
      <RootCard x={x} y={y} start={start} end={end} roots={roots} size={size} w={331} state={bad ? 'bad' : 'ok'} markAt={start + 14} />
      {st.map((v, i) => (
        <TexAt key={i} x={x + VC[i]} y={y + 10} w={170} size={size} start={start + 6} end={end} tex={`{${col(Math.abs(v) > 2 ? C.red : c3[i], `{${v}}`)}}`} />
      ))}
    </>
  );
};

/** The sum / pair sum / product legend, each word centred over its value column. */
const Leg: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => (
  <>
    {([['sum', SUM], ['pair sum', PAIR], ['product', PROD]] as const).map(([t, c], i) => (
      <Lbl key={t} x={x + VC[i]} y={y} w={190} align="center" size={40} weight={800} color={c} start={start} end={end}>{t}</Lbl>
    ))}
  </>
);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const l0 = L(scene, 0, 0), l1 = L(scene, 1, 0);
  return (
    <>
      <TexAt x={960} y={120} w={1500} size={104} start={NEG} tex={BR} />
      <Tokens x={773} y={310} start={NEG} vals={[0, 0, 0]} empty={['r', 's', 't']} />
      <Chip x={1180} y={330} color={C.red} size={84} solid start={l0 + 22}>5 ?</Chip>
      <Mk x={1440} y={322} ok={false} start={l0 + 56} size={96} />
      {Array.from({ length: 7 }, (_, i) => (
        <RootCard key={i} x={90 + i * 240} y={600 + (i % 2) * 24} start={l1 + 6 + i * 4} roots={[0]} state="dash" size={66} w={300} slideFrom={-260} rot={i % 2 ? 3 : -3} />
      ))}
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={140} w={1720} size={54} hl={[L(scene, 1, 0.15), L(scene, 2, 0), L(scene, 2, 0.15), L(scene, 3, 0), L(scene, 3, 0.15), L(scene, 4, 0), L(scene, 4, 0.2), L(scene, 5, 0)]} />
    <Choices5 x={100} y={610} show={L(scene, 5, 0.05)} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  return (
    <>
      <TexAt x={960} y={130} w={1500} size={84} start={L(scene, 0, 0.05)} end={L(scene, 2, 0.85)} tex={`${BR}=0`} />
      <TexAt x={960} y={270} w={1700} size={60} start={L(scene, 0, 0.45)} end={l1} tex={`x=r:\\ \\ (${col(C.red, 'r-r')})(r-s)(r-t)=${col(C.red, '0')}`} />
      <Chip x={700} y={400} color={C.violet} size={50} solid start={L(scene, 0, 0.7)} end={l1}>r, s, t = roots</Chip>
      <Tokens x={140} y={330} d={110} vals={[0, 0, 0]} empty={['r', 's', 't']} start={L(scene, 1, 0.1)} end={l2} />
      <Lbl x={560} y={335} size={90} w={120} align="center" start={L(scene, 1, 0.3)} end={l2}>→</Lbl>
      {['a', 'b', 'c'].map((v, i) => (
        <Card key={v} x={700 + i * 380} y={335} w={360} size={46} start={L(scene, 1, 0.4 + i * 0.12)} end={l2}>
          <div style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>{v}: −2 to 2</div>
        </Card>
      ))}
      <RootCard x={250} y={290} start={l2 + 4} roots={[1, -1, 2]} raw size={52} w={330} />
      <RootCard x={1040} y={290} start={l2 + 10} roots={[2, 1, -1]} size={52} w={330} />
      <Lbl x={820} y={300} w={220} size={50} align="center" color={C.green} start={L(scene, 2, 0.4)}>= same list</Lbl>
      <Lbl x={960} y={480} w={1600} size={64} align="center" start={L(scene, 2, 0.55)}>different lists → different polynomials</Lbl>
      <Lbl x={960} y={580} w={1700} size={42} align="center" weight={700} color={C.muted} start={L(scene, 2, 0.7)}>each list says exactly where the polynomial is zero, and how many times</Lbl>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={140} w={1200} size={36} />
    <Choices5 x={100} y={480} w={1200} size={52} show={NEG} />
    <Countdown scene={scene} seconds={5} x={1620} y={520} tick={TICK} />
  </>
);

// ============================================================ s1-expand
const piece = (t: string, on: boolean, c: string) => col(on ? c : '#b9bfcc', t);
/** The three brackets with the chosen terms coloured: mode xs (two x, one root), pair (two roots, one x), prod (all roots). */
const brackets = (mode: 'xs' | 'pair' | 'prod' | 'none', k: number, c: string) =>
  ['r', 's', 't']
    .map((r, j) => {
      if (mode === 'none') return `(x-${r})`;
      const rootOn = mode === 'prod' ? true : mode === 'xs' ? j === k : j !== k;
      const xOn = mode === 'prod' ? false : !rootOn;
      return `(${piece('x', xOn, c)}${piece(`-${r}`, rootOn, c)})`;
    })
    .join('');
const S1Expand: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const seg = (i: number) => Math.min(2, Math.max(0, Math.floor((f - L(scene, i, 0.1)) / ((L(scene, i, 0.95) - L(scene, i, 0.1)) / 3))));
  const mode: 'xs' | 'pair' | 'prod' | 'none' = f < L(scene, 0, 0.1) ? 'none' : f < L(scene, 1, 0.0) ? 'xs' : f < L(scene, 2, 0.0) ? 'pair' : f < L(scene, 3, 0) ? 'prod' : 'none';
  const k = mode === 'xs' ? seg(0) : mode === 'pair' ? seg(1) : 0;
  const c = mode === 'xs' ? SUM : mode === 'pair' ? PAIR : PROD;
  const l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const pulse = 1 + 0.12 * Math.sin(Math.PI * ease(f, L(scene, 3, 0.1), 40)) ;
  return (
    <>
      <TexAt x={960} y={105} w={1500} size={76} start={NEG} tex={brackets(mode, k, c)} />
      <TexAt x={120} y={215} w={1000} align="left" size={58} start={L(scene, 0, 0.05)} end={l3} tex={'x^3'} />
      <TexAt x={120} y={295} w={1000} align="left" size={58} start={L(scene, 0, 0.55)} end={l3} tex={col(SUM, '-(r+s+t)\\,x^2')} />
      <Chip x={720} y={298} color={SUM} size={44} start={L(scene, 0, 0.75)} end={l3}>sum</Chip>
      <TexAt x={120} y={375} w={1000} align="left" size={58} start={L(scene, 1, 0.55)} end={l3} tex={col(PAIR, '+(rs+st+tr)\\,x')} />
      <Chip x={720} y={378} color={PAIR} size={44} start={L(scene, 1, 0.75)} end={l3}>pair sum</Chip>
      <Lbl x={1080} y={385} size={36} color={C.muted} weight={700} start={L(scene, 1, 0.85)} end={l3}>two minuses make a plus</Lbl>
      <TexAt x={120} y={455} w={1000} align="left" size={58} start={L(scene, 2, 0.5)} end={l3} tex={col(PROD, '-rst')} />
      <Chip x={720} y={458} color={PROD} size={44} start={L(scene, 2, 0.75)} end={l3}>product</Chip>
      <div style={{ position: 'absolute', left: 260, top: 250, width: 1400, textAlign: 'center', transform: `scale(${pulse})`, opacity: win(f, l3 + 6) }}>
        <Tex size={64} tex={`x^3${col(f > L(scene, 3, 0.1) ? C.red : SUM, '-')}${col(SUM, '(r+s+t)')}x^2${col(PAIR, '+(rs+st+tr)')}x${col(f > L(scene, 3, 0.1) ? C.red : PROD, '-')}${col(PROD, 'rst')}`} />
      </div>
      <Chip x={420} y={400} color={C.blue} size={46} start={L(scene, 3, 0.35)} end={l4}>−2 … 2  ⇄  2 … −2: lands on itself</Chip>
      <TexAt x={960} y={500} w={1500} size={56} start={L(scene, 3, 0.6)} end={l4} tex={`a=${col(SUM, '-\\text{sum}')},\\ \\ b=${col(PAIR, '\\text{pair sum}')},\\ \\ c=${col(PROD, '-\\text{product}')}`} />
      <Gates x={315} y={600} scale={1} start={L(scene, 4, 0.25)} />
    </>
  );
};

// ============================================================ s1-test
const S1Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arc = (i: number, j: number, t: number) => {
    const a = tokCx(140, 110, i), b = tokCx(140, 110, j);
    return <path d={`M${a} 330 Q${(a + b) / 2} ${390 + 20 * Math.abs(i - j)} ${b} 330`} stroke={PAIR} strokeWidth={6} fill="none" strokeLinecap="round" opacity={ease(f, t, 10)} />;
  };
  return (
    <>
      <Gates x={760} y={190} scale={0.9} start={NEG} vals={[{ v: 2, start: L(scene, 0, 0.5) }, { v: -1, start: L(scene, 1, 0.75) }, { v: -2, start: L(scene, 2, 0.4) }]} />
      <Tokens x={140} y={210} start={NEG} vals={[1, -1, 2]} check={L(scene, 2, 0.85)} />
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={800}>
        {arc(0, 1, L(scene, 1, 0.15))}{arc(1, 2, L(scene, 1, 0.3))}{arc(0, 2, L(scene, 1, 0.45))}
      </svg>
      <TexAt x={140} y={420} w={1000} align="left" size={58} start={L(scene, 0, 0.35)} tex={col(SUM, '1+(-1)+2=2')} />
      <Mk x={760} y={420} ok start={L(scene, 0, 0.6)} size={56} />
      <TexAt x={140} y={510} w={1500} align="left" size={54} start={L(scene, 1, 0.1)} tex={col(PAIR, '1\\cdot(-1)=-1,\\ \\ (-1)\\cdot2=-2,\\ \\ 2\\cdot1=2')} />
      <TexAt x={140} y={600} w={1000} align="left" size={58} start={L(scene, 1, 0.6)} tex={col(PAIR, '-1-2+2=-1')} />
      <Mk x={710} y={600} ok start={L(scene, 1, 0.85)} size={56} />
      <TexAt x={140} y={690} w={1000} align="left" size={58} start={L(scene, 2, 0.2)} tex={col(PROD, '1\\cdot(-1)\\cdot2=-2')} />
      <Mk x={760} y={690} ok start={L(scene, 2, 0.5)} size={56} />
    </>
  );
};

// ============================================================ s1-nozero
const S1NoZero: SceneComponent = ({ scene }) => {
  const A = 100, B = 980;
  const y0 = 395, pitch = 98;
  const l4 = L(scene, 4, 0);
  const rowA = (i: number) => y0 + i * pitch;
  const hdr = (x: number, a: string, b: string, start: number, end?: number) => (
    <>
      <Lbl x={x} y={262} size={48} start={start} end={end}>{a}</Lbl>
      <TexAt x={x + 340} y={256} w={400} align="left" size={48} start={start + 8} end={end} tex={b} />
    </>
  );
  return (
    <>
      <CaseBar x={480} y={100} lit={1} start={L(scene, 0, 0.1)} />
      <Chip x={1330} y={104} color={C.green} size={40} start={l4 + 4}>1, 1, 1: 2 lists</Chip>
      <Lbl x={120} y={190} size={48} color={C.muted} start={L(scene, 1, 0.1)}>product ≠ 0, and from −2 to 2: so its size (ignore the sign) is 1 or 2</Lbl>
      {hdr(A, 'sizes 1, 1, 1', '1=1\\cdot1\\cdot1', L(scene, 1, 0.45), l4)}
      {hdr(B, 'sizes 1, 1, 2', '2=1\\cdot1\\cdot2', L(scene, 1, 0.65), l4)}
      {hdr(A, 'sizes 1, 1, 2', '2=1\\cdot1\\cdot2', l4 + 4)}
      <Leg x={A} y={330} start={L(scene, 2, 0.1)} end={l4} />
      <Leg x={A} y={330} start={l4 + 8} />
      <Leg x={B} y={330} start={l4 + 8} />
      <ListRow x={A} y={rowA(0)} end={l4} roots={[1, 1, 1]} start={L(scene, 2, 0.3)} />
      <ListRow x={A} y={rowA(1)} end={l4} roots={[-1, -1, -1]} start={L(scene, 2, 0.6)} />
      <ListRow x={A} y={rowA(2)} end={l4} roots={[1, 1, -1]} start={L(scene, 3, 0.25)} />
      <ListRow x={A} y={rowA(3)} end={l4} roots={[1, -1, -1]} start={L(scene, 3, 0.6)} />
      <TexAt x={A} y={785} w={850} align="left" size={48} end={l4} start={L(scene, 3, 0.7)} tex={col(PAIR, '1-1-1=-1,\\ \\ -1-1+1=-1')} />
      <ListRow x={A} y={rowA(0)} roots={[1, -1, 2]} start={L(scene, 4, 0.3)} />
      <ListRow x={A} y={rowA(1)} roots={[1, -1, -2]} start={L(scene, 4, 0.55)} />
      <Lbl x={A} y={rowA(2) + 18} size={44} color={C.muted} start={L(scene, 4, 0.7)} end={L(scene, 5, 0)}>1 and −1 cancel in the sum</Lbl>
      <ListRow x={A} y={rowA(2)} roots={[1, 1, 2]} start={L(scene, 5, 0.3)} />
      <ListRow x={B} y={rowA(0)} roots={[-1, -1, -2]} start={L(scene, 5, 0.6)} />
      <ListRow x={B} y={rowA(1)} roots={[1, 1, -2]} start={L(scene, 6, 0.3)} />
      <ListRow x={B} y={rowA(2)} roots={[-1, -1, 2]} start={L(scene, 6, 0.5)} />
      <TexAt x={B} y={rowA(3) + 10} w={850} align="left" size={48} start={L(scene, 6, 0.7)} tex={col(PAIR, '1-2-2=-3')} />
    </>
  );
};

// ============================================================ s1-zero
const C1 = [[1, 1, -1], [1, -1, -1], [2, 1, -1], [1, -1, -2]];
const S1Zero: SceneComponent = ({ scene }) => {
  const l0e = L(scene, 0, 0.4), l3 = L(scene, 3, 0);
  const IP = 520; // item pitch
  const row = (y: number, items: { r: number[]; uv: [number, number] }[], l: number, tag: string) => (
    <>
      {items.map((it, i) => (
        <div key={i}>
          <RootCard x={100 + i * IP} y={y} start={L(scene, l, 0.15 + i * 0.2)} roots={it.r} size={48} w={310} />
          <TexAt x={100 + i * IP + 365} y={y + 10} w={110} size={48} start={L(scene, l, 0.25 + i * 0.2)} tex={`{${col(SUM, `{${it.uv[0]}}`)}}`} />
          <TexAt x={100 + i * IP + 475} y={y + 10} w={110} size={48} start={L(scene, l, 0.25 + i * 0.2)} tex={`{${col(PAIR, `{${it.uv[1]}}`)}}`} />
        </div>
      ))}
      <Chip x={1700} y={y} color={C.primary} solid size={46} start={L(scene, l, 0.8)}>{tag}</Chip>
    </>
  );
  return (
    <>
      <CaseBar x={480} y={100} lit={2} start={NEG} />
      {C1.map((r, i) => <RootCard key={i} x={420 + i * 330} y={230} start={NEG} end={l0e} roots={r} size={44} w={300} />)}
      <Chip x={120} y={178} color={C.blue} size={42} start={l0e} dim={0.9}>Case 1: 4 lists</Chip>
      <RootCard x={120} y={262} start={L(scene, 0, 0.5)} end={l3} roots={['0', 'u', 'v']} size={56} w={340} />
      <TexAt x={560} y={270} w={700} align="left" size={54} start={L(scene, 0, 0.7)} end={l3} tex={col(PROD, '0\\cdot u\\cdot v=0')} />
      <Mk x={1010} y={270} ok start={L(scene, 0, 0.9)} end={l3} size={56} />
      <TexAt x={120} y={362} w={850} align="left" size={50} start={L(scene, 1, 0.1)} end={L(scene, 1, 0.45)} tex={'0\\cdot u+u\\cdot v+v\\cdot 0=u\\cdot v'} />
      <TexAt x={120} y={362} w={850} align="left" size={50} start={L(scene, 1, 0.45)} end={l3} tex={`${col('#c9cdd8', '0\\cdot u')}+u\\cdot v+${col('#c9cdd8', 'v\\cdot0')}=${col(PAIR, 'u\\cdot v')}`} />
      <TexAt x={1060} y={340} w={800} align="left" size={48} start={L(scene, 1, 0.65)} end={l3} tex={col(SUM, '-2\\le u+v\\le2')} />
      <TexAt x={1060} y={410} w={800} align="left" size={48} start={L(scene, 1, 0.8)} end={l3} tex={col(PAIR, '-2\\le uv\\le2')} />
      {[-2, -1, 0, 1, 2].map((k, i) => <RootCard key={k} x={100 + i * 304} y={340} start={L(scene, 2, 0.2 + i * 0.1)} roots={[0, 0, k]} size={48} w={290} />)}
      <Chip x={1700} y={340} color={C.primary} solid size={46} start={L(scene, 2, 0.85)}>5</Chip>
      <Lbl x={120} y={433} size={44} start={L(scene, 3, 0.15)}>u, v not 0: u·v has size 1 or 2, so sizes 1, 1 or 1, 2</Lbl>
      {row(505, [{ r: [0, 1, 1], uv: [2, 1] }, { r: [0, -1, -1], uv: [-2, 1] }, { r: [0, 1, -1], uv: [0, -1] }], 4, '3')}
      {row(600, [{ r: [0, 1, -2], uv: [-1, -2] }, { r: [0, 2, -1], uv: [1, -2] }], 5, '2')}
      <TexAt x={100} y={700} w={420} align="left" size={48} color={C.red} start={L(scene, 5, 0.6)} tex={'1+2=3\\ \\times'} />
      <TexAt x={620} y={700} w={480} align="left" size={48} color={C.red} start={L(scene, 5, 0.75)} tex={'-1-2=-3\\ \\times'} />
      <TexAt x={560} y={774} w={900} size={60} start={L(scene, 6, 0.1)} tex={'5+3+2=10'} />
      <Chip x={1050} y={782} color={C.blue} solid size={44} start={L(scene, 6, 0.5)}>Case 2: 10 lists</Chip>
    </>
  );
};

// ============================================================ s1-answer
const ALL14: number[][] = [...C1, [0, 0, -2], [0, 0, -1], [0, 0, 0], [0, 0, 1], [0, 0, 2], [0, 1, 1], [0, -1, -1], [0, 1, -1], [0, 1, -2], [0, 2, -1]];
const S1Answer: SceneComponent = ({ scene }) => {
  const a = L(scene, 0, 0.85);
  return (
    <>
      {ALL14.map((r, i) => <RootCard key={i} x={85 + (i % 7) * 252} y={140 + Math.floor(i / 7) * 80} start={NEG} roots={r} size={34} w={230} state="dim" />)}
      <Chip x={540} y={335} color={C.blue} size={44} start={NEG} end={L(scene, 0, 0.45)}>Case 1: 4 lists</Chip>
      <Chip x={1000} y={335} color={C.blue} size={44} start={NEG} end={L(scene, 0, 0.45)}>Case 2: 10 lists</Chip>
      <TexAt x={960} y={320} w={1000} size={96} start={L(scene, 0, 0.45)} tex={'4+10=14'} />
      <Answer x={960} y={600} value="14" start={a} chime={CHIME} />
      <Choices5 x={100} y={752} size={56} show={NEG} markD={a} />
    </>
  );
};

// ============================================================ s2-mirror
const S2Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals = [1, -1, 2];
  const cL = [0, 1, 2].map((i) => tokCx(360, 110, i));
  const cR = [0, 1, 2].map((i) => tokCx(1186, 110, i));
  const a = L(scene, 0, 0.12), b = L(scene, 0, 0.55), c = L(scene, 0, 0.65), d = L(scene, 0, 0.95);
  const slot = [1, 0, 2]; // sorted slot of the flipped token i (values −1, 1, −2 → 1, −1, −2)
  const img = (i: number) => 1920 - cL[i];
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0);
  const rowY = [400, 490, 580];
  const Row = ({ y, left, right, color, t, label, lw }: { y: number; left: string; right: string; color: string; t: number; label: string; lw: number }) => (
    <>
      <TexAt x={547} y={y} w={500} size={64} start={t} end={l2} tex={col(color, left)} />
      <TexAt x={1373} y={y} w={500} size={64} start={t + 8} end={l2} tex={col(color, right)} />
      <Chip x={960 - lw} y={y + 4} color={color} size={38} start={t} end={l2}>{label}</Chip>
    </>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 957, top: 165, width: 6, height: 600, background: C.violet, opacity: 0.5 * win(f, NEG), borderRadius: 3 }} />
      <Lbl x={960} y={115} w={300} size={40} color={C.violet} align="center" start={NEG}>mirror</Lbl>
      <Tokens x={360} y={230} start={NEG} vals={vals} />
      <div style={{ position: 'absolute', left: 1186 - 22, top: 212, width: 418, height: 146, background: '#fff', borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: `3px solid ${C.line}`, opacity: win(f, a), boxSizing: 'border-box' }} />
      {vals.map((v, i) => {
        const x = kf(f, [[a, cL[i]], [b, img(i)], [c, img(i)], [d, cR[slot[i]]]]);
        const t = (x - cL[i]) / (img(i) - cL[i]);
        const shown = f >= c ? -v : t > 0.5 ? -v : v;
        return (
          <div key={i} style={{ position: 'absolute', left: x - 55, top: 230, width: 110, height: 110, borderRadius: '50%', background: '#f1f3f9', border: `5px solid ${shown !== v ? C.violet : C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 55, fontWeight: 900, opacity: win(f, a) }}>
            {fmt(shown)}
          </div>
        );
      })}
      <Row y={rowY[0]} left="2" right="-2" color={SUM} t={L(scene, 1, 0.15)} label="sum" lw={70} />
      <Row y={rowY[2]} left="-2" right="2" color={PROD} t={L(scene, 1, 0.5)} label="product" lw={120} />
      <Row y={rowY[1]} left="-1" right="-1" color={PAIR} t={L(scene, 1, 0.78)} label="pair sum" lw={135} />
      <Lbl x={1560} y={492} size={48} color={PAIR} start={L(scene, 1, 0.85)} end={l2}>same</Lbl>
      {[-2, -1, 0, 1, 2].map((k, i) => (
        <div key={k} style={{ position: 'absolute', left: 340 + i * 260, top: 420, width: 200, height: 100, background: '#fff', border: `4px solid ${SUM}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: win(f, L(scene, 2, 0.1 + i * 0.07), l3) * (k < 0 ? 0.35 : 1) }}>
          <Tex tex={`${k}`} size={64} />
        </div>
      ))}
      <Lbl x={130} y={450} w={200} size={48} color={SUM} start={L(scene, 2, 0.1)} end={l3}>sum</Lbl>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: win(f, L(scene, 2, 0.5), l3) }} width={1920} height={900}>
        <path d="M1250 540 Q980 690 710 540" stroke={C.violet} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M1510 540 Q980 800 450 540" stroke={C.violet} strokeWidth={6} fill="none" strokeLinecap="round" />
        <rect x={890} y={700} width={180} height={60} rx={30} fill="#fff" /><text x={980} y={744} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.violet}>mirror</text>
      </svg>
      <Card x={200} y={430} w={700} size={52} start={L(scene, 3, 0.2)} border={C.blue}><div style={{ textAlign: 'center' }}>Case 1: sizes 1, 2</div></Card>
      <Card x={1000} y={430} w={720} size={52} start={L(scene, 3, 0.35)} border={C.blue}><div style={{ textAlign: 'center' }}>Case 2: sizes 0, 1, 2</div></Card>
      <Chip x={600} y={610} color={C.green} solid size={54} start={L(scene, 3, 0.6)}>every root is from −2 to 2</Chip>
    </>
  );
};

// ============================================================ s2-list
type LR = { r: number[]; why?: string };
const S2List: SceneComponent = ({ scene }) => {
  const cols: { x: number; head: string; line: number; rows: LR[]; pass: number }[] = [
    { x: 110, head: 'sum 2', line: 0, rows: [{ r: [2, 2, -2], why: '\\text{product }{-8}' }, { r: [2, 1, -1] }, { r: [2, 0, 0] }, { r: [1, 1, 0] }], pass: 3 },
    { x: 690, head: 'sum 1', line: 1, rows: [{ r: [2, 1, -2], why: '\\text{product }{-4}' }, { r: [2, 0, -1] }, { r: [1, 1, -1] }, { r: [1, 0, 0] }], pass: 3 },
    { x: 1270, head: 'sum 0', line: 2, rows: [{ r: [2, 0, -2], why: '\\text{pair sum }{-4}' }, { r: [2, -1, -1], why: '\\text{pair sum }{-3}' }, { r: [1, 1, -2], why: '\\text{pair sum }{-3}' }, { r: [1, 0, -1] }, { r: [0, 0, 0] }], pass: 2 },
  ];
  const l3 = L(scene, 3, 0);
  return (
    <>
      {cols.map((cl) => {
        const t0 = L(scene, cl.line, 0.02), tb = L(scene, cl.line, 0.6);
        return (
          <div key={cl.head}>
            <Lbl x={cl.x} y={125} size={56} color={SUM} start={t0}>{cl.head}</Lbl>
            {cl.rows.map((row, i) => {
              const y = 215 + i * 85, ts = L(scene, cl.line, 0.1 + 0.08 * i);
              const bad = !!row.why;
              return (
                <div key={i}>
                  <RootCard x={cl.x} y={y} start={ts} end={tb} roots={row.r} size={40} w={270} />
                  <RootCard x={cl.x} y={y} start={tb} roots={row.r} size={40} w={270} state={bad ? 'bad' : 'ok'} markAt={tb + 4} />
                  {row.why && <TexAt x={cl.x + 290} y={y + 8} w={270} align="left" size={34} start={tb + 6} tex={col(cl.line === 2 ? PAIR : PROD, row.why)} />}
                </div>
              );
            })}
            <Chip x={cl.x} y={635} color={C.green} solid size={46} start={cl.line === 2 ? L(scene, 3, 0.6) : tb + 12}>{cl.pass} pass</Chip>
          </div>
        );
      })}
      {[3, 4].map((i) => (
        <Lbl key={i} x={1560} y={215 + i * 85 + 8} size={36} color={C.violet} w={300} start={l3 + 6 + (i - 3) * 6}>own mirror</Lbl>
      ))}
      <TexAt x={960} y={722} w={1400} size={76} start={L(scene, 4, 0.2)} tex={'2\\times(3+3)+2=14'} />
    </>
  );
};

// ============================================================ s2-when
const S2When: SceneComponent = ({ scene }) => (
  <>
    <Card x={160} y={260} w={1600} size={58} start={L(scene, 0, 0.1)} border={C.blue}><b>Split on 0:</b> shows how big the roots can get</Card>
    <Card x={160} y={460} w={1600} size={58} start={L(scene, 0, 0.5)} border={C.violet}><b>Mirror:</b> a quick double-check</Card>
  </>
);

// ============================================================ traps
const Traps: SceneComponent = ({ scene }) => {
  const e = (i: number) => L(scene, i + 1, 0);
  const R = C.red;
  const row0: number[][] = [[1, -1, 2], [1, -1, -2], [1, 0, -1], [1, 0, -2], [2, 0, -1]];
  return (
    <>
      <Choices5 x={100} y={140} size={50} show={NEG} marks={[{ i: 0, start: L(scene, 0, 0.1), end: e(0), color: R }, { i: 1, start: L(scene, 1, 0.1), end: e(1), color: R }, { i: 2, start: L(scene, 2, 0.1), end: e(2), color: R }, { i: 4, start: L(scene, 3, 0.1), color: R }]} />
      {row0.map((r, i) => <RootCard key={i} x={110 + i * 340} y={300} start={L(scene, 0, 0.3 + i * 0.1)} end={e(0)} roots={r} size={44} w={300} />)}
      <Lbl x={960} y={460} w={1400} size={60} color={R} align="center" start={L(scene, 0, 0.7)} end={e(0)}>r, s, t may repeat!</Lbl>
      <TexAt x={960} y={290} w={1200} size={84} color={R} start={L(scene, 1, 0.2)} end={e(1)} tex={'4+3+2=9'} />
      {[-2, -1, 0, 1, 2].map((k, i) => <RootCard key={k} x={110 + i * 340} y={440} start={L(scene, 1, 0.45)} end={e(1)} roots={[0, 0, k]} size={44} w={300} state="dim" />)}
      <Lbl x={960} y={580} w={1400} size={60} color={R} align="center" start={L(scene, 1, 0.65)} end={e(1)}>0 can repeat too</Lbl>
      <TexAt x={960} y={290} w={1200} size={84} color={R} start={L(scene, 2, 0.2)} end={e(2)} tex={'14-2=12'} />
      <RootCard x={560} y={450} start={L(scene, 2, 0.5)} end={e(2)} roots={[0, 0, 2]} size={46} w={320} state="miss" />
      <RootCard x={1000} y={450} start={L(scene, 2, 0.65)} end={e(2)} roots={[0, 0, -2]} size={46} w={320} state="miss" />
      <Lbl x={960} y={590} w={1400} size={52} color={R} align="center" start={L(scene, 2, 0.75)} end={e(2)}>two lists went missing</Lbl>
      <TexAt x={960} y={290} w={1200} size={84} color={R} start={L(scene, 3, 0.2)} tex={'14+3=17'} />
      {[[2, 0, -2, -4], [2, -1, -1, -3], [1, 1, -2, -3]].map(([a, b, c, p], i) => (
        <div key={i}>
          <RootCard x={110 + i * 600} y={450} start={L(scene, 3, 0.45 + i * 0.12)} roots={[a, b, c]} size={42} w={280} state="bad" />
          <TexAt x={110 + i * 600 + 305} y={456} w={280} align="left" size={36} start={L(scene, 3, 0.5 + i * 0.12)} tex={col(PAIR, `\\text{pair sum }{${p}}`)} />
        </div>
      ))}
      <Lbl x={960} y={590} w={1400} size={52} color={R} align="center" start={L(scene, 3, 0.8)}>pair sum below −2: they don't count</Lbl>
    </>
  );
};

// ============================================================ variant
const VAR_EQ = `${POLY}=${BR}`;
const VariantCard: React.FC<{ y: number; hl: number; size?: number; w?: number }> = ({ y, hl, size = 66, w = 1680 }) => (
  <div style={{ position: 'absolute', left: 120, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 40px', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <Tex tex={VAR_EQ} size={size} />
    <div style={{ marginTop: 14 }}>
      <Hl on={hl} color={C.violet}><Tex tex={'a,\\ b,\\ c\\ \\text{each in }\\{0,1,2,3\\}'} size={size + 4} /></Hl>
    </div>
  </div>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VariantCard y={150} hl={L(scene, 0, 0.35)} />
    <Chip x={620} y={440} color={C.blue} size={50} start={L(scene, 0, 0.6)}>integers, repeats allowed</Chip>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard y={140} hl={NEG} size={44} w={1200} />
    <Chip x={160} y={420} color={C.blue} size={50} start={NEG}>integers, repeats allowed</Chip>
    <Lbl x={160} y={540} size={52} start={NEG}>Which signs can the roots have?</Lbl>
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const VSIZES: number[][] = [[0, 0, 0], [0, 0, 1], [0, 0, 2], [0, 0, 3], [0, 1, 1], [0, 1, 2], [1, 1, 1]];
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const nx = (n: number) => 1200 + 200 * n;
  const cx = (i: number) => 110 + i * 250;
  return (
    <>
      <TexAt x={960} y={130} w={1400} size={72} start={NEG} end={l1} tex={POLY} />
      <TexAt x={960} y={240} w={1600} size={60} start={L(scene, 0, 0.2)} end={l1} tex={`x>0:\\ \\ ${col(C.green, 'x^3>0')}`} />
      <TexAt x={960} y={330} w={1600} size={60} start={L(scene, 0, 0.45)} end={l1} tex={'ax^2\\ge0,\\ \\ bx\\ge0,\\ \\ c\\ge0'} />
      <TexAt x={960} y={430} w={1600} size={64} color={C.red} start={L(scene, 0, 0.7)} end={l1} tex={'\\text{total}>0,\\ \\text{never }0'} />
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: win(f, L(scene, 1, 0.1), l2) }} width={1920} height={800}>
        <rect x={nx(0)} y={210} width={560} height={150} fill="rgba(138,145,160,0.25)" />
        <line x1={300} x2={1700} y1={300} y2={300} stroke={C.ink} strokeWidth={6} />
        {[-4, -3, -2, -1, 0, 1, 2].map((n) => (
          <g key={n}>
            <line x1={nx(n)} x2={nx(n)} y1={286} y2={314} stroke={C.ink} strokeWidth={5} />
            <text x={nx(n)} y={360} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted}>{fmt(n)}</text>
          </g>
        ))}
        <text x={nx(1.5)} y={250} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.red}>x &gt; 0: never a root</text>
      </svg>
      <TexAt x={960} y={500} w={1700} size={60} start={L(scene, 1, 0.5)} end={l2} tex={`a=${col(SUM, '-(r+s+t)')}=${col(SUM, '\\text{sum of the sizes}')}\\le3`} />
      <Lbl x={960} y={125} w={1500} size={46} color={C.muted} align="center" start={L(scene, 2, 0.05)}>sizes (the roots are 0 or negative), and the real list</Lbl>
      {VSIZES.map((s, i) => {
        const st = i < 4 ? L(scene, 2, 0.15 + 0.2 * i) : L(scene, 3, 0.15 + 0.22 * (i - 4));
        const real = s.map((v) => -v);
        const [pr, pd] = [stats(real)[1], stats(real)[2]].map((v) => Math.abs(v));
        return (
          <div key={i}>
            <RootCard x={cx(i)} y={200} start={st} roots={s} raw size={36} w={230} />
            <RootCard x={cx(i)} y={290} start={st + 6} roots={real} size={36} w={230} />
            <TexAt x={cx(i) + 115} y={408} w={230} size={46} start={L(scene, 4, 0.1 + 0.05 * i)} tex={`${col(PAIR, `${pr}`)}\\ \\ ${col(PROD, `${pd}`)}`} />
            <Mk x={cx(i) + 85} y={480} ok start={L(scene, 4, 0.3 + 0.05 * i)} size={50} />
          </div>
        );
      })}
      <Lbl x={110} y={372} size={34} color={C.muted} start={L(scene, 4, 0.05)}>pair sum and product sizes (all at most 3)</Lbl>
      <TexAt x={760} y={620} w={800} size={84} start={L(scene, 4, 0.55)} tex={'1+3+3=7'} />
      <Answer x={1400} y={680} value="7" start={L(scene, 4, 0.85)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={210} y={160} w={1500} size={62} start={L(scene, 0, 0.1)} border={C.violet}>
      <div style={{ textAlign: 'center' }}>integer roots + small coefficients → small roots</div>
    </Card>
    {[['split on 0', C.blue], ['sum', SUM], ['pair sum', PAIR], ['product', PROD]].map(([t, c], i) => (
      <div key={t}>
        <Chip x={150 + i * 440} y={400} color={c} size={48} start={L(scene, 1, 0.1 + 0.2 * i)}>{t}</Chip>
        <Mk x={150 + i * 440 + 150} y={490} ok start={L(scene, 1, 0.2 + 0.2 * i)} size={56} />
      </div>
    ))}
    <Chip x={560} y={620} color={C.green} solid size={50} start={L(scene, 1, 0.8)}>repeats OK</Chip>
    <RootCard x={1050} y={605} start={L(scene, 1, 0.85)} roots={[1, 1, -1]} size={48} w={300} />
    <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  's1-expand': S1Expand,
  's1-test': S1Test,
  's1-nozero': S1NoZero,
  's1-zero': S1Zero,
  's1-answer': S1Answer,
  's2-mirror': S2Mirror,
  's2-list': S2List,
  's2-when': S2When,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the puzzle's object (cubic above its factored form, three blank root tokens). No answer, no hint. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find Every', 'Root', <span key="a" style={{ color: C.red }}>List!</span>]}>
    <div style={{ width: 640, textAlign: 'center', whiteSpace: 'nowrap', position: 'relative', height: 560 }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 70 }}>
        <Tex tex={POLY} size={56} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 170 }}>
        <Tex tex={BR} size={56} />
      </div>
      <div style={{ position: 'absolute', left: 41, top: 320, display: 'flex', gap: 26, padding: '24px 28px', background: '#fff', borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.14)' }}>
        {['r', 's', 't'].map((v) => (
          <div key={v} style={{ width: 150, height: 150, borderRadius: '50%', background: '#f1f3f9', border: `7px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: C.muted }}>
            {v}
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);
