import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-largest-die-exactly-four';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const INK = C.ink, VIO = C.violet, RED = C.red, OK = C.green, GRN = C.primary;

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
// words.json puts these words 5-20 frames early; the frames here were heard by re-transcribing the cut clip. [word index, word, frame]
const HEARD: Record<string, [number, string, number][]> = {
  'asked:1': [[1, 'one', 15], [2, 'four', 36], [4, 'works', 64], [6, 'four', 104]],
  'sol1-atmost:0': [[9, 'six', 131], [11, 'six', 147], [16, 'equally', 204]],
  'sol1-atmost:2': [[2, 'four', 27], [4, 'four', 68]],
  'sol1-subtract:1': [[12, 'three', 160], [14, 'three', 193]],
  'sol2:2': [[6, 'three', 87], [8, 'three', 136]],
  'sol2:3': [[11, 'three', 142]],
  'variant-answer:1': [[2, 'five', 20], [4, 'five', 47]],
  'variant-answer:2': [[16, 'four', 169], [18, 'four', 189]],
  'recap:0': [[14, 'three', 200]],
};
const TIMED: Words = { ...(WORDS as unknown as Words) };
for (const [key, fixes] of Object.entries(HEARD)) {
  TIMED[key] = [...TIMED[key]];
  for (const [k, w, f] of fixes) {
    if (TIMED[key][k]?.[0] !== w) throw new Error(`HEARD ${key}: word ${k} is not "${w}"`);
    TIMED[key][k] = [w, f];
  }
}
const WS = (s: Scene, i: number): [string, number][] =>
  TIMED[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene frame at which `phrase` (its nth time) starts in line i; throws when it isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};

// ---------- text pieces ----------
/** On screen from `from` to `to`: a straight cut, so nothing blinks or overlaps its replacement. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, size = 52, color = INK, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start - 1, 8), transform: `translateX(${center ? '-50%' : '0'})` }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start?: number; color: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, color, size = 52, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: size, fontWeight: 900, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%' }}>{children}</div>;
};

/** Stacked fraction; the bottom number can appear later than the top one (each when spoken). */
const Frac: React.FC<{ n: string; d: string; size: number; t?: number; td?: number; color?: string }> = ({ n, d, size, t = -99, td = t, color = 'inherit' }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.12, fontSize: size, fontWeight: 900, color, opacity: ease(f, t - 1, 6), verticalAlign: 'middle' }}>
      <span>{n}</span>
      <span style={{ alignSelf: 'stretch', height: Math.max(5, size * 0.08), borderRadius: 4, background: 'currentColor' }} />
      <span style={{ padding: `0 ${size * 0.1}px`, opacity: ease(f, td - 1, 6) }}>{d}</span>
    </span>
  );
};

/** One equation on one line; every part shows when it is spoken (the slots are fixed, so nothing shifts). */
type Part = [React.ReactNode, number, string?];
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean }> = ({ x, y, parts, size = 76, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: size * 0.26, whiteSpace: 'nowrap', lineHeight: 1.1, fontSize: size, fontWeight: 900, transform: `translateX(${center ? '-50%' : '0'})` }}>
      {parts.map(([t, s, c], i) => <span key={i} style={{ color: c ?? INK, opacity: ease(f, s - 1, 6) }}>{t}</span>)}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

