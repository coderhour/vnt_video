import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer } from '../../lib/ui';

export const SLUG = '2026-12-25-twenty-four-root-fractions';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const L = at;
const NEV = 1e9;

// ---- colors: smaller odd number / x = purple, bigger / y = green, the 1/2 and the 2 it comes from = orange
const P = '#7b61ff', G = '#0cc281', O = '#f59f0a', RD = '#ef4343', GR = '#a3a9b5';
const tc = (c: string, s: string) => String.raw`\textcolor{${c}}{${s}}`;
const struck = (s: string) => tc(GR, String.raw`\cancel{${s}}`);
const X = tc(P, 'x'), Y = tc(G, 'y');
/** the bottom of one fraction: a bigger b */
const den = (a: string, b: string) => String.raw`${tc(P, a)}\sqrt{${tc(G, b)}}+${tc(G, b)}\sqrt{${tc(P, a)}}`;
const frac = (a: string, b: string) => String.raw`\dfrac{1}{${den(a, b)}}`;
const SUM_INTRO = String.raw`${frac('1', '3')}+${frac('3', '5')}+\cdots+${frac('47', '49')}`;
const A_ = String.raw`(2j-1)\sqrt{2j+1}`, B_ = String.raw`(2j+1)\sqrt{2j-1}`;
const SUMQ = (s: string, a: string, b: string) => String.raw`${s}\dfrac{1}{${a}+${b}}\ ?`;
const SIG = String.raw`\displaystyle\sum_{j=1}^{24}`;

// ---- small building blocks
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
type TS = string | [number, string][];
const pick = (f: number, t: TS) => (typeof t === 'string' ? t : ([...t].reverse().find(([a]) => f >= a) ?? t[0])[1]);

