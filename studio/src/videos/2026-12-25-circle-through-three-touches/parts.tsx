import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-circle-through-three-touches';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const GREEN = '#0cc281';
export const ORANGE = '#ff8a1f';
export const SLATE = '#6b7fa3';
export const PURPLE = '#7b61ff';
export const RED = C.red;

export type XY = [number, number];
export type M = { ox: number; oy: number; s: number };
export const P2 = (m: M, p: XY): XY => [m.ox + p[0] * m.s, m.oy - p[1] * m.s];
export const lerpM = (a: M, b: M, t: number): M => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, s: a.s + (b.s - a.s) * t });
export const mid = (p: XY, q: XY): XY => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
export const lerp2 = (p: XY, q: XY, t: number): XY => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

// views (maths plane, y up)
export const FULL: M = { ox: 1380, oy: 705, s: 30 };
export const TRI: M = { ox: 560, oy: 760, s: 52 };
export const ZOOM: M = { ox: 300, oy: 580, s: 85 };
export const INSET: M = { ox: 1180, oy: 450, s: 70 };
export const VAR: M = { ox: 1230, oy: 625, s: 27 };
export const VZ: M = { ox: 130, oy: 760, s: 52 };

// question 1: centers (0,0) r2, (5,0) r3, (0,12) r10; touch points; new circle
export const K: XY[] = [[0, 0], [5, 0], [0, 12]];
export const RAD = [2, 3, 10];
export const COL = [GREEN, ORANGE, SLATE];
export const TP: XY[] = [[2, 0], [0, 2], [50 / 13, 36 / 13]]; // P (2-3), Q (2-10), R (3-10)
export const IC: XY = [2, 2];
// variant: radii 6, 8, 7; touch points; new circle center (6,4) radius 4
export const VK: XY[] = [[0, 0], [14, 0], [5, 12]];
export const VRAD = [6, 8, 7];
export const VTP: XY[] = [[6, 0], [30 / 13, 72 / 13], [46 / 5, 32 / 5]];
export const VCOL = [GREEN, ORANGE, SLATE];

/** circle in maths coords: draws on with `draw` (0..1), thin or thick */
export const Circ: React.FC<{ m: M; c: XY; r: number; color: string; w?: number; draw?: number; fill?: number; o?: number; dash?: string }> = ({ m, c, r, color, w = 6, draw = 1, fill = 0, o = 1, dash }) => {
  if (draw <= 0) return null;
  const [x, y] = P2(m, c);
  return <circle cx={x} cy={y} r={r * m.s} fill={fill ? color : 'none'} fillOpacity={fill} stroke={color} strokeWidth={w} opacity={o} {...(dash ? { strokeDasharray: dash } : { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw })} transform={`rotate(-90 ${x} ${y})`} />;
};

// ---------------------------------------------------------------- html bits
export const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
    <defs>
      <clipPath id="figclip"><rect x={0} y={0} width={1920} height={880} /></clipPath>
      <clipPath id="triclip"><rect x={380} y={60} width={570} height={820} /></clipPath>
      <clipPath id="zoomclip"><rect x={20} y={60} width={1030} height={820} /></clipPath>
      <clipPath id="insetclip"><rect x={1000} y={200} width={900} height={500} /></clipPath>
      <clipPath id="varclip"><rect x={20} y={60} width={900} height={820} /></clipPath>
    </defs>
    {children}
  </svg>
);
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: 800, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; glow?: number }> = ({ x, y, tex, start, end, size = 60, color, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, transformOrigin: 'left center' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 44, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.35, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};
export const Reveal: React.FC<{ x: number; y: number; w: number; text: string; start: number; chimeAt: number; size?: number }> = ({ x, y, w, text, start, chimeAt, size = 80 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x, top: y, width: w, height: size * 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.green, color: '#fff', borderRadius: 28, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900 }}>
          {text}
        </div>
      )}
    </>
  );
};
// ---------------------------------------------------------------- svg bits (inside <FigSvg>)
export const FigSvg: React.FC<{ children: React.ReactNode; o?: number; clip?: string }> = ({ children, o = 1, clip = 'figclip' }) => (
  <Svg o={o}>
    <g clipPath={`url(#${clip})`}>{children}</g>
  </Svg>
);

