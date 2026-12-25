import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-incircle-cuts-the-line';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const GREEN = '#0cc281';
export const PURPLE = '#7b61ff';
export const AMBER = '#f5b800';
export const AMBER_D = '#8a5a00';
export const RED = C.red;

export const ORANGE = '#f59e0b';
export const SLATE = '#64748b';

export type XY = [number, number];
export type M = { ox: number; oy: number; s: number };
export const P2 = (m: M, p: XY): XY => [m.ox + p[0] * m.s, m.oy - p[1] * m.s];
export const lerpM = (a: M, b: M, t: number): M => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, s: a.s + (b.s - a.s) * t });
export const mid = (p: XY, q: XY): XY => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
export const lerp2 = (p: XY, q: XY, t: number): XY => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
// ---------------------------------------------------------------- html bits
export const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
    <defs>
      <clipPath id="figclip"><rect x={0} y={0} width={1920} height={880} /></clipPath>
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
export const FigSvg: React.FC<{ children: React.ReactNode; o?: number; cw?: number }> = ({ children, o = 1, cw = 1920 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
    <defs>
      <clipPath id={`figclip${Math.round(cw)}`}><rect x={0} y={0} width={cw} height={880} /></clipPath>
    </defs>
    <g clipPath={`url(#figclip${Math.round(cw)})`}>{children}</g>
  </svg>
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

// ---------------------------------------------------------------- the figure (maths coords, y up)
export const G = {
  C: [0, 0] as XY, B: [8, 0] as XY, A: [0, 6] as XY, O: [2, 2] as XY, D: [2, 0] as XY, X: [0.8, 3.6] as XY,
  P: [0, 2] as XY, T: [2, 4] as XY, M: [1.4, 1.8] as XY, Q: [3.2, 3.6] as XY,
};
export const FULL: M = { ox: 220, oy: 715, s: 88 };
export const ZOOM: M = { ox: 140, oy: 775, s: 96 };
export const SMALL: M = { ox: 100, oy: 700, s: 70 };
export const V = { C: [0, 0] as XY, B: [35, 0] as XY, A: [0, 12] as XY, O: [5, 5] as XY, D: [5, 0] as XY, X: [245 / 169, 1440 / 169] as XY };
export const VM: M = { ox: 100, oy: 740, s: 26 };

/** triangle + circle + right angle at C */
export const Base: React.FC<{ m: M; tri?: number; v?: boolean; rt?: number }> = ({ m, tri = 0.5, v, rt = 0 }) => {
  const g = v ? V : G;
  const R = v ? 5 : 2;
  const pts = [g.C, g.B, g.A].map((p) => P2(m, p).join(',')).join(' ');
  const [ox, oy] = P2(m, g.O);
  return (
    <g>
      <polygon points={pts} fill="#e8eeff" opacity={tri} />
      <polygon points={pts} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={ox} cy={oy} r={R * m.s} fill="rgba(60,131,246,0.07)" stroke={SLATE} strokeWidth={6} />
      <Rt m={m} p={g.C} d1={[1, 0]} d2={[0, 1]} start={rt} size={v ? 14 : 22} />
    </g>
  );
};
/** A, B, C corner labels */
export const Corners: React.FC<{ m: M; start?: number; b?: boolean; v?: boolean }> = ({ m, start = 0, b = true, v }) => {
  const g = v ? V : G;
  return (
    <>
      <Tx m={m} p={g.A} dy={m.s >= 95 ? -30 : -42} dx={-8} start={start}>A</Tx>
      <Tx m={m} p={g.C} dx={-38} dy={38} start={start}>C</Tx>
      {b && <Tx m={m} p={g.B} dx={44} dy={10} start={start}>B</Tx>}
    </>
  );
};
export const Tex2: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 56, color }) => <Tex tex={tex} size={size} color={color} />;

const CH = ['\\dfrac{4\\sqrt{10}}{5}', '\\sqrt{10}', '\\dfrac{6\\sqrt{10}}{5}', '\\dfrac{8\\sqrt{10}}{5}', '2\\sqrt{10}'];
export const ChoicePills: React.FC<{ x: number; y: number; w: number; start: (i: number) => number; size?: number; always?: boolean }> = ({ x, y, w, start, size = 52, always }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), display: 'flex', alignItems: 'center', background: C.card, borderRadius: 18, padding: '8px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};
export const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; variant?: boolean }> = ({ x, y, w, size, variant }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.38, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {variant
      ? 'Triangle ABC has a right angle at C. AC = 12, BC = 35 and AB = 37. The inscribed circle touches BC at D, and segment AD meets the circle again at X. What is XD?'
      : 'Triangle ABC has a right angle at C. AC = 6 and BC = 8. The inscribed circle touches BC at D, and segment AD meets the circle again at X. What is XD?'}
  </div>
);
/** the slanted line AD: purple top piece AX, green bottom piece XD (widths per piece), optional glow under a piece */
export const Pieces: React.FC<{ m: M; wa?: number; wd?: number; start?: number; glowA?: number; glowD?: number; plain?: boolean }> = ({ m, wa = 10, wd = 10, start = 0, glowA = 0, glowD = 0, plain }) => (
  <>
    {glowA > 0 && <Ln m={m} a={G.A} b={G.X} color={RED} w={26} start={start} op={0.35 * glowA} />}
    {glowD > 0 && <Ln m={m} a={G.X} b={G.D} color={GREEN} w={30} start={start} op={0.35 * glowD} />}
    <Ln m={m} a={G.A} b={G.X} color={plain ? C.ink : PURPLE} w={wa} start={start} />
    <Ln m={m} a={G.X} b={G.D} color={plain ? C.ink : GREEN} w={wd} start={start} />
  </>
);
export const pulse = (f: number, s: number, d = 40) => Math.sin(Math.min(1, Math.max(0, (f - s) / d)) * Math.PI);
/** arc at maths point c, radius r (px), maths angles a1..a2 in degrees */
export const Arc: React.FC<{ m: M; c: XY; r: number; a1: number; a2: number; color: string; start: number }> = ({ m, c, r, a1, a2, color, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const [x, y] = P2(m, c);
  const pt = (a: number) => `${x + r * Math.cos((a * Math.PI) / 180)},${y - r * Math.sin((a * Math.PI) / 180)}`;
  return <path d={`M${pt(a1)} A${r},${r} 0 0 ${a2 > a1 ? 0 : 1} ${pt(a2)}`} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
};
/** double chevron parallel mark at the middle of a-b */
export const Par: React.FC<{ m: M; a: XY; b: XY; color: string; start: number }> = ({ m, a, b, color, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const [x1, y1] = P2(m, a), [x2, y2] = P2(m, b);
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy, ny = ux;
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  return (
    <g stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" opacity={o}>
      {[-8, 12].map((k) => <polyline key={k} points={`${cx + ux * (k - 12) + nx * 16},${cy + uy * (k - 12) + ny * 16} ${cx + ux * k},${cy + uy * k} ${cx + ux * (k - 12) - nx * 16},${cy + uy * (k - 12) - ny * 16}`} />)}
    </g>
  );
};
