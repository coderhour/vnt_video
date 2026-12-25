import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Card, CHIME, Choices5, Chip, col, NEVER, QCard, Strike, Svg, T2, T5, TexAt, TICK, win } from './parts';

const L = at;
const t2 = col(T2, '2');
const t5 = col(T5, '5');
const X = (a: number, b: number) => `${a}\\times${b}`;
void X;

/** Number line 0..1 at y=560: x = 260 + 1400 v. */
const nx = (v: number) => 260 + 1400 * v;
export const NumLine: React.FC<{ y?: number; dots?: { v: number; color?: string; start: number }[] }> = ({ y = 560, dots = [] }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <line x1={nx(0)} y1={y} x2={nx(1)} y2={y} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      {[0, 1].map((v) => (
        <g key={v}>
          <line x1={nx(v)} y1={y - 22} x2={nx(v)} y2={y + 22} stroke={C.ink} strokeWidth={8} />
          <text x={nx(v)} y={y + 85} textAnchor="middle" fontSize={56} fontWeight={800} fill={C.ink}>{v}</text>
        </g>
      ))}
      {dots.map((d, i) => (
        <circle key={i} cx={nx(d.v)} cy={y} r={20 * ease(f, d.start, 10)} fill={d.color ?? C.violet} />
      ))}
    </Svg>
  );
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const xs = [760, 960, 1160];
  return (
    <>
      <NumLine dots={[{ v: 0.5, start: 0 }]} />
      <TexAt x={960} y={600} start={0} tex="\dfrac12" size={80} />
      <div style={{ position: 'absolute', left: 60, top: 100, width: 500, textAlign: 'center', fontSize: 130, fontWeight: 900, color: C.red, ...fadeUp(f, 4) }}>82?</div>
      <Svg>
        <g opacity={ease(f, 40, 10)} stroke={C.red} strokeWidth={14} strokeLinecap="round">
          <line x1={190} y1={110} x2={430} y2={270} />
          <line x1={430} y1={110} x2={190} y2={270} />
        </g>
        {xs.map((x, i) => (
          <line key={i} x1={x} y1={325} x2={960} y2={535} stroke={C.violet} strokeWidth={5} strokeDasharray="10 10" opacity={ease(f, l1 + 10 + i * 8, 10) * 0.7} />
        ))}
      </Svg>
      {['\\dfrac24', '\\dfrac36', '\\dfrac{5}{10}'].map((t, i) => (
        <TexAt key={i} x={xs[i]} y={130} w={300} start={l1 + 10 + i * 8} tex={t} size={72} />
      ))}
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1720} sweeps={[L(scene, 1, 0.55), L(scene, 2, 0.1), L(scene, 3, 0.1)]} />
    <Choices5 x={260} y={520} show={() => 0} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={500} y={135} w={800} start={L(scene, 0, 0.12)} tex="\dfrac38=0.375" size={84} />
    <Chip x={400} y={375} color={C.green} start={L(scene, 0, 0.3)} solid size={52}>stops</Chip>
    <TexAt x={1400} y={135} w={800} start={L(scene, 0, 0.6)} tex="\dfrac13=0.\overline{3}" size={84} />
    <Chip x={1250} y={375} color={C.red} start={L(scene, 0, 0.8)} solid size={52}>goes on forever</Chip>
    <TexAt x={960} y={465} w={1200} start={L(scene, 1, 0.1)} tex="\dfrac12=\dfrac24" size={96} />
    <Chip x={640} y={745} color={C.primary} start={L(scene, 1, 0.45)} solid size={56}>2 fractions, 1 number</Chip>
  </>
);

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={120} w={1250} size={44} />
    <Choices5 x={100} y={500} size={52} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-rule
