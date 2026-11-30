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

export const SLUG = '2026-11-29-medians-hidden-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e6;
const TEAL = C.primary; // 1-piece
const PURP = C.violet; // 2-piece
const AMB = C.amber; // 3-piece
const BLU = '#3b82f6'; // whole triangle
const OK = C.green;
const RED = C.red;
const MUTE = '#8d9ab3';
const INK = '#333333';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tokens = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (skip = word inside the phrase, nth = nth occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tokens(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = tokens(after);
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
type WFn = (i: number, p: string, sk?: number, off?: number, nth?: number) => number;
const wOf = (scene: Scene): WFn => (i, p, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);

// ---------- the figure (scalene triangle, medians AD, BE, CF) ----------
const PT: Record<string, [number, number]> = {
  A: [700, 140], B: [260, 800], C: [1340, 800], D: [800, 800], E: [1020, 470], F: [480, 470], G: [766.7, 580],
};
type Fg = { sc: number; tx: number; ty: number };
/** Figure group: scale and the screen position of the bounding box's left / top edge. */
const mkG = (sc: number, left: number, top: number): Fg => ({ sc, tx: left - sc * 260, ty: top - sc * 140 });
const P = (g: Fg, k: string): [number, number] => [g.tx + g.sc * PT[k][0], g.ty + g.sc * PT[k][1]];

const G_INTRO = mkG(0.95, 447, 133);
const G_Q = mkG(0.62, 100, 300);
const G_ASK = mkG(0.46, 100, 450);
const G_PAUSE = mkG(0.38, 100, 520);
const G_SOL = mkG(0.75, 100, 235);
const G_TRAP = mkG(0.6, 110, 330);
const G_V2 = mkG(0.6, 100, 330);

const pulse = (f: number, s: number, len = 30) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / len)));

const Svg: React.FC<{ children: React.ReactNode; w?: number; h?: number; abs?: boolean }> = ({ children, w = 1920, h = 1080, abs = true }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={abs ? { position: 'absolute', left: 0, top: 0 } : undefined}>{children}</svg>
);

/** A line between two named points; `dur` draws it, `pl` makes it a single pulse. */
const Seg: React.FC<{ g: Fg; k: string; start?: number; end?: number; color?: string; w?: number; dash?: string; dur?: number; pl?: number; op?: number }> = ({
  g, k, start = -100, end = INF, color = INK, w = 4, dash, dur = 1, pl, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end + 8) return null;
  const [x1, y1] = P(g, k[0]);
  const [x2, y2] = P(g, k[1]);
  const p = dur > 1 ? ease(f, start, dur) : 1;
  const o = pl ? pulse(f, start, pl) : (dur > 1 ? 1 : ease(f, start, 8)) * (1 - ease(f, end, 8));
  if (o < 0.01) return null;
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o * op} />;
};

const Base: React.FC<{ g: Fg; ins?: [string, number][]; lw?: number }> = ({ g, ins = [['AD', -100], ['BE', -100], ['CF', -100]], lw = 4 }) => (
  <g>
    {['AB', 'BC', 'CA'].map((k) => <Seg key={k} g={g} k={k} w={lw} />)}
    {ins.map(([k, s]) => <Seg key={k} g={g} k={k} w={lw} start={s} dur={s > -50 ? 22 : 1} />)}
  </g>
);

