import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-no-kid-without-toy';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when the phrase isn't there. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; dashed?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, dashed = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px ${dashed ? 'dashed' : 'solid'} ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 92, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.58), fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- toys and baskets ----------
type XY = [number, number];
type WP = [number, number, number]; // frame, x, y
const TOY_COL = ['#3c83f6', '#f59f0a', '#a0674b', '#ec4899', '#64748b'];
const TS = 84;

const ToyIcon: React.FC<{ id: number; s: number }> = ({ id, s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" style={{ overflow: 'visible' }}>
    {id === 0 && (
      <>
        <rect x={8} y={46} width={84} height={30} rx={11} fill={TOY_COL[0]} />
        <path d="M27 48 L36 26 H64 L74 48 Z" fill={TOY_COL[0]} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
        <path d="M37 45 L42 31 H50 V45 Z M54 45 V31 H62 L68 45 Z" fill="#dbeafe" />
        <circle cx={30} cy={78} r={11} fill={INK} /><circle cx={30} cy={78} r={4} fill="#fff" />
        <circle cx={70} cy={78} r={11} fill={INK} /><circle cx={70} cy={78} r={4} fill="#fff" />
      </>
    )}
    {id === 1 && (
      <>
        <circle cx={50} cy={50} r={40} fill={TOY_COL[1]} />
        <path d="M12 42 Q50 62 88 42" fill="none" stroke="#fff" strokeWidth={8} />
        <path d="M30 18 Q50 40 70 18" fill="none" stroke="#fff" strokeWidth={6} opacity={0.0} />
        <circle cx={34} cy={72} r={6} fill="#fff" /><circle cx={66} cy={74} r={6} fill="#fff" /><circle cx={50} cy={26} r={6} fill="#fff" />
      </>
    )}
    {id === 2 && (
      <>
        <circle cx={22} cy={26} r={13} fill={TOY_COL[2]} /><circle cx={78} cy={26} r={13} fill={TOY_COL[2]} />
        <circle cx={50} cy={54} r={36} fill={TOY_COL[2]} />
        <ellipse cx={50} cy={66} rx={16} ry={12} fill="#f3d9c2" />
        <circle cx={37} cy={46} r={5} fill={INK} /><circle cx={63} cy={46} r={5} fill={INK} /><ellipse cx={50} cy={62} rx={6} ry={4} fill={INK} />
      </>
    )}
    {id === 3 && (
      <>
        <path d="M50 6 L86 42 L50 90 L14 42 Z" fill={TOY_COL[3]} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
        <path d="M50 6 V90 M14 42 H86" stroke="#fff" strokeWidth={4} />
        <path d="M50 90 Q36 98 44 108 Q56 116 46 126" fill="none" stroke={TOY_COL[3]} strokeWidth={5} strokeLinecap="round" />
      </>
    )}
    {id === 4 && (
      <>
        <line x1={50} y1={22} x2={50} y2={8} stroke={INK} strokeWidth={5} /><circle cx={50} cy={8} r={7} fill={RED} />
        <rect x={20} y={22} width={60} height={50} rx={10} fill={TOY_COL[4]} />
        <rect x={10} y={36} width={10} height={22} rx={4} fill={INK} /><rect x={80} y={36} width={10} height={22} rx={4} fill={INK} />
        <circle cx={37} cy={44} r={9} fill="#fff" /><circle cx={63} cy={44} r={9} fill="#fff" />
        <circle cx={37} cy={44} r={4} fill={INK} /><circle cx={63} cy={44} r={4} fill={INK} />
        <rect x={34} y={58} width={32} height={6} rx={3} fill="#fff" />
        <rect x={30} y={76} width={40} height={18} rx={6} fill={TOY_COL[4]} />
      </>
    )}
  </svg>
);

/** Build a path: start at p0, then at each frame t glide to the next point (dur frames). */
const route = (p0: XY, moves: [number, XY][], dur = 20): WP[] => {
  const out: WP[] = [[0, p0[0], p0[1]]];
  let cur = p0;
  for (const [t, p] of moves) {
    if (t < out[out.length - 1][0]) throw new Error(`route frames out of order at ${t}`);
    out.push([t, cur[0], cur[1]], [t + dur, p[0], p[1]]);
    cur = p;
  }
  return out;
};
const posAt = (wp: WP[], f: number): XY => {
  let k = -1;
  for (let i = 0; i < wp.length; i++) if (f >= wp[i][0]) k = i;
  if (k < 0) return [wp[0][1], wp[0][2]];
  if (k === wp.length - 1) return [wp[k][1], wp[k][2]];
  const a = wp[k], b = wp[k + 1];
  const t = b[0] === a[0] ? 1 : Math.min(1, (f - a[0]) / (b[0] - a[0]));
  const e = t * t * (3 - 2 * t);
  return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
};
const Toy: React.FC<{ id: number; wp: WP[]; s?: number; from?: number; end?: number; pulses?: number[] }> = ({ id, wp, s = TS, from = 0, end = INF, pulses = [] }) => {
  const f = useCurrentFrame();
  if (f < from || f >= end) return null;
  const [x, y] = posAt(wp, f);
  const pl = pulses.find((t) => f >= t && f < t + 26);
  const pv = pl === undefined ? 0 : Math.sin((Math.PI * (f - pl)) / 26);
  return (
    <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, transform: `scale(${Math.min(1.08, pop(f, from)) * (1 + 0.25 * pv)})`, opacity: 1 - ease(f, end - 7, 7), filter: pv > 0.05 ? `drop-shadow(0 0 ${16 * pv}px ${VIO})` : undefined }}>
      <ToyIcon id={id} s={s} />
    </div>
  );
};

