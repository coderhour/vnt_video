import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { CHIME, Card, Chip, FL, GR, L, Lbl, MiniLine, Mk, PAIR, Pills, PU, QuestionCard, R1, R2, RED, Ruler, SQ, SUM, SegRow, TICK, TexRow, cg, ck, cp, cr, rx, win } from './parts';

const FULL = { lo: 19.8, hi: 21.2, ticks: [20, 21], band: [20, 21] as [number, number] };
const TOP = { lo: 20.8, hi: 21.1, ticks: [21] };
const BOX = '\\boxed{4n+1<' + SQ + '<4n+2}';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = ease(f, L(scene, 0, 0.6), 12);
  return (
    <>
      <TexRow x={960} y={170} w={1800} tex={FL('20')} size={128} start={-999} />
      <Lbl x={960} y={360} w={1000} align="center" size={64} color={C.muted} start={-999}>How many n?</Lbl>
      <Chip x={0} y={500} center start={L(scene, 0, 0.3)} color={RED} size={120} solid>11?</Chip>
      {s > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={806} y1={600} x2={806 + 308 * s} y2={600} stroke="#fff" strokeWidth={14} strokeLinecap="round" />
          <line x1={806} y1={600} x2={806 + 308 * s} y2={600} stroke="#7f1d1d" strokeWidth={7} strokeLinecap="round" />
        </svg>
      )}
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={130} w={1700} size={50} />
    <Pills x={420} y={340} start={(i) => L(scene, 0, 0.5 + i * 0.09)} />
    <Lbl x={960} y={500} w={1500} align="center" size={44} color={C.muted} start={L(scene, 1, 0.1)}>floor = round down to a whole number</Lbl>
    <TexRow x={560} y={600} w={700} tex={'\\lfloor 20.9\\rfloor = 20'} size={72} start={L(scene, 1, 0.5)} />
    <TexRow x={1360} y={600} w={700} tex={'\\lfloor 21\\rfloor = 21'} size={72} start={L(scene, 1, 0.7)} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = Math.sin(Math.min(1, Math.max(0, (f - L(scene, 0, 0.1)) / 40)) * Math.PI);
  return (
    <>
      <TexRow x={960} y={120} w={1800} tex={FL('20')} size={92} start={-999} />
      <div style={{ position: 'absolute', left: 0, top: 270, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, opacity: ease(f, L(scene, 0, 0.1), 12), transform: `scale(${1 + 0.05 * g})` }}>
        <div style={{ border: `5px solid ${GR}`, background: `${GR}1f`, borderRadius: 18, padding: '0 22px' }}><Tex tex={R1} size={80} /></div>
        <Tex tex="+" size={80} />
        <div style={{ border: `5px solid ${PU}`, background: `${PU}1f`, borderRadius: 18, padding: '0 22px' }}><Tex tex={R2} size={80} /></div>
      </div>
      <TexRow x={960} y={430} w={1800} tex={`20 \\le ${SUM} < 21`} size={84} start={L(scene, 0, 0.5)} />
      <Ruler {...FULL} y={720} start={L(scene, 0, 0.72)} bandLabel="floor is 20" />
      <Chip x={0} y={555} center start={L(scene, 1, 0.1)} color={C.violet} solid size={46}>count every whole number n that works</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={130} w={1700} size={50} />
    <Pills x={110} y={360} start={() => 0} always size={50} gap={18} />
    <Countdown scene={scene} seconds={5} x={1570} y={640} tick={TICK} />
  </>
);

