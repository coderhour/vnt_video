import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-tom-beside-sue-ten-chairs';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const BOY = '#7b61ff';
export const GIRL = '#f5a524';
export const ERR = C.red;
export const OK = C.green;
export const PINK = '#ec4899';

export { range };

/** Local chair position (table centre = 0,0), chair 0 on top, clockwise. p may be fractional. */
export const cp = (p: number, r = 285) => {
  const a = (Math.PI / 5) * p;
  return { x: r * Math.sin(a), y: -r * Math.cos(a) };
};

/** Eased whole-chair spin: each start frame adds `amt` chairs. */
export const spin = (f: number, starts: number[], dur = 14, amt = 1) => starts.reduce((s, a) => s + amt * ease(f, a, dur), 0);

/** Opacity window: a < 0 means already on; b (optional) fades out. */
export const win = (f: number, a: number, b?: number) => (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));

// ---------- SVG pieces (local coordinates) ----------
export const Disc: React.FC<{ n: string; boy: boolean; x: number; y: number; o?: number; s?: number; ring?: boolean; r?: number; names?: boolean; glow?: boolean }> = ({
  n, boy, x, y, o = 1, s = 1, ring, r = 40, names = true, glow,
}) => {
  if (o < 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      {glow && <circle r={r + 16} fill="none" stroke={boy ? BOY : GIRL} strokeWidth={8} opacity={0.5} />}
      <circle r={r} fill={boy ? BOY : GIRL} stroke="#fff" strokeWidth={4} />
      {ring && <circle r={r + 9} fill="none" stroke={C.ink} strokeWidth={6} />}
      {names && (
        <text y={2} fontSize={r * 0.85} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="middle">
          {n}
        </text>
      )}
    </g>
  );
};

export const Chair: React.FC<{ x: number; y: number; ring?: string; o?: number; pulse?: number; fill?: string }> = ({ x, y, ring, o = 1, pulse = 0, fill = '#fff' }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    {pulse > 0 && <rect x={-45 - 10} y={-45 - 10} width={110} height={110} rx={24} fill="none" stroke={ring ?? C.muted} strokeWidth={8} opacity={0.4 * pulse} />}
    <rect x={-45} y={-45} width={90} height={90} rx={16} fill={fill} stroke={ring ?? '#c9cfdb'} strokeWidth={ring ? 9 : 5} />
  </g>
);

/** Chain-link icon (Tom and Sue side by side); `strike` crosses it out. */
export const LinkIcon: React.FC<{ x: number; y: number; s?: number; o?: number; color?: string; strike?: boolean }> = ({ x, y, s = 1, o = 1, color = PINK, strike }) => {
  if (o < 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <circle r={30} fill="#fff" />
      <rect x={-27} y={-12} width={32} height={24} rx={12} fill="none" stroke={color} strokeWidth={8} />
      <rect x={-5} y={-12} width={32} height={24} rx={12} fill="none" stroke={color} strokeWidth={8} />
      {strike && <path d="M-30 -32 L30 32" stroke={ERR} strokeWidth={8} strokeLinecap="round" />}
    </g>
  );
};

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

/** Curved arrow from a to b (bend = sideways offset); arrowhead at b. */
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

/** Circular spin arrow around the table (radius r, from angle a0 to a1 degrees clockwise from the top). */
export const SpinArrow: React.FC<{ r?: number; a0?: number; a1?: number; color?: string; o?: number; w?: number }> = ({ r = 365, a0 = -40, a1 = 110, color = C.primary, o = 1, w = 14 }) => {
  if (o < 0.01) return null;
  const P = (a: number) => cp(a / 36, r);
  const s = P(a0), e = P(a1);
  const ar = (a1 * Math.PI) / 180;
  const dx = Math.cos(ar), dy = Math.sin(ar);
  const px = -dy, py = dx; // perpendicular
  const hl = 44;
  return (
    <g opacity={o}>
      <path d={`M${s.x} ${s.y} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${e.x} ${e.y}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path
        d={`M${e.x - dx * hl + px * hl * 0.7} ${e.y - dy * hl + py * hl * 0.7} L${e.x + dx * 8} ${e.y + dy * 8} L${e.x - dx * hl - px * hl * 0.7} ${e.y - dy * hl - py * hl * 0.7}`}
        fill="none"
        stroke={color}
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
};

export type KidSt = { n: string; boy: boolean; p: number; o?: number; s?: number; ring?: boolean; glow?: boolean; x?: number; y?: number };
export type ChairSt = { ring?: string; o?: number; pulse?: number };

/** The round table in local coordinates: table top, 10 chairs, kids at (fractional) chair positions. */
export const TableG: React.FC<{ kids?: KidSt[]; chairs?: (ChairSt | undefined)[]; names?: boolean; label?: string; labelSize?: number; labelO?: number; wood?: boolean }> = ({
  kids = [], chairs = [], names = true, label, labelSize = 64, labelO = 1, wood = true,
}) => (
  <g>
    <circle r={160} fill={wood ? '#efe3cf' : '#f1f3f8'} stroke={wood ? '#d9c4a1' : '#d5d9e4'} strokeWidth={8} />
    {label && (
      <text y={2} fontSize={labelSize} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="middle" opacity={labelO}>
        {label}
      </text>
    )}
    {range(10).map((k) => {
      const c = chairs[k] ?? {};
      const q = cp(k);
      return <Chair key={k} x={q.x} y={q.y} ring={c.ring} o={c.o} pulse={c.pulse} />;
    })}
    {kids.map((kid) => {
      const q = kid.x !== undefined && kid.y !== undefined ? { x: kid.x, y: kid.y } : cp(kid.p);
      return <Disc key={kid.n} n={kid.n} boy={kid.boy} x={q.x} y={q.y} o={kid.o} s={kid.s} ring={kid.ring} glow={kid.glow} names={names} />;
    })}
  </g>
);

/** Full-screen SVG layer with the table at (cx, cy) scaled by k; `over` is drawn in the same local frame, on top. */
export const TableAt: React.FC<{ cx: number; cy: number; k?: number; o?: number; children?: React.ReactNode } & React.ComponentProps<typeof TableG> & { over?: React.ReactNode }> = ({
  cx, cy, k = 1, o = 1, over, children, ...rest
}) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
    <g transform={`translate(${cx} ${cy}) scale(${k})`}>
      <TableG {...rest} />
      {over}
    </g>
    {children}
  </svg>
);

/** Tiny table icon (no names): 10 dots on a circle. */
export const MiniTable: React.FC<{ x: number; y: number; s?: number; o?: number; kids?: boolean }> = ({ x, y, s = 0.2, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={160} fill="#efe3cf" stroke="#d9c4a1" strokeWidth={10} />
    {range(10).map((k) => {
      const q = cp(k);
      return <circle key={k} cx={q.x} cy={q.y} r={52} fill={k % 2 === 0 ? BOY : GIRL} stroke="#fff" strokeWidth={6} />;
    })}
  </g>
);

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
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', alignItems: 'center', gap: 22, background: C.card, borderRadius: 999, padding: num ? '12px 34px 12px 14px' : '12px 34px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontSize: size, fontWeight: 800 }}>
      {num && <div style={{ flex: '0 0 auto', width: size + 18, height: size + 18, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{num}</div>}
      <div style={{ whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};
