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

export const SLUG = '2026-12-15-fountain-flower-ring';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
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
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- flower kinds ----------
const KC: Record<string, string> = { R: '#ec4899', T: '#7b61ff', S: '#f5a524', B: '#3b82f6' };
const KN: [string, string, number][] = [['R', 'Roses', 150], ['T', 'Tulips', 150], ['S', 'Sunflowers', 270], ['B', 'Bluebells', 230]];
const GREY = '#dde2ec';
const pol = (cx: number, cy: number, r: number, deg: number): [number, number] => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
const sector = (cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) => {
  const [x0, y0] = pol(cx, cy, r1, a0), [x1, y1] = pol(cx, cy, r1, a1), [x2, y2] = pol(cx, cy, r0, a1), [x3, y3] = pol(cx, cy, r0, a0);
  return `M${x0} ${y0} A${r1} ${r1} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${r0} ${r0} 0 0 0 ${x3} ${y3} Z`;
};
/** Five-petal flower glyph at (x, y). */
const Flower: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g>
    {[0, 1, 2, 3, 4].map((k) => {
      const [px, py] = pol(x, y, r, -90 + k * 72);
      return <circle key={k} cx={px} cy={py} r={r * 0.62} fill="rgba(255,255,255,0.88)" />;
    })}
    <circle cx={x} cy={y} r={r * 0.5} fill="#fff3b0" />
  </g>
);
/** Point on boundary b (between bed b and bed b+1, 0-based) of an n-ring. */
const bpt = (cx: number, cy: number, s: number, n: number, b: number, r = 215): [number, number] => pol(cx, cy, r * s, -90 + b * (360 / n) + 180 / n);
const Neq: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; sym?: string }> = ({ x, y, start, color = C.ink, size = 48, sym = '≠' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <circle r={size * 0.62} fill="#fff" stroke={color} strokeWidth={5} />
      <text fontSize={size} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central">{sym}</text>
    </g>
  );
};

type Keys = [number, string][];
type RingProps = {
  cx: number; cy: number; s?: number; n?: number; keys?: Keys; step?: number; nums?: number; bold?: boolean;
  hot?: Record<number, number>; marks?: Record<number, string>; start?: number; end?: number; opacity?: number; children?: React.ReactNode;
};
/** The fountain ring: n annular wedges around a fountain; bed i takes the colour of the latest key (frame, 'RTSB..', ' ' = grey) it has reached. */
const Ring: React.FC<RingProps> = ({ cx, cy, s = 1, n = 8, keys = [], step = 0, nums, bold = false, hot = {}, marks = {}, start = 0, end = INF, opacity = 1, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = opacity * ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const da = 360 / n;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: o }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <circle cx={cx} cy={cy} r={110 * s} fill="#dff3ff" stroke="#bfe3fb" strokeWidth={4} />
      <circle cx={cx} cy={cy} r={62 * s} fill="none" stroke="#9fd3f5" strokeWidth={5} strokeDasharray={`${70 * s} ${40 * s}`} />
      <circle cx={cx} cy={cy} r={86 * s} fill="none" stroke="#c3e5fa" strokeWidth={4} strokeDasharray={`${40 * s} ${60 * s}`} />
      {Array.from({ length: n }, (_, i) => {
        let c = ' ';
        for (const [k, cols] of keys) if (f >= k + i * step) c = cols[i] ?? ' ';
        const a0 = -90 + i * da - da / 2;
        const [fx, fy] = pol(cx, cy, 215 * s, -90 + i * da);
        const [nx, ny] = pol(cx, cy, 345 * s, -90 + i * da);
        const h = hot[i] !== undefined && f >= hot[i];
        return (
          <g key={i}>
            <path d={sector(cx, cy, 130 * s, 300 * s, a0, a0 + da)} fill={c === ' ' ? GREY : KC[c]} stroke={h ? VIO : '#f6f7fb'} strokeWidth={h ? 9 : 4} />
            {c !== ' ' && <Flower x={fx} y={fy} r={17 * s} />}
            {marks[i] !== undefined && <text x={fx} y={fy} fontSize={96 * Math.max(0.7, s)} fontWeight={900} fill="#8d9ab3" textAnchor="middle" dominantBaseline="central">{marks[i]}</text>}
            {nums !== undefined && (
              <text x={nx} y={ny} fontSize={48} fontWeight={bold ? 900 : 700} fill="#333" opacity={ease(f, nums, 10)} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
            )}
          </g>
        );
      })}
      {children}
    </svg>
  );
};
const RING = { cx: 600, cy: 470, s: 0.8 };

