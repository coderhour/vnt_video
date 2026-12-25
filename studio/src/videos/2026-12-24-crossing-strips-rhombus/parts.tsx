import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import React from 'react';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-crossing-strips-rhombus';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GREEN = C.primary;
export const PURP = C.violet;
export const ORANGE = '#f97316';
export const BLUE = '#3c83f6';
export const RED = C.red;
export const OK = C.green;
export const PX = 980;
export const NEVER = 1e9;
export const BLUEFILL = 'rgba(60,131,246,0.28)';
export const AMBERFILL = 'rgba(245,158,11,0.34)';
export const PURPFILL = 'rgba(123,97,255,0.22)';

export type V = [number, number];

export const Seg: React.FC<{ a: V; b: V; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = '#6b7280', w = 6, dash, op = 1 }) => {
  if (p <= 0 || op <= 0) return null;
  const e = lerp(a, b, Math.min(1, p));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};

export const Poly: React.FC<{ pts: V[]; fill?: string; stroke?: string; w?: number; op?: number }> = ({ pts, fill = 'none', stroke, w = 7, op = 1 }) =>
  op <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={stroke ? w : 0} strokeLinejoin="round" opacity={op} />;

export const RightMark: React.FC<{ at: V; to1: V; to2: V; size?: number; op?: number; color?: string }> = ({ at: p, to1, to2, size = 26, op = 1, color = C.ink }) => {
  if (op <= 0) return null;
  const u = (t: V): V => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]) || 1; return [(t[0] - p[0]) / d, (t[1] - p[1]) / d]; };
  const a = u(to1), b = u(to2);
  return <path d={`M ${p[0] + a[0] * size} ${p[1] + a[1] * size} L ${p[0] + (a[0] + b[0]) * size} ${p[1] + (a[1] + b[1]) * size} L ${p[0] + b[0] * size} ${p[1] + b[1] * size}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />;
};

export const Ticks: React.FC<{ a: V; b: V; n?: number; color?: string; op: number }> = ({ a, b, n = 1, color = C.ink, op }) => {
  if (op <= 0) return null;
  const m = lerp(a, b, 0.5);
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: V = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const nr: V = [-u[1], u[0]];
  return (
    <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const c: V = [m[0] + u[0] * (i - (n - 1) / 2) * 14, m[1] + u[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - nr[0] * 14} y1={c[1] - nr[1] * 14} x2={c[0] + nr[0] * 14} y2={c[1] + nr[1] * 14} />;
      })}
    </g>
  );
};

/** Arc round `c` from screen angle a0 to a1 (degrees, y down: +angle = clockwise). */
export const ArcAt: React.FC<{ c: V; r: number; a0: number; a1: number; color: string; w?: number; op?: number; dbl?: boolean }> = ({ c, r, a0, a1, color, w = 8, op = 1, dbl }) => {
  if (op <= 0) return null;
  const one = (rr: number) => {
    const p = (a: number) => `${c[0] + rr * Math.cos((a * Math.PI) / 180)} ${c[1] + rr * Math.sin((a * Math.PI) / 180)}`;
    return `M ${p(a0)} A ${rr} ${rr} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${p(a1)}`;
  };
  return (
    <g fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op}>
      <path d={one(r)} />
      {dbl && <path d={one(r + 15)} />}
    </g>
  );
};

export const Lbl: React.FC<{ x: number; y: number; tex: string; op?: number; size?: number; color?: string; halo?: boolean }> = ({ x, y, tex, op = 1, size = 52, color = C.ink, halo = true }) => {
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: op, whiteSpace: 'nowrap', ...(halo && { background: 'rgba(246,247,251,0.85)', borderRadius: 14, padding: '0 8px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const R: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end = NEVER, x = PX, size = 52, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color = C.ink, size = 46, w, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, lineHeight: 1.25, ...s, opacity: o }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; w?: number; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color, w, bg = C.card, size = 52, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: bg, border: `6px solid ${color}`, borderRadius: 30, padding: '12px 30px', fontSize: size, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...s, opacity: o }}>{children}</div>
  );
};

export const AnsChip: React.FC<{ x: number; y: number; start: number; chime: number; tex: string; letter?: string }> = ({ x, y, start, chime, tex, letter = 'A' }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: OK, color: '#fff', borderRadius: 36, padding: '26px 40px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', opacity: s, transform: `scale(${0.85 + 0.15 * s})`, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          {letter && <span style={{ fontSize: 84, fontWeight: 900 }}>{letter}</span>}
          <Tex tex={tex} size={80} color="#fff" />
        </div>
      )}
    </>
  );
};

export const CH5 = ['36', '48', '50', '60', '100'];
/** The five choices as chips; `hi` = index lit green (with op `hiOp`). */
export const ChoiceRow: React.FC<{ x?: number; y: number; start: number; hi?: number; hiOp?: number; end?: number; hiColor?: string }> = ({ x = PX - 20, y, start, hi = -1, hiOp = 0, end = NEVER, hiColor = OK }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 820, display: 'flex', flexWrap: 'wrap', gap: 14, ...s, opacity: o }}>
      {CH5.map((c, i) => {
        const on = i === hi ? hiOp : 0;
        return (
          <div key={i} style={{ background: on > 0.5 ? `${hiColor}2e` : C.card, border: `5px solid ${on > 0.5 ? hiColor : 'transparent'}`, borderRadius: 18, padding: '12px 14px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: C.muted, fontSize: 30 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} />
          </div>
        );
      })}
    </div>
  );
};


export const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));

// ---------- two crossing strips ----------
/** Geometry: both strips are `h` wide; the slanted one leans at angle psi, so the rhombus side is h / sin(psi). Math units, y up. */
export type G = { h: number; u: number; X0: number; Y0: number; psi: number };
export const mk = (h: number, o: { s?: number; u?: number; X0?: number; Y0?: number; psi?: number } = {}): G => ({
  h, u: o.u ?? 38, X0: o.X0 ?? 190, Y0: o.Y0 ?? 500, psi: o.psi ?? Math.asin(h / (o.s ?? 10)),
});
export const side = (g: G) => g.h / Math.sin(g.psi);
export const lean = (g: G) => g.h / Math.tan(g.psi);
export const pt = (g: G, x: number, y: number): V => [g.X0 + x * g.u, g.Y0 - y * g.u];
/** The overlap's corners, counter-clockwise from the bottom left. */
export const rh = (g: G): V[] => [pt(g, 0, 0), pt(g, side(g), 0), pt(g, side(g) + lean(g), g.h), pt(g, lean(g), g.h)];
/** The dashed "width" segments: straight across the flat strip left of the overlap, and across the slanted strip below the flat one. */
export const flatSeg = (g: G): [V, V] => [pt(g, -1.5, 0), pt(g, -1.5, g.h)];
export const slantSeg = (g: G): [V, V] => {
  const t = -3, sx = t * Math.cos(g.psi), sy = t * Math.sin(g.psi);
  return [pt(g, sx, sy), pt(g, sx + g.h * Math.sin(g.psi), sy - g.h * Math.cos(g.psi))];
};
export const FLATFILL = 'rgba(12,194,129,0.20)';
export const SLANTFILL = 'rgba(123,97,255,0.20)';
export const PANEL: [number, number, number, number] = [30, 100, 980, 720];

export const Strips: React.FC<{
  g: G; id: string; clip?: [number, number, number, number]; flat?: number; slant?: number; ov?: number; ovFill?: string; ovPts?: V[];
  rot?: number; glow?: number; r?: number; children?: React.ReactNode;
}> = ({ g, id, clip = PANEL, flat = 1, slant = 1, ov = 1, ovFill = '#d9d9d9', ovPts, rot = 0, glow = 0, r = 28, children }) => {
  const [cx, cy, cw, ch] = clip;
  const b = side(g), c = Math.cos(g.psi), s = Math.sin(g.psi);
  const slantPts = [pt(g, -60 * c, -60 * s), pt(g, 60 * c, 60 * s), pt(g, b + 60 * c, 60 * s), pt(g, b - 60 * c, -60 * s)];
  return (
    <>
      <clipPath id={id}><rect x={cx} y={cy} width={cw} height={ch} rx={r} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <g transform={`rotate(${rot * (g.psi * 180) / Math.PI} ${g.X0} ${g.Y0})`}>
          {flat > 0 && <rect x={cx - 3000} y={g.Y0 - g.h * g.u} width={cw + 6000} height={g.h * g.u} fill={FLATFILL} opacity={flat} transform={`translate(${-(1 - flat) * 500} 0)`} />}
          {slant > 0 && <polygon points={slantPts.map((p) => p.join(',')).join(' ')} fill={SLANTFILL} opacity={slant} transform={`translate(${-(1 - slant) * 120} ${(1 - slant) * 300})`} />}
          {ov > 0 && <polygon points={(ovPts ?? rh(g)).map((p) => p.join(',')).join(' ')} fill={ovFill} opacity={ov} stroke="#f5b400" strokeWidth={glow * 14} strokeLinejoin="round" />}
          {children}
        </g>
      </g>
    </>
  );
};
export const AMC8 = 'AMC 8-style · Level 4';
