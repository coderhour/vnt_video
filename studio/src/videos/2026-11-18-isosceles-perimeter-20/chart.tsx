import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { C } from '../../lib/theme';
import { ERR, OK } from './parts';

// The legs x base dot chart: column = length of the two equal sides, row = base.
export const X0 = 880;
export const DX = 100;
export const Y0 = 745;
export const DY = 33;
export const cx = (L: number) => X0 + (L - 1) * DX;
export const cy = (b: number) => Y0 - (b - 1) * DY;

export const PUR = '#7b61ff';
export const ORG = '#f5a524';
export const GRN = OK;
export const GREYBLUE = '#9db4e0';

export type D = { L: number; b: number; c: string; s: number; e?: number; r?: number; c2?: string; s2?: number; hollow?: boolean; o?: number };

/** One column of dots b = from..to, popping in one at a time (`step` frames apart) starting at s. */
export const col = (L: number, to: number, s: number, c: string, step = 3, from = 1, span?: number): D[] => {
  const n = to - from + 1;
  const st = span !== undefined && n > 1 ? span / (n - 1) : step;
  return range(Math.max(0, n)).map((i) => ({ L, b: from + i, c, s: s + Math.round(i * st) }));
};

export type Seg = { L: number; h: number; c: string; s: number; e?: number; o?: number; w?: number; glow?: boolean; dy?: number };
export type ChipT = { L: number; text: string; s: number; e?: number; c?: string; glow?: number; c2?: string; text2?: string; s2?: number };

/** Grid + axes (legs 1..cols, base 1..rows) */
export const Grid: React.FC<{ cols: number; rows: number; s: number; e?: number; extra?: number; hi?: number[]; hiAt?: number; hiEnd?: number }> = ({ cols, rows, s, e, extra = 0, hi = [], hiAt = 0, hiEnd = 99999 }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * (e === undefined ? 1 : 1 - ease(f, e, 10));
  if (o < 0.01) return null;
  const h = ease(f, hiAt, 10) * (1 - ease(f, hiEnd, 10));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {range(cols + extra).flatMap((i) => range(rows).map((j) => <circle key={`${i}-${j}`} cx={cx(i + 1)} cy={cy(j + 1)} r={4.5} fill="#cfd5e3" />))}
        <line x1={X0 - 55} y1={Y0 + 24} x2={cx(cols + extra) + 55} y2={Y0 + 24} stroke="#c4cad6" strokeWidth={3} />
        <line x1={X0 - 55} y1={Y0 + 24} x2={X0 - 55} y2={cy(rows) - 24} stroke="#c4cad6" strokeWidth={3} />
        {hi.map((L) => <circle key={L} cx={cx(L)} cy={Y0 + 50} r={26 * h} fill="none" stroke={PUR} strokeWidth={5} />)}
      </svg>
      {range(cols + extra).map((i) => (
        <div key={i} style={{ position: 'absolute', left: cx(i + 1) - 30, top: Y0 + 32, width: 60, textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted }}>{i + 1}</div>
      ))}
      <div style={{ position: 'absolute', left: X0 - 205, top: Y0 + 30, fontSize: 36, fontWeight: 800, color: C.muted }}>legs →</div>
      <div style={{ position: 'absolute', left: X0 - 215, top: cy(rows) - 52, fontSize: 36, fontWeight: 800, color: C.muted }}>base ↑</div>
      {[1, 5, 9, 13, 17].filter((b) => b <= rows).map((b) => (
        <div key={b} style={{ position: 'absolute', left: X0 - 125, top: cy(b) - 17, width: 56, textAlign: 'right', fontSize: 28, fontWeight: 800, color: '#a3aabb' }}>{b}</div>
      ))}
    </div>
  );
};