/** A polygon through named points: a triangle or a piece. Active from start to end, then a faint ghost. */
const Poly: React.FC<{ g: Fg; v: string; start: number; end?: number; color: string; ghost?: number; fill?: number; w?: number; dash?: string; dx?: (f: number) => number; gone?: number }> = ({
  g, v, start, end = INF, color, ghost = 0, fill = 0.28, w = 8, dash, dx, gone = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const kill = 1 - ease(f, gone, 10);
  const on = ease(f, start, 8) * kill;
  const off = ease(f, end, 8);
  const o = on * (1 - off * (1 - ghost));
  if (o < 0.01) return null;
  const sx = dx ? dx(f) : 0;
  const pts = v.split('').map((k) => { const [x, y] = P(g, k); return `${x + sx},${y}`; }).join(' ');
  return (
    <polygon points={pts} fill={color} fillOpacity={on * (fill * (1 - off) + (ghost > 0 ? 0.06 : 0) * off)} stroke={color} strokeOpacity={o} strokeWidth={Math.min(w, w * (1 - off) + 4 * off)} strokeLinejoin="round" strokeDasharray={dash} />
  );
};

const Dt: React.FC<{ g: Fg; k: string; start: number; end?: number; color?: string; r?: number }> = ({ g, k, start, end = INF, color = PURP, r = 11 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  const [x, y] = P(g, k);
  return <circle cx={x} cy={y} r={r * Math.min(1.2, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} opacity={1 - ease(f, end, 8)} />;
};

/** Dots at the corners of a polygon, one after another. */
const Corners: React.FC<{ g: Fg; v: string; start: number; end?: number; color: string; gap?: number }> = ({ g, v, start, end = INF, color, gap = 7 }) => (
  <>{v.split('').map((k, i) => <Dt key={k + i} g={g} k={k} start={start + i * gap} end={end} color={color} />)}</>
);

const Ring: React.FC<{ g: Fg; k: string; start: number; end?: number; color?: string; r?: number }> = ({ g, k, start, end = INF, color = AMB, r = 40 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  const [x, y] = P(g, k);
  const p = ease(f, start, 14);
  return <circle cx={x} cy={y} r={r * (0.5 + 0.5 * p) + 5 * pulse(f, start, 40)} fill="none" stroke={color} strokeWidth={8} opacity={p * (1 - ease(f, end, 8))} />;
};

const OFF: Record<string, [number, number]> = { A: [0, -46], B: [-44, 30], C: [44, 30], D: [0, 54], E: [54, -6], F: [-54, -6], G: [46, -44] };
const Lab: React.FC<{ g: Fg; k: string; start: number; end?: number; color?: string }> = ({ g, k, start, end = INF, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  const [x, y] = P(g, k);
  const p = ease(f, start, 10);
  return (
    <text x={x + OFF[k][0]} y={y + OFF[k][1] + (1 - p) * 10} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={color}
      stroke={C.bg} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round" opacity={p * (1 - ease(f, end, 8))}>{k}</text>
  );
};
const Labs: React.FC<{ g: Fg; items: [string, number][]; end?: number }> = ({ g, items, end }) => (
  <>{items.map(([k, s]) => <Lab key={k} g={g} k={k} start={s} end={end} />)}</>
);
const ABC0: [string, number][] = [['A', -100], ['B', -100], ['C', -100]];
const ALL0: [string, number][] = [...ABC0, ['D', -100], ['E', -100], ['F', -100], ['G', -100]];
const ABCDE0: [string, number][] = [...ABC0, ['D', -100], ['E', -100]];

/** Small dots on D, E, F, G (kept in the later scenes). */
const MidDots: React.FC<{ g: Fg; ids?: string }> = ({ g, ids = 'DEFG' }) => (
  <>{ids.split('').map((k) => <Dt key={k} g={g} k={k} start={-100} r={9} color={k === 'G' ? AMB : PURP} />)}</>
);

/** A tick on each half of each side (marks the midpoints). */
const Ticks: React.FC<{ g: Fg; start: number; end?: number }> = ({ g, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end, 8));
  return (
    <>
      {['AB', 'BC', 'CA'].map((k) => {
        const [ax, ay] = P(g, k[0]);
        const [bx, by] = P(g, k[1]);
        const L = Math.hypot(bx - ax, by - ay);
        const nx = -(by - ay) / L, ny = (bx - ax) / L;
        return [0.25, 0.75].map((t) => {
          const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
          return <line key={k + t} x1={x - nx * 15} y1={y - ny * 15} x2={x + nx * 15} y2={y + ny * 15} stroke={PURP} strokeWidth={7} strokeLinecap="round" opacity={o} />;
        });
      })}
    </>
  );
};

/** The six small pieces, all in one soft fill. */
const PIECES = ['AFG', 'BFG', 'BDG', 'CDG', 'CEG', 'AEG'];
const PiecesTint: React.FC<{ g: Fg; start: number; color?: string; op?: number }> = ({ g, start, color = '#8a91a0', op = 0.16 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      {PIECES.map((v) => (
        <polygon key={v} points={v.split('').map((k) => P(g, k).join(',')).join(' ')} fill={color} fillOpacity={op * ease(f, start, 14)} />
      ))}
    </>
  );
};

/** One triangle active at a time over a list; each leaves a faint ghost. */
const TriSeq: React.FC<{ g: Fg; list: string[]; starts: number[]; color: string | string[]; end?: number; ghost?: number; w?: number }> = ({ g, list, starts, color, end = INF, ghost = 0.25, w = 9 }) => (
  <>
    {list.map((v, i) => (
      <Poly key={v + i} g={g} v={v} start={starts[i]} end={i < list.length - 1 ? starts[i + 1] : end} color={Array.isArray(color) ? color[i] : color} ghost={ghost} w={w} />
    ))}
  </>
);

// ---------- HTML building blocks ----------
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 64, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end + 8) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={INK} />
        </span>
      ))}
    </div>
  );
};
const tc = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;

type WP = [string, number, string?];
/** Plain text in parts, each fading in on its own frame (numbers show only when said). */
const Words: React.FC<{ x: number; y: number; parts: WP[]; size?: number; color?: string; weight?: number; center?: boolean; end?: number }> = ({
  x, y, parts, size = 52, color = INK, weight = 800, center = false, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end + 8) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'pre', fontSize: size, fontWeight: weight, color, lineHeight: 1.2, transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), color: c }}>{t}</span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** A check or a cross, centered on (x, y). */