// ============================================================ sol1-guess
export const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, L(scene, 3, 0.1), 20);
  return (
    <>
      <TexRow x={140} y={130} tex={`${SUM}\\approx 2${R1}`} size={72} start={L(scene, 0, 0.4)} />
      <TexRow x={140} y={250} tex={`2\\sqrt{n}=20\\ \\Rightarrow\\ \\sqrt{n}=10\\ \\Rightarrow\\ n\\approx 100`} size={64} start={L(scene, 1, 0.25)} />
      <TexRow x={140} y={360} tex={`2\\sqrt{n}=21\\ \\Rightarrow\\ \\sqrt{n}=10.5\\ \\Rightarrow\\ n\\approx 110`} size={64} start={L(scene, 2, 0.35)} />
      <Ruler {...FULL} y={720} start={L(scene, 3, 0.0)} />
      {a > 0.01 && <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={460} y1={560} x2={460 + 900 * a} y2={560} stroke={C.violet} strokeWidth={10} strokeLinecap="round" />
        {a > 0.95 && <polygon points="1360,532 1410,560 1360,588" fill={C.violet} />}
      </svg>}
      <Lbl x={960} y={470} w={1400} align="center" size={56} color={C.violet} start={L(scene, 3, 0.2)}>n ↑ ⇒ sum ↑</Lbl>
      <Chip x={1180} y={140} start={L(scene, 4, 0.1)} color={RED} solid size={52}>Guess ≠ proof</Chip>
      <Lbl x={rx(20, 19.8, 21.2)} y={608} w={400} align="center" size={44} color={C.amber} start={L(scene, 4, 0.4)}>bottom edge ▼</Lbl>
      <Lbl x={rx(21, 19.8, 21.2)} y={608} w={400} align="center" size={44} color={C.amber} start={L(scene, 4, 0.6)}>top edge ▼</Lbl>
    </>
  );
};

// ============================================================ sol1-low
export const Low: SceneComponent = ({ scene }) => (
  <>
    <Ruler {...FULL} y={290} start={-999} dots={[
      { v: 19.95, n: '99', kind: 'bad', start: L(scene, 1, 0.55), mark: 'bad' },
      { v: 20.05, n: '100', kind: 'ok', start: L(scene, 2, 0.7), mark: 'ok' },
    ]} />
    <TexRow x={140} y={430} tex={`\\sqrt{99}<10`} size={60} start={L(scene, 0, 0.25)} />
    <TexRow x={640} y={430} tex={`\\sqrt{100}=10`} size={60} start={L(scene, 0, 0.7)} />
    <TexRow x={140} y={530} tex={`${cg('\\sqrt{99}')}+${cp('\\sqrt{100}')}<10+10=20`} size={60} start={L(scene, 1, 0.1)} />
    <Chip x={1280} y={540} start={L(scene, 1, 0.5)} color={RED} size={44}>too small</Chip>
    <TexRow x={140} y={630} tex={`${cg('\\sqrt{100}')}+${cp('\\sqrt{101}')}=10+\\sqrt{101}>10+10=20`} size={60} start={L(scene, 2, 0.3)} />
    <Chip x={1300} y={700} start={L(scene, 2, 0.75)} color={C.green} size={44}>still ≥ 20</Chip>
    <Chip x={0} y={750} center start={L(scene, 3, 0.4)} color={C.green} solid size={56}>first n: 100</Chip>
  </>
);

// ============================================================ sol1-high
export const High: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, L(scene, 6, 0), 10);
  const p1End = L(scene, 6, 0);
  const R = { ...TOP, y: 270, band: [20, 21] as [number, number] };
  return (
    <>
      <Ruler {...R} start={-999} dots={[
        { v: 20.928, n: '109', kind: 'ok', start: L(scene, 5, 0.45), mark: 'ok', end: L(scene, 6, 0.05) },
        { v: 21.024, n: '110', kind: 'bad', start: L(scene, 9, 0.3), mark: 'bad' },
      ]} />
      <Lbl x={480} y={198} w={400} align="center" size={42} color={C.muted} start={-999}>zoomed in</Lbl>
      <TexRow x={140} y={370} tex={`(\\sqrt{a}+\\sqrt{b})^2=a+b+2\\sqrt{ab}`} size={52} start={L(scene, 0, 0.3)} />
      <div style={{ opacity: o }}>
        <SegRow x={140} y={460} size={54} start={L(scene, 1, 0.2)} end={p1End} segs={[
          { tex: `${PAIR('109', '110')}=`, color: undefined },
          { tex: '109+110', hl: L(scene, 1, 0.55) },
          { tex: '=219+' },
          { tex: `2\\sqrt{109\\cdot110}`, hl: L(scene, 2, 0.3) },
        ]} />
        <TexRow x={140} y={560} tex={`109\\times110=11990<12100=110^2`} size={54} start={L(scene, 3, 0.35)} end={p1End} />
        <TexRow x={140} y={660} tex={`${PAIR('109', '110')}<219+220`} size={54} start={L(scene, 4, 0.5)} end={p1End} />
        <TexRow x={140} y={755} tex={`=439<441=21^2`} size={54} start={L(scene, 5, 0.1)} end={p1End} />
        <Chip x={1260} y={560} start={L(scene, 5, 0.5)} color={C.green} size={46} end={p1End}>still 20</Chip>
      </div>
      <TexRow x={140} y={470} tex={`${PAIR('110', '111')}=221+2\\sqrt{110\\cdot111}`} size={54} start={L(scene, 6, 0.3)} />
      <TexRow x={140} y={570} tex={`110\\times111=12210>12100=110^2`} size={54} start={L(scene, 7, 0.45)} />
      <TexRow x={140} y={670} tex={`${PAIR('110', '111')}>221+220=441=21^2`} size={54} start={L(scene, 8, 0.4)} />
      <Chip x={1430} y={690} start={L(scene, 9, 0.2)} color={RED} size={46}>too big</Chip>
    </>
  );
};

