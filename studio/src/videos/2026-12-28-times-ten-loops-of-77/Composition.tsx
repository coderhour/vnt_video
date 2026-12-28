import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-times-ten-loops-of-77';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = '#2f80ed';
const INK = C.ink;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth occurrence of spoken word `tok` (lowercase, hyphenated like "forty-four") in line i. */
const wd = (s: Scene, i: number, tok: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === tok && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// family colours: zero amber, multiples of 7 violet, multiples of 11 blue, the other 60 green
const fam = (n: number) => (n === 0 ? AMB : n % 7 === 0 ? VIO : n % 11 === 0 ? BLU : GRN);

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Big: React.FC<{ x: number; y: number; start: number; size: number; color?: string; children: React.ReactNode }> = ({ x, y, start, size, color = OK, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1.1, pop(f, start))})`, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1 }}>{children}</div>;
};

// ---------- question card, choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ m?: number[] }> = ({ m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => (m[i] === undefined ? INF : m[i]);
  return (
    <div style={{ position: 'absolute', left: 60, top: 125, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.32, ...fadeUp(f, 0, 8) }}>
      Each of the numbers {mk(g(0), '0, 1, …, 76')} is sent to {mk(g(1), 'the remainder when ten times it is divided by 77.')} Repeating this rule splits the 77 numbers into separate {mk(g(2), 'closed loops.')} {mk(g(3), 'How many loops are there?')} {mk(g(4), '(A number that is sent to itself is a loop by itself.)')}
    </div>
  );
};
const CH: [string, string][] = [['A', '10'], ['B', '16'], ['C', '17'], ['D', '18'], ['E', '22']];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; gap?: number; pad?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 54, gap = 18, pad = 22, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CH.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: `4px ${pad}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{l}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Pause card countdown, compact: ring + number + label in one row. */
const MiniCount: React.FC<{ scene: Scene; seconds: number; x: number; y: number }> = ({ scene, seconds, x, y }) => {
  const f = useCurrentFrame();
  const start = scene.frames - seconds * 30;
  const left = Math.max(0, Math.min(seconds, Math.ceil((scene.frames - f) / 30)));
  const p = Math.max(0, Math.min(1, (f - start) / (seconds * 30)));
  const R = 56;
  const circ = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, 0) }}>
      <svg width={150} height={150} viewBox="-75 -75 150 150">
        <circle r={R} fill={C.card} stroke={C.line} strokeWidth={14} />
        <circle r={R} fill="none" stroke={C.primary} strokeWidth={14} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * p} transform="rotate(-90)" opacity={ease(f, start - 10, 10)} />
        <text y={4} fontSize={64} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>{left}</text>
      </svg>
      <div style={{ fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></div>
      {Array.from({ length: seconds }, (_, i) => (
        <Sequence key={i} from={start + i * 30} durationInFrames={10} layout="none">
          <Audio src={TICK} volume={0.2} />
        </Sequence>
      ))}
    </div>
  );
};

