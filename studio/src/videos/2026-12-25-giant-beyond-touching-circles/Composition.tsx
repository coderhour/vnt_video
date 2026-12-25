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

export const SLUG = '2026-12-25-giant-beyond-touching-circles';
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

// ---------- views (maths plane, y up) ----------
const VB: View = { s: 16, ox: 170, oy: 700 }; // default left panel, giant only as a faded arc
const VI: View = { s: 24, ox: 420, oy: 800 }; // intro, centred
const VW: View = { s: 9, ox: 110, oy: 760 }; // whole giant
const VZ: View = { s: 30, ox: 330, oy: 740 }; // close-up of the nine and the four
const VS1: View = { s: 20, ox: 150, oy: 800 }; // sketch insets
const VS2: View = { s: 13, ox: 190, oy: 820 };
const VP: View = { s: 9.5, ox: 300, oy: 830 }; // pause card
const VV: View = { s: 1.25, ox: 170, oy: 700 }; // variant
const VTA: View = { s: 30, ox: 330, oy: 680 }; // trap A close-up
const VF: View = VB;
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


const N: Circ = [0, 9, 9], F: Circ = [12, 4, 4], G: Circ = [36, 36, 36], TI: Circ = [7.2, 1.44, 1.44];
const H: Circ = [0, 100, 100], T36: Circ = [120, 36, 36], GV: Circ = [300, 225, 225];
const K: [number, number] = [108 / 13, 72 / 13];

/** The giant: a violet circle, only its lower arc shows while `fadeY` / `fadeX` (maths coords, 0 opacity at the first, 1 at the second) hide the rest. `open` 0..1 lifts the masks. */
const GiantArc: React.FC<{ id: string; c: Circ; fadeY?: [number, number]; fadeX?: [number, number]; open?: number; start?: number; end?: number; fill?: boolean }> = ({ id, c, fadeY, fadeX, open = 0, start = 0, end = INF, fill = false }) => {
  const v = useV();
  const [cx, cy] = PX(v, c[0], c[1]);
  const r = c[2] * v.s;
  const lerp = (a: number, b: number) => mixN(a, b, open);
  const my = fadeY ? [PX(v, 0, lerp(fadeY[0], fadeY[0] + 3000 / v.s))[1], PX(v, 0, lerp(fadeY[1], fadeY[1] + 3000 / v.s))[1]] : null;
  const mx = fadeX ? [PX(v, lerp(fadeX[0], fadeX[0] + 3000 / v.s), 0)[0], PX(v, lerp(fadeX[1], fadeX[1] + 3000 / v.s), 0)[0]] : null;
  return (
    <GS start={start} end={end} dur={20}>
      <defs>
        {my && (
          <>
            <linearGradient id={`${id}gy`} gradientUnits="userSpaceOnUse" x1={0} y1={my[0]} x2={0} y2={my[1]}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
            <mask id={`${id}my`} maskUnits="userSpaceOnUse" x={-3000} y={-3000} width={9000} height={9000}><rect x={-3000} y={-3000} width={9000} height={9000} fill={`url(#${id}gy)`} /></mask>
          </>
        )}
        {mx && (
          <>
            <linearGradient id={`${id}gx`} gradientUnits="userSpaceOnUse" x1={mx[0]} y1={0} x2={mx[1]} y2={0}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient>
            <mask id={`${id}mx`} maskUnits="userSpaceOnUse" x={-3000} y={-3000} width={9000} height={9000}><rect x={-3000} y={-3000} width={9000} height={9000} fill={`url(#${id}gx)`} /></mask>
          </>
        )}
      </defs>
      <g mask={my ? `url(#${id}my)` : undefined}>
        <g mask={mx ? `url(#${id}mx)` : undefined}>
          <circle cx={cx} cy={cy} r={r} fill={fill ? VT : 'none'} stroke={VIO} strokeWidth={8} />
        </g>
      </g>
    </GS>
  );
};

const FADE_Y: [number, number] = [20, 13]; // View B
const FADE_X: [number, number] = [46, 38];

/** The line ℓ, the nine and the four (View B), plus the giant's faded arc if `giant` is a frame. */
const BaseB: React.FC<{ id: string; giant?: number; giantEnd?: number; hiN?: [number, number]; hiF?: [number, number]; ellGlow?: [number, number]; label?: boolean; o?: number }> = ({ id, giant, giantEnd, hiN, hiF, ellGlow, label = true, o = 1 }) => (
  <>
    <Ell x1={-9} x2={48} glow={ellGlow} label={false} />
    {label && <Tx at={[46.5, 0]} dy={-22} size={56} color={C.ink} start={0}>ℓ</Tx>}
    <Ci c={N} stroke={DK} fill={DKF} hi={hiN} o={o} />
    <Ci c={F} stroke={DK} fill={DKF} hi={hiF} o={o} />
    {giant !== undefined && <GiantArc id={id} c={G} fadeY={FADE_Y} fadeX={FADE_X} start={giant} end={giantEnd} />}
  </>
);
const PANEL: [number, number, number, number] = [0, 0, 960, 880];

