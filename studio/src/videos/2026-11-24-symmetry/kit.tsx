import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import type { Pt } from '../../lib/grid';

// One colour per role, the whole video.
export const ANN = C.primary; // "Ann more" / left side
export const BEN = C.blue; // "Ben more" / right side
export const TIE = C.amber;
export const LINK = C.violet; // pair links
export const CYC = '#e0679f';
export const GREYK = '#aeb4c2';

/** Round kid chip with an initial. */
export const Av: React.FC<{ x: number; y: number; s?: number; l: string; color: string; o?: number; sc?: number; ring?: string }> = ({ x, y, s = 100, l, color, o = 1, sc = 1, ring }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: '50%', background: color, border: ring ? `6px solid ${ring}` : undefined, boxSizing: 'border-box', color: '#fff', fontSize: s * 0.58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${sc})`, boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>{l}</div>
  );

/** Full-screen SVG overlay for lines and arcs. */
export const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>{children}</svg>
);

/** The dashed vertical mirror line. */
export const Mirror: React.FC<{ x: number; y1: number; y2: number; o?: number }> = ({ x, y1, y2, o = 1 }) =>
  o <= 0 ? null : <line x1={x} y1={y1} x2={x} y2={y2} stroke={C.muted} strokeWidth={5} strokeDasharray="14 12" strokeLinecap="round" opacity={o} />;

/** Position of a chip that trades places along an arc: sign +1 swings below, -1 above. */
export const swapAt = (f: number, t0: number, a: Pt, b: Pt, sign: number, lift = 60, dur = 24): Pt => {
  const p = ease(f, t0, dur);
  return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p + sign * lift * Math.sin(Math.PI * p)];
};

/** Curved pair link between two points (violet), drawn in over time. */
export const Link: React.FC<{ a: Pt; b: Pt; p: number; bend?: number; w?: number }> = ({ a, b, p, bend = 30, w = 6 }) => {
  if (p <= 0) return null;
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2 - bend;
  return <path d={`M ${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}`} fill="none" stroke={LINK} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

/** Small loop arrow: a tie pairs with itself. */
export const Loop: React.FC<{ x: number; y: number; o: number; color?: string }> = ({ x, y, o, color = TIE }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${x} ${y})`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M -26 -8 A 28 28 0 1 1 -8 24" />
      <path d="M -26 -26 L -26 -6 L -6 -12" />
    </g>
  );

/** Rounded rectangle chip with text (HTML). */
export const Chip: React.FC<{ x: number; y: number; t: React.ReactNode; color: string; size?: number; o?: number; solid?: boolean; w?: number; sc?: number }> = ({ x, y, t, color, size = 48, o = 1, solid, w, sc = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: o, transform: `scale(${sc})`, background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 16, padding: '0 16px', fontSize: size, fontWeight: 900, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.25 }}>{t}</div>
  );

// ---------------------------------------------------------------- the circle-in-square figure (example 2)
export const FX = 620;
export const FY = 520;
export const FR = 210;
const D45 = FR * Math.SQRT1_2; // 169.7
export const SHADE = '#c9c2ff';
const O: Pt = [FX, FY];
const TL: Pt = [FX - FR, FY - FR];
const TR: Pt = [FX + FR, FY - FR];
const BR: Pt = [FX + FR, FY + FR];
const BL: Pt = [FX - FR, FY + FR];
const Qtl: Pt = [FX - D45, FY - D45];
const Qtr: Pt = [FX + D45, FY - D45];
const Qbr: Pt = [FX + D45, FY + D45];
const Qbl: Pt = [FX - D45, FY + D45];
const P = (p: Pt) => `${p[0]} ${p[1]}`;
const sector = (a: Pt, b: Pt) => `M ${P(O)} L ${P(a)} A ${FR} ${FR} 0 0 1 ${P(b)} Z`;
export const SEC = { top: sector(Qtl, Qtr), right: sector(Qtr, Qbr), bottom: sector(Qbr, Qbl), left: sector(Qbl, Qtl) };
// left / right: the piece of the triangle outside the circle (two corners meeting at the touching point)
export const OUT = {
  right: `M ${P(TR)} L ${P(BR)} L ${P(Qbr)} A ${FR} ${FR} 0 0 0 ${P(Qtr)} Z`,
  left: `M ${P(TL)} L ${P(BL)} L ${P(Qbl)} A ${FR} ${FR} 0 0 1 ${P(Qtl)} Z`,
};
export const TRI = {
  top: `M ${P(TL)} L ${P(TR)} L ${P(O)} Z`,
  right: `M ${P(TR)} L ${P(BR)} L ${P(O)} Z`,
  bottom: `M ${P(BR)} L ${P(BL)} L ${P(O)} Z`,
  left: `M ${P(BL)} L ${P(TL)} L ${P(O)} Z`,
};

