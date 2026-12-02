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

export const SLUG = '2026-12-01-diagonal-fold-overlap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const EDGE = '#8d9ab3';
const SHADE = 'rgba(12, 194, 129, 0.35)';
const FLAP = 'rgba(60, 131, 246, 0.10)';

// ---------- word timing (words.json: [word, frame in line] per line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken phrase (words separated by single spaces, hyphens kept) in line i. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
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
type Mp = (p: Pt) => Pt;
const mkGeo = (ox: number, oy: number, W: number, H: number) => {
  const A: Pt = [ox, oy], B: Pt = [ox + W, oy], Cc: Pt = [ox + W, oy - H], D: Pt = [ox, oy - H];
  const dx = Cc[0] - A[0], dy = Cc[1] - A[1];
  const t = ((B[0] - A[0]) * dx + (B[1] - A[1]) * dy) / (dx * dx + dy * dy);
  const F: Pt = [A[0] + t * dx, A[1] + t * dy];
  const Bp: Pt = [2 * F[0] - B[0], 2 * F[1] - B[1]];
  const u = (A[1] - D[1]) / (A[1] - Bp[1]);
  const E: Pt = [A[0] + u * (Bp[0] - A[0]), D[1]];
  const M: Pt = [(A[0] + Cc[0]) / 2, (A[1] + Cc[1]) / 2];
  return { A, B, C: Cc, D, Bp, E, M, F };
};
type Geo = ReturnType<typeof mkGeo>;
const G = mkGeo(140, 760, 640, 360); // main figure, off scale on purpose (16:9)
const V = mkGeo(760, 760, 400, 250); // variant figure, off scale (8:5)
const VL = mkGeo(140, 760, 400, 250); // variant figure moved left for the answer scene

const pstr = (m: Mp, ...ps: Pt[]) => ps.map((p) => m(p).join(',')).join(' ');
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
/** Right-angle mark at vertex v between rays to p1 and p2 (frame px). */
const raPath = (m: Mp, v: Pt, p1: Pt, p2: Pt, sz = 34) => {
  const u1 = unit(v, p1), u2 = unit(v, p2);
  const a: Pt = [v[0] + u1[0] * sz, v[1] + u1[1] * sz];
  const b: Pt = [a[0] + u2[0] * sz, a[1] + u2[1] * sz];
  const c: Pt = [v[0] + u2[0] * sz, v[1] + u2[1] * sz];
  return `M ${m(a).join(' ')} L ${m(b).join(' ')} L ${m(c).join(' ')}`;
};
/** Angle arc at v from ray p1 to ray p2, drawn `p` (0..1) of the way. */
const arcPath = (m: Mp, v: Pt, p1: Pt, p2: Pt, r: number, p = 1) => {
  const a1 = Math.atan2(p1[1] - v[1], p1[0] - v[0]);
  let d = Math.atan2(p2[1] - v[1], p2[0] - v[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const e = a1 + d * p;
  const s: Pt = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const t: Pt = [v[0] + r * Math.cos(e), v[1] + r * Math.sin(e)];
  return `M ${m(s).join(' ')} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${m(t).join(' ')}`;
};
/** Little tick across a segment at fraction t. */
const tickPath = (m: Mp, a: Pt, b: Pt, t = 0.5, len = 14, off = 0) => {
  const u = unit(a, b);
  const c = lerp(a, b, t);
  const k: Pt = [c[0] + u[0] * off, c[1] + u[1] * off];
  const n: Pt = [-u[1], u[0]];
  return `M ${m([k[0] - n[0] * len, k[1] - n[1] * len]).join(' ')} L ${m([k[0] + n[0] * len, k[1] + n[1] * len]).join(' ')}`;
};
const bump = (f: number, starts: number[], dur = 26) =>
  starts.reduce((mx, s) => Math.max(mx, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / dur)))), 0);

// ---------- text helpers ----------
const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ fontWeight: 800 }}>{children}</i>;

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = INK, center = false,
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
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: INK }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** An empty answer slot that the value drops into at `drop`. */
const Slot: React.FC<{ start: number; drop: number; value: string; w?: number; size?: number }> = ({ start, drop, value, w = 150, size = 72 }) => {
  const f = useCurrentFrame();
  const p = f >= drop ? pop(f, drop) : 0;
  return (
    <span style={{ position: 'relative', display: 'inline-block', width: w, height: size * 1.25, verticalAlign: 'middle', opacity: ease(f, start, 8) }}>
      <span style={{ position: 'absolute', inset: 0, border: `5px dashed ${EDGE}`, borderRadius: 18, opacity: f >= drop ? 0 : 1 }} />
      {f >= drop && (
        <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: OK, transform: `translateY(${(1 - Math.min(1, p)) * -140}px) scale(${0.8 + 0.2 * p})`, opacity: ease(f, drop, 5) }}>{value}</span>
      )}
    </span>
  );
};

