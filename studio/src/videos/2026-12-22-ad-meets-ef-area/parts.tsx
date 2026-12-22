import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-ad-meets-ef-area';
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

// ---------------------------------------------------------------- the figure (screen px, y down)
export type Pt = [number, number];
export const A: Pt = [720, 140];
export const B: Pt = [160, 760];
export const Cc: Pt = [1060, 760];
const lp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export type FigSet = { D: Pt; E: Pt; F: Pt; P: Pt };
const mk = (D: Pt, E: Pt, F: Pt, t: number): FigSet => ({ D, E, F, P: lp(A, D, t) });
export const MAIN: FigSet = mk([460, 760], lp(A, Cc, 0.75), lp(A, B, 1 / 3), 9 / 22);
export const VAR: FigSet = mk([610, 760], lp(A, Cc, 0.5), lp(A, B, 1 / 3), 2 / 5);
export const H: Pt = lp(A, MAIN.D, 1 / 3);
export const G: Pt = lp(A, MAIN.D, 3 / 4);
export const M: Pt = lp(A, MAIN.D, 1 / 2);
export const pts = (a: readonly Pt[]) => a.map((p) => p.join(',')).join(' ');
export { lp };

export type View = { tx: number; ty: number; s: number };
export const V1: View = { tx: -20, ty: 72, s: 0.9 };
export const QV: View = { tx: -30, ty: 60, s: 0.8 };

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

/** Parallel chevrons at fraction t of a->b. */
export const Par: React.FC<{ u: number; a: Pt; b: Pt; t?: number; start: number; end?: number; color?: string; glow?: number; n?: number }> = ({ u, a, b, t = 0.5, start, end, color = BLU, glow, n = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
  const c = lp(a, b, t);
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  const k = 17 * u * (1 + 0.35 * g);
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const cx = c[0] + ux * (i - (n - 1) / 2) * 26 * u, cy = c[1] + uy * (i - (n - 1) / 2) * 26 * u;
        const pt = (a1: number, a2: number): string => `${cx + ux * a1 - uy * a2},${cy + uy * a1 + ux * a2}`;
        return <polyline key={i} points={`${pt(-k, -k)} ${pt(k * 0.4, 0)} ${pt(-k, k)}`} fill="none" stroke={color} strokeWidth={(7 + 3 * g) * u} strokeLinecap="round" strokeLinejoin="round" />;
      })}
    </g>
  );
};

