import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-kim-no-wind';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // the wind when it helps
const RED = C.red; // the wind when it hurts
const VIO = C.violet; // Kim's own speed
const AMB = C.amber; // the middle speed
const OK = C.green;
const MET = '#8d9ab3';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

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

/** A group shown from `from` to `to`: hard cuts, so one picture replaces the next without a blank frame. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  return f < from || f >= to ? null : <>{children}</>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


const Svg: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o }} width={1920} height={1080}>{children}</svg>
);
/** Straight arrow from (x1, y) to (x2, y); `p` = how much of it is drawn. */
const Arrow: React.FC<{ x1: number; x2: number; y: number; color: string; p?: number; w?: number }> = ({ x1, x2, y, color, p = 1, w = 14 }) => {
  if (p <= 0.05) return null;
  const d = Math.sign(x2 - x1), tip = x1 + (x2 - x1) * p;
  return (
    <>
      <line x1={x1} y1={y} x2={tip - d * w * 1.6} y2={y} stroke={color} strokeWidth={w} />
      <polygon points={`${tip},${y} ${tip - d * w * 2},${y - w * 1.4} ${tip - d * w * 2},${y + w * 1.4}`} fill={color} />
    </>
  );
};

// ---------- the figure: Kim, the wind, the path ----------
/** Kim on her bike; (x, y) = the ground between the wheels. `roll` = pixels ridden, turns wheels and pedals. */
const Bike: React.FC<{ x: number; y: number; dir?: 1 | -1; s?: number; roll?: number }> = ({ x, y, dir = 1, s = 1, roll = 0 }) => {
  const a = roll / 30;
  const px = -4 + 11 * Math.cos(a), py = -32 + 11 * Math.sin(a);
  const wheel = (cx: number) => (
    <g transform={`translate(${cx} -30) rotate(${(a * 180) / Math.PI})`}>
      <circle r={27} fill="#fff" stroke={INK} strokeWidth={6} />
      {[0, 60, 120].map((d) => <line key={d} x1={-25} x2={25} y1={0} y2={0} stroke={MET} strokeWidth={2.5} transform={`rotate(${d})`} />)}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {wheel(-46)}{wheel(46)}
      <path d="M -46 -30 L -4 -32 L 30 -72 L -18 -70 L -46 -30 M -18 -70 L -4 -32 M 46 -30 L 28 -84 L 40 -88" stroke={VIO} strokeWidth={7} />
      <path d="M -30 -80 L -8 -80" stroke={INK} strokeWidth={8} />
      <path d={`M -18 -86 L ${10 + 4 * Math.cos(a)} ${-62 + 5 * Math.sin(a)} L ${px} ${py}`} stroke="#3b4a6b" strokeWidth={11} />
      <path d="M -18 -88 L 4 -126" stroke={AMB} strokeWidth={20} />
      <path d="M 4 -122 L 20 -100 L 38 -90" stroke="#f0b48a" strokeWidth={9} />
      <circle cx={14} cy={-150} r={17} fill="#f0b48a" />
      <path d="M -5 -152 A 19 19 0 0 1 33 -152 Z" fill={VIO} stroke={VIO} strokeWidth={4} />
    </g>
  );
};

/** Wind streaks drifting right between x0 and x1 (the wind always blows from home to the park). */
const Wind: React.FC<{ x0: number; x1: number; ys: number[]; color: string; n?: number; o?: number; len?: number; w?: number }> = ({ x0, x1, ys, color, n = 4, o = 1, len = 110, w = 7 }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  const L = x1 - x0 - len;
  return (
    <g opacity={o}>
      {ys.flatMap((y, r) => range(n).map((i) => {
        const p = ((((i + r * 0.45) / n) * L + 5 * f) % L) / L;
        const x = x0 + p * L;
        return (
          <g key={`${r}-${i}`} stroke={color} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={0.75 * Math.min(1, 6 * p, 6 * (1 - p))}>
            <path d={`M ${x} ${y} q ${len / 4} -14 ${len / 2} 0 t ${len / 2} 0`} />
            <path d={`M ${x + len - 14} ${y - 12} L ${x + len} ${y} L ${x + len - 16} ${y + 8}`} />
          </g>
        );
      }))}
    </g>
  );
};

