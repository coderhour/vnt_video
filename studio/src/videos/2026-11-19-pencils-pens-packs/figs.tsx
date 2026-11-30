import { useCurrentFrame } from 'remotion';
import { ease, mulberry32, range } from '../../lib/anim';
import { C } from '../../lib/theme';
import { ERR, GRN, OK, VIO } from './parts';

export const YEL = '#f5c518';
export const PEN = C.blue;

// ---------- icons (drawn inside an <svg>) ----------
export const PencilIcon: React.FC<{ x: number; y: number; w: number; len: number; rot?: number; o?: number }> = ({ x, y, w, len, rot = 0, o = 1 }) => {
  const tip = len * 0.22;
  const er = len * 0.1;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <rect x={-w / 2} y={-len / 2 + tip} width={w} height={len - tip - er} fill={YEL} />
      <rect x={-w / 2} y={len / 2 - er} width={w} height={er} rx={w * 0.2} fill="#f08aa0" />
      <polygon points={`${-w / 2},${-len / 2 + tip} ${w / 2},${-len / 2 + tip} 0,${-len / 2}`} fill="#f3d9a4" />
      <polygon points={`${-w * 0.16},${-len / 2 + tip * 0.62} ${w * 0.16},${-len / 2 + tip * 0.62} 0,${-len / 2}`} fill="#444" />
    </g>
  );
};

export const PenIcon: React.FC<{ x: number; y: number; w: number; len: number; rot?: number; o?: number; q?: boolean }> = ({ x, y, w, len, rot = 0, o = 1, q }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <rect x={-w / 2} y={-len / 2 + len * 0.18} width={w} height={len * 0.82} rx={w * 0.3} fill={PEN} />
    <rect x={-w / 2} y={-len / 2} width={w} height={len * 0.3} rx={w * 0.3} fill="#2a5fc4" />
    <rect x={w * 0.12} y={-len / 2 + len * 0.05} width={w * 0.14} height={len * 0.4} rx={w * 0.07} fill="#fff" opacity={0.7} />
    {q && (
      <g transform={`translate(0 ${len * 0.12})`}>
        <circle r={Math.max(w * 1.1, 12)} fill={VIO} />
        <text y={Math.max(w * 0.5, 6)} textAnchor="middle" fontSize={Math.max(w * 1.5, 18)} fontWeight={900} fill="#fff">?</text>
      </g>
    )}
  </g>
);

/** A gift pack: rounded box with `pencils` pencil icons and `pens` pen icons (a "?" badge on the pen when `q`). */
export const PackBox: React.FC<{ x: number; y: number; w: number; h: number; pencils?: number; pens?: number; q?: boolean; o?: number; color?: string; fill?: string; ribbon?: boolean }> = ({
  x, y, w, h, pencils = 0, pens = 0, q, o = 1, color = VIO, fill = '#fff', ribbon = true,
}) => {
  const n = pencils + pens;
  const gap = (w - 16) / (n + 0.4);
  const iw = Math.min(gap * 0.62, 20);
  const len = h * 0.56;
  const x0 = x + 8 + gap * 0.7;
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={w} height={h} rx={Math.min(w, h) * 0.12} fill={fill} stroke={color} strokeWidth={Math.max(3, w * 0.03)} />
      {ribbon && <rect x={x} y={y} width={w} height={h * 0.2} rx={Math.min(w, h) * 0.1} fill={color} opacity={0.22} />}
      {range(pencils).map((i) => <PencilIcon key={i} x={x0 + gap * i} y={y + h * 0.6} w={iw} len={len} />)}
      {range(pens).map((i) => <PenIcon key={`p${i}`} x={x0 + gap * (pencils + i)} y={y + h * 0.6} w={iw} len={len} q={q} />)}
    </g>
  );
};

/** An uncountable heap of pencils: overlapping, rotated, no labels. */
export const PencilHeap: React.FC<{ cx: number; cy: number; s?: number; o?: number }> = ({ cx, cy, s = 1, o = 1 }) => {
  const r = mulberry32(11);
  return (
    <g opacity={o}>
      {range(34).map((i) => {
        const a = r() * 6.28;
        const d = Math.sqrt(r()) * 120 * s;
        return <PencilIcon key={i} x={cx + Math.cos(a) * d * 1.25} y={cy + Math.sin(a) * d * 0.7} w={16 * s} len={96 * s} rot={r() * 360} />;
      })}
    </g>
  );
};

