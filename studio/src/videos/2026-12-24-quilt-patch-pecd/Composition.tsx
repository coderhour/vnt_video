import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-quilt-patch-pecd';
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
const TEAL = '#14b8a6';
const INK = '#333333';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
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
const cen = (...p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; P: Pt; k: number };
/** Rectangle ABCD (a wide, b tall, units) with E on BC at height `be`, P = AE meets BD. k px per unit, hs squashes heights (off-scale drawing). A sits at (ox, oy), y down. */
const mkGeo = (k: number, ox: number, oy: number, hs = 1, a = 12, b = 12, be = 6): Geo => {
  const px = (x: number, y: number): Pt => [ox + x * k, oy - y * k * hs];
  const x = (b * a) / (be + b);
  return { A: px(0, 0), B: px(a, 0), C: px(a, b), D: px(0, b), E: px(a, be), P: px(x, (be * x) / a), k };
};
const G_BIG = mkGeo(52, 640, 770, 0.88); // intro (off scale)
const G_Q = mkGeo(44, 260, 745, 0.88); // question / asked (off scale, brief coordinates)
const G_PAUSE = mkGeo(28, 110, 740, 0.88);
const G_FULL = mkGeo(48, 200, 780); // solution scenes (to scale)
const G_SOL2 = mkGeo(48, 200, 780);
const G_REC = mkGeo(44, 260, 745);
const G_VAR_Q = mkGeo(34, 160, 760, 0.88, 18, 10, 5); // off scale
const G_VAR = mkGeo(42, 140, 780, 1, 18, 10, 5);
const G_VAR_PAUSE = mkGeo(34, 110, 770, 0.88, 18, 10, 5); // off scale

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
const vis = (f: number, start: number, end = INF, d = 10) => (f < start ? 0 : ease(f, start, d) * (1 - ease(f, end - 7, 7)));
const pls = (f: number, start: number, dur = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));
const faded = (f: number, start: number, end = INF): React.CSSProperties => ({ opacity: vis(f, start, end) });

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
const Ring: React.FC<{ p: Pt; color: string; r?: number; start: number; end?: number; w?: number }> = ({ p, color, r = 34, start, end = INF, w = 6 }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  const k = 1 + 0.18 * Math.sin(((f - start) / 12) * Math.PI);
  return <circle cx={p[0]} cy={p[1]} r={r * k} fill="none" stroke={color} strokeWidth={w} opacity={v} />;
};
const Dot: React.FC<{ p: Pt; color: string; r?: number; start: number; end?: number }> = ({ p, color, r = 12, start, end = INF }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 6);
  if (v <= 0) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * pop(f, start)} fill={color} opacity={v} />;
};
/** Angle arc at vertex v between rays toward p1 and p2 (n = 1 or 2 arcs). */
const Arc: React.FC<{ v: Pt; p1: Pt; p2: Pt; r?: number; n?: 1 | 2; color: string; start: number; end?: number }> = ({ v, p1, p2, r = 56, n = 1, color, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 8);
  if (o <= 0) return null;
  const a1 = Math.atan2(p1[1] - v[1], p1[0] - v[0]);
  let d = Math.atan2(p2[1] - v[1], p2[0] - v[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const arc = (rr: number) => {
    const a: Pt = [v[0] + rr * Math.cos(a1), v[1] + rr * Math.sin(a1)];
    const b: Pt = [v[0] + rr * Math.cos(a1 + d), v[1] + rr * Math.sin(a1 + d)];
    return `M ${a[0]} ${a[1]} A ${rr} ${rr} 0 0 ${d > 0 ? 1 : 0} ${b[0]} ${b[1]}`;
  };
  return (
    <g opacity={o} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round">
      <path d={arc(r)} />
      {n === 2 && <path d={arc(r + 16)} />}
    </g>
  );
};
/** Chevron marks (parallel arrows) on segment a→b. */
const Chevron: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number }> = ({ a, b, color, start, end = INF }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  const p = lerp(a, b, 0.5);
  const u = unit(a, b);
  const n: Pt = [-u[1], u[0]];
  const tip: Pt = [p[0] + u[0] * 16, p[1] + u[1] * 16];
  const l1: Pt = [p[0] - u[0] * 12 + n[0] * 26, p[1] - u[1] * 12 + n[1] * 26];
  const l2: Pt = [p[0] - u[0] * 12 - n[0] * 26, p[1] - u[1] * 12 - n[1] * 26];
  return <path d={`M ${l1[0]} ${l1[1]} L ${tip[0]} ${tip[1]} L ${l2[0]} ${l2[1]}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={v} />;
};

type BaseProps = {
  g: Geo;
  shade?: number; // frame the PECD fill appears
  shadeOp?: number;
  shadePulse?: boolean;
  glow?: [number, number]; // AE and BD glow window
  bdThick?: [number, number];
  ae?: number; // frame AE is drawn
  bd?: number; // frame BD is drawn
  ticks?: number; // midpoint ticks on BE and EC
  tickPulse?: number;
  strokeCol?: string;
};
/** Quilt square (stitched outer edge) + BD + AE (+ the PECD patch and midpoint ticks): the bank figure. */
const Base: React.FC<BaseProps> = ({ g, shade = 0, shadeOp = 0.25, shadePulse = false, glow, bdThick, ae = 0, bd = 0, ticks = INF, tickPulse, strokeCol = INK }) => {
  const f = useCurrentFrame();
  const { A, B, C, D, E, P } = g;
  const gl = glow ? vis(f, glow[0], glow[1], 8) * (0.6 + 0.4 * Math.sin(f / 4)) : 0;
  const bt = bdThick ? vis(f, bdThick[0], bdThick[1], 10) : 0;
  const so = shadeOp * (shadePulse ? 1.15 + 0.5 * Math.sin(f / 7) : 1);
  const q = 11; // stitch inset
  const st: Pt[] = [[A[0] + q, A[1] - q], [B[0] - q, B[1] - q], [C[0] - q, C[1] + q], [D[0] + q, D[1] + q]];
  return (
    <g>
      <Fill pts={[P, E, C, D]} fill={GRN} op={so} start={shade} />
      <path d={pth([A, B, C, D])} fill="none" stroke={strokeCol} strokeWidth={4} strokeLinejoin="round" />
      <path d={pth(st)} fill="none" stroke="#d9a566" strokeWidth={4} strokeDasharray="12 9" strokeLinejoin="round" opacity={0.85} />
      <Seg a={B} b={D} color={strokeCol} w={4} start={bd} cap="butt" />
      <Seg a={A} b={E} color={strokeCol} w={4} start={ae} cap="butt" />
      {gl > 0 && (
        <g opacity={gl}>
          <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" opacity={0.55} />
          <line x1={A[0]} y1={A[1]} x2={E[0]} y2={E[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={0.55} />
        </g>
      )}
      {bt > 0 && <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke={GRN} strokeWidth={12} strokeLinecap="round" opacity={bt} />}
      <Tick a={B} b={E} start={ticks} pulse={tickPulse} />
      <Tick a={E} b={C} start={ticks} pulse={tickPulse} />
    </g>
  );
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
const LOFF: Record<string, Pt> = { A: [-46, 22], B: [46, 28], C: [42, -30], D: [-42, -30], E: [50, -2], P: [-34, 52] };
/** Corner letters; `hot[name]` = frame a pulse starts. */
const Labels: React.FC<{ g: Geo; names?: string[]; hot?: Record<string, number>; hotColor?: string; start?: number; end?: number; lit?: Record<string, number> }> = ({
  g, names = ['A', 'B', 'C', 'D', 'E', 'P'], hot = {}, hotColor = VIO, start = 0, end = INF, lit = {},
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {names.map((n) => {
        const p = g[n as 'A'];
        const o = LOFF[n];
        const h = hot[n] === undefined ? 0 : pls(f, hot[n], 26);
        const on = lit[n] !== undefined && f >= lit[n];
        return (
          <div key={n} style={{ position: 'absolute', left: p[0] + o[0], top: p[1] + o[1], transform: `translate(-50%, -50%) scale(${1 + 0.35 * h})`, fontSize: 54, fontWeight: 900, color: h > 0.2 || on ? hotColor : INK, fontStyle: 'italic', lineHeight: 1, opacity: vis(f, start, end, 8), textShadow: '0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff' }}>
            {n}
          </div>
        );
      })}
    </>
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

// ---------- question card and the five value chips (no letters: A-E-less, the figure owns A to E) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QText: React.FC<{ sz: number; mSide?: number; mMid?: number; mCross?: number; mShape?: number }> = ({ sz, mSide = INF, mMid = INF, mCross = INF, mShape = INF }) => {
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <>
      Square {t('ABCD')} has {mk(mSide, <>side 12</>)}. Point {t('E')} is the {mk(mMid, <>midpoint of {t('BC')}</>)}, and {mk(mCross, <>{t('AE')} meets the diagonal {t('BD')} at {t('P')}</>)}. What is the area of the shaded region {mk(mShape, t('PECD'))}?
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
const CHOICES = ['36', '48', '50', '54', '60'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pls(f, pulses[i]);
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.12 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const NoScale: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <Note x={x} y={y} w={700} start={0} size={48} color="#6b7280">Not drawn to scale</Note>
);
/** "12" under side AB. */
const SideLab: React.FC<{ g: Geo; text: string; start: number; end?: number }> = ({ g, text, start, end }) => (
  <Lab x={(g.A[0] + g.B[0]) / 2} y={g.A[1] + 52} size={56} start={start} end={end}>{text}</Lab>
);
/** Dimension line for side BC, right of the corner letters. */
const SideBC: React.FC<{ g: Geo; start: number }> = ({ g, start }) => {
  const a: Pt = [g.B[0] + 88, g.B[1]], b: Pt = [g.C[0] + 88, g.C[1]];
  return (
    <>
      <Seg a={a} b={b} color="#6b7280" w={4} start={start} cap="butt" />
      {[0, 1].map((t) => <Tick key={t} a={a} b={b} t={t} len={22} w={4} color="#6b7280" start={start} />)}
    </>
  );
};
const foot = (g: Geo): Pt => [g.B[0], g.P[1]]; // P's level on side BC
const top = (g: Geo): Pt => [g.P[0], g.D[1]]; // straight up from P to the top side

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = G_BIG;
  const c = cen(g.P, g.E, g.C, g.D);
  return (
    <>
      <Stage>
        <Base g={g} shadePulse />
      </Stage>
      <Labels g={g} />
      <QMark x={c[0] + 10} y={c[1] + 10} start={0} size={150} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, 0, 12);
  const g = mkGeo(52 + (44 - 52) * t, 640 + (260 - 640) * t, 770 + (745 - 770) * t, 0.88);
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const mid = wf(scene, 1, 'midpoint');
  const shaded = wf(scene, 2, 'shaded region');
  return (
    <>
      <Stage>
        <Base g={g} ticks={mid} tickPulse={mid + 4} glow={[wf(scene, 2, 'meets'), L4]} />
        <Fill pts={[g.P, g.E, g.C, g.D]} stroke={GRN} sw={9} start={shaded - 6} end={shaded + 40} />
      </Stage>
      <Labels g={g} hot={{ P: w1(scene, 2, 'p'), E: mid + 10 }} />
      <SideLab g={g} text="12" start={wf(scene, 1, 'twelve')} />
      <QCard x={900} y={150} w={960} start={0}>
        <QText sz={48} mSide={wf(scene, 1, 'twelve')} mMid={mid} mCross={L3} mShape={shaded} />
      </QCard>
      <ChoiceRow x={900} y={560} start={0} pulses={[wf(scene, 3, 'thirty six'), wf(scene, 3, 'forty eight'), wf(scene, 3, 'fifty'), wf(scene, 3, 'fifty four'), wf(scene, 3, 'sixty')]} />
      <NoScale x={900} y={690} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = G_Q;
  const six = wf(scene, 0, 'six');
  const lit = { P: w1(scene, 1, 'p'), E: w1(scene, 1, 'e'), C: w1(scene, 1, 'c'), D: w1(scene, 1, 'd') };
  const q = wf(scene, 1, 'mystery');
  return (
    <>
      <Stage>
        <Base g={g} ticks={0} tickPulse={six} />
        <Fill pts={[g.P, g.E, g.C, g.D]} stroke={GRN} sw={9} start={lit.P - 4} end={lit.D + 50} />
      </Stage>
      <Labels g={g} lit={lit} hotColor={GRN} />
      <SideLab g={g} text="12" start={0} />
      <QMark x={g.P[0] - 115} y={g.P[1] - 12} start={q} size={90} />
      <QCard x={900} y={110} w={960} start={0}>
        <QText sz={48} />
      </QCard>
      <ChoiceRow x={900} y={490} start={0} />
      <EqSplit x={900} y={620} size={62} parts={[[T`BE = EC =`, wf(scene, 0, 'b e')], [T`6`, six]]} />
      <NoScale x={900} y={740} />
    </>
  );
};

// ---------- pauses ----------
const Pause1: SceneComponent = ({ scene }) => {
  const g = G_PAUSE;
  return (
    <>
      <Stage>
        <Base g={g} ticks={0} />
      </Stage>
      <Labels g={g} />
      <SideLab g={g} text="12" start={0} />
      <QCard x={60} y={130} w={1250} start={0}>
        <QText sz={48} />
      </QCard>
      <NoScale x={570} y={520} />
      <ChoiceRow x={570} y={600} start={0} />
      <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
    </>
  );
};
const VarText: React.FC<{ sz: number; s1?: number; s2?: number; s3?: number }> = ({ sz, s1 = 0, s2 = 0, s3 = 0 }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <>
      {f >= s1 && <span style={faded(f, s1)}>Now {t('ABCD')} is a rectangle. {t('AB')} is 18, and {t('BC')} is 10. </span>}
      {f >= s2 && <span style={faded(f, s2)}>Point {t('E')} is still the midpoint of {t('BC')}, and {t('AE')} meets {t('BD')} at {t('P')}. </span>}
      {f >= s3 && <span style={faded(f, s3)}>What is the area of {t('PECD')}?</span>}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = G_VAR_PAUSE;
  return (
    <>
      <Stage>
        <Base g={g} ticks={0} />
        <SideBC g={g} start={0} />
      </Stage>
      <Labels g={g} />
      <SideLab g={g} text="18" start={0} />
      <NoScale x={930} y={690} />
      <Lab x={g.B[0] + 135} y={(g.B[1] + g.C[1]) / 2} size={56} start={0}>10</Lab>
      <QCard x={60} y={130} w={1250} start={0}>
        <VarText sz={48} />
      </QCard>
      <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
    </>
  );
};

// ---------- solution 1: big triangle, small corner ----------
const BCD_GREEN = '#0a9a68';
const Big: SceneComponent = ({ scene }) => {
  const g = G_FULL;
  const { B, C, D, E, P } = g;
  const tri = wf(scene, 0, 'triangle');
  const c = cen(B, C, D);
  return (
    <>
      <Stage>
        <Base g={g} shade={INF} ticks={0} bdThick={[tri, INF]} />
        <Fill pts={[B, C, D]} fill={GRN} op={0.22} stroke={GRN} start={tri} />
        <Fill pts={[P, B, E]} fill={AMB} op={0.5} stroke={AMB} start={wf(scene, 2, 'p b e')} />
      </Stage>
      <Labels g={g} />
      <Lab x={c[0] + 5} y={c[1] - 40} size={56} color={BCD_GREEN} start={tri}>BCD</Lab>
      <Note x={960} y={230} w={700} start={0} end={at(scene, 1)} size={48} color="#6b7280">Now drawn to scale</Note>
      <Lab x={c[0] + 5} y={c[1] + 24} size={72} color={BCD_GREEN} start={wf(scene, 1, 'seventy two')}>72</Lab>
      <EqSplit x={960} y={230} size={62} parts={[[T`12 \times 12 =`, wf(scene, 1, 'twelve times')], [T`144`, wf(scene, 1, 'one hundred')]]} />
      <EqSplit x={960} y={400} size={62} parts={[[T`\dfrac{144}{2} =`, wf(scene, 1, 'so half')], [T`72`, wf(scene, 1, 'seventy two')]]} lastColor={BCD_GREEN} />
      <Note x={960} y={580} w={900} start={wf(scene, 2, 'small corner')} size={56} color="#b45309">patch = BCD minus PBE</Note>
    </>
  );
};

// ---------- solution 1: the bow tie at P ----------
const Cross: SceneComponent = ({ scene }) => {
  const g = G_FULL;
  const { A, B, C, D, E, P } = g;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const F = foot(g);
  const pbe = wf(scene, 1, 'p b e'), pda = wf(scene, 1, 'p d a');
  const par = wf(scene, 2, 'parallel'), angles = wf(scene, 2, 'angles'), match = wf(scene, 2, 'match');
  const left: Pt = [A[0], P[1]];
  const mid = lerp(left, P, 0.5);
  const four = wf(scene, 5, 'four', 0, 1);
  return (
    <>
      <Stage>
        <Base g={g} shade={INF} ticks={0} />
        {/* L1: the corner's base and height */}
        <Seg a={B} b={E} color={AMB} w={14} start={wf(scene, 0, 'base')} end={L2} />
        <Seg a={P} b={F} color={INK} w={6} dash start={wf(scene, 0, 'height')} />
        {/* L2: the bow tie */}
        <Fill pts={[P, B, E]} fill={AMB} op={0.45} start={pbe - 6} />
        <Fill pts={[P, D, A]} fill={VIO} op={0.3} start={pda - 6} />
        <Ring p={P} color={INK} r={30} start={wf(scene, 1, 'bow')} end={wf(scene, 1, 'bow') + 60} />
        {/* L3: parallel sides, matching angles */}
        <Seg a={B} b={E} color={BLU} w={12} start={wf(scene, 2, 'sides')} end={L4} />
        <Seg a={A} b={D} color={BLU} w={12} start={wf(scene, 2, 'sides')} end={L4} />
        <Chevron a={B} b={E} color={BLU} start={par} end={L4} />
        <Chevron a={A} b={D} color={BLU} start={par} end={L4} />
        <Arc v={B} p1={D} p2={E} r={64} color={BLU} start={angles} end={L4} />
        <Arc v={D} p1={B} p2={A} r={64} color={BLU} start={angles} end={L4} />
        <Arc v={E} p1={B} p2={P} r={64} n={2} color={TEAL} start={match} end={L4} />
        <Arc v={A} p1={D} p2={P} r={64} n={2} color={TEAL} start={match} end={L4} />
        {/* L4: BE and AD */}
        <Seg a={B} b={E} color={AMB} w={14} start={wf(scene, 3, 'b e')} />
        <Seg a={A} b={D} color={VIO} w={14} start={wf(scene, 3, 'a d')} />
        {/* L5-6: one level line through P */}
        <Seg a={left} b={F} color={INK} w={6} dash start={wf(scene, 4, 'straight')} />
        <Seg a={P} b={F} color={AMB} w={12} start={wf(scene, 4, 'one part')} />
        <Seg a={left} b={P} color={VIO} w={12} start={wf(scene, 4, 'two parts')} />
      </Stage>
      <Labels g={g} />
      <Lab x={cen(P, D, A)[0] - 40} y={cen(P, D, A)[1] - 80} size={48} color={VIO} start={pda}>PDA</Lab>
      <Lab x={E[0] - 44} y={(B[1] + E[1]) / 2 + 60} size={56} color="#b45309" start={wf(scene, 0, 'six')}>6</Lab>
      <Lab x={F[0] + 60} y={F[1]} size={72} color={VIO} start={wf(scene, 0, 'distance')} end={wf(scene, 4, 'straight')}>?</Lab>
      <Lab x={F[0] + 110} y={F[1]} size={52} color="#b45309" start={wf(scene, 4, 'one part')} end={four}>1 part</Lab>
      <Lab x={mid[0]} y={mid[1] - 44} size={52} color={VIO} start={wf(scene, 4, 'two parts')} end={wf(scene, 5, 'eight')}>2 parts</Lab>
      <Lab x={F[0] + 70} y={F[1]} size={72} color="#b45309" start={four}>4</Lab>
      <Lab x={mid[0]} y={mid[1] - 44} size={72} color={VIO} start={wf(scene, 5, 'eight')}>8</Lab>
      <Chip x={1010} y={230} soft color={INK} start={pbe} end={L3}>the bow tie at P</Chip>
      <Chip x={1010} y={340} color={AMB} start={pbe} end={L3}>PBE</Chip>
      <Chip x={1010} y={450} color={VIO} start={pda} end={L3}>PDA</Chip>
      <Note x={1010} y={240} w={900} start={match + 6} end={L4} size={52} color={TEAL}>same angles, same shape</Note>
      <EqSplit x={1010} y={240} size={62} parts={[[T`BE : AD =`, wf(scene, 3, 'side')], [T`6 : 12`, wf(scene, 3, 'twelve')]]} />
      <Note x={1010} y={380} w={900} start={wf(scene, 3, 'half')} size={54} color={BCD_GREEN}>small = half of its partner</Note>
      <EqSplit x={1010} y={540} size={62} parts={[[T`\text{width} =`, wf(scene, 4, 'make')], [T`12`, wf(scene, 4, 'twelve')]]} />
      <EqSplit x={1010} y={650} size={62} parts={[[T`12 \div 3 =`, wf(scene, 5, 'three')], [T`4`, wf(scene, 5, 'four')]]} lastColor={BCD_GREEN} />
    </>
  );
};

// ---------- solution 1: the corner ----------
const Corner: SceneComponent = ({ scene }) => {
  const g = G_FULL;
  const { B, C, D, E, P } = g;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const F = foot(g);
  const ans = L3 + 2;
  const c = cen(P, E, C, D);
  return (
    <>
      <Stage>
        <Base g={g} shade={L3} ticks={0} />
        <Fill pts={[B, C, D]} fill={GRN} op={0.14} start={0} end={L3} />
        <Fill pts={[P, B, E]} fill={AMB} op={0.45} start={0} />
        <Seg a={P} b={F} color={INK} w={6} dash start={0} />
        <Seg a={B} b={E} color={AMB} w={14} start={wf(scene, 0, 'six')} end={L2} />
      </Stage>
      <Labels g={g} />
      <Lab x={E[0] - 44} y={(B[1] + E[1]) / 2 + 60} size={56} color="#b45309" start={wf(scene, 0, 'six')}>6</Lab>
      <Lab x={(P[0] + F[0]) / 2 + 10} y={P[1] + 34} size={56} color={INK} start={wf(scene, 0, 'four')}>4</Lab>
      <Lab x={cen(B, C, D)[0] + 40} y={cen(B, C, D)[1] - 70} size={52} color={BCD_GREEN} start={0} end={L3}>BCD 72</Lab>
      <EqSplit x={960} y={230} size={62} parts={[[T`\dfrac12 \times 6 \times 4 =`, wf(scene, 0, 'half')], [T`12`, wf(scene, 0, 'twelve')]]} />
      <EqSplit x={960} y={400} size={62} parts={[[T`72 \mathbin{-} 12 =`, wf(scene, 1, 'seventy two')], [T`60`, ans]]} lastColor={OK} />
      <Lab x={c[0]} y={c[1] + 10} size={110} color={OK} start={ans}>60</Lab>
      <ChoiceRow x={960} y={600} start={0} greenAt={ans + 6} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2: split the patch ----------
const Sol2: SceneComponent = ({ scene }) => {
  const g = G_SOL2;
  const { A, B, C, D, E, P } = g;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const F = foot(g), U = top(g);
  const Bx: Pt = [P[0], B[1]]; // staircase corner on AB
  const pec = cen(P, E, C);
  const pcd = cen(P, C, D);
  const X = 960;
  return (
    <>
      <Stage>
        <Base g={g} shade={0} ticks={0} />
        <Seg a={P} b={C} color={INK} w={7} dash start={wf(scene, 0, 'cut')} />
        {/* L2: PEC */}
        <Fill pts={[P, E, C]} fill={AMB} op={0.4} start={wf(scene, 1, 'p e c') - 4} end={L3} />
        <Seg a={E} b={C} color={AMB} w={14} start={wf(scene, 1, 'base')} end={L3} />
        <Seg a={P} b={F} color={INK} w={6} dash start={wf(scene, 1, 'height')} end={L3} />
        {/* L3: PCD */}
        <Fill pts={[P, C, D]} fill={VIO} op={0.3} start={wf(scene, 2, 'p c d') - 4} />
        <Seg a={C} b={D} color={VIO} w={14} start={wf(scene, 2, 'base')} end={L5} />
        <Seg a={P} b={U} color={INK} w={6} dash start={wf(scene, 2, 'height')} end={wf(scene, 5, 'sixty')} />
        {/* L4: the staircase from B */}
        <Seg a={B} b={Bx} color={BLU} w={10} start={wf(scene, 3, 'left')} end={L6} />
        <Seg a={Bx} b={P} color={BLU} w={10} start={wf(scene, 3, 'up')} end={L6} />
      </Stage>
      <Labels g={g} />
      <Lab x={pec[0] + 22} y={pec[1] + 6} size={56} color="#b45309" start={wf(scene, 1, 'twelve')} end={wf(scene, 5, 'sixty')}>12</Lab>
      <Lab x={(P[0] + F[0]) / 2 + 10} y={P[1] + 34} size={52} color={INK} start={wf(scene, 1, 'four')} end={L3}>4</Lab>
      <Lab x={C[0] + 44} y={(C[1] + E[1]) / 2 + 60} size={56} color="#b45309" start={wf(scene, 1, 'six')} end={L3}>6</Lab>
      <Lab x={(C[0] + D[0]) / 2} y={C[1] - 38} size={56} color={VIO} start={wf(scene, 2, 'twelve')} end={L6}>12</Lab>
      <Lab x={(B[0] + Bx[0]) / 2} y={B[1] + 36} size={48} color="#1d4ed8" start={wf(scene, 3, 'four left')} end={L6}>4 left</Lab>
      <Lab x={P[0] - 70} y={Bx[1] - 60} size={48} color="#1d4ed8" start={wf(scene, 3, 'four up')} end={L6}>4 up</Lab>
      <Lab x={P[0] + 52} y={(P[1] + U[1]) / 2} size={72} color={VIO} start={wf(scene, 4, 'eight')} end={wf(scene, 5, 'sixty')}>8</Lab>
      <Lab x={pcd[0] - 90} y={pcd[1]} size={72} color={VIO} start={wf(scene, 4, 'forty eight')} end={wf(scene, 5, 'sixty')}>48</Lab>
      <Lab x={cen(P, E, C, D)[0] - 10} y={cen(P, E, C, D)[1] - 20} size={110} color={OK} start={wf(scene, 5, 'sixty')}>60</Lab>
      <EqSplit x={X} y={170} size={62} parts={[[T`\dfrac12 \times 6 \times 4 =`, wf(scene, 1, 'area')], [T`12`, wf(scene, 1, 'twelve')]]} />
      <EqSplit x={X} y={340} size={62} end={L6} parts={[[T`12 \mathbin{-} 4 =`, wf(scene, 4, 'leaves')], [T`8`, wf(scene, 4, 'eight')]]} />
      <EqSplit x={X} y={500} size={62} end={L6} parts={[[T`\dfrac12 \times 12 \times 8 =`, wf(scene, 4, 'half')], [T`48`, wf(scene, 4, 'forty eight')]]} />
      <EqSplit x={X} y={340} size={62} parts={[[T`12 + 48 =`, wf(scene, 5, 'twelve')], [T`60`, wf(scene, 5, 'sixty')]]} lastColor={OK} />
      <Note x={X} y={500} w={900} start={wf(scene, 6, 'when')} size={50} color={GRN}>When to use it: you know how far P is from each side</Note>
    </>
  );
};

// ---------- traps ----------
const CW = 880, CH = 330;
const CARD_POS: Pt[] = [[50, 125], [990, 125], [50, 478], [990, 478]];
const TrapCard: React.FC<{ k: number; start: number; dimAt: number; value: string; children: React.ReactNode }> = ({ k, start, dimAt, value, children }) => {
  const f = useCurrentFrame();
  const [x, y] = CARD_POS[k];
  const v = vis(f, start, INF, 10);
  if (v <= 0) return null;
  const dim = 1 - 0.55 * ease(f, dimAt, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: v * dim, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 24, top: y + 16, background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 56, fontWeight: 900 }}>{value} ✗</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const geo = (k: number) => mkGeo(16, CARD_POS[k][0] + 30, CARD_POS[k][1] + 305);
  const g = [0, 1, 2, 3].map(geo);
  const RX = (k: number) => CARD_POS[k][0] + 290;
  const RY = (k: number) => CARD_POS[k][1] + 110;
  const L = (i: number) => at(scene, i);
  const [g0, g1, g2, g3] = g;
  const O: Pt = [g0.A[0] + 6 * 16, g0.A[1] - 6 * 16]; // centre of the square, on BD
  const lw = (i: number, ph: string, skip = 0, nth = 0) => wf(scene, i, ph, skip, nth);
  return (
    <>
      <TrapCard k={0} start={lw(0, 'fifty four') - 6} dimAt={L(2)} value="54">
        <Stage>
          <Base g={g0} shade={INF} />
          <Fill pts={[O, g0.B, g0.E]} fill={AMB} op={0.7} stroke={AMB} start={lw(1, 'corner')} />
          <Dot p={O} color={RED} r={13} start={lw(0, 'center')} />
        </Stage>
        <Lab x={CARD_POS[0][0] + 560} y={CARD_POS[0][1] + 46} size={48} color={RED} start={lw(0, 'center')}>if P were here</Lab>
        <EqSplit x={RX(0)} y={RY(0) - 24} size={56} parts={[[T`\dfrac12 \times 6 \times 6 =`, lw(1, 'half')], [T`18`, lw(1, 'eighteen')]]} color={RED} />
        <EqSplit x={RX(0)} y={RY(0) + 130} size={56} parts={[[T`72 \mathbin{-} 18 =`, lw(1, 'seventy two')], [T`54`, lw(1, 'fifty four')]]} color={RED} />
      </TrapCard>
      <TrapCard k={1} start={lw(2, 'forty eight') - 6} dimAt={L(3)} value="48">
        <Stage>
          <Base g={g1} shade={INF} />
          <Fill pts={[g1.P, g1.C, g1.D]} fill={GRN} op={0.5} stroke={GRN} start={lw(2, 'p c d')} />
          <Fill pts={[g1.P, g1.E, g1.C]} fill={AMB} op={0.6} stroke={AMB} start={lw(2, 'forgot')} />
        </Stage>
        <Lab x={CARD_POS[1][0] + 440} y={CARD_POS[1][1] + 235} size={48} color="#b45309" start={lw(2, 'forgot')}>forgot PEC</Lab>
        <EqSplit x={RX(1)} y={RY(1)} size={56} parts={[[T`\text{PCD} =`, lw(2, 'p c d')], [T`48`, lw(2, 'forty eight')]]} color={RED} />
      </TrapCard>
      <TrapCard k={2} start={lw(3, 'thirty six') - 6} dimAt={L(4)} value="36">
        <Stage>
          <Base g={g2} shade={INF} />
          <Seg a={g2.E} b={g2.D} color={RED} w={5} dash start={lw(3, 'cut')} />
          <Fill pts={[g2.D, g2.E, g2.C]} fill={RED} op={0.3} stroke={RED} start={lw(3, 'd e c')} />
        </Stage>
        <EqSplit x={RX(2)} y={RY(2)} size={56} parts={[[T`\dfrac12 \times 12 \times 6 =`, lw(3, 'd e c')], [T`36`, lw(3, 'd e c')]]} color={RED} />
        <Lab x={CARD_POS[2][0] + 440} y={CARD_POS[2][1] + 282} size={48} color={RED} start={lw(3, 'd e c')}>only DEC</Lab>
      </TrapCard>
      <TrapCard k={3} start={lw(4, 'fifty') - 6} dimAt={INF} value="50">
        <Stage>
          <Base g={g3} shade={INF} />
          <Fill pts={[g3.P, g3.B, g3.E]} fill={AMB} op={0.7} stroke={AMB} start={lw(4, "and it's")} />
        </Stage>
        <EqSplit x={RX(3)} y={RY(3)} size={56} parts={[[T`72 \mathbin{-} 22 =`, lw(4, 'twenty two')], [T`50`, lw(4, 'twenty two') + 12]]} color={RED} />
        <Lab x={CARD_POS[3][0] + 450} y={CARD_POS[3][1] + 250} size={52} color="#b45309" start={lw(4, "and it's")}>corner = 12</Lab>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = G_VAR_Q;
  const { A, B, C, D, E, P } = g;
  const c = cen(P, E, C, D);
  const e = wf(scene, 1, 'point');
  return (
    <>
      <Stage>
        <Base g={g} shade={wf(scene, 1, 'area')} ae={wf(scene, 1, 'a e') - 6} bd={wf(scene, 1, 'b d')} ticks={wf(scene, 1, 'midpoint')} />
        <SideBC g={g} start={wf(scene, 0, 'ten')} />
      </Stage>
      <Labels g={g} names={['A', 'B', 'C', 'D']} />
      <Labels g={g} names={['E']} start={e} />
      <Labels g={g} names={['P']} start={wf(scene, 1, 'p')} />
      <SideLab g={g} text="18" start={wf(scene, 0, 'eighteen')} />
      <Lab x={B[0] + 135} y={(B[1] + C[1]) / 2} size={56} start={wf(scene, 0, 'ten')}>10</Lab>
      <QMark x={c[0]} y={c[1]} start={wf(scene, 1, 'area')} size={110} />
      <QCard x={960} y={170} w={900} start={0}>
        <VarText sz={48} s1={wf(scene, 0, 'your')} s2={at(scene, 1)} s3={wf(scene, 1, 'what')} />
      </QCard>
      <NoScale x={1000} y={690} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = G_VAR;
  const { A, B, C, D, E, P } = g;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const ans = L5 + 2;
  const X = 1050;
  const F = foot(g);
  const left: Pt = [A[0], P[1]];
  const c = cen(P, E, C, D);
  const six = wf(scene, 2, 'six');
  const third = (k: number): Pt => lerp(left, F, k / 3);
  return (
    <>
      <Stage>
        <Base g={g} shade={L5} ticks={0} />
        <Fill pts={[B, C, D]} fill={GRN} op={0.16} start={wf(scene, 0, 'triangle')} end={L5} />
        <Fill pts={[P, B, E]} fill={AMB} op={0.45} start={wf(scene, 2, 'corner')} />
        <Seg a={B} b={E} color={AMB} w={14} start={wf(scene, 1, 'b e')} end={L3} />
        <Seg a={A} b={D} color={VIO} w={14} start={wf(scene, 1, 'a d')} end={L3} />
        <Seg a={left} b={F} color={INK} w={6} dash start={wf(scene, 1, 'one part')} />
        <Seg a={P} b={F} color={AMB} w={12} start={wf(scene, 1, 'one part')} />
        <Seg a={left} b={P} color={VIO} w={12} start={wf(scene, 1, 'two parts')} />
        {[1, 2].map((k) => <Tick key={k} a={left} b={F} t={k / 3} len={30} w={7} start={six + k * 4} />)}
      </Stage>
      <Labels g={g} />
      <Lab x={cen(B, C, D)[0] + 30} y={cen(B, C, D)[1] - 80} size={52} color={BCD_GREEN} start={wf(scene, 0, 'ninety')} end={L5}>BCD 90</Lab>
      <Lab x={E[0] - 40} y={(B[1] + E[1]) / 2 + 40} size={52} color="#b45309" start={wf(scene, 1, 'five')}>5</Lab>
      <Lab x={A[0] - 50} y={(A[1] + D[1]) / 2} size={52} color={VIO} start={wf(scene, 1, 'ten')}>10</Lab>
      <Lab x={F[0] + 125} y={F[1]} size={52} color="#b45309" start={wf(scene, 1, 'one part')} end={six}>1 part</Lab>
      <Lab x={third(0.5)[0]} y={F[1] - 44} size={52} color={VIO} start={wf(scene, 1, 'two parts')} end={six}>2 parts</Lab>
      {[0.5, 1.4, 2.6].map((k, i) => (
        <Lab key={i} x={third(k)[0]} y={F[1] + (i === 2 ? 36 : -36)} size={56} color={INK} start={six + i * 4}>6</Lab>
      ))}
      <Lab x={c[0] + 40} y={c[1] - 60} size={110} color={OK} start={ans}>75</Lab>
      <Note x={X} y={620} w={700} start={0} end={L2} size={48} color="#6b7280">Now drawn to scale</Note>
      <EqSplit x={X} y={130} size={62} parts={[[T`18 \times 10 =`, wf(scene, 0, 'eighteen times')], [T`180`, wf(scene, 0, 'one hundred')]]} />
      <EqSplit x={X} y={250} size={62} parts={[[T`\dfrac{180}{2} =`, wf(scene, 0, 'so triangle')], [T`90`, wf(scene, 0, 'ninety')]]} lastColor={BCD_GREEN} />
      <EqSplit x={X} y={450} size={62} parts={[[T`1 + 2 \text{ parts} =`, wf(scene, 1, 'this time')], [T`18`, wf(scene, 1, 'eighteen')]]} end={L3} />
      <EqSplit x={X} y={450} size={62} parts={[[T`\dfrac12 \times 5 \times 6 =`, wf(scene, 2, 'its area')], [T`15`, wf(scene, 2, 'fifteen')]]} />
      <EqSplit x={X} y={650} size={62} parts={[[T`90 \mathbin{-} 15 =`, wf(scene, 3, 'ninety')], [T`75`, ans]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = G_REC;
  const { A, B, C, D, E, P } = g;
  const L2 = at(scene, 1);
  const m = wf(scene, 0, 'matching');
  return (
    <>
      <Stage>
        <Base g={g} shade={INF} ticks={INF} />
        <Fill pts={[P, B, E]} fill={AMB} op={0.45} start={m} />
        <Fill pts={[P, D, A]} fill={VIO} op={0.3} start={m} />
        <Ring p={P} color={INK} r={30} start={wf(scene, 0, 'cross')} end={L2} />
        <Fill pts={[B, C, D]} stroke={GRN} sw={8} start={L2} />
        <Fill pts={[P, B, E]} fill={AMB} op={0.7} start={wf(scene, 1, 'small corner')} />
      </Stage>
      <Labels g={g} />
      <QCard x={880} y={190} w={980} start={0} sz={56}>
        Matching triangles between parallel sides tell you where two lines cross.
      </QCard>
      <QCard x={880} y={480} w={980} start={L2} sz={56}>
        Big shape you know, minus the small corner you don't want.
      </QCard>
      <SignOff start={wf(scene, 2, 'see you') - 4} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-big': Big,
  'sol1-cross': Cross,
  'sol1-corner': Corner,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the stitched square with its two lines, the green patch and "?". No answer, no choices.
export const Thumb: React.FC = () => {
  const g = mkGeo(38, 90, 460, 0.88);
  const qc = cen(g.P, g.E, g.C, g.D);
  const { A, B, C, D, E, P } = g;
  const q = 14;
  const lab = (n: string, p: Pt, o: Pt) => (
    <div key={n} style={{ position: 'absolute', left: p[0] + o[0], top: p[1] + o[1], transform: 'translate(-50%, -50%)', fontSize: 64, fontWeight: 900, fontStyle: 'italic', color: INK, lineHeight: 1 }}>{n}</div>
  );
  const tk = (a: Pt, b: Pt) => {
    const m = lerp(a, b, 0.5), u = unit(a, b);
    return <line x1={m[0] + u[1] * 20} y1={m[1] - u[0] * 20} x2={m[0] - u[1] * 20} y2={m[1] + u[0] * 20} stroke={INK} strokeWidth={8} strokeLinecap="round" />;
  };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Size Up', 'the', <span key="s" style={{ color: GRN }}>Patch</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg viewBox="0 0 660 560" style={{ position: 'absolute', inset: 0, width: 660, height: 560 }}>
          <path d={pth([P, E, C, D])} fill={GRN} opacity={0.45} />
          <path d={pth([A, B, C, D])} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={pth([[A[0] + q, A[1] - q], [B[0] - q, B[1] - q], [C[0] - q, C[1] + q], [D[0] + q, D[1] + q]])} fill="none" stroke="#d9a566" strokeWidth={6} strokeDasharray="16 12" strokeLinejoin="round" />
          <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke={INK} strokeWidth={8} />
          <line x1={A[0]} y1={A[1]} x2={E[0]} y2={E[1]} stroke={INK} strokeWidth={8} />
          {tk(B, E)}
          {tk(E, C)}
        </svg>
        {lab('A', A, [-34, 24])}
        {lab('B', B, [34, 26])}
        {lab('C', C, [34, -26])}
        {lab('D', D, [-34, -26])}
        {lab('E', E, [38, 0])}
        {lab('P', P, [-34, 52])}
        <div style={{ position: 'absolute', left: 180, top: 490, background: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 60, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>Side 12</div>
        <div style={{ position: 'absolute', left: qc[0] - 55, top: qc[1] - 55, width: 110, height: 110, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