const House: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-42} y={-70} width={84} height={70} fill="#fff" stroke={INK} strokeWidth={6} />
    <path d="M -58 -66 L 0 -118 L 58 -66 Z" fill="#c98a4b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-13} y={-42} width={26} height={42} fill={VIO} />
  </g>
);
const Tree: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-9} y={-50} width={18} height={50} fill="#9a6a3a" />
    <circle cx={0} cy={-84} r={42} fill="#58b368" /><circle cx={-24} cy={-62} r={26} fill="#6cc47b" /><circle cx={24} cy={-62} r={26} fill="#4aa35a" />
  </g>
);
const Lake: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y - 40 * s}) scale(${s})`}>
    <ellipse rx={58} ry={36} fill="#7cc4f5" stroke="#3c83f6" strokeWidth={5} />
    <path d="M -32 -8 q 10 -9 20 0 t 20 0 M -10 12 q 10 -9 20 0 t 20 0" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

/** Both rides on one path: top lane out (wind behind), bottom lane back (wind ahead). Equal lanes, no time scale. */
const Lanes: React.FC<{
  x0: number; x1: number; y: number; dy: number; s: number; t1?: number; t2?: number; lab1?: string; lab2?: string; wind?: boolean; lake?: boolean; glow?: [number, number]; gust?: [number, number]; dim2?: number; start1?: number; start2?: number;
}> = ({ x0, x1, y, dy, s, t1 = INF, t2 = INF, lab1 = 'with the wind: 20 min', lab2 = 'against it: 30 min', wind = true, lake = false, glow = [INF, INF], gust = [INF, INF], dim2 = INF, start1 = 0, start2 = 0 }) => {
  const f = useCurrentFrame();
  const g = f >= glow[0] ? ease(f, glow[0], 8) * (1 - ease(f, glow[1], 8)) : 0;
  const w = f >= gust[0] ? ease(f, gust[0], 8) * (1 - ease(f, gust[1], 8)) : 0;
  const d = 1 - 0.75 * ease(f, Math.min(dim2, 1e6), 10);
  const mid = (x0 + x1) / 2, m = 100 * s;
  const lane = (yy: number, dir: 1 | -1, st: number) => {
    const p = 60 * ease(f, st, 60);
    const bx = dir === 1 ? x0 + m + p : x1 - m - p;
    const c = wind ? (dir === 1 ? GRN : RED) : VIO;
    return (
      <>
        <line x1={x0} x2={x1} y1={yy + 5} y2={yy + 5} stroke={AMB} strokeWidth={24} strokeLinecap="round" opacity={0.75 * g} />
        <line x1={x0} x2={x1} y1={yy + 5} y2={yy + 5} stroke="#aab3c8" strokeWidth={10} strokeLinecap="round" />
        {wind && <Wind x0={x0 + 10} x1={x1 - 10} ys={[yy - 60, yy - 26]} color={c} n={5} w={6 + 5 * w} len={90} />}
        <Bike x={bx} y={yy} dir={dir} s={s} roll={p} />
      </>
    );
  };
  return (
    <>
      <Svg>
        <House x={x0 - 75} y={y + dy + 10} s={1.05} />
        {lake ? <Lake x={x1 + 80} y={y + dy + 10} /> : <Tree x={x1 + 75} y={y + dy + 10} s={1.05} />}
        {lane(y, 1, start1)}
        <g opacity={d}>{lane(y + dy, -1, start2)}</g>
      </Svg>
      <Chip x={mid} y={y - 82} center start={t1} color={wind ? GRN : VIO} soft size={48}>{lab1}</Chip>
      <div style={{ opacity: d }}><Chip x={mid} y={y + dy - 82} center start={t2} color={wind ? RED : VIO} soft size={48}>{lab2}</Chip></div>
    </>
  );
};

// ---------- question card, choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; lh?: number; m?: number[] }> = ({ x = 60, y = 122, w, sz = 48, lh = 1.3, m = [] }) => {
  const mk = (i: number, c: string) => (m[i] === undefined ? <span>{c}</span> : <Mark on={m[i]}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: lh }}>
      Kim bikes from home to the park in {mk(0, '20 minutes')} with the wind behind her. She bikes back the same way in {mk(1, '30 minutes')} with the wind against her. She pedals at {mk(2, 'the same steady effort')} both ways, and {mk(3, 'the wind is steady')}. How many minutes would the one-way trip take {mk(4, 'with no wind')}?
    </div>
  );
};
const VAL = [24, 25, 30, 48, 50];
/** Fixed-width chips, so nothing shifts. `hot` = [chip, from, to]: the trap being discussed. */
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; pulses?: number[]; greenAt?: number; hot?: [number, number, number][] }> = ({ x, y, w = 190, pulses = [], greenAt = INF, hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined || f <= pulses[i] || f >= pulses[i] + 30 ? 0 : Math.sin((Math.PI * (f - pulses[i])) / 30);
        const green = i === 0 && f >= greenAt;
        const red = hot.some(([c, a, b]) => c === i && f >= a && f < b);
        const col = green ? OK : red ? RED : p > 0.01 ? VIO : 'transparent';
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + 24), top: y, width: w, height: 80, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, background: green ? OK : red ? '#fdecec' : C.card, color: green ? '#fff' : INK, border: `5px solid ${col}`, borderRadius: 18, fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? 1 + 0.15 * Math.sin(Math.PI * Math.min(1, (f - greenAt) / 20)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : red ? RED : VIO }}>{'ABCDE'[i]}</span>{v}
            {green && <span style={{ position: 'absolute', right: -26, top: -30, width: 60, height: 60, borderRadius: '50%', background: '#fff', border: `5px solid ${OK}`, boxSizing: 'border-box', color: OK, fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</span>}
          </div>
        );
      })}
    </>
  );
};

// ---------- number line of speeds ----------
type Mk = { v: number; at: number; color: string; r?: number; num?: number };
const Line: React.FC<{ x0: number; u: number; max: number; y: number; marks: Mk[] }> = ({ x0, u, max, y, marks }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <line x1={x0} x2={x0 + max * u + 40} y1={y} y2={y} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <polygon points={`${x0 + max * u + 66},${y} ${x0 + max * u + 36},${y - 16} ${x0 + max * u + 36},${y + 16}`} fill={INK} />
      {range(max + 1).map((k) => <line key={k} x1={x0 + k * u} x2={x0 + k * u} y1={y - 16} y2={y + 16} stroke={INK} strokeWidth={6} />)}
      <text x={x0} y={y + 70} textAnchor="middle" fontSize={50} fontWeight={800} fill={MET}>0</text>
      {marks.map((m, i) => f >= m.at && (
        <g key={i}>
          <circle cx={x0 + m.v * u} cy={y} r={(m.r ?? 20) * Math.min(1.15, pop(f, m.at))} fill={m.color} stroke="#fff" strokeWidth={4} />
          {f >= (m.num ?? m.at) && <text x={x0 + m.v * u} y={y + 78} textAnchor="middle" fontSize={64} fontWeight={900} fill={m.color} opacity={ease(f, m.num ?? m.at, 6)}>{m.v}</text>}
        </g>
      ))}
    </Svg>
  );
};

// ---------- the path cut into blocks ----------
const SX = 210, SW = 1500;
const Blocks: React.FC<{ y: number; n: number; coarse?: number; cut?: number; fine: number }> = ({ y, n, coarse = 0, cut = INF, fine }) => {
  const f = useCurrentFrame();
  const ticks = (k: number, from: number, w: number, c: string) => range(k - 1).map((i) => {
    const s = from + ((i + 1) / k) * 24;
    return f >= s && <line key={`${k}-${i}`} x1={SX + ((i + 1) * SW) / k} x2={SX + ((i + 1) * SW) / k} y1={y} y2={y + 60} stroke={c} strokeWidth={w} />;
  });
  return (
    <Svg>
      <House x={105} y={y + 62} s={1.05} />
      <rect x={SX} y={y} width={SW} height={60} rx={6} fill="#cbbffb" stroke={VIO} strokeWidth={5} />
      {f >= fine && ticks(n, fine, n > 50 ? 3 : 4, '#fff')}
      {coarse > 0 && f >= cut && ticks(coarse, cut, 5, VIO)}
    </Svg>
  );
};
/** One ride under the strip: fills over [a, b], then splits into one piece per minute (`per` blocks each) at `split`. */
const Minutes: React.FC<{ y: number; h?: number; n: number; per: number; a: number; b: number; split: number; color: string; dark: string; rtl?: boolean }> = ({ y, h = 44, n, per, a, b, split, color, dark, rtl }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const p = ease(f, a, b - a), k = n / per, w = SW / k;
  return (
    <Svg>
      <rect x={rtl ? SX + SW * (1 - p) : SX} y={y} width={SW * p} height={h} fill={color} />
      {f >= split && range(k).map((i) => i % 2 === 0 && <rect key={i} x={rtl ? SX + SW - (i + 1) * w : SX + i * w} y={y} width={w} height={h} fill={dark} opacity={ease(f, split + i * 0.4, 6)} />)}
    </Svg>
  );
};
const GD = '#078a5b', RD = '#b52727';

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tBack = wf(scene, 0, 'then'), tHome = wf(scene, 0, 'home'), tStop = wf(scene, 0, 'stopped');
  const out = ease(f, 0, tBack - 4), back = ease(f, tBack, tHome + 16 - tBack);
  const there = f < tBack;
  const x = there ? 330 + 1180 * out : 1510 - 560 * back;
  const o = 1 - ease(f, tStop, 12);
  return (
    <>
      <Svg>
        <line x1={260} x2={1660} y1={706} y2={706} stroke="#aab3c8" strokeWidth={14} strokeLinecap="round" />
        <House x={170} y={712} s={1.5} /><Tree x={1760} y={712} s={1.6} />
        <Wind x0={240} x1={1680} ys={[250, 340, 430, 640]} color={there ? GRN : RED} n={5} len={150} w={9} o={o} />
        <Bike x={x} y={699} dir={there ? 1 : -1} s={1.5} roll={x} />
      </Svg>
      <Label x={950} y={230} start={wf(scene, 0, 'what if')} size={76} weight={900} color={AMB}>no wind = ?</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} m={[wf(scene, 0, 'twenty'), wf(scene, 1, 'thirty'), wf(scene, 2, 'same steady effort'), wf(scene, 2, 'wind is steady'), wf(scene, 3, 'with no wind')]} />
    <ChoiceRow x={430} y={452} pulses={[['twenty-four', 0], ['twenty-five', 0], ['thirty', 0], ['forty-eight', 0], ['fifty', 4]].map(([w, o]) => wf(scene, 4, w as string, 0, o as number))} />
    <Lanes x0={200} x1={1190} y={685} dy={135} s={0.68} t1={wf(scene, 0, 'twenty')} t2={wf(scene, 1, 'thirty')} start1={0} start2={at(scene, 1)} />
    <Chip x={1640} y={695} center start={wf(scene, 3, 'with no wind')} color={AMB} soft size={52}>no wind: ? min</Chip>
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = wf(scene, 2, 'adds'), tT = wf(scene, 2, 'takes away');
  const L3 = at(scene, 2);
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={430} y={452} />
      <Lanes x0={200} x1={1190} y={685} dy={135} s={0.68} t1={-99} t2={-99} start1={-99} start2={-99} glow={[wf(scene, 1, 'path'), wf(scene, 1, 'only')]} gust={[wf(scene, 1, 'wind changes'), L3]} />
      <Chip x={1640} y={695} center start={-99} end={L3} color={AMB} soft size={52}>no wind: ? min</Chip>
      <Label x={1620} y={580} start={tA} size={50}><span style={{ color: VIO }}>own speed</span> <span style={{ color: GRN }}>+ wind</span></Label>
      <Label x={1620} y={715} start={tT} size={50}><span style={{ color: VIO }}>own speed</span> <span style={{ color: RED }}>− wind</span></Label>
      <Svg>
        {f >= tA && <><Arrow x1={1460} x2={1680} y={670} color={VIO} p={ease(f, tA, 14)} /><Arrow x1={1684} x2={1784} y={670} color={GRN} p={ease(f, tA + 10, 14)} /></>}
        {f >= tT && <><Arrow x1={1784} x2={1564} y={805} color={VIO} p={ease(f, tT, 14)} /><Arrow x1={1460} x2={1560} y={805} color={RED} p={ease(f, tT + 10, 14)} /></>}
      </Svg>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1270} lh={1.25} />
    <ChoiceRow x={100} y={534} w={210} />
    <Lanes x0={190} x1={1130} y={728} dy={98} s={0.56} t1={-99} t2={-99} start1={-99} start2={-99} />
    <Countdown scene={scene} seconds={5} x={1610} y={500} tick={TICK} />
  </>
);

const Sol1Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [, L2, L3, L4] = [0, 1, 2, 3].map((i) => at(scene, i));
  const tHow = wf(scene, 0, 'how long'), tCut = wf(scene, 0, 'cut');
  const t120 = wf(scene, 1, 'one hundred twenty'), tUse = wf(scene, 1, 'use that many');
  const a20 = wf(scene, 1, 'twenty'), a30 = wf(scene, 1, 'thirty');
  const f6 = wf(scene, 2, 'six'), f4 = wf(scene, 3, 'four');
  const bx = 330 + 900 * ease(f, 0, 150);
  return (
    <>
      <Blocks y={250} n={120} coarse={12} cut={tCut} fine={tUse} />
      <Svg><Tree x={1812} y={312} s={1.05} /></Svg>
      <Label x={960} y={165} start={tHow} end={t120} size={60} color={VIO}>how long?</Label>
      <Label x={960} y={165} start={t120} size={60} weight={900} color={VIO}>120 blocks</Label>
      <Win from={-20} to={L3}>
        <Svg><Bike x={bx} y={760} s={1.5} roll={bx} /><line x1={210} x2={1710} y1={767} y2={767} stroke="#aab3c8" strokeWidth={12} strokeLinecap="round" /></Svg>
        <Win from={L2} to={L3}><div style={{ position: 'absolute', left: 200, top: 340, width: 1520, height: 500, background: C.bg }} /></Win>
        <Label x={960} y={370} start={L2} end={a20} size={60}>How many blocks?</Label>
        <Chip x={620} y={420} center start={a20} color={GRN} size={64}>20 min</Chip>
        <Chip x={1300} y={420} center start={a30} color={RED} size={64}>30 min</Chip>
        <Svg>
          {f >= t120 && <g opacity={ease(f, t120, 8)} stroke={MET} strokeWidth={9} strokeLinecap="round"><line x1={680} y1={530} x2={840} y2={640} /><line x1={1240} y1={530} x2={1080} y2={640} /></g>}
        </Svg>
        <Label x={960} y={440} start={wf(scene, 1, 'both')} size={52} color={MET}>both go into</Label>
        <Chip x={960} y={630} center start={t120} color={VIO} size={72}>120</Chip>
        <Label x={960} y={755} start={tUse} size={52}>our choice: any number both go into works</Label>
      </Win>
      {/* with the wind: one piece per minute */}
      <Label x={210} y={362} center={false} start={L3} size={52} color={GRN}>With the wind</Label>
      <Label x={1710 - 520} y={362} center={false} w={520} start={f6} size={48} color={GD}>1 piece = 1 minute</Label>
      <Minutes y={430} n={120} per={6} a={wf(scene, 2, 'rides')} b={f6 - 4} split={f6} color={GRN} dark={GD} />
      <EqSplit x={210} y={490} size={76} parts={[[T`120`, wf(scene, 2, 'one hundred')], [T`\div\, 20`, wf(scene, 2, 'twenty minutes')], [T`= 6`, f6], [<span key="u" style={{ color: GD }}>blocks per minute</span>, wf(scene, 2, 'blocks per minute')]]} />
      {/* against it */}
      <Label x={210} y={602} center={false} start={L4} size={52} color={RED}>Against the wind</Label>
      <Label x={1710 - 520} y={602} center={false} w={520} start={f4} size={48} color={RD}>1 piece = 1 minute</Label>
      <Minutes y={670} n={120} per={4} a={wf(scene, 3, "it's")} b={f4 - 4} split={f4} color={RED} dark={RD} rtl />
      <EqSplit x={210} y={730} size={76} parts={[[T`120`, wf(scene, 3, 'one hundred')], [T`\div\, 30`, wf(scene, 3, 'thirty minutes')], [T`= 4`, f4], [<span key="u" style={{ color: RD }}>blocks per minute</span>, wf(scene, 3, 'blocks per minute')]]} />
    </>
  );
};

const Sol1Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (v: number) => 260 + v * 200;
  const Y = 400;
  const t6 = wf(scene, 0, 'six', 0, -5), t4 = wf(scene, 0, 'four');
  const up = wf(scene, 1, 'up'), dn = wf(scene, 1, 'down'), mid = wf(scene, 1, 'middle');
  const t5 = wf(scene, 2, 'five', 0, 9); // words.json has "is five" bunched, see brief.md
  const tAns = at(scene, 4);
  const tA = wf(scene, 4, 'choice a', 1, 10);
  return (
    <>
      <Confetti x={960} y={640} start={tAns} seed={5} />
      <Svg><Wind x0={300} x1={1700} ys={[180, 250, 320]} color={MET} n={5} len={130} w={8} o={1 - ease(f, wf(scene, 0, 'away'), 20)} /></Svg>
      <Label x={250} y={500} center={false} start={-20} end={at(scene, 2)} size={50} color={MET}>speed, in blocks per minute</Label>
      <Line x0={260} u={200} max={7} y={Y} marks={[
        { v: 6, at: t6, color: GRN }, { v: 4, at: t4, color: RED }, { v: 5, at: mid, color: AMB, r: 26, num: t5 },
      ]} />
      <Label x={1510} y={175} start={wf(scene, 0, 'own speed plus')} size={50}><span style={{ color: VIO }}>own speed</span> <span style={{ color: GD }}>+ wind</span></Label>
      <Label x={1010} y={175} start={wf(scene, 0, 'own speed minus')} size={50}><span style={{ color: VIO }}>own speed</span> <span style={{ color: RED }}>− wind</span></Label>
      <Svg>
        {f >= up && <Arrow x1={X(5) + 6} x2={X(6)} y={330} color={GRN} p={ease(f, up, 16)} />}
        {f >= dn && <Arrow x1={X(5) - 6} x2={X(4)} y={330} color={RED} p={ease(f, dn, 16)} />}
      </Svg>
      <Label x={X(5)} y={248} start={wf(scene, 1, 'same amount')} size={48}>same size</Label>
      <Label x={X(5)} y={438} start={mid} end={t5} size={64} weight={900} color={AMB}>?</Label>
      <Label x={X(5)} y={500} start={t5} size={54} color="#b8740a">her own speed: 5 blocks per minute</Label>
      <EqSplit x={960} y={595} center size={88} lastColor={OK} parts={[[T`120`, wf(scene, 3, 'one hundred')], [T`\div\, 5`, wf(scene, 3, 'five')], [T`=`, wf(scene, 3, 'takes')], [T`24 \text{ minutes}`, tAns]]} />
      <ChoiceRow x={430} y={745} greenAt={tA} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(7).map((i) => at(scene, i));
  const BX = 420, BW = 1200;
  const bar = (y: number, n: number, c: string, first: number, all: number, txt: string) => (
    <>
      {f < all + (n - 1) * 8 && <div style={{ position: 'absolute', left: BX, top: y, width: BW, height: 90, boxSizing: 'border-box', border: `5px dashed ${MET}`, borderRadius: 14, background: '#fff' }} />}
      {range(n).map((i) => {
        const s = i === 0 ? first : all + (i - 1) * 8;
        return f >= s && <div key={i} style={{ position: 'absolute', left: BX + (i * BW) / n, top: y, width: BW / n, height: 90, boxSizing: 'border-box', border: '4px solid #fff', borderRadius: 14, background: c, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8) }}>{txt}</div>;
      })}
    </>
  );
  const w3 = wf(scene, 1, 'three trips'), w2 = wf(scene, 2, 'two trips');
  const tc = wf(scene, 3, 'its pushes');
  const c = ease(f, tc, 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 130 * (1 - ease(f, L[3] - 9, 18)) }}>
      <Svg>
        <Wind x0={90} x1={400} ys={[205, 255]} color={GRN} n={2} len={80} />
        <Wind x0={90} x1={400} ys={[405, 455]} color={RED} n={2} len={80} />
        <Bike x={245} y={300} s={0.85} roll={4 * f} /><Bike x={245} y={500} s={0.85} dir={-1} roll={4 * f} />
      </Svg>
      <Label x={BX} y={138} center={false} start={wf(scene, 0, 'an hour', 1)} size={50} color={GD}>1 hour with the wind</Label>
      <Label x={BX} y={338} center={false} start={wf(scene, 0, 'an hour', 1, 0, 1)} size={50} color={RED}>1 hour against the wind</Label>
      {bar(210, 3, GRN, wf(scene, 1, 'twenty'), w3, '20 min')}
      {bar(410, 2, RED, wf(scene, 2, 'thirty'), w2, '30 min')}
      <Label x={1755} y={222} start={w3} size={56} weight={900} color={GD}>3 trips</Label>
      <Label x={1755} y={422} start={w2} size={56} weight={900} color={RED}>2 trips</Label>
      </div>
      <Win from={L[3]} to={L[4]}>
        <Svg>
          <Arrow x1={440} x2={1000} y={690} w={22} color={c > 0.5 ? MET : GRN} p={ease(f, wf(scene, 3, 'helps'), 24)} />
          <Arrow x1={1600} x2={1040} y={690} w={22} color={c > 0.5 ? MET : RED} p={ease(f, wf(scene, 3, 'hurts'), 24)} />
        </Svg>
        <Label x={720} y={590} start={wf(scene, 3, 'helps')} size={54} color={GD}>helps for 1 hour</Label>
        <Label x={1320} y={590} start={wf(scene, 3, 'hurts')} size={54} color={RED}>hurts for 1 hour</Label>
        <Label x={1020} y={740} start={wf(scene, 3, 'equal times')} size={60} weight={900}>equal times{f >= tc ? ': the pushes cancel out' : ''}</Label>
      </Win>
      <Win from={L[4]} to={L[6]}>
        <EqSplit x={1020} y={570} center size={80} parts={[[T`3`, wf(scene, 4, 'three')], [T`+\, 2`, wf(scene, 4, 'plus')], [T`= 5`, wf(scene, 4, 'five')], [W('trips'), wf(scene, 4, 'five') + 6], [W('in 120 minutes'), wf(scene, 4, 'one hundred')]]} />
        <EqSplit x={1020} y={700} center size={88} lastColor={OK} parts={[[T`120`, wf(scene, 5, 'one hundred')], [T`\div\, 5`, wf(scene, 5, 'five')], [T`=`, wf(scene, 5, 'is')], [T`24 \text{ minutes}`, wf(scene, 5, 'twenty-four', 0, 6)]]} />
      </Win>
      <Win from={L[6]}>
        <div style={{ position: 'absolute', left: 300, top: 560, width: 1440, height: 250, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30 }} />
        <Label x={1020} y={590} start={L[6] - 20} size={58} weight={900} color={VIO}>When to use it</Label>
        <Label x={1020} y={690} start={wf(scene, 6, 'when both')} size={56}>when both times fit evenly into 1 hour</Label>
      </Win>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(6).map((i) => at(scene, i));
  const U = 24, X0 = 360; // px per minute in the bars
  const seg = (x: number, y: number, m: number, c: string, s: number, t: string, ts = s) => f >= s && (
    <div style={{ position: 'absolute', left: x, top: y, width: m * U * ease(f, s, 14), height: 84, boxSizing: 'border-box', border: '4px solid #fff', borderRadius: 14, background: c, color: '#fff', overflow: 'hidden', whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><span style={{ opacity: ease(f, ts, 6) }}>{t}</span></div>
  );
  const X = (v: number) => 260 + v * 200;
  const tFast = wf(scene, 3, 'with no wind', 0, 14); // before "faster", so it stays up 2 s
  return (
    <>
      <ChoiceRow x={430} y={130} hot={[[1, 0, L[3]], [2, L[3], L[4]], [3, L[4], L[5]], [4, L[5], INF]]} />
      {/* B: the average of the times */}
      <Win from={-20} to={L[1]}>
        <Lanes x0={460} x1={1450} y={400} dy={150} s={0.75} t1={-99} t2={-99} start1={-99} start2={-99} />
        <Label x={960} y={605} start={wf(scene, 0, 'average')} size={52} color={RED}>the average of the times</Label>
        <EqSplit x={960} y={690} center size={80} parts={[[T`(20`, wf(scene, 0, 'twenty')], [T`+\, 30)`, wf(scene, 0, 'thirty')], [T`\div\, 2 = 25`, wf(scene, 0, 'thirty', 0, 12)]]} />
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Label x={X0} y={270} center={false} start={L[1] - 20} size={54} color={GD}>the wind helps</Label>
        <Label x={X0} y={510} center={false} start={wf(scene, 1, 'hurts')} size={54} color={RED}>the wind hurts</Label>
        {seg(X0, 350, 20, GRN, L[1] - 20, '20 min', wf(scene, 1, 'twenty'))}
        {seg(X0, 590, 30, RED, wf(scene, 1, 'hurts'), '30 min', wf(scene, 1, 'thirty'))}
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Label x={X0} y={255} center={false} start={L[2] - 20} size={54}>2 windy trips<span style={{ color: RED, opacity: ease(f, wf(scene, 2, 'trips'), 8) }}>: 25 min each on average</span></Label>
        {seg(X0, 330, 20, GRN, L[2] - 20, '20 min')}
        {seg(X0 + 20 * U, 330, 30, RED, L[2] - 20, '30 min')}
        <Label x={X0} y={440} center={false} start={wf(scene, 2, 'two calm')} size={54} color={VIO}>2 calm trips<span style={{ opacity: ease(f, wf(scene, 2, 'calm') + 12, 8) }}>: each under 25 min</span></Label>
        {seg(X0, 515, 24, VIO, wf(scene, 2, 'two calm'), 'no wind')}
        {seg(X0 + 24 * U, 515, 24, VIO, wf(scene, 2, 'two calm') + 6, 'no wind')}
        {f >= wf(scene, 2, 'calm') + 12 && (
          <Svg o={ease(f, wf(scene, 2, 'calm') + 12, 8)}>
            <line x1={X0 + 48 * U} x2={X0 + 48 * U} y1={318} y2={620} stroke={INK} strokeWidth={5} strokeDasharray="12 10" />
            <line x1={X0 + 50 * U} x2={X0 + 50 * U} y1={318} y2={620} stroke={INK} strokeWidth={5} strokeDasharray="12 10" />
          </Svg>
        )}
        <Label x={1705} y={345} start={wf(scene, 2, 'calm') + 12} size={54} color={RED}>← longer</Label>
        <Chip x={640} y={690} center start={wf(scene, 2, 'average', 0, -8)} color={OK} size={56}>average the speeds ✓</Chip>
        <Chip x={1300} y={690} center start={wf(scene, 2, 'average', 0, -2)} color={RED} size={56}>not the times ✗</Chip>
      </Win>
      {/* C: her time against the wind */}
      <Win from={L[3]} to={L[4]}>
        <Label x={250} y={270} center={false} start={L[3] - 20} size={50} color={MET}>speed, in blocks per minute</Label>
        <Line x0={260} u={200} max={7} y={470} marks={[{ v: 4, at: L[3] - 20, color: RED }, { v: 5, at: wf(scene, 3, 'with no wind'), color: AMB, r: 26 }]} />
        <Label x={X(4) - 40} y={600} start={wf(scene, 3, 'time against')} size={54} color={RED}><span style={{ position: 'absolute', right: 0 }}>against the wind: 30 min</span></Label>
        <Svg>{f >= tFast && <Arrow x1={X(4) + 22} x2={X(5) - 26} y={400} color={OK} p={ease(f, tFast, 14)} />}</Svg>
        <Label x={X(4.5)} y={315} start={tFast} size={54} color={OK}>faster</Label>
        <Label x={X(5) - 40} y={600} center={false} start={tFast} size={54} color="#b8740a">no wind: under 30 min</Label>
      </Win>
      {/* D: there and back with no wind; the word times of "24 plus 24" are bunched, so fixed offsets (brief.md) */}
      <Win from={L[4]} to={L[5]}>
        <Lanes x0={460} x1={1450} y={400} dy={150} s={0.75} wind={false} lab1="no wind: 24 min" lab2="no wind: 24 min" t1={L[4] + 118} t2={L[4] + 146} start1={-99} start2={-99} dim2={wf(scene, 4, 'we want')} />
        <Label x={960} y={605} start={wf(scene, 4, 'round trip')} end={L[4] + 160} size={52} color={RED}>round trip, no wind</Label>
        <Label x={960} y={605} start={L[4] + 160} size={52} color={OK}>we want one way</Label>
        <EqSplit x={960} y={690} center size={80} parts={[[T`48`, wf(scene, 4, 'forty-eight')], [T`= 24`, L[4] + 118], [T`+\, 24`, L[4] + 138]]} />
      </Win>
      {/* E: there and back with the wind */}
      <Win from={L[5]}>
        <Lanes x0={460} x1={1450} y={400} dy={150} s={0.75} t1={L[5] + 104} t2={L[5] + 124} start1={-99} start2={-99} />
        <Label x={960} y={605} start={wf(scene, 5, 'round trip')} size={52} color={RED}>round trip, with wind</Label>
        <EqSplit x={960} y={690} center size={80} parts={[[T`50`, wf(scene, 5, 'fifty')], [T`= 20`, L[5] + 104], [T`+\, 30`, L[5] + 122]]} />
      </Win>
    </>
  );
};

const VCard: React.FC<{ w: number; sz: number }> = ({ w, sz }) => (
  <div style={{ position: 'absolute', left: 60, top: 230, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3 }}>
    Kim rides to a lake in 12 minutes with the wind, and back in 36&nbsp;minutes against it. Same effort, same steady wind. How many minutes would one way take with no wind?
  </div>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={-99} color={GRN} size={52}>Your turn!</Chip>
    <VCard w={1800} sz={54} />
    <Lanes x0={200} x1={1190} y={640} dy={150} s={0.75} lake lab1="with the wind: 12 min" lab2="against it: 36 min" t1={wf(scene, 0, 'twelve')} t2={wf(scene, 0, 'thirty-six')} start2={wf(scene, 0, 'back')} />
    <Chip x={1640} y={660} center start={wf(scene, 1, 'with no wind')} color={AMB} soft size={52}>no wind: ? min</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={-99} color={GRN} size={52}>Your turn!</Chip>
    <VCard w={1270} sz={50} />
    <Lanes x0={190} x1={1130} y={690} dy={132} s={0.66} lake lab1="with the wind: 12 min" lab2="against it: 36 min" t1={-99} t2={-99} start1={-99} start2={-99} />
    <Countdown scene={scene} seconds={5} x={1610} y={500} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(5).map((i) => at(scene, i));
  const X = (v: number) => 420 + v * 270;
  const t3 = wf(scene, 1, 'three'), t1 = wf(scene, 2, 'one block'), t2 = wf(scene, 3, 'two');
  const tM = wf(scene, 0, 'thirty-six', 0, 0, 1);
  const tN = wf(scene, 0, 'thirty-six', 0, 0, 2);
  return (
    <>
      <Confetti x={960} y={640} start={L[4]} seed={8} />
      <Blocks y={205} n={36} fine={wf(scene, 0, 'cut')} />
      <Svg><Lake x={1806} y={272} s={1.05} /></Svg>
      <Label x={960} y={130} start={tN} size={56} weight={900} color={VIO}>36 blocks</Label>
      <Win from={-20} to={L[1]}>
        <Chip x={620} y={400} center start={wf(scene, 0, 'twelve')} color={GRN} size={64}>12 min</Chip>
        <Chip x={1300} y={400} center start={wf(scene, 0, 'thirty-six')} color={RED} size={64}>36 min</Chip>
        <Label x={960} y={420} start={wf(scene, 0, 'both')} size={52} color={MET}>both go into</Label>
        <Svg>{f >= tM && <g opacity={ease(f, tM, 8)} stroke={MET} strokeWidth={9} strokeLinecap="round"><line x1={680} y1={510} x2={860} y2={620} /><line x1={1240} y1={510} x2={1060} y2={620} /></g>}</Svg>
        <Chip x={960} y={610} center start={tM} color={VIO} size={72}>36</Chip>
      </Win>
      <Minutes y={275} h={26} n={36} per={3} a={L[1]} b={t3 - 4} split={t3} color={GRN} dark={GD} />
      <Minutes y={307} h={26} n={36} per={1} a={L[2]} b={t1 - 4} split={t1} color={RED} dark={RD} rtl />
      <EqSplit x={210} y={345} size={70} parts={[[<span key="l" style={{ color: GD }}>With the wind:</span>, L[1]], [T`36`, wf(scene, 1, 'thirty-six')], [T`\div\, 12`, wf(scene, 1, 'over')], [T`= 3`, t3], [W('blocks per minute'), wf(scene, 1, 'blocks')]]} />
      <EqSplit x={210} y={440} size={70} parts={[[<span key="l" style={{ color: RED }}>Against it:</span>, L[2]], [T`36`, wf(scene, 2, 'thirty-six')], [T`\div\, 36`, wf(scene, 2, 'over')], [T`= 1`, t1], [W('block per minute'), wf(scene, 2, 'block per')]]} />
      <Win from={L[1]}>
        <Line x0={420} u={270} max={4} y={590} marks={[
          { v: 1, at: t1, color: RED }, { v: 3, at: t3, color: GRN }, { v: 2, at: t2, color: AMB, r: 26 },
        ]} />
        <Svg>
          {f >= t2 - 10 && <><Arrow x1={X(1) + 26} x2={X(2) - 32} y={552} w={9} color={MET} p={ease(f, t2 - 10, 12)} /><Arrow x1={X(3) - 26} x2={X(2) + 32} y={552} w={9} color={MET} p={ease(f, t2 - 10, 12)} /></>}
        </Svg>
        <EqSplit x={960} y={715} center size={88} lastColor={OK} parts={[[T`36`, wf(scene, 3, 'thirty-six')], [T`\div\, 2`, wf(scene, 3, 'two', 0, 0, 1)], [T`=`, wf(scene, 3, 'takes')], [T`18 \text{ minutes}`, L[4]]]} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = wf(scene, 0, 'adds'), tT = wf(scene, 0, 'takes away');
  return (
    <>
      <Svg>
        <Wind x0={210} x1={560} ys={[215, 285]} color={GRN} n={2} len={90} />
        <Wind x0={210} x1={560} ys={[425, 495]} color={RED} n={2} len={90} />
        <Bike x={385} y={330} roll={4 * f} /><Bike x={385} y={540} dir={-1} roll={4 * f} />
        <Arrow x1={620} x2={1060} y={270} w={22} color={VIO} p={ease(f, tA, 14)} /><Arrow x1={1066} x2={1266} y={270} w={22} color={GRN} p={ease(f, tA + 10, 14)} />
        <Arrow x1={1266} x2={826} y={480} w={22} color={VIO} p={ease(f, tT, 14)} /><Arrow x1={620} x2={820} y={480} w={22} color={RED} p={ease(f, tT + 10, 14)} />
      </Svg>
      <Label x={1570} y={238} start={tA} size={56}><span style={{ color: VIO }}>own speed</span> <span style={{ color: GD }}>+ wind</span></Label>
      <Label x={1570} y={448} start={tT} size={56}><span style={{ color: VIO }}>own speed</span> <span style={{ color: RED }}>− wind</span></Label>
      <Label x={960} y={585} start={wf(scene, 0, 'same speed')} size={54}>the wind changes her speed by the same amount</Label>
      <Chip x={620} y={690} center start={wf(scene, 1, 'average')} color={OK} size={60}>average the speeds ✓</Chip>
      <Chip x={1330} y={690} center start={wf(scene, 1, 'average') + 8} color={RED} size={60}>not the times ✗</Chip>
      <SignOff start={at(scene, 2)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-blocks': Sol1Blocks, 'sol1-middle': Sol1Middle, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: both rides, the wind, the two given times. No answer, no blocks.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Push', 'or', <span key="f" style={{ color: RED }}>Fight?</span>]}>
    <svg width={660} height={640} viewBox="0 0 660 640" style={{ overflow: 'visible' }}>
      {[0, 1].map((k) => {
        const c = k ? RED : GRN, y = 290 + k * 320;
        return (
          <g key={k}>
            {[0, 1, 2].map((i) => <path key={i} d={`M ${20 + 14 * i} ${y - 215 + i * 62} q 45 -26 90 0 t 90 0 m -26 -24 l 28 24 l -32 18`} stroke={c} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
            <line x1={10} x2={650} y1={y + 7} y2={y + 7} stroke="#aab3c8" strokeWidth={14} strokeLinecap="round" />
            <Bike x={330} y={y} s={1.45} dir={k ? -1 : 1} roll={20} />
            <text x={545} y={y - 95} textAnchor="middle" fontSize={92} fontWeight={900} fill={c}>{k ? '30' : '20'}</text>
            <text x={545} y={y - 30} textAnchor="middle" fontSize={62} fontWeight={900} fill={c}>min</text>
          </g>
        );
      })}
    </svg>
  </ThumbFrame>
);
