import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-twelve-gon-acute-scalene';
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
const G0: G = { cx: 640, cy: 450, R: 320, n: 12 };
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

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 1090, y = 140, w = 780, sz = 46, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      {mk(m2, 'Three of the 12 vertices')} of a {mk(m1, 'regular 12-gon')} are chosen to form a triangle. For how many choices is the triangle {mk(m3, 'acute')} with {mk(m4, 'three sides of different lengths')}?
    </div>
  );
};
const CHS = ['12', '24', '28', '36', '40'];
const ChoiceBlock: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 56, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const chip = (i: number) => {
    const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
    const green = i === 1 && f >= greenAt;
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

// ---------- intro ----------
const GI: G = { cx: 960, cy: 450, R: 330, n: 12 };
const HOOK: { ks: [number, number, number]; v: number; a: number; b: number }[] = [
  { ks: [0, 1, 4], v: 1, a: 0, b: 4 },
  { ks: [3, 5, 7], v: 5, a: 3, b: 7 },
  { ks: [6, 8, 11], v: 8, a: 6, b: 11 },
];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = cu(scene, 1);
  const q = cu(scene, 1, 0.5);
  return (
    <>
      <Svg>
        <Poly g={GI} />
        {HOOK.map((h, i) => {
          const s = cu(scene, 0, 0.12 + 0.2 * i);
          return (
            <g key={i}>
              <Fill g={GI} ks={h.ks} start={s} fill="rgba(239,67,67,0.16)" stroke={RED} w={6} dim={L2} />
              <Ang g={GI} v={h.v} a={h.a} b={h.b} start={s + 10} end={L2} s={60} />
            </g>
          );
        })}
      </Svg>
      <Chip x={1330} y={190} start={cu(scene, 0, 0.62)} end={L2 + 10} color={RED} soft size={56}>obtuse</Chip>
      <div style={{ position: 'absolute', left: GI.cx - 85, top: GI.cy - 85, width: 170, height: 170, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900,
        opacity: ease(f, q, 8), transform: `scale(${f < q ? 0 : Math.min(1.1, pop(f, q))})`, boxShadow: '0 6px 20px rgba(33,196,93,0.35)' }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: G = { cx: 960 - 320 * k, cy: 450, R: 330 - 10 * k, n: 12 };
  const tri = cu(scene, 1, 0.55);
  const pulses = [cu(scene, 3, 0.08), cu(scene, 3, 0.4), cu(scene, 3, 0.72), cu(scene, 4, 0.1), cu(scene, 4, 0.55)];
  return (
    <>
      <Svg>
        <Poly g={g} />
        <Fill g={G0} ks={[1, 5, 8]} start={tri} end={tri + 50} fill="rgba(154,163,173,0.35)" stroke={GREY} />
        {[1, 5, 8].map((k2, i) => <Glow key={k2} g={G0} k={k2} start={tri + i * 5} end={tri + 50} color={VIO} r={26} />)}
      </Svg>
      <QCard m1={cu(scene, 1, 0.7)} m2={cu(scene, 1, 0.3)} m3={cu(scene, 2, 0.35)} m4={cu(scene, 2, 0.6)} />
      <ChoiceBlock x={1090} y={600} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const SketchSharp: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={190} height={190} style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }} viewBox="0 0 190 190">
      <polygon points="20,160 175,150 95,25" fill="rgba(12,194,129,0.2)" stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
    </svg>
  );
};
const SketchScalene: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg width={190} height={190} style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }} viewBox="0 0 190 190">
      <polygon points="20,160 175,150 95,25" fill="rgba(123,97,255,0.18)" stroke={VIO} strokeWidth={8} strokeLinejoin="round" />
      <line x1={98} y1={150} x2={98} y2={166} stroke="#333" strokeWidth={6} strokeLinecap="round" />
      <line x1={142} y1={86} x2={158} y2={92} stroke="#333" strokeWidth={6} strokeLinecap="round" />
      <line x1={142} y1={92} x2={158} y2={86} stroke="#333" strokeWidth={6} strokeLinecap="round" />
      <line x1={50} y1={96} x2={66} y2={90} stroke="#333" strokeWidth={6} strokeLinecap="round" />
      <line x1={54} y1={104} x2={70} y2={98} stroke="#333" strokeWidth={6} strokeLinecap="round" />
      <line x1={58} y1={112} x2={74} y2={106} stroke="#333" strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const s1 = cu(scene, 0, 0.1);
  const s2 = cu(scene, 1, 0.05);
  const c3 = cu(scene, 2, 0.3);
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Circ g={G0} start={c3} />
        {Array.from({ length: 12 }, (_, k) => (
          <Arc key={k} g={G0} k0={k} steps={1} start={c3 + 20 + k * 6} dur={8} end={c3 + 20 + k * 6 + 12} color={k % 2 ? VIO : AMB} w={14} />
        ))}
      </Svg>
      <Card x={1100} y={170} w={760} h={230} start={s1} color={GRN} />
      <SketchSharp x={1125} y={190} start={s1 + 6} />
      <Label x={1340} y={198} start={s1 + 6} size={68} weight={900} color={GRN}>acute</Label>
      <Label x={1340} y={282} start={s1 + 12} size={48} weight={800}>every angle &lt; 90°</Label>
      <Card x={1100} y={450} w={760} h={230} start={s2} color={VIO} />
      <SketchScalene x={1125} y={470} start={s2 + 6} />
      <Label x={1340} y={478} start={s2 + 6} size={68} weight={900} color={VIO}>scalene</Label>
      <Label x={1340} y={562} start={s2 + 12} size={48} weight={800}>no two sides equal</Label>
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

