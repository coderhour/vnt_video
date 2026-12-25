import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, Badge, Card, Chime, Chip, ChoiceRow, endOf, GRN, Hl, INK, L, Lbl, NEVER, RED, Row, SLUG, Strike, T, TICK, VIO, BLU, Verdict, win } from './parts';

export { SLUG };

const HL_A = '#ffe3b0';
const g6 = T`{\color{#0cc281}6}`;

/** A divisor tile with two parts: green "6 ×" and a white k. `sixOut` = frame from which the green part slides off and fades. */
const DTile: React.FC<{ x: number; y: number; k: string; start: number; end?: number; size?: number; sixOut?: number; sixBack?: number; kw?: number; blank?: boolean; ghost?: boolean }> = ({ x, y, k, start, end, size = 64, sixOut = NEVER, sixBack = NEVER, kw = 130, blank, ghost }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const so = ease(f, sixOut, 14) * (1 - ease(f, sixBack, 14));
  const h = size * 1.55;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%', display: 'flex', fontWeight: 900, fontSize: size, whiteSpace: 'nowrap' }}>
      {!blank && (
        <div style={{ height: h, width: size * 2.3, boxSizing: 'border-box', background: GRN, color: '#fff', borderRadius: '22px 0 0 22px', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - so * 0.9, transform: `translate(${-so * 40}px, ${so * 30}px)` }}>6 ×</div>
      )}
      <div style={{ height: h, width: blank ? size * 3.6 : kw, boxSizing: 'border-box', background: '#fff', color: ghost ? C.muted : INK, border: `5px ${blank ? 'dashed' : 'solid'} ${blank ? C.line : GRN}`, borderRadius: blank ? 22 : '0 22px 22px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 18px' }}>{k}</div>
    </div>
  );
};

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const big = pop(f, 2);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 330, width: 440, height: 280, borderRadius: 40, background: VIO, color: '#fff', fontSize: 150, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${big})` }}>360</div>
      {Array.from({ length: 12 }, (_, i) => {
        const st = L(scene, 0, 0.12 + i * 0.05);
        const p = ease(f, st, 14);
        return (
          <div key={i} style={{ position: 'absolute', left: 680 + (i % 4) * 270, top: 130 + Math.floor(i / 4) * 230, opacity: p, transform: `translate(${(1 - p) * -200}px, ${(1 - p) * 70}px)` }}>
            <DTile x={0} y={0} k="" blank size={44} start={-99} />
          </div>
        );
      })}
    </>
  );
};

// ============================================================ question
const QCard: React.FC<{ scene: Scene; hl?: boolean; w?: number; size?: number; x?: number; y?: number }> = ({ scene, hl = true, w = 1680, size = 54, x = 120, y = 130 }) => {
  const h = (t: number) => (hl ? L(scene, 1, t) : -99);
  const k = (s: string) => <Tex tex={s} size={size} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      What is the <Hl on={h(0.3)} color={HL_A}>sum of all the positive divisors</Hl> of {k('360')} that are <Hl on={h(0.65)}>multiples of {k('6')}</Hl>?
    </div>
  );
};
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} />
    <ChoiceRow x={150} y={470} w={290} start={(i) => L(scene, i < 3 ? 2 : 3, 0.1 + (i % 3) * 0.28)} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const cols = [1000, 1420];
  const rowY = [360, 560];
  return (
    <>
      <Chip x={820} y={140} start={L(scene, 0, 0.1)} color={VIO} size={46}>divides 360</Chip>
      <Chip x={1260} y={140} start={L(scene, 0, 0.45)} color={GRN} size={46}>multiple of 6</Chip>
      <Row x={380} y={rowY[0] - 20} start={L(scene, 1, 0.05)} tex="12" size={96} />
      <Row x={380} y={rowY[1] - 20} start={L(scene, 1, 0.5)} tex="8" size={96} />
      <Verdict x={cols[0]} y={rowY[0]} start={L(scene, 1, 0.12)} ok size={50} />
      <Verdict x={cols[1] + 20} y={rowY[0]} start={L(scene, 1, 0.22)} ok size={50} />
      <Verdict x={cols[0]} y={rowY[1]} start={L(scene, 1, 0.55)} ok size={50} />
      <Verdict x={cols[1] + 20} y={rowY[1]} start={L(scene, 1, 0.7)} ok={false} size={50} />
      <Chip x={620} y={rowY[0] - 10} start={L(scene, 1, 0.3)} color={GRN} size={44} solid>in</Chip>
      <Chip x={620} y={rowY[1] - 10} start={L(scene, 1, 0.82)} color={RED} size={44} solid>out</Chip>
    </>
  );
};

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} hl={false} x={80} y={150} w={1180} size={42} />
    <ChoiceRow x={80} y={450} w={200} size={46} start={() => -99} />
    <Countdown scene={scene} seconds={5} x={1570} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-idea
const Idea: SceneComponent = ({ scene }) => {
  const t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  return (
    <>
      <DTile x={200} y={330} k="k" start={L(scene, 0, 0.35)} sixOut={t2 + 6} sixBack={t3 + 4} />
      <Lbl x={200} y={470} start={L(scene, 0, 0.7)} end={t2 + 4} size={44} color={C.muted} weight={700}>a number we want</Lbl>
      <Row cx={960} y={130} start={L(scene, 1, 0.1)} tex={T`360 = ${g6} \times 60`} size={76} />
      <Lbl x={520} y={345} start={L(scene, 1, 0.4)} size={46} color={VIO}>goes into →</Lbl>
      <DTile x={860} y={330} k="60" kw={190} start={L(scene, 1, 0.45)} sixOut={t2 + 6} sixBack={t3 + 4} />
      <Lbl x={860} y={470} start={L(scene, 2, 0.5)} size={44} color={GRN}>k goes into 60</Lbl>
      <Card x={600} y={610} w={720} start={L(scene, 4, 0.3)} color={GRN} size={60}><div style={{ textAlign: 'center' }}>divisors of 60</div></Card>
    </>
  );
};

// ============================================================ sol1-sum
const PAIRS: [number, number][] = [[1, 60], [2, 30], [3, 20], [4, 15], [5, 12], [6, 10]];
const SUMS = [61, 32, 23, 19, 17, 16];
const SumScene: SceneComponent = ({ scene }) => {
  const t5 = L(scene, 5, 0), tAns = endOf(scene, 5);
  const px = (i: number) => 120 + i * 290;
  return (
    <>
      {PAIRS.map(([a, b], i) => (
        <Row key={i} x={px(i)} y={130} start={L(scene, i < 3 ? 0 : 1, i < 3 ? 0.2 + i * 0.28 : 0.05 + (i - 3) * 0.25)} tex={`${a} \\times ${b}`} size={54} />
      ))}
      {SUMS.map((s, i) => (
        <Row key={i} x={px(i) + 20} y={270} start={L(scene, 2, 0.12 + i * 0.14)} tex={T`{\color{#0cc281}${s}}`} size={64} />
      ))}
      {[7, 8, 9].map((n, i) => (
        <div key={n}>
          <Lbl x={120 + i * 110} y={420} start={L(scene, 1, 0.55 + i * 0.1)} size={60} color={C.muted}>{n}</Lbl>
          <Strike x={110 + i * 110} y={420} w={60} h={72} start={L(scene, 1, 0.65 + i * 0.1)} />
        </div>
      ))}
      <Lbl x={480} y={430} start={L(scene, 1, 0.8)} size={42} color={C.muted} weight={700}>don't go into 60</Lbl>
      <Row x={120} y={560} start={L(scene, 3, 0.1)} tex={T`61 + 32 + 23 + 19 + 17 + 16 = 168`} size={60} />
      <Row x={120} y={710} start={L(scene, 4, 0.15)} end={t5 + 4} tex={T`${g6} \times 168 = \,?`} size={84} />
      <Row x={120} y={710} start={t5 + 6} tex={T`${g6} \times 168 = 1008`} size={84} />
      <Badge x={1620} y={660} value="D · 1008" start={tAns} size={64} />
      <Confetti x={1620} y={660} start={tAns} seed={5} />
      <Chime start={tAns} />
    </>
  );
};

