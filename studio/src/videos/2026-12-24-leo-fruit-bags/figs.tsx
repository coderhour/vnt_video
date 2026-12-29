import { mulberry32, range } from '../../lib/anim';
import { VIO } from './parts';

export const APPLE = '#e5484d';
export const ORANGE = '#f59e0b';

// ---------- fruit (drawn inside an <svg>) ----------
export const AppleIcon: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill={APPLE} />
    <path d={`M ${x} ${y - r * 0.9} q ${r * 0.1} ${-r * 0.5} ${r * 0.4} ${-r * 0.6}`} stroke="#6b4a2b" strokeWidth={Math.max(2, r * 0.12)} fill="none" strokeLinecap="round" />
    <ellipse cx={x + r * 0.55} cy={y - r * 1.2} rx={r * 0.32} ry={r * 0.16} fill="#21c45d" transform={`rotate(-25 ${x + r * 0.55} ${y - r * 1.2})`} />
    <circle cx={x - r * 0.35} cy={y - r * 0.3} r={r * 0.2} fill="#fff" opacity={0.35} />
  </g>
);

export const OrangeIcon: React.FC<{ x: number; y: number; r: number; o?: number; label?: string }> = ({ x, y, r, o = 1, label }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill={ORANGE} />
    <circle cx={x} cy={y - r * 0.9} r={Math.max(2, r * 0.12)} fill="#21c45d" />
    <circle cx={x - r * 0.35} cy={y - r * 0.3} r={r * 0.2} fill="#fff" opacity={0.35} />
    {label && <text x={x} y={y + r * 0.42} textAnchor="middle" fontSize={Math.max(48, r * 1.1)} fontWeight={900} fill="#fff">{label}</text>}
  </g>
);

/** An uncountable heap of fruit: overlapping circles, no labels. */
export const FruitHeap: React.FC<{ cx: number; cy: number; s?: number; o?: number; kind: 'apple' | 'orange' }> = ({ cx, cy, s = 1, o = 1, kind }) => {
  const r = mulberry32(kind === 'apple' ? 11 : 5);
  return (
    <g opacity={o}>
      {range(40).map((i) => {
        const a = r() * 6.28;
        const d = Math.sqrt(r()) * 120 * s;
        const X = cx + Math.cos(a) * d * 1.25;
        const Y = cy + Math.sin(a) * d * 0.6;
        return kind === 'apple' ? <AppleIcon key={i} x={X} y={Y} r={26 * s} /> : <OrangeIcon key={i} x={X} y={Y} r={26 * s} />;
      })}
    </g>
  );
};

/** A fruit bag: apples in the top row, oranges in the bottom row. `kLabel` = one orange marked "k"; `q` = one apple and one orange, each with a "?". */
export const Bag: React.FC<{
  x: number; y: number; w: number; h: number; apples?: number; oranges?: number; aO?: number; oO?: number;
  kLabel?: boolean; q?: boolean; o?: number; color?: string; ribbon?: boolean;
}> = ({ x, y, w, h, apples = 0, oranges = 0, aO = 1, oO = 1, kLabel, q, o = 1, color = VIO, ribbon = true }) => {
  const m = Math.max(apples, oranges, 1);
  const sp = (w - 24) / m;
  const r = Math.min(sp * 0.42, h * 0.15);
  const row = (n: number, yy: number, kind: 'apple' | 'orange', op: number) =>
    range(n).map((i) => {
      const X = x + w / 2 + (i - (n - 1) / 2) * sp;
      return kind === 'apple' ? <AppleIcon key={`${kind}${i}`} x={X} y={yy} r={r} o={op} /> : <OrangeIcon key={`${kind}${i}`} x={X} y={yy} r={r} o={op} />;
    });
  const ay = y + h * 0.42;
  const oy = y + h * 0.77;
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={w} height={h} rx={Math.min(w, h) * 0.12} fill="#fff" stroke={color} strokeWidth={Math.max(3, w * 0.03)} />
      {ribbon && <rect x={x} y={y} width={w} height={h * 0.2} rx={Math.min(w, h) * 0.1} fill={color} opacity={0.22} />}
      {row(apples, ay, 'apple', aO)}
      {q ? (
        <>
          <AppleIcon x={x + w * 0.3} y={y + h * 0.6} r={w * 0.13} />
          <OrangeIcon x={x + w * 0.7} y={y + h * 0.6} r={w * 0.13} />
          {[0.3, 0.7].map((u) => (
            <g key={u}>
              <circle cx={x + w * u} cy={y + h * 0.6} r={w * 0.1} fill={VIO} />
              <text x={x + w * u} y={y + h * 0.6 + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">?</text>
            </g>
          ))}
        </>
      ) : kLabel ? (
        <OrangeIcon x={x + w / 2} y={oy} r={Math.min(w * 0.22, 40)} o={oO} label="k" />
      ) : (
        row(oranges, oy, 'orange', oO)
      )}
    </g>
  );
};
