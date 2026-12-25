import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-two-circles-in-the-gap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const DK = '#4a5568';
const DKF = 'rgba(74, 85, 104, 0.10)';
const VT = 'rgba(123, 97, 255, 0.2)';
const GF = 'rgba(12, 194, 129, 0.28)';

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the figure: maths plane, y up, equal axes ----------
type View = { s: number; ox: number; oy: number };
const mixN = (a: number, b: number, t: number) => a + (b - a) * t;
const mixV = (a: View, b: View, t: number): View => ({ s: mixN(a.s, b.s, t), ox: mixN(a.ox, b.ox, t), oy: mixN(a.oy, b.oy, t) });
const VF: View = { s: 40, ox: 620, oy: 790 }; // full, intro
const VZ2: View = { s: 150, ox: 570, oy: 602 }; // fourth circle zoom
const VQ: View = { s: 34, ox: 1156, oy: 800 };
const VZ: View = { s: 90, ox: 420, oy: 605 };
const VP: View = { s: 13, ox: 1509, oy: 830 };
const VS: View = { s: 36, ox: 196, oy: 740 };
const VT_: View = { s: 62, ox: 123, oy: 620 };
const VF2: View = { s: 120, ox: 172, oy: 520 };
const VTR: View = { s: 40, ox: 140, oy: 560 };
const VV: View = { s: 200, ox: 1180, oy: 720 };
const VV2: View = { s: 130, ox: 242, oy: 800 };
const VVS: View = { s: 200, ox: 340, oy: 740 };
const VVZ: View = { s: 800, ox: -140, oy: 700 };
const VCtx = React.createContext<View>(VF);
const useV = () => React.useContext(VCtx);
const PX = (v: View, x: number, y: number): [number, number] => [v.ox + v.s * x, v.oy - v.s * y];

type Circ = [number, number, number];
const CA: Circ = [0, 4, 4], CB: Circ = [12, 9, 9], CT: Circ = [4.8, 1.44, 1.44], CX: Circ = [3, 0.5625, 0.5625];
const V1: Circ = [0, 1, 1], V2: Circ = [2, 1, 1], V3: Circ = [1, 0.25, 0.25], V4: Circ = [2 / 3, 1 / 9, 1 / 9], V5: Circ = [0.5, 1 / 16, 1 / 16], V6: Circ = [0.4, 1 / 25, 1 / 25];

/** SVG layer (maths coordinates through useV) + HTML layer. `clip` = [x, y, w, h] in screen px. */
const Plane: React.FC<{ id: string; v: View; clip?: [number, number, number, number]; html?: React.ReactNode; children: React.ReactNode }> = ({ id, v, clip, html, children }) => (
  <VCtx.Provider value={v}>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {clip && (
        <defs>
          <clipPath id={id}><rect x={clip[0]} y={clip[1]} width={clip[2]} height={clip[3]} /></clipPath>
        </defs>
      )}
      <g clipPath={clip ? `url(#${id})` : undefined}>{children}</g>
    </svg>
    <div style={{ position: 'absolute', inset: 0, ...(clip ? { clipPath: `inset(${clip[1]}px ${1920 - clip[0] - clip[2]}px ${1080 - clip[1] - clip[3]}px ${clip[0]}px)` } : {}) }}>{html}</div>
  </VCtx.Provider>
);

const GS: React.FC<{ start: number; end?: number; dur?: number; o?: number; children: React.ReactNode }> = ({ start, end = INF, dur = 10, o = 1, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <g opacity={(start <= 0 ? 1 : ease(f, start, dur)) * (1 - ease(f, end - 7, 7)) * o}>{children}</g>;
};
const bump = (f: number, a: number, len = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / len)));