// ---------- question card, choices ----------
const CHOICES = [T`\dfrac{36}{25}`, T`6`, T`\dfrac{36}{5}`, T`18`, T`36`];
const LET = ['A', 'B', 'C', 'D', 'E'];
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[] }> = ({ x, y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const hl = (i: number): React.CSSProperties => ({ background: `linear-gradient(transparent 62%, rgba(123, 97, 255, ${0.28 * ease(f, m[i] ?? INF, 14)}) 62%)` });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.34 }}>
      <span style={hl(0)}>Two circles with radii 4 and 9 are externally tangent to each other,</span> <span style={hl(1)}>and both are tangent to the same line ℓ and lie on the same side of it.</span>{' '}
      <span style={hl(2)}>A third circle, with radius greater than 9, lies on that same side of ℓ, is tangent to ℓ, and is externally tangent to both given circles.</span>{' '}
      <span style={hl(3)}>What is the radius of the third circle?</span>
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; starts?: number[] }> = ({ x, y, size, starts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, starts ? starts[i] : 0, 8), background: C.card, borderRadius: 18, padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ fontSize: size, fontWeight: 900, color: VIO }}>{LET[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; start?: number }> = ({ x, y, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      Two circles with radii 36 and 100 touch each other, and both rest on a line. A giant circle, bigger than both, rests on the same line and touches both circles from outside. What is its radius?
    </div>
  );
};
/** Bar of a given width (px) with a KaTeX label inside. */
const Bar: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color: string; tex: string }> = ({ x, y, w, start, end = INF, color, tex }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: Math.max(8, w * ease(f, start, 18)), height: 72, borderRadius: 16, background: color, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ opacity: ease(f, start + 12, 8), whiteSpace: 'nowrap' }}><Tex tex={tex} size={52} color="#fff" /></div>
    </div>
  );
};
const Boxed: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; tex: string; size?: number }> = ({ x, y, start, end = INF, color = GRN, tex, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `6px solid ${color}`, borderRadius: 20, background: '#fff', padding: '4px 24px', whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.9 + 0.1 * ease(f, start, 10)})`, transformOrigin: '0 50%', boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};
const eq = 52;
const RX = 1000; // x of the right panel

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Plane id="intro" v={VI}>
        <Ell x1={-14} x2={58} />
        <Ci c={N} stroke={DK} fill={DKF} />
        <Ci c={F} stroke={DK} fill={DKF} />
        <Tx at={[0, 8.2]} size={64} color={DK} start={0}>9</Tx>
        <Tx at={[12, 3.2]} size={64} color={DK} start={0}>4</Tx>
        <Ci c={TI} stroke={RED} fill="rgba(239,67,67,0.25)" w={6} start={L(0, 0.3)} pulse={L(1, 0.05)} />
        <GiantArc id="gi" c={G} fadeY={[20, 13]} fadeX={[62, 52]} start={L(0, 0.8)} />
        <Tx at={[40, 9]} size={72} color={VIO} start={L(1, 0.45)}>r = ?</Tx>
      </Plane>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pts: [number, number][] = [[0, 0], [12, 0]];
  return (
    <>
      <Plane id="q" v={VB} clip={PANEL}>
        <BaseB id="qg" giant={L(3, 0.1)} ellGlow={[L(2, 0.05), L(3, 0)]} hiN={[L(1, 0.2), L(2, 0)]} hiF={[L(1, 0.2), L(2, 0)]} />
        <Dot at={K} color={RED} r={11} start={L(1, 0.55)} end={L(2, 0)} pulse />
        {pts.map((p, i) => <Dot key={i} at={p} color={C.ink} r={11} start={L(2, 0.25 + i * 0.2)} pulse />)}
        <Dot at={[36, 0]} color={VIO} r={11} start={L(3, 0.35)} pulse />
        <Dot at={[7.2, 14.4]} color={VIO} r={9} start={L(3, 0.55)} pulse />
        <Dot at={[14.4, 7.2]} color={VIO} r={9} start={L(3, 0.7)} pulse />
        <Tx at={[0, 8.2]} size={64} color={DK} start={0}>9</Tx>
        <Tx at={[12, 3.2]} size={64} color={DK} start={0}>4</Tx>
        <Tx at={[40, 8]} size={64} color={VIO} start={L(4, 0.2)}>r = ?</Tx>
      </Plane>
      <Chip x={620} y={250} center soft color={VIO} size={46} start={L(3, 0.1)}>radius &gt; 9</Chip>
      <QCard x={RX} y={90} w={880} sz={34} m={[L(1, 0.25), L(2, 0.05), L(3, 0.1), L(4, 0)]} />
      <ChoiceRow x={RX} y={500} size={46} starts={[0, 1, 2, 3, 4].map((i) => L(5, 0.04 + i * 0.17))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const v = VB;
  const [kx, ky] = PX(v, K[0], K[1]);
  const p = ease(f, L(0, 0.15), 18);
  return (
    <>
      <Plane id="as" v={VB} clip={PANEL}>
        <BaseB id="ag" giant={0} />
        <Dot at={K} color={RED} r={11} start={L(0, 0.15)} pulse />
        <Tx at={[42, 7]} size={60} color={VIO} start={L(1, 0.2)}>giant</Tx>
        <Tx at={[42, 3.5]} size={60} color={VIO} start={L(1, 0.5)}>r</Tx>
      </Plane>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={kx} cy={ky} r={70 * p + 10} fill="none" stroke={RED} strokeWidth={8} opacity={p * (1 - ease(f, L(1, 0), 16))} />
      </svg>
      <Chip x={RX} y={170} soft color={RED} size={50} start={L(0, 0.2)}>one shared point</Chip>
      <Chip x={RX} y={300} soft color={VIO} size={50} start={L(1, 0.3)}>the giant: radius r</Chip>
      <Eq x={RX} y={440} start={L(1, 0.5)} tex={T`r > 9`} size={64} color={VIO} />
    </>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={126} w={1200} sz={38} />
    <ChoiceRow x={60} y={450} size={44} />
    <Plane id="p1" v={VP} clip={[0, 560, 1000, 290]}>
      <Ell x1={-12} x2={62} label={false} />
      <Ci c={N} stroke={DK} fill={DKF} />
      <Ci c={F} stroke={DK} fill={DKF} />
      <GiantArc id="p1g" c={G} fadeY={[26, 14]} fadeX={[60, 48]} />
    </Plane>
    <Countdown scene={scene} seconds={5} x={1620} y={420} tick={TICK} />
  </>
);

// ---------- solution 1: the nine and the four ----------
const SolGap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const slide = ease(f, L(4, 0.2), 28);
  return (
    <>
      <Plane id="sg" v={VZ} clip={PANEL}>
        <Ell x1={-8} x2={19} label={false} />
        <Ci c={N} stroke={DK} fill={DKF} />
        <Ci c={F} stroke={DK} fill={DKF} />
        <Dot at={[0, 0]} color={C.ink} r={12} start={L(0, 0.45)} pulse />
        <Dot at={[12, 0]} color={C.ink} r={12} start={L(0, 0.6)} pulse />
        <DArrow x1={0} x2={12} row={64} color={GRN} start={L(0, 0.75)} end={L(4, 0.55)} label="?" size={64} />
        <Poly pts={[[0, 9], [0, 4], [12, 4]]} fill="rgba(245, 159, 10, 0.2)" start={L(3, 0.05)} />
        <Ln a={[0, 9]} b={[12, 4]} color={AMB} w={9} start={L(1, 0.35)} />
        <Tx at={[7.2, 6.8]} dy={-24} size={52} color={AMB} start={L(1, 0.6)}>13</Tx>
        <Ln a={[0, 9]} b={[0, 0]} color={DK} w={5} dash start={L(2, 0.15)} />
        <Ln a={[12, 4]} b={[12, 0]} color={DK} w={5} dash start={L(2, 0.3)} />
        <Tx at={[0, 4.2]} dx={-20} anchor="end" size={56} color={DK} start={L(2, 0.25)} end={L(2, 0.55)}>9</Tx>
        <Tx at={[0, 1.6]} dx={-20} anchor="end" size={56} color={DK} start={L(2, 0.55)}>4</Tx>
        <Tx at={[12, 2]} dx={22} anchor="start" size={56} color={DK} start={L(2, 0.5)}>4</Tx>
        <Ln a={[0, 9]} b={[0, 4]} color={AMB} w={10} start={L(2, 0.55)} />
        <Tx at={[0, 6.5]} dx={-20} anchor="end" size={52} color={AMB} start={L(2, 0.75)}>9 − 4 = 5</Tx>
        <RA at={[0, 4]} dx={1} dy={-1} start={L(3, 0.3)} />
        <Ln a={[0, 4]} b={[12, 4]} color={AMB} w={8} start={L(3, 0.45)} dy={slide * 4 * VZ.s} />
        <Tx at={[6, 4]} dy={-16} size={64} color={AMB} start={L(3, 0.6)} end={L(4, 0.2)}>?</Tx>
        <DArrow x1={0} x2={12} row={64} color={GRN} start={L(4, 0.55)} label="12" size={56} />
      </Plane>
      <Eq x={RX} y={100} start={L(1, 0.6)} tex={T`9 + 4 = 13`} size={eq} />
      <Eq x={RX} y={200} start={L(2, 0.75)} tex={T`9 - 4 = 5`} size={eq} />
      <EqSplit x={RX} y={320} size={eq} parts={[[T`13^2 - 5^2`, L(4, 0.05)], [T`= 169 - 25`, L(4, 0.3)], [T`= 144`, L(4, 0.5)]]} />
      <Eq x={RX} y={440} start={L(4, 0.75)} tex={T`\text{walk} = \sqrt{144} = 12`} size={eq} color={GRN} />
    </>
  );
};

// ---------- solution 1: the walk to the giant ----------
const Sketch: React.FC<{ v: View; id: string; a: number; rr: number; gx: number; start: number; end?: number; sz: number }> = ({ v, id, a, rr, gx, start, end = INF, sz }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  const bx = gx + 180 / v.s; // full-height bar for r, right of the "r − a" label
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Plane id={id} v={v} clip={[0, 150, 960, 700]}>
        <Ell x1={-a - 1} x2={gx + rr + 3} label={false} />
        <Ci c={[0, a, a]} stroke={DK} fill={DKF} />
        <Ci c={[gx, rr, rr]} stroke={VIO} fill={VT} />
        <Ln a={[0, a]} b={[gx, rr]} color={AMB} w={8} start={start + 8} />
        <Ln a={[0, a]} b={[gx, a]} color={GRN} w={8} start={start + 20} />
        <Ln a={[gx, a]} b={[gx, rr]} color={AMB} w={8} dash start={start + 14} />
        <Ln a={[gx, a]} b={[gx, 0]} color={DK} w={5} dash start={start + 14} />
        <RA at={[gx, a]} dx={-1} dy={1} start={start + 26} />
        <Tx at={[0, a / 2]} dx={-18} anchor="end" size={56} color={DK} start={start + 6}>{String(a)}</Tx>
        <Tx at={[gx, a / 2]} dx={20} anchor="start" size={56} color={DK} start={start + 10}>{String(a)}</Tx>
        <Ln a={[gx, rr]} b={[bx, rr]} color={VIO} w={4} dash start={start + 14} />
        <Ln a={[bx, 0]} b={[bx, rr]} color={VIO} w={6} start={start + 14} />
        <Tx at={[bx, rr / 2]} dx={18} anchor="start" size={56} color={VIO} start={start + 18}>r</Tx>
        <Tx at={[gx / 2, (a + rr) / 2]} dx={-26} dy={-26} anchor="end" size={52} color={AMB} start={start + 12}>r + {a}</Tx>
        <Tx at={[gx, (a + rr) / 2]} dx={20} anchor="start" size={52} color={AMB} start={start + 18}>r − {a}</Tx>
        <Tx at={[gx / 2, a]} dy={64} size={52} color={GRN} start={start + 24}>walk</Tx>
      </Plane>
    </div>
  );
};
const SolWalks: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Sketch v={VS1} id="s1" a={4} rr={14} gx={14.97} start={L(0, 0.02)} end={L(4, 0)} sz={20} />
      <Sketch v={VS2} id="s2" a={9} rr={20} gx={26.83} start={L(4, 0.02)} sz={13} />
      <Chip x={40} y={130} soft color={C.muted} size={40} start={L(0, 0.05)}>sketch, not to scale</Chip>
      <Eq x={RX} y={130} start={L(1, 0.4)} tex={T`\text{walk}^2 = (r+4)^2 - (r-4)^2`} size={48} />
      <Seq x={RX} y={215} size={48} items={[[T`= (r^2 + 8r + 16) - (r^2 - 8r + 16)`, L(2, 0.05)], [T`= (\cancel{r^2} + 8r + \cancel{16}) - (\cancel{r^2} - 8r + \cancel{16})`, L(2, 0.35)]]} />
      <Eq x={RX} y={300} start={L(2, 0.7)} tex={T`= 8r + 8r = 16r`} size={48} />
      <Boxed x={RX} y={385} start={L(3, 0.3)} tex={T`\text{walk} = \sqrt{16r} = 4\sqrt{r}`} size={50} />
      <Chip x={RX} y={480} soft color={AMB} size={40} start={L(3, 0.6)}>four ↔ giant</Chip>
      <EqSplit x={RX} y={560} size={48} parts={[[T`(r+9)^2 - (r-9)^2`, L(4, 0.15)], [T`= 18r + 18r`, L(4, 0.3)]]} />
      <Eq x={RX} y={640} start={L(4, 0.4)} tex={T`= 36r`} size={48} />
      <Boxed x={RX} y={715} start={L(4, 0.65)} tex={T`\text{walk} = 6\sqrt{r}`} size={50} />
      <Chip x={1450} y={725} soft color={AMB} size={40} start={L(4, 0.8)}>nine ↔ giant</Chip>
    </>
  );
};

// ---------- solution 1: where does the giant sit? ----------
const SolSide: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Plane id="ss" v={VB} clip={PANEL}>
        <BaseB id="sg2" giant={L(3, 0.1)} />
        <Dot at={[0, 0]} color={C.ink} r={11} start={0} />
        <Dot at={[12, 0]} color={C.ink} r={11} start={0} />
        <Dot at={[-6.5, 0]} color={RED} r={11} start={L(0, 0.55)} end={L(1, 0)} />
        <Tx at={[-8, 0]} dy={64} anchor="start" size={44} color={RED} start={L(0, 0.65)} end={L(1, 0)}>nearer the nine ✗</Tx>
        <Dot at={[6, 0]} color={AMB} r={13} start={L(1, 0.3)} end={L(3, 0)} pulse />
        <Tx at={[6, 0]} dy={-34} size={64} color={AMB} start={L(1, 0.35)} end={L(3, 0)}>?</Tx>
        <DArrow x1={0} x2={12} row={40} color={GRN} start={L(1, 0.15)} end={L(3, 0)} label="12" size={44} />
        <Dot at={[36, 0]} color={VIO} r={11} start={L(3, 0.35)} pulse />
      </Plane>
      <Win to={L(1, 0)}>
        <Bar x={RX} y={110} w={600} start={L(0, 0.2)} color={GRN} tex={T`6\sqrt{r}`} />
        <Bar x={RX} y={210} w={400} start={L(0, 0.4)} color={AMB} tex={T`4\sqrt{r}`} />
        <Chip x={RX} y={320} soft color={VIO} size={46} start={L(0, 0.7)}>farther from the nine</Chip>
      </Win>
      <Win from={L(1, 0)} to={L(2, 0)}>
        <Eq x={RX} y={110} start={L(1, 0.4)} tex={T`4\sqrt{r} + 6\sqrt{r} = 12\;?`} size={60} />
      </Win>
      <Win from={L(2, 0)} to={L(3, 0)}>
        <Eq x={RX} y={110} start={L(2, 0.1)} tex={T`r > 9 \to \sqrt{r} > 3 \to 4\sqrt{r} > 12`} size={50} />
        <Bar x={RX} y={250} w={360} start={L(2, 0.5)} color={GRN} tex={T`12`} />
        <Bar x={RX} y={350} w={480} start={L(2, 0.6)} color={AMB} tex={T`4\sqrt{r}`} />
        <Chip x={RX + 500} y={362} soft color={RED} size={46} start={L(2, 0.8)}>too long!</Chip>
        <Strike x={RX + 360} y={382} w={120} start={L(2, 0.75)} />
      </Win>
      <Win from={L(3, 0)}>
        <div style={{ position: 'absolute', left: RX, top: 200, display: 'flex', gap: 24, alignItems: 'center' }}>
          {[['9', DK, 0.25], ['4', DK, 0.4], ['giant', VIO, 0.55]].map(([t, col, p], i) => (
            <React.Fragment key={i}>
              {i > 0 && <span style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>–</span>}
              <PillStrip text={t as string} color={col as string} start={L(3, p as number)} />
            </React.Fragment>
          ))}
        </div>
      </Win>
    </>
  );
};
const PillStrip: React.FC<{ text: string; color: string; start: number }> = ({ text, color, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ background: '#fff', border: `6px solid ${color}`, color, borderRadius: 999, padding: '6px 34px', fontSize: 64, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) }}>{text}</div>
  );
};

// ---------- solution 1: solve ----------
const SolSolve: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const e3 = L(3, 0.97);
  const swap = L(3, 0.9);
  return (
    <>
      <Win to={swap}>
        <Plane id="so" v={VB} clip={PANEL}>
          <BaseB id="sog" giant={0} />
          <Dot at={[0, 0]} color={C.ink} r={11} start={0} />
          <Dot at={[12, 0]} color={C.ink} r={11} start={0} />
          <Dot at={[36, 0]} color={VIO} r={11} start={0} />
          <DArrow x1={0} x2={36} row={96} color={GRN} start={L(0, 0.3)} label="6√r" size={46} />
          <DArrow x1={0} x2={12} row={36} color={GRN} start={L(0, 0.6)} label="12" size={44} />
          <DArrow x1={12} x2={36} row={36} color={AMB} start={L(0, 0.8)} label="4√r" size={44} />
        </Plane>
      </Win>
      <Win from={swap}>
        <Plane id="sow" v={VW}>
          <Ell x1={-3} x2={85} label={false} />
          <Ci c={G} stroke={VIO} fill={VT} />
          <Ci c={N} stroke={DK} fill={DKF} />
          <Ci c={F} stroke={DK} fill={DKF} />
          <Dot at={[0, 0]} color={C.ink} r={10} start={0} />
          <Dot at={[12, 0]} color={C.ink} r={10} start={0} />
          <Dot at={[36, 0]} color={VIO} r={10} start={0} />
          <Poly pts={[[12, 4], [36, 4], [36, 36]]} fill="rgba(245, 159, 10, 0.2)" start={L(4, 0.05)} />
          <Ln a={[12, 4]} b={[36, 36]} color={AMB} w={8} start={L(4, 0.1)} />
          <Ln a={[36, 4]} b={[36, 36]} color={AMB} w={8} dash start={L(4, 0.3)} />
          <Ln a={[12, 4]} b={[36, 4]} color={GRN} w={8} start={L(5, 0.05)} />
          <RA at={[36, 4]} dx={-1} dy={-1} start={L(4, 0.5)} />
          <Tx at={[24, 20]} dx={-20} anchor="end" size={52} color={AMB} start={L(4, 0.2)}>40</Tx>
          <Tx at={[36, 20]} dx={20} anchor="start" size={52} color={AMB} start={L(4, 0.6)}>32</Tx>
          <Tx at={[24, 4]} dy={-18} size={52} color={GRN} start={L(5, 0.2)}>24</Tx>
        </Plane>
      </Win>
      <Win to={L(4, 0)}>
        <Eq x={RX} y={90} start={L(1, 0.3)} tex={T`6\sqrt{r} = 12 + 4\sqrt{r}`} size={60} />
        <Eq x={RX} y={200} start={L(2, 0.35)} tex={T`2\sqrt{r} = 12`} size={60} />
        <Eq x={RX} y={300} start={L(2, 0.7)} tex={T`\sqrt{r} = 6`} size={60} />
        <Chip x={1330} y={310} soft color={AMB} size={44} start={L(3, 0.1)} end={L(3, 0.55)}>not r yet!</Chip>
        <EqSplit x={RX} y={400} size={60} parts={[[T`r = 6^2`, L(3, 0.4)], [T`= 36`, L(3, 0.82)]]} color={C.ink} lastColor={OK} />
      </Win>
      <Win from={L(4, 0)}>
        <Eq x={RX} y={100} start={L(4, 0.1)} tex={T`36 + 4 = 40`} size={eq} />
        <Eq x={RX} y={200} start={L(4, 0.55)} tex={T`36 - 4 = 32`} size={eq} />
        <Eq x={RX} y={310} start={L(5, 0.25)} tex={T`4 \times 6 = 24`} size={eq} />
        <Eq x={RX} y={430} start={L(5, 0.55)} tex={T`24,\ 32,\ 40 = 8 \times (3,\ 4,\ 5)\ \checkmark`} size={eq} />
      </Win>
      <Answer x={1700} y={690} value="E" start={e3} chime={CHIME} />
      <Confetti x={1700} y={690} start={e3} seed={11} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Plane id="s2" v={VW}>
        <Ell x1={-3} x2={85} label={false} />
        <Ci c={G} stroke={VIO} fill={VT} />
        <Ci c={N} stroke={DK} fill={DKF} />
        <Ci c={F} stroke={GRN} fill={GF} hi={[L(0, 0.15), L(1, 0)]} pulse={L(0, 0.2)} w={7} />
        <Dot at={[0, 0]} color={C.ink} r={10} start={0} />
        <Dot at={[12, 0]} color={C.ink} r={10} start={0} />
        <Dot at={[36, 0]} color={VIO} r={10} start={0} />
        <DArrow x1={0} x2={12} row={24} color={GRN} start={L(1, 0.55)} />
        <DArrow x1={12} x2={36} row={24} color={AMB} start={L(1, 0.7)} />
        <DArrow x1={0} x2={36} row={66} color={VIO} start={L(1, 0.85)} />
        <Ln a={[12, 0]} b={[12, -9]} color={C.muted} dash w={4} start={L(3, 0.6)} />
      </Plane>
      <Chip x={500} y={130} soft color={GRN} size={44} start={L(0, 0.3)} end={L(1, 0)}>the four is in the gap</Chip>
      <Win to={L(3, 0)}>
        <Boxed x={RX} y={90} start={L(1, 0.05)} color={VIO} tex={T`\text{walk} = 2\cdot\sqrt{a}\cdot\sqrt{b}`} size={52} />
      </Win>
      <Win from={L(1, 0)} to={L(2, 0)}>
        <Eq x={RX} y={200} start={L(1, 0.5)} tex={T`\color{#0cc281}{\text{nine–four: } 2\cdot 3\cdot 2}`} size={48} />
        <Eq x={RX} y={285} start={L(1, 0.65)} tex={T`\color{#f59f0a}{\text{four–giant: } 2\cdot 2\cdot\sqrt{r}}`} size={48} />
        <Eq x={RX} y={370} start={L(1, 0.8)} tex={T`\color{#7b61ff}{\text{nine–giant: } 2\cdot 3\cdot\sqrt{r}}`} size={48} />
        <Eq x={RX} y={470} start={L(1, 0.9)} tex={T`\sqrt{9} = 3,\ \sqrt{4} = 2`} size={48} color={C.muted} />
      </Win>
      <Win from={L(2, 0)} to={L(3, 0)}>
        <Eq x={RX} y={210} start={L(2, 0.3)} tex={T`(a+b)^2 - (a-b)^2 = 4ab`} size={50} />
        <Eq x={RX} y={310} start={L(2, 0.65)} tex={T`\text{walk} = \sqrt{4ab} = 2\sqrt{a}\sqrt{b}`} size={50} />
      </Win>
      <Win from={L(3, 0)} to={L(7, 0)}>
        <Seq x={RX} y={90} size={48} items={[[T`\color{#7b61ff}{2\cdot 3\cdot\sqrt{r}}`, L(3, 0.3)], [T`\color{#7b61ff}{2\cdot 3\cdot\sqrt{r}} = \color{#0cc281}{2\cdot 3\cdot 2} + \color{#f59f0a}{2\cdot 2\cdot\sqrt{r}}`, L(4, 0.3)]]} />
        <Seq x={RX} y={168} size={48} color={VIO} items={[
          [T`\dfrac{2\cdot 3\cdot\sqrt{r}}{2\cdot 2\cdot 3\cdot\sqrt{r}}`, L(5, 0.1)],
          [T`\dfrac{\cancel{2}\cdot\cancel{3}\cdot\cancel{\sqrt{r}}}{\cancel{2}\cdot 2\cdot\cancel{3}\cdot\cancel{\sqrt{r}}} = \dfrac{1}{2}`, L(5, 0.5)],
        ]} />
        <Seq x={RX} y={328} size={48} color={GRN} items={[
          [T`\dfrac{2\cdot 3\cdot 2}{2\cdot 2\cdot 3\cdot\sqrt{r}}`, L(5, 0.2)],
          [T`\dfrac{\cancel{2}\cdot\cancel{3}\cdot\cancel{2}}{\cancel{2}\cdot\cancel{2}\cdot\cancel{3}\cdot\sqrt{r}} = \dfrac{1}{\sqrt{r}}`, L(5, 0.65)],
        ]} />
        <Seq x={RX} y={482} size={48} color={AMB} items={[
          [T`\dfrac{2\cdot 2\cdot\sqrt{r}}{2\cdot 2\cdot 3\cdot\sqrt{r}}`, L(5, 0.3)],
          [T`\dfrac{\cancel{2}\cdot\cancel{2}\cdot\cancel{\sqrt{r}}}{\cancel{2}\cdot\cancel{2}\cdot 3\cdot\cancel{\sqrt{r}}} = \dfrac{1}{3}`, L(5, 0.8)],
        ]} />
        <Eq x={RX} y={650} start={L(6, 0.3)} tex={T`\dfrac{1}{2} = \dfrac{1}{\sqrt{r}} + \dfrac{1}{3}`} size={56} />
        <Chip x={1500} y={680} color={VIO} size={48} start={L(6, 0.5)}>flip rule</Chip>
      </Win>
      <Win from={L(7, 0)} to={L(8, 0)}>
        <Eq x={RX} y={110} start={L(7, 0)} tex={T`\dfrac{1}{2} = \dfrac{1}{\sqrt{r}} + \dfrac{1}{3}`} size={56} />
        <Eq x={RX} y={280} start={L(7, 0.1)} tex={T`\dfrac{1}{\sqrt{r}} = \dfrac{1}{2} - \dfrac{1}{3} = \dfrac{1}{6}`} size={56} />
        <Eq x={RX} y={460} start={L(7, 0.5)} tex={T`\sqrt{r} = 6,\quad r = 36`} size={60} color={OK} />
      </Win>
      <Win from={L(8, 0)}>
        <Boxed x={RX} y={260} start={L(8, 0.2)} color={VIO} tex={T`3 \text{ circles} + 1 \text{ line,}`} size={52} />
        <Boxed x={RX} y={370} start={L(8, 0.3)} color={VIO} tex={T`\text{all touching} \to \text{flip rule}`} size={52} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const zoom = ease(f, L(1, 0), 20) * (1 - ease(f, L(2, 0), 20));
  const row = (letter: string, tex: string, y: number, start: number, strike: number) => (
    <div key={letter} style={{ position: 'absolute', left: RX, top: y, display: 'flex', alignItems: 'center', gap: 20 }}>
      <Eq x={0} y={0} start={start} tex={T`\text{${letter}}\quad ${tex}`} size={56} color={C.ink} />
      <Strike x={-10} y={36} w={strike} start={start + 14} />
    </div>
  );
  return (
    <>
      <Plane id="tr" v={mixV(VB, VTA, zoom)} clip={PANEL}>
        <BaseB id="trg" giant={0} />
        <Dot at={[0, 0]} color={C.ink} r={11} start={0} />
        <Dot at={[12, 0]} color={C.ink} r={11} start={0} />
        <Ci c={TI} stroke={RED} fill="rgba(239,67,67,0.25)" w={6} start={L(1, 0.2)} end={L(2, 0)} />
        <Dot at={[7.2, 0]} color={RED} r={11} start={L(1, 0.3)} end={L(2, 0)} />
        <DArrow x1={0} x2={7.2} row={36} color={GRN} start={L(1, 0.45)} end={L(2, 0)} label="6√r" size={48} labelDy={43} />
        <DArrow x1={7.2} x2={12} row={36} color={AMB} start={L(1, 0.6)} end={L(2, 0)} label="4√r" size={48} labelDy={43} />
        <DArrow x1={0} x2={12} row={132} color={DK} start={L(1, 0.75)} end={L(2, 0)} label="12" size={48} />
      </Plane>
      <Win to={L(1, 0)}>
        <Chip x={RX} y={90} color={VIO} size={46} start={L(0, 0.15)}>radius &gt; 9</Chip>
        {row('A', T`36/25 = 1.44`, 200, L(0, 0.45), 520)}
        {row('B', T`6`, 300, L(0, 0.6), 160)}
        {row('C', T`36/5 = 7.2`, 400, L(0, 0.75), 450)}
      </Win>
      <Win from={L(1, 0)} to={L(2, 0)}>
        <Chip x={RX} y={90} soft color={RED} size={46} start={L(1, 0.1)}>A: the tiny circle</Chip>
        <Eq x={RX} y={210} start={L(1, 0.7)} tex={T`6\sqrt{r} + 4\sqrt{r} = 12`} size={52} />
        <Eq x={RX} y={310} start={L(1, 0.8)} tex={T`10\sqrt{r} = 12,\ \ \sqrt{r} = 6/5`} size={52} />
        <Eq x={RX} y={410} start={L(1, 0.9)} tex={T`r = \dfrac{36}{25}`} size={52} color={RED} />
      </Win>
      <Win from={L(2, 0)} to={L(3, 0)}>
        <Chip x={RX} y={90} soft color={RED} size={46} start={L(2, 0.1)}>B: stopped too early</Chip>
        <Eq x={RX} y={210} start={L(2, 0.5)} tex={T`\sqrt{r} = 6`} size={60} color={RED} />
        <Eq x={RX} y={320} start={L(2, 0.8)} tex={T`r = 6^2`} size={60} />
      </Win>
      <Win from={L(3, 0)} to={L(5, 0)}>
        <Chip x={RX} y={90} soft color={RED} size={46} start={L(3, 0.1)}>C: flipped the radii</Chip>
        <Eq x={RX} y={200} start={L(3, 0.5)} tex={T`\dfrac{1}{4} - \dfrac{1}{9} = \dfrac{5}{36}`} size={52} />
        <Eq x={1420} y={200} start={L(3, 0.8)} tex={T`\to\ \dfrac{36}{5}`} size={52} color={RED} />
        <Chip x={RX} y={440} soft color={OK} size={46} start={L(4, 0.1)}>the roots instead</Chip>
        <Eq x={RX} y={550} start={L(4, 0.4)} tex={T`\dfrac{1}{\sqrt{4}} - \dfrac{1}{\sqrt{9}} = \dfrac{1}{2} - \dfrac{1}{3}`} size={52} color={OK} />
      </Win>
      <Win from={L(5, 0)} to={L(6, 0)}>
        <Chip x={RX} y={90} soft color={RED} size={46} start={L(5, 0.1)}>D: half of 4 × 9</Chip>
        <Eq x={RX} y={200} start={L(5, 0.2)} tex={T`4 \times 9 \div 2 = 18`} size={52} />
        <Eq x={RX} y={300} start={L(5, 0.4)} tex={T`6\sqrt{18} - 4\sqrt{18} = 2\sqrt{18} = \sqrt{72}`} size={50} />
        <Eq x={RX} y={400} start={L(5, 0.65)} tex={T`\sqrt{72} < \sqrt{81} = 9`} size={52} />
        <Chip x={RX} y={510} soft color={RED} size={46} start={L(5, 0.85)}>needs 12 ✗</Chip>
      </Win>
      <Win from={L(6, 0)}>
        <Eq x={RX} y={200} start={L(6, 0.1)} tex={T`4 \times 9 = 36`} size={64} />
        <Chip x={1500} y={215} soft color={VIO} size={48} start={L(6, 0.35)}>luck?</Chip>
      </Win>
    </>
  );
};