const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end = INF, size = 100 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(1.2, pop(f, start))})`, fontSize: size, fontWeight: 900, color: ok ? OK : RED, lineHeight: 1, opacity: 1 - ease(f, end - 7, 7) }}>{ok ? '✓' : '✗'}</div>
  );
};
const MKX = 820; // check / cross spot, between the figure and the right panel
const MKY = 430;

const Counter: React.FC<{ x: number; y: number; starts: number[]; color: string; size?: number; end?: number }> = ({ x, y, starts, color, size = 84, end = INF }) => {
  const f = useCurrentFrame();
  const n = starts.filter((s) => f >= s).length;
  if (n === 0 || f >= end) return null;
  const last = starts[n - 1];
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, transform: `scale(${1 + 0.3 * (1 - ease(f, last, 10))})`, transformOrigin: '0 50%' }}>×{n}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', opacity: 1 - ease(f, end - 7, 7) }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the tally table ----------
type TRow = { label: string; color: string; slot: number; at: number; val?: string; valAt?: number; slot2?: number; slotAt?: number; hot?: [number, number] };
const ROWS = {
  p1: { label: '1 piece', color: TEAL, val: '6', slot: 0 },
  p2: { label: '2 pieces', color: PURP, val: '3', slot: 1 },
  p3: { label: '3 pieces', color: AMB, val: '6', slot: 2 },
  p45: { label: '4 or 5 pieces', color: MUTE, val: '0', slot: 3 },
  p6: { label: '6 pieces', color: BLU, val: '1', slot: 3 },
};
const row = (k: keyof typeof ROWS, o: Partial<TRow> = {}): TRow => ({ ...ROWS[k], at: 0, ...o });
const Tally: React.FC<{ rows: TRow[]; x?: number; y?: number; pitch?: number; w?: number }> = ({ rows, x = 1040, y = 170, pitch = 84, w = 820 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((r, i) => {
        if (f < r.at) return null;
        const slot = r.slot2 !== undefined ? r.slot + (r.slot2 - r.slot) * ease(f, r.slotAt ?? 0, 18) : r.slot;
        const hot = !!r.hot && f >= r.hot[0] && f < r.hot[1];
        const o = ease(f, r.at, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + slot * pitch, width: w, height: 76, boxSizing: 'border-box', borderRadius: 20, background: hot ? `${r.color}26` : '#fff', border: `${hot ? 6 : 4}px solid ${hot ? r.color : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', opacity: o, transform: `translateX(${(1 - o) * 20}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.06)' }}>
            <span style={{ fontSize: 52, fontWeight: 800, color: r.color }}>{r.label}</span>
            {r.val !== undefined && r.valAt !== undefined && f >= r.valAt && (
              <span style={{ fontSize: 56, fontWeight: 900, color: INK, transform: `scale(${Math.min(1.15, pop(f, r.valAt))})` }}>{r.val}</span>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------- question card and the five value chips (no letters: A-G are the figure's points) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In triangle <Tex tex="ABC" size={sz} />, {mk(m1, 'each corner is joined to the midpoint of the opposite side')}, as shown. {mk(m3, 'How many triangles')} are in the figure?
    </div>
  );
};
const CHOICES = ['6', '10', '13', '16', '18'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? PURP : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = wOf(scene);
  return (
    <>
      <Svg>
        <Base g={G_INTRO} />
        <Labs g={G_INTRO} items={ABC0} />
      </Svg>
      <Chip x={1660} y={380} center start={w(0, 'got a number')} color={PURP} size={56}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = wOf(scene);
  const j = w(1, 'joined');
  const pulses = [w(3, 'six'), w(3, 'ten'), w(3, 'thirteen'), w(3, 'sixteen'), w(3, 'eighteen')];
  return (
    <>
      <Svg>
        <Base g={G_Q} />
        <Labs g={G_Q} items={ABC0} />
        {['AD', 'BE', 'CF'].map((k) => <Seg key={k} g={G_Q} k={k} start={j} color={PURP} w={13} pl={40} />)}
        <Ticks g={G_Q} start={w(1, 'midpoint')} />
      </Svg>
      <QCard x={850} y={190} w={1010} sz={48} m1={w(1, 'each corner')} m3={w(2, 'how many')} />
      <ChoiceRow x={850} y={580} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = wOf(scene);
  const L2 = at(scene, 1);
  return (
    <>
      <QCard x={60} y={125} w={1800} sz={48} />
      <ChoiceRow x={60} y={310} size={52} />
      <Svg>
        <Base g={G_ASK} />
        <Labs g={G_ASK} items={ABC0} />
        <PiecesTint g={G_ASK} start={w(1, 'small pieces')} />
        <Ring g={G_ASK} k="G" start={w(1, 'cross')} r={30} />
        {/* the doodles: a triangle counts, a four-sided shape doesn't */}
        <DoodleTri start={w(0, 'counts')} end={L2} />
        <DoodleQuad start={w(0, 'sides')} end={L2} />
      </Svg>
      <Words x={720} y={440} end={L2} parts={[['all ', w(0, 'all')], ['3 ', w(0, 'three')], ['sides drawn', w(0, 'sides')], [', any size', w(0, 'huge')]]} size={56} />
      <Mk x={1060} y={640} ok start={w(0, 'counts')} end={L2} size={96} />
      <Mk x={1560} y={640} ok={false} start={w(0, 'sides')} end={L2} size={96} />
      <Words x={720} y={440} parts={[['3 inside lines', w(1, 'three')]]} size={56} />
      <Words x={720} y={540} parts={[['all cross in the middle', w(1, 'cross')]]} size={56} color={AMB} />
      <Words x={720} y={640} parts={[['cut it into small pieces', w(1, 'cut')]]} size={56} color={PURP} />
    </>
  );
};
const DoodleTri: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  return <polygon points="760,720 880,540 1000,720" fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))} />;
};
const DoodleQuad: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end + 8) return null;
  return <polygon points="1230,720 1270,560 1420,540 1400,720" fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))} />;
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={120} w={1300} sz={48} />
    <ChoiceRow x={60} y={362} size={52} />
    <Svg>
      <Base g={G_PAUSE} />
      <Labs g={G_PAUSE} items={ABC0} />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Names: SceneComponent = ({ scene }) => {
  const w = wOf(scene);
  const dts: [string, number][] = [['D', w(0, 'd')], ['E', w(0, 'e')], ['F', w(0, 'f')], ['G', w(0, 'g')]];
  return (
    <>
      <Svg>
        <Base g={G_SOL} />
        <Labs g={G_SOL} items={ABC0} />
        {dts.map(([k, s]) => <Dt key={k} g={G_SOL} k={k} start={s} r={9} color={k === 'G' ? AMB : PURP} />)}
        <Labs g={G_SOL} items={dts} />
      </Svg>
      <Tally rows={[row('p1', { at: w(1, 'how many') - 12 }), row('p2', { at: w(1, 'small') }), row('p3', { at: w(1, 'pieces') }), row('p6', { at: w(1, 'they cover') })]} />
      <Words x={1330} y={181} parts={[['◀ smallest first', w(1, 'smallest')]]} size={48} color={AMB} />
    </>
  );
};

const One: SceneComponent = ({ scene }) => {
  const w = wOf(scene);
  const s = sq(scene, 0, 'one two three four five six', 'around g');
  return (
    <>
      <Svg>
        <Base g={G_SOL} />
        <Labs g={G_SOL} items={ALL0} />
        <MidDots g={G_SOL} />
        {PIECES.map((v) => <Poly key={'f' + v} g={G_SOL} v={v} start={w(0, 'little')} color={TEAL} fill={0.1} w={3} />)}
        <TriSeq g={G_SOL} list={PIECES} starts={s} color={TEAL} ghost={0.35} />
      </Svg>
      <Counter x={720} y={120} starts={s} color={TEAL} />
      <Tally rows={[row('p1', { valAt: s[5], hot: [0, INF] }), row('p2'), row('p3'), row('p6')]} />
    </>
  );
};

