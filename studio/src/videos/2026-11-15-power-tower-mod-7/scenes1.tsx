import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { AMB, Brk, CHIME, ChoiceRow, CycleTable, GRN, Hop, L, Lookup, NEVER, PillAt, QCard, RED, Ring, SUC, TICK, Tick, TexAt, Tower, TxtAt, VIO, chipBot, tA, tG, tV, win, DIGITS, type CellSpec } from './parts';

const CHX = 590;
const CHY = 740;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = ease(f, L(scene, 1, 0.47), 12);
  return (
    <>
      <Tower cx={960} y={190} pulse={L(scene, 1, 0.78)} />
      <TxtAt x={960} y={560} size={60} color={C.ink} w={1200}>
        remainder when divided by <span style={{ color: GRN }}>7</span>
      </TxtAt>
      <div style={{ position: 'absolute', left: 1360, top: 190, transform: `scale(${1 + 0.08 * Math.sin(Math.min(1, ease(f, L(scene, 1, 0.28), 22)) * Math.PI)})`, background: 'rgba(239,67,67,0.12)', border: `7px solid ${RED}`, color: RED, borderRadius: 999, padding: '0 58px', fontSize: 112, fontWeight: 900, lineHeight: 1.25 }}>
        4?
        <div style={{ position: 'absolute', left: -14, top: '50%', width: `calc(${st * 100}% + 28px)`, height: 12, marginTop: -6, borderRadius: 6, background: C.ink, transform: 'rotate(-4deg)' }} />
      </div>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s2 = L(scene, 2, 0);
  const s3 = L(scene, 3, 0);
  const mv = ease(f, s3, 16);
  const sh = [L(scene, 4, 0.2), L(scene, 4, 0.34), L(scene, 4, 0.48), L(scene, 4, 0.66), L(scene, 4, 0.84)];
  return (
    <>
      <Tower cx={960} y={190} o={1 - ease(f, s2, 8)} />
      <TxtAt x={960} y={560} size={60} w={1200} end={s2}>
        remainder when divided by <span style={{ color: GRN }}>7</span>
      </TxtAt>
      <Tower cx={960} y={190 + 130 * mv} s={1 - 0.42 * mv} o={ease(f, s2 + 6, 6)} build={[L(scene, 2, 0.15), L(scene, 2, 0.42), L(scene, 2, 0.65)]} />
      <QCard x={150} y={110} w={1620} start={s3} />
      <TxtAt x={960} y={500} size={72} start={L(scene, 3, 0.55)} w={800}>
        <span style={{ color: GRN }}>÷ 7</span>
      </TxtAt>
      <ChoiceRow x={CHX} y={CHY} show={(i) => sh[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = L(scene, 3, 0.05);
  return (
    <>
      <QCard x={150} y={110} w={1620} size={46} start={-30} />
      <Tower cx={520} y={330} s={0.72} box={L(scene, 1, 0.5)} tag={L(scene, 1, 0.55)} />
      <TexAt x={1080} y={262} align="left" size={104} tex={`${tG('2')}^{${tV('N')}}`} start={L(scene, 1, 0.78)} />
      <TexAt x={1080} y={385} align="left" size={72} tex={`${tV('N')}=${tV('2^{2026}')}`} start={L(scene, 2, 0.08)} />
      <TxtAt x={1080} y={472} size={50} color={VIO} align="left" start={L(scene, 2, 0.5)}>
        {DIGITS.match(/.{4}/g)!.join(' ')} …
      </TxtAt>
      <PillAt x={1080} y={536} bg={VIO} size={46} start={L(scene, 2, 0.66)}>
        over 600 digits
      </PillAt>
      <TxtAt x={960} y={640} size={56} start={g} w={1500}>
        Goal: <Tex tex={`${tG('2')}^{${tV('N')}}`} size={64} /> <span style={{ color: GRN }}>÷ 7</span> leaves ?
      </TxtAt>
      <ChoiceRow x={CHX} y={CHY} show={() => -30} dim={1} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={110} w={1230} size={42} start={-30} />
    <Tower cx={520} y={340} s={0.7} />
    <TxtAt x={520} y={560} size={72} w={600}>
      <span style={{ color: GRN }}>÷ 7</span>
    </TxtAt>
    <ChoiceRow x={90} y={CHY} show={() => -30} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ cycle7
const X7 = 330;
const Y7 = 190;
const mkCells7 = (scene: Parameters<SceneComponent>[0]['scene']): CellSpec[] => [
  { card: L(scene, 2, 0.15), chip: L(scene, 3, 0.12) },
  { card: L(scene, 2, 0.3), chip: L(scene, 3, 0.33) },
  { card: L(scene, 2, 0.45), chip: L(scene, 3, 0.7), work: `8 = {7}+1`, wt: L(scene, 3, 0.5), we: L(scene, 4, 0) },
  { card: L(scene, 4, 0), chip: L(scene, 4, 0.5), work: `16 = 14+2`, wt: L(scene, 4, 0.25), we: L(scene, 5, 0), ring: { c: GRN, t: L(scene, 4, 0.62), end: L(scene, 5, 0) } },
  { card: L(scene, 5, 0.02), chip: L(scene, 5, 0.22) },
  { card: L(scene, 5, 0.4), chip: L(scene, 5, 0.58) },
];
export const Cycle7: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells = mkCells7(scene);
  cells[0].ring = { c: GRN, t: L(scene, 4, 0.62), end: L(scene, 5, 0) };
  const shake = Math.sin(f * 1.7) * 14 * (1 - ease(f, L(scene, 1, 0.45), 8)) * ease(f, L(scene, 1, 0.1), 6);
  const mid = X7 + (6 * 165 - 15) / 2;
  const t2 = L(scene, 2, 0.1);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 300, width: 1920, textAlign: 'center', opacity: ease(f, L(scene, 1, 0.1), 10) * (1 - ease(f, L(scene, 1, 0.82), 12)), transform: `translateX(${shake}px)` }}>
        <div style={{ opacity: 0.35 }}><Tex tex={`${tG('2')}^{${tV('N')}}`} size={190} /></div>
        <div style={{ fontSize: 64, fontWeight: 900, color: RED, marginTop: 6 }}>too big to multiply out!</div>
      </div>
      <TxtAt x={20} y={Y7 + 48} size={40} color={C.muted} align="left" start={t2} w={300}>power of 2</TxtAt>
      <TxtAt x={20} y={Y7 + 230} size={40} color={GRN} align="left" start={t2} w={300}>÷ 7 leaves</TxtAt>
      <CycleTable x={X7} y={Y7} base={2} n={6} rems={[2, 4, 1, 2, 4, 1]} color={GRN} cells={cells} />
      <Hop x={X7} y={Y7} i={0} j={1} t={L(scene, 6, 0.45)} />
      <Hop x={X7} y={Y7} i={1} j={2} t={L(scene, 7, 0.12)} />
      <Hop x={X7} y={Y7} i={2} j={3} t={L(scene, 7, 0.6)} />
      <Brk x1={X7} x2={X7 + 3 * 165 - 15} y={640} color={AMB} t={L(scene, 5, 0.78)} />
      <Brk x1={X7 + 3 * 165} x2={X7 + 6 * 165 - 15} y={640} color={AMB} t={L(scene, 5, 0.86)} />
      <TexAt x={X7} y={756} align="left" size={52} tex={`4\\times2=8=7+1\\ \\to\\ ${tG('1')}`} start={L(scene, 7, 0.1)} end={L(scene, 8, 0)} />
      <TexAt x={X7 + 780} y={756} align="left" size={52} tex={`1\\times2=2`} start={L(scene, 7, 0.6)} end={L(scene, 8, 0)} />
      <PillAt x={mid} y={706} bg={AMB} align="center" start={L(scene, 8, 0.45)} size={50}>
        cycle length 3
      </PillAt>
      <TxtAt x={1360} y={190} size={44} start={L(scene, 9, 0.2)} align="left" color={C.muted} w={500}>we need</TxtAt>
      <TexAt x={1360} y={240} align="left" size={56} tex={`${tV('N')}\\div ${tA('3')}\\ \\text{leaves}\\ ?`} start={L(scene, 9, 0.3)} />
      <Lookup x={1360} y={360} start={L(scene, 10, 0.02)} rows={[L(scene, 10, 0.1), L(scene, 10, 0.4), L(scene, 10, 0.72)]} />
    </>
  );
};

// ============================================================ cycle3
const X3 = 330;
const Y3 = 150;
export const Cycle3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells: CellSpec[] = [
    { card: L(scene, 1, 0.6), chip: L(scene, 2, 0.12) },
    { card: L(scene, 1, 0.8), chip: L(scene, 2, 0.62), work: `4={3}+1`, wt: L(scene, 2, 0.4), we: L(scene, 3, 0) },
    { card: L(scene, 2, 0.8), chip: L(scene, 3, 0.1) },
    { card: L(scene, 2, 0.92), chip: L(scene, 3, 0.3) },
  ];
  const t1 = L(scene, 1, 0.55);
  return (
    <>
      <Tower cx={1170} y={150} s={0.42} o={win(f, L(scene, 1, 0), L(scene, 2, 0))} box={L(scene, 1, 0.1)} />
      <TxtAt x={1170} y={290} size={46} color={VIO} start={L(scene, 1, 0.2)} end={L(scene, 2, 0)} w={400}>one floor up ↑</TxtAt>
      <TxtAt x={20} y={Y3 + 48} size={40} color={C.muted} align="left" start={t1} w={300}>power of 2</TxtAt>
      <TxtAt x={20} y={Y3 + 230} size={40} color={VIO} align="left" start={t1} w={300}>÷ 3 leaves</TxtAt>
      <CycleTable x={X3} y={Y3} base={2} n={4} rems={[2, 1, 2, 1]} color={VIO} cells={cells} />
      <Brk x1={X3} x2={X3 + 165 + CHIPW} y={462} color={AMB} t={L(scene, 3, 0.62)} />
      <Brk x1={X3 + 2 * 165} x2={X3 + 3 * 165 + CHIPW} y={462} color={AMB} t={L(scene, 3, 0.7)} />
      <PillAt x={X3 + (3 * 165 + CHIPW) / 2} y={500} bg={AMB} align="center" size={46} start={L(scene, 3, 0.78)} end={L(scene, 7, 0)}>
        cycle of 2
      </PillAt>
      <PillAt x={X3} y={575} bg="#fff" color={C.ink} border={VIO} size={46} start={L(scene, 4, 0.3)} end={L(scene, 7, 0)}>
        odd power → <span style={{ color: VIO }}>2</span>
      </PillAt>
      <PillAt x={X3 + 460} y={575} bg="#fff" color={C.ink} border={VIO} size={46} start={L(scene, 4, 0.6)} end={L(scene, 7, 0)}>
        even power → <span style={{ color: VIO }}>1</span>
      </PillAt>
      <TexAt x={X3} y={668} align="left" size={58} tex={`${tV('N')}=2^{2026}`} start={L(scene, 5, 0.3)} />
      <PillAt x={X3 + 410} y={674} bg="#fff" color={C.ink} border={C.ink} size={44} start={L(scene, 5, 0.62)}>
        2026 is even
      </PillAt>
      <TexAt x={X3} y={748} align="left" size={58} tex={`${tV('N')}\\div 3\\ \\text{leaves}\\ ${tV('1')}`} start={L(scene, 6, 0.3)} />
      <Lookup x={1360} y={190} start={-30} rows={[-30, -30, -30]} lit={0} litT={L(scene, 7, 0.08)} />
      <Answer x={1180} y={470} value="2" start={L(scene, 7, 0.9)} chime={CHIME} />
      <div style={{ opacity: ease(f, L(scene, 7, 0.0), 10) }}>
        <ChoiceRow x={1130} y={700} show={() => -30} hit={1} hitT={L(scene, 7, 0.9)} />
      </div>
    </>
  );
};
const CHIPW = 130;

