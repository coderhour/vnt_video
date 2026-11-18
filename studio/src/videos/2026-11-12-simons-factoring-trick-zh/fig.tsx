import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMB, BLU, GRN, VIO } from './parts';

export type Part = [string, string];
const INK = C.ink;
const GREY = '#eef0f6';
const AMB_SOFT = 'rgba(245,159,10,0.16)';
const XS = 5; // x
const YS = 3; // y
const AS = 2; // a
const BS = 1.5; // b

/** Centred multi-colour svg text. */
export const Lab: React.FC<{ x: number; y: number; parts: Part[]; size: number; o?: number; anchor?: 'middle' | 'start' | 'end'; rot?: number }> = ({ x, y, parts, size, o = 1, anchor = 'middle', rot = 0 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fontFamily={ZH_FONT} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" opacity={o} paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
      {parts.map(([t, c], i) => (
        <tspan key={i} fill={c}>{t}</tspan>
      ))}
    </text>
  );

export const P_X: Part[] = [['x', BLU]];
export const P_Y: Part[] = [['y', GRN]];
export const P_A: Part[] = [['a', VIO]];
export const P_B: Part[] = [['b', AMB]];
const P_XY: Part[] = [['x', BLU], ['y', GRN]];
const P_AX: Part[] = [['a', VIO], ['x', BLU]];
const P_BY: Part[] = [['b', AMB], ['y', GRN]];
const P_AB: Part[] = [['a', VIO], ['b', AMB]];

export type FigPProps = {
  ox: number;
  oy: number;
  k: number;
  /** R0 draw progress; r1, r2, r3 arrival progress (1 = landed). */
  r0?: number;
  r1?: number;
  r2?: number;
  r3?: number;
  /** edge labels (opacity) */
  lx?: number;
  ly?: number;
  la?: number;
  lb?: number;
  /** piece labels (opacity) */
  p0?: number;
  p1?: number;
  p2?: number;
  p3?: number;
  /** dashed missing corner (opacity), its "?" (opacity) */
  dash?: number;
  q?: number;
  /** L-shape glow, outer rectangle glow, corner edges lit, braces regroup the outer labels */
  lglow?: number;
  oglow?: number;
  cedge?: number;
  brace?: number;
  /** extra pulse around the ab corner */
  c3?: number;
  /** per-piece green glow (R0..R3) */
  lit?: [number, number, number, number];
  aText?: Part[];
  bText?: Part[];
  cText?: Part[];
  /** hide the whole figure by this opacity */
  o?: number;
  /** override label sizes */
  es?: number;
  ps?: number;
  /** a big "x + b" / "y + a" brace label size */
  bs?: number;
  /** put the "y + a" brace label vertically (narrow layouts) */
  vert?: boolean;
};

const ez = (p: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);

export const FigP: React.FC<FigPProps> = ({
  ox, oy, k,
  r0 = 0, r1 = 0, r2 = 0, r3 = 0,
  lx = 0, ly = 0, la = 0, lb = 0,
  p0 = 0, p1 = 0, p2 = 0, p3 = 0,
  dash = 0, q = 0, lglow = 0, oglow = 0, cedge = 0, brace = 0, c3 = 0,
  lit = [0, 0, 0, 0], aText = P_A, bText = P_B, cText = P_AB, o = 1,
  es = k >= 100 ? 56 : 48, ps = k >= 100 ? 64 : 48, bs = k >= 100 ? 56 : 48, vert = false,
}) => {
  if (o <= 0) return null;
  const U = (u: number) => ox + k * u;
  const V = (v: number) => oy - k * v;
  const sc = k / 110;
  const e0 = ez(r0);
  const e1 = ez(r1);
  const e2 = ez(r2);
  const e3 = ez(r3);
  const rect = (u0: number, v0: number, u1: number, v1: number, dx = 0, dy = 0) => ({ x: U(u0) + dx, y: V(v1) + dy, width: k * (u1 - u0), height: k * (v1 - v0) });
  const R0 = rect(0, 0, XS, YS);
  const R1 = rect(0, YS, XS, YS + AS, 0, -120 * sc * (1 - e1));
  const R2 = rect(XS, 0, XS + BS, YS, 330 * sc * (1 - e2), 0);
  const R3 = rect(XS, YS, XS + BS, YS + AS, 0, -120 * sc * (1 - e3));
  const glowLine = { fill: 'none', strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const lShape = `M ${U(0)} ${V(0)} H ${U(XS + BS)} V ${V(YS)} H ${U(XS)} V ${V(YS + AS)} H ${U(0)} Z`;
  const cy = (v0: number, v1: number) => V((v0 + v1) / 2);
  const botY = oy + 14 * sc + es * 0.6 + 6;
  const leftX = ox - 26;
  const bw = 1 - brace; // plain edge labels fade as the braces take over
  const tick = (x1: number, y1: number, x2: number, y2: number, o2: number) => (o2 > 0 ? <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={o2} /> : null);
  const bracket = (x0: number, x1: number, y: number, dir: 1 | -1) => `M ${x0} ${y} v ${14 * dir} H ${(x0 + x1) / 2 - 12} l 12 ${10 * dir} l 12 ${-10 * dir} H ${x1} v ${-14 * dir}`;
  const vbracket = (y0: number, y1: number, x: number) => `M ${x} ${y0} h -14 V ${(y0 + y1) / 2 - 12} l -10 12 l 10 12 V ${y1} h 14`;
  return (
    <g opacity={o}>
      <defs>
        <pattern id="sfft-hatch" patternUnits="userSpaceOnUse" width={28} height={28} patternTransform="rotate(45)">
          <rect x={0} y={0} width={14} height={28} fill={VIO} opacity={0.35} />
          <rect x={14} y={0} width={14} height={28} fill={AMB} opacity={0.35} />
        </pattern>
      </defs>
      {/* glows behind the pieces */}
      {oglow > 0 && <rect {...rect(0, 0, XS + BS, YS + AS)} fill="none" stroke={GRN} strokeWidth={16} strokeLinejoin="round" opacity={0.35 * oglow} />}
      {lglow > 0 && <path d={lShape} {...glowLine} stroke={GRN} strokeWidth={16} opacity={0.4 * lglow} />}
      {lit.map((l, i) => (l > 0 ? <rect key={i} {...[R0, R1, R2, R3][i]} fill="none" stroke={GRN} strokeWidth={14} opacity={0.5 * l} /> : null))}
      {/* pieces */}
      {r0 > 0 && (
        <g opacity={Math.min(1, r0 * 3)}>
          <rect {...R0} fill={GREY} opacity={e0} />
          <rect {...R0} fill="none" stroke={INK} strokeWidth={3} strokeDasharray={`${(R0.width + R0.height) * 2}`} strokeDashoffset={(R0.width + R0.height) * 2 * (1 - Math.min(1, r0 * 1.6))} />
        </g>
      )}
      {r1 > 0 && (
        <g opacity={Math.min(1, e1 * 2.2)}>
          <rect {...R1} fill={C.violetSoft} stroke={VIO} strokeWidth={3} />
        </g>
      )}
      {r2 > 0 && (
        <g opacity={Math.min(1, e2 * 2.2)}>
          <rect {...R2} fill={AMB_SOFT} stroke={AMB} strokeWidth={3} />
        </g>
      )}
      {r3 > 0 && (
        <g opacity={Math.min(1, e3 * 2.2)}>
          <rect {...R3} fill="url(#sfft-hatch)" stroke={INK} strokeWidth={3} />
        </g>
      )}
      {c3 > 0 && <rect {...rect(XS, YS, XS + BS, YS + AS)} fill="none" stroke={GRN} strokeWidth={14} opacity={0.6 * c3} />}
      {/* the missing corner */}
      {dash > 0 && <rect {...rect(XS, YS, XS + BS, YS + AS)} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="14 10" opacity={dash * (1 - Math.min(1, r3 * 4))} />}
      {q > 0 && <Lab x={U(XS + BS / 2)} y={cy(YS, YS + AS)} parts={[['?', INK]]} size={Math.round(90 * Math.max(0.6, sc))} o={q * (1 - Math.min(1, r3 * 4))} />}
      {/* corner edges (b along top and bottom, a along the sides) */}
      {cedge > 0 && (
        <g opacity={cedge} strokeWidth={10} strokeLinecap="round">
          <line x1={U(XS)} y1={V(YS)} x2={U(XS + BS)} y2={V(YS)} stroke={AMB} />
          <line x1={U(XS)} y1={V(YS + AS)} x2={U(XS + BS)} y2={V(YS + AS)} stroke={AMB} />
          <line x1={U(XS)} y1={V(YS)} x2={U(XS)} y2={V(YS + AS)} stroke={VIO} />
          <line x1={U(XS + BS)} y1={V(YS)} x2={U(XS + BS)} y2={V(YS + AS)} stroke={VIO} />
        </g>
      )}
      {cedge > 0 && <Lab x={U(XS + BS / 2)} y={V(YS + AS) - 38} parts={P_B} size={es} o={cedge} />}
      {cedge > 0 && <Lab x={U(XS + BS) + 30} y={cy(YS, YS + AS)} parts={P_A} size={es} o={cedge} anchor="start" />}
      {/* piece labels */}
      <Lab x={U(XS / 2)} y={cy(0, YS)} parts={P_XY} size={ps} o={p0 * e0} />
      <Lab x={U(XS / 2)} y={cy(YS, YS + AS)} parts={P_AX} size={ps} o={p1 * e1} />
      <Lab x={U(XS + BS / 2)} y={cy(0, YS)} parts={P_BY} size={ps} o={p2 * e2} />
      <Lab x={U(XS + BS / 2)} y={cy(YS, YS + AS)} parts={cText} size={ps} o={p3 * e3} />
      {/* edge ticks */}
      {tick(U(XS), V(0) + 4, U(XS), V(0) + 20, Math.min(lx, lb) * bw)}
      {tick(U(0) - 4, V(YS), U(0) - 20, V(YS), Math.min(ly, la) * bw)}
      {/* edge labels */}
      <Lab x={U(XS / 2)} y={botY} parts={P_X} size={es} o={lx * bw} />
      <Lab x={U(XS + BS / 2)} y={botY} parts={bText} size={es} o={lb * bw} />
      <Lab x={leftX} y={cy(0, YS)} parts={P_Y} size={es} o={ly * bw} anchor="end" />
      <Lab x={leftX} y={cy(YS, YS + AS)} parts={aText} size={es} o={la * bw} anchor="end" />
      {/* braces: the whole width x + b, the whole height y + a */}
      {brace > 0 && (
        <g opacity={brace}>
          <path d={bracket(U(0), U(XS + BS), V(0) + 10, 1)} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <path d={vbracket(V(YS + AS), V(0), U(0) - 10)} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <Lab x={U((XS + BS) / 2)} y={V(0) + 40 + bs * 0.55} parts={[['x', BLU], [' + ', INK], ['b', AMB]]} size={bs} />
          {vert ? <Lab x={U(0) - 56} y={cy(0, YS + AS)} parts={[['y', GRN], [' + ', INK], ['a', VIO]]} size={bs} rot={-90} /> : <Lab x={U(0) - 44} y={cy(0, YS + AS)} parts={[['y', GRN], [' + ', INK], ['a', VIO]]} size={bs} anchor="end" />}
        </g>
      )}
    </g>
  );
};

/** Sizes of the figure in px for layout: width and height at unit k. */
export const figW = (k: number) => 6.5 * k;
export const figH = (k: number) => 5 * k;
