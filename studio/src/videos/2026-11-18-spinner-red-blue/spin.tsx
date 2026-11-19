import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { C } from '../../lib/theme';

export const RED = '#e5484d';
export const BLUE = '#3b82f6';
export const GRAYW = '#e8eaed';
export const ERRC = '#ef4343';
const rad = (d: number) => (d * Math.PI) / 180;

/** Full-frame SVG layer (1920x1080). */
export const Sv: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

/** Angle (deg, SVG: clockwise from +x) of the start of wedge i (0-based); wedge 0 is centred straight up. */
const a0 = (i: number, n: number) => -90 + (i - 0.5) * (360 / n);
const pt = (cx: number, cy: number, r: number, a: number) => `${cx + r * Math.cos(rad(a))} ${cy + r * Math.sin(rad(a))}`;

/** Sector covering `count` wedges starting at wedge i. */
export const sector = (cx: number, cy: number, r: number, i: number, n: number, count = 1) => {
  const s = a0(i, n), e = s + count * (360 / n);
  return `M ${cx} ${cy} L ${pt(cx, cy, r, s)} A ${r} ${r} 0 ${count * (360 / n) > 180 ? 1 : 0} 1 ${pt(cx, cy, r, e)} Z`;
};
/** Centre of wedge i at radius k*r. */
export const wc = (cx: number, cy: number, r: number, i: number, n: number, k = 0.64): [number, number] => {
  const a = -90 + i * (360 / n);
  return [cx + k * r * Math.cos(rad(a)), cy + k * r * Math.sin(rad(a))];
};

export type Paint = (string | null | { c: string | null; o: number })[];
const paintOf = (p: Paint[number] | undefined): { c: string | null; o: number } => (p && typeof p === 'object' ? p : { c: p ?? null, o: 1 });

/** Paint string helper: 'RB.' -> [RED, BLUE, null]. */
export const P = (s: string): Paint => [...s].map((ch) => (ch === 'R' ? RED : ch === 'B' ? BLUE : null));

type SpinnerProps = {
  cx: number; cy: number; r: number; n?: number; paint?: Paint;
  nums?: (i: number) => number; numSize?: number; numColor?: string;
  pointer?: boolean; o?: number;
  dim?: (i: number) => number;           // grey-out + hatch, 0..1
  ring?: Record<number, string>;          // outline one wedge
  glow?: number[];                        // pulse outline
  glowO?: number;
  clash?: { i: number; o: number } | null; // two wedges i, i+1 red outline + X
  rim?: boolean;
  xs?: number;
};

export const Spinner: React.FC<SpinnerProps> = ({ cx, cy, r, n = 6, paint = [], nums, numSize = 48, numColor, pointer = true, o = 1, dim, ring, glow, glowO = 1, clash, rim = true, xs = 1 }) => {
  const w = Math.max(3, r / 58);
  return (
    <g opacity={o}>
      {range(n).map((i) => {
        const { c, o: po } = paintOf(paint[i]);
        const d = dim ? dim(i) : 0;
        return (
          <g key={i}>
            <path d={sector(cx, cy, r, i, n)} fill={GRAYW} />
            {c && <path d={sector(cx, cy, r, i, n)} fill={c} opacity={po} />}
            {d > 0.01 && (
              <>
                <path d={sector(cx, cy, r, i, n)} fill="#cfd3da" opacity={0.85 * d} />
                <path d={sector(cx, cy, r, i, n)} fill="url(#hatch)" opacity={d} />
              </>
            )}
          </g>
        );
      })}
      {range(n).map((i) => (
        <path key={`b${i}`} d={`M ${cx} ${cy} L ${pt(cx, cy, r, a0(i, n))}`} stroke="#fff" strokeWidth={w} />
      ))}
      {rim && <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeWidth={w} />}
      <circle cx={cx} cy={cy} r={r * 0.06} fill="#fff" />
      {nums &&
        range(n).map((i) => {
          const v = nums(i);
          if (v < 0.01) return null;
          const [x, y] = wc(cx, cy, r, i, n);
          const { c } = paintOf(paint[i]);
          return (
            <text key={`n${i}`} x={x} y={y + numSize * 0.36} textAnchor="middle" fontSize={numSize} fontWeight={900} fill={numColor ?? (c ? '#fff' : C.ink)} opacity={v} style={{ transform: `translate(0, ${(1 - v) * 6}px)` }}>
              {i + 1}
            </text>
          );
        })}
      {ring && Object.entries(ring).map(([k, col]) => <path key={`r${k}`} d={sector(cx, cy, r, +k, n)} fill="none" stroke={col} strokeWidth={w * 2.4} strokeLinejoin="round" />)}
      {glow && glowO > 0.01 && glow.map((i) => <path key={`g${i}`} d={sector(cx, cy, r * 0.98, i, n)} fill="none" stroke={C.amber} strokeWidth={w * 2.6} strokeLinejoin="round" opacity={glowO} />)}
      {clash && clash.o > 0.01 && (
        <g opacity={clash.o}>
          <path d={sector(cx, cy, r * 0.985, clash.i, n, 2)} fill="none" stroke="#fff" strokeWidth={w * 5.2} strokeLinejoin="round" />
          <path d={sector(cx, cy, r * 0.985, clash.i, n, 2)} fill="none" stroke={ERRC} strokeWidth={w * 2.8} strokeLinejoin="round" />
          {(() => {
            const a = a0(clash.i + 1, n);
            const [x, y] = [cx + r * 0.7 * Math.cos(rad(a)), cy + r * 0.7 * Math.sin(rad(a))];
            const k = r * 0.13 * xs;
            return (
              <g>
                <circle cx={x} cy={y} r={k * 1.55} fill="#fff" />
                <path d={`M ${x - k} ${y - k} L ${x + k} ${y + k} M ${x + k} ${y - k} L ${x - k} ${y + k}`} stroke={ERRC} strokeWidth={k * 0.6} strokeLinecap="round" />
              </g>
            );
          })()}
        </g>
      )}
      {pointer && <path d={`M ${cx - r * 0.1} ${cy - r - r * 0.2} L ${cx + r * 0.1} ${cy - r - r * 0.2} L ${cx} ${cy - r - r * 0.015} Z`} fill={C.ink} strokeLinejoin="round" stroke={C.ink} strokeWidth={4} />}
    </g>
  );
};

