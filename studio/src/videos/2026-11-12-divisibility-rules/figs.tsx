import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMBER, GREEN, SLATE, css, P_GREEN, T } from './blocks';

const NAMES = ['thousands', 'hundreds', 'tens', 'ones'];
const W = [290, 280, 190, 190];
const GAP = 14;
export const headerX = (i: number, x0: number) => x0 + W.slice(0, i).reduce((a, b) => a + b + GAP, 0);

/** Place-value header. grey[i]: greyed "made of ..." with a green check; amb[i]: boxed amber (the small piece); signs[i]: amber sign under the cell. */
export const PlaceHeader: React.FC<{ x: number; y: number; o?: number; grey?: number[]; amb?: number[]; signs?: { text: string; o: number }[]; size?: number }> = ({ x, y, o = 1, grey = [0, 0, 0, 0], amb = [0, 0, 0, 0], signs, size = 48 }) => {
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: GAP, opacity: o }}>
      {NAMES.map((n, i) => (
        <div key={n} style={{ position: 'relative', width: W[i], height: 84, boxSizing: 'border-box', borderRadius: 20, border: `${4 + amb[i]}px solid ${amb[i] > 0.5 ? AMBER : C.line}`, background: amb[i] > 0.5 ? 'rgba(245,159,10,0.16)' : grey[i] > 0.5 ? '#eceff5' : C.card, color: grey[i] > 0.5 ? '#9aa0ad' : C.ink, fontSize: size, fontWeight: 900, fontFamily: NUNITO, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          {n}
          {grey[i] > 0.5 && (
            <svg width={38} height={38} viewBox="0 0 54 54">
              <circle cx={27} cy={27} r={27} fill={GREEN} />
              <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          {signs?.[i] && signs[i].o > 0 && (
            <div style={{ position: 'absolute', left: 0, right: 0, top: 84, textAlign: 'center', fontSize: 100, lineHeight: 1.1, fontWeight: 900, color: AMBER, opacity: signs[i].o, transform: `scale(${0.6 + 0.4 * signs[i].o})` }}>{signs[i].text}</div>
          )}
        </div>
      ))}
    </div>
  );
};

/** Isometric box (the only 3D drawing): front face s x s, depth offset d. split = 0..1 draws the mid-lines into eight cubes. */
export const IsoBox: React.FC<{ x0: number; y0: number; s: number; d: number; tint?: number; split?: number; label?: string; labelO?: number; o?: number }> = ({ x0, y0, s, d, tint = 0, split = 0, label, labelO = 1, o = 1 }) => {
  if (o <= 0) return null;
  const front = `${x0},${y0} ${x0 + s},${y0} ${x0 + s},${y0 + s} ${x0},${y0 + s}`;
  const top = `${x0},${y0} ${x0 + d},${y0 - d} ${x0 + s + d},${y0 - d} ${x0 + s},${y0}`;
  const right = `${x0 + s},${y0} ${x0 + s + d},${y0 - d} ${x0 + s + d},${y0 + s - d} ${x0 + s},${y0 + s}`;
  const fill = (shade: number) => css([232 + (12 - 232) * tint * shade, 237 + (194 - 237) * tint * shade, 245 + (129 - 245) * tint * shade, 1]);
  const L = { stroke: '#fff', strokeWidth: 7 * split, strokeLinecap: 'round' as const };
  return (
    <g opacity={o}>
      <polygon points={top} fill={fill(0.6)} stroke={tint > 0 ? GREEN : SLATE} strokeWidth={3} strokeLinejoin="round" />
      <polygon points={right} fill={fill(0.8)} stroke={tint > 0 ? GREEN : SLATE} strokeWidth={3} strokeLinejoin="round" />
      <polygon points={front} fill={fill(1)} stroke={tint > 0 ? GREEN : SLATE} strokeWidth={3} strokeLinejoin="round" />
      {split > 0 && (
        <g>
          <line x1={x0 + s / 2} x2={x0 + s / 2} y1={y0} y2={y0 + s} {...L} />
          <line x1={x0} x2={x0 + s} y1={y0 + s / 2} y2={y0 + s / 2} {...L} />
          <line x1={x0 + d / 2} x2={x0 + s + d / 2} y1={y0 - d / 2} y2={y0 - d / 2} {...L} />
          <line x1={x0 + s / 2} x2={x0 + s / 2 + d} y1={y0} y2={y0 - d} {...L} />
          <line x1={x0 + s} x2={x0 + s + d} y1={y0 + s / 2} y2={y0 + s / 2 - d} {...L} />
          <line x1={x0 + s + d / 2} x2={x0 + s + d / 2} y1={y0 - d / 2} y2={y0 + s - d / 2} {...L} />
        </g>
      )}
      {label && (
        <text x={x0 + s / 4} y={y0 + (s * 3) / 4} fontSize={52} fontWeight={900} fontFamily={NUNITO} fill="#06694a" textAnchor="middle" dominantBaseline="central" opacity={labelO}>
          {label}
        </text>
      )}
    </g>
  );
};

/** Hundred-flat thumbnail row cell with quarter lines (L2 of proof2). */
export const MiniFlat: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x} y={y} width={s} height={s} fill={css(P_GREEN.fill)} stroke={GREEN} strokeWidth={3} />
      <line x1={x + s / 2} x2={x + s / 2} y1={y} y2={y + s} stroke="#fff" strokeWidth={4} />
      <line x1={x} x2={x + s} y1={y + s / 2} y2={y + s / 2} stroke="#fff" strokeWidth={4} />
    </g>
  );
