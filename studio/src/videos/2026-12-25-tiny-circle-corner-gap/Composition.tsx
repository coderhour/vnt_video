import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-tiny-circle-corner-gap';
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
const VCtx = React.createContext<View>(VF);
const useV = () => React.useContext(VCtx);
const PX = (v: View, x: number, y: number): [number, number] => [v.ox + v.s * x, v.oy - v.s * y];

type Circ = [number, number, number];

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
const Ci: React.FC<{ dash?: boolean; c: Circ; stroke: string; fill?: string; w?: number; start?: number; end?: number; hi?: [number, number]; pulse?: number; o?: number }> = ({ dash, c, stroke, fill = 'none', w = 6, start = 0, end = INF, hi, pulse, o = 1 }) => {
  const f = useCurrentFrame();
  const v = useV();
  const [cx, cy] = PX(v, c[0], c[1]);
  const r = c[2] * v.s;
  const g = hi ? ease(f, hi[0], 8) * (1 - ease(f, hi[1], 10)) : 0;
  const p = pulse === undefined ? 0 : bump(f, pulse);
  return (
    <GS start={start} end={end} dur={14} o={o}>
      {g > 0.01 && <circle cx={cx} cy={cy} r={r} fill="none" stroke={stroke} strokeWidth={w + 16 * g} opacity={0.3 * g} />}
      <circle cx={cx} cy={cy} r={r} fill={fill} stroke={stroke} strokeWidth={w + 5 * g} strokeDasharray={dash ? '16 12' : undefined} />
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

// ---------- the figure (exact forms) ----------
const R2 = Math.SQRT2;
const rB = 3 - 2 * R2; // radius of B
const xC = rB / 2; // radius of C
const xcx = 1 - 2 * Math.sqrt(xC); // C's floor touch
const CA: Circ = [1, 1, 1], CB: Circ = [rB, rB, rB], CC: Circ = [xcx, xC, xC];
const tpt = (a: Circ, b: Circ): [number, number] => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
  return [a[0] + (a[2] * dx) / d, a[1] + (a[2] * dy) / d];
};
const TAB = tpt(CB, CA), TAC = tpt(CC, CA), TBC = tpt(CC, CB);
const sA = 1 - rB; // floor step A to B

const V0: View = { s: 1000, ox: 400, oy: 690 }; // intro / asked zoom
const VQ: View = { s: 260, ox: 1040, oy: 640 };
const VQI: View = { s: 430, ox: 1631, oy: 464 };
const VP: View = { s: 220, ox: 1000, oy: 640 };
const VL: View = { s: 330, ox: 80, oy: 800 };
const VLI: View = { s: 470, ox: 775, oy: 750 };
const VZP: View = { s: 850, ox: 110, oy: 620 };
const VZ2: View = { s: 560, ox: 50, oy: 560 };
const VDEEP: View = { s: 1650, ox: 70, oy: 700 };
const VRULE: View = { s: 58, ox: 270, oy: 730 };
const VVAR: View = { s: 340, ox: 148, oy: 755 };
const VVS: View = { s: 270, ox: 90, oy: 650 };

const SQ3 = Math.sqrt(3);
const VA: Circ = [SQ3, 1, 1], VB: Circ = [SQ3 / 3, 1 / 3, 1 / 3], VC: Circ = [1, (2 - SQ3) / 2, (2 - SQ3) / 2];

/** The two sides of the right angle (floor and wall), with a small right-angle mark. */
const Sides: React.FC<{ ex?: number; ey?: number; k?: number; mark?: boolean }> = ({ ex = 3, ey = 3, k = 30, mark = true }) => (
  <>
    <Ln a={[0, 0]} b={[ex, 0]} color={C.ink} w={8} start={0} dur={1} />
    <Ln a={[0, 0]} b={[0, ey]} color={C.ink} w={8} start={0} dur={1} />
    {mark && <RA at={[0, 0]} dx={1} dy={-1} start={0} k={k} />}
  </>
);
const CircA: React.FC<{ hi?: [number, number]; pulse?: number; w?: number; o?: number }> = ({ hi, pulse, w = 6, o = 1 }) => <Ci c={CA} stroke={DK} fill={DKF} hi={hi} pulse={pulse} w={w} o={o} />;
const CircB: React.FC<{ hi?: [number, number]; pulse?: number; w?: number; start?: number }> = ({ hi, pulse, w = 7, start = 0 }) => <Ci c={CB} stroke={VIO} fill={VT} hi={hi} pulse={pulse} w={w} start={start} />;
const CircC: React.FC<{ hi?: [number, number]; pulse?: number; w?: number; start?: number }> = ({ hi, pulse, w = 6, start = 0 }) => <Ci c={CC} stroke={GRN} fill={GF} hi={hi} pulse={pulse} w={w} start={start} />;

// ---------- question card, choices ----------
const CHOICES = [T`17 - 12\sqrt{2}`, T`\dfrac{3 - 2\sqrt{2}}{2}`, T`\dfrac{2 - \sqrt{2}}{4}`, T`3 - 2\sqrt{2}`, T`\dfrac{\sqrt{2} - 1}{2}`];
const LET = ['A', 'B', 'C', 'D', 'E'];
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[] }> = ({ x, y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const hl = (i: number): React.CSSProperties => ({ background: `linear-gradient(transparent 62%, rgba(123, 97, 255, ${0.28 * ease(f, m[i] ?? INF, 14)}) 62%)` });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.34 }}>
      <span style={hl(0)}>Circle A has radius 1 and touches both sides of a right angle.</span> <span style={hl(1)}>Circle B is smaller than circle A, touches both sides of the angle and touches circle A.</span> <span style={hl(2)}>Circle C is smaller than circle B, lies inside the angle, and touches circle A, circle B and one side of the angle.</span> <span style={hl(3)}>What is the radius of circle C?</span>
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; starts?: number[]; hiB?: number }> = ({ x, y, size, starts, hiB = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const st = starts ? starts[i] : 0;
        const hi = i === 1 && f >= hiB ? pop(f, hiB) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, st, 8), background: hi ? 'rgba(33,196,93,0.2)' : C.card, border: `4px solid ${hi ? OK : 'transparent'}`, borderRadius: 18, padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ fontSize: size, fontWeight: 900, color: VIO }}>{LET[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};
const InsetBox: React.FC<{ box: [number, number, number, number]; label?: string }> = ({ box, label = 'zoom' }) => (
  <>
    <div style={{ position: 'absolute', left: box[0], top: box[1], width: box[2], height: box[3], background: '#fff', borderRadius: 16, boxSizing: 'border-box', border: `4px solid ${C.line}` }} />
    <div style={{ position: 'absolute', left: box[0] + 8, top: box[1] + box[3] + 2, fontSize: 30, fontWeight: 800, color: C.muted }}>{label}</div>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pillAt = (j: number) => L(1, 0.12 + j * 0.16);
  return (
    <>
      <Plane id="intro" v={V0} clip={[0, 0, 1920, 860]}>
        <Sides ex={2.2} ey={0.75} />
        <CircA pulse={L(0, 0.35)} />
        <CircB pulse={L(0, 0.6)} hi={[L(1, 0.05), L(1, 0.95)]} />
        <CircC pulse={L(0, 0.85)} hi={[L(1, 0.05), L(1, 0.95)]} />
        <Tx at={[0.82, 0.58]} size={120} color={DK} start={0}>A</Tx>
        <Tx at={[rB, rB]} dy={30} size={90} color={VIO} start={0}>B</Tx>
        <Tx at={[xcx, xC]} dy={24} size={64} color={GRN} start={0}>C</Tx>
      </Plane>
      <Chip x={1500} y={150} center soft start={pillAt(0)} color={VIO} size={60}>half as wide</Chip>
      <Chip x={1500} y={290} center soft start={pillAt(1)} color={VIO} size={60}>less</Chip>
      <Chip x={1500} y={430} center soft start={pillAt(2)} color={VIO} size={60}>more</Chip>
    </>
  );
};

// ---------- question ----------
const QFig: React.FC<{ scene: Scene }> = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = (i: number): [number, number] => [L(i, 0.1), L(i + 1, 0)];
  const tp = (p: [number, number], s: number, col: string, r = 9) => <Dot at={p} color={col} r={r} start={s} pulse />;
  return (
    <>
      <Plane id="q" v={VQ} clip={[960, 90, 640, 600]}
        html={<Hx at={[CC[0], CC[1]]} dx={52} dy={-70} start={L(4, 0.3)}><span style={{ fontSize: 64, fontWeight: 900, color: GRN }}>?</span></Hx>}>
        <Sides ex={2.1} ey={2.1} k={16} />
        <CircA hi={g(1)} />
        <CircB hi={g(2)} w={5} />
        <CircC hi={g(3)} w={5} />
        <Tx at={[1.2, 1.2]} size={90} color={DK} start={0}>A</Tx>
        <Ln a={[1, 1]} b={[1, 0]} color={DK} w={5} dash start={L(1, 0.3)} />
        <Tx at={[1, 0.5]} dx={26} size={56} color={DK} anchor="start" start={L(1, 0.45)}>1</Tx>
        {tp([1, 0], L(1, 0.6), C.ink)}
        {tp([0, 1], L(1, 0.7), C.ink)}
        {tp([rB, 0], L(2, 0.3), VIO, 7)}
        {tp([0, rB], L(2, 0.4), VIO, 7)}
        {tp(TAB, L(2, 0.55), VIO, 7)}
        {tp([xcx, 0], L(3, 0.3), GRN, 7)}
        {tp(TAC, L(3, 0.45), GRN, 7)}
        {tp(TBC, L(3, 0.6), GRN, 7)}
        <Lead a={[CC[0] + 0.03, CC[1] + 0.06]} b={[CC[0] + 0.14, CC[1] + 0.25]} start={L(4, 0.3)} />
      </Plane>
      <InsetBox box={[1610, 300, 270, 190]} />
      <Plane id="qi" v={VQI} clip={[1610, 300, 270, 190]}>
        <Sides ex={0.7} ey={0.5} k={14} mark={false} />
        <CircA w={4} />
        <CircB w={5} hi={g(2)} />
        <CircC w={5} hi={g(3)} />
        <Tx at={[rB, rB]} dy={20} size={52} color={VIO} start={0}>B</Tx>
        <Tx at={[xcx, xC]} dy={14} size={40} color={GRN} start={0}>C</Tx>
        {tp([rB, 0], L(2, 0.3), VIO, 6)}
        {tp([0, rB], L(2, 0.4), VIO, 6)}
        {tp(TAB, L(2, 0.55), VIO, 6)}
        {tp([xcx, 0], L(3, 0.3), GRN, 6)}
        {tp(TAC, L(3, 0.45), GRN, 6)}
        {tp(TBC, L(3, 0.6), GRN, 6)}
      </Plane>
    </>
  );
};
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={90} w={880} sz={37} m={[at(scene, 1, 0.45), at(scene, 2, 0.1), at(scene, 3, 0.1), at(scene, 4, 0)]} />
    <QFig scene={scene} />
    <ChoiceRow x={60} y={685} size={48} starts={[0, 1, 2, 3, 4].map((i) => at(scene, 5, 0.04 + i * 0.17))} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const t1 = L(0, 0.12), t2 = L(1, 0.5);
  const [bx, by] = PX(V0, rB, rB), [cx, cy] = PX(V0, xcx, xC);
  const pts: [number, Circ, string][] = [[rB, CB, VIO], [xcx, CC, GRN], [1, CA, DK]];
  return (
    <>
      <Plane id="asked" v={V0} clip={[0, 0, 1920, 860]}>
        <Sides ex={2.2} ey={0.75} />
        <CircA />
        <CircB />
        <CircC />
        <Tx at={[rB, rB]} dy={30} size={90} color={VIO} start={0}>B</Tx>
        <Tx at={[xcx, xC]} dy={24} size={64} color={GRN} start={0}>C</Tx>
        {pts.map(([x, c, col], i) => (
          <React.Fragment key={i}>
            <Ln a={[c[0], c[1]]} b={[x, 0]} color={col} w={5} dash start={t2 + i * 8} />
            <Dot at={[x, 0]} color={col === DK ? C.ink : col} r={14} start={t2 + 6 + i * 8} pulse />
          </React.Fragment>
        ))}
        <Tx at={[1.25, 0]} dy={72} size={64} color={C.ink} start={t2 - 10}>floor</Tx>
      </Plane>
      <Chip x={bx + 150} y={by - 330} center start={t1} end={L(1, 0.45)} color={VIO} size={56}>1st</Chip>
      <SLine x1={bx + 120} y1={by - 288} x2={bx + 30} y2={by - 190} color={VIO} start={t1 + 4} end={L(1, 0.45)} />
      <Chip x={cx + 330} y={cy - 190} center start={t1 + 22} end={L(1, 0.45)} color={GRN} size={56}>2nd</Chip>
      <SLine x1={cx + 270} y1={cy - 150} x2={cx + 40} y2={cy - 60} color={GRN} start={t1 + 26} end={L(1, 0.45)} />
    </>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={90} w={880} sz={37} />
    <Plane id="p1" v={VP} clip={[960, 90, 480, 600]}>
      <Sides ex={2.1} ey={2.1} k={12} />
      <CircA w={5} />
      <CircB w={4} />
      <CircC w={4} />
      <Tx at={[1.2, 1.2]} size={80} color={DK} start={0}>A</Tx>
    </Plane>
    <ChoiceRow x={60} y={685} size={48} />
    <Countdown scene={scene} seconds={5} x={1660} y={400} tick={TICK} />
  </>
);