/** Kind legend (4 swatches + names); checkboxes, strikes, greying. */
const Legend: React.FC<{
  x: number; y: number; layout?: 'grid' | 'row'; start?: number; end?: number; boxAt?: number; boxEnd?: number; ticks?: number[]; grey?: number;
  struck?: Record<string, [number, number][]>; dimK?: string;
}> = ({ x, y, layout = 'grid', start = 0, end = INF, boxAt = INF, boxEnd = INF, ticks = [], grey = INF, struck = {}, dimK = '' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let rx = 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * (1 - 0.65 * ease(f, grey, 10)) }}>
      {KN.map(([k, name, nw], i) => {
        const ix = layout === 'grid' ? x + (i % 2) * 390 : x + rx;
        const iy = layout === 'grid' ? y + Math.floor(i / 2) * 66 : y;
        rx += 92 + nw + 34;
        const st = (struck[k] ?? []).some(([a, b]) => f >= a && f < b);
        const sp = Math.max(...(struck[k] ?? []).filter(([a, b]) => f >= a && f < b).map(([a]) => ease(f, a, 10)), 0);
        const box = ease(f, boxAt, 8) * (1 - ease(f, boxEnd, 8));
        const tk = ticks[i] !== undefined ? ease(f, ticks[i], 8) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: ix, top: iy, height: 56, display: 'flex', alignItems: 'center', gap: 12, opacity: dimK.includes(k) ? 0.35 : st ? 0.5 : 1 }}>
            <div style={{ width: 40, height: 40, boxSizing: 'border-box', borderRadius: 8, border: '4px solid #b9c0d0', background: tk > 0 ? OK : '#fff', opacity: box, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, lineHeight: "32px", overflow: "hidden", fontWeight: 900 }}>{tk > 0.5 ? '✓' : ''}</div>
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: KC[k], boxShadow: 'inset 0 0 0 4px rgba(255,255,255,0.45)' }} />
            <div style={{ fontSize: 48, fontWeight: 800, lineHeight: '56px', whiteSpace: 'nowrap' }}>{name}</div>
            {st && <div style={{ position: 'absolute', left: 50, top: 24, width: (92 + nw - 50) * sp, height: 8, borderRadius: 4, background: RED }} />}
          </div>
        );
      })}
    </div>
  );
};

/** Row of small colour dots (a pair / trio of kinds) with an optional suffix such as ×2. */
const Dots: React.FC<{ x: number; y: number; ks: string; start: number; end?: number; suffix?: string }> = ({ x, y, ks, start, end = INF, suffix }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 60, display: 'flex', alignItems: 'center', gap: 8, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {ks.split('').map((k, i) => <div key={i} style={{ width: 46, height: 46, borderRadius: '50%', background: KC[k], boxShadow: 'inset 0 0 0 4px rgba(255,255,255,0.45)' }} />)}
      {suffix && <div style={{ fontSize: 48, fontWeight: 900, marginLeft: 6, whiteSpace: 'nowrap' }}>{suffix}</div>}
    </div>
  );
};

