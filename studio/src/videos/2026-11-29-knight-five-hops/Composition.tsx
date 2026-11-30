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

export const SLUG = '2026-11-29-knight-five-hops';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const LT = '#f3efe6';
const DK = '#b9a98f';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). Tokens split on spaces only (hyphens stay). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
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

// ---------- the board ----------
type G = { x: number; y: number; s: number; n: number };
type Pt = [number, number];
const gx = (g: G, c: number) => g.x + c * g.s + g.s / 2;
const gy = (g: G, r: number) => g.y + (g.n - 1 - r) * g.s + g.s / 2;
const isDark = (c: number, r: number) => (c + r) % 2 === 0;
const key = (c: number, r: number) => `${c},${r}`;
const JUMPS: Pt[] = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const nbrs = (c: number, r: number, n: number): Pt[] =>
  JUMPS.map(([a, b]) => [c + a, r + b] as Pt).filter(([x, y]) => x >= 0 && x < n && y >= 0 && y < n);
const after = (k: number, n: number) => {
  let cur = new Set<string>([key(0, 0)]);
  for (let i = 0; i < k; i++) {
    const nx = new Set<string>();
    cur.forEach((s) => {
      const [c, r] = s.split(',').map(Number);
      nbrs(c, r, n).forEach(([x, y]) => nx.add(key(x, y)));
    });
    cur = nx;
  }
  return cur;
};
const fewest = (n: number) => {
  const d = new Map<string, number>([[key(0, 0), 0]]);
  const q: Pt[] = [[0, 0]];
  while (q.length) {
    const [c, r] = q.shift() as Pt;
    nbrs(c, r, n).forEach(([x, y]) => {
      if (!d.has(key(x, y))) {
        d.set(key(x, y), (d.get(key(c, r)) as number) + 1);
        q.push([x, y]);
      }
    });
  }
  return d;
};
const cellsOf = (n: number): Pt[] => {
  const out: Pt[] = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out.push([c, r]);
  return out;
};
const FW8 = fewest(8);
const FW7 = fewest(7);
const A8 = [0, 1, 2, 3, 4, 5].map((k) => after(k, 8));
const LIGHT8 = cellsOf(8).filter(([c, r]) => !isDark(c, r));

type CellS = {
  fill?: string; ff?: number; // overlay colour (rgba) and the frame it fades in
  label?: string | number; lf?: number; lc?: string; lo?: number; lsz?: number; // label, frame, colour, opacity, size
  ring?: string; rf?: number; pulse?: boolean; // ring
  wash?: number; wfr?: number; // grey wash opacity from a frame
};

