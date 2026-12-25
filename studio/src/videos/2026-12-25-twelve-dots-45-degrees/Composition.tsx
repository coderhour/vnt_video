import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-twelve-dots-45-degrees';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GREY = '#9aa3ad';
const VT = 'rgba(123, 97, 255, 0.5)';

/** Frame (scene-relative) a fraction t of the way through line i. */
const cu = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Frame just before the end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- geometry ----------
type G = { cx: number; cy: number; R: number; n: number };
type Pt = number | [number, number];
const P = (g: G, k: number, r = g.R): [number, number] => {
  const a = ((-90 + (360 / g.n) * k) * Math.PI) / 180;
  return [g.cx + r * Math.cos(a), g.cy + r * Math.sin(a)];
};
const pt = (g: G, p: Pt): [number, number] => (typeof p === 'number' ? P(g, p) : p);
const dotR = (g: G) => Math.max(4, Math.min(12, g.R / 26));
const vis = (f: number, s: number, e: number, d = 8) => ease(f, s, d) * (1 - ease(f, e - 7, 7));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** The regular polygon outline + corner dots. */
const Poly: React.FC<{ g: G; start?: number; end?: number; dots?: Record<number, string> }> = ({ g, start = 0, end = INF, dots = {} }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const dr = dotR(g);
  return (
    <g opacity={vis(f, start, end)}>
      {Array.from({ length: g.n }, (_, k) => {
        const [x1, y1] = P(g, k);
        const [x2, y2] = P(g, (k + 1) % g.n);
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={dr / 3} strokeLinecap="round" />;
      })}
      {Array.from({ length: g.n }, (_, k) => {
        const [x, y] = P(g, k);
        return <circle key={k} cx={x} cy={y} r={dr} fill={dots[k] ?? '#333'} />;
      })}
    </g>
  );
};
const Circ: React.FC<{ g: G; start?: number; end?: number }> = ({ g, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const c = 2 * Math.PI * g.R;
  const p = ease(f, start, 40);
  return <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke="#b3bac6" strokeWidth={3} strokeDasharray={`${c * p} ${c}`} transform={`rotate(-90 ${g.cx} ${g.cy})`} opacity={1 - ease(f, end - 7, 7)} />;
};
const Ln: React.FC<{ g: G; a: Pt; b: Pt; start: number; end?: number; color: string; w?: number; dur?: number; dash?: string }> = ({ g, a, b, start, end = INF, color, w = 6, dur = 14, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = pt(g, a);
  const [x2, y2] = pt(g, b);
  const p = ease(f, start, dur);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, end - 7, 7)} />;
};
const Fill: React.FC<{ g: G; ks: number[]; start: number; end?: number; fill: string; stroke?: string; w?: number; dim?: number }> = ({ g, ks, start, end = INF, fill, stroke, w = 5, dim = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pts = ks.map((k) => P(g, k).join(',')).join(' ');
  return <polygon points={pts} fill={fill} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" opacity={vis(f, start, end) * (1 - 0.82 * ease(f, dim, 10))} />;
};
/** Right-angle square at corner v between corners a and b. */
const RA: React.FC<{ g: G; v: number; a: number; b: number; start: number; end?: number; s?: number }> = ({ g, v, a, b, start, end = INF, s = 36 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [vx, vy] = P(g, v);
  const u = (k: number): [number, number] => {
    const [x, y] = P(g, k);
    const d = Math.hypot(x - vx, y - vy);
    return [(x - vx) / d, (y - vy) / d];
  };
  const [ax, ay] = u(a);
  const [bx, by] = u(b);
  const sc = s * (g.R > 150 ? 1 : g.R / 150 + 0.3) * (0.6 + 0.4 * Math.min(1.1, pop(f, start)));
  const p1 = [vx + ax * sc, vy + ay * sc];
  const p2 = [vx + (ax + bx) * sc, vy + (ay + by) * sc];
  const p3 = [vx + bx * sc, vy + by * sc];
  return <polygon points={`${vx},${vy} ${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`} fill="rgba(12,194,129,0.28)" stroke={GRN} strokeWidth={Math.max(3, sc / 6)} strokeLinejoin="round" opacity={vis(f, start, end)} />;
};
const Glow: React.FC<{ g: G; k: number; start: number; end?: number; color?: string; r?: number }> = ({ g, k, start, end = INF, color = OK, r = 28 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = P(g, k);
  const pulse = 1 + 0.12 * Math.sin((f - start) / 4);
  return (
    <g opacity={vis(f, start, end)}>
      <circle cx={x} cy={y} r={r * pulse} fill={color} opacity={0.28} />
      <circle cx={x} cy={y} r={dotR(g) + 3} fill={color} />
    </g>
  );
};
const Dot: React.FC<{ x: number; y: number; r: number; color: string; start: number; end?: number }> = ({ x, y, r, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={x} cy={y} r={r * Math.min(1, pop(f, start))} fill={color} opacity={vis(f, start, end)} />;
};
const Xmark: React.FC<{ x: number; y: number; s?: number; start: number; end?: number }> = ({ x, y, s = 22, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = Math.min(1, pop(f, start));
  return (
    <g opacity={vis(f, start, end)} transform={`translate(${x} ${y}) scale(${k})`}>
      <line x1={-s} y1={-s} x2={s} y2={s} stroke={RED} strokeWidth={9} strokeLinecap="round" />
      <line x1={-s} y1={s} x2={s} y2={-s} stroke={RED} strokeWidth={9} strokeLinecap="round" />
    </g>
  );
};
/** Equal-length tick marks across the segment a-b at fraction t. */
const Tk: React.FC<{ g: G; a: Pt; b: Pt; t?: number; count?: number; start: number; end?: number; color?: string; len?: number }> = ({ g, a, b, t = 0.5, count = 1, start, end = INF, color = VIO, len = 28 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = pt(g, a);
  const [x2, y2] = pt(g, b);
  const d = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / d;
  const uy = (y2 - y1) / d;
  const nx = -uy;
  const ny = ux;
  const cx = x1 + (x2 - x1) * t;
  const cy = y1 + (y2 - y1) * t;
  return (
    <g opacity={vis(f, start, end)}>
      {Array.from({ length: count }, (_, i) => {
        const o = (i - (count - 1) / 2) * 14;
        return <line key={i} x1={cx + ux * o + nx * len / 2} y1={cy + uy * o + ny * len / 2} x2={cx + ux * o - nx * len / 2} y2={cy + uy * o - ny * len / 2} stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};
/** Arc of the circle from corner k0, `steps` corners long (progressive); screen angles in degrees. */
const Arc: React.FC<{ g: G; k0: number; steps: number; start: number; dur?: number; end?: number; color: string; w?: number; r?: number }> = ({ g, k0, steps, start, dur = 24, end = INF, color, w = 14, r }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a0 = -90 + (360 / g.n) * k0;
  const sweep = (360 / g.n) * steps * ease(f, start, dur);
  const N = Math.max(2, Math.ceil(sweep / 3) + 1);
  const rr = r ?? g.R;
  const pts = Array.from({ length: N }, (_, i) => {
    const a = ((a0 + (sweep * i) / (N - 1)) * Math.PI) / 180;
    return `${g.cx + rr * Math.cos(a)},${g.cy + rr * Math.sin(a)}`;
  }).join(' ');
  return <polyline points={pts} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={vis(f, start, end)} />;
};
const Wedge: React.FC<{ g: G; k0: number; start: number; end?: number }> = ({ g, k0, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = P(g, k0);
  const [x2, y2] = P(g, k0 + 1);
  return <path d={`M${g.cx},${g.cy} L${x1},${y1} A${g.R},${g.R} 0 0 1 ${x2},${y2} Z`} fill="rgba(245,159,10,0.35)" stroke={AMB} strokeWidth={4} opacity={vis(f, start, end)} />;
};
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number; end?: number }> = ({ x1, y1, x2, y2, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 20);
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const d = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / d;
  const uy = (y2 - y1) / d;
  return (
    <g opacity={vis(f, start, end)}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`${ex},${ey} ${ex - ux * 30 - uy * 18},${ey - uy * 30 + ux * 18} ${ex - ux * 30 + uy * 18},${ey - uy * 30 - ux * 18}`} fill={color} />
    </g>
  );
};

// ---------- HTML building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: vis(f, start, end, 10) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number; center?: boolean }> = ({
  x, y, parts, size = 64, color = C.ink, lastColor, end = INF, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.08, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: vis(f, start, end, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; bg?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = false, w, bg = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color,
      background: bg ? 'rgba(255,255,255,0.92)' : undefined, borderRadius: 16, padding: bg ? '0 14px' : undefined, opacity: vis(f, start, end, 10) }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, start, end) }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- extra pieces for this video ----------
/** Purple gap pill just outside the arc of `steps` steps starting at corner k0. */
const GapPill: React.FC<{ g: G; k0: number; steps: number; text: string; start: number; end?: number; off?: number; size?: number; color?: string }> = ({
  g, k0, steps, text, start, end = INF, off = 50, size = 48, color = VIO,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = ((-90 + (360 / g.n) * (k0 + steps / 2)) * Math.PI) / 180;
  const x = g.cx + (g.R + off) * Math.cos(a);
  const h = size + 22;
  const y = Math.min(g.cy + (g.R + off) * Math.sin(a), 842 - h / 2);
  const w = Math.max(h, text.length * size * 0.55 + 34);
  const k = Math.min(1.08, pop(f, start));
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={vis(f, start, end, 6)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={color} />
      <text x={0} y={2} textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize={size} fontWeight={900} fontFamily="inherit">{text}</text>
    </g>
  );
};
/** Pie sector of the angle at corner v between corners a and b. */
const Ang: React.FC<{ g: G; v: number; a: number; b: number; start: number; end?: number; s?: number; color?: string }> = ({ g, v, a, b, start, end = INF, s = 56, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [vx, vy] = P(g, v);
  const un = (k: number): [number, number] => {
    const [x, y] = P(g, k);
    const d = Math.hypot(x - vx, y - vy);
    return [(x - vx) / d, (y - vy) / d];
  };
  const [ax, ay] = un(a);
  const [bx, by] = un(b);
  const sw = ax * by - ay * bx > 0 ? 1 : 0;
  const sc = s * Math.min(1.1, pop(f, start));
  return <path d={`M${vx},${vy} L${vx + ax * sc},${vy + ay * sc} A${sc},${sc} 0 0 ${sw} ${vx + bx * sc},${vy + by * sc} Z`} fill={color} fillOpacity={0.45} stroke={color} strokeWidth={4} strokeLinejoin="round" opacity={vis(f, start, end)} />;
};
/** A row of KaTeX (gap list) that can turn red / green and get struck out. */
const GapRow: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; recolor?: number; to?: string; strike?: number; w?: number; base?: string }> = ({
  x, y, start, end = INF, tex, size = 64, recolor = INF, to = RED, strike = INF, w = 210, base = C.ink,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: vis(f, start, end, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={f >= recolor ? to : base} />
      {f >= strike && <div style={{ position: 'absolute', left: -10, top: '50%', height: 8, borderRadius: 4, background: RED, width: (w + 20) * ease(f, strike, 10) }} />}
    </div>
  );
};
/** Triangle on the circle with the 3 corners filled; outlines the sides in ink. */
const Tri: React.FC<{ g: G; ks: [number, number, number]; start: number; end?: number; fill?: string; stroke?: string; w?: number; dim?: number }> = ({ g, ks, start, end = INF, fill = 'rgba(12,194,129,0.12)', stroke = C.ink, w = 6, dim }) => (
  <Fill g={g} ks={ks} start={start} end={end} fill={fill} stroke={stroke} w={w} dim={dim} />
);
/** Equal tick marks on selected sides of a triangle. */
const Ticks: React.FC<{ g: G; sides: [number, number][]; start: number; end?: number; color?: string }> = ({ g, sides, start, end = INF, color = '#333' }) => (
  <>
    {sides.map(([a, b], i) => (
      <Tk key={i} g={g} a={a} b={b} start={start + i * 5} end={end} color={color} count={1} len={34} />
    ))}
  </>
);
const MiniPoly: React.FC<{ g: G; start: number; end?: number }> = ({ g, start, end = INF }) => {
  const f = useCurrentFrame();
  return <g opacity={ease(f, start, 8)}><Poly g={g} start={start} end={end} /></g>;
};


// ---------- pieces for this video ----------
type XY = [number, number];
const G0: G = { cx: 560, cy: 450, R: 310, n: 12 };
const GI: G = { cx: 960, cy: 450, R: 310, n: 12 };
const O: XY = [G0.cx, G0.cy];
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** Angle sector at point v between rays to a and b (any coordinates), with a letter / number label on the bisector. */
const AngXY: React.FC<{ v: XY; a: XY; b: XY; start: number; end?: number; s?: number; color?: string; label?: string; lr?: number; ls?: number; ghost?: boolean }> = ({
  v, a, b, start, end = INF, s = 70, color = GRN, label, lr, ls = 52, ghost = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const un = (p: XY): XY => {
    const d = Math.hypot(p[0] - v[0], p[1] - v[1]);
    return [(p[0] - v[0]) / d, (p[1] - v[1]) / d];
  };
  const [ax, ay] = un(a);
  const [bx, by] = un(b);
  const sw = ax * by - ay * bx > 0 ? 1 : 0;
  const sc = s * Math.min(1.1, pop(f, start));
  const mx = ax + bx;
  const my = ay + by;
  const md = Math.hypot(mx, my) || 1;
  const rr = lr ?? s + 44;
  return (
    <g opacity={vis(f, start, end) * (ghost ? 0.4 : 1)}>
      <path d={`M${v[0]},${v[1]} L${v[0] + ax * sc},${v[1] + ay * sc} A${sc},${sc} 0 0 ${sw} ${v[0] + bx * sc},${v[1] + by * sc} Z`} fill={color} fillOpacity={0.4} stroke={color} strokeWidth={4} strokeLinejoin="round" />
      {label && <text x={v[0] + (mx / md) * rr} y={v[1] + (my / md) * rr} textAnchor="middle" dominantBaseline="central" fill={color} fontSize={ls} fontWeight={900} fontFamily="inherit" stroke="#fff" strokeWidth={8} paintOrder="stroke">{label}</text>}
    </g>
  );
};
/** Same, with polygon corners as k indices. */
const AngK: React.FC<{ g: G; v: number; a: number; b: number; start: number; end?: number; s?: number; color?: string; label?: string; lr?: number; ghost?: boolean }> = ({ g, v, a, b, ...r }) => (
  <AngXY v={P(g, v)} a={P(g, a)} b={P(g, b)} {...r} />
);
const FillXY: React.FC<{ pts: XY[]; start: number; end?: number; fill: string; stroke?: string; w?: number }> = ({ pts, start, end = INF, fill, stroke, w = 4 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" opacity={vis(f, start, end)} />;
};
const LnXY: React.FC<{ a: XY; b: XY; start: number; end?: number; color: string; w?: number; dur?: number; dash?: string }> = ({ a, b, start, end = INF, color, w = 6, dur = 14, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={vis(f, start, end)} />;
};
/** Circular sector at the center over `steps` steps from corner k0. */
const Sec: React.FC<{ g: G; k0: number; steps: number; start: number; end?: number; color?: string }> = ({ g, k0, steps, start, end = INF, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = P(g, k0);
  const [x2, y2] = P(g, k0 + steps);
  return <path d={`M${g.cx},${g.cy} L${x1},${y1} A${g.R},${g.R} 0 ${steps * 2 > g.n ? 1 : 0} 1 ${x2},${y2} Z`} fill={color} fillOpacity={0.3} stroke={color} strokeWidth={4} opacity={vis(f, start, end)} />;
};
/** A corner that jumps through `ps` over the side a-b, one stop every `dt` frames from t0: triangle + angle wedge, hidden between stops. */
const Hop: React.FC<{ g: G; a: number; b: number; ps: number[]; t0: number; dt: number; end?: number; s?: number; color?: string; trail?: boolean }> = ({ g, a, b, ps, t0, dt, end = INF, s = 70, color = GRN, trail = false }) => (
  <>
    {ps.map((p, i) => {
      const st = t0 + i * dt;
      const en = i === ps.length - 1 ? end : t0 + (i + 1) * dt;
      return (
        <g key={i}>
          <Fill g={g} ks={[p, a, b]} start={st} end={en} fill="rgba(12,194,129,0.12)" stroke={C.ink} w={5} />
          <AngK g={g} v={p} a={a} b={b} start={st + 2} end={en} s={s} color={color} />
          {trail && <Glow g={g} k={p} start={st} end={end} color={GRN} r={22} />}
        </g>
      );
    })}
  </>
);
const Counter: React.FC<{ x: number; y: number; t: [number, string][]; end?: number; size?: number; color?: string }> = ({ x, y, t, end = INF, size = 110, color = AMB }) => {
  const f = useCurrentFrame();
  if (f >= end || f < t[0][0]) return null;
  let s = t[0][1];
  for (const [fr, tx] of t) if (f >= fr) s = tx;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>{s}</div>;
};
const Check: React.FC<{ x: number; y: number; start: number; end?: number; s?: number }> = ({ x, y, start, end = INF, s = 40 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = Math.min(1, pop(f, start));
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <polyline points={`${x - s},${y} ${x - s * 0.3},${y + s * 0.8} ${x + s},${y - s * 0.8}`} fill="none" stroke={OK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={k} />
    </svg>
  );
};
const Stamp: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, end = INF, children, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = Math.min(1.1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `rotate(-6deg) scale(${k})`, whiteSpace: 'nowrap', border: `10px solid ${RED}`, color: RED, borderRadius: 24, padding: '2px 30px', fontSize: size, fontWeight: 900, background: 'rgba(255,255,255,0.9)', opacity: vis(f, start, end, 6) }}>{children}</div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 1090, y = 140, w = 780, sz = 46, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Three')} of the {mk(m2, '12')} vertices of a regular 12-gon are chosen to form a triangle. For how many choices does the triangle have an angle of {mk(m3, 'exactly 45°')}?
    </div>
  );
};
const CHS = ['48', '72', '84', '96', '108'];
const ChoiceBlock: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 56, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const chip = (i: number) => {
    const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
    const green = i === 2 && f >= greenAt;
    const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
    return (
      <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
        <span style={{ fontSize: 48, color: green ? '#fff' : C.muted, fontWeight: 700 }}>{'ABCDE'[i]}</span>
        {CHS[i]}{green ? ' ✓' : ''}
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      <div style={{ display: 'flex', gap: 18 }}>{[0, 1, 2].map(chip)}</div>
      <div style={{ display: 'flex', gap: 18 }}>{[3, 4].map(chip)}</div>
    </div>
  );
};
const LT = (c: string) => <span style={{ color: C.muted, fontSize: 48, fontWeight: 700 }}>{c}</span>;
const SM = (t: string) => <span style={{ fontSize: 42, fontWeight: 700 }}>{t}</span>;
const MiniTri: React.FC<{ g: G; ks: [number, number, number]; start: number; end?: number; fill?: string; side?: [number, number]; sideColor?: string }> = ({ g, ks, start, end = INF, fill = 'rgba(12,194,129,0.14)', side, sideColor = GRN }) => (
  <>
    <MiniPoly g={g} start={start} end={end} />
    <Tri g={g} ks={ks} start={start} end={end} w={4} fill={fill} />
    {side && <Ln g={g} a={side[0]} b={side[1]} start={start} end={end} color={sideColor} w={7} dur={6} />}
  </>
);
const SIDE: [number, number] = [11, 2];

// ---------- intro ----------
const HOPS = [6, 4, 9, 7];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dt = Math.floor((scene.lines[0].frames * 0.95) / 4);
  const t1 = cu(scene, 1, 0.05);
  const slide = cu(scene, 1, 0.45);
  const T: XY = [1560, 470];
  const R = 110;
  return (
    <>
      <Svg>
        <Poly g={GI} />
        <Ln g={GI} a={11} b={2} start={0} color={GRN} w={12} dur={4} />
        <Hop g={GI} a={11} b={2} ps={HOPS} t0={6} dt={dt} end={t1} />
        {HOPS.map((p, i) => <AngK key={i} g={GI} v={p} a={11} b={2} start={t1 + i * 4} s={70} ghost />)}
        {HOPS.map((p, i) => {
          const V = P(GI, p);
          const ua = (k: number): XY => {
            const q = P(GI, k);
            const d = Math.hypot(q[0] - V[0], q[1] - V[1]);
            return [(q[0] - V[0]) / d, (q[1] - V[1]) / d];
          };
          const a = ua(11);
          const b = ua(2);
          const first = a[0] * b[1] - a[1] * b[0] > 0 ? a : b;
          const th = (Math.atan2(first[1], first[0]) * 180) / Math.PI;
          const q = ease(f, slide + i * 6, 40);
          if (f < slide + i * 6 - 2) return null;
          const sc = lerp(70 / R, 1, q);
          return (
            <g key={i} transform={`translate(${lerp(V[0], T[0], q)} ${lerp(V[1], T[1], q)}) rotate(${lerp(th, 0, q)}) scale(${sc})`}>
              <path d={`M0,0 L${R},0 A${R},${R} 0 0 1 ${R * Math.cos(Math.PI / 4)},${R * Math.sin(Math.PI / 4)} Z`} fill={GRN} fillOpacity={0.28} stroke={GRN} strokeWidth={4 / sc} strokeLinejoin="round" />
            </g>
          );
        })}
      </Svg>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: G = { cx: lerp(GI.cx, G0.cx, k), cy: 450, R: 310, n: 12 };
  const pulses = [cu(scene, 2, 0.14), cu(scene, 2, 0.34), cu(scene, 2, 0.52), cu(scene, 2, 0.7), cu(scene, 2, 0.84)];
  const tri = cu(scene, 0, 0.55);
  return (
    <>
      <Svg>
        <Poly g={g} />
        {[0, 4, 7].map((k2, i) => <Glow key={k2} g={G0} k={k2} start={tri + i * 6} end={cu(scene, 1, 0.1)} color={VIO} r={26} />)}
      </Svg>
      <QCard m1={cu(scene, 0, 0.58)} m2={cu(scene, 0, 0.78)} m3={cu(scene, 1, 0.55)} />
      <ChoiceBlock x={1090} y={600} pulses={pulses} start={cu(scene, 2, 0)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const c0 = cu(scene, 0, 0.45);
  return (
    <>
      <Svg>
        <Poly g={G0} />
        {Array.from({ length: 12 }, (_, k) => {
          const a = P(G0, k);
          const b = P(G0, (k + 1) % 12);
          return <Tk key={k} g={G0} a={a} b={b} start={cu(scene, 0, 0.05) + k * 4} end={cu(scene, 1, 0)} color={VIO} len={36} />;
        })}
        <Circ g={G0} start={c0} />
        <Tri g={G0} ks={[6, 11, 2]} start={cu(scene, 2, 0.1)} fill="rgba(12,194,129,0.14)" stroke={GRN} w={6} />
        <Tri g={G0} ks={[7, 0, 3]} start={cu(scene, 2, 0.4)} fill="rgba(123,97,255,0.14)" stroke={VIO} w={6} />
      </Svg>
      <Chip x={1020} y={200} start={cu(scene, 1, 0.1)} color={GRN} size={56}>at least one 45°</Chip>
      <Label x={1020} y={330} start={cu(scene, 1, 0.5)} size={110} weight={900} color={VIO}>? &nbsp;?</Label>
      <Label x={1020} y={470} start={cu(scene, 1, 0.55)} w={800} size={50} weight={800} color={C.muted}>the other two angles can be anything</Label>
      <Chip x={1020} y={640} start={cu(scene, 2, 0.75)} color={RED} soft size={64}>2 choices</Chip>
    </>
  );
};

// ---------- try1 ----------
const GT: G = { cx: 340, cy: 620, R: 215, n: 12 };
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Poly g={GT} />
      <Circ g={GT} start={-100} />
    </Svg>
    <QCard x={1100} w={770} />
    <ChoiceBlock x={1100} y={600} />
    <Chip x={785} y={265} center start={4} color={GRN} size={48}>Comment your answer</Chip>
    <Countdown scene={scene} seconds={5} x={790} y={600} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sol1Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w0 = cu(scene, 0, 0.3);
  const dt = Math.max(5, Math.floor((scene.lines[0].frames * 0.55) / 12));
  const j = Math.min(12, Math.max(0, Math.floor((f - w0) / dt)));
  const [wx, wy] = P(G0, j % 12);
  const [c2x, c2y] = P(G0, 6);
  return (
    <>
      <Svg>
        <Poly g={G0} />
        {f >= w0 && f < L(1) && (
          <g opacity={1 - ease(f, L(1) - 8, 8)}>
            {Array.from({ length: Math.min(12, j) }, (_, i) => (
              <Arc key={i} g={G0} k0={i} steps={1} start={0} dur={1} color={i % 2 ? VIO : AMB} w={14} />
            ))}
            <circle cx={wx} cy={wy} r={20} fill={AMB} />
          </g>
        )}
        <Dot x={O[0]} y={O[1]} r={12} color={VIO} start={cu(scene, 1, 0.1)} end={L(3)} />
        <Wedge g={G0} k0={0} start={cu(scene, 1, 0.25)} end={L(2)} />
        <Tri g={G0} ks={[6, 11, 2]} start={cu(scene, 2, 0.1)} end={L(3)} />
        <Glow g={G0} k={6} start={cu(scene, 2, 0.25)} end={L(3)} color={AMB} r={30} />
        <Arc g={G0} k0={11} steps={3} start={cu(scene, 2, 0.5)} end={L(3)} color="rgba(123,97,255,0.7)" w={18} />
        <Tri g={G0} ks={[6, 11, 2]} start={L(3)} fill="rgba(12,194,129,0.10)" />
        <Sec g={G0} k0={11} steps={3} start={cu(scene, 3, 0.25)} />
        <AngK g={G0} v={6} a={11} b={2} start={cu(scene, 3, 0.5)} s={90} color={GRN} />
        <Arc g={G0} k0={11} steps={3} start={L(3)} color="rgba(123,97,255,0.7)" w={18} dur={8} />
      </Svg>
      <Label x={560} y={385} center start={cu(scene, 0, 0.35)} end={L(1)} size={110} weight={900} color={AMB}>360°</Label>
      <EqSplit x={1020} y={200} end={L(2)} size={72} parts={[[T`360 \div 12`, cu(scene, 1, 0.3)], [T`= 30`, cu(scene, 1, 0.65)]]} lastColor={AMB} />
      <Label x={640} y={300} start={cu(scene, 1, 0.7)} end={L(2)} size={52} weight={900} color={AMB} bg>30°</Label>
      <Chip x={1020} y={200} start={cu(scene, 2, 0.25)} end={L(4)} color={AMB} soft size={52}>look across the gap</Chip>
      <Label x={1020} y={310} w={800} start={cu(scene, 3, 0.55)} size={56} weight={900} color={C.ink}>center angle <span style={{ color: AMB }}>vs</span> corner angle</Label>
      <Chip x={1020} y={440} start={cu(scene, 3, 0.8)} color={VIO} size={90}>half?</Chip>
    </>
  );
};

const Sol1Half: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const p6 = P(G0, 6);
  const p11 = P(G0, 11);
  const p2 = P(G0, 2);
  const p0 = P(G0, 0);
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Ln g={G0} a={11} b={2} start={0} color={GRN} w={8} dur={4} />
        <Dot x={O[0]} y={O[1]} r={12} color={VIO} start={0} />
        {/* L0 radii */}
        <LnXY a={O} b={p6} start={cu(scene, 0, 0.1)} color={VIO} w={6} />
        <LnXY a={O} b={p11} start={cu(scene, 0, 0.3)} color={VIO} w={6} />
        <LnXY a={O} b={p2} start={cu(scene, 0, 0.5)} color={VIO} w={6} />
        {[p6, p11, p2].map((p, i) => (
          <Tk key={i} g={G0} a={O} b={p} t={0.5} start={cu(scene, 0, 0.6) + i * 6} end={cu(scene, 2, 0)} color={VIO} len={30} />
        ))}
        {/* L1 line through the center */}
        <LnXY a={p6} b={p0} start={cu(scene, 1, 0.1)} color={C.ink} w={5} dur={26} />
        {/* L2 left triangle */}
        <FillXY pts={[p6, O, p11]} start={cu(scene, 2, 0.05)} fill="rgba(245,159,10,0.18)" />
        <AngXY v={p6} a={O} b={p11} start={cu(scene, 2, 0.4)} s={150} color={AMB} label="x" lr={190} />
        <AngXY v={p11} a={O} b={p6} start={cu(scene, 2, 0.6)} s={110} color={AMB} label="x" lr={135} />
        {/* L3 outside angle */}
        <AngXY v={O} a={p11} b={p0} start={cu(scene, 3, 0.2)} s={110} color={RED} label="2x" lr={175} />
        {/* L4 right triangle */}
        <FillXY pts={[p6, O, p2]} start={cu(scene, 4, 0.05)} fill="rgba(123,97,255,0.16)" />
        <AngXY v={p6} a={O} b={p2} start={cu(scene, 4, 0.3)} s={120} color={VIO} label="y" lr={230} />
        <AngXY v={p2} a={O} b={p6} start={cu(scene, 4, 0.5)} s={110} color={VIO} label="y" lr={150} />
        <AngXY v={O} a={p0} b={p2} start={cu(scene, 4, 0.7)} s={90} color={RED} label="2y" lr={125} />
      </Svg>
      <Label x={1020} y={200} start={cu(scene, 3, 0.45)} size={56} weight={900} color={C.muted}>third angle = 180° - 2x</Label>
      <Eq x={1020} y={290} start={cu(scene, 3, 0.55)} tex={T`\text{outside} = 180 - (180 - 2x) = 2x`} size={48} />
      <EqSplit x={1020} y={420} size={68} parts={[[T`\text{center} = 2x + 2y`, cu(scene, 5, 0.12)]]} />
      <EqSplit x={1020} y={510} size={68} parts={[[T`\text{corner} = x + y`, cu(scene, 5, 0.32)]]} lastColor={GRN} />
      <Chip x={1020} y={620} start={cu(scene, 5, 0.55)} color={VIO} soft size={50}>inscribed angle rule</Chip>
      <Label x={1020} y={710} w={840} start={cu(scene, 5, 0.7)} size={40} weight={700} color={C.muted}>center angle across the same gap, even past 180°</Label>
      <Label x={1020} y={190} w={800} start={cu(scene, 0, 0.5)} end={cu(scene, 3, 0)} size={52} weight={800} color={VIO}>all radii: equal</Label>
    </>
  );
};

const Sol1Three: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Poly g={G0} />
      <Tri g={G0} ks={[6, 11, 2]} start={0} fill="rgba(12,194,129,0.10)" />
      <AngK g={G0} v={6} a={11} b={2} start={0} s={90} color={GRN} />
      {[11, 0, 1].map((k, i) => (
        <Arc key={k} g={G0} k0={k} steps={1} start={cu(scene, 1, 0.3) + i * 14} dur={14} color={VIO} w={20} />
      ))}
    </Svg>
    <EqSplit x={1020} y={200} size={80} parts={[[T`30 \div 2`, cu(scene, 0, 0.1)], [T`= 15`, cu(scene, 0, 0.35)]]} lastColor={GRN} />
    <Chip x={1020} y={320} start={cu(scene, 0, 0.6)} color={GRN} size={56}>15° per step</Chip>
    <EqSplit x={1020} y={470} size={80} parts={[[T`45`, cu(scene, 1, 0.1)], [T`= 15 \times 3`, cu(scene, 1, 0.3)]]} lastColor={VIO} />
    <Chip x={1020} y={620} start={cu(scene, 1, 0.65)} color={VIO} soft size={56}>45° ↔ 3 steps</Chip>
  </>
);

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const s0 = cu(scene, 0, 0.3);
  const dt = Math.max(6, Math.floor((scene.lines[0].frames * 0.62) / 12));
  const j = Math.min(11, Math.max(0, Math.floor((f - s0) / dt)));
  const on0 = f >= s0 && f < L(1);
  const hop0 = cu(scene, 3, 0.04);
  const hdt = Math.max(10, Math.floor((scene.lines[3].frames * 0.85) / 8));
  const hi = Math.min(7, Math.max(0, Math.floor((f - hop0) / hdt)));
  const sideKeep = (a: number, b: number) => <Ln g={G0} a={a} b={b} start={0} color={GRN} w={12} dur={4} />;
  return (
    <>
      <Svg>
        <Poly g={G0} />
        {on0 && (
          <g>
            {Array.from({ length: j }, (_, i) => {
              const [x1, y1] = P(G0, i);
              const [x2, y2] = P(G0, i + 3);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GRN} strokeOpacity={0.22} strokeWidth={8} strokeLinecap="round" />;
            })}
            {(() => {
              const [x1, y1] = P(G0, j);
              const [x2, y2] = P(G0, j + 3);
              return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={GRN} strokeWidth={13} strokeLinecap="round" />;
            })()}
          </g>
        )}
        {f >= L(1) && sideKeep(11, 2)}
        {[0, 1].map((k) => <Glow key={k} g={G0} k={k} start={cu(scene, 1, 0.1)} end={L(2)} color={GREY} r={30} />)}
        {[0, 1].map((k) => { const [x, y] = P(G0, k); return <Xmark key={k} x={x} y={y} s={26} start={cu(scene, 1, 0.5) + k * 8} end={L(2)} />; })}
        {/* L2: P = 0, the long way */}
        <Tri g={G0} ks={[0, 11, 2]} start={cu(scene, 2, 0.05)} end={L(3)} fill="rgba(239,67,67,0.10)" stroke={RED} w={6} />
        <AngK g={G0} v={0} a={11} b={2} start={cu(scene, 2, 0.2)} end={L(3)} s={80} color={RED} />
        <Arc g={G0} k0={2} steps={9} start={cu(scene, 2, 0.3)} dur={50} end={L(3)} color="rgba(123,97,255,0.65)" w={16} />
        {/* L3: the eight dots */}
        <Hop g={G0} a={11} b={2} ps={[3, 4, 5, 6, 7, 8, 9, 10]} t0={hop0} dt={hdt} end={L(4)} s={80} trail />
      </Svg>
      <Counter x={1020} y={190} t={[[s0, '×1'], ...Array.from({ length: 12 }, (_, i) => [s0 + i * dt, `×${i + 1}`] as [number, string])]} end={L(1)} />
      <Label x={1020} y={190} start={cu(scene, 1, 0.2)} end={L(2)} w={800} size={56} weight={800} color={C.muted}>short way: two dots, no good</Label>
      <EqSplit x={1020} y={200} end={L(3)} size={84} parts={[[T`15 \times 9`, cu(scene, 2, 0.5)], [rc('= 135'), cu(scene, 2, 0.8)]]} />
      <Counter x={1020} y={190} t={Array.from({ length: 8 }, (_, i) => [hop0 + i * hdt, `${i + 1}`] as [number, string])} end={L(4)} size={150} color={GRN} />
      <Label x={1200} y={230} start={hop0} end={L(4)} size={100} weight={900} color={GRN}>45° each</Label>
      <EqSplit x={1020} y={430} size={96} parts={[[T`12 \times 8`, cu(scene, 4, 0.1)], [T`= 96`, cu(scene, 4, 0.38)]]} />
      <Stamp x={1280} y={640} start={cu(scene, 4, 0.7)}>twice?</Stamp>
    </>
  );
};

const Sol1Double: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const gA: G = { cx: 1280, cy: 330, R: 100, n: 12 };
  const gB: G = { cx: 1620, cy: 330, R: 100, n: 12 };
  const hdt = Math.max(8, Math.floor((scene.lines[3].frames * 0.8) / 12));
  const h0 = cu(scene, 3, 0.04);
  const hi = Math.min(11, Math.max(0, Math.floor((f - h0) / hdt)));
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Tri g={G0} ks={[0, 3, 9]} start={0} end={h0} fill="rgba(33,196,93,0.12)" stroke={C.ink} w={6} />
        <AngK g={G0} v={3} a={0} b={9} start={cu(scene, 0, 0.2)} end={h0} s={80} color={GRN} />
        <AngK g={G0} v={9} a={3} b={0} start={cu(scene, 0, 0.4)} end={h0} s={80} color={GRN} />
        <Ln g={G0} a={0} b={3} start={cu(scene, 0, 0.55)} end={h0} color={GRN} w={12} />
        <Ln g={G0} a={9} b={0} start={cu(scene, 0, 0.75)} end={h0} color={GRN} w={12} />
        <GapPill g={G0} k0={9} steps={3} text="3" start={cu(scene, 2, 0.1)} end={h0} />
        <GapPill g={G0} k0={0} steps={3} text="3" start={cu(scene, 2, 0.25)} end={h0} />
        <GapPill g={G0} k0={3} steps={6} text="6" start={cu(scene, 2, 0.42)} end={h0} />
        <RA g={G0} v={0} a={3} b={9} start={cu(scene, 2, 0.7)} end={h0} s={44} />
        {/* L1 two copies */}
        <MiniTri g={gA} ks={[0, 3, 9]} start={cu(scene, 1, 0.1)} end={L(2)} side={[0, 3]} />
        <MiniTri g={gB} ks={[0, 3, 9]} start={cu(scene, 1, 0.35)} end={L(2)} side={[9, 0]} />
        {/* L3 the right corner visits every dot */}
        {Array.from({ length: 12 }, (_, k) => (
          <g key={k}>
            <Tri g={G0} ks={[k, (k + 3) % 12, (k + 9) % 12]} start={h0 + k * hdt} end={k === 11 ? L(4) : h0 + (k + 1) * hdt} fill="rgba(33,196,93,0.12)" stroke={C.ink} w={6} />
            <RA g={G0} v={k} a={(k + 3) % 12} b={(k + 9) % 12} start={h0 + k * hdt + 2} end={k === 11 ? L(4) : h0 + (k + 1) * hdt} s={44} />
          </g>
        ))}
      </Svg>
      <Label x={1280} y={450} center start={cu(scene, 1, 0.2)} end={L(2)} size={48} weight={800} color={GRN}>from side 1</Label>
      <Label x={1620} y={450} center start={cu(scene, 1, 0.45)} end={L(2)} size={48} weight={800} color={GRN}>from side 2</Label>
      <Chip x={1450} y={560} center start={cu(scene, 1, 0.7)} end={L(2)} color={RED} size={80}>×2</Chip>
      <EqSplit x={1020} y={200} end={L(3)} size={72} parts={[[T`15 \times 6`, cu(scene, 2, 0.6)], [T`= 90`, cu(scene, 2, 0.85)]]} lastColor={GRN} />
      <Counter x={1020} y={190} t={Array.from({ length: 12 }, (_, i) => [h0 + i * hdt, `×${i + 1}`] as [number, string])} end={L(4)} />
      <EqSplit x={1020} y={250} end={L(5)} size={96} parts={[[T`96`, cu(scene, 4, 0.55)], [T`- 12`, cu(scene, 4, 0.8)]]} />
      <EqSplit x={1020} y={250} size={96} parts={[[T`96 - 12`, L(5) - 2], [T`= 84`, cu(scene, 5, 0.35)]]} lastColor={OK} />
      <ChoiceBlock x={1020} y={480} start={L(5)} greenAt={cu(scene, 5, 0.5)} />
      <Confetti x={1450} y={400} start={lineEnd(scene, 5)} seed={25} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2: the list ----------
const PAIRS: [number, number][] = [[15, 120], [30, 105], [45, 90], [60, 75]];
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const rowY = (i: number) => 300 + i * 100;
  const tEnd = L(7);
  const mini: G = { cx: 0, cy: 0, R: 38, n: 12 };
  const th = (cx: number, cy: number): G => ({ ...mini, cx, cy });
  const chips = [15, 30, 45, 60, 75, 90, 105, 120];
  const thumbs: [number, number[], number][] = [
    [0, [3, 10], cu(scene, 5, 0.1)],
    [1, [4, 9], cu(scene, 5, 0.3)],
  ];
  const rowStart = [cu(scene, 2, 0.08), cu(scene, 2, 0.3), cu(scene, 2, 0.52), cu(scene, 2, 0.74)];
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Ln g={G0} a={11} b={2} start={cu(scene, 3, 0.1)} color={GRN} w={12} dur={4} />
        <Tri g={G0} ks={[6, 11, 2]} start={cu(scene, 3, 0.2)} end={cu(scene, 4, 0.45)} fill="rgba(12,194,129,0.12)" stroke={C.ink} w={6} />
        <Tri g={G0} ks={[7, 11, 2]} start={cu(scene, 4, 0.5)} end={L(5)} fill="rgba(123,97,255,0.12)" stroke={VIO} w={6} />
        <AngK g={G0} v={6} a={11} b={2} start={cu(scene, 3, 0.3)} end={cu(scene, 4, 0.45)} s={80} color={GRN} />
        <AngK g={G0} v={7} a={11} b={2} start={cu(scene, 4, 0.55)} end={L(5)} s={80} color={GRN} />
        {thumbs.map(([r, ps, s], i) => (
          <g key={i}>
            <MiniTri g={th(1700, rowY(r) + 36)} ks={[ps[0], 11, 2]} start={s} end={tEnd} fill="rgba(12,194,129,0.14)" side={SIDE} />
            <MiniTri g={th(1815, rowY(r) + 36)} ks={[ps[1], 11, 2]} start={s + 8} end={tEnd} fill="rgba(123,97,255,0.14)" side={SIDE} />
          </g>
        ))}
        <MiniTri g={th(1700, rowY(2) + 36)} ks={[0, 3, 9]} start={cu(scene, 6, 0.1)} end={tEnd} />
        <MiniTri g={th(1700, rowY(3) + 36)} ks={[6, 11, 2]} start={cu(scene, 4, 0.5)} end={tEnd} fill="rgba(12,194,129,0.14)" side={SIDE} />
        <MiniTri g={th(1815, rowY(3) + 36)} ks={[7, 11, 2]} start={cu(scene, 4, 0.5)} end={tEnd} fill="rgba(123,97,255,0.14)" side={SIDE} />
        <Check x={1815} y={730} start={cu(scene, 6, 0.8)} end={tEnd} s={36} />
      </Svg>
      <EqSplit x={1020} y={200} end={L(2)} size={64} parts={[[T`45 + ? + ? = 180`, cu(scene, 0, 0.12)]]} />
      <EqSplit x={1020} y={290} end={L(2)} size={72} parts={[[T`? + ? = 135`, cu(scene, 0, 0.45)]]} lastColor={VIO} />
      {chips.map((c, i) => (
        <Chip key={c} x={1020 + (i % 4) * 150} y={420 + Math.floor(i / 4) * 90} start={cu(scene, 1, 0.1) + i * 4} end={L(2)} color={VIO} size={46}>{c}</Chip>
      ))}
      <Chip x={1020} y={640} start={cu(scene, 1, 0.55)} end={L(2)} color={GRN} soft size={52}>multiples of 15</Chip>
      {/* table */}
      <Label x={1020} y={215} start={rowStart[0]} end={tEnd} size={42} weight={800} color={C.muted}>angles</Label>
      <Label x={1280} y={215} start={rowStart[0]} end={tEnd} size={48} weight={800} color={C.muted}>spots</Label>
      <Label x={1540} y={215} start={rowStart[0]} end={tEnd} size={48} weight={800} color={C.muted}>count</Label>
      <Card x={1000} y={rowY(3) - 12} w={640} h={96} start={cu(scene, 3, 0.05)} end={L(4)} color={OK} />
      {PAIRS.map(([a, b], i) => (
        <EqSplit key={i} x={1020} y={rowY(i)} end={tEnd} size={52} parts={[[`${a},\\ ${b}`, rowStart[i]]]} lastColor={i === 3 && L(3) > 0 ? OK : C.ink} />
      ))}
      <EqSplit x={1280} y={rowY(3)} end={tEnd} size={56} parts={[[T`12`, cu(scene, 3, 0.55)], [T`\times 2`, cu(scene, 4, 0.5)]]} />
      <EqSplit x={1540} y={rowY(3)} end={tEnd} size={56} parts={[[T`24`, cu(scene, 4, 0.78)]]} lastColor={OK} />
      <EqSplit x={1280} y={rowY(0)} end={tEnd} size={56} parts={[[T`12 \times 2`, cu(scene, 5, 0.12)]]} />
      <EqSplit x={1540} y={rowY(0)} end={tEnd} size={56} parts={[[T`24`, cu(scene, 5, 0.2)]]} lastColor={OK} />
      <EqSplit x={1280} y={rowY(1)} end={tEnd} size={56} parts={[[T`12 \times 2`, cu(scene, 5, 0.32)]]} />
      <EqSplit x={1540} y={rowY(1)} end={tEnd} size={56} parts={[[T`24`, cu(scene, 5, 0.4)]]} lastColor={OK} />
      <EqSplit x={1280} y={rowY(2)} end={tEnd} size={56} parts={[[T`12`, cu(scene, 6, 0.1)]]} />
      <EqSplit x={1540} y={rowY(2)} end={tEnd} size={56} parts={[[T`12`, cu(scene, 6, 0.2)]]} lastColor={OK} />
      <EqSplit x={1020} y={720} end={L(6)} size={72} parts={[[T`3 \times 24`, cu(scene, 5, 0.7)], [T`= 72`, cu(scene, 5, 0.9)]]} />
      <EqSplit x={1020} y={720} end={tEnd} size={72} parts={[[T`72 + 12`, cu(scene, 6, 0.5)], [T`= 84`, cu(scene, 6, 0.75)]]} lastColor={OK} />
      <Card x={1020} y={230} w={400} h={220} start={cu(scene, 7, 0.15)} color={GRN} />
      <Label x={1220} y={290} center start={cu(scene, 7, 0.2)} size={64} weight={900} color={GRN}>side</Label>
      <Label x={1220} y={370} center start={cu(scene, 7, 0.25)} size={60} weight={800}>= fast</Label>
      <Card x={1460} y={230} w={400} h={220} start={cu(scene, 7, 0.55)} color={VIO} />
      <Label x={1660} y={290} center start={cu(scene, 7, 0.6)} size={64} weight={900} color={VIO}>list</Label>
      <Label x={1660} y={370} center start={cu(scene, 7, 0.65)} size={48} weight={800}>= no repeats</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const slot = (start: number, end: number) => <Card x={1020} y={170} w={840} h={140} start={start} end={end} />;
  const CX = 1054;
  const gM: G = { cx: 1500, cy: 640, R: 100, n: 12 };
  const gN: G = { cx: 1760, cy: 640, R: 100, n: 12 };
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Tri g={G0} ks={[0, 3, 9]} start={cu(scene, 0, 0.55)} end={L(1)} fill="rgba(239,67,67,0.12)" stroke={RED} w={7} />
        <Tri g={G0} ks={[0, 3, 9]} start={cu(scene, 1, 0.55)} end={L(2)} fill="rgba(33,196,93,0.14)" stroke={OK} w={7} />
        <MiniTri g={gM} ks={[6, 11, 2]} start={cu(scene, 3, 0.55)} side={SIDE} />
        <MiniTri g={gN} ks={[7, 11, 2]} start={cu(scene, 3, 0.7)} fill="rgba(123,97,255,0.14)" side={SIDE} />
      </Svg>
      {slot(cu(scene, 0, 0.02), L(1))}
      <EqSplit x={CX} y={192} end={L(1)} size={72} parts={[[LT('D'), cu(scene, 0, 0.05)], [rc('96'), cu(scene, 0, 0.1)], [T`= 12 \times 8`, cu(scene, 0, 0.3)]]} />
      <Label x={1020} y={360} w={840} start={cu(scene, 0, 0.55)} end={L(1)} size={60} weight={900} color={RED}>12 counted twice</Label>
      {slot(L(1), L(2))}
      <EqSplit x={CX} y={192} end={L(2)} size={72} parts={[[LT('B'), L(1) + 2], [rc('72'), L(1) + 4], [T`= 96 - 12 - 12`, cu(scene, 1, 0.3)]]} />
      <Label x={1020} y={360} w={840} start={cu(scene, 1, 0.55)} end={L(2)} size={56} weight={900} color={OK}>the 12 triangles with 45-45-90 belong!</Label>
      {slot(L(2), L(3))}
      <EqSplit x={CX} y={192} end={L(3)} size={72} parts={[[LT('E'), L(2) + 2], [rc('108'), L(2) + 4], [T`= 96 + 12`, cu(scene, 2, 0.3)]]} />
      <Label x={1020} y={360} w={840} start={cu(scene, 2, 0.6)} end={L(3)} size={56} weight={800} color={RED}>added instead of taken away</Label>
      {slot(L(3), INF)}
      <EqSplit x={CX} y={192} size={72} parts={[[LT('A'), L(3) + 2], [rc('48'), L(3) + 4], [T`= 4 \times 12`, cu(scene, 3, 0.2)]]} />
      <Label x={1020} y={360} w={840} start={cu(scene, 3, 0.45)} size={56} weight={800} color={VIO}>the mirror pair is a different triangle</Label>
      <Label x={1630} y={760} center start={cu(scene, 3, 0.75)} size={48} weight={800} color={VIO}>mirror</Label>
    </>
  );
};

// ---------- variant ----------
const G9: G = { cx: 560, cy: 450, R: 310, n: 9 };
const G9T: G = { cx: 340, cy: 620, R: 215, n: 9 };
const VCard: React.FC<{ x: number; y: number; w: number; t: number[] }> = ({ x, y, w, t }) => {
  const f = useCurrentFrame();
  const s = (i: number, children: React.ReactNode, bold = false) => (
    <span style={{ opacity: ease(f, t[i], 8), fontWeight: bold ? 900 : 700, color: bold ? GRN : C.ink }}>{children}</span>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, lineHeight: 1.3, ...fadeUp(f, t[0] - 4, 8) }}>
      {s(0, 'Three of the ')}{s(0, '9', true)}{s(0, ' vertices of a regular ')}{s(0, '9-gon', true)}{s(0, ' are chosen to form a triangle. ')}{s(1, 'For how many choices does the triangle have an angle of ')}{s(2, 'exactly 60°', true)}{s(1, '?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Poly g={G9} />
      {[1, 4, 7].map((k, i) => <Glow key={k} g={G9} k={k} start={cu(scene, 0, 0.3) + i * 8} end={cu(scene, 1, 0.1)} color={VIO} r={26} />)}
    </Svg>
    <Chip x={1100} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={1100} y={270} w={770} t={[cu(scene, 0, 0.15), cu(scene, 1, 0), cu(scene, 1, 0.5)]} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Poly g={G9T} /></Svg>
    <Chip x={1100} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={1100} y={270} w={770} t={[-20, -20, -20]} />
    <Countdown scene={scene} seconds={5} x={790} y={640} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const EQ3: [number, number, number][] = [[0, 3, 6], [1, 4, 7], [2, 5, 8]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 6);
  const hop0 = cu(scene, 2, 0.04);
  const hdt = Math.max(10, Math.floor((scene.lines[2].frames * 0.8) / 5));
  const cols = [GRN, VIO, AMB];
  return (
    <>
      <Svg>
        <Poly g={G9} />
        <Ln g={G9} a={8} b={2} start={cu(scene, 1, 0.1)} end={L(3)} color={GRN} w={12} dur={4} />
        <Arc g={G9} k0={8} steps={3} start={cu(scene, 1, 0.2)} end={L(2)} color="rgba(123,97,255,0.7)" w={16} />
        <Hop g={G9} a={8} b={2} ps={[3, 4, 5, 6, 7]} t0={hop0} dt={hdt} end={L(3)} s={70} trail />
        {EQ3.map((ks, i) => (
          <g key={i}>
            <Fill g={G9} ks={ks} start={cu(scene, 4, 0.1 + 0.25 * i)} end={L(5)} fill={`${cols[i]}22`} stroke={cols[i]} w={7} />
            {ks.map((k) => <Glow key={k} g={G9} k={k} start={cu(scene, 4, 0.1 + 0.25 * i)} end={L(5)} color={cols[i]} r={22} />)}
          </g>
        ))}
        <Fill g={G9} ks={[0, 3, 6]} start={L(5)} fill="rgba(12,194,129,0.14)" stroke={GRN} w={10} />
      </Svg>
      <EqSplit x={1020} y={190} end={L(2)} size={72} parts={[[T`360 \div 9`, cu(scene, 0, 0.1)], [T`= 40`, cu(scene, 0, 0.3)]]} />
      <EqSplit x={1020} y={290} end={L(2)} size={72} parts={[[T`40 \div 2`, cu(scene, 0, 0.55)], [T`= 20`, cu(scene, 0, 0.78)]]} lastColor={GRN} />
      <EqSplit x={1020} y={410} end={L(2)} size={72} parts={[[T`60`, cu(scene, 1, 0.08)], [T`= 20 \times 3`, cu(scene, 1, 0.2)]]} lastColor={VIO} />
      <Chip x={1020} y={540} start={cu(scene, 1, 0.55)} end={L(2)} color={GRN} size={56}>side × 9</Chip>
      <Counter x={1020} y={190} t={Array.from({ length: 5 }, (_, i) => [hop0 + i * hdt, `${i + 1}`] as [number, string])} end={L(3)} size={150} color={GRN} />
      <EqSplit x={1020} y={560} end={L(6)} size={84} parts={[[T`9 \times 5`, cu(scene, 2, 0.55)], [T`= 45`, cu(scene, 2, 0.8)]]} />
      <EqSplit x={1020} y={190} end={L(4)} size={72} parts={[[T`180 - 60 - 60`, cu(scene, 3, 0.25)], [T`= 60`, cu(scene, 3, 0.65)]]} lastColor={GRN} />
      <EqSplit x={1020} y={190} end={L(5)} size={80} parts={[[T`9 \div 3`, cu(scene, 4, 0.7)], [T`= 3`, cu(scene, 4, 0.88)]]} />
      <Chip x={1020} y={190} start={cu(scene, 5, 0.3)} end={L(6)} color={RED} soft size={56}>1 real + 2 extra</Chip>
      <EqSplit x={1020} y={310} end={L(6)} size={80} parts={[[T`3 \times 2`, cu(scene, 5, 0.6)], [T`= 6`, cu(scene, 5, 0.85)]]} lastColor={RED} />
      <EqSplit x={1020} y={250} size={110} parts={[[T`45 - 6`, cu(scene, 6, 0.1)], [T`= 39`, cu(scene, 6, 0.55)]]} lastColor={OK} />
      <Confetti x={1450} y={520} start={end} seed={45} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Tri g={G0} ks={[6, 11, 2]} start={0} end={L(1)} fill="rgba(12,194,129,0.10)" />
        <Sec g={G0} k0={11} steps={3} start={cu(scene, 0, 0.2)} end={L(1)} />
        <AngK g={G0} v={6} a={11} b={2} start={cu(scene, 0, 0.35)} end={L(1)} s={90} color={GRN} />
        <Tri g={G0} ks={[0, 3, 9]} start={L(1)} fill="rgba(33,196,93,0.12)" stroke={C.ink} w={6} />
        <AngK g={G0} v={3} a={0} b={9} start={L(1) + 6} s={70} color={GRN} />
        <AngK g={G0} v={9} a={3} b={0} start={L(1) + 10} s={70} color={GRN} />
      </Svg>
      <Chip x={1020} y={200} start={cu(scene, 0, 0.25)} end={L(1)} color={AMB} soft size={60}>center ÷ 2</Chip>
      <Chip x={1020} y={330} start={cu(scene, 0, 0.55)} end={L(1)} color={GRN} soft size={60}>angle → steps</Chip>
      <Chip x={1020} y={250} start={cu(scene, 1, 0.2)} end={L(2)} color={RED} soft size={60}>same triangle twice?</Chip>
      <SignOff start={at(scene, 2, 0.4)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-steps': Sol1Steps,
  'sol1-half': Sol1Half,
  'sol1-three': Sol1Three,
  'sol1-count': Sol1Count,
  'sol1-double': Sol1Double,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 12-gon with the triangle 0,3,9 and ONE 45° corner (the insight, two equal angles, stays out). No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { cx: 330, cy: 290, R: 255, n: 12 };
  const p = (k: number) => P(g, k);
  const wedge = (v: number, a: number, b: number) => {
    const [vx, vy] = p(v);
    const un = (k: number): [number, number] => {
      const [x, y] = p(k);
      const d = Math.hypot(x - vx, y - vy);
      return [(x - vx) / d, (y - vy) / d];
    };
    const [ax, ay] = un(a);
    const [bx, by] = un(b);
    const sw = ax * by - ay * bx > 0 ? 1 : 0;
    const s = 80;
    return <path d={`M${vx},${vy} L${vx + ax * s},${vy + ay * s} A${s},${s} 0 0 ${sw} ${vx + bx * s},${vy + by * s} Z`} fill={GRN} fillOpacity={0.5} stroke={GRN} strokeWidth={5} strokeLinejoin="round" />;
  };
  const line = (a: number, b: number, c: string, w: number) => <line x1={p(a)[0]} y1={p(a)[1]} x2={p(b)[0]} y2={p(b)[1]} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Spot Them', <span key="u" style={{ color: RED }}>All</span>]}>
      <svg width={660} height={600} viewBox="0 0 660 600">
        <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke="#c9ced8" strokeWidth={5} />
        {Array.from({ length: 12 }, (_, k) => {
          const [x1, y1] = p(k);
          const [x2, y2] = p((k + 1) % 12);
          return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={7} strokeLinecap="round" />;
        })}
        <polygon points={[0, 3, 9].map((k) => p(k).join(',')).join(' ')} fill="rgba(33,196,93,0.10)" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        {wedge(3, 0, 9)}
        {line(0, 3, GRN, 14)}
        {Array.from({ length: 12 }, (_, k) => <circle key={k} cx={p(k)[0]} cy={p(k)[1]} r={15} fill="#333" />)}
        <text x={p(3)[0] - 70} y={p(3)[1] + 70} textAnchor="middle" fill={GRN} fontSize={56} fontWeight={900} fontFamily="inherit" stroke="#fff" strokeWidth={8} paintOrder="stroke">45°</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