const ChkMark: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, start, 8), color: OK, fontSize: 60, lineHeight: 1 }}>✓</span>;
};

// ---------- the saved box ----------
const Saved: React.FC<{ start: number; end?: number; pulse?: number; flyFrom?: [number, number] }> = ({ start, end = INF, pulse, flyFrom }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = flyFrom ? ease(f, start + 24, 26) : 1;
  const x = flyFrom ? flyFrom[0] + (1380 - flyFrom[0]) * p : 1380;
  const y = flyFrom ? flyFrom[1] + (700 - flyFrom[1]) * p : 700;
  const sc = (flyFrom ? 1.25 - 0.25 * p : 1) * (pulse !== undefined ? 1 + 0.18 * bump(f, pulse, 24) : 1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${sc})`, transformOrigin: '0 0', opacity: ease(f, start, 10) }}>
      <div style={{ border: `5px solid ${VIO}`, borderRadius: 18, background: '#fff', padding: '4px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
        <Tex tex={T`\sqrt{r} = \sqrt{2} - 1`} size={48} />
      </div>
      <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, textAlign: 'center', marginTop: 2 }}>saved</div>
    </div>
  );
};

// ---------- solution 1: diagonal ----------
const PX0 = 1010;
const SolDiag: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const walk = (a: number, b: number) => ease(f, a, Math.max(10, b - a));
  const w1 = walk(L(3, 0.2), L(3, 0.4)), w2 = walk(L(3, 0.4), L(3, 0.6)), w3 = walk(L(3, 0.6), L(3, 0.8));
  const pt = (t: number, a: [number, number], b: [number, number]): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const P0: [number, number] = [0, 0], P1: [number, number] = [rB, rB], P2 = TAB, P3: [number, number] = [1, 1];
  const dotPos = w3 > 0 ? pt(w3, P2, P3) : w2 > 0 ? pt(w2, P1, P2) : pt(w1, P0, P1);
  const sq = (o: number) => [[0, 0], [o, 0], [o, o], [0, o]] as [number, number][];
  return (
    <>
      <Plane id="sd" v={VL} clip={[0, 0, 740, 860]}>
        <Sides ex={2.2} ey={2.2} k={14} />
        <CircA />
        <CircB />
        <Poly pts={sq(1)} fill="rgba(245, 159, 10, 0.18)" start={L(1, 0.15)} />
        <Ln a={[1, 1]} b={[1, 0]} color={DK} w={5} dash start={L(1, 0.2)} />
        <Ln a={[1, 1]} b={[0, 1]} color={DK} w={5} dash start={L(1, 0.3)} />
        <RA at={[1, 0]} dx={-1} dy={-1} start={L(1, 0.4)} k={26} />
        <RA at={[0, 1]} dx={1} dy={1} start={L(1, 0.45)} k={26} />
        <Tx at={[0, 0.5]} dx={-14} size={52} color={DK} anchor="end" start={L(1, 0.5)}>1</Tx>
        <Tx at={[0.5, 0]} dy={52} size={52} color={DK} start={L(1, 0.5)}>1</Tx>
        <Ln a={[0, 0]} b={[1, 1]} color={AMB} w={7} start={L(1, 0.65)} />
        <Tx at={[0.62, 0.3]} size={52} color={AMB} start={L(2, 0.5)}>√2 · 1</Tx>
        {/* walk: three colored pieces of the diagonal */}
        <Ln a={P0} b={P1} color={VIO} w={11} start={L(3, 0.2)} dur={Math.max(10, L(3, 0.4) - L(3, 0.2))} />
        <Ln a={P1} b={P2} color={GRN} w={11} start={L(3, 0.4)} dur={Math.max(10, L(3, 0.6) - L(3, 0.4))} />
        <Ln a={P2} b={P3} color={DK} w={11} start={L(3, 0.6)} dur={Math.max(10, L(3, 0.8) - L(3, 0.6))} />
        <Dot at={dotPos} color={C.ink} r={14} start={L(3, 0.2)} />
      </Plane>
      <InsetBox box={[740, 500, 250, 270]} />
      <Plane id="sdi" v={VLI} clip={[740, 500, 250, 270]}>
        <Sides ex={0.6} ey={0.55} k={10} mark={false} />
        <CircA w={4} />
        <CircB w={5} />
        <Poly pts={sq(rB)} fill="rgba(123, 97, 255, 0.22)" start={L(2, 0.55)} />
        <Ln a={P1} b={[rB, 0]} color={VIO} w={5} dash start={L(0, 0.4)} />
        <Tx at={[rB, 0.08]} dx={26} size={52} color={VIO} anchor="start" start={L(0, 0.5)}>r</Tx>
        <Ln a={[0, 0]} b={[0.6, 0.6]} color={AMB} w={6} start={L(1, 0.65)} />
        <Tx at={[0.17, 0.43]} size={50} color={AMB} start={L(2, 0.7)}>√2 · r</Tx>
        <Ln a={P0} b={P1} color={VIO} w={9} start={L(3, 0.2)} dur={Math.max(10, L(3, 0.4) - L(3, 0.2))} />
        <Ln a={P1} b={P2} color={GRN} w={9} start={L(3, 0.4)} dur={Math.max(10, L(3, 0.6) - L(3, 0.4))} />
        <Dot at={dotPos} color={C.ink} r={10} start={L(3, 0.2)} />
      </Plane>
      <EqSplit x={PX0} y={110} size={60} parts={[[T`r`, L(0, 0.35)], [T`= \text{radius of circle B}`, L(0, 0.5)]]} />
      <Eq x={PX0} y={250} start={L(2, 0.45)} tex={T`\sqrt{2} \cdot 1`} size={60} color={AMB} />
      <Eq x={PX0} y={370} start={L(2, 0.7)} tex={T`\sqrt{2} \cdot r`} size={60} color={AMB} />
      <EqSplit x={PX0} y={560} size={60} parts={[
        [<Tex key="a" tex={T`\sqrt{2}\, r`} size={60} color={VIO} />, L(3, 0.3)],
        [<Tex key="b" tex={T`+\ r`} size={60} color={GRN} />, L(3, 0.5)],
        [<Tex key="c" tex={T`+\ 1`} size={60} color={DK} />, L(3, 0.7)],
        [T`= \sqrt{2}`, L(3, 0.85)],
      ]} />
    </>
  );
};

// ---------- solution 1: solve for r ----------
const SolR: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 160;
  return (
    <>
      <Eq x={X} y={120} start={L(0, 0.15)} end={L(1, 0)} tex={T`\sqrt{2}\, r + r = \sqrt{2} - 1`} size={64} />
      <Eq x={X} y={260} start={L(0, 0.55)} end={L(1, 0)} tex={T`(\sqrt{2} + 1)\, r = \sqrt{2} - 1`} size={64} />
      <Eq x={X} y={120} start={L(1, 0.05)} end={L(2, 0)} tex={T`(\sqrt{2} + 1)\, r = \sqrt{2} - 1`} size={64} />
      <Eq x={X} y={260} start={L(1, 0.15)} end={L(2, 0)} tex={T`(\sqrt{2} - 1)(\sqrt{2} + 1)\, r = (\sqrt{2} - 1)^2`} size={64} />
      <Eq x={X} y={400} start={L(1, 0.6)} end={L(2, 0)} tex={T`(2 - 1)\, r = r`} size={64} color={GRN} />
      <Eq x={X} y={170} start={L(2, 0.1)} tex={T`r = (\sqrt{2} - 1)^2`} size={72} />
      <EqSplit x={X} y={330} size={64} parts={[[T`\text{so}\ \sqrt{r} = \sqrt{2} - 1`, L(2, 0.5)]]} end={L(2, 0.72)} />
      <Saved start={L(2, 0.72)} flyFrom={[X, 330]} />
    </>
  );
};

// ---------- solution 1: the floor rule ----------
const PQ_P: Circ = [0, 4, 4], PQ_Q: Circ = [2 * Math.sqrt(6), 1.5, 1.5];
const SolRule: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const st = 2 * Math.sqrt(6);
  const X = 740;
  return (
    <>
      <Plane id="rule" v={VRULE} clip={[0, 0, 720, 860]}>
        <Ln a={[-4.5, 0]} b={[7.5, 0]} color={C.ink} w={8} start={0} dur={1} />
        <Ci c={PQ_P} stroke={DK} fill={DKF} />
        <Ci c={PQ_Q} stroke={VIO} fill={VT} />
        <Ln a={[0, 4]} b={[0, 0]} color={DK} w={5} dash start={L(0, 0.25)} />
        <Ln a={[st, 1.5]} b={[st, 0]} color={VIO} w={5} dash start={L(0, 0.35)} />
        <Tx at={[0, 0.75]} dx={-16} size={56} color={DK} anchor="end" start={L(0, 0.3)}>p</Tx>
        <Tx at={[st, 0.75]} dx={18} size={56} color={VIO} anchor="start" start={L(0, 0.4)}>q</Tx>
        <Dot at={[0, 0]} r={11} start={L(0, 0.35)} />
        <Dot at={[st, 0]} r={11} color={VIO} start={L(0, 0.45)} />
        <DArrow x1={0} x2={st} row={64} color={AMB} start={L(0, 0.6)} label="?" size={64} />
        <Ln a={[0, 4]} b={[st, 1.5]} color={AMB} w={8} start={L(1, 0.1)} />
        <Tx at={[2.6, 3.4]} dy={-30} size={52} color={AMB} start={L(1, 0.2)}>p + q</Tx>
        <Ln a={[st, 1.5]} b={[0, 1.5]} color={DK} w={5} dash start={L(1, 0.45)} />
        <Ln a={[0, 4]} b={[0, 1.5]} color={GRN} w={10} start={L(1, 0.6)} />
        <Tx at={[0, 2.75]} dx={-16} size={52} color={GRN} anchor="end" start={L(1, 0.7)}>p − q</Tx>
        <RA at={[0, 1.5]} dx={1} dy={-1} start={L(1, 0.85)} k={26} />
      </Plane>
      <Eq x={X} y={110} start={L(2, 0.25)} tex={T`(p+q)^2 = \text{step}^2 + (p-q)^2`} size={56} />
      <Seq x={X} y={260} size={52} items={[
        [T`\text{step}^2 = (p^2 + 2pq + q^2) - (p^2 - 2pq + q^2)`, L(2, 0.5)],
        [T`\text{step}^2 = ({\color{#ef4343}\cancel{p^2}} + 2pq + {\color{#ef4343}\cancel{q^2}}) - ({\color{#ef4343}\cancel{p^2}} - 2pq + {\color{#ef4343}\cancel{q^2}})`, L(2, 0.75)],
      ]} />
      <Eq x={X} y={400} start={L(2, 0.88)} tex={T`\text{step}^2 = 4pq`} size={60} />
      <Win from={L(3, 0)}>
        <Card x={X - 30} y={560} w={1100} h={170} start={L(3, 0)} color={VIO} />
        <Eq x={X + 60} y={590} start={L(3, 0.2)} tex={T`\text{step} = 2\sqrt{p}\sqrt{q}`} size={80} />
      </Win>
    </>
  );
};