// ---------- solution 1: count the gaps ----------
const DEMO: [number, number, number] = [0, 2, 6];
const Sol1Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w0 = cu(scene, 0, 0.3);
  const dt = Math.max(5, Math.floor((scene.lines[0].frames * 0.62) / 12));
  const walkEnd = w0 + 13 * dt;
  const [cx0, cy0] = [G0.cx, G0.cy];
  const triS = cu(scene, 1, 0.02);
  const mid = (k0: number, steps: number): [number, number] => {
    const a = ((-90 + 30 * (k0 + steps / 2)) * Math.PI) / 180;
    return [G0.cx + (G0.R - 6) * Math.cos(a), G0.cy + (G0.R - 6) * Math.sin(a)];
  };
  const [m1x, m1y] = mid(6, 6);
  const [m2x, m2y] = mid(2, 4);
  const [c2x, c2y] = P(G0, 2);
  const [c0x, c0y] = P(G0, 0);
  const j = Math.min(12, Math.max(0, Math.floor((f - w0) / dt)));
  const [wx, wy] = P(G0, j % 12);
  return (
    <>
      <Svg>
        <Poly g={G0} />
        {/* L1: the walker */}
        {f >= w0 && f < L(1) && (
          <g opacity={1 - ease(f, L(1) - 8, 8)}>
            {Array.from({ length: Math.min(12, j) }, (_, i) => (
              <Arc key={i} g={G0} k0={i} steps={1} start={0} dur={1} color={i % 2 ? VIO : AMB} w={14} />
            ))}
            <circle cx={wx} cy={wy} r={20} fill={AMB} />
          </g>
        )}
        {/* L2: the demo triangle and its gaps */}
        <Tri g={G0} ks={DEMO} start={triS} />
        <GapPill g={G0} k0={0} steps={2} text="2" start={cu(scene, 1, 0.22)} end={L(5) + 40} />
        <GapPill g={G0} k0={2} steps={4} text="4" start={cu(scene, 1, 0.34)} end={L(5) + 40} />
        <GapPill g={G0} k0={6} steps={6} text="6" start={cu(scene, 1, 0.46)} end={L(5) + 40} />
        {/* L3: each corner looks across its gap */}
        <Glow g={G0} k={2} start={cu(scene, 2, 0.12)} end={cu(scene, 2, 0.5)} color={AMB} r={30} />
        <Arrow x1={c2x} y1={c2y} x2={m1x} y2={m1y} color={AMB} start={cu(scene, 2, 0.2)} end={cu(scene, 2, 0.5)} />
        <Arc g={G0} k0={6} steps={6} start={cu(scene, 2, 0.3)} end={cu(scene, 2, 0.5)} color="rgba(245,159,10,0.55)" w={16} />
        <Glow g={G0} k={0} start={cu(scene, 2, 0.55)} end={L(3)} color={AMB} r={30} />
        <Arrow x1={c0x} y1={c0y} x2={m2x} y2={m2y} color={AMB} start={cu(scene, 2, 0.6)} end={L(3)} />
        <Arc g={G0} k0={2} steps={4} start={cu(scene, 2, 0.68)} end={L(3)} color="rgba(245,159,10,0.55)" w={16} />
        {/* L5: center, wedge, corner angle */}
        <Dot x={cx0} y={cy0} r={12} color={VIO} start={cu(scene, 4, 0.12)} end={L(5)} />
        <Wedge g={G0} k0={0} start={cu(scene, 4, 0.2)} end={L(5)} />
        <Ln g={G0} a={6} b={1} start={cu(scene, 4, 0.5)} end={L(5)} color={VIO} w={5} dash="3 12" />
        <Ln g={G0} a={6} b={0} start={cu(scene, 4, 0.5)} end={L(5)} color={VIO} w={5} dash="3 12" />
        <Ang g={G0} v={6} a={0} b={1} start={cu(scene, 4, 0.55)} end={L(5)} s={120} color={AMB} />
        {/* L6: the three angles */}
        <RA g={G0} v={2} a={0} b={6} start={cu(scene, 5, 0.42)} s={42} />
      </Svg>
      <Label x={780} y={150} center start={cu(scene, 4, 0.22)} end={L(5)} size={50} weight={900} color={AMB} bg>30°</Label>
      <Label x={780} y={660} center start={cu(scene, 4, 0.62)} end={L(5)} size={50} weight={900} color={AMB} bg>15°</Label>
      {/* panel */}
      <EqSplit x={1100} y={200} end={L(2)} parts={[[T`2 + 4 + 6`, cu(scene, 1, 0.66)], [T`= 12`, cu(scene, 1, 0.8)]]} />
      <Label x={1100} y={200} w={760} start={cu(scene, 2, 0.05)} end={L(3)} size={52} color={VIO}>each corner looks across a gap</Label>
      <EqSplit x={1100} y={200} parts={[[W('1 step ='), cu(scene, 3, 0.45)], [T`15^\circ`, cu(scene, 3, 0.55)]]} />
      <EqSplit x={1100} y={310} end={L(5)} parts={[[W('at the center: 1 step ='), cu(scene, 4, 0.2)], [T`30^\circ`, cu(scene, 4, 0.3)]]} />
      <EqSplit x={1100} y={410} end={L(5)} parts={[[W('at a corner: half ='), cu(scene, 4, 0.62)], [T`15^\circ`, cu(scene, 4, 0.72)]]} />
      <Label x={690} y={631} center start={cu(scene, 5, 0.14)} size={54} weight={900} color={VIO} bg>30°</Label>
      <Label x={690} y={190} center start={cu(scene, 5, 0.28)} size={54} weight={900} color={VIO} bg>60°</Label>
      <Label x={1010} y={228} center start={cu(scene, 5, 0.42)} size={54} weight={900} color={GRN} bg>90°</Label>
      <EqSplit x={1100} y={300} parts={[[T`12 \times 15^\circ`, cu(scene, 5, 0.62)], [T`= 180^\circ`, cu(scene, 5, 0.8)]]} />
    </>
  );
};