// ============================================================ sol1-count
export const Count: SceneComponent = ({ scene }) => {
  const sums = [20.05, 20.149, 20.248, 20.347, 20.445, 20.543, 20.64, 20.736, 20.833, 20.928];
  const lo = 19.8, hi = 21.2;
  const t0 = L(scene, 0, 0.1), step = (L(scene, 0, 0.8) - t0) / 10;
  const x1 = rx(sums[0], lo, hi), x2 = rx(sums[9], lo, hi);
  return (
    <>
      <Ruler {...FULL} y={290} start={-999} dots={[
        { v: 19.95, n: '99', kind: 'bad', start: -999 },
        ...sums.map((v, i) => ({ v, n: String(100 + i), kind: 'neu' as const, turnT: t0 + i * step + 6, turnTo: 'ok' as const, start: t0 + i * step })),
        { v: 21.024, n: '110', kind: 'bad', start: -999 },
      ]} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: win(useCurrentFrame(), L(scene, 0, 0.8)) }} width={1920} height={1080}>
        <path d={`M${x1} 420 v22 H${x2} v-22`} fill="none" stroke={C.green} strokeWidth={7} strokeLinejoin="round" />
      </svg>
      <Chip x={0} y={460} center start={L(scene, 0, 0.82)} color={C.green} size={52}>n = 100 … 109</Chip>
      <TexRow x={960} y={600} w={1500} tex={`109-100+1=10`} size={96} start={L(scene, 1, 0.35)} />
      <Pills x={470} y={760} start={() => L(scene, 2, 0.1)} green={1} greenT={L(scene, 2, 0.85)} size={50} />
      <Answer x={1640} y={640} value="10" start={L(scene, 2, 0.85)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2-square
export const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mid = L(scene, 5, 0);
  const keep = 1 - ease(f, mid, 10);
  return (
    <>
      <Chip x={0} y={130} center start={L(scene, 0, 0.2)} color={C.violet} solid size={46}>works for any target</Chip>
      <div style={{ opacity: 1 - ease(f, mid, 10) }}>
        <TexRow x={140} y={215} tex={`${SQ}=n+(n+1)+2\\sqrt{n(n+1)}`} size={56} start={L(scene, 1, 0.15)} />
        <TexRow x={140} y={320} tex={`=2n+1+2\\sqrt{n^2+n}`} size={56} start={L(scene, 1, 0.65)} />
        <div style={{ opacity: keep }}>
          <TexRow x={140} y={415} tex={`n^2<n^2+n`} size={56} start={L(scene, 2, 0.35)} />
          <TexRow x={140} y={505} tex={`n^2+n<\\left(n+\\tfrac{1}{2}\\right)^2=n^2+n+\\tfrac{1}{4}`} size={56} start={L(scene, 3, 0.45)} />
          <TexRow x={140} y={635} tex={`n<\\sqrt{n^2+n}<n+\\tfrac{1}{2}`} size={56} start={L(scene, 4, 0.5)} />
        </div>
      </div>
      <Chip x={140} y={350} start={L(scene, 5, 0.12)} color={C.ink} size={46}>×2, then + (2n+1)</Chip>
      <TexRow x={960} y={460} w={1800} tex={BOX} size={78} start={L(scene, 5, 0.45)} />
      <MiniLine x={420} y={720} start={L(scene, 5, 0.7)} barT={L(scene, 5, 0.75)} />
    </>
  );
};