// ---------- floor arrows (shared by fit and flip) ----------
const FloorArrows: React.FC<{ a: number; b: number; w: number; labels?: boolean }> = ({ a, b, w, labels = true }) => (
  <>
    <Tick x={rB} start={0} /><Tick x={xcx} start={0} /><Tick x={1} start={0} /><Tick x={0} start={0} />
    <DArrow x1={xcx} x2={1} row={60} color={GRN} start={a} label={labels ? '2√x' : undefined} size={46} />
    <DArrow x1={rB} x2={xcx} row={60} color={AMB} start={b} label={labels ? '2√x√r' : undefined} size={40} />
    <DArrow x1={rB} x2={1} row={140} color={DK} start={w} label={labels ? '2√r' : undefined} size={52} />
  </>
);

// ---------- solution 1: fit C ----------
const SolFit: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const X = 1090;
  const sl = (k: number) => ease(f, L(5, 0.15 + k * 0.3), 36);
  // two copies of C slide across B's width
  const cy = 0.5, bw = 2 * rB;
  const c1 = 1.05 + (xC - 1.05) * sl(0), c2 = 1.05 + (3 * xC - 1.05) * sl(1);
  return (
    <>
      <Plane id="fit" v={VZP} clip={[0, 0, 1060, 860]}
        html={<Hx at={[xcx, xC]} dy={0} start={L(0, 0.15)}><Tex tex={T`x`} size={64} color={GRN} /></Hx>}>
        <Sides ex={1.25} ey={0.75} k={30} />
        <CircA />
        <CircB />
        <CircC hi={[L(0, 0.1), L(1, 0)]} />
        <FloorArrows a={L(0, 0.55)} b={L(1, 0.2)} w={L(1, 0.6)} />
        <Ln a={[0, cy + rB]} b={[bw, cy + rB]} color={VIO} w={4} dash start={L(5, 0.05)} end={L(6, 0)} />
        <Ci c={[rB, cy, rB]} stroke={VIO} fill="none" w={5} dash start={L(5, 0.05)} end={L(6, 0)} />
        <g opacity={ease(f, L(5, 0.12), 6) * (1 - ease(f, L(6, 0), 8))}>
          {[c1, c2].map((cx, i) => {
            const [px, py] = PX(VZP, cx, cy);
            return <circle key={i} cx={px} cy={py} r={xC * VZP.s} fill={GF} stroke={GRN} strokeWidth={6} />;
          })}
        </g>
      </Plane>
      <Saved start={0} end={L(6, 0)} pulse={L(3, 0.1)} />
      <Eq x={X} y={110} start={L(0, 0.5)} end={L(1, 0)} tex={T`2 \cdot \sqrt{1} \cdot \sqrt{x} = 2\sqrt{x}`} size={56} />
      <Eq x={X} y={110} start={L(1, 0.1)} end={L(2, 0)} tex={T`2 \sqrt{x} \sqrt{r}`} size={56} color={AMB} />
      <Eq x={X} y={230} start={L(1, 0.55)} end={L(2, 0)} tex={T`2 \cdot \sqrt{1} \cdot \sqrt{r} = 2\sqrt{r}`} size={56} />
      <Eq x={X} y={350} start={L(1, 0.8)} end={L(2, 0)} tex={T`2\sqrt{x} + 2\sqrt{x}\sqrt{r} = 2\sqrt{r}`} size={56} />
      <Eq x={X} y={160} start={L(2, 0.15)} end={L(3, 0)} tex={T`\sqrt{x} + \sqrt{x}\sqrt{r} = \sqrt{r}`} size={56} />
      <Eq x={X} y={300} start={L(2, 0.6)} end={L(3, 0)} tex={T`\sqrt{x}\,(1 + \sqrt{r}) = \sqrt{r}`} size={56} />
      <Eq x={X} y={200} start={L(3, 0.2)} end={L(4, 0)} tex={T`1 + \sqrt{r} = 1 + \sqrt{2} - 1`} size={56} />
      <Eq x={X} y={330} start={L(3, 0.6)} end={L(4, 0)} tex={T`= \sqrt{2}`} size={64} color={GRN} />
      <Eq x={X} y={160} start={L(4, 0.1)} end={L(5, 0)} tex={T`\sqrt{x} \cdot \sqrt{2} = \sqrt{r}`} size={56} />
      <Eq x={X} y={270} start={L(4, 0.4)} end={L(5, 0)} tex={T`\sqrt{x} = \dfrac{\sqrt{r}}{\sqrt{2}}`} size={56} />
      <Eq x={X} y={500} start={L(4, 0.7)} end={L(5, 0)} tex={T`x = \dfrac{r}{2}`} size={72} color={GRN} />
      <Chip x={X + 100} y={150} start={L(5, 0.05)} end={L(6, 0)} soft color={VIO} size={52}>less</Chip>
      <Chip x={X + 100} y={270} start={L(5, 0.05)} end={L(6, 0)} soft color={VIO} size={52}>more</Chip>
      <Chip x={X + 100} y={390} start={L(5, 0.05)} end={L(6, 0)} soft color={VIO} size={52}>half as wide <ChkMark start={L(5, 0.8)} /></Chip>
      <Eq x={X} y={150} start={L(6, 0.1)} end={L(7, 0)} tex={T`r = (\sqrt{2} - 1)^2`} size={56} />
      <Eq x={X} y={280} start={L(6, 0.4)} end={L(7, 0)} tex={T`= 2 - 2\sqrt{2} + 1`} size={56} />
      <Eq x={X} y={410} start={L(6, 0.7)} end={L(7, 0)} tex={T`= 3 - 2\sqrt{2}`} size={64} />
      <Eq x={X} y={200} start={L(7, 0.15)} tex={T`x = \dfrac{3 - 2\sqrt{2}}{2}`} size={72} color={GRN} />
      <Chip x={X} y={420} start={L(7, 0.55)} color={OK} size={64}>choice B</Chip>
      <Chime start={L(7, 0.9)} />
    </>
  );
};

