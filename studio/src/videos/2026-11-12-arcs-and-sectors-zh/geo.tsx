import { useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { at, type Scene } from '../../lib/Explainer';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, BLU, GRN, Lbl, VIO } from './parts';

export const CHEESE = '#fde8c4';
export const CUT = '#c9a46a';
export const GREY = '#6b7280';
export const BLUE_FILL = '#cfe0fc';
export const rad = (a: number) => (a * Math.PI) / 180;
/** Pixel point at maths angle a (degrees, counter-clockwise on screen) from pixel centre c. */
export const PT = (c: Pt, R: number, a: number): Pt => [c[0] + R * Math.cos(rad(a)), c[1] - R * Math.sin(rad(a))];
const n = (v: number) => v.toFixed(2);
const pp = (p: Pt) => `${n(p[0])} ${n(p[1])}`;
/** Open arc a0 -> a1 (counter-clockwise when a1 > a0; clockwise when a1 < a0). */
export const arcD = (c: Pt, R: number, a0: number, a1: number) => `M ${pp(PT(c, R, a0))} A ${n(R)} ${n(R)} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 >= a0 ? 0 : 1} ${pp(PT(c, R, a1))}`;
export const sectorD = (c: Pt, R: number, a0: number, a1: number) => `M ${pp(c)} L ${arcD(c, R, a0, a1).slice(2)} Z`;

/** Generic path: fill and/or stroke, optional draw-on progress p, dash, transform. */
export const Sh: React.FC<{ d: string; fill?: string; fo?: number; stroke?: string; w?: number; o?: number; p?: number; dash?: string; tf?: string; cap?: 'round' | 'butt' }> = ({ d, fill, fo = 1, stroke, w = 7, o = 1, p, dash, tf, cap = 'round' }) =>
  o <= 0 || (p !== undefined && p <= 0) ? null : (
    <g opacity={o} transform={tf}>
      {fill && fo > 0 && <path d={d} fill={fill} fillOpacity={fo} />}
      {stroke && <path d={d} fill="none" stroke={stroke} strokeWidth={w} strokeLinecap={cap} strokeLinejoin="round" pathLength={1} strokeDasharray={p !== undefined && p < 1 ? 1 : dash} strokeDashoffset={p !== undefined && p < 1 ? 1 - p : undefined} />}
    </g>
  );

export const Ln: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 7, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

/** A sector with radii and a crust arc. Everything optional, so one component serves the quarter, the slice, the clock sector and the pizza slices. */
export const Slice: React.FC<{
  c: Pt; R: number; a0: number; a1: number;
  fill?: string; fo?: number; // body
  ro?: number; rc?: string; rw?: number; // radii
  ao?: number; ac?: string; aw?: number; ap?: number; // arc
  o?: number; tf?: string; dash?: string;
}> = ({ c, R, a0, a1, fill, fo = 1, ro = 1, rc = VIO, rw = 7, ao = 1, ac = GRN, aw = 8, ap, o = 1, tf, dash }) => {
  const s = PT(c, R, a0);
  const e = PT(c, R, a1);
  return (
    <g opacity={o} transform={tf}>
      {fill && fo > 0 && <path d={sectorD(c, R, a0, a1)} fill={fill} fillOpacity={fo} />}
      {ro > 0 && <path d={`M ${pp(s)} L ${pp(c)} L ${pp(e)}`} fill="none" stroke={rc} strokeWidth={rw} strokeLinecap="round" strokeLinejoin="round" opacity={ro} strokeDasharray={dash} />}
      {ao > 0 && <Sh d={arcD(c, R, a0, a1)} stroke={ac} w={aw} o={ao} p={ap} />}
    </g>
  );
};

