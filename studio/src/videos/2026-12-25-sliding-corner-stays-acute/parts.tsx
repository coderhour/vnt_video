import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-sliding-corner-stays-acute';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const NEVER = 1e9;
export const INK = C.ink;
export const GRN = C.primary; // AD
export const VIO = C.violet; // EF
export const AMB = C.amber;
export const RED = C.red;
export const OK = C.green;
export const BLU = '#3c83f6';
export const TEAL = '#0891b2';
export const PINK = '#e0529c';
export const DKG = '#087f56';
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;

export const tg = (s: string) => T`{\color{#0cc281}${s}}`;
export const tv = (s: string) => T`{\color{#7b61ff}${s}}`;
export const tr = (s: string) => T`{\color{#ef4343}${s}}`;
export const ta = (s: string) => T`{\color{#d98200}${s}}`;

export type Pt = [number, number];
export const lp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const pts = (a: readonly Pt[]) => a.map((p) => p.join(',')).join(' ');

export type View = { tx: number; ty: number; s: number };

export const Fig: React.FC<{ v: View; opacity?: number; clip?: boolean; children: (u: number) => React.ReactNode }> = ({ v, opacity = 1, clip, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity, clipPath: clip ? 'inset(0 0 215px 0)' : undefined }} width={1920} height={1080}>
    <g transform={`translate(${v.tx} ${v.ty}) scale(${v.s})`}>{children(1 / v.s)}</g>
  </svg>
);

export const Poly: React.FC<{ u: number; p: readonly Pt[]; fill?: string; fo?: number; stroke?: string; sw?: number; dash?: boolean; start: number; end?: number; dx?: number; dy?: number; op?: number }> = ({
  u, p, fill, fo = 0.3, stroke, sw = 7, dash, start, end, dx = 0, dy = 0, op = 1,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  return (
    <polygon points={pts(p)} transform={`translate(${dx} ${dy})`} fill={fill ?? 'none'} fillOpacity={o * fo} stroke={stroke ?? 'none'} strokeOpacity={o} strokeWidth={sw * u}
      strokeDasharray={dash ? `${16 * u} ${11 * u}` : undefined} strokeLinejoin="round" />
  );
};

export const Seg: React.FC<{ u: number; a: Pt; b: Pt; color: string; w?: number; dash?: boolean; start: number; end?: number; dur?: number; op?: number }> = ({
  u, a, b, color, w = 8, dash, start, end, dur = 14, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || (end !== undefined && f >= end)) return null;
  const e = lp(a, b, ease(f, start, dur));
  const o = (end === undefined ? 1 : 1 - ease(f, end - 8, 8)) * op;
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w * u} strokeLinecap="round" strokeDasharray={dash ? `${15 * u} ${11 * u}` : undefined} opacity={o} />;
};

export const Tx: React.FC<{ u: number; p: Pt; t: string; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; start: number; end?: number; weight?: number; pulse?: boolean }> = ({
  u, p, t, size = 50, color = INK, anchor = 'middle', start, end, weight = 900, pulse,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = Math.min(1.2, pop(f, start)) * (pulse ? 1 + 0.1 * Math.sin(f / 5) : 1);
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      <text x={0} y={0} textAnchor={anchor} dominantBaseline="central" fontSize={size * u} fontWeight={weight} fill={color} stroke="#f6f7fb" strokeWidth={9 * u} paintOrder="stroke" strokeLinejoin="round">{t}</text>
    </g>
  );
};

export const Dot: React.FC<{ u: number; p: Pt; r?: number; color?: string; start: number; ring?: boolean; end?: number }> = ({ u, p, r = 9, color = INK, start, ring, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = Math.min(1.25, pop(f, start));
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      {ring && <circle r={(r + 8) * u} fill="#fff" fillOpacity={0.7} stroke={color} strokeWidth={4 * u} />}
      <circle r={r * u} fill={color} />
    </g>
  );
};

export const Pulse: React.FC<{ u: number; p: Pt; start: number; color?: string }> = ({ u, p, start, color = RED }) => {
  const f = useCurrentFrame();
  const k = (f - start) / 40;
  if (k < 0 || k > 2) return null;
  const kk = k % 1;
  return <circle cx={p[0]} cy={p[1]} r={(14 + 56 * kk) * u} fill="none" stroke={color} strokeWidth={6 * u} opacity={(1 - kk) * 0.9} />;
};

