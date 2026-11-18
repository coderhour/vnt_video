import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { ZH_FONT } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, GRN, tA, tN, tR } from './parts';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const ARC = '#0a9a67';

// ---------------------------------------------------------------- Figure Q: the halving square
export type R4 = [number, number, number, number];
/** Piece k (0-based) of the halving square, maths coords y up. Odd piece = left half of what is left, even = top half. */
export const qPiece = (k: number): R4 => {
  let [x0, y0, x1, y1] = [0, 0, 1, 1];
  for (let i = 0; i <= k; i++) {
    if (i % 2 === 0) {
      const xm = (x0 + x1) / 2;
      if (i === k) return [x0, y0, xm, y1];
      x0 = xm;
    } else {
      const ym = (y0 + y1) / 2;
      if (i === k) return [x0, ym, x1, y1];
      y1 = ym;
    }
  }
  return [x0, y0, x1, y1];
};
/** The unshaded part after n pieces (always the bottom-right rectangle touching (1,0)). */
export const qRem = (n: number): R4 => {
  let [x0, y0, x1, y1] = [0, 0, 1, 1];
  for (let i = 0; i < n; i++) {
    if (i % 2 === 0) x0 = (x0 + x1) / 2;
    else y1 = (y0 + y1) / 2;
  }
  return [x0, y0, x1, y1];
};
export const qPx = (r: R4, ox: number, oy: number, S: number) => ({ x: ox + r[0] * S, y: oy + (1 - r[3]) * S, w: (r[2] - r[0]) * S, h: (r[3] - r[1]) * S });

export const QFig: React.FC<{
  ox: number;
  oy: number;
  S: number;
  starts: number[]; // frame each piece appears (index = piece)
  hl?: (k: number) => number; // 0..1 highlight pulse per piece
  glow?: number; // 0..1 whole-square glow
  gapN?: number; // show the unshaded gap after n pieces
  gapO?: number;
  labels?: number[]; // start frames for the labels 1/2, 1/4, 1/8 inside P1, P2, P3
  labOut?: number;
  op?: number;
}> = ({ ox, oy, S, starts, hl, glow = 0, gapN, gapO = 0, labels, labOut, op = 1 }) => {
  const f = useCurrentFrame();
  const labs = ['\\dfrac12', '\\dfrac14', '\\dfrac18'];
  return (
    <g opacity={op}>
      {starts.map((s, k) => {
        const p = ease(f, s, 8);
        if (p <= 0) return null;
        const q = qPx(qPiece(k), ox, oy, S);
        const h = hl ? hl(k) : 0;
        return (
          <g key={k} opacity={p}>
            <rect x={q.x} y={q.y} width={q.w} height={q.h} fill={C.primary} fillOpacity={k % 2 === 0 ? 0.55 : 0.3} stroke={h > 0 ? C.ink : ARC} strokeWidth={2 + 5 * h} />
            {h > 0 && <rect x={q.x} y={q.y} width={q.w} height={q.h} fill="#fff" fillOpacity={0.35 * h} />}
          </g>
        );
      })}
      {gapN !== undefined && gapO > 0 && (() => {
        const q = qPx(qRem(gapN), ox, oy, S);
        return <rect x={q.x + 2} y={q.y + 2} width={q.w - 4} height={q.h - 4} fill={C.red} fillOpacity={0.1 * gapO} stroke={C.red} strokeWidth={5} strokeDasharray="14 9" opacity={gapO} />;
      })()}
      <rect x={ox} y={oy} width={S} height={S} fill="none" stroke={C.ink} strokeWidth={4} />
      {glow > 0 && (
        <>
          <rect x={ox - 6} y={oy - 6} width={S + 12} height={S + 12} fill="none" stroke={C.primary} strokeWidth={26} opacity={0.22 * glow} rx={8} />
          <rect x={ox - 6} y={oy - 6} width={S + 12} height={S + 12} fill="none" stroke={C.primary} strokeWidth={9} opacity={glow} rx={8} />
        </>
      )}
      {labels &&
        labs.map((t, k) => {
          const q = qPx(qPiece(k), ox, oy, S);
          const o = ease(f, labels[k], 8) * (labOut === undefined ? 1 : 1 - ease(f, labOut, 8));
          if (o <= 0) return null;
          return (
            <foreignObject key={k} x={q.x} y={q.y} width={q.w} height={q.h} opacity={o}>
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
                <Tex tex={t} size={Math.min(56, S / 11)} />
              </div>
            </foreignObject>
          );
        })}
    </g>
  );
};

