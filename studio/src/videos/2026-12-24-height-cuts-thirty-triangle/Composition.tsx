import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-height-cuts-thirty-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f59e0b';
const RED = C.red;
const BLU = C.blue;
const INK = '#333333';
const MUT = C.muted;

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of one word in line i. */
const w1 = (s: Scene, i: number, tok: string, nth = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [t, fr] of ws) if (t === tok && seen++ === nth) return s.lines[i].from + fr;
  throw new Error(`word "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Scene-relative frame of a spoken phrase in line i (`skip` = word offset into the phrase). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
type Pt = [number, number];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

type Geo = { A: Pt; B: Pt; C: Pt; E: Pt; ax: number; by: number; w: number; deg: number };
/** Right angle at B, AB flat (length w), angle A drawn as `deg`; E = foot of the height from B on AC. */
const mkGeo = (ax: number, by: number, w: number, deg: number): Geo => {
  const t = (deg * Math.PI) / 180;
  const c = Math.cos(t), s = Math.sin(t);
  return { A: [ax, by], B: [ax + w, by], C: [ax + w, by - w * (s / c)], E: [ax + w * c * c, by - w * c * s], ax, by, w, deg };
};
const mix = (a: Geo, b: Geo, t: number) => mkGeo(a.ax + (b.ax - a.ax) * t, a.by + (b.by - a.by) * t, a.w + (b.w - a.w) * t, a.deg + (b.deg - a.deg) * t);
// Before a pause: angle A drawn 36, so EC against the 12 reads 5.1, not 3.5 (verify.py). After it: true 30.
const G_BIG = mkGeo(560, 750, 800, 36);
const G_Q = mkGeo(130, 740, 700, 36);
const G_PAUSE = mkGeo(190, 765, 460, 36);
const G_VAR_PAUSE = mkGeo(430, 815, 440, 36);
const G_TRUE = mkGeo(110, 740, 680, 30);
const G_TOOL = mkGeo(130, 480, 540, 30); // room for the mirror copy below

const pth = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
const unit = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
/** Unit normal of segment a→b pointing to the side where `ref` lies. */
const side = (a: Pt, b: Pt, ref: Pt): Pt => {
  const u = unit(a, b);
  const n: Pt = [-u[1], u[0]];
  return n[0] * (ref[0] - a[0]) + n[1] * (ref[1] - a[1]) >= 0 ? n : [-n[0], -n[1]];
};
/** Fades out AFTER `end`, so a highlight that ends where the next one starts overlaps it (no blink). */
const vis = (f: number, start: number, end = INF, d = 10) => (f < start ? 0 : ease(f, start, d) * (1 - ease(f, end, 9)));
const pls = (f: number, start: number, dur = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));

// ---------- SVG pieces (inside <Stage>) ----------
const Fill: React.FC<{ pts: Pt[]; fill?: string; op?: number; start: number; end?: number; stroke?: string; sw?: number; dash?: boolean; dx?: number; dy?: number; k?: number }> = ({
  pts, fill, op = 0.25, start, end = INF, stroke, sw = 6, dash = false, dx = 0, dy = 0, k = 1,
}) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end);
  if (v <= 0) return null;
  return (
    <g opacity={v * k} transform={`translate(${dx} ${dy})`}>
      {fill && <path d={pth(pts)} fill={fill} opacity={op} />}
      {stroke && <path d={pth(pts)} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash ? '14 11' : undefined} />}
    </g>
  );
};
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; start: number; end?: number; dash?: boolean; cap?: 'round' | 'butt' }> = ({ a, b, color, w = 9, start, end = INF, dash = false, cap = 'round' }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end);
  if (v <= 0) return null;
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap={cap} strokeDasharray={dash ? '14 11' : undefined} opacity={v} />;
};
/** A short tick across segment a→b at fraction t. */
const Tick: React.FC<{ a: Pt; b: Pt; t?: number; len?: number; color?: string; w?: number; start: number; end?: number; pulse?: number }> = ({ a, b, t = 0.5, len = 34, color = INK, w = 6, start, end = INF, pulse }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  const p = lerp(a, b, t);
  const u = unit(a, b);
  const n: Pt = [-u[1], u[0]];
  const k = pulse === undefined ? 1 : 1 + 0.6 * pls(f, pulse, 22);
  const L = (len / 2) * k;
  return <line x1={p[0] - n[0] * L} y1={p[1] - n[1] * L} x2={p[0] + n[0] * L} y2={p[1] + n[1] * L} stroke={pulse !== undefined && pls(f, pulse, 22) > 0.2 ? AMB : color} strokeWidth={w + (k - 1) * 6} strokeLinecap="round" opacity={v} />;
};
// ---------- HTML pieces ----------
const Lab: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; start?: number; end?: number; halo?: boolean; children: React.ReactNode }> = ({
  x, y, size = 48, color = INK, weight = 900, start = 0, end = INF, halo = true, children,
}) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.1, opacity: v, textShadow: halo ? '0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff' : undefined }}>{children}</div>
  );
};
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when it is said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color = INK, size = 52, children }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 10);
  if (v <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: v, transform: `translateY(${(1 - v) * 14}px)` }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const QMark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 150 }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  const k = pop(f, start) * (1 + 0.06 * Math.sin(f / 6));
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, opacity: v, transform: `scale(${k})`, boxShadow: '0 10px 28px rgba(123,97,255,0.35)' }}>?</div>
  );
};

/** Right-angle square at v, along the directions of p1 and p2. */
const Sq: React.FC<{ v: Pt; p1: Pt; p2: Pt; r?: number; color?: string; start: number; end?: number; pulse?: number }> = ({ v, p1, p2, r = 34, color = INK, start, end, pulse }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const p = pulse === undefined ? 0 : pls(f, pulse, 34);
  const a = unit(v, p1), b = unit(v, p2);
  return <path d={`M ${v[0] + a[0] * r} ${v[1] + a[1] * r} L ${v[0] + (a[0] + b[0]) * r} ${v[1] + (a[1] + b[1]) * r} L ${v[0] + b[0] * r} ${v[1] + b[1] * r}`} fill="none" stroke={p > 0.05 ? RED : color} strokeWidth={6 + 6 * p} opacity={o} />;
};
/** Angle mark at v between p1 and p2, with its size on the bisector `d` px away. */
const Ang: React.FC<{ v: Pt; p1: Pt; p2: Pt; r?: number; d?: number; text: string; start?: number; end?: number; pulse?: number }> = ({ v, p1, p2, r = 80, d = 175, text, start = -20, end = INF, pulse }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 8);
  if (o <= 0) return null;
  const a = unit(v, p1), b = unit(v, p2);
  const l = Math.hypot(a[0] + b[0], a[1] + b[1]);
  const m: Pt = [(a[0] + b[0]) / l, (a[1] + b[1]) / l];
  const p = pulse === undefined ? 0 : pls(f, pulse, 34);
  const sweep = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0;
  const col = p > 0.05 ? RED : INK;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Stage>
        <path d={`M ${v[0] + a[0] * r} ${v[1] + a[1] * r} A ${r} ${r} 0 0 ${sweep} ${v[0] + b[0] * r} ${v[1] + b[1] * r}`} fill="none" stroke={col} strokeWidth={6 + 5 * p} />
      </Stage>
      <div style={{ position: 'absolute', left: v[0] + m[0] * d, top: v[1] + m[1] * d, transform: `translate(-50%, -50%) scale(${1 + 0.2 * p})`, fontSize: 48, fontWeight: 900, lineHeight: 1, color: col, whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );
};
const A30: React.FC<{ g: Geo; start?: number; end?: number; pulse?: number }> = ({ g, ...r }) => <Ang v={g.A} p1={g.B} p2={g.C} text="30°" {...r} />;
const C60: React.FC<{ g: Geo; start?: number; end?: number; pulse?: number }> = ({ g, ...r }) => <Ang v={g.C} p1={g.B} p2={g.A} r={56} d={106} text="60°" {...r} />;
const B30: React.FC<{ g: Geo; start?: number; end?: number; pulse?: number }> = ({ g, ...r }) => <Ang v={g.B} p1={g.E} p2={g.C} r={110} d={205} text="30°" {...r} />;

/** Triangle ABC and the height BE (drawn from B towards E by `be`). Highlights go in as children, under the lines. */
const Base: React.FC<{ g: Geo; be?: number; glow?: [Pt, Pt, number, number?][]; children?: React.ReactNode }> = ({ g, be = 1, glow = [], children }) => {
  const f = useCurrentFrame();
  const e = lerp(g.B, g.E, be);
  return (
    <g>
      {children}
      {glow.map(([a, b, s, t], i) => (
        <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={GRN} strokeWidth={30} strokeLinecap="round" opacity={vis(f, s, t ?? INF, 8) * (0.4 + 0.12 * Math.sin(f / 5))} />
      ))}
      <path d={pth([g.A, g.B, g.C])} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {be > 0 && <line x1={g.B[0]} y1={g.B[1]} x2={e[0]} y2={e[1]} stroke={INK} strokeWidth={6} strokeLinecap="round" />}
    </g>
  );
};
const LOFF: Record<string, Pt> = { A: [0, 44], B: [10, 44], C: [30, -30], E: [-26, -38] };
/** Corner letters; `hot[name]` = frame a pulse starts. */
const Labels: React.FC<{ g: Geo; names?: string[]; hot?: Record<string, number>; start?: number; end?: number; size?: number }> = ({ g, names = ['A', 'B', 'C', 'E'], hot = {}, start = -20, end = INF, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {names.map((n) => {
        const p = g[n as 'A'], o = LOFF[n];
        const h = hot[n] === undefined ? 0 : pls(f, hot[n], 30);
        return (
          <div key={n} style={{ position: 'absolute', left: p[0] + o[0], top: p[1] + o[1], transform: `translate(-50%, -50%) scale(${1 + 0.4 * h})`, fontSize: size, fontWeight: 900, color: h > 0.2 ? VIO : INK, fontStyle: 'italic', lineHeight: 1, opacity: vis(f, start, end, 8) }}>{n}</div>
        );
      })}
    </>
  );
};
/** Point beside the middle of a side: `d` px outward from AC / BC / AB, or from BE towards A. */
const by = (g: Geo, k: 'AB' | 'BC' | 'AC' | 'EC' | 'AE' | 'BE', d: number): Pt => {
  const [a, b, inner]: [Pt, Pt, Pt] = k === 'AB' ? [g.A, g.B, g.C] : k === 'BC' ? [g.B, g.C, g.A] : k === 'BE' ? [g.B, g.E, g.C] : [k === 'EC' ? g.E : g.A, k === 'AE' ? g.E : g.C, g.B];
  const n = side(a, b, inner), m = lerp(a, b, 0.5);
  return [m[0] - n[0] * d, m[1] - n[1] * d];
};
const SideTex: React.FC<{ g: Geo; k: Parameters<typeof by>[1]; d: number; tex: string; color?: string; start?: number; end?: number }> = ({ g, k, d, tex, color, start = -20, end }) => {
  const p = by(g, k, d);
  return <Lab x={p[0]} y={p[1]} color={color} start={start} end={end}><Tex tex={tex} size={52} /></Lab>;
};
const Twelve: React.FC<{ g: Geo; start?: number; end?: number }> = ({ g, start = -20, end }) => <SideTex g={g} k="AB" d={44} tex="12" start={start} end={end} />;
const EcMark: React.FC<{ g: Geo; start?: number }> = ({ g, start = -20 }) => {
  const p = by(g, 'EC', 62);
  return <QMark x={p[0]} y={p[1]} start={start} size={80} />;
};
/** Both right angles. */
const Squares: React.FC<{ g: Geo; b?: number; e?: number; pb?: number; pe?: number }> = ({ g, b = -20, e = -20, pb, pe }) => (
  <>
    <Sq v={g.B} p1={g.A} p2={g.C} start={b} pulse={pb} />
    <Sq v={g.E} p1={g.B} p2={g.A} start={e} pulse={pe} />
  </>
);
/** Measure line for the whole of AC, with "28" in its gap. */
const Bracket: React.FC<{ g: Geo; start?: number }> = ({ g, start = -20 }) => {
  const f = useCurrentFrame();
  const n = side(g.A, g.C, g.B), D = 122;
  const at2 = (t: number, d: number): Pt => { const p = lerp(g.A, g.C, t); return [p[0] - n[0] * d, p[1] - n[1] * d]; };
  const gap = 58 / Math.hypot(g.C[0] - g.A[0], g.C[1] - g.A[1]);
  const seg = (a: Pt, b: Pt) => `M ${a.join(' ')} L ${b.join(' ')} `;
  return (
    <>
      <Stage>
        <path d={seg(at2(0, D), at2(0.5 - gap, D)) + seg(at2(0.5 + gap, D), at2(1, D)) + seg(at2(0, D - 16), at2(0, D + 16)) + seg(at2(1, D - 16), at2(1, D + 16))} stroke="#6b7280" strokeWidth={5} fill="none" opacity={vis(f, start)} />
      </Stage>
      <Lab x={at2(0.5, D)[0]} y={at2(0.5, D)[1]} size={56} start={start}>28</Lab>
    </>
  );
};
const NotToScale: React.FC<{ x: number; y: number; start?: number }> = ({ x, y, start = -20 }) => {
  const f = useCurrentFrame();
  const p = start < 0 ? 0 : pls(f, start, 40);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${1 + 0.2 * p})`, fontSize: 48, fontWeight: 800, fontStyle: 'italic', textAlign: 'center', lineHeight: 1.15, color: p > 0.2 ? RED : '#6b7280', opacity: vis(f, start, INF, 8) }}>
      not to<br />scale
    </div>
  );
};

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const t48 = (s: string) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={48} /></span>;
const QText: React.FC<{ m?: [number, number, number, number, number] }> = ({ m = [INF, INF, INF, INF, INF] }) => (
  <>
    In triangle {t48('ABC')}, {mk(m[0], t48(T`\angle B = 90^\circ`))}, {mk(m[1], t48(T`\angle A = 30^\circ`))} and {mk(m[2], t48('AB = 12'))}. Point {t48('E')} is on {t48('AC')} with {mk(m[3], <span style={{ fontWeight: 700 }}>{t48('BE')} perpendicular to {t48('AC')}</span>)}. What is {mk(m[4], t48('EC'))}?
  </>
);
const VarText: React.FC<{ s1?: number; s2?: number }> = ({ s1 = -20, s2 = -20 }) => {
  const f = useCurrentFrame();
  return (
    <>
      In triangle {t48('ABC')}, {t48(T`\angle B = 90^\circ`)}, {t48(T`\angle A = 30^\circ`)}<span style={{ opacity: ease(f, s1, 8) }}> and {t48('AC = 28')}. Point {t48('E')} is on {t48('AC')} with {t48('BE')} perpendicular to {t48('AC')}.</span> <span style={{ opacity: ease(f, s2, 8) }}>What is {t48('EC')}?</span>
    </>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; start?: number; children: React.ReactNode }> = ({ x, y, w, sz = 48, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {children}
    </div>
  );
};
const CHOICES = [T`\sqrt3`, T`2\sqrt3`, T`3\sqrt3`, T`4\sqrt3`, T`6\sqrt3`];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; w?: number }> = ({ x, y, pulses = [], greenAt = INF, start = -20, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: w ? 'wrap' : 'nowrap', gap: w ? 18 : 10, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pls(f, pulses[i], 34);
        const green = i === 1 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '12px 10px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 10, transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.08, pop(f, greenAt)) : 1)})` }}>
            <span style={{ fontSize: 48, fontWeight: 900, lineHeight: 1, color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} />
          </div>
        );
      })}
    </div>
  );
};


// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_BIG;
  const ang = w1(scene, 0, 'angle'), drop = w1(scene, 0, 'dropped'), how = w1(scene, 0, 'how');
  return (
    <>
      <Stage>
        <Base g={g} be={ease(f, drop, 30)} glow={[[g.E, g.C, how]]}>
          <Seg a={g.A} b={g.B} color={AMB} w={18} start={w1(scene, 0, 'side')} end={ang - 5} />
          <Fill pts={[g.A, lerp(g.A, g.B, 0.16), lerp(g.A, g.C, 0.16)]} fill={AMB} op={0.7} start={ang - 5} end={drop} />
        </Base>
      </Stage>
      <Labels g={g} names={['A', 'B', 'C']} />
      <Labels g={g} names={['E']} start={drop + 26} />
      <EcMark g={g} start={how} />
    </>
  );
};

// ---------- question / asked / pause ----------
const QX = 935;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mix(G_BIG, G_Q, ease(f, 0, 12));
  const n90 = w1(scene, 1, 'ninety'), n30 = w1(scene, 1, 'thirty'), n12 = w1(scene, 2, 'twelve'), perp = w1(scene, 2, 'perpendicular');
  const ec = wf(scene, 3, 'e c');
  return (
    <>
      <Stage>
        <Base g={g} glow={[[g.E, g.C, ec]]}>
          <Seg a={g.A} b={g.B} color={AMB} w={18} start={wf(scene, 2, 'a b')} end={w1(scene, 2, 'point')} />
          <Seg a={g.B} b={g.E} color={BLU} w={18} start={wf(scene, 2, 'b e')} end={at(scene, 3)} />
        </Base>
        <Squares g={g} b={n90} e={perp} pb={n90 + 4} pe={perp + 4} />
      </Stage>
      <A30 g={g} start={n30} pulse={n30 + 4} />
      <Labels g={g} hot={{ B: wf(scene, 1, 'angle b', 1), A: wf(scene, 1, 'angle a', 1), E: w1(scene, 2, 'e') }} />
      <Twelve g={g} start={n12} />
      <EcMark g={g} start={ec} />
      <QCard x={QX} y={150} w={925}>
        <QText m={[n90, n30, n12, wf(scene, 2, 'b e'), ec]} />
      </QCard>
      <ChoiceRow x={QX} y={620} start={0} pulses={[wf(scene, 4, 'root three'), wf(scene, 4, 'two root'), wf(scene, 4, 'three root'), wf(scene, 4, 'four root'), wf(scene, 4, 'six root')]} />
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_Q;
  const drop = w1(scene, 0, 'drops'), meets = w1(scene, 0, 'meets'), long = w1(scene, 0, 'long');
  const p = lerp(g.B, g.E, ease(f, drop, meets - drop));
  return (
    <>
      <Stage>
        <Base g={g} glow={[[g.E, g.C, w1(scene, 1, 'piece')]]}>
          <Seg a={g.A} b={g.C} color={VIO} w={18} start={long} end={at(scene, 1)} />
        </Base>
        <Squares g={g} pb={w1(scene, 0, 'square')} pe={w1(scene, 0, 'right')} />
        {f >= drop && f < at(scene, 1) && <circle cx={p[0]} cy={p[1]} r={18} fill={AMB} stroke="#fff" strokeWidth={4} />}
      </Stage>
      <A30 g={g} />
      <Labels g={g} hot={{ E: wf(scene, 1, 'from e', 1), C: wf(scene, 1, 'to c', 1) }} />
      <Twelve g={g} />
      <EcMark g={g} />
      <NotToScale x={250} y={340} start={w1(scene, 1, 'picture')} />
      <QCard x={QX} y={150} w={925} start={-20}>
        <QText m={[-60, -60, -60, -60, -60]} />
      </QCard>
      <ChoiceRow x={QX} y={620} />
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => {
  const g = G_PAUSE;
  return (
    <>
      <Stage>
        <Base g={g} glow={[[g.E, g.C, -20]]} />
        <Squares g={g} />
      </Stage>
      <A30 g={g} />
      <Labels g={g} />
      <Twelve g={g} />
      <EcMark g={g} />
      <NotToScale x={180} y={480} />
      <QCard x={60} y={122} w={1250} start={-20}>
        <QText />
      </QCard>
      <ChoiceRow x={740} y={480} w={610} />
      <Countdown scene={scene} seconds={5} x={1625} y={600} tick={TICK} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = G_VAR_PAUSE;
  return (
    <>
      <Stage>
        <Base g={g} glow={[[g.E, g.C, -20]]} />
        <Squares g={g} />
      </Stage>
      <A30 g={g} />
      <Labels g={g} />
      <Bracket g={g} />
      <EcMark g={g} />
      <NotToScale x={200} y={560} />
      <QCard x={60} y={122} w={1250} start={-20}>
        <VarText />
      </QCard>
      <Countdown scene={scene} seconds={5} x={1625} y={600} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const X = 965;
const DG = '#0a9a68'; // short side, as text
const DA = '#b45309'; // middle side, as text
const S = <span style={{ color: DG }}>short</span>;
const M = <span style={{ color: DA }}>middle</span>;
const LG = <span style={{ color: VIO }}>long</span>;
const Rule: React.FC<{ y: number; parts: [number, number, number]; x?: number }> = ({ y, parts, x = X }) => {
  const f = useCurrentFrame();
  if (f < parts[0]) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 660, height: 120, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 26, opacity: ease(f, parts[0], 8) }} />
      <EqSplit x={x + 36} y={y + 18} size={62} parts={[[<>{M} =</>, parts[0]], [S, parts[1]], [T`\times \sqrt3`, parts[2]]]} />
    </>
  );
};
const Tool: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // the pause figure itself moves here and settles at the true 30°; then BE, E and the 12 step aside
  const mv = ease(f, 6, 28), away = 38;
  const g = mix(G_PAUSE, G_TOOL, mv);
  const D: Pt = [g.B[0], 2 * g.by - g.C[1]]; // C mirrored across AB
  const SX = g.B[0] + 114;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const eq = w1(scene, 1, 'equilateral'), sh = w1(scene, 1, 'shortest'), lo = w1(scene, 1, 'longest');
  const mid = w1(scene, 3, 'middle'), root = w1(scene, 3, 'root');
  return (
    <>
      <Stage>
        <Base g={g} be={1 - ease(f, away, 14)}>
          <Fill pts={[g.A, g.B, D]} fill={BLU} op={0.14} stroke={BLU} sw={5} dash start={L2} end={L3} />
          <Fill pts={[g.A, g.B, g.C]} fill={BLU} op={0.14} start={L2} end={L3} />
          <Seg a={g.A} b={g.C} color={VIO} w={20} start={lo} />
          <Seg a={g.B} b={g.C} color={GRN} w={20} start={sh} />
          <Seg a={g.A} b={g.B} color={AMB} w={20} start={mid} />
        </Base>
        <Sq v={g.E} p1={g.B} p2={g.A} start={-20} end={away} />
        <Sq v={g.B} p1={g.A} p2={g.C} start={-20} pulse={w1(scene, 0, 'ninety')} />
        <Tick a={g.A} b={g.C} color={BLU} w={8} len={44} start={eq} end={L3} />
        <Tick a={g.A} b={D} color={BLU} w={8} len={44} start={eq} end={L3} />
        {/* the whole third side C to D: a measure line, so the tick can't be read as BC alone */}
        <Seg a={[SX, g.C[1]]} b={[SX, D[1]]} color={BLU} w={5} start={eq} end={L3} />
        <Seg a={[SX - 16, g.C[1]]} b={[SX + 16, g.C[1]]} color={BLU} w={5} start={eq} end={L3} />
        <Seg a={[SX - 16, D[1]]} b={[SX + 16, D[1]]} color={BLU} w={5} start={eq} end={L3} />
        <Tick a={[SX, g.C[1]]} b={[SX, D[1]]} color={BLU} w={8} len={44} start={eq} end={L3} />
      </Stage>
      <A30 g={g} pulse={w1(scene, 0, 'thirty')} />
      <C60 g={g} start={w1(scene, 0, 'sixty')} pulse={w1(scene, 0, 'sixty') + 4} />
      <Ang v={g.A} p1={g.B} p2={D} text="30°" start={L2 + 10} end={L3} />
      <Ang v={D} p1={g.A} p2={g.B} r={56} d={106} text="60°" start={L2 + 10} end={L3} />
      <Labels g={g} names={['A', 'C']} />
      <Labels g={g} names={['E']} end={away} />
      <Twelve g={g} end={away} />
      <Lab x={g.B[0] + 10 + 32 * mv} y={g.B[1] + 44 - 38 * mv} size={54} start={-20}><i>B</i></Lab>
      <Lab x={400} y={620} color="#6b7280" start={34} end={L2 - 9}><i>now drawn to scale</i></Lab>
      <EqSplit x={X} y={125} size={56} parts={[[T`\angle C =`, w1(scene, 0, 'so')], [T`180^\circ - 90^\circ - 30^\circ`, w1(scene, 0, 'so') + 6], [T`{}= 60^\circ`, w1(scene, 0, 'sixty')]]} />
      <SideTex g={g} k="BC" d={36} tex="1" color={DG} start={w1(scene, 2, 'one')} />
      <SideTex g={g} k="AC" d={44} tex="2" color={VIO} start={w1(scene, 2, 'two')} />
      <SideTex g={g} k="AB" d={52} tex={T`\sqrt3`} color={DA} start={root} />
      <Note x={X} y={218} w={900} start={eq}>Half of an equilateral triangle</Note>
      <EqSplit x={X} y={298} size={60} parts={[[<>{S} =</>, sh], [T`\dfrac12 \times`, w1(scene, 1, 'half', 1)], [LG, lo]]} />
      <EqSplit x={X} y={460} size={56} parts={[[<>{M}² =</>, mid], [T`2^2 - 1^2`, w1(scene, 3, 'squared')], [T`{}= 4`, w1(scene, 3, 'four')], [T`{}- 1`, w1(scene, 3, 'minus')], [T`{}= 3`, w1(scene, 3, 'three')]]} />
      <EqSplit x={X} y={552} size={60} parts={[[<>{M} =</>, w1(scene, 3, 'middle', 1)], [T`\sqrt3`, root]]} />
      <Rule y={665} parts={[w1(scene, 4, 'middle'), w1(scene, 4, 'short'), w1(scene, 4, 'times')]} />
    </>
  );
};
const BigTri: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = ease(f, 0, 16), g = mix(G_TOOL, G_TRUE, mv);
  const bc = wf(scene, 0, 'b c'), ab = wf(scene, 0, 'a b'), ans = w1(scene, 2, 'four', 1);
  return (
    <>
      <Stage>
        <Base g={g} be={ease(f, 8, 14)}>
          <Seg a={g.B} b={g.C} color={GRN} w={20} start={bc} />
          <Seg a={g.A} b={g.B} color={AMB} w={20} start={ab} />
        </Base>
        <Squares g={g} e={20} />
      </Stage>
      <A30 g={g} pulse={w1(scene, 0, 'thirty')} />
      <C60 g={g} />
      <Labels g={g} names={['A', 'C']} />
      <Lab x={g.B[0] + 42 - 32 * mv} y={g.B[1] + 6 + 38 * mv} size={54} start={-20}><i>B</i></Lab>
      <Labels g={g} names={['E']} start={18} />
      <Twelve g={g} start={12} />
      <SideTex g={g} k="BC" d={78} tex={T`4\sqrt3`} color={DG} start={ans} />
      <Rule y={135} parts={[-20, -20, -20]} />
      <EqSplit x={X} y={290} size={60} parts={[[T`BC`, bc], [<>is the {S} side</>, w1(scene, 0, 'short')]]} />
      <EqSplit x={X} y={375} size={60} parts={[[T`AB = 12`, ab], [<>is the {M} side</>, w1(scene, 0, 'middle')]]} />
      <EqSplit x={X} y={490} size={60} parts={[[T`BC`, wf(scene, 1, 'b c')], [T`{}\times \sqrt3`, w1(scene, 1, 'times')], [T`{}= 12`, w1(scene, 1, 'twelve')]]} />
      <EqSplit x={X} y={590} size={60} parts={[[T`12 =`, at(scene, 2)], [T`4`, w1(scene, 2, 'four')], [T`{}\times 3`, w1(scene, 2, 'times')], [T`{}= 4 \times \sqrt3 \times \sqrt3`, w1(scene, 2, 'root')]]} />
      <EqSplit x={X} y={700} size={64} parts={[[T`BC =`, wf(scene, 2, 'b c')], [T`4\sqrt3`, ans]]} lastColor={DG} />
    </>
  );
};
const REF = mkGeo(1470, 480, 340, 30); // ABC at half size = exactly the size of BEC
const TURN = mkGeo(1010, 480, 340, 30);
const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_TRUE;
  const L2 = at(scene, 1);
  const tri = wf(scene, 0, 'b e c'), rt = w1(scene, 0, 'right'), n60 = w1(scene, 0, 'sixty'), n30 = w1(scene, 0, 'thirty');
  const lo = w1(scene, 1, 'longest'), bc = wf(scene, 1, 'b c');
  // BEC turns and flips (it is a mirror copy) onto the pose of ABC: E -> right angle, EB -> flat to the left, EC -> up.
  // First it turns above the figure, then it slides right in a low arc, clear of the 4√3 label.
  const t = ease(f, L2 + 6, 28), go = ease(f, L2 + 32, 28);
  const from = Math.atan2(g.B[1] - g.E[1], g.B[0] - g.E[0]);
  const th = from + (Math.PI - from) * t, flip = -1 + 2 * t;
  const e = lerp(g.E, TURN.B, go), o: Pt = [e[0], e[1] - 70 * Math.sin(Math.PI * go)];
  const mm = TURN.w, ss = TURN.B[1] - TURN.C[1];
  const pB: Pt = [o[0] + Math.cos(th) * mm, o[1] + Math.sin(th) * mm];
  const pC: Pt = [o[0] - Math.sin(th) * ss * flip, o[1] + Math.cos(th) * ss * flip];
  const there = L2 + 60;
  const letter = (n: string, p: Pt, d: Pt) => <Lab x={p[0] + d[0]} y={p[1] + d[1]} size={54} start={L2 + 36}><i>{n}</i></Lab>;
  const row = (y: number, n: string, v: string, s: number) => <EqSplit x={X} y={y} size={60} end={L2} parts={[[T`\angle ${n} =`, s - 6], [v + T`^\circ`, s]]} />;
  return (
    <>
      <Stage>
        <Base g={g}>
          <Fill pts={[g.B, g.E, g.C]} fill={BLU} op={0.22} start={tri} />
          <Seg a={g.B} b={g.C} color={VIO} w={20} start={bc} />
        </Base>
        <Squares g={g} pe={rt} />
        <Fill pts={[REF.A, REF.B, REF.C]} fill={MUT} op={0.2} stroke={INK} start={L2} />
        <Seg a={REF.A} b={REF.C} color={VIO} w={14} start={lo} />
        {f >= L2 + 6 && <path d={pth([pB, o, pC])} fill="rgba(60,131,246,0.22)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
        <Seg a={TURN.A} b={TURN.C} color={VIO} w={14} start={lo} />
        <Sq v={REF.B} p1={REF.A} p2={REF.C} start={L2} />
        <Sq v={TURN.B} p1={TURN.A} p2={TURN.C} start={there} />
      </Stage>
      <A30 g={g} />
      <C60 g={g} pulse={n60} />
      <B30 g={g} start={n30} pulse={n30 + 4} />
      <Labels g={g} hot={{ B: tri, E: tri + 14, C: tri + 28 }} />
      <Twelve g={g} />
      <SideTex g={g} k="BC" d={78} tex={T`4\sqrt3`} color={f >= bc ? VIO : DG} />
      <Note x={X} y={170} w={800} start={tri} end={L2}>Small triangle BEC</Note>
      {row(280, 'E', '90', rt)}
      {row(385, 'C', '60', n60)}
      {row(490, 'B', '30', n30)}
      <A30 g={REF} start={L2} />
      <C60 g={REF} start={L2} />
      <A30 g={TURN} start={there} />
      <C60 g={TURN} start={there} />
      <Labels g={REF} names={['A', 'B', 'C']} start={L2} />
      {letter('B', pB, LOFF.A)}
      {letter('E', o, LOFF.B)}
      {letter('C', pC, LOFF.C)}
      <Lab x={1640} y={590} start={L2}>big one, shrunk</Lab>
      <Lab x={1180} y={590} start={there}>small one</Lab>
      <EqSplit x={X} y={680} size={62} parts={[[<>{LG} side of</>, lo], [T`BEC =`, lo + 6], [T`BC`, bc]]} lastColor={VIO} />
    </>
  );
};
const Close: SceneComponent = ({ scene }) => {
  const g = G_TRUE;
  const ans = w1(scene, 1, 'two');
  return (
    <>
      <Stage>
        <Base g={g}>
          <Fill pts={[g.B, g.E, g.C]} fill={BLU} op={0.22} start={-20} />
          <Seg a={g.B} b={g.C} color={VIO} w={20} start={-20} />
          <Seg a={g.E} b={g.C} color={GRN} w={20} start={wf(scene, 0, 'e c')} />
        </Base>
        <Squares g={g} />
      </Stage>
      <A30 g={g} />
      <C60 g={g} />
      <B30 g={g} pulse={w1(scene, 0, 'thirty')} />
      <Labels g={g} />
      <Twelve g={g} />
      <SideTex g={g} k="BC" d={78} tex={T`4\sqrt3`} color={VIO} />
      <SideTex g={g} k="EC" d={70} tex={T`2\sqrt3`} color={DG} start={ans} />
      <EqSplit x={X} y={125} size={60} parts={[[<>{S} =</>, w1(scene, 0, 'thirty')], [T`\dfrac12 \times`, w1(scene, 0, 'thirty')], [LG, w1(scene, 0, 'thirty')]]} />
      <EqSplit x={X} y={320} size={60} parts={[[T`EC =`, w1(scene, 0, 'half')], [T`\dfrac12 \times`, w1(scene, 0, 'half') + 6], [T`4\sqrt3`, w1(scene, 0, 'four')]]} />
      <EqSplit x={X} y={510} size={76} parts={[[T`EC =`, ans - 6], [T`2\sqrt3`, ans]]} lastColor={OK} />
      <ChoiceRow x={950} y={680} greenAt={w1(scene, 1, 'choice')} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_TRUE;
  const abe = w1(scene, 0, 'start'), be = wf(scene, 1, 'b e'), ab = wf(scene, 1, 'a b'), six = w1(scene, 1, 'six');
  const L3 = at(scene, 2), bec = wf(scene, 2, 'b e c'), mid = w1(scene, 2, 'middle');
  const ec = wf(scene, 2, 'e c times'), ans = w1(scene, 3, 'two', 1);
  return (
    <>
      <Stage>
        <Base g={g}>
          <Fill pts={[g.A, g.B, g.E]} fill={BLU} op={0.22} start={abe} end={bec} />
          <Fill pts={[g.B, g.E, g.C]} fill={BLU} op={0.22} start={bec} />
          <Seg a={g.B} b={g.E} color={GRN} w={20} start={be} end={L3} />
          <Seg a={g.A} b={g.B} color={VIO} w={20} start={ab} end={L3} />
          <Seg a={g.B} b={g.E} color={AMB} w={20} start={mid - 22} />
          <Seg a={g.E} b={g.C} color={GRN} w={20} start={ec} />
        </Base>
        <Squares g={g} pe={w1(scene, 1, 'right')} />
      </Stage>
      <A30 g={g} pulse={w1(scene, 1, 'thirty')} />
      <C60 g={g} start={bec} />
      <B30 g={g} start={bec} />
      <Labels g={g} />
      <Twelve g={g} />
      <SideTex g={g} k="BE" d={34} tex="6" color={f >= mid - 22 ? DA : DG} start={six} />
      <SideTex g={g} k="EC" d={70} tex={T`2\sqrt3`} color={DG} start={ans} />
      <Note x={X} y={150} w={900} start={abe} end={bec}>Triangle ABE</Note>
      <Note x={X} y={150} w={900} start={bec}>Triangle BEC</Note>
      <EqSplit x={X} y={250} size={60} parts={[[T`BE =`, be], [T`12 \div 2`, w1(scene, 1, 'half')], [T`{}= 6`, six]]} />
      <EqSplit x={X} y={360} size={60} parts={[[T`EC`, ec], [T`{}\times \sqrt3`, w1(scene, 2, 'times')], [T`{}= 6`, w1(scene, 2, 'six')]]} />
      <EqSplit x={X} y={470} size={60} parts={[[T`6 =`, at(scene, 3)], [T`2`, w1(scene, 3, 'two')], [T`{}\times \sqrt3`, w1(scene, 3, 'times')], [T`{}\times \sqrt3`, w1(scene, 3, 'times', 1)]]} />
      <EqSplit x={X} y={580} size={66} parts={[[T`EC =`, wf(scene, 3, 'e c')], [T`2\sqrt3`, ans]]} lastColor={DG} />
      <Chip x={X} y={720} start={w1(scene, 4, 'cutting')} color={VIO} size={52}>Halve a whole number first</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ i: number; start: number; chipAt?: number; dimAt: number; letter: string; tex: string; children: React.ReactNode }> = ({ i, start, chipAt = start, dimAt, letter, tex, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: X - 15, top: 125 + i * 152, width: 920, height: 140, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, opacity: ease(f, start, 10) * (1 - 0.5 * ease(f, dimAt, 10)), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 18, top: 24, background: RED, color: '#fff', borderRadius: 20, padding: '2px 16px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, opacity: ease(f, chipAt, 8) }}>{letter} <Tex tex={tex} size={50} /> ✗</div>
      {children}
    </div>
  );
};
const TX = 300;
const Traps: SceneComponent = ({ scene }) => {
  const g = G_TRUE;
  const w = (i: number, t: string, n = 0) => w1(scene, i, t, n);
  const s = [-20, at(scene, 1), at(scene, 2), at(scene, 3), at(scene, 4), at(scene, 5)];
  const n30 = w(5, 'thirty'), n60 = w(5, 'sixty'), n90 = w(5, 'ninety');
  const c = wf(scene, 4, 'b c');
  return (
    <>
      <Stage>
        <Base g={g} glow={[[g.E, g.C, w(0, 'need'), s[1]]]}>
          <Seg a={g.B} b={g.C} color={RED} w={20} start={wf(scene, 0, 'side b c')} end={w(0, 'need')} />
          <Seg a={g.A} b={g.E} color={RED} w={20} start={w(1, 'six')} end={s[2]} />
          <Seg a={g.E} b={g.C} color={RED} w={20} start={w(2, 'halved')} end={w(2, 'twice')} />
          <Seg a={g.E} b={lerp(g.E, g.C, 0.5)} color={RED} w={20} start={w(2, 'twice')} end={s[3]} />
          <Seg a={g.B} b={g.E} color={RED} w={20} start={wf(scene, 3, 'b e')} end={c} />
          <Seg a={g.B} b={g.C} color={VIO} w={20} start={c} end={s[5]} />
        </Base>
        <Squares g={g} pe={w(4, 'right')} />
        <Squares g={g} b={n90} e={n90} pb={n90} pe={n90} />
      </Stage>
      <A30 g={g} pulse={n30} />
      <B30 g={g} pulse={n30} />
      <C60 g={g} pulse={n60} />
      <Ang v={g.B} p1={g.A} p2={g.E} r={56} d={104} text="60°" start={n60} pulse={n60 + 4} />
      <Labels g={g} />
      <Twelve g={g} />
      <SideTex g={g} k="BC" d={78} tex={T`4\sqrt3`} />
      <SideTex g={g} k="EC" d={70} tex={T`2\sqrt3`} color={DG} />
      <SideTex g={g} k="AE" d={62} tex={T`6\sqrt3`} color={RED} start={w(1, 'six')} end={s[2]} />
      <SideTex g={g} k="BE" d={34} tex="6" start={s[3]} />
      <TrapCard i={0} start={s[0]} chipAt={w(0, 'choice')} dimAt={s[1]} letter="D" tex={T`4\sqrt3`}>
        <EqSplit x={TX} y={24} size={60} parts={[[<>all of</>, w(0, 'all')], [T`BC`, w(0, 'side')]]} />
      </TrapCard>
      <TrapCard i={1} start={s[1]} dimAt={s[2]} letter="E" tex={T`6\sqrt3`}>
        <EqSplit x={TX} y={24} size={60} parts={[[T`AE`, wf(scene, 1, 'a e')], [<>is the other piece</>, w(1, 'other')]]} />
      </TrapCard>
      <TrapCard i={2} start={s[2]} dimAt={s[3]} letter="A" tex={T`\sqrt3`}>
        <EqSplit x={TX} y={24} size={56} parts={[[T`4\sqrt3`, w(2, 'halved')], [T`{}\div 2 \div 2`, w(2, 'halved') + 6], [T`{}= \sqrt3`, w(2, 'twice')]]} />
      </TrapCard>
      <TrapCard i={3} start={s[3]} dimAt={s[5]} letter="C" tex={T`3\sqrt3`}>
        <EqSplit x={TX} y={24} size={56} parts={[[T`6 \div 2`, w(3, 'half')], [T`{}\times \sqrt3`, w(3, 'times')], [T`{}= 3\sqrt3`, w(3, 'three', 2)]]} />
      </TrapCard>
      <Chip x={X - 15} y={745} start={wf(scene, 4, 'b e')} end={s[5]} color={RED} soft size={52}>BE isn't the longest side</Chip>
      <Chip x={X - 15} y={745} start={w(5, 'mark')} color={GRN} size={52}>Mark 30°, 60°, 90° first</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = G_Q;
  const n28 = w1(scene, 0, 'twenty-eight'), ec = wf(scene, 1, 'e c');
  return (
    <>
      <Stage>
        <Base g={g} glow={[[g.E, g.C, ec]]}>
          <Seg a={g.A} b={g.C} color={VIO} w={18} start={wf(scene, 0, 'a c')} end={at(scene, 1)} />
        </Base>
        <Squares g={g} />
      </Stage>
      <A30 g={g} />
      <Labels g={g} />
      <Twelve g={g} end={w1(scene, 0, 'twelve') + 14} />
      <Bracket g={g} start={n28} />
      <EcMark g={g} start={ec} />
      <NotToScale x={205} y={310} />
      <QCard x={QX} y={220} w={925}>
        <VarText s1={n28} s2={at(scene, 1)} />
      </QCard>
    </>
  );
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mix(G_Q, G_TRUE, ease(f, 0, 24));
  const w = (i: number, t: string, n = 0) => w1(scene, i, t, n);
  const bc = wf(scene, 0, 'b c'), n14 = w(0, 'fourteen'), sm = w(1, 'small'), ec = wf(scene, 1, 'e c'), ans = w(2, 'seven');
  const L4 = at(scene, 3), q = w(3, 'quarter');
  return (
    <>
      <Stage>
        <Base g={g} glow={[[g.E, g.C, wf(scene, 3, 'e c')]]}>
          <Fill pts={[g.B, g.E, g.C]} fill={BLU} op={0.22} start={sm} end={L4} />
          <Seg a={g.B} b={g.C} color={GRN} w={20} start={bc} end={sm} />
          <Seg a={g.B} b={g.C} color={VIO} w={20} start={sm} end={L4} />
          <Seg a={g.E} b={g.C} color={GRN} w={20} start={ec} end={L4} />
          {[0, 1, 2, 3].map((i) => <Seg key={i} a={lerp(g.A, g.C, i / 4)} b={lerp(g.A, g.C, (i + 1) / 4)} color={i === 3 ? GRN : VIO} w={20} cap="butt" start={q} />)}
        </Base>
        {[1, 2].map((i) => <Tick key={i} a={g.A} b={g.C} t={i / 4} len={44} w={7} start={q} />)}
        <Squares g={g} />
      </Stage>
      <A30 g={g} />
      <C60 g={g} start={26} />
      <B30 g={g} start={sm} />
      <Labels g={g} />
      <Bracket g={g} />
      <SideTex g={g} k="BC" d={52} tex="14" color={f >= sm ? VIO : DG} start={n14} />
      <SideTex g={g} k="EC" d={58} tex="7" color={DG} start={ans} />
      <EqSplit x={X} y={130} size={60} parts={[[T`BC =`, bc], [T`28 \div 2`, w(0, 'half')], [T`{}= 14`, n14]]} />
      <EqSplit x={X} y={230} size={60} parts={[[T`EC =`, ec], [T`14 \div 2`, w(1, 'half')]]} />
      <EqSplit x={X} y={325} size={76} parts={[[T`EC =`, ans - 5], [T`7`, ans]]} lastColor={OK} />
      <EqSplit x={X} y={465} size={60} parts={[[T`\dfrac12`, L4], [T`{}\times \dfrac12`, w(3, 'half', 1)], [T`{}= \dfrac14`, q]]} />
      <EqSplit x={X} y={650} size={60} parts={[[T`EC =`, wf(scene, 3, 'e c')], [T`\dfrac14 \times`, w(3, 'quarter', 1)], [T`AC`, wf(scene, 3, 'a c')]]} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_TRUE;
  const n30 = w1(scene, 0, 'thirty'), n60 = w1(scene, 0, 'sixty'), n90 = w1(scene, 0, 'ninety');
  const L2 = at(scene, 1), L3 = at(scene, 2), cut = w1(scene, 2, 'paper');
  const drop = w1(scene, 1, 'drop');
  // each new height falls from the last right angle onto the last long side; every new triangle keeps corner C
  const feet: Pt[] = [g.B, g.E];
  for (let i = 0; i < 4; i++) feet.push(lerp(g.C, feet[i], 0.25));
  return (
    <>
      <Stage>
        <Base g={g} be={ease(f, drop, 24)}>
          <Fill pts={[g.B, g.E, g.C]} fill={BLU} op={0.25} start={w1(scene, 1, 'same')} />
          <Seg a={g.B} b={g.C} color={GRN} w={20} start={w1(scene, 0, 'short')} end={L2} />
          <Seg a={g.A} b={g.C} color={VIO} w={20} start={w1(scene, 0, 'long')} end={L2} />
        </Base>
        <Sq v={g.B} p1={g.A} p2={g.C} start={-20} pulse={n90} />
        <Sq v={g.E} p1={g.B} p2={g.A} start={drop + 24} />
        {[1, 2, 3, 4].map((i) => {
          const s = cut + (i - 1) * 18;
          const e = lerp(feet[i], feet[i + 1], ease(f, s, 14));
          return f >= s && <line key={i} x1={feet[i][0]} y1={feet[i][1]} x2={e[0]} y2={e[1]} stroke={RED} strokeWidth={6} strokeLinecap="round" />;
        })}
      </Stage>
      <A30 g={g} pulse={n30} />
      <C60 g={g} pulse={n60} end={L3} />
      <Labels g={g} names={['A', 'B', 'C']} />
      <Labels g={g} names={['E']} start={drop + 22} />
      <QCard x={940} y={210} w={920} sz={58} start={n30}>
        30°, 60°, 90°:<br />{S} = half of {LG}
      </QCard>
      <QCard x={940} y={470} w={920} start={L2} sz={58}>
        A height from the square corner makes the same shape, only smaller.
      </QCard>
      <SignOff start={w1(scene, 2, 'see')} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-tool': Tool,
  'sol1-bc': BigTri,
  'sol1-small': Small,
  'sol1-close': Close,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the off-scale figure with 12, 30° and a red "?" on EC. No 60°, no other length.
export const Thumb: React.FC = () => {
  const g = mkGeo(20, 490, 540, 36);
  const p = by(g, 'EC', 64);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Long', <span key="n" style={{ color: RED }}>Is It?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 580 }}>
        <svg viewBox="0 0 660 580" style={{ position: 'absolute', inset: 0, width: 660, height: 580, overflow: 'visible' }}>
          <Base g={g}>
            <Seg a={g.E} b={g.C} color={RED} w={26} start={-20} />
          </Base>
          <Squares g={g} />
        </svg>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <A30 g={g} />
        </div>
        <Labels g={g} size={64} />
        <Lab x={290} y={536} size={76} start={-20}>12</Lab>
        <Lab x={p[0]} y={p[1]} size={120} color={RED} start={-20}>?</Lab>
      </div>
    </ThumbFrame>
  );
};