const Board: React.FC<{ g: G; cell?: (c: number, r: number) => CellS | undefined; op?: number }> = ({ g, cell, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: g.x, top: g.y, width: g.n * g.s, height: g.n * g.s, borderRadius: 14, overflow: 'hidden', boxShadow: '0 6px 24px rgba(30,40,80,0.14)', opacity: op, background: LT }}>
      {cellsOf(g.n).map(([c, r]) => {
        const cs = (cell ? cell(c, r) : undefined) ?? {};
        const left = c * g.s;
        const top = (g.n - 1 - r) * g.s;
        const fo = cs.fill ? ease(f, cs.ff ?? 0, 8) : 0;
        const wo = cs.wash ? ease(f, cs.wfr ?? 0, 14) * cs.wash : 0;
        const lshow = cs.label !== undefined && f >= (cs.lf ?? 0);
        const lp = lshow ? Math.min(1.08, pop(f, cs.lf ?? 0)) : 0;
        const rshow = cs.ring && f >= (cs.rf ?? 0);
        const pul = cs.pulse ? 0.65 + 0.35 * Math.sin(f / 5) : 1;
        return (
          <div key={`${c}-${r}`} style={{ position: 'absolute', left, top, width: g.s, height: g.s, boxSizing: 'border-box', background: isDark(c, r) ? DK : LT, boxShadow: 'inset 0 0 0 1px rgba(60,50,30,0.07)' }}>
            {cs.fill && <div style={{ position: 'absolute', inset: 0, background: cs.fill, opacity: fo }} />}
            {cs.wash ? <div style={{ position: 'absolute', inset: 0, background: '#6f7686', opacity: wo }} /> : null}
            {rshow && <div style={{ position: 'absolute', inset: 3, boxSizing: 'border-box', border: `${Math.max(4, g.s / 14)}px solid ${cs.ring}`, borderRadius: 10, opacity: pul }} />}
            {lshow && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: cs.lsz ?? Math.min(54, Math.round(g.s * 0.66)), fontWeight: 900, color: cs.lc ?? C.ink, opacity: cs.lo ?? 1, transform: `scale(${lp})` }}>
                {cs.label}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const Knight: React.FC<{ g: G; pos: Pt; scale?: number; op?: number }> = ({ g, pos, scale = 1, op = 1 }) => (
  <div style={{ position: 'absolute', left: gx(g, pos[0]) - g.s / 2, top: gy(g, pos[1]) - g.s / 2, width: g.s, height: g.s, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: g.s * 1.2 * scale, lineHeight: 1, color: '#2b2b2b', opacity: op, textShadow: '0 0 5px #fff, 0 0 2px #fff', fontFamily: '"DejaVu Sans","Noto Sans Symbols 2","Segoe UI Symbol",sans-serif' }}>
    {'♞︎'}
  </div>
);

const corner = (a: Pt, b: Pt): Pt => (Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]) ? [b[0], a[1]] : [a[0], b[1]]);
/** The L through a knight move: the long side first, then the short one. */
const lp = (a: Pt, b: Pt): Pt[] => [a, corner(a, b), b];
const lpos = (a: Pt, b: Pt, u: number): Pt => {
  const c = corner(a, b);
  const t = u * 3;
  if (t <= 2) return [a[0] + ((c[0] - a[0]) * t) / 2, a[1] + ((c[1] - a[1]) * t) / 2];
  const k = t - 2;
  return [c[0] + (b[0] - c[0]) * k, c[1] + (b[1] - c[1]) * k];
};
type Leg = { to: Pt; at: number; dur?: number };
/** The knight's square at frame f: it walks each L (two straight, one sideways), never a diagonal glide. */
const kpos = (f: number, start: Pt, legs: Leg[]): Pt => {
  let p = start;
  for (const l of legs) {
    const d = l.dur ?? 14;
    if (f < l.at) return p;
    if (f < l.at + d) {
      const u = (f - l.at) / d;
      return lpos(p, l.to, u * u * (3 - 2 * u));
    }
    p = l.to;
  }
  return p;
};

const Poly: React.FC<{ g: G; pts: Pt[]; start: number; dur?: number; end?: number; color?: string; w?: number; dotted?: boolean; dashed?: boolean; arrow?: boolean; box?: [number, number]; op?: number }> = ({
  g, pts, start, dur = 14, end = INF, color = VIO, w = 12, dotted = false, dashed = false, arrow = true, box = [1920, 1080], op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = dotted ? 1 : ease(f, start, dur);
  const px = pts.map(([c, r]) => [gx(g, c), gy(g, r)]);
  const d = px.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const [x1, y1] = px[px.length - 2];
  const [x2, y2] = px[px.length - 1];
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hs = Math.max(16, g.s * 0.28);
  const tip = [x2, y2];
  const a1 = [x2 - hs * Math.cos(ang - 0.5), y2 - hs * Math.sin(ang - 0.5)];
  const a2 = [x2 - hs * Math.cos(ang + 0.5), y2 - hs * Math.sin(ang + 0.5)];
  return (
    <svg width={box[0]} height={box[1]} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none', opacity: (1 - ease(f, end - 7, 7)) * op * (dotted ? ease(f, start, 12) * 0.7 : 1) }}>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={dotted ? undefined : 1}
        strokeDasharray={dotted ? '1 22' : dashed ? '0.03 0.03' : `${p} 2`} />
      {arrow && !dotted && p > 0.96 && <polygon points={`${tip[0]},${tip[1]} ${a1[0]},${a1[1]} ${a2[0]},${a2[1]}`} fill={color} />}
    </svg>
  );
};

/** A number tag at the top-right corner of a cell (the knight may stand on the cell). */
const Tag: React.FC<{ g: G; at: Pt; n: string | number; start: number; end?: number; color?: string }> = ({ g, at: p, n, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: gx(g, p[0]) + g.s * 0.34 - 32, top: gy(g, p[1]) - g.s * 0.34 - 32, width: 64, height: 64, borderRadius: '50%', background: color, border: '4px solid #fff', boxSizing: 'border-box', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.3)' }}>{n}</div>
  );
};

/** A numbered dot on a cell. */
const Dot: React.FC<{ g: G; at: Pt; n: string | number; start: number; end?: number; color?: string }> = ({ g, at: p, n, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: gx(g, p[0]) - 32, top: gy(g, p[1]) - 32, width: 64, height: 64, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.25)' }}>{n}</div>
  );
};