// ---------- solution 1: the rule ----------
const Sol1Acute: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Tri g={G0} ks={DEMO} start={0} end={L(1)} fill="rgba(12,194,129,0.08)" />
        <Arc g={G0} k0={6} steps={6} start={cu(scene, 0, 0.1)} end={L(1)} color="rgba(245,159,10,0.7)" w={18} />
        <GapPill g={G0} k0={6} steps={6} text="6" start={0} end={L(1)} />
      </Svg>
      <Label x={1100} y={200} w={760} start={cu(scene, 0, 0.1)} end={L(1)} size={54} weight={900} color={AMB}>6 steps = 90° = half the circle</Label>
      <Chip x={1100} y={190} start={cu(scene, 1, 0.45)} color={OK} soft size={56}>acute: every gap {'≤'} 5</Chip>
      <Label x={1100} y={310} w={760} start={cu(scene, 2, 0.5)} size={50} weight={800}>3 gaps, each {'≤'} 5, sum 12</Label>
      <GapRow x={1100} y={400} start={cu(scene, 3, 0.35)} tex={T`5,\ 5,\ 2`} />
      <GapRow x={1100} y={490} start={cu(scene, 3, 0.75)} tex={T`5,\ 4,\ 3`} />
      <GapRow x={1100} y={580} start={cu(scene, 4, 0.62)} tex={T`4,\ 4,\ 4`} />
      <GapRow x={1100} y={668} start={cu(scene, 5, 0.3)} tex={T`5 + 5 + 1 = 11 < 12\ \times`} base={RED} w={430} />
      <Chip x={1100} y={745} start={cu(scene, 5, 0.6)} color={RED} soft size={48}>a 1-step gap fails</Chip>
    </>
  );
};

// ---------- solution 1: the sides ----------
const Sol1Sides: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const sw = cu(scene, 2, 0.5);
  const sm = (cx: number, _k: number): G => ({ cx, cy: 610, R: 90, n: 12 });
  const chords: [number, number][] = [[0, 2], [0, 4], [0, 5]];
  return (
    <>
      <Svg>
        <Poly g={G0} />
        {/* L1: triangle 0,5,7 with sides coloured like the arcs they span */}
        <Tri g={G0} ks={[0, 5, 7]} start={cu(scene, 0, 0.05)} end={sw} fill="rgba(154,163,173,0.12)" stroke="none" />
        <Arc g={G0} k0={0} steps={5} start={cu(scene, 0, 0.15)} end={sw} color={VIO} w={14} />
        <Arc g={G0} k0={5} steps={2} start={cu(scene, 0, 0.4)} end={sw} color={AMB} w={14} />
        <Arc g={G0} k0={7} steps={5} start={cu(scene, 0, 0.6)} end={sw} color={VIO} w={14} />
        <Ln g={G0} a={0} b={5} start={cu(scene, 0, 0.2)} end={sw} color={VIO} w={9} />
        <Ln g={G0} a={5} b={7} start={cu(scene, 0, 0.45)} end={sw} color={AMB} w={9} />
        <Ln g={G0} a={7} b={0} start={cu(scene, 0, 0.65)} end={sw} color={VIO} w={9} />
        <GapPill g={G0} k0={0} steps={5} text="5" start={cu(scene, 0, 0.25)} end={sw} />
        <GapPill g={G0} k0={5} steps={2} text="2" start={cu(scene, 0, 0.5)} end={sw} />
        <GapPill g={G0} k0={7} steps={5} text="5" start={cu(scene, 0, 0.7)} end={sw} />
        {/* L3 */}
        <Ticks g={G0} sides={[[0, 5], [7, 0]]} start={cu(scene, 2, 0.1)} end={sw} />
        <Xmark x={640} y={560} s={50} start={cu(scene, 2, 0.34)} end={sw} />
        <Tri g={G0} ks={[0, 4, 8]} start={sw} end={L(3)} fill="rgba(239,67,67,0.10)" stroke={C.ink} />
        <Ticks g={G0} sides={[[0, 4], [4, 8], [8, 0]]} start={sw + 8} end={L(3)} />
        <Xmark x={640} y={450} s={50} start={cu(scene, 2, 0.8)} end={L(3)} />
        {/* L4 */}
        <Tri g={G0} ks={[0, 3, 7]} start={cu(scene, 3, 0.05)} fill="rgba(33,196,93,0.16)" stroke={OK} w={8} />
        <GapPill g={G0} k0={0} steps={3} text="3" start={cu(scene, 3, 0.2)} />
        <GapPill g={G0} k0={3} steps={4} text="4" start={cu(scene, 3, 0.3)} />
        <GapPill g={G0} k0={7} steps={5} text="5" start={cu(scene, 3, 0.4)} />
        {/* L2 strip */}
        {chords.map(([a, b], i) => {
          const g = sm(1230 + i * 250, i);
          const s = cu(scene, 1, 0.15 + 0.25 * i);
          return (
            <g key={i}>
              <MiniPoly g={g} start={s} end={L(2)} />
              <Ln g={g} a={a} b={b} start={s + 6} end={L(2)} color={AMB} w={10} dur={14} />
            </g>
          );
        })}
      </Svg>
      <GapRow x={1100} y={180} start={cu(scene, 0, 0.55)} tex={T`5,\ 5,\ 2`} recolor={cu(scene, 2, 0.3)} strike={cu(scene, 2, 0.4)} />
      <GapRow x={1100} y={280} start={cu(scene, 2, 0.6)} tex={T`4,\ 4,\ 4`} recolor={cu(scene, 2, 0.78)} strike={cu(scene, 2, 0.86)} />
      <GapRow x={1100} y={380} start={cu(scene, 3, 0.3)} tex={T`3,\ 4,\ 5`} recolor={cu(scene, 3, 0.3)} to={OK} />
    </>
  );
};

