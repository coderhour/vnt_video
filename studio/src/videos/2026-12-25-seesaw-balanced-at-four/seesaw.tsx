import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { Lbl, Mk, win } from './base';

export const PUR = '#7b61ff', AMB = '#f5a524', GRN = '#0cc281', GREY = '#b6bcc9';

export type Cfg = { X: (n: number) => number; by: number; tile: number; fx: number; tri: number; tickY: number; tickSize: number; fs: number; pivot: number; small: boolean };
export const mkCfg = (small: boolean, pivot = 4): Cfg => {
  const X = small ? (n: number) => 90 + 68 * (n - 1) : (n: number) => 300 + 120 * (n - 1);
  return small
    ? { X, by: 480, tile: 60, fx: X(pivot), tri: 44, tickY: 546, tickSize: 44, fs: 48, pivot, small }
    : { X, by: 560, tile: 96, fx: X(pivot), tri: 60, tickY: 625, tickSize: 48, fs: 56, pivot, small };
};
export const tileColor = (cfg: Cfg, n: number) => (n < cfg.pivot ? PUR : n > cfg.pivot ? AMB : GRN);
/** Screen position of a point given in the beam's (rotating) frame. */
export const rot = (cfg: Cfg, tilt: number, x: number, y: number): [number, number] => {
  const a = (tilt * Math.PI) / 180, cx = cfg.fx, cy = cfg.by + 10;
  const dx = x - cx, dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};
export const tileCenter = (cfg: Cfg, n: number): [number, number] => [cfg.X(n), cfg.by - 4 - cfg.tile / 2];

export type TileSpec = {
  n: number; at: number; end?: number; mode?: 'solid' | 'ghost' | 'light'; border?: string; grey?: number;
  dx?: number; dy?: number; drop?: number; from?: [number, number];
};