/** A cup stuffed with pens. */
export const PenCup: React.FC<{ cx: number; cy: number; s?: number; o?: number }> = ({ cx, cy, s = 1, o = 1 }) => {
  const r = mulberry32(5);
  return (
    <g opacity={o}>
      {range(16).map((i) => <PenIcon key={i} x={cx + (r() - 0.5) * 100 * s} y={cy - 40 * s} w={13 * s} len={130 * s} rot={(r() - 0.5) * 60} />)}
      <path d={`M ${cx - 70 * s} ${cy} L ${cx + 70 * s} ${cy} L ${cx + 54 * s} ${cy + 120 * s} Q ${cx} ${cy + 134 * s} ${cx - 54 * s} ${cy + 120 * s} Z`} fill="#e9ecf5" stroke={VIO} strokeWidth={5} />
    </g>
  );
};

// ---------- the 4x4 grid of multiples of 6 ----------
export const MULT6 = range(16).map((i) => 6 * (i + 1));

type Win = [number, number?];
export const Grid6: React.FC<{
  x: number; y: number; cell: number; font?: number;
  appear?: (n: number) => number; // frame the number shows (default: already there)
  cross?: Record<number, Win>; // red X (+ dim) between a and b
  green?: Record<number, number>;
  flash?: Record<number, Win>; // red / amber flash border
  amber?: Record<number, number>;
}> = ({ x, y, cell, font = 56, appear, cross = {}, green = {}, flash = {}, amber = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {MULT6.map((n, i) => {
        const cx = x + (i % 4) * cell;
        const cy = y + Math.floor(i / 4) * cell;
        const ap = appear ? ease(f, appear(n), 8) : 1;
        const cr = cross[n];
        const cp = cr ? ease(f, cr[0], 10) * (cr[1] === undefined ? 1 : 1 - ease(f, cr[1], 10)) : 0;
        const gp = green[n] !== undefined ? ease(f, green[n], 12) : 0;
        const fl = flash[n];
        const fp = fl ? ease(f, fl[0], 8) * (fl[1] === undefined ? 1 : 1 - ease(f, fl[1], 10)) : 0;
        const ap2 = amber[n] !== undefined ? ease(f, amber[n], 8) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: cx, top: cy, width: cell - 12, height: cell - 12, opacity: ap, transform: `scale(${0.8 + 0.2 * ap})` }}>
            <div style={{
              position: 'absolute', inset: 0, borderRadius: 22, boxSizing: 'border-box',
              background: gp > 0.01 ? `rgba(33,196,93,${0.22 * gp})` : C.card,
              border: `${fp > 0.02 || gp > 0.02 || ap2 > 0.02 ? 7 : 3}px solid ${fp > 0.02 ? ERR : gp > 0.02 ? OK : ap2 > 0.02 ? C.amber : C.line}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: font, fontWeight: 900, color: C.ink, opacity: 1 - 0.72 * cp,
              boxShadow: gp > 0.3 ? '0 0 28px rgba(33,196,93,0.5)' : fp > 0.3 ? '0 0 24px rgba(239,67,67,0.45)' : undefined,
            }}>{n}</div>
            {cp > 0.01 && (
              <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: cp }}>
                <path d="M 18 18 L 82 82 M 82 18 L 18 82" stroke={ERR} strokeWidth={9} strokeLinecap="round" strokeDasharray={140} strokeDashoffset={140 * (1 - cp)} />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

/** k-strip: tiles 1..16. */
export const KStrip: React.FC<{ x: number; y: number; tile?: number; appear: number; state?: (k: number) => { lit?: number; dim?: number; cross?: number; green?: number } }> = ({ x, y, tile = 100, appear, state }) => {
  const f = useCurrentFrame();
  const a = ease(f, appear, 12);
  return (
    <>
      {range(16).map((i) => {
        const k = i + 1;
        const s = state ? state(k) : {};
        const lit = s.lit !== undefined ? ease(f, s.lit, 10) : 0;
        const dim = s.dim !== undefined ? ease(f, s.dim, 12) : 0;
        const cr = s.cross !== undefined ? ease(f, s.cross, 10) : 0;
        const gr = s.green !== undefined ? ease(f, s.green, 12) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: x + i * tile, top: y, width: tile - 8, height: tile - 8, opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
            <div style={{
              position: 'absolute', inset: 0, borderRadius: 18, boxSizing: 'border-box',
              background: gr > 0.01 ? `rgba(33,196,93,${0.25 * gr})` : lit > 0.01 ? `rgba(12,194,129,${0.18 * lit})` : C.card,
              border: `${gr > 0.02 || lit > 0.02 ? 6 : 3}px solid ${gr > 0.02 ? OK : lit > 0.02 ? GRN : C.line}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: C.ink,
              opacity: 1 - 0.65 * Math.max(dim, cr * 0.9),
            }}>{k}</div>
            {cr > 0.01 && (
              <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: cr }}>
                <path d="M 18 18 L 82 82 M 82 18 L 18 82" stroke={ERR} strokeWidth={9} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};
