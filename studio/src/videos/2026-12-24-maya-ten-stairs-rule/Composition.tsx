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

export const SLUG = '2026-12-24-maya-ten-stairs-rule';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const ONE = C.primary; // one-step = teal
const TWO = C.violet; // two-step = purple
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const MUTE = '#6b7385';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).map((t) => t.replace(/[^\w'-]/g, '')).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- staircase + Maya ----------
type G = { x0: number; y0: number; sw: number; sh: number };
const G0: G = { x0: 200, y0: 780, sw: 150, sh: 44 }; // big staircase, 10 steps (rule, climb, recap)
const GV: G = { x0: 200, y0: 780, sw: 136, sh: 40 }; // 11 steps (variant answer)
const G1: G = { x0: 120, y0: 820, sw: 64, sh: 52 }; // small staircase (intro, question, asked)
const GT: G = { x0: 250, y0: 730, sw: 134, sh: 28 }; // inside the trap card
const tp = (p: number, g: G) => ({ x: p <= 0 ? g.x0 - 54 : g.x0 + (p - 0.5) * g.sw, y: g.y0 - Math.max(p, 0) * g.sh - 40 });
const bp = (p: number, g: G) => ({ x: p <= 0 ? g.x0 - 70 : g.x0 + (p - 0.5) * g.sw, y: g.y0 - p * g.sh - 56 });
const arcMid = (a: number, b: number, g: G) => {
  const A = tp(a, g), B = tp(b, g);
  return { x: (A.x + B.x) / 2, y: 0.25 * (A.y + 30) + 0.5 * (Math.min(A.y, B.y) - 80) + 0.25 * (B.y + 30) };
};
type Hop = [number, number]; // [start frame, step reached]
const HOP = 14;
const hopState = (f: number, hops: Hop[]) => {
  let prev = 0;
  for (const [s, to] of hops) {
    if (f < s) break;
    const t = Math.min(1, (f - s) / HOP);
    if (t < 1) return { pos: prev + (to - prev) * t, lift: Math.sin(Math.PI * t) * 60 };
    prev = to;
  }
  return { pos: prev, lift: 0 };
};
type Arc = [number, number, string, number, number?]; // from step, to step, color, start frame, end frame
const Stairs: React.FC<{ n?: number; g?: G; numsIn?: boolean; nums?: boolean; split?: number; pos?: number; lift?: number; arcs?: Arc[]; s?: number; tx?: number; ty?: number; token?: boolean; op?: number }> = ({
  n = 10, g = G1, numsIn = false, nums = false, split, pos = 0, lift = 0, arcs = [], s = 1, tx = 0, ty = 0, token = true, op = 1,
}) => {
  const f = useCurrentFrame();
  const me = tp(pos, g);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0', opacity: op, pointerEvents: 'none' }}>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        <line x1={g.x0 - 110} y1={g.y0} x2={g.x0} y2={g.y0} stroke="#cfd4e2" strokeWidth={6} strokeLinecap="round" />
        {Array.from({ length: n }, (_, k) => (
          <rect key={k} x={g.x0 + k * g.sw} y={g.y0 - (k + 1) * g.sh} width={g.sw} height={(k + 1) * g.sh} fill="#e8eaf1" stroke="#cfd4e2" strokeWidth={3} />
        ))}
        {numsIn && Array.from({ length: n }, (_, k) => (
          <text key={k} x={g.x0 + k * g.sw + g.sw / 2} y={g.y0 - (k + 1) * g.sh + 40} fontSize={48} fontWeight={800} fill={MUTE} textAnchor="middle">{k + 1}</text>
        ))}
        {nums && Array.from({ length: n }, (_, k) => (
          <text key={k} x={g.x0 + k * g.sw + g.sw / 2} y={g.y0 + 50} fontSize={48} fontWeight={800} fill={MUTE} textAnchor="middle">{k + 1}</text>
        ))}
        {split !== undefined && f >= split && (
          <line x1={g.x0 + 4.5 * g.sw} y1={g.y0 - 330} x2={g.x0 + 4.5 * g.sw} y2={g.y0} stroke={AMB} strokeWidth={8} strokeDasharray="18 14" opacity={ease(f, split, 10)} />
        )}
        {arcs.map(([a, b, col, st, en = INF], i) => {
          if (f < st || f >= en) return null;
          const A = tp(a, g), B = tp(b, g);
          return <path key={i} opacity={1 - ease(f, en - 7, 7)} d={`M ${A.x} ${A.y + 30} Q ${(A.x + B.x) / 2} ${Math.min(A.y, B.y) - 80} ${B.x} ${B.y + 30}`} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" strokeDasharray="1" pathLength={1} strokeDashoffset={1 - ease(f, st, 14)} />;
        })}
        {token && (
          <g transform={`translate(${me.x}, ${me.y - lift})`}>
            <circle r={36} fill="#fff" stroke={TWO} strokeWidth={7} />
            <text y={17} fontSize={48} fontWeight={900} fill={TWO} textAnchor="middle">M</text>
          </g>
        )}
      </svg>
    </div>
  );
};
/** The small staircase shrunk to the left (question scene). */
const stairsSmall = (k: number) => ({ s: 1 - 0.3 * k, tx: 16 * k, ty: 186 * k });
/** The small staircase at the bottom left (asked and pause cards: question + choices on top). */
const stairsLow = { s: 0.42, tx: 50, ty: 488 };

/** A count badge on a tread (step 0 = the ground). `rings` light it up between two frames. */
const TB: React.FC<{ g: G; p: number; v: string | number; start: number; end?: number; color?: string; fill?: string; rings?: [string, number, number][] }> = ({
  g, p, v, start, end = INF, color = ONE, fill, rings = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const c = bp(p, g);
  const ring = rings.find(([, a, b]) => f >= a && f < b);
  return (
    <div style={{ position: 'absolute', left: c.x - 46, top: c.y - 46, width: 92, height: 92, boxSizing: 'border-box', borderRadius: '50%', background: fill ?? '#fff', border: `6px solid ${fill ?? color}`, color: fill ? '#fff' : color === ONE ? C.ink : color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.12, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: ring ? `0 0 0 9px ${ring[0]}` : '0 3px 8px rgba(30,40,80,0.14)' }}>
      {v}
    </div>
  );
};

/** A red cross drawn at (x, y). */
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = size / 2;
  return (
    <svg style={{ position: 'absolute', left: x - h, top: y - h, overflow: 'visible', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} width={size} height={size}>
      <path d={`M 4 4 L ${size - 4} ${size - 4} M ${size - 4} 4 L 4 ${size - 4}`} stroke={RED} strokeWidth={12} strokeLinecap="round" />
    </svg>
  );
};
const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, overflow: 'visible', opacity: ease(f, start, 8) }} width={size} height={size}>
      <path d={`M 4 ${size * 0.55} L ${size * 0.38} ${size - 6} L ${size - 4} 6`} fill="none" stroke={OK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- move strips ----------
const U = 56, TH = 72;
const MStrip: React.FC<{ x: number; y: number; kinds: number[]; start?: number; end?: number; starts?: (number | null)[] }> = ({ x, y, kinds, start = 0, end = INF, starts }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let cx = 0;
  const g = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: g }}>
      {kinds.map((k, i) => {
        const left = cx;
        cx += k * U;
        const s = starts?.[i];
        if (s != null && f < s) return null;
        const sc = s != null ? Math.min(1.08, pop(f, s)) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: x + left, top: y, width: k * U, height: TH, boxSizing: 'border-box', background: k === 1 ? ONE : TWO, border: `3px solid ${C.bg}`, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900, transform: `scale(${sc})`, boxShadow: '0 3px 8px rgba(30,40,80,0.14)' }}>
            {k}
          </div>
        );
      })}
    </div>
  );
};