export const Defs: React.FC = () => (
  <defs>
    <pattern id="hatch" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1={0} y1={0} x2={0} y2={16} stroke="#9aa1ad" strokeWidth={5} />
    </pattern>
  </defs>
);

// ---------- strip of squares ----------
export const SQ = 110;
export const GAP = 12;
export const sqx = (x: number, i: number, size = SQ, gap = GAP) => x + i * (size + gap);

export const Strip: React.FC<{
  x: number; y: number; paint: Paint; size?: number; gap?: number; nums?: boolean | ((i: number) => number); numsBelow?: boolean;
  o?: number; numFrom?: number; ring?: Record<number, string>; strike?: number; boxFrom?: number; boxTo?: number; boxColor?: string; labels?: Record<number, string>;
}> = ({ x, y, paint, size = SQ, gap = GAP, nums = false, numsBelow = true, o = 1, numFrom = 1, ring, strike = 0, boxFrom, boxTo, boxColor = C.violet, labels }) => {
  const n = paint.length;
  const total = n * size + (n - 1) * gap;
  return (
    <g opacity={o}>
      {paint.map((p, i) => {
        const { c, o: po } = paintOf(p);
        const v = typeof nums === 'function' ? nums(i) : nums ? 1 : 0;
        return (
          <g key={i}>
            <rect x={sqx(x, i, size, gap)} y={y} width={size} height={size} rx={size * 0.16} fill={GRAYW} />
            {c && <rect x={sqx(x, i, size, gap)} y={y} width={size} height={size} rx={size * 0.16} fill={c} opacity={po} />}
            {labels?.[i] && <text x={sqx(x, i, size, gap) + size / 2} y={y + size * 0.68} textAnchor="middle" fontSize={size * 0.5} fontWeight={900} fill="#fff">{labels[i]}</text>}
            {v > 0.01 && (
              <text x={sqx(x, i, size, gap) + size / 2} y={numsBelow ? y + size + Math.max(40, size * 0.5) + 6 : y + size * 0.68} textAnchor="middle" fontSize={numsBelow ? Math.max(40, size * 0.5) : size * 0.5} fontWeight={800} fill={numsBelow ? C.muted : '#fff'} opacity={v}>
                {i + numFrom}
              </text>
            )}
          </g>
        );
      })}
      {ring && Object.entries(ring).map(([k, col]) => <rect key={k} x={sqx(x, +k, size, gap) - 5} y={y - 5} width={size + 10} height={size + 10} rx={size * 0.2} fill="none" stroke={col} strokeWidth={8} />)}
      {boxFrom !== undefined && boxTo !== undefined && (
        <rect x={sqx(x, boxFrom, size, gap) - 9} y={y - 9} width={(boxTo - boxFrom) * (size + gap) + size + 18} height={size + 18} rx={size * 0.24} fill="none" stroke={boxColor} strokeWidth={8} strokeDasharray="0" />
      )}
      {strike > 0.01 && <line x1={x - 14} y1={y + size / 2} x2={x - 14 + (total + 28) * strike} y2={y + size / 2} stroke={ERRC} strokeWidth={10} strokeLinecap="round" />}
    </g>
  );
};