/** Circle. hi = [from, to] frames of a glow; pulse = frame of a one-off ring. */
const Ci: React.FC<{ c: Circ; stroke: string; fill?: string; w?: number; start?: number; end?: number; hi?: [number, number]; pulse?: number; o?: number }> = ({ c, stroke, fill = 'none', w = 6, start = 0, end = INF, hi, pulse, o = 1 }) => {
  const f = useCurrentFrame();
  const v = useV();
  const [cx, cy] = PX(v, c[0], c[1]);
  const r = c[2] * v.s;
  const g = hi ? ease(f, hi[0], 8) * (1 - ease(f, hi[1], 10)) : 0;
  const p = pulse === undefined ? 0 : bump(f, pulse);
  return (
    <GS start={start} end={end} dur={14} o={o}>
      {g > 0.01 && <circle cx={cx} cy={cy} r={r} fill="none" stroke={stroke} strokeWidth={w + 16 * g} opacity={0.3 * g} />}
      <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth={w + 5 * g} />
      {p > 0.02 && <circle cx={cx} cy={cy} r={r * (1 + 0.45 * p) + 6} fill="none" stroke={stroke} strokeWidth={8} opacity={0.75 * (1 - p * 0.4)} />}
    </GS>
  );
};
const Ln: React.FC<{ a: [number, number]; b: [number, number]; color?: string; w?: number; dash?: boolean; start: number; end?: number; dur?: number; dy?: number }> = ({ a, b, color = C.ink, w = 6, dash = false, start, end = INF, dur = 16, dy = 0 }) => {
  const f = useCurrentFrame();
  const v = useV();
  const [x1, y1] = PX(v, a[0], a[1]);
  const [x2, y2] = PX(v, b[0], b[1]);
  const p = ease(f, start, dur);
  return (
    <GS start={start} end={end} dur={2}>
      <line x1={x1} y1={y1 + dy} x2={x1 + (x2 - x1) * p} y2={y1 + dy + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '14 12' : undefined} />
    </GS>
  );
};
const Poly: React.FC<{ pts: [number, number][]; fill: string; start: number; end?: number }> = ({ pts, fill, start, end = INF }) => {
  const v = useV();
  return (
    <GS start={start} end={end} dur={14}>
      <polygon points={pts.map((p) => PX(v, p[0], p[1]).join(',')).join(' ')} fill={fill} />
    </GS>
  );
};
/** Text at a maths point plus a screen offset (SVG, halo). */
const Tx: React.FC<{ at: [number, number]; dx?: number; dy?: number; size?: number; color?: string; start: number; end?: number; anchor?: 'middle' | 'start' | 'end'; o?: number; children: React.ReactNode }> = ({ at: p, dx = 0, dy = 0, size = 56, color = C.ink, start, end = INF, anchor = 'middle', o = 1, children }) => {
  const v = useV();
  const [x, y] = PX(v, p[0], p[1]);
  return (
    <GS start={start} end={end} dur={8} o={o}>
      <text x={x + dx} y={y + dy} fontSize={size} fontWeight={900} textAnchor={anchor} fill={color} stroke={C.bg} strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">{children}</text>
    </GS>
  );
};
const Dot: React.FC<{ at: [number, number]; color?: string; r?: number; start: number; end?: number; pulse?: boolean }> = ({ at: p, color = C.ink, r = 9, start, end = INF, pulse = false }) => {
  const f = useCurrentFrame();
  const v = useV();
  const [x, y] = PX(v, p[0], p[1]);
  const b = pulse ? bump(f, start + 4, 30) : 0;
  return (
    <GS start={start} end={end} dur={4}>
      <circle cx={x} cy={y} r={r * (1 + 0.9 * b)} fill={color} />
    </GS>
  );
};
/** Right-angle mark at (x, y); (dx, dy) in screen directions (+1 right / +1 down). */
const RA: React.FC<{ at: [number, number]; dx: number; dy: number; start: number; end?: number; k?: number }> = ({ at: p, dx, dy, start, end = INF, k = 24 }) => {
  const v = useV();
  const [x, y] = PX(v, p[0], p[1]);
  return (
    <GS start={start} end={end}>
      <path d={`M${x + dx * k} ${y} L${x + dx * k} ${y + dy * k} L${x} ${y + dy * k}`} fill="none" stroke={C.ink} strokeWidth={4} />
    </GS>
  );
};
/** Double-headed step arrow under the line: `row` px below it, `dy` extra shift, label under the shaft. */
const DArrow: React.FC<{ x1: number; x2: number; row: number; color: string; start: number; end?: number; label?: React.ReactNode; size?: number; dy?: number; labelDx?: number; labelDy?: number }> = ({ x1, x2, row, color, start, end = INF, label, size = 48, dy = 0, labelDx = 0, labelDy = 0 }) => {
  const f = useCurrentFrame();
  const v = useV();
  const [a] = PX(v, x1, 0);
  const [b0, y0] = PX(v, x2, 0);
  const y = y0 + row + dy;
  const b = a + (b0 - a) * ease(f, start, 16);
  const h = 14;
  return (
    <GS start={start} end={end} dur={3}>
      <line x1={a + 4} y1={y} x2={b - 4} y2={y} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <polygon points={`${a},${y} ${a + 2 * h},${y - h} ${a + 2 * h},${y + h}`} fill={color} />
      {b - a > 4 * h && <polygon points={`${b},${y} ${b - 2 * h},${y - h} ${b - 2 * h},${y + h}`} fill={color} />}
      {label && (
        <text x={(a + b0) / 2 + labelDx} y={y + size * 0.34 + labelDy} fontSize={size} fontWeight={900} textAnchor="middle" fill={color} stroke={C.bg} strokeWidth={12} paintOrder="stroke" strokeLinejoin="round" opacity={ease(f, start + 8, 8)}>{label}</text>
      )}
    </GS>
  );
};
const Tick: React.FC<{ x: number; start: number; end?: number; color?: string }> = ({ x, start, end = INF, color = C.ink }) => {
  const v = useV();
  const [px, py] = PX(v, x, 0);
  return (
    <GS start={start} end={end} dur={6}>
      <line x1={px} y1={py - 14} x2={px} y2={py + 22} stroke={color} strokeWidth={6} strokeLinecap="round" />
    </GS>
  );
};
/** The line ℓ across the plane, with its name at the right end. */
const Ell: React.FC<{ x1?: number; x2?: number; glow?: [number, number]; label?: boolean }> = ({ x1 = -4.6, x2 = 21.6, glow, label = true }) => {
  const f = useCurrentFrame();
  const v = useV();
  const [a, y] = PX(v, x1, 0);
  const [b] = PX(v, x2, 0);
  const g = glow ? ease(f, glow[0], 8) * (1 - ease(f, glow[1], 10)) : 0;
  return (
    <g>
      {g > 0.01 && <line x1={a} y1={y} x2={b} y2={y} stroke={VIO} strokeWidth={22} opacity={0.3 * g} strokeLinecap="round" />}
      <line x1={a} y1={y} x2={b} y2={y} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      {label && <text x={Math.min(b, 1880) - 10} y={y + 56} fontSize={56} fontWeight={800} textAnchor="end" fill={C.ink} fontStyle="italic">ℓ</text>}
    </g>
  );
};
/** HTML at a maths point (centered), for KaTeX. */
const Hx: React.FC<{ at: [number, number]; dx?: number; dy?: number; start: number; end?: number; children: React.ReactNode }> = ({ at: p, dx = 0, dy = 0, start, end = INF, children }) => {
  const f = useCurrentFrame();
  const v = useV();
  if (f < start || f >= end) return null;
  const [x, y] = PX(v, p[0], p[1]);
  return <div style={{ position: 'absolute', left: x + dx, top: y + dy, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap' }}>{children}</div>;
};
/** Luggage-tag badge holding KaTeX. */
const TagB: React.FC<{ tex: string; color?: string; size?: number }> = ({ tex, color = AMB, size = 48 }) => (
  <div style={{ position: 'relative', background: '#fff', border: `5px solid ${color}`, borderRadius: 16, padding: '6px 22px 6px 36px', boxShadow: '0 4px 14px rgba(30,40,80,0.14)' }}>
    <div style={{ position: 'absolute', left: 10, top: '50%', width: 12, height: 12, marginTop: -6, borderRadius: '50%', border: `4px solid ${color}`, boxSizing: 'border-box' }} />
    <Tex tex={tex} size={size} color={C.ink} />
  </div>
);
const Lead: React.FC<{ a: [number, number]; b: [number, number]; color?: string; start: number; end?: number }> = ({ a, b, color = C.muted, start, end = INF }) => (
  <Ln a={a} b={b} color={color} w={4} start={start} end={end} dur={10} />
);
/** Plain screen-space arrow/line (for pointers outside the plane). */
const SLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number; end?: number; w?: number }> = ({ x1, y1, x2, y2, color, start, end = INF, w = 7 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 22;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <line x1={x1} y1={y1} x2={x2 - Math.cos(a) * h} y2={y2 - Math.sin(a) * h} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${x2 - Math.cos(a - 0.45) * h * 1.3},${y2 - Math.sin(a - 0.45) * h * 1.3} ${x2 - Math.cos(a + 0.45) * h * 1.3},${y2 - Math.sin(a + 0.45) * h * 1.3}`} fill={color} />
    </svg>
  );
};
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, items, size = 56, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  let cur = items[0][0];
  for (const [t, s] of items) if (f >= s) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, items[0][1], 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, items[0][1], 12)) * 16}px)` }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};

// ---------- the standard drawing of the problem ----------
const Base: React.FC<{ a?: number; b?: number; t?: number; x?: number; hiAB?: [number, number]; hiT?: [number, number]; hiX?: [number, number]; pulseT?: number; pulseX?: number; xColor?: string; ell?: boolean; ellGlow?: [number, number]; ellLabel?: boolean; x1?: number; x2?: number; o?: number }> = ({
  a = 0, b = 0, t = 0, x = 0, hiAB, hiT, hiX, pulseT, pulseX, ell = true, ellGlow, ellLabel = true, x1, x2, o = 1,
}) => (
  <>
    {ell && <Ell glow={ellGlow} label={ellLabel} x1={x1} x2={x2} />}
    <Ci c={CA} stroke={DK} fill={DKF} start={a} hi={hiAB} o={o} />
    <Ci c={CB} stroke={DK} fill={DKF} start={b} hi={hiAB} o={o} />
    <Ci c={CT} stroke={VIO} fill={VT} start={t} hi={hiT} pulse={pulseT} w={7} />
    <Ci c={CX} stroke={GRN} fill={GF} start={x} hi={hiX} pulse={pulseX} w={6} />
  </>
);

// ---------- question card, choices ----------
const CHOICES = [T`\dfrac{9}{16}`, T`\dfrac{16}{25}`, T`\dfrac{36}{25}`, T`\dfrac{18}{11}`, T`\dfrac{9}{4}`];
const LET = ['A', 'B', 'C', 'D', 'E'];
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[] }> = ({ x, y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const hl = (i: number): React.CSSProperties => ({ background: `linear-gradient(transparent 62%, rgba(123, 97, 255, ${0.28 * ease(f, m[i] ?? INF, 14)}) 62%)` });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.34 }}>
      Two circles with <span style={hl(0)}>radii 4 and 9</span> touch each other and both touch a line ℓ, on the same side of ℓ. <span style={hl(1)}>A third circle lies in the gap between them</span> and touches ℓ and both circles. <span style={hl(2)}>A fourth circle lies in the gap between the circle of radius 4 and the third circle</span>, and touches ℓ, the circle of radius 4, and the third circle. <span style={hl(3)}>What is the radius of the fourth circle?</span>
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; starts?: number[]; hiA?: number }> = ({ x, y, size, starts, hiA = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const st = starts ? starts[i] : 0;
        const hi = i === 0 && f >= hiA ? pop(f, hiA) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, st, 8), background: hi ? 'rgba(33,196,93,0.2)' : C.card, border: `4px solid ${hi ? OK : 'transparent'}`, borderRadius: 18, padding: '6px 16px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ fontSize: size, fontWeight: 900, color: VIO }}>{LET[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; start?: number }> = ({ x, y, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      Two circles of radius 1 touch each other and rest on a line. A third circle fits in the gap. A fourth fits in the gap between the left circle and the third. Every circle touches the line and its neighbors. What is the radius of the fourth circle?
    </div>
  );
};
const Note: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => (
  <Label x={x} y={y} center={false} start={start} end={end} size={44} color={C.muted} weight={800}>{children}</Label>
);
/** Small boxed reminder of the rule (corner, solution 1). */
const RuleBox: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `5px solid ${VIO}`, borderRadius: 18, background: '#fff', padding: '4px 22px', opacity: ease(f, start, 10), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      <Tex tex={T`\text{step} = 2\sqrt{p}\sqrt{q}`} size={48} />
    </div>
  );
};