type Geo = { xs: number[]; w: number };
const G: Geo = { xs: [360, 960, 1560], w: 500 };
const GC: Geo = { xs: [260, 680, 1100], w: 380 };
const BT = 670;
const BH = 170;
const slot = (g: Geo, b: number, j: number, n: number, dy = 0): XY => [g.xs[b] + (j - (n - 1) / 2) * Math.min(92, (g.w - 60) / Math.max(n, 1)), BT + dy + 91];
const shelf = (i: number, n: number, y: number, cx = 960, gap = 300): XY => [cx + (i - (n - 1) / 2) * gap, y];

type Note = { text: string; from: number; to?: number; color?: string; size?: number };
const Basket: React.FC<{ g?: Geo; b: number; top?: number; h?: number; cross?: [number, number?][]; ring?: [number, number, string][]; notes?: Note[]; grey?: boolean; pulses?: number[]; start?: number }> = ({
  g = G, b, top = BT, h = BH, cross = [], ring = [], notes = [], grey = false, pulses = [], start = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const x = g.xs[b] - g.w / 2;
  const rg = ring.find(([a, z]) => f >= a && f < z);
  const pl = pulses.find((t) => f >= t && f < t + 26);
  const pv = pl === undefined ? 0 : Math.sin((Math.PI * (f - pl)) / 26);
  const cr = cross.find(([a, z = INF]) => f >= a && f < z);
  return (
    <div style={{ position: 'absolute', left: x, top, width: g.w, height: h, opacity: ease(f, start, 8) * (grey ? 0.45 : 1), transform: `scale(${1 + 0.05 * pv})` }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: rg ? 'rgba(12,194,129,0.10)' : '#fff', border: `7px solid ${rg ? rg[2] : pv > 0.05 ? VIO : '#c9cfdd'}`, borderRadius: '14px 14px 40px 40px', boxShadow: rg ? `0 0 26px ${rg[2]}` : '0 4px 14px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: '50%', top: -36, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: '#fff', border: '4px solid #c9cfdd', borderRadius: 999, padding: '0 24px', fontSize: 48, fontWeight: 900, lineHeight: '64px', color: INK }}>Kid {b + 1}</div>
      {grey && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: MET }}>?</div>}
      {notes.map((n, i) => f >= n.from && f < (n.to ?? INF) && (
        <div key={i} style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: n.size ?? 60, fontWeight: 900, color: n.color ?? RED, opacity: ease(f, n.from, 8) * (1 - ease(f, (n.to ?? INF) - 7, 7)) }}>{n.text}</div>
      ))}
      {cr && (
        <svg style={{ position: 'absolute', left: -10, top: -10, overflow: 'visible' }} width={g.w + 20} height={h + 20} opacity={ease(f, cr[0], 8) * (cr[1] === undefined ? 1 : 1 - ease(f, cr[1] - 6, 6))}>
          <line x1={20} y1={16} x2={g.w} y2={h + 4} stroke={RED} strokeWidth={14} strokeLinecap="round" />
          <line x1={g.w} y1={16} x2={20} y2={h + 4} stroke={RED} strokeWidth={14} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** A fixed toy in a basket slot (or on the shelf). */
const Fix: React.FC<{ id: number; p: XY; from?: number; end?: number; s?: number; pulses?: number[] }> = ({ id, p, from = 0, end = INF, s = TS, pulses }) => (
  <Toy id={id} wp={[[0, p[0], p[1]]]} from={from} end={end} s={s} pulses={pulses} />
);

/** Three little baskets with toy dots (a picture of one way to hand out the toys). */
const Mini: React.FC<{ cx: number; cy: number; counts: number[]; start: number; end?: number; w?: number; h?: number }> = ({ cx, cy, counts, start, end = INF, w = 110, h = 74 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const gap = 18;
  const x0 = cx - (3 * w + 2 * gap) / 2;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {counts.map((n, b) => (
        <div key={b} style={{ position: 'absolute', left: x0 + b * (w + gap), top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${n === 0 ? RED : '#c9cfdd'}`, background: n === 0 ? 'rgba(239,67,67,0.08)' : '#fff', borderRadius: '8px 8px 24px 24px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 4, padding: 6 }}>
          {Array.from({ length: n }, (_, i) => <div key={i} style={{ width: 17, height: 17, borderRadius: '50%', background: TOY_COL[(counts.slice(0, b).reduce((s, c) => s + c, 0) + i) % 5] }} />)}
        </div>
      ))}
    </div>
  );
};

// ---------- question card and the five value chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{c}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Five {mk(m1, 'different')} toys are given to {mk(m2, '3 kids')}, and each toy goes to one kid. In how many ways can this be done so that every kid gets {mk(m3, 'at least one toy')}?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['60', '147', '150', '240', '243'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Baskets: React.FC<{ g?: Geo; top?: number; h?: number; start?: number }> = ({ g = G, top = BT, h = BH, start = 0 }) => (
  <>{[0, 1, 2].map((b) => <Basket key={b} g={g} b={b} top={top} h={h} start={start} />)}</>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tToys = wf(scene, 0, 'toys');
  const tKids = wf(scene, 0, 'kids');
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => <Fix key={i} id={i} p={shelf(i, 5, 400, 960, 330)} s={140} pulses={[tToys + i * 5]} />)}
      {[0, 1, 2].map((b) => <Basket key={b} b={b} pulses={[tKids + b * 6]} />)}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'sixty'), wf(scene, 3, 'forty seven'), wf(scene, 3, 'fifty'), wf(scene, 3, 'two hundred forty'), wf(scene, 3, 'forty three')];
  return (
    <>
      <QCard y={150} w={1800} sz={50} m1={wf(scene, 1, 'different')} m2={wf(scene, 1, 'three')} m3={wf(scene, 2, 'at least')} />
      <ChoiceRow x={60} y={410} size={52} pulses={pulses} />
      {[0, 1, 2, 3, 4].map((i) => <Fix key={i} id={i} p={shelf(i, 5, 570)} />)}
      <Baskets />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tSwap = wf(scene, 0, 'which');
  const tHow = wf(scene, 0, 'how many');
  const tTrade = wf(scene, 1, 'trade');
  const tNew = wf(scene, 1, 'new');
  const s1 = (b: number, j: number, n: number) => slot(G, b, j, n);
  return (
    <>
      <QCard y={150} w={1800} sz={48} />
      <ChoiceRow x={60} y={400} size={48} />
      <Basket b={0} />
      <Basket b={1} />
      <Basket b={2} grey />
      <Fix id={0} p={s1(0, 0, 2)} end={tSwap} />
      <Fix id={1} p={s1(0, 1, 2)} end={tSwap} />
      <Toy id={3} wp={route(s1(0, 0, 2), [[tTrade, s1(1, 0, 2)]])} from={tSwap} />
      <Toy id={4} wp={route(s1(0, 1, 2), [[tTrade, s1(1, 1, 2)]])} from={tSwap} />
      <Toy id={2} wp={route(s1(1, 0, 1), [[tTrade, s1(0, 0, 1)]])} />
      <Chip x={110} y={518} start={tSwap} end={tHow} color={VIO} soft size={48}>different way</Chip>
      <Chip x={110} y={518} start={tHow} end={tTrade} color={VIO} soft size={48}>same number, different way</Chip>
      <Chip x={660} y={518} center start={tNew} color={OK} size={52}>new way</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1240} sz={48} />
    <ChoiceRow x={60} y={430} size={48} />
    {[0, 1, 2, 3, 4].map((i) => <Fix key={i} id={i} p={shelf(i, 5, 570, 680, 210)} s={76} />)}
    {[0, 1, 2].map((b) => <Basket key={b} g={GC} b={b} top={672} h={150} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: all ways ----------
const SY = 250; // shelf height in the solution scenes
const Sol1All: SceneComponent = ({ scene }) => {
  const tMove = wf(scene, 2, 'some');
  const th = sq(scene, 1, 'three three three three three', 'so');
  const tEq = wf(scene, 2, 'forty three', 1);
  const dest = [slot(G, 0, 0, 3), slot(G, 0, 1, 3), slot(G, 0, 2, 3), slot(G, 1, 0, 2), slot(G, 1, 1, 2)];
  return (
    <>
      <Basket b={0} />
      <Basket b={1} />
      <Basket b={2} notes={[{ text: 'nothing', from: wf(scene, 2, 'nothing') }]} />
      {[0, 1, 2, 3, 4].map((i) => <Toy key={i} id={i} wp={route(shelf(i, 5, SY), [[tMove + i * 4, dest[i]]], 24)} />)}
      {[0, 1, 2, 3, 4].map((i) => <Dot key={i} x={shelf(i, 5, SY)[0]} y={SY + 116} value="3" start={th[i]} end={tMove} color={VIO} />)}
      <EqSplit x={960} y={420} center size={84} parts={[['3', th[0]], [T`\times 3`, th[1]], [T`\times 3`, th[2]], [T`\times 3`, th[3]], [T`\times 3`, th[4]], [T`= 243`, tEq]]} lastColor={VIO} />
    </>
  );
};

// ---------- solution 1: take away ----------
const Sol1Leave: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const tSecond = wf(scene, 2, 'second'), tThird = wf(scene, 2, 'third');
  const tw = sq(scene, 1, 'two two two two two', 'go');
  const t32 = wf(scene, 1, 'thirty');
  const t3x = wf(scene, 2, 'three times');
  const tn = sq(scene, 2, 'thirty ninety', 'times');
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => <Fix key={i} id={i} p={shelf(i, 5, SY)} />)}
      <Basket b={0} cross={[[wf(scene, 0, 'no toy'), tSecond]]} />
      <Basket b={1} cross={[[tSecond, tThird]]} />
      <Basket b={2} cross={[[tThird, L4]]} />
      {[0, 1, 2, 3, 4].map((i) => <Dot key={i} x={shelf(i, 5, SY)[0]} y={SY + 116} value="2" start={tw[i]} end={t3x} color={VIO} />)}
      <EqSplit x={960} y={420} center size={84} end={t3x} parts={[['2', tw[0]], [T`\times 2`, tw[1]], [T`\times 2`, tw[2]], [T`\times 2`, tw[3]], [T`\times 2`, tw[4]], [T`= 32`, t32]]} lastColor={VIO} />
      <EqSplit x={960} y={395} center size={84} parts={[['3', t3x], [T`\times 32`, tn[0]], [T`= 96`, tn[1]]]} lastColor={VIO} />
      <EqSplit x={960} y={502} center size={84} parts={[[T`243`, wf(scene, 3, 'two hundred')], [T`- 96`, wf(scene, 3, 'ninety six')], [T`= 147`, wf(scene, 3, 'forty seven')]]} lastColor={VIO} />
      <Chip x={1560} y={512} center start={wf(scene, 3, 'not done')} color={RED} size={56}>not done yet</Chip>
    </>
  );
};

// ---------- solution 1: put back ----------
const Sol1Twice: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const tEvery = wf(scene, 0, 'every toy');
  const tSec = wf(scene, 0, 'second'), tThird = wf(scene, 0, 'third');
  const tB2 = L[3], tB3 = wf(scene, 3, 'toy');
  const t3 = wf(scene, 3, 'three ways');
  const tm1 = wf(scene, 1, 'took'), tm2 = wf(scene, 1, 'twice');
  const tPlus = wf(scene, 2, 'put');
  const tc = wf(scene, 5, 'choice');
  const eqE = lineEnd(scene, 5);
  const toyWp = (i: number) => route(shelf(i, 5, SY), [[tEvery + i * 5, slot(G, 0, i, 5)], [tB2 + i * 2, slot(G, 1, i, 5)], [tB3 + i * 2, slot(G, 2, i, 5)]], 22);
  return (
    <>
      <Basket b={0} />
      <Basket b={1} notes={[{ text: 'none', from: tSec, to: L[3] }]} ring={[[tB2, tB3, GRN]]} />
      <Basket b={2} notes={[{ text: 'none', from: tThird, to: L[3] }]} ring={[[tB3, L[4], GRN]]} />
      {[0, 1, 2, 3, 4].map((i) => <Toy key={i} id={i} wp={toyWp(i)} />)}
      <Win from={tm1 - 8} to={L[3]}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <ellipse cx={840} cy={380} rx={230} ry={170} fill="rgba(123,97,255,0.10)" stroke={VIO} strokeWidth={7} />
          <ellipse cx={1080} cy={380} rx={230} ry={170} fill="rgba(12,194,129,0.10)" stroke={GRN} strokeWidth={7} />
          <path d="M 520 630 Q 700 520 905 507" fill="none" stroke={MET} strokeWidth={7} strokeDasharray="14 12" strokeLinecap="round" />
          <polygon points="935,502 910,488 910,518" fill={MET} />
        </svg>
      </Win>
      <Label x={700} y={150} start={tm1} end={L[3]} size={52} color={VIO}>kid 2 has none</Label>
      <Label x={1220} y={150} start={tm2} end={L[3]} size={52} color={GRN}>kid 3 has none</Label>
      <Label x={960} y={248} start={tm1} end={L[3]} size={88} color={RED} weight={900}>−</Label>
      <Label x={960} y={328} start={tm2} end={L[3]} size={88} color={RED} weight={900}>−</Label>
      <Label x={960} y={408} start={tPlus} end={L[3]} size={88} color={OK} weight={900}>+</Label>
      {/* the three all-to-one-kid ways, one picture as each basket fills */}
      <Mini cx={360} cy={330} counts={[5, 0, 0]} start={L[3]} end={L[4]} w={140} h={94} />
      <Mini cx={960} cy={330} counts={[0, 5, 0]} start={tB2 + 24} end={L[4]} w={140} h={94} />
      <Mini cx={1560} cy={330} counts={[0, 0, 5]} start={tB3 + 24} end={L[4]} w={140} h={94} />
      <Chip x={960} y={450} center start={t3} end={L[4]} color={OK} size={64}>+ 3</Chip>
      <EqSplit x={960} y={300} center size={100} parts={[['147', wf(scene, 4, 'forty seven')], [T`+ 3`, wf(scene, 4, 'plus')], [T`= 150`, wf(scene, 5, 'fifty')]]} lastColor={OK} />
      <ChoiceRow x={380} y={470} size={56} start={tc} greenAt={wf(scene, 5, 'choice c', 1)} />
      <Chime start={eqE} />
    </>
  );
};

// ---------- solution 2: split into cases ----------
const Sol2Three: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const tEv = wf(scene, 1, 'everyone');
  const tExtra = wf(scene, 1, 'extra');
  const tA = wf(scene, 2, 'three one one'), tB = wf(scene, 2, 'two two one');
  const tPick = wf(scene, 3, 'pick'), tThe = wf(scene, 3, 'the'), tKid = wf(scene, 3, 'kid'), tGets = wf(scene, 3, 'gets');
  const t3w = wf(scene, 3, 'three ways');
  const t5 = wf(scene, 4, 'five'), t4 = wf(scene, 4, 'four');
  const tLast = wf(scene, 5, 'last');
  const t60 = wf(scene, 5, 'sixty');
  const sh = (i: number) => shelf(i, 5, SY);
  const toy0 = route(sh(0), [[tEv, slot(G, 0, 0, 1)], [L[3], sh(0)], [tLast, slot(G, 0, 0, 3)]], 22);
  const toy1 = route(sh(1), [[tEv + 8, slot(G, 1, 0, 1)], [L[3], sh(1)], [t5 + 10, slot(G, 1, 0, 1)]], 22);
  const toy2 = route(sh(2), [[tEv + 16, slot(G, 2, 0, 1)], [L[3], sh(2)], [t4 + 10, slot(G, 2, 0, 1)]], 22);
  const toy3 = route(sh(3), [[tLast + 6, slot(G, 0, 1, 3)]], 22);
  const toy4 = route(sh(4), [[tLast + 12, slot(G, 0, 2, 3)]], 22);
  return (
    <>
      <Basket b={0} notes={[{ text: '?', from: wf(scene, 0, 'each'), to: tEv, color: VIO, size: 96 }]} ring={[[tPick, tThe, VIO], [tGets, L[5] + 400, GRN]]} />
      <Basket b={1} notes={[{ text: '?', from: wf(scene, 0, 'each') + 6, to: tEv, color: VIO, size: 96 }]} ring={[[tThe, tKid, VIO]]} />
      <Basket b={2} notes={[{ text: '?', from: wf(scene, 0, 'each') + 12, to: tEv, color: VIO, size: 96 }]} ring={[[tKid, tGets, VIO]]} />
      <Toy id={0} wp={toy0} /><Toy id={1} wp={toy1} /><Toy id={2} wp={toy2} /><Toy id={3} wp={toy3} /><Toy id={4} wp={toy4} />
      <Chip x={1410} y={330} center start={tExtra} end={L[2]} color={VIO} size={52}>extra</Chip>
      <Chip x={520} y={380} center start={tA} color={VIO} soft size={64}>3, 1, 1</Chip>
      <Chip x={1340} y={380} center start={tB} end={L[3]} color={GRN} soft size={64}>2, 2, 1</Chip>
      <Chip x={360} y={528} center start={wf(scene, 3, 'gets three')} color={VIO} size={52}>gets 3</Chip>
      <Dot x={960} y={545} value="5" start={t5} color={VIO} />
      <Dot x={1560} y={545} value="4" start={t4} color={VIO} />
      <EqSplit x={1150} y={380} center size={72} parts={[['3', t3w], [T`\times 5`, t5], [T`\times 4`, t4], [T`= 60`, t60]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

const Sol2Two: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const t3 = wf(scene, 0, 'three ways');
  const t5 = wf(scene, 0, 'five ways');
  const tThat = wf(scene, 0, 'that');
  const tGetsTwo = wf(scene, 1, 'gets two', 1);
  const tLast = wf(scene, 2, 'last');
  const tSix = wf(scene, 1, 'six');
  const tNinety = wf(scene, 2, 'ninety');
  const sh = (i: number) => shelf(i, 5, SY);
  return (
    <>
      {[0, 1, 2].map((b) => <Basket key={b} b={b} pulses={[t3 + b * 10]} />)}
      <Toy id={0} wp={route(sh(0), [[tThat, slot(G, 0, 0, 1)]], 22)} pulses={[t5]} />
      <Toy id={1} wp={route(sh(1), [[tGetsTwo, slot(G, 1, 0, 2)]], 22)} pulses={[t5 + 8]} />
      <Toy id={2} wp={route(sh(2), [[tGetsTwo + 6, slot(G, 1, 1, 2)]], 22)} pulses={[t5 + 16]} />
      <Toy id={3} wp={route(sh(3), [[tLast, slot(G, 2, 0, 2)]], 22)} pulses={[t5 + 24]} />
      <Toy id={4} wp={route(sh(4), [[tLast + 6, slot(G, 2, 1, 2)]], 22)} pulses={[t5 + 32]} />
      <EqSplit x={960} y={380} center size={84} end={L[4]} parts={[['3', t3], [T`\times 5`, t5], [T`\times 6`, wf(scene, 2, 'six')], [T`= 90`, tNinety]]} lastColor={VIO} />
      <EqSplit x={960} y={490} center size={72} end={L[3]} parts={[[T`4 \times 3`, wf(scene, 1, 'four', 0, 0, 1)], [T`\div 2`, wf(scene, 1, 'halved')], [T`= 6`, tSix]]} lastColor={VIO} />
      <EqSplit x={960} y={490} center size={92} parts={[[T`60`, wf(scene, 3, 'sixty')], [T`+ 90`, wf(scene, 3, 'ninety')], [T`= 150`, wf(scene, 3, 'fifty')]]} lastColor={OK} />
      <Chip x={80} y={380} start={wf(scene, 0, 'two two one')} color={GRN} soft size={60}>2, 2, 1</Chip>
      <Chip x={1420} y={380} start={-20} color={VIO} soft size={60}>3, 1, 1: 60</Chip>
      <Label x={960} y={392} start={wf(scene, 4, 'few')} size={56} color={INK}>only a few splits</Label>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const hdr = (l: string, v: string, a: number, b: number, e: number) => (
    <>
      <Chip x={150} y={362} start={a} end={e} color={RED} size={56}>{l}</Chip>
      <Chip x={290} y={362} start={b} end={e} color={RED} size={56}>{v}</Chip>
    </>
  );
  const ex = (cx: number, cy: number, counts: number[], s: number, e: number) => <Mini cx={cx} cy={cy} counts={counts} start={s} end={e} />;
  return (
    <>
      <ChoiceRow x={380} y={180} size={56} greenAt={-60} pulses={[wf(scene, 0, 'choice a', 1), wf(scene, 1, 'choice b', 1), INF, wf(scene, 2, 'choice d', 1), wf(scene, 3, 'choice e', 1)]} />
      <Card x={100} y={330} w={1720} h={500} start={0} />
      {hdr('A', '60', wf(scene, 0, 'choice a', 1), wf(scene, 0, 'sixty'), L[1])}
      {hdr('B', '147', wf(scene, 1, 'choice b', 1), wf(scene, 1, 'forty seven'), L[2])}
      {hdr('D', '240', wf(scene, 2, 'choice d', 1), wf(scene, 2, 'two hundred forty'), L[3])}
      {hdr('E', '243', wf(scene, 3, 'choice e', 1), wf(scene, 3, 'forty three'), INF)}
      {/* A 60 */}
      <Chip x={620} y={500} center start={wf(scene, 0, 'three one one')} end={L[1]} color={OK} soft size={64}>3, 1, 1</Chip>
      <Chip x={1250} y={500} center start={wf(scene, 0, 'two two one')} end={L[1]} color={RED} soft dashed size={64}>2, 2, 1</Chip>
      <Dot x={1530} y={520} value="✗" start={wf(scene, 0, 'forgot')} end={L[1]} color={RED} />
      <Label x={1250} y={635} start={wf(scene, 0, 'forgot')} end={L[1]} size={56} color={RED}>forgot these</Label>
      {/* B 147 */}
      <Chip x={560} y={500} center start={wf(scene, 1, 'puts back')} end={L[2]} color={RED} soft dashed size={80}>+ 3</Chip>
      <Dot x={800} y={520} value="✗" start={wf(scene, 1, 'never')} end={L[2]} color={RED} />
      <Label x={560} y={650} start={wf(scene, 1, 'never')} end={L[2]} size={56} color={RED}>never put back</Label>
      {ex(1400, 460, [5, 0, 0], wf(scene, 1, 'three ways'), L[2])}
      {ex(1400, 560, [0, 5, 0], wf(scene, 1, 'three ways', 0, 10), L[2])}
      {ex(1400, 660, [0, 0, 5], wf(scene, 1, 'three ways', 0, 20), L[2])}
      {/* D 240 */}
      <Label x={740} y={405} start={wf(scene, 2, 'removes')} end={L[3]} size={56} color={INK}>removed:</Label>
      {ex(740, 520, [5, 0, 0], wf(scene, 2, 'three'), L[3])}
      {ex(740, 610, [0, 5, 0], wf(scene, 2, 'three', 0, 10), L[3])}
      {ex(740, 700, [0, 0, 5], wf(scene, 2, 'three', 0, 20), L[3])}
      <Label x={1350} y={405} start={wf(scene, 2, 'still')} end={L[3]} size={56} color={RED}>still allowed:</Label>
      {ex(1350, 520, [3, 2, 0], wf(scene, 2, 'still'), L[3])}
      <Dot x={1350} y={640} value="✗" start={wf(scene, 2, 'lets')} end={L[3]} color={RED} />
      {/* E 243 */}
      {ex(560, 520, [3, 2, 0], wf(scene, 3, 'every way'), INF)}
      <Label x={560} y={640} start={wf(scene, 3, 'even')} size={56} color={RED}>a kid gets nothing</Label>
      <Label x={1250} y={500} start={wf(scene, 3, 'every way')} size={64} color={INK}>counts every way</Label>
      <Dot x={1640} y={520} value="✗" start={wf(scene, 3, 'even')} color={RED} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; x: number; y: number; t1: number; t2: number }> = ({ w, sz, x, y, t1, t2 }) => (
  <>
    <Card x={x} y={y} w={w} h={sz * 3.5} start={0} color="#cfd4e2" />
    <Label x={x + 40} y={y + 24} center={false} start={t1} size={sz} w={w - 80} weight={900}>Four different toys, 3 kids, each toy to one kid.</Label>
    <Label x={x + 40} y={y + 24 + sz * 1.5} center={false} start={t2} size={sz} w={w - 80} weight={700}>Every kid gets at least one toy. How many ways?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={120} y={252} w={1680} sz={60} t1={wf(scene, 0, 'four')} t2={at(scene, 1) + 2} />
    {[0, 1, 2, 3].map((i) => <Fix key={i} id={i} p={shelf(i, 4, 540, 960, 300)} from={wf(scene, 0, 'four') + i * 5} />)}
    <Baskets />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={240} w={1240} sz={50} t1={0} t2={0} />
    {[0, 1, 2, 3].map((i) => <Fix key={i} id={i} p={shelf(i, 4, 585, 680, 240)} s={76} />)}
    {[0, 1, 2].map((b) => <Basket key={b} g={GC} b={b} top={700} h={150} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const th = sq(scene, 0, 'three three three three', 'the');
  const tw = sq(scene, 1, 'two two two two', 'kid');
  return (
    <>
      <Basket b={0} cross={[[wf(scene, 1, 'leave'), L[2]]]} />
      <Basket b={1} />
      <Basket b={2} />
      {[0, 1, 2, 3].map((i) => <Toy key={i} id={i} wp={route([170 + (i % 2) * 150, 220 + (i > 1 ? 150 : 0)], [[wf(scene, 2, 'give') + i * 3, slot(G, 0, i, 4)]])} />)}
      <EqSplit x={960} y={160} center size={76} parts={[['3', th[0]], [T`\times 3`, th[1]], [T`\times 3`, th[2]], [T`\times 3`, th[3]], [T`= 81`, wf(scene, 0, 'eighty')]]} lastColor={VIO} />
      <EqSplit x={960} y={265} center size={76} parts={[['2', tw[0]], [T`\times 2`, tw[1]], [T`\times 2`, tw[2]], [T`\times 2`, tw[3]], [T`= 16`, wf(scene, 1, 'sixteen')]]} lastColor={VIO} />
      <EqSplit x={960} y={370} center size={76} parts={[[T`3 \times 16`, wf(scene, 1, 'three kids')], [T`= 48`, wf(scene, 1, 'forty')]]} lastColor={VIO} />
      <EqSplit x={960} y={475} center size={84} parts={[['81', wf(scene, 3, 'eighty')], [T`- 48`, wf(scene, 3, 'minus')], [T`+ 3`, wf(scene, 3, 'plus')], [T`= 36`, wf(scene, 4, 'thirty')]]} lastColor={OK} />
      <Chip x={1560} y={215} center start={wf(scene, 2, 'three')} color={OK} size={64}>+ 3</Chip>
      <Badge x={1600} y={500} value="36" start={wf(scene, 4, 'thirty')} size={200} />
      <Confetti x={1600} y={500} start={wf(scene, 4, 'thirty')} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={250} start={wf(scene, 0, 'take away')} end={L2 + 400} size={96} weight={900} color={RED}>Take away</Label>
      <Label x={960} y={370} start={wf(scene, 0, 'leave')} end={L2 + 400} size={60} color={INK}>the ways that leave a kid out</Label>
      <Label x={960} y={500} start={wf(scene, 0, 'put back')} end={L2 + 400} size={96} weight={900} color={OK}>Put back</Label>
      <Label x={960} y={620} start={wf(scene, 0, 'took')} end={L2 + 400} size={60} color={INK}>what you took away twice</Label>
      <SignOff start={at(scene, 1, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': Sol1All,
  'sol1-leave': Sol1Leave,
  'sol1-twice': Sol1Twice,
  'sol2-three': Sol2Three,
  'sol2-two': Sol2Two,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): five toys over three empty baskets. No answer, no numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ fontSize: 84 }}>Everybody</span>, 'Gets', <span key="u" style={{ color: RED }}>Some?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 70 }}>
      <div style={{ display: 'flex', gap: 14 }}>
        {[0, 1, 2, 3, 4].map((i) => <ToyIcon key={i} id={i} s={112} />)}
      </div>
      <div style={{ display: 'flex', gap: 24 }}>
        {[0, 1, 2].map((b) => <div key={b} style={{ width: 190, height: 130, boxSizing: 'border-box', border: '8px solid #c9cfdd', background: '#fff', borderRadius: '10px 10px 36px 36px' }} />)}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