// ---------- the number grid: number n sits at column n mod 11, row floor(n / 11) ----------
const GR = 32;
type Cell = [string, number];
type Arrow = { a: number; b: number; at: number; fadeAt?: number };
type SelfA = { n: number; at: number; end?: number; color?: string };
const Grid: React.FC<{ N?: number; y0?: number; pitch?: number; col?: (n: number) => Cell | undefined; rings?: Record<number, Cell>; arrows?: Arrow[]; selfs?: SelfA[] }> = ({
  N = 77, y0 = 200, pitch = 88, col, rings = {}, arrows = [], selfs = [],
}) => {
  const f = useCurrentFrame();
  const P = (n: number): [number, number] => [110 + 82 * (n % 11), y0 + pitch * Math.floor(n / 11)];
  const un = (v: [number, number]): [number, number] => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const geom = (a: number, b: number) => {
    const A = P(a), B = P(b);
    const dx = B[0] - A[0], dy = B[1] - A[1];
    const len = Math.hypot(dx, dy);
    const c: [number, number] = [(A[0] + B[0]) / 2 + (-dy / len) * 0.2 * len, (A[1] + B[1]) / 2 + (dx / len) * 0.2 * len];
    const u = un([c[0] - A[0], c[1] - A[1]]);
    const v = un([c[0] - B[0], c[1] - B[1]]);
    const S: [number, number] = [A[0] + u[0] * (GR + 3), A[1] + u[1] * (GR + 3)];
    const tip: [number, number] = [B[0] + v[0] * (GR + 3), B[1] + v[1] * (GR + 3)];
    const E: [number, number] = [tip[0] + v[0] * 12, tip[1] + v[1] * 12];
    const nx = -v[1], ny = v[0];
    const h1 = [tip[0] + v[0] * 20 + nx * 10, tip[1] + v[1] * 20 + ny * 10];
    const h2 = [tip[0] + v[0] * 20 - nx * 10, tip[1] + v[1] * 20 - ny * 10];
    return { d: `M ${S[0]} ${S[1]} Q ${c[0]} ${c[1]} ${E[0]} ${E[1]}`, head: `${tip[0]},${tip[1]} ${h1[0]},${h1[1]} ${h2[0]},${h2[1]}` };
  };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {Array.from({ length: N }, (_, n) => {
        const [x, y] = P(n);
        const cl = col ? col(n) : undefined;
        const on = !!cl && f >= cl[1];
        const sc = on && cl ? Math.min(1.2, 0.8 + 0.2 * pop(f, cl[1])) : 1;
        const rg = rings[n];
        return (
          <g key={n} transform={`translate(${x} ${y}) scale(${sc})`}>
            <circle r={GR} fill={on && cl ? cl[0] : NEU} stroke={on && cl ? cl[0] : '#cfd4e2'} strokeWidth={3} />
            {rg && f >= rg[1] && <circle r={GR + 7} fill="none" stroke={rg[0]} strokeWidth={6} opacity={ease(f, rg[1], 8)} />}
          </g>
        );
      })}
      {arrows.map((ar, i) => {
        if (f < ar.at) return null;
        const g = geom(ar.a, ar.b);
        const pr = ease(f, ar.at, 10);
        return (
          <g key={i} opacity={0.95 - (ar.fadeAt === undefined ? 0 : 0.95 * ease(f, ar.fadeAt, 12))}>
            <path d={g.d} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr} />
            {pr > 0.85 && <polygon points={g.head} fill={INK} />}
          </g>
        );
      })}
      {selfs.map((s, i) => {
        if (f < s.at || f >= (s.end ?? INF)) return null;
        const [x, y] = P(s.n);
        const pr = ease(f, s.at, 12);
        const colr = s.color ?? INK;
        return (
          <g key={i} opacity={pr * (1 - ease(f, (s.end ?? INF) - 8, 8))}>
            <path d={`M ${x - 28} ${y - 16} C ${x - 84} ${y - 50} ${x - 84} ${y + 50} ${x - 28} ${y + 16}`} fill="none" stroke={colr} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr} />
            {pr > 0.85 && <polygon points={`${x - 26},${y + 16} ${x - 48},${y + 8} ${x - 40},${y + 32}`} fill={colr} />}
          </g>
        );
      })}
      {/* digits last, so an arrow never crosses out a number */}
      {Array.from({ length: N }, (_, n) => {
        const [x, y] = P(n);
        const cl = col ? col(n) : undefined;
        return <text key={n} x={x} y={y} fontSize={40} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={cl && f >= cl[1] ? '#fff' : '#66728c'}>{n}</text>;
      })}
    </svg>
  );
};

/** A row of stops (numbers) on the right panel; each number and its arrow appear when spoken. */
const Stops: React.FC<{ x: number; y: number; items: [string, number][]; color: string; tail?: number; pitch?: number; size?: number }> = ({ x, y, items, color, tail, pitch = 140, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map(([t, s], i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 900, color, height: 70 }}>
          <span style={{ display: 'inline-block', minWidth: 66, textAlign: 'center', opacity: ease(f, s, 6), transform: `scale(${s <= f ? Math.min(1.1, pop(f, s)) : 0.8})` }}>{t}</span>
          {(i < items.length - 1 || tail !== undefined) && (
            <span style={{ marginLeft: 14, fontSize: 48, color: MET, opacity: ease(f, i < items.length - 1 ? items[i + 1][1] : (tail as number), 6) }}>{i < items.length - 1 ? '→' : '↺'}</span>
          )}
        </div>
      ))}
    </>
  );
};
const Pair: React.FC<{ x: number; y: number; a: number; b: number; start: number; color: string }> = ({ x, y, a, b, start, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>
      <Tex tex={`${a} \\rightleftarrows ${b}`} size={56} color={color} />
    </div>
  );
};