const eq52 = 52;
const W = 1020; // x of the equation panel

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 1, 0.1);
  const v = mixV(VF, VZ2, ease(f, t0, 40));
  const lab = 1 - ease(f, t0, 12);
  return (
    <>
      <Plane id="intro" v={v}>
        <Base pulseT={at(scene, 0, 0.45)} pulseX={at(scene, 0, 0.8)} />
        <g opacity={lab}>
          <Ln a={[0, 4]} b={[-4, 4]} color={DK} start={0} dur={1} />
          <Ln a={[12, 9]} b={[21, 9]} color={DK} start={0} dur={1} />
          <Tx at={[-2, 4]} dy={-16} size={72} color={DK} start={0}>4</Tx>
          <Tx at={[16.5, 9]} dy={-16} size={72} color={DK} start={0}>9</Tx>
        </g>
        <Tx at={[3, 0.5625]} dy={30} size={96} color={GRN} start={at(scene, 1, 0.3)}>?</Tx>
      </Plane>
      <Chip x={640} y={400} center soft start={at(scene, 1, 0.3)} color={GRN} size={56}>radius ?</Chip>
      <SLine x1={795} y1={450} x2={945} y2={497} color={GRN} start={at(scene, 1, 0.32)} />
      <Chip x={640} y={150} center soft start={at(scene, 1, 0.5)} color={VIO} size={54}>more than 1?</Chip>
      <Chip x={640} y={275} center soft start={at(scene, 1, 0.65)} color={RED} size={54}>less than 1?</Chip>
    </>
  );
};

// ---------- question ----------
const QInset: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const v: View = { s: 45, ox: 1037, oy: 254 };
  return (
    <>
      <div style={{ position: 'absolute', left: 1010, top: 110, width: 290, height: 185, background: '#fff', borderRadius: 16, boxSizing: 'border-box', border: `4px solid ${C.line}` }} />
      <Plane id="qin" v={v} clip={[1010, 110, 290, 185]} html={<Hx at={CX.slice(0, 2) as [number, number]} dy={-34} start={at(scene, 4, 0.3)}><span style={{ fontSize: 48, fontWeight: 900, color: GRN }}>?</span></Hx>}>
        <Ell x1={-0.6} x2={5.8} label={false} />
        <Ci c={CA} stroke={DK} fill={DKF} w={4} />
        <Ci c={CT} stroke={VIO} fill={VT} w={4} hi={[at(scene, 2, 0.1), at(scene, 3, 0)]} />
        <Ci c={CX} stroke={GRN} fill={GF} w={4} hi={[at(scene, 3, 0.1), at(scene, 4, 0)]} />
      </Plane>
      <div style={{ position: 'absolute', left: 1014, top: 112, fontSize: 28, fontWeight: 800, color: C.muted, opacity: 0.9 + 0 * f }}>zoom</div>
    </>
  );
};
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={100} w={920} sz={38} m={[at(scene, 1, 0.45), at(scene, 2, 0.1), at(scene, 3, 0.1), at(scene, 4, 0)]} />
    <Plane id="q" v={VQ} html={<Hx at={[3, 0.5625]} dy={-52} start={at(scene, 4, 0.3)}><span style={{ fontSize: 60, fontWeight: 900, color: GRN }}>?</span></Hx>}>
      <Base hiAB={[at(scene, 1, 0.1), at(scene, 2, 0)]} ellGlow={[at(scene, 1, 0.1), at(scene, 2, 0)]} hiT={[at(scene, 2, 0.1), at(scene, 3, 0)]} hiX={[at(scene, 3, 0.1), at(scene, 4, 0)]} />
      <Tx at={[0, 4]} dy={24} size={64} color={DK} start={at(scene, 1, 0.45)}>4</Tx>
      <Tx at={[12, 9]} dy={30} size={80} color={DK} start={at(scene, 1, 0.45)}>9</Tx>
    </Plane>
    <QInset scene={scene} />
    <ChoiceRow x={60} y={650} size={44} starts={[0, 1, 2, 3, 4].map((i) => at(scene, 5, 0.04 + i * 0.17))} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const t1 = at(scene, 0, 0.12), t2 = at(scene, 1, 0.55);
  const pts: [number, number, Circ, string][] = [[0, 0, CA, DK], [3, 0, CX, GRN], [4.8, 0, CT, VIO], [12, 0, CB, DK]];
  return (
    <>
      <Plane id="asked" v={VZ}>
        <Base ell x1={-1.5} x2={13.5} />
        {pts.map(([x, y, c, col], i) => (
          <React.Fragment key={i}>
            <Ln a={[c[0], c[1]]} b={[x, y]} color={col} w={5} dash start={t2 + i * 8} />
            <RA at={[x, y]} dx={1} dy={-1} start={t2 + 10 + i * 8} />
            <Dot at={[x, y]} color={col === DK ? C.ink : col} r={11} start={t2 + 6 + i * 8} pulse />
          </React.Fragment>
        ))}
      </Plane>
      <Chip x={1190} y={210} center start={t1} end={at(scene, 1, 0.5)} color={VIO} size={52}>1st find this</Chip>
      <SLine x1={1100} y1={300} x2={945} y2={385} color={VIO} start={t1 + 4} end={at(scene, 1, 0.5)} />
      <Chip x={470} y={390} center start={t1 + 22} end={at(scene, 1, 0.5)} color={GRN} size={52}>2nd find this</Chip>
      <SLine x1={520} y1={462} x2={650} y2={514} color={GRN} start={t1 + 26} end={at(scene, 1, 0.5)} />
    </>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={100} w={1200} sz={38} m={[]} />
    <ChoiceRow x={60} y={560} size={44} />
    <Plane id="p1" v={VP}>
      <Base ellLabel={false} />
      <Tx at={[0, 4]} dy={14} size={40} color={DK} start={0}>4</Tx>
      <Tx at={[12, 9]} dy={22} size={60} color={DK} start={0}>9</Tx>
    </Plane>
    <Countdown scene={scene} seconds={5} x={1620} y={325} tick={TICK} />
  </>
);

