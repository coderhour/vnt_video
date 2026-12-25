import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-three-equal-tangents';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const OR = '#f97316'; // tangents
export const BLUE = C.blue;

// ---------------------------------------------------------------- html helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 52, color = C.ink, w = 860, align = 'left' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- figure (maths plane, y up)
export type V = { ox: number; oy: number; u: number };
export const FULL: V = { ox: 540, oy: 710, u: 40 }; // x -6.5..11.5, y -3.5..15
export const ZOOM: V = { ox: 330, oy: 652, u: 57 }; // x -3.5..11.5, y -3.5..9.5
export const VAR: V = { ox: 357, oy: 567, u: 38 }; // x -1.5..17.5, y -5.5..11.5
export type Pt = [number, number];
export const pt = (v: V, p: Pt): Pt => [v.ox + v.u * p[0], v.oy - v.u * p[1]];

export type Circ = { c: Pt; r: number; color: string };
export const CIRCS: Circ[] = [
  { c: [0, 0], r: 3, color: C.primary },
  { c: [8, 0], r: 3, color: BLUE },
  { c: [0, 9], r: 6, color: C.violet },
];
export const VCIRCS: Circ[] = [
  { c: [0, 0], r: 1, color: C.primary },
  { c: [12, 0], r: 5, color: BLUE },
  { c: [0, 10], r: 1, color: C.violet },
];
export const PP: Pt = [4, 3];
export const TOUCH: Pt[] = [[2.88, -0.84], [5.12, -0.84], [72 / 13, 87 / 13]];
export const VPP: Pt = [5, 5];
export const VTOUCH: Pt[] = [[0.8, -0.6], [7.27, -1.622], [0.8, 10.6]];

/** The circles (pale fill + outline). o[i] opacity, w[i] extra stroke width. */
export const Circles: React.FC<{ v: V; cs?: Circ[]; o?: number[]; extra?: number[]; clip?: string }> = ({ v, cs = CIRCS, o = [1, 1, 1], extra = [0, 0, 0], clip }) => (
  <g clipPath={clip}>
    {cs.map((k, i) => {
      const [cx, cy] = pt(v, k.c);
      if (o[i] <= 0) return null;
      return <circle key={i} cx={cx} cy={cy} r={k.r * v.u} fill={k.color} fillOpacity={0.12} stroke={k.color} strokeWidth={6 + extra[i]} opacity={o[i]} />;
    })}
  </g>
);

