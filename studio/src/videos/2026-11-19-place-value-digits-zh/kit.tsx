import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { ZH_FONT as NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMB, BLU, PINK, VIO } from './parts';

export const SLATE = '#9aa5b8';
export const GRNL = C.primary;
export { AMB, BLU, PINK, VIO };

export const lerp = (f: number, a: number, b: number) => Math.max(0, Math.min(1, (f - a) / Math.max(1, b - a)));
export const E = (f: number, a: number, d = 12) => ease(f, a, d);
export const pulse = (f: number) => 0.5 + 0.5 * Math.sin(f / 5);

/** Digit tile, absolutely positioned (so tiles can fly). 100 x 124 at s = 1, 80 px digit. */
export const DTile: React.FC<{
  x: number;
  y: number;
  ch: string | null;
  color?: string;
  s?: number;
  w?: number;
  o?: number;
  glow?: number;
  red?: number;
  box?: boolean;
  ok?: boolean;
  dx?: number;
  dy?: number;
  z?: number;
}> = ({ x, y, ch, color, s = 1, w = 100, o = 1, glow = 0, red = 0, box = false, ok = false, dx = 0, dy = 0, z }) => {
  if (o <= 0) return null;
  const col = ok ? C.green : red > 0 ? C.red : color ?? SLATE;
  const fill = ok ? 'rgba(33,196,93,0.22)' : red > 0 ? `rgba(239,67,67,${0.14 * red})` : box ? 'rgba(255,255,255,0.0)' : color ? `${color}22` : '#eef1f7';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w * s,
        height: 124 * s,
        boxSizing: 'border-box',
        borderRadius: 20 * s,
        border: `${Math.max(2, 3 * s)}px ${box ? 'dashed' : 'solid'} ${col}`,
        background: fill,
        boxShadow: glow > 0 ? `0 0 ${34 * glow}px ${col}` : '0 4px 14px rgba(30,40,80,0.07)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: NUNITO,
        fontWeight: 900,
        fontSize: 80 * s,
        color: ok ? C.green : red > 0 ? C.red : color ?? C.ink,
        opacity: o,
        transform: `translate(${dx}px, ${dy}px)`,
        zIndex: z,
      }}
    >
      {ch}
    </div>
  );
};

export const pitch = (s: number, w = 100) => (w + 14) * s;

/** A row of tiles starting at x, all the same scale. */
export const TileRow: React.FC<{ x: number; y: number; s?: number; items: { ch: string | null; color?: string; box?: boolean; glow?: number; red?: number; ok?: boolean; o?: number; dx?: number; dy?: number }[] }> = ({ x, y, s = 1, items }) => (
  <>
    {items.map((t, i) => (
      <DTile key={i} x={x + i * pitch(s)} y={y} s={s} {...t} />
    ))}
  </>
);

/** One cube; (x, y) = top-left. */
export const Cb: React.FC<{ x: number; y: number; size: number; fill: string; stroke: string; sw?: number; o?: number; dash?: boolean }> = ({ x, y, size, fill, stroke, sw = 1.5, o = 1, dash }) =>
  o <= 0 ? null : <rect x={x} y={y} width={size} height={size} fill={fill} stroke={stroke} strokeWidth={sw} opacity={o} strokeDasharray={dash ? '5 4' : undefined} />;

export const GRID = 'rgba(40,50,80,0.28)';
export const paintFor = (color: string) => ({ fill: `${color}b8`, stroke: GRID });
export const GAIN = (color: string) => ({ fill: `${color}66`, stroke: GRNL });
export const LOST = { fill: 'rgba(154,165,184,0.25)', stroke: 'rgba(154,165,184,0.45)' };

/** Plain text in SVG with a bg halo. */
export const Txt: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; o?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ x, y, text, size = 48, color = C.ink, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

/** Full-frame SVG layer for stage-coordinate drawing. */
export const Layer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

/** Rounded white card with a title-ish text (HTML). */
export const Card: React.FC<{ x: number; y: number; w?: number; start: number; out?: number; size?: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, w, start, out, size = 52, color = C.ink, border, children }) => {
  const f = useCurrentFrame();
  const o = E(f, start, 10) * (out === undefined ? 1 : 1 - E(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: C.card, borderRadius: 26, padding: '14px 34px', fontSize: size, fontWeight: 900, color, lineHeight: 1.2, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 8px 28px rgba(30,40,80,0.09)', whiteSpace: w ? undefined : 'nowrap' }}>
      {children}
    </div>
  );
};

/** Question text, appears at `start`. */
export const Q: React.FC<{ x: number; y: number; w: number; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, w, start, out, size = 52, children }) => {
  const f = useCurrentFrame();
  const o = E(f, start, 10) * (out === undefined ? 1 : 1 - E(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>;
};

export const AMBER = AMB;
export const VIOLET = VIO;

/** Centred (or x-anchored) KaTeX row with fade-up, optional frame. */
import { fadeUp } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
export const EqC: React.FC<{ y: number; tex: string; start: number; size?: number; out?: number; color?: string; framed?: boolean; cx?: number; to?: { f: number; y: number } }> = ({ y, tex, start, size = 80, out, color = C.ink, framed, cx = 960, to }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - E(f, out, 10));
  if (op <= 0) return null;
  const yy = to ? y + (to.y - y) * E(f, to.f, 20) : y;
  return (
    <div style={{ position: 'absolute', left: cx - 960, width: 1920, top: yy, textAlign: 'center', pointerEvents: 'none' }}>
      <div style={{ display: 'inline-block', whiteSpace: 'nowrap', opacity: op, transform: s.transform, ...(framed && { border: `6px solid ${C.primary}`, borderRadius: 28, padding: '10px 36px', background: C.card, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }) }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

/** Row of KaTeX that can slide to y2 at frame mv and fade out at `out`. */
export const R: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; out?: number; y2?: number; mv?: number; framed?: boolean; color?: string }> = ({ y, tex, start, x = 1000, size = 60, out, y2, mv, framed, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - E(f, out, 10));
  if (op <= 0) return null;
  const yy = y2 !== undefined && mv !== undefined ? y + (y2 - y) * E(f, mv, 16) : y;
  return (
    <div style={{ position: 'absolute', left: x, top: yy, whiteSpace: 'nowrap', opacity: op, transform: s.transform, ...(framed && { border: `6px solid ${C.primary}`, borderRadius: 24, padding: '4px 28px', background: C.card, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