// ---------- solution 1: big circles ----------
const SolBig: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const s0 = L(0, 0.2);
  const f = useCurrentFrame();
  const slide = ease(f, L(4, 0.1), 28);
  return (
    <>
      <Plane id="sb" v={VS} clip={[0, 0, 990, 900]}>
        <Ell x1={-4.6} x2={21.6} />
        <Ci c={CA} stroke={DK} fill={DKF} />
        <Ci c={CB} stroke={DK} fill={DKF} />
        <Poly pts={[[0, 4], [12, 4], [12, 9]]} fill="rgba(245, 159, 10, 0.2)" start={L(3, 0.05)} />
        <Ln a={[0, 4]} b={[0, 0]} color={DK} w={5} dash start={s0} />
        <Ln a={[12, 9]} b={[12, 0]} color={DK} w={5} dash start={s0 + 8} />
        <RA at={[0, 0]} dx={1} dy={-1} start={s0 + 20} />
        <RA at={[12, 0]} dx={-1} dy={-1} start={s0 + 28} />
        <Tx at={[0, 2]} dx={-18} size={64} color={DK} anchor="end" start={L(1, 0.05)}>4</Tx>
        <Tx at={[12, 2]} dx={18} size={64} color={DK} anchor="start" start={L(1, 0.15)}>9</Tx>
        <Ln a={[0, 4]} b={[12, 4]} color={AMB} w={6} dash start={L(1, 0.3)} dy={slide * 4 * VS.s} />
        <Tx at={[12, 6.5]} dx={18} size={50} color={AMB} anchor="start" start={L(1, 0.6)}>9 − 4 = 5</Tx>
        <Ln a={[0, 4]} b={[12, 9]} color={AMB} w={9} start={L(2, 0.15)} />
        <Tx at={[6, 6.5]} dy={-36} size={50} color={AMB} start={L(2, 0.5)}>4 + 9 = 13</Tx>
        <DArrow x1={0} x2={12} row={64} color={AMB} start={L(4, 0.3)} label="12" size={56} />
        <Tick x={0} start={L(4, 0.25)} />
        <Tick x={12} start={L(4, 0.25)} />
      </Plane>
      <Eq x={W} y={100} start={L(1, 0.6)} tex={T`9 - 4 = 5`} size={eq52} />
      <Eq x={W} y={210} start={L(2, 0.5)} tex={T`4 + 9 = 13`} size={eq52} />
      <EqSplit x={W} y={320} size={eq52} parts={[[T`13^2 - 5^2`, L(3, 0.1)], [T`= 169 - 25`, L(3, 0.45)], [T`= 144`, L(3, 0.78)]]} />
      <Eq x={W} y={440} start={L(4, 0.3)} tex={T`\sqrt{144} = 12`} size={eq52} />
      <Eq x={W} y={560} start={L(5, 0.35)} tex={T`12 = 2 \cdot \sqrt{4} \cdot \sqrt{9}`} size={eq52} />
      <Eq x={W} y={660} start={L(5, 0.6)} tex={T`= 2 \cdot 2 \cdot 3`} size={eq52} />
      <Chip x={1480} y={665} start={L(5, 0.8)} color={VIO} size={52}>luck?</Chip>
    </>
  );
};
// ---------- solution 1: the rule ----------
const SolRule: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sw = ease(f, 0, 14);
  const cx = (a: string, b: string) => [T`(p + q)^2 = ${a}p^2 + 2pq + ${b}q^2`, T`(p - q)^2 = ${a}p^2 - 2pq + ${b}q^2`];
  const plain = cx('', '');
  const cut = [T`(p + q)^2 = \cancel{p^2} + 2pq + \cancel{q^2}`, T`(p - q)^2 = \cancel{p^2} - 2pq + \cancel{q^2}`];
  return (
    <>
      <Plane id="sr" v={VS} clip={[0, 0, 990, 900]}>
        <Ell x1={-4.6} x2={21.6} />
        <Ci c={CA} stroke={DK} fill={DKF} />
        <Ci c={CB} stroke={DK} fill={DKF} />
        <Poly pts={[[0, 4], [12, 4], [12, 9]]} fill="rgba(245, 159, 10, 0.2)" start={0} />
        <Ln a={[0, 4]} b={[0, 0]} color={DK} w={5} dash start={0} dur={1} />
        <Ln a={[12, 9]} b={[12, 0]} color={DK} w={5} dash start={0} dur={1} />
        <Ln a={[0, 4]} b={[12, 4]} color={AMB} w={6} dash start={0} dur={1} />
        <Ln a={[0, 4]} b={[12, 9]} color={AMB} w={9} start={0} dur={1} />
        <RA at={[0, 0]} dx={1} dy={-1} start={0} />
        <RA at={[12, 0]} dx={-1} dy={-1} start={0} />
        <g opacity={sw}>
          <Tx at={[0, 2]} dx={-18} size={50} color={DK} anchor="end" start={0}>q</Tx>
          <Tx at={[12, 2]} dx={18} size={76} color={DK} anchor="start" start={0}>p</Tx>
        </g>
        <Tx at={[6, 6.5]} dy={-36} size={52} color={AMB} start={L(0, 0.45)}>p + q</Tx>
        <Tx at={[12, 6.5]} dx={18} size={52} color={AMB} anchor="start" start={L(0, 0.75)}>p − q</Tx>
        <DArrow x1={0} x2={12} row={64} color={AMB} start={0} label={f >= L(2, 0.3) ? 'step' : undefined} size={52} />
        <Tick x={0} start={0} />
        <Tick x={12} start={0} />
      </Plane>
      <Eq x={W} y={100} start={L(0, 0.45)} tex={T`\text{slanted side} = p + q`} size={eq52} />
      <Eq x={W} y={190} start={L(0, 0.75)} tex={T`\text{height} = p - q`} size={eq52} />
      <Seq x={W} y={300} size={eq52} items={[[plain[0], L(1, 0.08)], [cut[0], L(1, 0.45)]]} />
      <Seq x={W} y={400} size={eq52} items={[[plain[1], L(1, 0.12)], [cut[1], L(1, 0.5)]]} />
      <Eq x={W} y={510} start={L(1, 0.75)} tex={T`2pq - (-2pq) = 4pq`} size={eq52} />
      <Eq x={W} y={620} start={L(2, 0.3)} tex={T`\text{step}^2 = 4pq`} size={eq52} />
      <Win from={L(2, 0.6)}>
        <div style={{ position: 'absolute', left: W - 20, top: 730, border: `6px solid ${VIO}`, borderRadius: 20, padding: '8px 28px', background: '#fff' }}>
          <Tex tex={T`\text{step} = 2\sqrt{p}\sqrt{q}`} size={60} />
        </div>
      </Win>
    </>
  );
};

