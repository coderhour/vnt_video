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

export const SLUG = '2026-11-29-corner-to-midpoint-cut';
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
const cen = (...p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; M: Pt; P: Pt; s: number };
/** Reference figure (brief): A (200,800) B (900,800) C (1140,300) D (440,300); M on BC with BM = m·BC, P on BD with BP = m/(1+m)·BD. */
const mkGeo = (s: number, ox: number, oy: number, m = 0.5): Geo => {
  const f = (p: Pt): Pt => [(p[0] - 200) * s + ox, (p[1] - 300) * s + oy];
  const A = f([200, 800]), B = f([900, 800]), C = f([1140, 300]), D = f([440, 300]);
  return { A, B, C, D, M: lerp(B, C, m), P: lerp(B, D, m / (1 + m)), s };
};
const G_BIG = mkGeo(1, 490, 190); // intro, centre stage
const G_Q = mkGeo(0.75, 80, 250); // question / asked / recap
const G_PAUSE = mkGeo(0.5, 110, 545);
const G_FULL = mkGeo(1, 140, 190); // solution scenes
const G_SOL2 = mkGeo(0.8, 110, 170);
const G_VAR = mkGeo(1, 140, 190, 2 / 3);
const G_VAR_PAUSE = mkGeo(0.5, 110, 545, 2 / 3);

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
  shade?: number; // frame the PMCD fill appears
  shadeOp?: number;
  shadePulse?: boolean;
  glow?: [number, number]; // AM and BD glow window
  bdThick?: [number, number];
  am?: number; // frame AM is drawn
  bd?: number; // frame BD is drawn
  ticks?: number; // midpoint ticks on BM and MC
  tickPulse?: number;
  strokeCol?: string;
};
/** Parallelogram + BD + AM (+ the PMCD shading and midpoint ticks): the bank figure. */
const Base: React.FC<BaseProps> = ({ g, shade = 0, shadeOp = 0.25, shadePulse = false, glow, bdThick, am = 0, bd = 0, ticks = INF, tickPulse, strokeCol = INK }) => {
  const f = useCurrentFrame();
  const { A, B, C, D, M, P } = g;
  const gl = glow ? vis(f, glow[0], glow[1], 8) * (0.6 + 0.4 * Math.sin(f / 4)) : 0;
  const bt = bdThick ? vis(f, bdThick[0], bdThick[1], 10) : 0;
  const so = shadeOp * (shadePulse ? 1.15 + 0.5 * Math.sin(f / 7) : 1);
  return (
    <g>
      <Fill pts={[P, M, C, D]} fill={GRN} op={so} start={shade} />
      <path d={pth([A, B, C, D])} fill="none" stroke={strokeCol} strokeWidth={4} strokeLinejoin="round" />
      <Seg a={B} b={D} color={strokeCol} w={4} start={bd} cap="butt" />
      <Seg a={A} b={M} color={strokeCol} w={4} start={am} cap="butt" />
      {gl > 0 && (
        <g opacity={gl}>
          <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" opacity={0.55} />
          <line x1={A[0]} y1={A[1]} x2={M[0]} y2={M[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={0.55} />
        </g>
      )}
      {bt > 0 && <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke={GRN} strokeWidth={12} strokeLinecap="round" opacity={bt} />}
      <Tick a={B} b={M} start={ticks} pulse={tickPulse} />
      <Tick a={M} b={C} start={ticks} pulse={tickPulse} />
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
const LOFF: Record<string, Pt> = { A: [-46, 22], B: [46, 28], C: [42, -30], D: [-42, -30], M: [50, -2], P: [-12, 50] };
/** Corner letters; `hot[name]` = frame a pulse starts. */
const Labels: React.FC<{ g: Geo; names?: string[]; hot?: Record<string, number>; hotColor?: string; start?: number; end?: number; lit?: Record<string, number> }> = ({
  g, names = ['A', 'B', 'C', 'D', 'M', 'P'], hot = {}, hotColor = VIO, start = 0, end = INF, lit = {},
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
/** Fraction label in a white pill (e.g. 1/3 on a segment). */
const FracTag: React.FC<{ x: number; y: number; n: number; d: number; color: string; start: number; end?: number }> = ({ x, y, n, d, color, start, end = INF }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, background: '#fff', border: `4px solid ${color}`, borderRadius: 20, padding: '2px 16px', opacity: v, boxShadow: '0 4px 12px rgba(30,40,80,0.12)' }}>
      <Tex tex={`\\dfrac{${n}}{${d}}`} size={56} color={color} />
    </div>
  );
};
const QMark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 150 }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  const k = pop(f, start) * (1 + 0.06 * Math.sin(f / 6));
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, opacity: v, transform: `scale(${k})`, boxShadow: '0 10px 28px rgba(123,97,255,0.35)' }}>?</div>
  );
};

