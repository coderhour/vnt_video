import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-triangle-turn-swept-area';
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


// ---------------------------------------------------------------- figure (px, y down, relative to O; 100 px per unit)
export const S3 = Math.sqrt(3);
export const R = 2 * S3 * 100; // circle radius 346.4
export const mp = (x: number, y: number): Pt => [100 * x, -100 * y];
/** Rotate a px point counterclockwise on screen by deg. */
export const rot = (p: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return [p[0] * Math.cos(a) + p[1] * Math.sin(a), -p[0] * Math.sin(a) + p[1] * Math.cos(a)];
};
export const polar = (r: number, deg: number): Pt => rot([r, 0], deg);
export const TA = mp(0, 2 * S3), TB = mp(-3, -S3), TC = mp(3, -S3);
export const TRI: Pt[] = [TA, TB, TC];
export const triAt = (t: number): Pt[] => TRI.map((p) => rot(p, t));
export const END: Pt[] = triAt(60);
export const Ap = END[0], Bp = END[1], Cp = END[2];
export const NL = mp(-2, 0), NR = mp(1, -S3), NU = mp(1, S3);
export const HL = mp(-1, S3), HB = mp(-1, -S3), HR = mp(2, 0); // hidden notches
export const MM = mp(-1.5, S3 / 2);
export const O: Pt = [0, 0];
export const STAR: Pt[] = [HL, Ap, NL, TB, HB, Bp, NR, TC, HR, Cp, NU, TA];
export const KITES: Pt[][] = [[O, Ap, NL, TB], [O, Bp, NR, TC], [O, Cp, NU, TA]]; // open-wedge kites
export const ALLKITES: Pt[][] = [[O, TA, HL, Ap], [O, Ap, NL, TB], [O, TB, HB, Bp], [O, Bp, NR, TC], [O, TC, HR, Cp], [O, Cp, NU, TA]];
export const TIPS: Pt[] = [TA, Ap, TB, Bp, TC, Cp];
export const RING: Pt[] = [HR, NU, HL, NL, HB, NR]; // inner hexagon corners (angles 0,60,..)
export const SLICE_ANG: [number, number][] = [[90, 150], [210, 270], [330, 390]];
export const WEDGE_ANG: [number, number][] = [[150, 210], [270, 330], [30, 90]];

/** SVG path of a circular sector of radius r from math angle a1 to a2 (counterclockwise). */
export const sectorD = (a1: number, a2: number, r = R): string => {
  const p1 = polar(r, a1), p2 = polar(r, a2);
  return `M0 0 L${p1[0]} ${p1[1]} A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 0 ${p2[0]} ${p2[1]} Z`;
};
const arcTo = (a1: number, a2: number, r = R) => { const p = polar(r, a2); return `A${r} ${r} 0 0 0 ${p[0]} ${p[1]}`; };
const pt = (p: Pt) => `${p[0]} ${p[1]}`;
/** The swept region: A arc A' NL B arc B' NR C arc C' NU. */
export const PIN_D = `M${pt(TA)} ${arcTo(90, 150)} L${pt(NL)} L${pt(TB)} ${arcTo(210, 270)} L${pt(NR)} L${pt(TC)} ${arcTo(330, 390)} L${pt(NU)} Z`;
/** Fin on side i (0: A, 1: B, 2: C). */
export const finD = (i: number): string => {
  const a = i * 120;
  return `M${pt(rot(TA, a))} ${arcTo(90 + a, 150 + a)} L${pt(rot(NL, a))} Z`;
};
export const SMALL9: Pt[][] = (() => {
  // triangle ABC cut into 9 triangles of side 2 (points at thirds of each side)
  const lp2 = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const P = (i: number, j: number): Pt => lp2(lp2(TA, TB, i / 3), lp2(TA, TC, i / 3), i === 0 ? 0 : j / i);
  const out: Pt[][] = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) {
    out.push([P(i, j), P(i + 1, j), P(i + 1, j + 1)]);
    if (j < i) out.push([P(i, j), P(i + 1, j + 1), P(i, j + 1)]);
  }
  return out;
})();
// 12 small triangles of the star: 6 around O, 6 tips
export const SMALL12: Pt[][] = [
  ...RING.map((p, i): Pt[] => [O, p, RING[(i + 1) % 6]]),
  ...TIPS.map((t, i): Pt[] => {
    const ang = [90, 150, 210, 270, 330, 30][i];
    return [t, polar(200, ang - 30), polar(200, ang + 30)];
  }),
];
export const MAINV: View = { tx: 500, ty: 474, s: 1 };
/** Variant: radius 6 units drawn 330 px: the same figure scaled. */
export const VARK = 330 / R;
export const VARV: View = { tx: 500, ty: 450, s: VARK };