const AnsBox: React.FC<{ value: string; at: number; w?: number }> = ({ value, at: a, w = 260 }) => {
  const f = useCurrentFrame();
  const on = f >= a;
  const p = on ? Math.min(1.15, pop(f, a)) : 1;
  return (
    <div style={{ width: w, height: 104, borderRadius: 22, boxSizing: 'border-box', border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : '#cfd4e2'}`, background: on ? OK : '#fff', color: '#fff', fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, boxShadow: on ? '0 10px 30px rgba(33,196,93,0.35)' : 'none' }}>
      {on ? value : ''}
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- question card and choice chips ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Eight flower beds form a ring around a fountain')}, so each bed has two neighbors. Each bed gets {mk(m2, 'one of 4 kinds of flowers so that neighboring beds have different kinds')} and {mk(m3, 'all 4 kinds are used')}. In how many ways can this be done?
    </div>
  );
};
const CH = ['5532', '5544', '6561', '6564', '8748'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; reds?: [number, number, number][]; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, reds = [], start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const red = reds.some(([k, a, b]) => k === i && f >= a && f < b);
        const bg = green ? OK : red ? RED : C.card;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ background: bg, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green || red ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- group bar (sol2) ----------
const GB = { x0: 100, w2: 240, w3: 440, W: 1720 };
const GroupBar: React.FC<{ y: number; start?: number; totalAt: number; labelAt: [number, number, number]; vals?: ([string, number] | null)[]; q?: boolean; tickAt?: number; hiAt?: number }> = ({ y, start = 0, totalAt, labelAt, vals = [], q = true, tickAt = INF, hiAt = INF }) => {
  const f = useCurrentFrame();
  const segs = [
    { x: GB.x0, w: GB.w2, bg: '#ffe7bd', name: '2 kinds' },
    { x: GB.x0 + GB.w2, w: GB.w3, bg: '#e6e0ff', name: '3 kinds' },
    { x: GB.x0 + GB.w2 + GB.w3, w: GB.W - GB.w2 - GB.w3, bg: '#d6f5e8', name: '4 kinds' },
  ];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: GB.x0, width: GB.W, top: y - 150, textAlign: 'center', opacity: ease(f, totalAt, 8), fontSize: 72, fontWeight: 900 }}>
        <Tex tex={T`6564`} size={72} />
      </div>
      {segs.map((sg, i) => {
        const v = vals[i];
        const hi = i === 2 && f >= hiAt;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: sg.x, width: sg.w, top: y - 66, textAlign: 'center', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, labelAt[i], 8) }}>{sg.name}</div>
            <div style={{ position: 'absolute', left: sg.x, top: y, width: sg.w, height: 130, boxSizing: 'border-box', background: sg.bg, border: `${hi ? 8 : 4}px solid ${hi ? OK : '#fff'}`, borderRadius: i === 0 ? '24px 0 0 24px' : i === 2 ? '0 24px 24px 0' : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, labelAt[i], 8), fontSize: 72, fontWeight: 900 }}>
              {v && f >= v[1] ? <span style={{ transform: `scale(${Math.min(1.1, pop(f, v[1]))})`, color: i === 2 ? '#0e8a4a' : C.ink }}>{v[0]}</span> : i === 2 && q ? <span style={{ color: MET }}>?</span> : null}
            </div>
          </div>
        );
      })}
      <Tick x={GB.x0 + GB.W - 100} y={y + 33} start={tickAt} size={64} />
    </div>
  );
};

// ---------- ledger ----------
const EY = (i: number) => 322 + i * 80;
const LedgerCard: React.FC<{ start?: number; end?: number }> = ({ start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: 250, width: 920, height: 600, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.06)', opacity: ease(f, start, 10) * (1 - ease(f, end - 8, 8)) }}>
      <div style={{ position: 'absolute', left: 40, top: 10, fontSize: 48, fontWeight: 900, color: MET }}>Ledger</div>
    </div>
  );
};
/** A ledger line (tex) with its note, row i. */
const Ent: React.FC<{ i: number; start: number; end?: number; tex?: string; parts?: [string, number][]; note?: string; noteAt?: number; color?: string }> = ({ i, start, end = INF, tex, parts, note, noteAt, color = C.ink }) => (
  <>
    {tex ? <Eq x={1000} y={EY(i)} start={start} end={end} tex={tex} size={60} color={color} /> : null}
    {parts ? <EqSplit x={1000} y={EY(i)} end={end} parts={parts} size={60} color={color} lastColor={color} /> : null}
    {note ? <Label x={1000 + 330} y={EY(i) + 10} center={false} size={48} color={MET} weight={700} start={noteAt ?? start} end={end}>{note}</Label> : null}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'ring');
  const kind = wf(scene, 0, 'kind');
  return (
    <>
      <Ring cx={960} cy={400} s={1} keys={[[t0, 'RTSBRTST']]} step={10} />
      <Chip x={960} y={372} center start={wf(scene, 0, "sabina's")} color={VIO} soft size={48}>Sabina</Chip>
      {['R', 'T', 'S', 'B'].map((k, i) => (
        <div key={k} style={{ position: 'absolute', left: 960 + (i - 1.5) * 150 - 46, top: 750, width: 92, height: 92, opacity: ease(f, kind + i * 6, 8), transform: `scale(${Math.min(1.1, pop(f, kind + i * 6))})` }}>
          <svg width={92} height={92} viewBox="0 0 92 92">
            <circle cx={46} cy={46} r={44} fill={KC[k]} />
            <Flower x={46} y={46} r={17} />
          </svg>
        </div>
      ))}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = sq(scene, 4, 'thirty-two forty-four sixty-one sixty-four forty-eight');
  return (
    <>
      <Ring cx={960 - 490 * k} cy={400 + 30 * k} s={1 - 0.3 * k} keys={[[0, 'RTSBRTST']]} />
      <QCard x={840} y={245} w={1020} m1={wf(scene, 1, 'eight')} m2={wf(scene, 2, 'one')} m3={wf(scene, 3, 'all')} />
      <Legend x={1110} y={110} start={wf(scene, 2, 'four')} />
      <ChoiceRow x={60} y={780} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [rx, ry] = [RING.cx, RING.cy];
  const d = wf(scene, 0, 'differ');
  const touch = wf(scene, 0, 'touches');
  const [bx0, by0] = pol(rx, ry, 130 * RING.s, -112.5);
  const [bx1, by1] = pol(rx, ry, 300 * RING.s, -112.5);
  const pos = (b: number) => bpt(rx, ry, RING.s, 8, b);
  return (
    <>
      <Ring {...RING} keys={[[0, 'RTSBRTST']]} nums={0} bold>
        <line x1={bx0} y1={by0} x2={bx1} y2={by1} stroke={VIO} strokeWidth={14} strokeLinecap="round" opacity={ease(f, touch, 10)} />
        {[0, 2, 4].map((b, i) => <Neq key={b} x={pos(b)[0]} y={pos(b)[1]} start={d + i * 8} />)}
        <Neq x={pos(7)[0]} y={pos(7)[1]} start={wf(scene, 0, 'too')} color={VIO} />
      </Ring>
      <Chip x={330} y={118} start={touch} color={VIO} size={48}>touch!</Chip>
      <Legend x={1110} y={110} start={0} boxAt={wf(scene, 1, 'each')} ticks={[0, 1, 2, 3].map((i) => wf(scene, 1, 'kinds', 0, 6 + i * 20, 0))} />
      <Label x={1490} y={260} start={wf(scene, 1, 'each')} size={48} color={MET}>each kind at least once</Label>
    </>
  );
};

const PauseCard: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    {variant ? (
      <>
        <Ring cx={470} cy={450} s={0.7} n={6} nums={0} />
        <VarChips x={900} y={290} a={0} b={0} c={0} />
      </>
    ) : (
      <>
        <QCard x={60} y={110} w={960} />
        <ChoiceRow x={60} y={680} />
        <Ring cx={1190} cy={330} s={0.5} keys={[[0, 'RTSBRTST']]} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseCard scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseCard scene={scene} variant />;

// ---------- solution 1 ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const rec = wf(scene, 3, 'take');
  const bend = wf(scene, 2, 'ends');
  const bedX = (i: number) => 1020 + i * (800 / 7);
  const mix = ease(f, bend, 30);
  return (
    <>
      <Ring {...RING} keys={[[0, 'RTSBRTST'], [rec, 'RTRTRTRT']]} />
      <Legend x={1110} y={110} boxAt={0} boxEnd={L2} ticks={[0, 0, 0, 0]} grey={wf(scene, 0, 'set')} />
      <Chip x={1500} y={250} center start={wf(scene, 0, 'set')} end={L2} color={MET} soft size={48}>set aside</Chip>
      <Card x={970} y={268} w={900} h={236} start={L2} color={VIO} />
      <EqSplit x={1010} y={290} size={88} parts={[[T`(k-1)^8`, wf(scene, 1, 'minus')], [T`+\,(k-1)`, wf(scene, 1, 'plus')]]} />
      <Label x={1010} y={422} center={false} size={48} color={MET} start={wf(scene, 1, 'k', 0, 0, 0)} >k = number of kinds</Label>
      <Label x={1650} y={422} center={false} size={48} color={VIO} start={wf(scene, 1, 'eight')}>8 beds</Label>
      <Label x={1420} y={524} size={48} color={VIO} start={L3 + 8} end={L5}>any even ring: n instead of 8</Label>
      {/* L3: a row of 8 beds bends into a ring */}
      {f >= L3 && f < L4 + 4 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L3 + 20, 10) * (1 - ease(f, L4 - 4, 8)) }} width={1920} height={1080}>
          {Array.from({ length: 8 }, (_, i) => {
            const [rx, ry] = pol(1420, 700, 95, -90 + i * 45);
            return <circle key={i} cx={bedX(i) * (1 - mix) + rx * mix} cy={700 * (1 - mix) + ry * mix} r={26} fill="#cfd8ea" />;
          })}
        </svg>
      )}
      {/* L4: the two rings */}
      <Ring cx={1500} cy={735} s={0.36} keys={[[0, 'TRTRTRTR']]} start={wf(scene, 3, 'so')} />
      <Chip x={1010} y={700} start={wf(scene, 3, 'two', 0, 0, 1)} color={GRN} size={56}>2 rings</Chip>
      {/* L5 */}
      <EqSplit x={1010} y={530} size={72} parts={[[T`1^8 + 1`, wf(scene, 4, 'one')], [T`= 2`, wf(scene, 4, 'makes')]]} lastColor={OK} />
      <Tick x={1480} y={538} start={wf(scene, 4, 'two')} />
    </>
  );
};

const FourScene: SceneComponent = ({ scene }) => (
  <>
    <Ring {...RING} keys={[[0, 'RTSBRTST']]} />
    <Legend x={1110} y={110} />
    <LedgerCard />
    <EqSplit x={1000} y={470} size={64} parts={[[T`k = 4 \;\Rightarrow\;`, wf(scene, 0, 'four')], [T`3^8`, wf(scene, 0, 'eighth', 0, -6)], [T`+\,3`, wf(scene, 0, 'plus')]]} />
    <EqSplit x={1000} y={570} size={64} parts={[[T`= 6561`, wf(scene, 1, 'sixty-one')], [T`+\,3`, wf(scene, 1, 'plus')], [T`= 6564`, wf(scene, 1, 'sixty-four')]]} />
    <Ent i={0} start={wf(scene, 1, 'rings')} tex={T`+\,6564`} note="rings, neighbors differ" />
  </>
);

const Miss: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const s1 = wf(scene, 0, 'skip');
  const sk = [10, 28, 46, 64];
  return (
    <>
      <Ring {...RING} keys={[[0, 'RTSBRTST'], [wf(scene, 0, 'leave'), 'RTSRTSRT']]} />
      <Legend x={1110} y={110} struck={{ R: [[sk[0] + L3, INF]], T: [[sk[1] + L3, INF]], S: [[sk[2] + L3, INF]], B: [[s1, L3], [sk[3] + L3, INF]] }} />
      <Chip x={600} y={745} center start={s1} end={L3} color={VIO} soft size={48}>skips bluebells</Chip>
      <LedgerCard />
      <Ent i={0} start={0} tex={T`+\,6564`} note="rings, neighbors differ" />
      <EqSplit x={1000} y={470} size={64} parts={[[T`k = 3 \;\Rightarrow\;`, wf(scene, 1, 'three')], [T`2^8`, wf(scene, 1, 'eighth', 0, -6)], [T`+\,2`, wf(scene, 1, 'plus')], [T`= 258`, wf(scene, 1, 'fifty-eight')]]} />
      <EqSplit x={1000} y={570} size={64} parts={[[T`4 \times 258`, wf(scene, 2, 'four', 0, 0, 1)], [T`= 1032`, wf(scene, 2, 'thirty-two')]]} />
      <Chip x={1640} y={563} start={L3 + sk[3]} color={VIO} size={52}>× 4</Chip>
      <Ent i={1} start={wf(scene, 2, 'thirty-two')} tex={T`-\,1032`} color={RED} note="taken away" />
    </>
  );
};

const AddBack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const tk = [wf(scene, 1, 'taken'), wf(scene, 1, 'twice')];
  const buckets = [{ x: 970, w: 430, name: 'skips sunflowers' }, { x: 1420, w: 450, name: 'skips bluebells' }];
  const pairs = ['RT', 'RS', 'RB', 'TS', 'TB', 'SB'];
  const pst = wf(scene, 2, 'pairs');
  const ones = (a: number) => ease(f, a, 24);
  return (
    <>
      <Ring {...RING} keys={[[0, 'RTRTRTRT']]} end={L4} />
      <Legend x={1110} y={110} struck={{ S: [[wf(scene, 0, 'misses'), INF]], B: [[wf(scene, 0, 'misses', 0, 14), INF]] }} />
      <Chip x={600} y={745} center start={wf(scene, 0, 'misses')} end={L3} color={VIO} soft size={48}>misses 2 kinds</Chip>
      <LedgerCard />
      <Ent i={0} start={0} tex={T`+\,6564`} note="rings, neighbors differ" />
      <Ent i={1} start={0} tex={T`-\,1032`} color={RED} note="taken away" />
      {/* L2: two copies into two buckets */}
      <Win from={L2} to={L3}>
        {buckets.map((b, i) => {
          const bx = b.x + b.w / 2;
          const p = ones(tk[i]);
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: b.x, top: 560, width: b.w, height: 290, boxSizing: 'border-box', border: '5px solid #b9c0d0', borderRadius: 26, background: '#fff', opacity: ease(f, L2 + 4, 10) }} />
              <Label x={bx} y={566} size={48} color={C.ink} start={L2 + 4}>{b.name}</Label>
              <Ring cx={600 + (bx - 600) * p} cy={470 + (772 - 470) * p} s={0.8 - 0.56 * p} keys={[[0, 'RTRTRTRT']]} start={tk[i]} />
              <Chip x={bx} y={636} center start={tk[i] + 26} color={RED} soft size={48}>taken away</Chip>
            </div>
          );
        })}
        <Label x={1230} y={490} size={56} color={RED} weight={900} start={tk[1] + 34}>taken away twice</Label>
        <Chip x={1650} y={484} center start={wf(scene, 1, 'add')} color={OK} size={52}>+ back once</Chip>
      </Win>
      {/* L3: six pairs */}
      <Win from={L3} to={L4}>
        {pairs.map((p, i) => <Dots key={p} x={1000 + (i % 3) * 290} y={600 + Math.floor(i / 3) * 110} ks={p} start={pst + i * 12} suffix="×2" />)}
      </Win>
      <Ent i={2} start={wf(scene, 2, 'six', 0, 0, 1)} parts={[[T`+\,6 \times 2`, wf(scene, 2, 'six', 0, 0, 1)], [T`= 12`, wf(scene, 2, 'twelve')]]} color={OK} />
      {/* L4: one kind */}
      <Ring cx={1230} cy={705} s={0.45} keys={[[0, 'RRRRRRRR']]} start={wf(scene, 3, 'one', 0, 0, 0)} end={INF}>
        {Array.from({ length: 8 }, (_, b) => <Neq key={b} sym="=" x={bpt(1230, 705, 0.45, 8, b)[0]} y={bpt(1230, 705, 0.45, 8, b)[1]} start={wf(scene, 3, 'every') + b * 5} color={RED} size={48} />)}
        <line x1={1135} y1={610} x2={1325} y2={800} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={ease(f, wf(scene, 3, 'there'), 10)} />
        <line x1={1325} y1={610} x2={1135} y2={800} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={ease(f, wf(scene, 3, 'there'), 10)} />
      </Ring>
      <Label x={1480} y={620} center={false} size={56} color={C.ink} weight={900} start={wf(scene, 3, 'one', 0, 0, 0)}>1 kind</Label>
      <Label x={1480} y={700} center={false} size={56} color={RED} weight={900} start={wf(scene, 3, 'none')}>0 rings</Label>
    </>
  );
};

const Total1: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  const green = wf(scene, 1, 'b');
  return (
    <>
      <LedgerCard end={wf(scene, 0, 'six', 0, 8)} />
      <Ent i={0} start={0} end={wf(scene, 0, 'six', 0, 8)} tex={T`+\,6564`} />
      <EqSplit x={960} y={250} center size={92} parts={[[T`6564`, wf(scene, 0, 'sixty-four')], [T`-\,1032`, wf(scene, 0, 'one', 0, 0, 0)], [T`+\,12`, wf(scene, 0, 'twelve')], [T`=`, wf(scene, 0, 'gives')], [<AnsBox key="b" value="5544" at={wf(scene, 1, 'forty-four')} />, wf(scene, 0, 'gives')]]} lastColor={OK} />
      <ChoiceRow x={300} y={560} greenAt={green} start={0} />
      <Confetti x={960} y={420} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Groups: SceneComponent = ({ scene }) => {
  const pairs = ['RT', 'RS', 'RB', 'TS', 'TB', 'SB'];
  const ps = wf(scene, 1, 'pairs');
  return (
    <>
      <GroupBar y={430} totalAt={wf(scene, 0, 'sixty-four')} labelAt={[wf(scene, 0, 'two', 0, 0, 0), wf(scene, 0, 'three'), wf(scene, 0, 'four')]} vals={[['12', wf(scene, 1, 'twelve')], null, null]} />
      <Chip x={GB.x0 + GB.w2 + GB.w3 + 520} y={580} center start={wf(scene, 1, 'want')} color={OK} soft size={52}>↑ we want this</Chip>
      {pairs.map((p, i) => <Dots key={p} x={100 + i * 200} y={700} ks={p} start={ps + i * 6} suffix="×2" />)}
      <Eq x={1340} y={694} start={wf(scene, 1, 'two', 0, 0, 1)} tex={T`6 \times 2 = 12`} size={64} />
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const fin = wf(scene, 3, 'one');
  const trio = ['RTS', 'RTB', 'RSB', 'TSB'];
  return (
    <>
      <Ring {...RING} keys={[[0, 'RTSRTSRT']]} end={L4} />
      <Legend x={1110} y={110} dimK="B" end={L4} />
      <Win from={0} to={L4}>
        <EqSplit x={960} y={290} size={64} parts={[[T`\{R,T,S\}:`, wf(scene, 0, 'roses')], [T`2^8 + 2`, wf(scene, 0, 'gives')], [T`= 258`, wf(scene, 0, 'fifty-eight')]]} />
        <EqSplit x={960} y={400} size={64} parts={[[T`6`, wf(scene, 1, 'six')], [W('rings use just'), wf(scene, 1, 'use')], [T`2`, wf(scene, 1, 'two')], [W('kinds'), wf(scene, 1, 'kinds')]]} />
        {['RT', 'RS', 'TS'].map((p, i) => <Dots key={p} x={960 + i * 190} y={500} ks={p} start={wf(scene, 1, 'pairs') + i * 8} suffix="×2" />)}
        <Eq x={1550} y={494} start={wf(scene, 1, 'rings', 0, 0, 0)} tex={T`= 6`} size={64} />
        <EqSplit x={960} y={610} size={64} parts={[[T`258`, 0 + at(scene, 2)], [T`-\,6`, wf(scene, 2, 'minus')], [T`= 252`, wf(scene, 2, 'fifty-two')]]} />
        <Label x={960} y={705} center={false} size={48} color={VIO} start={wf(scene, 2, 'exactly')}>exactly these 3 kinds</Label>
      </Win>
      <Win from={L4}>
        {trio.map((t, i) => <Dots key={t} x={600 + i * 220} y={170} ks={t} start={wf(scene, 3, 'four', 0, 0, 0) + i * 8} />)}
        <EqSplit x={960} y={270} center size={72} parts={[[T`4 \times 252`, wf(scene, 3, 'times')], [T`= 1008`, fin]]} />
        <GroupBar y={560} start={L4} totalAt={0} labelAt={[0, 0, 0]} vals={[['12', 0], ['1008', fin + 4], null]} />
      </Win>
    </>
  );
};

const Total2: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  const ans = wf(scene, 1, 'forty-four');
  return (
    <>
      <EqSplit x={960} y={190} center size={80} parts={[[T`6564`, wf(scene, 0, 'sixty-four')], [T`-\,1008`, wf(scene, 0, 'thousand', 0, 0, 1)], [T`-\,12`, wf(scene, 0, 'twelve')], [T`=`, wf(scene, 0, 'is')], [<AnsBox key="b" value="5544" at={ans} />, wf(scene, 0, 'is')]]} />
      <GroupBar y={520} totalAt={0} labelAt={[0, 0, 0]} vals={[['12', 0], ['1008', 0], ['5544', ans]]} tickAt={ans} hiAt={ans} />
      <Label x={960} y={720} size={56} color={VIO} weight={900} start={wf(scene, 2, 'each')}>see every group, no adding back</Label>
      <Confetti x={960} y={300} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Ls = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const order = [3, 0, 2, 4]; // D, A, C, E
  const st = [wf(scene, 0, 'six'), wf(scene, 1, 'five'), wf(scene, 2, 'six'), wf(scene, 3, 'forty-eight')];
  const reds: [number, number, number][] = order.map((k, j) => [k, st[j], j < 3 ? Ls[j + 1] : INF]);
  const [rx, ry, rs] = [420, 510, 0.62];
  const mid = (i: number) => wf(scene, 4, i === 0 ? 'row' : 'where');
  const slide = ease(f, mid(0), 30);
  const rowX = (i: number) => 540 + i * 120;
  const trapRow = 'RTSBRTSR';
  return (
    <>
      <ChoiceRow x={60} y={120} reds={reds} />
      <Card x={100} y={230} w={1720} h={600} start={0} />
      {/* L1 D */}
      <Win from={0} to={Ls[1]}>
        <Ring cx={rx} cy={ry} s={rs} keys={[[0, 'RTSRTSRT']]} />
        <Chip x={rx} y={ry + 195} center start={wf(scene, 0, 'forgets')} color={RED} size={48}>only 3 kinds!</Chip>
        <Label x={880} y={430} center={false} w={880} size={52} color={C.ink} weight={800} start={wf(scene, 0, 'forgets')}>Counts every ring with neighbors different, even ones that skip a kind.</Label>
        <Label x={880} y={650} center={false} size={52} color={RED} weight={900} start={wf(scene, 0, 'four')}>all 4 kinds not required</Label>
      </Win>
      {/* L2 A */}
      <Win from={Ls[1]} to={Ls[2]}>
        <Ring cx={rx} cy={ry} s={rs} keys={[[0, 'RTRTRTRT']]} />
        <Chip x={rx} y={ry + 195} center start={wf(scene, 1, 'two', 0, 0, 0)} color={RED} size={48}>2 kinds</Chip>
        <Label x={880} y={430} center={false} w={880} size={52} color={C.ink} weight={800} start={wf(scene, 1, 'stops')}>Stopped after taking away.</Label>
        <Label x={880} y={540} center={false} w={880} size={52} color={RED} weight={900} start={wf(scene, 1, 'never')}>The rings with 2 kinds never come back.</Label>
      </Win>
      {/* L3 C */}
      <Win from={Ls[2]} to={Ls[3]}>
        <EqSplit x={330} y={330} size={104} parts={[[T`3^8`, wf(scene, 2, 'three')], [T`= 6561`, wf(scene, 2, 'is')]]} />
        <EqSplit x={330} y={500} size={104} parts={[[T`+\,3`, wf(scene, 2, 'plus')]]} color={C.ink} />
        <Strike x={310} y={557} w={250} start={wf(scene, 2, 'drops')} />
        <Label x={720} y={528} center={false} size={52} color={RED} weight={900} start={wf(scene, 2, 'drops')}>dropped from the rule</Label>
      </Win>
      {/* L4 E */}
      <Win from={Ls[3]} to={Ls[4]}>
        <EqSplit x={330} y={380} size={104} parts={[[T`4 \times 3^7`, wf(scene, 3, 'four')], [T`= 8748`, wf(scene, 3, 'four')]]} />
        <Label x={330} y={540} center={false} w={1300} size={48} color={C.muted} weight={700} start={wf(scene, 3, 'four')}>bed 1: 4 kinds · each next bed: 3</Label>
      </Win>
      {/* L5 */}
      <Win from={Ls[4]}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {Array.from({ length: 8 }, (_, i) => {
            const [px, py] = pol(960, 520, 190, -90 + i * 45);
            const x = px * (1 - slide) + rowX(i) * slide;
            const y = py * (1 - slide) + 520 * slide;
            const bold = (i === 0 || i === 7) && f >= wf(scene, 4, 'match');
            return (
              <g key={i}>
                <rect x={x - 50} y={y - 50} width={100} height={100} rx={22} fill={KC[trapRow[i]]} stroke={bold ? RED : '#fff'} strokeWidth={bold ? 10 : 4} />
                <Flower x={x} y={y} r={22} />
              </g>
            );
          })}
          <path d={`M ${rowX(7)} 440 Q ${(rowX(0) + rowX(7)) / 2} 270 ${rowX(0)} 440`} stroke={RED} strokeWidth={10} fill="none" strokeDasharray="22 14" strokeLinecap="round" opacity={ease(f, wf(scene, 4, 'one'), 12)} />
        </svg>
        <Label x={960} y={290} size={56} color={RED} weight={900} start={wf(scene, 4, 'doesn\'t')}>≠ needed!</Label>
        <Label x={rowX(0)} y={600} size={48} color={C.ink} weight={900} start={mid(1)}>1</Label>
        <Label x={rowX(7)} y={600} size={48} color={C.ink} weight={900} start={mid(1)}>8</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarChips: React.FC<{ x: number; y: number; a: number; b: number; c: number }> = ({ x, y, a, b, c }) => (
  <>
    <Chip x={x} y={y} start={a} color={VIO} soft size={52}>neighbors differ</Chip>
    <Chip x={x} y={y + 105} start={b} color={GRN} soft size={52}>all 4 kinds used</Chip>
    <Chip x={x} y={y + 210} start={c} color={GRN} size={52}>how many ways?</Chip>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Ring {...RING} n={6} nums={wf(scene, 0, 'six')} bold start={wf(scene, 0, 'ring')} />
    <Legend x={1110} y={110} start={wf(scene, 0, 'four')} />
    <VarChips x={1000} y={330} a={wf(scene, 1, 'neighbors')} b={wf(scene, 1, 'all')} c={wf(scene, 1, 'how')} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Ring {...RING} n={6} keys={[[0, 'RTSBRT']]} />
      <Legend x={1110} y={110} />
      <LedgerCard />
      <Ent i={0} start={w(0, 'rings')} tex={T`+\,732`} note="rings, neighbors differ" />
      <Ent i={1} start={w(1, 'sixty-four')} tex={T`-\,264`} color={RED} note="taken away" />
      <Ent i={2} start={w(2, 'six')} parts={[[T`+\,6 \times 2`, w(2, 'six')], [T`= 12`, w(2, 'twelve')]]} color={OK} />
      <Win from={0} to={at(scene, 1)}>
        <EqSplit x={1000} y={500} size={64} parts={[[T`k = 4 \;\Rightarrow\;`, w(0, 'four')], [T`3^6`, w(0, 'sixth', 0, -6)], [T`+\,3`, w(0, 'plus')], [T`= 732`, w(0, 'seven')]]} />
      </Win>
      <Win from={at(scene, 1)} to={L3}>
        <EqSplit x={1000} y={590} size={64} parts={[[T`k = 3 \;\Rightarrow\;`, w(1, 'three')], [T`2^6`, w(1, 'sixth', 0, -6)], [T`+\,2`, w(1, 'plus')], [T`= 66`, w(1, 'sixty-six')]]} />
        <EqSplit x={1000} y={690} size={64} parts={[[T`4 \times 66`, w(1, 'four')], [T`= 264`, w(1, 'sixty-four')]]} />
      </Win>
      <EqSplit x={1000} y={640} size={64} end={INF} parts={[[T`732`, w(2, 'seven')], [T`-\,264`, w(2, 'minus')], [T`+\,12`, w(2, 'plus')], [T`=`, w(2, 'is')], [<AnsBox key="b" value="480" at={at(scene, 3)} w={230} />, w(2, 'is')]]} lastColor={OK} />
      <Confetti x={1450} y={560} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const card = (x: number, start: number, icon: React.ReactNode, a: string, b: string) => (
    <div style={{ position: 'absolute', left: x - 270, top: 250, width: 540, height: 470, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 30, textAlign: 'center', opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ height: 260, position: 'relative' }}>{icon}</div>
      <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.2 }}>{a}</div>
      <div style={{ fontSize: 48, fontWeight: 700, color: MET, lineHeight: 1.2 }}>{b}</div>
    </div>
  );
  const disc = (bg: string, sym: string) => (
    <div style={{ position: 'absolute', left: 170, top: 40, width: 200, height: 200, borderRadius: '50%', background: bg, color: '#fff', fontSize: 150, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>{sym}</div>
  );
  return (
    <>
      {card(360, wf(scene, 0, 'count'), null, 'count freely', '')}
      <Ring cx={360} cy={380} s={0.3} keys={[[0, 'RTSBRTST']]} start={wf(scene, 0, 'count')} end={at(scene, 1) + 40} />
      {card(960, wf(scene, 0, 'take'), disc(RED, '−'), 'take away', 'missing a kind')}
      {card(1560, wf(scene, 0, 'add'), disc(OK, '+'), 'add back', 'taken twice')}
      <SignOff start={at(scene, 1, 0.1)} text="Enjoy the garden!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-rule': Rule,
  'sol1-four': FourScene,
  'sol1-miss': Miss,
  'sol1-addback': AddBack,
  'sol1-total': Total1,
  'sol2-groups': Groups,
  'sol2-three': Three,
  'sol2-total': Total2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the fountain ring, 6 beds coloured, 2 unknown. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['No Twin', <span key="u" style={{ color: RED }}>Neighbors?</span>]}>
    <Ring start={-20} cx={930} cy={360} s={0.92} keys={[[0, 'RTSBRT  ']]} marks={{ 6: '?', 7: '?' }} />
  </ThumbFrame>
);

export type { Scene };
