import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { useCurrentFrame } from 'remotion';

export const RED = '#ef4343';
export const BLUE = '#3b82f6';
export const TA = '#0cc281'; // bag A tint
export const TB = '#7b61ff'; // bag B tint

export const Sv: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

/** Window opacity group inside an svg. */
export const G: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.01) return null;
  return <g opacity={o}>{children}</g>;
};

/** One marble. c = 'R' | 'B'. */
export const Marble: React.FC<{ x: number; y: number; c: 'R' | 'B'; r?: number; o?: number; glow?: number; ring?: string; s?: number }> = ({ x, y, c, r = 30, o = 1, glow = 0, ring, s = 1 }) => {
  if (o < 0.01) return null;
  const col = c === 'R' ? RED : BLUE;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0.01 && <circle r={r + 12} fill="none" stroke={C.green} strokeWidth={9} opacity={glow} />}
      {ring && <circle r={r + 10} fill="none" stroke={ring} strokeWidth={7} />}
      <circle r={r} fill={col} />
      <circle r={r} fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth={3} />
      <ellipse cx={-r * 0.32} cy={-r * 0.36} rx={r * 0.3} ry={r * 0.2} fill="rgba(255,255,255,0.55)" transform={`rotate(-30 ${-r * 0.32} ${-r * 0.36})`} />
    </g>
  );
};

export type MS = { c: 'R' | 'B'; o?: number; glow?: number; ring?: string; dx?: number; dy?: number; s?: number } | null;

/** Marble offsets inside a bag (bag-local px at scale 1): 4 marbles = 2x2, 5 marbles = 3 + 2. */
export const POS4: [number, number][] = [[-38, -2], [38, -2], [-38, 74], [38, 74]];
export const POS5: [number, number][] = [[-72, 0], [0, 0], [72, 0], [-36, 70], [36, 70]];

export const mk = (s: string): MS[] => [...s].map((ch) => (ch === '.' ? null : { c: ch as 'R' | 'B' }));

/** A cloth sack with a tie, marbles inside, label below. Center (cx, cy) = center of the body. */
export const Bag: React.FC<{
  cx: number; cy: number; s?: number; tint: string; label?: string; labelO?: number; marbles: MS[]; o?: number; dim?: number; labelSize?: number;
}> = ({ cx, cy, s = 1, tint, label, labelO = 1, marbles, o = 1, dim = 0, labelSize = 64 }) => {
  if (o < 0.01) return null;
  const pos = marbles.length === 5 ? POS5 : POS4;
  const mr = marbles.length === 5 ? 27 : 30;
  return (
    <g opacity={o * (1 - 0.6 * dim)} transform={`translate(${cx} ${cy}) scale(${s})`} style={dim > 0 ? { filter: `grayscale(${dim})` } : undefined}>
      <path d="M-50 -100 L-34 -140 L34 -140 L50 -100 Z" fill="#efe6d3" stroke={tint} strokeWidth={7} strokeLinejoin="round" />
      <rect x={-118} y={-100} width={236} height={246} rx={78} fill="#faf5ea" stroke={tint} strokeWidth={9} />
      <rect x={-42} y={-152} width={84} height={22} rx={11} fill={tint} />
      {marbles.map((m, i) => (m ? <Marble key={i} x={pos[i][0] + (m.dx ?? 0)} y={pos[i][1] + (m.dy ?? 0)} c={m.c} r={mr} o={m.o} glow={m.glow} ring={m.ring} s={m.s} /> : null))}
      {label && (
        <text x={0} y={216} textAnchor="middle" fontSize={labelSize} fontWeight={900} fill={tint} opacity={labelO}>
          {label}
        </text>
      )}
    </g>
  );
};

/** Absolute-position bag marble center (for moving marbles between bag and slot, tags). */
export const mpos = (cx: number, cy: number, s: number, i: number, n = 4): [number, number] => {
  const p = (n === 5 ? POS5 : POS4)[i];
  return [cx + p[0] * s, cy + p[1] * s];
};

