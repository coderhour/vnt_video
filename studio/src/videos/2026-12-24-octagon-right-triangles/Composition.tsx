import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-octagon-right-triangles';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of an exact word in line i (word timing from words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word) {
      if (seen++ < nth) continue;
      return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const rc2 = (s: string) => <span style={{ color: RED }}>{s}</span>;

// ---------- geometry ----------
// n corners, corner k at screen angle a0 + 360/n * k (y grows downward)
type G = { cx: number; cy: number; R: number; n: number; a0: number };
type Pt = number | [number, number];
const P = (g: G, k: number, r = g.R): [number, number] => {
  const a = ((g.a0 + (360 / g.n) * k) * Math.PI) / 180;
  return [g.cx + r * Math.cos(a), g.cy + r * Math.sin(a)];
};
const pt = (g: G, p: Pt): [number, number] => (typeof p === 'number' ? P(g, p) : p);
const dotR = (g: G) => Math.max(4, Math.min(14, g.R / 23.5));
const oct = (cx: number, cy: number, R: number): G => ({ cx, cy, R, n: 8, a0: 22.5 });
const dec = (cx: number, cy: number, R: number): G => ({ cx, cy, R, n: 10, a0: -90 });
const G0 = oct(500, 475, 300); // circle top y = 175, clear of the chapter pill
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
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={Math.max(3, dr / 3)} strokeLinecap="round" />;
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
const Fill: React.FC<{ g: G; ks: number[]; start: number; end?: number; fill: string; stroke?: string; w?: number }> = ({ g, ks, start, end = INF, fill, stroke, w = 5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pts = ks.map((k) => P(g, k).join(',')).join(' ');
  return <polygon points={pts} fill={fill} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" opacity={vis(f, start, end)} />;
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
/** A small angle sector at corner v between corners a and b. */
const Ang: React.FC<{ g: G; v: number; a: number; b: number; r?: number; start: number; end?: number; color: string }> = ({ g, v, a, b, r = 80, start, end = INF, color }) => {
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
  const sweep = ax * by - ay * bx > 0 ? 1 : 0;
  return <path d={`M${vx},${vy} L${vx + ax * r},${vy + ay * r} A${r},${r} 0 0 ${sweep} ${vx + bx * r},${vy + by * r} Z`} fill={color} fillOpacity={0.4} stroke={color} strokeWidth={4} opacity={vis(f, start, end)} />;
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
/** Arc of the circle from corner k0, `steps` corners long (progressive). */
const Arc: React.FC<{ g: G; k0: number; steps: number; start: number; dur?: number; end?: number; color: string; w?: number }> = ({ g, k0, steps, start, dur = 24, end = INF, color, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a0 = g.a0 + (360 / g.n) * k0;
  const sweep = (360 / g.n) * steps * ease(f, start, dur);
  const N = Math.max(2, Math.ceil(sweep / 3) + 1);
  const pts = Array.from({ length: N }, (_, i) => {
    const a = ((a0 + (sweep * i) / (N - 1)) * Math.PI) / 180;
    return `${g.cx + g.R * Math.cos(a)},${g.cy + g.R * Math.sin(a)}`;
  }).join(' ');
  return <polyline points={pts} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={vis(f, start, end)} />;
};
/** Pie slice from the center over `steps` corner steps starting at corner k0. */
const Wedge: React.FC<{ g: G; k0: number; steps?: number; start: number; end?: number }> = ({ g, k0, steps = 1, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = P(g, k0);
  const [x2, y2] = P(g, k0 + steps);
  const large = (360 / g.n) * steps > 180 ? 1 : 0;
  return <path d={`M${g.cx},${g.cy} L${x1},${y1} A${g.R},${g.R} 0 ${large} 1 ${x2},${y2} Z`} fill="rgba(245,159,10,0.30)" stroke={AMB} strokeWidth={4} opacity={vis(f, start, end)} />;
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
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.08, p)})`, transformOrigin: '0 50%', opacity: vis(f, start, end, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
/** Text that gets struck through at frame `at`. */
const Strike: React.FC<{ at: number; children: string }> = ({ at, children }) => {
  const f = useCurrentFrame();
  return <span style={{ textDecoration: f >= at ? 'line-through' : 'none', textDecorationThickness: 7, textDecorationColor: C.ink }}>{children}</span>;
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

// ---------- question card and choices ----------
const PX = 1060; // right panel left edge
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; w?: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = PX, w = 810, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: 140, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      How many {mk(m3, 'right triangles')} have {mk(m2, 'all three vertices')} among the 8 vertices of a {mk(m1, 'regular octagon')}?
    </div>
  );
};
const CHS = ['8', '16', '24', '32', '48'];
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

// ---------- intro ----------
const ALL8 = [0, 1, 2, 3, 4, 5, 6, 7];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = wd(scene, 0, 'three');
  const how = wd(scene, 0, 'how');
  const q = wd(scene, 0, 'triangles');
  return (
    <>
      <Svg>
        <Fill g={G0} ks={ALL8} start={0} fill="rgba(239,67,67,0.16)" stroke={RED} w={12} />
        <Poly g={G0} />
        {[0, 3, 5].map((k, i) => <Glow key={k} g={G0} k={k} start={three + i * 10} end={how} color={AMB} r={34} />)}
      </Svg>
      <div style={{ position: 'absolute', left: 1180, top: 330, width: 280, height: 280, borderRadius: '50%', background: AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 220, fontWeight: 900,
        opacity: ease(f, q, 8), transform: `rotate(-10deg) scale(${f < q ? 0 : Math.min(1.1, pop(f, q))})` }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wd(scene, 3, 'eight'), wd(scene, 3, 'sixteen'), wd(scene, 3, 'twenty-four'), wd(scene, 3, 'thirty-two'), wd(scene, 3, 'forty-eight')];
  const tri = wd(scene, 2, 'three');
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Fill g={G0} ks={[0, 2, 5]} start={tri} end={tri + 50} fill="rgba(154,163,173,0.35)" stroke={GREY} />
      </Svg>
      <QCard m1={wd(scene, 1, 'regular')} m2={wd(scene, 2, 'three')} m3={wd(scene, 2, 'right')} />
      <ChoiceBlock x={PX} y={450} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq0 = wd(scene, 0, 'square');
  const eq = wd(scene, 1, 'equal');
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Circ g={G0} start={wd(scene, 1, 'so')} />
        {ALL8.map((k, i) => (
          <Tk key={k} g={G0} a={k} b={(k + 1) % 8} start={eq + i * 3} end={wd(scene, 1, 'so')} />
        ))}
        <g opacity={ease(f, sq0, 10)}>
          <polyline points="1080,690 1080,810 1200,810" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="1080,770 1120,770 1120,810 1080,810" fill="rgba(12,194,129,0.3)" stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
        </g>
      </Svg>
      <Label x={1250} y={715} start={wd(scene, 0, 'ninety')} size={76} weight={900} color={GRN}>90°</Label>
      <QCard />
      <ChoiceBlock x={PX} y={450} />
    </>
  );
};

// ---------- try1 ----------
const GT = oct(340, 600, 205);
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Poly g={GT} />
      <Circ g={GT} start={-100} />
    </Svg>
    <QCard />
    <ChoiceBlock x={PX} y={450} />
    <Chip x={420} y={220} start={4} color={GRN} size={48}>Comment your answer</Chip>
    <Countdown scene={scene} seconds={5} x={790} y={580} tick={TICK} />
  </>
);

// ---------- solution 1: the square corner ----------
const Sol1Angle: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const tA = wd(scene, 0, 'triangle');
  const sq = wd(scene, 3, 'square');
  const half2 = wd(scene, 3, 'half', 1);
  const dia = wd(scene, 4, 'diameter');
  const s0 = wd(scene, 5, 'triangle');
  const s1 = wd(scene, 5, 'circle');
  const cen: [number, number] = [G0.cx, G0.cy];
  const [qx, qy] = P(G0, 2);
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Circ g={G0} start={-100} />
        {/* L1: an ordinary triangle 2-5-0, the corner at 2 */}
        <Fill g={G0} ks={[2, 5, 0]} start={tA} end={sq} fill="rgba(12,194,129,0.10)" />
        <Ln g={G0} a={2} b={5} start={tA} end={sq} color={C.ink} w={6} />
        <Ln g={G0} a={5} b={0} start={tA + 6} end={sq} color={C.ink} w={6} />
        <Ln g={G0} a={0} b={2} start={tA + 12} end={sq} color={C.ink} w={6} />
        <Glow g={G0} k={2} start={wd(scene, 0, 'corner')} end={sq} color={AMB} r={34} />
        {/* L2: the arc across from it */}
        <Arc g={G0} k0={5} steps={3} start={wd(scene, 1, 'arc')} dur={34} end={half2 + 14} color="rgba(245,159,10,0.55)" w={16} />
        {/* L3: corner angle and the center angle */}
        <Ang g={G0} v={2} a={5} b={0} r={90} start={wd(scene, 2, 'angle')} end={sq} color={VIO} />
        <Wedge g={G0} k0={5} steps={3} start={wd(scene, 2, 'center')} end={sq} />
        <Ln g={G0} a={cen} b={5} start={wd(scene, 2, 'center')} end={sq} color="#b8c0cc" w={5} dur={10} />
        <Ln g={G0} a={cen} b={0} start={wd(scene, 2, 'center')} end={sq} color="#b8c0cc" w={5} dur={10} />
        <Dot x={G0.cx} y={G0.cy} r={13} color={VIO} start={wd(scene, 2, 'center')} />
        {/* L4: square corner at 2 looks across half the circle (5 to 1) */}
        <Fill g={G0} ks={[2, 5, 1]} start={sq} end={s0} fill="rgba(12,194,129,0.10)" />
        <Ln g={G0} a={2} b={5} start={sq} end={s0} color={C.ink} w={6} dur={8} />
        <Ln g={G0} a={1} b={2} start={sq} end={s0} color={C.ink} w={6} dur={8} />
        <RA g={G0} v={2} a={5} b={1} start={wd(scene, 3, 'corner')} end={s0} s={42} />
        <Arc g={G0} k0={5} steps={4} start={half2} dur={30} end={dia} color="rgba(245,159,10,0.55)" w={16} />
        <Wedge g={G0} k0={5} steps={4} start={half2} end={dia} />
        {/* L5: the far side is a diameter */}
        {/* L6: backwards, the third corner steps along one side of the diameter */}
        <Fill g={G0} ks={[5, 1, 3]} start={s0} end={s1} fill="rgba(12,194,129,0.14)" stroke={C.ink} w={6} />
        <RA g={G0} v={3} a={5} b={1} start={s0} end={s1} s={42} />
        <Fill g={G0} ks={[5, 1, 4]} start={s1} fill="rgba(12,194,129,0.14)" stroke={C.ink} w={6} />
        <Ln g={G0} a={5} b={1} start={dia} color={VIO} w={12} dur={16} />
        <RA g={G0} v={4} a={5} b={1} start={s1} s={42} />
      </Svg>
      <Label x={qx - 100} y={qy - 22} start={wd(scene, 0, 'exactly')} end={sq} size={70} weight={900} color={AMB}>?</Label>
      {/* panel */}
      <EqSplit x={PX} y={190} end={L(2)} parts={[[W('this corner ='), wd(scene, 0, 'exactly')], [T`90^\circ`, wd(scene, 0, 'ninety')], [W('?'), wd(scene, 0, 'ninety')]]} />
      <Label x={PX} y={290} start={wd(scene, 1, 'across')} end={L(2)} w={800} size={52} color={AMB}>looks across this arc</Label>
      <EqSplit x={PX} y={190} end={L(3)} parts={[[W('corner angle ='), wd(scene, 2, 'half')]]} />
      <EqSplit x={PX} y={280} end={L(3)} parts={[[T`\dfrac{1}{2} \times \text{center angle}`, wd(scene, 2, 'half')]]} />
      <EqSplit x={PX} y={190} end={L(4)} parts={[[T`90^\circ`, wd(scene, 3, 'ninety')], [T`= \dfrac{1}{2} \times`, wd(scene, 3, 'half')], [T`180^\circ`, wd(scene, 3, 'one')]]} />
      <Label x={PX} y={385} start={wd(scene, 3, 'across')} end={L(4)} w={800} size={52} color={AMB}>a square corner looks across half the circle</Label>
      <Label x={640} y={392} center start={dia} end={L(5)} size={52} weight={900} color={VIO} bg>diameter</Label>
      <Label x={PX} y={190} start={dia} end={L(5)} w={800} size={52} color={VIO}>far side = diameter</Label>
      <Label x={PX} y={190} start={wd(scene, 5, 'right')} w={800} size={52} color={VIO}>diameter side → right angle</Label>
    </>
  );
};

// ---------- solution 1: counting ----------
const DIAMS: [number, number][] = [[0, 4], [1, 5], [2, 6], [3, 7]];
const Sol1Count: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 4);
  const d0 = wd(scene, 0, 'opposite');
  const left = wd(scene, 1, 'left');
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Circ g={G0} start={-100} />
        <Dot x={G0.cx} y={G0.cy} r={11} color={VIO} start={-100} />
        {/* L1: the four diameters */}
        {DIAMS.map(([a, b], i) => (
          <Ln key={i} g={G0} a={a} b={b} start={d0 + i * 14} end={L(1)} color={VT} w={10} dur={10} />
        ))}
        {/* L2: pick diameter 0-4, its two ends amber, the six others green */}
        {[0, 4].map((k) => <Glow key={k} g={G0} k={k} start={wd(scene, 1, 'minus')} end={wd(scene, 2, 'triangle')} color={AMB} r={30} />)}
        {[1, 2, 3, 5, 6, 7].map((k, i) => <Glow key={k} g={G0} k={k} start={left + i * 4} end={wd(scene, 2, 'triangle')} color={OK} r={24} />)}
        {/* L3: one triangle, one square corner, one diameter side */}
        <Fill g={G0} ks={[0, 2, 4]} start={wd(scene, 2, 'triangle')} end={L(3)} fill="rgba(12,194,129,0.14)" stroke={C.ink} w={6} />
        <Ln g={G0} a={0} b={4} start={wd(scene, 1, 'diameter')} end={L(3)} color={VIO} w={12} dur={12} />
        <RA g={G0} v={2} a={0} b={4} start={wd(scene, 2, 'right')} end={L(3)} s={42} />
        {/* L4: all four diameters */}
        {DIAMS.map(([a, b], i) => (
          <Ln key={`d${i}`} g={G0} a={a} b={b} start={wd(scene, 3, 'four') + i * 6} color={VT} w={10} dur={10} />
        ))}
      </Svg>
      <EqSplit x={PX} y={190} parts={[[T`8`, wd(scene, 0, 'eight')], [W('corners →'), wd(scene, 0, 'make')], [T`4`, wd(scene, 0, 'four')], [W('pairs'), wd(scene, 0, 'pairs')]]} end={wd(scene, 1, 'eight')} />
      <EqSplit x={PX} y={290} parts={[[T`4`, wd(scene, 0, 'four', 1)], [W('diameters'), wd(scene, 0, 'diameters')]]} end={wd(scene, 1, 'eight')} />
      <EqSplit x={PX} y={190} end={L(3)} parts={[[T`8`, wd(scene, 1, 'eight')], [T`{}- 2`, wd(scene, 1, 'two')], [T`= 6`, wd(scene, 1, 'six')]]} lastColor={OK} />
      <Chip x={PX} y={300} start={wd(scene, 2, 'two')} end={wd(scene, 2, 'so')} color={RED} soft size={52}><Strike at={wd(scene, 2, 'angles')}>two right angles?</Strike></Chip>
      <Chip x={PX} y={300} start={wd(scene, 2, 'two', 1)} end={L(3)} color={RED} soft size={52}><Strike at={wd(scene, 2, 'sides')}>two diameter sides?</Strike></Chip>
      <EqSplit x={PX} y={410} size={84} parts={[[T`4`, wd(scene, 3, 'four')], [T`\times 6`, wd(scene, 3, 'six')]]} />
      <EqSplit x={PX} y={510} size={96} parts={[[T`= 24`, wd(scene, 4, 'twenty-four')]]} lastColor={OK} />
      <ChoiceBlock x={PX} y={650} start={L(4)} greenAt={wd(scene, 4, 'choice')} />
      <Confetti x={1600} y={560} start={end} seed={8} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: rectangles ----------
const RECT = [0, 1, 4, 5]; // ends of diameters 0-4 and 1-5
const MiniBase: React.FC<{ g: G; sw: number; dr: number }> = ({ g, sw, dr }) => (
  <>
    {Array.from({ length: g.n }, (_, k) => {
      const [x1, y1] = P(g, k);
      const [x2, y2] = P(g, (k + 1) % g.n);
      return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={sw} />;
    })}
    {Array.from({ length: g.n }, (_, k) => <circle key={k} cx={P(g, k)[0]} cy={P(g, k)[1]} r={dr} fill="#333" />)}
  </>
);
const MiniRect: React.FC<{ i: number; a: number; b: number; start: number; end: number }> = ({ i, a, b, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = oct(1130 + (i % 3) * 160, 420 + Math.floor(i / 3) * 140, 52);
  const pts = [a, b, a + 4, b + 4].map((k) => P(g, k).join(',')).join(' ');
  return (
    <g opacity={ease(f, start, 6) * (1 - ease(f, end - 7, 7))}>
      <MiniBase g={g} sw={2.5} dr={4} />
      <polygon points={pts} fill="rgba(123,97,255,0.32)" stroke={VIO} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};
const MiniTri: React.FC<{ cx: number; cy: number; ks: number[]; v: number; start: number; end: number }> = ({ cx, cy, ks, v, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = oct(cx, cy, 100);
  const o = ks.filter((k) => k !== v);
  const pts = ks.map((k) => P(g, k).join(',')).join(' ');
  return (
    <g opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>
      <MiniBase g={g} sw={3} dr={6} />
      <polygon points={pts} fill="rgba(12,194,129,0.2)" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <RA g={g} v={v} a={o[0]} b={o[1]} start={start} s={28} />
    </g>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const pairs: [number, number][] = [];
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) pairs.push([a, b]);
  const strip0 = wd(scene, 2, 'times');
  // L4: drop each corner of the rectangle 0-1-4-5; the square corner is opposite the dropped one
  const drops = RECT.map((d) => ({ drop: d, tri: RECT.filter((k) => k !== d), v: (d + 4) % 8 }));
  const dT = (i: number) => wd(scene, 3, 'drop') + 10 + i * 34;
  const miniPos = [[1230, 385], [1560, 385], [1230, 605], [1560, 605]];
  const L5t = wd(scene, 4, 'completes'); // the four triangles stay until here
  return (
    <>
      <Svg>
        <Poly g={G0} />
        {/* L1-L4 figure: two diameters, their rectangle */}
        <Fill g={G0} ks={RECT} start={wd(scene, 0, 'rectangle')} end={L5t} fill="rgba(123,97,255,0.16)" stroke={VIO} w={5} />
        <Ln g={G0} a={0} b={4} start={wd(scene, 0, 'diameters')} end={L5t} color={VIO} w={9} />
        <Ln g={G0} a={1} b={5} start={wd(scene, 0, 'diameters', 0, 12)} end={L5t} color={VIO} w={9} />
        <Dot x={G0.cx} y={G0.cy} r={12} color={VIO} start={wd(scene, 1, 'cut')} end={L5t} />
        {[[0, 4], [1, 5]].map(([a, b], i) =>
          [0.25, 0.75].map((t) => <Tk key={`${i}${t}`} g={G0} a={a} b={b} t={t} count={2} start={wd(scene, 1, 'equal')} end={wd(scene, 2, 'pick')} />),
        )}
        {/* L3: the six rectangles, one per pair of diameters */}
        {pairs.map(([a, b], i) => (
          <MiniRect key={i} i={i} a={a} b={b} start={strip0 + i * 8} end={L(3)} />
        ))}
        {/* L4: drop corners one at a time */}
        {drops.map((d, i) => (
          <g key={i}>
            <Fill g={G0} ks={d.tri} start={dT(i)} end={i < 3 ? dT(i + 1) : L5t} fill="rgba(12,194,129,0.22)" stroke={C.ink} w={6} />
            <RA g={G0} v={d.v} a={d.tri.filter((k) => k !== d.v)[0]} b={d.tri.filter((k) => k !== d.v)[1]} start={dT(i) + 4} end={i < 3 ? dT(i + 1) : L5t} s={42} />
            <Xmark x={P(G0, d.drop, G0.R + 56)[0]} y={P(G0, d.drop, G0.R + 56)[1]} s={18} start={dT(i)} end={i < 3 ? dT(i + 1) : L5t} />
            <MiniTri cx={miniPos[i][0]} cy={miniPos[i][1]} ks={d.tri} v={d.v} start={dT(i) + 10} end={L5t} />
          </g>
        ))}
        {/* L5: a right triangle 0-3-4 and its fourth corner 7 */}
        <Fill g={G0} ks={[0, 3, 4]} start={L5t} fill="rgba(12,194,129,0.14)" stroke={C.ink} w={6} />
        <RA g={G0} v={3} a={0} b={4} start={wd(scene, 4, 'just')} s={42} />
        <Ln g={G0} a={3} b={7} start={wd(scene, 4, 'opposite')} color={VIO} w={9} dash="3 18" />
        <Fill g={G0} ks={[0, 3, 4, 7]} start={wd(scene, 4, 'opposite', 0, 14)} fill="rgba(123,97,255,0.16)" stroke={VIO} w={5} />
        <Glow g={G0} k={7} start={wd(scene, 4, 'opposite', 0, 14)} color={AMB} />
      </Svg>
      <Label x={PX} y={190} start={wd(scene, 0, 'always')} end={L(1)} w={800} size={52}>the four ends make a rectangle</Label>
      <Label x={PX} y={190} start={wd(scene, 1, 'equal')} end={wd(scene, 2, 'pick')} w={800} size={52} color={VIO}>diagonals: equal length</Label>
      <Label x={PX} y={300} start={wd(scene, 1, 'cut')} end={wd(scene, 2, 'pick')} w={800} size={52} color={VIO}>they cut each other in half</Label>
      <EqSplit x={PX} y={190} end={L5t} parts={[[T`4`, wd(scene, 2, 'four', 1)], [T`\times 3`, wd(scene, 2, 'three')], [T`\div 2`, wd(scene, 2, 'two', 1)], [T`= 6`, wd(scene, 2, 'six')]]} lastColor={OK} />
      <EqSplit x={PX} y={720} end={L5t} parts={[[T`\times 4`, wd(scene, 3, 'four')], [W('triangles'), wd(scene, 3, 'four', 0, 6)]]} />
      <Label x={PX} y={190} start={wd(scene, 4, 'one')} end={L(5)} w={800} size={52} color={VIO}>one triangle → one rectangle</Label>
      <EqSplit x={PX} y={300} size={84} parts={[[T`6`, wd(scene, 5, 'six')], [T`\times 4`, wd(scene, 5, 'four')], [T`= 24`, wd(scene, 5, 'twenty-four')]]} lastColor={OK} />
      <Chip x={PX} y={450} start={wd(scene, 6, 'when')} end={wd(scene, 6, 'diameters')} color={AMB} soft size={52}>when?</Chip>
      <Chip x={PX} y={450} start={wd(scene, 6, 'diameters')} color={VIO} soft size={52}>diameters → rectangles</Chip>
    </>
  );
};

// ---------- traps ----------
const TwinTri: React.FC<{ cx: number; cy: number; start: number; end: number }> = ({ cx, cy, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = oct(cx, cy, 100);
  return (
    <g opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>
      <MiniBase g={g} sw={3} dr={6} />
      <polygon points={[0, 1, 4].map((k) => P(g, k).join(',')).join(' ')} fill="rgba(12,194,129,0.2)" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const pulse0 = wd(scene, 0, 'paired');
  const slot = (start: number, end: number) => <Card x={PX} y={170} w={800} h={140} start={start} end={end} />;
  const cx = PX + 34;
  const e48 = wd(scene, 4, 'get'); // the doubled triangle stays 2 s or more
  const e16 = wd(scene, 6, 'only');
  // L3: arrows side by side with the diameter 0-4, one from each end
  const [ax, ay] = P(G0, 0);
  const [bx, by] = P(G0, 4);
  const dl = Math.hypot(bx - ax, by - ay);
  const ux = (bx - ax) / dl;
  const uy = (by - ay) / dl;
  const nx = -uy * 34;
  const ny = ux * 34;
  return (
    <>
      <Svg>
        <Poly g={G0} />
        {/* L1: diameter 0-4, all eight corners pulse as third corners */}
        <Ln g={G0} a={0} b={4} start={wd(scene, 0, 'diameter')} end={wd(scene, 3, 'right')} color={VIO} w={9} />
        {ALL8.map((k) => (
          <Glow key={k} g={G0} k={k} start={pulse0 + k * 4} end={pulse0 + k * 4 + 14} color={AMB} r={26} />
        ))}
        {/* L2: the two ends */}
        {[0, 4].map((k) => (
          <g key={k}>
            <Glow g={G0} k={k} start={wd(scene, 1, 'ends')} end={L(2)} color={RED} r={30} />
            <Xmark x={P(G0, k, G0.R + 56)[0]} y={P(G0, k, G0.R + 56)[1]} s={18} start={wd(scene, 1, 'ends')} end={L(2)} />
          </g>
        ))}
        {/* L3: both ends choose the same diameter */}
        <Arrow x1={ax + nx + ux * 48} y1={ay + ny + uy * 48} x2={bx + nx - ux * 48} y2={by + ny - uy * 48} color={VIO} start={wd(scene, 2, 'counts')} end={wd(scene, 3, 'right')} />
        <Arrow x1={bx - nx - ux * 48} y1={by - ny - uy * 48} x2={ax - nx + ux * 48} y2={ay - ny + uy * 48} color={AMB} start={wd(scene, 2, 'once')} end={wd(scene, 3, 'right')} />
        {/* L4: the same triangle twice */}
        <Fill g={G0} ks={[0, 1, 4]} start={wd(scene, 3, 'right')} end={e48} fill="rgba(12,194,129,0.16)" stroke={C.ink} w={6} />
        <RA g={G0} v={1} a={0} b={4} start={wd(scene, 3, 'right')} end={e48} s={36} />
        <TwinTri cx={1260} cy={470} start={wd(scene, 3, 'shows')} end={e48} />
        <TwinTri cx={1580} cy={470} start={wd(scene, 3, 'twice')} end={e48} />
        {/* L5-L7: the right triangles with two equal legs */}
        <Fill g={G0} ks={[0, 2, 4]} start={wd(scene, 4, 'two')} end={L(7)} fill="rgba(12,194,129,0.16)" stroke={C.ink} w={6} />
        <Fill g={G0} ks={[0, 6, 4]} start={wd(scene, 4, 'equal')} end={L(7)} fill="rgba(12,194,129,0.16)" stroke={C.ink} w={6} />
        <Ln g={G0} a={0} b={4} start={wd(scene, 4, 'right')} end={L(7)} color={VIO} w={9} />
        <RA g={G0} v={2} a={0} b={4} start={wd(scene, 4, 'two')} end={L(7)} s={36} />
        <RA g={G0} v={6} a={0} b={4} start={wd(scene, 4, 'equal')} end={L(7)} s={36} />
        <Tk g={G0} a={0} b={2} count={1} start={wd(scene, 5, 'third')} end={L(7)} color={AMB} />
        <Tk g={G0} a={2} b={4} count={1} start={wd(scene, 5, 'third')} end={L(7)} color={AMB} />
        <Tk g={G0} a={0} b={6} count={2} start={wd(scene, 5, 'midway')} end={L(7)} color={AMB} />
        <Tk g={G0} a={6} b={4} count={2} start={wd(scene, 5, 'midway')} end={L(7)} color={AMB} />
      </Svg>
      {/* L1 card: D 32 */}
      {slot(wd(scene, 0, 'thirty-two'), L(2))}
      <EqSplit x={cx} y={190} end={L(2)} size={72} parts={[[rc('32'), wd(scene, 0, 'thirty-two')], [T`= 4`, wd(scene, 0, 'four')], [T`\times 8`, wd(scene, 0, 'eight')]]} />
      <Label x={G0.cx} y={776} center start={wd(scene, 1, 'two')} end={L(2)} size={54} weight={900} color={RED}>2 of 8</Label>
      {/* L3-L4 card: E 48 */}
      {slot(wd(scene, 2, 'forty-eight'), L(4))}
      <EqSplit x={cx} y={190} end={L(4)} size={72} parts={[[rc('48'), wd(scene, 2, 'forty-eight')], [T`= 8`, wd(scene, 2, 'eight')], [T`\times 6`, wd(scene, 2, 'six')]]} />
      <Label x={1420} y={395} center start={wd(scene, 3, 'twice')} end={e48} size={86} weight={900} color={RED}>×2</Label>
      {/* L5-L6 card: B 16 */}
      {slot(wd(scene, 4, 'sixteen'), e16)}
      <EqSplit x={cx} y={190} end={e16} size={72} parts={[[rc('16'), wd(scene, 4, 'sixteen')], [T`\textcolor{#f59f0a}{?}`, wd(scene, 4, 'sixteen', 0, 14)]]} />
      <EqSplit x={PX} y={360} end={e16} parts={[[T`4`, wd(scene, 5, 'four')], [T`\times 2`, wd(scene, 5, 'two', 1)], [T`= 8`, wd(scene, 5, 'eight')]]} />
      <EqSplit x={PX} y={460} end={e16} parts={[[T`24 - 8`, wd(scene, 5, 'eight', 0, 6)], [rc('= 16'), wd(scene, 5, 'eight', 0, 12)]]} />
      {/* L7 card: A 8 */}
      {slot(wd(scene, 6, 'only'), INF)}
      <EqSplit x={cx} y={190} size={72} parts={[[W('only those ='), wd(scene, 6, 'those')], [rc('8'), wd(scene, 6, 'eight')]]} />
      <Chip x={PX} y={360} start={wd(scene, 6, 'choice')} color={RED} soft size={52}>choice A</Chip>
    </>
  );
};

// ---------- variant ----------
const G10 = dec(500, 475, 300);
const VCard: React.FC<{ x: number; y: number; w: number; t: number[] }> = ({ x, y, w, t }) => {
  const f = useCurrentFrame();
  const s = (i: number, children: React.ReactNode, bold = false) => (
    <span style={{ opacity: ease(f, t[i], 8), fontWeight: bold ? 900 : 700, color: bold ? GRN : C.ink }}>{children}</span>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, lineHeight: 1.3, ...fadeUp(f, t[0] - 4, 8) }}>
      {s(0, 'A regular polygon ')}{s(1, 'with ')}{s(2, '10 corners.', true)}{' '}{s(3, 'How many right triangles ')}{s(4, 'use ')}{s(5, '3', true)}{' '}{s(6, 'of its corners?')}
    </div>
  );
};
const vTimes = (scene: Scene) => [wd(scene, 0, 'regular'), wd(scene, 0, 'with'), wd(scene, 0, 'ten'), at(scene, 1), wd(scene, 1, 'use'), wd(scene, 1, 'three'), wd(scene, 1, 'of')];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg><Poly g={G10} /></Svg>
    <Chip x={PX} y={190} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={PX} y={310} w={810} t={vTimes(scene)} />
  </>
);
const G10T = dec(340, 600, 205);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Poly g={G10T} /></Svg>
    <Chip x={PX} y={190} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={PX} y={310} w={810} t={[-20, -20, -20, -20, -20, -20, -20]} />
    <Countdown scene={scene} seconds={5} x={790} y={580} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const d0 = wd(scene, 0, 'opposite');
  const left = wd(scene, 1, 'leaves');
  return (
    <>
      <Svg>
        <Poly g={G10} />
        {Array.from({ length: 5 }, (_, i) => (
          <Ln key={i} g={G10} a={i} b={i + 5} start={d0 + i * 9} color={VT} w={9} dur={9} />
        ))}
        <Ln g={G10} a={0} b={5} start={wd(scene, 1, 'third')} color={VIO} w={12} dur={10} />
        {[0, 5].map((k) => <Glow key={k} g={G10} k={k} start={wd(scene, 1, 'minus')} end={wd(scene, 2, 'gives')} color={AMB} r={30} />)}
        {[1, 2, 3, 4, 6, 7, 8, 9].map((k, i) => <Glow key={k} g={G10} k={k} start={left + i * 3} end={wd(scene, 2, 'gives')} color={OK} r={24} />)}
      </Svg>
      <EqSplit x={PX} y={190} parts={[[T`10`, wd(scene, 0, 'ten')], [W('corners →'), wd(scene, 0, 'make')], [T`5`, wd(scene, 0, 'five')], [W('pairs'), wd(scene, 0, 'pairs')]]} />
      <EqSplit x={PX} y={300} parts={[[T`10`, wd(scene, 1, 'ten')], [T`{}- 2`, wd(scene, 1, 'two')], [T`= 8`, wd(scene, 1, 'eight')]]} lastColor={OK} />
      <EqSplit x={PX} y={430} size={84} parts={[[T`5`, wd(scene, 2, 'five')], [T`\times 8`, wd(scene, 2, 'eight')]]} />
      <EqSplit x={PX} y={550} size={96} parts={[[T`= 40`, wd(scene, 3, 'forty')]]} lastColor={OK} />
      <Confetti x={1600} y={500} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const r1 = wd(scene, 1, 'diameters', 0, 4);
  const ride = wd(scene, 2, 'ride', 1);
  return (
    <>
      <Svg>
        <Poly g={G0} />
        <Circ g={G0} start={-100} end={L(2)} />
        <Dot x={G0.cx} y={G0.cy} r={11} color={VIO} start={-100} end={r1} />
        {/* L1: a triangle on a diameter with its mark */}
        <Fill g={G0} ks={[0, 3, 4]} start={wd(scene, 0, 'triangle')} end={r1} fill="rgba(12,194,129,0.14)" stroke={C.ink} w={6} />
        <Ln g={G0} a={0} b={4} start={wd(scene, 0, 'diameter')} end={r1} color={VIO} w={12} />
        <RA g={G0} v={3} a={0} b={4} start={wd(scene, 0, 'right')} end={r1} s={42} />
        {/* L2: the diameters first, then the corners left */}
        {DIAMS.map(([a, b], i) => (
          <Ln key={i} g={G0} a={a} b={b} start={r1 + i * 8} end={L(2)} color={VT} w={10} dur={10} />
        ))}
        <Ln g={G0} a={0} b={4} start={wd(scene, 1, 'then')} end={L(2)} color={VIO} w={12} dur={10} />
        {[0, 4].map((k) => <Glow key={k} g={G0} k={k} start={wd(scene, 1, 'then')} end={L(2)} color={AMB} r={30} />)}
        {[1, 2, 3, 5, 6, 7].map((k, i) => <Glow key={k} g={G0} k={k} start={wd(scene, 1, 'corners') + i * 3} end={L(2)} color={OK} r={24} />)}
        {/* L3: the stop sign and its four diameters */}
        <Fill g={G0} ks={ALL8} start={L(2)} fill="rgba(239,67,67,0.16)" stroke={RED} w={12} />
        {DIAMS.map(([a, b], i) => (
          <Ln key={`s${i}`} g={G0} a={a} b={b} start={wd(scene, 2, 'four') + i * 8} color={VT} w={10} dur={10} />
        ))}
      </Svg>
      <Label x={PX} y={220} start={wd(scene, 0, 'right')} end={r1} size={64} weight={900} color={GRN}>right angle</Label>
      <Label x={PX} y={310} start={wd(scene, 0, 'exactly')} end={r1} size={64} weight={900} color={VIO}>exactly when:</Label>
      <Label x={PX} y={400} start={wd(scene, 0, 'diameter')} end={r1} size={64} weight={900} color={VIO}>diameter side</Label>
      <Chip x={PX} y={220} start={r1} end={L(2)} color={VIO} soft size={56}>1. find the diameters</Chip>
      <Chip x={PX} y={340} start={wd(scene, 1, 'count')} end={L(2)} color={GRN} soft size={56}>2. count corners left</Chip>
      <Label x={PX} y={300} start={wd(scene, 2, 'four')} end={ride} size={72} weight={900} color={VIO}>4 diameters</Label>
      <SignOff start={ride} text="Ride safe!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-angle': Sol1Angle,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the octagon with 8 dots and a loose square-corner icon. No diameter, no triangle, no answer.
export const Thumb: React.FC = () => {
  const g = oct(270, 280, 240);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['One', 'Square', <span key="u" style={{ color: RED }}>Angle</span>]}>
      <svg width={660} height={600} viewBox="0 0 660 600">
        {Array.from({ length: 8 }, (_, k) => {
          const [x1, y1] = P(g, k);
          const [x2, y2] = P(g, (k + 1) % 8);
          return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={8} strokeLinecap="round" />;
        })}
        {Array.from({ length: 8 }, (_, k) => <circle key={k} cx={P(g, k)[0]} cy={P(g, k)[1]} r={17} fill="#333" />)}
        <polyline points="560,400 560,540 650,540" fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <polygon points="560,490 610,490 610,540 560,540" fill="rgba(12,194,129,0.5)" stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