/** Confetti kept in the empty corner right of the answer fraction and under the last row, so no piece shows between digits. */
const CornerConfetti: React.FC<{ start: number; seed: number }> = ({ start, seed }) => (
  <div style={{ position: 'absolute', inset: 0, clipPath: 'inset(585px 0 0 1200px)' }}><Confetti x={1480} y={700} start={start} seed={seed} /></div>
);

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]],
};
/** Pip die centred at (x, y); v = 0 is a "?" die. */
const Die: React.FC<{ x: number; y: number; v: number; size?: number; col?: string; ring?: string; o?: number; s?: number; rot?: number; strike?: number }> = ({ x, y, v, size = 130, col = INK, ring, o = 1, s = 1, rot = 0, strike = 0 }) => {
  const h = size / 2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <g opacity={o * (1 - 0.6 * strike)}>
        <rect x={-h} y={-h} width={size} height={size} rx={size * 0.17} fill="#fff" stroke={v ? INK : C.muted} strokeWidth={4} />
        {v === 0
          ? <text y={size * 0.03} fill={C.muted} fontFamily={NUNITO} fontWeight={900} fontSize={size * 0.62} textAnchor="middle" dominantBaseline="central">?</text>
          : PIPS[v].map(([a, b], i) => <circle key={i} cx={a * size * 0.27} cy={b * size * 0.27} r={size * 0.095} fill={col} />)}
      </g>
      {ring && <rect x={-h - 10} y={-h - 10} width={size + 20} height={size + 20} rx={size * 0.23} fill="none" stroke={ring} strokeWidth={8} />}
      {strike > 0 && <line x1={-h - 4} y1={h + 4} x2={-h - 4 + (size + 8) * strike} y2={h + 4 - (size + 8) * strike} stroke={RED} strokeWidth={9} strokeLinecap="round" />}
    </g>
  );
};
/** A row of dice that are "?" until their value is spoken. d = [value, frame, pip colour, ring from, ring colour] */
type D = [number, number, string?, number?, string?];
const Dice: React.FC<{ x: number; y: number; gap?: number; size?: number; d: D[] }> = ({ x, y, gap = 170, size = 130, d }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {d.map(([v, t, col, rt = INF, rc], i) => {
        const on = f >= t;
        return <Die key={i} x={x + (i - (d.length - 1) / 2) * gap} y={y} size={size} v={on ? v : 0} col={col} s={on && t > 0 ? 0.85 + 0.15 * pop(f, t) : 1} ring={f >= rt ? rc : undefined} />;
      })}
    </Stage>
  );
};
const Q3: D[] = [[0, 0], [0, 0], [0, 0]];

const Crown: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M -60 30 L -70 -36 L -32 -6 L 0 -54 L 32 -6 L 70 -36 L 60 30 Z" fill="#ffc83d" stroke="#d99100" strokeWidth={6} strokeLinejoin="round" />
    {[[-70, -36], [0, -54], [70, -36]].map(([a, b]) => <circle key={a} cx={a} cy={b} r={10} fill="#ffc83d" stroke="#d99100" strokeWidth={5} />)}
  </g>
);

const Tick: React.FC<{ x: number; y: number; start: number; bad?: boolean }> = ({ x, y, start, bad }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <Stage>
      <g transform={`translate(${x} ${y}) scale(${pop(f, start)})`} stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <circle r={36} fill={bad ? RED : OK} stroke="none" />
        <path d={bad ? 'M -14 -14 L 14 14 M 14 -14 L -14 14' : 'M -17 1 L -5 14 L 18 -13'} />
      </g>
    </Stage>
  );
};

// ---------- the block of rolls: one small cube = one roll ----------
type Tone = [string, string, string]; // top, left, right face
const TV: Tone = ['#d6cfff', '#a99aff', '#8b77ff'];
const TR: Tone = ['#ffcaca', '#f79090', '#ef6666'];
const TG: Tone = ['#b4efcd', '#63d999', '#2fc56b'];
const mix = (a: Tone, b: Tone, p: number) => a.map((c, i) => interpolateColors(p, [0, 1], [c, b[i]])) as unknown as Tone;
const CS = Math.sqrt(3) / 2;
/**
 * n×n×n block, seen from a corner, centred at (cx, cy). The cubes with a die on the far value (the "4") are the three back walls;
 * the (n−1)³ rest is the near sub-block, which can slide out by [dx, dz] (along +x and up: it never crosses a wall).
 */
