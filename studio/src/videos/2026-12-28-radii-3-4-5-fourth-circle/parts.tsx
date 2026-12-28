import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import WORDS from './words.json';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-radii-3-4-5-fourth-circle';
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
export const FULL: M = { ox: 1195, oy: 586, s: 46 };
export const TRI: M = { ox: 142, oy: 743, s: 85 };
export const ASK: M = { ox: 420, oy: 600, s: 42 };
export const INSET: M = { ox: 1210, oy: 420, s: 50 };
export const T1: M = { ox: 1072, oy: 451, s: 26 };
export const VAR: M = { ox: 1160, oy: 577, s: 38 };
export const VT2: M = { ox: 975, oy: 519, s: 24 };
export const VZ: M = { ox: 140, oy: 755, s: 78 };

// question: centers (0,0) r3, (8,0) r5, (2, 3 sqrt5) r4; touch points; new circle (3, sqrt5) radius sqrt5
export const S5 = Math.sqrt(5);
export const S7 = Math.sqrt(7);
export const K: XY[] = [[0, 0], [8, 0], [2, 3 * S5]];
export const RAD = [3, 5, 4];
export const COL = [GREEN, SLATE, ORANGE];
export const TP: XY[] = [[3, 0], [6 / 7, (9 * S5) / 7], [14 / 3, (5 * S5) / 3]]; // P (3-5), Q (3-4), R (5-4)
export const IC: XY = [3, S5];
export const RIC = S5;
// variant: radii 3, 7, 5 at (0,0), (10,0), (1, 3 sqrt7); new circle center (3, sqrt7) radius sqrt7
export const VK: XY[] = [[0, 0], [10, 0], [1, 3 * S7]];
export const VRAD = [3, 7, 5];
export const VTP: XY[] = [[3, 0], [3 / 8, (9 * S7) / 8], [19 / 4, (7 * S7) / 4]];
export const VCOL = [GREEN, SLATE, ORANGE];
/** centers and touch points of three mutually tangent circles: a at the origin, b to its right, c on top */
const tangent = (a: number, b: number, c: number): { k: XY[]; tp: XY[] } => {
  const x = ((a + b) ** 2 + (a + c) ** 2 - (b + c) ** 2) / (2 * (a + b));
  const k: XY[] = [[0, 0], [a + b, 0], [x, Math.sqrt((a + c) ** 2 - x * x)]];
  return { k, tp: [lerp2(k[0], k[1], a / (a + b)), lerp2(k[0], k[2], a / (a + c)), lerp2(k[1], k[2], b / (b + c))] };
};
// before each pause the circles are off scale, so a ruler on a labelled radius never gives the answer (asserted in verify.py)
export const GRAD = [2.5, 5.3, 4.2];
export const { k: GK, tp: GTP } = tangent(2.5, 5.3, 4.2);
export const GVRAD = [4.2, 6.3, 4.5];
export const { k: GVK, tp: GVTP } = tangent(4.2, 6.3, 4.5);

// ---------------------------------------------------------------- spoken-word timing (words.json)
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of the spoken phrase in line i (nth match, skip = word of the phrase to return). Throws if the phrase is not said. */
export const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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
      <clipPath id="triclip"><rect x={20} y={60} width={1010} height={820} /></clipPath>
      <clipPath id="insetclip"><rect x={1040} y={140} width={840} height={560} /></clipPath>
      <clipPath id="varclip"><rect x={20} y={60} width={1010} height={820} /></clipPath>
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


/** One equation row built from parts [KaTeX, start frame, optional colour]: each part fades in when its words are spoken. */
export type Part = [string, number, string?];
export const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; end?: number; color?: string }> = ({ x, y, parts, size = 60, end, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, parts[0][1], 8) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: end === undefined ? 1 : 1 - ease(f, end, 8) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t.replace(/^(\\cdot|[+-])/, '{}$1')} size={size} color={c ?? color} />
        </span>
      ))}
    </div>
  );
};