// ---------- question card and the five value chips (no letters: the figure owns A to E-less names) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QText: React.FC<{ sz: number; mArea?: number; mMid?: number; mCross?: number; mShape?: number }> = ({ sz, mArea = INF, mMid = INF, mCross = INF, mShape = INF }) => {
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <>
      Parallelogram {t('ABCD')} has {mk(mArea, <>area 72</>)}. Point {t('M')} is the {mk(mMid, <>midpoint of {t('BC')}</>)}, and {mk(mCross, <>{t('AM')} crosses diagonal {t('BD')} at {t('P')}</>)}. What is the area of the shaded shape {mk(mShape, t('PMCD'))}?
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
const CHOICES = ['24', '27', '30', '36', '48'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pls(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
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

/** "Area = N" label inside the parallelogram, in the lower-left of triangle ABD. */
const AreaLab: React.FC<{ g: Geo; n: number; start: number; end?: number; beside?: boolean }> = ({ g, n, start, end, beside = false }) => {
  const p = cen(g.A, g.P, g.D);
  if (beside) return <Lab x={g.B[0] + 250} y={g.B[1] - 40} size={52} start={start} end={end} halo>Area = {n}</Lab>;
  return <Lab x={p[0] - 8 * g.s} y={p[1] + 20 * g.s} size={48} start={start} end={end} halo>Area<br />= {n}</Lab>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = G_BIG;
  const lines = w1(scene, 0, 'green');
  return (
    <>
      <Stage>
        <Base g={g} shadePulse />
      </Stage>
      <Labels g={g} />
      <QMark x={g.P[0] + 90} y={g.P[1] - 190} start={0} size={150} />
      <Chip x={90} y={410} start={w1(scene, 0, 'guess')} color={VIO} size={56}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, 0, 12);
  const g = mkGeo(1 + (0.75 - 1) * t, 490 + (80 - 490) * t, 190 + (250 - 190) * t);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const mid = w1(scene, 1, 'midpoint');
  return (
    <>
      <Stage>
        <Base g={g} ticks={mid} tickPulse={mid + 4} glow={[w1(scene, 2, 'crosses'), L4]} />
        <Fill pts={[g.P, g.M, g.C, g.D]} stroke={GRN} sw={9} start={wf(scene, 2, 'shaded shape') - 6} end={wf(scene, 2, 'shaded shape') + 40} />
      </Stage>
      <Labels g={g} hot={{ P: w1(scene, 2, 'p'), M: mid + 10 }} />
      <AreaLab g={g} n={72} start={w1(scene, 1, 'seventy-two')} />
      <QCard x={900} y={170} w={960} start={0}>
        <QText sz={48} mArea={w1(scene, 1, 'area')} mMid={mid} mCross={L3 + 0} mShape={wf(scene, 2, 'shaded shape')} />
      </QCard>
      <ChoiceRow x={900} y={600} start={0} pulses={[0, 1, 2, 3, 4].map((i) => wf(scene, 3, ['twenty-four', 'twenty-seven', 'thirty', 'thirty-six', 'forty-eight'][i]))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = G_Q;
  const L2 = at(scene, 1);
  const two = w1(scene, 0, 'two');
  const lit = { P: w1(scene, 1, 'p'), M: w1(scene, 1, 'm'), C: w1(scene, 1, 'c'), D: w1(scene, 1, 'd') };
  const four = w1(scene, 1, 'four');
  return (
    <>
      <Stage>
        <Base g={g} ticks={0} tickPulse={two} />
        <Fill pts={[g.P, g.M, g.C, g.D]} stroke={GRN} sw={9} start={lit.P - 4} end={lit.D + 50} />
      </Stage>
      <Labels g={g} lit={lit} hotColor={GRN} />
      <AreaLab g={g} n={72} start={0} />
      <Note x={900} y={190} w={1000} start={0} size={56}>What we know</Note>
      <EqSplit x={900} y={290} size={60} parts={[[<span key="a" style={{ fontSize: 52 }}>whole parallelogram =</span>, w1(scene, 0, 'whole')], [T`72`, w1(scene, 0, 'seventy-two')]]} />
      <EqSplit x={900} y={400} size={60} parts={[[T`BM = MC`, w1(scene, 0, 'cuts')], [<span key="b" style={{ fontSize: 52 }}>2 equal halves</span>, two]]} />
      <Note x={900} y={520} w={1000} start={four} color={GRN} size={56}>4 corners, not a triangle</Note>
      <ChoiceRow x={900} y={690} start={0} />
      {void L2}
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
      <AreaLab g={g} n={72} start={0} beside />
      <QCard x={60} y={130} w={1250} start={0}>
        <QText sz={48} />
      </QCard>
      <ChoiceRow x={660} y={560} start={0} />
      <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
    </>
  );
};
const VarText: React.FC<{ sz: number; s1?: number; s2?: number; s3?: number }> = ({ sz, s1 = 0, s2 = 0, s3 = 0 }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <>
      {f >= s1 && <span style={faded(f, s1)}>A new parallelogram {t('ABCD')} has area 90. </span>}
      {f >= s2 && <span style={faded(f, s2)}>Point {t('M')} is on side {t('BC')}, {t('\\dfrac{2}{3}')} of the way from {t('B')} to {t('C')}. </span>}
      {f >= s3 && <span style={faded(f, s3)}>Segment {t('AM')} crosses diagonal {t('BD')} at {t('P')}. What is the area of shape {t('PMCD')}?</span>}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = G_VAR_PAUSE;
  return (
    <>
      <Stage>
        <Base g={g} />
        <Tick a={g.B} b={g.C} t={1 / 3} start={0} />
        <Tick a={g.B} b={g.C} t={2 / 3} start={0} />
      </Stage>
      <Labels g={g} />
      <AreaLab g={g} n={90} start={0} beside />
      <QCard x={60} y={130} w={1250} start={0}>
        <VarText sz={48} />
      </QCard>
      <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
    </>
  );
};

// ---------- solution 1: half, minus a corner ----------
const BCD_TINT = 'rgba(12,194,129,0.22)';
const ABD_TINT = 'rgba(123,97,255,0.16)';
const Half: SceneComponent = ({ scene }) => {
  const g = G_FULL;
  const { A, B, C, D, M, P } = g;
  const into = w1(scene, 0, 'into');
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Stage>
        <Base g={g} shade={INF} bdThick={[w1(scene, 0, 'diagonal'), INF]} ticks={0} />
        <Fill pts={[A, B, D]} fill={VIO} op={0.16} start={into} />
        <Fill pts={[B, C, D]} fill={GRN} op={0.22} start={into} />
        <Fill pts={[P, B, M]} fill={AMB} op={0.45} stroke={AMB} start={L3 + w1(scene, 2, 'triangle', 1) - L3} />
      </Stage>
      <Labels g={g} />
      <Lab x={cen(A, B, D)[0] - 20} y={cen(A, B, D)[1] + 40} size={52} color={VIO} start={w1(scene, 0, 'equal') - 20}>ABD</Lab>
      <Lab x={cen(B, C, D)[0] - 10} y={cen(B, C, D)[1] - 30} size={52} color="#0a9a68" start={w1(scene, 0, 'equal') - 20}>BCD</Lab>
      <Chip x={(B[0] + D[0]) / 2} y={(B[1] + D[1]) / 2 - 38} center start={w1(scene, 0, 'equal')} color={INK} size={60}>=</Chip>
      <Lab x={cen(B, C, D)[0] - 6} y={cen(B, C, D)[1] + 40} size={64} color="#0a9a68" start={w1(scene, 1, 'thirty-six')}>36</Lab>
      <EqSplit x={1200} y={230} size={60} parts={[[T`\dfrac12 \times`, w1(scene, 1, 'half')], [T`72 =`, w1(scene, 1, 'seventy-two')], [T`36`, w1(scene, 1, 'thirty-six')]]} lastColor="#0a9a68" />
      <EqSplit x={1200} y={400} size={58} parts={[[T`\text{PMCD} =`, w1(scene, 2, 'shaded')], [T`\text{BCD}`, w1(scene, 2, 'b')], [T`{}\mathbin{-} \text{PBM}`, w1(scene, 2, 'cut')]]} />
      {void L2}
    </>
  );
};

// ---------- solution 1: the X at P ----------
const Cross: SceneComponent = ({ scene }) => {
  const g = G_FULL;
  const { A, B, C, D, M, P } = g;
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const pbm = wf(scene, 0, 'p b m'), pda = wf(scene, 0, 'p d a');
  const xw = w1(scene, 0, 'x');
  const par = w1(scene, 1, 'parallel');
  const angles = w1(scene, 1, 'angles'), match = w1(scene, 1, 'match'), mini = w1(scene, 1, 'mini');
  // ghost of PBM: turns half a circle about P (stays small, on stage), then grows x2 onto PDA
  const turn = ease(f, mini, 24), grow = ease(f, mini + 24, 12);
  const th = Math.PI * turn, kk = 1 + grow;
  const gh = [B, M].map((v): Pt => {
    const dx = (v[0] - P[0]) * kk, dy = (v[1] - P[1]) * kk;
    return [P[0] + dx * Math.cos(th) - dy * Math.sin(th), P[1] + dx * Math.sin(th) + dy * Math.cos(th)];
  });
  const ghostPts: Pt[] = [P, gh[0], gh[1]];
  const bpS = w1(scene, 3, 'b', 0);
  const tStart = w1(scene, 4, 'one');
  const nA = side(B, D, A);
  const bpMid = lerp(B, P, 0.5), pdMid = lerp(P, D, 0.5);
  const bmS = w1(scene, 2, 'b'), adS = w1(scene, 2, 'a');
  const bcEq = w1(scene, 2, 'equals');
  return (
    <>
      <Stage>
        <Base g={g} shade={INF} ticks={0} />
        <Fill pts={[P, B, M]} fill={AMB} op={0.42} start={pbm - 6} />
        <Fill pts={[P, D, A]} fill={VIO} op={0.3} start={pda - 6} />
        <Ring p={P} color={INK} r={44} start={xw} end={xw + 60} />
        {/* L2: parallel sides, matching angles, mini copy */}
        <Seg a={B} b={C} color={BLU} w={12} start={w1(scene, 1, 'b')} end={L3} />
        <Seg a={A} b={D} color={BLU} w={12} start={w1(scene, 1, 'a')} end={L3} />
        <Chevron a={B} b={C} color={BLU} start={par} end={L3} />
        <Chevron a={A} b={D} color={BLU} start={par} end={L3} />
        <Arc v={B} p1={D} p2={C} r={64} color={BLU} start={angles} end={L3} />
        <Arc v={D} p1={B} p2={A} r={64} color={BLU} start={angles} end={L3} />
        <Arc v={M} p1={B} p2={P} r={64} n={2} color={TEAL} start={match} end={L3} />
        <Arc v={A} p1={D} p2={P} r={64} n={2} color={TEAL} start={match} end={L3} />
        <Fill pts={ghostPts} stroke={AMB} sw={8} dash start={mini} end={L3 - 1} />
        {/* L3 */}
        <Seg a={B} b={M} color={AMB} w={14} start={bmS} end={L4} />
        <Seg a={A} b={D} color={VIO} w={14} start={adS} end={L4} />
        {/* L4 */}
        <Seg a={B} b={P} color={AMB} w={14} start={w1(scene, 3, 'b', 0)} />
        <Seg a={P} b={D} color={VIO} w={14} start={w1(scene, 3, 'p', 1)} />
        {/* L5: three equal parts of BD */}
        <Tick a={B} b={D} t={1 / 3} len={46} w={8} color={INK} start={tStart} />
        <Tick a={B} b={D} t={2 / 3} len={46} w={8} color={INK} start={tStart} />
      </Stage>
      <Labels g={g} />
      <Lab x={cen(P, B, M)[0] - 16} y={cen(P, B, M)[1] + 20} size={48} color="#b45309" start={pbm}>PBM</Lab>
      <Lab x={cen(P, D, A)[0] - 30} y={cen(P, D, A)[1]} size={48} color={VIO} start={pda}>PDA</Lab>
      <Chip x={1200} y={230} soft color={INK} start={xw} end={L2 + 30}>the X at P</Chip>
      <Chip x={1200} y={340} color={AMB} start={pbm} end={L2 + 30}>PBM</Chip>
      <Chip x={1200} y={450} color={VIO} start={pda} end={L2 + 30}>PDA</Chip>
      <Note x={1280} y={240} w={600} start={match + 6} end={L3} size={52} color={TEAL}>same angles</Note>
      <Note x={1280} y={330} w={600} start={mini + 6} end={L3} size={52} color="#b45309">a mini copy</Note>
      {/* L3 rows */}
      <EqSplit x={1260} y={230} size={58} end={L4} parts={[[T`BM =`, bmS], [T`\dfrac12 BC`, w1(scene, 2, 'half')]]} />
      <EqSplit x={1260} y={375} size={58} end={L4} parts={[[T`BC =`, bcEq], [T`AD`, w1(scene, 2, 'a')]]} />
      <EqSplit x={1260} y={485} size={58} end={L4} parts={[[T`BM =`, w1(scene, 2, 'b', 3)], [T`\dfrac12 AD`, w1(scene, 2, 'half', 1)]]} lastColor="#b45309" />
      {/* L4 row */}
      <EqSplit x={1200} y={250} size={60} parts={[[T`BP =`, bpS], [T`\dfrac12 PD`, w1(scene, 3, 'half', 1)]]} />
      {/* L5 */}
      <EqSplit x={1200} y={430} size={60} parts={[[T`BP : PD =`, tStart], [T`1 : 2`, w1(scene, 4, 'two')]]} lastColor="#0a9a68" />
      <FracTag x={bpMid[0] + nA[0] * 98} y={bpMid[1] + nA[1] * 98} n={1} d={3} color="#b45309" start={w1(scene, 4, 'third')} />
      <FracTag x={pdMid[0] + nA[0] * 98} y={pdMid[1] + nA[1] * 98} n={2} d={3} color={VIO} start={w1(scene, 4, 'thirds')} />
      {void L5}
    </>
  );
};

// ---------- solution 1: the corner ----------
const Corner: SceneComponent = ({ scene }) => {
  const g = G_FULL;
  const { A, B, C, D, M, P } = g;
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const nA = side(B, D, A);
  const bpMid = lerp(B, P, 0.5), pdMid = lerp(P, D, 0.5);
  const dbm = w1(scene, 0, 'd');
  const shares = w1(scene, 0, 'shares');
  const pbm = w1(scene, 2, 'p');
  const ans = L6 + 2;
  const centre = cen(P, M, C, D);
  return (
    <>
      <Stage>
        <Base g={g} shade={L6} shadeOp={0.25} ticks={0} />
        <Fill pts={[B, C, D]} fill={GRN} op={0.14} start={0} end={L6} />
        <Fill pts={[D, B, M]} stroke={AMB} dash sw={8} start={dbm} end={L6} />
        <Fill pts={[P, B, M]} fill={AMB} op={0.45} start={pbm} />
        <Tick a={B} b={D} t={1 / 3} len={46} w={8} start={0} />
        <Tick a={B} b={D} t={2 / 3} len={46} w={8} start={0} />
        <Seg a={B} b={M} color={AMB} w={14} start={w1(scene, 0, 'base')} end={L2} />
        <Ring p={D} color={GRN} r={40} start={shares} end={L2} />
        {/* L3: BP and BD on one line, corner M shared */}
        <Seg a={B} b={D} color={VIO} w={12} start={w1(scene, 2, 'bases')} end={L4} />
        <Seg a={B} b={P} color={AMB} w={16} start={w1(scene, 2, 'b', 1)} end={L4} />
        <Ring p={M} color={GRN} r={40} start={w1(scene, 2, 'share')} end={L4} />
      </Stage>
      <Labels g={g} />
      <Lab x={cen(B, C, D)[0] + 40} y={cen(B, C, D)[1] - 70} size={52} color="#0a9a68" start={0} end={L6}>BCD 36</Lab>
      <FracTag x={bpMid[0] + nA[0] * 98} y={bpMid[1] + nA[1] * 98} n={1} d={3} color="#b45309" start={0} />
      <FracTag x={pdMid[0] + nA[0] * 98} y={pdMid[1] + nA[1] * 98} n={2} d={3} color={VIO} start={0} />
      <Lab x={cen(D, B, M)[0] + 20} y={cen(D, B, M)[1] - 24} size={56} color="#b45309" start={w1(scene, 1, 'eighteen')} end={L6}>18</Lab>
      <Lab x={cen(P, B, M)[0] + 10} y={cen(P, B, M)[1] + 24} size={52} color="#7c2d12" start={w1(scene, 3, 'six')}>6</Lab>
      <EqSplit x={1200} y={230} size={60} parts={[[T`\dfrac12 \times`, w1(scene, 1, 'half', 2)], [T`36 =`, w1(scene, 1, 'thirty-six')], [T`18`, w1(scene, 1, 'eighteen')]]} />
      <EqSplit x={1200} y={395} size={60} parts={[[T`\dfrac13 \times`, w1(scene, 3, 'one', 1)], [T`18 =`, w1(scene, 3, 'eighteen')], [T`6`, w1(scene, 3, 'six')]]} />
      <EqSplit x={1200} y={575} size={60} parts={[[T`36 \mathbin{-} {}`, w1(scene, 4, 'thirty-six')], [T`6 =`, w1(scene, 4, 'six')], [T`30`, L6 + 2]]} lastColor={OK} />
      <Lab x={centre[0] - 10} y={centre[1] + 10} size={110} color={OK} start={ans} end={INF}>30</Lab>
      <ChoiceRow x={470} y={770} start={L6 + 2} greenAt={ans + 6} />
      <Chime start={lineEnd(scene, 5)} />
      {void f || void L3 || void L5}
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const g = G_SOL2;
  const { A, B, C, D, M, P } = g;
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const nA = side(B, D, A);
  const pdMid = lerp(P, D, 0.5);
  // foot of the perpendicular from A to line BC (extended)
  const u = unit(B, C);
  const tt = (A[0] - B[0]) * u[0] + (A[1] - B[1]) * u[1];
  const foot: Pt = [B[0] + u[0] * tt, B[1] + u[1] * tt];
  const slide = ease(f, L6 + w1(scene, 5, 'leaves') - L6, 22);
  const abmC = cen(A, B, M), apdC = cen(A, P, D);
  const X = 940;
  return (
    <>
      <Stage>
        <Base g={g} shade={0} ticks={0} />
        <Fill pts={[A, B, C, D]} fill={GRN} op={0.2} start={w1(scene, 0, 'all') - 6} end={w1(scene, 0, 'cut')} />
        <Fill pts={[A, B, M]} fill="#9aa3b5" op={0.5} start={wf(scene, 1, 'a b m') - 4} dx={0} dy={slide * 90} k={1 - slide} />
        <Fill pts={[A, P, D]} fill="#9aa3b5" op={0.5} start={wf(scene, 1, 'a p d') - 4} dx={-slide * 90} dy={0} k={1 - slide} />
        {/* L3: base BM on BC, height from A to line BC */}
        <Seg a={B} b={M} color={AMB} w={14} start={wf(scene, 2, 'b m') } end={L4} />
        <Seg a={B} b={foot} color="#9aa3b5" w={5} dash start={w1(scene, 2, 'reaches') - 8} end={L4 + 60} />
        <Seg a={A} b={foot} color={INK} w={6} dash start={w1(scene, 2, 'reaches') - 8} end={L4 + 60} />
        {/* L5 */}
        <Seg a={P} b={D} color={VIO} w={14} start={w1(scene, 4, 'p', 1)} end={L6} />
        <Fill pts={[A, B, D]} stroke={INK} dash sw={7} start={wf(scene, 4, 'a b d', 0)} end={L6} />
      </Stage>
      <Labels g={g} />
      <Lab x={lerp(cen(A, B, C, D), A, 0.3)[0]} y={lerp(cen(A, B, C, D), A, 0.3)[1]} size={110} color="#0a9a68" start={w1(scene, 0, 'seventy-two')} end={L2}>72</Lab>
      <Lab x={abmC[0] + 85} y={abmC[1] + 22 + slide * 90} size={48} color={INK} start={wf(scene, 1, 'a b m')} end={w1(scene, 3, 'eighteen')}>ABM</Lab>
      <Lab x={apdC[0] - 20 - slide * 90} y={apdC[1] + 0} size={48} color={INK} start={wf(scene, 1, 'a p d')} end={L6 + w1(scene, 5, 'leaves') - L6 + 18} halo={false}>APD</Lab>
      <Lab x={(A[0] + foot[0]) / 2 - 40} y={(A[1] + foot[1]) / 2 + 24} size={48} color={INK} start={w1(scene, 2, 'reaches')} end={L4 + 60}>height</Lab>
      <Lab x={abmC[0] + 85} y={abmC[1] + 22 + slide * 90} size={56} color={INK} start={w1(scene, 3, 'eighteen')} end={w1(scene, 5, 'leaves') + 18}>18</Lab>
      <FracTag x={pdMid[0] - nA[0] * 78} y={pdMid[1] - nA[1] * 78} n={2} d={3} color={VIO} start={w1(scene, 4, 'thirds')} end={L6} />
      <Lab x={lerp(A, B, 0.5)[0]} y={A[1] + 64} size={56} color={INK} start={w1(scene, 4, 'thirty-six')} end={L6} halo>ABD = 36</Lab>
      <Lab x={apdC[0] + 40} y={apdC[1] + 70} size={56} color={VIO} start={w1(scene, 4, 'twenty-four')} end={L6 + 40}>24</Lab>
      <Lab x={cen(P, M, C, D)[0]} y={cen(P, M, C, D)[1] - 30} size={110} color={OK} start={w1(scene, 5, 'thirty')}>30</Lab>
      {/* rows */}
      <EqSplit x={X} y={170} size={58} end={L5} parts={[[T`\dfrac12 \times`, w1(scene, 3, 'half')], [T`\dfrac12 =`, w1(scene, 3, 'half', 2)], [T`\dfrac14`, w1(scene, 3, 'quarter')]]} />
      <EqSplit x={X} y={325} size={58} end={L5} parts={[[T`\dfrac14 \times`, w1(scene, 3, 'quarter')], [T`72 =`, w1(scene, 3, 'seventy-two')], [T`18`, w1(scene, 3, 'eighteen')]]} />
      <EqSplit x={X} y={170} size={58} end={L6} parts={[[T`\dfrac23 \times`, w1(scene, 4, 'two', 1)], [T`36 =`, w1(scene, 4, 'thirty-six')], [T`24`, w1(scene, 4, 'twenty-four')]]} />
      <EqSplit x={X} y={190} size={58} parts={[[T`72`, w1(scene, 5, 'seventy-two')], [T`{}\mathbin{-} 18`, w1(scene, 5, 'minus')], [T`{}\mathbin{-} 24`, w1(scene, 5, 'minus', 1)], [T`= 30`, w1(scene, 5, 'thirty')]]} lastColor={OK} />
      <Note x={X} y={340} w={900} start={w1(scene, 6, 'when')} size={50} color={GRN}>When to use it: the leftover pieces are plain triangles</Note>
      {void L5}
    </>
  );
};

// ---------- traps ----------
const CW = 880, CH = 330;
const CARD_POS: Pt[] = [[50, 125], [990, 125], [50, 478], [990, 478]];
const TrapCard: React.FC<{ k: number; start: number; dimAt: number; value: string; children: React.ReactNode; hs?: number }> = ({ k, start, dimAt, value, children }) => {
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
  const f = useCurrentFrame();
  const S = 0.4;
  const geo = (k: number) => mkGeo(S, CARD_POS[k][0] + 30, CARD_POS[k][1] + 105);
  const g = [0, 1, 2, 3].map(geo);
  const RX = (k: number) => CARD_POS[k][0] + 450;
  const RY = (k: number) => CARD_POS[k][1] + 80;
  const st = [0, 2, 4, 6].map((i) => at(scene, i));
  const L = (i: number) => at(scene, i);
  // card 1: 36
  const g0 = g[0], g1 = g[1], g2 = g[2], g3 = g[3];
  const mid = lerp(g1.B, g1.D, 0.5);
  const lw = (i: number, tok: string, nth = 0) => w1(scene, i, tok, nth);
  const nB = side(g2.B, g2.D, g2.A);
  const p24 = lerp(g2.B, g2.D, 2 / 3);
  const bp2 = lerp(g2.B, p24, 0.5);
  const nB1 = side(g1.B, g1.D, g1.A);
  const bp1 = lerp(g1.B, g1.P, 0.5);
  return (
    <>
      <TrapCard k={0} start={st[0] + w1(scene, 0, 'thirty-six') - st[0] - 6} dimAt={L(2)} value="36">
        <Stage>
          <Base g={g0} shade={INF} />
          <Fill pts={[g0.B, g0.C, g0.D]} fill={RED} op={0.22} start={lw(0, 'triangle')} />
          <Fill pts={[g0.P, g0.B, g0.M]} fill={AMB} op={0.7} stroke={AMB} start={lw(1, 'small')} />
        </Stage>
        <Lab x={cen(g0.B, g0.C, g0.D)[0]} y={cen(g0.B, g0.C, g0.D)[1] - 20} size={52} color={RED} start={lw(0, 'thirty-six')}>36</Lab>
        <Lab x={cen(g0.P, g0.B, g0.M)[0] + 30} y={cen(g0.P, g0.B, g0.M)[1] + 50} size={52} color="#b45309" start={lw(1, 'six')}>6</Lab>
        <EqSplit x={RX(0)} y={RY(0) + 40} size={58} parts={[[T`36 \mathbin{-} {}`, lw(1, 'which')], [T`6 =`, lw(1, 'six')], [T`30`, lw(1, 'six') + 16]]} lastColor={OK} />
      </TrapCard>
      <TrapCard k={1} start={lw(2, 'twenty-seven') - 6} dimAt={L(4)} value="27">
        <Stage>
          <Base g={g1} shade={INF} />
          <Seg a={g1.A} b={g1.C} color={RED} w={5} dash start={lw(2, 'diagonals')} />
          <Dot p={mid} color={RED} r={13} start={lw(2, 'middle')} />
          <Dot p={lerp(g1.B, g1.D, 1 / 3)} color={OK} r={13} start={lw(3, 'third') - 6} />
        </Stage>
        <Lab x={CARD_POS[1][0] + 385} y={CARD_POS[1][1] + 46} size={48} color={RED} start={lw(2, 'put')}>if P were here</Lab>
        <EqSplit x={RX(1)} y={RY(1)} size={56} parts={[[T`\dfrac12 \times`, lw(3, 'half')], [T`18 =`, lw(3, 'eighteen')], [T`9`, lw(3, 'nine')]]} color={RED} />
        <EqSplit x={RX(1)} y={RY(1) + 140} size={56} parts={[[T`36 \mathbin{-} {}`, lw(3, 'minus')], [T`9 =`, lw(3, 'nine', 1)], [T`27`, lw(3, 'twenty-seven')]]} color={RED} />
        <Lab x={bp1[0] - nB1[0] * 64} y={bp1[1] - nB1[1] * 64} size={48} color={OK} start={lw(3, 'third')}>1/3</Lab>
      </TrapCard>
      <TrapCard k={2} start={lw(4, 'twenty-four') - 6} dimAt={L(6)} value="24">
        <Stage>
          <Base g={g2} shade={INF} />
          <Seg a={g2.A} b={p24} color={RED} w={5} dash start={lw(4, 'flipped')} />
          <Dot p={p24} color={RED} r={12} start={lw(4, 'flipped')} />
          <Dot p={g2.P} color={OK} r={12} start={lw(5, 'two')} />
        </Stage>
        <Lab x={CARD_POS[2][0] + 385} y={CARD_POS[2][1] + 46} size={48} color={RED} start={lw(4, 'flipped')}>if P were here</Lab>
        <Lab x={bp2[0] - nB[0] * 64} y={bp2[1] - nB[1] * 64} size={48} color={RED} start={lw(4, 'thirds')}>2/3</Lab>
        <EqSplit x={RX(2)} y={RY(2)} size={56} parts={[[T`\dfrac23 \times`, lw(5, 'two')], [T`18 =`, lw(5, 'eighteen')], [T`12`, lw(5, 'twelve')]]} color={RED} />
        <EqSplit x={RX(2)} y={RY(2) + 140} size={56} parts={[[T`36 \mathbin{-} {}`, lw(5, 'minus')], [T`12 =`, lw(5, 'twelve', 1)], [T`24`, lw(5, 'twenty-four')]]} color={RED} />
      </TrapCard>
      <TrapCard k={3} start={st[3] + 0} dimAt={INF} value="48">
        <Stage>
          <Base g={g3} shade={INF} />
          <Fill pts={[g3.A, g3.B, g3.M]} fill={AMB} op={0.4} start={lw(6, 'forgetting')} />
          <Fill pts={[g3.A, g3.P, g3.D]} fill="#9aa3b5" op={0.6} start={lw(6, 'away')} />
        </Stage>
        <Lab x={cen(g3.A, g3.B, g3.M)[0] + 40} y={cen(g3.A, g3.B, g3.M)[1] + 8} size={48} color="#b45309" start={lw(6, 'forgetting') + 14}>forgot!</Lab>
        <EqSplit x={RX(3)} y={RY(3) + 50} size={58} parts={[[T`72`, lw(6, 'seventy-two')], [T`{}\mathbin{-} 24`, lw(6, 'minus')], [T`= 48`, lw(6, 'twenty-four') + 16]]} color={RED} />
      </TrapCard>
      {void f || void st}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = G_VAR;
  const { A, B, C, D, M, P } = g;
  const L3 = at(scene, 2);
  const mS = w1(scene, 1, 'point');
  const seg = w1(scene, 2, 'a');
  const bmMid = lerp(B, M, 0.5);
  const nR = side(B, C, A);
  return (
    <>
      <Stage>
        <Base g={g} shade={w1(scene, 2, 'shape')} am={w1(scene, 2, 'crosses') - 6} bd={w1(scene, 2, 'diagonal')} />
        <Tick a={B} b={C} t={1 / 3} start={w1(scene, 1, 'two')} />
        <Tick a={B} b={C} t={2 / 3} start={w1(scene, 1, 'two')} />
        <Seg a={B} b={M} color={AMB} w={14} start={w1(scene, 1, 'thirds')} end={L3} />
      </Stage>
      <Labels g={g} names={['A', 'B', 'C', 'D']} />
      <Labels g={g} names={['M']} start={mS} />
      <Labels g={g} names={['P']} start={w1(scene, 2, 'p')} />
      <AreaLab g={g} n={90} start={w1(scene, 0, 'ninety')} />
      <FracTag x={bmMid[0] - nR[0] * 90 + 20} y={bmMid[1] - nR[1] * 90} n={2} d={3} color="#b45309" start={w1(scene, 1, 'thirds')} end={L3} />
      <QMark x={cen(P, M, C, D)[0]} y={cen(P, M, C, D)[1]} start={wf(scene, 2, 'shape')} size={130} />
      <QCard x={1180} y={170} w={700} start={0}>
        <VarText sz={48} s1={w1(scene, 0, 'your')} s2={at(scene, 1)} s3={at(scene, 2)} />
      </QCard>
      {void seg}
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = G_VAR;
  const { A, B, C, D, M, P } = g;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const ans = L5 + 2;
  const X = 1190;
  const tk = w1(scene, 1, 'two', 1);
  const centre = cen(P, M, C, D);
  return (
    <>
      <Stage>
        <Base g={g} shade={L5} />
        <Tick a={B} b={C} t={1 / 3} start={0} />
        <Tick a={B} b={C} t={2 / 3} start={0} />
        <Fill pts={[B, C, D]} fill={GRN} op={0.16} start={w1(scene, 0, 'triangle')} end={L5} />
        {[1, 2, 3, 4].map((k) => <Tick key={k} a={B} b={D} t={k / 5} len={46} w={8} start={tk + k * 4} />)}
        <Seg a={B} b={P} color={AMB} w={16} start={w1(scene, 1, 'b', 2)} />
        <Fill pts={[D, B, M]} stroke={AMB} dash sw={8} start={w1(scene, 2, 'd')} />
        <Fill pts={[P, B, M]} fill={AMB} op={0.45} start={w1(scene, 2, 'p')} />
      </Stage>
      <Labels g={g} />
      <Lab x={cen(B, C, D)[0] + 40} y={cen(B, C, D)[1] - 110} size={52} color="#0a9a68" start={w1(scene, 0, 'forty-five')} end={L5}>BCD 45</Lab>
      <Lab x={cen(D, B, M)[0] + 30} y={cen(D, B, M)[1] - 20} size={52} color="#b45309" start={w1(scene, 2, 'thirty')}>30</Lab>
      <Lab x={cen(P, B, M)[0] + 10} y={cen(P, B, M)[1] + 24} size={52} color="#7c2d12" start={w1(scene, 2, 'twelve')}>12</Lab>
      <Lab x={centre[0] + 60} y={centre[1] - 65} size={110} color={OK} start={ans}>33</Lab>
      <EqSplit x={X} y={170} size={58} parts={[[T`\dfrac12 \times`, w1(scene, 0, 'half')], [T`90 =`, w1(scene, 0, 'ninety')], [T`45`, w1(scene, 0, 'forty-five')]]} />
      <EqSplit x={X} y={335} size={58} end={L3} parts={[[T`BM =`, w1(scene, 1, 'b')], [T`\dfrac23 AD`, w1(scene, 1, 'two')]]} />
      <EqSplit x={X} y={490} size={58} end={L3} parts={[[T`BP : PD =`, w1(scene, 1, 'b', 1)], [T`2 : 3`, w1(scene, 1, 'two', 1)]]} />
      <EqSplit x={X} y={585} size={58} end={L3} parts={[[T`BP =`, w1(scene, 1, 'b', 2)], [T`\dfrac25 BD`, w1(scene, 1, 'two', 2)]]} />
      <EqSplit x={X} y={335} size={58} parts={[[T`\dfrac23 \times`, w1(scene, 2, 'two')], [T`45 =`, w1(scene, 2, 'forty-five')], [T`30`, w1(scene, 2, 'thirty')]]} />
      <EqSplit x={X} y={490} size={58} parts={[[T`\dfrac25 \times`, w1(scene, 2, 'two', 1)], [T`30 =`, w1(scene, 2, 'that')], [T`12`, w1(scene, 2, 'twelve')]]} />
      <EqSplit x={X} y={690} size={62} parts={[[T`45 \mathbin{-} {}`, w1(scene, 3, 'forty-five')], [T`12 =`, w1(scene, 3, 'twelve')], [T`33`, ans]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 4)} />
      {void L2 || void L3 || void L4 || void A}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = G_Q;
  const { A, B, C, D, M, P } = g;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const xw = w1(scene, 0, 'x');
  return (
    <>
      <Stage>
        <Base g={g} shade={INF} ticks={INF} />
        <Fill pts={[P, B, M]} fill={AMB} op={0.45} start={xw} />
        <Fill pts={[P, D, A]} fill={VIO} op={0.3} start={xw} />
        <Ring p={P} color={INK} r={40} start={xw} end={L2} />
        <Seg a={B} b={D} color={GRN} w={12} start={L2 + 8} />
        <Fill pts={[D, B, M]} stroke={AMB} dash sw={7} start={wf(scene, 1, 'compare bases') - 4} />
        <Seg a={B} b={M} color={AMB} w={14} start={wf(scene, 1, 'compare bases')} />
        <Seg a={B} b={P} color="#7c2d12" w={14} start={w1(scene, 1, 'bases', 0) + 20} />
      </Stage>
      <Labels g={g} />
      <QCard x={860} y={220} w={1000} start={0} sz={58}>
        The <span style={{ color: AMB }}>X at P</span> tells you how the diagonal splits.
      </QCard>
      <QCard x={860} y={480} w={1000} start={L2} sz={58}>
        Split into triangles along the diagonal, then compare bases with the same height.
      </QCard>
      <SignOff start={at(scene, 2, 0.1)} text="Stay curious!" />
      {void L3}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-half': Half,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the parallelogram with its two lines and the shaded piece. No answer, no choices.
export const Thumb: React.FC = () => {
  const g = mkGeo(0.6, 40, 110);
  const qc = cen(g.P, g.M, g.C, g.D);
  const { A, B, C, D, M, P } = g;
  const sh = pth([P, M, C, D]);
  const lab = (n: string, p: Pt, o: Pt) => (
    <div key={n} style={{ position: 'absolute', left: p[0] + o[0], top: p[1] + o[1], transform: 'translate(-50%, -50%)', fontSize: 64, fontWeight: 900, fontStyle: 'italic', color: INK, lineHeight: 1 }}>{n}</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Guess the', <span key="s" style={{ color: VIO }}>Green</span>, 'Piece!']}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg viewBox="0 0 660 560" style={{ position: 'absolute', inset: 0, width: 660, height: 560 }}>
          <path d={sh} fill={GRN} opacity={0.4} />
          <path d={pth([A, B, C, D])} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke={INK} strokeWidth={8} />
          <line x1={A[0]} y1={A[1]} x2={M[0]} y2={M[1]} stroke={INK} strokeWidth={8} />
          {[lerp(g.B, g.M, 0.5), lerp(g.M, g.C, 0.5)].map((p, i) => {
            const u = unit(i === 0 ? B : M, i === 0 ? M : C);
            return <line key={i} x1={p[0] - -u[1] * 20} y1={p[1] - u[0] * 20} x2={p[0] + -u[1] * 20} y2={p[1] + u[0] * 20} stroke={INK} strokeWidth={8} strokeLinecap="round" />;
          })}
        </svg>
        {lab('A', A, [-34, 24])}
        {lab('B', B, [34, 26])}
        {lab('C', C, [34, -26])}
        {lab('D', D, [-34, -26])}
        {lab('M', M, [38, 0])}
        {lab('P', P, [-6, 42])}
        <div style={{ position: 'absolute', left: 180, top: 470, background: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 60, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>Area 72</div>
        <div style={{ position: 'absolute', left: qc[0] - 55, top: qc[1] - 55, width: 110, height: 110, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