const Block: React.FC<{ cx: number; cy: number; u: number; n: number; shell?: Tone | null; sub?: Tone | null; off?: [number, number]; o?: (x: number, y: number, z: number) => number }> = ({ cx, cy, u, n, shell = TV, sub = TV, off = [0, 0], o = () => 1 }) => {
  const cubes = range(n).flatMap((x) => range(n).flatMap((y) => range(n).map((z) => [x, y, z] as const)));
  const wall = (c: readonly number[]) => c.includes(0);
  const draw = (list: (readonly [number, number, number])[], tone: Tone, dx: number, dz: number) =>
    [...list].sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]).map(([x, y, z]) => {
      const op = o(x, y, z);
      if (op <= 0) return null;
      const P = (a: number, b: number, c: number) => `${cx + (x + a + dx - y - b) * CS * u},${cy + ((x + a + dx + y + b) / 2 - z - c - dz) * u}`;
      return (
        <g key={`${x}${y}${z}`} opacity={op} stroke="#fff" strokeWidth={3} strokeLinejoin="round">
          <polygon points={[P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)].join(' ')} fill={tone[0]} />
          <polygon points={[P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)].join(' ')} fill={tone[1]} />
          <polygon points={[P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)].join(' ')} fill={tone[2]} />
        </g>
      );
    });
  return (
    <Stage>
      {shell && draw(cubes.filter(wall), shell, 0, 0)}
      {sub && draw(cubes.filter((c) => !wall(c)), sub, off[0], off[1])}
    </Stage>
  );
};
/** Slide [dx, dz] that moves the sub-block `px` pixels to the right on screen (and `py` down) at progress p. */
const slide = (u: number, px: number, p: number, py = 0): [number, number] => {
  const dx = px / (CS * u);
  return [dx * p, (dx / 2 - py / u) * p];
};
{
  // the picture must show the real counts
  const c = (n: number) => n ** 3 - (n - 1) ** 3;
  if (c(4) !== 37 || c(5) !== 61) throw new Error('block counts');
}

// ---------- question card and choices ----------
/** Highlighter sweep; the weight never changes, so the line doesn't move. */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: 'linear-gradient(rgba(12,194,129,0.25), rgba(12,194,129,0.25))', backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const Q: React.FC<{ x?: number; y: number; w: number; size: number; m1?: number; m2?: number }> = ({ x = 60, y, w, size, m1 = 1e6, m2 = 1e6 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Three fair <span style={{ whiteSpace: 'nowrap' }}>six-sided</span> dice are rolled. What is the probability that the <Mark on={m1}>largest</Mark> number rolled is <Mark on={m2}>exactly 4</Mark>?
  </div>
);
const FR: [string, string][] = [['1', '8'], ['1', '6'], ['37', '216'], ['8', '27'], ['91', '216']];
const Choices: React.FC<{ x: number; y: number; w: number; gap: number; size?: number; pulses?: number[]; hot?: [number, number, number][] }> = ({ x, y, w, gap, size = 50, pulses = [], hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {FR.map(([n, d], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        const h = hot.some(([k, a, b]) => k === i && f >= a && f < b);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, padding: '8px 0', borderRadius: 20, background: h ? '#fde4e4' : C.card, border: `5px solid ${h ? RED : p > 0.01 ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.07 * p})` }}>
            <span style={{ fontSize: size, fontWeight: 900, color: h ? RED : VIO }}>{'ABCDE'[i]}</span>
            <Frac n={n} d={d} size={size} />
          </div>
        );
      })}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tc = wf(scene, 0, 'biggest');
  const roll = 1 - ease(f, 4, 38);
  const drop = pop(f, tc - 6);
  return (
    <>
      <Stage>
        {[600, 960, 1320].map((x, i) => <Die key={x} x={x + roll * (i - 1) * 60} y={560 - Math.abs(Math.sin(f / 5 + i)) * 110 * roll} v={0} size={230} rot={roll * (i % 2 ? -160 : 190)} />)}
        {f >= tc - 6 && <g opacity={ease(f, tc - 7, 6)}><Crown x={960} y={390 - (1 - drop) * 140} k={1.4} /></g>}
      </Stage>
      <Chip x={960} y={720} start={wf(scene, 0, 'will it') - 6} color={VIO} size={72}>Is it a 4?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <Q y={140} w={1800} size={56} m1={wf(scene, 2, 'largest')} m2={wf(scene, 2, 'exactly four')} />
    <Choices x={210} y={400} w={280} gap={25} size={54} pulses={['one over eight', 'one over six', 'thirty seven', 'eight over twenty', 'ninety one'].map((p) => wf(scene, 3, p))} />
    <Dice x={960} y={725} gap={220} size={160} d={Q3} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const six = wf(scene, 1, 'six', 1);
  return (
    <>
      <Q y={125} w={1800} size={48} />
      <Choices x={210} y={305} w={280} gap={25} size={48} />
      <Chip x={600} y={475} start={wf(scene, 0, 'at least')} color={GRN}>at least one 4</Chip>
      <Chip x={1320} y={475} start={wf(scene, 0, 'no die')} color={VIO}>nothing higher</Chip>
      <Win to={L2}><Dice x={960} y={700} gap={190} size={140} d={Q3} /></Win>
      <Win from={L2}>
        <Dice x={480} y={690} gap={170} d={[[1, wf(scene, 1, 'one')], [4, wf(scene, 1, 'four'), VIO, wf(scene, 1, 'works'), OK], [2, wf(scene, 1, 'two')]]} />
        <Dice x={1320} y={690} gap={170} d={[[4, wf(scene, 1, 'four', 1), VIO], [6, wf(scene, 1, 'six'), RED, six, RED], [1, wf(scene, 1, 'one', 1)]]} />
        <Tick x={800} y={690} start={wf(scene, 1, 'works')} />
        <Tick x={1640} y={690} start={wf(scene, 1, 'not')} bad />
        <Label x={1320} y={778} start={six} size={50} color={RED}>6 is higher</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Q y={140} w={1240} size={52} />
    <Choices x={60} y={430} w={232} gap={20} size={48} />
    <Dice x={680} y={725} gap={200} size={150} d={Q3} />
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);

const BU = 60; // cube edge of the main block, px

const AtMost: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const cut = wf(scene, 1, 'four or less');
  const s6 = [0, 1, 2].map((k) => wf(scene, 0, 'six', k + 1));
  const s4 = [0, 1, 2].map((k) => wf(scene, 2, 'four', k));
  const grow = (x: number, y: number, z: number) => Number(f >= (z > 0 ? s4[2] + z * 7 : y > 0 ? s4[1] + y * 7 : s4[0] + x * 4));
  return (
    <>
      <Win to={L3}>
        {[0, 1, 2].map((r) => <Label key={r} x={60} y={249 + r * 180} size={52} center={false}>Die {r + 1}</Label>)}
        <Stage>
          {[0, 1, 2].flatMap((r) => range(6).map((k) => (
            <Die key={`${r}${k}`} x={270 + k * 112} y={280 + r * 180} size={92} v={k + 1} col={k === 3 ? VIO : INK} strike={k > 3 ? ease(f, cut + (k - 4) * 6, 10) : 0} />
          )))}
        </Stage>
      </Win>
      <Win from={L3}>
        <Block cx={460} cy={440} u={BU} n={4} o={grow} />
        <Label x={460} y={750} size={52}>1 small cube = 1 roll</Label>
      </Win>
      <Eq x={1000} y={235} parts={[['6', s6[0]], ['× 6', s6[1]], ['× 6', s6[2]], ['=', wf(scene, 0, 'two hundred')], ['216', wf(scene, 0, 'two hundred')]]} />
      <Label x={1000} y={330} center={false} start={wf(scene, 0, 'equally')} size={52} color={C.muted}>equally likely rolls</Label>
      <Chip x={1000} y={450} center={false} start={cut} color={VIO} size={54}>every die 4 or less</Chip>
      <Label x={1000} y={550} center={false} start={wf(scene, 1, 'four choices')} size={54}>4 choices for each die</Label>
      <Eq x={1000} y={665} parts={[['4', s4[0]], ['× 4', s4[1]], ['× 4', s4[2]], ['=', wf(scene, 2, 'sixty four')], ['64', wf(scene, 2, 'sixty four'), VIO]]} />
    </>
  );
};

