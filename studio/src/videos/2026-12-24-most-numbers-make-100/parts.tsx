import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-most-numbers-make-100';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
const LIFT = 'rgba(123,97,255,0.42)';

// ---------- show/hide window ----------
export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 48, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** KaTeX line at (x, y); `center` puts x at the middle. */
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 52, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

// ---------- staircase: column i has i blocks; purple layers lift it from underneath ----------
export type Lift = { a: number; b?: number; fill?: number };
export const Stairs: React.FC<{
  x0?: number; y0?: number; n: number; colW?: number; u?: number;
  appear?: (i: number) => number; gone?: (i: number) => number | undefined;
  lifts?: Lift[];
}> = ({ x0 = 130, y0 = 770, n, colW = 64, u = 32, appear = () => 0, gone = () => undefined, lifts = [] }) => {
  const f = useCurrentFrame();
  const ps = lifts.map((l) => ease(f, l.a, 18) * (l.b === undefined ? 1 : 1 - ease(f, l.b, 10)));
  const L = ps.reduce((s, p) => s + p, 0);
  return (
    <Stage>
      {range(n).map((k) => {
        const i = k + 1;
        const g = gone(i);
        const op = ease(f, appear(i), 10) * (g === undefined ? 1 : 1 - ease(f, g, 10));
        if (op < 0.01) return null;
        const cx = x0 + k * colW;
        const baseBottom = y0 - L * u;
        let cum = 0;
        // the label counts the blocks really in the column (a dashed one is missing)
        const lab = i + lifts.filter((l, j) => ps[j] > 0.5 && (l.fill === undefined || i <= l.fill)).length;
        return (
          <g key={i} opacity={op} transform={`translate(0 ${(1 - op) * 18})`}>
            {range(i).map((b) => (
              <rect key={b} x={cx + 1.5} y={baseBottom - (b + 1) * u + 1.5} width={colW - 3} height={u - 3} rx={4} fill="#fff" stroke="#b9bfcb" strokeWidth={2} />
            ))}
            {lifts.map((l, j) => {
              const p = ps[j];
              if (p < 0.01) return null;
              cum += p;
              const dashed = l.fill !== undefined && i > l.fill;
              return (
                <rect key={`l${j}`} x={cx + 1.5} y={y0 - cum * u + 1.5} width={colW - 3} height={Math.max(0, p * u - 3)} rx={4} fill={dashed ? 'none' : LIFT} stroke={VIO} strokeWidth={dashed ? 3 : 2} strokeDasharray={dashed ? '8 6' : undefined} />
              );
            })}
            <text x={cx + colW / 2} y={y0 + 54} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.ink}>{lab}</text>
          </g>
        );
      })}
    </Stage>
  );
};

// ---------- run strip: a row of rounded number tiles, optional pair arcs ----------
export const Strip: React.FC<{
  x: number; y: number; n: number; tw?: number; th?: number; gap?: number;
  labels?: Record<number, string | number>; labelAt?: Record<number, number>;
  green?: number[]; greenAt?: number; red?: number[]; redAt?: number;
  tileAt?: (i: number) => number; start: number; numSize?: number;
  arcs?: { i: number; a: number; label?: string }[]; arcBase?: number; arcStep?: number;
}> = ({ x, y, n, tw = 100, th = 96, gap = 8, labels = {}, labelAt = {}, green = [], greenAt = 0, red = [], redAt = 0, tileAt, start, numSize = 56, arcs = [], arcBase = 60, arcStep = 58 }) => {
  const f = useCurrentFrame();
  const px = (i: number) => x + i * (tw + gap);
  return (
    <Stage>
      {range(n).map((i) => {
        const s = tileAt ? tileAt(i) : start + i * 2;
        const p = ease(f, s, 10);
        if (p < 0.01) return null;
        const g = green.includes(i) && f >= greenAt;
        const lab = labels[i];
        const showLab = lab !== undefined && f >= (labelAt[i] ?? 0);
        const rd = red.includes(i) && f >= redAt;
        return (
          <g key={i} opacity={p} transform={`translate(0 ${(1 - p) * 16})`}>
            <rect x={px(i)} y={y} width={tw} height={th} rx={18} fill={g ? GRN : rd ? 'rgba(239,67,67,0.2)' : '#fff'} stroke={g ? GRN : rd ? ERR : '#c3c9d4'} strokeWidth={3} />
            {showLab && <text x={px(i) + tw / 2} y={y + th / 2 + numSize * 0.36} textAnchor="middle" fontSize={numSize} fontWeight={900} fill={g ? '#fff' : C.ink}>{lab}</text>}
          </g>
        );
      })}
      {arcs.map((ar) => {
        const j = n - 1 - ar.i;
        const xi = px(ar.i) + tw / 2;
        const xj = px(j) + tw / 2;
        const ry = arcBase + arcStep * ((j - ar.i - 1) / 2);
        const rx = (xj - xi) / 2;
        const p = ease(f, ar.a, 16);
        return (
          <g key={ar.i} opacity={p}>
            <path d={`M ${xi} ${y - 8} A ${rx} ${ry} 0 0 1 ${xj} ${y - 8}`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            {ar.label && (
              <g opacity={ease(f, ar.a + 8, 8)}>
                <rect x={(xi + xj) / 2 - 44} y={y - 8 - ry - 30} width={88} height={60} rx={14} fill={C.bg} />
                <text x={(xi + xj) / 2} y={y - 8 - ry + 18} textAnchor="middle" fontSize={52} fontWeight={900} fill={VIO}>{ar.label}</text>
              </g>
            )}
          </g>
        );
      })}
    </Stage>
  );
};

/** Bracket from tile a to tile b (inclusive) with a label; `up` puts it above the strip. */
export const Brace: React.FC<{ x: number; y: number; from: number; to: number; tw?: number; gap?: number; up?: boolean; label: string; start: number; end?: number; color?: string; size?: number }> = ({ x, y, from, to, tw = 100, gap = 8, up, label, start, end, color = VIO, size = 52 }) => {
  const f = useCurrentFrame();
  const x1 = x + from * (tw + gap);
  const x2 = x + to * (tw + gap) + tw;
  const p = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  const s = up ? -1 : 1;
  const yy = y + s * 18;
  return (
    <Stage>
      <g opacity={p}>
        <path d={`M ${x1} ${y + s * 4} V ${yy} H ${x2} V ${y + s * 4}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <text x={(x1 + x2) / 2} y={up ? yy - 16 : yy + 50} textAnchor="middle" fontSize={size} fontWeight={900} fill={color}>{label}</text>
      </g>
    </Stage>
  );
};

/** Small number chip (divisor chips etc.). */
export const Chip: React.FC<{ x: number; y: number; start: number; text: string; hiColor?: string; badAt?: number; hiAt?: number; size?: number }> = ({ x, y, start, text, hiColor = GRN, badAt = 1e9, hiAt = 1e9, size = 56 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const bad = ease(f, badAt, 8);
  const hi = ease(f, hiAt, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: 100, boxSizing: 'border-box', textAlign: 'center', background: bad > 0.5 ? 'rgba(239,67,67,0.14)' : hi > 0.5 ? hiColor : '#fff', color: bad > 0.5 ? ERR : hi > 0.5 ? '#fff' : C.ink, border: `4px solid ${bad > 0.5 ? ERR : hi > 0.5 ? hiColor : '#c3c9d4'}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900, opacity: p, transform: `scale(${0.7 + 0.3 * p})`, textDecoration: bad > 0.5 ? 'line-through' : undefined }}>
      {text}
    </div>
  );
};