export const Arc: React.FC<{ u: number; v: Pt; p1: Pt; p2: Pt; r?: number; n?: number; color: string; start: number; end?: number }> = ({ u, v, p1, p2, r = 46, n = 1, color, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const a1 = Math.atan2(p1[1] - v[1], p1[0] - v[0]);
  let a2 = Math.atan2(p2[1] - v[1], p2[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  a2 = a1 + d;
  const sweep = d > 0 ? 1 : 0;
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const rr = (r + i * 13) * u;
        return <path key={i} d={`M${v[0] + rr * Math.cos(a1)} ${v[1] + rr * Math.sin(a1)} A${rr} ${rr} 0 0 ${sweep} ${v[0] + rr * Math.cos(a2)} ${v[1] + rr * Math.sin(a2)}`} fill="none" stroke={color} strokeWidth={6 * u} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Ratio chip on the figure (rounded rect + text). */
export const RChip: React.FC<{ u: number; p: Pt; t: string; color: string; start: number; end?: number; size?: number; w?: number }> = ({ u, p, t, color, start, end, size = 46, w = 168 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = Math.min(1.2, pop(f, start));
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      <rect x={(-w / 2) * u} y={-40 * u} width={w * u} height={80 * u} rx={40 * u} fill="#fff" stroke={color} strokeWidth={6 * u} />
      <text textAnchor="middle" dominantBaseline="central" y={3 * u} fontSize={size * u} fontWeight={900} fill={color}>{t}</text>
    </g>
  );
};

export type BaseOpts = {
  S?: FigSet; tD?: number; tF?: number; tE?: number; tAD?: number; tEF?: number; tP?: number; adOp?: number;
  labD?: boolean; labE?: boolean; labF?: boolean; labP?: boolean; noP?: boolean; hideAD?: boolean; hideEF?: boolean; lineW?: number; fade?: number;
};
/** Triangle ABC, the points D, F, E, the segments AD (green) and EF (purple), P. Labels sit outside the triangle (offsets in screen px). */
export const Base: React.FC<{ u: number } & BaseOpts> = ({
  u, S = MAIN, tD = -99, tF = -99, tE = -99, tAD = -99, tEF = -99, tP = -99, labD = true, labE = true, labF = true, labP = true, noP, hideAD, hideEF, lineW = 9, fade = 1,
}) => {
  const f = useCurrentFrame();
  const sh = (a: number) => ease(f, a, 8);
  return (
    <g opacity={fade}>
      <polygon points={pts([A, B, Cc])} fill="none" stroke={INK} strokeWidth={7 * u} strokeLinejoin="round" />
      {!hideEF && <Seg u={u} a={S.F} b={S.E} color={VIO} w={lineW} start={tEF} dur={tEF < 0 ? 1 : 16} />}
      {!hideAD && <Seg u={u} a={A} b={S.D} color={GRN} w={lineW} start={tAD} dur={tAD < 0 ? 1 : 16} />}
      <Dot u={u} p={S.D} r={8} start={tD} />
      <Dot u={u} p={S.F} r={8} start={tF} />
      <Dot u={u} p={S.E} r={8} start={tE} />
      {!noP && <Dot u={u} p={S.P} r={10} start={tP} ring />}
      <g fontWeight={900} fontSize={52 * u} fill={INK} stroke="#f6f7fb" strokeWidth={9 * u} paintOrder="stroke" strokeLinejoin="round">
        <text x={A[0]} y={A[1] - 52 * u} textAnchor="middle" dominantBaseline="central">A</text>
        <text x={B[0] - 38 * u} y={B[1] + 48 * u} textAnchor="middle" dominantBaseline="central">B</text>
        <text x={Cc[0] + 38 * u} y={Cc[1] + 48 * u} textAnchor="middle" dominantBaseline="central">C</text>
        {labD && <text opacity={sh(tD)} x={S.D[0]} y={S.D[1] + 56 * u} textAnchor="middle" dominantBaseline="central">D</text>}
        {labF && <text opacity={sh(tF)} x={S.F[0] - 34 * u} y={S.F[1] - 14 * u} textAnchor="end" dominantBaseline="central">F</text>}
        {labE && <text opacity={sh(tE)} x={S.E[0] + 34 * u} y={S.E[1] - 8 * u} textAnchor="start" dominantBaseline="central">E</text>}
        {labP && !noP && <text opacity={sh(tP)} x={S.P[0] + 42 * u} y={S.P[1] + 62 * u} textAnchor="start" dominantBaseline="central">P</text>}
      </g>
    </g>
  );
};

export const SIDE = { BC: BLU, AB: TEAL, AC: PINK };
/** Ratio hash marks + chips for the main question (1:2 on BC, 1:2 on AB, 3:1 on AC). */
export const RatioMarks: React.FC<{ u: number; S?: FigSet; tBC?: number; tAB?: number; tAC?: number; chips?: boolean; end?: number }> = ({ u, S = MAIN, tBC = NEVER, tAB = NEVER, tAC = NEVER, chips = true, end }) => (
  <>
    <Ticks u={u} a={B} b={Cc} at={[1 / 3, 2 / 3]} start={tBC} end={end} color={SIDE.BC} />
    <Ticks u={u} a={A} b={B} at={[1 / 3, 2 / 3]} start={tAB} end={end} color={SIDE.AB} />
    <Ticks u={u} a={A} b={Cc} at={[0.25, 0.5, 0.75]} start={tAC} end={end} color={SIDE.AC} />
    {chips && (
      <>
        <RChip u={u} p={[S.D[0] + 150, 700]} t="1 : 2" color={SIDE.BC} start={tBC + 14} end={end} />
        <RChip u={u} p={[330, 470]} t="1 : 2" color={SIDE.AB} start={tAB + 14} end={end} />
        <RChip u={u} p={[1015, 440]} t="3 : 1" color={SIDE.AC} start={tAC + 14} end={end} />
      </>
    )}
  </>
);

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

export const CHOICES = ['25/78', '13/33', '5/12', '61/132', '37/60'];
/** Choice pills in a grid (2 columns). `start(i)` = pop frame; `green` highlights one. */
export const ChoicePills: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; green?: number; greenT?: number; size?: number; cols?: number }> = ({ x, y, start, w = 400, green, greenT = NEVER, size = 54, cols = 2 }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <>
      {CHOICES.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % cols) * (w + 30), top: y + Math.floor(i / cols) * 104, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', ...fadeUp(f, start(i), 10), background: isG ? OK : '#fff', color: isG ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? OK : C.line}` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </>
  );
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