// ---------- solution 2: only the floor ----------
const SolFloor: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 1090;
  const u = 260, sr = Math.sqrt(rB); // area square: 1 and sqrt(r)
  const SX = 1380, SY = 470;
  const R = (x: number, y: number, w: number, h: number, c: string, s: number, tex: string) => (
    <>
      <Win from={s}><div style={{ position: 'absolute', left: SX + x, top: SY + y, width: w, height: h, boxSizing: 'border-box', background: c, border: `4px solid ${C.ink}` }} /></Win>
      <Label x={SX + x + w / 2} y={SY + y + h / 2 - 28} start={s + 4} size={48}>{tex}</Label>
    </>
  );
  return (
    <>
      <Plane id="fl" v={VZP} clip={[0, 0, 1060, 860]}>
        <Sides ex={1.25} ey={1.2} k={30} />
        <CircA />
        <CircB />
        <Ln a={[0, 0]} b={[1, 1]} color={AMB} w={7} start={0} end={L(0, 0.6)} dur={1} />
        <Ln a={[1, 1]} b={[0, 1]} color={DK} w={5} dash start={L(1, 0.05)} />
        <Ln a={[rB, rB]} b={[0, rB]} color={VIO} w={5} dash start={L(1, 0.15)} />
        <RA at={[0, 1]} dx={1} dy={1} start={L(1, 0.3)} k={26} />
        <RA at={[0, rB]} dx={1} dy={1} start={L(1, 0.35)} k={26} />
        <Tick x={0} start={L(1, 0.25)} /><Tick x={rB} start={L(1, 0.25)} /><Tick x={1} start={L(1, 0.25)} />
        <DArrow x1={0} x2={1} row={150} color={DK} start={L(1, 0.4)} label="1" size={52} />
        <DArrow x1={0} x2={rB} row={60} color={VIO} start={L(1, 0.55)} label="r" size={46} />
        <DArrow x1={rB} x2={1} row={60} color={AMB} start={L(1, 0.7)} label="1 − r" size={48} labelDy={44} />
      </Plane>
      <Eq x={X} y={110} start={L(2, 0.15)} end={L(3, 0)} tex={T`1 - r = 2\sqrt{r}`} size={60} />
      <Eq x={X} y={250} start={L(2, 0.6)} end={L(3, 0)} tex={T`r + 2\sqrt{r} = 1`} size={60} />
      <Eq x={X} y={110} start={L(3, 0.2)} end={L(4, 0)} tex={T`r + 2\sqrt{r} + 1 = 2`} size={56} />
      <Eq x={X} y={240} start={L(3, 0.6)} end={L(4, 0)} tex={T`(1 + \sqrt{r})^2 = 2`} size={56} />
      <Eq x={X} y={110} start={L(4, 0.2)} tex={T`1 + \sqrt{r} = \sqrt{2}`} size={60} />
      <Eq x={X} y={250} start={L(4, 0.55)} tex={T`\sqrt{r} = \sqrt{2} - 1`} size={64} color={GRN} />
      {R(0, 0, u, u, 'rgba(245,159,10,0.2)', L(3, 0.6), '1')}
      {R(u, 0, u * sr, u, 'rgba(123,97,255,0.2)', L(3, 0.7), '√r')}
      {R(0, u, u, u * sr, 'rgba(123,97,255,0.2)', L(3, 0.7), '√r')}
      {R(u, u, u * sr, u * sr, 'rgba(12,194,129,0.25)', L(3, 0.8), 'r')}
    </>
  );
};