// ---------- gaps between singles (solution 2) ----------
const CW = 70;
const gapX = (x: number, j: number) => x + 2 * (j - 1) * CW; // gap j (1-based)
/** `singles` green chips with a gap before, between and after them. */
const GapRow: React.FC<{ x: number; y: number; singles: number; chips: number[]; gaps: number[]; hot?: { gap: number; from: number; to: number; color: string }[] }> = ({ x, y, singles, chips, gaps, hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: singles + 1 }, (_, j) => {
        const st = gaps[j];
        if (f < st) return null;
        const h = hot.find((o) => o.gap === j + 1 && f >= o.from && f < o.to);
        return (
          <div key={`g${j}`} style={{ position: 'absolute', left: gapX(x, j + 1), top: y, width: 64, height: TH, boxSizing: 'border-box', borderRadius: 14, border: `5px dashed ${h ? h.color : '#b8bfd2'}`, background: h ? 'rgba(255,255,255,0.9)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: MUTE, fontSize: 48, fontWeight: 800, opacity: ease(f, st, 8) }}>{j + 1}</div>
        );
      })}
      {Array.from({ length: singles }, (_, i) => {
        const st = chips[i];
        if (f < st) return null;
        return (
          <div key={`s${i}`} style={{ position: 'absolute', left: x + (2 * i + 1) * CW, top: y, width: 64, height: TH, boxSizing: 'border-box', borderRadius: 14, background: ONE, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.08, pop(f, st))})` }}>1</div>
        );
      })}
    </>
  );
};
/** A violet double sitting above gap `gx` (pixel x). */
const DChip: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y - (1 - Math.min(1, pop(f, start))) * 30, width: 64, height: TH, boxSizing: 'border-box', borderRadius: 14, background: TWO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>2</div>
  );
};

// ---------- the "doubles used" table ----------
const TX = 1150, TY = 180;
const rowY = (k: number) => TY + 130 + k * 86;
const Table: React.FC<{ rows: Record<number, [number, number]>; marks?: [number, number, string][]; start?: number }> = ({ rows, marks = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: TX, top: TY, width: 700, height: 650, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) }} />
      <Label x={TX + 190} y={TY + 20} size={48} weight={900} color={TWO} start={start}>doubles used</Label>
      <Label x={TX + 540} y={TY + 20} size={48} weight={900} color={ONE} start={start}>ways</Label>
      {Object.entries(rows).map(([k, [a, b]]) => (
        <div key={k}>
          <Label x={TX + 190} y={rowY(+k)} size={60} weight={900} color={TWO} start={a}>{k}</Label>
          <Label x={TX + 540} y={rowY(+k)} size={60} weight={900} color={OK} start={b}>{[1, 9, 21, 10, 0, 0][+k]}</Label>
        </div>
      ))}
      {marks.map(([k, s, col], i) => f >= s && (
        <div key={i} style={{ position: 'absolute', left: TX + 40, top: rowY(k) - 12, width: 620, height: 90, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${col}`, opacity: ease(f, s, 8) }} />
      ))}
    </>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Maya {mk(m1, 'climbs a staircase of 10 steps')}. With each move she goes up either {mk(m2, '1 step or 2 steps')}, but {mk(m3, 'she never makes two 2-step moves in a row')}. In how many different ways can she climb the staircase?
    </div>
  );
};
const CHOICES = ['34', '41', '55', '64', '89'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `scale(${Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : TWO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'two big');
  const t2 = wf(scene, 0, 'back to back');
  const hs = hopState(f, [[t1, 2], [t2, 4]]);
  const m = arcMid(2, 4, G1);
  return (
    <>
      <Stairs numsIn pos={hs.pos} lift={hs.lift} arcs={[[0, 2, TWO, t1 + 2], [2, 4, TWO, t2 + 2]]} />
      <Cross x={m.x} y={m.y} start={t2 + 18} />
      <Chip x={800} y={330} start={t2 + 18} color={RED} soft size={64}>2 then 2: never</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  return (
    <>
      <Stairs {...stairsSmall(k)} />
      <QCard x={640} y={170} w={1220} sz={50} m1={wf(scene, 0, 'climbs ten steps')} m2={wf(scene, 0, 'one step or two steps')} m3={wf(scene, 1, 'never makes')} />
      <ChoiceRow x={640} y={620} size={52} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const sg = wf(scene, 0, 'a single', 1), db = wf(scene, 0, 'a double', 1);
  const s2 = wf(scene, 1, 'singles in a row');
  const d2 = wf(scene, 1, 'doubles in a row');
  const om = wf(scene, 1, 'order matters');
  return (
    <>
      <QCard x={60} y={170} w={1800} sz={48} />
      <ChoiceRow x={60} y={430} size={48} />
      <Stairs {...stairsLow} />
      <Win from={0} to={L2}>
        <MStrip x={700} y={590} kinds={[1]} start={sg - 6} />
        <Chip x={860} y={590} start={sg} color={ONE} size={56}>single</Chip>
        <MStrip x={700} y={700} kinds={[2]} start={db - 6} />
        <Chip x={860} y={700} start={db} color={TWO} size={56}>double</Chip>
      </Win>
      <Win from={L2}>
        <MStrip x={700} y={545} kinds={[1, 1]} start={s2 - 6} />
        <Tick x={900} y={581} start={wf(scene, 1, 'are fine')} />
        <MStrip x={700} y={632} kinds={[2, 2]} start={d2 - 6} />
        <Cross x={980} y={668} start={wf(scene, 1, 'are not')} />
        <MStrip x={700} y={719} kinds={[1, 2]} start={om - 6} />
        <Label x={930} y={717} center={false} size={64} color={MUTE} start={om}>≠</Label>
        <MStrip x={1010} y={719} kinds={[2, 1]} start={om} />
        <Chip x={1230} y={710} start={om + 4} color={TWO} soft size={52}>order matters</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} w={1300} sz={48} y={170} />
    <ChoiceRow x={60} y={500} size={48} />
    <Stairs {...stairsLow} />
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: look at the last move ----------
const RK = 6; // the step used to explain the rule
const Rule: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L1 = at(scene, 1);
  const g1 = wf(scene, 1, 'a single', 1);
  const d1 = wf(scene, 2, 'a double', 1);
  const back = wf(scene, 2, 'further back');
  const cant = wf(scene, 2, "can't be");
  const s3 = wf(scene, 3, 'a single', 1);
  const d3 = wf(scene, 3, 'a double', 1);
  const three = wf(scene, 3, 'three steps below');
  const one = wf(scene, 4, 'one step below');
  const m = arcMid(2, 4, G0);
  return (
    <>
      <Stairs g={G0} nums token={false} arcs={[
        [5, RK, ONE, g1, L2],
        [4, RK, TWO, d1, L3],
        [2, 4, TWO, back, L3],
        [3, 4, ONE, s3],
        [4, RK, TWO, d3],
        [5, RK, ONE, one, INF],
      ]} />
      <Label x={960} y={190} size={56} start={wf(scene, 0, 'how many ways')} end={L1}>ways to reach each step</Label>
      <TB g={G0} p={RK} v="?" color={AMB} start={wf(scene, 1, 'last move')} />
      <Label x={960} y={190} size={56} color={ONE} start={g1} end={L2}>single: from 1 step below</Label>
      <Label x={960} y={190} size={56} color={TWO} start={d1} end={L3}>double: look one move further back</Label>
      <Cross x={m.x} y={m.y} start={cant} end={L3} />
      <Label x={960} y={290} size={52} color={RED} start={cant} end={L3}>not another double!</Label>
      <Chip x={960} y={190} center start={three} end={L4} color={TWO} soft size={56}>single, then double: 3 steps below</Chip>
      <Chip x={510} y={190} start={one} color={ONE} soft size={56}>1 step below</Chip>
      <Label x={960} y={196} center={false} size={64} color={MUTE} start={one + 6}>+</Label>
      <Chip x={1050} y={190} start={wf(scene, 4, 'three steps below')} color={TWO} soft size={56}>3 steps below</Chip>
    </>
  );
};

// ---------- solution 1: count up ----------
const V = [1, 1, 2, 3, 4, 6, 9, 13, 19, 28, 41];
const Climb: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 6);
  const end = lineEnd(scene, 6);
  // [step, first source cue, second source cue, value cue]
  const cue: [number, number, number, number][] = [];
  const add = (k: number, c: number[]) => cue.push([k, c[0], c[c.length - 2], c[c.length - 1]]);
  add(3, sq(scene, 1, 'two plus one three', 'step three'));
  add(4, sq(scene, 1, 'three plus one four', 'step four'));
  add(5, sq(scene, 2, 'four plus two six', 'step five'));
  add(6, sq(scene, 2, 'six plus three nine', 'step six'));
  add(7, sq(scene, 3, 'nine plus four thirteen', 'step seven'));
  add(8, sq(scene, 3, 'thirteen plus six nineteen', 'step eight'));
  add(9, sq(scene, 4, 'nineteen plus nine twenty-eight', 'step nine'));
  const t10 = sq(scene, 5, 'twenty-eight thirteen', 'step ten');
  cue.push([10, t10[0], t10[1], wf(scene, 6, 'forty-one')]);
  const starts = [wf(scene, 0, 'a one', 1), wf(scene, 0, 'one way'), wf(scene, 0, 'two ways'), ...cue.map((c) => c[3])];
  const rings: [string, number, number][][] = Array.from({ length: 11 }, () => []);
  for (const [k, a, b, v] of cue) {
    rings[k - 1].push([ONE, a, v + 20]);
    rings[k - 3].push([TWO, b, v + 20]);
  }
  const ts = sq(scene, 0, 'two singles one double');
  return (
    <>
      <Stairs g={G0} nums token={false} />
      {V.map((v, p) => (
        <TB key={p} g={G0} p={p} v={v} start={starts[p]} color={p === 10 ? OK : ONE} fill={p === 10 ? OK : undefined} rings={rings[p]} />
      ))}
      <Win from={0} to={at(scene, 1)}>
        <MStrip x={240} y={230} kinds={[1, 1]} start={ts[0] - 4} />
        <Label x={390} y={232} center={false} size={56} color={MUTE} start={ts[1]}>or</Label>
        <MStrip x={490} y={230} kinds={[2]} start={ts[2] - 4} />
      </Win>
      <ChoiceRow x={60} y={170} size={52} start={L6} greenAt={wf(scene, 6, 'choice')} />
      <Confetti x={700} y={420} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: sort by doubles ----------
const Sol2Small: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 4);
  const rows: Record<number, [number, number]> = {
    0: [wf(scene, 1, 'no doubles'), wf(scene, 1, 'one way')],
    1: [wf(scene, 1, 'one double'), wf(scene, 1, 'nine ways')],
    2: [wf(scene, 2, 'two doubles'), wf(scene, 4, 'twenty-one')],
  };
  const RX = 100, RYk = 470;
  const c6 = wf(scene, 2, 'six singles', 1);
  const g7 = wf(scene, 2, 'seven gaps');
  const chips = Array.from({ length: 6 }, (_, i) => c6 + i * 4);
  const gaps = Array.from({ length: 7 }, (_, j) => g7 + j * 4);
  const seven = wf(scene, 3, 'seven choices'), then6 = wf(scene, 3, 'then six');
  const f = useCurrentFrame();
  const n9 = wf(scene, 1, 'nine spots');
  const spot = Math.max(0, Math.min(8, Math.floor((f - n9) / 6))); // the double visits its nine spots
  const same = wf(scene, 4, 'look the same'), twice = wf(scene, 4, 'counted twice');
  const sw = ease(f, twice, 26);
  const A = gapX(RX, 3) + (gapX(RX, 6) - gapX(RX, 3)) * sw;
  const B = gapX(RX, 6) + (gapX(RX, 3) - gapX(RX, 6)) * sw;
  return (
    <>
      <Label x={100} y={190} center={false} size={56} start={wf(scene, 0, 'sorting')} end={L4}>sort by how many doubles</Label>
      <Table rows={rows} start={0} />
      <Win from={rows[0][0]} to={rows[1][0]}>
        <Label x={100} y={360} center={false} size={56} color={ONE} start={0}>10 singles</Label>
        <MStrip x={100} y={RYk} kinds={Array(10).fill(1)} />
      </Win>
      <Win from={rows[1][0]} to={at(scene, 2)}>
        <Label x={100} y={360} center={false} size={56} color={TWO} start={0}>1 double, 8 singles</Label>
        <MStrip x={100} y={RYk} kinds={Array.from({ length: 9 }, (_, i) => (i === spot ? 2 : 1))} />
      </Win>
      <Label x={100} y={270} center={false} size={56} color={TWO} start={rows[2][0]}>2 doubles</Label>
      <Label x={420} y={270} center={false} size={56} color={ONE} start={c6}>6 singles → 7 gaps</Label>
      <GapRow x={RX} y={RYk} singles={6} chips={chips} gaps={gaps} />
      <DChip x={f >= twice ? A : gapX(RX, 3)} y={RYk - 100} start={seven} />
      <DChip x={f >= twice ? B : gapX(RX, 6)} y={RYk - 100} start={then6} />
      <Label x={100} y={RYk + 92} center={false} size={52} start={wf(scene, 3, 'own gap')} end={L4}>1 double per gap</Label>
      <EqSplit x={100} y={650} size={72} parts={[[T`7`, seven], [T`{} \times 6`, then6], [T`{} = 42`, wf(scene, 3, 'forty-two')]]} end={INF} />
      <Label x={560} y={RYk + 92} center={false} size={56} color={AMB} start={same}>same climb!</Label>
      <EqSplit x={100} y={745} size={72} parts={[[T`42 \div 2 =`, wf(scene, 4, 'half of')], [T`21`, rows[2][1]]]} lastColor={OK} />
    </>
  );
};

const Sol2Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const rows: Record<number, [number, number]> = {
    0: [0, 0], 1: [0, 0], 2: [0, 0],
    3: [wf(scene, 0, 'three doubles'), wf(scene, 1, 'is ten', 1)],
    4: [wf(scene, 2, 'four doubles'), wf(scene, 2, 'not enough')],
    5: [wf(scene, 2, 'five doubles'), wf(scene, 2, 'no singles')],
  };
  const RX = 100, RYk = 470;
  const s4 = wf(scene, 0, 'four singles', 1), g5 = wf(scene, 0, 'five gaps');
  const fill = sq(scene, 0, 'three', 'fill');
  const e2 = wf(scene, 0, 'two empty');
  const eqA = sq(scene, 1, 'five four twenty half ten', 'the two empty gaps');
  const t2 = wf(scene, 2, 'two singles', 1), g3 = wf(scene, 2, 'three gaps');
  const nope = wf(scene, 2, 'not enough');
  const five = wf(scene, 2, 'five doubles');
  const sum = sq(scene, 3, 'one nine twenty-one ten forty-one');
  const gapIdx = [1, 3, 5];
  return (
    <>
      <Table rows={rows} marks={[[0, sum[0], OK], [1, sum[1], OK], [2, sum[2], OK], [3, sum[3], OK]]} />
      <Win from={0} to={L3}>
        <Label x={100} y={270} center={false} size={56} color={TWO} start={rows[3][0]}>3 doubles, 4 singles</Label>
        <GapRow x={RX} y={RYk} singles={4} chips={Array.from({ length: 4 }, (_, i) => s4 + i * 4)} gaps={Array.from({ length: 5 }, (_, j) => g5 + j * 4)}
          hot={[2, 4].map((gap) => ({ gap, from: e2, to: INF, color: AMB }))} />
        {gapIdx.map((gap, i) => <DChip key={gap} x={gapX(RX, gap)} y={RYk - 100} start={fill[0] + i * 8} />)}
        <EqSplit x={100} y={620} size={72} parts={[[T`5`, eqA[0]], [T`{} \times 4`, eqA[1]], [T`{} = 20`, eqA[2]]]} />
        <EqSplit x={100} y={715} size={72} parts={[[T`20 \div 2 =`, eqA[3]], [T`10`, eqA[4]]]} lastColor={OK} />
      </Win>
      <Win from={L3} to={L4}>
        <Label x={100} y={270} center={false} size={56} color={TWO} start={rows[4][0]}>4 doubles, 2 singles</Label>
        <GapRow x={RX} y={RYk} singles={2} chips={[t2, t2 + 4]} gaps={[g3, g3 + 4, g3 + 8]} />
        {[1, 2, 3].map((gap, i) => <DChip key={gap} x={gapX(RX, gap)} y={RYk - 100} start={g3 + 10 + i * 6} />)}
        <DChip x={gapX(RX, 3) + 140} y={RYk - 100} start={nope} />
        <Cross x={gapX(RX, 3) + 172} y={RYk - 64} start={nope + 8} />
        <Label x={100} y={RYk + 100} center={false} size={52} color={RED} start={nope}>4 doubles, 3 gaps</Label>
        {[0, 1, 2, 3, 4].map((i) => <DChip key={i} x={RX + i * 84} y={640} start={five + i * 3} />)}
        <div style={{ position: 'absolute', left: RX - 14, top: 670, width: 5 * 84 + 14, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', opacity: ease(f, five + 20, 10) }} />
        <Label x={100} y={730} center={false} size={52} color={RED} start={wf(scene, 2, 'no singles')}>no singles: doubles touch</Label>
      </Win>
      <Win from={L4}>
        <EqSplit x={100} y={400} size={84} parts={[
          [T`1`, sum[0]], [T`{} + 9`, sum[1]], [T`{} + 21`, sum[2]], [T`{} + 10`, sum[3]], [T`{} = 41`, sum[4]],
        ]} lastColor={OK} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- traps ----------
const Head: React.FC<{ letter: string; value: string; start: number; end?: number }> = ({ letter, value, start, end }) => (
  <Chip x={140} y={200} start={start} end={end} color={RED} size={64}>{letter}  {value}</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const [t34, t55, t89] = sq(scene, 1, 'thirty-four fifty-five eighty-nine', 'steps eight nine and ten get');
  const c55 = wf(scene, 2, 'fifty-five'), c34 = wf(scene, 3, 'thirty-four');
  const [e1, e2] = sq(scene, 4, 'eight eight', 'split at step five');
  const jump = wf(scene, 5, 'jump over');
  return (
    <>
      <Card x={100} y={170} w={1720} h={640} start={0} />
      <Head letter="E" value="89" start={wf(scene, 0, 'choice e')} end={L2} />
      <Head letter="C" value="55" start={wf(scene, 2, 'choice c')} end={L3} />
      <Head letter="A" value="34" start={wf(scene, 3, 'choice a')} end={L4} />
      <Head letter="D" value="64" start={wf(scene, 4, 'choice d')} />
      <Label x={160} y={330} center={false} size={60} color={RED} start={wf(scene, 0, 'forgets the rule')} end={L2}>forgets the rule</Label>
      <Label x={160} y={330} center={false} size={60} color={RED} start={wf(scene, 2, 'stopped at')} end={L3}>stopped at step 9</Label>
      <Label x={160} y={330} center={false} size={60} color={RED} start={wf(scene, 3, 'stopped at')} end={L4}>stopped at step 8</Label>
      <Win>
        <Stairs g={GT} nums token={false} split={wf(scene, 4, 'split at')} arcs={[[4, 6, TWO, jump]]} />
        <Label x={160} y={410} center={false} size={52} start={wf(scene, 1, 'add the two')} end={L2}>add the two counts just below</Label>
        <TB g={GT} p={8} v={34} color={RED} start={t34} end={L4} rings={[[AMB, c34, L4]]} />
        <TB g={GT} p={9} v={55} color={RED} start={t55} end={L4} rings={[[AMB, c55, L3]]} />
        <TB g={GT} p={10} v={89} color={RED} start={t89} end={L2} />
        <Label x={GT.x0 + 2 * GT.sw} y={520} size={56} color={RED} start={e1}>8 ways</Label>
        <Label x={GT.x0 + 7.3 * GT.sw} y={400} size={56} color={RED} start={e2}>8 ways</Label>
        <EqSplit x={420} y={206} size={72} color={RED} parts={[[T`8 \times 8 =`, e1], [T`64`, e2 + 4]]} />
        <Label x={160} y={330} center={false} size={52} color={RED} start={wf(scene, 5, 'misses')}>misses climbs that jump over step 5</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Now Maya climbs 11 steps. Each move she goes up 1 step or 2 steps, and she never makes two 2-step moves in a row. How many ways?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={ONE} size={56}>Your turn!</Chip>
    <Stairs n={11} {...stairsSmall(1)} />
    <VCard x={640} y={250} w={1220} sz={50} />
    <Chip x={640} y={520} start={wf(scene, 0, 'eleven steps')} color={TWO} soft size={52}>11 steps, 1 or 2 per move</Chip>
    <Chip x={640} y={635} start={wf(scene, 0, 'same rule')} color={ONE} soft size={52}>never 2, then 2</Chip>
    <Chip x={1130} y={635} start={wf(scene, 0, 'how many ways')} color={ONE} size={52}>How many ways?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={ONE} size={56}>Your turn!</Chip>
    <VCard x={60} y={295} w={1160} sz={48} />
    <Stairs n={11} {...stairsLow} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const b0 = wf(scene, 0, 'our counts');
  const t10 = wf(scene, 1, 'step ten', 1);
  const t8 = wf(scene, 1, 'step eight', 1);
  const f41 = wf(scene, 1, 'forty-one');
  const f19 = wf(scene, 1, 'nineteen');
  const s60 = wf(scene, 3, 'sixty');
  return (
    <>
      <Stairs g={GV} n={11} nums token={false} />
      {V.map((v, p) => (
        <TB key={p} g={GV} p={p} v={v} start={b0 + p * 3} rings={p === 10 ? [[ONE, f41, L3]] : p === 8 ? [[TWO, f19, L3]] : []} />
      ))}
      <Chip x={240} y={170} start={t10} end={L2} color={ONE} soft size={52}>1 step below: step 10</Chip>
      <Chip x={240} y={280} start={t8} end={L2} color={TWO} soft size={52}>3 steps below: step 8</Chip>
      <EqSplit x={100} y={190} size={96} parts={[[T`41 + 19 =`, wf(scene, 2, 'forty-one')]]} end={L3} />
      <TB g={GV} p={11} v={60} fill={OK} start={s60} />
      <Label x={480} y={290} center={false} size={64} color={OK} start={s60}>ways</Label>
      <Confetti x={330} y={330} start={end} seed={11} />
      <Badge x={330} y={330} value="60" start={s60} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const lb = wf(scene, 1, 'look back');
  return (
    <>
      <Stairs g={G0} nums token={false} arcs={[
        [5, 6, ONE, wf(scene, 0, 'last move'), lb],
        [4, 6, TWO, wf(scene, 0, 'came from'), lb],
        [3, 4, ONE, wf(scene, 1, 'look back'), L3],
        [4, 6, TWO, wf(scene, 1, 'look back', 0, 12), L3],
      ]} />
      <Label x={960} y={200} size={64} weight={900} start={wf(scene, 0, 'ask')} end={lb}>What was the last move?</Label>
      <Label x={960} y={200} size={64} weight={900} color={TWO} start={wf(scene, 1, 'look back')} end={L3}>Look back one move more</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep climbing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-climb': Climb,
  'sol2-small': Sol2Small,
  'sol2-big': Sol2Big,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the staircase, Maya at the bottom, two violet hops in a row, the second crossed out. No answer, no choices.
const TG: G = { x0: 50, y0: 530, sw: 56, sh: 44 };
export const Thumb: React.FC = () => {
  const m = arcMid(2, 4, TG);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Count the', <span key="u" style={{ color: RED }}>Climbs?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <Stairs g={TG} arcs={[[0, 2, TWO, -100], [2, 4, TWO, -100]]} />
        <Cross x={m.x} y={m.y} start={-100} size={80} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
