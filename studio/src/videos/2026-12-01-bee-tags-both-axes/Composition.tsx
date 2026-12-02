import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-bee-tags-both-axes';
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
const MET = '#8d9ab3';
const AXG = '#6b7280';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
/** Scene-relative frame where `phrase` (words in a row) starts in line i; nth = which occurrence. */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => norm(ws[k + j][0]) === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
type View = { ox: number; oy: number; u: number; x0: number; x1: number; y0: number; y1: number };
const CLOSE: View = { ox: 300, oy: 800, u: 80, x0: -1, x1: 8.2, y0: -0.7, y1: 8.3 };
const WIDE: View = { ox: 500, oy: 468, u: 48, x0: -6, x1: 8, y0: -8, y1: 7.3 };
const PAUSE: View = { ox: 850, oy: 830, u: 42, x0: -1, x1: 8.4, y0: -0.7, y1: 8.6 };
const lv = (a: View, b: View, t: number): View => ({
  ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, u: a.u + (b.u - a.u) * t,
  x0: a.x0 + (b.x0 - a.x0) * t, x1: a.x1 + (b.x1 - a.x1) * t, y0: a.y0 + (b.y0 - a.y0) * t, y1: a.y1 + (b.y1 - a.y1) * t,
});
const mk = (v: View) => (x: number, y: number): Pt => [v.ox + v.u * x, v.oy - v.u * y];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpP = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const pulse = (f: number, s: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 30)));
/** Piecewise value through keyframes (frames ascending), eased between. */
const keys = (f: number, fr: number[], vals: number[]) => interpolate(f, fr, vals, { ...clamp, easing: Easing.inOut(Easing.quad) });

const GUESS: [number, number][] = [[4, 7], [0, 8], [7, 0], [5, 5]];
const PS: [number, number] = [0, 5 / 3]; // best touch points (never labelled with numbers)
const QS: [number, number] = [5 / 4, 0];

const cut = (pts: Pt[], t: number): { pts: Pt[]; tip: Pt } => {
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = lens.reduce((a, b) => a + b, 0) || 1;
  let rest = Math.max(0, Math.min(1, t)) * total;
  const out: Pt[] = [pts[0]];
  for (let i = 0; i < lens.length; i++) {
    if (rest >= lens[i]) { out.push(pts[i + 1]); rest -= lens[i]; continue; }
    const k = lens[i] ? rest / lens[i] : 0;
    out.push(lerpP(pts[i], pts[i + 1], k));
    return { pts: out, tip: out[out.length - 1] };
  }
  return { pts: out, tip: out[out.length - 1] };
};

// ---------- svg building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <Stage>{children}</Stage>;