export const Sol1Rule: SceneComponent = ({ scene }) => {
  const a = L(scene, 2, 0);
  return (
    <>
      <TexAt x={160} y={125} w={1600} align="left" start={L(scene, 0, 0.2)} end={a} size={64} tex={'\\text{stops}=\\dfrac{\\text{whole number}}{10,\\ 100,\\ 1000,\\ \\ldots}'} />
      <TexAt x={260} y={290} w={1400} align="left" start={L(scene, 1, 0.1)} end={a} size={60} tex={`10=${t2}\\times${t5}`} />
      <TexAt x={260} y={390} w={1400} align="left" start={L(scene, 1, 0.35)} end={a} size={60} tex={`100=${t2}\\times${t2}\\times${t5}\\times${t5}`} />
      <TexAt x={260} y={490} w={1600} align="left" start={L(scene, 1, 0.6)} end={a} size={60} tex={`1000=${t2}\\times${t2}\\times${t2}\\times${t5}\\times${t5}\\times${t5}`} />
      <TexAt x={560} y={140} w={900} start={a + 10} end={L(scene, 3, 0)} size={84} tex={`\\dfrac{375}{1000}=\\dfrac{3\\times\\cancel{5\\times5\\times5}}{${t2}\\times${t2}\\times${t2}\\times\\cancel{5\\times5\\times5}}\\to\\dfrac38`} />
      <Chip x={420} y={400} color={C.primary} start={L(scene, 2, 0.55)} end={L(scene, 3, 0)} solid size={50}>simplest bottom: only 2s and 5s</Chip>
      <TexAt x={960} y={170} w={1000} start={L(scene, 3, 0.1)} end={L(scene, 4, 0)} size={96} tex="\dfrac38" />
      <TexAt x={960} y={420} w={1000} start={L(scene, 3, 0.45)} end={L(scene, 4, 0)} size={72} tex={`8=${t2}\\times${t2}\\times${t2}`} />
      <TexAt x={960} y={230} w={1700} start={L(scene, 4, 0.2)} size={80} tex={`\\dfrac{3\\times${t5}\\times${t5}\\times${t5}}{8\\times${t5}\\times${t5}\\times${t5}}=\\dfrac{375}{1000}=0.375`} />
    </>
  );
};

// ============================================================ sol1-once
export const Sol1Once: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const l2 = L(scene, 2, 0);
  const xs = [660, 960, 1260];
  const fade = 1 - 0.8 * ease(f, l1 + 10, 12);
  const glow = ease(f, l1 + 10, 12);
  return (
    <>
      <NumLine y={430} dots={[{ v: 0.5, start: L(scene, 0, 0.1) }]} />
      <Svg>
        {xs.map((x, i) => (
          <line key={i} x1={x} y1={292} x2={960} y2={405} stroke={C.violet} strokeWidth={5} strokeDasharray="10 10" opacity={ease(f, L(scene, 0, 0.25 + i * 0.2), 10) * 0.6 * (i === 1 ? 1 : fade)} />
        ))}
        {glow > 0 && <circle cx={960} cy={430} r={34} fill="none" stroke={C.green} strokeWidth={10} opacity={glow} />}
      </Svg>
      {['\\dfrac24', '\\dfrac12', '\\dfrac36'].map((t, i) => (
        <TexAt key={i} x={xs[i]} y={90} w={300} start={L(scene, 0, 0.25 + i * 0.2)} size={80} tex={t} color={i === 1 ? (glow > 0.5 ? C.green : C.ink) : glow > 0.5 ? '#b8bcc8' : C.ink} />
      ))}
      <Chip x={825} y={510} color={C.green} start={l1 + 10} solid size={46}>simplest form</Chip>
      <TexAt x={760} y={630} w={700} start={l2 + 6} size={72} tex="\dfrac36\to\dfrac12" />
      <TexAt x={1260} y={650} w={700} start={l2 + 14} size={60} tex="6\to2,\ \text{still}\le30" />
    </>
  );
};

