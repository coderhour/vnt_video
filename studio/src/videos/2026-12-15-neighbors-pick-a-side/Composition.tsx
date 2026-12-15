import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-15-neighbors-pick-a-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G4 = C.primary; // block 4 / powers of 2
const G3 = C.violet; // block 3
const GOOD = C.green;
const CHOICES = ['30', '32', '34', '56', '64'];
const GOOD30 = [0, 1, 6, 10, 15, 16, 21, 25];
const GOOD32 = [0, 1];
const tc = (col: string, tex: string) => `\\textcolor{${col}}{${tex}}`;

// ---------- helpers ----------

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number; center?: boolean }> = ({
  x = 0, y, tex, start, size = 56, color = C.ink, out, center = false,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y, display: 'flex', justifyContent: center ? 'center' : 'flex-start', whiteSpace: 'nowrap', opacity: o, transform: s.transform }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; center?: boolean; out?: number; children: React.ReactNode }> = ({
  x, y, start, color = C.ink, size = 42, w, center, out, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - (w ?? 800) / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; radius?: number; out?: number; children?: React.ReactNode }> = ({
  x, y, w, h, start, bg = C.card, border = C.line, radius = 18, out, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: radius, background: bg, border: `4px solid ${border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, whiteSpace: 'nowrap', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

/** Wrapper that fades its children out from frame `out`. */
const Fade: React.FC<{ out: number; to?: number; children: React.ReactNode }> = ({ out, to = 0, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: fadeTo(f, out, to, 12) }}>{children}</div>;
};

/** Green check or red cross, popping in at `start`. (x, y) = centre. */
const Mk: React.FC<{ kind: 'ok' | 'no'; x: number; y: number; start: number; size?: number }> = ({ kind, x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const col = kind === 'ok' ? C.green : C.red;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      {kind === 'ok' ? (
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
};

/** A number chip. `lit` = frame it turns green (undefined = never). */
const NumChip: React.FC<{ x: number; y: number; w: number; h: number; n: number | string; lit?: number; start?: number; size?: number; color?: string }> = ({
  x, y, w, h, n, lit, start = 0, size = 46, color = GOOD,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 8);
  const p = lit === undefined ? 0 : ease(f, lit, 8);
  if ((s.opacity as number) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 14, boxSizing: 'border-box', background: p > 0.5 ? color : C.card, border: `3px solid ${p > 0.5 ? color : C.line}`, color: p > 0.5 ? '#fff' : C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, opacity: s.opacity, transform: `scale(${1 + 0.18 * Math.sin(p * Math.PI)})` }}>
      {n}
    </div>
  );
};

/** A coloured block (the 4-block or 3-block) centred at (cx, cy), optionally sliding from (fx, fy) to (cx, cy) between frames m0..m1. */
const Blk: React.FC<{ v: string; col: string; cx: number; cy: number; start: number; from?: [number, number]; m0?: number; m1?: number; w?: number; h?: number; size?: number; out?: number }> = ({
  v, col, cx, cy, start, from, m0 = 0, m1 = 0, w = 150, h = 110, size = 70, out,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const p = from ? ease(f, m0, Math.max(1, m1 - m0)) : 1;
  const x = from ? from[0] + (cx - from[0]) * p : cx;
  const y = from ? from[1] + (cy - from[1]) * p : cy;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 22, boxSizing: 'border-box', background: col === G4 ? C.primarySoft : C.violetSoft, border: `6px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.ink, opacity: o }}>
      {v}
    </div>
  );
};

// ---------- question cards ----------

const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; mark?: { a?: number; b?: number; c?: number } }> = ({ x, y, w, size, start, mark = {} }) => {
  const f = useCurrentFrame();
  const M = (on: number | undefined, children: React.ReactNode) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  const t = (tex: string) => <Tex tex={tex} size={size * 1.02} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '30px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      For how many integers {t('n')} {M(mark.a, <>with {t('2\\le n\\le 100')}</>)}, are there {M(mark.b, <>exactly 4 integers {t('x')} with {t('0\\le x\\le n-1')}</>)} {M(mark.c, <>for which {t('x^2-x')} is divisible by {t('n')}</>)}?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number }> = ({ x, y, start, size = 52 }) => (
  <Choices x={x} y={y} items={CHOICES.map((c) => <Tex key={c} tex={c} size={size} />)} start={start} />
);

// ---------- Scene: intro ----------

const Strip: React.FC<{ n: number; goods: number[]; x: number; y: number; litStart: number }> = ({ n, goods, x, y, litStart }) => {
  const per = 15 + (n === 32 ? 1 : 0);
  return (
    <>
      {range(n).map((i) => {
        const gi = goods.indexOf(i);
        return <NumChip key={i} x={x + (i % per) * 104} y={y + Math.floor(i / per) * 94} w={96} h={84} n={i} size={50} start={0} lit={gi < 0 ? undefined : litStart + gi * 4} />;
      })}
    </>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s30 = at(scene, 0, 0.18);
  const s32 = at(scene, 0, 0.62);
  return (
    <>
      <Eq x={130} y={110} start={0} size={56} color={C.muted} tex="x^2-x\text{ divisible by }n" />
      <Tag x={130} y={200} start={0} size={62}>n = 30</Tag>
      <Strip n={30} goods={GOOD30} x={130} y={280} litStart={s30} />
      <Tag x={1380} y={200} start={s30 + 36} size={56} color={GOOD}>8 good x</Tag>
      <Tag x={130} y={510} start={0} size={62}>n = 32</Tag>
      <Strip n={32} goods={GOOD32} x={130} y={590} litStart={s32} />
      <Tag x={1380} y={510} start={s32 + 12} size={56} color={C.red}>2 good x</Tag>
      <div style={{ position: 'absolute', left: 600, top: 506, display: 'flex', ...fadeUp(f, at(scene, 0, 0.9)) }}>
        <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 46, fontWeight: 900 }}>Bigger n, fewer answers?</div>
      </div>
    </>
  );
};