// ============================================================ sol2-gap
export const Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hide = 1 - ease(f, L(scene, 6, 0), 10);
  return (
    <>
      <TexRow x={960} y={120} w={1800} tex={BOX} size={58} start={-999} />
      <MiniLine x={420} y={340} start={-999} barT={-999} gapT={L(scene, 0, 0.1)} labelT={L(scene, 0, 0.4)} />
      <div style={{ opacity: hide }}>
        <TexRow x={140} y={520} tex={`20^2=400\\le${SQ}<441=21^2`} size={50} start={L(scene, 1, 0.45)} />
        <TexRow x={140} y={600} tex={`4n+1\\ge 400`} size={50} start={L(scene, 2, 0.5)} />
        <TexRow x={560} y={600} tex={`\\Rightarrow\\ n\\ge 99\\tfrac{3}{4}\\ \\Rightarrow\\ n\\ge 100`} size={50} start={L(scene, 3, 0.45)} />
        <TexRow x={140} y={685} tex={`4n+2\\le 441\\ \\Rightarrow\\ n\\le 109.75\\ \\Rightarrow\\ n\\le 109`} size={50} start={L(scene, 4, 0.5)} />
        <TexRow x={140} y={770} tex={`${ck('n=100,\\dots,109')}\\ \\Rightarrow\\ ${ck('10\\text{ numbers}')}`} size={50} start={L(scene, 5, 0.3)} />
      </div>
      <Card x={300} y={560} w={1320} size={56} start={L(scene, 6, 0.1)} color={C.violet}>
        When to pick it
        <div style={{ fontSize: 50, color: C.muted, marginTop: 6 }}>big target · messy edges to check</div>
      </Card>
    </>
  );
};