// ============================================================ the bottoms table
type Row = { b: number; fac: string; cnt: number };
const LEFT: Row[] = [
  { b: 2, fac: t2, cnt: 1 },
  { b: 4, fac: `${t2}\\times${t2}`, cnt: 2 },
  { b: 8, fac: `${t2}\\times${t2}\\times${t2}`, cnt: 4 },
  { b: 16, fac: `${t2}\\times${t2}\\times${t2}\\times${t2}`, cnt: 8 },
];
const RIGHT: Row[] = [
  { b: 5, fac: t5, cnt: 4 },
  { b: 10, fac: `${t2}\\times${t5}`, cnt: 4 },
  { b: 20, fac: `${t2}\\times${t2}\\times${t5}`, cnt: 8 },
  { b: 25, fac: `${t5}\\times${t5}`, cnt: 20 },
];
/** rowFrames[i] (i = 0..7): when the row appears; cntFrames[i]: when its count appears. */
const Table: React.FC<{ y0: number; rowH: number; size: number; rowFrames: number[]; cntFrames?: number[]; rowEnd?: number }> = ({ y0, rowH, size, rowFrames, cntFrames = [], rowEnd }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[LEFT, RIGHT].flatMap((col2, ci) =>
        col2.map((r, ri) => {
          const i = ci * 4 + ri;
          const o = win(f, rowFrames[i], rowEnd);
          const c = ease(f, cntFrames[i] ?? NEVER, 10);
          const x0 = ci === 0 ? 60 : 990;
          return (
            <div key={i} style={{ position: 'absolute', left: x0, top: y0 + ri * rowH, width: 860, height: rowH - 8, opacity: o, display: 'flex', alignItems: 'center', gap: 22, background: C.card, borderRadius: 20, padding: '0 26px', boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
              <div style={{ width: 90, fontSize: size, fontWeight: 900 }}>{r.b}</div>
              <div style={{ width: 400 }}><Tex tex={`=${r.fac}`} size={size - 4} /></div>
              <div style={{ width: 230, fontSize: size, fontWeight: 900, color: C.green, opacity: c, transform: `scale(${0.8 + 0.2 * c})` }}>{'→ '}{r.cnt} {r.cnt === 1 ? 'top' : 'tops'}</div>
            </div>
          );
        }),
      )}
    </>
  );
};

// ============================================================ sol1-bottoms
export const Sol1Bottoms: SceneComponent = ({ scene }) => {
  const rf = [0.2, 0.4, 0.6, 0.8, 0.12, 0.35, 0.65, 0.18];
  const lineOf = [0, 0, 0, 0, 1, 1, 1, 2];
  const rowFrames = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => L(scene, lineOf[i], rf[i]));
  const rowFramesFixed = [L(scene, 0, 0.1), L(scene, 0, 0.3), L(scene, 0, 0.5), L(scene, 0, 0.7), L(scene, 1, 0.1), L(scene, 1, 0.3), L(scene, 1, 0.55), L(scene, 2, 0.1)];
  void rowFrames;
  return (
    <>
      <Table y0={130} rowH={130} size={60} rowFrames={rowFramesFixed} />
      <Strike x={780} y={690} start={L(scene, 0, 0.85)} size={56}>32</Strike>
      <Strike x={1020} y={690} start={L(scene, 1, 0.85)} size={56}>40</Strike>
      <Strike x={1200} y={690} start={L(scene, 2, 0.5)} size={56}>50</Strike>
      <Strike x={150} y={690} start={L(scene, 3, 0.1)} size={56} color={C.muted}>1</Strike>
      <Chip x={240} y={705} color={C.muted} start={L(scene, 3, 0.2)} size={40}>whole numbers only</Chip>
      <Chip x={1450} y={800 - 120} color={C.primary} start={L(scene, 3, 0.7)} solid size={56}>8 bottoms</Chip>
    </>
  );
};

// ============================================================ chips
const Chips: React.FC<{ nums: number[]; x: number; y: number; cols: number; w?: number; h?: number; gap?: number; start: number; lit: (n: number) => boolean; strike?: (n: number) => boolean; strikeAt?: number; end?: number }> = ({ nums, x, y, cols, w = 84, h = 64, gap = 8, start, lit, strike = () => false, strikeAt = NEVER, end }) => {
  const f = useCurrentFrame();
  return (
    <>
      {nums.map((n, i) => {
        const o = win(f, start + i * 1.5, end);
        const s = strike(n) ? ease(f, strikeAt, 10) : 0;
        const on = lit(n);
        const color = s > 0 ? C.red : on ? C.primary : C.muted;
        return (
          <div key={n} style={{ position: 'absolute', left: x + (i % cols) * (w + gap), top: y + Math.floor(i / cols) * (h + gap), width: w, height: h, opacity: o * (on || s > 0 ? 1 : 0.45), display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14, background: s > 0 ? 'rgba(239,67,67,0.12)' : on ? C.primarySoft : '#fff', border: `4px solid ${color}`, color, fontSize: 46, fontWeight: 900, textDecoration: s > 0 ? 'line-through' : undefined, textDecorationThickness: 5 }}>{n}</div>
        );
      })}
    </>
  );
};
export { Chips };

