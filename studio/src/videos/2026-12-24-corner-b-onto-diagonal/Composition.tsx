import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-corner-b-onto-diagonal';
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
const FLAP = 'rgba(60, 131, 246, 0.14)';

// ---------- line timing (no words.json: a spoken phrase is placed by its share of the line's characters) ----------
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const l = s.lines[i];
  const t = l.text.replace(/<[^>]*>/g, '').toLowerCase();
  const p = phrase.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = t.indexOf(p, idx + 1);
    if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  }
  return l.from + Math.round(4 + (l.frames - 24) * (idx / t.length)) + off;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const mkL = (scene: Scene) => (i: number, p: string, n = 0, off = 0) => wf(scene, i, p, n, off);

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

type Pt = [number, number];
type Mp = (p: Pt) => Pt;

// ---------- geometry: units, y up; A bottom left, B bottom right, C top right, D top left ----------
type Cfg = { W: number; H: number; s: number; ax: number; ay: number };
const mkG = (c: Cfg) => {
  const AC = Math.hypot(c.W, c.H);
  const Bp: Pt = [(c.W * c.W) / AC, (c.W * c.H) / AC];
  return {
    ...c, AC, Bp,
    eT: (c.W * (AC - c.W)) / c.H, // true E height (BE)
    eF: 0.55 * c.H, // flat sheet: E drawn off scale on purpose
    fl: [c.W * 0.45, c.H * 0.45] as Pt, // flat B′ dot on the diagonal
    mp: ((p: Pt) => [c.ax + p[0] * c.s, c.ay - p[1] * c.s]) as Mp,
    A: [0, 0] as Pt, B: [c.W, 0] as Pt, C: [c.W, c.H] as Pt, D: [0, c.H] as Pt,
  };
};
type Geo = ReturnType<typeof mkG>;
const G = mkG({ W: 6, H: 8, s: 72, ax: 150, ay: 760 });
const GS = mkG({ W: 6, H: 8, s: 46, ax: 110, ay: 640 }); // small, pause card
const GT = mkG({ W: 6, H: 8, s: 56, ax: 250, ay: 790 }); // traps
const V = mkG({ W: 5, H: 12, s: 48, ax: 200, ay: 760 });
const VS = mkG({ W: 5, H: 12, s: 36, ax: 150, ay: 700 });
const CHOICES = ['3', '4', '5', '6', '8'];
const reflect = (g: Geo, e: number): Pt => {
  const t = (g.W * g.W) / (g.W * g.W + e * e);
  return [2 * t * g.W - g.W, 2 * t * e];
};

type PtName = 'A' | 'B' | 'C' | 'D' | 'E' | 'Bp';
const ALL: Partial<Record<PtName, number>> = { A: 0, B: 0, C: 0, D: 0 };
const LBL_OFF: Record<PtName, Pt> = { A: [-46, 28], B: [46, 28], C: [46, -30], D: [-46, -30], E: [50, 0], Bp: [-48, -34] };
const nrm = (a: Pt, b: Pt): Pt => { const u = unit(a, b); return [-u[1], u[0]]; };