const TexAt: React.FC<{ x: number; y: number; start?: number; end?: number; tex: TS; size?: number; color?: string; w?: number; sc?: number }> = ({ x, y, start = 0, end, tex, size = 60, color = C.ink, w = 1000, sc = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 12}px) scale(${sc})`, whiteSpace: 'nowrap' }}>
      <Tex tex={pick(f, tex)} size={size} color={color} />
    </div>
  );
};

const Lb: React.FC<{ x: number; y: number; start?: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start = 0, end, color = C.ink, size = 48, w = 900, align = 'center', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: 800, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

/** rounded frame (card, dashed box, outline) */
const Bx: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; border?: string; dash?: boolean; bg?: string; children?: React.ReactNode }> = ({ x, y, w, h, start = 0, end, border = C.line, dash, bg = '#fff', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, background: bg, border: `${dash ? 5 : 4}px ${dash ? 'dashed' : 'solid'} ${border}`, boxShadow: dash ? undefined : '0 6px 24px rgba(30,40,80,0.08)', opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: border }}>{children}</div>;
};

const Mk: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RD} />
      <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};
const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---- the answer choices (plain; never highlighted)
const CH = [String.raw`\dfrac{3}{14}`, String.raw`\dfrac{2}{7}`, String.raw`\dfrac{3}{7}`, String.raw`\dfrac{1}{2}`, String.raw`\dfrac{6}{7}`];
const Chs: React.FC<{ y: number; size?: number; show: (i: number) => number; x?: number; step?: number; bw?: number }> = ({ y, size = 56, show, x = 100, step = 350, bw = 330 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * step, top: y, width: bw, height: size + 110, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: ease(f, show(i), 10) }}>
          <span style={{ color: C.muted, fontSize: 44, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <Tex tex={t} size={size} />
        </div>
      ))}
    </>
  );
};

// ---- the CHAIN: one row per fraction, every row shifted one column right, so the minus piece sits above the next plus piece
type G = { x0: number; y0: number; cw: number; rh: number; ys?: number[] };
const YS = [0, 150, 300, 470, 545]; // row tops: 3 fraction rows, a short dots row, the last row
const CELL_H = 146;
const rowTop = (g: G, r: number) => g.y0 + (g.ys ? g.ys[r] : r * g.rh);
type Sp = { c: number; r: number; tex: string; s: number; k?: number; glow?: [number, number?]; size?: number };
const Chain: React.FC<{ g: G; cells: Sp[] }> = ({ g, cells }) => {
  const f = useCurrentFrame();
  return (
    <>
      {cells.map((q, i) => {
        const cx = g.x0 + q.c * g.cw + g.cw / 2, top = rowTop(g, q.r);
        const gl = q.glow ? win(f, q.glow[0], q.glow[1]) : 0;
        return (
          <React.Fragment key={i}>
            {gl > 0 && <div style={{ position: 'absolute', left: cx - g.cw / 2 + 8, top: top - 6, width: g.cw - 16, height: g.ys ? CELL_H : g.rh - 8, borderRadius: 24, background: 'rgba(245,159,10,0.30)', opacity: gl }} />}
            <TexAt x={cx} y={top} w={g.cw} start={q.s} size={q.size ?? 48} tex={q.k === undefined ? q.tex : [[0, q.tex], [q.k, struck(q.tex)]]} />
          </React.Fragment>
        );
      })}
    </>
  );
};
const D = (a: string, b: string) => String.raw`\dfrac{\sqrt{${a}}}{${b}}`;
const piece = (sign: '+' | '-' | '', a: string, b: string) => `${sign}${D(a, b)}`;
/** the old-form chain cells; s = start frames for the rows [r0, r1, r2, dots, last] */
const oldCells = (s: number[], k: { c1?: number; c2?: number; c3?: number; c4?: number; dots?: number } = {}, gl: Record<string, [number, number?]> = {}): Sp[] => [
  { c: 0, r: 0, tex: String.raw`\dfrac{1}{2}`, s: s[0], glow: gl.half },
  { c: 1, r: 0, tex: piece('-', '3', '6'), s: s[0], k: k.c1, glow: gl.c1a },
  { c: 1, r: 1, tex: piece('+', '3', '6'), s: s[1], k: k.c1, glow: gl.c1b },
  { c: 2, r: 1, tex: piece('-', '5', '10'), s: s[1], k: k.c2, glow: gl.c2a },
  { c: 2, r: 2, tex: piece('+', '5', '10'), s: s[2], k: k.c2, glow: gl.c2b },
  { c: 3, r: 2, tex: piece('-', '7', '14'), s: s[2], k: k.c3, glow: gl.c3 },
  { c: 3, r: 3, tex: String.raw`\ddots`, s: s[3], k: k.dots },
  { c: 4, r: 4, tex: piece('+', '47', '94'), s: s[4], k: k.c4 },
  { c: 5, r: 4, tex: piece('-', '49', '98'), s: s[4], glow: gl.last },
];
const inv = (n: string) => String.raw`\dfrac{1}{\sqrt{${n}}}`;
const GRID: G = { x0: 70, y0: 135, cw: 210, rh: 135, ys: YS };
const PILL_FREE = 130; // content stays below the chapter pill / badge (y < 130) and above the captions (y > 850)

// =========================================================== intro
const Intro: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  return (
    <>
      <TexAt x={960} y={220} w={1800} size={52} start={-10} tex={SUM_INTRO} />
      <TexAt x={760} y={420} w={900} size={120} start={-10} tex={String.raw`=\ ${tc(RD, String.raw`\dfrac{6}{7}`)}\ ?`} />
      <Mk x={1070} y={510} start={L(scene, 0, 0.7)} size={100} />
      <Bx x={1220} y={430} w={170} h={170} start={l1 + 6} border={O} dash>?</Bx>
    </>
  );
};

// =========================================================== question
const SUMQ_STATES = (scene: Scene): [number, string][] => [
  [0, SUMQ(SIG, A_, B_)],
  [L(scene, 0, 0.45), SUMQ(tc(P, SIG), A_, B_)],
  [L(scene, 1, 0), SUMQ(SIG, tc(P, A_), B_)],
  [L(scene, 2, 0), SUMQ(SIG, A_, tc(G, B_))],
  [L(scene, 3, 0), SUMQ(SIG, A_, B_)],
];
const Question: SceneComponent = ({ scene }) => (
  <>
    <Bx x={100} y={140} w={1720} h={345} start={-10} />
    <TexAt x={960} y={195} w={1650} size={72} start={-10} tex={SUMQ_STATES(scene)} />
    <Chs y={520} show={(i) => (i < 3 ? L(scene, 3, 0.25 + 0.15 * i) : L(scene, 4, 0.1 + 0.3 * (i - 3)))} />
  </>
);

// =========================================================== asked
const Asked: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={260} y={140} w={500} size={80} start={-10} tex={SIG} />
    <Lb x={440} y={190} start={L(scene, 0, 0.2)} size={72} color={C.violet} align="left" w={300}>add</Lb>
    <Lb x={680} y={205} start={L(scene, 0, 0.55)} size={64} w={900} align="left">j = 1, 2, 3, …, 24</Lb>
    <TexAt x={760} y={460} w={1500} size={60} start={L(scene, 1, 0.0)} tex={String.raw`j=1\ \to\ ${frac('1', '3')}`} />
    <TexAt x={760} y={640} w={1500} size={60} start={L(scene, 1, 0.5)} tex={String.raw`j=24\ \to\ ${frac('47', '49')}`} />
    <TexAt x={1560} y={660} w={600} size={48} start={L(scene, 1, 0.6)} tex={String.raw`2\cdot24-1=47`} />
    <TexAt x={1560} y={730} w={600} size={48} start={L(scene, 1, 0.75)} tex={String.raw`2\cdot24+1=49`} />
  </>
);

// =========================================================== try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Bx x={60} y={140} w={1220} h={220} start={-10} />
    <TexAt x={670} y={165} w={1200} size={48} start={-10} tex={SUMQ(SIG, A_, B_)} />
    <Chs y={420} size={48} x={60} step={246} bw={232} show={() => -10} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

// =========================================================== sol1-first
const Sol1First: SceneComponent = ({ scene }) => {
  const a = L(scene, 3, 0.0), b = L(scene, 4, 0);
  return (
    <>
      <TexAt x={560} y={135} w={1100} size={50} start={L(scene, 0, 0.15)} tex={String.raw`j=1:\ \dfrac{1}{1\cdot\sqrt3+3\cdot\sqrt1}=\dfrac{1}{\sqrt3+3}`} />
      <TexAt x={1440} y={160} w={800} size={48} start={L(scene, 1, 0.1)} tex={String.raw`\sqrt3+3=3+\sqrt3\ \to\ 3-\sqrt3`} />
      <TexAt x={1440} y={235} w={400} size={52} start={L(scene, 0, 0.55)} tex={String.raw`\sqrt1=1`} />
      <TexAt x={480} y={330} w={900} size={52} start={L(scene, 2, 0.1)} tex={String.raw`\dfrac{1}{3+\sqrt3}\cdot\dfrac{3-\sqrt3}{3-\sqrt3}`} />
      <Lb x={950} y={360} start={L(scene, 2, 0.55)} size={48} color={C.violet} w={420} align="left">second fraction = 1</Lb>
      <TexAt x={1480} y={430} w={700} size={48} start={a} tex={String.raw`(A+B)(A-B)=A^2-B^2`} />
      <TexAt x={760} y={500} w={1500} size={48} start={a + 10} tex={String.raw`\dfrac{3-\sqrt3}{3^2-(\sqrt3)^2}=\dfrac{3-\sqrt3}{9-3}=\dfrac{3-\sqrt3}{6}`} />
      <Bx x={160} y={665} w={1150} h={175} start={b} border={C.green} />
      <TexAt x={735} y={683} w={1100} size={50} start={b + 4} tex={String.raw`=\dfrac{3}{6}-\dfrac{\sqrt3}{6}=\dfrac{1}{2}-\dfrac{\sqrt3}{6}`} />
    </>
  );
};

// =========================================================== sol1-second
const Sol1Second: SceneComponent = ({ scene }) => {
  const l5 = L(scene, 4, 0);
  const fadeAll = l5 - 4;
  const cj = tc(G, '5'), pj = tc(P, '3');
  const base = String.raw`j=2:\ \dfrac{1}{${pj}\sqrt{${cj}}+${cj}\sqrt{${pj}}}`;
  const conj = String.raw`${cj}\sqrt{${pj}}-${pj}\sqrt{${cj}}`;
  return (
    <>
      <TexAt x={960} y={140} w={1700} size={56} start={L(scene, 0, 0.15)} end={fadeAll} tex={[[0, base], [L(scene, 1, 0.1), String.raw`${base}\cdot\dfrac{${conj}}{${conj}}`]]} />
      <TexAt x={360} y={340} w={600} size={50} start={L(scene, 2, 0.1)} end={fadeAll} tex={String.raw`(5\sqrt3)^2=25\cdot3=75`} />
      <TexAt x={1000} y={340} w={600} size={50} start={L(scene, 2, 0.4)} end={fadeAll} tex={String.raw`(3\sqrt5)^2=9\cdot5=45`} />
      <TexAt x={1560} y={375} w={500} size={50} start={L(scene, 2, 0.75)} end={fadeAll} tex={String.raw`75-45=30`} />
      <TexAt x={960} y={500} w={1800} size={56} start={L(scene, 3, 0.1)} end={fadeAll} tex={String.raw`\dfrac{5\sqrt3-3\sqrt5}{30}=\dfrac{5\sqrt3}{30}-\dfrac{3\sqrt5}{30}=\dfrac{\sqrt3}{6}-\dfrac{\sqrt5}{10}`} />
      <Chain g={GRID} cells={oldCells([l5 + 4, l5 + 4, NEV, NEV, NEV], {}, { c1a: [l5 + 40], c1b: [l5 + 40] }).slice(0, 4)} />
    </>
  );
};

// =========================================================== sol1-chain
const Sol1Chain: SceneComponent = ({ scene }) => {
  const k1 = L(scene, 0, 0.0) + 14, k2 = L(scene, 1, 0.0) + 14, k5 = L(scene, 4, 0.1);
  const cells = oldCells(
    [-10, -10, L(scene, 0, 0.45), L(scene, 2, 0.15), L(scene, 2, 0.3)],
    { c1: k1, c2: k2, c3: k5, c4: k5, dots: k5 },
    { half: [k5 + 10], last: [k5 + 10] },
  );
  // lit pieces on line 2: the three minus pieces
  cells[1].glow = [L(scene, 1, 0.45), L(scene, 2, 0)];
  cells[3].glow = [L(scene, 1, 0.55), L(scene, 2, 0)];
  cells[5].glow = [L(scene, 1, 0.65), L(scene, 2, 0)];
  const l3 = L(scene, 2, 0.2);
  const WX = 1420, WY = 200;
  return (
    <>
      <Chain g={GRID} cells={cells} />
      <Lb x={370} y={GRID.y0 + YS[3] + 30} start={l3} size={44} color={C.muted} w={600}>20 more fractions</Lb>
      <Bx x={GRID.x0 + 4 * GRID.cw + 8} y={GRID.y0 + YS[4] - 6} w={2 * GRID.cw - 16} h={CELL_H} start={l3} end={L(scene, 3, 0)} border={O} dash bg="transparent" />
      <Lb x={GRID.x0 + 5 * GRID.cw} y={GRID.y0 + YS[4] - 60} start={l3} end={L(scene, 3, 0)} size={44} color={O} w={300}>pattern</Lb>
      <TexAt x={WX} y={WY} w={880} size={52} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} tex={String.raw`\dfrac{1}{5\sqrt7+7\sqrt5}=\dfrac{7\sqrt5-5\sqrt7}{70}`} />
      <TexAt x={WX} y={WY + 180} w={880} size={48} start={L(scene, 0, 0.7)} end={L(scene, 1, 0)} tex={String.raw`245-175=70`} />
      <TexAt x={WX} y={WY} w={880} size={52} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} tex={String.raw`\dfrac{\sqrt3}{6}\quad\dfrac{\sqrt5}{10}\quad\dfrac{\sqrt7}{14}`} />
      <TexAt x={WX} y={WY + 170} w={880} size={52} start={L(scene, 1, 0.75)} end={L(scene, 2, 0)} tex={String.raw`\dfrac{\sqrt{\text{odd}}}{2\cdot\text{odd}}`} />
      <TexAt x={WX} y={WY} w={880} size={56} start={L(scene, 3, 0.1)} end={L(scene, 4, 0)} tex={String.raw`\dfrac{\sqrt{49}}{98}=\dfrac{7}{98}=\dfrac{1}{14}`} />
      <TexAt x={WX} y={WY} w={880} size={56} start={L(scene, 5, 0.15)} end={L(scene, 6, 0)} tex={String.raw`\dfrac{7}{14}-\dfrac{1}{14}=\dfrac{6}{14}`} />
      <TexAt x={WX} y={WY} w={880} size={72} start={L(scene, 6, 0.05)} tex={String.raw`=\dfrac{3}{7}`} />
      <Answer x={1620} y={640} value="C" start={L(scene, 6, 0.85)} chime={CHIME} />
    </>
  );
};

// =========================================================== sol2-letters
const BOXY = 20;
const BXC = 1180;
const Boxed: React.FC<{ tex: TS; start: number; end?: number; w?: number; size?: number }> = ({ tex, start, end, w = 900, size = 56 }) => (
  <>
    <Bx x={BXC - w / 2} y={BOXY} w={w} h={110} start={start} end={end} border={O} />
    <TexAt x={BXC} y={BOXY + 14} w={w} size={size} start={start} end={end} tex={tex} />
  </>
);
const BOX2 = String.raw`${Y}^2-${X}^2=${tc(O, '2')}`;
const Sol2Letters: SceneComponent = ({ scene }) => {
  const l2 = L(scene, 1, 0), l3 = L(scene, 2, 0);
  const rows = [String.raw`\dfrac{1}{2}-\dfrac{\sqrt3}{6}`, String.raw`+\dfrac{\sqrt3}{6}-\dfrac{\sqrt5}{10}`, String.raw`+\dfrac{\sqrt5}{10}-\dfrac{\sqrt7}{14}`];
  return (
    <>
      {rows.map((t, i) => (
        <React.Fragment key={i}>
          <TexAt x={400} y={145 + i * 145} w={700} size={48} start={L(scene, 0, 0.2 + 0.15 * i)} tex={t} color={C.muted} />
          <Tick x={800} y={210 + i * 145} start={L(scene, 0, 0.4 + 0.15 * i)} size={48} />
        </React.Fragment>
      ))}
      <Lb x={400} y={600} start={L(scene, 0, 0.7)} size={64} color={C.muted} w={700}>? ? ? …</Lb>
      <TexAt x={1380} y={180} w={900} size={64} start={l2} tex={String.raw`\sqrt{\text{smaller odd}}=${X}`} />
      <TexAt x={1380} y={290} w={900} size={64} start={l2 + 12} tex={String.raw`\sqrt{\text{bigger odd}}=${Y}`} />
      <Lb x={1380} y={410} start={l2 + 30} size={44} color={C.muted} w={500}>for example</Lb>
      <TexAt x={1380} y={460} w={700} size={56} start={l2 + 36} tex={String.raw`\sqrt3=${X},\ \ \sqrt5=${Y}`} />
      <TexAt x={1380} y={600} w={800} size={64} start={l3 + 6} tex={String.raw`${X}^2\ ,\ \ ${Y}^2`} />
      <Lb x={1380} y={700} start={l3 + 16} size={44} color={C.muted} w={700}>the two odd numbers</Lb>
      <Boxed tex={BOX2} start={L(scene, 2, 0.5)} w={600} />
    </>
  );
};

// =========================================================== sol2-factor
const Sol2Factor: SceneComponent = ({ scene }) => {
  const l5 = L(scene, 4, 0), l6 = L(scene, 5, 0);
  return (
    <>
      <Boxed tex={[[0, BOX2], [L(scene, 2, 0.1), String.raw`${Y}^2-${X}^2=(${Y}-${X})(${Y}+${X})=${tc(O, '2')}`]]} start={-10} w={900} size={48} />
      <TexAt x={480} y={150} w={700} size={56} start={L(scene, 0, 0.2)} end={L(scene, 3, 0) - 6} tex={String.raw`\dfrac{1}{${X}^2${Y}+${Y}^2${X}}`} />
      <TexAt x={1330} y={185} w={800} size={56} start={L(scene, 1, 0.1)} end={L(scene, 3, 0) - 6} tex={String.raw`${X}^2${Y}+${Y}^2${X}=${X}${Y}(${X}+${Y})`} />
      <TexAt x={620} y={150} w={1200} size={56} start={L(scene, 3, 0.1)} tex={String.raw`\dfrac{1}{${X}${Y}(${X}+${Y})}\cdot\dfrac{${Y}-${X}}{${Y}-${X}}=\dfrac{${Y}-${X}}{${tc(O, '2')}${X}${Y}}`} />
      <TexAt x={1560} y={190} w={500} size={48} start={L(scene, 3, 0.55)} tex={String.raw`(${Y}-${X})(${X}+${Y})\to${tc(O, '2')}`} />
      <TexAt x={430} y={330} w={800} size={56} start={l5 + 4} tex={[[0, String.raw`=\dfrac{${Y}}{2${X}${Y}}-\dfrac{${X}}{2${X}${Y}}`], [L(scene, 4, 0.55), String.raw`=\dfrac{\cancel{${Y}}}{2${X}\cancel{${Y}}}-\dfrac{\cancel{${X}}}{2\cancel{${X}}${Y}}`]]} />
      <TexAt x={1150} y={330} w={800} size={56} start={L(scene, 4, 0.7)} tex={String.raw`=\dfrac{1}{2${X}}-\dfrac{1}{2${Y}}`} />
      <Bx x={380} y={540} w={1160} h={185} start={l6} border={O} />
      <TexAt x={960} y={565} w={1100} size={56} start={l6 + 4} tex={String.raw`=${tc(O, String.raw`\dfrac{1}{2}`)}\left(\dfrac{1}{${X}}-\dfrac{1}{${Y}}\right)`} />
    </>
  );
};

// =========================================================== sol2-sum
const newCells = (s: number[], k: { c1?: number; c2?: number; c3?: number; c4?: number; dots?: number }): Sp[] => [
  { c: 0, r: 0, tex: inv('1'), s: s[0] },
  { c: 1, r: 0, tex: `-${inv('3')}`, s: s[0], k: k.c1 },
  { c: 1, r: 1, tex: `+${inv('3')}`, s: s[1], k: k.c1 },
  { c: 2, r: 1, tex: `-${inv('5')}`, s: s[1], k: k.c2 },
  { c: 2, r: 2, tex: `+${inv('5')}`, s: s[2], k: k.c2 },
  { c: 3, r: 2, tex: `-${inv('7')}`, s: s[2], k: k.c3 },
  { c: 3, r: 3, tex: String.raw`\ddots`, s: s[3], k: k.dots },
  { c: 4, r: 4, tex: `+${inv('47')}`, s: s[4], k: k.c4 },
  { c: 5, r: 4, tex: `-${inv('49')}`, s: s[4] },
];
const Sol2Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { x0: 240, y0: 135, cw: 190, rh: 135, ys: YS };
  const s1 = L(scene, 0, 0.1), k = L(scene, 0, 0.55), l5 = L(scene, 4, 0);
  const pulse = 1 + 0.25 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(scene, 2, 0.45)) / 24))));
  const WX = 1650, WY = 250;
  return (
    <>
      <Boxed tex={BOX2} start={-10} end={s1 - 6} w={600} />
      <div style={{ opacity: 1 - ease(f, l5 - 6, 10) }}>
        <Chain g={g} cells={newCells([s1, s1 + 6, s1 + 12, s1 + 18, s1 + 24], { c1: k, c2: k, c3: k, c4: k, dots: k })} />
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: win(f, s1) }} width={1920} height={1080}>
          <path d={`M ${g.x0 - 4} ${g.y0 - 6} h -26 v ${YS[4] + CELL_H} h 26`} stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={`M ${g.x0 + 6 * g.cw + 4} ${g.y0 - 6} h 26 v ${YS[4] + CELL_H} h -26`} stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
        </svg>
        <Lb x={g.x0 + 1.5 * g.cw} y={g.y0 + YS[3] + 30} start={s1 + 20} size={44} color={C.muted} w={500}>20 more fractions</Lb>
      </div>
      <TexAt x={120} y={g.y0 + 270} w={200} size={96} start={s1} end={l5 - 6} sc={pulse} tex={tc(O, String.raw`\dfrac{1}{2}`)} />
      <TexAt x={WX} y={WY} w={440} size={52} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} tex={String.raw`\dfrac{1}{\sqrt1}-\dfrac{1}{\sqrt{49}}`} />
      <TexAt x={WX} y={WY + 175} w={440} size={52} start={L(scene, 1, 0.45)} end={L(scene, 2, 0)} tex={String.raw`=1-\dfrac{1}{7}`} />
      <TexAt x={WX} y={WY + 70} w={440} size={64} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} tex={String.raw`=\dfrac{6}{7}`} />
      <TexAt x={WX} y={WY + 70} w={440} size={52} start={L(scene, 3, 0.1)} tex={String.raw`${tc(O, String.raw`\dfrac{1}{2}`)}\cdot\dfrac{6}{7}=\dfrac{3}{7}`} />
      <Answer x={1650} y={640} value="C" start={L(scene, 3, 0.85)} chime={CHIME} />
      <Bx x={300} y={250} w={1100} h={110} start={l5 + 4} border={C.violet} bg="#fff">
        <span style={{ fontSize: 46 }}>Solution 1: try a few → find the pattern</span>
      </Bx>
      <Bx x={300} y={400} w={1100} h={110} start={l5 + 24} border={C.primary} bg="#fff">
        <span style={{ fontSize: 46 }}>Solution 2: letters → sure for all 24</span>
      </Bx>
    </>
  );
};

// =========================================================== traps
const Trap: React.FC<{ x: number; y: number; start: number; letter: string; children?: React.ReactNode }> = ({ x, y, start, letter, children }) => (
  <>
    <Bx x={x} y={y} w={880} h={300} start={start} border={RD} />
    <Lb x={x + 30} y={y + 16} start={start} size={48} color={RD} align="left" w={300}>Choice {letter}</Lb>
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const a = [L(scene, 0, 0), L(scene, 1, 0), L(scene, 2, 0), L(scene, 3, 0)];
  return (
    <>
      <Trap x={50} y={140} start={a[0]} letter="E">
        <Bx x={80} y={212} w={150} h={165} start={a[0] + 4} border={O} dash>{''}</Bx>
        <TexAt x={155} y={240} w={150} size={48} start={L(scene, 0, 0.55)} tex={tc(O, String.raw`\dfrac{1}{2}\,\cdot`)} />
        <TexAt x={600} y={240} w={640} size={64} start={a[0] + 8} tex={String.raw`1-\dfrac{1}{7}=\dfrac{6}{7}`} />
      </Trap>
      <Trap x={990} y={140} start={a[1]} letter="D">
        <TexAt x={1300} y={240} w={500} size={64} start={a[1] + 8} tex={String.raw`\dfrac{1}{2}\ {\color{#c9ced8}-\dfrac{1}{14}}`} />
        <Lb x={1560} y={280} start={L(scene, 1, 0.5)} size={44} color={RD} w={300} align="left">forgot this!</Lb>
      </Trap>
      <Trap x={50} y={480} start={a[2]} letter="A">
        <TexAt x={490} y={580} w={800} size={64} start={a[2] + 8} tex={String.raw`\dfrac{1}{2}\cdot\dfrac{3}{7}=\dfrac{3}{14}`} />
      </Trap>
      <Trap x={990} y={480} start={a[3]} letter="B">
        <TexAt x={1430} y={515} w={800} size={64} start={a[3] + 8} tex={String.raw`\dfrac{6}{7}\div3=\dfrac{2}{7}`} />
        <TexAt x={1430} y={690} w={800} size={48} start={L(scene, 3, 0.55)} tex={String.raw`${Y}^2-${X}^2=2,\ \text{so}\ \div2`} />
      </Trap>
    </>
  );
};

