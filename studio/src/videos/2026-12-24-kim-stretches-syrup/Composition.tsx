import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-kim-stretches-syrup';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const STRONG = '#b45309';
const LIGHT = '#fcd34d';
const WATER = '#60a5fa';
const O_STRONG = '#ea580c';
const O_LIGHT = '#fdba74';
const SHARE = 0.18; // strong liquid in the barrel before the pause: off-scale, asserted in verify.py

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken phrase in line i. Hyphenated words stay whole ("five" never matches "twenty-five"). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.36, whiteSpace: 'nowrap', fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


/** "?" that turns into the result when it is spoken. */
const Swap: React.FC<{ b: string; when: number }> = ({ b, when }) => {
  const f = useCurrentFrame();
  return <span style={{ color: f >= when ? OK : VIO, fontWeight: 900 }}>{f >= when ? b : '?'}</span>;
};
const W = (t: string) => <span>{t}</span>;

// ---------- art ----------
const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o }} width={1920} height={1080}>{children}</svg>
);
/** Jug standing on y = by. No liter marks, every jug equally full. */
const Jug: React.FC<{ cx: number; by: number; h: number; col: string; start?: number; rot?: number; txt?: string; cross?: number }> = ({ cx, by, h, col, start = -99, rot = 0, txt, cross = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const w = h * 0.72, x = cx - w / 2, t = by - h;
  const s = Math.min(1.06, pop(f, start));
  const p = ease(f, cross, 10);
  return (
    <Svg>
      <g transform={`rotate(${rot} ${cx} ${by - h / 2}) translate(${cx} ${by}) scale(${s}) translate(${-cx} ${-by})`}>
        <path d={`M ${x + w} ${t + h * 0.42} q ${w * 0.38} ${h * 0.04} ${w * 0.3} ${h * 0.24} q ${-w * 0.06} ${h * 0.14} ${-w * 0.3} ${h * 0.12}`} fill="none" stroke={INK} strokeWidth={h * 0.055} strokeLinecap="round" />
        <rect x={cx - w * 0.22} y={t} width={w * 0.44} height={h * 0.36} rx={h * 0.04} fill={col} stroke={INK} strokeWidth={6} />
        <rect x={x} y={t + h * 0.26} width={w} height={h * 0.74} rx={h * 0.13} fill={col} stroke={INK} strokeWidth={6} />
        <rect x={x + w * 0.09} y={t + h * 0.33} width={w * 0.08} height={h * 0.17} rx={w * 0.04} fill="#fff" opacity={0.45} />
        {txt && <text x={cx} y={t + h * 0.65} textAnchor="middle" dominantBaseline="central" fontSize={Math.max(48, h * 0.26)} fontWeight={900} fill={col === STRONG ? '#fff' : INK}>{txt}</text>}
      </g>
      {p > 0 && <path d={`M ${cx - w * 0.6} ${t} L ${cx - w * 0.6 + w * 1.2 * p} ${t + h * p} M ${cx + w * 0.6} ${t} L ${cx + w * 0.6 - w * 1.2 * p} ${t + h * p}`} stroke={RED} strokeWidth={14} strokeLinecap="round" />}
    </Svg>
  );
};
/** Open barrel; `parts` = liquids from the bottom up, as shares of the height. */
const Barrel: React.FC<{ id: string; cx: number; top: number; w: number; h: number; parts: [number, string][]; q?: number; qs?: number }> = ({ id, cx, top, w, h, parts, q = INF, qs = 120 }) => {
  const f = useCurrentFrame();
  const l = cx - w / 2, r = cx + w / 2, b = w * 0.16, bot = top + h;
  const d = `M ${l} ${top} Q ${l - b} ${top + h / 2} ${l} ${bot} L ${r} ${bot} Q ${r + b} ${top + h / 2} ${r} ${top}`;
  const used = parts.reduce((a, [p]) => a + p, 0);
  let y = bot;
  return (
    <Svg>
      <defs><clipPath id={id}><path d={d + ' Z'} /></clipPath></defs>
      <path d={d + ' Z'} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        {parts.map(([p, c], i) => { y -= p * h; return <rect key={i} x={l - b} y={y} width={w + 2 * b} height={p * h + 1} fill={c} />; })}
      </g>
      <path d={d} fill="none" stroke="#7c5a3a" strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
      {f >= q && <text x={cx} y={top + ((1 - used) * h) / 2 + 6} textAnchor="middle" dominantBaseline="central" fontSize={qs * Math.min(1.1, pop(f, q))} fontWeight={900} fill={VIO}>?</text>}
    </Svg>
  );
};

// ---------- the scale: a liter above the target hangs up, a liter below hangs down; heights true to scale ----------
type Bar = { c: number; lvl?: number; v: number; col: string; at: number; end?: number; back?: number; labAt?: number; grey?: number; over?: number };
const Scale: React.FC<{ x0: number; y: number; u: number; n: number; pitch?: number; goal: string; goalAt?: number; bars: Bar[] }> = ({ x0, y, u, n, pitch = 126, goal, goalAt = -99, bars }) => {
  const f = useCurrentFrame();
  const w = pitch - 16;
  return (
    <Svg>
      {bars.map((b, i) => {
        const g = ease(f, b.at, 9) * (1 - ease(f, b.end ?? INF, 10) * (1 - ease(f, b.back ?? INF, 10)));
        if (g <= 0) return null;
        const H = Math.abs(b.v) * u, off = (b.lvl ?? 0) * H, x = x0 + b.c * pitch + 8, h = H * g;
        const top = b.v > 0 ? y - off - h : y + off;
        const gr = ease(f, b.grey ?? INF, 10), ov = ease(f, b.over ?? INF, 10);
        return (
          <g key={i} opacity={1 - 0.7 * gr}>
            <rect x={x + 3} y={top + 3} width={w - 6} height={Math.max(0, h - 6)} rx={12} fill={b.col} stroke={ov > 0.5 ? RED : b.v > 0 ? GRN : VIO} strokeWidth={ov > 0.5 ? 9 : 6} />
            <text x={x + w / 2} y={top + h / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={50} fontWeight={900} fill={b.col === STRONG || b.col === O_STRONG ? '#fff' : INK} opacity={ease(f, b.labAt ?? b.at + 5, 6) * (g > 0.9 ? 1 : 0)}>{b.v > 0 ? '+' : '−'}{Math.abs(b.v)}</text>
          </g>
        );
      })}
      <line x1={x0 - 30} y1={y} x2={x0 - 30 + (n * pitch + 60) * ease(f, goalAt, 14)} y2={y} stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={ease(f, goalAt, 4)} />
      <g opacity={ease(f, goalAt, 8)}>
        <rect x={x0 - 196} y={y - 38} width={150} height={76} rx={38} fill={INK} />
        <text x={x0 - 121} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill="#fff">{goal}</text>
      </g>
    </Svg>
  );
};
const row = (n: number, v: number, col: string, from: number, gap = 0, extra: Partial<Bar> = {}): Bar[] =>
  Array.from({ length: n }, (_, c) => ({ c, v, col, at: from + c * gap, ...extra }));

// ---------- question card, choices, the jug row ----------
const box: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 700, lineHeight: 1.35 };
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number }> = ({ x = 60, y, w, sz }) => (
  <div style={{ ...box, left: x, top: y, width: w, fontSize: sz }}>
    Kim has 5 liters of syrup that is 40% sugar. She can add any amounts of water and of a syrup that is 10% sugar. What is the greatest number of liters of 25% sugar syrup she can make?
  </div>
);
const VCard: React.FC<{ x?: number; y: number; w: number; sz: number; t?: number[] }> = ({ x = 60, y, w, sz, t = [-99, -99, -99] }) => {
  const f = useCurrentFrame();
  const o = (i: number) => ({ opacity: ease(f, t[i], 10) });
  return (
    <div style={{ ...box, left: x, top: y, width: w, fontSize: sz }}>
      <span style={o(0)}>Omar has 6 liters of a drink that is 50% juice. </span>
      <span style={o(1)}>He can add any amounts of water and of a drink that is 20% juice. </span>
      <span style={o(2)}>What is the greatest number of liters of 30% juice drink he can make?</span>
    </div>
  );
};
const VAL = ['5', '8', '10', '15', '20'];
/** Fixed-width chips, so the row never shifts. `red` = [chip, from, to]. */
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; red?: [number, number, number][] }> = ({ x, y, pulses = [], red = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const r = red.some(([c, a, b]) => c === i && f >= a && f < b);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 252, top: y, width: 230, height: 86, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, background: r ? RED : C.card, color: r ? '#fff' : INK, border: `4px solid ${r ? RED : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, fontSize: 54, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ color: r ? '#fff' : VIO }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </>
  );
};

type Lb = [string, number, string?][]; // successive texts of one label slot: [text, from, colour]
const Slot: React.FC<{ x: number; y: number; t: Lb }> = ({ x, y, t }) => {
  const f = useCurrentFrame();
  const i = t.filter(([, a]) => f >= a).length - 1;
  if (i < 0) return null;
  const [s, a, c = INK] = t[i];
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(-50%) scale(${1 + 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 20)))})`, fontSize: 48, lineHeight: '54px', fontWeight: 900, color: c, opacity: i ? 1 : ease(f, a, 8) }}>{s}</div>;
};
type FigP = { id: string; x: number; pitch: number; y: number; h: number; cols: [string, string]; starts?: number[]; top: [Lb, Lb, Lb, Lb]; low: [Lb, Lb, Lb, Lb]; q?: number };
/** Strong jug + water jug + light jug → barrel, two label lines under each. */
const Figure: React.FC<FigP> = ({ id, x, pitch, y, h, cols, starts = [-99, -99, -99], top, low, q = -99 }) => {
  const f = useCurrentFrame();
  const X = (i: number) => x + i * pitch;
  return (
    <>
      {[cols[0], WATER, cols[1]].map((c, i) => <Jug key={i} cx={X(i)} by={y + h} h={h} col={c} start={starts[i]} />)}
      {['+', '+', '→'].map((s, i) => <div key={i} style={{ position: 'absolute', left: X(i) + pitch / 2 + 6, top: y + h / 2 - 40, transform: 'translateX(-50%)', fontSize: 72, lineHeight: '80px', fontWeight: 900, color: C.muted, opacity: ease(f, starts[Math.min(2, i + 1)], 8) }}>{s}</div>)}
      <Barrel id={id} cx={X(3)} top={y} w={h * 0.95} h={h} parts={[[SHARE, cols[0]]]} q={q} qs={h * 0.5} />
      {top.map((t, i) => <Slot key={i} x={X(i)} y={y + h + 12} t={t} />)}
      {low.map((t, i) => <Slot key={i} x={X(i)} y={y + h + 66} t={t} />)}
    </>
  );
};
const Z = -99;
const NTS: Lb = [['not to scale', Z, C.muted]];
const KIM = { cols: [STRONG, LIGHT] as [string, string], top: [[['40% sugar', Z]], [['water', Z]], [['10% sugar', Z]], [['25% sugar', Z]]] as FigP['top'], low: [[['5 L', Z]], [['any amount', Z]], [['any amount', Z]], NTS] as FigP['low'] };
const OMAR = { cols: [O_STRONG, O_LIGHT] as [string, string], top: [[['50% juice', Z]], [['water', Z]], [['20% juice', Z]], [['30% juice', Z]]] as FigP['top'], low: [[['6 L', Z]], [['any amount', Z]], [['any amount', Z]], NTS] as FigP['low'] };

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const far = wf(scene, 0, 'far'), five = wf(scene, 0, 'five');
  const p = ease(f, 6, 62);
  const stream = ease(f, 0, 6) * (1 - ease(f, 66, 8));
  const top = 350, h = 480, cx = 960;
  return (
    <>
      <Svg o={stream}><rect x={cx - 48} y={300} width={24} height={top + h - 300 - 8} rx={10} fill={STRONG} /></Svg>
      <Barrel id="kss-in" cx={cx} top={top} w={440} h={h} parts={[[Math.max(0.02, SHARE * p), STRONG]]} q={far} qs={230} />
      <Svg o={stream}><rect x={cx - 48} y={300} width={24} height={top + h * (1 - SHARE * p) - 300} rx={10} fill={STRONG} /></Svg>
      <Jug cx={cx - 155} by={375} h={240} col={STRONG} rot={105} />
      <Label x={430} y={220} start={-99} size={64} weight={900}>Kim's syrup</Label>
      <Label x={1270} y={740} center={false} start={five} size={76} weight={900} color={STRONG}>5 liters</Label>
      <Label x={1270} y={370} center={false} start={4} size={48} color={C.muted}>not to scale</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const a = wf(scene, 1, 'five'), b = wf(scene, 2, 'water'), c = wf(scene, 2, 'of a', 1), t = wf(scene, 3, 'twenty-five');
  const any = wf(scene, 2, 'any');
  return (
    <>
      <QCard y={130} w={1800} sz={50} />
      <ChoiceRow x={341} y={396} pulses={['five', 'eight', 'ten', 'fifteen', 'twenty'].map((w) => wf(scene, 4, w))} />
      <Figure id="kss-q" x={270} pitch={450} y={515} h={200} cols={KIM.cols} starts={[a, Math.max(any, b), c]} q={wf(scene, 3, 'greatest')}
        top={[[['40% sugar', wf(scene, 1, 'forty')]], [['water', b]], [['10% sugar', wf(scene, 2, 'ten')]], [['25% sugar', t]]]}
        low={[[['5 L', a]], [['any amount', b + 8]], [['any amount', c + 8]], NTS]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = wf(scene, 0, 'forty', 0, 0, 1);
  return (
    <>
      <QCard y={130} w={1800} sz={48} />
      <ChoiceRow x={341} y={375} />
      <Figure id="kss-a" x={190} pitch={330} y={500} h={190} cols={KIM.cols}
        top={[KIM.top[0], KIM.top[1], KIM.top[2], KIM.top[3]]}
        low={[[['5 L', Z], ['only 5 L', wf(scene, 1, 'only'), RED]], [['any amount', Z], ['no sugar', wf(scene, 0, 'no sugar'), RED], ['any amount', wf(scene, 1, 'water'), VIO]], [['any amount', Z], ['any amount', wf(scene, 1, 'light'), VIO]], NTS]} />
      <Svg>
        {Array.from({ length: 100 }, (_, i) => {
          const on = i < 40 && f >= g + Math.floor(i / 10) * 4;
          return <circle key={i} cx={1412 + (i % 10) * 31} cy={510 + (9 - Math.floor(i / 10)) * 31} r={12} fill={on ? STRONG : '#d9deea'} />;
        })}
      </Svg>
      <Label x={1796} y={550} start={g} size={64} weight={900} color={STRONG}>40</Label>
      <Label x={1796} y={630} start={wf(scene, 0, 'hundred')} size={48} weight={900}>of 100</Label>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} w={1270} sz={48} />
    <ChoiceRow x={76} y={440} />
    <Figure id="kss-p1" x={210} pitch={320} y={552} h={160} {...KIM} />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

const Score: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const tag = wf(scene, 0, 'score');
  const five = wf(scene, 3, 'five');
  const js: [number, string, string, string, number, string][] = [[480, STRONG, 'strong syrup', '40', wf(scene, 1, 'forty'), '40%'], [960, LIGHT, 'light syrup', '10', wf(scene, 1, 'ten'), '10%'], [1440, WATER, 'water', '0', wf(scene, 1, 'zero'), '0%']];
  const ab = wf(scene, 2, 'above'), be = wf(scene, 2, 'below');
  return (
    <>
      <Win from={-20} to={L2 + 8}>
        {js.map(([x, c, n, v, t, pc]) => (
          <div key={n}>
            <Jug cx={x} by={700} h={290} col={c} />
            <Label x={x} y={722} start={Z} size={56} weight={900}>{n}</Label>
            {f >= tag && (
              <div style={{ position: 'absolute', left: x - 150, top: 190, width: 300, height: 170, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${f >= t ? VIO : '#cfd4e2'}`, textAlign: 'center', fontWeight: 900, ...fadeUp(f, tag, 10) }}>
                <div style={{ fontSize: 48, lineHeight: '58px', color: C.muted }}>score</div>
                <div style={{ fontSize: 84, lineHeight: '92px', color: VIO }}>{f >= t ? v : '?'}</div>
              </div>
            )}
            {f >= t && <Label x={x} y={545} start={t} size={64} weight={900} color={c === STRONG ? '#fff' : INK}>{pc}</Label>}
          </div>
        ))}
      </Win>
      <Win from={L2} to={INF}>
        <Label x={960} y={150} start={L2} end={L3} size={64} weight={900}>The batch must average <span style={{ color: VIO, opacity: ease(f, wf(scene, 2, 'twenty-five'), 6) }}>25</span></Label>
        <Scale x0={660} y={480} u={8} n={5} goal="25%" goalAt={L2 + 4} bars={[
          { c: 0, v: 15, col: STRONG, at: ab, labAt: wf(scene, 3, 'fifteen') },
          { c: 1, v: -15, col: LIGHT, at: be, labAt: INF, end: five - 4 },
          { c: 2, v: -25, col: WATER, at: be + 6, labAt: INF, end: five - 4 },
          ...row(5, 15, STRONG, five, 6).slice(1),
        ]} />
        <Label x={723} y={285} start={ab} end={five} size={50} color={STRONG} weight={900}>strong</Label>
        <Label x={849} y={612} start={be} end={five} size={48} weight={900}>light</Label>
        <Label x={975} y={692} start={be + 6} end={five} size={48} weight={900}>water</Label>
        <Label x={1330} y={380} center={false} start={ab} size={56} weight={900} color={GRN}>points above 25</Label>
        <Label x={1330} y={510} center={false} start={be} end={five} size={56} weight={900} color={VIO}>points below 25</Label>
        <EqSplit x={960} y={600} center size={84} lastColor={GRN} parts={[[T`5`, five], [T`\times\, 15`, wf(scene, 3, 'them')], [T`=75`, wf(scene, 3, 'seventy-five')], [W('points'), wf(scene, 3, 'points', 0, 0, 1)]]} />
      </Win>
    </>
  );
};

const Spend: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3), rev = at(scene, 5);
  const wt = wf(scene, 0, 'water'), lt = wf(scene, 1, 'light'), ch = wf(scene, 2, 'cheaper');
  const n5 = wf(scene, 3, 'five'), less = wf(scene, 6, 'less'), all = wf(scene, 6, 'uses');
  const gone = { end: less, back: all };
  const price = (y: number, name: string, a: number, val: string, b: number, dim: boolean) => (
    <div style={{ opacity: dim ? 1 - 0.65 * ease(f, ch, 10) : 1 }}>
      <Label x={1000} y={y} center={false} start={a} size={56} weight={900}>{name}</Label>
      <Chip x={1480} y={y - 6} start={b} color={VIO} size={52}>{val} points</Chip>
    </div>
  );
  return (
    <>
      <Confetti x={1230} y={720} start={rev} seed={4} />
      <Chip x={575} y={150} center start={f < all ? Z : all} end={f < all ? less : INF} color={GRN} size={56}>75 points to spend</Chip>
      <Label x={575} y={262} start={f < all ? Z : all} end={f < all ? less : INF} size={50} weight={900} color={STRONG}>5 strong liters</Label>
      <Scale x0={260} y={460} u={8} n={5} goal="25%" bars={[
        ...row(5, 15, STRONG, Z).map((b, i) => (i === 4 ? { ...b, ...gone } : b)),
        { c: 0, v: -25, col: WATER, at: wt, labAt: wf(scene, 0, 'twenty-five'), grey: ch, end: L3 },
        { c: 1, v: -15, col: LIGHT, at: lt, labAt: wf(scene, 1, 'fifteen') },
        ...[0, 2, 3, 4].map((c, i): Bar => ({ c, v: -15, col: LIGHT, at: n5 + 6 + i * 7, ...(c === 4 ? gone : {}) })),
      ]} />
      <Label x={575} y={592} start={f < all ? n5 + 8 : all} end={f < all ? less : INF} size={50} weight={900}>5 light liters</Label>
      <Chip x={575} y={690} center start={wf(scene, 6, 'fewer')} end={all} color={RED} size={52}>fewer points</Chip>
      <Chip x={575} y={690} center start={all} color={GRN} size={52}>use it all</Chip>
      {price(160, '1 L of water', wt, '25', wf(scene, 0, 'twenty-five'), true)}
      {price(270, '1 L of light', lt, '15', wf(scene, 1, 'fifteen'), false)}
      <Chip x={1000} y={375} start={ch} end={L3 + 4} color={OK} size={52}>cheaper: more liters</Chip>
      <EqSplit x={1000} y={375} size={76} parts={[[T`75`, L3 + 6], [T`\div`, wf(scene, 3, 'divided')], [T`15`, wf(scene, 3, 'fifteen')], [T`=5`, n5]]} />
      <EqSplit x={1000} y={485} size={76} parts={[[T`5 + 5`, wf(scene, 4, 'five')], [T`=`, wf(scene, 4, 'is')], [<span key="s" style={{ fontSize: 80 }}><Swap b="10" when={rev} /></span>, wf(scene, 4, 'is')]]} />
      <Badge x={1230} y={720} value="10 L" start={rev} size={230} />
      <Chip x={1400} y={680} start={rev + 14} color={OK} size={58}>Choice C ✓</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

const hatch = `repeating-linear-gradient(45deg, rgba(255,255,255,0.45) 0 9px, transparent 9px 20px), ${GRN}`;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const x = 160, w = 1600, y = 225, h = 110;
  const ten = wf(scene, 0, 'ten'), t25 = wf(scene, 1, 'twenty-five'), t15 = wf(scene, 1, 'fifteen'), t30 = wf(scene, 2, 'thirty');
  const half = wf(scene, 3, 'half');
  const five = wf(scene, 3, 'five');
  const nw = wf(scene, 5, 'water');
  const cyl = (i: number, a: number) => f >= a && (
    <div key={i} style={{ position: 'absolute', left: 1220 + i * 131, top: 470, width: 124, height: 350, boxSizing: 'border-box', border: `5px solid ${INK}`, borderRadius: 14, overflow: 'hidden', background: '#f6e3cf', opacity: ease(f, a, 8) }}>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '10%', background: '#a16207' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: '10%', height: '30%', background: hatch, opacity: ease(f, t30, 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: INK }}>30%</div>
    </div>
  );
  return (
    <>
      <Label x={x} y={150} center={false} start={Z} size={52} weight={900}>the whole batch</Label>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${INK}`, overflow: 'hidden', background: '#fdf0bd' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '10%', background: '#a16207', opacity: ease(f, ten, 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: '#fff' }}>10%</div>
        <div style={{ position: 'absolute', left: '10%', top: 0, bottom: 0, width: `${15 * ease(f, wf(scene, 1, 'extra'), 16)}%`, background: hatch, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}><span style={{ opacity: ease(f, t15, 6) }}>15%</span></div>
      </div>
      <Label x={1000} y={y + 28} start={wf(scene, 0, 'light')} end={L[1]} size={52} color={C.muted}>pretend: all light syrup</Label>
      <Svg o={ease(f, t25, 8)}><line x1={x + w / 4} y1={y - 16} x2={x + w / 4} y2={y + h + 16} stroke={RED} strokeWidth={8} strokeLinecap="round" /></Svg>
      <Label x={x + w / 4 + 24} y={y + 24} center={false} start={t25} size={54} weight={900} color={RED}>25% sugar needed</Label>
      <Label x={x} y={350} center={false} start={t15} size={52} weight={900} color="#078a5b">extra needed: 15% of the batch</Label>

      <EqSplit x={x} y={430} size={60} parts={[[W('1 strong liter:'), wf(scene, 2, 'strong')], [T`40\%`, wf(scene, 2, 'forty')], [T`-\,10\%`, wf(scene, 2, 'ten')], [T`=30\%`, t30]]} lastColor="#078a5b" />
      <EqSplit x={x} y={512} size={58} parts={[[T`30\%`, L[3]], [W('of 5 L'), wf(scene, 3, 'five')], [T`=1\dfrac{1}{2}`, half], [W('L'), half]]} />
      <EqSplit x={x} y={674} size={58} parts={[[T`1\dfrac{1}{2}`, wf(scene, 4, 'half')], [W('L'), wf(scene, 4, 'half')], [T`=15\%`, wf(scene, 4, 'fifteen')], [W('of 10 L'), wf(scene, 4, 'ten')]]} lastColor={OK} />

      <Win from={-20} to={L[2]}>
        <Jug cx={560} by={810} h={330} col={LIGHT} txt={f >= ten ? '10%' : ''} />
        <Label x={795} y={600} center={false} start={wf(scene, 0, 'light')} size={64} weight={900}>light syrup</Label>
        <Label x={1165} y={600} center={false} start={wf(scene, 1, 'extra')} size={64} weight={900} color="#078a5b">+ extra sugar</Label>
      </Win>
      <Win from={L[2]} to={L[5]}>
        <Label x={1330} y={400} start={wf(scene, 2, 'strong')} end={five} size={50} weight={900} color={STRONG}>1 strong liter</Label>
        <Label x={1546} y={400} start={five} end={wf(scene, 4, 'bigger')} size={50} weight={900} color={STRONG}>5 strong liters</Label>
        <Label x={1546} y={400} start={wf(scene, 4, 'bigger')} size={50} weight={900} color={RED}>bigger needs more</Label>
        {cyl(0, wf(scene, 2, 'strong'))}
        {[1, 2, 3, 4].map((i) => cyl(i, five + i * 4))}
      </Win>
      <Win from={L[5]} to={INF}>
        <Jug cx={1360} by={620} h={200} col={WATER} cross={wf(scene, 5, "can't")} />
        <Label x={1510} y={440} center={false} start={nw} size={52} weight={900}>water</Label>
        <Label x={1510} y={510} center={false} start={wf(scene, 5, 'less')} size={50} color={RED} weight={900}>less sugar</Label>
        <Chip x={1546} y={636} center start={wf(scene, 5, 'ten')} color={OK} size={60}>limit: 10 L</Chip>
      </Win>
      <Chip x={1546} y={755} center start={wf(scene, 6, 'nothing')} color={VIO} size={48}>nothing bigger can work</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const toA = L[2] + 2, toE = L[3] + 14, toD = L[5] + 26; // the picture and the red chip switch together
  const three = wf(scene, 0, 'three'), lt = wf(scene, 1, 'light');
  const X = 1000;
  const sc = { x0: 270, y: 470, u: 8, n: 5, goal: '25%' };
  const inB = f < toA, inA = f >= toA && f < toE, inE = f >= toE && f < toD, inD = f >= toD;
  const ten = wf(scene, 5, 'ten'), over = wf(scene, 6, 'seventy-five'), q = wf(scene, 3, 'quarter'), sg = wf(scene, 4, 'forty');
  const two = wf(scene, 4, 'two');
  return (
    <>
      <ChoiceRow x={341} y={135} red={[[1, wf(scene, 0, 'b'), toA], [0, toA, toE], [4, toE, toD], [3, toD, INF]]} />
      {!inE && (
        <>
          <Label x={585} y={272} start={Z} size={50} weight={900} color={STRONG}>5 strong liters</Label>
          <Scale {...sc} bars={[
            ...row(5, 15, STRONG, Z),
            ...(inB ? row(3, -25, WATER, three, 5) : []),
            ...(inA ? row(5, -15, LIGHT, Z) : []),
            ...(inD ? [...row(5, -15, LIGHT, ten, 3), ...row(5, -15, LIGHT, ten + 15, 3, { lvl: 1, over })] : []),
          ]} />
        </>
      )}
      {inB && (
        <>
          <Label x={X} y={290} center={false} start={wf(scene, 0, 'only')} size={60} weight={900} color={RED}>only water</Label>
          <EqSplit x={X} y={390} size={68} parts={[[W('75 points'), wf(scene, 0, 'seventy-five')], [T`\to`, three - 4], [W('3 L'), three]]} />
          <EqSplit x={X} y={500} size={76} parts={[[T`5 + 3`, L[1]], [T`=8`, wf(scene, 1, 'eight')]]} lastColor={RED} />
          <Label x={X} y={620} center={false} start={lt} size={54} weight={900} color={OK}>light syrup goes further: 5 L</Label>
        </>
      )}
      {inA && (
        <>
          <Label x={585} y={612} start={Z} size={50} weight={900} color={RED}>5 liters added</Label>
          <Label x={X} y={330} center={false} start={toA} size={60} weight={900} color={RED}>only what Kim adds</Label>
          <Label x={X} y={470} center={false} start={wf(scene, 2, 'we')} size={60} weight={900}>we want the whole batch</Label>
          <Svg o={ease(f, wf(scene, 2, 'we'), 8)}><rect x={252} y={262} width={666} height={424} rx={30} fill="none" stroke={OK} strokeWidth={9} /></Svg>
        </>
      )}
      {inE && (
        <>
          <Win from={toE - 10} to={INF}>
            {f >= wf(scene, 3, 'five') && [0, 1, 2, 3].map((i) => (
              <div key={i} style={{ position: 'absolute', left: 340 + i * 312, top: 290, width: 300, height: 130, boxSizing: 'border-box', borderRadius: 18, border: `6px ${i ? 'dashed' : 'solid'} ${i ? '#a9b1c4' : INK}`, background: i ? '#fff' : '#a16207', color: i ? C.muted : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, opacity: ease(f, i ? q + (i - 1) * 5 : wf(scene, 3, 'five'), 8) }}>{i ? '5 L' : f >= wf(scene, 3, 'pure') ? '5 L sugar?' : '5 L'}</div>
            ))}
          </Win>
          <EqSplit x={960} y={450} center size={64} color={RED} parts={[[T`5`, wf(scene, 3, 'five', 0, 0, 1)], [T`=\dfrac{1}{4}`, q], [W('of 20'), wf(scene, 3, 'twenty', 0, 0, 1)]]} />
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ position: 'absolute', left: 340 + i * 118, top: 620, width: 106, height: 150, boxSizing: 'border-box', borderRadius: 14, border: `5px solid ${INK}`, background: i < 2 && f >= two ? '#a16207' : '#f6e3cf', color: i < 2 && f >= two ? '#fff' : INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>1 L</div>
          ))}
          <Label x={990} y={665} center={false} start={Z} end={sg} size={56} weight={900} color={STRONG}>Kim's 5 strong liters</Label>
          <EqSplit x={990} y={655} size={68} parts={[[T`40\%`, sg], [W('of 5 L'), wf(scene, 4, 'five')], [T`=2`, two], [W('L'), two]]} />
        </>
      )}
      {inD && (
        <>
          <Label x={585} y={722} start={ten} size={50} weight={900}>10 light liters</Label>
          <EqSplit x={X} y={330} size={68} parts={[[T`5 + 10 = 15`, ten]]} />
          <EqSplit x={X} y={450} size={72} parts={[[T`10 \times 15`, wf(scene, 5, 'light')], [T`=150`, wf(scene, 5, 'one')], [W('points'), wf(scene, 5, 'points')]]} />
          <Chip x={X} y={580} start={over} color={RED} size={62}>only 75 points ✗</Chip>
        </>
      )}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'six'), b = wf(scene, 1, 'water'), c = wf(scene, 1, 'of a', 1), t = wf(scene, 2, 'thirty');
  return (
    <>
      <Chip x={60} y={130} start={Z} color={GRN} size={54}>Your turn!</Chip>
      <VCard y={235} w={1800} sz={50} t={[Z, at(scene, 1), at(scene, 2)]} />
      <Figure id="kss-v" x={270} pitch={450} y={510} h={200} cols={OMAR.cols} starts={[a, b, c]} q={wf(scene, 2, 'greatest')}
        top={[[['50% juice', wf(scene, 0, 'fifty')]], [['water', b]], [['20% juice', wf(scene, 1, 'twenty')]], [['30% juice', t]]]}
        low={[[['6 L', a]], [['any amount', b + 8]], [['any amount', c + 8]], NTS]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={Z} color={GRN} size={50}>Your turn!</Chip>
    <VCard y={230} w={1270} sz={48} />
    <Figure id="kss-p2" x={210} pitch={320} y={552} h={160} {...OMAR} />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), rev = at(scene, 4);
  const s1 = wf(scene, 0, 'liter'), six = wf(scene, 0, 'six'), ch = wf(scene, 1, 'cheaper'), tw = wf(scene, 2, 'twelve');
  const wt = at(scene, 1), lt = wf(scene, 1, 'light');
  return (
    <>
      <Confetti x={1230} y={700} start={rev} seed={9} />
      <Scale x0={240} y={430} u={7} n={6} goal="30%" bars={[
        { c: 0, v: 20, col: O_STRONG, at: s1, labAt: wf(scene, 0, 'twenty') },
        ...row(6, 20, O_STRONG, six, 5).slice(1),
        { c: 0, v: -30, col: WATER, at: wt, labAt: wf(scene, 1, 'thirty'), grey: ch, end: L2 },
        { c: 1, v: -10, col: O_LIGHT, at: lt, labAt: wf(scene, 1, 'ten') },
        ...[0, 2, 3, 4, 5].map((c, i): Bar => ({ c, v: -10, col: O_LIGHT, at: tw + i * 3 })),
        ...row(6, -10, O_LIGHT, tw + 16, 3, { lvl: 1 }),
      ]} />
      <Label x={f < six ? 303 : 618} y={222} start={s1} size={50} weight={900} color={O_STRONG}>{f < six ? 'strong' : '6 strong liters'}</Label>
      <Label x={303} y={655} start={wt} end={L2} size={48} weight={900}>water</Label>
      <Label x={429} y={515} start={lt} end={tw} size={48} weight={900}>light</Label>
      <Label x={618} y={585} start={tw + 8} size={50} weight={900}>12 light liters</Label>
      <EqSplit x={1080} y={170} size={68} parts={[[T`6`, six], [T`\times\,20`, wf(scene, 0, 'them')], [T`=120`, wf(scene, 0, 'one')], [W('points'), wf(scene, 0, 'points')]]} lastColor={GRN} />
      <Chip x={1080} y={300} start={ch} end={L2 + 2} color={OK} size={54}>light is cheaper</Chip>
      <EqSplit x={1080} y={300} size={72} parts={[[T`120`, L2 + 3], [T`\div\,10`, wf(scene, 2, 'divided')], [T`=12`, tw]]} />
      <EqSplit x={1080} y={430} size={76} parts={[[T`6`, wf(scene, 3, 'six')], [T`+\,12`, wf(scene, 3, 'plus')], [T`=`, wf(scene, 3, 'makes')], [<span key="s" style={{ fontSize: 80 }}><Swap b="18" when={rev} /></span>, wf(scene, 3, 'makes')]]} />
      <Badge x={1230} y={700} value="18 L" start={rev} size={230} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const all = wf(scene, 0, 'all'), add = wf(scene, 0, 'add');
  const p = ease(f, all, 24), q = ease(f, wf(scene, 0, 'waters'), 24);
  return (
    <>
      {f < L1 && (
        <>
          <Jug cx={260} by={600} h={260} col={STRONG} txt="40%" />
          <Jug cx={260} by={840} h={200} col={LIGHT} txt="10%" start={add} />
          <Barrel id="kss-r" cx={680} top={300} w={400} h={530} parts={[[0.4 * p, STRONG], [0.4 * q, LIGHT]]} />
          <Label x={1020} y={360} center={false} start={wf(scene, 0, 'use')} size={64} weight={900} color={STRONG}>Use all the strong syrup</Label>
          <Label x={1020} y={520} center={false} start={add} size={64} w={820} weight={900}>Add what waters it down the least</Label>
        </>
      )}
      <Win from={L1 - 10} to={INF}>
        {f >= L1 && (
          <>
            <Scale x0={420} y={480} u={9} n={5} goal="25%" bars={[...row(5, 15, STRONG, Z), ...row(5, -15, LIGHT, Z)]} />
            <Label x={1150} y={375} center={false} start={wf(scene, 1, 'above')} size={64} weight={900} color={GRN}>points above</Label>
            <Label x={1150} y={440} center={false} start={wf(scene, 1, 'balance')} size={72} weight={900}>=</Label>
            <Label x={1150} y={520} center={false} start={wf(scene, 1, 'balance')} size={64} weight={900} color={VIO}>points below</Label>
          </>
        )}
      </Win>
      <SignOff start={at(scene, 2, 0.2)} text="Happy mixing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-score': Score,
  'sol1-spend': Spend,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the strong jug and the off-scale barrel with "?". No balance, no total.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Much', 'Can She', <span key="m" style={{ color: VIO }}>Make?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <Jug cx={115} by={600} h={260} col={STRONG} txt="5 L" />
      <Barrel id="kss-t" cx={475} top={60} w={260} h={540} parts={[[SHARE, STRONG]]} q={-99} qs={280} />
    </div>
  </ThumbFrame>
);