// ---------- solution 1: third circle ----------
const SolThird: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const dy = 60 * ease(f, L(2, 0.08), 26);
  return (
    <>
      <Plane id="st" v={VT_} clip={[0, 0, 990, 900]}>
        <Ell x1={-1.5} x2={13.5} />
        <Ci c={CA} stroke={DK} fill={DKF} />
        <Ci c={CB} stroke={DK} fill={DKF} />
        <Ci c={CT} stroke={VIO} fill={VT} w={7} />
        <Tx at={[4.8, 1.44]} dy={20} size={60} color={VIO} start={L(0, 0.08)}>r</Tx>
        <Tick x={0} start={0} /><Tick x={4.8} start={L(0, 0.15)} /><Tick x={12} start={0} />
        <DArrow x1={0} x2={12} row={175} color={DK} start={L(2, 0.1)} label="12" size={52} />
        <DArrow x1={0} x2={4.8} row={50} dy={dy} color={VIO} start={L(0, 0.2)} label="4√r" size={50} />
        <DArrow x1={4.8} x2={12} row={50} dy={dy} color={GRN} start={L(1, 0.15)} label="6√r" size={50} />
      </Plane>
      <RuleBox x={50} y={112} start={0} />
      <Eq x={W} y={100} start={L(0, 0.5)} tex={T`2 \cdot 2 \cdot \sqrt{r} = 4\sqrt{r}`} size={eq52} />
      <Eq x={1540} y={110} start={L(0, 0.6)} tex={T`\sqrt{4} = 2`} size={44} color={C.muted} />
      <Eq x={W} y={220} start={L(1, 0.45)} tex={T`2 \cdot 3 \cdot \sqrt{r} = 6\sqrt{r}`} size={eq52} />
      <Eq x={1540} y={230} start={L(1, 0.55)} tex={T`\sqrt{9} = 3`} size={44} color={C.muted} />
      <Eq x={W} y={340} start={L(2, 0.5)} tex={T`4\sqrt{r} + 6\sqrt{r} = 12`} size={eq52} />
      <Eq x={W} y={460} start={L(3, 0.2)} tex={T`10\sqrt{r} = 12`} size={eq52} />
      <Eq x={W} y={580} start={L(3, 0.5)} tex={T`\sqrt{r} = \dfrac{12}{10} = \dfrac{6}{5}`} size={eq52} />
      <Win from={L(3, 0.75)}>
        <div style={{ position: 'absolute', left: W - 24, top: 550, width: 430, height: 190, border: `6px solid ${OK}`, borderRadius: 18, boxSizing: 'border-box' }} />
      </Win>
    </>
  );
};

// ---------- solution 1: fourth circle ----------
const SolFourth: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end6 = L(6, 0.85);
  return (
    <>
      <Plane id="sf" v={VF2} clip={[0, 0, 940, 900]}>
        <Ell x1={-0.6} x2={5.8} label={false} />
        <Ci c={CA} stroke={DK} fill={DKF} />
        <Ci c={CT} stroke={VIO} fill={VT} w={7} />
        <Ci c={CX} stroke={GRN} fill={GF} w={6} hi={[L(6, 0.2), L(7, 0)]} />
        <Tx at={[4.8, 1.44]} dy={20} size={64} color={VIO} start={0}>r</Tx>
        <Tx at={[3, 0.5625]} dy={16} size={52} color={GRN} start={L(1, 0.1)}>x</Tx>
        <Tick x={0} start={0} /><Tick x={3} start={L(1, 0.1)} /><Tick x={4.8} start={0} />
        <DArrow x1={0} x2={4.8} row={150} color={VIO} start={L(0, 0.15)} label="24/5" size={50} />
        <DArrow x1={0} x2={3} row={50} color={GRN} start={L(1, 0.4)} label="4√x" size={50} />
        <DArrow x1={3} x2={4.8} row={50} color={AMB} start={L(2, 0.3)} label="12/5 √x" size={44} labelDy={58} />
      </Plane>
      <RuleBox x={50} y={112} start={0} />
      <Eq x={960} y={45} start={L(0, 0.5)} end={L(3, 0.35)} tex={T`4\sqrt{r} = 4 \cdot \dfrac{6}{5} = \dfrac{24}{5}`} size={48} />
      <Eq x={960} y={155} start={L(1, 0.5)} end={L(3, 0.35)} tex={T`2 \cdot 2 \cdot \sqrt{x} = 4\sqrt{x}`} size={48} />
      <Eq x={960} y={225} start={L(2, 0.5)} end={L(3, 0.35)} tex={T`2 \cdot \sqrt{x} \cdot \dfrac{6}{5} = \dfrac{12}{5}\sqrt{x}`} size={48} />
      <Eq x={960} y={100} start={L(3, 0.4)} tex={T`\dfrac{20}{5}\sqrt{x} + \dfrac{12}{5}\sqrt{x} = \dfrac{32}{5}\sqrt{x}`} size={48} />
      <Eq x={960} y={240} start={L(3, 0.75)} tex={T`\dfrac{32}{5}\sqrt{x} = \dfrac{24}{5}`} size={48} />
      <Eq x={960} y={380} start={L(4, 0.45)} tex={T`\sqrt{x} = \dfrac{24}{32} = \dfrac{3}{4}`} size={48} />
      <Seq x={960} y={540} size={48} items={[[T`x = \left(\dfrac{3}{4}\right)^2 = ?`, L(5, 0.3)], [T`x = \dfrac{9}{16}`, L(6, 0.1)]]} />
      <Answer x={1680} y={640} value="A" start={end6} chime={CHIME} />
      <Confetti x={1680} y={640} start={end6} seed={7} />
      <Chip x={1330} y={790} start={L(7, 0.15)} color={OK} size={44}>✓ less than 1</Chip>
    </>
  );
};

