import { ease } from '../../lib/anim';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { GRN, VIO } from './parts';

export const AMB = C.amber;
export const BG = C.bg;
export const INK = C.ink;
export const RED = C.red;

export const prog = (f: number, a: number, b: number) => ease(f, a, Math.max(2, b - a));
export const bump = (f: number, a: number, b: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a))));

export const LabT: React.FC<{ p: Pt; text: string; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number }> = ({ p, text, color = INK, size = 52, anchor = 'middle', o = 1 }) => {
  if (o <= 0.01) return null;
  return (
    <text x={p[0]} y={p[1]} fontSize={size} fontWeight={800} fill={color} textAnchor={anchor} opacity={o} stroke={BG} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
      {text}
    </text>
  );
};

export type Tri = [Pt, Pt, Pt];
/** Off-scale schematic: vertex 0 = smallest angle (x), 1 = middle, 2 = biggest (5x). */
export const SCH: Tri = [[250, 650], [900, 650], [600, 250]];

const rad = (d: number) => (d * Math.PI) / 180;
/** Triangle with the given angles (deg) at vertex 0, 1, 2, base 0-1 on the bottom, fitted into the box. */
export const trueTri = (ang: [number, number, number], box: { x0: number; x1: number; y0: number; y1: number }): Tri => {
  const [a, b, c] = ang;
  const ac = Math.sin(rad(b)) / Math.sin(rad(c));
  const cx = ac * Math.cos(rad(a));
  const cy = -ac * Math.sin(rad(a));
  const minx = Math.min(0, cx), maxx = Math.max(1, cx);
  const s = Math.min((box.x1 - box.x0) / (maxx - minx), (box.y1 - box.y0) / -cy);
  const ox = (box.x0 + box.x1) / 2 - ((minx + maxx) / 2) * s;
  const oy = (box.y0 + box.y1) / 2 - (cy / 2) * s;
  return [[ox, oy], [ox + s, oy], [ox + cx * s, oy + cy * s]];
};

const unit = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const COLS = [VIO, INK, GRN];

/** Triangle with an arc + label at each vertex (labels sit outside the corner). */
export const TriFig: React.FC<{
  tri: Tri;
  labels: [string, string, string];
  o?: number;
  arcO?: [number, number, number];
  labO?: [number, number, number];
  labColor?: [string, string, string];
  labSize?: number;
  flash?: number;
  labD?: number;
}> = ({ tri, labels, o = 1, arcO = [0, 0, 0], labO = [0, 0, 0], labColor = COLS as unknown as [string, string, string], labSize = 64, flash = 0, labD = 1.3 }) => {
  if (o <= 0.01) return null;
  return (
    <g opacity={o}>
      <polygon points={tri.map((p) => p.join(',')).join(' ')} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {tri.map((V, k) => {
        const P = tri[(k + 1) % 3], Q = tri[(k + 2) % 3];
        const dP = unit(V, P), dQ = unit(V, Q);
        const r = 72;
        const p1: Pt = [V[0] + r * dP[0], V[1] + r * dP[1]];
        const p2: Pt = [V[0] + r * dQ[0], V[1] + r * dQ[1]];
        const sweep = dP[0] * dQ[1] - dP[1] * dQ[0] > 0 ? 1 : 0;
        const bx = dP[0] + dQ[0], by = dP[1] + dQ[1];
        const bl = Math.hypot(bx, by) || 1;
        const bis: Pt = [bx / bl, by / bl];
        const d = labSize * labD;
        const lp: Pt = [V[0] - bis[0] * d, V[1] - bis[1] * d + 18];
        const anchor = bis[0] > 0.25 ? 'end' : bis[0] < -0.25 ? 'start' : 'middle';
        const fl = k === 1 ? 0 : flash;
        return (
          <g key={k}>
            {arcO[k] > 0.01 && (
              <g opacity={arcO[k]}>
                <path d={`M ${V[0]} ${V[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${sweep} ${p2[0]} ${p2[1]} Z`} fill={COLS[k]} opacity={0.22 + 0.3 * fl} />
                <path d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${sweep} ${p2[0]} ${p2[1]}`} fill="none" stroke={COLS[k]} strokeWidth={7 + 7 * fl} strokeLinecap="round" />
              </g>
            )}
            <LabT p={lp} text={labels[k]} color={labColor[k]} size={labSize} anchor={anchor} o={labO[k]} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- number line (x from 14 to 28) ----------
export const NX = (n: number) => 230 + (n - 14) * 110;
export const NumLine: React.FC<{ y: number; o?: number }> = ({ y, o = 1 }) => {
  if (o <= 0.01) return null;
  const ns = Array.from({ length: 15 }, (_, i) => 14 + i);
  return (
    <g opacity={o}>
      <line x1={NX(14) - 50} y1={y} x2={NX(28) + 50} y2={y} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {ns.map((n) => (
        <g key={n}>
          <line x1={NX(n)} y1={y - 14} x2={NX(n)} y2={y + 14} stroke={INK} strokeWidth={5} />
          <text x={NX(n)} y={y + 80} fontSize={48} fontWeight={800} fill={INK} textAnchor="middle">{n}</text>
        </g>
      ))}
    </g>
  );
};

export const NDot: React.FC<{ n: number; y: number; color: string; o?: number; hollow?: boolean; cross?: boolean; ring?: number; r?: number }> = ({ n, y, color, o = 1, hollow, cross, ring = 0, r = 24 }) => {
  if (o <= 0.01) return null;
  const x = NX(n);
  return (
    <g opacity={o}>
      {ring > 0.01 && <circle cx={x} cy={y} r={r + 16} fill="none" stroke={AMB} strokeWidth={9} opacity={ring} />}
      <circle cx={x} cy={y} r={r} fill={hollow ? BG : color} stroke={color} strokeWidth={hollow ? 7 : 0} strokeDasharray={hollow ? '10 8' : undefined} />
      {cross && <path d={`M ${x - 17} ${y - 98} L ${x + 17} ${y - 64} M ${x + 17} ${y - 98} L ${x - 17} ${y - 64}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />}
    </g>
  );
};

export const NBar: React.FC<{ y: number; a: number; b: number; p: number; color?: string }> = ({ y, a, b, p, color = GRN }) => {
  if (p <= 0.01) return null;
  return <rect x={NX(a) - 24} y={y - 24} width={(NX(b) - NX(a) + 48) * p} height={48} rx={24} fill={color} opacity={0.35} />;
};