// ---------- Scene: question ----------

const Question: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={90} y={140} w={1740} size={48} start={2} mark={{ a: at(scene, 0, 0.5), b: at(scene, 1, 0.35), c: at(scene, 2, 0.3) }} />
    <ChoiceRow x={110} y={600} start={(i) => at(scene, 3, 0.15 + i * 0.12)} />
  </>
);

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = (y: number, color: string, start: number, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 130, top: y, ...fadeUp(f, start) }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 20, background: color, color: '#fff', borderRadius: 999, padding: '14px 44px', fontSize: 56, fontWeight: 900 }}>{children}</div>
    </div>
  );
  return (
    <>
      <QuestionCard x={110} y={130} w={1700} size={44} start={0} />
      {chip(470, C.violet, at(scene, 1, 0.3), <><span>good x:</span> <span style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 16, padding: '0 16px' }}><Tex tex="n" size={56} color="#fff" /> divides <Tex tex="x^2-x" size={56} color="#fff" /></span></>)}
      {chip(640, GOOD, at(scene, 2, 0.4), <>exactly 4 good x</>)}
    </>
  );
};

// ---------- Scene: pauses ----------

const PauseScene = (withChoices: boolean, seconds: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {withChoices ? (
        <>
          <QuestionCard x={100} y={140} w={1200} size={42} start={2} />
          <ChoiceRow x={100} y={640} start={() => 6} size={46} />
        </>
      ) : (
        <div style={{ position: 'absolute', left: 100, top: 200, width: 1150, background: C.card, borderRadius: 32, padding: '34px 48px', fontSize: 58, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
          Same question, but <Tex tex="2\le n\le 50" size={60} />. How many <Tex tex="n" size={60} /> have exactly 4 good <Tex tex="x" size={60} />?
        </div>
      )}
      <Countdown scene={scene} seconds={seconds} x={1560} y={540} tick={TICK} />
    </>
  );
};

// ---------- Scene: explore ----------

const TROWS = [
  { n: 6, y: 205, good: [0, 1, 3, 4], at: [0, 0, 3, 4], primes: '2\\cdot3', np: 2 },
  { n: 8, y: 385, good: [0, 1], at: [0, 0], primes: '2^3', np: 1 },
  { n: 12, y: 525, good: [0, 1, 4, 9], at: [0, 0, 6, 6], primes: '2^2\\cdot3', np: 2 },
];

const Explore: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // when each row's chips appear: [row n=6 → line 3, n=8 → line 5, n=12 → line 6]
  const rowStart = [L(3, 0.0), L(5, 0.0), L(6, 0.0)];
  const chipStart = [[L(3, 0.05), L(3, 0.1), L(3, 0.55), L(4, 0.25)], [L(5, 0.3), L(5, 0.35)], [L(6, 0.1), L(6, 0.15), L(6, 0.4), L(6, 0.7)]];
  const countStart = [L(4, 0.82), L(5, 0.6), L(6, 0.9)];
  const primesStart = [L(7, 0.15), L(7, 0.55), L(7, 0.35)];
  return (
    <>
      {/* left: x² − x = x(x − 1) */}
      <Eq x={90} y={155} start={4} size={68} tex="x^2-x" />
      <Eq x={340} y={155} start={L(1, 0.25)} size={68} tex="=\;x(x-1)" />
      <Box x={90} y={300} w={190} h={120} start={L(1, 0.5)} border={G4}><Tex tex="x" size={72} /></Box>
      <Tag x={288} y={318} start={L(1, 0.6)} size={64} color={C.muted}>×</Tag>
      <Box x={360} y={300} w={290} h={120} start={L(1, 0.65)} border={G3}><Tex tex="x-1" size={72} /></Box>
      <div style={{ position: 'absolute', left: 90, top: 440, width: 560, height: 0, borderTop: `6px solid ${C.muted}`, opacity: ease(f, L(1, 0.75), 10) }} />
      <Tag x={370} y={455} start={L(1, 0.75)} size={50} color={C.muted} center w={560}>neighbors</Tag>
      <Eq x={90} y={560} start={L(2, 0.25)} size={56} tex="0\cdot(-1)=0" />
      <Eq x={90} y={640} start={L(2, 0.5)} size={56} tex="1\cdot0=0" />
      <Tag x={90} y={730} start={L(2, 0.7)} size={46} color={GOOD}>0 and 1: always good</Tag>

      {/* right: the table */}
      <div style={{ position: 'absolute', left: 850, top: 120, width: 1030, height: 660, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, L(0, 0.3), 12) }} />
      <Tag x={880} y={140} start={L(0, 0.3)} size={40} color={C.muted}>n</Tag>
      <Tag x={1010} y={140} start={L(0, 0.35)} size={40} color={C.muted}>good x</Tag>
      <Tag x={1500} y={140} start={L(0, 0.4)} size={40} color={C.muted}>count</Tag>
      <Tag x={1670} y={140} start={L(0, 0.45)} size={40} color={C.muted}>primes</Tag>
      {TROWS.map((r, k) => (
        <div key={r.n}>
          <Tag x={885} y={r.y + 4} start={rowStart[k]} size={60}>{r.n}</Tag>
          {r.good.map((g, i) => (
            <NumChip key={g} x={1010 + i * 92} y={r.y} w={80} h={80} n={g} size={46} start={chipStart[k][i]} lit={chipStart[k][i] + 4} />
          ))}
          <Tag x={1530} y={r.y + 2} start={countStart[k]} size={64} color={r.good.length === 4 ? GOOD : C.red}>{r.good.length}</Tag>
          <Eq x={1670} y={r.y + 2} start={primesStart[k]} size={52} tex={r.primes} />
          <Tag x={1670} y={r.y + 82} start={primesStart[k] + 6} size={36} color={r.np === 2 ? GOOD : C.red}>{r.np === 2 ? '2 primes' : '1 prime'}</Tag>
        </div>
      ))}
      {/* checks */}
      <Eq x={1010} y={r0(0) + 92} start={L(3, 0.6)} size={50} color={C.muted} tex="3\cdot2=6" />
      <Eq x={1300} y={r0(0) + 92} start={L(4, 0.35)} size={50} color={C.muted} tex="4\cdot3=12" />
      <Eq x={1010} y={r0(2) + 92} start={L(6, 0.45)} size={46} color={C.muted} tex="4\cdot3=12" />
      <Eq x={1010} y={r0(2) + 146} start={L(6, 0.75)} size={46} color={C.muted} tex="9\cdot8=72=6\cdot12" />
      {/* circles round the 2-prime rows */}
      {[0, 2].map((k) => {
        const p = ease(f, L(7, 0.75), 12);
        return p <= 0 ? null : <div key={k} style={{ position: 'absolute', left: 870, top: TROWS[k].y - 12, width: 990, height: k === 0 ? 168 : 222, borderRadius: 26, border: `6px solid ${GOOD}`, boxSizing: 'border-box', opacity: p }} />;
      })}
    </>
  );
};
const r0 = (k: number) => TROWS[k].y;