// ============================================================ sol2
const Group: React.FC<{ x: number; w: number; y: number; label: string; items: string[]; color: string; start: number; pick: number; pickAt: number; end: number }> = ({ x, w, y, label, items, color, start, pick, pickAt, end }) => {
  const f = useCurrentFrame();
  const pk = ease(f, pickAt, 10) * (1 - ease(f, end, 8));
  return (
    <>
      <Lbl x={x} y={y - 56} start={start} size={38} color={C.muted} weight={700}>{label}</Lbl>
      <Card x={x} y={y} w={w} start={start} color={color} size={60}>
        <div style={{ display: 'flex', gap: 22, justifyContent: 'center' }}>
          {items.map((it, i) => (
            <span key={i} style={{ padding: '0 16px', borderRadius: 14, background: i === pick && pk > 0 ? GRN : 'transparent', color: i === pick && pk > 0 ? '#fff' : INK }}>{it}</span>
          ))}
        </div>
      </Card>
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pr = [['2', AMB], ['2', AMB], ['2', AMB], ['3', BLU], ['3', BLU], ['5', GRN]];
  const t3 = L(scene, 3, 0), t4 = L(scene, 4, 0), t5 = L(scene, 5, 0), t6 = L(scene, 6, 0);
  const lock = ease(f, L(scene, 1, 0.2), 10);
  return (
    <>
      <Row x={90} y={150} start={L(scene, 0, 0.1)} tex={T`360 =`} size={72} />
      {pr.map(([t, c], i) => (
        <div key={i} style={{ position: 'absolute', left: 340 + i * 118, top: 145, width: 96, height: 120, boxSizing: 'border-box', borderRadius: 22, background: c, color: '#fff', fontSize: 68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(scene, 0, 0.3 + i * 0.1), 8), outline: (i === 0 || i === 3) && lock > 0 ? `${8 * lock}px solid ${VIO}` : 'none', outlineOffset: 4 }}>{t}</div>
      ))}
      <Lbl x={340} y={285} start={L(scene, 1, 0.3)} end={t3} size={42} color={VIO}>one 2 and one 3 stay</Lbl>
      <Group x={140} w={520} y={400} label="the 2s part" items={['2', '4', '8']} color={AMB} start={L(scene, 2, 0.2)} pick={1} pickAt={t3 + 8} end={t4} />
      <Group x={740} w={400} y={400} label="the 3s part" items={['3', '9']} color={BLU} start={L(scene, 2, 0.5)} pick={0} pickAt={t3 + 20} end={t4} />
      <Group x={1220} w={400} y={400} label="the 5s part" items={['1', '5']} color={GRN} start={L(scene, 2, 0.8)} pick={1} pickAt={t3 + 32} end={t4} />
      <Row x={140} y={600} start={L(scene, 3, 0.4)} end={t4 + 4} tex={T`4 \times 3 \times 5 = 60`} size={68} />
      <Row x={140} y={600} start={t4 + 6} end={t5 + 4} tex={T`(2 + 4 + 8)(3 + 9)(1 + 5)`} size={68} />
      <Row x={140} y={600} start={t5 + 6} end={t6 + 4} tex={T`14 \times 12 \times 6`} size={68} />
      <Row x={140} y={600} start={t6 + 6} tex={T`14 \times 12 \times 6 = 168 \times 6 = 1008`} size={68} />
    </>
  );
};