// ============================================================ check
export const Check: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={560} y={190} size={88} tex={`2^{\\left(2^{2}\\right)}`} start={L(scene, 1, 0.15)} />
    <TexAt x={560} y={310} size={88} tex={`=\\ 2^{4}`} start={L(scene, 1, 0.5)} />
    <TexAt x={560} y={430} size={88} tex={`=\\ 16`} start={L(scene, 1, 0.78)} />
    <TxtAt x={1000} y={210} size={54} align="left" start={L(scene, 2, 0.05)} w={880}>
      the top 2 is even → predict <span style={{ color: GRN }}>2</span>
    </TxtAt>
    <TexAt x={1000} y={340} align="left" size={72} tex={`16 = 14 + ${tS2('2')}`} start={L(scene, 2, 0.55)} />
    <TxtAt x={1000} y={450} size={54} align="left" start={L(scene, 2, 0.7)} color={SUC} w={700}>
      16 ÷ 7 leaves 2 ✓
    </TxtAt>
    <Tick x={1700} y={438} start={L(scene, 2, 0.85)} />
  </>
);
const tS2 = (s: string) => `{\\color{#21c45d}${s}}`;
void Audio;
void Sequence;
void clamp;
void fadeUp;
void NEVER;
void Ring;
void chipBot;