// ============================================================ sol1-tops
export const Sol1Tops: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const cf = [l(2, 0.15), l(2, 0.35), l(2, 0.55), l(2, 0.75), l(3, 0.5), l(4, 0.85), l(5, 0.8), l(6, 0.9)];
  const rowFrames = [0, 1, 2, 3, 4, 5, 6, 7].map(() => 0);
  const odd = (n: number) => n % 2 === 1;
  return (
    <>
      <Table y0={560} rowH={70} size={52} rowFrames={rowFrames} cntFrames={cf} />
      <TexAt x={960} y={110} w={1400} start={l(0, 0.1)} end={l(1, 0)} size={84} tex={`\\dfrac{6}{16}=\\dfrac{\\textcolor{#ef4343}{2}\\times3}{\\textcolor{#ef4343}{2}\\times8}=\\dfrac38`} />
      <Chip x={620} y={345} color={C.red} start={l(0, 0.55)} end={l(1, 0)} solid size={52}>already counted under 8</Chip>
      <Chips nums={range(16).map((i) => i + 1)} x={290} y={170} cols={16} w={78} h={70} start={l(1, 0.1)} end={l(2, 0)} lit={odd} />
      <Chip x={780} y={300} color={C.primary} start={l(1, 0.6)} end={l(2, 0)} solid size={52}>odd tops: half</Chip>
      <Chips nums={[1, 2, 3, 4]} x={760} y={200} cols={4} start={l(3, 0.1)} end={l(4, 0)} lit={() => true} />
      <Chips nums={range(9).map((i) => i + 1)} x={510} y={200} cols={9} w={92} start={l(4, 0.1)} end={l(5, 0)} lit={(n) => odd(n) && n !== 5} strike={(n) => n === 5} strikeAt={l(4, 0.45)} />
      <Chips nums={range(10).map((i) => 2 * i + 1)} x={430} y={150} cols={10} w={96} start={l(5, 0.1)} end={l(6, 0)} lit={() => true} strike={(n) => n === 5 || n === 15} strikeAt={l(5, 0.45)} />
      <TexAt x={960} y={290} w={1000} start={l(5, 0.6)} end={l(6, 0)} size={60} tex="10-2=8" />
      <Chips nums={range(24).map((i) => i + 1)} x={1180} y={130} cols={5} w={92} h={66} gap={8} start={l(6, 0.1)} lit={() => true} strike={(n) => n % 5 === 0} strikeAt={l(6, 0.5)} />
      <TexAt x={560} y={260} w={800} start={l(6, 0.7)} size={72} tex="24-4=20" />
    </>
  );
};

// ============================================================ sol1-answer
export const Sol1Answer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Table y0={110} rowH={90} size={50} rowFrames={[0, 0, 0, 0, 0, 0, 0, 0]} cntFrames={[0, 0, 0, 0, 0, 0, 0, 0]} />
      <TexAt x={100} y={500} w={800} align="left" start={l(0, 0.35)} size={64} tex="1+2+4+8=15" />
      <TexAt x={1000} y={500} w={800} align="left" start={l(1, 0.1)} size={64} tex="4+4+8=16" />
      <TexAt x={960} y={600} w={900} start={l(1, 0.6)} size={72} tex="15+16=31" />
      <TexAt x={960} y={700} w={900} start={l(2, 0.35)} size={80} tex="31+20=51" color={C.green} />
      <Answer x={1620} y={720} value="C" start={l(2, 0.95)} chime={CHIME} />
    </>
  );
};
void Card; void Choices5;