// ---------- intro: unlabelled discs chasing each other round a few circles (some are cut off by the frame) ----------
const ORBITS: { cx: number; cy: number; R: number; n: number; dir: number }[] = [
  { cx: 380, cy: 560, R: 300, n: 9, dir: 1 },
  { cx: 1480, cy: 530, R: 400, n: 12, dir: -1 },
  { cx: 960, cy: 1010, R: 320, n: 7, dir: 1 },
  { cx: 160, cy: 120, R: 230, n: 6, dir: -1 },
  { cx: 1800, cy: 940, R: 280, n: 8, dir: 1 },
];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {ORBITS.map((o, k) => (
          <g key={k} opacity={ease(f, 0, 12)}>
            <circle cx={o.cx} cy={o.cy} r={o.R} fill="none" stroke="#dfe3ee" strokeWidth={5} />
            {Array.from({ length: o.n }, (_, i) => {
              const a = (2 * Math.PI * i) / o.n + o.dir * f * 0.011;
              return <circle key={i} cx={o.cx + o.R * Math.cos(a)} cy={o.cy + o.R * Math.sin(a)} r={26} fill="#c9cfe0" />;
            })}
          </g>
        ))}
      </svg>
      <Chip x={960} y={330} center soft color={VIO} size={100} start={wd(scene, 0, 'seventy-seven')}>77 numbers</Chip>
      <Chip x={960} y={500} center color={GRN} size={84} start={wd(scene, 0, 'how')}>How many loops?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['ten', 'sixteen', 'seventeen', 'eighteen', 'twenty-two'].map((w) => wd(scene, 5, w, 0, -8));
  return (
    <>
      <QCard m={[wd(scene, 1, 'zero'), wd(scene, 2, 'remainder'), wd(scene, 3, 'separate'), wd(scene, 4, 'how'), wd(scene, 4, 'number')]} />
      <ChoiceRow x={60} y={470} size={54} pulses={pulses} />
      <Chip x={60} y={640} soft color={VIO} size={56} start={wd(scene, 2, 'ten')}>× 10, then remainder ÷ 77</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 420, cy = 710, R = 95, r = 28;
  const P = (k: number): [number, number] => {
    const a = -Math.PI / 2 + (2 * Math.PI * k) / 6;
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  };
  const cyc = [0, 2, 5, 3];
  const L1 = at(scene, 1);
  const t0 = wd(scene, 1, 'start');
  const t1 = wd(scene, 1, 'follow');
  const t2 = wd(scene, 1, 'keep');
  const t3 = wd(scene, 1, 'back');
  const times = [t1, t2, t2 + 22, t3];
  const arrow = (a: number, b: number, at0: number, key: number) => {
    const A = P(a), B = P(b);
    const dx = B[0] - A[0], dy = B[1] - A[1];
    const l = Math.hypot(dx, dy);
    const ux = dx / l, uy = dy / l;
    const x1 = A[0] + ux * (r + 4), y1 = A[1] + uy * (r + 4);
    const x2 = B[0] - ux * (r + 8), y2 = B[1] - uy * (r + 8);
    const pr = ease(f, at0, 12);
    return (
      <g key={key} opacity={pr}>
        <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * pr} y2={y1 + (y2 - y1) * pr} stroke={VIO} strokeWidth={7} strokeLinecap="round" />
        {pr > 0.9 && <polygon points={`${x2 + ux * 10},${y2 + uy * 10} ${x2 - ux * 14 - uy * 14},${y2 - uy * 14 + ux * 14} ${x2 - ux * 14 + uy * 14},${y2 - uy * 14 - ux * 14}`} fill={VIO} />}
      </g>
    );
  };
  return (
    <>
      <QCard />
      <ChoiceRow x={60} y={470} size={54} />
      <EqSplit x={1000} y={590} end={t0} parts={[[T`10 \times 8 =`, wd(scene, 0, 'ten')], [T`80`, wd(scene, 0, 'eighty')]]} />
      <EqSplit x={1000} y={670} end={t0} parts={[[T`80 - 77 =`, wd(scene, 0, 'take')], [T`3`, wd(scene, 0, 'three')]]} lastColor={VIO} />
      <EqSplit x={1000} y={750} end={t0} parts={[[T`8 \to`, wd(scene, 0, 'goes')], [T`3`, wd(scene, 0, 'three')]]} color={VIO} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L1, 10) }} width={1920} height={1080}>
        {cyc.map((a, i) => arrow(a, cyc[(i + 1) % 4], times[i], i))}
        {Array.from({ length: 6 }, (_, k) => {
          const [x, y] = P(k);
          const inLoop = cyc.includes(k);
          const lit = k === 0 && f >= t0;
          return <circle key={k} cx={x} cy={y} r={r} fill={lit ? GRN : inLoop && f >= t0 ? '#fff' : NEU} stroke={lit ? GRN : inLoop && f >= t0 ? VIO : '#cfd4e2'} strokeWidth={5} />;
        })}
      </svg>
      <Label x={1000} y={590} start={t0} center={false} size={52} color={GRN}>start at a number</Label>
      <Label x={1000} y={670} start={t1} center={false} size={52} color={VIO}>follow the rule</Label>
      <Label x={1000} y={750} start={wd(scene, 1, 'until')} center={false} size={52}>until you're back</Label>
    </>
  );
};

// ---------- pause 1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow x={60} y={470} size={54} />
    <MiniCount scene={scene} seconds={5} x={560} y={620} />
  </>
);