// ---------- the figure ----------
type PtName = 'A' | 'B' | 'C' | 'D' | 'E' | 'Bp' | 'M';
const ALL: Partial<Record<PtName, number>> = { A: 0, B: 0, C: 0, D: 0, E: 0, Bp: 0 };
const LBL_OFF: Record<PtName, Pt> = { A: [-46, 28], B: [46, 28], C: [46, -30], D: [-46, -30], E: [0, -48], Bp: [44, -34], M: [40, 36] };
type FigP = {
  g: Geo; s?: number; at?: Pt; ghost?: boolean; fold?: number; foldDur?: number;
  shade?: number; shadeEnd?: number; flash?: number[]; corner?: number; cornerCol?: string; dimAt?: number;
  pts?: Partial<Record<PtName, number>>; ab?: [string, number]; bc?: [string, number]; abPulse?: number[]; bcPulse?: number[]; note?: boolean;
  svg?: (m: Mp, f: number) => React.ReactNode; html?: (m: Mp, f: number) => React.ReactNode;
};
const Fig: React.FC<FigP> = ({ g, s = 1, at: org, ghost = false, fold = -1e6, foldDur = 60, shade = INF, shadeEnd = INF, flash = [], corner = INF, cornerCol = 'rgba(138,145,160,0.45)', dimAt = INF, pts = {}, ab, bc, abPulse = [], bcPulse = [], note = false, svg, html }) => {
  const f = useCurrentFrame();
  const o = org ?? g.A;
  const m: Mp = (p) => [o[0] + (p[0] - g.A[0]) * s, o[1] + (p[1] - g.A[1]) * s];
  const th = Math.PI * ease(f, fold, foldDur);
  const Bt: Pt = [g.F[0] + (g.B[0] - g.F[0]) * Math.cos(th), g.F[1] + (g.B[1] - g.F[1]) * Math.cos(th)];
  const dim = 1 - 0.55 * ease(f, dimAt, 14);
  const sh = shade < INF && f >= shade && f < shadeEnd ? ease(f, shade, 12) : 0;
  const fl = bump(f, flash, 30);
  const cn = corner < INF ? ease(f, corner, 12) : 0;
  const names = Object.keys(pts) as PtName[];
  const pos = (n: PtName): Pt => m(g[n]);
  const SW = 5;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={dim}>
          <polygon points={pstr(m, g.A, g.C, g.D)} fill="#fff" stroke={EDGE} strokeWidth={SW} strokeLinejoin="round" />
          {ghost && <polygon points={pstr(m, g.A, g.B, g.C)} fill="none" stroke={EDGE} strokeWidth={SW} strokeDasharray="14 12" strokeLinejoin="round" />}
          <polygon points={pstr(m, g.A, Bt, g.C)} fill={FLAP} stroke="#5b6b8c" strokeWidth={SW} strokeLinejoin="round" />
        </g>
        {cn > 0 && <polygon points={pstr(m, g.A, g.D, g.E)} fill={cornerCol} opacity={cn} />}
        {(sh > 0 || fl > 0) && <polygon points={pstr(m, g.A, g.C, g.E)} fill={SHADE} opacity={Math.max(sh, fl)} stroke={GRN} strokeWidth={fl > 0 ? 6 + 6 * fl : 0} strokeLinejoin="round" />}
        {svg?.(m, f)}
      </svg>
      {ab && <div style={{ position: 'absolute', left: (m(g.A)[0] + m(g.B)[0]) / 2, top: m(g.A)[1] + 56, transform: `translate(-50%,-50%) scale(${1 + 0.25 * bump(f, abPulse)})`, fontSize: 52, fontWeight: 900, color: bump(f, abPulse) > 0.05 ? VIO : INK, opacity: ease(f, ab[1], 8) }}>{ab[0]}</div>}
      {bc && <div style={{ position: 'absolute', left: m(g.B)[0] + 52, top: (m(g.B)[1] + m(g.C)[1]) / 2, transform: `translate(-50%,-50%) scale(${1 + 0.25 * bump(f, bcPulse)})`, fontSize: 52, fontWeight: 900, color: bump(f, bcPulse) > 0.05 ? VIO : INK, opacity: ease(f, bc[1], 8) }}>{bc[0]}</div>}
      {names.map((n) => {
        const q = pos(n);
        const off = LBL_OFF[n];
        return (
          <div key={n} style={{ position: 'absolute', left: q[0] + off[0], top: q[1] + off[1], transform: 'translate(-50%,-50%)', fontSize: 50, fontWeight: 800, fontStyle: 'italic', color: INK, opacity: ease(f, pts[n] ?? 0, 8) }}>{n === 'Bp' ? 'B′' : n}</div>
        );
      })}
      {note && <div style={{ position: 'absolute', left: m(g.B)[0] - m(g.A)[0] < 450 ? (m(g.A)[0] + m(g.B)[0]) / 2 + 40 : m(g.A)[0], top: m(g.A)[1] + 36, fontSize: 34, fontWeight: 700, color: C.muted }}>not to scale</div>}
      {html?.(m, f)}
    </>
  );
};