// =========================================================== variant / try2
const VSUM = (hl: number[] = []) => {
  const t = (i: number, a: string, b: string) => {
    const d = String.raw`${a}\sqrt{${b}}+${b}\sqrt{${a}}`;
    return String.raw`\dfrac{1}{${hl.includes(i) ? tc(P, d) : d}}`;
  };
  return String.raw`${t(0, '1', '4')}+${t(1, '4', '7')}+\cdots+${t(2, '97', '100')}=\ ?`;
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums: [number, string][] = [[300, '1'], [560, '4'], [820, '7'], [1080, '…'], [1340, '97'], [1620, '100']];
  const l = L(scene, 0, 0);
  return (
    <>
      <Bx x={60} y={140} w={1800} h={190} start={-10} />
      <TexAt x={960} y={170} w={1750} size={50} start={-10} tex={[[0, VSUM()], [L(scene, 1, 0.1), VSUM([0, 1])], [L(scene, 2, 0.1), VSUM([2])]]} />
      {nums.map(([x, n], i) => <Lb key={i} x={x} y={500} start={l + 6 + 10 * i} size={84} w={240} color={C.violet}>{n}</Lb>)}
      {[0, 1, 4].map((i) => (
        <React.Fragment key={i}>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <path d={`M ${nums[i][0] + 50} 495 Q ${(nums[i][0] + nums[i + 1][0]) / 2} 400 ${nums[i + 1][0] - 50} 495`} stroke={C.violet} strokeWidth={6} fill="none" opacity={win(f, l + 20 + 8 * i)} />
          </svg>
          <Lb x={(nums[i][0] + nums[i + 1][0]) / 2} y={360} start={l + 24 + 8 * i} size={52} w={200} color={C.violet}>+3</Lb>
        </React.Fragment>
      ))}
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Bx x={60} y={140} w={1800} h={190} start={-10} />
    <TexAt x={960} y={170} w={1750} size={50} start={-10} tex={VSUM()} />
    <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
  </>
);

// =========================================================== variant-sol
const VarSol: SceneComponent = ({ scene }) => {
  const g: G = { x0: 940, y0: 140, cw: 180, rh: 125 };
  const s = L(scene, 3, 0.0), k = L(scene, 3, 0.45);
  const vc = (a: string) => String.raw`\dfrac{1}{\sqrt{${a}}}`;
  const cells: Sp[] = [
    { c: 0, r: 0, tex: vc('1'), s },
    { c: 1, r: 0, tex: `-${vc('4')}`, s, k },
    { c: 1, r: 1, tex: String.raw`\ddots`, s: s + 8, k },
    { c: 2, r: 2, tex: `+${vc('97')}`, s: s + 16, k },
    { c: 3, r: 2, tex: `-${vc('100')}`, s: s + 16 },
  ];
  return (
    <>
      <Boxed tex={String.raw`${Y}^2-${X}^2=${tc(O, '3')}`} start={L(scene, 0, 0.3)} w={600} />
      <TexAt x={520} y={150} w={1000} size={60} start={L(scene, 1, 0.1)} tex={String.raw`${tc(O, String.raw`\dfrac{1}{3}`)}\left(\dfrac{1}{${X}}-\dfrac{1}{${Y}}\right)`} />
      <TexAt x={470} y={345} w={800} size={52} start={L(scene, 2, 0.1)} tex={String.raw`\dfrac{1}{1\cdot2+4\cdot1}=\dfrac{1}{6}`} />
      <TexAt x={470} y={510} w={800} size={52} start={L(scene, 2, 0.45)} tex={String.raw`\dfrac{1}{3}\left(1-\dfrac{1}{2}\right)=\dfrac{1}{6}`} />
      <Tick x={820} y={560} start={L(scene, 2, 0.8)} />
      <Chain g={g} cells={cells} />
      <TexAt x={1400} y={545} w={700} size={56} start={L(scene, 3, 0.6)} tex={String.raw`1-\dfrac{1}{10}=\dfrac{9}{10}`} />
      <Bx x={1060} y={695} w={680} h={145} start={L(scene, 4, 0.1)} border={C.green} />
      <TexAt x={1400} y={703} w={650} size={50} start={L(scene, 4, 0.12)} tex={String.raw`\dfrac{1}{3}\cdot\dfrac{9}{10}=\dfrac{3}{10}`} />
      <Chime start={L(scene, 4, 0.85)} />
    </>
  );
};

// =========================================================== recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { x0: 230, y0: 135, cw: 150, rh: 135, ys: YS };
  const cells = newCells([-10, -10, -10, -10, -10], { c1: 0, c2: 0, c3: 0, c4: 0, dots: 0 });
  cells[0].glow = [L(scene, 0, 0.5)];
  cells[8].glow = [L(scene, 0, 0.5)];
  const bx = (y: number, s: number, label: string, tex?: string) => (
    <>
      <Bx x={1190} y={y} w={700} h={160} start={s} border={C.primary} />
      <Tick x={1250} y={y + 80} start={s + 8} size={54} />
      <Lb x={1300} y={y + 52} start={s} size={44} align="left" w={600}>{label}</Lb>
      {tex && <TexAt x={1815} y={y + 28} w={150} size={48} start={s} tex={tex} />}
    </>
  );
  return (
    <>
      <Chain g={g} cells={cells} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M ${g.x0 - 4} ${g.y0 - 6} h -26 v ${YS[4] + CELL_H} h 26`} stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d={`M ${g.x0 + 6 * g.cw + 4} ${g.y0 - 6} h 26 v ${YS[4] + CELL_H} h -26`} stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 60, top: g.y0 + 230, width: 110, height: 190, borderRadius: 24, background: 'rgba(245,159,10,0.30)', opacity: win(f, L(scene, 1, 0.55)) }} />
      <TexAt x={115} y={g.y0 + 270} w={200} size={96} start={-10} tex={tc(O, String.raw`\dfrac{1}{2}`)} />
      {bx(200, L(scene, 1, 0.1), "What's left? first − last")}
      {bx(390, L(scene, 1, 0.55), "What's out front?", tc(O, String.raw`\dfrac{1}{2}`))}
      <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1,
  'sol1-first': Sol1First, 'sol1-second': Sol1Second, 'sol1-chain': Sol1Chain,
  'sol2-letters': Sol2Letters, 'sol2-factor': Sol2Factor, 'sol2-sum': Sol2Sum,
  traps: Traps, variant: Variant, try2: Try2, 'variant-sol': VarSol, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the sum (purple / green roots), an empty dashed orange box in front. No answer, no 1/2, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['One tiny', <span key="s" style={{ color: C.red }}>slip!</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ width: 130, height: 130, boxSizing: 'border-box', border: `8px dashed ${O}`, borderRadius: 28 }} />
        <Tex tex={String.raw`${frac('1', '3')}+`} size={54} />
      </div>
      <Tex tex={String.raw`${frac('3', '5')}+\cdots`} size={54} />
    </div>
  </ThumbFrame>
);