// ---------- solution 2: flip ----------
const SolFlip: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 700;
  return (
    <>
      <Plane id="flip" v={VZ2} clip={[0, 0, 680, 860]}>
        <Sides ex={1.25} ey={0.8} k={20} />
        <CircA />
        <CircB />
        <CircC />
        <FloorArrows a={L(0, 0.1)} b={L(0, 0.25)} w={L(0, 0.4)} labels={false} />
      </Plane>
      <Eq x={X} y={90} start={L(0, 0.45)} end={L(2, 0)} tex={T`2\sqrt{x} + 2\sqrt{x}\sqrt{r} = 2\sqrt{r}`} size={52} />
      <Seq x={X} y={220} size={52} end={L(2, 0)} items={[
        [T`\dfrac{2\sqrt{x}}{2\sqrt{r}\sqrt{x}} + \dfrac{2\sqrt{x}\sqrt{r}}{2\sqrt{r}\sqrt{x}} = \dfrac{2\sqrt{r}}{2\sqrt{r}\sqrt{x}}`, L(0, 0.7)],
        [T`\dfrac{{\color{#ef4343}\cancel{2}}{\color{#ef4343}\cancel{\sqrt{x}}}}{{\color{#ef4343}\cancel{2}}\sqrt{r}{\color{#ef4343}\cancel{\sqrt{x}}}} + \dfrac{{\color{#ef4343}\cancel{2}}{\color{#ef4343}\cancel{\sqrt{x}}}{\color{#ef4343}\cancel{\sqrt{r}}}}{{\color{#ef4343}\cancel{2}}{\color{#ef4343}\cancel{\sqrt{r}}}{\color{#ef4343}\cancel{\sqrt{x}}}} = \dfrac{{\color{#ef4343}\cancel{2}}{\color{#ef4343}\cancel{\sqrt{r}}}}{{\color{#ef4343}\cancel{2}}{\color{#ef4343}\cancel{\sqrt{r}}}\sqrt{x}}`, L(1, 0.08)],
      ]} />
      <Seq x={X} y={470} size={60} end={L(2, 0)} items={[
        [T`\dfrac{1}{\sqrt{r}} + 1 = \dfrac{1}{\sqrt{x}}`, L(1, 0.4)],
        [T`\dfrac{1}{\sqrt{x}} = \dfrac{1}{\sqrt{r}} + 1`, L(1, 0.75)],
      ]} />
      <Eq x={X} y={90} start={L(2, 0.1)} end={L(3, 0)} tex={T`(\sqrt{2} - 1)(\sqrt{2} + 1) = 1`} size={56} />
      <Eq x={X} y={230} start={L(2, 0.25)} end={L(3, 0)} tex={T`\text{so}\ \dfrac{1}{\sqrt{r}} = \sqrt{2} + 1`} size={60} />
      <Eq x={X} y={470} start={L(2, 0.6)} end={L(3, 0)} tex={T`\dfrac{1}{\sqrt{x}} = \sqrt{2} + 1 + 1 = 2 + \sqrt{2}`} size={60} />
      <Eq x={X} y={90} start={L(3, 0.15)} end={L(4, 0)} tex={T`\sqrt{x} = \dfrac{1}{2 + \sqrt{2}}`} size={60} />
      <Eq x={X} y={250} start={L(3, 0.45)} end={L(4, 0)} tex={T`= \dfrac{1}{2 + \sqrt{2}} \cdot \dfrac{2 - \sqrt{2}}{2 - \sqrt{2}}`} size={56} />
      <Eq x={X} y={470} start={L(3, 0.6)} end={L(4, 0)} tex={T`(2 + \sqrt{2})(2 - \sqrt{2}) = 4 - 2 = 2`} size={52} color={C.muted} />
      <Eq x={X} y={600} start={L(3, 0.8)} end={L(4, 0)} tex={T`\sqrt{x} = \dfrac{2 - \sqrt{2}}{2}`} size={64} color={GRN} />
      <Eq x={X} y={130} start={L(4, 0.15)} end={L(5, 0)} tex={T`x = \dfrac{(2 - \sqrt{2})^2}{4} = \dfrac{6 - 4\sqrt{2}}{4}`} size={56} />
      <Eq x={X} y={320} start={L(4, 0.5)} end={L(5, 0)} tex={T`= \dfrac{3 - 2\sqrt{2}}{2}`} size={72} color={GRN} />
      <Win from={L(4, 0.6)} to={L(5, 0)}><div style={{ position: 'absolute', left: X + 520, top: 330, fontSize: 90, color: OK, fontWeight: 900 }}>✓</div></Win>
      <Chime start={L(4, 0.9)} />
      <Chip x={1290} y={240} center soft start={L(5, 0.1)} color={GRN} size={60}>Solution 1: diagonal + floor</Chip>
      <Chip x={1290} y={400} center soft start={L(5, 0.4)} color={VIO} size={60}>Solution 2: only the floor</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const deep = ease(f, L(4, 0.1), 34);
  const v = mixV(VZ2, VDEEP, deep);
  const bx = 760;
  const rE = (R2 - 1) / 2;
  const rr = rB * rB;
  const TC: React.FC<{ letter: string; val: string; start: number; end?: number; col?: string }> = ({ letter, val, start, end = INF, col = RED }) => (
    <Win from={start} to={end}>
      <Card x={bx} y={112} w={1100} h={660} start={start} end={end} color={col} />
      <div style={{ position: 'absolute', left: bx + 30, top: 122, display: 'flex', alignItems: 'center', gap: 18, fontSize: 56, fontWeight: 900, color: col }}>
        <span style={{ background: col, color: '#fff', borderRadius: 14, padding: '0 22px' }}>{letter}</span><Tex tex={val} size={56} color={col} />
      </div>
    </Win>
  );
  return (
    <>
      <Plane id="tr" v={v} clip={[0, 0, 720, 860]}>
        <Sides ex={1.3} ey={0.9} k={8} />
        <CircA />
        <CircB hi={[L(0, 0.2), L(1, 0)]} />
        <CircC />
        <Ci c={[0.62, 0.42, rE]} stroke={RED} fill="rgba(239,67,67,0.10)" dash w={7} start={L(2, 0.1)} end={L(3, 0)} />
        <Ci c={[rr, rr, rr]} stroke={RED} fill="rgba(239,67,67,0.18)" w={5} start={L(4, 0.2)} hi={[L(5, 0.05), L(6, 0)]} />
        <Dot at={[rr, 0]} color={RED} r={11} start={L(5, 0.1)} pulse />
        <Dot at={[0, rr]} color={RED} r={11} start={L(5, 0.2)} pulse />
        <Ln a={[0.06, 0.06]} b={[0.28, 0.28]} color={RED} w={5} dash start={L(5, 0.45)} />
        <Tx at={[0.3, 0.14]} size={48} color={RED} start={L(5, 0.6)}>gap</Tx>
      </Plane>
      <Chip x={60} y={640} soft start={L(0, 0.1)} end={L(4, 0)} color={GRN} size={44}>the true C is green</Chip>
      <TC letter="D" val={T`3 - 2\sqrt{2}`} start={L(0, 0)} end={L(1, 0)} />
      <TC letter="E" val={T`\dfrac{\sqrt{2} - 1}{2}`} start={L(1, 0)} end={L(3, 0)} />
      <TC letter="C" val={T`\dfrac{2 - \sqrt{2}}{4}`} start={L(3, 0)} end={L(4, 0)} />
      <TC letter="A" val={T`17 - 12\sqrt{2}`} start={L(4, 0)} />
      <Eq x={bx + 40} y={300} start={L(0, 0.3)} end={L(1, 0)} tex={T`r = 3 - 2\sqrt{2}`} size={64} />
      <Label x={bx + 40} y={440} center={false} start={L(0, 0.55)} end={L(1, 0)} size={52} color={VIO}>that is the radius of B</Label>
      <Eq x={bx + 40} y={290} start={L(1, 0.25)} end={L(3, 0)} tex={T`\dfrac{\sqrt{r}}{2} = \dfrac{\sqrt{2} - 1}{2}`} size={64} />
      <Eq x={bx + 40} y={540} start={L(2, 0.4)} end={L(3, 0)} tex={T`\text{E} > \text{D, but } x < r`} size={60} color={RED} />
      <Eq x={bx + 40} y={290} start={L(3, 0.25)} end={L(4, 0)} tex={T`\dfrac{1}{r} + 1 = 4 + 2\sqrt{2}`} size={60} />
      <Eq x={bx + 40} y={440} start={L(3, 0.5)} end={L(4, 0)} tex={T`\dfrac{1}{4 + 2\sqrt{2}} = \dfrac{2 - \sqrt{2}}{4}`} size={60} />
      <Label x={bx + 600} y={600} center={false} start={L(3, 0.75)} end={L(4, 0)} size={64} color={RED}>roots?</Label>
      <Eq x={bx + 40} y={290} start={L(4, 0.2)} tex={T`r^2 = (3 - 2\sqrt{2})^2 = 17 - 12\sqrt{2}`} size={56} />
      <Label x={bx + 40} y={440} center={false} start={L(4, 0.6)} size={52} color={RED}>the next circle down in the corner</Label>
      <Label x={bx + 40} y={560} center={false} start={L(5, 0.3)} size={52} color={RED}>it never touches circle A</Label>
    </>
  );
};