/** Wedge i (of n, radius r at cx,cy) morphs into square i of a strip at (x, y): p 0 = wedge on the spinner, 1 = square. */
export const Unroll: React.FC<{ cx: number; cy: number; r: number; n: number; x: number; y: number; p: number; paint: Paint; size?: number; gap?: number; nums?: boolean; }> = ({ cx, cy, r, n, x, y, p, paint, size = SQ, gap = GAP, nums = true }) => {
  return (
    <g>
      {range(n).map((i) => {
        const pi = Math.max(0, Math.min(1, (p - i * 0.07) / (1 - 0.07 * (n - 1))));
        const q = pi * pi * (3 - 2 * pi);
        const ang = (i * 360) / n;
        const rot = -(ang > 180 ? ang - 360 : ang) * q;
        const [wx, wy] = wc(cx, cy, r, i, n);
        const sx = sqx(x, i, size, gap) + size / 2, sy = y + size / 2;
        const lx = wx + (sx - wx) * q, ly = wy + (sy - wy) * q;
        const { c } = paintOf(paint[i]);
        return (
          <g key={i} transform={`translate(${lx} ${ly})`}>
            <g transform={`rotate(${rot}) translate(${-wx} ${-wy})`} opacity={1 - Math.max(0, Math.min(1, (q - 0.45) * 3))}>
              <path d={sector(cx, cy, r, i, n)} fill={c ?? GRAYW} stroke="#fff" strokeWidth={4} />
            </g>
            <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={size * 0.16} fill={c ?? GRAYW} opacity={Math.max(0, Math.min(1, (q - 0.3) * 3.5))} />
            {nums && (
              <text x={0} y={size * 0.18} textAnchor="middle" fontSize={48} fontWeight={900} fill={c ? '#fff' : C.ink} opacity={Math.max(0, 1 - q * 2.2)}>
                {i + 1}
              </text>
            )}
          </g>
        );
      })}
      {nums &&
        range(n).map((i) => (
          <text key={`bn${i}`} x={sqx(x, i, size, gap) + size / 2} y={y + size + Math.max(40, size * 0.5) + 6} textAnchor="middle" fontSize={Math.max(40, size * 0.5)} fontWeight={800} fill={C.muted} opacity={Math.max(0, (p * p * (3 - 2 * p) - 0.75) * 4)}>
            {i + 1}
          </text>
        ))}
    </g>
  );
};

/** Little red X mark. */
export const XMark: React.FC<{ x: number; y: number; size?: number; o?: number }> = ({ x, y, size = 30, o = 1 }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={size * 1.5} fill="#fff" />
    <path d={`M ${x - size} ${y - size} L ${x + size} ${y + size} M ${x + size} ${y - size} L ${x - size} ${y + size}`} stroke={ERRC} strokeWidth={size * 0.5} strokeLinecap="round" />
  </g>
);

/** Fades a group in at `start` (negative = already there) and out at `end`. */
export const G: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.01) return null;
  return <g opacity={o}>{children}</g>;
};

/** Arc with an arrowhead (clockwise from angle a to b, degrees), drawn p = 0..1. */
export const ArcArrow: React.FC<{ cx: number; cy: number; R: number; a: number; b: number; color?: string; p?: number; w?: number }> = ({ cx, cy, R, a, b, color = C.ink, p = 1, w = 9 }) => {
  if (p < 0.01) return null;
  const e = a + (b - a) * p;
  const E = [cx + R * Math.cos(rad(e)), cy + R * Math.sin(rad(e))];
  const tx = -Math.sin(rad(e)), ty = Math.cos(rad(e));
  const nx = Math.cos(rad(e)), ny = Math.sin(rad(e));
  const hs = w * 2.4;
  return (
    <g>
      <path d={`M ${cx + R * Math.cos(rad(a))} ${cy + R * Math.sin(rad(a))} A ${R} ${R} 0 ${Math.abs(e - a) > 180 ? 1 : 0} 1 ${E[0]} ${E[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d={`M ${E[0] + tx * hs} ${E[1] + ty * hs} L ${E[0] + nx * hs * 0.8} ${E[1] + ny * hs * 0.8} L ${E[0] - nx * hs * 0.8} ${E[1] - ny * hs * 0.8} Z`} fill={color} />
    </g>
  );
};

/** Spinner (p = 0), strip (p = 1) or the unrolling in between. */
export const Morph: React.FC<{ cx: number; cy: number; r: number; n?: number; x: number; y: number; p: number; paint: Paint; size?: number; gap?: number; o?: number; pointer?: boolean; ring?: Record<number, string>; glow?: number[]; glowO?: number; stripRing?: Record<number, string>; boxFrom?: number; boxTo?: number; numSize?: number; dim?: (i: number) => number }> = ({ cx, cy, r, n = 6, x, y, p, paint: paint0, size = SQ, gap = GAP, o = 1, pointer = true, ring, glow, glowO, stripRing, boxFrom, boxTo, numSize = 48, dim }) => {
  const paint: Paint = range(n).map((i) => paint0[i] ?? null);
  if (p < 0.001) return <Spinner cx={cx} cy={cy} r={r} n={n} paint={paint} nums={() => 1} numSize={numSize} pointer={pointer} o={o} ring={ring} glow={glow} glowO={glowO} dim={dim} />;
  if (p > 0.999) return <g opacity={o}><Strip x={x} y={y} paint={paint} size={size} gap={gap} nums ring={stripRing} boxFrom={boxFrom} boxTo={boxTo} /></g>;
  return <g opacity={o}><Unroll cx={cx} cy={cy} r={r} n={n} x={x} y={y} p={p} paint={paint} size={size} gap={gap} /></g>;
};