/** A group that fades in at `s` and out at `e`. */
const G: React.FC<{ s?: number; e?: number; o?: number; children: React.ReactNode }> = ({ s = 0, e = INF, o = 1, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <g opacity={o * ease(f, s, 8) * (1 - ease(f, e - 7, 7))}>{children}</g>;
};

const Plane: React.FC<{ v: View; yV?: number; xV?: number; yG?: number; xG?: number; gc?: string; hi?: boolean }> = ({ v, yV = 0, xV = 0, yG = 0, xG = 0, gc = VIO, hi = false }) => {
  const X = (x: number) => v.ox + v.u * x;
  const Y = (y: number) => v.oy - v.u * y;
  const xs = Array.from({ length: Math.max(0, Math.floor(v.x1) - Math.ceil(v.x0) + 1) }, (_, i) => Math.ceil(v.x0) + i);
  const ys = Array.from({ length: Math.max(0, Math.floor(v.y1) - Math.ceil(v.y0) + 1) }, (_, i) => Math.ceil(v.y0) + i);
  const x0 = X(0), y0 = Y(0), xe = X(v.x1), ye = Y(v.y1);
  const arrX = `${xe},${y0} ${xe - 20},${y0 - 11} ${xe - 20},${y0 + 11}`;
  const arrY = `${x0},${ye} ${x0 - 11},${ye + 20} ${x0 + 11},${ye + 20}`;
  return (
    <g>
      {xs.map((x) => x !== 0 && <line key={`x${x}`} x1={X(x)} y1={Y(v.y0)} x2={X(x)} y2={Y(v.y1)} stroke="#dfe3ec" strokeWidth={2} />)}
      {ys.map((y) => y !== 0 && <line key={`y${y}`} x1={X(v.x0)} y1={Y(y)} x2={X(v.x1)} y2={Y(y)} stroke="#dfe3ec" strokeWidth={2} />)}
      {yG > 0 && <line x1={x0} y1={Y(v.y0)} x2={x0} y2={ye} stroke={gc} strokeWidth={18} opacity={0.28 * yG} strokeLinecap="round" />}
      {xG > 0 && <line x1={X(v.x0)} y1={y0} x2={xe} y2={y0} stroke={gc} strokeWidth={18} opacity={0.28 * xG} strokeLinecap="round" />}
      <line x1={x0} y1={Y(v.y0)} x2={x0} y2={ye} stroke={AXG} strokeWidth={4} />
      <line x1={X(v.x0)} y1={y0} x2={xe} y2={y0} stroke={AXG} strokeWidth={4} />
      <polygon points={arrX} fill={AXG} />
      <polygon points={arrY} fill={AXG} />
      {yV > 0 && <g opacity={yV}><line x1={x0} y1={Y(v.y0)} x2={x0} y2={ye} stroke={VIO} strokeWidth={7} /><polygon points={arrY} fill={VIO} /></g>}
      {xV > 0 && <g opacity={xV}><line x1={X(v.x0)} y1={y0} x2={xe} y2={y0} stroke={VIO} strokeWidth={7} /><polygon points={arrX} fill={VIO} /></g>}
      <text x={xe + 30} y={y0 + 4} fontSize={48} fontWeight={800} fontStyle="italic" fill={AXG} textAnchor="middle" dominantBaseline="middle">x</text>
      <text x={hi ? x0 + 40 : x0 + 34} y={hi ? ye - 26 : ye + 4} fontSize={48} fontWeight={800} fontStyle="italic" fill={AXG} textAnchor="middle" dominantBaseline="middle">y</text>
    </g>
  );
};

const Dot: React.FC<{ p: Pt; color?: string; hollow?: boolean; r?: number; s?: number; e?: number }> = ({ p, color = GRN, hollow = false, r = 14, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const k = Math.min(1.15, pop(f, s));
  return <circle cx={p[0]} cy={p[1]} r={(hollow ? r + 2 : r) * k} fill={hollow ? '#fff' : color} stroke={color} strokeWidth={hollow ? 6 : 0} />;
};

const HALO = { stroke: '#f6f7fb', strokeWidth: 9, paintOrder: 'stroke', strokeLinejoin: 'round' } as const;
const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; s?: number; e?: number; weight?: number; italic?: boolean; children: React.ReactNode }> = ({
  x, y, size = 56, color = C.ink, anchor = 'start', s = 0, e = INF, weight = 900, italic = false, children,
}) => (
  <G s={s} e={e}>
    <text x={x} y={y} fontSize={size} fontWeight={weight} fontStyle={italic ? 'italic' : 'normal'} fill={color} textAnchor={anchor} dominantBaseline="middle" {...HALO}>{children}</text>
  </G>
);
/** Point label: the name now, the coordinates when `cs` arrives. Anchored at the start so hidden text never shifts it. */
const Lab: React.FC<{ x: number; y: number; name: string; coord?: string; cs?: number; color?: string; size?: number; s?: number; e?: number; anchor?: 'start' | 'end' }> = ({
  x, y, name, coord = '', cs = INF, color = C.ink, size = 56, s = 0, e = INF, anchor = 'start',
}) => {
  const f = useCurrentFrame();
  const c = ease(f, cs, 8);
  return (
    <G s={s} e={e}>
      <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="middle" {...HALO}>
        <tspan fontStyle="italic">{name}</tspan>
        <tspan fillOpacity={c} strokeOpacity={c} fontWeight={800}>{coord}</tspan>
      </text>
    </G>
  );
};

const Path: React.FC<{ pts: Pt[]; prog?: number; color: string; w?: number; dash?: string; op?: number }> = ({ pts, prog = 1, color, w = 8, dash, op = 1 }) => {
  if (prog <= 0 || op <= 0) return null;
  const c = cut(pts, prog);
  return <polyline points={c.pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap={dash ? 'butt' : 'round'} strokeLinejoin="round" opacity={op} />;
};
const Head: React.FC<{ a: Pt; b: Pt; color: string; size?: number; op?: number }> = ({ a, b, color, size = 24, op = 1 }) => {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (s: number) => [b[0] - size * Math.cos(ang + s), b[1] - size * Math.sin(ang + s)].join(',');
  return <polygon points={`${b.join(',')} ${h(0.45)} ${h(-0.45)}`} fill={color} opacity={op} />;
};
/** Square right-angle mark at corner c, along px directions d1 and d2. */
const RA: React.FC<{ c: Pt; d1: Pt; d2: Pt; size?: number; s?: number }> = ({ c, d1, d2, size = 20, s = 0 }) => (
  <G s={s}>
    <polyline points={`${c[0] + d1[0] * size},${c[1] + d1[1] * size} ${c[0] + (d1[0] + d2[0]) * size},${c[1] + (d1[1] + d2[1]) * size} ${c[0] + d2[0] * size},${c[1] + d2[1] * size}`} fill="none" stroke={VIO} strokeWidth={4} />
  </G>
);
/** "Same length" tick(s) across the middle of segment a-b. */
const Tick: React.FC<{ a: Pt; b: Pt; n?: number; color?: string; s?: number }> = ({ a, b, n = 1, color = C.ink, s = 0 }) => {
  const m = lerpP(a, b, 0.5);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
  const dx = Math.cos(ang) * 16, dy = Math.sin(ang) * 16;
  const tx = Math.cos(ang - Math.PI / 2) * 8, ty = Math.sin(ang - Math.PI / 2) * 8;
  return (
    <G s={s}>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 2;
        return <line key={i} x1={m[0] - dx + tx * o} y1={m[1] - dy + ty * o} x2={m[0] + dx + tx * o} y2={m[1] + dy + ty * o} stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </G>
  );
};
const Ring: React.FC<{ p: Pt; s: number; color?: string }> = ({ p, s, color = AMB }) => {
  const f = useCurrentFrame();
  const q = (f - s) / 22;
  if (q < 0 || q > 1) return null;
  return <circle cx={p[0]} cy={p[1]} r={16 + 44 * q} fill="none" stroke={color} strokeWidth={8} opacity={1 - q} />;
};

const Bee: React.FC<{ p: Pt }> = ({ p }) => (
  <g transform={`translate(${p[0]} ${p[1]})`}>
    <ellipse cx={-4} cy={-22} rx={13} ry={9} fill="#cfe3ff" stroke={AXG} strokeWidth={2} transform="rotate(-25 -4 -22)" />
    <ellipse cx={-26} cy={-6} rx={8} ry={6} fill="#cfe3ff" opacity={0.9} />
    <ellipse rx={26} ry={18} fill="#f6c21c" stroke="#333" strokeWidth={3} />
    <path d="M-7 -16 L-7 16 M7 -17 L7 17" stroke="#333" strokeWidth={6} />
    <circle cx={25} cy={-2} r={10} fill="#333" />
    <circle cx={29} cy={-5} r={2.5} fill="#fff" />
  </g>
);
const Bird: React.FC<{ p: Pt }> = ({ p }) => (
  <g transform={`translate(${p[0]} ${p[1]}) scale(-1 1)`}>
    <ellipse cx={-4} cy={-20} rx={22} ry={9} fill="#7b61ff" opacity={0.75} transform="rotate(-30 -4 -20)" />
    <ellipse rx={28} ry={15} fill="#17b6a5" stroke="#333" strokeWidth={3} />
    <circle cx={26} cy={-4} r={11} fill="#17b6a5" stroke="#333" strokeWidth={3} />
    <path d="M36 -5 L62 -9" stroke="#333" strokeWidth={4} strokeLinecap="round" />
    <path d="M-28 4 L-48 14 L-44 -2 Z" fill="#17b6a5" stroke="#333" strokeWidth={3} strokeLinejoin="round" />
    <circle cx={29} cy={-6} r={2.5} fill="#fff" />
  </g>
);

// ---------- html building blocks ----------
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
void gc;
const W = (t: string) => <span>{t}</span>;

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 2, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', marginLeft: i > 0 && typeof parts[i - 1][0] === 'string' && (parts[i - 1][0] as string).trimEnd().endsWith('=') ? 12 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={i > 0 ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
/** "?" that turns into the answer at `a`. */
const QtoAns: React.FC<{ a: number; ans: string; size?: number }> = ({ a, ans, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block', minWidth: size * 1.25 }}>
      <span style={{ opacity: 1 - ease(f, a, 4) }}><Tex tex="?" size={size} /></span>
      <span style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, a, 6), transform: `scale(${0.8 + 0.2 * Math.min(1.3, pop(f, a))})`, transformOrigin: '0 50%' }}><Tex tex={ans} size={size} color={OK} /></span>
    </span>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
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
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontStyle: 'italic' }}>{children}</span>;