// ---------- solution 1: sort into families ----------
const Split: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L3 = at(scene, 3);
  const zero = w(3, 'zero'), sev = w(4, 'seven'), ele = w(4, 'eleven'), rest = w(5, 'leaves');
  const col = (n: number): Cell => [fam(n), n === 0 ? zero : n % 7 === 0 ? sev : n % 11 === 0 ? ele : rest];
  return (
    <>
      <Grid col={col} selfs={[{ n: 0, at: w(3, 'goes'), color: INK }]} />
      <EqSplit x={1010} y={150} end={L3} parts={[[T`77 =`, w(0, 'seventy-seven')], [T`7`, w(0, 'seven')], [T`{}\times 11`, w(0, 'eleven')]]} />
      <EqSplit x={1010} y={230} end={L3} parts={[[T`10 =`, w(1, 'ten')], [T`2`, w(1, 'two')], [T`{}\times 5`, w(1, 'five')]]} />
      <Chip x={1010} y={320} end={L3} soft color={VIO} size={52} start={w(1, 'never')}>no 7, no 11</Chip>
      <EqSplit x={1010} y={420} end={L3} parts={[[T`\text{minus } 77`, w(2, 'away')]]} />
      <Chip x={1010} y={510} end={L3} soft color={GRN} size={52} start={w(2, 'stays')}>still the same family</Chip>
      <Chip x={1010} y={150} soft color={AMB} size={56} start={w(3, 'one')}>0: 1 loop</Chip>
      <Chip x={1010} y={250} soft color={VIO} size={56} start={w(4, 'ten')}>10 multiples of 7</Chip>
      <Chip x={1010} y={350} soft color={BLU} size={56} start={w(4, 'six')}>6 multiples of 11</Chip>
      <EqSplit x={1010} y={470} parts={[[T`77`, w(5, 'seventy-seven')], [T`{}- 1`, w(5, 'minus')], [T`{}- 10`, w(5, 'minus', 1)], [T`{}- 6`, w(5, 'minus', 2)], [T`= 60`, w(5, 'sixty')]]} lastColor={GRN} />
      <Chip x={1010} y={570} soft color={GRN} size={56} start={w(5, 'share')}>no shared factor</Chip>
    </>
  );
};

// ---------- solution 1: the small families ----------
const Small: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const f = useCurrentFrame();
  const L2 = at(scene, 2);
  const pairsEnd = w(4, 'ten');
  const col = (n: number): Cell => [fam(n), 0];
  const a7 = w(0, 'goes');
  const back7 = w(1, 'back');
  const l11: [number, number][] = [[11, w(4, 'eleven', 1)], [33, w(4, 'thirty-three')], [22, w(5, 'twenty-two')], [66, w(5, 'sixty-six')], [44, w(5, 'forty-four')], [55, w(5, 'fifty-five')]];
  const arrows: Arrow[] = [
    { a: 7, b: 70, at: a7, fadeAt: L2 },
    { a: 70, b: 7, at: back7, fadeAt: L2 },
    ...l11.map(([p, t], i) => ({ a: p, b: l11[(i + 1) % 6][0], at: i === 5 ? w(5, 'back') : l11[i + 1][1] })),
  ];
  const pairs: [number, number, number, string][] = [[14, 63, w(2, 'fourteen'), VIO], [21, 56, w(2, 'twenty-one'), VIO], [28, 49, w(3, 'twenty-eight'), VIO], [35, 42, w(3, 'thirty-five'), VIO]];
  const rings: Record<number, Cell> = { 7: [INK, back7], 70: [INK, back7] };
  pairs.forEach(([a, b, t]) => { rings[a] = [INK, t]; rings[b] = [INK, t]; });
  return (
    <>
      <Grid col={col} arrows={arrows} rings={f < pairsEnd ? rings : {}} />
      <EqSplit x={1010} y={150} end={L2} parts={[[T`7 \to`, w(0, 'seven', 1)], [T`70`, w(0, 'seventy')]]} />
      <EqSplit x={1010} y={230} end={L2} parts={[[T`10 \times 70 =`, w(0, 'ten')], [T`700`, w(0, 'seven', 2)]]} />
      <EqSplit x={1010} y={310} end={L2} parts={[[T`9 \times 77 =`, w(1, 'nine')], [T`693`, w(1, 'ninety-three')]]} />
      <EqSplit x={1010} y={390} end={L2} parts={[[T`700 - 693 =`, w(1, 'leaves')], [T`7`, w(1, 'seven')]]} lastColor={VIO} />
      <Win from={back7} to={pairsEnd}>
        <Pair x={1520} y={150} a={7} b={70} start={back7} color={VIO} />
        {pairs.map(([a, b, t, c], i) => <Pair key={a} x={1520} y={230 + 80 * i} a={a} b={b} start={t} color={c} />)}
        <Chip x={1520} y={570} soft color={VIO} size={52} start={w(3, 'five')}>5 loops of 2</Chip>
      </Win>
      <EqSplit x={1010} y={150} parts={[[T`10 \times 11 =`, w(4, 'ten')], [T`110`, w(4, 'ten', 1)]]} />
      <EqSplit x={1010} y={230} parts={[[T`110 - 77 =`, w(4, 'which')], [T`33`, w(4, 'thirty-three')]]} lastColor={BLU} />
      <Stops x={1010} y={330} color={BLU} items={l11.map(([p, t]) => [String(p), t] as [string, number])} tail={w(5, 'back')} />
      <Chip x={1010} y={440} soft color={BLU} size={56} start={w(5, 'six')}>1 loop of 6</Chip>
    </>
  );
};