export const Seg: React.FC<{ v: V; a: Pt; b: Pt; color?: string; w?: number; dash?: boolean; o?: number; prog?: number }> = ({ v, a, b, color = OR, w = 7, dash, o = 1, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const s = pt(v, a);
  const e = pt(v, [a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog]);
  return <line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 14' : undefined} opacity={o} />;
};

export const Dot: React.FC<{ v: V; p: Pt; o?: number; color?: string; r?: number }> = ({ v, p, o = 1, color = C.ink, r = 11 }) => {
  if (o <= 0) return null;
  const [cx, cy] = pt(v, p);
  return <circle cx={cx} cy={cy} r={r * (0.4 + 0.6 * o)} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
};

/** Short tick across the middle of a segment (the "equal" mark). */
export const Tick: React.FC<{ v: V; a: Pt; b: Pt; o?: number; color?: string; at?: number }> = ({ v, a, b, o = 1, color = OR, at = 0.5 }) => {
  if (o <= 0) return null;
  const s = pt(v, a), e = pt(v, b);
  const mx = s[0] + (e[0] - s[0]) * at, my = s[1] + (e[1] - s[1]) * at;
  const dx = e[0] - s[0], dy = e[1] - s[1], n = Math.hypot(dx, dy);
  const px = (-dy / n) * 16, py = (dx / n) * 16;
  return <line x1={mx - px} y1={my - py} x2={mx + px} y2={my + py} stroke={color} strokeWidth={8} strokeLinecap="round" opacity={o} />;
};

/** Right-angle square at vertex t between the directions toward p and q (pixel size s). */
export const RA: React.FC<{ v: V; t: Pt; p: Pt; q: Pt; o?: number; s?: number }> = ({ v, t, p, q, o = 1, s = 20 }) => {
  if (o <= 0) return null;
  const T = pt(v, t), P1 = pt(v, p), Q = pt(v, q);
  const u1 = [P1[0] - T[0], P1[1] - T[1]], u2 = [Q[0] - T[0], Q[1] - T[1]];
  const n1 = Math.hypot(u1[0], u1[1]), n2 = Math.hypot(u2[0], u2[1]);
  const a = [(u1[0] / n1) * s, (u1[1] / n1) * s], b = [(u2[0] / n2) * s, (u2[1] / n2) * s];
  return <polyline points={`${T[0] + a[0]},${T[1] + a[1]} ${T[0] + a[0] + b[0]},${T[1] + a[1] + b[1]} ${T[0] + b[0]},${T[1] + b[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** HTML label placed at a plot point. */
export const PL: React.FC<{ v: V; at: Pt; dx?: number; dy?: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({ v, at: p, dx = 0, dy = 0, start, end, color = C.ink, size = 48, w = 300, align = 'left', children }) => {
  const [x, y] = pt(v, p);
  return <Lbl x={x + dx} y={y + dy} start={start} end={end} color={color} size={size} w={w} align={align}>{children}</Lbl>;
};

/** The P marker: dark dot, "P" tag. */
export const PDot: React.FC<{ v: V; p?: Pt; o?: number; tag?: boolean }> = ({ v, p = PP, o = 1 }) => <Dot v={v} p={p} o={o} color={C.ink} r={14} />;

/** The three low tangents from P with one tick each (draw progress `prog`). */
export const Tangents: React.FC<{ v: V; p?: Pt; touch?: Pt[]; prog?: number; o?: number; ticks?: number; w?: number }> = ({ v, p = PP, touch = TOUCH, prog = 1, o = 1, ticks = 1, w = 8 }) => (
  <g>
    {touch.map((t, i) => <Seg key={i} v={v} a={p} b={t} prog={prog} o={o} w={w} />)}
    {touch.map((t, i) => <Tick key={`k${i}`} v={v} a={p} b={t} o={o * ticks * (prog >= 1 ? 1 : 0)} />)}
    {touch.map((t, i) => <Dot key={`d${i}`} v={v} p={t} o={o * (prog >= 1 ? 1 : 0)} color={OR} r={9} />)}
  </g>
);

/** Equation rows on the right panel. */
export const EQ = { x: 1040, w: 840 };
export const E1 = 'x^2+y^2=9';
export const E2 = '(x-8)^2+y^2=9';
export const E3 = 'x^2+(y-9)^2=36';

// ---------------------------------------------------------------- frames for the figure
export const FullBox: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g>
    <rect x={270} y={100} width={750} height={758} rx={24} fill="#fff" stroke={C.line} strokeWidth={3} />
    {children}
  </g>
);
/** Zoom view box (clips its children). */
export const ZBox: React.FC<{ children: React.ReactNode; id?: string }> = ({ children, id = 'zc' }) => (
  <g>
    <clipPath id={id}><rect x={122} y={104} width={872} height={752} rx={24} /></clipPath>
    <rect x={122} y={104} width={872} height={752} rx={24} fill="#fff" stroke={C.line} strokeWidth={3} />
    <g clipPath={`url(#${id})`}>{children}</g>
  </g>
);
export const VBox: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <g>
    <rect x={270} y={104} width={780} height={752} rx={24} fill="#fff" stroke={C.line} strokeWidth={3} />
    {children}
  </g>
);

export const ChoiceRow: React.FC<{ x: number; y: number; start: number; mark?: number }> = ({ x, y, start, mark = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: ease(f, start, 10) }}>
      {['3', '4', '5', '6', '7'].map((c, i) => {
        const hit = i === 1 && mark < NEVER ? ease(f, mark, 10) : 0;
        return (
          <div key={c} style={{ background: hit > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${hit > 0 ? C.green : C.line}`, borderRadius: 20, padding: '6px 20px', fontSize: 52, fontWeight: 900, display: 'flex', gap: 10, alignItems: 'baseline' }}>
            <span style={{ color: hit > 0 ? C.green : C.muted, fontSize: 38 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

/** The question card (right panel). `lit` = frame each equation lights; `goal` = when "same length" is marked. */
export const QCard: React.FC<{ x: number; y: number; w: number; compact?: boolean; lit?: number[]; goal?: number }> = ({ x, y, w, compact, lit = [NEVER, NEVER, NEVER], goal = NEVER }) => {
  const f = useCurrentFrame();
  const cols = [C.primary, BLUE, C.violet];
  const eqs = [E1, E2, E3];
  const size = compact ? 38 : 44;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: compact ? '10px 30px' : '14px 30px', fontSize: size, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: compact ? 0 : 4 }}>
      {!compact && <div>A point <b>P</b> lies outside the three circles</div>}
      {eqs.map((e, i) => {
        const l = ease(f, lit[i], 12);
        return (
          <div key={i} style={{ padding: '0 10px', borderRadius: 14, border: `4px solid ${l > 0 ? cols[i] : 'transparent'}`, background: l > 0 ? `${cols[i]}1f` : 'transparent', color: cols[i], lineHeight: compact ? 1.15 : undefined }}>
            <Tex tex={e} size={compact ? 48 : 52} />
          </div>
        );
      })}
      {compact ? <div>Equal tangents from <b>P</b>. How long?</div> : <div>The tangent segments from <b>P</b> to the three circles all have the <span style={{ background: `linear-gradient(${C.primarySoft},${C.primarySoft})`, backgroundSize: `${ease(f, goal, 16) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' }}>same length</span>. What is that length?</div>}
    </div>
  );
};