// ---------- solution 1: counting ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 5);
  const s0 = cu(scene, 1, 0.14);
  const dt = Math.max(5, Math.floor((scene.lines[1].frames * 0.72) / 12));
  const idx = Math.min(11, Math.max(0, Math.floor((f - s0) / dt)));
  const mini = (cx: number): G => ({ cx, cy: 400, R: 125, n: 12 });
  const gA = mini(1250);
  const gB = mini(1640);
  return (
    <>
      <Svg>
        <Poly g={G0} />
        {/* L1: the 3-step side */}
        <Tri g={G0} ks={[0, 3, 7]} start={0} end={L(1)} fill="rgba(12,194,129,0.08)" stroke={GREY} w={4} />
        <Ln g={G0} a={0} b={3} start={cu(scene, 0, 0.3)} end={L(3)} color={GRN} w={12} />
        <GapPill g={G0} k0={0} steps={3} text="3" start={cu(scene, 0, 0.35)} end={L(1)} />
        {/* L2: the chord slides dot to dot */}
        {Array.from({ length: 12 }, (_, k) => {
          const t = s0 + k * dt;
          return (
            <g key={k}>
              <Ln g={G0} a={k} b={(k + 3) % 12} start={t} end={k === 11 ? L(2) : t + dt} color={GRN} w={12} dur={3} />
              <Ln g={G0} a={k} b={(k + 3) % 12} start={t + dt} end={L(2)} color="rgba(12,194,129,0.28)" w={5} dur={2} />
            </g>
          );
        })}
        {/* L3: the long way, 9 steps */}
        <Arc g={G0} k0={3} steps={9} start={cu(scene, 2, 0.25)} dur={34} end={L(3)} color="rgba(245,159,10,0.7)" w={18} />
        <GapPill g={G0} k0={3} steps={9} text="9 steps" start={cu(scene, 2, 0.5)} end={L(3)} />
        <Glow g={G0} k={7} start={cu(scene, 3, 0.3)} end={L(4)} color={AMB} r={28} />
        <Glow g={G0} k={8} start={cu(scene, 3, 0.62)} end={L(4)} color={AMB} r={28} />
        {/* L4: two copies */}
        <MiniPoly g={gA} start={cu(scene, 3, 0.1)} end={L(4)} />
        <Tri g={gA} ks={[0, 3, 7]} start={cu(scene, 3, 0.1)} end={L(4)} />
        <Ln g={gA} a={0} b={3} start={cu(scene, 3, 0.1)} end={L(4)} color={GRN} w={9} />
        <GapPill g={gA} k0={3} steps={4} text="4" start={cu(scene, 3, 0.28)} end={L(4)} off={44} size={44} />
        <GapPill g={gA} k0={7} steps={5} text="5" start={cu(scene, 3, 0.38)} end={L(4)} off={44} size={44} />
        <MiniPoly g={gB} start={cu(scene, 3, 0.48)} end={L(4)} />
        <Tri g={gB} ks={[0, 3, 8]} start={cu(scene, 3, 0.48)} end={L(4)} />
        <Ln g={gB} a={0} b={3} start={cu(scene, 3, 0.48)} end={L(4)} color={GRN} w={9} />
        <GapPill g={gB} k0={3} steps={5} text="5" start={cu(scene, 3, 0.62)} end={L(4)} off={44} size={44} />
        <GapPill g={gB} k0={8} steps={4} text="4" start={cu(scene, 3, 0.72)} end={L(4)} off={44} size={44} />
      </Svg>
      <Label x={1100} y={190} w={760} start={cu(scene, 0, 0.3)} end={L(1)} size={54} weight={900} color={GRN}>the 3-step side</Label>
      {f >= s0 && f < L(2) && (
        <div style={{ position: 'absolute', left: 1100, top: 220, fontSize: 150, fontWeight: 900, color: GRN, whiteSpace: 'nowrap', opacity: 1 - ease(f, L(2) - 8, 8) }}>×{idx + 1}</div>
      )}
      <Label x={1100} y={190} w={760} start={cu(scene, 2, 0.4)} end={L(3)} size={54} weight={900} color={AMB}>the long way round</Label>
      <Chip x={1100} y={620} start={cu(scene, 3, 0.82)} end={L(4)} color={OK} soft size={54}>2 choices</Chip>
      <EqSplit x={1100} y={200} size={96} parts={[[T`12`, cu(scene, 4, 0.1)], [T`\times 2`, cu(scene, 4, 0.55)]]} />
      <EqSplit x={1100} y={340} size={120} parts={[[T`= 24`, cu(scene, 5, 0.3)]]} lastColor={OK} />
      <ChoiceBlock x={1100} y={560} start={L(5)} greenAt={L(5) + 6} />
      <Confetti x={1600} y={420} start={end} seed={24} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: fix one corner ----------
const ORDERS: { ks: [number, number, number]; t: string }[] = [
  { ks: [0, 3, 7], t: '3-4-5' },
  { ks: [0, 3, 8], t: '3-5-4' },
  { ks: [0, 4, 7], t: '4-3-5' },
  { ks: [0, 4, 9], t: '4-5-3' },
  { ks: [0, 5, 8], t: '5-3-4' },
  { ks: [0, 5, 9], t: '5-4-3' },
];
const Pin: React.FC<{ g: G; k: number; start: number }> = ({ g, k, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [x, y] = P(g, k);
  const p = Math.min(1.08, pop(f, start));
  return (
    <g transform={`translate(${x} ${y - 30}) scale(${p})`}>
      <line x1={0} y1={0} x2={0} y2={34} stroke="#555" strokeWidth={6} strokeLinecap="round" />
      <circle cx={0} cy={-6} r={20} fill={RED} stroke="#fff" strokeWidth={4} />
    </g>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 5);
  const cyc = (i: number) => cu(scene, 1, 0.12 + i * 0.13);
  const cur = Math.min(5, Math.max(0, Math.floor((f - cu(scene, 1, 0.12)) / Math.max(4, scene.lines[1].frames * 0.13))));
  const t4 = cu(scene, 4, 0.2);
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Pin g={G0} k={0} start={cu(scene, 0, 0.12)} />
        <Glow g={G0} k={0} start={cu(scene, 0, 0.2)} end={L(1)} color={RED} r={26} />
        {/* L2: shuffle */}
        {ORDERS.map((o, i) => (
          <Tri key={i} g={G0} ks={o.ks} start={cyc(i)} end={i < 5 ? cyc(i + 1) : L(2)} fill="rgba(12,194,129,0.14)" />
        ))}
        {/* L3 grid */}
        {ORDERS.map((o, i) => {
          const g: G = { cx: 1240 + (i % 3) * 245, cy: 250 + Math.floor(i / 3) * 245, R: 78, n: 12 };
          const s = cu(scene, 2, 0.28 + 0.09 * i);
          return (
            <g key={i}>
              <MiniPoly g={g} start={s} end={L(3)} />
              <Tri g={g} ks={o.ks} start={s} end={L(3)} w={4} />
            </g>
          );
        })}
        {/* L4: every corner gets six */}
        {Array.from({ length: 12 }, (_, k) => (
          <Glow key={k} g={G0} k={k} start={cu(scene, 3, 0.1) + k * 8} end={cu(scene, 3, 0.1) + k * 8 + 16} color={OK} r={24} />
        ))}
        {/* L5: counted three times */}
        <Tri g={G0} ks={[0, 3, 7]} start={t4 - 8} end={L(6)} fill="rgba(12,194,129,0.14)" />
        {[0, 3, 7].map((k, i) => (
          <Glow key={k} g={G0} k={k} start={cu(scene, 4, 0.3) + i * 22} end={cu(scene, 4, 0.3) + i * 22 + 26} color={RED} r={28} />
        ))}
      </Svg>
      {/* L2 pills */}
      {f >= cu(scene, 1, 0.1) && f < L(2) && (
        <div style={{ position: 'absolute', left: 1100, top: 210, display: 'flex', gap: 18, opacity: 1 - ease(f, L(2) - 8, 8) }}>
          {ORDERS[cur].t.split('-').map((d, i) => (
            <div key={i} style={{ width: 96, height: 96, borderRadius: 48, background: VIO, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
          ))}
        </div>
      )}
      <Label x={1100} y={340} w={760} start={cu(scene, 1, 0.4)} end={L(2)} size={50} color={VIO}>3, 4, 5 in any order</Label>
      {ORDERS.map((o, i) => (
        <Label key={i} x={1240 + (i % 3) * 245} y={332 + Math.floor(i / 3) * 245} center start={cu(scene, 2, 0.28 + 0.09 * i) + 4} end={L(3)} size={48} weight={800} color={VIO}>{o.t}</Label>
      ))}
      <EqSplit x={1100} y={700} end={L(3)} parts={[[T`3`, cu(scene, 2, 0.3)], [T`\times 2`, cu(scene, 2, 0.45)], [T`\times 1`, cu(scene, 2, 0.6)], [T`= 6`, cu(scene, 2, 0.85)]]} />
      <EqSplit x={1100} y={200} end={L(6)} parts={[[T`12`, cu(scene, 3, 0.5)], [T`\times 6`, cu(scene, 3, 0.62)], [T`= 72`, cu(scene, 3, 0.85)]]} />
      <Chip x={1100} y={330} start={cu(scene, 4, 0.3)} end={L(5)} color={RED} soft size={54}>counted 3 times</Chip>
      <EqSplit x={1100} y={460} end={L(6)} parts={[[T`\dfrac{72}{3} = 24`, cu(scene, 5, 0.3)]]} size={92} lastColor={OK} />
      <Label x={1100} y={220} w={760} start={cu(scene, 6, 0.4)} size={54} weight={900} color={VIO}>every corner looks the same</Label>
      <Label x={1100} y={310} w={760} start={cu(scene, 6, 0.7)} size={54} weight={900} color={GRN}>count at one, then share</Label>
      <Confetti x={1620} y={620} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const LT = (c: string) => <span style={{ color: C.muted, fontSize: 48, fontWeight: 700 }}>{c}</span>;
const SM = (t: string) => <span style={{ fontSize: 42, fontWeight: 700 }}>{t}</span>;
const MiniTri: React.FC<{ g: G; ks: [number, number, number]; pills: [number, number, string, number][]; start: number; end?: number; fill?: string }> = ({ g, ks, pills, start, end = INF, fill }) => (
  <>
    <MiniPoly g={g} start={start} end={end} />
    <Tri g={g} ks={ks} start={start} end={end} w={4} fill={fill} />
    {pills.map(([k0, steps, text, s], i) => (
      <GapPill key={i} g={g} k0={k0} steps={steps} text={text} start={s} end={end} off={44} size={44} />
    ))}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const slot = (start: number, end: number) => <Card x={1100} y={170} w={760} h={140} start={start} end={end} />;
  const CX = 1134;
  const eq0 = cu(scene, 1, 0.08);
  const tipS = cu(scene, 1, 0.52);
  const fillA = 'rgba(245,159,10,0.18)';
  const ct = f >= cu(scene, 1, 0.86) ? '×12' : f >= cu(scene, 1, 0.42) ? '×4' : '';
  const gM: G = { cx: 1680, cy: 520, R: 110, n: 12 };
  return (
    <>
      <Svg>
        <Poly g={G0} />
        {/* L2: four positions of 0,4,8, then the tip of 0,5,7 steps around */}
        {Array.from({ length: 4 }, (_, k) => (
          <Tri key={k} g={G0} ks={[k, k + 4, k + 8]} start={eq0 + k * Math.round(scene.lines[1].frames * 0.1)} end={k < 3 ? eq0 + (k + 1) * Math.round(scene.lines[1].frames * 0.1) : tipS - 2} fill={fillA} />
        ))}
        {Array.from({ length: 12 }, (_, j) => {
          const dt = Math.round(scene.lines[1].frames * 0.03);
          return <Tri key={j} g={G0} ks={[j, (j + 5) % 12, (j + 7) % 12]} start={tipS + j * dt} end={j < 11 ? tipS + (j + 1) * dt : L(2)} fill={fillA} />;
        })}
        {/* L4: 0,5,7 still has equal sides */}
        <Tri g={G0} ks={[0, 5, 7]} start={cu(scene, 3, 0.3)} end={L(4)} fill="rgba(239,67,67,0.10)" />
        <Ticks g={G0} sides={[[0, 5], [7, 0]]} start={cu(scene, 3, 0.55)} end={L(4)} color={RED} />
        {/* L5-L6: 0,4,8 */}
        <Tri g={G0} ks={[0, 4, 8]} start={cu(scene, 4, 0.55)} end={L(6)} fill="rgba(239,67,67,0.10)" />
        <Ticks g={G0} sides={[[0, 4], [4, 8], [8, 0]]} start={cu(scene, 5, 0.12)} end={L(6)} />
        <Xmark x={640} y={450} s={50} start={cu(scene, 5, 0.5)} end={L(6)} />
        {/* L7-L8: 0,3,7 and its mirror */}
        <Tri g={G0} ks={[0, 3, 7]} start={cu(scene, 6, 0.05)} fill="rgba(33,196,93,0.14)" stroke={OK} w={7} />
        <Arc g={G0} k0={0} steps={3} start={cu(scene, 6, 0.15)} color={VIO} w={14} />
        <Arc g={G0} k0={3} steps={4} start={cu(scene, 6, 0.38)} color={VIO} w={14} />
        <Arc g={G0} k0={7} steps={5} start={cu(scene, 6, 0.6)} color={VIO} w={14} />
        <GapPill g={G0} k0={0} steps={3} text="3" start={cu(scene, 6, 0.22)} />
        <GapPill g={G0} k0={3} steps={4} text="4" start={cu(scene, 6, 0.45)} />
        <GapPill g={G0} k0={7} steps={5} text="5" start={cu(scene, 6, 0.67)} />
        <MiniTri g={gM} ks={[0, 3, 8]} start={cu(scene, 7, 0.1)} fill="rgba(33,196,93,0.14)" pills={[[0, 3, '3', cu(scene, 7, 0.2)], [3, 5, '5', cu(scene, 7, 0.32)], [8, 4, '4', cu(scene, 7, 0.44)]]} />
      </Svg>
      {/* cards */}
      {slot(cu(scene, 0, 0.02), L(3))}
      <EqSplit x={CX} y={192} end={L(3)} size={72} parts={[[LT('E'), cu(scene, 0, 0.05)], [rc('40'), cu(scene, 0, 0.1)], [SM('every acute triangle'), cu(scene, 0, 0.5)]]} />
      {ct && <div style={{ position: 'absolute', left: 1100, top: 350, fontSize: 110, fontWeight: 900, color: AMB, whiteSpace: 'nowrap', opacity: f < L(2) ? 1 : 0 }}>{ct}</div>}
      <EqSplit x={1100} y={350} end={L(3)} size={72} parts={[[T`4`, cu(scene, 2, 0.12)], [T`+ 12`, cu(scene, 2, 0.3)], [T`+ 24`, cu(scene, 2, 0.5)], [rc('= 40'), cu(scene, 2, 0.7)]]} />
      <Label x={1100} y={470} start={cu(scene, 2, 0.82)} end={L(3)} size={52} weight={800} color={C.muted}>out of 220 triangles</Label>
      {slot(L(3), L(4))}
      <EqSplit x={CX} y={192} end={L(4)} size={72} parts={[[LT('D'), L(3) + 2], [rc('36'), L(3) + 4], [T`= 40 - 4`, cu(scene, 3, 0.1)]]} />
      <Label x={1100} y={350} w={760} start={cu(scene, 3, 0.5)} end={L(4)} size={52} weight={800} color={RED}>5, 5, 2 still has 2 equal sides</Label>
      {slot(L(4), L(6))}
      <EqSplit x={CX} y={192} end={L(6)} size={72} parts={[[LT('C'), L(4) + 2], [rc('28'), L(4) + 4], [T`= 40 - 12`, cu(scene, 4, 0.1)]]} />
      <GapRow x={1100} y={350} start={cu(scene, 4, 0.2)} end={L(6)} tex={T`5,\ 5,\ 2`} recolor={cu(scene, 4, 0.2)} strike={cu(scene, 4, 0.4)} to={C.muted} />
      <GapRow x={1100} y={450} start={cu(scene, 4, 0.6)} end={L(6)} tex={T`4,\ 4,\ 4`} base={OK} recolor={cu(scene, 5, 0.4)} strike={cu(scene, 5, 0.5)} />
      {slot(L(6), INF)}
      <EqSplit x={CX} y={192} size={72} parts={[[LT('A'), L(6) + 2], [rc('12'), L(6) + 4], [SM('one order only'), cu(scene, 6, 0.1)]]} />
      <EqSplit x={1100} y={350} size={68} parts={[[T`3`, cu(scene, 6, 0.22)], [T`\to 4`, cu(scene, 6, 0.45)], [T`\to 5`, cu(scene, 6, 0.67)]]} />
      <Label x={1100} y={450} start={cu(scene, 6, 0.15)} end={L(7)} size={50} weight={800} color={VIO}>clockwise</Label>
      <Chip x={1100} y={560} start={cu(scene, 7, 0.08)} color={VIO} soft size={52}>mirror</Chip>
      <EqSplit x={1100} y={450} size={68} parts={[[T`3`, cu(scene, 7, 0.2)], [T`\to 5`, cu(scene, 7, 0.32)], [T`\to 4`, cu(scene, 7, 0.44)]]} />
      <EqSplit x={1100} y={700} size={84} parts={[[T`12 \times 2`, cu(scene, 7, 0.62)], [T`= 24`, cu(scene, 7, 0.82)]]} lastColor={OK} />
    </>
  );
};

// ---------- variant ----------
const G14: G = { cx: 640, cy: 450, R: 320, n: 14 };
const VCard: React.FC<{ x: number; y: number; w: number; t: number[] }> = ({ x, y, w, t }) => {
  const f = useCurrentFrame();
  const s = (i: number, children: React.ReactNode, bold = false) => (
    <span style={{ opacity: ease(f, t[i], 8), fontWeight: bold ? 900 : 700, color: bold ? GRN : C.ink }}>{children}</span>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, lineHeight: 1.3, ...fadeUp(f, t[0] - 4, 8) }}>
      {s(0, 'Three of the ')}{s(1, '14', true)}{s(0, ' vertices of a regular ')}{s(1, '14-gon', true)}{s(0, ' are chosen. ')}{s(2, 'How many triangles are ')}{s(3, 'acute', true)}{s(2, ' with ')}{s(3, 'three sides of different lengths', true)}{s(2, '?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg><Poly g={G14} /></Svg>
    <Chip x={1100} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={1100} y={290} w={780} t={[cu(scene, 0, 0.3), cu(scene, 0, 0.6), cu(scene, 1, 0), cu(scene, 1, 0.3)]} />
  </>
);
const G14T: G = { cx: 340, cy: 620, R: 215, n: 14 };
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Poly g={G14T} /></Svg>
    <Chip x={1100} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={1100} y={290} w={780} t={[-20, -20, -20, -20]} />
    <Countdown scene={scene} seconds={5} x={790} y={600} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 5);
  const paint = cu(scene, 2, 0.62);
  return (
    <>
      <Svg>
        <Poly g={G14} />
        <Arc g={G14} k0={0} steps={7} start={cu(scene, 0, 0.35)} end={L(1)} color="rgba(245,159,10,0.7)" w={16} />
        <Ln g={G14} a={0} b={3} start={cu(scene, 3, 0.05)} end={L(4)} color={GRN} w={12} />
        <Tri g={G14} ks={[0, 3, 8]} start={cu(scene, 3, 0.45)} end={L(4)} fill="rgba(33,196,93,0.14)" stroke={OK} w={6} />
        <Tri g={G14} ks={[0, 3, 9]} start={cu(scene, 3, 0.75)} end={L(4)} fill="rgba(245,159,10,0.10)" stroke={AMB} w={6} />
      </Svg>
      <EqSplit x={1100} y={170} end={L(3)} size={60} parts={[[W('gaps add to'), cu(scene, 0, 0.1)], [T`14`, cu(scene, 0, 0.25)]]} />
      <EqSplit x={1100} y={250} end={L(3)} size={60} parts={[[W('half the circle ='), cu(scene, 0, 0.4)], [T`7`, cu(scene, 0, 0.55)]]} />
      <EqSplit x={1100} y={330} end={L(3)} size={60} parts={[[W('each gap'), cu(scene, 0, 0.7)], [T`\le 6`, cu(scene, 0, 0.85)]]} lastColor={OK} />
      <GapRow x={1100} y={430} end={L(3)} start={cu(scene, 1, 0.3)} tex={T`6,\ 6,\ 2`} recolor={paint} />
      <GapRow x={1100} y={520} end={L(3)} start={cu(scene, 1, 0.6)} tex={T`6,\ 5,\ 3`} recolor={paint} to={OK} />
      <GapRow x={1100} y={610} end={L(3)} start={cu(scene, 1, 0.85)} tex={T`6,\ 4,\ 4`} recolor={paint} />
      <GapRow x={1100} y={700} end={L(3)} start={cu(scene, 2, 0.25)} tex={T`5,\ 5,\ 4`} recolor={paint} />
      <Chip x={1100} y={180} start={cu(scene, 3, 0.15)} end={L(4)} color={GRN} soft size={56}>14 spots</Chip>
      <EqSplit x={1100} y={310} end={L(4)} size={68} parts={[[T`11 = 5 + 6`, cu(scene, 3, 0.55)]]} />
      <EqSplit x={1100} y={410} end={L(4)} size={68} parts={[[T`11 = 6 + 5`, cu(scene, 3, 0.82)]]} />
      <EqSplit x={1100} y={220} size={96} parts={[[T`14`, cu(scene, 4, 0.1)], [T`\times 2`, cu(scene, 4, 0.55)]]} />
      <EqSplit x={1100} y={360} size={120} parts={[[T`= 28`, cu(scene, 5, 0.25)]]} lastColor={OK} />
      <Confetti x={1600} y={480} start={end} seed={28} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const gA: G = { cx: 1270, cy: 640, R: 110, n: 12 };
  const gB: G = { cx: 1650, cy: 640, R: 110, n: 12 };
  return (
    <>
      <Svg>
        <Poly g={G0} end={L(2)} />
        <Tri g={G0} ks={[0, 3, 7]} start={cu(scene, 0, 0.2)} end={L(2)} fill="rgba(33,196,93,0.14)" stroke={OK} w={7} />
        <GapPill g={G0} k0={0} steps={3} text="3" start={cu(scene, 0, 0.4)} end={L(2)} />
        <GapPill g={G0} k0={3} steps={4} text="4" start={cu(scene, 0, 0.5)} end={L(2)} />
        <GapPill g={G0} k0={7} steps={5} text="5" start={cu(scene, 0, 0.6)} end={L(2)} />
        <Tri g={G0} ks={[0, 3, 8]} start={cu(scene, 1, 0.65)} end={L(2)} fill="rgba(245,159,10,0.12)" stroke={AMB} w={6} />
        <MiniTri g={gA} ks={[0, 3, 7]} start={cu(scene, 1, 0.55)} end={L(2)} fill="rgba(33,196,93,0.14)" pills={[[0, 3, '3', cu(scene, 1, 0.6)], [3, 4, '4', cu(scene, 1, 0.64)], [7, 5, '5', cu(scene, 1, 0.68)]]} />
        <MiniTri g={gB} ks={[0, 3, 8]} start={cu(scene, 1, 0.7)} end={L(2)} fill="rgba(245,159,10,0.12)" pills={[[0, 3, '3', cu(scene, 1, 0.74)], [3, 5, '5', cu(scene, 1, 0.78)], [8, 4, '4', cu(scene, 1, 0.82)]]} />
      </Svg>
      <Label x={1100} y={200} w={760} start={cu(scene, 0, 0.1)} end={L(1)} size={58} weight={900} color={GRN}>acute exactly when every gap is less than half the circle</Label>
      <Label x={1100} y={190} w={760} start={cu(scene, 1, 0.05)} end={L(2)} size={52} weight={900} color={VIO}>list the gap patterns</Label>
      <Label x={1100} y={265} w={760} start={cu(scene, 1, 0.3)} end={L(2)} size={52} weight={900} color={GRN}>count each one's spots</Label>
      <Label x={1100} y={340} w={760} start={cu(scene, 1, 0.5)} end={L(2)} size={52} weight={900} color={AMB}>mirror order = new triangle</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-steps': Sol1Steps,
  'sol1-acute': Sol1Acute,
  'sol1-sides': Sol1Sides,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 12-gon with ONE triangle 0,3,7. No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { cx: 330, cy: 290, R: 255, n: 12 };
  const tri = [0, 3, 7].map((k) => P(g, k).join(',')).join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="u" style={{ color: RED }}>40?</span>]}>
      <svg width={660} height={600} viewBox="0 0 660 600">
        {Array.from({ length: 12 }, (_, k) => {
          const [x1, y1] = P(g, k);
          const [x2, y2] = P(g, (k + 1) % 12);
          return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={8} strokeLinecap="round" />;
        })}
        <polygon points={tri} fill="rgba(123,97,255,0.32)" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        {Array.from({ length: 12 }, (_, k) => <circle key={k} cx={P(g, k)[0]} cy={P(g, k)[1]} r={17} fill="#333" />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
