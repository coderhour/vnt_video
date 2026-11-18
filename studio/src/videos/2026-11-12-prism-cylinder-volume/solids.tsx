import { C } from '../../lib/theme';
import { pts, type Proj, type Px } from './iso';

export const SLATE = '#64748b';
export const NEUTRAL = { f: '#e8edf5', t: '#dfe5ee', s: '#d2d9e4' };
const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mix = (a: string, b: string, t: number) => {
  const p = hex(a);
  const q = hex(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`;
};

export type CubeSpec = { x: number; y: number; z: number; dx?: number; dy?: number; dz?: number; tint?: number; color?: string; o?: number; sw?: number };

/** Unit cubes, painter's order: z descending (far first), then y ascending, then x ascending. */
export const Cubes: React.FC<{ p: Proj; cubes: CubeSpec[] }> = ({ p, cubes }) => {
  const list = [...cubes].filter((c) => (c.o ?? 1) > 0).sort((a, b) => b.z - a.z || a.y - b.y || a.x - b.x);
  return (
    <g>
      {list.map((c) => {
        const x0 = c.x + (c.dx ?? 0);
        const y0 = c.y + (c.dy ?? 0);
        const z0 = c.z + (c.dz ?? 0);
        const x1 = x0 + 1;
        const y1 = y0 + 1;
        const z1 = z0 + 1;
        const t = c.tint ?? 0;
        const col = c.color ?? C.violet;
        const fill = (b: string) => mix(b, col, 0.32 * t);
        const stroke = mix(SLATE, col, t);
        const sw = c.sw ?? 2 + 0.5 * t;
        const front = [p(x0, y0, z0), p(x1, y0, z0), p(x1, y1, z0), p(x0, y1, z0)];
        const top = [p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1)];
        const side = [p(x1, y0, z0), p(x1, y0, z1), p(x1, y1, z1), p(x1, y1, z0)];
        return (
          <g key={`${c.x}-${c.y}-${c.z}`} opacity={c.o ?? 1} strokeLinejoin="round">
            <polygon points={pts(side)} fill={fill(NEUTRAL.s)} stroke={stroke} strokeWidth={sw} />
            <polygon points={pts(top)} fill={fill(NEUTRAL.t)} stroke={stroke} strokeWidth={sw} />
            <polygon points={pts(front)} fill={fill(NEUTRAL.f)} stroke={stroke} strokeWidth={sw} />
          </g>
        );
      })}
    </g>
  );
};

/** The grid of a box's cubes: nx × ny × nz. */
export const gridCubes = (nx: number, ny: number, nz: number, ys?: number[]): CubeSpec[] =>
  Array.from({ length: nz }, (_, z) => Array.from({ length: ny }, (_, y) => Array.from({ length: nx }, (_, x) => ({ x, y, z })))).flat(2).filter((c) => !ys || ys.includes(c.y));

const dashed = '9 7';
export const Line3: React.FC<{ a: Px; b: Px; color?: string; w?: number; dash?: string; o?: number }> = ({ a, b, color = SLATE, w = 1.5, dash, o = 1 }) => (o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} opacity={o} strokeLinecap="round" />);

/** A solid box [x0,x1]×[y0,y1]×[z0,z1]: front, top, right faces + dashed hidden back edges. */
export const BoxSolid: React.FC<{
  p: Proj; x0?: number; x1: number; y0?: number; y1: number; z0?: number; z1: number;
  fill?: [string, string, string]; fo?: number; stroke?: string; sw?: number; o?: number; layers?: number[]; hidden?: boolean;
}> = ({ p, x0 = 0, x1, y0 = 0, y1, z0 = 0, z1, fill = [NEUTRAL.f, NEUTRAL.t, NEUTRAL.s], fo = 1, stroke = SLATE, sw = 3, o = 1, layers = [], hidden = true }) => {
  if (o <= 0) return null;
  const front = [p(x0, y0, z0), p(x1, y0, z0), p(x1, y1, z0), p(x0, y1, z0)];
  const top = [p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1)];
  const side = [p(x1, y0, z0), p(x1, y0, z1), p(x1, y1, z1), p(x1, y1, z0)];
  return (
    <g opacity={o} strokeLinejoin="round">
      {hidden && (
        <g>
          <Line3 a={p(x0, y0, z0)} b={p(x0, y0, z1)} dash={dashed} color={C.muted} />
          <Line3 a={p(x0, y0, z1)} b={p(x1, y0, z1)} dash={dashed} color={C.muted} />
          <Line3 a={p(x0, y0, z1)} b={p(x0, y1, z1)} dash={dashed} color={C.muted} />
        </g>
      )}
      <polygon points={pts(side)} fill={fill[2]} fillOpacity={fo} stroke={stroke} strokeWidth={sw} />
      <polygon points={pts(top)} fill={fill[1]} fillOpacity={fo} stroke={stroke} strokeWidth={sw} />
      <polygon points={pts(front)} fill={fill[0]} fillOpacity={fo} stroke={stroke} strokeWidth={sw} />
      {layers.map((y) => (
        <g key={y} stroke={stroke} strokeWidth={1.5} opacity={0.45}>
          <Line3 a={p(x0, y, z0)} b={p(x1, y, z0)} color={stroke} />
          <Line3 a={p(x1, y, z0)} b={p(x1, y, z1)} color={stroke} />
        </g>
      ))}
    </g>
  );
};

/** Prism over a base polygon given as [x, z] vertices (floor plane), from y0 to y1. */
export const Prism: React.FC<{
  p: Proj; base: [number, number][]; y0?: number; y1: number; fill?: string; topFill?: string; fo?: number; stroke?: string; sw?: number; o?: number; layers?: number[]; bands?: { y0: number; y1: number; color: string; o: number }[];
}> = ({ p, base, y0 = 0, y1, fill = NEUTRAL.f, topFill = NEUTRAL.t, fo = 1, stroke = SLATE, sw = 3, o = 1, layers = [], bands = [] }) => {
  if (o <= 0) return null;
  const n = base.length;
  const cx = base.reduce((a, b) => a + b[0], 0) / n;
  const cz = base.reduce((a, b) => a + b[1], 0) / n;
  const faces = base.map((a, i) => {
    const b = base[(i + 1) % n];
    let nx = b[1] - a[1];
    let nz = -(b[0] - a[0]);
    if (nx * ((a[0] + b[0]) / 2 - cx) + nz * ((a[1] + b[1]) / 2 - cz) < 0) {
      nx = -nx;
      nz = -nz;
    }
    return { a, b, vis: 0.5 * nx - nz > 0 };
  });
  const hiddenV = base.map((_, i) => !faces[i].vis && !faces[(i + n - 1) % n].vis);
  return (
    <g opacity={o} strokeLinejoin="round">
      {faces.map((f, i) => !f.vis && <Line3 key={`h${i}`} a={p(f.a[0], y0, f.a[1])} b={p(f.b[0], y0, f.b[1])} dash={dashed} color={C.muted} />)}
      {base.map((v, i) => hiddenV[i] && <Line3 key={`v${i}`} a={p(v[0], y0, v[1])} b={p(v[0], y1, v[1])} dash={dashed} color={C.muted} />)}
      {faces.map((f, i) => f.vis && <polygon key={i} points={pts([p(f.a[0], y0, f.a[1]), p(f.b[0], y0, f.b[1]), p(f.b[0], y1, f.b[1]), p(f.a[0], y1, f.a[1])])} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} />)}
      <polygon points={pts(base.map((v) => p(v[0], y1, v[1])))} fill={topFill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} />
      {layers.map((y) => faces.map((f, i) => f.vis && <Line3 key={`l${y}-${i}`} a={p(f.a[0], y, f.a[1])} b={p(f.b[0], y, f.b[1])} color={stroke} w={1.5} o={0.4} />))}
      {bands.map((bd, k) => bd.o > 0 && faces.map((f, i) => f.vis && <polygon key={`b${k}-${i}`} points={pts([p(f.a[0], bd.y0, f.a[1]), p(f.b[0], bd.y0, f.b[1]), p(f.b[0], bd.y1, f.b[1]), p(f.a[0], bd.y1, f.a[1])])} fill={bd.color} fillOpacity={0.5 * bd.o} stroke={bd.color} strokeWidth={4} opacity={bd.o} />))}
    </g>
  );
};

/** Upright cylinder (NOT projected): two ellipses (ry = 0.3 rx) joined by vertical sides. (cx, cy) = base-ellipse centre. */
export const Cyl: React.FC<{
  cx: number; cy: number; rx: number; h: number; fill?: string; topFill?: string; fo?: number; stroke?: string; sw?: number; o?: number;
  baseFill?: string; baseFo?: number; hidden?: boolean; rimColor?: string; rimW?: number; ryK?: number;
}> = ({ cx, cy, rx, h, fill = NEUTRAL.f, topFill = NEUTRAL.t, fo = 1, stroke = SLATE, sw = 3, o = 1, baseFill, baseFo = 0.35, hidden = true, rimColor, rimW = 7, ryK = 0.3 }) => {
  if (o <= 0) return null;
  const ry = ryK * rx;
  return (
    <g opacity={o}>
      {hidden && <path d={`M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`} fill="none" stroke={C.muted} strokeWidth={1.5} strokeDasharray={dashed} />}
      <path d={`M ${cx - rx} ${cy - h} L ${cx - rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy} L ${cx + rx} ${cy - h} Z`} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      {baseFill && <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={baseFill} fillOpacity={baseFo} />}
      <ellipse cx={cx} cy={cy - h} rx={rx} ry={ry} fill={topFill} fillOpacity={fo} stroke={rimColor ?? stroke} strokeWidth={rimColor ? rimW : sw} />
    </g>
  );
};

/** Cone: ellipse base + two lines to an apex. */
export const Cone: React.FC<{ cx: number; cy: number; rx: number; h: number; fill?: string; stroke?: string; sw?: number; o?: number }> = ({ cx, cy, rx, h, fill = 'rgba(245,159,10,0.25)', stroke = SLATE, sw = 3, o = 1 }) => {
  if (o <= 0) return null;
  const ry = 0.3 * rx;
  return (
    <g opacity={o} strokeLinejoin="round">
      <path d={`M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`} fill="none" stroke={C.muted} strokeWidth={1.5} strokeDasharray={dashed} />
      <path d={`M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy} L ${cx} ${cy - h} Z`} fill={fill} stroke={stroke} strokeWidth={sw} />
    </g>
  );
};

/** Straight arrow from a to b. */
export const Arrow: React.FC<{ a: Px; b: Px; color: string; w?: number; o?: number }> = ({ a, b, color, w = 8, o = 1 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hd = (s: number) => `${b[0] - 26 * Math.cos(ang + s)} ${b[1] - 26 * Math.sin(ang + s)}`;
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${hd(0.5)} L ${b[0]} ${b[1]} L ${hd(-0.5)}`} />
    </g>
  );
};

/** Bracket between pixel points a and b, pushed out by `d` px along the unit normal n; with a tip in the middle. */
export const Brace: React.FC<{ a: Px; b: Px; n: Px; d?: number; color: string; o?: number; w?: number }> = ({ a, b, n, d = 16, color, o = 1, w = 6 }) => {
  if (o <= 0) return null;
  const m: Px = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const q = (p: Px, k: number): Px => [p[0] + n[0] * d * k, p[1] + n[1] * d * k];
  const path = [a, q(a, 1), q(m, 1), q(m, 1.8), q(m, 1), q(b, 1), b].map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ');
  return <path d={path} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

export const BigMk: React.FC<{ x: number; y: number; ok: boolean; start: number; k?: number; Mk: React.FC<{ x: number; y: number; ok: boolean; start: number }> }> = ({ x, y, ok, start, k = 1.5, Mk }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `scale(${k})`, transformOrigin: '0 0' }}>
    <Mk x={0} y={0} ok={ok} start={start} />
  </div>
);
