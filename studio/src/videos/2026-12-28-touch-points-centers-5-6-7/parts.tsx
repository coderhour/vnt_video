import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import WORDS from './words.json';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-touch-points-centers-5-6-7';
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
export const FULL: M = { ox: 1184, oy: 578, s: 60 };
export const TRI: M = { ox: 132, oy: 760, s: 115 };
export const T1: M = { ox: 1082, oy: 432, s: 34 };
export const INSET: M = { ox: 1290, oy: 450, s: 55 };
export const VAR: M = { ox: 1203, oy: 572, s: 37 };
export const VT1: M = { ox: 1090, oy: 443, s: 20 };
export const VZ: M = { ox: 105, oy: 735, s: 75 };

const S6 = Math.sqrt(6), S7 = Math.sqrt(7);
// question: centers A (1, 2sqrt6) r3, B (0,0) r2, C (6,0) r4; touch points on AB, BC, CA; new circle = incircle
export const K: XY[] = [[1, 2 * S6], [0, 0], [6, 0]];
export const RAD = [3, 2, 4];
export const COL = [ORANGE, GREEN, SLATE];
export const NAMES = ['A', 'B', 'C'];
export const TP: XY[] = [[0.4, (4 * S6) / 5], [2, 0], [22 / 7, (8 * S6) / 7]];
export const IC: XY = [2, (2 * S6) / 3];
export const IR = (2 * S6) / 3;
/** the six pieces: [corner index, touch point index] */
export const PIECES: [number, number][] = [[0, 0], [0, 2], [1, 0], [1, 1], [2, 1], [2, 2]];
// variant: centers 8, 10, 12 apart; radii 3, 7, 5; new circle center (3, sqrt7) radius sqrt7
export const VK: XY[] = [[0, 0], [10, 0], [1, 3 * S7]];
export const VRAD = [3, 7, 5];
export const VCOL = [GREEN, SLATE, ORANGE];
export const VTP: XY[] = [[3, 0], [0.375, (9 * S7) / 8], [4.75, (7 * S7) / 4]];
export const VIC: XY = [3, S7];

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
      <clipPath id="triclip"><rect x={30} y={60} width={900} height={820} /></clipPath>
      <clipPath id="insetclip"><rect x={1000} y={200} width={900} height={500} /></clipPath>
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


// ---------------------------------------------------------------- word timing (words.json)
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const r = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!r) throw new Error(`no words for line ${i} of ${s.id}`);
  return r.flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
};
/** Scene frame where the nth occurrence of the spoken phrase starts in line i (+ off). Throws if it is not there. */
export const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1] + off;
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------------------------------------------------------------- more bits
/** KaTeX parts on one baseline, each fading in at its own frame. */
export const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; end?: number; color?: string; lastColor?: string }> = ({ x, y, parts, size = 56, end, color, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || (end !== undefined && f >= end)) return null;
  const out = end === undefined ? 1 : 1 - ease(f, end - 7, 7);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: out }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};
/** a number that flies from pixel `from` to pixel `to` and stays (own svg, so it is not clipped) */
export const Fly: React.FC<{ from: XY; to: XY; start: number; color: string; size?: number; children: React.ReactNode }> = ({ from, to, start, color, size = 64, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 22);
  if (f < start) return null;
  return (
    <Svg>
      <text x={from[0] + (to[0] - from[0]) * p} y={from[1] + (to[1] - from[1]) * p} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={color} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">{children}</text>
    </Svg>
  );
};
/** red bar that strikes through its children */
export const Strike: React.FC<{ x: number; y: number; start: number; bar: number; end?: number; children: React.ReactNode }> = ({ x, y, start, bar, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, display: 'inline-block' }}>
      {children}
      <div style={{ position: 'absolute', left: -8, top: '50%', height: 9, width: `${ease(f, bar, 12) * 100}%`, background: RED, borderRadius: 5 }} />
    </div>
  );
};
/** highlighted words inside a text card */
export const Hl: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 8) * (1 - ease(f, b, 10));
  return <span style={{ background: `rgba(123,97,255,${0.3 * o})`, borderRadius: 10, padding: '0 8px', margin: '0 -8px', fontWeight: 900, color: o > 0.2 ? PURPLE : undefined }}>{children}</span>;
};
export const pl = (f: number, s: number, len = 40) => Math.sin(Math.min(1, Math.max(0, (f - s) / len)) * Math.PI);