// ---------- solution 2: tags ----------
/** HTML badge sliding between two maths points, gone after it arrives. */
const Hs: React.FC<{ a: [number, number]; b: [number, number]; m0: number; start: number; children: React.ReactNode }> = ({ a, b, m0, start, children }) => {
  const f = useCurrentFrame();
  const v = useV();
  if (f < start || f >= m0 + 30) return null;
  const k = ease(f, m0, 24);
  const [x, y] = PX(v, mixN(a[0], b[0], k), mixN(a[1], b[1], k));
  return <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: ease(f, start, 8) * (1 - ease(f, m0 + 22, 8)), whiteSpace: 'nowrap' }}>{children}</div>;
};
const SolTags: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const den = T`2\sqrt{p}\sqrt{q}\sqrt{r}`;
  const t1p = T`\dfrac{2\sqrt{q}\sqrt{r}}{${den}}`, t2p = T`\dfrac{2\sqrt{r}\sqrt{p}}{${den}}`, t3p = T`\dfrac{2\sqrt{p}\sqrt{q}}{${den}}`;
  const t1c = T`\dfrac{\cancel{2}\cancel{\sqrt{q}}\cancel{\sqrt{r}}}{\cancel{2}\sqrt{p}\cancel{\sqrt{q}}\cancel{\sqrt{r}}}`;
  const t2c = T`\dfrac{\cancel{2}\cancel{\sqrt{r}}\cancel{\sqrt{p}}}{\cancel{2}\cancel{\sqrt{p}}\sqrt{q}\cancel{\sqrt{r}}}`;
  const t3c = T`\dfrac{\cancel{2}\cancel{\sqrt{p}}\cancel{\sqrt{q}}}{\cancel{2}\cancel{\sqrt{p}}\cancel{\sqrt{q}}\sqrt{r}}`;
  const tA: [number, number] = [0, 2.8], tB: [number, number] = [12, 6], tT: [number, number] = [5.6, 6.4];
  const html = (
    <>
      <Hx at={tA} start={L(3, 0.45)} end={L(4, 0.3)}><TagB tex={T`\dfrac{1}{\sqrt{q}}`} /></Hx>
      <Hx at={tB} start={L(3, 0.6)} end={L(4, 0.3)}><TagB tex={T`\dfrac{1}{\sqrt{p}}`} /></Hx>
      <Hx at={tT} start={L(3, 0.75)}><TagB tex={T`\dfrac{1}{\sqrt{r}}`} /></Hx>
      <Hs a={tA} b={tT} m0={L(4, 0.25)} start={L(4, 0.3) - 1}><TagB tex={T`\dfrac{1}{\sqrt{q}}`} /></Hs>
      <Hs a={tB} b={tT} m0={L(4, 0.25)} start={L(4, 0.3) - 1}><TagB tex={T`\dfrac{1}{\sqrt{p}}`} /></Hs>
    </>
  );
  return (
    <>
      <Plane id="s2t" v={{ ...VS, oy: 715 }} clip={[0, 0, 990, 900]} html={html}>
        <Ell x1={-4.6} x2={21.6} />
        <Ci c={CA} stroke={DK} fill={DKF} />
        <Ci c={CB} stroke={DK} fill={DKF} />
        <Ci c={CT} stroke={VIO} fill={VT} w={7} />
        <Tx at={[0, 6.2]} size={60} color={DK} start={0}>q</Tx>
        <Tx at={[12, 10.5]} size={80} color={DK} start={0}>p</Tx>
        <Tx at={[4.8, 1.44]} dy={20} size={52} color={VIO} start={0}>r</Tx>
        <Tick x={0} start={0} /><Tick x={4.8} start={0} /><Tick x={12} start={0} />
        <DArrow x1={0} x2={4.8} row={34} color={VIO} start={L(0, 0.1)} label="2√q√r" size={44} labelDx={-20} />
        <DArrow x1={4.8} x2={12} row={34} color={GRN} start={L(0, 0.35)} label="2√r√p" size={44} labelDx={30} />
        <DArrow x1={0} x2={12} row={92} color={DK} start={L(0, 0.6)} label="2√p√q" size={44} />
        <Lead a={[5.5, 5.7]} b={[4.9, 3.0]} start={L(3, 0.75)} />
      </Plane>
      <Label x={50} y={135} w={330} center={false} start={L(1, 0)} size={40} color={C.muted}>neighbors touch each other</Label>
      <Eq x={W} y={100} start={L(0, 0.6)} tex={T`2\sqrt{q}\sqrt{r} + 2\sqrt{r}\sqrt{p} = 2\sqrt{p}\sqrt{q}`} size={eq52} />
      <Seq x={W} y={190} size={48} items={[[`${t1p} + ${t2p}`, L(1, 0.2)], [`${t1c} + ${t2p}`, L(2, 0.15)], [`${t1c} + ${t2c}`, L(2, 0.4)]]} />
      <Seq x={W} y={345} size={48} items={[[`= ${t3p}`, L(1, 0.35)], [`= ${t3c}`, L(2, 0.65)]]} />
      <Eq x={W} y={500} start={L(2, 0.85)} tex={T`\dfrac{1}{\sqrt{p}} + \dfrac{1}{\sqrt{q}} = \dfrac{1}{\sqrt{r}}`} size={56} color={OK} />
      <Eq x={W} y={665} start={L(3, 0.35)} tex={T`\text{tag} = \dfrac{1}{\sqrt{\text{radius}}}`} size={eq52} />
      <Label x={W + 560} y={700} start={L(4, 0.5)} size={64} color={AMB}>tag + tag</Label>
    </>
  );
};