const Two: SceneComponent = ({ scene }) => {
  const w = wOf(scene);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const sl = w(0, 'glue');
  const sm2 = w(0, 'sometimes', 0, 0, 1);
  const left = (f: number) => -52 * (1 - ease(f, sl, 26));
  const right = (f: number) => 52 * (1 - ease(f, sl, 26));
  const left2 = (f: number) => -52 * (1 - ease(f, sm2 + 2, 24));
  const right2 = (f: number) => 52 * (1 - ease(f, sm2 + 2, 24));
  const bgc = wf(scene, 1, 'triangle b g c', 1);
  const fs = sq(scene, 2, 'four-sided')[0];
  const s3 = sq(scene, 3, 'b g c c g a a g b');
  return (
    <>
      <Svg>
        <Base g={G_SOL} />
        <Labs g={G_SOL} items={ALL0} />
        <MidDots g={G_SOL} />
        {/* L1: glue two pieces */}
        <Poly g={G_SOL} v="BDG" start={0} end={sm2} color={PURP} w={6} dx={left} />
        <Poly g={G_SOL} v="CDG" start={0} end={sm2} color={PURP} w={6} dx={right} />
        <Poly g={G_SOL} v="AFG" start={sm2} end={L1} color={RED} w={6} dx={left2} />
        <Poly g={G_SOL} v="AEG" start={sm2} end={L1} color={RED} w={6} dx={right2} />
        {/* L2: B G C */}
        <Poly g={G_SOL} v="BDG" start={L1} end={bgc} color={PURP} w={4} />
        <Poly g={G_SOL} v="CDG" start={L1} end={bgc} color={PURP} w={4} />
        <Seg g={G_SOL} k="GD" start={wf(scene, 1, 'g d')} color={AMB} w={13} pl={40} />
        <Poly g={G_SOL} v="BGC" start={bgc} end={L2} color={PURP} w={10} fill={0.22} />
        <Corners g={G_SOL} v="BGC" start={wf(scene, 1, 'three straight sides')} end={L2} color={PURP} />
        {/* L3: A F G E */}
        <Poly g={G_SOL} v="AFG" start={L2} end={fs} color={RED} w={4} />
        <Poly g={G_SOL} v="AEG" start={L2} end={fs} color={RED} w={4} />
        <Seg g={G_SOL} k="GA" start={wf(scene, 2, 'g a')} color={AMB} w={13} pl={40} />
        <Poly g={G_SOL} v="AFGE" start={fs} end={L3} color={RED} w={9} fill={0.2} dash="16 10" />
        <Corners g={G_SOL} v="AFGE" start={fs} end={L3} color={RED} gap={8} />
        {/* L4: one on each side */}
        <TriSeq g={G_SOL} list={['BGC', 'CGA', 'AGB']} starts={[s3[0], s3[3], s3[6]]} color={PURP} ghost={0.25} />
      </Svg>
      <Mk x={MKX} y={MKY} ok start={w(0, 'triangle')} end={sm2} />
      <Mk x={MKX} y={MKY} ok={false} start={w(0, "don't")} end={L1} />
      <Words x={1040} y={620} end={L2} parts={[['BGC ', bgc], ['✓', wf(scene, 1, 'triangle b g c', 3), OK], ['  · 3 straight sides', wf(scene, 1, 'three straight sides')]]} size={56} color={PURP} />
      <Words x={1040} y={620} end={L3} parts={[['4 sides ', fs], ['✗', w(2, "doesn't"), RED]]} size={56} color={RED} />
      <Tally rows={[row('p1', { valAt: 0 }), row('p2', { valAt: w(3, 'three'), hot: [0, INF] }), row('p3'), row('p6')]} />
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const w = wOf(scene);
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const abd = wf(scene, 1, 'a b d');
  const adc = wf(scene, 1, 'a d c');
  const T0 = L2;
  const ts = [8, 28, 48, 68, 88, 108].map((d) => T0 + d);
  return (
    <>
      <Svg>
        <Base g={G_SOL} />
        <Labs g={G_SOL} items={ALL0} />
        <MidDots g={G_SOL} />
        {/* L1: one inside line cuts it in two */}
        <Seg g={G_SOL} k="AD" start={w(0, 'cuts')} color={AMB} w={13} pl={44} />
        <Poly g={G_SOL} v="ABD" start={w(0, 'two halves')} end={L1} color={AMB} w={4} fill={0.18} />
        <Poly g={G_SOL} v="ADC" start={w(0, 'two halves')} end={L1} color={BLU} w={4} fill={0.15} />
        {/* L2 */}
        <Poly g={G_SOL} v="ABD" start={abd} end={adc} color={AMB} ghost={0.25} />
        <Poly g={G_SOL} v="ADC" start={adc} end={L2} color={AMB} ghost={0.25} />
        {/* L3: all three lines, six halves */}
        <TriSeq g={G_SOL} list={['ABD', 'ADC', 'BCE', 'BEA', 'CAF', 'CFB']} starts={ts} color={AMB} ghost={0.22} />
        <Seg g={G_SOL} k="AD" start={T0 + 4} color={AMB} w={13} pl={36} />
        <Seg g={G_SOL} k="BE" start={T0 + 46} color={AMB} w={13} pl={36} />
        <Seg g={G_SOL} k="CF" start={T0 + 86} color={AMB} w={13} pl={36} />
      </Svg>
      <Counter x={720} y={120} starts={ts} color={AMB} />
      <Words x={1040} y={620} end={L1} parts={[['2 halves', w(0, 'two halves')]]} size={56} color={AMB} />
      <Words x={1040} y={620} end={L2} parts={[['ABD ', abd], ['ADC', adc], ['  → 3 pieces each', w(1, 'three')]]} size={56} color={AMB} />
      <EqSplit x={1040} y={640} parts={[[T`3 \times 2 =`, w(2, 'three times')], [T`6`, w(2, 'six')]]} />
      <Tally rows={[row('p1', { valAt: 0 }), row('p2', { valAt: 0 }), row('p3', { valAt: w(2, 'six'), hot: [w(0, 'three'), INF] }), row('p6')]} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const w = wOf(scene);
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const end = lineEnd(scene, 3);
  const g16 = w(3, 'sixteen', 0, 10);
  const sx = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  return (
    <>
      <Svg>
        <Base g={G_SOL} />
        <Labs g={G_SOL} items={ALL0} />
        <MidDots g={G_SOL} />
        <Poly g={G_SOL} v="ABCG" start={0} end={L1} color={RED} w={9} fill={0.18} dash="16 10" />
        <Corners g={G_SOL} v="ABCG" start={0} end={L1} color={RED} gap={10} />
        <Poly g={G_SOL} v="ABC" start={w(1, 'whole')} color={BLU} w={11} fill={0.15} />
      </Svg>
      <Mk x={MKX} y={MKY} ok={false} start={w(0, 'no triangle')} end={L1} />
      <Tally rows={[
        row('p1', { valAt: 0 }), row('p2', { valAt: 0 }), row('p3', { valAt: 0 }),
        row('p45', { at: 0, valAt: w(0, 'no triangle') }),
        row('p6', { slot: 3, slot2: 4, slotAt: 0, hot: [L1, L2], valAt: sx(1, "that's one", 1) }),
      ]} />
      <EqSplit x={1040} y={625} parts={[
        [tc(TEAL, 6), sx(2, 'six plus three')], [T`+` + tc(PURP, 3), sx(2, 'plus three')], [T`+` + tc(AMB, 6), sx(2, 'plus six')], [T`+` + tc(BLU, 1), sx(2, 'plus one')], [T`=`, w(2, 'is')], [tc(OK, 16), g16],
      ]} />
      <ChoiceRow x={1040} y={738} size={54} greenAt={g16} />
      <Confetti x={1330} y={770} start={g16} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: pick three lines ----------
const SIDE_KEYS = ['AB', 'BC', 'CA'];
const INS_KEYS = ['AD', 'BE', 'CF'];
const LChip: React.FC<{ x: number; y: number; k: string; start: number; hot: [number, number][]; end?: number }> = ({ x, y, k, start, hot, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const side = SIDE_KEYS.includes(k);
  const hc = side ? AMB : PURP;
  const h = hot.some(([a, b]) => f >= a && f < b);
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 150, textAlign: 'center', boxSizing: 'border-box', background: h ? `${hc}2e` : '#fff', border: `${h ? 6 : 4}px solid ${h ? hc : side ? INK : PURP}`, borderRadius: 999, padding: '4px 0', fontSize: 52, fontWeight: 900, color: INK, transform: `scale(${Math.min(1.12, p) * (h ? 1.06 : 1)})`, opacity: ease(f, start, 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{k}</div>
  );
};
const RY = [380, 470, 560, 650];

const Sol2: SceneComponent = ({ scene }) => {
  const w = wOf(scene);
  const s = (i: number) => at(scene, i);
  const lc = [0, 1, 2, 3, 4, 5].map((i) => w(0, 'lies', 0, 6 + i * 11));
  // hot windows per line
  const bs = sq(scene, 4, 'b e c f', 'lines');
  const t1 = w(6, 'at three');
  const t2 = t1 + 34, t3 = t1 + 68;
  const HOT: Record<string, [number, number][]> = {
    AB: [[w(1, 'pick'), s(2)], [w(2, 'sides'), w(2, 'three inside')], [s(3), s(5)]],
    BC: [[w(1, 'pick'), s(2)], [w(2, 'sides'), w(2, 'three inside')], [s(6), s(7)]],
    CA: [[w(2, 'sides'), w(2, 'three inside')], [s(3), s(5)]],
    AD: [[w(2, 'three inside'), s(3)], [w(3, 'one inside'), s(4)], [t1, t3]],
    BE: [[w(2, 'three inside'), s(3)], [bs[0], bs[2]], [t1, t2], [t3, s(7)]],
    CF: [[w(1, 'pick'), s(2)], [w(2, 'three inside'), s(3)], [bs[2], s(5)], [t2, s(7)]],
  };
  const abc = sq(scene, 2, 'a b c', 'just');
  const dpts = wf(scene, 1, 'three different points');
  const tri = [['BGD', t1, t2], ['CGD', t2, t3], ['BGC', t3, s(7)]] as [string, number, number][];
  const sum = [
    [T`1`, w(7, 'one')], [T`+ 0`, w(7, 'zero')], [T`+ 6`, w(7, 'plus six')], [T`+ 9`, w(7, 'nine')], [T`=`, w(7, 'is')],
  ] as [string, number][];
  const end8 = lineEnd(scene, 8);
  const A9 = s(9);
  return (
    <>
      <Svg>
        <Base g={G_SOL} />
        <Labs g={G_SOL} items={ALL0} />
        <MidDots g={G_SOL} ids="DEF" />
        {Object.entries(HOT).map(([k, wins]) => wins.map(([a, b], i) => <Seg key={k + i} g={G_SOL} k={k} start={a} end={b} color={SIDE_KEYS.includes(k) ? AMB : PURP} w={11} />))}
        {/* L1: pulse each of the six lines once */}
        {[...SIDE_KEYS, ...INS_KEYS].map((k, i) => <Seg key={'p' + k} g={G_SOL} k={k} start={lc[i]} color={SIDE_KEYS.includes(k) ? AMB : PURP} w={13} pl={26} />)}
        {/* L2: three lines, three points */}
        <Poly g={G_SOL} v="BCF" start={w(1, 'triangle')} end={s(2)} color={AMB} w={4} fill={0.15} />
        <Corners g={G_SOL} v="BCF" start={dpts} end={s(2)} color={AMB} gap={10} />
        {/* L3: ABC; the inside lines meet at G */}
        <Poly g={G_SOL} v="ABC" start={abc[0]} end={w(2, 'three inside')} color={BLU} w={10} fill={0.14} />
        <Dt g={G_SOL} k="G" start={w(2, 'meet')} end={s(3)} color={AMB} r={16} />
        {/* L4: AD runs through A */}
        <Dt g={G_SOL} k="A" start={w(3, 'corner')} end={s(4)} color={RED} r={16} />
        {/* L5: ABE, then AFC */}
        <Poly g={G_SOL} v="ABE" start={bs[1]} end={bs[3]} color={AMB} ghost={0.25} gone={s(5)} />
        <Poly g={G_SOL} v="AFC" start={bs[3]} end={s(5)} color={AMB} ghost={0.25} gone={s(5) + 20} />
        <Dt g={G_SOL} k="A" start={w(4, 'corner a')} end={s(5)} color={INK} r={13} />
        {/* L6: corners */}
        <Corners g={G_SOL} v="ABC" start={w(5, 'three corners')} end={s(6)} color={AMB} gap={10} />
        {/* L7: BC with two inside lines */}
        {tri.map(([v, a, b]) => (
          <g key={v}>
            <Poly g={G_SOL} v={v} start={a} end={b} color={PURP} ghost={0.2} w={9} gone={s(7)} />
            <Corners g={G_SOL} v={v} start={a} end={b} color={PURP} gap={5} />
          </g>
        ))}
      </Svg>
      <Words x={1040} y={125} end={s(9)} parts={[['6 lines', w(0, 'six lines')]]} size={52} color={MUTE} />
      {SIDE_KEYS.map((k, i) => <LChip key={k} x={1040 + i * 175} y={185} k={k} start={lc[i]} hot={HOT[k]} end={A9} />)}
      {INS_KEYS.map((k, i) => <LChip key={k} x={1040 + i * 175} y={275} k={k} start={lc[i + 3]} hot={HOT[k]} end={A9} />)}
      {/* the derived table */}
      <Words x={1040} y={RY[0]} end={A9} parts={[['3 sides', w(2, 'sides')]]} size={48} />
      <Words x={1560} y={RY[0] - 4} end={A9} parts={[['1', abc[2], OK]]} size={56} weight={900} />
      <Words x={1040} y={RY[1]} end={A9} parts={[['3 inside', w(2, 'three inside')]]} size={48} />
      <Words x={1560} y={RY[1] - 4} end={A9} parts={[['0', w(2, 'no triangle'), RED]]} size={56} weight={900} />
      <Words x={1040} y={RY[2]} end={A9} parts={[['2 sides', s(3)], [' + 1 inside', w(3, 'one inside')]]} size={48} />
      <Words x={1560} y={RY[2] - 4} end={A9} parts={[['2', w(5, 'two')], [' × 3', w(5, 'three corners')], [' = 6', w(5, 'six')]]} size={56} weight={900} color={INK} />
      <Words x={1040} y={RY[3]} end={A9} parts={[['1 side', s(6)], [' + 2 inside', w(6, 'two inside')]]} size={48} />
      <Words x={1560} y={RY[3] - 4} end={A9} parts={[['3', w(6, 'three sides')], [' × 3', w(6, 'three pairs')], [' = 9', w(6, 'nine')]]} size={56} weight={900} color={INK} />
      <Mk x={MKX} y={MKY} ok start={abc[2]} end={w(2, 'three inside')} />
      <Mk x={MKX} y={MKY} ok={false} start={w(2, 'no triangle')} end={s(3)} />
      <Mk x={MKX} y={MKY} ok={false} start={w(3, 'miss')} end={s(4)} />
      <Words x={1040} y={750} end={s(4)} parts={[['AD goes through A ✗', w(3, 'miss')]]} size={52} color={RED} />
      <Mk x={MKX} y={MKY} ok start={bs[1]} end={bs[3]} />
      <Mk x={MKX} y={MKY} ok start={bs[3] + 6} end={s(5)} />
      <EqSplit x={1040} y={745} end={A9} parts={[...sum, [T`16`, w(8, 'sixteen')]]} />
      <Badge x={1730} y={270} value="16" start={w(8, 'sixteen')} end={A9} />
      <Label x={1730} y={410} start={w(8, 'again')} end={A9} size={56} color={OK}>again!</Label>
      <Chime start={end8} />
      {/* L10: when to use it */}
      <Card x={1030} y={200} w={830} h={470} start={A9} color={PURP} />
      <Label x={1445} y={235} start={A9 + 8} size={60} weight={900}>When to use it</Label>
      <Label x={1445} y={345} start={w(9, 'long straight lines')} size={54} color={PURP}>long straight lines</Label>
      <Label x={1445} y={440} start={w(9, 'cross a lot')} size={54} color={PURP}>that cross a lot</Label>
      <Label x={1445} y={555} start={w(9, 'pieces get messy')} size={54} color={MUTE}>pieces get messy</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = wOf(scene);
  const s = (i: number) => at(scene, i);
  const L1 = s(1), L2 = s(2), L3 = s(3), L4 = s(4), L5 = s(5), L6 = s(6);
  const g = G_TRAP;
  const f = useCurrentFrame();
  const tabs: [string, number, number, number, string][] = [
    ['6', w(0, 'six'), 0, L1, RED], ['10', w(1, 'ten'), L1, L2, RED], ['13', w(2, 'thirteen'), L2, L4, RED], ['18', w(4, 'eighteen'), L4, L6, RED], ['16', w(6, 'sixteen'), L6, INF, OK],
  ];
  const six = wf(scene, 1, 'six plus', 0, 0);
  const sixes = [wf(scene, 2, 'six plus six plus one', 0), wf(scene, 2, 'six plus six plus one', 2), wf(scene, 2, 'six plus six plus one', 4)];
  const flash = [w(4, 'once'), w(4, 'every'), w(4, 'line')];
  const hotL = ['AD', 'BE', 'CF'];
  const only = w(6, 'only');
  return (
    <>
      <Card x={60} y={235} w={1800} h={610} start={0} color={RED} />
      {tabs.map(([t, st, a, b, col], i) => {
        if (f < st) return null;
        const act = f >= a && f < b;
        return (
          <div key={t} style={{ position: 'absolute', left: 60 + i * 200, top: 125, opacity: ease(f, st, 6) * (act ? 1 : 0.35), transform: `scale(${Math.min(1.1, pop(f, st))})`, background: col, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 64, fontWeight: 900 }}>{t}</div>
        );
      })}
      <Svg>
        <Base g={g} />
        <Labs g={g} items={ALL0} />
        <MidDots g={g} />
        {/* 6: the six smallest pieces only */}
        {PIECES.map((v, i) => <Poly key={v} g={g} v={v} start={w(0, 'smallest') + i * 5} end={L1} color={TEAL} w={5} fill={0.3} />)}
        <Poly g={g} v="ABC" start={w(0, 'bigger')} end={L1} color={BLU} w={7} fill={0.05} dash="18 12" />
        {/* 10: the halves are missing */}
        <Poly g={g} v="ABD" start={w(1, 'leave out')} end={L2} color={AMB} w={8} fill={0.15} dash="18 12" />
        {/* 13: B G C and the others like it are missing */}
        <Poly g={g} v="BGC" start={w(2, 'like b g c', 1)} end={L4} color={RED} w={9} fill={0.2} dash="16 10" ghost={0.9} />
        <Poly g={g} v="CGA" start={w(3, 'two pieces')} end={L4} color={RED} w={9} fill={0.2} dash="16 10" />
        <Poly g={g} v="AGB" start={w(3, 'two pieces', 0, 18)} end={L4} color={RED} w={9} fill={0.2} dash="16 10" />
        <Ring g={g} k="G" start={w(3, 'corner')} end={L4} color={RED} r={42} />
        {/* 18: the whole triangle, once per inside line */}
        {flash.map((a, i) => <Poly key={i} g={g} v="ABC" start={a} end={a + 17} color={BLU} w={11} fill={0.18} ghost={0.1} />)}
        {hotL.map((k, i) => <Seg key={k} g={g} k={k} start={flash[i]} end={flash[i] + 17} color={AMB} w={12} />)}
        <Poly g={g} v="ABD" start={w(5, 'halves')} end={L6} color={AMB} w={5} fill={0.2} />
        <Poly g={g} v="ADC" start={w(5, 'halves', 0, 10)} end={L6} color={AMB} w={5} fill={0.2} />
        <Poly g={g} v="ABC" start={w(5, 'whole')} end={L6} color={BLU} w={7} fill={0.1} />
        {/* 16 */}
        <Poly g={g} v="ABC" start={L6} color={BLU} w={11} fill={0.15} />
      </Svg>
      {/* 6 */}
      <Words x={840} y={330} end={L1} parts={[['only the smallest = ', w(0, 'only')], ['6', w(0, 'smallest', 0, 10), RED]]} size={56} />
      <Chip x={840} y={470} start={w(0, 'bigger')} end={L1} color={BLU} soft size={52}>the bigger ones hide</Chip>
      {/* 10 */}
      <EqSplit x={840} y={330} end={L2 + 45} parts={[[T`6`, six], [T`+ 3`, w(1, 'three')], [T`+ 1`, w(1, 'one')], [tc('#ef4343', '= 10'), w(1, 'one', 0, 12)]]} />
      <Chip x={840} y={470} start={w(1, 'six halves')} end={L2} color={AMB} soft size={52}>6 halves left out</Chip>
      {/* 13 */}
      <EqSplit x={840} y={330} end={L4} parts={[[T`6`, sixes[0]], [T`+ 6`, sixes[1]], [T`+ 1`, sixes[2]], [tc('#ef4343', '= 13'), sixes[2] + 12]]} />
      <Chip x={840} y={470} start={w(2, 'like b g c', 1)} end={L4} color={RED} soft size={52}>BGC is left out</Chip>
      <Chip x={840} y={600} start={w(3, 'two pieces')} end={L4} color={RED} soft size={52}>2 pieces, with a corner at G</Chip>
      {/* 18 */}
      {flash.map((a, i) => <Chip key={i} x={840 + i * 250} y={330} start={a} color={BLU} soft size={56}>ABC</Chip>)}
      <Words x={840} y={450} end={L6} parts={[['2 halves', w(5, 'two halves')], [' + whole', w(5, 'whole')], [' = 3 per line', w(5, 'gives three')]]} size={52} />
      <EqSplit x={840} y={545} end={L6} parts={[[T`3 \times 3`, w(5, 'three times three')], [T`= 9`, w(5, 'nine')]]} />
      <EqSplit x={840} y={650} end={L6} parts={[[T`9`, w(5, 'add')], [T`+ 6`, w(5, 'six')], [T`+ 3`, wf(scene, 5, 'and three')], [tc('#ef4343', '= 18'), w(5, 'eighteen')]]} />
      {/* once */}
      <Strike x={1340} y={377} w={190} start={only} />
      <Strike x={1090} y={377} w={190} start={only + 8} />
      <Chip x={840} y={470} start={w(6, 'count it once')} color={OK} size={56}>count it once</Chip>
      <Words x={840} y={600} parts={[['→ 16', w(6, 'sixteen'), OK]]} size={72} weight={900} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = wOf(scene);
  const ja = w(0, 'joined'), jb = w(0, 'midpoints');
  return (
    <>
      <Chip x={60} y={140} start={0} color={TEAL} size={56}>Your turn!</Chip>
      <Svg>
        <Base g={G_SOL} ins={[['AD', ja], ['BE', jb]]} />
        <Labs g={G_SOL} items={[...ABC0, ['D', ja + 12], ['E', jb + 12]]} />
        <Dt g={G_SOL} k="D" start={ja + 12} r={9} />
        <Dt g={G_SOL} k="E" start={jb + 12} r={9} />
      </Svg>
      <Chip x={1440} y={285} center start={w(1, 'only')} color={PURP} soft size={56}>AD and BE only</Chip>
      <Chip x={1440} y={430} center start={w(1, 'how many')} color={TEAL} size={64}>How many triangles?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={140} start={0} color={TEAL} size={52}>Your turn!</Chip>
      <Svg>
        <Base g={G_V2} ins={[['AD', -100], ['BE', -100]]} />
        <Labs g={G_V2} items={ABCDE0} />
        <Dt g={G_V2} k="D" start={-100} r={9} />
        <Dt g={G_V2} k="E" start={-100} r={9} />
      </Svg>
      <div style={{ position: 'absolute', left: 760, top: 250, width: 590, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
        Only lines AD and BE are drawn. How many triangles are in this figure?
      </div>
      <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = wOf(scene);
  const s = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const r1 = sq(scene, 0, 'a b g a g e b g d', 'triangles');
  const g1 = [r1[0], r1[3], r1[6]];
  const quad = sq(scene, 1, 'g d c e', 'piece');
  const r2 = sq(scene, 2, 'a b d a b e a d c b e c', 'pieces');
  const t2 = [r2[0], r2[3], r2[6], r2[9]];
  const abc = sq(scene, 3, 'a b c', 'all four pieces make');
  return (
    <>
      <Svg>
        <Base g={G_SOL} ins={[['AD', -100], ['BE', -100]]} />
        <Labs g={G_SOL} items={ABCDE0} />
        <Dt g={G_SOL} k="D" start={-100} r={9} />
        <Dt g={G_SOL} k="E" start={-100} r={9} />
        <Dt g={G_SOL} k="G" start={w(0, 'g')} r={13} color={AMB} />
        <Lab g={G_SOL} k="G" start={w(0, 'g')} />
        {/* L1: three one-piece triangles */}
        <TriSeq g={G_SOL} list={['ABG', 'AGE', 'BGD']} starts={g1} color={TEAL} ghost={0.35} end={s(1)} />
        {/* L2: GDCE has four sides */}
        <Poly g={G_SOL} v="GDCE" start={quad[0] - 12} end={s(2)} color={RED} w={9} fill={0.2} dash="16 10" />
        {'GDCE'.split('').map((k, i) => <Dt key={k} g={G_SOL} k={k} start={quad[i]} end={s(2)} color={RED} />)}
        {/* L3: four two-piece triangles */}
        <TriSeq g={G_SOL} list={['ABD', 'ABE', 'ADC', 'BEC']} starts={t2} color={PURP} ghost={0.25} end={s(3)} />
        {/* L4 */}
        <Poly g={G_SOL} v="ABC" start={abc[0]} color={BLU} w={11} fill={0.15} />
      </Svg>
      <Mk x={MKX} y={MKY} ok={false} start={w(1, 'not a triangle')} end={s(2)} />
      <Tally w={560} y={170} rows={[
        { label: '1 piece', color: TEAL, slot: 0, at: w(0, 'one piece'), val: '3', valAt: w(0, 'three') },
        { label: '2 pieces', color: PURP, slot: 1, at: w(2, 'two pieces'), val: '4', valAt: w(2, 'four') },
        { label: '3 pieces', color: AMB, slot: 2, at: w(3, 'three pieces'), val: '0', valAt: w(3, 'never') },
        { label: '4 pieces', color: BLU, slot: 3, at: w(3, 'four pieces'), val: '1', valAt: abc[2] },
      ]} />
      <EqSplit x={1040} y={560} parts={[[T`3`, w(3, 'three plus')], [T`+ 4`, w(3, 'plus four')], [T`+ 1`, w(3, 'plus one')], [T`=`, w(3, 'is')], [tc(OK, 8), w(4, 'eight')]]} />
      <Badge x={1740} y={300} value="8" start={w(4, 'eight')} />
      <Label x={1740} y={435} start={w(4, 'triangles')} size={52} color={OK}>triangles</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = wOf(scene);
  return (
    <>
      <Label x={960} y={230} start={w(0, 'sort')} size={78} weight={900}>Sort the triangles</Label>
      <Label x={960} y={345} start={w(0, 'by how many')} size={60} color={MUTE}>by how many pieces they cover</Label>
      <Chip x={960} y={480} center start={w(0, 'then add')} color={TEAL} size={62}>then add the groups</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Happy spotting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-names': Names,
  'sol1-one': One,
  'sol1-two': Two,
  'sol1-three': Three,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the figure with a few overlapping triangles outlined. No answer, no tally, no choices.
export const Thumb: React.FC = () => {
  const g = mkG(0.56, 20, 70);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Hidden Ones', <span key="u" style={{ color: RED }}>Too?</span>]}>
      <Svg w={640} h={520} abs={false}>
        <Base g={g} lw={6} />
        <Poly g={g} v="ABD" start={-100} color={AMB} fill={0.2} w={10} />
        <Poly g={g} v="BGC" start={-100} color={PURP} fill={0.28} w={10} />
        <Poly g={g} v="AFG" start={-100} color={TEAL} fill={0.4} w={10} />
      </Svg>
    </ThumbFrame>
  );
};

export type { Scene };