// ============================================================ traps
const TrapCell: React.FC<{ scene: Scene; i: number; x: number; y: number; letter: string; tex: string; note: string; extra?: string }> = ({ scene, i, x, y, letter, tex, note, extra }) => (
  <>
    <Chip x={x} y={y} start={L(scene, i, 0.05)} color={RED} size={50} solid>{letter}</Chip>
    <Row x={x + 140} y={y - 4} start={L(scene, i, 0.15)} tex={tex} size={60} />
    {extra && <Row x={x + 140} y={y + 100} start={L(scene, i, 0.75)} tex={extra} size={52} />}
    <Verdict x={x} y={y + (extra ? 200 : 110)} start={L(scene, i, 0.45)} ok={false} text={note} size={40} />
  </>
);
const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCell scene={scene} i={0} x={80} y={120} letter="A" tex={T`{\color{#ef4343}\cancel{6 \times}}\; 168`} note="the 6 × is missing" />
    <TrapCell scene={scene} i={1} x={990} y={120} letter="E" tex={T`1170 \to \ldots + {\color{#ef4343}8} + \ldots`} note="all divisors, even 8" />
    <TrapCell scene={scene} i={2} x={80} y={500} letter="B" tex={T`1008 - 360 = 648`} note="left out 360" />
    <TrapCell scene={scene} i={3} x={990} y={500} letter="C" tex={T`1008 - 6 = 1002`} note="left out 6" extra={T`6 = 1 \times 6`} />
  </>
);

