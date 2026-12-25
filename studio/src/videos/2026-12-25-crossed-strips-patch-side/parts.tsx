import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-crossed-strips-patch-side';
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

export const Fig: React.FC<{ v: View; opacity?: number; children: (u: number) => React.ReactNode }> = ({ v, opacity = 1, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={1920} height={1080}>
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

// ---------------------------------------------------------------- figure: local px, 100 px per unit, y DOWN (maths y up)
export const S3 = Math.sqrt(3);
export const q = (x: number, y: number): Pt => [100 * x, -100 * y];
export const FLATC = '#5b6b86';
export const FLAT: Pt[] = [q(6, 1), q(-6, 1), q(-6, -1), q(6, -1)];
export const TILT: Pt[] = [q(2.134, 5.696), q(3.866, 4.696), q(-2.134, -5.696), q(-3.866, -4.696)];
export const PA = q(-S3 / 3, 1), PB = q(S3, 1), PC = q(S3 / 3, -1), PD = q(-S3, -1);
export const PATCH: Pt[] = [PA, PB, PC, PD];
export const FF = q(S3 / 3, 1), GG = q((2 * S3) / 3, 0);
export const OUT: Pt[] = [q(6, 1), q(6, -1), PC, q(-2.134, -5.696), q(-3.866, -4.696), PD, q(-6, -1), q(-6, 1), PA, q(2.134, 5.696), q(3.866, 4.696), PB];
export const MAIN = { tx: 460, ty: 475, s: 0.62 };
export const ZOOM = { tx: 480, ty: 450, s: 1.9 };
export const VARV = { tx: 460, ty: 450, s: 0.6 };

export const plen = (p: readonly Pt[]) => p.reduce((s, a, i) => s + Math.hypot(p[(i + 1) % p.length][0] - a[0], p[(i + 1) % p.length][1] - a[1]), 0);
export const along = (p: readonly Pt[], k: number): Pt => {
  let d = k * plen(p);
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d <= l) return lp(a, b, d / l);
    d -= l;
  }
  return p[0];
};
/** Closed path drawn progressively (k 0..1). */
export const Outline: React.FC<{ u: number; p: readonly Pt[]; color: string; w?: number; k?: number; op?: number }> = ({ u, p, color, w = 11, k = 1, op = 1 }) => {
  if (k <= 0 || op <= 0) return null;
  const d = `M${p.map((a) => a.join(' ')).join(' L')} Z`;
  return <path d={d} fill="none" stroke={color} strokeWidth={w * u} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={k >= 1 ? undefined : `${k} 2`} opacity={op} />;
};
/** Double-headed arrow with a label beside it. */
export const DArrow: React.FC<{ u: number; a: Pt; b: Pt; color?: string; start: number; end?: number; w?: number }> = ({ u, a, b, color = INK, start, end, w = 7 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, h = 20 * u;
  const head = (p: Pt, s: number) => `M${p[0] + s * (ux * h - uy * h * 0.6)} ${p[1] + s * (uy * h + ux * h * 0.6)} L${p[0]} ${p[1]} L${p[0] + s * (ux * h + uy * h * 0.6)} ${p[1] + s * (uy * h - ux * h * 0.6)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w * u} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={head(a, 1)} />
      <path d={head(b, -1)} />
    </g>
  );
};
export const RightMark: React.FC<{ u: number; c: Pt; a: Pt; b: Pt; s?: number; start: number; end?: number }> = ({ u, c, a, b, s = 24, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const n = (p: Pt): Pt => { const d = Math.hypot(p[0] - c[0], p[1] - c[1]); return [((p[0] - c[0]) / d) * s * u, ((p[1] - c[1]) / d) * s * u]; };
  const p1 = n(a), p2 = n(b);
  return <path d={`M${c[0] + p1[0]} ${c[1] + p1[1]} L${c[0] + p1[0] + p2[0]} ${c[1] + p1[1] + p2[1]} L${c[0] + p2[0]} ${c[1] + p2[1]}`} fill="none" stroke={INK} strokeWidth={4 * u} opacity={o} />;
};
/** Angle arc at c between directions toward a and b. */
export const Arc: React.FC<{ u: number; c: Pt; a: Pt; b: Pt; r?: number; color?: string; start: number; end?: number }> = ({ u, c, a, b, r = 60, color = INK, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const A = Math.atan2(a[1] - c[1], a[0] - c[0]), B = Math.atan2(b[1] - c[1], b[0] - c[0]);
  let d = B - A;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const R = r * u;
  return <path d={`M${c[0] + R * Math.cos(A)} ${c[1] + R * Math.sin(A)} A${R} ${R} 0 0 ${d > 0 ? 1 : 0} ${c[0] + R * Math.cos(B)} ${c[1] + R * Math.sin(B)}`} fill="none" stroke={color} strokeWidth={6 * u} opacity={o} />;
};
/** Both full rectangles. */
export const Rects: React.FC<{ u: number; op?: number; w?: number; opT?: number; fo?: number }> = ({ u, op = 1, w = 7, opT, fo = 0.06 }) => (
  <>
    <Poly u={u} p={FLAT} fill={FLATC} fo={fo} stroke={FLATC} sw={w} start={-99} op={op} />
    <Poly u={u} p={TILT} fill={VIO} fo={fo} stroke={VIO} sw={w} start={-99} op={opT ?? op} />
  </>
);
/** Small text label in an html overlay is Lbl; Tex-in-svg is not needed. */
export const CHOICES = [T`56-\dfrac{32\sqrt3}{3}`, T`56-8\sqrt3`, T`56-\dfrac{16\sqrt3}{3}`, T`56-4\sqrt3`, T`56-\dfrac{8\sqrt3}{3}`];
export const ChoicePills: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; size?: number; cols?: number; green?: number; greenT?: number; step?: number }> = ({ x, y, start, w = 440, size = 46, cols = 2, green, greenT = NEVER, step = 130 }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <>
      {CHOICES.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % cols) * (w + 24), top: y + Math.floor(i / cols) * step, width: w, height: step - 18, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px', ...fadeUp(f, start(i), 10), background: isG ? OK : '#fff', color: isG ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? OK : C.line}` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </>
  );
};