// ============================================================ traps
const Head: React.FC<{ s: number; e?: number; label: string }> = ({ s, e, label }) => (
  <Chip x={140} y={130} start={s} end={e} color={RED} solid size={56}>{label}</Chip>
);
export const Traps: SceneComponent = ({ scene }) => {
  const cE = L(scene, 3, 0), aE = L(scene, 4, 0), dE = L(scene, 7, 0);
  return (
    <>
      {/* C: 11 */}
      <Head s={L(scene, 0, 0.2)} e={cE} label="C · 11" />
      <TexRow x={140} y={250} tex={`20\\le 2\\sqrt{n}<21`} size={60} start={L(scene, 0, 0.5)} end={cE} />
      <TexRow x={140} y={345} tex={`400\\le 4n<441`} size={60} start={L(scene, 1, 0.2)} end={cE} />
      <TexRow x={140} y={440} tex={`${cr('n=100\\dots110\\ \\Rightarrow\\ 11')}`} size={60} start={L(scene, 1, 0.65)} end={cE} />
      <TexRow x={960} y={530} w={1800} tex={`${cr('2\\sqrt{110}')}<21<\\sqrt{110}+\\sqrt{111}`} size={58} start={L(scene, 2, 0.35)} end={cE} />
      <Ruler {...TOP} y={740} start={L(scene, 2, 0.1)} end={cE} dots={[
        { v: 20.976, lab: '2√110', kind: 'hol', start: L(scene, 2, 0.45) },
        { v: 21.024, n: '110', kind: 'bad', start: L(scene, 2, 0.6) },
      ]} />
      {/* A: 9 */}
      <Head s={L(scene, 3, 0.1)} e={aE} label="A · 9" />
      <SegRow x={140} y={280} size={80} start={L(scene, 3, 0.4)} end={aE} segs={[{ tex: '109-' }, { tex: '\\boxed{100}', color: RED }, { tex: '=9' }]} />
      <Lbl x={140} y={420} start={L(scene, 3, 0.7)} end={aE} color={RED} size={46}>the end 100 is left out</Lbl>
      <TexRow x={140} y={520} tex={`109-100+1=${ck('10')}`} size={60} start={L(scene, 3, 0.8)} end={aE} />
      {/* D: 20 */}
      <Head s={L(scene, 4, 0.1)} e={dE} label="D · 20" />
      <TexRow x={140} y={250} tex={`${SQ}=n+(n+1)+${cr('\\cancel{2\\sqrt{n(n+1)}}')}`} size={60} start={L(scene, 4, 0.3)} end={dE} />
      <TexRow x={140} y={360} tex={`400\\le 2n+1<441`} size={60} start={L(scene, 5, 0.3)} end={dE} />
      <TexRow x={140} y={455} tex={cr('n=200\\dots219\\ \\Rightarrow\\ 20')} size={60} start={L(scene, 5, 0.7)} end={dE} />
      <TexRow x={960} y={650} w={1500} tex={`${SQ}\\ne n+(n+1)`} size={84} start={L(scene, 6, 0.2)} end={dE} box={RED} />
      {/* E: 21 */}
      <Head s={L(scene, 7, 0.1)} label="E · 21" />
      <TexRow x={140} y={250} tex={`400\\le 2n+1\\le ${cr('441')}`} size={60} start={L(scene, 7, 0.35)} />
      <TexRow x={140} y={345} tex={cr('n=200\\dots220\\ \\Rightarrow\\ 21')} size={60} start={L(scene, 7, 0.6)} />
      <Lbl x={140} y={450} start={L(scene, 7, 0.75)} color={RED} size={46}>same slip, and 441 let in</Lbl>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={200} w={1700} size={50} rhs="15" text="How many positive integers n make" />
    <Lbl x={960} y={420} w={1500} align="center" size={56} color={C.violet} start={L(scene, 0, 0.5)}>same trick, new numbers</Lbl>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={110} y={200} w={1700} size={50} rhs="15" text="How many positive integers n make" />
    <Countdown scene={scene} seconds={5} x={960} y={720} tick={TICK} />
  </>
);

// ============================================================ variant-solve
export const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = L(scene, 4, 0);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, t4, 10) }}>
      <TexRow x={140} y={125} tex={`15^2=225\\le${SQ}<256=16^2`} size={54} start={L(scene, 0, 0.45)} />
      <TexRow x={140} y={215} tex={`4n+1\\ge 225\\ \\Rightarrow\\ n\\ge 56`} size={54} start={L(scene, 1, 0.5)} />
      <TexRow x={140} y={305} tex={`4n+2\\le 256\\ \\Rightarrow\\ n\\le 63.5\\ \\Rightarrow\\ n\\le 63`} size={54} start={L(scene, 2, 0.5)} />
      <TexRow x={140} y={395} tex={ck('n=56,\\dots,63\\ \\Rightarrow\\ 8')} size={60} start={L(scene, 3, 0.3)} />
      <Ruler lo={14.8} hi={16.2} ticks={[15, 16]} band={[15, 16]} y={680} start={L(scene, 3, 0.2)} dots={[
        { v: 14.9, n: '55', kind: 'bad', start: L(scene, 3, 0.35), mark: 'bad' },
        { v: 15.033, n: '56', kind: 'ok', start: L(scene, 3, 0.5), mark: 'ok' },
        { v: 15.937, n: '63', kind: 'ok', start: L(scene, 3, 0.65), mark: 'ok' },
        { v: 16.062, n: '64', kind: 'bad', start: L(scene, 3, 0.8), mark: 'bad' },
      ]} />
      <Answer x={1660} y={330} value="8" start={L(scene, 3, 0.9)} chime={CHIME} />
      </div>
      <Chip x={140} y={130} start={t4 + 4} color={RED} solid size={50}>trap · 7</Chip>
      <TexRow x={140} y={240} tex={`225\\le 4n<256\\ \\Rightarrow\\ ${cr('n=57\\dots63\\ \\Rightarrow\\ 7')}`} size={56} start={L(scene, 4, 0.3)} />
      <TexRow x={960} y={370} w={1800} tex={`${cr('2\\sqrt{56}')}<15<\\sqrt{56}+\\sqrt{57}`} size={54} start={L(scene, 4, 0.55)} />
      <Ruler lo={14.9} hi={15.1} ticks={[15]} y={640} W={1200} start={L(scene, 4, 0.5)} dots={[
        { v: 14.967, lab: '2√56', kind: 'hol', start: L(scene, 4, 0.65) },
        { v: 15.033, n: '56', kind: 'ok', start: L(scene, 4, 0.8) },
      ]} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={110} y={130} w={1700} size={48} start={L(scene, 0, 0.2)} color={C.green}>
      Square the sum, then trap it between next-door whole numbers
    </Card>
    <TexRow x={960} y={320} w={1800} tex={BOX} size={80} start={L(scene, 0, 0.6)} />
    <MiniLine x={420} y={600} start={L(scene, 1, 0.1)} barT={L(scene, 1, 0.1)} gapT={L(scene, 1, 0.3)} labelT={L(scene, 1, 0.45)} />
    <SignOff start={L(scene, 2, 0.1)} text="Keep exploring!" />
  </>
);
void [Mk, FL];