// ---------- Scene: why-blocks ----------

const BX = [380, 1020]; // box left edges
const SLOT = [640, 1280]; // slot centres (x)

const WhyBlocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const out5 = L(5, 0);
  const cell = (r: number, c: number) => ({ x: 480 + c * 300, y: 270 + r * 190 });
  const entries: { r: number; c: number; v: string; at: number }[] = [
    { r: 0, c: 1, v: 'x = 4', at: L(6, 0.5) },
    { r: 1, c: 0, v: 'x = 9', at: L(7, 0.5) },
    { r: 0, c: 0, v: 'x = 0', at: L(8, 0.2) },
    { r: 1, c: 1, v: 'x = 1', at: L(8, 0.55) },
  ];
  const active = [L(6, 0.45), L(7, 0.45)];
  return (
    <>
      <Fade out={out5}>
        {BX.map((bx, i) => (
          <Box key={i} x={bx} y={150} w={520} h={270} start={L(0, 0.1 + i * 0.1)} border={i === 0 ? G4 : G3} bg={C.card}>
            <div style={{ position: 'absolute', top: 14, width: '100%', textAlign: 'center' }}>{i === 0 ? <Tex tex="x" size={72} /> : <Tex tex="x-1" size={72} />}</div>
          </Box>
        ))}
        <Tag x={930} y={230} start={L(0, 0.2)} size={80} color={C.muted} center w={90}>×</Tag>
        <Eq center y={440} start={L(0, 0.6)} size={64} tex="\gcd(x,\,x-1)=1" out={L(2, 0)} />
        <Eq center y={545} start={L(1, 0.4)} size={54} tex="d\mid x\ \text{and}\ d\mid x-1\ \Rightarrow\ d\mid x-(x-1)=1" out={L(2, 0)} />

        {/* line 2: 12 = 4 · 3 */}
        <Eq center y={560} start={L(2, 0.05)} size={110} tex="12" out={L(2, 0.45)} />
        <Blk v="4" col={G4} cx={800} cy={600} start={L(2, 0.5)} from={[880, 600]} m0={L(2, 0.5)} m1={L(2, 0.5) + 14} out={L(3, 0.55)} />
        <Blk v="3" col={G3} cx={1120} cy={600} start={L(2, 0.5)} from={[1040, 600]} m0={L(2, 0.5)} m1={L(2, 0.5) + 14} out={L(4, 0.4)} />
        <Eq center y={700} start={L(2, 0.6)} size={74} tex={`12=${tc(G4, '4')}\\cdot${tc(G3, '3')}`} />

        {/* line 3: the 4-block picks the left box */}
        {[0, 1].map((i) => {
          const st = L(3, 0.1);
          const o = fadeUp(f, st, 8).opacity as number;
          const gone = 1 - ease(f, L(3, 0.5), 8);
          if (o * gone <= 0) return null;
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: SLOT[i] - 40, top: 295, width: 80, height: 90, borderRadius: 16, boxSizing: 'border-box', background: C.violetSoft, border: `5px solid ${G4}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: o * gone }}>2</div>
              <Mk kind="no" x={SLOT[i] + 36} y={298} start={L(3, 0.2)} size={56} />
            </div>
          );
        })}
        <Blk v="4" col={G4} cx={SLOT[0]} cy={340} start={L(3, 0.55)} from={[800, 600]} m0={L(3, 0.55)} m1={L(3, 0.55) + 22} />
        {/* line 4: the 3-block picks the right box */}
        {[0, 1].map((i) => {
          const st = L(4, 0.05);
          const o = fadeUp(f, st, 8).opacity as number;
          const gone = 1 - ease(f, L(4, 0.35), 8);
          if (o * gone <= 0) return null;
          const cx = i === 0 ? 470 : 1130;
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: cx - 40, top: 295, width: 80, height: 90, borderRadius: 16, boxSizing: 'border-box', background: C.violetSoft, border: `5px solid ${G3}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: o * gone }}>3</div>
              <Mk kind="no" x={cx + 36} y={298} start={L(4, 0.12)} size={56} />
            </div>
          );
        })}
        <Blk v="3" col={G3} cx={SLOT[1]} cy={340} start={L(4, 0.4)} from={[1120, 600]} m0={L(4, 0.4)} m1={L(4, 0.4) + 22} />
        <Eq center y={450} start={L(4, 0.6)} size={56} color={C.muted} tex="\text{each block: }x\ \leftrightarrow\ x-1" />
      </Fade>

      {/* line 5+: the 2 × 2 table */}
      {[0, 1].map((c) => (
        <Tag key={c} x={cell(0, c).x + 140} y={185} start={L(5, 0.15 + c * 0.05)} size={44} color={G3} center w={280}>3 in {c === 0 ? 'x' : 'x − 1'}</Tag>
      ))}
      {[0, 1].map((r) => (
        <Tag key={r} x={300} y={cell(r, 0).y + 60} start={L(5, 0.1 + r * 0.05)} size={44} color={G4} center w={360}>4 in {r === 0 ? 'x' : 'x − 1'}</Tag>
      ))}
      {[0, 1].flatMap((r) => [0, 1].map((c) => {
        const e = entries.find((q) => q.r === r && q.c === c)!;
        const act = r === 0 && c === 1 ? active[0] : r === 1 && c === 0 ? active[1] : e.at;
        const on = ease(f, act, 8);
        return (
          <div key={`${r}${c}`}>
            <Box x={cell(r, c).x} y={cell(r, c).y} w={280} h={170} start={L(5, 0.2 + (r * 2 + c) * 0.08)} border={on > 0.5 ? GOOD : C.line}>
              {f >= e.at ? <span style={{ fontSize: 64, fontWeight: 900, color: GOOD }}>{e.v}</span> : <span style={{ fontSize: 64, fontWeight: 900, color: C.line }}>?</span>}
            </Box>
          </div>
        );
      }))}
      <Eq x={1230} y={185} start={L(5, 0.55)} size={74} color={GOOD} tex="2\times2=4" />
      <Eq x={1230} y={310} start={L(6, 0.55)} size={50} tex={`x=4=${tc(G4, '4')}\\cdot1`} />
      <Eq x={1230} y={385} start={L(6, 0.7)} size={50} tex={`x-1=3=${tc(G3, '3')}\\cdot1`} />
      <Eq x={1230} y={485} start={L(7, 0.55)} size={50} tex={`x=9=${tc(G3, '3')}\\cdot3`} />
      <Eq x={1230} y={560} start={L(7, 0.7)} size={50} tex={`x-1=8=${tc(G4, '4')}\\cdot2`} />
      <Tag x={1230} y={650} start={L(8, 0.7)} size={40} color={C.muted}>same as the n = 12 row:</Tag>
      {[0, 1, 4, 9].map((g, i) => (
        <NumChip key={g} x={1230 + i * 100} y={708} w={86} h={80} n={g} size={46} start={L(8, 0.75) + i * 3} lit={L(8, 0.75) + i * 3} />
      ))}
    </>
  );
};