// ---------------------------------------------------------------- Figure R: number cells
export const CW = 180;
export const CH = 110;
export const colX = (k: number) => 160 + 220 * k;

export const Cell: React.FC<{
  x: number;
  y: number;
  tex: string;
  tex2?: string; // morph target
  m?: number; // 0..1 morph progress
  w?: number;
  h?: number;
  size?: number;
  o?: number;
  edge?: string;
  edgeW?: number;
  fill?: string;
  strike?: number;
  color?: string;
}> = ({ x, y, tex, tex2, m = 0, w = CW, h = CH, size = 64, o = 1, edge = C.line, edgeW = 4, fill = C.card, strike = 0, color }) => {
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o * (1 - 0.55 * strike), background: fill, border: `${edgeW}px solid ${edge}`, borderRadius: 22, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <span style={{ position: 'absolute', opacity: 1 - m, whiteSpace: 'nowrap', transform: `translateY(${-m * 14}px)` }}>
        <Tex tex={tex} size={size} color={color} />
      </span>
      {tex2 !== undefined && (
        <span style={{ position: 'absolute', opacity: m, whiteSpace: 'nowrap', transform: `translateY(${(1 - m) * 14}px)` }}>
          <Tex tex={tex2} size={size} color={color} />
        </span>
      )}
      {strike > 0 && <span style={{ position: 'absolute', left: 10, top: '50%', height: 8, width: `calc(${strike * 100}% - 20px)`, background: C.red, borderRadius: 4 }} />}
    </div>
  );
};

/** Hop arc between two x positions above y (SVG), with a label. */
export const Hop: React.FC<{ x0: number; x1: number; y: number; label: string; o?: number; glow?: number; color?: string; count?: string }> = ({ x0, x1, y, label, o = 1, glow = 0, color = AMB, count }) => {
  if (o <= 0) return null;
  const mx = (x0 + x1) / 2;
  const top = y - 70;
  return (
    <g opacity={o}>
      <path d={`M ${x0} ${y} Q ${mx} ${top - 30} ${x1} ${y}`} fill="none" stroke={color} strokeWidth={6 + 5 * glow} strokeLinecap="round" opacity={0.55 + 0.45 * glow} />
      <path d={`M ${x1 - 22} ${y - 20} L ${x1} ${y} L ${x1 - 26} ${y + 4}`} fill="none" stroke={color} strokeWidth={6 + 3 * glow} strokeLinecap="round" strokeLinejoin="round" />
      <text x={mx} y={top - 52} fontFamily={ZH_FONT} fontWeight={900} fontSize={46} textAnchor="middle" fill={color}>{label}</text>
      {count && (
        <g>
          <circle cx={mx} cy={top - 8} r={25} fill={C.blue} />
          <text x={mx} y={top - 7} fontFamily={ZH_FONT} fontWeight={900} fontSize={34} textAnchor="middle" dominantBaseline="central" fill="#fff">{count}</text>
        </g>
      )}
    </g>
  );
};