export const Ln: React.FC<{ m: M; a: XY; b: XY; color: string; w?: number; start: number; end?: number; dur?: number; dash?: string; op?: number }> = ({ m, a, b, color, w = 8, start, end, dur = 14, dash, op = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  const o = (end === undefined ? 1 : 1 - ease(f, end, 8)) * op;
  if (p <= 0 || o <= 0) return null;
  const [x1, y1] = P2(m, a);
  const [x2, y2] = P2(m, b);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
export const Dt: React.FC<{ m: M; p: XY; color: string; start: number; end?: number; r?: number }> = ({ m, p, color, start, end, r = 11 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const [x, y] = P2(m, p);
  return <circle cx={x} cy={y} r={r * s} fill={color} stroke="#fff" strokeWidth={3} />;
};
export const Pulse: React.FC<{ m: M; p: XY; color: string; start: number }> = ({ m, p, color, start }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 26;
  if (t < 0 || t > 1) return null;
  const [x, y] = P2(m, p);
  return <circle cx={x} cy={y} r={14 + 46 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;
};
export const Poly: React.FC<{ m: M; pts: XY[]; fill: string; op: number; start: number; end?: number; stroke?: string; w?: number; dash?: string }> = ({ m, pts, fill, op, start, end, stroke, w = 5, dash }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => P2(m, p).join(',')).join(' ')} fill={fill} opacity={o} stroke={stroke} strokeWidth={stroke ? w : 0} strokeDasharray={dash} strokeLinejoin="round" />;
};
/** n small tick marks across the middle of segment a-b */
export const Ticks: React.FC<{ m: M; a: XY; b: XY; n: number; color: string; start: number }> = ({ m, a, b, n, color, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const [x1, y1] = P2(m, a);
  const [x2, y2] = P2(m, b);
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux;
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  return (
    <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const k = (i - (n - 1) / 2) * 14;
        const px = cx + ux * k, py = cy + uy * k;
        return <line key={i} x1={px - nx * 13} y1={py - ny * 13} x2={px + nx * 13} y2={py + ny * 13} />;
      })}
    </g>
  );
};
/** right-angle mark at maths point `p`, arms along maths directions d1, d2 (not necessarily unit) */
export const Rt: React.FC<{ m: M; p: XY; d1: XY; d2: XY; size?: number; color?: string; start: number }> = ({ m, p, d1, d2, size = 22, color = C.ink, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const [x, y] = P2(m, p);
  const u = (d: XY): XY => [d[0] / Math.hypot(...d), -d[1] / Math.hypot(...d)];
  const a = u(d1), b = u(d2);
  const p1: XY = [x + a[0] * size, y + a[1] * size];
  const p2: XY = [x + b[0] * size, y + b[1] * size];
  const p3: XY = [p1[0] + b[0] * size, p1[1] + b[1] * size];
  return <polyline points={`${p1} ${p3} ${p2}`} fill="none" stroke={color} strokeWidth={4} opacity={o} />;
};
export const Tx: React.FC<{ m: M; p: XY; dx?: number; dy?: number; start: number; end?: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ m, p, dx = 0, dy = 0, start, end, color = C.ink, size = 56, anchor = 'middle', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [x, y] = P2(m, p);
  return (
    <text x={x + dx} y={y + dy} textAnchor={anchor} dominantBaseline="central" fontSize={size} fontWeight={900} fill={color} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round" opacity={o}>
      {children}
    </text>
  );
};
/** bracket from a to b shifted by (ox, oy) pixels, with end caps */
export const Brace: React.FC<{ m: M; a: XY; b: XY; off: XY; color: string; start: number; end?: number }> = ({ m, a, b, off, color, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [x1, y1] = P2(m, a);
  const [x2, y2] = P2(m, b);
  const l = Math.hypot(...off);
  const cx = (off[0] / l) * -12, cy = (off[1] / l) * -12;
  const ax = x1 + off[0], ay = y1 + off[1], bx = x2 + off[0], by = y2 + off[1];
  return <path d={`M${ax + cx},${ay + cy} L${ax},${ay} L${bx},${by} L${bx + cx},${by + cy}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

