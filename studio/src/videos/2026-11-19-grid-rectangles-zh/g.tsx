import { useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { Lbl } from './parts';

export type G = { cols: number; rows: number; cell: number; x: number; y: number };
export const X = (g: G, i: number) => g.x + i * g.cell;
export const Y = (g: G, j: number) => g.y + j * g.cell;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ink = C.ink;
export const BL = C.blue;
export const VI = C.violet;
export const AM = C.amber;
export const GR = C.primary;
export const TL = '#0ea5a4';

export type LS = { c?: string; w?: number; o?: number };

/** Dot-to-dot stepping index: -1 before start, then 0..n-1. */
export const slideIdx = (f: number, start: number, per: number, n: number) => (f < start ? -1 : Math.min(n - 1, Math.floor((f - start) / per)));

export const spotsOf = (cols: number, rows: number, w: number, h = w): [number, number][] => {
  const out: [number, number][] = [];
  for (let r = 0; r + h <= rows; r++) for (let c = 0; c + w <= cols; c++) out.push([c, r]);
  return out;
};

/** A grid of lines; `draw` (0..1) draws the lines one after another; v(i)/h(j) restyle a line. */
export const Grid: React.FC<{
  g: G;
  draw?: number;
  v?: (i: number) => LS | undefined;
  h?: (j: number) => LS | undefined;
  board?: boolean;
  inner?: boolean;
  labV?: (i: number) => number;
  labH?: (j: number) => number;
  ls?: number;
  o?: number;
}> = ({ g, draw, v, h, board, inner = true, labV, labH, ls = 48, o = 1 }) => {
  const N = g.cols + g.rows + 2;
  const p = (k: number) => (draw === undefined ? 1 : Math.max(0, Math.min(1, draw * N - k)));
  const W = g.cols * g.cell;
  const H = g.rows * g.cell;
  const lines: React.ReactNode[] = [];
  const rest = (k: number, x1: number, y1: number, x2: number, y2: number, key: string, st?: LS, edge?: boolean) => {
    const q = p(k);
    if (q <= 0) return;
    const ex = x1 + (x2 - x1) * q;
    const ey = y1 + (y2 - y1) * q;
    lines.push(<line key={key} x1={x1} y1={y1} x2={ex} y2={ey} stroke={ink} strokeWidth={4} strokeLinecap="round" opacity={board || !edge ? (board ? 0.55 : 0.7) : 0.7} />);
    if (st && st.o !== 0) lines.push(<line key={key + 'h'} x1={x1} y1={y1} x2={ex} y2={ey} stroke={st.c ?? BL} strokeWidth={st.w ?? 10} strokeLinecap="round" opacity={st.o ?? 1} />);
  };
  for (let i = 0; i <= g.cols; i++) {
    const edge = i === 0 || i === g.cols;
    if (inner || edge) rest(i, X(g, i), g.y, X(g, i), g.y + H, `v${i}`, v?.(i), edge);
  }
  for (let j = 0; j <= g.rows; j++) {
    const edge = j === 0 || j === g.rows;
    if (inner || edge) rest(g.cols + 1 + j, g.x, Y(g, j), g.x + W, Y(g, j), `h${j}`, h?.(j), edge);
  }
  return (
    <g opacity={o}>
      {board &&
        Array.from({ length: g.rows }, (_, r) => Array.from({ length: g.cols }, (_, c) => <rect key={`${r}-${c}`} x={X(g, c)} y={Y(g, r)} width={g.cell} height={g.cell} fill={(r + c) % 2 ? '#d9e1ec' : '#eef2f7'} />))}
      {lines}
      {labV && Array.from({ length: g.cols + 1 }, (_, i) => <Lbl key={`lv${i}`} p={[X(g, i), g.y - ls * 0.75]} text={`${i + 1}`} color={BL} size={ls} o={labV(i)} />)}
      {labH && Array.from({ length: g.rows + 1 }, (_, j) => <Lbl key={`lh${j}`} p={[g.x - ls * 0.8, Y(g, j)]} text={`${j + 1}`} color={VI} size={ls} o={labH(j)} />)}
    </g>
  );
};

/** A box of cells c0..c1 × r0..r1 (grid coordinates = line indices). */
export const Rc: React.FC<{ g: G; c0: number; r0: number; c1: number; r1: number; color: string; fill?: string; fo?: number; w?: number; o?: number; dash?: string; s?: number }> = ({ g, c0, r0, c1, r1, color, fill, fo = 0.25, w = 6, o = 1, dash, s = 1 }) => {
  if (o <= 0) return null;
  const x = X(g, c0);
  const y = Y(g, r0);
  const wd = (c1 - c0) * g.cell;
  const ht = (r1 - r0) * g.cell;
  const cx = x + wd / 2;
  const cy = y + ht / 2;
  return (
    <g opacity={o} transform={s === 1 ? undefined : `translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
      {fill && <rect x={x} y={y} width={wd} height={ht} fill={fill} fillOpacity={fo} />}
      <rect x={x} y={y} width={wd} height={ht} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} />
    </g>
  );
};

/** ONE box of w×h cells stepping through `spots`, leaving faint ghosts. */
export const SlideBox: React.FC<{ g: G; w: number; h?: number; spots: [number, number][]; start: number; per: number; color?: string; out?: number; ghostO?: number }> = ({ g, w, h = w, spots, start, per, color = AM, out, ghostO = 1 }) => {
  const f = useCurrentFrame();
  const idx = slideIdx(f, start, per, spots.length);
  if (idx < 0) return null;
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {spots.slice(0, idx).map(([c, r], k) => (
        <rect key={k} x={X(g, c)} y={Y(g, r)} width={w * g.cell} height={h * g.cell} fill={color} fillOpacity={0.09 * ghostO} />
      ))}
      <Rc g={g} c0={spots[idx][0]} r0={spots[idx][1]} c1={spots[idx][0] + w} r1={spots[idx][1] + h} color={color} fill={color} fo={0.28} w={7} />
    </g>
  );
};

/** "×n" counter (HTML). */
export const Counter: React.FC<{ x: number; y: number; n: number; color?: string; size?: number; label?: string }> = ({ x, y, n, color = AM, size = 72, label }) =>
  n <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>
      ×{n}
      {label && <span style={{ fontSize: size * 0.8, marginLeft: 14, color: C.muted }}>{label}</span>}
    </div>
  );

/** Framed chip (white, coloured border). */
export const Frm: React.FC<{ x: number; y: number; color: string; start: number; out?: number; size?: number; fill?: string; children: React.ReactNode }> = ({ x, y, color, start, out, size = 46, fill = C.card, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `translateY(${(1 - p) * 18}px)`, background: fill, border: `6px solid ${color}`, color: C.ink, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

/** Straight segment between pixel points, with growth p (0..1). */
export const Sg: React.FC<{ a: [number, number]; b: [number, number]; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 10, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

export const st = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));
export const cl2 = clamp;