const SolAdd: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const e3 = L(3, 0.85);
  const tA: [number, number] = [0.1, 3.5], tB: [number, number] = [12, 5], tT: [number, number] = [5.4, 5.8], tX: [number, number] = [2.6, 3.2];
  const html = (
    <>
      <Hx at={tA} start={L(0, 0.35)}><TagB tex={T`\dfrac{1}{2}`} /></Hx>
      <Hx at={tB} start={L(0, 0.7)}><TagB tex={T`\dfrac{1}{3}`} /></Hx>
      <Hx at={tT} start={L(1, 0.7)}><TagB tex={T`\dfrac{5}{6}`} /></Hx>
      <Hx at={tX} start={L(2, 0.7)}><TagB tex={T`\dfrac{4}{3}`} /></Hx>
    </>
  );
  return (
    <>
      <Plane id="s2a" v={VT_} clip={[0, 0, 990, 900]} html={html}>
        <Ell x1={-1.5} x2={13.5} />
        <Ci c={CA} stroke={DK} fill={DKF} />
        <Ci c={CB} stroke={DK} fill={DKF} />
        <Ci c={CT} stroke={VIO} fill={VT} w={7} />
        <Ci c={CX} stroke={GRN} fill={GF} w={6} />
        <Lead a={[5.3, 5.3]} b={[4.9, 2.95]} start={L(1, 0.7)} />
        <Lead a={[2.8, 2.8]} b={[3, 1.15]} start={L(2, 0.7)} />
      </Plane>
      <Win to={L(4, 0)}>
        <Eq x={W} y={100} start={L(0, 0.3)} tex={T`\dfrac{1}{\sqrt{4}} = \dfrac{1}{2}`} size={eq52} />
        <Eq x={W + 360} y={100} start={L(0, 0.65)} tex={T`\dfrac{1}{\sqrt{9}} = \dfrac{1}{3}`} size={eq52} />
        <Eq x={W} y={255} start={L(1, 0.3)} tex={T`\dfrac{1}{2} + \dfrac{1}{3} = \dfrac{3}{6} + \dfrac{2}{6} = \dfrac{5}{6}`} size={eq52} />
        <Eq x={W} y={410} start={L(2, 0.35)} tex={T`\dfrac{1}{2} + \dfrac{5}{6} = \dfrac{3}{6} + \dfrac{5}{6} = \dfrac{8}{6} = \dfrac{4}{3}`} size={eq52} />
        <Eq x={W} y={565} start={L(3, 0.25)} tex={T`\sqrt{x} = \dfrac{3}{4}`} size={eq52} />
        <Eq x={W} y={705} start={L(3, 0.6)} tex={T`x = \dfrac{9}{16}`} size={60} color={OK} />
        <Chip x={W + 330} y={720} start={e3} color={OK} size={52}>✓</Chip>
        <Chime start={e3} />
      </Win>
      <Chip x={960} y={250} start={L(4, 0.15)} color={VIO} size={38} soft>Solution 1: measure steps</Chip>
      <Chip x={960} y={400} start={L(4, 0.5)} color={OK} size={38}>Solution 2: add tags, good for long chains</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ x: number; letter: string; val: string; start: number; act: [number, number] }> = ({ x, letter, val, start, act }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = ease(f, act[0], 8) * (1 - ease(f, act[1], 8));
  return (
    <div style={{ position: 'absolute', left: x, top: 92, width: 240, boxSizing: 'border-box', height: 148, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, background: '#fff', border: `${4 + 3 * on}px solid ${RED}`, borderRadius: 24, opacity: (0.5 + 0.5 * on) * ease(f, start, 8), transform: `scale(${(0.5 + 0.5 * ease(f, start, 10)) * (1 + 0.06 * on)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span style={{ fontSize: 54, fontWeight: 900, color: RED }}>{letter}</span>
      <Tex tex={val} size={46} />
    </div>
  );
};
const BX = 780;
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const gl = (a: number, b: number): [number, number] => [a, b];
  return (
    <>
      <Plane id="tr" v={VTR} clip={[0, 0, 700, 900]}>
        <Ell x1={-1.5} x2={13.5} />
        <Ci c={CA} stroke={DK} fill={DKF} hi={gl(L(3, 0.1), L(4, 0))} />
        <Ci c={CB} stroke={DK} fill={DKF} hi={gl(L(3, 0.1), L(4, 0))} />
        <Ci c={CT} stroke={VIO} fill={VT} w={7} hi={gl(L(0, 0.2), L(1, 0))} />
        <Ci c={CX} stroke={GRN} fill={GF} w={6} />
      </Plane>
      <Chip x={60} y={720} soft start={L(1, 0.1)} color={GRN} size={44}>the real fourth circle</Chip>
      <SLine x1={250} y1={712} x2={262} y2={545} color={GRN} start={L(1, 0.15)} w={5} />
      <TrapChip x={740} letter="C" val={T`\dfrac{36}{25}`} start={L(0, 0)} act={[L(0, 0), L(1, 0)]} />
      <TrapChip x={1000} letter="D" val={T`\dfrac{18}{11}`} start={L(1, 0.5)} act={[L(2, 0), L(3, 0)]} />
      <TrapChip x={1260} letter="E" val={T`\dfrac{9}{4}`} start={L(1, 0.7)} act={[L(3, 0), L(4, 0)]} />
      <TrapChip x={1520} letter="B" val={T`\dfrac{16}{25}`} start={L(4, 0)} act={[L(4, 0), INF]} />
      <Card x={720} y={255} w={1140} h={575} start={0} />
      <Eq x={BX} y={300} start={L(0, 0.3)} end={L(1, 0)} tex={T`\left(\dfrac{6}{5}\right)^2 = \dfrac{36}{25}`} size={52} />
      <Label x={1300} y={335} center={false} start={L(0, 0.5)} end={L(1, 0)} size={48} color={VIO}>the third circle</Label>
      <Eq x={BX} y={320} start={L(1, 0.1)} end={L(2, 0)} tex={T`\dfrac{4}{3} > \dfrac{5}{6}`} size={52} />
      <Eq x={BX} y={470} start={L(1, 0.25)} end={L(2, 0)} tex={T`\Rightarrow\ x < \dfrac{36}{25}`} size={52} color={OK} />
      <Eq x={1330} y={320} start={L(1, 0.5)} end={L(2, 0)} tex={T`\dfrac{18}{11} > \dfrac{36}{25}`} size={52} color={RED} />
      <Eq x={1330} y={470} start={L(1, 0.75)} end={L(2, 0)} tex={T`\dfrac{9}{4} > \dfrac{36}{25}`} size={52} color={RED} />
      <Eq x={BX} y={290} start={L(2, 0.2)} end={L(3, 0)} tex={T`\dfrac{1}{4} + \dfrac{1}{9} = \dfrac{13}{36}`} size={52} />
      <Eq x={BX} y={440} start={L(2, 0.5)} end={L(3, 0)} tex={T`\dfrac{1}{4} + \dfrac{13}{36} = \dfrac{22}{36} = \dfrac{11}{18}`} size={52} />
      <Eq x={BX} y={610} start={L(2, 0.75)} end={L(3, 0)} tex={T`\text{flip: } \dfrac{18}{11}`} size={52} />
      <Eq x={BX} y={330} start={L(3, 0.2)} end={L(4, 0)} tex={T`\text{big radii } 9 \text{ and } 4 \to \dfrac{9}{4}`} size={52} />
      <Eq x={BX} y={290} start={L(4, 0.3)} tex={T`\dfrac{36}{25} \cdot \dfrac{4}{9} = \dfrac{16}{25}`} size={52} />
      <Strike x={BX + 80} y={352} w={110} start={L(5, 0.15)} />
      <Eq x={BX} y={470} start={L(5, 0.3)} tex={T`\text{tags: } \dfrac{5}{6}, \text{ then } \dfrac{4}{3}`} size={52} color={OK} />
    </>
  );
};

// ---------- variant ----------
const VarFig: React.FC<{ v: View; scene: Scene; t: number[]; id: string; q?: boolean }> = ({ v, scene, t, id, q = true }) => (
  <Plane id={id} v={v} html={q ? <Hx at={[2 / 3, 1 / 9]} dy={-56} dx={-14} start={t[2]}><span style={{ fontSize: 72, fontWeight: 900, color: GRN }}>?</span></Hx> : null}>
    <Ell x1={-1.4} x2={3.4} />
    <Ci c={V1} stroke={DK} fill={DKF} start={t[0]} />
    <Ci c={V2} stroke={DK} fill={DKF} start={t[0]} />
    <Ci c={V3} stroke={VIO} fill={VT} start={t[1]} w={5} />
    <Ci c={V4} stroke={GRN} fill={GF} start={t[2]} w={4} />
    <Tx at={[0, 1]} dy={30} size={110} color={DK} start={t[0] + 6}>1</Tx>
    <Tx at={[2, 1]} dy={30} size={110} color={DK} start={t[0] + 6}>1</Tx>
    {void scene}
  </Plane>
);
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const t = [L(0, 0.5), L(1, 0.1), L(1, 0.55)];
  const pts = [0, 2 / 3, 1, 2];
  return (
    <>
      <VCard x={60} y={110} w={800} sz={42} />
      <VarFig v={VV} scene={scene} t={t} id="var" />
      <Plane id="varp" v={VV}>
        {pts.map((x, i) => (
          <Dot key={i} at={[x, 0]} color={C.ink} r={9} start={L(2, 0.15 + i * 0.14)} pulse />
        ))}
      </Plane>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={100} w={1200} sz={40} />
    <VarFig v={VV2} scene={scene} t={[0, 0, 0]} id="var2" />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const k = ease(f, L(4, 0.1), 34);
  const v = mixV(VVS, VVZ, k);
  const zoomed = f >= L(4, 0.1);
  const html = (
    <>
      <Hx at={[-0.45, 1.0]} start={L(0, 0.5)} end={L(4, 0.05)}><TagB tex="1" /></Hx>
      <Hx at={[2.2, 1.2]} start={L(0, 0.7)} end={L(4, 0.05)}><TagB tex="1" /></Hx>
      <Hx at={[1, 1.6]} start={L(1, 0.35)} end={L(4, 0.05)}><TagB tex="2" /></Hx>
      <Hx at={[0.2, 1.85]} start={L(2, 0.35)} end={L(4, 0.05)}><TagB tex="3" /></Hx>
    </>
  );
  const e3 = L(3, 0.85);
  const sq: [number, string][] = [[1, '2²'], [2 / 3, '3²'], [0.5, '4²'], [0.4, '5²']];
  return (
    <>
      <Plane id="vs" v={v} clip={[0, 0, 1030, 900]} html={html}>
        <Ell x1={-1.4} x2={3.4} label={!zoomed} />
        <Ci c={V1} stroke={DK} fill={DKF} />
        <Ci c={V2} stroke={DK} fill={DKF} />
        <Ci c={V3} stroke={VIO} fill={VT} w={5} start={L(1, 0.15)} />
        <Ci c={V4} stroke={GRN} fill={GF} w={4} start={L(2, 0.15)} />
        <Ci c={V5} stroke={AMB} fill="rgba(245,159,10,0.25)" w={3} start={L(4, 0.45)} />
        <Ci c={V6} stroke={RED} fill="rgba(239,67,67,0.2)" w={3} start={L(4, 0.7)} />
        <Lead a={[1, 1.35]} b={[1, 0.52]} start={L(1, 0.35)} end={L(4, 0.05)} />
        <Lead a={[0.28, 1.6]} b={[0.66, 0.25]} start={L(2, 0.35)} end={L(4, 0.05)} />
        {sq.map(([x, s], i) => (
          <Tx key={s} at={[x, 0]} dy={72} size={48} color={C.ink} start={L(4, 0.55 + i * 0.1)}>{s}</Tx>
        ))}
      </Plane>
      <Win to={L(4, 0)}>
        <Eq x={1080} y={70} start={L(0, 0.35)} tex={T`\dfrac{1}{\sqrt{1}} = 1`} size={eq52} />
        <Eq x={1080} y={250} start={L(1, 0.3)} tex={T`1 + 1 = 2`} size={eq52} />
        <Eq x={1080} y={330} start={L(1, 0.65)} tex={T`\left(\dfrac{1}{2}\right)^2 = \dfrac{1}{4}`} size={eq52} />
        <Eq x={1080} y={510} start={L(2, 0.3)} tex={T`1 + 2 = 3`} size={eq52} />
        <Seq x={1080} y={600} size={eq52} items={[[T`\left(\dfrac{1}{3}\right)^2 = ?`, L(2, 0.6)], [T`\left(\dfrac{1}{3}\right)^2 = \dfrac{1}{9}`, L(3, 0.0)]]} />
        <Chime start={e3} />
      </Win>
      <Win from={L(4, 0.3)}>
        <div style={{ position: 'absolute', left: 1080, top: 280, display: 'flex', gap: 56 }}>
          {[[T`\dfrac{1}{4}`, '2²', 0.35], [T`\dfrac{1}{9}`, '3²', 0.45], [T`\dfrac{1}{16}`, '4²', 0.6], [T`\dfrac{1}{25}`, '5²', 0.75]].map(([tx, q, p], i) => (
            <div key={i} style={{ textAlign: 'center', opacity: ease(f, L(4, p as number), 8) }}>
              <Tex tex={tx as string} size={60} />
              <div style={{ fontSize: 52, fontWeight: 900, color: VIO, marginTop: 6 }}>{q}</div>
            </div>
          ))}
        </div>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Plane id="rc" v={VZ}>
        <Base x1={-1.5} x2={13.5} />
        <Tick x={0} start={0} /><Tick x={3} start={0} /><Tick x={4.8} start={0} /><Tick x={12} start={0} />
        <DArrow x1={0} x2={3} row={60} color={GRN} start={L(0, 0.2)} />
        <DArrow x1={3} x2={4.8} row={60} color={AMB} start={L(0, 0.35)} />
        <DArrow x1={4.8} x2={12} row={60} color={VIO} start={L(0, 0.5)} />
        <DArrow x1={0} x2={12} row={150} color={DK} start={L(0, 0.75)} />
      </Plane>
      <Win from={L(1, 0)}>
        <Card x={440} y={70} w={1040} h={175} start={L(1, 0)} color={VIO} />
        <Eq x={960} y={95} center start={L(1, 0.1)} tex={T`\text{step} = 2\sqrt{p}\sqrt{q}`} size={80} />
      </Win>
      <SignOff start={L(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-big': SolBig,
  'sol1-rule': SolRule,
  'sol1-third': SolThird,
  'sol1-fourth': SolFourth,
  'sol2-tags': SolTags,
  'sol2-add': SolAdd,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the gap, zoomed. Fourth circle green with a "?" pointing at it. No radius, no answer.
export const Thumb: React.FC = () => {
  const s = 75, ox = 45, oy = 392;
  const P = (x: number, y: number) => [ox + s * x, oy - s * y];
  const cir = (c: Circ, stroke: string, fill: string, w = 8) => {
    const [x, y] = P(c[0], c[1]);
    return <circle cx={x} cy={y} r={c[2] * s} fill={fill} stroke={stroke} strokeWidth={w} />;
  };
  const [qx, qy] = P(1.9, 2.15);
  const [x1, y1] = P(2.3, 1.7), [x2, y2] = P(2.55, 1.2);
  const [ax, ay] = P(0.6, 3.9), [bx, by] = P(7.1, 3.7);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Bigger', <span key="u" style={{ color: VIO }}>than 1?</span>]}>
      <svg width={660} height={430} viewBox="0 0 660 430" style={{ overflow: 'hidden', borderRadius: 24 }}>
        <rect width={660} height={430} fill="#fff" />
        {cir(CA, DK, DKF)}
        {cir(CB, DK, DKF)}
        {cir(CT, VIO, 'rgba(123,97,255,0.35)', 9)}
        {cir(CX, GRN, '#0cc281', 8)}
        <line x1={0} y1={oy} x2={660} y2={oy} stroke={C.ink} strokeWidth={10} />
        <text x={ax} y={ay} fontSize={120} fontWeight={900} textAnchor="middle" fill={DK}>4</text>
        <text x={bx} y={by} fontSize={120} fontWeight={900} textAnchor="middle" fill={DK}>9</text>
        <text x={qx} y={qy} fontSize={150} fontWeight={900} textAnchor="middle" fill={GRN} stroke="#fff" strokeWidth={14} paintOrder="stroke">?</text>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={GRN} strokeWidth={12} strokeLinecap="round" />
        <polygon points={`${x2 + 6},${y2 + 8} ${x2 - 30},${y2 - 6} ${x2 + 4},${y2 - 32}`} fill={GRN} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
