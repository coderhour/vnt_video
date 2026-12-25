import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
export { Stage };
export type { Pt };
export const BAD = C.red;
export type Win = [number, number, number, number];
export type Box = [number, number, number, number];
export type Mapper = (x: number, y: number) => Pt;
export const mk = (b: Box, w: Win): Mapper => (x, y) => [b[0] + ((x - w[0]) / (w[1] - w[0])) * b[2], b[1] + b[3] - ((y - w[2]) / (w[3] - w[2])) * b[3]];

export const Pl: React.FC<{ id: string; box: Box; win: Win; opacity?: number; children: (P: Mapper) => React.ReactNode }> = ({ id, box, win, opacity = 1, children }) => {
  const P = mk(box, win);
  const [ax0, ay0] = P(win[0], 0);
  const [ax1] = P(win[1], 0);
  const [bx, by0] = P(0, win[2]);
  const [, by1] = P(0, win[3]);
  return (
    <g opacity={opacity}>
      <defs>
        <clipPath id={id}>
          <rect x={box[0]} y={box[1]} width={box[2]} height={box[3]} rx={28} />
        </clipPath>
      </defs>
      <rect x={box[0]} y={box[1]} width={box[2]} height={box[3]} rx={28} fill={C.card} style={{ filter: 'drop-shadow(0 8px 24px rgba(30,40,80,0.08))' }} />
      <g clipPath={`url(#${id})`}>
        {win[2] < 0 && win[3] > 0 && <line x1={ax0} y1={ay0} x2={ax1} y2={ay0} stroke={C.line} strokeWidth={3} />}
        {win[0] < 0 && win[1] > 0 && <line x1={bx} y1={by0} x2={bx} y2={by1} stroke={C.line} strokeWidth={3} />}
        {children(P)}
      </g>
    </g>
  );
};

export const Curve: React.FC<{ fn: (x: number) => number; P: Mapper; win: Win; progress?: number; color?: string; width?: number }> = ({ fn, P, win, progress = 1, color = C.blue, width = 8 }) => {
  if (progress <= 0) return null;
  const N = 120;
  const d = range(N + 1)
    .map((i) => {
      const x = win[0] + ((win[1] - win[0]) * i) / N;
      const [px, py] = P(x, fn(x));
      return `${i ? 'L' : 'M'} ${px.toFixed(1)} ${py.toFixed(1)}`;
    })
    .join(' ');
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />;
};

export const HLine: React.FC<{ P: Mapper; win: Win; y: number; color: string; opacity?: number; progress?: number; dash?: boolean; width?: number }> = ({ P, win, y, color, opacity = 1, progress = 1, dash = false, width = 7 }) => {
  if (opacity <= 0 || progress <= 0) return null;
  const [x0, py] = P(win[0], y);
  const [x1] = P(win[1], y);
  return <line x1={x0} y1={py} x2={x0 + (x1 - x0) * progress} y2={py} stroke={color} strokeWidth={width} strokeDasharray={dash ? '22 14' : undefined} opacity={opacity} />;
};

export const Dot: React.FC<{ p: Pt; color: string; s?: number; r?: number }> = ({ p, color, s = 1, r = 15 }) =>
  s <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} stroke={C.card} strokeWidth={4} />;

export const Lbl: React.FC<{ p: Pt; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; opacity?: number; children: React.ReactNode }> = ({ p, color = C.ink, size = 46, anchor = 'middle', opacity = 1, children }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.card} strokeWidth={9} strokeLinejoin="round">
      {children}
    </text>
  );

export const Cross: React.FC<{ p: Pt; opacity: number; size?: number }> = ({ p, opacity, size = 56 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} stroke={BAD} strokeWidth={14} strokeLinecap="round">
      <line x1={p[0] - size / 2} y1={p[1] - size / 2} x2={p[0] + size / 2} y2={p[1] + size / 2} />
      <line x1={p[0] + size / 2} y1={p[1] - size / 2} x2={p[0] - size / 2} y2={p[1] + size / 2} />
    </g>
  );

// ---------- text helpers ----------
export const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; opacity?: number; box?: string }> = ({ x, y, tex, start, end, size = 56, color = C.ink, opacity = 1, box }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * opacity * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: s.transform, opacity: o, ...(box && { border: `6px solid ${box}`, borderRadius: 20, padding: '4px 22px', marginLeft: -28 }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Terms of one row that appear one by one (voice order). */
export const Terms: React.FC<{ x: number; y: number; size?: number; items: { tex: string; start: number; color?: string }[]; end?: number }> = ({ x, y, size = 56, items, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : fadeTo(f, end, 0, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: o }}>
      {items.map((it, i) => (
        <div key={i} style={fadeUp(f, it.start)}>
          <Tex tex={it.tex} size={size} color={it.color ?? C.ink} />
        </div>
      ))}
    </div>
  );
};

export const Note: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode; card?: boolean }> = ({ x, y, w = 800, start, end, color = C.ink, size = 44, children, card }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, lineHeight: 1.25, color, transform: s.transform, opacity: o, ...(card && { background: C.card, borderRadius: 26, padding: '22px 30px', boxSizing: 'border-box', boxShadow: '0 8px 28px rgba(30,40,80,0.08)' }) }}>
      {children}
    </div>
  );
};

export const Pillx: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number }> = ({ x, y, start, color, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  if ((s.opacity as number) <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '10px 32px', fontSize: size, fontWeight: 900, ...s }}>
      {children}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; children?: React.ReactNode }> = ({ x, y, w, size = 52, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 48px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

/** P( [inside] ) = 0 with the inside optionally boxed in green. `inner` swaps the inside text. */