// ---------- building blocks ----------
type Part = [React.ReactNode, number];
/** Parts of one row on a baseline, each fading in at its own frame (a total shows only when said). */
const Rw: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 52, center = false, color = C.ink, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size, fontWeight: 800, color }}>
          {t}
        </span>
      ))}
    </div>
  );
};
const tx = (t: string, size = 60, color = C.ink) => <Tex tex={t} size={size} color={color} />;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A chip in a square colour (dark / light), ink text. */
const Sw: React.FC<{ x: number; y: number; start: number; end?: number; dark: boolean; ring?: string; ringAt?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, dark, ring, ringAt = INF, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const rg = ring && f >= ringAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), background: dark ? DK : LT, border: `5px solid ${rg ? ring : '#8a7c62'}`, boxShadow: rg ? `0 0 0 6px ${ring}55` : 'none', borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A chess knight starts on a {mk(m1, 'corner square')} of an {mk(m2, '8 × 8')} board. After {mk(m3, 'exactly 5 moves')}, {mk(m4, 'how many different squares')} could it be on?
    </div>
  );
};
const CHOICES: [string, string][] = [['A', '16'], ['B', '31'], ['C', '32'], ['D', '63'], ['E', '64']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{l}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const GI: G = { x: 624, y: 150, s: 84, n: 8 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hops = wf(scene, 0, 'hops');
  const q = wf(scene, 0, 'which');
  return (
    <>
      <Board g={GI} />
      <Poly g={GI} pts={lp([0, 0], [1, 2])} dotted w={10} start={hops} />
      <Poly g={GI} pts={lp([0, 0], [2, 1])} dotted w={10} start={hops + 4} />
      <Knight g={GI} pos={[0, 0]} />
      <Chip x={1350} y={330} start={hops} color={VIO} size={64}>5 hops</Chip>
      {f >= q && (
        <div style={{ position: 'absolute', left: GI.x, top: GI.y, width: GI.s * 8, height: GI.s * 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 400, fontWeight: 900, color: VIO, opacity: ease(f, q, 8) * (0.35 + 0.25 * Math.sin((f - q) / 6)), pointerEvents: 'none' }}>?</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: G = { x: 624 + (70 - 624) * k, y: 150 + (250 - 150) * k, s: 84 + (64 - 84) * k, n: 8 };
  const pulses = [wf(scene, 3, 'sixteen'), wf(scene, 3, 'thirty-one'), wf(scene, 3, 'thirty-two'), wf(scene, 3, 'sixty-three'), wf(scene, 3, 'sixty-four')];
  const l2 = wf(scene, 1, 'corner');
  return (
    <>
      <Board g={g} cell={(c, r) => (c === 0 && r === 0 ? { ring: VIO, rf: l2, pulse: true } : undefined)} />
      <Knight g={g} pos={[0, 0]} />
      <QCard x={700} y={150} w={1160} sz={52} m1={l2} m2={wf(scene, 1, 'eight by eight')} m3={wf(scene, 2, 'exactly')} m4={wf(scene, 2, 'how many')} />
      <ChoiceRow x={700} y={530} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const GA: G = { x: 100, y: 440, s: 50, n: 8 };
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const two = wf(scene, 0, 'two');
  const side = wf(scene, 0, 'side');
  const dur = side - two + 6;
  const fifth = wf(scene, 1, 'fifth');
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={330} size={48} />
      <Board g={GA} />
      <Poly g={GA} pts={lp([0, 0], [1, 2])} start={two} dur={dur} w={9} />
      <Knight g={GA} pos={kpos(f, [0, 0], [{ to: [1, 2], at: two, dur }])} />
      <Chip x={620} y={450} start={two} color={VIO} soft size={48}>2 squares one way</Chip>
      <Chip x={620} y={540} start={wf(scene, 0, 'then')} color={GRN} soft size={48}>then 1 to the side</Chip>
      <Label x={620} y={650} start={wf(scene, 1, 'we')} size={48}>count where it stands after move 5</Label>
      {[1, 2, 3, 4, 5].map((n) => (
        <TrackDot key={n} x={660 + (n - 1) * 110} y={760} n={n} start={wf(scene, 1, 'five') + (n - 1) * 8} color={n === 5 ? GRN : VIO} />
      ))}
      <Ring5 x={660 + 4 * 110} y={760} start={fifth} />
    </>
  );
};
const TrackDot: React.FC<{ x: number; y: number; n: number; start: number; color: string }> = ({ x, y, n, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 32, top: y - 32, width: 64, height: 64, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})` }}>{n}</div>;
};
const Ring5: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 46, top: y - 46, width: 92, height: 92, boxSizing: 'border-box', borderRadius: '50%', border: `7px solid ${OK}`, opacity: 0.7 + 0.3 * Math.sin(f / 5), transform: `scale(${pop(f, start)})` }} />;
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1100} sz={48} y={150} />
    <ChoiceRow x={60} y={500} size={48} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ---------- Solution 1: colour the board ----------
const GM: G = { x: 100, y: 205, s: 80, n: 8 };
const RX = 840;
const Colour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GM;
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const g2: G = { x: 1050, y: 250, s: 150, n: 2 };
  const patch = w(1, 'step');
  const washAt = w(5, 'out');
  const cell = (c: number, r: number): CellS | undefined => {
    const o: CellS = {};
    if (c === 0 && r === 0) { o.ring = VIO; o.rf = w(0, 'starts'); o.pulse = f < L(1); }
    else if (c < 2 && r < 2 && f < L(2)) { o.ring = AMB; o.rf = patch; }
    if (isDark(c, r)) { o.wash = 0.6; o.wfr = washAt; }
    return o;
  };
  const upLeg = w(2, 'two');
  const sideLeg = w(2, 'then');
  return (
    <>
      <Board g={g} cell={cell} />
      <Knight g={g} pos={[0, 0]} />
      <Chip x={RX} y={690} start={w(0, 'dark')} end={L(2)} color={VIO} soft size={52}>the corner is dark</Chip>
      {/* L2: a 2 x 2 patch */}
      <Win from={patch - 6} to={L(2)}>
        <Board g={g2} />
        <Poly g={g2} pts={[[0, 0], [1, 0]]} start={w(1, 'dark to light')} dur={16} w={14} />
        <Poly g={g2} pts={[[1, 0], [1, 1]]} start={w(1, 'light to dark')} dur={16} w={14} color={GRN} />
        <Label x={1050} y={190} start={patch} size={52} color={C.muted}>zoom in</Label>
        <Chip x={1050} y={600} start={w(1, 'switches')} color={AMB} size={52}>1 step = switch</Chip>
      </Win>
      {/* L3: the L move as three unit steps */}
      <Win from={upLeg - 4} to={L(4)}>
        <Poly g={g} pts={[[0, 0], [0, 1], [0, 2]]} start={upLeg} dur={22} w={12} arrow={false} />
        <Poly g={g} pts={[[0, 2], [1, 2]]} start={sideLeg} dur={12} w={12} />
        <Dot g={g} at={[0, 1]} n={1} start={upLeg + 8} />
        <Dot g={g} at={[0, 2]} n={2} start={upLeg + 20} />
        <Dot g={g} at={[1, 2]} n={3} start={sideLeg + 8} color={GRN} />
      </Win>
      <Win from={w(2, 'three')} to={L(3)}>
        <Chip x={RX} y={300} start={w(2, 'three')} color={VIO} size={60}>3 steps</Chip>
        <Chip x={RX} y={400} start={upLeg} color={BLU} soft size={56}>2 up</Chip>
        <Chip x={RX} y={500} start={sideLeg} color={GRN} soft size={56}>1 right</Chip>
      </Win>
      {/* L4: colour of each cell on the way */}
      <Win from={L(3)} to={L(4)}>
        <Sw x={RX} y={300} start={w(3, 'dark')} dark>dark</Sw>
        <Label x={RX + 160} y={310} start={w(3, 'light')} color={C.muted} size={52}>→</Label>
        <Sw x={RX + 230} y={300} start={w(3, 'light')} dark={false}>light</Sw>
        <Label x={RX + 410} y={310} start={w(3, 'dark', 0, 0, 1)} color={C.muted} size={52}>→</Label>
        <Sw x={RX + 480} y={300} start={w(3, 'dark', 0, 0, 1)} dark>dark</Sw>
        <Label x={RX + 640} y={310} start={w(3, 'light', 0, 0, 1)} color={C.muted} size={52}>→</Label>
        <Sw x={RX + 710} y={300} start={w(3, 'light', 0, 0, 1)} dark={false}>light</Sw>
        <Label x={RX} y={450} start={w(3, 'odd')} size={56} color={VIO}>3 switches = odd → color flips</Label>
      </Win>
      {/* L5: five hops */}
      <Win from={L(4)} to={L(5)}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const st = i === 0 ? w(4, 'so') : w(4, 'five', 0, (i - 1) * 11);
          return (
            <div key={i}>
              <Sw x={RX + i * 160} y={320} start={st} dark={i % 2 === 0} ring={i === 5 ? OK : undefined} ringAt={w(4, 'light')} size={56}>{i % 2 === 0 ? 'D' : 'L'}</Sw>
              {i > 0 && <Label x={RX + i * 160 - 42} y={326} start={st} color={C.muted} size={52}>›</Label>}
            </div>
          );
        })}
        <Label x={RX} y={450} start={w(4, 'five')} size={56} color={VIO}>5 moves, 5 flips</Label>
      </Win>
      <Win from={L(5)} to={INF}>
        <Label x={RX} y={320} start={w(5, 'only')} size={60} color={GRN}>only light squares are left</Label>
      </Win>
    </>
  );
};

// ---------- Solution 1: the fewest-moves map ----------
const WCOL = ['', '#7b61ff', '#3c83f6', '#0cc281', '#f59f0a', '#ef6a43', '#d63d6a'];
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
const WaveMap: SceneComponent = ({ scene }) => {
  const g = GM;
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const wave = [
    w(0, 'fewest'), // 0
    w(1, 'a one', 1), // 1
    w(1, 'a two', 1), // 2
    L(1) + 175, L(1) + 185, L(1) + 195, L(1) + 205, // 3..6
  ];
  const dimAt = w(2, 'only');
  const cell = (c: number, r: number): CellS | undefined => {
    const v = FW8.get(key(c, r)) as number;
    const t = wave[v];
    const dark = isDark(c, r);
    const o: CellS = { label: v, lf: t, lc: C.ink, lsz: 54, fill: v ? rgba(WCOL[v], 0.5) : rgba('#7b61ff', 0.5), ff: t };
    if (dark) { o.lo = 1; }
    void dimAt;
    return o;
  };
  return (
    <>
      <MapBoard scene={scene} g={g} cellFn={cell} dimAt={dimAt} ringAt={w(3, 'five')} sixAt={w(3, 'six')} />
      <Label x={g.x + 320} y={118} center start={w(0, 'build')} size={52} color={VIO}>fewest moves</Label>
      <Poly g={g} pts={lp([0, 0], [1, 2])} start={w(1, 'two')} dur={20} end={w(1, 'a two', 1) + 4} w={10} />
      <Poly g={g} pts={lp([0, 0], [2, 1])} start={w(1, 'two') + 4} dur={20} end={w(1, 'a two', 1) + 4} w={10} />
      <Win from={w(2, 'light')} to={L(3)}>
        <Label x={RX} y={240} start={w(2, 'light')} size={52}>light squares: odd numbers</Label>
        <Chip x={RX} y={350} start={w(2, 'one')} color={WCOL[1]} size={64}>1</Chip>
        <Chip x={RX + 130} y={350} start={w(2, 'three')} color={WCOL[3]} size={64}>3</Chip>
        <Chip x={RX + 260} y={350} start={w(2, 'five')} color={WCOL[5]} size={64}>5</Chip>
      </Win>
      <Chip x={RX} y={300} start={w(3, 'biggest')} color={WCOL[5]} size={56}>biggest on light: 5</Chip>
      <Chip x={RX} y={420} start={w(3, 'far')} color={WCOL[6]} size={56}>far corner: 6</Chip>
      <Chip x={RX} y={540} start={w(3, 'dark', 0, 0, 0)} color="#7a6a4c" soft size={52}>it's a dark square</Chip>
    </>
  );
};
/** The map board: dark squares' numbers dim when the line says light squares only; rings on the 5s, then the 6. */
const MapBoard: React.FC<{ scene: Scene; g: G; cellFn: (c: number, r: number) => CellS | undefined; dimAt: number; ringAt: number; sixAt: number }> = ({ g, cellFn, dimAt, ringAt, sixAt }) => {
  const f = useCurrentFrame();
  const dim = ease(f, dimAt, 14);
  return (
    <Board
      g={g}
      cell={(c, r) => {
        const o = { ...(cellFn(c, r) as CellS) };
        const v = FW8.get(key(c, r)) as number;
        if (isDark(c, r)) o.lo = 1 - 0.78 * dim;
        if (!isDark(c, r) && v === 5) { o.ring = '#d9480f'; o.rf = ringAt; }
        if (c === 7 && r === 7) { o.ring = '#9d1b4a'; o.rf = sixAt; o.pulse = true; if (f >= sixAt) o.lo = 1; }
        return o;
      }}
    />
  );
};

// ---------- Solution 1: wiggle ----------
const Wiggle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GM;
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const three = w(0, 'three');
  // path to (1,4) in three hops
  const h1 = w(0, 'gets'), h2 = h1 + 16, h3 = h2 + 16;
  const back = w(1, 'right back');
  const away = w(1, 'away', 0, -4);
  const c0 = L(2);
  const wg = [c0 + 28, c0 + 42, c0 + 66, c0 + 80]; // two wiggles of two hops
  const chk = w(2, 'every');
  const order = LIGHT8.slice().sort((a, b) => (FW8.get(key(a[0], a[1])) as number) - (FW8.get(key(b[0], b[1])) as number) || a[0] - b[0] || a[1] - b[1]);
  const idx = new Map(order.map(([c, r], i) => [key(c, r), i]));
  const kp: Pt =
    f < L(1) ? kpos(f, [0, 0], [{ to: [1, 2], at: h1 }, { to: [3, 3], at: h2 }, { to: [1, 4], at: h3 }])
      : f < L(2) ? kpos(f, [1, 4], [{ to: [3, 5], at: away, dur: 16 }, { to: [1, 4], at: back, dur: 16 }])
        : kpos(f, [0, 0], [{ to: [2, 1], at: c0 + 4 }, { to: [0, 0], at: wg[0], dur: 12 }, { to: [2, 1], at: wg[1], dur: 12 }, { to: [0, 0], at: wg[2], dur: 12 }, { to: [2, 1], at: wg[3], dur: 12 }]);
  const moves = f < w(1, 'five') ? 3 : 5;
  const l3 = L(3);
  const cell = (c: number, r: number): CellS | undefined => {
    const o: CellS = {};
    if (c === 1 && r === 4 && f < L(2)) { o.ring = VIO; o.rf = three; }
    if (!isDark(c, r) && f >= chk) {
      const t = chk + (idx.get(key(c, r)) as number) * 2;
      o.fill = rgba('#21c45d', 0.45); o.ff = t;
      o.label = '✓'; o.lf = t; o.lc = '#118a3b';
    }
    return o;
  };
  const end5 = lineEnd(scene, 4);
  const t32 = w(4, 'thirty-two');
  return (
    <>
      <Board g={g} cell={cell} />
      {/* L1: three hops to a light square */}
      <Win from={h1 - 2} to={L(2)}>
        <Poly g={g} pts={lp([0, 0], [1, 2])} start={h1} w={10} />
        <Poly g={g} pts={lp([1, 2], [3, 3])} start={h2} w={10} />
        <Poly g={g} pts={lp([3, 3], [1, 4])} start={h3} w={10} />
      </Win>
      <Win from={three - 2} to={L(2)}>
        <Chip x={RX} y={240} start={three} color={VIO} size={64}>{`${moves} moves`}</Chip>
      </Win>
      <Win from={away} to={L(2)}>
        <Poly g={g} pts={lp([1, 4], [3, 5])} start={away} dur={16} color={AMB} w={10} />
        <Poly g={g} pts={lp([3, 5], [1, 4])} start={back} dur={16} color={RED} w={10} />
        <Rw x={RX} y={350} parts={[[tx('3'), w(1, 'two', 0, -6)], [tx('{+}\\,2'), w(1, 'two')], [tx('{=}\\,5'), w(1, 'five')]]} />
      </Win>
      {/* L3: 1 -> 3 -> 5 */}
      <Win from={c0} to={l3}>
        <Poly g={g} pts={lp([0, 0], [2, 1])} start={c0 + 4} w={10} />
        <Rw x={RX} y={240} parts={[[tx('1'), w(2, 'one')], [tx('\\to 3'), w(2, 'three')], [tx('\\to 5'), w(2, 'five')]]} />
        <Rw x={RX} y={350} parts={[[tx('1'), w(2, 'one', 0, 6)], [tx('{+}\\,2'), w(2, 'three', 0, -6)], [tx('{+}\\,2'), w(2, 'then')], [tx('{=}\\,5'), w(2, 'five')]]} />
      </Win>
      {/* L4: half of 64 */}
      <Win from={l3} to={at(scene, 4)}>
        <Chip x={RX} y={250} start={w(3, 'half')} color={GRN} size={60}>half are light</Chip>
        <Chip x={RX} y={370} start={w(3, 'sixty-four')} color={VIO} size={60}>64 squares</Chip>
      </Win>
      <Knight g={g} pos={kp} />
      <Tag g={g} at={[1, 4]} n={3} start={three} end={L(2)} />
      <Tag g={g} at={[2, 1]} n={1} start={c0 + 4} />
      {/* L5: the answer */}
      <ChoiceRow x={RX - 60} y={740} size={52} start={at(scene, 4) - 14} greenAt={t32} />
      <Badge x={1400} y={420} value="32" start={t32} />
      <Confetti x={1400} y={420} start={t32} seed={7} />
      <Chime start={end5} />
    </>
  );
};

// ---------- Solution 2: spread move by move ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GM;
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ts = [w(0, 'shade'), w(1, 'two squares'), w(1, 'ten'), w(1, 'twenty-two'), w(2, 'thirty-one')];
  let cur = -1;
  ts.forEach((t, k) => { if (f >= t) cur = k; });
  const l6 = w(5, 'every', 0, 0, 0);
  const order = LIGHT8;
  const idx = new Map(order.map(([c, r], i) => [key(c, r), i]));
  const far = w(2, 'far');
  const cell = (c: number, r: number): CellS | undefined => {
    const o: CellS = {};
    if (cur >= 0 && A8[cur].has(key(c, r))) { o.fill = rgba('#7b61ff', 0.45); o.ff = ts[cur]; }
    if (!isDark(c, r) && f >= l6) { o.fill = rgba('#21c45d', 0.5); o.ff = l6 + (idx.get(key(c, r)) as number) * 1.5; }
    if (isDark(c, r) && f >= l6 + 20) { o.fill = undefined; o.wash = 0.6; o.wfr = l6 + 20; }
    if (c === 7 && r === 7 && f >= far && f < L(3)) { o.ring = AMB; o.rf = far; o.pulse = true; }
    if (c === 0 && r === 0 && f >= w(3, 'corner') && f < L(4)) { o.ring = VIO; o.rf = w(3, 'corner'); o.pulse = true; }
    if (c === 6 && r === 7 && f >= L(4) && f < L(5)) { o.ring = AMB; o.rf = L(4) + 18; }
    if (c === 5 && r === 6 && f >= L(5) && f < L(6)) { o.ring = AMB; o.rf = L(5); }
    return o;
  };
  const nb6 = nbrs(5, 6, 8);
  const nb7 = nbrs(6, 7, 8);
  return (
    <>
      <Board g={g} cell={cell} />
      <Knight g={g} pos={[0, 0]} />
      <Label x={RX} y={230} start={w(0, 'shade')} end={L(1)} size={52} w={900}>shade every square it could be on</Label>
      <Chip x={RX} y={400} start={w(0, 'one move')} end={L(1)} color={VIO} size={56}>one move at a time</Chip>
      {/* the counts */}
      <Win from={L(1)} to={L(3)}>
        <Rw x={RX} y={250} parts={[[<>after move 1:</>, w(1, 'one move')], [<span style={{ color: VIO }}>2 squares</span>, w(1, 'two squares')]]} size={54} />
        <Rw x={RX} y={340} parts={[[<>after move 2:</>, w(1, 'two moves')], [<span style={{ color: VIO }}>10 squares</span>, w(1, 'ten')]]} size={54} />
        <Rw x={RX} y={430} parts={[[<>after move 3:</>, w(1, 'three moves')], [<span style={{ color: VIO }}>22 squares</span>, w(1, 'twenty-two')]]} size={54} />
        <Rw x={RX} y={520} parts={[[<>after move 4:</>, w(2, 'four moves')], [<span style={{ color: VIO }}>31 squares</span>, w(2, 'thirty-one')]]} size={54} />
      </Win>
      <Chip x={RX} y={600} start={far} end={L(3)} color={AMB} size={52}>far corner: not shaded</Chip>
      {/* move 5 */}
      <Win from={L(3)} to={L(4)}>
        <Label x={RX} y={240} start={w(3, 'move', 0, 0, 0)} size={72} weight={900} color={GRN}>move 5</Label>
        <Poly g={g} pts={lp([0, 0], [1, 2])} start={w(3, 'least')} w={10} />
        <Poly g={g} pts={lp([0, 0], [2, 1])} start={w(3, 'least', 0, 6)} w={10} />
        <Chip x={RX} y={380} start={w(3, 'two')} color={VIO} size={56}>2 knight moves</Chip>
        <Label x={RX} y={500} start={w(3, 'even')} size={52} color={C.muted}>even from a corner</Label>
      </Win>
      <Win from={L(4)} to={L(5)}>
        {nb7.map(([c, r], i) => (
          <Poly key={i} g={g} pts={lp([6, 7], [c, r])} start={w(4, 'light') + i * 6} w={10} color={GRN} />
        ))}
        <Chip x={RX} y={300} start={w(4, 'two')} color={VIO} size={56}>at least 2 dark squares</Chip>
      </Win>
      <Win from={L(5)} to={L(6)}>
        {nb6.map(([c, r], i) => (
          <Poly key={i} g={g} pts={lp([5, 6], [c, r])} start={w(5, 'at') + i * 4} w={9} color={c === 7 && r === 7 ? RED : GRN} dashed={c === 7 && r === 7} />
        ))}
        <Label x={RX} y={250} start={w(5, 'most')} size={52}>at most one is the far corner</Label>
        <Label x={RX} y={340} start={w(5, 'another')} size={52} color={GRN}>another one is shaded</Label>
      </Win>
      <Win from={L(6)} to={INF}>
        <div style={{ position: 'absolute', left: RX, top: 250, width: 980, boxSizing: 'border-box', background: C.card, border: `5px solid ${GRN}`, borderRadius: 28, padding: '18px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>
          <span style={{ color: GRN }}>When to use it:</span> few moves, some squares may be out of reach
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const CW = 440;
const CX = [50, 508, 966, 1424];
const CY = 130;
const TrapCard: React.FC<{ k: number; start: number; end: number; head: string; headStrike: number; cell: (c: number, r: number) => CellS | undefined; children?: React.ReactNode }> = ({ k, start, end, head, headStrike, cell, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const op = ease(f, start, 8) * (1 - 0.55 * ease(f, end, 10));
  const g: G = { x: CX[k] + 28, y: CY + 96, s: 48, n: 8 };
  return (
    <div style={{ opacity: op }}>
      <div style={{ position: 'absolute', left: CX[k], top: CY, width: CW, height: 700, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: CX[k], top: CY + 18, width: CW, textAlign: 'center', fontSize: 50, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{head}</div>
      <Strike x={CX[k] + 40} y={CY + 52} w={CW - 80} start={headStrike} />
      <Board g={g} cell={cell} />
      {children}
    </div>
  );
};
const Note: React.FC<{ k: number; slot: number; start: number; color?: string; children: React.ReactNode }> = ({ k, slot, start, color = C.ink, children }) => (
  <Label x={CX[k] + CW / 2} y={CY + 506 + slot * 58} center start={start} size={48} color={color} w={CW - 20}>
    <div style={{ textAlign: 'center' }}>{children}</div>
  </Label>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const VF = rgba('#7b61ff', 0.32);
  const gB: G = { x: CX[2] + 28, y: CY + 96, s: 48, n: 8 };
  const gA: G = { x: CX[3] + 28, y: CY + 96, s: 48, n: 8 };
  const jumpAt = w(3, 'jumps');
  const bottomLight = (c: number, r: number) => r < 4 && !isDark(c, r);
  const topLight = (c: number, r: number) => r === 7 && !isDark(c, r);
  return (
    <>
      {/* E: 64 */}
      <TrapCard k={0} start={0} end={L(1)} head="Choice E: 64" headStrike={w(0, 'wrong')}
        cell={(c, r) => ({ fill: VF, ff: w(0, 'counts'), ...(isDark(c, r) ? { wash: 0.75, wfr: w(0, 'wrong') } : {}) })}>
        <Note k={0} slot={0} start={w(0, 'wrong')} color={RED}>wrong color</Note>
        <Note k={0} slot={1} start={w(0, 'five')}>after 5 moves</Note>
      </TrapCard>
      {/* D: 63 */}
      <TrapCard k={1} start={L(1)} end={L(2)} head="Choice D: 63" headStrike={w(1, 'wrong')}
        cell={(c, r) => (c === 0 && r === 0 ? { ring: '#555', rf: w(1, 'start') } : { fill: VF, ff: w(1, 'counts'), ...(isDark(c, r) ? { wash: 0.75, wfr: w(1, 'still') } : {}) })}>
        <Note k={1} slot={0} start={w(1, 'start')}>not the start</Note>
        <Note k={1} slot={1} start={w(1, 'still')} color={RED}>still the wrong color</Note>
      </TrapCard>
      {/* B: 31 */}
      <TrapCard k={2} start={L(2)} end={L(4)} head="Choice B: 31" headStrike={w(3, 'still')}
        cell={(c, r) => {
          const o: CellS = {};
          if (A8[4].has(key(c, r))) { o.fill = VF; o.ff = w(2, 'four'); }
          if (!isDark(c, r) && f >= w(3, 'light')) { o.fill = rgba('#21c45d', 0.4); o.ff = w(3, 'light'); }
          return o;
        }}>
        <Note k={2} slot={0} start={w(2, 'four')}>4 moves → 31</Note>
        <Note k={2} slot={1} start={w(3, 'fifth')} color={RED}>move 5 → light squares</Note>
        <Poly g={gB} pts={lp([2, 2], [3, 4])} start={jumpAt} w={8} color={OK} />
      </TrapCard>
      {/* A: 16 */}
      <TrapCard k={3} start={L(4)} end={INF} head="Choice A: 16" headStrike={w(5, 'map')}
        cell={(c, r) => {
          const o: CellS = {};
          if (bottomLight(c, r)) { o.ring = AMB; o.rf = w(4, 'past'); }
          if (topLight(c, r)) { o.fill = rgba('#ef6a43', 0.55); o.ff = w(5, 'five'); o.label = 5; o.lf = w(5, 'five'); o.lsz = 48; }
          return o;
        }}>
        <Note k={3} slot={0} start={w(4, 'past')}>bottom half</Note>
        <Note k={3} slot={1} start={w(5, 'four')}>4 rows = 16</Note>
        <Note k={3} slot={2} start={w(5, 'five')} color={RED}>top row: 5</Note>
        <Poly g={gA} pts={[[-0.5, 3.5], [7.5, 3.5]].map(([c, r]) => [c, r] as Pt)} start={w(4, 'middle')} dur={16} w={6} dashed arrow={false} color="#444" />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const G7: G = { x: 100, y: 200, s: 84, n: 7 };
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Board g={G7} />
    <Knight g={G7} pos={[0, 0]} />
    <Chip x={800} y={260} start={wf(scene, 0, 'seven by seven')} color={VIO} size={72}>7 × 7</Chip>
    <Chip x={800} y={400} start={wf(scene, 1, 'seven')} color={GRN} soft size={64}>exactly 7 moves</Chip>
    <Chip x={800} y={530} start={wf(scene, 1, 'how many')} color={VIO} soft size={64}>How many squares?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Board g={G7} />
    <Knight g={G7} pos={[0, 0]} />
    <Chip x={740} y={250} start={0} color={VIO} size={56}>7 × 7</Chip>
    <Chip x={740} y={360} start={0} color={GRN} soft size={52}>exactly 7 moves</Chip>
    <Chip x={740} y={470} start={0} color={VIO} soft size={52}>How many squares?</Chip>
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G7;
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const t24 = w(5, 'twenty-four');
  const RX7 = 780;
  const lightCells = cellsOf(7).filter(([c, r]) => !isDark(c, r));
  const lidx = new Map(lightCells.map(([c, r], i) => [key(c, r), i]));
  const waveT = (v: number) => (v === 1 ? w(3, 'one') : v === 3 ? w(3, 'three') : w(3, 'five'));
  const corners: Pt[] = [[0, 0], [6, 0], [0, 6], [6, 6]];
  const cell = (c: number, r: number): CellS | undefined => {
    const o: CellS = {};
    if (!isDark(c, r)) {
      const v = FW7.get(key(c, r)) as number;
      if (f >= w(0, 'other')) { o.fill = rgba('#21c45d', 0.3); o.ff = w(0, 'other'); }
      if (f >= L(3)) { o.label = v; o.lf = waveT(v); o.lc = C.ink; o.lsz = 56; }
      if (f >= t24) { o.fill = rgba('#21c45d', 0.55); o.ff = t24 + (lidx.get(key(c, r)) as number) * 1.5; }
    }
    if (corners.some(([a, b]) => a === c && b === r)) { o.ring = AMB; o.rf = w(1, 'four'); }
    return o;
  };
  const boxNode = (
    <div style={{ width: 130, height: 96, boxSizing: 'border-box', border: `6px solid ${f >= t24 ? OK : C.muted}`, borderRadius: 18, background: f >= t24 ? OK : '#fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900 }}>
      {f >= t24 ? '24' : ''}
    </div>
  );
  return (
    <>
      <Board g={g} cell={cell} />
      <Knight g={g} pos={[0, 0]} />
      <Win from={0} to={L(2)}>
        <Label x={RX7} y={230} start={w(0, 'seven')} size={52} w={1000}>7 moves = odd → other color</Label>
        <Chip x={RX7} y={330} start={w(1, 'forty-nine')} color={VIO} size={56}>49 squares</Chip>
        <Label x={RX7} y={450} start={w(1, 'four')} size={52} color={AMB} w={1000}>4 corners: all dark</Label>
      </Win>
      <Chip x={RX7} y={230} start={w(2, 'twenty-five')} color="#7a6a4c" soft size={56}>dark: 25</Chip>
      <Chip x={RX7} y={340} start={w(2, 'rest')} color={OK} soft={f < t24} size={56}>{f >= t24 ? 'light: 24' : 'light: ?'}</Chip>
      <Win from={L(3)} to={L(4)}>
        <Rw x={RX7} y={470} parts={[[<span style={{ color: AMB }}>+2 per wiggle</span>, w(3, 'wiggles')], [<span key="a">→ 7</span>, w(3, 'seven')]]} size={60} />
      </Win>
      <Win from={L(4)} to={INF}>
        <Rw x={RX7} y={470} parts={[[tx('49', 64), w(4, 'forty-nine')], [tx('{-}', 64), w(4, 'minus')], [tx('25', 64), w(4, 'twenty-five')], [tx('{=}', 64), w(4, 'leaves', 0, -6)], [boxNode, w(4, 'leaves')]]} size={64} gap={18} />
      </Win>
      <Chip x={RX7} y={620} start={t24} color={OK} size={72}>24 squares</Chip>
      <Confetti x={1450} y={600} start={t24} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={230} center start={wf(scene, 0, 'every')} end={L2} size={72} weight={900}>Every knight move flips the color</Label>
      <Rw x={960} y={370} center end={L2} size={64} parts={[[<Sw0 key="d" dark>dark</Sw0>, wf(scene, 0, 'flips')], [<span key="a" style={{ color: C.muted }}>⇄</span>, wf(scene, 0, 'flips', 0, 6)], [<Sw0 key="l" dark={false}>light</Sw0>, wf(scene, 0, 'flips', 0, 10)]]} />
      <Label x={960} y={520} center start={wf(scene, 0, 'so')} end={L2} size={64} color={VIO}>the number of moves decides the color</Label>
      <Label x={960} y={230} center start={wf(scene, 1, 'check')} end={L3 + 400} size={72} weight={900} color={GRN}>Check every square of that color</Label>
      <Label x={960} y={340} center start={wf(scene, 1, 'is')} end={L3 + 400} size={64}>is it in reach?</Label>
      <Label x={960} y={470} center start={wf(scene, 1, 'back-and-forth')} end={L3 + 400} size={64} color={VIO}>back-and-forth hops fill in extra moves</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy hopping!" />
    </>
  );
};
const Sw0: React.FC<{ dark: boolean; children: React.ReactNode }> = ({ dark, children }) => (
  <span style={{ background: dark ? DK : LT, border: '5px solid #8a7c62', borderRadius: 18, padding: '4px 26px', fontSize: 60, fontWeight: 900, color: C.ink }}>{children}</span>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-colour': Colour,
  'sol1-map': WaveMap,
  'sol1-wiggle': Wiggle,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the board, a knight on the corner, a "5 moves" tag.
// No numbers on squares, no colour highlight, no answer, no choices.
const GT: G = { x: 40, y: 0, s: 68, n: 8 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where', 'Can It', <span key="u" style={{ color: RED }}>Land?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 650 }}>
      <Board g={GT} />
      <Poly g={GT} pts={lp([0, 0], [1, 2])} dotted w={9} start={-100} box={[620, 650]} />
      <Poly g={GT} pts={lp([0, 0], [2, 1])} dotted w={9} start={-100} box={[620, 650]} />
      <Knight g={GT} pos={[0, 0]} scale={1.2} />
      <div style={{ position: 'absolute', left: 40 + 272, top: 552, transform: 'translateX(-50%) rotate(-3deg)', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 70, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>5 hops</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