/** Curly brace (SVG) from x0 to x1 at y; dir -1 = opens up (label above), 1 = label below. */
export const Brace: React.FC<{ x0: number; x1: number; y: number; dir?: 1 | -1; color?: string; o?: number; label?: string; lsize?: number }> = ({ x0, x1, y, dir = -1, color = GRN, o = 1, label, lsize = 56 }) => {
  if (o <= 0) return null;
  const m = (x0 + x1) / 2;
  const yb = y + dir * 20;
  const yt = y + dir * 44;
  return (
    <g opacity={o}>
      <path d={`M ${x0} ${y} Q ${x0} ${yb} ${x0 + 20} ${yb} H ${m - 20} Q ${m} ${yb} ${m} ${yt} Q ${m} ${yb} ${m + 20} ${yb} H ${x1 - 20} Q ${x1} ${yb} ${x1} ${y}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      {label && (
        <text x={m} y={yt + dir * 40} fontFamily={ZH_FONT} fontWeight={900} fontSize={lsize} textAnchor="middle" dominantBaseline="central" fill={color}>{label}</text>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- Figure T: squares in the triangle
export const TS = 64; // px per unit
export const TO: [number, number] = [140, 780];
export const tp = (x: number, y: number): [number, number] => [TO[0] + x * TS, TO[1] - y * TS];
/** Square k (0-based): side 4/3^k, stacked on the left leg. */
export const tSq = (k: number): R4 => {
  let y = 0;
  for (let i = 0; i < k; i++) y += 4 / 3 ** i;
  const s = 4 / 3 ** k;
  return [0, y, s, y + s];
};
export const TriFig: React.FC<{ nSq: number; sqStarts?: number[]; hlSq?: (k: number) => number; tri?: number; grey?: number; op?: number; fillOp?: number; sqLabels?: boolean }> = ({ nSq, sqStarts, hlSq, tri = 1, grey = 0, op = 1, fillOp = 1 }) => {
  const f = useCurrentFrame();
  const T = tp(0, 6);
  const O = tp(0, 0);
  const E = tp(12, 0);
  const d = `M ${O[0]} ${O[1]} L ${T[0]} ${T[1]} L ${E[0]} ${E[1]} Z`;
  return (
    <g opacity={op}>
      {grey > 0 && <path d={d} fill="#94a3b8" fillOpacity={0.22 * grey} />}
      {Array.from({ length: nSq }, (_, k) => {
        const p = sqStarts ? ease(f, sqStarts[k], 12) : 1;
        if (p <= 0) return null;
        const q = tSq(k);
        const a = tp(q[0], q[3]);
        const wpx = (q[2] - q[0]) * TS * p;
        const hpx = (q[3] - q[1]) * TS * p;
        const bot = tp(q[0], q[1]);
        const h = hlSq ? hlSq(k) : 0;
        return <rect key={k} x={a[0]} y={bot[1] - hpx} width={wpx} height={hpx} fill={C.primary} fillOpacity={(0.3 + 0.3 * h) * fillOp} stroke={h > 0 ? ARC : '#2f9d77'} strokeWidth={2 + 4 * h} />;
      })}
      <path d={d} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeDasharray={1} pathLength={1} strokeDashoffset={1 - tri} />
      {tri > 0.95 && <path d={`M ${O[0] + 28} ${O[1]} V ${O[1] - 28} H ${O[0]}`} fill="none" stroke={C.ink} strokeWidth={4} />}
    </g>
  );
};

// ---------------------------------------------------------------- misc
export const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number; children: React.ReactNode }> = ({ x, y, size = 52, color = C.ink, o = 1, anchor = 'middle', weight = 900, children }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fontFamily={ZH_FONT} fontWeight={weight} fontSize={size} fill={color} opacity={o} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {children}
    </text>
  );

export const T_NTH = `{\\color{#7b61ff}a}\\,{\\color{#f59f0a}r}^{{\\color{#3c83f6}n}-1}`;
export const T_SUM = `${'{\\color{#0cc281}S_n}'} = ${tA()}\\cdot\\dfrac{${tR()}^{${tN()}} - 1}{${tR()} - 1}`;
export const T_INF = `{\\color{#0cc281}S_\\infty} = \\dfrac{${tA()}}{1 - ${tR()}}`;