// ---------- solution 1: the big family ----------
const Big60: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L2 = at(scene, 2), L4 = at(scene, 4);
  const end = lineEnd(scene, 8);
  const col = (n: number): Cell => [fam(n), 0];
  const l1: [number, number][] = [[1, w(0, 'one')], [10, w(0, 'ten')], [23, w(0, 'twenty-three')], [76, w(1, 'seventy-six')], [67, w(1, 'sixty-seven')], [54, w(1, 'fifty-four')]];
  const l2: [number, number][] = [[2, w(3, 'two')], [20, w(3, 'twenty')], [46, w(3, 'forty-six')], [75, w(3, 'seventy-five')], [57, w(3, 'fifty-seven')], [31, w(3, 'thirty-one')]];
  const fadeAt = at(scene, 3);
  const arrows: Arrow[] = l1.map(([p, t], i) => ({ a: p, b: l1[(i + 1) % 6][0], at: i === 5 ? w(1, 'back') : l1[i + 1][1], fadeAt }));
  const X = 1010;
  const notes: [string, string, number][] = [[T`152 - 77 =`, T`75`, w(3, 'seventy-five')], [T`134 - 77 =`, T`57`, w(3, 'fifty-seven')], [T`108 - 77 =`, T`31`, w(3, 'thirty-one')]];
  const rows: [string, number, string][] = [['0', w(7, 'one'), '1 loop'], ['multiples of 7', w(7, 'five'), '5 loops'], ['multiples of 11', w(7, 'one', 1), '1 loop'], ['the other 60', w(7, 'ten'), '10 loops']];
  const cols = [AMB, VIO, BLU, GRN];
  return (
    <>
      <Grid col={col} arrows={arrows} />
      <Win from={0} to={w(7, 'one')}>
        <EqSplit x={X} y={150} parts={[[T`1 \to`, w(0, 'one', 1)], [T`10 \to`, w(0, 'ten')], [T`100`, w(0, 'hundred')]]} />
        <EqSplit x={X} y={225} parts={[[T`100 - 77 =`, w(0, 'which')], [T`23`, w(0, 'twenty-three')]]} />
        <Stops x={X} y={320} color={GRN} items={l1.map(([p, t]) => [String(p), t] as [string, number])} tail={w(1, 'back')} />
        <Chip x={X} y={395} end={w(2, 'double')} soft color={GRN} size={52} start={w(1, 'six')}>6 numbers</Chip>
        <Stops x={X} y={490} color={VIO} items={l2.map(([p, t]) => [String(p), t] as [string, number])} tail={w(3, 'another')} />
        {l1.map((_, i) => (
          <div key={i} style={{ position: 'absolute', left: X + i * 140 - 4, top: 395, fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, w(2, 'double'), 8) * (1 - ease(f, L4 - 6, 6)), whiteSpace: 'nowrap' }}>×2</div>
        ))}
        {notes.map(([a, b, t], i) => <EqSplit key={i} x={X} y={585 + 70 * i} end={L4} parts={[[a, t], [b, t]]} size={56} />)}
        <Chip x={X + 280} y={390} start={L4} soft color={GRN} size={52}>× any green number</Chip>
        <Chip x={X} y={590} soft color={GRN} size={52} start={w(5, 'six')}>6 different stops</Chip>
        <EqSplit x={X} y={680} parts={[[T`60 \div {}`, w(6, 'sixty')], [T`6 =`, w(6, 'six', 1)], [T`10`, w(6, 'ten')]]} lastColor={GRN} />
      </Win>
      {rows.map(([t, s, v], i) => (
        <div key={i} style={{ position: 'absolute', left: X, top: 170 + 80 * i, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>
          <span style={{ width: 40, height: 40, borderRadius: '50%', background: cols[i], display: 'inline-block' }} />
          <span style={{ width: 520 }}>{t}</span>
          <span style={{ color: cols[i], fontWeight: 900 }}>{v}</span>
        </div>
      ))}
      <EqSplit x={X} y={520} end={at(scene, 8)} parts={[[T`1`, w(7, 'one')], [T`{}+ 5`, w(7, 'five')], [T`{}+ 1`, w(7, 'one', 1)], [T`{}+ 10`, w(7, 'ten')], [T`=\ ?`, w(7, 'so')]]} />
      <Big x={1445} y={560} start={w(8, 'seventeen')} size={140}>17 loops</Big>
      <ChoiceRow x={1010} y={770} size={52} gap={12} pad={14} start={at(scene, 8)} greenAt={end} />
      <Confetti x={1445} y={630} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: who is back home? ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L4 = at(scene, 4), L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8), L11 = at(scene, 11);
  const every = w(7, 'everyone');
  const zero = w(2, 'zero'), sev = w(4, 'seven');
  const col = (n: number): Cell => [fam(n), n === 0 ? zero : n % 7 === 0 ? sev : every];
  const RY = (k: number) => 205 + 70 * k;
  const X = [1010, 1185, 1445, 1665];
  const cell = (c: number, k: number, s: number, text: React.ReactNode, color: string = C.ink, end = INF) => (
    <div style={{ position: 'absolute', left: X[c], top: RY(k), fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', color, opacity: ease(f, s, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)`, display: f >= end ? 'none' : 'block' }}>{text}</div>
  );
  const hd = (c: number, t: string) => <Label x={X[c]} y={140} start={0} center={false} size={48} color={MET}>{t}</Label>;
  const chips: [string, number][] = [['1', w(8, 'one')], ['2', w(8, 'two')], ['3', w(8, 'three')]];
  return (
    <>
      <Grid col={col} />
      <Win from={0} to={L11}>
        {hd(0, 'moves')}{hd(1, 'copies')}{hd(2, 'gain')}
        <Label x={X[3]} y={140} start={0} center={false} size={48} color={MET}>home</Label>
        <svg style={{ position: 'absolute', left: X[3] + 142, top: 138 }} width={60} height={56} viewBox="0 0 60 56" opacity={ease(f, 0, 10)}>
          <polygon points="30,4 56,28 48,28 48,52 12,52 12,28 4,28" fill="none" stroke={MET} strokeWidth={5} strokeLinejoin="round" />
        </svg>
        {cell(0, 0, w(1, 'one'), '1')}{cell(1, 0, w(1, 'ten'), '10')}{cell(2, 0, w(1, 'nine'), '9')}{cell(3, 0, w(2, 'only'), 'only 0', AMB)}
        {cell(0, 1, w(3, 'two'), '2')}{cell(1, 1, w(3, 'hundred'), '100')}{cell(2, 1, w(3, 'ninety-nine'), '99')}
        {cell(3, 1, w(3, 'number'), 'needs 7', VIO, sev)}{cell(3, 1, w(4, 'seven'), '0 and 7s', VIO)}
        {cell(0, 2, w(5, 'three'), '3')}{cell(1, 2, w(5, 'gain'), '1,000')}{cell(2, 2, w(5, 'ninety-nine'), '999')}{cell(3, 2, w(5, 'only'), 'only 0', AMB)}
        {cell(0, 3, w(6, 'six'), '6')}{cell(1, 3, w(6, 'gain'), '1,000,000')}{cell(2, 3, w(6, 'ninety-nine', 1), '999,999')}{cell(3, 3, every, 'all 77', OK)}
        <EqSplit x={1010} y={520} end={L4} parts={[[T`99 =`, w(3, 'factor')], [T`9 \times 11`, w(3, 'eleven')]]} />
        <EqSplit x={1010} y={520} end={w(5, 'ninety-nine')} parts={[[T`10 \div 2 =`, w(4, 'ten', 1)], [T`5`, w(4, 'five')]]} lastColor={VIO} />
        <EqSplit x={1010} y={520} end={L6} parts={[[T`999 =`, w(5, 'ninety-nine')], [T`27 \times 37`, w(5, 'ninety-nine', 0, 10)]]} />
        <EqSplit x={1010} y={520} end={L8} parts={[[T`999{,}999 =`, w(7, 'exactly')], [T`12{,}987 \times 77`, w(7, 'twelve')]]} lastColor={OK} />
        {chips.map(([t, s], i) => (
          <div key={t} style={{ position: 'absolute', left: X[0] + 120 * i, top: 520, opacity: ease(f, w(8, 'length'), 8), fontSize: 56, fontWeight: 900, color: INK, background: '#fff', border: `4px solid ${MET}`, borderRadius: 999, width: 90, textAlign: 'center', display: f >= L8 ? 'block' : 'none' }}>{t}
            {f >= s && <div style={{ position: 'absolute', left: 6, top: 38, width: 78 * ease(f, s, 10), height: 10, background: RED, borderRadius: 5, transform: 'rotate(-20deg)', transformOrigin: '0 50%' }} />}
          </div>
        ))}
        {f >= L8 && <div style={{ position: 'absolute', left: X[0] + 360, top: 520, opacity: ease(f, w(8, 'divides'), 8), fontSize: 56, fontWeight: 900, color: OK, background: '#fff', border: `4px solid ${OK}`, borderRadius: 999, width: 90, textAlign: 'center' }}>6</div>}
        <Label x={1490} y={530} start={w(8, 'length')} center={false} size={48} color={MET}>loop length</Label>
        <EqSplit x={1010} y={610} end={L11} parts={[[T`77 - 11 =`, w(8, 'sixty-six')], [T`66`, w(8, 'sixty-six')]]} />
        <EqSplit x={1010} y={690} end={L11} parts={[[T`66 \div {}`, w(9, 'sixty-six')], [T`6 =`, w(9, 'six', 1)], [T`11`, w(9, 'eleven')]]} lastColor={BLU} />
        <Label x={1500} y={675} start={w(10, 'eleven')} end={L11} center={false} size={48} color={BLU}>11 = 1 + 10</Label>
        <EqSplit x={1010} y={770} end={L11} parts={[[T`1`, w(10, 'one')], [T`{}+ 5`, w(10, 'five')], [T`{}+ 11`, w(10, 'eleven')], [T`= 17`, w(10, 'seventeen')]]} lastColor={OK} />
      </Win>
      <Chip x={1010} y={230} soft color={VIO} size={56} start={w(11, 'pick')}>pick it when the rule is × 10</Chip>
      <EqSplit x={1010} y={360} parts={[[T`9,\ 99,\ 999,\ \ldots`, w(11, 'gains')]]} />
      <Label x={1010} y={470} start={w(11, 'nines')} center={false} size={56} color={OK}>the gains are all nines</Label>
      <Chime start={lineEnd(scene, 10)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L4 = at(scene, 4);
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  // each card stays until the next choice's number is said
  const E1 = w(1, 'sixteen'), E2 = w(2, 'eighteen'), E3 = w(3, 'twenty-two');
  const lit0 = w(0, 'sixty');
  const col = (n: number): Cell => [fam(n), fam(n) === GRN ? lit0 : L1];
  const hdr = (l: string, v: string, s: number, e: number) => (
    <Chip x={1030} y={150} start={s} end={e} color={RED} size={60}>{l} {v}</Chip>
  );
  const elevens = [11, 22, 33, 44, 55, 66];
  const chain: [number, number][] = [[11, 33], [33, 22], [22, 66], [66, 44], [44, 55], [55, 11]];
  const arrows: Arrow[] = chain.map(([a, b], i) => ({ a, b, at: w(4, 'thirty-three') + 8 * i }));
  const selfs: SelfA[] = [
    { n: 0, at: w(1, 'itself'), end: E2, color: INK },
    ...elevens.map((n, i) => ({ n, at: w(3, 'six') + 8 * i, end: w(4, 'goes'), color: RED })),
  ];
  const rings: Record<number, Cell> = { 0: [RED, w(1, 'zero')] };
  const box = (x: number, c: string, s: number, n: string, t: string) => (
    <>
      <Card x={x} y={340} w={400} h={150} start={s} end={E3} color={c} />
      {f >= s && f < E3 && (
        <div style={{ position: 'absolute', left: x + 24, top: 378, display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', color: c, transform: `scale(${Math.min(1.1, pop(f, s + 6))})`, transformOrigin: '0 50%' }}>
          <span style={{ width: 76, height: 76, borderRadius: '50%', background: AMB, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{n}</span>
          <span>{t}</span>
        </div>
      )}
    </>
  );
  return (
    <>
      <Card x={990} y={125} w={890} h={700} start={0} end={L4} />
      <Card x={990} y={125} w={890} h={700} start={L4} color={GRN} />
      <Grid col={col} rings={f < E3 ? rings : {}} selfs={selfs} arrows={arrows} />
      {hdr('A', '10', w(0, 'ten'), E1)}
      {hdr('B', '16', w(1, 'sixteen'), E2)}
      {hdr('D', '18', w(2, 'eighteen'), E3)}
      {hdr('E', '22', w(3, 'twenty-two'), L4)}
      {/* A */}
      <EqSplit x={1030} y={270} end={E1} parts={[[T`60 \div 6 = 10`, lit0]]} />
      <Label x={1030} y={390} start={w(0, 'share')} end={E1} center={false} size={52} color={RED}>0, the 7s and the 11s are left out</Label>
      {/* B */}
      <Label x={1030} y={270} start={w(1, 'leaves')} end={E2} center={false} size={56} weight={900}>leave out 0</Label>
      <Strike x={1020} y={303} w={330} start={w(1, 'zero')} end={E2} />
      <EqSplit x={1030} y={370} end={E2} parts={[[T`17 - 1 = 16`, w(1, 'leaves')]]} />
      <Label x={1030} y={480} start={w(1, 'number')} end={E2} center={false} size={56} weight={900} color={OK}>0 → 0 is a loop too!</Label>
      {/* D */}
      <Label x={1030} y={250} start={w(2, 'twice')} end={E3} center={false} size={56} weight={900}>0 counted twice</Label>
      <Strike x={1020} y={283} w={450} start={w(2, 'twice', 0, 14)} end={E3} />
      {box(1030, VIO, w(2, 'sevens'), '0', '+ 5 loops')}
      {box(1450, BLU, w(2, 'with', 1), '0', '+ 1 loop')}
      <EqSplit x={1030} y={540} end={E3} parts={[[T`17 + 1 = 18`, w(2, 'twice', 0, 20)]]} />
      {/* E */}
      <Label x={1030} y={250} start={w(3, 'six')} center={false} size={56} weight={900}>6 loops of 1?</Label>
      <EqSplit x={1030} y={350} end={w(4, 'goes')} parts={[[T`1 + 5 + 6 + 10 = 22`, w(3, 'six')]]} />
      <Strike x={1020} y={283} w={365} start={w(4, 'goes')} />
      {/* last line */}
      <EqSplit x={1030} y={350} parts={[[T`11 \to 33`, w(4, 'goes')]]} />
      <Label x={1030} y={450} start={w(4, 'just')} center={false} size={56} weight={900} color={OK}>one loop of 6</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ m?: number[] }> = ({ m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => (m[i] === undefined ? INF : m[i]);
  return (
    <div style={{ position: 'absolute', left: 1000, top: 215, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.32, ...fadeUp(f, 0, 8) }}>
      Take {mk(g(0), 'the numbers 0, 1, …, 32.')} {mk(g(1), 'Each is sent to the remainder when ten times it is divided by 33.')} {mk(g(2), 'How many loops?')}
    </div>
  );
};
const VGRID = { N: 33, y0: 250, pitch: 110 } as const;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={560} start={wd(scene, 1, 'ten')} soft color={VIO} size={56}>× 10, then remainder ÷ 33</Chip>
    <VCard m={[wd(scene, 0, 'numbers'), wd(scene, 1, 'remainder'), wd(scene, 1, 'how')]} />
    <Grid {...VGRID} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={560} start={0} soft color={VIO} size={56}>× 10, then remainder ÷ 33</Chip>
    <VCard />
    <Grid {...VGRID} />
    <MiniCount scene={scene} seconds={5} x={1000} y={640} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const end = lineEnd(scene, 4);
  const L4 = at(scene, 4);
  const zeros = w(1, 'zero');
  const all = w(2, 'everyone');
  const rest = w(3, 'thirty');
  const col = (n: number): Cell => [n % 11 === 0 ? AMB : GRN, n % 11 === 0 ? zeros : rest];
  const selfs: SelfA[] = [
    { n: 0, at: zeros }, { n: 11, at: w(1, 'eleven', 1) }, { n: 22, at: w(1, 'twenty-two') },
  ];
  return (
    <>
      <Grid {...VGRID} col={col} selfs={selfs} />
      <EqSplit x={1000} y={150} parts={[[T`33 =`, w(0, 'thirty-three')], [T`3`, w(0, 'three')], [T`{}\times 11`, w(0, 'eleven')]]} />
      <EqSplit x={1000} y={230} parts={[[T`9 =`, w(0, 'nine', 1)], [T`3 \times 3`, w(0, 'three', 1)]]} />
      <Chip x={1000} y={330} soft color={AMB} size={56} start={w(1, 'each')}>3 loops</Chip>
      <EqSplit x={1000} y={430} parts={[[T`99 =`, w(2, 'ninety-nine', 1)], [T`3 \times 33`, w(2, 'thirty-threes')]]} />
      <Chip x={1000} y={520} soft color={OK} size={52} start={all}>everyone is home</Chip>
      <EqSplit x={60} y={560} parts={[[T`33 - 3 =`, w(3, 'thirty')], [T`30`, w(3, 'thirty')]]} />
      <EqSplit x={60} y={640} parts={[[T`30 \div 2 =`, w(3, 'fifteen')], [T`15`, w(3, 'fifteen')]]} />
      <EqSplit x={60} y={720} end={L4} parts={[[T`3 + 15 =\ ?`, w(3, 'add')]]} />
      <EqSplit x={60} y={720} parts={[[T`3 + 15 =`, L4], [T`18`, w(4, 'eighteen')]]} lastColor={OK} />
      <Big x={1440} y={640} start={w(4, 'eighteen')} size={130}>18 loops</Big>
      <Confetti x={1440} y={700} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const L1 = at(scene, 1);
  const SO = at(scene, 1, 0.6);
  const items: [string, string, number][] = [['sort by shared factors', GRN, w(0, 'sort')], ['find the loop length', VIO, w(0, 'loop')], ['divide', BLU, w(0, 'divide')]];
  return (
    <>
      {items.map(([t, c, s], i) => (
        <div key={t} style={{ position: 'absolute', left: 0, right: 0, top: 200 + i * 130, display: 'flex', justifyContent: 'center', opacity: ease(f, s, 6) * (1 - ease(f, L1 + 30, 10)) }}>
          <span style={{ transform: `scale(${f >= s ? Math.min(1.1, pop(f, s)) : 0.8})`, fontSize: 64, fontWeight: 900, padding: '4px 36px', borderRadius: 999, background: c, color: '#fff', whiteSpace: 'nowrap' }}>{t}</span>
        </div>
      ))}
      <Chip x={960} y={640} center soft color={VIO} size={72} start={w(1, 'dividing')} end={SO}>remainder ÷ 39</Chip>
      <SignOff start={SO} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-small': Small,
  'sol1-big': Big60,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a disc 8 with an arrow to a mystery disc. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Where Does 8', <span key="u" style={{ color: RED }}>Go?</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560" style={{ overflow: 'visible' }}>
      <circle cx={130} cy={230} r={115} fill={GRN} />
      <text x={130} y={234} fontSize={150} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill="#fff">8</text>
      <g stroke={MET} strokeWidth={16} fill={MET} strokeLinecap="round">
        <line x1={265} y1={230} x2={375} y2={230} />
        <polygon points="400,230 366,206 366,254" stroke="none" />
      </g>
      <circle cx={530} cy={230} r={115} fill="#fff" stroke={VIO} strokeWidth={10} strokeDasharray="22 14" />
      <text x={530} y={236} fontSize={150} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={VIO}>?</text>
      <rect x={20} y={410} width={620} height={90} rx={45} fill="#fff" stroke={VIO} strokeWidth={6} />
      <text x={330} y={457} fontSize={46} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={INK}>× 10, remainder ÷ 77</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