export const Cross: React.FC<{ u: number; p: Pt; start: number; size?: number; color?: string; end?: number }> = ({ u, p, start, size = 26, color = RED, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = ease(f, start, 10);
  const s = size * u * (0.5 + 0.5 * k);
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <circle r={s * 1.35} fill="#fff" fillOpacity={0.9} />
      <path d={`M${-s} ${-s} L${s} ${s} M${s} ${-s} L${-s} ${s}`} stroke={color} strokeWidth={9 * u} strokeLinecap="round" />
    </g>
  );
};

/** Hash marks (perpendicular strokes) at fractions of a->b. */
export const Ticks: React.FC<{ u: number; a: Pt; b: Pt; at: number[]; start: number; end?: number; color?: string; len?: number; n?: number }> = ({ u, a, b, at: ts, start, end, color = INK, len = 24, n = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
  const nx = -uy, ny = ux;
  return (
    <g opacity={o}>
      {ts.flatMap((t, i) => {
        const c = lp(a, b, t);
        return Array.from({ length: n }, (_, k) => {
          const off = (k - (n - 1) / 2) * 12 * u;
          const cx = c[0] + ux * off, cy = c[1] + uy * off;
          return <line key={`${i}-${k}`} x1={cx - nx * len * u} y1={cy - ny * len * u} x2={cx + nx * len * u} y2={cy + ny * len * u} stroke={color} strokeWidth={7 * u} strokeLinecap="round" />;
        });
      })}
    </g>
  );
};

// ---------------------------------------------------------------- html overlay helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, start, end, color = INK, size = 50, w, center = false, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${Math.min(1.12, pop(f, start))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.line, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>;
};