export const Dots: React.FC<{ dots: D[]; seg?: Seg[] }> = ({ dots }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {dots.map((d, i) => {
        const p = d.s < 0 ? 1 : pop(f, d.s);
        const out = d.e === undefined ? 1 : 1 - ease(f, d.e, 8);
        const k = p * out;
        if (k <= 0.02) return null;
        const r = (d.r ?? (d.hollow ? 17 : 14)) * Math.min(1.15, k);
        const x = cx(d.L), y = cy(d.b);
        const sw = d.s2 === undefined ? 0 : ease(f, d.s2, 8);
        if (d.hollow) return <circle key={i} cx={x} cy={y} r={r} fill="none" stroke={d.c} strokeWidth={5} strokeDasharray="7 6" opacity={Math.min(1, k) * (d.o ?? 1)} />;
        return (
          <g key={i} opacity={Math.min(1, k) * (d.o ?? 1)}>
            <circle cx={x} cy={y} r={r} fill={d.c} />
            {d.c2 && sw > 0 && <circle cx={x} cy={y} r={r} fill={d.c2} opacity={sw} />}
          </g>
        );
      })}
    </svg>
  );
};

export const Ceils: React.FC<{ segs: Seg[] }> = ({ segs }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {segs.map((g, i) => {
        const o = (g.s < 0 ? 1 : ease(f, g.s, 10)) * (g.e === undefined ? 1 : 1 - ease(f, g.e, 10)) * (g.o ?? 1);
        if (o < 0.01) return null;
        const y = cy(g.h) - DY / 2 + (g.dy ?? 0);
        return (
          <g key={i} opacity={o}>
            {g.glow && <line x1={cx(g.L) - 46} y1={y} x2={cx(g.L) + 46} y2={y} stroke={g.c} strokeWidth={16} strokeLinecap="round" opacity={0.28} />}
            <line x1={cx(g.L) - 46} y1={y} x2={cx(g.L) + 46} y2={y} stroke={g.c} strokeWidth={g.w ?? 7} strokeLinecap="round" />
          </g>
        );
      })}
    </svg>
  );
};

export const Chips: React.FC<{ chips: ChipT[] }> = ({ chips }) => {
  const f = useCurrentFrame();
  return (
    <>
      {chips.map((c, i) => {
        const p = c.s < 0 ? 1 : pop(f, c.s);
        const out = c.e === undefined ? 1 : 1 - ease(f, c.e, 8);
        const k = p * out;
        if (k <= 0.02) return null;
        const sw = c.s2 === undefined ? 0 : ease(f, c.s2, 8);
        const g = c.glow ?? 0;
        const text = c.s2 !== undefined && sw > 0.5 && c.text2 ? c.text2 : c.text;
        const col2 = c.s2 !== undefined && sw > 0.5 && c.c2 ? c.c2 : c.c ?? C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left: cx(c.L) - 38, top: 138, width: 76, height: 56, borderRadius: 16, background: col2 === C.ink ? C.card : col2, color: col2 === C.ink ? C.ink : '#fff', border: `4px solid ${g > 0.02 ? OK : 'transparent'}`, boxShadow: g > 0.02 ? `0 0 ${26 * g}px ${8 * g}px rgba(33,196,93,${0.55 * g})` : '0 3px 10px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, transform: `scale(${Math.min(1.1, k) * (1 + 0.12 * g)})`, opacity: Math.min(1, k), boxSizing: 'border-box' }}>
            {text}
          </div>
        );
      })}
    </>
  );
};

/** Mountain outline over the column tops. */
export const Mountain: React.FC<{ counts: number[]; s: number; e?: number; color?: string; w?: number }> = ({ counts, s, e, color = OK, w = 8 }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 14) * (e === undefined ? 1 : 1 - ease(f, e, 10));
  if (o < 0.01) return null;
  const pts = counts.map((n, i) => `${cx(i + 1)},${cy(n) - 26}`).join(' ');
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 0" />
    </svg>
  );
};