// ---------- variant ----------
const VarFig: React.FC<{ v: View; clip: [number, number, number, number]; id: string; scene: Scene; full?: boolean; solved?: boolean }> = ({ v, clip, id, scene, full = true, solved = false }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const s0 = full ? 0 : 0;
  const m = Math.PI / 6;
  const [ex, ey] = [1.25, 1.25 * SQ3];
  return (
    <Plane id={id} v={v} clip={clip}
      html={!solved ? <Hx at={[VC[0], VC[1]]} dy={-80} start={full ? L(2, 0.7) : 0}><span style={{ fontSize: 80, fontWeight: 900, color: GRN }}>?</span></Hx> : null}>
      <Ln a={[0, 0]} b={[2.9, 0]} color={C.ink} w={8} start={s0} dur={1} />
      <Ln a={[0, 0]} b={[ex, ey]} color={C.ink} w={8} start={s0} dur={1} />
      <Ci c={VA} stroke={DK} fill={DKF} start={full ? L(0, 0.5) : 0} />
      <Ci c={VB} stroke={VIO} fill={VT} start={full ? L(1, 0.15) : 0} />
      <Ci c={VC} stroke={GRN} fill={GF} start={full ? L(1, 0.55) : 0} />
      <Tx at={[SQ3 - 0.45, 1.0]} size={56} color={DK} start={full ? L(0, 0.6) : 0}>A</Tx>
      <Tx at={[VB[0] - 0.08, VB[1]]} dy={18} size={52} color={VIO} start={full ? L(1, 0.3) : 0}>B</Tx>
      <Tx at={[VC[0], 0]} dy={64} size={52} color={GRN} start={full ? L(1, 0.7) : 0}>C</Tx>
    </Plane>
  );
  void m;
};
const arcPath = (v: View, r: number, a0: number, a1: number) => {
  const [x0, y0] = PX(v, r * Math.cos(a0), r * Math.sin(a0));
  const [x1, y1] = PX(v, r * Math.cos(a1), r * Math.sin(a1));
  return `M${x0} ${y0} A${r * v.s} ${r * v.s} 0 0 0 ${x1} ${y1}`;
};
/** Labels of the sharper corner: 60 arc, radius 1, middle line, 30-60-90 triangle. `st` = start frames. */
const VarLabels: React.FC<{ v: View; clip: [number, number, number, number]; id: string; st: { arc: number; one: number; mid: number; tri: number; two: number } }> = ({ v, clip, id, st }) => (
  <Plane id={id} v={v} clip={clip}>
    <GS start={st.arc}><path d={arcPath(v, 0.3, 0, Math.PI / 3)} fill="none" stroke={AMB} strokeWidth={8} /></GS>
    <Tx at={[-0.02, 0.35]} dx={-10} size={58} color={AMB} anchor="end" start={st.arc}>60°</Tx>
    <Lead a={[-0.02, 0.33]} b={[0.17, 0.2]} start={st.arc} />
    <Ln a={[SQ3, 1]} b={[SQ3, 0]} color={DK} w={5} dash start={st.one} />
    <Tx at={[SQ3, 0.5]} dx={26} size={56} color={DK} anchor="start" start={st.one + 8}>1</Tx>
    <Ln a={[0, 0]} b={[2.4 * Math.cos(Math.PI / 6), 2.4 * Math.sin(Math.PI / 6)]} color={AMB} w={5} dash start={st.mid} />
    <Poly pts={[[0, 0], [SQ3, 0], [SQ3, 1]]} fill="rgba(245,159,10,0.16)" start={st.tri} />
    <RA at={[SQ3, 0]} dx={-1} dy={-1} start={st.tri} k={26} />
    <GS start={st.tri}><path d={arcPath(v, 0.45, 0, Math.PI / 6)} fill="none" stroke={AMB} strokeWidth={7} /></GS>
    <Tx at={[0.4, 0]} dy={64} size={52} color={AMB} start={st.tri + 6}>30°</Tx>
    <Tx at={[1.45, 0.837]} dy={-30} size={56} color={AMB} start={st.two}>2</Tx>
  </Plane>
);
const VarText: React.FC<{ start: number }> = ({ start }) => (
  <>
    {['60° corner. A has radius 1.', 'B touches both sides and A.', 'C touches A, B and the floor.', 'Radius of C = ?'].map((t, i) => (
      <Label key={i} x={1150} y={635 + i * 52} center={false} w={740} size={42} color={i === 3 ? GRN : C.ink} start={start + i * 6}>{t}</Label>
    ))}
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VarFig v={VVAR} clip={[0, 0, 1500, 860]} id="var" scene={scene} />
      <VarLabels v={VVAR} clip={[0, 0, 1500, 860]} id="var2" st={{ arc: L(0, 0.2), one: L(0, 0.6), mid: L(2, 0.1), tri: L(2, 0.35), two: L(2, 0.6) }} />
      <VarText start={L(1, 0.4)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarFig v={VVAR} clip={[0, 0, 1300, 860]} id="p2" scene={scene} full={false} />
    <VarLabels v={VVAR} clip={[0, 0, 1300, 860]} id="p2b" st={{ arc: 0, one: 0, mid: 0, tri: 0, two: 0 }} />
    <VarText start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={400} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 960;
  const v = VVS;
  const P = (x: number, y: number) => PX(v, x, y);
  void P;
  const [ex, ey] = [1.25, 1.25 * SQ3];
  return (
    <>
      <Plane id="vs" v={v} clip={[0, 0, 930, 860]}>
        <Ln a={[0, 0]} b={[3, 0]} color={C.ink} w={8} start={0} dur={1} />
        <Ln a={[0, 0]} b={[ex, ey]} color={C.ink} w={8} start={0} dur={1} />
        <Ci c={VA} stroke={DK} fill={DKF} />
        <Ci c={VB} stroke={VIO} fill={VT} />
        <Ci c={VC} stroke={GRN} fill={GF} />
        <Ln a={[0, 0]} b={[2 * Math.cos(Math.PI / 6), 2 * Math.sin(Math.PI / 6)]} color={AMB} w={5} dash start={0} end={L(1, 0)} />
        <Ln a={[0, 0]} b={[VB[0], VB[1]]} color={VIO} w={9} start={L(0, 0.15)} end={L(1, 0)} dur={14} />
        <Ln a={[VB[0], VB[1]]} b={[SQ3 * 0.8660254 * 0 + 0.866 * 2 * 0.5 + 0.0, 0.5 * 1]} color={GRN} w={9} start={L(0, 0.3)} end={L(1, 0)} dur={14} />
        <Ln a={[0.866, 0.5]} b={[SQ3, 1]} color={DK} w={9} start={L(0, 0.42)} end={L(1, 0)} dur={14} />
        <Tick x={SQ3 / 3} start={L(1, 0.1)} /><Tick x={1} start={L(1, 0.1)} /><Tick x={SQ3} start={L(1, 0.1)} /><Tick x={0} start={L(1, 0.1)} />
        <DArrow x1={1} x2={SQ3} row={60} color={GRN} start={L(1, 0.15)} label="2√x" size={40} labelDy={44} />
        <DArrow x1={SQ3 / 3} x2={1} row={60} color={AMB} start={L(1, 0.3)} label="2√x√r" size={40} labelDy={44} />
        <DArrow x1={SQ3 / 3} x2={SQ3} row={140} color={DK} start={L(1, 0.5)} label="2√r" size={44} labelDy={30} />
      </Plane>
      <EqSplit x={X} y={100} size={56} parts={[[T`2r + r + 1 = 2`, L(0, 0.15)]]} end={L(1, 0)} />
      <Eq x={X} y={230} start={L(0, 0.45)} end={L(1, 0)} tex={T`3r = 1`} size={60} />
      <Eq x={X} y={360} start={L(0, 0.75)} end={L(1, 0)} tex={T`r = \dfrac{1}{3}`} size={72} color={VIO} />
      <Eq x={X} y={120} start={L(1, 0.5)} end={L(2, 0)} tex={T`\sqrt{x} + \sqrt{x}\sqrt{r} = \sqrt{r}`} size={60} />
      <Label x={X + 40} y={250} center={false} start={L(1, 0.75)} end={L(2, 0)} size={48} color={C.muted}>(halved)</Label>
      <Eq x={X} y={80} start={L(2, 0.1)} end={L(3, 0)} tex={T`\sqrt{r} = \dfrac{1}{\sqrt{3}}`} size={60} />
      <Eq x={X} y={280} start={L(2, 0.35)} end={L(3, 0)} tex={T`\sqrt{x} + \dfrac{\sqrt{x}}{\sqrt{3}} = \dfrac{1}{\sqrt{3}}`} size={60} />
      <Eq x={X} y={500} start={L(2, 0.7)} end={L(3, 0)} tex={T`(\sqrt{3} + 1)\sqrt{x} = 1`} size={64} />
      <Eq x={X} y={100} start={L(3, 0.15)} end={L(4, 0)} tex={T`\sqrt{x} = \dfrac{1}{\sqrt{3} + 1} = \dfrac{\sqrt{3} - 1}{2}`} size={60} />
      <Eq x={X} y={300} start={L(3, 0.6)} end={L(4, 0)} tex={T`(\sqrt{3} + 1)(\sqrt{3} - 1) = 2`} size={52} color={C.muted} />
      <Eq x={X} y={150} start={L(4, 0.55)} tex={T`x = \dfrac{4 - 2\sqrt{3}}{4}`} size={64} />
      <Eq x={X} y={370} start={L(4, 0.82)} tex={T`= \dfrac{2 - \sqrt{3}}{2}`} size={80} color={GRN} />
      <Chime start={L(4, 0.95)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sl = ease(f, L(1, 0.5), 30);
  return (
    <>
      <Plane id="rc" v={{ s: 1000, ox: 400, oy: 630 }} clip={[0, 0, 1920, 860]}>
        <Sides ex={2.2} ey={0.6} k={30} />
        <CircA />
        <CircB />
        <CircC />
        <Tick x={rB} start={L(0, 0.3)} /><Tick x={xcx} start={L(0, 0.3)} /><Tick x={1} start={L(0, 0.3)} /><Tick x={0} start={L(0, 0.3)} />
        <DArrow x1={rB} x2={xcx} row={60} color={AMB} start={L(0, 0.4)} dy={80 * sl} />
        <DArrow x1={xcx} x2={1} row={60} color={GRN} start={L(0, 0.55)} dy={80 * sl} />
        <DArrow x1={rB} x2={1} row={140} color={DK} start={L(0, 0.7)} />
      </Plane>
      <Win from={L(1, 0)}>
        <Card x={440} y={50} w={1040} h={150} start={L(1, 0)} color={VIO} />
        <Eq x={960} y={75} center start={L(1, 0.1)} tex={T`\text{step} = 2\sqrt{p}\sqrt{q}`} size={80} />
      </Win>
      <SignOff start={L(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-diagonal': SolDiag,
  'sol1-r': SolR,
  'sol1-rule': SolRule,
  'sol1-fit': SolFit,
  'sol2-floor': SolFloor,
  'sol2-flip': SolFlip,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the corner, zoomed. B purple, C green with a "?" pointing at it. Only "1" on A, no answer.
export const Thumb: React.FC = () => {
  const s = 770, ox = 26, oy = 612;
  const P = (x: number, y: number): [number, number] => [ox + s * x, oy - s * y];
  const cir = (c: Circ, stroke: string, fill: string, w = 9) => {
    const [x, y] = P(c[0], c[1]);
    return <circle cx={x} cy={y} r={c[2] * s} fill={fill} stroke={stroke} strokeWidth={w} />;
  };
  const [qx, qy] = P(0.6, 0.33);
  const [x1, y1] = P(0.52, 0.27), [x2, y2] = P(0.45, 0.16);
  const [ax, ay] = P(0.56, 0.62), [bx, by] = P(rB, rB), [o0x, o0y] = P(0, 0);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Half?', 'More?', <span key="u" style={{ color: VIO }}>Less?</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640" style={{ overflow: 'hidden', borderRadius: 24 }}>
        <rect width={640} height={640} fill="#fff" />
        {cir(CA, DK, DKF)}
        {cir(CB, VIO, 'rgba(123,97,255,0.30)', 11)}
        {cir(CC, GRN, '#0cc281', 9)}
        <line x1={0} y1={o0y} x2={640} y2={o0y} stroke={C.ink} strokeWidth={16} />
        <line x1={o0x} y1={0} x2={o0x} y2={640} stroke={C.ink} strokeWidth={16} />
        <text x={ax} y={ay} fontSize={130} fontWeight={900} textAnchor="middle" fill={DK}>1</text>
        <text x={bx + 6} y={by + 36} fontSize={110} fontWeight={900} textAnchor="middle" fill={VIO}>B</text>
        <text x={qx} y={qy} fontSize={150} fontWeight={900} textAnchor="middle" fill={GRN} stroke="#fff" strokeWidth={14} paintOrder="stroke">?</text>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={GRN} strokeWidth={12} strokeLinecap="round" />
        <polygon points={`${x2 - 4},${y2 - 6} ${x2 + 6},${y2 - 36} ${x2 + 32},${y2 - 12}`} fill={GRN} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