export const CH = [T`9\sqrt3 + 2\pi`, T`6\sqrt3 + 6\pi`, T`9\sqrt3 + 6\pi`, T`12\pi`, T`12\sqrt3 + 6\pi`];

/** A path with a fade window. */
export const Path: React.FC<{ u: number; d: string; fill?: string; fo?: number; stroke?: string; sw?: number; dash?: boolean; start: number; end?: number; op?: number; join?: boolean }> = ({ u, d, fill, fo = 0.3, stroke, sw = 7, dash, start, end, op = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  return <path d={d} fill={fill ?? 'none'} fillOpacity={o * fo} stroke={stroke ?? 'none'} strokeOpacity={o} strokeWidth={sw * u} strokeDasharray={dash ? `${16 * u} ${11 * u}` : undefined} strokeLinejoin="round" />;
};
export const polyD = (p: readonly Pt[]) => `M${p.map(pt).join(' L')} Z`;

/** Curved turn arrow of `sweep` degrees from angle a0, radius r, drawn to fraction k. */
export const TurnArrow: React.FC<{ u: number; r: number; a0: number; sweep?: number; k: number; color?: string; w?: number; op?: number }> = ({ u, r, a0, sweep = 60, k, color = INK, w = 10, op = 1 }) => {
  if (k <= 0) return null;
  const a1 = a0 + sweep * k;
  const p0 = polar(r, a0), p1 = polar(r, a1);
  const tan: Pt = [-Math.sin((a1 * Math.PI) / 180), -Math.cos((a1 * Math.PI) / 180)];
  const nor: Pt = [-tan[1], tan[0]];
  const hl = 30 * u, hw = 20 * u;
  const tip: Pt = [p1[0] + tan[0] * hl * 0.5, p1[1] + tan[1] * hl * 0.5];
  const b1: Pt = [p1[0] - tan[0] * hl * 0.5 + nor[0] * hw, p1[1] - tan[1] * hl * 0.5 + nor[1] * hw];
  const b2: Pt = [p1[0] - tan[0] * hl * 0.5 - nor[0] * hw, p1[1] - tan[1] * hl * 0.5 - nor[1] * hw];
  return (
    <g opacity={op}>
      <path d={`M${pt(p0)} A${r} ${r} 0 0 0 ${pt(p1)}`} fill="none" stroke={color} strokeWidth={w * u} strokeLinecap="round" />
      <polygon points={pts([tip, b1, b2])} fill={color} />
    </g>
  );
};

/** Hatch pattern (red stripes) with id `hatch`. */
export const HatchDef: React.FC<{ u: number }> = ({ u }) => (
  <defs>
    <pattern id="hatch" width={16 * u} height={16 * u} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={16 * u} height={16 * u} fill="#fff" fillOpacity={0.5} />
      <line x1={0} y1={0} x2={0} y2={16 * u} stroke={RED} strokeWidth={6 * u} />
    </pattern>
  </defs>
);

export const ChoicePills: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; green?: number; greenT?: number; size?: number; cols?: number }> = ({ x, y, start, w = 290, green, greenT = NEVER, size = 46, cols = 3 }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <>
      {CH.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % cols) * (w + 30), top: y + Math.floor(i / cols) * 104, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', ...fadeUp(f, start(i), 10), background: isG ? OK : '#fff', color: isG ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? OK : C.line}`, whiteSpace: 'nowrap' }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={isG ? '#fff' : INK} />
          </div>
        );
      })}
    </>
  );
};