type FigP = {
  g: Geo; eAt?: number; foldAt?: number; foldP?: (f: number) => number; crease?: number; diag?: number; arrow?: number;
  pts?: Partial<Record<PtName, number>>; ab?: [string, number]; ad?: [string, number]; abPulse?: number[]; adPulse?: number[]; note?: boolean; fade?: number;
  svg?: (m: Mp, f: number, E: Pt, Bt: Pt) => React.ReactNode; html?: (m: Mp, f: number, E: Pt, Bt: Pt) => React.ReactNode;
};
const Fig: React.FC<FigP> = ({ g, eAt = INF, foldAt = INF, foldP, crease = INF, diag = INF, arrow = INF, pts = {}, ab, ad, abPulse = [], adPulse = [], note = false, fade = INF, svg, html }) => {
  const f = useCurrentFrame();
  const m = g.mp;
  const sl = eAt >= INF ? 0 : ease(f, eAt, 22);
  const e = g.eF + (g.eT - g.eF) * sl;
  const E: Pt = [g.W, e];
  const p = foldP ? foldP(f) : foldAt >= INF ? 0 : ease(f, foldAt, 60);
  const t = (g.W * g.W) / (g.W * g.W + e * e);
  const F: Pt = [t * g.W, t * e];
  const cs = Math.cos(Math.PI * p);
  const Bt: Pt = [F[0] + (g.W - F[0]) * cs, F[1] + (0 - F[1]) * cs];
  const flatBp = lerp(g.fl, g.Bp, sl);
  const bpPos = p > 0.02 ? Bt : flatBp;
  const SW = 5;
  const A = g.A, B = g.B, Cc = g.C, D = g.D;
  // flat B → B′ arrow
  const ar = ease(f, arrow, 26);
  const a0 = m(B), a1 = m(g.fl), ac = m([g.W * 0.82, g.H * 0.2]);
  const ang = Math.atan2(a1[1] - ac[1], a1[0] - ac[0]);
  const head = (s: number) => `${a1[0] - Math.cos(ang - s) * 34},${a1[1] - Math.sin(ang - s) * 34}`;
  const names = (Object.keys(pts) as PtName[]).filter((n) => !(n === 'Bp' && false));
  const posOf = (n: PtName): Pt => (n === 'A' ? m(A) : n === 'B' ? m(B) : n === 'C' ? m(Cc) : n === 'D' ? m(D) : n === 'E' ? m(E) : m(bpPos));
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <polygon points={pstr(m, A, E, Cc, D)} fill="#fff" stroke={p < 0.001 ? 'none' : EDGE} strokeWidth={SW} strokeLinejoin="round" />
        {p < 0.001 ? (
          <>
            <polygon points={pstr(m, A, B, E)} fill="#fff" stroke="none" />
            <polygon points={pstr(m, A, B, Cc, D)} fill="none" stroke={EDGE} strokeWidth={SW} strokeLinejoin="round" />
          </>
        ) : (
          <g opacity={1 - 0.8 * ease(f, fade, 10)}>
            <polygon points={pstr(m, A, B, E)} fill="none" stroke={EDGE} strokeWidth={SW} strokeDasharray="14 12" strokeLinejoin="round" />
            <polygon points={pstr(m, A, Bt, E)} fill={FLAP} stroke="#5b6b8c" strokeWidth={SW} strokeLinejoin="round" />
          </g>
        )}
        {f >= diag && <line x1={m(A)[0]} y1={m(A)[1]} x2={m(Cc)[0]} y2={m(Cc)[1]} stroke="#5b6b8c" strokeWidth={5} strokeDasharray="4 10" strokeLinecap="round" opacity={ease(f, diag, 12)} />}
        {f >= crease && p < 0.001 && <line x1={m(A)[0]} y1={m(A)[1]} x2={m(E)[0]} y2={m(E)[1]} stroke={VIO} strokeWidth={7} strokeDasharray="18 12" strokeLinecap="round" opacity={ease(f, crease, 12)} />}
        {f >= arrow && sl < 0.01 && p < 0.001 && (
          <>
            <path d={`M ${a0[0] - 26} ${a0[1] - 18} Q ${ac[0]} ${ac[1]} ${a1[0]} ${a1[1]}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${ar} 1`} />
            {ar > 0.95 && <polyline points={`${head(0.5)} ${a1[0]},${a1[1]} ${head(-0.5)}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
            {ar > 0.95 && <circle cx={a1[0]} cy={a1[1]} r={12 * Math.min(1.3, pop(f, arrow + 24))} fill={AMB} stroke="#fff" strokeWidth={3} />}
          </>
        )}
        {svg?.(m, f, E, Bt)}
      </svg>
      {ab && <div style={{ position: 'absolute', left: (m(A)[0] + m(B)[0]) / 2, top: m(A)[1] + 56, transform: `translate(-50%,-50%) scale(${1 + 0.25 * bump(f, abPulse)})`, fontSize: 52, fontWeight: 900, color: bump(f, abPulse) > 0.05 ? VIO : INK, opacity: ease(f, ab[1], 8) }}>{ab[0]}</div>}
      {ad && <div style={{ position: 'absolute', left: m(A)[0] - 56, top: (m(A)[1] + m(D)[1]) / 2, transform: `translate(-50%,-50%) scale(${1 + 0.25 * bump(f, adPulse)})`, fontSize: 52, fontWeight: 900, color: bump(f, adPulse) > 0.05 ? VIO : INK, opacity: ease(f, ad[1], 8) }}>{ad[0]}</div>}
      {names.map((n) => {
        const q = posOf(n);
        const off = LBL_OFF[n];
        return <div key={n} style={{ position: 'absolute', left: q[0] + off[0], top: q[1] + off[1], transform: 'translate(-50%,-50%)', fontSize: 50, fontWeight: 800, fontStyle: 'italic', color: INK, opacity: ease(f, pts[n] ?? 0, 8) * ((n === 'E' || n === 'Bp') ? 1 - 0.8 * ease(f, fade, 10) : 1) }}>{n === 'Bp' ? 'B′' : n}</div>;
      })}
      {note && <div style={{ position: 'absolute', left: m(B)[0] + 96, top: m(B)[1] - 20, fontSize: 36, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap' }}>not to scale</div>}
      {html?.(m, f, E, Bt)}
    </>
  );
};

const Poly: React.FC<{ m: Mp; ps: Pt[]; fill: string; start: number; end?: number; stroke?: string }> = ({ m, ps, fill, start, end = INF, stroke }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pstr(m, ...ps)} fill={fill} stroke={stroke} strokeWidth={stroke ? 6 : 0} strokeLinejoin="round" opacity={ease(f, start, 12) * (1 - ease(f, end - 7, 7))} />;
};
const Tk2: React.FC<{ m: Mp; a: Pt; b: Pt; start: number; end?: number; color?: string; n?: number }> = ({ m, a, b, start, end = INF, color = VIO, n = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <>{Array.from({ length: n }, (_, i) => <path key={i} d={tickPath(m, a, b, 0.5, 0.2, (i - (n - 1) / 2) * 0.22)} stroke={color} strokeWidth={7} strokeLinecap="round" opacity={ease(f, start, 8)} />)}</>;
};

// ---------- question card and the choice chips (values only: A to E are points) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 38px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Rectangle <I>ABCD</I> has {mk(m1, <><I>AB</I> = 6 and <I>BC</I> = 8</>)}. It is {mk(m2, <>folded along <I>AE</I>, with <I>E</I> on side <I>BC</I></>)}, so that corner <I>B</I> lands at <I>B′</I> {mk(m3, <>on the diagonal <I>AC</I></>)}, as shown. {mk(m4, <>What is <I>BE</I>?</>)}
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
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const BEQ: React.FC<{ g: Geo; start: number; end?: number }> = ({ g, start, end = INF }) => <Tag p={[g.mp([g.W, g.eF / 2])[0] + 56, g.mp([g.W, g.eF / 2])[1]]} tex={T`?`} start={start} end={end} color={VIO} size={64} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const fold = L(0, 'corner');
  const lands = L(0, 'lands');
  return (
    <>
      <Fig g={G} diag={L(0, 'diagonal')} crease={fold + 14} arrow={lands} pts={ALL} foldP={(f) => 0.16 * Math.sin(Math.PI * ease(f, fold, 44))} />
      <Label x={1330} y={380} start={fold + 10} size={64} weight={900} color={VIO}>Where does the crease go?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const pulses = [L(4, 'three'), L(4, 'four'), L(4, 'five'), L(4, 'six'), L(4, 'eight')];
  const crease = L(2, 'folded');
  const land = L(3, 'lands');
  return (
    <>
      <Fig g={G} diag={L(3, 'diagonal')} crease={crease} arrow={land} pts={{ ...ALL, Bp: L(3, 'b prime') }} ab={['6', L(1, 'equal')]} ad={['8', L(1, 'b c', 0, 20)]} abPulse={[L(1, 'six')]} adPulse={[L(1, 'eight')]} note
        svg={(m, f) => (
          <>
            <Dot m={m} p={[G.W, G.eF]} start={L(2, 'with e')} />
            {f >= L(3, 'what') && f < L(3, 'what') + 70 && <line x1={m([G.W, 0])[0]} y1={m([G.W, 0])[1]} x2={m([G.W, G.eF])[0]} y2={m([G.W, G.eF])[1]} stroke={AMB} strokeWidth={10} opacity={bump(f, [L(3, 'what')], 70)} />}
          </>
        )}
        html={() => <Label x={G.mp([G.W, G.eF])[0] + 50} y={G.mp([G.W, G.eF])[1] - 30} center={false} start={L(2, 'with e')} size={50} color={INK}><I>E</I></Label>} />
      <Label x={G.mp([G.W, G.eF / 2])[0] + 60} y={G.mp([G.W, G.eF / 2])[1] - 34} center={false} start={L(3, 'what')} size={72} weight={900} color={VIO}>?</Label>
      <QCard x={780} y={110} w={1090} sz={46} m1={L(1, 'has')} m2={L(2, 'folded')} m3={L(3, 'diagonal')} m4={L(3, 'what')} />
      <ChoiceRow x={780} y={450} size={64} pulses={pulses} start={L(4, 'choices') - 10} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const bb = L(1, 'far');
  return (
    <>
      <Fig g={G} diag={0} crease={0} arrow={0} pts={{ ...ALL, E: 0, Bp: 0 }} ab={['6', 0]} ad={['8', 0]} note
        svg={(m, f) => (
          <>
            <Seg m={m} a={G.A} b={[G.W, G.eF]} start={L(0, 'starts')} color={VIO} w={12} dur={40} />
            <Dot m={m} p={[G.W, G.eF]} start={L(0, 'ends')} />
            {f >= bb && <line x1={m(G.B)[0]} y1={m(G.B)[1]} x2={m([G.W, G.eF])[0]} y2={m([G.W, G.eF])[1]} stroke={AMB} strokeWidth={12} opacity={0.35 + 0.65 * bump(f, [bb], 40)} strokeLinecap="round" />}
          </>
        )} />
      <Chip x={780} y={200} start={L(0, 'fold line')} color={VIO} soft size={56}>fold line: A to E</Chip>
      <Chip x={780} y={340} start={bb} color={AMB} soft size={56}>BE = ?</Chip>
      <Label x={780} y={470} center={false} start={L(1, 'corner b')} size={52} color={C.muted}>the distance from E down to corner B</Label>
    </>
  );
};

// ---------- pause card ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GS} diag={0} crease={0} arrow={0} pts={{ ...ALL, E: 0, Bp: 0 }} ab={['6', 0]} ad={['8', 0]} note />
    <QCard x={500} y={120} w={900} sz={44} />
    <ChoiceRow x={500} y={470} size={60} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the fold, the diagonal, the right angles ----------
const fmt = (g: Geo) => ({ E: [g.W, g.eT] as Pt, Bp: g.Bp });
const Sol1: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const { A, B, C } = G;
  const { E, Bp } = fmt(G);
  const mid = (a: Pt, b: Pt, d: number, n: Pt): Pt => { const c = lerp(a, b, 0.5); return [c[0] + n[0] * d, c[1] + n[1] * d]; };
  const nAC = nrm(A, C); // points up-left of the diagonal
  const nL: Pt = [-nAC[0], -nAC[1]];
  const upLeft: Pt = [-Math.abs(nAC[0]), Math.abs(nAC[1])];
  void nL;
  return (
    <>
      <Fig g={G} eAt={0} foldAt={16} pts={{ ...ALL, E: 60, Bp: 70 }} ab={['6', 0]} ad={['8', 0]} diag={70}
        svg={(m) => (
          <>
            <Seg m={m} a={[0.2 * C[0] + nAC[0] * 1.6, 0.2 * C[1] + nAC[1] * 1.6]} b={[0.8 * C[0] + nAC[0] * 1.6, 0.8 * C[1] + nAC[1] * 1.6]} start={L(2, 'a c is ten')} end={L(3, 'six along')} color={INK} w={6} />
            <Tk2 m={m} a={A} b={B} start={L(1, 'a b prime')} color={VIO} />
            <Tk2 m={m} a={A} b={Bp} start={L(1, 'a b prime')} color={VIO} />
            <Tk2 m={m} a={B} b={E} start={L(1, 'same as')} color={AMB} n={2} />
            <Tk2 m={m} a={Bp} b={E} start={L(1, 'same as')} color={AMB} n={2} />
            <Seg m={m} a={Bp} b={C} start={L(3, 'that leaves')} end={INF} color={VIO} w={12} dur={14} />
            <RA m={m} v={Bp} p1={A} p2={E} start={L(4, 'square corner')} sz={0.5} />
            <RA m={m} v={Bp} p1={E} p2={C} start={L(5, 'right angle')} sz={0.5} color={VIO} />
          </>
        )}
        html={(m) => (
          <>
            <Tag p={m(mid(A, Bp, 1.0, [-upLeft[0], -upLeft[1]]))} tex="6" start={L(1, 'six')} color={VIO} size={54} />
            <Tag p={m([E[0] + 0.7, E[1] / 2])} tex="x" start={L(1, 'let')} color={AMB} size={58} />
            <Tag p={m(mid(Bp, E, 0.85, [0.6, 0.8]))} tex="x" start={L(1, 'let')} color={AMB} size={58} />
            <Tag p={m(mid(A, C, 2.2, nAC))} tex="10" start={L(2, 'a c is ten')} end={L(3, 'six along')} color={INK} size={54} />
            <Tag p={m(mid(Bp, C, 0.55, upLeft))} tex="4" start={L(3, 'four')} color={VIO} size={54} />
          </>
        )} />
      <EqSplit x={780} y={150} end={INF} parts={[[T`6^2 + 8^2 =`, L(2, 'six squared')], [T`36 + 64 =`, L(2, 'thirty-six')], [T`100`, L(2, 'one hundred')]]} size={58} />
      <EqSplit x={780} y={250} parts={[[T`AC =`, L(2, 'a c is ten')], [T`10`, L(2, 'a c is ten', 0, 22)]]} size={58} />
      <EqSplit x={780} y={360} parts={[[T`10 - 6 =`, L(3, 'six along')], [T`4`, L(3, 'four')]]} size={58} lastColor={VIO} />
      <Label x={780} y={470} center={false} start={L(3, 'four')} size={50} color={VIO}>that is <I>B′C</I></Label>
      <Chip x={780} y={570} start={L(4, 'a fold keeps')} color={GRN} soft size={52}>fold keeps angles: <I>B′</I> is square</Chip>
      <Chip x={780} y={680} start={L(5, 'diagonal')} color={VIO} soft size={52}>straight line: square again</Chip>
    </>
  );
};

// ---------- solution 1: Pythagoras ----------
const Sol1b: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const { E, Bp } = fmt(G);
  const { A, C } = G;
  const X = 1130;
  const tB: Pt = [820, 430], tC: Pt = [1040, 430], tE: Pt = [820, 250];
  const end7 = lineEnd(scene, 6);
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  return (
    <>
      <Fig g={G} foldAt={-1e6} eAt={-1e6} pts={{ ...ALL, E: 0, Bp: 0 }} ab={['6', 0]} ad={['8', 0]} diag={0}
        svg={(m) => (
          <>
            <Poly m={m} ps={[Bp, E, C]} fill="rgba(245,159,10,0.25)" start={0} />
            <RA m={m} v={Bp} p1={E} p2={C} start={0} sz={0.5} />
            <Seg m={m} a={E} b={C} start={L(1, 'longest')} color={RED} w={10} dur={14} />
          </>
        )} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <polygon points={`${tB} ${tC} ${tE}`} fill="rgba(245,159,10,0.18)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M ${tB[0]} ${tB[1] - 36} L ${tB[0] + 36} ${tB[1] - 36} L ${tB[0] + 36} ${tB[1]}`} fill="none" stroke={INK} strokeWidth={5} />
      </svg>
      <Label x={tE[0]} y={tE[1] - 64} start={0} size={44} weight={800}><I>E</I></Label>
      <Label x={tB[0] - 28} y={tB[1] + 14} start={0} size={44} weight={800}><I>B′</I></Label>
      <Label x={tC[0] + 30} y={tC[1] + 14} start={0} size={44} weight={800}><I>C</I></Label>
      <Tag p={[tB[0] - 46, 340]} tex="x" start={L(0, 'legs')} color={AMB} size={56} />
      <Tag p={[(tB[0] + tC[0]) / 2, tB[1] + 52]} tex="4" start={L(0, 'four')} color={VIO} size={56} />
      <Tag p={[(tE[0] + tC[0]) / 2 + 70, (tE[1] + tB[1]) / 2 - 50]} tex={T`8 - x`} start={L(1, 'e c is')} color={RED} size={54} />
      <EqSplit x={X} y={130} size={54} parts={[[T`x^2 + 4^2 =`, L(2, 'pythagoras')], [T`(8 - x)^2`, L(2, 'eight minus')]]} end={INF} />
      <EqSplit x={X} y={225} size={54} parts={[[T`(8 - x)^2 =`, L(3, 'multiply')], [T`64 - 16x`, L(3, 'sixty-four')], [T`+ x^2`, L(3, 'plus x')]]} />
      <Eq x={X} y={320} start={L4 + 6} end={L(4, 'cancel')} tex={T`x^2 + 16 = 64 - 16x + x^2`} size={54} />
      <Eq x={X} y={320} start={L(4, 'cancel')} tex={T`\cancel{x^2} + 16 = 64 - 16x + \cancel{x^2}`} size={54} />
      <EqSplit x={X} y={430} size={54} parts={[[T`16 =`, L(4, 'that leaves')], [T`64 - 16x`, L(4, 'sixty-four')]]} />
      <EqSplit x={X} y={510} size={54} parts={[[T`16x =`, L(5, 'sixteen x')], [T`48`, L(5, 'forty-eight')]]} />
      <div style={{ position: 'absolute', left: X, top: 605, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: ease(useCurrentFrame(), L(5, 'divide'), 8) }}>
        <Tex tex={T`BE = 48 \div 16 =`} size={54} color={INK} />
        <Slot start={L(5, 'divide')} drop={L7 + 4} value="3" w={110} size={64} />
      </div>
      <ChoiceRow x={780} y={730} size={52} start={L7} greenAt={L7 + 6} />
      <Confetti x={1500} y={640} start={L7 + 8} seed={5} />
      <Chime start={end7} />
    </>
  );
};

// ---------- solution 2: split the area ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const { A, B, C } = G;
  const { E, Bp } = fmt(G);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const end6 = lineEnd(scene, 5);
  return (
    <>
      <Fig g={G} foldAt={-1e6} eAt={-1e6} pts={{ ...ALL, E: 0, Bp: 0 }} ab={['6', 0]} ad={['8', 0]} diag={0}
        svg={(m) => (
          <>
            <Poly m={m} ps={[A, B, C]} fill="rgba(123,97,255,0.12)" start={0} end={L2} />
            <Poly m={m} ps={[A, B, E]} fill="rgba(12,194,129,0.30)" start={L2} end={L7} />
            <Poly m={m} ps={[A, E, C]} fill="rgba(123,97,255,0.22)" start={L2} end={L7} />
            <Seg m={m} a={A} b={B} start={L3} end={L4} color={GRN} w={12} />
            <Seg m={m} a={B} b={E} start={L3} end={L4} color={GRN} w={12} />
            <Seg m={m} a={A} b={C} start={L4} end={L5} color={VIO} w={14} />
            <Seg m={m} a={Bp} b={E} start={L4} end={L5} color={AMB} w={12} />
            <RA m={m} v={Bp} p1={A} p2={E} start={L4} end={L5} sz={0.5} />
          </>
        )}
        html={(m) => (
          <>
            <Tag p={m([E[0] + 0.7, E[1] / 2])} tex="x" start={L(2, 'x')} color={AMB} size={58} />
            <Tag p={m([4.4, 3.4])} tex="x" start={L4} color={AMB} size={58} />
            <Tag p={m([1.9, 4.4])} tex="10" start={L4} color={VIO} size={54} />
          </>
        )} />
      <EqSplit x={780} y={105} end={L5} parts={[[T`\dfrac12 \times`, L(0, 'half')], [T`6 \times 8 =`, L(0, 'six times')], [T`24`, L(0, 'twenty-four')]]} size={56} />
      <Chip x={780} y={265} start={L2} end={L5} color={GRN} soft size={46}>triangle <I>ABE</I></Chip>
      <Chip x={1200} y={265} start={L2} end={L5} color={VIO} soft size={46}>triangle <I>AEC</I></Chip>
      <EqSplit x={780} y={375} parts={[[T`\dfrac12 \times 6 \times x =`, L(2, 'half of six')], [T`3x`, L(2, 'three x')]]} size={56} end={L7} />
      <Label x={780} y={525} center={false} start={L4} end={L7} size={48} color={AMB}>base <I>AC</I> = 10, height <I>B′E</I> = x</Label>
      <EqSplit x={780} y={600} parts={[[T`\dfrac12 \times 10 \times x =`, L5], [T`5x`, L(4, 'five x')]]} size={56} end={L7} />
      <EqSplit x={780} y={740} end={L7} parts={[[T`3x + 5x =`, L6], [T`8x`, L(5, 'eight x')], [T`= 24`, L(5, 'twenty-four')]]} size={56} />
      <EqSplit x={780} y={820} end={L7} lastColor={OK} parts={[[T`x =`, L(5, 'so x')], [T`3`, L(5, 'three again')]]} size={64} />
      <Chip x={780} y={190} start={L7} color={VIO} size={60}>When to use it</Chip>
      <Label x={780} y={310} center={false} start={L(6, 'skip')} size={56}>no squares to multiply out</Label>
      <Chime start={end6} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const g = GT;
  const { A } = g;
  const E: Pt = [g.W, g.eT];
  const Bp = g.Bp;
  const X = 700;
  const S = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const hdr = (val: string, s: number, e: number) => <Chip x={X + 40} y={170} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const slide = L(4, 'fold line');
  const tgt = (f: number) => g.eT + (g.H - g.eT) * ease(f, slide, 40);
  return (
    <>
      <Fig g={g} foldAt={-1e6} eAt={-1e6} pts={{ ...ALL, E: 0, Bp: 0 }} diag={0} fade={S[4]}
        svg={(m, f) => (
          <>
            <Seg m={m} a={Bp} b={g.C} start={0} end={S[2]} color={RED} w={12} />
            <Poly m={m} ps={[Bp, E, g.C]} fill="rgba(245,159,10,0.28)" start={L(1, 'longest')} end={S[2]} />
            <Seg m={m} a={E} b={g.C} start={L(2, 'also')} end={S[3]} color={RED} w={12} />
            {f >= L(2, 'half') && f < S[3] && <Dot m={m} p={lerp(A, g.C, 0.5)} start={L(2, 'half')} color={RED} />}
            <Seg m={m} a={A} b={Bp} start={S[3]} end={S[4]} color={RED} w={12} />
            {f >= slide && (
              <>
                <line x1={m(A)[0]} y1={m(A)[1]} x2={m([g.W, tgt(f)])[0]} y2={m([g.W, tgt(f)])[1]} stroke={RED} strokeWidth={7} strokeDasharray="14 10" />
                <circle cx={m(reflect(g, tgt(f)))[0]} cy={m(reflect(g, tgt(f)))[1]} r={14} fill={RED} stroke="#fff" strokeWidth={3} />
              </>
            )}
          </>
        )}
        html={(m, f) => (
          <>
            <Tag p={m([4.1, 6.9])} tex="4" start={S[0]} end={S[2]} color={RED} size={52} />
            <Tag p={m([E[0] + 0.75, 5.5])} tex="5" start={L(2, 'also')} end={S[3]} color={RED} size={52} />
            <Tag p={m([1.0, 2.7])} tex="5" start={L(2, 'half')} end={S[3]} color={RED} size={52} />
            <Tag p={m([1.1, 2.9])} tex="6" start={S[3]} end={S[4]} color={RED} size={52} />
            {f >= S[4] && <Tag p={[m(reflect(g, tgt(f)))[0] - 30, m(reflect(g, tgt(f)))[1] - 44]} tex={T`B'`} start={S[4]} color={RED} size={52} />}
          </>
        )} />
      <Card x={X} y={150} w={1180} h={680} start={0} />
      {hdr('4', 0, S[2])}
      <Label x={X + 40} y={280} center={false} start={L(0, 'is b prime c')} end={S[1]} size={52}><I>B′C</I> = 10 − 6, the leftover</Label>
      <Chip x={X + 40} y={380} start={L(0, 'question')} end={S[1]} color={AMB} soft size={52}>the question asks for <I>BE</I></Chip>
      <EqSplit x={X + 40} y={290} parts={[[T`BE = 4,`, L(1, 'were four')], [T`EC = 8 - 4 = 4`, L(1, 'would be four')]]} end={S[2]} />
      <Strike x={X + 30} y={332} w={820} start={L(1, 'longest')} end={S[2]} />
      <Label x={X + 40} y={410} center={false} start={L(1, 'longest')} end={S[2]} size={52} color={VIO}><I>EC</I> is the longest side, so it must beat 4</Label>
      {hdr('5', S[2], S[3])}
      <EqSplit x={X + 40} y={290} end={S[3]} parts={[[T`10 \div 2 =`, L(2, 'half')], [T`5`, L(2, 'half of')]]} />
      <EqSplit x={X + 40} y={400} end={S[3]} parts={[[T`EC = 8 - 3 =`, L(2, 'also')], [T`5`, L(2, 'past')]]} />
      <Label x={X + 40} y={520} center={false} start={L(2, 'past')} end={S[3]} size={52} color={RED}>5 is not the part below <I>E</I></Label>
      {hdr('6', S[3], S[4])}
      <EqSplit x={X + 40} y={290} end={S[4]} parts={[[T`AB' = AB =`, L(3, 'a b prime')], [T`6`, L(3, 'same as')]]} />
      <Label x={X + 40} y={410} center={false} start={L(3, 'runs')} end={S[4]} size={52} color={RED}>it runs along the diagonal</Label>
      <Label x={X + 40} y={500} center={false} start={L(3, 'not along')} end={S[4]} size={52} color={C.muted}>not along side <I>BC</I></Label>
      {hdr('8', S[4], INF)}
      <EqSplit x={X + 40} y={290} parts={[[T`BC =`, L(4, 'all of')], [T`8`, L(4, 'side')]]} color={RED} />
      <Label x={X + 40} y={410} center={false} start={slide} size={52} color={RED}>then the fold line is <I>AC</I></Label>
      <Label x={X + 40} y={500} center={false} start={L(4, 'b would')} size={52} color={RED}><I>B</I> lands off the diagonal</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  return (
    <>
      <Chip x={780} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Fig g={V} diag={L(0, 'diagonal')} crease={L(0, 'corner')} arrow={L(0, 'lands')} pts={ALL} ab={['5', L(0, 'five')]} ad={['12', L(0, 'twelve')]} abPulse={[L(0, 'five')]} adPulse={[L(0, 'twelve')]} note
        svg={(m) => <Dot m={m} p={[V.W, V.eF]} start={L(0, 'now')} />} />
      <Label x={V.mp([V.W, V.eF / 2])[0] + 60} y={V.mp([V.W, V.eF / 2])[1] - 34} center={false} start={L(1, 'what')} size={72} weight={900} color={VIO}>?</Label>
      <Chip x={780} y={300} start={L(1, 'what')} color={VIO} size={60}><I>BE</I> = ?</Chip>
      <Chip x={780} y={430} start={L(1, 'fraction')} color={AMB} soft size={56}>it is a fraction</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={VS} diag={0} crease={0} arrow={0} pts={{ ...ALL, E: 0 }} ab={['5', 0]} ad={['12', 0]} note />
    <div style={{ position: 'absolute', left: 440, top: 130, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 38px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 44, fontWeight: 700, lineHeight: 1.36 }}>
      Rectangle <I>ABCD</I> has <I>AB</I> = 5 and <I>BC</I> = 12. It is folded along <I>AE</I>, with <I>E</I> on side <I>BC</I>, so that corner <I>B</I> lands on the diagonal <I>AC</I>. What is <I>BE</I>?
    </div>
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const g = V;
  const { A, B, C } = g;
  const E: Pt = [g.W, g.eT];
  const Bp = g.Bp;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const X = 640;
  return (
    <>
      <Fig g={g} eAt={0} foldAt={16} pts={{ ...ALL, E: 60, Bp: 70 }} ab={['5', 0]} ad={['12', 0]} diag={60}
        svg={(m) => (
          <>
            <Poly m={m} ps={[A, B, C]} fill="rgba(123,97,255,0.12)" start={L2} end={L3} />
            <Poly m={m} ps={[A, B, E]} fill="rgba(12,194,129,0.30)" start={L3} end={L4} />
            <Poly m={m} ps={[A, E, C]} fill="rgba(123,97,255,0.22)" start={L3} end={L4} />
          </>
        )}
        html={(m) => (
          <>
            <Tag p={m([3.3, 9.9])} tex="13" start={L(0, 'thirteen')} color={INK} size={54} />
            <Tag p={m([E[0] + 0.55, E[1] / 2])} tex="x" start={L3} end={L5} color={AMB} size={56} />
          </>
        )} />
      <EqSplit x={X} y={125} end={L2} parts={[[T`5^2 + 12^2 =`, L(0, 'five squared')], [T`25 + 144 =`, L(0, 'twenty-five')], [T`169`, L(0, 'one hundred sixty')]]} size={54} />
      <EqSplit x={X} y={205} end={L2} parts={[[T`AC =`, L(0, 'a c is')], [T`13`, L(0, 'thirteen')]]} size={54} />
      <EqSplit x={X} y={125} parts={[[T`\dfrac12 \times 5 \times 12 =`, L(1, 'half')], [T`30`, L(1, 'thirty')]]} size={54} />
      <EqSplit x={X} y={285} parts={[[T`\dfrac12 \cdot 5x + \dfrac12 \cdot 13x =`, L(2, 'its two parts')], [T`\dfrac12 \cdot 18x =`, L(2, 'half of eighteen')], [T`9x`, L(2, 'nine x')]]} size={54} />
      <EqSplit x={X} y={450} parts={[[T`9x =`, L(3, 'nine x')], [T`30`, L(3, 'thirty')]]} size={54} />
      <div style={{ position: 'absolute', left: X, top: 560, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: ease(useCurrentFrame(), L(3, 'x is'), 8) }}>
        <Tex tex={T`x = \dfrac{30}{9} =`} size={54} color={INK} />
        <Slot start={L(3, 'x is')} drop={L5 + 40} value="10/3" w={190} size={60} />
      </div>
      <Chip x={1300} y={580} start={L(3, 'divide')} color={AMB} soft size={44}>÷ 3 top and bottom</Chip>
      <Confetti x={1400} y={600} start={L5 + 46} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = mkL(scene);
  const L2 = at(scene, 1);
  const { E, Bp } = fmt(G);
  return (
    <>
      <Fig g={G} eAt={-1e6} foldAt={18} pts={ALL} ad={['8', 0]} ab={['6', 0]}
        svg={(m) => <Poly m={m} ps={[Bp, E, G.C]} fill="rgba(245,159,10,0.25)" start={L(0, 'hunt')} />} />
      <Label x={1250} y={190} start={L(0, 'after')} end={L2} size={64} weight={900}>A fold keeps</Label>
      <Chip x={1250} y={320} center start={L(0, 'lengths')} end={L2} color={GRN} size={64}>lengths</Chip>
      <Chip x={1250} y={440} center start={L(0, 'angles')} end={L2} color={VIO} size={64}>angles</Chip>
      <Label x={1250} y={580} start={L(0, 'hunt')} end={L2} size={56} weight={900} color={AMB}>Hunt for the new right triangle</Label>
      <SignOff start={at(scene, 1, 0.1)} text="See you at the next fold!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the flat sheet, an arrow from B to the diagonal and a "?" on BE. No flap, no answer.
export const Thumb: React.FC = () => {
  const g = mkG({ W: 6, H: 8, s: 56, ax: 90, ay: 480 });
  const m = g.mp;
  const E: Pt = [g.W, g.eF];
  const a0 = m(g.B), a1 = m(g.fl), ac = m([g.W * 0.82, g.H * 0.2]);
  const ang = Math.atan2(a1[1] - ac[1], a1[0] - ac[0]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Where', 'Does It', <span key="c" style={{ color: RED }}>Crease?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg style={{ position: 'absolute', left: -640, top: -80 }} width={1280} height={720}>
          <g transform="translate(640 80)">
            <polygon points={pstr(m, g.A, g.B, g.C, g.D)} fill="#fff" stroke={EDGE} strokeWidth={8} strokeLinejoin="round" />
            <line x1={m(g.A)[0]} y1={m(g.A)[1]} x2={m(g.C)[0]} y2={m(g.C)[1]} stroke="#5b6b8c" strokeWidth={6} strokeDasharray="4 12" strokeLinecap="round" />
            <line x1={m(g.A)[0]} y1={m(g.A)[1]} x2={m(E)[0]} y2={m(E)[1]} stroke={VIO} strokeWidth={9} strokeDasharray="18 12" strokeLinecap="round" />
            <path d={`M ${a0[0] - 26} ${a0[1] - 18} Q ${ac[0]} ${ac[1]} ${a1[0]} ${a1[1]}`} fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" />
            <polyline points={`${a1[0] - Math.cos(ang - 0.5) * 38},${a1[1] - Math.sin(ang - 0.5) * 38} ${a1[0]},${a1[1]} ${a1[0] - Math.cos(ang + 0.5) * 38},${a1[1] - Math.sin(ang + 0.5) * 38}`} fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={a1[0]} cy={a1[1]} r={14} fill={AMB} stroke="#fff" strokeWidth={3} />
          </g>
        </svg>
        <div style={{ position: 'absolute', left: m(E)[0] - 90 + 640 - 640 + 110, top: (m(g.B)[1] + m(E)[1]) / 2 - 80 + 0, fontSize: 110, fontWeight: 900, color: VIO }}>?</div>
        <div style={{ position: 'absolute', left: (m(g.A)[0] + m(g.B)[0]) / 2 - 20, top: m(g.A)[1] + 10, fontSize: 56, fontWeight: 900 }}>6</div>
        <div style={{ position: 'absolute', left: m(g.A)[0] - 80 + 0, top: (m(g.A)[1] + m(g.D)[1]) / 2 - 80 - 36, fontSize: 56, fontWeight: 900 }}>8</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