// ---------- the variant ----------
const VarFig: React.FC<{ id: string; open?: number }> = ({ id, open = 0 }) => (
  <>
    <Ell x1={-110} x2={500} label={false} />
    <Ci c={H} stroke={DK} fill={DKF} />
    <Ci c={T36} stroke={DK} fill={DKF} />
    <GiantArc id={id} c={GV} fadeY={[138, 105]} fadeX={[480, 400]} open={open} fill={open > 0.5} />
  </>
);
const VarQ: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Plane id="vq" v={VV} clip={PANEL}>
        <VarFig id="vqg" />
        <Tx at={[0, 100]} size={64} color={DK} start={L(0, 0.5)}>100</Tx>
        <Tx at={[120, 36]} size={48} color={DK} start={L(0, 0.6)}>36</Tx>
        <Tx at={[320, 130]} size={64} color={VIO} start={L(1, 0.3)}>r = ?</Tx>
      </Plane>
      <VCard x={RX} y={120} w={880} sz={38} start={L(0, 0.1)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={126} w={1200} sz={40} />
    <Plane id="p2" v={{ s: 0.95, ox: 200, oy: 840 }} clip={[0, 520, 1000, 330]}>
      <VarFig id="p2g" />
    </Plane>
    <Countdown scene={scene} seconds={5} x={1620} y={420} tick={TICK} />
  </>
);
const VarA: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const e3 = L(3, 0.95);
  const open = ease(f, e3 - 10, 24);
  return (
    <>
      <Plane id="va" v={VV} clip={PANEL}>
        <VarFig id="vag" open={open} />
        <Dot at={[0, 0]} color={C.ink} r={11} start={0} />
        <Dot at={[120, 0]} color={C.ink} r={11} start={0} />
        <Dot at={[300, 0]} color={VIO} r={11} start={0} />
        <DArrow x1={0} x2={120} row={36} color={GRN} start={L(0, 0.7)} label="120" size={44} />
        <DArrow x1={120} x2={300} row={36} color={AMB} start={L(1, 0.5)} label="12√r" size={44} />
        <DArrow x1={0} x2={300} row={96} color={VIO} start={L(1, 0.2)} label="20√r" size={44} />
      </Plane>
      <Eq x={RX} y={90} start={L(0, 0.3)} tex={T`\sqrt{36} = 6,\ \sqrt{100} = 10`} size={eq} />
      <Eq x={RX} y={180} start={L(0, 0.75)} tex={T`2\cdot 6\cdot 10 = 120`} size={eq} />
      <Eq x={RX} y={270} start={L(1, 0.2)} tex={T`2\cdot 10\cdot\sqrt{r} = 20\sqrt{r}`} size={eq} />
      <Eq x={RX} y={355} start={L(1, 0.5)} tex={T`2\cdot 6\cdot\sqrt{r} = 12\sqrt{r}`} size={eq} />
      <Eq x={RX} y={445} start={L(1, 0.8)} tex={T`20\sqrt{r} - 12\sqrt{r} = 120`} size={eq} />
      <Eq x={RX} y={535} start={L(2, 0.15)} tex={T`8\sqrt{r} = 120,\ \ \sqrt{r} = 15`} size={eq} />
      <EqSplit x={RX} y={625} size={60} parts={[[T`r = 15^2`, L(3, 0.2)], [T`= 225`, L(3, 0.5)]]} lastColor={OK} />
      <Chip x={RX} y={728} soft color={RED} size={48} start={L(3, 0.8)}>36 × 100 = 3600 ✗</Chip>
      <Chime start={e3} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Plane id="rc" v={VW}>
        <Ell x1={-3} x2={85} label={false} />
        <Ci c={G} stroke={VIO} fill={VT} />
        <Ci c={N} stroke={DK} fill={DKF} />
        <Ci c={F} stroke={DK} fill={DKF} />
        <Dot at={[0, 0]} color={C.ink} r={10} start={0} pulse />
        <Dot at={[12, 0]} color={C.ink} r={10} start={0} />
        <Dot at={[36, 0]} color={VIO} r={10} start={0} />
        <DArrow x1={0} x2={12} row={24} color={GRN} start={L(1, 0.15)} label="12" size={40} />
        <DArrow x1={12} x2={36} row={24} color={AMB} start={L(1, 0.3)} label="24" size={40} />
        <DArrow x1={0} x2={36} row={66} color={VIO} start={L(1, 0.5)} label="36" size={40} />
      </Plane>
      <Win to={L(1, 0)}>
        <Boxed x={RX} y={200} start={L(0, 0.15)} color={VIO} tex={T`\text{walk} = 2\sqrt{a}\sqrt{b}`} size={64} />
        <Label x={RX} y={330} center={false} start={L(0, 0.5)} size={44} color={C.muted}>a, b = the two radii</Label>
      </Win>
      <Win from={L(1, 0)} to={L(2, 0)}>
        <div style={{ position: 'absolute', left: RX, top: 160, display: 'flex', gap: 24, alignItems: 'center' }}>
          {[['9', DK, 0.05], ['4', DK, 0.15], ['giant', VIO, 0.25]].map(([t, col, p], i) => (
            <React.Fragment key={i}>
              {i > 0 && <span style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>–</span>}
              <PillStrip text={t as string} color={col as string} start={L(1, p as number)} />
            </React.Fragment>
          ))}
        </div>
        <Eq x={RX} y={310} start={L(1, 0.6)} tex={T`12 + 24 = 36`} size={64} />
        <Label x={RX} y={420} center={false} start={L(1, 0.7)} size={44} color={C.muted}>the walks, not the radii</Label>
      </Win>
      <SignOff start={L(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-gap': SolGap,
  'sol1-walks': SolWalks,
  'sol1-side': SolSide,
  'sol1-solve': SolSolve,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VarQ,
  try2: Pause2,
  'variant-a': VarA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the nine, the four and the giant's arc running off the frame with a "?". No radius, no answer.
export const Thumb: React.FC = () => {
  const s = 17, ox = 170, oy = 400;
  const P = (x: number, y: number): [number, number] => [ox + s * x, oy - s * y];
  const [nx, ny] = P(0, 9), [fx, fy] = P(12, 4), [gx, gy] = P(36, 36);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Two fit.', <span key="u" style={{ color: RED }}>Which?</span>]}>
      <svg width={660} height={430} viewBox="0 0 660 430" style={{ overflow: 'hidden', borderRadius: 24 }}>
        <rect width={660} height={430} fill="#fff" />
        <circle cx={gx} cy={gy} r={36 * s} fill="none" stroke={VIO} strokeWidth={18} />
        <circle cx={nx} cy={ny} r={9 * s} fill={DKF} stroke={DK} strokeWidth={8} />
        <circle cx={fx} cy={fy} r={4 * s} fill={DKF} stroke={DK} strokeWidth={8} />
        <line x1={0} y1={oy} x2={660} y2={oy} stroke={C.ink} strokeWidth={9} />
        <text x={nx} y={ny + 40} fontSize={120} fontWeight={900} textAnchor="middle" fill={DK}>9</text>
        <text x={fx} y={fy + 34} fontSize={100} fontWeight={900} textAnchor="middle" fill={DK}>4</text>
        <text x={560} y={170} fontSize={200} fontWeight={900} textAnchor="middle" fill={VIO} stroke="#fff" strokeWidth={16} paintOrder="stroke">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