/** A triangle with legs a, base b (unit px per length), baseline y, centre x. */
export const Tri: React.FC<{ a: number; b: number; x: number; y: number; u: number; s: number; e?: number; labels?: boolean; lab?: [string, string, string]; size?: number; ticks?: 0 | 2 | 3; legC?: string; baseC?: string; lw?: number; glowLegs?: number; glowBase?: number; off?: number }> = ({
  a, b, x, y, u, s, e, labels = true, lab, size = 48, ticks = 0, legC = C.primary, baseC = PUR, lw = 9, glowLegs = 0, glowBase = 0, off = 40,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (e === undefined ? 1 : 1 - ease(f, e, 8));
  if (o < 0.01) return null;
  const h = Math.sqrt(Math.max(0, a * a - (b * b) / 4)) * u;
  const L: [number, number] = [x - (b * u) / 2, y];
  const R: [number, number] = [x + (b * u) / 2, y];
  const T: [number, number] = [x, y - h];
  const t = lab ?? [String(a), String(a), String(b)];
  const midL: [number, number] = [(L[0] + T[0]) / 2, (L[1] + T[1]) / 2];
  const midR: [number, number] = [(R[0] + T[0]) / 2, (R[1] + T[1]) / 2];
  // outward offsets for leg labels
  const dl = Math.hypot(T[0] - L[0], T[1] - L[1]) || 1;
  const nl: [number, number] = [(T[1] - L[1]) / dl, -(T[0] - L[0]) / dl];
  const nr: [number, number] = [-(T[1] - R[1]) / dl, (T[0] - R[0]) / dl];
  const tick = (m: [number, number], from: [number, number], to: [number, number]) => {
    const dx = to[0] - from[0], dy = to[1] - from[1];
    const d = Math.hypot(dx, dy) || 1;
    return <line x1={m[0] - (dy / d) * 14 - (dx / d) * 0} y1={m[1] + (dx / d) * 14} x2={m[0] + (dy / d) * 14} y2={m[1] - (dx / d) * 14} stroke={legC} strokeWidth={6} strokeLinecap="round" />;
  };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <polygon points={`${L[0]},${L[1]} ${R[0]},${R[1]} ${T[0]},${T[1]}`} fill="rgba(12,194,129,0.08)" />
        {glowLegs > 0 && <polyline points={`${L[0]},${L[1]} ${T[0]},${T[1]} ${R[0]},${R[1]}`} fill="none" stroke={legC} strokeWidth={lw + 14} strokeLinecap="round" strokeLinejoin="round" opacity={0.25 * glowLegs} />}
        {glowBase > 0 && <line x1={L[0]} y1={L[1]} x2={R[0]} y2={R[1]} stroke={baseC} strokeWidth={lw + 14} strokeLinecap="round" opacity={0.28 * glowBase} />}
        <polyline points={`${L[0]},${L[1]} ${T[0]},${T[1]} ${R[0]},${R[1]}`} fill="none" stroke={legC} strokeWidth={lw} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={L[0]} y1={L[1]} x2={R[0]} y2={R[1]} stroke={baseC} strokeWidth={lw} strokeLinecap="round" />
        {ticks >= 2 && tick(midL, L, T)}
        {ticks >= 2 && tick(midR, R, T)}
        {ticks === 3 && <line x1={x} y1={y - 14} x2={x} y2={y + 14} stroke={legC} strokeWidth={6} strokeLinecap="round" />}
      </svg>
      {labels && (
        <>
          <div style={{ position: 'absolute', left: midL[0] + nl[0] * off - 60, top: midL[1] + nl[1] * off - 32, width: 120, textAlign: 'center', fontSize: size, fontWeight: 900, color: legC }}>{t[0]}</div>
          <div style={{ position: 'absolute', left: midR[0] + nr[0] * off - 60, top: midR[1] + nr[1] * off - 32, width: 120, textAlign: 'center', fontSize: size, fontWeight: 900, color: legC }}>{t[1]}</div>
          <div style={{ position: 'absolute', left: x - 90, top: y + 10, width: 180, textAlign: 'center', fontSize: size, fontWeight: 900, color: baseC }}>{t[2]}</div>
        </>
      )}
    </div>
  );
};

export { ERR };