const TileG: React.FC<{ cfg: Cfg; t: TileSpec }> = ({ cfg, t }) => {
  const f = useCurrentFrame();
  const p = ease(f, t.at, 12);
  const o = p * (t.end === undefined ? 1 : 1 - ease(f, t.end, 10));
  if (o <= 0.01) return null;
  const [bx, by] = tileCenter(cfg, t.n);
  const tx = bx + (t.dx ?? 0), ty = by + (t.dy ?? 0);
  const cx = t.from ? t.from[0] + (tx - t.from[0]) * p : tx;
  const cy = t.from ? t.from[1] + (ty - t.from[1]) * p : ty - (1 - p) * (t.drop ?? 140);
  const col = t.grey !== undefined && f >= t.grey ? GREY : tileColor(cfg, t.n);
  const mode = t.mode ?? 'solid';
  const s = cfg.tile;
  const fs = cfg.small && t.n > 9 ? cfg.fs * 0.85 : cfg.fs;
  return (
    <g opacity={o}>
      <rect x={cx - s / 2} y={cy - s / 2} width={s} height={s} rx={s * 0.17}
        fill={mode === 'solid' ? col : mode === 'light' ? '#fff' : 'none'}
        stroke={t.border ?? (mode === 'solid' ? 'none' : col)} strokeWidth={t.border ? 7 : mode === 'ghost' ? 3 : 5}
        strokeDasharray={mode === 'ghost' ? '8 8' : undefined} opacity={mode === 'ghost' ? 0.55 : 1} />
      <text x={cx} y={cy + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={900} fill={mode === 'solid' ? '#fff' : col} opacity={mode === 'ghost' ? 0.55 : 1}>{t.n}</text>
    </g>
  );
};

export const Seesaw: React.FC<{ cfg: Cfg; tilt?: number; tiles?: TileSpec[]; glow?: number; glowEnd?: number; peg?: boolean; label?: boolean; children?: React.ReactNode }> = ({ cfg, tilt = 0, tiles = [], glow, glowEnd, peg, label = true, children }) => {
  const f = useCurrentFrame();
  const { by, fx, tri, pivot } = cfg;
  const h = tri * 1.8;
  const g = glow === undefined ? 0 : ease(f, glow, 14) * (glowEnd === undefined ? 1 : 1 - ease(f, glowEnd, 12));
  return (
    <g>
      {g > 0 && <circle cx={fx} cy={by + 10 + h / 2} r={tri * 1.2} fill={GRN} opacity={0.18 * g} />}
      <polygon points={`${fx},${by + 10} ${fx - tri},${by + 10 + h} ${fx + tri},${by + 10 + h}`} fill={GRN} />
      {label && <text x={fx} y={by + 10 + h - tri * 0.3} textAnchor="middle" fontSize={cfg.small ? 36 : cfg.tickSize} fontWeight={900} fill="#fff">{pivot}</text>}
      <g transform={`rotate(${tilt} ${fx} ${by + 10})`}>
        <rect x={cfg.X(1) - cfg.tile * 0.8} y={by - 4} width={cfg.X(12) - cfg.X(1) + cfg.tile * 1.6} height={cfg.small ? 10 : 14} rx={7} fill="#9aa1b5" />
        {Array.from({ length: 12 }, (_, i) => i + 1).filter((n) => n !== pivot).map((n) => (
          <text key={n} x={cfg.X(n)} y={cfg.tickY + cfg.tickSize * 0.35} textAnchor="middle" fontSize={cfg.tickSize} fontWeight={800} fill={C.muted}>{n}</text>
        ))}
        {tiles.map((t, i) => <TileG key={i} cfg={cfg} t={t} />)}
        {children}
      </g>
      {peg && <rect x={fx - 14} y={by + 10} width={28} height={cfg.small ? 24 : 40} rx={6} fill="#444" />}
    </g>
  );
};

/** Step arc from the balance point to number n; `hump` raises the apex (lift is unused: labels no longer stack). */
export const Arc: React.FC<{ cfg: Cfg; n: number; label: string; start: number; end?: number; color?: string; tilt?: number; lift?: number; hump?: number }> = ({ cfg, n, label, start, end, color = C.ink, tilt = 0, hump = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x0 = cfg.fx, x1 = cfg.X(n), y = cfg.by - 4 - cfg.tile - 8;
  const dist = Math.abs(x1 - x0), k = cfg.small ? 0.12 : 0.2;
  const peak = y - (cfg.small ? 18 : 30) - k * dist - hump;
  const mx = (x0 + x1) / 2;
  const [ax, ay] = rot(cfg, tilt, x0, y), [bx, by] = rot(cfg, tilt, x1, y), [cx, cy] = rot(cfg, tilt, mx, 2 * peak - y);
  const d = `M ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`;
  const p = ease(f, start, 16);
  const left = x1 < x0;
  // Number only (the caller says "steps from the balance point" once): centred over its own dot on the big seesaw, beside it (outward, off the arcs) on the small one.
  const num = label.split(' ')[0];
  const small = cfg.small;
  const tx = small ? bx + (left ? -16 : 16) : bx, ty = by - (small ? 8 : 28);
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={small ? 4 : 6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <circle cx={bx} cy={by} r={small ? 6 : 9} fill={color} opacity={p} />
      <text x={tx} y={ty} textAnchor={small ? (left ? 'end' : 'start') : 'middle'} fontSize={small ? 44 : 48} fontWeight={900} fill={color} opacity={p} stroke={C.bg} strokeWidth={8} paintOrder="stroke">{num}</text>
    </g>
  );
};

/** HTML mark on a tile (accounts for tilt). */
export const TileMk: React.FC<{ cfg: Cfg; tilt: number; n: number; ok: boolean; start: number; size?: number }> = ({ cfg, tilt, n, ok, start, size = 56 }) => {
  const [x, y] = tileCenter(cfg, n);
  const [sx, sy] = rot(cfg, tilt, x, y);
  return <Mk x={sx + cfg.tile / 2 - size * 0.6} y={sy - cfg.tile / 2 - size * 0.6} ok={ok} start={start} size={size} />;
};

/** One caption for the numbers on the arcs. */
export const StepsNote: React.FC<{ start: number; end?: number; from?: number; y?: number }> = ({ start, end, from = 4, y = 790 }) => (
  <Lbl x={960} y={y} w={1400} align="center" size={44} color={C.muted} start={start} end={end}>numbers on the arcs = steps from {from}</Lbl>
);