/** Angle arc at pixel centre c between maths angles a0 and a1, with a label at its middle. */
export const AngleArc: React.FC<{ c: Pt; R: number; a0: number; a1: number; color?: string; o?: number; w?: number; text?: string; lr?: number; size?: number; p?: number; dash?: string }> = ({ c, R, a0, a1, color = AMB, o = 1, w = 8, text, lr, size = 48, p, dash }) =>
  o <= 0 ? null : (
    <>
      <Sh d={arcD(c, R, a0, a1)} stroke={color} w={w} o={o} p={p} dash={dash} />
      {text && <Lbl p={PT(c, lr ?? R + size * 0.8, (a0 + a1) / 2)} text={text} color={color} o={o} size={size} />}
    </>
  );

/** Frame (relative to the scene) where `phrase` starts being spoken in line i, estimated from its place in the caption. */
export const wd = (scene: Scene, i: number, phrase: string, adj = 0) => {
  const cap = scene.lines[i].caption;
  const k = cap.indexOf(phrase);
  const t = k < 0 ? 0.5 : k / cap.length;
  return at(scene, i, Math.max(0, Math.min(0.97, t * 0.95 + adj)));
};

export const pul = (f: number, a: number, d = 22) => (f < a || f > a + d ? 0 : Math.sin(((f - a) / d) * Math.PI));
export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const cl01 = (v: number) => Math.max(0, Math.min(1, v));
void [clamp, BLU, C];

/** Clock face (maths angles; 12 o'clock = 90, 3 o'clock = 0). S = px per unit, rim radius 7 units. */
export const Clock: React.FC<{ c: Pt; S: number; minA: number; hourA: number; minO?: number; ghostMin?: number; numSize?: number; rimO?: number; hourO?: number }> = ({ c, S, minA, hourA, minO = 1, ghostMin, numSize = 44, rimO = 1, hourO = 1 }) => (
  <g>
    <circle cx={c[0]} cy={c[1]} r={7 * S} fill={C.card} stroke={C.ink} strokeWidth={5} opacity={rimO} />
    {Array.from({ length: 12 }, (_, i) => {
      const num = i + 1;
      const p = PT(c, 6.3 * S, 90 - 30 * num);
      return numSize > 0 ? <Lbl key={num} p={p} text={String(num)} size={numSize} color={C.ink} o={rimO} /> : null;
    })}
    {ghostMin !== undefined && <Ln a={c} b={PT(c, 6 * S, ghostMin)} color={VIO} w={12} o={0.35} />}
    <Ln a={c} b={PT(c, 3.5 * S, hourA)} color={GREY} w={16} o={hourO} />
    <Ln a={c} b={PT(c, 6 * S, minA)} color={VIO} w={12} o={minO} />
    <circle cx={c[0]} cy={c[1]} r={12} fill={C.ink} />
  </g>
);

export const Chip: React.FC<{ x: number; y: number; o?: number; bg: string; fg?: string; size?: number; children: React.ReactNode; s?: number }> = ({ x, y, o = 1, bg, fg = '#fff', size = 44, children, s = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${s})`, transformOrigin: '0 0', background: bg, color: fg, borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );

/** Red cross / green tick stamps as SVG, at pixel p. */
export const Stamp: React.FC<{ p: Pt; ok: boolean; o?: number; s?: number }> = ({ p, ok, o = 1, s = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={Math.min(1, o)}>
      <circle r={30} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M-13 1 L-4 10 L13 -10" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />}
    </g>
  );
void GRN;

/** Pill with maths inside, popping in at `start`. `from` = top-left in px. */
export const TexChip: React.FC<{ x: number; y: number; tex: string; bg: string; start: number; size?: number; out?: number; fg?: string }> = ({ x, y, tex, bg, start, size = 54, out, fg = '#fff' }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = (out === undefined ? 1 : 1 - ease(f, out, 8)) * Math.min(1, s * 2);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, opacity: o, background: bg, borderRadius: 999, padding: '4px 30px 8px', whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.15)', border: bg === '#fff' ? `3px solid ${C.line}` : 'none' }}>
      <Tex tex={tex} size={size} color={fg} />
    </div>
  );
};
