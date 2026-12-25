import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-couples-ring-partners';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const MAN = '#7b61ff';
export const WOMAN = '#f5a524';
export const ERR = C.red;
export const OK = C.green;

export { range };

/** Position on a circle of n chairs (centre 0,0), chair 0 on top, clockwise. p may be fractional. */
export const cp = (p: number, r = 250, n = 8) => {
  const a = ((2 * Math.PI) / n) * p;
  return { x: r * Math.sin(a), y: -r * Math.cos(a) };
};
export const spin = (f: number, starts: number[], dur = 14, amt = 1) => starts.reduce((s, a) => s + amt * ease(f, a, dur), 0);

// ---------- SVG pieces ----------
const STAR = 'M0 -24 L6 -8 L23 -7 L10 4 L14 21 L0 12 L-14 21 L-10 4 L-23 -7 L-6 -8 Z';
/** The six couple marks (partners share one): star, moon, sun, leaf, drop, diamond. */
export const Sign: React.FC<{ c: number; s?: number }> = ({ c, s = 1 }) => (
  <g transform={`scale(${s})`} fill="#fff">
    {c === 0 && <path d={STAR} />}
    {c === 1 && <path d="M8 -22 A23 23 0 1 0 22 12 A18 18 0 0 1 8 -22 Z" />}
    {c === 2 && (
      <>
        <circle r={11} />
        {range(8).map((i) => <path key={i} d="M0 -17 V-25" transform={`rotate(${i * 45})`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />)}
      </>
    )}
    {c === 3 && <path d="M-20 20 C-24 -10 0 -24 22 -22 C24 4 8 24 -20 20 Z" />}
    {c === 4 && <path d="M0 -25 C10 -9 18 0 18 8 A18 18 0 0 1 -18 8 C-18 0 -10 -9 0 -25 Z" />}
    {c === 5 && <path d="M0 -25 L20 0 L0 25 L-20 0 Z" />}
  </g>
);

/** One person. Leo (couple 0, man) and Ivy (couple 0, woman) show their name when `named`. */
export const Disc: React.FC<{ c: number; m: boolean; x: number; y: number; o?: number; s?: number; r?: number; ring?: boolean; named?: boolean }> = ({
  c, m, x, y, o = 1, s = 1, r = 48, ring, named = true,
}) => {
  if (o < 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <circle r={r} fill={m ? MAN : WOMAN} stroke="#fff" strokeWidth={4} />
      {ring && <circle r={r + 9} fill="none" stroke={C.ink} strokeWidth={6} />}
      {named && c === 0 ? (
        <text y={3} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">{m ? 'Leo' : 'Ivy'}</text>
      ) : (
        <Sign c={c} s={r / 36} />
      )}
    </g>
  );
};

export const Chair: React.FC<{ x: number; y: number; ring?: string; size?: number; pulse?: number }> = ({ x, y, ring, size = 90, pulse = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    {pulse > 0 && <rect x={-size / 2 - 10} y={-size / 2 - 10} width={size + 20} height={size + 20} rx={24} fill="none" stroke={ring ?? C.muted} strokeWidth={8} opacity={0.5 * pulse} />}
    <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={16} fill="#fff" stroke={ring ?? '#c9cfdb'} strokeWidth={ring ? 9 : 5} />
  </g>
);

export const Lock: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 1 }) => {
  if (o < 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <path d="M-13 -4 v-12 a13 13 0 0 1 26 0 v12" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <rect x={-21} y={-6} width={42} height={32} rx={7} fill={C.ink} />
      <circle cy={10} r={5} fill="#fff" />
    </g>
  );
};


export const Cross: React.FC<{ x: number; y: number; o?: number; s?: number; color?: string }> = ({ x, y, o = 1, s = 1, color = ERR }) => {
  if (o < 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <circle r={30} fill={color} />
      <path d="M-13 -13 L13 13 M13 -13 L-13 13" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};


export const Curve: React.FC<{ a: { x: number; y: number }; b: { x: number; y: number }; bend?: number; color?: string; o?: number; w?: number }> = ({ a, b, bend = 40, color = C.ink, o = 1, w = 8 }) => {
  if (o < 0.01) return null;
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const dx = b.x - a.x, dy = b.y - a.y;
  const L = Math.hypot(dx, dy) || 1;
  const qx = mx - (dy / L) * bend, qy = my + (dx / L) * bend;
  const ang = Math.atan2(b.y - qy, b.x - qx);
  const hx = (t: number) => b.x - 26 * Math.cos(ang + t);
  const hy = (t: number) => b.y - 26 * Math.sin(ang + t);
  return (
    <g opacity={o}>
      <path d={`M${a.x} ${a.y} Q${qx} ${qy} ${b.x} ${b.y}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d={`M${hx(0.5)} ${hy(0.5)} L${b.x} ${b.y} L${hx(-0.5)} ${hy(-0.5)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};


// ---------- HTML pieces ----------
export const Card: React.FC<{ x: number; y: number; w: number; start: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start), ...style }}>
      {children}
    </div>
  );
};

/** Plain text label that fades up at `start` (and out at `end`). */
export const Say: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, w = 640, start, end, size = 48, color = C.ink, weight = 800, center, style, children,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, textAlign: center ? 'center' : 'left', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, ...style }}>
      {children}
    </div>
  );
};

/** Equation row: `pre` is up from `a`; at `b` the full row (same left part) replaces it. */
export const Eq: React.FC<{ x: number; y: number; pre: string; full?: string; a: number; b?: number; end?: number; size?: number; color?: string }> = ({ x, y, pre, full, a, b, end, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  const k = full && b !== undefined ? ease(f, b, 8) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ opacity: 1 - k }}>
        <Tex tex={pre} size={size} color={color} />
      </div>
      {full && (
        <div style={{ position: 'absolute', left: 0, top: 0, opacity: k }}>
          <Tex tex={full} size={size} color={color} />
        </div>
      )}
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; num?: string; size?: number; children: React.ReactNode }> = ({ x, y, w = 800, start, end, color = C.primary, num, size = 50, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', alignItems: 'center', gap: 22, background: C.card, borderRadius: 999, padding: '12px 34px 12px 14px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontSize: size, fontWeight: 800 }}>
      {num && <div style={{ flex: '0 0 auto', width: size + 18, height: size + 18, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{num}</div>}
      <div style={{ whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};
