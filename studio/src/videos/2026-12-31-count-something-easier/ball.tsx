import { ease } from '../../lib/anim';
import { BE, BF, BV, cross, dot, type P2, type P3 } from './geo';
import { DARK, GREY, path, PUR } from './kit';

type M = [P3, P3, P3];
const rot = (ax: P3, a: number): M => {
  const l = Math.hypot(...ax) || 1;
  const [x, y, z] = ax.map((v) => v / l);
  const [c, s, t] = [Math.cos(a), Math.sin(a), 1 - Math.cos(a)];
  return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]];
};
const app = (m: M, v: P3): P3 => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
const mean = (vs: P3[]): P3 => [0, 1, 2].map((k) => vs.reduce((s, v) => s + v[k], 0) / vs.length) as P3;
export const U = 62; // px per unit; the side is 2 units
const R0 = BV.map((v) => app(rot([1, 0, 0], 0.32), app(rot([0, 1, 0], 0.5), v)));
/** Point V0: the corner nearest to us. Seam E0: a pentagon–hexagon side near the front, not at V0. */
export const V0 = R0.reduce((b, v, i) => (v[2] > R0[b][2] ? i : b), 0);
const has = (e: number[], n: number) => BF.find((q) => q.length === n && e.every((v) => q.includes(v)));
export const E0 = BE.filter((e) => has(e, 5) && !e.includes(V0)).sort((a, b) => R0[b[0]][2] + R0[b[1]][2] - R0[a[0]][2] - R0[a[1]][2])[0];
export const E0F = [has(E0, 5)!, has(E0, 6)!];

/** Corner positions: slow turn `yaw`, and `zoom` 0..1 brings V0 to the middle and enlarges. */
export const pose = (yaw: number, zoom = 0) => {
  const vs = R0.map((v) => app(rot([0, 1, 0], yaw), v));
  if (zoom <= 0) return vs;
  const l = Math.hypot(...vs[V0]);
  const n = vs[V0].map((v) => v / l) as P3;
  const m = rot(cross(n, [0, 0, 1]), Math.acos(n[2]) * zoom);
  return vs.map((v) => app(m, v));
};
export const flat = (v: P3, c: P2, k = U): P2 => [c[0] + v[0] * k, c[1] - v[1] * k];
export const front = (vs: P3[], q: number[]) => mean(q.map((i) => vs[i]))[2] > 0;

/** The ball. seam = 0..1 purple on all seams; tint(q) = [colour, opacity] over a panel. */
export const Ball: React.FC<{ c?: P2; yaw: number; zoom?: number; k?: number; seam?: number; o?: number; tint?: (q: number[]) => [string, number] | null; id?: string; children?: (at: (i: number) => P2, vs: P3[]) => React.ReactNode }> = ({ c = [460, 480], yaw, zoom = 0, k = U, seam = 0, o = 1, tint, id = 'ball', children }) => {
  if (o <= 0) return null;
  const vs = pose(yaw, zoom);
  const s = k * (1 + 1.9 * zoom);
  const at = (i: number) => flat(vs[i], c, s);
  const R = k * 5;
  return (
    <g opacity={o}>
      <defs><clipPath id={id}><circle cx={c[0]} cy={c[1]} r={R} /></clipPath></defs>
      <g clipPath={zoom > 0 ? `url(#${id})` : undefined}>
        {BF.filter((q) => front(vs, q)).map((q) => {
          const t = tint?.(q);
          const d = path(q.map(at));
          return (
            <g key={q.join()}>
              <path d={d} fill={q.length === 5 ? DARK : '#fff'} stroke={GREY} strokeWidth={5} strokeLinejoin="round" />
              {t && <path d={d} fill={t[0]} opacity={t[1]} />}
              {seam > 0 && <path d={d} fill="none" stroke={PUR} strokeWidth={9 + 5 * zoom} strokeLinejoin="round" opacity={seam} />}
            </g>
          );
        })}
        {children?.(at, vs)}
      </g>
      {zoom > 0 && <circle cx={c[0]} cy={c[1]} r={R} fill="none" stroke={DARK} strokeWidth={8} opacity={ease(zoom, 0, 0.5)} />}
    </g>
  );
};