/** A KaTeX label centred on a figure point. */
const Tag: React.FC<{ p: Pt; tex: string; start: number; end?: number; color?: string; size?: number }> = ({ p, tex, start, end = INF, color = INK, size = 54 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(-50%,-50%) scale(${0.85 + 0.15 * ease(f, start, 10)})`, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 6, 6)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A line that draws itself from a to b. */
const Seg: React.FC<{ m: Mp; a: Pt; b: Pt; start: number; end?: number; color: string; w?: number; dash?: string; dur?: number }> = ({ m, a, b, start, end = INF, color, w = 9, dash, dur = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = lerp(a, b, ease(f, start, dur));
  const p0 = m(a), p1 = m(q);
  return <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, end - 6, 6)} />;
};
const Arc: React.FC<{ m: Mp; v: Pt; p1: Pt; p2: Pt; r: number; start: number; end?: number; color: string; w?: number; tick?: boolean; pulse?: number[] }> = ({ m, v, p1, p2, r, start, end = INF, color, w = 7, tick = false, pulse = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = ease(f, start, 14);
  const b = bump(f, pulse);
  const a1 = Math.atan2(p1[1] - v[1], p1[0] - v[0]);
  let d = Math.atan2(p2[1] - v[1], p2[0] - v[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const mid = a1 + d / 2;
  const tp = m([v[0] + (r - 14) * Math.cos(mid), v[1] + (r - 14) * Math.sin(mid)]);
  const tq = m([v[0] + (r + 14) * Math.cos(mid), v[1] + (r + 14) * Math.sin(mid)]);
  return (
    <g opacity={1 - ease(f, end - 6, 6)}>
      <path d={arcPath(m, v, p1, p2, r, k)} fill="none" stroke={color} strokeWidth={w + 5 * b} strokeLinecap="round" />
      {tick && k > 0.9 && <line x1={tp[0]} y1={tp[1]} x2={tq[0]} y2={tq[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />}
    </g>
  );
};
const RA: React.FC<{ m: Mp; v: Pt; p1: Pt; p2: Pt; start: number; end?: number; sz?: number; color?: string }> = ({ m, v, p1, p2, start, end = INF, sz = 34, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <path d={raPath(m, v, p1, p2, sz)} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="miter" opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))} />;
};
const Tk: React.FC<{ m: Mp; a: Pt; b: Pt; start: number; end?: number; color?: string; t?: number }> = ({ m, a, b, start, end = INF, color = VIO, t = 0.5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <path d={tickPath(m, a, b, t)} stroke={color} strokeWidth={7} strokeLinecap="round" opacity={ease(f, start, 8)} />;
};
const Dot: React.FC<{ m: Mp; p: Pt; start: number; color?: string; r?: number }> = ({ m, p, start, color = AMB, r = 12 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const q = m(p);
  return <circle cx={q[0]} cy={q[1]} r={r * Math.min(1.3, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} />;
};

// ---------- question card and the choice chips (value chips, no letters: A to E are points) ----------
const CHOICES = ['48', '72', '75', '84', '96'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 38px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Rectangle <I>ABCD</I> has {mk(m1, <><I>AB</I> = 16 and <I>BC</I> = 12</>)}. It is {mk(m2, <>folded along diagonal <I>AC</I></>)}, so corner <I>B</I> lands at <I>B′</I>. {mk(m3, <>Segment <I>AB′</I> crosses side <I>CD</I> at <I>E</I></>)}. {mk(m4, <>What is the area of the shaded triangle <I>ACE</I>, where the two layers overlap?</>)}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Per-scene word-timing lookup: L(line, 'phrase', nth, offset). */
const mkL = (scene: Scene) => (i: number, p: string, n = 0, off = 0) => wf(scene, i, p, n, off);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const two = L(0, 'two');
  const fold = L(0, 'along');
  return (
    <>
      <Fig g={G} ghost fold={fold} foldDur={58} shade={two} flash={[L(0, 'thick')]} pts={{ A: 0, B: 0, C: 0, D: 0 }} />
      <Label x={1330} y={300} start={fold + 8} end={two} size={56} color={C.muted}>fold along the diagonal</Label>
      <Chip x={1330} y={380} center start={two + 6} color={GRN} size={64}>2 layers thick</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const pulses = [L(5, 'forty-eight'), L(5, 'seventy-two'), L(5, 'seventy-five'), L(5, 'eighty-four'), L(5, 'ninety-six')];
  const trace = L(2, 'diagonal');
  const land = L(2, 'lands');
  const pt = L(3, 'point');
  return (
    <>
      <Fig g={G} ghost pts={ALL} ab={['16', 0]} bc={['12', 0]} abPulse={[L(1, 'sixteen')]} bcPulse={[L(1, 'twelve')]} shade={0} flash={[L(4, 'shaded'), L(4, 'where')]} note
        svg={(m, f) => (
          <>
            <Seg m={m} a={G.A} b={G.C} start={trace} end={land + 60} color={VIO} w={10} />
            <Seg m={m} a={G.B} b={G.Bp} start={land} end={land + 70} color={VIO} w={8} dash="16 12" dur={22} />
            <Dot m={m} p={G.E} start={pt} />
            {f >= pt && f < pt + 50 && <circle cx={m(G.E)[0]} cy={m(G.E)[1]} r={14 + (f - pt) * 1.2} fill="none" stroke={AMB} strokeWidth={5} opacity={1 - (f - pt) / 50} />}
          </>
        )} />
      <QCard x={900} y={130} w={980} sz={48} m1={L(1, 'has')} m2={L(2, 'folded')} m3={L(3, 'segment')} m4={L(4, 'what')} />
      <ChoiceRow x={900} y={680} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = mkL(scene);
  const tw = L(1, 'twelve');
  const travel = Math.min(1, Math.max(0, (f - tw) / 22));
  const bcPos: Pt = [G.B[0] + 52, (G.B[1] + G.C[1]) / 2];
  const tgt: Pt = [(G.Bp[0] + G.C[0]) / 2 + 50, (G.Bp[1] + G.C[1]) / 2 - 10];
  const tp = lerp(bcPos, tgt, ease(f, tw, 22));
  return (
    <>
      <Fig g={G} dimAt={L(0, 'so')} shade={0} flash={[L(0, 'triangle')]} pts={ALL} ab={['16', 0]} bc={['12', 0]} note
        svg={(m) => (
          <>
            <RA m={m} v={G.Bp} p1={G.C} p2={G.A} start={L(1, 'corner')} />
            <Seg m={m} a={G.Bp} b={G.C} start={L(1, 'stays')} color={VIO} w={9} dur={10} />
          </>
        )}
        html={() => (travel > 0 ? (
          <div style={{ position: 'absolute', left: tp[0], top: tp[1], transform: `translate(-50%,-50%) scale(${1 + 0.3 * Math.sin(Math.PI * travel)})`, fontSize: 52, fontWeight: 900, color: VIO }}>12</div>
        ) : null)} />
      <Chip x={900} y={190} start={L(0, 'two')} color={GRN} soft size={52}>two layers = triangle <I>ACE</I></Chip>
      <Chip x={900} y={310} start={L(0, 'we')} color={VIO} size={52}>its area = ?</Chip>
      <Chip x={900} y={470} start={L(1, 'a')} color={VIO} soft size={52}>fold keeps lengths and angles</Chip>
      <Label x={900} y={600} center={false} start={L(1, 'twelve')} size={52} color={VIO}><I>B′C</I> = 12</Label>
      <Label x={900} y={690} center={false} start={L(1, 'corner')} size={52} color={INK}>the corner at <I>B′</I> is square</Label>
    </>
  );
};

// ---------- pause card (question + choices + the figure, small) ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G} s={0.5} at={[100, 750]} shade={0} pts={ALL} ab={['16', 0]} bc={['12', 0]} />
    <QCard x={540} y={140} w={860} sz={48} />
    <ChoiceRow x={540} y={740} size={52} />
    <Countdown scene={scene} seconds={5} x={1670} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: equal angles ----------
const Angles: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const { A, B, C, D, E } = G;
  const flipAt = L(0, 'onto');
  const par = L(1, 'parallel');
  const zStart = L(1, 'they');
  const eq = L(2, 'equal');
  return (
    <>
      <Fig g={G} ghost shade={0} pts={ALL} ab={['16', 0]} bc={['12', 0]} flash={[eq, L(2, 'both')]}
        svg={(m) => (
          <>
            <Arc m={m} v={A} p1={B} p2={C} r={110} start={L(0, 'angle')} color={VIO} tick />
            <Arc m={m} v={A} p1={C} p2={E} r={110} start={flipAt} color={VIO} tick pulse={[eq]} />
            <Seg m={m} a={A} b={B} start={L(1, 'a')} end={zStart} color={AMB} w={11} />
            <Seg m={m} a={D} b={C} start={L(1, 'd')} end={zStart} color={AMB} w={11} />
            <Seg m={m} a={D} b={C} start={zStart} end={L(2, 'so') - 4} color={AMB} w={12} dur={8} />
            <Seg m={m} a={C} b={A} start={zStart + 8} end={L(2, 'so') - 4} color={AMB} w={12} dur={8} />
            <Seg m={m} a={A} b={B} start={zStart + 16} end={L(2, 'so') - 4} color={AMB} w={12} dur={8} />
            <Arc m={m} v={C} p1={A} p2={E} r={110} start={L(1, 'angle', 1)} color={VIO} tick pulse={[eq]} />
            <Seg m={m} a={E} b={A} start={L(3, 'so')} color={INK} w={9} dur={10} />
            <Tk m={m} a={E} b={A} start={L(3, 'equals')} color={VIO} />
            <Tk m={m} a={E} b={C} start={L(3, 'c')} color={VIO} />
          </>
        )}
        html={(m) => {
          const mAB = m(lerp(A, B, 0.5)), mDC = m(lerp(D, C, 0.5));
          return (
            <>
              <Tag p={[mAB[0], mAB[1] - 34]} tex={T`\blacktriangleright\blacktriangleright`} start={par} end={zStart} color={AMB} size={48} />
              <Tag p={[mDC[0], mDC[1] - 34]} tex={T`\blacktriangleright\blacktriangleright`} start={par} end={zStart} color={AMB} size={48} />
            </>
          );
        }} />
      <Eq x={940} y={180} start={flipAt} tex={T`\angle CAB = \angle CAE`} color={VIO} />
      <Eq x={940} y={290} start={L(1, 'matches')} tex={T`\angle CAB = \angle ACE`} color={VIO} />
      <Chip x={1550} y={296} start={L(1, 'z')} color={AMB} soft size={52}>Z shape</Chip>
      <Eq x={940} y={400} start={eq} tex={T`\angle CAE = \angle ACE`} color={VIO} />
      <EqSplit x={940} y={510} parts={[[T`EA =`, L(3, 'equals')], [T`EC`, L(3, 'c')]]} />
      <Chip x={940} y={650} start={L(3, 'isosceles')} color={GRN} size={64}>isosceles!</Chip>
    </>
  );
};

// ---------- solution 1: Pythagoras ----------
const Pyth: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const { A, C, D, E } = G;
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const de: Pt = [(D[0] + E[0]) / 2, D[1] + 44];
  const ec: Pt = [(E[0] + C[0]) / 2, E[1] + 44];
  const ea: Pt = [(A[0] + E[0]) / 2 + 100, (A[1] + E[1]) / 2 + 16];
  const ad: Pt = [D[0] - 52, (A[1] + D[1]) / 2];
  const sevenDE = L(5, 'seven', 1);
  const sum = L(4, 'one', 1);
  return (
    <>
      <Fig g={G} ghost shade={0} pts={ALL} ab={['16', 0]} bc={['12', 0]} corner={L(1, 'triangle')} cornerCol="rgba(245,159,10,0.22)"
        svg={(m) => (
          <>
            <RA m={m} v={D} p1={E} p2={A} start={L(1, 'right')} />
          </>
        )}
        html={(m) => (
          <>
            <Tag p={m(de)} tex="t" start={L(0, 't')} end={sevenDE} color={VIO} />
            <Tag p={m(de)} tex={T`\dfrac{7}{2}`} start={sevenDE} color={VIO} />
            <Tag p={m(ec)} tex={T`16 - t`} start={L(0, 'sixteen')} end={L(5, 'twenty-five')} color={VIO} />
            <Tag p={m(ec)} tex={T`\dfrac{25}{2}`} start={L(5, 'twenty-five')} color={OK} />
            <Tag p={m(ea)} tex={T`16 - t`} start={L(0, 'sixteen', 1)} color={VIO} />
            <Tag p={m(ad)} tex="12" start={L(1, 'twelve')} color={AMB} />
          </>
        )} />
      <EqSplit x={940} y={170} end={L6} parts={[[T`t^2 +`, L(2, 't')], [T`144`, L(2, 'one')], [T`= (16 - t)^2`, L(2, 'equals')]]} />
      <EqSplit x={940} y={280} end={L6} parts={[[T`(16 - t)^2 =`, L(3, 'multiply')], [T`256`, L(3, 'two')], [T`- 32t`, L(3, 'thirty-two')], [T`+ t^2`, L(3, 'plus')]]} />
      <Eq x={940} y={390} start={L5 + 4} end={L(4, 'cancels')} tex={T`t^2 + 144 = 256 - 32t + t^2`} />
      <Eq x={940} y={390} start={L(4, 'cancels')} end={L6} tex={T`\cancel{t^2} + 144 = 256 - 32t + \cancel{t^2}`} />
      <EqSplit x={940} y={500} end={L6} parts={[[T`32t =`, L(4, 'thirty-two')], [T`256 -`, L(4, 'two')], [T`144`, L(4, 'one')]]} />
      <EqSplit x={940} y={610} end={L6} parts={[[T`256 - 144 =`, sum - 6], [T`112`, sum + 6]]} />
      <EqSplit x={940} y={720} end={L6} parts={[[T`32t = 112`, sum + 22]]} />
      <EqSplit x={940} y={200} parts={[[T`t = \dfrac{112}{32}`, L(5, 'one')], [T`= \dfrac{7}{2}`, L(5, 'seven')]]} />
      <EqSplit x={940} y={400} parts={[[T`EC = 16 -`, L(5, 'e', 1)], [T`\dfrac{7}{2} =`, L(5, 'seven', 2)], [T`\dfrac{25}{2}`, L(5, 'twenty-five')]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: the area ----------
const Area: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const { A, C, D, E } = G;
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  return (
    <>
      <Fig g={G} ghost shade={0} pts={ALL} ab={['16', 0]} bc={['12', 0]} flash={[L3]}
        svg={(m) => (
          <>
            <Seg m={m} a={E} b={C} start={L(0, 'base')} color={VIO} w={14} />
            <Seg m={m} a={A} b={D} start={L(0, 'height')} color={AMB} w={9} dash="16 12" dur={22} />
            <RA m={m} v={D} p1={E} p2={A} start={L(0, 'height')} />
          </>
        )}
        html={(m) => {
          const q = m([D[0], (A[1] + D[1]) / 2]);
          return (
            <>
              <Label x={q[0] - 52} y={q[1] - 30} start={L(0, 'height')} size={50} color={AMB} rot={-90}>height 12</Label>
            </>
          );
        }} />
      <Label x={940} y={170} center={false} start={L(0, 'base')} end={L2} size={56} color={VIO}>base <I>EC</I></Label>
      <Label x={940} y={270} center={false} start={L(0, 'height')} end={L2} size={56} color={AMB}>height <I>AD</I> = 12</Label>
      <EqSplit x={940} y={340} size={72} parts={[[T`\dfrac12 \times`, L(1, 'one')], [T`\dfrac{25}{2} \times`, L(1, 'twenty-five')], [T`12`, L(1, 'twelve')], [T`=`, L(1, 'area')], [<Slot key="s" start={L(1, 'area')} drop={L3} value="75" />, L(1, 'area')]]} />
      <ChoiceRow x={940} y={620} size={60} start={L3} greenAt={L3 + 2} />
      <Confetti x={1400} y={520} start={L3 + 4} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the diagonal as the base ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const { A, C, D, E, M } = G;
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const mAM = lerp(A, M, 0.5), mMC = lerp(M, C, 0.5);
  const nrm: Pt = [0.49, 0.87];
  const mEM = lerp(E, M, 0.5);
  return (
    <>
      <Fig g={G} ghost shade={0} pts={{ ...ALL, M: L(0, 'm') }} ab={['16', 0]} bc={['12', 0]}
        svg={(m) => (
          <>
            <Tk m={m} a={E} b={A} start={0} color={VIO} />
            <Tk m={m} a={E} b={C} start={0} color={VIO} />
            <Dot m={m} p={M} start={L(0, 'm')} color={VIO} />
            <Tk m={m} a={A} b={M} start={L(0, 'middle')} color={GRN} />
            <Tk m={m} a={M} b={C} start={L(0, 'middle')} color={GRN} />
            <Seg m={m} a={E} b={M} start={L(1, 'to')} color={GRN} w={10} dur={16} />
            <RA m={m} v={M} p1={E} p2={C} start={L(1, 'right')} />
            <Seg m={m} a={E} b={C} start={L(3, 'c')} end={L5} color={GRN} w={10} />
            <Seg m={m} a={C} b={M} start={L(3, 'c')} end={L5} color={GRN} w={10} />
            <Seg m={m} a={M} b={E} start={L(3, 'c')} end={L5} color={GRN} w={10} />
            <Seg m={m} a={C} b={D} start={L(3, 'c', 1)} end={L5} color={VIO} w={8} />
            <Seg m={m} a={D} b={A} start={L(3, 'c', 1, 8)} end={L5} color={VIO} w={8} />
            <Seg m={m} a={A} b={C} start={L(3, 'c', 1, 16)} end={L5} color={VIO} w={8} />
            <RA m={m} v={D} p1={E} p2={A} start={L(3, 'right')} end={L5} />
            <Arc m={m} v={C} p1={A} p2={D} r={120} start={L(3, 'share')} end={L5} color={AMB} />
          </>
        )}
        html={(m) => (
          <>
            <Label x={m(mEM)[0] + 30} y={m(mEM)[1] - 62} center={false} start={L(1, 'height')} end={L(4, 'fifteen')} size={50} color={GRN}>height</Label>
            <Tag p={[m(mEM)[0] + 90, m(mEM)[1] - 30]} tex={T`\dfrac{15}{2}`} start={L(4, 'fifteen')} color={GRN} size={52} />
            <Tag p={m([mAM[0] + nrm[0] * 54, mAM[1] + nrm[1] * 54])} tex="20" start={L(2, 'twenty')} color={VIO} />
            <Tag p={m([mMC[0] + nrm[0] * 54, mMC[1] + nrm[1] * 54])} tex="10" start={L(2, 'ten')} color={VIO} />
          </>
        )} />
      <EqSplit x={940} y={170} end={L4} parts={[[T`AC^2 =`, L(2, 'squared')], [T`144 +`, L(2, 'one')], [T`256`, L(2, 'two')], [T`= 400`, L(2, 'four')]]} />
      <EqSplit x={940} y={280} end={L4} parts={[[T`AC =`, L(2, 'so')], [T`20`, L(2, 'twenty')]]} />
      <EqSplit x={940} y={390} end={L4} parts={[[T`MC =`, L(2, 'and')], [T`10`, L(2, 'ten')]]} />
      <Eq x={940} y={180} start={L(3, 'same')} end={L5} tex={T`\triangle CME \sim \triangle CDA`} />
      <Chip x={940} y={310} start={L(3, 'same')} end={L5} color={GRN} size={56}>same shape!</Chip>
      <EqSplit x={940} y={130} end={L6} parts={[[T`\dfrac{ME}{MC} = \dfrac{DA}{DC}`, L(4, 'in')]]} />
      <EqSplit x={940} y={330} end={L6} parts={[[T`\dfrac{DA}{DC} =`, L(4, 'd', 1)], [T`\dfrac{12}{16} =`, L(4, 'twelve')], [T`\dfrac{3}{4}`, L(4, 'three')]]} />
      <EqSplit x={940} y={510} end={L6} parts={[[T`ME = \dfrac{3}{4} \times`, L(4, 'so')], [T`10 =`, L(4, 'ten')], [T`\dfrac{15}{2}`, L(4, 'fifteen')]]} />
      <EqSplit x={940} y={240} end={L7} lastColor={OK} parts={[[T`\dfrac12 \times`, L(5, 'one')], [T`20 \times`, L(5, 'twenty')], [T`\dfrac{15}{2}`, L(5, 'fifteen')], [T`= 75`, L(5, 'seventy-five')]]} />
      <Chip x={940} y={190} start={L7} color={VIO} size={60}>When to use it</Chip>
      <Label x={940} y={330} center={false} start={L(6, 'the')} size={56}>the diagonal is a whole number</Label>
      <Label x={940} y={430} center={false} start={L(6, 'twenty')} size={56} color={GRN}>here: <I>AC</I> = 20</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const { A, C, D, E, Bp } = G;
  const X = 600;
  const S = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const hdr = (val: string, s: number, e: number) => <Chip x={X + 40} y={170} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const mid: Pt = lerp(D, C, 0.5);
  const slide = L(7, 'middle');
  const dnt = L(7, "doesn't");
  return (
    <>
      <Fig g={G} s={0.55} at={[100, 760]} shade={0} pts={ALL} corner={L(1, 'corner')}
        svg={(m, f) => {
          const q = lerp(E, mid, ease(f, slide, 20));
          return (
            <>
              {f < S[3] && <polygon points={pstr(m, A, C, D)} fill="rgba(239,67,67,0.16)" opacity={ease(f, 0, 12)} />}
              {f >= L(6, 'triangle') && f < S[7] && <polygon points={pstr(m, C, Bp, E)} fill="rgba(245,159,10,0.28)" />}
              <Seg m={m} a={E} b={C} start={L(6, 'long')} end={S[7]} color={RED} w={10} />
              <RA m={m} v={Bp} p1={C} p2={E} start={L(6, 'prime')} end={S[7]} sz={60} />
              {f >= slide && f < dnt + 16 && (
                <>
                  <line x1={m(A)[0]} y1={m(A)[1]} x2={m(q)[0]} y2={m(q)[1]} stroke={RED} strokeWidth={6} strokeDasharray="12 10" />
                  <circle cx={m(q)[0]} cy={m(q)[1]} r={13} fill={RED} />
                </>
              )}
            </>
          );
        }}
        html={(m) => (
          <>
            <Tag p={m([lerp(E, C, 0.5)[0], E[1] + 96])} tex={T`12?`} start={L(5, 'twelve')} end={S[7]} color={RED} size={52} />
            <Tag p={[m(Bp)[0] + 82, (m(Bp)[1] + m(C)[1]) / 2 - 36]} tex="12" start={L(5, 'prime')} end={S[7]} color={VIO} size={52} />
            <Tag p={m(lerp(D, mid, 0.5))} tex="8" start={L(7, 'd')} end={dnt + 16} color={RED} size={52} />
            <Tag p={m(lerp(mid, C, 0.5))} tex="8" start={L(7, 'd')} end={dnt + 16} color={RED} size={52} />
          </>
        )} />
      <Card x={X} y={150} w={1280} h={680} start={0} />
      {hdr('96', 0, S[3])}
      <Label x={X + 40} y={280} center={false} start={L(0, 'half')} end={S[3]} size={52}>half the rectangle = triangle <I>ACD</I></Label>
      <Chip x={X + 40} y={370} start={L(0, 'but')} end={S[3]} color={AMB} soft size={52}>not all of it is 2 layers</Chip>
      <Chip x={X + 40} y={458} start={L(1, 'just')} end={S[3]} color={C.muted} soft size={52}>corner <I>ADE</I>: 1 layer</Chip>
      <EqSplit x={X + 40} y={545} end={S[3]} parts={[[T`\dfrac12 \times`, L(1, 'one', 1)], [T`\dfrac72 \times`, L(1, 'seven')], [T`12`, L(1, 'twelve')], [T`= 21`, L(1, 'twenty-one')]]} />
      <EqSplit x={X + 40} y={700} end={S[3]} lastColor={OK} parts={[[T`96 - 21 =`, L(2, 'ninety-six')], [T`75`, L(2, 'seventy-five')]]} />
      <Chip x={X + 700} y={708} start={L(2, 'third')} end={S[3]} color={VIO} soft size={52}>a third way</Chip>
      {hdr('84', S[3], S[5])}
      <EqSplit x={X + 40} y={290} end={S[5]} parts={[[T`96 - 84 =`, L(3, 'would')], [T`12`, L(3, 'twelve')]]} />
      <Label x={X + 520} y={300} center={false} start={L(3, 'one-layer')} end={S[5]} size={52} color={C.muted}>the one-layer corner</Label>
      <EqSplit x={X + 40} y={400} end={S[5]} parts={[[T`\dfrac12 \times`, L(4, 'one')], [T`DE \times`, L(4, 'd')], [T`12 =`, L(4, 'twelve')], [T`12`, L(4, 'twelve', 1)]]} />
      <EqSplit x={X + 40} y={570} end={S[5]} color={RED} parts={[[T`DE = 2`, L(4, 'two', 1)]]} />
      <Strike x={X + 30} y={602} w={230} start={L(4, 'but')} end={S[5]} />
      <EqSplit x={X + 480} y={570} end={S[5]} color={OK} parts={[[T`DE = \dfrac{7}{2}`, L(4, 'seven')]]} />
      {hdr('72', S[5], S[7])}
      <EqSplit x={X + 40} y={290} end={S[7]} color={RED} parts={[[T`\dfrac12 \times`, L(5, 'one')], [T`12 \times`, L(5, 'twelve', 1)], [T`12`, L(5, 'twelve', 2)], [T`= 72`, L(5, 'twelve', 2, 24)]]} />
      <Label x={X + 40} y={440} center={false} start={L(5, 'took')} end={S[7]} size={52} color={RED}><I>EC</I> taken as 12?</Label>
      <Strike x={X + 30} y={354} w={560} start={L(6, 'longer')} end={S[7]} />
      <Label x={X + 40} y={530} center={false} start={L(6, 'long')} end={S[7]} size={52} color={VIO}><I>EC</I> is the longest side</Label>
      <Eq x={X + 40} y={620} start={L(6, 'longer')} end={S[7]} tex={T`EC > 12`} />
      {hdr('48', S[7], INF)}
      <EqSplit x={X + 40} y={290} color={RED} parts={[[T`\dfrac12 \times`, L(7, 'one')], [T`8 \times`, L(7, 'eight')], [T`12`, L(7, 'twelve')], [T`= 48`, L(7, 'twelve', 0, 14)]]} />
      <Label x={X + 40} y={450} center={false} start={slide} size={52} color={RED}><I>E</I> at the middle of <I>DC</I></Label>
      <Strike x={X + 30} y={348} w={470} start={dnt} />
      <Label x={X + 40} y={560} center={false} start={dnt} size={52} color={C.muted}>but <I>E</I> is not there</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const fold = L(1, 'along');
  return (
    <>
      <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Fig g={V} fold={fold} foldDur={40} ghost shade={L(1, 'triangle')} pts={{ A: 0, B: 0, C: 0, D: 0, E: fold + 44, Bp: fold + 44 }} ab={['8', L(0, 'eight')]} bc={['4', L(0, 'four')]} note />
      <Chip x={1560} y={420} center start={L(1, "what's")} color={VIO} size={56}>Area of <I>ACE</I> = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={V} s={0.9} at={[160, 750]} shade={0} pts={ALL} ab={['8', 0]} bc={['4', 0]} />
    <div style={{ position: 'absolute', left: 60, top: 140, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 38px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36 }}>
      Rectangle <I>ABCD</I> has <I>AB</I> = 8 and <I>BC</I> = 4. Fold it along <I>AC</I> again. What is the area of the overlap, triangle <I>ACE</I>?
    </div>
    <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const { A, C, D, E } = VL;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const de: Pt = [(D[0] + E[0]) / 2, D[1] + 40];
  const ec: Pt = [(E[0] + C[0]) / 2, E[1] + 40];
  const ea: Pt = [(A[0] + E[0]) / 2 + 105, (A[1] + E[1]) / 2 + 10];
  const X = 720;
  return (
    <>
      <Fig g={VL} shade={0} pts={ALL} ab={['8', 0]} bc={['4', 0]}
        svg={(m) => (
          <>
            <Tk m={m} a={E} b={A} start={L(0, 'equal')} color={VIO} />
            <Tk m={m} a={E} b={C} start={L(0, 'c')} color={VIO} />
            <Seg m={m} a={E} b={C} start={L(3, 'base')} color={GRN} w={14} />
            <Seg m={m} a={A} b={D} start={L(3, 'height')} color={AMB} w={9} dash="16 12" dur={20} />
            <RA m={m} v={D} p1={E} p2={A} start={L(3, 'height')} />
          </>
        )}
        html={(m) => {
          const q = m([D[0], (A[1] + D[1]) / 2]);
          return (
            <>
              <Tag p={m(de)} tex="t" start={L(0, 't')} end={L(2, 'three')} color={VIO} />
              <Tag p={m(de)} tex="3" start={L(2, 'three')} color={OK} />
              <Tag p={m(ea)} tex={T`8 - t`} start={L(0, 'eight')} color={VIO} />
              <Tag p={[m(ec)[0], m(ec)[1] - 80]} tex="5" start={L(2, 'five')} color={OK} />
              <Label x={q[0] - 52} y={q[1] - 30} start={L(3, 'four')} size={50} color={AMB} rot={-90}>height 4</Label>
            </>
          );
        }} />
      <EqSplit x={X} y={170} end={L2} parts={[[T`EA =`, L(0, 'equal')], [T`EC`, L(0, 'c')]]} />
      <EqSplit x={X} y={290} end={L2} parts={[[T`EA =`, L(0, 'so')], [T`8 - t`, L(0, 'eight')]]} />
      <EqSplit x={X} y={170} end={L3} parts={[[T`t^2 +`, L(1, 't')], [T`16`, L(1, 'sixteen')], [T`= (8 - t)^2`, L(1, 'equals')]]} />
      <EqSplit x={X} y={290} end={L3} parts={[[T`(8 - t)^2 =`, L(1, "that's")], [T`64`, L(1, 'sixty-four')], [T`- 16t`, L(1, 'sixteen', 1)], [T`+ t^2`, L(1, 'plus', 1)]]} />
      <Eq x={X} y={170} start={L3 + 4} end={L(2, 'cancels')} tex={T`t^2 + 16 = 64 - 16t + t^2`} />
      <Eq x={X} y={170} start={L(2, 'cancels')} end={L4} tex={T`\cancel{t^2} + 16 = 64 - 16t + \cancel{t^2}`} />
      <EqSplit x={X} y={280} end={L4} parts={[[T`16t =`, L(2, 'sixteen')], [T`48`, L(2, 'forty-eight')]]} />
      <EqSplit x={X} y={390} end={L4} parts={[[T`t =`, L(2, 'so')], [T`3`, L(2, 'three')]]} />
      <EqSplit x={X} y={500} end={L4} lastColor={OK} parts={[[T`EC = 8 -`, L(2, 'c')], [T`3 =`, L(2, 'three', 1)], [T`5`, L(2, 'five')]]} />
      <EqSplit x={X} y={260} size={72} parts={[[T`\dfrac12 \times`, L(3, 'one')], [T`5 \times`, L(3, 'five', 1)], [T`4`, L(3, 'four', 1)], [T`=`, L(3, 'makes')], [<Slot key="s" start={L(3, 'makes')} drop={L5} value="10" w={140} />, L(3, 'makes')]]} />
      <Confetti x={1450} y={600} start={L5 + 4} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const ZIcon: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 150, top: 210, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={240} height={240}>
      <polyline points="30,40 210,40 30,200 210,200" fill="none" stroke={VIO} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const L2 = at(scene, 1);
  return (
    <>
      <ZIcon start={L(0, 'a')} end={L2} />
      <Label x={1010} y={190} start={L(0, 'a')} end={L2} size={72} weight={900}>A fold copies an angle</Label>
      <Chip x={1010} y={330} center start={L(0, 'parallel')} end={L2} color={AMB} soft size={60}>+ parallel sides</Chip>
      <Chip x={1010} y={480} center start={L(0, 'isosceles')} end={L2} color={GRN} size={64}>isosceles triangle</Chip>
      <Label x={960} y={200} start={L(1, 'pythagoras')} size={72} weight={900} color={VIO}>Pythagoras → the hidden length</Label>
      <Chip x={960} y={380} center start={L(1, 'one')} color={GRN} soft size={64}><Tex tex={T`\text{then } \dfrac12 \times \text{base} \times \text{height}`} size={64} color={GRN} /></Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy creasing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-angles': Angles,
  'sol1-pyth': Pyth,
  'sol1-area': Area,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the folded rectangle with a "?" in the overlap. No answer, no choices.
export const Thumb: React.FC = () => {
  const g = mkGeo(70, 520, 520, 292);
  const m: Mp = (p) => p;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Two Layers', <span key="u" style={{ color: RED }}>Thick?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg style={{ position: 'absolute', left: -640, top: -80 }} width={1280} height={720}>
          <g transform="translate(640 80)">
            <polygon points={pstr(m, g.A, g.C, g.D)} fill="#fff" stroke={EDGE} strokeWidth={8} strokeLinejoin="round" />
            <polygon points={pstr(m, g.A, g.B, g.C)} fill="none" stroke={EDGE} strokeWidth={6} strokeDasharray="16 12" strokeLinejoin="round" />
            <polygon points={pstr(m, g.A, g.Bp, g.C)} fill={FLAP} stroke="#5b6b8c" strokeWidth={8} strokeLinejoin="round" />
            <polygon points={pstr(m, g.A, g.C, g.E)} fill={SHADE} stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
          </g>
        </svg>
        <div style={{ position: 'absolute', left: 270, top: 262, fontSize: 110, fontWeight: 900, color: VIO }}>?</div>
        <div style={{ position: 'absolute', left: (g.A[0] + g.B[0]) / 2 - 36, top: 536 - 40, fontSize: 54, fontWeight: 900 }}>16</div>
        <div style={{ position: 'absolute', left: g.B[0] + 14, top: (g.B[1] + g.C[1]) / 2 - 36, fontSize: 54, fontWeight: 900 }}>12</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