/** Draw slot: dashed circle with caption. */
export const Slot: React.FC<{ x: number; y: number; label: string; o?: number; r?: number; fill?: 'R' | 'B' | null; q?: boolean; fo?: number }> = ({ x, y, label, o = 1, r = 46, fill, q, fo = 1 }) => {
  if (o < 0.01) return null;
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r} fill="rgba(255,255,255,0.7)" stroke={C.muted} strokeWidth={5} strokeDasharray="12 9" />
      {q && <text x={x} y={y + 22} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.muted}>?</text>}
      {fill && <Marble x={x} y={y} c={fill} r={r - 8} o={fo} />}
      <text x={x} y={y + r + 50} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.ink}>{label}</text>
    </g>
  );
};

/** Arrow from (x1,y1) to (x2,y2), drawn p = 0..1. */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; p?: number; dashed?: boolean; w?: number }> = ({ x1, y1, x2, y2, color = C.ink, p = 1, dashed, w = 8 }) => {
  if (p < 0.01) return null;
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 26;
  return (
    <g opacity={Math.min(1, p * 3)}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dashed ? '14 12' : undefined} />
      {p > 0.9 && <path d={`M${x2} ${y2} L${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)} M${x2} ${y2} L${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)}`} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" />}
    </g>
  );
};

export const XMark: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 26, o = 1 }) => (
  <path d={`M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}`} stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={o} />
);

/** A tiny "game card": two circles, 1st and 2nd. */
export const GameCard: React.FC<{ x: number; y: number; first?: 'R' | 'B' | null; second?: 'R' | 'B' | null; o?: number; glow?: number; strike?: number; tint?: string; w?: number; h?: number }> = ({
  x, y, first, second, o = 1, glow = 0, strike = 0, tint = TA, w = 100, h = 80,
}) => {
  if (o < 0.01) return null;
  const sl = (cx: number, c: 'R' | 'B' | null | undefined) =>
    c ? <circle cx={cx} cy={h / 2} r={19} fill={c === 'R' ? RED : BLUE} /> : <circle cx={cx} cy={h / 2} r={19} fill="none" stroke="#c4cad6" strokeWidth={3} strokeDasharray="6 5" />;
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      {glow > 0.01 && <rect x={-7} y={-7} width={w + 14} height={h + 14} rx={20} fill="none" stroke={C.green} strokeWidth={8} opacity={glow} />}
      <rect width={w} height={h} rx={14} fill="#fff" stroke={tint} strokeWidth={4} />
      {sl(w * 0.28, first)}
      {sl(w * 0.72, second)}
      {strike > 0.01 && <line x1={6} y1={h - 6} x2={6 + (w - 12) * strike} y2={h - 6 - (h - 12) * strike} stroke={RED} strokeWidth={8} strokeLinecap="round" />}
    </g>
  );
};

/** Text row: label + KaTeX, optional struck-through. */
export const TRow: React.FC<{ x: number; y: number; start: number; end?: number; label?: string; tex?: string; lsize?: number; size?: number; color?: string; strikeAt?: number; postAt?: number; post?: string; postColor?: string }> = ({
  x, y, start, end, label, tex, lsize = 44, size = 56, color = C.ink, strikeAt, postAt, post, postColor = C.green,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  const sp = strikeAt === undefined ? 0 : ease(f, strikeAt, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      {label && <span style={{ fontSize: lsize, fontWeight: 800, color }}>{label}</span>}
      {tex !== undefined && (
        <span style={{ position: 'relative', display: 'inline-block' }}>
          <Tex tex={post && postAt !== undefined ? `${tex}\\phantom{${post}}` : tex} size={size} color={color} />
          {post && postAt !== undefined && (
            <span style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, postAt, 10) }}>
              <Tex tex={`\\phantom{${tex}}${post}`} size={size} color={postColor} />
            </span>
          )}
        </span>
      )}
      {sp > 0.01 && <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 10, borderRadius: 5, background: RED, transformOrigin: 'left center', transform: `rotate(-6deg) scaleX(${sp})`, marginTop: -5 }} />}
    </div>
  );
};

/** Pop-up tag pill. */
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; ink?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = TB, size = 46, center, ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: ink ? '#fff' : color, color: ink ? color : '#fff', border: ink ? `5px solid ${color}` : undefined, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const ease0 = ease;