/** The figure. `rotTop` / `rotBot`: degrees the top / bottom sector has turned clockwise (0..90); they leave a dashed ghost. */
export const Fig: React.FC<{ o?: number; shade?: number; rotTop?: number; rotBot?: number; ghost?: boolean; diag?: number; children?: React.ReactNode }> = ({ o = 1, shade = 1, rotTop = 0, rotBot = 0, ghost = false, diag = 1, children }) => (
  <g opacity={o}>
    <rect x={TL[0]} y={TL[1]} width={2 * FR} height={2 * FR} fill="#fff" />
    <g opacity={shade} fill={SHADE}>
      <path d={OUT.right} />
      <path d={OUT.left} />
      <path d={SEC.top} transform={`rotate(${rotTop} ${FX} ${FY})`} />
      <path d={SEC.bottom} transform={`rotate(${rotBot} ${FX} ${FY})`} />
    </g>
    <circle cx={FX} cy={FY} r={FR} fill="none" stroke={C.ink} strokeWidth={6} />
    <rect x={TL[0]} y={TL[1]} width={2 * FR} height={2 * FR} fill="none" stroke={C.ink} strokeWidth={7} />
    <line x1={TL[0]} y1={TL[1]} x2={BR[0]} y2={BR[1]} stroke={C.ink} strokeWidth={5} opacity={diag} />
    <line x1={TR[0]} y1={TR[1]} x2={BL[0]} y2={BL[1]} stroke={C.ink} strokeWidth={5} opacity={diag} />
    {ghost && rotTop > 0 && <path d={SEC.top} fill="rgba(123,97,255,0.10)" stroke={LINK} strokeWidth={7} strokeDasharray="12 10" />}
    {ghost && rotBot > 0 && <path d={SEC.bottom} fill="rgba(123,97,255,0.10)" stroke={LINK} strokeWidth={7} strokeDasharray="12 10" />}
    {children}
  </g>
);

/** "12" under the bottom side. */
export const SideLabel: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g opacity={o}>
    <path d={`M ${FX - FR - 34} ${FY - FR} L ${FX - FR - 34} ${FY + FR} M ${FX - FR - 46} ${FY - FR} L ${FX - FR - 22} ${FY - FR} M ${FX - FR - 46} ${FY + FR} L ${FX - FR - 22} ${FY + FR}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" fill="none" />
    <text x={FX - FR - 56} y={FY + 2} textAnchor="end" dominantBaseline="central" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={60} fill={C.ink}>12</text>
  </g>
);

/** Clockwise turn arrow around the centre, outside the square's corners, from angle a0 to a1 (degrees; 0 = right, 90 = down). */
export const TurnArrow: React.FC<{ o: number; a0?: number; a1?: number }> = ({ o, a0 = -80, a1 = -12 }) => {
  if (o <= 0) return null;
  const r = FR + 108;
  const pt = (deg: number, k = r): Pt => [FX + k * Math.cos((deg * Math.PI) / 180), FY + k * Math.sin((deg * Math.PI) / 180)];
  return (
    <g opacity={o} fill="none" stroke={LINK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${P(pt(a0))} A ${r} ${r} 0 0 1 ${P(pt(a1))}`} />
      <path d={`M ${P(pt(a1 - 6, r - 20))} L ${P(pt(a1))} L ${P(pt(a1 - 6, r + 20))}`} />
    </g>
  );
};

export { Tex, fadeUp, pop };
void useCurrentFrame;