// ---------- Scene: why-grid ----------

const GRID = [[0, 9, 6, 3], [4, 1, 10, 7], [8, 5, 2, 11]];
const GX0 = 470;
const GY0 = 280;
const gpos = (r: number, c: number) => ({ x: GX0 + c * 200, y: GY0 + r * 150 });

const WhyGrid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hi = [0, 1, 4, 9];
  const hiAt = L(0, 0.82);
  const order = range(12);
  const dropAt = (n: number) => L(0, 0.12 + 0.055 * order.indexOf(n));
  // ghost "12" bounces on cell (row 0, col 0)
  const g0 = L(1, 0.05);
  const u = Math.min(1, Math.max(0, (f - g0) / 70));
  const gy = gpos(0, 0).y - 84 - 100 * Math.abs(Math.sin(u * Math.PI * 3)) * (1 - 0.3 * u);
  return (
    <>
      <Fade out={L(4, 0)}>
        <Tag x={GX0 + 400} y={140} start={0} size={40} color={G4} center w={800}>remainder after ÷ 4</Tag>
        <Tag x={200} y={340} start={0} size={38} color={G3} center w={300}>remainder after ÷ 3</Tag>
        {range(4).map((c) => <Tag key={c} x={gpos(0, c).x + 95} y={196} start={2} size={52} color={G4} center w={100}>{c}</Tag>)}
        {range(3).map((r) => <Tag key={r} x={410} y={gpos(r, 0).y + 40} start={2} size={52} color={G3} center w={100}>{r}</Tag>)}
        {range(3).flatMap((r) => range(4).map((c) => {
          const n = GRID[r][c];
          const p = ease(f, dropAt(n), 10);
          const h = hi.includes(n) ? ease(f, hiAt, 10) : 0;
          return (
            <div key={n}>
              <div style={{ position: 'absolute', left: gpos(r, c).x, top: gpos(r, c).y, width: 190, height: 140, borderRadius: 20, boxSizing: 'border-box', border: `4px solid ${h > 0.5 ? GOOD : C.line}`, background: h > 0.5 ? 'rgba(33,196,93,0.15)' : 'rgba(255,255,255,0.6)' }} />
              <div style={{ position: 'absolute', left: gpos(r, c).x, top: gpos(r, c).y + (1 - p) * -60, width: 190, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, color: h > 0.5 ? GOOD : C.ink, opacity: p }}>{n}</div>
            </div>
          );
        }))}
        {/* line 1: the ghost */}
        {f >= g0 && (
          <>
            <div style={{ position: 'absolute', left: gpos(0, 0).x + 45, top: gy, width: 100, height: 70, borderRadius: 16, background: 'rgba(239,67,67,0.2)', border: `4px dashed ${C.red}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, color: C.red, opacity: fadeTo(f, L(2, 0), 0, 8) }}>12</div>
            {f < L(2, 0) && <Mk kind="no" x={gpos(0, 0).x + 175} y={gpos(0, 0).y + 20} start={g0 + 62} size={54} />}
          </>
        )}
        <Tag x={1340} y={200} start={L(1, 0.3)} size={44} color={C.red} w={540} out={L(2, 0)}>Same cell: they differ by a multiple of 12</Tag>
        <Tag x={1340} y={400} start={L(1, 0.65)} size={44} color={C.ink} w={540} out={L(2, 0)}>But 0 … 11 are less than 12 apart!</Tag>
        {/* line 2: the ladder */}
        {[['1 prime', '2'], ['2 primes', '4'], ['3 primes', '8']].map(([a, b], i) => (
          <Tag key={i} x={1340} y={185 + i * 95} start={L(2, 0.35 + i * 0.12)} size={54}>{a} <span style={{ color: C.muted }}>→</span> <span style={{ color: GOOD }}>{b}</span></Tag>
        ))}
        <Eq x={1340} y={520} start={L(2, 0.8)} size={50} tex="30=2\cdot3\cdot5\to8" />
        <Eq x={1340} y={620} start={L(3, 0.25)} size={52} tex="32=2^5\to2" />
      </Fade>
      {/* line 4: the rule card */}
      {(() => {
        const s = fadeUp(f, L(4, 0.15), 14);
        return (
          <div style={{ position: 'absolute', left: 260, top: 220, width: 1400, padding: '40px 0', borderRadius: 40, background: C.card, boxShadow: '0 10px 40px rgba(30,40,80,0.1)', border: `6px solid ${GOOD}`, textAlign: 'center', ...s }}>
            <div style={{ fontSize: 100, fontWeight: 900, color: GOOD }}>4 good x</div>
            <div style={{ fontSize: 90, fontWeight: 900, color: C.muted, lineHeight: 1.1 }}>⇔</div>
            <div style={{ fontSize: 86, fontWeight: 900 }}>exactly <span style={{ color: G3 }}>2</span> different primes</div>
          </div>
        );
      })()}
    </>
  );
};

// ---------- Scene: sol1-count ----------

type PairCell = { line: number; t: number; row: number; col: 0 | 1; full?: boolean; label: string; nums: string; cnt: string };
const PAIRS: PairCell[] = [
  { line: 1, t: 0.45, row: 0, col: 0, full: true, label: '2 & 3', nums: '6, 12, 18, 24, 36, 48, 54, 72, 96', cnt: '9' },
  { line: 2, t: 0.2, row: 1, col: 0, label: '2 & 5', nums: '10, 20, 40, 50, 80, 100', cnt: '6' },
  { line: 2, t: 0.5, row: 1, col: 1, label: '2 & 7', nums: '14, 28, 56, 98', cnt: '4' },
  { line: 2, t: 0.8, row: 2, col: 0, label: '2 & 11', nums: '22, 44, 88', cnt: '3' },
  { line: 3, t: 0.15, row: 3, col: 0, label: '2 & 13', nums: '26, 52', cnt: '2' },
  { line: 3, t: 0.3, row: 3, col: 1, label: '2 & 17', nums: '34, 68', cnt: '2' },
  { line: 3, t: 0.45, row: 4, col: 0, label: '2 & 19', nums: '38, 76', cnt: '2' },
  { line: 3, t: 0.6, row: 4, col: 1, label: '2 & 23', nums: '46, 92', cnt: '2' },
  { line: 3, t: 0.75, row: 5, col: 0, full: true, label: '2 & 29–47', nums: '58, 62, 74, 82, 86, 94', cnt: '6 × 1' },
  { line: 4, t: 0.3, row: 6, col: 0, label: '3 & 5', nums: '15, 45, 75', cnt: '3' },
  { line: 4, t: 0.45, row: 6, col: 1, label: '3 & 7', nums: '21, 63', cnt: '2' },
  { line: 4, t: 0.6, row: 7, col: 0, label: '3 & 11', nums: '33, 99', cnt: '2' },
  { line: 4, t: 0.75, row: 8, col: 0, full: true, label: '3 & 13–31', nums: '39, 51, 57, 69, 87, 93', cnt: '6' },
  { line: 5, t: 0.2, row: 9, col: 0, full: true, label: '5 & 7–19', nums: '35, 55, 65, 85, 95', cnt: '5' },
  { line: 5, t: 0.65, row: 7, col: 1, label: '7 & 11–13', nums: '77, 91', cnt: '2' },
];

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowY = (r: number) => 240 + r * 60;
  const totals: [number, string, string][] = [
    [L(1, 0.8), '', '9'],
    [L(2, 0.9), '', '9 + 6 + 4 + 3 = 22'],
    [L(3, 0.9), '', '22 + 4\\cdot2 + 6\\cdot1 = 36'],
    [L(4, 0.9), '3 + 2 + 2 + 6 = 13', '36 + 13 = 49'],
  ];
  const cur = [...totals].reverse().find((t) => f >= t[0]);
  const fadeAll = ease(f, L(6, 0), 12);
  return (
    <>
      <Fade out={L(6, 0)} to={0.12}>
        {PAIRS.map((p, i) => {
          const s = fadeUp(f, L(p.line, p.t), 10);
          const x = p.col === 0 ? 70 : 990;
          const w = p.full ? 1780 : 830;
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: rowY(p.row), width: w, display: 'flex', alignItems: 'baseline', gap: p.full ? 18 : 10, whiteSpace: 'nowrap', opacity: s.opacity, transform: s.transform }}>
              <div style={{ width: p.full ? 270 : 240, flexShrink: 0, fontSize: 48, fontWeight: 900, color: G3 }}>{p.label}</div>
              <div style={{ flex: 1, fontSize: 48, fontWeight: 700, color: C.muted }}>{p.nums}</div>
              <div style={{ fontSize: 48, fontWeight: 900, color: GOOD, minWidth: p.full ? 100 : 70 }}>→ {p.cnt}</div>
            </div>
          );
        })}
        {cur && (
          <div key={cur[0]} style={{ position: 'absolute', right: 50, top: 108, textAlign: 'right' }}>
            {cur[1] && <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, cur[0], 10) }}><Tex tex={cur[1]} size={48} color={C.muted} /></div>}
            <div style={{ display: 'inline-block', background: C.card, borderRadius: 18, padding: '2px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, cur[0], 10) }}>
              <span style={{ fontSize: 34, fontWeight: 800, color: C.muted, marginRight: 14 }}>total</span>
              <Tex tex={cur[2]} size={50} />
            </div>
          </div>
        )}
      </Fade>
      {fadeAll > 0 && (
        <>
          <div style={{ position: 'absolute', left: 240, top: 250, width: 1440, height: 190, background: C.card, borderRadius: 36, boxShadow: '0 10px 40px rgba(30,40,80,0.1)', opacity: fadeUp(f, L(6, 0.05)).opacity }} />
          <div style={{ position: 'absolute', left: 240, top: 270, width: 1440, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
            <div style={fadeUp(f, L(6, 0.1))}><Tex tex={`${tc(G3, '36')}+${tc(G3, '13')}+${tc(G3, '5')}+${tc(G3, '2')}`} size={110} /></div>
            <div style={fadeUp(f, L(6, 0.5))}><Tex tex={`=${tc(GOOD, '56')}`} size={110} /></div>
          </div>
          <ChoiceRowD x={240} y={540} start={L(6, 0.75)} hi={L(6, 0.85)} />
          <Answer x={1650} y={630} value="D" start={L(6, 1)} chime={CHIME} />
        </>
      )}
    </>
  );
};

/** The choice row with D highlighted from `hi`. */
const ChoiceRowD: React.FC<{ x: number; y: number; start: number; hi: number }> = ({ x, y, start, hi }) => {
  const f = useCurrentFrame();
  const p = ease(f, hi, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start) }}>
      {CHOICES.map((c, i) => {
        const d = i === 3;
        return (
          <div key={c} style={{ background: d && p > 0.3 ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${d && p > 0.3 ? GOOD : 'transparent'}`, borderRadius: 18, padding: '10px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Scene: sol2-leftovers ----------

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const BXL = 160;
  const BW = 1600;
  const w1 = (35 / 99) * BW;
  const w3 = (8 / 99) * BW;
  const w2 = BW - w1 - w3;
  const bar = ease(f, L(1, 0.2), 16);
  const seg = (x: number, w: number, bg: string, col: string, label: React.ReactNode, on: number) => (
    <div style={{ position: 'absolute', left: x, top: 200, width: w, height: 110, boxSizing: 'border-box', background: bg, border: `5px solid ${col}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', opacity: on }}>{label}</div>
  );
  const show56 = f >= L(4, 0.45);
  return (
    <>
      <Tag x={BXL + BW / 2} y={125} start={L(1, 0.25)} size={46} color={C.muted} center w={900}>2 … 100: 99 numbers</Tag>
      {seg(BXL, BW, C.card, C.line, '', bar)}
      {seg(BXL, w1, C.violetSoft, G3, <>1 prime: 35</>, ease(f, L(2, 0.7), 10))}
      {seg(BXL + w1, w3, 'rgba(245,159,10,0.2)', C.amber, <>8</>, ease(f, L(3, 0.7), 10))}
      {seg(BXL + w1 + w3, w2, show56 ? C.primarySoft : '#eef0f6', show56 ? G4 : C.line, show56 ? <>2 primes: 56</> : <span style={{ color: C.muted }}>?</span>, ease(f, L(1, 0.5), 10))}
      <Tag x={BXL + w1 + w3 / 2} y={322} start={L(3, 0.7)} size={36} color={C.amber} center w={200}>3 primes</Tag>

      <Box x={BXL} y={365} w={BW} h={165} start={L(2, 0.1)} border={G3} bg={C.card} radius={24}>
        <div style={{ whiteSpace: 'normal', textAlign: 'left', fontSize: 48, fontWeight: 800, lineHeight: 1.4, padding: '0 36px', width: '100%' }}>
          <div><span style={{ color: G3 }}>primes:</span> 2, 3, 5, 7, … , 97 <span style={{ color: GOOD }}>→ 25</span></div>
          <div><span style={{ color: G3 }}>powers:</span> 4, 8, 16, 32, 64, 9, 27, 81, 25, 49 <span style={{ color: GOOD }}>→ 10</span></div>
        </div>
      </Box>
      <Box x={BXL} y={545} w={BW} h={165} start={L(3, 0.1)} border={C.amber} bg={C.card} radius={24}>
        <div style={{ whiteSpace: 'normal', textAlign: 'left', fontSize: 48, fontWeight: 800, lineHeight: 1.4, padding: '0 36px', width: '100%' }}>
          <div><span style={{ color: C.amber }}>3 primes:</span> 30, 42, 60, 66, 70, 78, 84, 90 <span style={{ color: GOOD }}>→ 8</span></div>
          <div><span style={{ color: C.red }}>4 primes:</span> 2·3·5·7 = 210 {'>'} 100</div>
        </div>
      </Box>
      <Eq x={BXL} y={728} start={L(4, 0.1)} size={64} tex={`99-35-8${f >= L(4, 0.45) ? `=${tc(GOOD, '56')}` : ''}`} />
      <Check x={BXL + 640} y={741} start={L(4, 0.7)} />
      <Tag x={1090} y={723} start={L(5, 0.15)} size={42} color={C.violet} w={770}>Pick this when the leftover groups are small.</Tag>
    </>
  );
};

const Check: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, fontSize: 40, fontWeight: 800, color: GOOD, ...s }}>
      <Mk kind="ok" x={27} y={27} start={start} size={54} />
      <span style={{ marginLeft: 66 }}>matches</span>
    </div>
  );
};

// ---------- Scene: traps ----------

const TRAP_CARDS = [
  { ch: 'A', val: '30', x: 40, y: 105, line: 0, a: <>only <Tex tex="p\cdot q" size={48} />: 30 numbers</>, b: <><Tex tex="12=2^2\cdot3" size={48} />: good x <span style={{ color: GOOD }}>0, 1, 4, 9</span></> },
  { ch: 'B', val: '32', x: 960, y: 105, line: 2, a: <>4 divisors: 30 + <Tex tex="\{8,\,27\}" size={48} /> = 32</>, b: <>1 prime each (<Tex tex="2^3,\,3^3" size={48} />): <span style={{ color: GOOD }}>2 good x</span></> },
  { ch: 'C', val: '34', x: 40, y: 455, line: 4, a: <>30 + <Tex tex="\{4,\,9,\,25,\,49\}" size={48} /> = 34</>, b: <><Tex tex="9=3\cdot3" size={48} />: 1 prime, <span style={{ color: GOOD }}>2 good x</span></> },
  { ch: 'E', val: '64', x: 960, y: 455, line: 6, a: <>at least 2 primes: 56 + 8 = 64</>, b: <><Tex tex="30=2\cdot3\cdot5" size={48} />: <span style={{ color: GOOD }}>8 good x</span></> },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {TRAP_CARDS.map((c) => {
        const s = fadeUp(f, at(scene, c.line, 0.05), 12);
        return (
          <div key={c.ch} style={{ position: 'absolute', left: c.x, top: c.y, width: 920, height: 330, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 30, padding: '16px 32px', boxShadow: '0 8px 26px rgba(239,67,67,0.12)', opacity: s.opacity, transform: s.transform }}>
            <div style={{ fontSize: 66, fontWeight: 900, color: C.red }}><span style={{ fontSize: 40 }}>Choice </span>{c.ch} · {c.val}</div>
            <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.3, marginTop: 6, ...fadeUp(f, at(scene, c.line, 0.3), 10) }}>{c.a}</div>
            <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.3, marginTop: 10, ...fadeUp(f, at(scene, c.line + 1, 0.2), 10) }}>{c.b}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- Scene: variant + variant-solve ----------

const Variant: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 200, width: 1150, background: C.card, borderRadius: 32, padding: '34px 48px', fontSize: 58, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
      Same question, but <Tex tex="2\le n\le 50" size={60} />. How many <Tex tex="n" size={60} /> have exactly 4 good <Tex tex="x" size={60} />?
    </div>
  );
};

const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tag x={150} y={150} start={L(0, 0.1)} size={54} color={C.muted}>2 … 50: 49 numbers</Tag>
      <Box x={150} y={250} w={1620} h={200} start={L(0, 0.3)} border={G3} radius={24}>
        <div style={{ whiteSpace: 'normal', textAlign: 'left', fontSize: 48, fontWeight: 800, lineHeight: 1.4, padding: '0 36px', width: '100%' }}>
          <div><span style={{ color: G3 }}>primes:</span> 2, 3, 5, … , 47 <span style={{ color: GOOD }}>→ 15</span></div>
          <div><span style={{ color: G3 }}>powers:</span> 4, 8, 16, 32, 9, 27, 25, 49 <span style={{ color: GOOD }}>→ 8</span></div>
        </div>
      </Box>
      <Eq x={150} y={455} start={L(0, 0.75)} size={58} tex={`1\\text{ prime: }15+8=${tc(GOOD, '23')}`} />
      <Box x={150} y={560} w={1100} h={100} start={L(1, 0.1)} border={C.amber} radius={24}>
        <div style={{ fontSize: 48, fontWeight: 800 }}><span style={{ color: C.amber }}>3 primes:</span> 30, 42 <span style={{ color: GOOD }}>→ 2</span></div>
      </Box>
      <div style={{ position: 'absolute', left: 150, top: 690, display: 'flex', alignItems: 'center' }}>
        <div style={fadeUp(f, L(1, 0.55))}><Tex tex="49-23-2" size={70} /></div>
        <div style={fadeUp(f, L(1, 0.9))}><Tex tex={`\\;=${tc(GOOD, '24')}`} size={70} /></div>
      </div>
      <Answer x={1560} y={640} value="24" start={L(1, 1)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const keyOut = L(1, 0);
  const s = fadeUp(f, L(0, 0.55));
  const lad = [['1 prime', '2'], ['2 primes', '4'], ['3 primes', '8']];
  return (
    <>
      {BX.map((bx, i) => (
        <Box key={i} x={bx - 100} y={150} w={520} h={270} start={2 + i * 4} border={i === 0 ? G4 : G3}>
          <div style={{ position: 'absolute', top: 14, width: '100%', textAlign: 'center' }}>{i === 0 ? <Tex tex="x" size={72} /> : <Tex tex="x-1" size={72} />}</div>
        </Box>
      ))}
      <Blk v="4" col={G4} cx={SLOT[0] - 100} cy={340} start={2} from={[860, 560]} m0={L(0, 0.2)} m1={L(0, 0.2) + 24} />
      <Blk v="3" col={G3} cx={SLOT[1] - 100} cy={340} start={2} from={[1060, 560]} m0={L(0, 0.35)} m1={L(0, 0.35) + 24} />
      <div style={{ position: 'absolute', left: 210, top: 500, width: 1500, background: C.card, borderRadius: 32, padding: '26px 40px', textAlign: 'center', fontSize: 58, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: (s.opacity as number) * fadeTo(f, keyOut, 0, 10), transform: s.transform }}>
        Neighbors share no factor <span style={{ color: C.muted }}>→</span> each prime block picks a side
      </div>
      {lad.map(([a, b], i) => {
        const st = fadeUp(f, L(1, 0.1 + i * 0.2));
        return (
          <div key={i} style={{ position: 'absolute', left: 130 + i * 580, top: 520, width: 540, boxSizing: 'border-box', background: C.card, border: `5px solid ${GOOD}`, borderRadius: 28, padding: '22px 10px', textAlign: 'center', fontSize: 56, fontWeight: 900, boxShadow: '0 8px 26px rgba(30,40,80,0.08)', ...st }}>
            {a} <span style={{ color: C.muted }}>→</span> <span style={{ color: GOOD }}>{b}</span>
          </div>
        );
      })}
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseScene(true, 5),
  explore: Explore,
  'why-blocks': WhyBlocks,
  'why-grid': WhyGrid,
  'sol1-count': Sol1Count,
  'sol2-leftovers': Sol2,
  traps: Traps,
  variant: Variant,
  try2: PauseScene(false, 5),
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// ---------- YouTube thumbnail (`2026-12-15-neighbors-pick-a-side-thumb`): the intro's two strips, no 56, no choices ----------

const ThumbStrip: React.FC<{ n: number; goods: number[]; y: number; badge: string; badgeCol: string }> = ({ n, goods, y, badge, badgeCol }) => (
  <>
    <div style={{ position: 'absolute', left: 24, top: y, fontSize: 60, fontWeight: 900 }}>n = {n}</div>
    <div style={{ position: 'absolute', right: 24, top: y - 14, width: 96, height: 96, borderRadius: '50%', background: badgeCol, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900 }}>{badge}</div>
    {range(n).map((i) => (
      <NumChip key={i} x={24 + (i % 11) * 58} y={y + 86 + Math.floor(i / 11) * 58} w={54} h={54} n={i} size={30} start={-100} lit={goods.includes(i) ? -100 : undefined} />
    ))}
  </>
);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">30 <span style={{ color: C.red }}>Beats</span></span>, <span key="b">32?</span>]}>
    <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)' }}>
      <ThumbStrip n={30} goods={GOOD30} y={26} badge="8" badgeCol={GOOD} />
      <ThumbStrip n={32} goods={GOOD32} y={338} badge="2" badgeCol={C.red} />
    </div>
  </ThumbFrame>
);