// ============================================================ variant
const VCard: React.FC<{ x?: number; y?: number; w?: number; size?: number }> = ({ x = 160, y = 140, w = 1600, size = 54 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    What is the sum of all the positive divisors of <Tex tex="200" size={size} /> that are multiples of <Tex tex="10" size={size} />?
  </div>
);
const VariantQ: SceneComponent = () => <VCard />;
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={80} y={150} w={1180} size={44} />
    <Countdown scene={scene} seconds={5} x={1570} y={500} tick={TICK} />
  </>
);
const g10 = T`{\color{#0cc281}10}`;
const VAnswer: SceneComponent = ({ scene }) => {
  const t3 = L(scene, 3, 0), tA = endOf(scene, 3);
  return (
    <>
      <Row x={160} y={140} start={L(scene, 0, 0.15)} tex={T`200 = ${g10} \times 20`} size={72} />
      <Row x={160} y={310} start={L(scene, 1, 0.1)} tex={T`1 + 2 + 4 + 5 + 10 + 20 = 42`} size={64} />
      <Row x={160} y={500} start={L(scene, 2, 0.3)} end={t3 + 4} tex={T`${g10} \times 42 = \,?`} size={80} />
      <Row x={160} y={500} start={t3 + 6} tex={T`${g10} \times 42 = 420`} size={80} />
      <Badge x={1600} y={560} value="420" start={tA} size={80} />
      <Confetti x={1600} y={560} start={tA} seed={9} />
      <Chime start={tA} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const so = L(scene, 0, 0.5);
  return (
    <>
      {[1, 2, 3].map((k, i) => (
        <DTile key={k} x={120 + i * 380} y={180} k={String(k)} kw={110} start={L(scene, 0, 0.1 + i * 0.1)} sixOut={so} />
      ))}
      <Lbl x={1260} y={215} start={L(scene, 0, 0.35)} size={72}>+ …</Lbl>
      <Row x={120} y={470} start={L(scene, 1, 0.1)} tex={T`${g6} \times (1 + 2 + 3 + \ldots)`} size={96} />
      <Lbl x={120} y={640} start={L(scene, 1, 0.55)} size={46} color={C.muted} weight={700}>add the small numbers, then × 6</Lbl>
      <SignOff start={at(scene, 2, 0.5)} text="Happy adding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-idea': Idea,
  'sol1-sum': SumScene,
  sol2: Sol2,
  traps: Traps,
  variant: VariantQ,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: a big 360 tile with small tiles 12 (green), 8 (red) and two "?" around it. No 6 × 60, no sum. */
const Small: React.FC<{ x: number; y: number; bg: string; children: React.ReactNode }> = ({ x, y, bg, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 150, height: 120, borderRadius: 26, background: bg, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>12 In,</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>8 Out!</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <div style={{ position: 'absolute', left: 120, top: 190, width: 400, height: 190, borderRadius: 40, background: VIO, color: '#fff', fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>360</div>
      <Small x={10} y={30} bg={GRN}>12</Small>
      <Small x={470} y={30} bg={RED}>8</Small>
      <Small x={10} y={420} bg="#9aa1b0">?</Small>
      <Small x={470} y={420} bg="#9aa1b0">?</Small>
    </div>
  </ThumbFrame>
);
void [NEVER, SLUG];
