import { ease } from '../../lib/anim';
import { ZH_FONT } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, GRN, SLT, TEAL, TOKF, VIO } from './parts';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const txt = { fontFamily: ZH_FONT, fontWeight: 900 } as const;

/** A kid token: circle (or rounded square), letter inside, optional violet ring. */
export const Tk: React.FC<{ cx: number; cy: number; l?: string; r?: number; o?: number; ring?: number; ringColor?: string; fill?: string; sq?: boolean; sc?: number; fs?: number; outline?: string }> = ({
  cx, cy, l, r = 48, o = 1, ring = 0, ringColor = VIO, fill = TOKF, sq = false, sc = 1, fs, outline = SLT,
}) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${sc})`}>
      {ring > 0 &&
        (sq ? (
          <rect x={-r - 9} y={-r - 9} width={2 * r + 18} height={2 * r + 18} rx={20} fill="none" stroke={ringColor} strokeWidth={8} opacity={ring} />
        ) : (
          <circle r={r + 9} fill="none" stroke={ringColor} strokeWidth={8} opacity={ring} />
        ))}
      {sq ? <rect x={-r} y={-r} width={2 * r} height={2 * r} rx={16} fill={fill} stroke={outline} strokeWidth={2.5} /> : <circle r={r} fill={fill} stroke={outline} strokeWidth={2.5} />}
      {l && (
        <text {...txt} fontSize={fs ?? r * 1.08} fill={C.ink} textAnchor="middle" dominantBaseline="central">
          {l}
        </text>
      )}
    </g>
  );

/** Rounded chip centred at (cx, cy) with text. */
export const Chp: React.FC<{ cx: number; cy: number; w: number; h: number; t: string; stroke?: string; fill?: string; fs?: number; o?: number; dash?: string; color?: string; sc?: number; sw?: number; rx?: number }> = ({
  cx, cy, w, h, t, stroke = TEAL, fill = '#fff', fs = 48, o = 1, dash, color = C.ink, sc = 1, sw = 4, rx,
}) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${sc})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={rx ?? h * 0.28} fill={fill} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} />
      <text {...txt} fontSize={fs} fill={color} textAnchor="middle" dominantBaseline="central" letterSpacing={fs * 0.08}>
        {t}
      </text>
    </g>
  );

export const SvgText: React.FC<{ x: number; y: number; t: string; size?: number; color?: string; o?: number; anchor?: 'middle' | 'start' | 'end'; rot?: number }> = ({ x, y, t, size = 48, color = C.ink, o = 1, anchor = 'middle', rot = 0 }) =>
  o <= 0 ? null : (
    <text {...txt} x={x} y={y} fontSize={size} fill={color} opacity={o} textAnchor={anchor} dominantBaseline="central" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
      {t}
    </text>
  );

export const Ln: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 4, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], p)} y2={lerp(a[1], b[1], p)} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

/** A white rounded card behind a block of content. */
export const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number; border?: string }> = ({ x, y, w, h, o = 1, border }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o, border: border ? `5px solid ${border}` : undefined }} />
);

/** HTML pill with text (absolute). */
export const Pl: React.FC<{ x: number; y: number; color: string; start: number; out?: number; f: number; size?: number; children: React.ReactNode; fg?: string }> = ({ x, y, color, start, out, f, size = 42, children, fg = '#fff' }) => {
  const p = F(f, start, 10) * (out === undefined ? 1 : 1 - F(f, out, 10));
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: fg, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      {children}
    </div>
  );
};

/** Row index helper. */
export const rng = (n: number) => Array.from({ length: n }, (_, i) => i);
export { AMB, GRN };