/** A KaTeX row; `box` outlines it. */
export const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.05 * g})`, transformOrigin: '0 50%', ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>{children}</span>;
};

export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 80 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 110, width: 300, height: 220, borderRadius: 60, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};


// ---------------------------------------------------------------- figure (screen px, y down; helper P(x, y) = (460 + 26x, 480 - 26y))
export const IDV: View = { tx: 0, ty: 0, s: 1 };
export const K = 26;
export const px = (x: number, y: number, k = K): Pt => [460 + k * x, 480 - k * y];
export const M0: Pt = [460, 480];
export const PA = px(-13, 0), PB = px(13, 0);
export const CR = 13 * K; // circle radius 338
export const CH = ['14', '24', '28', '32', '36'];
export const polarP = (d: number, deg: number): Pt => [460 + d * K * Math.cos((deg * Math.PI) / 180), 480 - d * K * Math.sin((deg * Math.PI) / 180)];

/** Hollow ring (does not count) and filled dot (counts). */
export const Ring: React.FC<{ p: Pt; start: number; end?: number; r?: number; color?: string }> = ({ p, start, end, r = 10, color = RED }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.25, pop(f, start))} fill="#fff" fillOpacity={0.85} stroke={color} strokeWidth={5} opacity={o} />;
};
export const Good: React.FC<{ p: Pt; start: number; end?: number; r?: number; color?: string }> = ({ p, start, end, r = 8, color = OK }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.3, pop(f, start))} fill={color} stroke="#fff" strokeWidth={2} opacity={o} />;
};
/** Right-angle square at vertex v between the rays to a and b. */
export const RA: React.FC<{ v: Pt; a: Pt; b: Pt; start: number; end?: number; s?: number; color?: string }> = ({ v, a, b, start, end, s = 26, color = RED }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const n = (q: Pt): Pt => { const d = Math.hypot(q[0] - v[0], q[1] - v[1]); return [(q[0] - v[0]) / d, (q[1] - v[1]) / d]; };
  const ua = n(a), ub = n(b);
  const p1: Pt = [v[0] + ua[0] * s, v[1] + ua[1] * s], p3: Pt = [v[0] + ub[0] * s, v[1] + ub[1] * s];
  const p2: Pt = [p1[0] + ub[0] * s, p1[1] + ub[1] * s];
  return <polyline points={pts([p1, p2, p3])} fill="none" stroke={color} strokeWidth={6} opacity={o} strokeLinejoin="round" />;
};
/** Angle arc at v between the rays to a and b (the smaller angle). */
export const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; start: number; end?: number; fill?: boolean; w?: number }> = ({ v, a, b, r = 56, color, start, end, fill, w = 8 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]);
  let d = Math.atan2(b[1] - v[1], b[0] - v[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const p1: Pt = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
  const p2: Pt = [v[0] + r * Math.cos(a1 + d), v[1] + r * Math.sin(a1 + d)];
  const dd = `M${p1[0]} ${p1[1]} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]}${fill ? ` L${v[0]} ${v[1]} Z` : ''}`;
  return <path d={dd} fill={fill ? color : 'none'} fillOpacity={0.3} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
export const Circ: React.FC<{ c?: Pt; r?: number; start: number; end?: number; color?: string; w?: number; quick?: boolean }> = ({ c = M0, r = CR, start, end, color = VIO, w = 7, quick }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const len = 2 * Math.PI * r;
  const k = quick ? 1 : ease(f, start, 40);
  return <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeDasharray={`${len * k} ${len}`} transform={`rotate(-90 ${c[0]} ${c[1]})`} />;
};
/** The base A-B (half-length n units, k px per unit) with its letters and a faint y-axis. */
export const Base: React.FC<{ k?: number; n?: number; start?: number; end?: number; axis?: boolean; letters?: boolean }> = ({ k = K, n = 13, start = -99, end, axis = true, letters = true }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  const ax = 460 - n * k, bx = 460 + n * k;
  return (
    <g opacity={o}>
      {axis && <line x1={460} y1={125} x2={460} y2={835} stroke="#c9ceda" strokeWidth={3} />}
      <line x1={83} y1={480} x2={837} y2={480} stroke="#b3b9c8" strokeWidth={4} />
      <line x1={ax} y1={480} x2={bx} y2={480} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <circle cx={ax} cy={480} r={11} fill={INK} /><circle cx={bx} cy={480} r={11} fill={INK} />
      {letters && (
        <>
          <text x={ax - 8} y={535} textAnchor="end" fontSize={58} fontWeight={900} fill={INK} stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke">A</text>
          <text x={bx + 8} y={535} textAnchor="start" fontSize={58} fontWeight={900} fill={INK} stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke">B</text>
        </>
      )}
    </g>
  );
};
/** Horizontal helper line at screen y (grey dashed). */
export const HLine: React.FC<{ y: number; start: number; end?: number; color?: string; w?: number }> = ({ y, start, end, color = '#9aa1b2', w = 4 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = ease(f, start, 24);
  return <line x1={460 - 377 * k} y1={y} x2={460 + 377 * k} y2={y} stroke={color} strokeWidth={w} strokeDasharray="14 10" opacity={o} />;
};
export const VLine: React.FC<{ x: number; start: number; end?: number; y0?: number; y1?: number; color?: string }> = ({ x, start, end, y0 = 135, y1 = 825, color = '#9aa1b2' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = ease(f, start, 24);
  const mid = (y0 + y1) / 2, h = ((y1 - y0) / 2) * k;
  return <line x1={x} y1={mid - h} x2={x} y2={mid + h} stroke={color} strokeWidth={5} strokeDasharray="14 10" opacity={o} />;
};

export const MARKS = ['area 156', 'integer coordinates', 'angles A, B, P acute'];
/** Small top-right checklist; marks[i] = frame the item gets its tick (NEVER = not yet), half = frame the third item gets "A, B ✓". */
export const Checklist: React.FC<{ start: number; marks: [number, number, number]; half?: number }> = ({ start, marks, half = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <>
      {MARKS.map((t, i) => {
        const o = win(f, start + i * 6);
        const done = f >= marks[i];
        const part = i === 2 && f >= half && !done;
        return (
          <div key={i} style={{ position: 'absolute', left: 1330, top: 100 + i * 52, opacity: o, whiteSpace: 'nowrap', fontSize: 38, fontWeight: 800, color: done ? OK : INK, display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ width: 36, height: 36, borderRadius: 10, border: `4px solid ${done ? OK : part ? AMB : '#b3b9c8'}`, background: done ? OK : '#fff', color: '#fff', fontSize: 28, lineHeight: '28px', textAlign: 'center', boxSizing: 'border-box', display: 'inline-block', transform: `scale(${done ? Math.min(1.2, pop(f, marks[i])) : 1})` }}>{done ? '✓' : part ? <span style={{ color: AMB }}>½</span> : ''}</span>
            <span>{t}{part ? <span style={{ color: AMB }}> (A, B ✓)</span> : null}</span>
          </div>
        );
      })}
    </>
  );
};