// ---------- question card + choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; bird?: boolean; mA?: number; mY?: number; mX?: number; mB?: number }> = ({ x = 1010, y = 130, w, sz, bird = false, mA = INF, mY = INF, mX = INF, mB = INF }) => {
  const f = useCurrentFrame();
  const mkm = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {bird ? 'A hummingbird' : 'A bee'} flies in straight lines from {mkm(mA, <><I>A</I>({bird ? '2, 7' : '4, 7'})</>)} to a point on the {mkm(mY, <span style={{ whiteSpace: 'nowrap' }}><I>y</I>-axis</span>)}, then to a point on the {mkm(mX, <span style={{ whiteSpace: 'nowrap' }}><I>x</I>-axis</span>)}, and then to {mkm(mB, <><I>B</I>({bird ? '3, 5' : '5, 5'})</>)}. What is the shortest total distance it can fly?
    </div>
  );
};
const CHOICES = ['12', '13', '15', '16', '21'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the shared close-view figure ----------
/** Points A, B (+ coordinates) and the dashed guess on a given view. */
const Fig: React.FC<{ v: View; bird?: boolean; guess?: number; cA?: number; cB?: number; size?: number; yG?: number; xG?: number; bee?: boolean; nodots?: boolean; children?: React.ReactNode }> = ({
  v, bird = false, guess = 0.55, cA = INF, cB = INF, size = 56, yG = 0, xG = 0, bee = true, nodots = false, children,
}) => {
  const g = mk(v);
  const A = bird ? g(2, 7) : g(4, 7);
  const B = bird ? g(3, 5) : g(5, 5);
  const ca = bird ? '(2, 7)' : '(4, 7)';
  const cb = bird ? '(3, 5)' : '(5, 5)';
  return (
    <Svg>
      <Plane v={v} yG={yG} xG={xG} gc={AMB} />
      {guess > 0 && !bird && <Path pts={GUESS.map((p) => g(p[0], p[1]))} color={MET} w={6} dash="16 12" op={guess} />}
      {!nodots && <Dot p={A} color={GRN} r={v.u > 60 ? 14 : 11} />}
      {!nodots && <Dot p={B} color={GRN} r={v.u > 60 ? 14 : 11} />}
      <Lab x={A[0] + 22} y={A[1] - 34} name={bird ? '' : 'A'} coord={ca} cs={cA} size={size} />
      <Lab x={B[0] + 22} y={B[1] - 34} name={bird ? '' : 'B'} coord={cb} cs={cB} size={size} />
      {bee && (bird ? <Bird p={[A[0] - 40, A[1] - 34]} /> : <Bee p={[A[0] - 40, A[1] - 32]} />)}
      {children}
    </Svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = CLOSE;
  const g = mk(v);
  const pts = GUESS.map((p) => g(p[0], p[1]));
  const t0 = wd(scene, 0, 'tag'), t1 = wd(scene, 0, 'lands') + 8;
  const prog = interpolate(f, [t0, t1], [0, 1], clamp);
  const c = cut(pts, prog);
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const tot = lens[0] + lens[1] + lens[2];
  const tf1 = t0 + (lens[0] / tot) * (t1 - t0), tf2 = t0 + ((lens[0] + lens[1]) / tot) * (t1 - t0);
  const A = pts[0], B = pts[3];
  return (
    <>
      <Svg>
        <Plane v={v} />
        <Path pts={pts} prog={prog} color={MET} w={6} dash="16 12" />
        <Ring p={pts[1]} s={tf1} />
        <Ring p={pts[2]} s={tf2} />
        <Dot p={A} />
        <Dot p={B} />
        <Lab x={A[0] + 22} y={A[1] - 34} name="A" />
        <Lab x={B[0] + 22} y={B[1] - 34} name="B" />
        <Bee p={[c.tip[0] - 40 * (1 - ease(f, t0 - 6, 10)), c.tip[1] - 32 * (1 - ease(f, t0 - 6, 10))]} />
      </Svg>
      <Chip x={1090} y={300} start={wd(scene, 0, 'shortest')} color={VIO} size={64}>Shortest flight?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [wd(scene, 3, 'twelve'), wd(scene, 3, 'thirteen'), wd(scene, 3, 'fifteen'), wd(scene, 3, 'sixteen'), wd(scene, 3, 'twenty-one')];
  return (
    <>
      <Fig v={CLOSE} cA={wd(scene, 1, 'four')} cB={wd(scene, 2, 'five')} yG={pulse(f, wd(scene, 2, 'y-axis'))} xG={pulse(f, wd(scene, 2, 'x-axis'))} />
      <QCard w={870} sz={48} mA={wd(scene, 1, 'four')} mY={wd(scene, 2, 'y-axis')} mX={wd(scene, 2, 'x-axis')} mB={wd(scene, 2, 'five')} />
      <ChoiceRow x={1010} y={530} size={54} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const LEG = [BLU, AMB, GRN];
const NumDot: React.FC<{ n: number; size?: number }> = ({ n, size = 64 }) => (
  <span style={{ display: 'inline-flex', width: size, height: size, borderRadius: '50%', background: LEG[n - 1], color: '#fff', fontSize: 48, fontWeight: 900, alignItems: 'center', justifyContent: 'center', verticalAlign: 'middle', margin: '0 4px' }}>{n}</span>
);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = CLOSE;
  const g = mk(v);
  const k0 = wd(scene, 1, 'pick');
  const fr = [k0, k0 + 30, k0 + 55, k0 + 85, k0 + 110, k0 + 140];
  const py = keys(f, fr, [8, 5, 5, 2, 2, 3]);
  const qx = keys(f, fr, [7, 4, 4, 6, 6, 3]);
  const A = g(4, 7), P = g(0, py), Q = g(qx, 0), B = g(5, 5);
  const legsOn = at(scene, 0) + 6;
  const k = ease(f, legsOn, 12);
  const mid = (a: Pt, b: Pt): Pt => lerpP(a, b, 0.5);
  const badge = (n: number, p: Pt, s: number) => (
    <G key={n} s={s}>
      <circle cx={p[0]} cy={p[1]} r={34} fill={LEG[n - 1]} stroke="#fff" strokeWidth={4} />
      <text x={p[0]} y={p[1] + 2} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">{n}</text>
    </G>
  );
  return (
    <>
      <Svg>
        <Plane v={v} />
        <Path pts={GUESS.map((p) => g(p[0], p[1]))} color={MET} w={6} dash="16 12" op={1 - k} />
        <Path pts={[A, P]} color={LEG[0]} w={9} op={k} />
        <Path pts={[P, Q]} color={LEG[1]} w={9} op={k} />
        <Path pts={[Q, B]} color={LEG[2]} w={9} op={k} />
        <Dot p={A} />
        <Dot p={B} />
        <Lab x={A[0] + 22} y={A[1] - 34} name="A" coord="(4, 7)" cs={0} />
        <Lab x={B[0] + 22} y={B[1] - 34} name="B" coord="(5, 5)" cs={0} />
        <Bee p={[A[0] - 40, A[1] - 32]} />
        {badge(1, mid(A, P), wd(scene, 0, 'y-axis'))}
        {badge(2, mid(P, Q), wd(scene, 0, 'x-axis'))}
        {badge(3, mid(Q, B), wd(scene, 0, 'b'))}
        <G s={k0}>
          <circle cx={P[0]} cy={P[1]} r={20} fill={AMB} stroke="#fff" strokeWidth={6} />
          <circle cx={Q[0]} cy={Q[1]} r={20} fill={AMB} stroke="#fff" strokeWidth={6} />
        </G>
      </Svg>
      <QCard w={870} sz={48} />
      <ChoiceRow x={1010} y={530} size={54} />
      <Chip x={1010} y={650} start={wd(scene, 0, 'three')} end={wd(scene, 1, 'goal')} color={VIO} size={52}>3 legs</Chip>
      <Win from={wd(scene, 1, 'goal')}>
        <div style={{ position: 'absolute', left: 1010, top: 640, width: 870, boxSizing: 'border-box', background: C.card, border: `5px solid ${GRN}`, borderRadius: 28, padding: '10px 36px', fontSize: 50, fontWeight: 800, lineHeight: 1.35 }}>
          Make <NumDot n={1} /> + <NumDot n={2} /> + <NumDot n={3} /> as small as possible
        </div>
      </Win>
    </>
  );
};

// ---------- pause cards (card + figure + countdown) ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig v={PAUSE} size={48} guess={0} />
    <QCard x={60} y={130} w={1300} sz={48} />
    <ChoiceRow x={60} y={470} size={52} />
    <Chip x={60} y={640} start={4} color={VIO} size={56}>Shortest flight?</Chip>
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: two mirrors ----------
const A0: [number, number] = [4, 7];
const B0: [number, number] = [5, 5];
const SolMirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, 0, 45);
  const v = lv(CLOSE, WIDE, z);
  const g = mk(v);
  const A = g(...A0), B = g(...B0);
  const Ap = g(-4, 7), Bp = g(5, -5);
  const L = (i: number) => at(scene, i);
  const vOn = ease(f, wd(scene, 0, 'turn'), 20);
  const sh = vOn * (0.55 + 0.45 * Math.sin(f / 6));
  // P slides along the y-axis
  const a3 = at(scene, 2, 0.5), a4 = at(scene, 2, 0.68), a5 = at(scene, 2, 0.86);
  const py = f < wd(scene, 2, 'p') ? 3 : keys(f, [a3, a3 + 16, a4, a4 + 16, a5, a5 + 14], [3, 5, 5, 1, 1, 3]);
  const P = g(0, py);
  const Q = g(3, 0);
  const dim = 1 - 0.65 * ease(f, L(4), 12);
  const segS = wd(scene, 2, 'just');
  const p3 = ease(f, segS, 16);
  const q6 = ease(f, wd(scene, 5, 'leg'), 16);
  const aS = wd(scene, 1, 'flip'), aE = wd(scene, 1, 'prime');
  const bS = wd(scene, 4, 'flip'), bE = wd(scene, 4, 'prime');
  return (
    <>
      <Svg>
        <Plane v={v} yV={vOn} xV={vOn} yG={sh} xG={sh} hi={v.u<=48.5} />
        <Path pts={GUESS.map((p) => g(p[0], p[1]))} color={MET} w={6} dash="16 12" op={0.55 * (1 - ease(f, 0, 20))} />
        {/* A flips across the y-axis */}
        <Path pts={[A, Ap]} prog={ease(f, aS, aE - aS)} color={VIO} w={6} dash="14 10" />
        <RA c={g(0, 7)} d1={[1, 0]} d2={[0, 1]} s={aE} />
        <Dot p={Ap} color={VIO} hollow s={aE} />
        {/* P and its twin segments */}
        <G s={wd(scene, 2, 'p')} o={dim}>
          <Dot p={P} color={AMB} r={12} />
        </G>
        <Path pts={[A, P]} prog={p3} color={GRN} w={7} op={dim} />
        <Path pts={[Ap, P]} prog={p3} color={VIO} w={7} op={dim} />
        <Tick a={A} b={P} s={wd(scene, 3, 'exactly')} color={GRN} />
        <Tick a={Ap} b={P} s={wd(scene, 3, 'exactly')} color={VIO} />
        {/* B flips across the x-axis */}
        <Path pts={[B, Bp]} prog={ease(f, bS, bE - bS)} color={VIO} w={6} dash="14 10" />
        <RA c={g(5, 0)} d1={[0, -1]} d2={[-1, 0]} s={bE} />
        <Dot p={Bp} color={VIO} hollow s={bE} />
        {/* Q and its twin segments */}
        <G s={wd(scene, 5, 'q')}>
          <Dot p={Q} color={AMB} r={12} />
        </G>
        <Path pts={[Q, B]} prog={q6} color={GRN} w={7} />
        <Path pts={[Q, Bp]} prog={q6} color={VIO} w={7} />
        <Tick a={Q} b={B} s={wd(scene, 5, 'exactly')} color={GRN} />
        <Tick a={Q} b={Bp} s={wd(scene, 5, 'exactly')} color={VIO} />
        <Dot p={A} color={GRN} />
        <Dot p={B} color={GRN} />
        <Lab x={A[0] + 22} y={A[1] - 6} name="A" />
        <Lab x={B[0] + 22} y={B[1] + 4} name="B" />
        <Lab x={Ap[0] - 22} y={Ap[1] + 34} name="A′" coord="(−4, 7)" cs={wd(scene, 1, 'negative')} s={aE} anchor="end" color={VIO} size={52} />
        <Lab x={Bp[0] - 22} y={Bp[1] + 4} name="B′" coord="(5, −5)" cs={wd(scene, 4, 'five')} s={bE} anchor="end" color={VIO} size={52} />
        <Txt x={P[0] + 26} y={P[1] + 40} s={wd(scene, 2, 'p')} e={INF} color={AMB} italic>P</Txt>
        <Txt x={Q[0] - 34} y={Q[1] + 44} s={wd(scene, 5, 'q')} color={AMB} italic anchor="middle">Q</Txt>
      </Svg>
      <Chip x={940} y={150} start={wd(scene, 0, 'mirror')} color={VIO} size={56}>each axis = a mirror</Chip>
      <Eq x={960} y={290} start={wd(scene, 3, 'exactly')} tex={T`AP = A'P`} size={68} />
      <Eq x={960} y={450} start={wd(scene, 5, 'exactly')} tex={T`QB = QB'`} size={68} />
    </>
  );
};

// ---------- solution 1: straight ----------
const SolStraight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = WIDE;
  const g = mk(v);
  const A = g(...A0), B = g(...B0), Ap = g(-4, 7), Bp = g(5, -5);
  const t = ease(f, at(scene, 1) + 10, 70);
  const P = lerpP(g(0, 3), g(...PS), t), Q = lerpP(g(3, 0), g(...QS), t);
  const gS = wd(scene, 0, 'bent'), pS = wd(scene, 0, 'path');
  const fadeG = 1 - 0.8 * ease(f, at(scene, 1), 10);
  const straightG = ease(f, wd(scene, 2, 'draw'), 50);
  const L4 = at(scene, 3);
  const real = ease(f, L4, 40);
  return (
    <>
      <Svg>
        <Plane v={v} yV={1} xV={1} hi />
        <Path pts={[Ap, P, Q, Bp]} prog={ease(f, pS, 30)} color={VIO} w={11} op={1 - 0.55 * ease(f, L4, 10)} />
        <Path pts={[Ap, Bp]} prog={straightG} color={OK} w={8} op={1 - 0.5 * ease(f, L4, 10)} />
        <Path pts={[A, P, Q, B]} prog={ease(f, gS, 30)} color={GRN} w={7} op={fadeG * (1 - ease(f, L4, 6))} />
        <Path pts={[A, g(...PS), g(...QS), B]} prog={real} color={GRN} w={10} />
        <Dot p={Ap} color={VIO} hollow />
        <Dot p={Bp} color={VIO} hollow />
        <Dot p={A} color={GRN} />
        <Dot p={B} color={GRN} />
        <G s={gS}>
          <Dot p={P} color={AMB} r={12} />
          <Dot p={Q} color={AMB} r={12} />
        </G>
        <Ring p={g(...PS)} s={wd(scene, 2, 'y-axis')} color={OK} />
        <Ring p={g(...QS)} s={wd(scene, 2, 'x-axis')} color={OK} />
        <Lab x={A[0] + 22} y={A[1] - 6} name="A" />
        <Lab x={B[0] + 22} y={B[1] + 4} name="B" />
        <Lab x={Ap[0] + 20} y={Ap[1] + 44} name="A′" color={VIO} />
        <Lab x={Bp[0] + 22} y={Bp[1] + 8} name="B′" color={VIO} />
        <Txt x={P[0] - 46} y={P[1] + 34} s={gS} color={AMB} italic anchor="middle">P</Txt>
        <Txt x={Q[0] + 40} y={Q[1] - 40} s={gS} color={AMB} italic anchor="middle">Q</Txt>
      </Svg>
      <Eq x={940} y={170} start={wd(scene, 0, 'exactly')} end={at(scene, 1) + 4} tex={T`AP + PQ + QB`} size={62} />
      <Eq x={940} y={265} start={wd(scene, 0, 'exactly')} end={at(scene, 1) + 4} tex={T`= A'P + PQ + QB'`} size={62} />
      <Chip x={940} y={290} start={wd(scene, 1, 'straight')} color={VIO} soft size={56}>straight = shortest</Chip>
      <Chip x={940} y={600} start={L4} color={OK} size={56}>the bee's real path</Chip>
    </>
  );
};

// ---------- solution 1: length ----------
const SolLength: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = WIDE;
  const g = mk(v);
  const A = g(...A0), B = g(...B0), Ap = g(-4, 7), Bp = g(5, -5);
  const C0 = g(-4, -5);
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const ans = wd(scene, 3, 'fifteen', 0, 4);
  const end = lineEnd(scene, 3);
  const hOn = wd(scene, 0, 'across'), vOn = wd(scene, 0, 'down');
  const x0 = g(0, 0)[0], y0 = g(0, 0)[1];
  const tk = (p: Pt, horiz: boolean, s: number) => <G s={s}><line x1={p[0] - (horiz ? 0 : 10)} y1={p[1] - (horiz ? 10 : 0)} x2={p[0] + (horiz ? 0 : 10)} y2={p[1] + (horiz ? 10 : 0)} stroke={AXG} strokeWidth={5} /></G>;
  return (
    <>
      <Svg>
        <Plane v={v} yV={1} xV={1} hi />
        <Path pts={[Ap, Bp]} color={OK} w={8} />
        <Path pts={[Ap, C0]} prog={ease(f, vOn, 24)} color={RED} w={8} op={0.9} />
        <Path pts={[C0, Bp]} prog={ease(f, hOn, 24)} color={BLU} w={8} op={0.9} />
        <RA c={C0} d1={[1, 0]} d2={[0, -1]} s={hOn + 24} />
        {tk([g(-4, 0)[0], y0], false, wd(scene, 0, 'four'))}
        {tk([g(5, 0)[0], y0], false, wd(scene, 0, 'five'))}
        {tk([x0, g(0, 7)[1]], true, wd(scene, 0, 'seven'))}
        {tk([x0, g(0, -5)[1]], true, wd(scene, 0, 'five', 1))}
        <Txt x={g(-4, 0)[0] + 14} y={y0 + 46} s={wd(scene, 0, 'four')} size={52}>−4</Txt>
        <Txt x={g(5, 0)[0]} y={y0 + 46} s={wd(scene, 0, 'five')} anchor="middle" size={52}>5</Txt>
        <Txt x={x0 - 18} y={g(0, 7)[1] + 6} s={wd(scene, 0, 'seven')} anchor="end" size={52}>7</Txt>
        <Txt x={x0 - 18} y={g(0, -5)[1] - 30} s={wd(scene, 0, 'five', 1)} anchor="end" size={52}>−5</Txt>
        <Txt x={g(2, 0)[0]} y={C0[1] + 48} s={wd(scene, 0, 'nine')} anchor="middle" color={BLU} size={60}>9</Txt>
        <Txt x={C0[0] - 20} y={(Ap[1] + C0[1]) / 2} s={wd(scene, 0, 'twelve')} anchor="end" color={RED} size={60}>12</Txt>
        <G s={ans}>
          <text x={(Ap[0] + Bp[0]) / 2 + 40} y={(Ap[1] + Bp[1]) / 2 - 40} fontSize={72 * Math.min(1.2, pop(f, ans))} fontWeight={900} fill={OK} {...HALO} dominantBaseline="middle">15</text>
        </G>
        <Dot p={Ap} color={VIO} hollow />
        <Dot p={Bp} color={VIO} hollow />
        <Dot p={A} color={GRN} />
        <Dot p={B} color={GRN} />
        <Lab x={A[0] + 22} y={A[1] - 6} name="A" />
        <Lab x={B[0] + 22} y={B[1] + 4} name="B" />
        <Lab x={Ap[0] + 20} y={Ap[1] + 44} name="A′" color={VIO} />
        <Lab x={Bp[0] + 22} y={Bp[1] + 8} name="B′" color={VIO} />
      </Svg>
      <EqSplit x={940} y={160} end={INF} parts={[[T`9^2`, wd(scene, 1, 'nine')], [T`+ 12^2 =`, wd(scene, 1, 'twelve')], [T`81`, wd(scene, 1, 'eighty-one')], [T`+ 144`, wd(scene, 1, 'hundred')]]} />
      <EqSplit x={940} y={255} parts={[[T`81 + 144 =`, wd(scene, 1, 'which')], [T`225`, wd(scene, 1, 'two')]]} />
      <EqSplit x={940} y={350} parts={[[T`\sqrt{225} =`, wd(scene, 2, 'square')], [<QtoAns key="q" a={ans} ans="15" />, wd(scene, 2, 'is')]]} />
      <ChoiceRow x={930} y={720} size={54} start={L3} greenAt={ans} />
      <Win from={wd(scene, 4, 'nine')}>
        <Chip x={940} y={470} start={wd(scene, 4, 'nine')} color={BLU} soft size={56}>9</Chip>
        <Chip x={1050} y={470} start={wd(scene, 4, 'twelve')} color={RED} soft size={56}>12</Chip>
        <Chip x={1180} y={470} start={wd(scene, 4, 'fifteen')} color={OK} soft size={56}>15</Chip>
        <Chip x={1380} y={470} start={wd(scene, 4, 'three times')} color={VIO} size={56}>×3</Chip>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <Path pts={[[1640, 440], [1640, 600], [1760, 600], [1640, 440]]} prog={ease(f, wd(scene, 4, 'three', 1), 24)} color={VIO} w={7} />
          <Txt x={1620} y={520} s={wd(scene, 4, 'four')} anchor="end" size={52}>4</Txt>
          <Txt x={1700} y={650} s={wd(scene, 4, 'three')} anchor="middle" size={52}>3</Txt>
          <Txt x={1760} y={500} s={wd(scene, 4, 'five')} size={52}>5</Txt>
        </svg>
      </Win>
      <Confetti x={1200} y={760} start={ans} seed={15} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L4}{L5}</div>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = WIDE;
  const g = mk(v);
  const A = g(...A0), B = g(...B0), Ap = g(-4, 7), App = g(-4, -7);
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const u1 = ease(f, wd(scene, 2, 'each'), 45);
  const u2 = ease(f, wd(scene, 2, 'and'), 45);
  const ax = 4 * Math.cos(Math.PI * u1);
  const ay = 7 * Math.cos(Math.PI * u2);
  const Pm = g(0, PS[1] * Math.cos(Math.PI * u2));
  const Am = g(ax, ay);
  const Qs = g(...QS);
  const ghost = 1 - 0.7 * ease(f, L3, 10);
  return (
    <>
      <Svg>
        <Plane v={v} yV={1} xV={1} hi />
        <Path pts={[A, Ap]} prog={ease(f, wd(scene, 1, 'first'), 30)} color={VIO} w={6} dash="14 10" op={ghost} />
        <Path pts={[Ap, App]} prog={ease(f, wd(scene, 1, 'then'), 34)} color={VIO} w={6} dash="14 10" op={ghost} />
        <RA c={g(0, 7)} d1={[1, 0]} d2={[0, 1]} s={wd(scene, 1, 'negative')} />
        <RA c={g(-4, 0)} d1={[0, -1]} d2={[1, 0]} s={wd(scene, 1, 'negative', 1)} />
        <Path pts={[Am, Pm, Qs, B]} prog={ease(f, L3, 12)} color={OK} w={9} op={1} />
        <G s={wd(scene, 3, 'across')}>
          <Path pts={[g(-4, -7), g(5, -7), g(5, 5)]} color={BLU} w={7} dash="14 10" />
        </G>
        <Dot p={Ap} color={VIO} hollow s={wd(scene, 1, 'first')} />
        <Dot p={App} color={VIO} hollow s={wd(scene, 1, 'then')} />
        <Dot p={A} color={GRN} />
        <Dot p={B} color={GRN} />
        <Lab x={A[0] + 22} y={A[1] - 6} name="A" />
        <Lab x={B[0] + 22} y={B[1] + 4} name="B" />
        <Lab x={Ap[0] - 22} y={Ap[1] + 34} name="" coord="(−4, 7)" cs={wd(scene, 1, 'negative')} anchor="end" color={VIO} size={52} />
        <Lab x={App[0] - 22} y={App[1]} anchor="end" name="A″" coord="(−4, −7)" cs={wd(scene, 1, 'negative', 1)} s={wd(scene, 1, 'then')} color={VIO} size={50} />
        <Txt x={g(5, -1)[0] + 30} y={(g(5, -7)[1] + B[1]) / 2} s={wd(scene, 3, 'twelve')} color={BLU} size={60}>12</Txt>
        <Txt x={(App[0] + g(5, -7)[0]) / 2} y={App[1] - 36} s={wd(scene, 3, 'nine')} anchor="middle" color={BLU} size={60}>9</Txt>
        <G s={wd(scene, 3, 'fifteen')}>
          <text x={(App[0] + B[0]) / 2 + 20} y={(App[1] + B[1]) / 2 + 50} fontSize={72} fontWeight={900} fill={OK} {...HALO} dominantBaseline="middle">15</text>
        </G>
      </Svg>
      <Chip x={940} y={150} start={4} color={VIO} size={56}>Flip <I>A</I> twice, keep <I>B</I></Chip>
      <Win from={L5}>
        <Chip x={940} y={380} start={L5} color={GRN} size={56}>When to use it</Chip>
        <Label x={940} y={490} start={wd(scene, 4, 'bounces', 0, -6)} size={56} w={900}>A path bounces off several walls?</Label>
        <Label x={940} y={640} start={wd(scene, 4, 'flip', 0, -6)} size={56} w={900} color={VIO} weight={900}>Flip once per wall.</Label>
      </Win>
      <div style={{ display: 'none' }}>{L4}</div>
    </>
  );
};