const Subtract: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const out = wf(scene, 1, 'those');
  const p = ease(f, out + 6, 34);
  const cx = 460 - 180 * ease(f, out - 14, 24);
  const t3 = [1, 2, 3].map((k) => wf(scene, 1, 'three', k));
  const t37 = wf(scene, 2, 'thirty seven');
  const g = ease(f, t37, 12);
  const chime = wf(scene, 3, 'c') + 12;
  return (
    <>
      <CornerConfetti start={chime} seed={4} />
      <Block cx={cx} cy={440} u={BU} n={4} shell={mix(TV, TG, g)} sub={mix(TV, TR, ease(f, out - 12, 12))} off={slide(BU, 440, p, 20)} />
      <Win to={out - 6}><Label x={460} y={750} size={64} color={VIO}>64 rolls</Label></Win>
      <Label x={720} y={750} start={wf(scene, 1, 'twenty seven')} size={64} color={RED}>27</Label>
      <Label x={280} y={750} start={t37} size={64} color={OK}>37</Label>
      <Eq x={1000} y={160} parts={[['4 × 4 × 4 = 64', -99]]} />
      <Win to={L3}>
        <Label x={1000} y={390} center={false} start={wf(scene, 0, 'some')} size={54}>Some have <span style={{ color: RED, opacity: ease(f, wf(scene, 0, 'no four') - 1, 6) }}>no 4 at all:</span></Label>
        <Win from={wf(scene, 0, 'some')}><Dice x={1240} y={560} gap={175} size={140} d={[[3, wf(scene, 0, 'three')], [1, wf(scene, 0, 'one')], [2, wf(scene, 0, 'two')]]} /></Win>
        <Chip x={1000} y={680} center={false} start={wf(scene, 1, 'every die')} color={RED} size={54}>every die 3 or less</Chip>
      </Win>
      <Eq x={1000} y={270} parts={[['3', t3[0]], ['× 3', t3[1]], ['× 3', t3[2]], ['=', wf(scene, 1, 'twenty seven')], ['27', wf(scene, 1, 'twenty seven'), RED]]} />
      <Eq x={1000} y={400} parts={[['64', L3], ['− 27', wf(scene, 2, 'twenty seven'), RED], ['=', t37], ['37', t37, OK]]} />
      <Label x={1000} y={510} center={false} start={wf(scene, 2, 'each one')} size={54}>Each has a 4<span style={{ opacity: ease(f, wf(scene, 2, 'nothing') - 1, 6) }}>, nothing higher</span></Label>
      <Eq x={1000} y={615} size={92} parts={[[<Frac key="a" n="37" d="216" size={92} t={L4} td={wf(scene, 3, 'two hundred')} color={OK} />, L4]]} />
      <Chip x={1250} y={675} center={false} start={wf(scene, 3, 'choice')} color={OK} size={64}>Choice C ✓</Chip>
      <Chime start={chime} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(7).map((i) => at(scene, i));
  const how = wf(scene, 0, 'how many');
  const heads: [number, string][] = [[370, 'one 4'], [1010, 'two 4s'], [1600, 'three 4s']];
  // the 4 (then the "?") steps through the three places, 18+ frames each, and rests on its first spot
  const hop = (a: number, step: number) => (f < a ? 0 : Math.floor((f - a) / step) % 3);
  const any = wf(scene, 1, 'any'), ways = wf(scene, 3, 'three ways');
  const p1 = f < any + 60 ? hop(any, 20) : 0;
  const p2 = f < ways + 60 ? 2 - hop(ways, 20) : 2;
  const row = (cx: number, vals: number[]) => vals.map((v, i) => <Die key={i} x={cx + (i - 1) * 150} y={311} size={124} v={v} col={VIO} />);
  const opts = (cx: number, t: number[]) => <Eq x={cx} y={394} center size={52} parts={[['? =', t[0]], ['1,', t[0]], ['2', t[1]], ['or 3', t[2]]]} />;
  const fac = (x: number, t: number, name: string) => <><Label x={x} y={465} start={t} size={80}>3</Label><Label x={x} y={560} start={t} size={48} color={C.muted}>{name}</Label></>;
  const x3 = wf(scene, 3, 'three numbers');
  const s1 = wf(scene, 2, 'twenty seven'), s2 = wf(scene, 3, 'nine'), s3 = wf(scene, 4, 'one');
  const sum = wf(scene, 5, 'thirty seven');
  const two = wf(scene, 6, 'two');
  return (
    <>
      <Win to={L[1]}>
        <Block cx={960} cy={500} u={52} n={4} shell={TG} sub={null} />
        <Label x={960} y={740} size={60} color={OK}>37 good rolls</Label>
      </Win>
      <Win to={L[6]}>
        {heads.map(([x, t], i) => <Chip key={t} x={x} y={130} start={how + i * 8} color={VIO} size={54}>{t}</Chip>)}
        <Win from={L[1]}>
          <Stage>{row(370, [0, 1, 2].map((i) => (i === p1 ? 4 : 0)))}</Stage>
          {opts(370, [wf(scene, 1, 'one', 1), wf(scene, 1, 'two'), wf(scene, 1, 'three', 1)])}
          {fac(150, wf(scene, 2, 'three dice'), 'which die')}
          {fac(385, wf(scene, 2, 'three', 1), 'number')}
          {fac(600, wf(scene, 2, 'three', 2), 'number')}
          <Label x={267} y={465} start={wf(scene, 2, 'times')} size={80}>×</Label>
          <Label x={492} y={465} start={wf(scene, 2, 'times', 1)} size={80}>×</Label>
          <Label x={370} y={645} start={s1} size={80} color={OK}>= 27</Label>
        </Win>
        <Win from={L[3]}>
          <Stage>{row(1010, [0, 1, 2].map((i) => (i === p2 ? 0 : 4)))}</Stage>
          {opts(1010, [x3, x3, x3])}
          {fac(885, ways, 'which die')}
          {fac(1125, x3, 'number')}
          <Label x={1005} y={465} start={wf(scene, 3, 'times')} size={80}>×</Label>
          <Label x={1010} y={645} start={s2} size={80} color={OK}>= 9</Label>
        </Win>
        <Win from={L[4]}>
          <Stage>{row(1600, [4, 4, 4])}</Stage>
          <Label x={1600} y={645} start={s3} size={80} color={OK}>1</Label>
        </Win>
        <Eq x={960} y={758} center size={76} parts={[['27', L[5]], ['+ 9', wf(scene, 5, 'nine')], ['+ 1', wf(scene, 5, 'one')], ['=', sum], ['37', sum, OK]]} />
        <Tick x={1310} y={800} start={sum} />
      </Win>
      <Win from={L[6]}>
        <Label x={960} y={170} size={72}>Lots of dice? Use the first way.</Label>
        <Stage>{range(8).map((i) => <Die key={i} x={960 + (i - 3.5) * 165} y={370} size={128} v={0} />)}</Stage>
        <Chip x={640} y={530} start={two} color={VIO} size={64}>4 or less</Chip>
        <Label x={960} y={530} start={wf(scene, 6, 'subtraction')} size={90}>−</Label>
        <Chip x={1280} y={530} start={wf(scene, 6, 'counts')} color={RED} size={64}>3 or less</Chip>
        <Label x={960} y={700} start={two} size={60}>two counts<span style={{ opacity: ease(f, wf(scene, 6, 'and') - 1, 6) }}>, one subtraction</span></Label>
      </Win>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(7).map((i) => at(scene, i));
  const PX = 470, PY = 610, TX = 960;
  const frac = (n: string, d: string, t: number, n2?: string, t2 = INF) => (
    <Eq x={TX} y={395} size={72} parts={[[<Frac key="a" n={n} d={d} size={72} />, t], ...(n2 ? [['=', t2] as Part, [<Frac key="b" n={n2} d="216" size={72} t={t2} td={t2 + 18} />, t2] as Part] : [])]} />
  );
  // starts chosen so every red line stays up 2 s; B's picture and chip switch on the spoken "B"
  const tB = wf(scene, 2, 'b');
  const roll3 = wf(scene, 2, 'but here');
  const skip = wf(scene, 3, 'skips');
  return (
    <>
      <Choices x={210} y={125} w={280} gap={25} size={48} hot={[[0, 0, tB], [1, tB, L[3]], [3, L[3], L[5]], [4, L[5], INF]]} />
      <Label x={960} y={300} size={52}>We want: <span style={{ color: VIO }}>at least one 4, nothing higher</span></Label>
      <Win to={tB}>
        <Block cx={PX} cy={PY} u={62} n={3} shell={TR} sub={TR} />
        {frac('1', '8', wf(scene, 0, 'one over'), '27', wf(scene, 0, 'twenty seven'))}
        <Label x={TX} y={610} center={false} start={wf(scene, 1, 'every die')} size={60}>every die is 3 or less</Label>
        <Label x={TX} y={710} center={false} start={wf(scene, 1, 'none') - 10} size={60} color={RED}>no 4 anywhere!</Label>
      </Win>
      <Win from={tB} to={L[3]}>
        <Stage>{[0, 1, 2].map((i) => <Die key={i} x={PX + (i - 1) * 210} y={PY} size={160} v={i === 0 ? 4 : 0} col={VIO} o={i === 0 ? 1 : 0.25 + 0.75 * ease(f, roll3, 10)} />)}</Stage>
        {frac('1', '6', wf(scene, 2, 'one over'))}
        <Label x={TX} y={610} center={false} start={wf(scene, 2, 'one die')} size={60}>one die alone shows a 4</Label>
        <Label x={TX} y={710} center={false} start={roll3} size={60} color={RED}>but we roll 3 dice!</Label>
      </Win>
      <Win from={L[3]} to={L[5]}>
        <Block cx={PX} cy={PY} u={53} n={4} sub={mix(TV, TR, ease(f, skip, 12))} />
        {frac('8', '27', wf(scene, 3, 'eight'), '64', wf(scene, 3, 'sixty four'))}
        <Label x={TX} y={575} center={false} start={skip} size={60} color={RED}>forgot to subtract!</Label>
        <Win from={L[4]}><Dice x={TX + 210} y={740} gap={160} size={124} d={[[3, wf(scene, 4, 'three')], [1, wf(scene, 4, 'one')], [2, wf(scene, 4, 'two')]]} /></Win>
        <Label x={TX + 470} y={709} center={false} start={wf(scene, 4, 'the largest')} size={56} color={RED}>largest: only 3</Label>
      </Win>
      <Win from={L[5]}>
        <Dice x={PX} y={PY} gap={210} size={160} d={[[4, 0, VIO], [6, wf(scene, 6, 'six'), RED, wf(scene, 6, 'largest'), RED], [1, wf(scene, 6, 'one')]]} />
        {frac('91', '216', wf(scene, 5, 'ninety one'))}
        <Label x={TX} y={610} center={false} start={wf(scene, 5, 'at least')} size={60}>at least one die shows a 4</Label>
        <Label x={TX} y={710} center={false} start={wf(scene, 6, 'largest')} size={60} color={RED}>but the largest is <span style={{ opacity: ease(f, wf(scene, 6, 'six', 1) - 1, 6) }}>6!</span></Label>
      </Win>
    </>
  );
};

const VQ: React.FC<{ y: number; w: number; size: number; m1?: number; m2?: number }> = ({ y, w, size, m1 = 1e6, m2 = 1e6 }) => (
  <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 44px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Three fair <span style={{ whiteSpace: 'nowrap' }}>six-sided</span> dice are rolled. What is the probability that the <Mark on={m1}><b style={{ fontWeight: 900 }}>smallest</b></Mark> number rolled is <Mark on={m2}>exactly 2</Mark>?
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = wf(scene, 0, 'smallest');
  const dip = Math.sin(Math.max(0, f - t) / 6) * 8;
  return (
    <>
      <VQ y={150} w={1800} size={60} m1={t} m2={wf(scene, 1, 'exactly two')} />
      <Stage>
        <Die x={660} y={600} size={210} v={0} />
        <Die x={960} y={600} size={140} v={0} ring={f >= t ? GRN : undefined} />
        <Die x={1260} y={600} size={210} v={0} />
        {f >= t && <path d={`M 960 ${405 + dip} L 960 ${490 + dip} M 930 ${460 + dip} L 960 ${492 + dip} L 990 ${460 + dip}`} stroke={GRN} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, t - 1, 6)} />}
      </Stage>
      <Chip x={960} y={735} start={wf(scene, 1, 'exactly two')} color={GRN} size={64}>exactly 2?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VQ y={150} w={1240} size={60} />
    <Dice x={680} y={640} gap={240} size={180} d={Q3} />
    <Countdown scene={scene} seconds={5} x={1600} y={500} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(5).map((i) => at(scene, i));
  const u = 41;
  const x1 = wf(scene, 0, 'two or more'), x2 = wf(scene, 2, 'every die');
  const s5 = [0, 1, 2].map((k) => wf(scene, 1, 'five', k)), s4 = [0, 1, 2].map((k) => wf(scene, 2, 'four', k));
  const t125 = wf(scene, 1, 'one hundred'), t64 = wf(scene, 2, 'sixty four'), t61 = wf(scene, 3, 'sixty one');
  const out = wf(scene, 2, 'take');
  const p = ease(f, out + 8, 34);
  const cx = 460 - 180 * ease(f, out - 7, 20);
  const grow = (x: number, y: number, z: number) => Number(f >= (z > 0 ? s5[2] + z * 5 : y > 0 ? s5[1] + y * 4 : s5[0] + x * 2));
  const chime = wf(scene, 4, 'brilliant') + 12;
  const each = wf(scene, 0, 'five choices');
  return (
    <>
      <CornerConfetti start={chime} seed={9} />
      <Stage>
        {range(6).map((k) => <Die key={k} x={110 + k * 140} y={205} size={104} v={k + 1} col={k === 1 ? GRN : INK} strike={k === 0 ? ease(f, x1, 10) : k === 1 ? ease(f, x2, 10) : 0} />)}
      </Stage>
      <Win to={L[1]}>
        <Dice x={460} y={500} gap={270} size={170} d={Q3} />
        {[190, 460, 730].map((x) => <Label key={x} x={x} y={620} start={each} size={50}>5 choices</Label>)}
      </Win>
      <Win from={L[1]}>
        <Block cx={cx} cy={530} u={u} n={5} shell={mix(TV, TG, ease(f, t61, 12))} sub={mix(TV, TR, ease(f, out - 5, 12))} off={slide(u, 440, p, 20)} o={grow} />
        <Win to={out - 6}><Label x={460} y={755} start={t125} size={64} color={VIO}>125 rolls</Label></Win>
        <Label x={720} y={755} start={t64} size={64} color={RED}>64</Label>
        <Label x={280} y={755} start={t61} size={64} color={OK}>61</Label>
      </Win>
      {f < x2 ? <Chip x={1000} y={140} center={false} start={x1} color={VIO} size={54}>every die 2 or more</Chip>
        : <Chip x={1000} y={140} center={false} start={x2} color={RED} size={54}>every die 3 or more</Chip>}
      <Eq x={1000} y={258} parts={[['5', s5[0]], ['× 5', s5[1]], ['× 5', s5[2]], ['=', t125], ['125', t125, VIO]]} />
      <Eq x={1000} y={375} parts={[['4', s4[0]], ['× 4', s4[1]], ['× 4', s4[2]], ['=', t64], ['64', t64, RED]]} />
      <Eq x={1000} y={490} parts={[['125', L[3]], ['− 64', wf(scene, 3, 'sixty four'), RED], ['=', t61], ['61', t61, OK]]} />
      <Eq x={1000} y={615} size={92} parts={[[<Frac key="a" n="61" d="216" size={92} t={L[4]} td={wf(scene, 4, 'two hundred')} color={OK} />, L[4]]]} />
      <Tick x={1270} y={725} start={wf(scene, 4, 'brilliant')} />
      <Chime start={chime} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sub = wf(scene, 0, 'subtract'), three = wf(scene, 0, 'three or less'), cnt = wf(scene, 0, 'count');
  const bye = wf(scene, 2, 'watch'); // the 'below it' chip needs its 2 s first
  const u = 50, cy = 440;
  return (
    <>
      <Block cx={330} cy={cy} u={u} n={4} shell={TG} sub={null} />
      <Label x={330} y={150} start={wf(scene, 0, 'largest')} size={56} color={OK}>largest exactly 4</Label>
      <Label x={625} y={385} start={cnt} size={90}>=</Label>
      <Win from={cnt}><Block cx={920} cy={cy} u={u} n={4} /></Win>
      <Label x={920} y={150} start={wf(scene, 0, 'four or less')} size={56} color={VIO}>4 or less</Label>
      <Label x={1215} y={385} start={sub} size={90}>−</Label>
      <Win from={three}><Block cx={1510} cy={cy} u={u} n={3} shell={TR} sub={TR} /></Win>
      <Label x={1510} y={150} start={three} size={56} color={RED}>3 or less</Label>
      <Chip x={330} y={690} start={wf(scene, 1, 'any largest')} color={OK} size={54}>any largest</Chip>
      <Chip x={920} y={690} start={wf(scene, 1, 'up to it')} color={VIO} size={54}>up to it</Chip>
      <Label x={1215} y={680} start={wf(scene, 1, 'take')} size={80}>−</Label>
      <Chip x={1510} y={690} start={wf(scene, 1, 'below')} color={RED} size={54}>below it</Chip>
      {f >= bye && <SignOff start={bye} text="Watch the biggest one!" />}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-atmost': AtMost,
  'sol1-subtract': Subtract,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: three dice 2, 4, 3 under a floating crown. No fraction, no cubes.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Crown', <>the <span style={{ color: RED }}>Top</span></>, 'Die']}>
    <svg viewBox="0 0 640 600" style={{ width: '100%', height: '100%' }}>
      <Crown x={320} y={95} k={1.7} />
      <Die x={110} y={400} v={2} size={185} rot={-8} />
      <Die x={320} y={350} v={4} size={185} col={VIO} />
      <Die x={530} y={400} v={3} size={185} rot={8} />
    </svg>
  </ThumbFrame>
);