// ---------- traps ----------
const HDR: { t: string; x: number; w: number; c: string }[] = [
  { t: '15', x: 940, w: 120, c: OK },
  { t: '12', x: 1076, w: 120, c: RED },
  { t: '13', x: 1212, w: 120, c: RED },
  { t: '21', x: 1348, w: 120, c: RED },
  { t: '16', x: 1484, w: 120, c: RED },
  { t: 'corner', x: 1620, w: 240, c: RED },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = WIDE;
  const g = mk(v);
  const A = g(...A0), B = g(...B0), Ap = g(-4, 7), Bp = g(5, -5);
  const Pa = g(...PS), Qa = g(...QS);
  const Ls = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const active = (k: number) => {
    const ranges: [number, number][] = [[0, Ls[1]], [Ls[1], Ls[2]], [Ls[2], Ls[4]], [Ls[4], Ls[6]], [Ls[6], Ls[7]], [Ls[7], INF]];
    return f >= ranges[k][0] && f < ranges[k][1] ? 1 : 0.35;
  };
  const strikes: (number | null)[] = [null, wd(scene, 1, 'forgetting'), wd(scene, 3, 'lost'), wd(scene, 5, 'straight'), wd(scene, 6, 'so'), wd(scene, 7, 'longer')];
  const win = (a: number, b: number) => ({ s: a, e: b });
  const C13 = g(0, 7), Z = g(0, 0);
  const slide = ease(f, wd(scene, 2, 'slid'), 24);
  const stair: Pt[] = [A, g(0, 7), g(0, 0), g(5, 0), B];
  const sp = (w: string, i: number, n: number) => ease(f, wd(scene, i, w), 22 + n);
  return (
    <>
      <Svg>
        <Plane v={v} yV={1} xV={1} hi />
        {/* base points */}
        <Dot p={A} color={GRN} />
        <Dot p={B} color={GRN} />
        <Lab x={A[0] + 22} y={A[1] - 6} name="A" />
        <Lab x={B[0] + 22} y={B[1] + 4} name="B" />
        {/* 15 floor + 16 */}
        <G {...win(0, Ls[1])}>
          <Path pts={[Ap, Bp]} prog={ease(f, wd(scene, 0, 'first'), 30)} color={OK} w={8} />
          <Dot p={Ap} color={VIO} hollow />
          <Dot p={Bp} color={VIO} hollow />
          <Lab x={Ap[0] + 20} y={Ap[1] + 44} name="A′" color={VIO} />
          <Lab x={Bp[0] + 22} y={Bp[1] + 8} name="B′" color={VIO} />
          <Txt x={(Ap[0] + Bp[0]) / 2 + 40} y={(Ap[1] + Bp[1]) / 2 - 40} s={wd(scene, 0, 'fifteen')} color={OK} size={64}>15</Txt>
        </G>
        {/* 12 */}
        <G {...win(Ls[1], Ls[2])}>
          <Dot p={Ap} color={VIO} hollow />
          <Dot p={Bp} color={VIO} hollow />
          <Path pts={[Ap, Bp]} color={MET} w={5} dash="12 10" op={0.6} />
          <Path pts={[Ap, g(-4, -5)]} prog={ease(f, wd(scene, 1, 'drop'), 26)} color={RED} w={10} />
          <Path pts={[g(-4, -5), Bp]} prog={ease(f, wd(scene, 1, 'nine'), 22)} color={MET} w={8} dash="12 10" />
          <Txt x={g(-4, -5)[0] - 18} y={g(-4, 1)[1]} s={wd(scene, 1, 'twelve')} anchor="end" color={RED} size={60}>12</Txt>
          <Txt x={g(2, 0)[0]} y={g(0, -5)[1] + 50} s={wd(scene, 1, 'nine')} anchor="middle" color={MET} size={60}>9</Txt>
        </G>
        {/* 13 */}
        <G {...win(Ls[2], Ls[4])}>
          <Dot p={Bp} color={VIO} hollow />
          <Lab x={Bp[0] + 22} y={Bp[1] + 8} name="B′" color={VIO} />
          <Path pts={[A, C13]} prog={slide} color={RED} w={8} />
          <Head a={A} b={lerpP(A, C13, slide)} color={RED} op={slide > 0.05 ? 1 : 0} />
          <Dot p={C13} color={RED} s={wd(scene, 2, 'zero')} />
          <Lab x={C13[0] - 24} y={C13[1] + 50} name="" coord="(0, 7)" cs={wd(scene, 2, 'zero')} anchor="end" color={RED} />
          <Path pts={[C13, Bp]} prog={ease(f, wd(scene, 3, 'from'), 26)} color={RED} w={8} />
          <Path pts={[g(0, -5), Bp]} prog={ease(f, wd(scene, 3, 'five'), 16)} color={BLU} w={6} dash="10 8" />
          <Txt x={g(2, 0)[0]} y={g(0, -5)[1] + 48} s={wd(scene, 3, 'five')} anchor="middle" color={BLU} size={56}>5</Txt>
          <Path pts={[[C13[0] - 14, C13[1]], [C13[0] - 14, g(0, -5)[1]]]} prog={ease(f, wd(scene, 3, 'twelve'), 16)} color={BLU} w={6} dash="10 8" />
          <Txt x={g(0, 1)[0] - 20} y={g(0, 1)[1]} s={wd(scene, 3, 'twelve')} anchor="end" color={BLU} size={56}>12</Txt>
          <Ring p={lerpP(A, C13, 0.5)} s={wd(scene, 3, 'first')} color={AMB} />
          <Path pts={[A, C13]} prog={1} color={AMB} w={12} op={0} />
          <G s={wd(scene, 3, 'first')}>
            <line x1={A[0]} y1={A[1]} x2={C13[0]} y2={C13[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" />
          </G>
          <Txt x={(A[0] + C13[0]) / 2} y={A[1] + 46} s={wd(scene, 3, 'four')} anchor="middle" color={AMB} size={56}>4</Txt>
        </G>
        {/* 21 */}
        <G {...win(Ls[4], Ls[6])}>
          <Path pts={stair.slice(0, 2)} prog={sp('left', 5, 0)} color={RED} w={9} />
          <Path pts={stair.slice(1, 3)} prog={sp('down', 5, 0)} color={RED} w={9} />
          <Path pts={stair.slice(2, 4)} prog={sp('right', 5, 0)} color={RED} w={9} />
          <Path pts={stair.slice(3, 5)} prog={sp('up', 5, 0)} color={RED} w={9} />
          <Head a={stair[0]} b={lerpP(stair[0], stair[1], sp('left', 5, 0))} color={RED} op={sp('left', 5, 0) > 0.1 ? 1 : 0} />
          <Head a={stair[1]} b={lerpP(stair[1], stair[2], sp('down', 5, 0))} color={RED} op={sp('down', 5, 0) > 0.1 ? 1 : 0} />
          <Head a={stair[2]} b={lerpP(stair[2], stair[3], sp('right', 5, 0))} color={RED} op={sp('right', 5, 0) > 0.1 ? 1 : 0} />
          <Head a={stair[3]} b={lerpP(stair[3], stair[4], sp('up', 5, 0))} color={RED} op={sp('up', 5, 0) > 0.1 ? 1 : 0} />
        </G>
        {/* 16 */}
        <G {...win(Ls[6], Ls[7])}>
          <Path pts={[A, Pa, Qa, B]} prog={ease(f, wd(scene, 6, 'fifteen-unit'), 30)} color={OK} w={9} />
          <Txt x={g(1, 1)[0] + 40} y={g(1, 1)[1] + 30} s={wd(scene, 6, 'fifteen-unit')} color={OK} size={60}>15</Txt>
        </G>
        {/* corner */}
        <G {...win(Ls[7], INF)}>
          <Path pts={[A, Z, B]} prog={ease(f, wd(scene, 7, 'through'), 36)} color={RED} w={8} dash="16 10" />
          <Dot p={Z} color={RED} s={wd(scene, 7, 'corner')} />
        </G>
      </Svg>
      {/* header chips */}
      {HDR.map((h, k) => (
        <div key={h.t} style={{ position: 'absolute', left: h.x, top: 126, width: h.w, height: 76, boxSizing: 'border-box', background: '#fff', border: `5px solid ${h.c}`, borderRadius: 22, color: h.c, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: active(k), transform: `scale(${active(k) === 1 ? 1.06 : 1})` }}>
          {h.t}
        </div>
      ))}
      {HDR.map((h, k) => strikes[k] !== null && <Strike key={h.t} x={h.x - 6} y={126 + 34} w={h.w + 12} start={strikes[k] as number} />)}
      {/* 15 floor */}
      <Win from={0} to={Ls[1]}>
        <Card x={940} y={270} w={920} h={300} start={0} color={OK} />
        <Label x={990} y={310} start={wd(scene, 0, 'first')} size={56}>straight line <I>A′B′</I> = <span style={{ color: OK }}>15</span></Label>
        <Label x={990} y={430} start={wd(scene, 0, 'no flight')} size={56} color={OK}>no flight is shorter</Label>
      </Win>
      {/* 12 */}
      <Win from={Ls[1]} to={Ls[2]}>
        <Card x={940} y={270} w={920} h={420} start={Ls[1]} />
        <EqSplit x={990} y={320} parts={[[T`7`, wd(scene, 1, 'seven')], [T`- (-5)`, wd(scene, 1, 'negative')], [T`= 12`, wd(scene, 1, 'five', 0, 6)]]} />
        <Label x={990} y={470} start={wd(scene, 1, 'forgetting')} size={56} color={RED}>forgot the 9 across</Label>
      </Win>
      {/* 13 */}
      <Win from={Ls[2]} to={Ls[4]}>
        <Card x={940} y={270} w={920} h={480} start={Ls[2]} />
        <Label x={990} y={310} start={wd(scene, 2, 'slid')} size={56}>slid <I>A</I> instead of flipping</Label>
        <EqSplit x={990} y={420} parts={[[T`\sqrt{5^2 + 12^2}`, wd(scene, 3, 'five')], [T`= 13`, wd(scene, 3, 'thirteen')]]} />
        <Chip x={990} y={560} start={wd(scene, 3, 'lost')} color={AMB} size={56}>lost! the 4</Chip>
      </Win>
      {/* 21 */}
      <Win from={Ls[4]} to={Ls[6]}>
        <Card x={940} y={270} w={920} h={440} start={Ls[4]} />
        <EqSplit x={990} y={310} parts={[[T`4`, wd(scene, 4, 'four', 1)], [T`+ 7`, wd(scene, 4, 'seven')], [T`+ 5`, wd(scene, 4, 'five')], [T`+ 5`, wd(scene, 4, 'five', 1)], [T`= 21`, wd(scene, 4, 'five', 1, 14)]]} />
        <Chip x={990} y={470} start={wd(scene, 5, 'left')} color={RED} soft size={52}>← left</Chip>
        <Chip x={1230} y={470} start={wd(scene, 5, 'down')} color={RED} soft size={52}>↓ down</Chip>
        <Chip x={1490} y={470} start={wd(scene, 5, 'right')} color={RED} soft size={52}>→ right</Chip>
        <Chip x={990} y={580} start={wd(scene, 5, 'up')} color={RED} soft size={52}>↑ up</Chip>
        <Label x={1230} y={590} start={wd(scene, 5, 'straight')} size={52} color={RED}>not a straight flight</Label>
      </Win>
      {/* 16 */}
      <Win from={Ls[6]} to={Ls[7]}>
        <Card x={940} y={270} w={920} h={330} start={Ls[6]} />
        <EqSplit x={990} y={320} parts={[[T`16`, wd(scene, 6, 'sixteen')], [T`> 15`, wd(scene, 6, 'fifteen-unit')]]} />
        <Label x={990} y={450} start={wd(scene, 6, 'longer')} size={56}>longer than our flight</Label>
      </Win>
      {/* corner */}
      <Win from={Ls[7]} to={INF}>
        <Card x={940} y={270} w={920} h={420} start={Ls[7]} />
        <EqSplit x={990} y={320} parts={[[T`\sqrt{65}`, wd(scene, 7, 'sixty-five')], [T`+ \sqrt{50}`, wd(scene, 7, 'fifty')]]} />
        <Chip x={990} y={480} start={wd(scene, 7, 'just')} color={AMB} size={56}>just over 15</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig v={CLOSE} bird guess={0} cA={wd(scene, 0, 'two')} cB={wd(scene, 1, 'three')} yG={pulse(f, wd(scene, 1, 'y-axis'))} xG={pulse(f, wd(scene, 1, 'x-axis'))} />
      <QCard w={870} sz={48} bird mA={wd(scene, 0, 'two')} mY={wd(scene, 1, 'y-axis')} mX={wd(scene, 1, 'x-axis')} mB={wd(scene, 1, 'three')} />
      <Chip x={1010} y={600} start={wd(scene, 1, 'how')} color={GRN} size={64}>How short?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig v={PAUSE} bird guess={0} size={48} />
    <QCard x={60} y={130} w={1300} sz={48} bird />
    <Chip x={60} y={640} start={4} color={GRN} size={56}>Your turn!</Chip>
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = WIDE;
  const g = mk(v);
  const A = g(2, 7), B = g(3, 5), Ap = g(-2, 7), Bp = g(3, -5), C0 = g(-2, -5);
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const ans = wd(scene, 4, 'thirteen', 0, 4);
  return (
    <>
      <Svg>
        <Plane v={v} yV={1} xV={1} hi />
        <Path pts={[A, Ap]} prog={ease(f, wd(scene, 0, 'flip'), 30)} color={VIO} w={6} dash="14 10" />
        <RA c={g(0, 7)} d1={[1, 0]} d2={[0, 1]} s={wd(scene, 0, 'negative')} />
        <Path pts={[B, Bp]} prog={ease(f, wd(scene, 0, 'flip', 1), 30)} color={VIO} w={6} dash="14 10" />
        <RA c={g(3, 0)} d1={[0, -1]} d2={[-1, 0]} s={wd(scene, 0, 'three')} />
        <Path pts={[Ap, Bp]} prog={ease(f, at(scene, 1), 30)} color={OK} w={8} />
        <Path pts={[Ap, C0]} prog={ease(f, wd(scene, 1, 'down'), 24)} color={RED} w={8} op={0.9} />
        <Path pts={[C0, Bp]} prog={ease(f, wd(scene, 1, 'across'), 24)} color={BLU} w={8} op={0.9} />
        <Dot p={Ap} color={VIO} hollow s={wd(scene, 0, 'negative')} />
        <Dot p={Bp} color={VIO} hollow s={wd(scene, 0, 'three')} />
        <Dot p={A} color={GRN} />
        <Dot p={B} color={GRN} />
        <Lab x={A[0] + 22} y={A[1] + 34} name="" coord="(2, 7)" cs={0} size={52} />
        <Lab x={B[0] + 22} y={B[1] + 4} name="" coord="(3, 5)" cs={0} size={52} />
        <Lab x={Ap[0] - 22} y={Ap[1] + 34} anchor="end" name="" coord="(−2, 7)" cs={wd(scene, 0, 'negative')} color={VIO} size={52} />
        <Lab x={Bp[0] + 26} y={Bp[1] - 4} name="" coord="(3, −5)" cs={wd(scene, 0, 'three')} color={VIO} size={52} />
        <Txt x={g(1.8, 0)[0]} y={C0[1] + 48} s={wd(scene, 1, 'five')} anchor="middle" color={BLU} size={60}>5</Txt>
        <Txt x={C0[0] - 20} y={(Ap[1] + C0[1]) / 2} s={wd(scene, 1, 'twelve')} anchor="end" color={RED} size={60}>12</Txt>
      </Svg>
      <EqSplit x={940} y={170} parts={[[T`5^2`, wd(scene, 2, 'five')], [T`+ 12^2 =`, wd(scene, 2, 'twelve')], [T`25`, wd(scene, 2, 'twenty-five')], [T`+ 144`, wd(scene, 2, 'hundred')]]} />
      <EqSplit x={940} y={270} parts={[[T`25 + 144 =`, wd(scene, 2, 'which')], [T`169`, wd(scene, 2, 'sixty-nine') ]]} />
      <EqSplit x={940} y={380} parts={[[T`\sqrt{169} =`, wd(scene, 3, 'square')], [<QtoAns key="q" a={ans} ans="13" />, wd(scene, 3, 'is')]]} />
      <Confetti x={1500} y={600} start={ans} seed={13} />
      <Badge x={1500} y={600} value="13" start={ans} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L4}{L5}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const LX = 1500;
  const P1: Pt = [1330, 260], P2: Pt = [1330, 600], P2p: Pt = [1670, 600], T0: Pt = [1500, 330], Ts: Pt = [1500, 430];
  return (
    <>
      <Svg>
        <line x1={LX} y1={190} x2={LX} y2={720} stroke={VIO} strokeWidth={8} />
        <G s={wd(scene, 0, 'line')}>
          <Path pts={[P2, P2p]} color={VIO} w={6} dash="14 10" />
          <RA c={[LX, 600]} d1={[-1, 0]} d2={[0, -1]} />
        </G>
        <Dot p={P2} color={GRN} s={wd(scene, 0, 'path')} />
        <Dot p={P2p} color={VIO} hollow s={wd(scene, 0, 'flip')} />
        <G s={L2}>
          <Path pts={[P1, T0, P2]} color={MET} w={7} dash="14 10" />
          <Path pts={[P1, P2p]} prog={ease(f, wd(scene, 1, 'straight'), 24)} color={OK} w={10} />
          <Dot p={P1} color={GRN} />
          <Dot p={Ts} color={AMB} r={12} s={wd(scene, 1, 'straight', 1)} />
        </G>
      </Svg>
      <Win from={0} to={L2}>
        <Card x={80} y={230} w={1060} h={380} start={0} color={GRN} />
        <Label x={130} y={285} start={wd(scene, 0, 'path')} size={62} weight={900}>A path must touch a line?</Label>
        <Label x={130} y={410} start={wd(scene, 0, 'flip', 0, -4)} size={62} weight={900} color={VIO}>Flip one end across that line.</Label>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Card x={80} y={230} w={1060} h={380} start={L2} color={GRN} />
        <Label x={130} y={285} start={wd(scene, 1, 'bent')} size={62} weight={900}>Bent path → straight line,</Label>
        <Label x={130} y={410} start={wd(scene, 1, 'straight', 1)} size={62} weight={900} color={GRN}>and straight is shortest.</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy flying!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-mirror': SolMirror,
  'sol1-straight': SolStraight,
  'sol1-length': SolLength,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the close-view grid, a bee at A, both axes glowing, a grey "?" path. No answer.
export const Thumb: React.FC = () => {
  const v: View = { ox: 110, oy: 520, u: 56, x0: -1, x1: 9, y0: -0.5, y1: 8.4 };
  const g = mk(v);
  const A = g(4, 7), B = g(5, 5);
  const pts = GUESS.map((p) => g(p[0], p[1]));
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Far', <span key="u" style={{ color: VIO }}>to Fly?</span>]}>
      <svg width={660} height={580} viewBox="0 0 660 580">
        <g>
          <Plane v={v} yG={1} xG={1} yV={1} xV={1} />
          <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={MET} strokeWidth={8} strokeDasharray="18 12" strokeLinejoin="round" />
          <circle cx={A[0]} cy={A[1]} r={14} fill={GRN} />
          <circle cx={B[0]} cy={B[1]} r={14} fill={GRN} />
          <text x={A[0] + 20} y={A[1] - 30} fontSize={48} fontWeight={900} fill={C.ink} dominantBaseline="middle" {...HALO}><tspan fontStyle="italic">A</tspan>(4, 7)</text>
          <text x={B[0] + 20} y={B[1] + 4} fontSize={48} fontWeight={900} fill={C.ink} dominantBaseline="middle" {...HALO}><tspan fontStyle="italic">B</tspan>(5, 5)</text>
          <text x={g(3.6, 3)[0]} y={g(3.6, 3)[1]} fontSize={120} fontWeight={900} fill={AMB} textAnchor="middle" dominantBaseline="middle" {...HALO}>?</text>
          <Bee p={[A[0] - 40, A[1] - 32]} />
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void fadeUp;
void Eq;
void Label;
