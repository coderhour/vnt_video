import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { Pt } from '../../lib/grid';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { F } from './fig';
import { AMB, BLU, GRN, Pg, VIO, cl, type Map } from './parts';

// ---- colours: one per quantity, the whole video ----
export const ROSE = '#db2777';
export const tI = (s = 'I') => cl('#0cc281', s);
export const tB = (s = 'B') => cl('#7b61ff', s);
export const tA = (s = 'A') => cl('#3c83f6', s);
export const tAm = (s: string) => cl('#f59f0a', s);
export const tRo = (s: string) => cl('#db2777', s);
export const PLAIN = '#c9ced8';
export const BLUE_FILL = 'rgba(60,131,246,0.12)';

// ---- lattice points of a polygon ----
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const hops = (p: Pt, q: Pt) => gcd(q[0] - p[0], q[1] - p[1]);
export const lattice = (poly: Pt[]) => {
  const edge = new Set<string>();
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const g = hops(p, q);
    for (let k = 0; k < g; k++) edge.add(`${p[0] + ((q[0] - p[0]) / g) * k},${p[1] + ((q[1] - p[1]) / g) * k}`);
  });
  const xs = poly.map((p) => p[0]);
  const ys = poly.map((p) => p[1]);
  const inPoly = (x: number, y: number) => {
    let c = false;
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length];
      if (p[1] > y !== q[1] > y && x < ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]) + p[0]) c = !c;
    });
    return c;
  };
  const inside: Pt[] = [];
  const edges: Pt[] = [];
  for (let y = Math.ceil(Math.max(...ys)); y >= Math.floor(Math.min(...ys)); y--) {
    for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
      if (edge.has(`${x},${y}`)) edges.push([x, y]);
      else if (inPoly(x, y)) inside.push([x, y]);
    }
  }
  return { inside, edges };
};

/** Dot grid over `box` = [x0, x1, y0, y1]; inside dots turn green from inAt (one every inStep frames), edge dots violet from edAt. */
export const Lat: React.FC<{ m: Map; box: [number, number, number, number]; poly: Pt[]; inAt?: number; edAt?: number; inStep?: number; edStep?: number; o?: number; r?: number; plainO?: number; only?: 'in' | 'ed' }> = ({
  m, box, poly, inAt, edAt, inStep = 1.5, edStep = 4, o = 1, r = 13, plainO = 1, only,
}) => {
  const f = useCurrentFrame();
  const { inside, edges } = lattice(poly);
  const key = (p: Pt) => `${p[0]},${p[1]}`;
  const inIdx = new Map2(inside.map((p, k) => [key(p), k]));
  const edIdx = new Map2(edges.map((p, k) => [key(p), k]));
  const dots: React.ReactNode[] = [];
  for (let y = box[3]; y >= box[2]; y--) {
    for (let x = box[0]; x <= box[1]; x++) {
      const k = key([x, y]);
      const [cx, cy] = m([x, y]);
      let col = PLAIN;
      let rad = 7;
      let op = plainO;
      const ii = inIdx.get(k);
      const ei = edIdx.get(k);
      if (ii !== undefined && inAt !== undefined && only !== 'ed') {
        const t = f - (inAt + ii * inStep);
        if (t >= 0) { col = GRN; rad = r * (1 + 0.45 * Math.max(0, 1 - t / 10)); op = 1; }
      } else if (ei !== undefined && edAt !== undefined && only !== 'in') {
        const t = f - (edAt + ei * edStep);
        if (t >= 0) { col = VIO; rad = r * (1 + 0.45 * Math.max(0, 1 - t / 10)); op = 1; }
      }
      dots.push(<circle key={k} cx={cx} cy={cy} r={rad} fill={col} opacity={op * o} />);
    }
  }
  return <g>{dots}</g>;
};
// tiny Map shim (the name Map is taken by the pixel-map type in parts.tsx)
class Map2 {
  private d: Record<string, number> = {};
  constructor(es: [string, number][]) { es.forEach(([k, v]) => { this.d[k] = v; }); }
  get(k: string) { return this.d[k]; }
}

/** How many of n dots (one every `step` frames from `at`) are on at frame f. */
export const cnt = (f: number, at: number, step: number, n: number) => Math.max(0, Math.min(n, Math.floor((f - at) / step) + 1));

// ---- the hook quadrilateral, Figure H ----
export const HP: Map = (p) => [260 + 100 * p[0], 800 - 100 * p[1]];
export const HQ: Pt[] = [[0, 1], [4, 0], [5, 3], [2, 5]];

export const HFig: React.FC<{ inAt?: number; edAt?: number; o?: number; m?: Map; r?: number; only?: 'in' | 'ed'; inStep?: number; edStep?: number }> = ({ inAt, edAt, o = 1, m = HP, r = 13, only, inStep = 1.5, edStep = 4 }) => (
  <g opacity={o}>
    <Pg p={HQ} m={m} fill={BLU} fo={0.12} stroke={BLU} w={m === HP ? 4 : 3} />
    <Lat m={m} box={[0, 6, 0, 6]} poly={HQ} inAt={inAt} edAt={edAt} r={r} only={only} inStep={inStep} edStep={edStep} />
  </g>
);

// ---- generic text pieces (HTML over the stage) ----
export const Big: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; w?: number; children: React.ReactNode; weight?: number; align?: 'left' | 'center' }> = ({ x, y, start, out, color = C.ink, size = 56, w, children, weight = 900, align = 'left' }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, ...s, opacity: op }}>
      {children}
    </div>
  );
};

/** A pale card (white, shadow) with maths or text inside. */
export const Card: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; fromX?: number; children: React.ReactNode; color?: string }> = ({ x, y, start, out, w, fromX = 0, children, color }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const op = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: op, transform: `translateX(${(1 - p) * fromX}px)`, background: C.card, borderRadius: 26, padding: '14px 34px', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', fontSize: 54, fontWeight: 900, color: color ?? C.ink, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

/** Pulsing ring around a pixel point. */
export const Ring: React.FC<{ p: Pt; a: number; b: number; color: string; r?: number }> = ({ p, a, b, color, r = 30 }) => {
  const f = useCurrentFrame();
  const t = (f - a) / Math.max(1, b - a);
  if (t < 0 || t > 1) return null;
  return <circle cx={p[0]} cy={p[1]} r={r + 26 * t} fill="none" stroke={color} strokeWidth={7} opacity={1 - t} />;
};

/** Arrow with a head from pixel a to pixel b, drawn to progress p. */
export const Arr: React.FC<{ a: Pt; b: Pt; p?: number; color: string; w?: number; o?: number; head?: number; dash?: string }> = ({ a, b, p = 1, color, w = 6, o = 1, head = 16, dash }) => {
  if (p <= 0.001 || o <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * Math.min(1, p), a[1] + (b[1] - a[1]) * Math.min(1, p)];
  const ang = Math.atan2(e[1] - a[1], e[0] - a[0]);
  const h = (s: number) => `${e[0] - head * Math.cos(ang + s)} ${e[1] - head * Math.sin(ang + s)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} strokeDasharray={dash} />
      {p > 0.05 && <path d={`M ${h(0.5)} L ${e[0]} ${e[1]} L ${h(-0.5)}`} />}
    </g>
  );
};

/** Small chevron at the middle of side a→b (pixel points) showing the walking direction. */
export const Dir: React.FC<{ a: Pt; b: Pt; o: number; color?: string }> = ({ a, b, o, color = C.muted }) => {
  if (o <= 0) return null;
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return (
    <g transform={`translate(${mx} ${my}) rotate(${(ang * 180) / Math.PI})`} opacity={o}>
      <path d="M -14 -16 L 14 0 L -14 16 Z" fill={color} />
    </g>
  );
};

// ---- the shoelace column ----
export type LaceP = {
  ox: number; oy: number;
  rows: [string, string][]; // corner texts, WITHOUT the repeated last row
  rowAt: number[]; // length rows.length + 1 (the last one is the repeat row)
  down: string[]; up: string[]; // product texts, length rows.length
  downAt: number[]; upAt: number[];
  dSum?: string; dSumAt?: number; uSum?: string; uSumAt?: number;
  rh?: number; out?: number; size?: number; pulseRow?: number;
  dim?: number[]; // indices of products shown dim (zeros)
  hl?: { down?: [number, number, number]; up?: [number, number, number] }; // [index, from, to] product highlight
};
export const Lace: React.FC<LaceP> = ({ ox, oy, rows, rowAt, down, up, downAt, upAt, dSum, dSumAt = 1e9, uSum, uSumAt = 1e9, rh = 64, out, size = 56, dim = [], hl }) => {
  const f = useCurrentFrame();
  const n = rows.length;
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (fo <= 0) return null;
  const cx1 = ox + 65;
  const cx2 = ox + 195;
  const roseX = ox - 95;
  const ambX = ox + 330;
  const ry = (i: number) => oy + rh * (i + 0.5);
  const all: [string, string][] = [...rows, rows[0]];
  const end = oy + rh * (n + 1);
  return (
    <div style={{ opacity: fo }}>
      <Stage>
        {rows.map((_, i) => {
          const a1 = F(f, downAt[i], 10);
          const a2 = F(f, upAt[i], 10);
          return (
            <g key={i}>
              <Arr a={[cx1 + 34, ry(i) + 12]} b={[cx2 - 34, ry(i + 1) - 12]} p={a1} color={AMB} w={6} head={15} />
              <Arr a={[cx1 + 34, ry(i + 1) - 12]} b={[cx2 - 34, ry(i) + 12]} p={a2} color={ROSE} w={6} head={15} />
            </g>
          );
        })}
        <line x1={cx1 - 62} x2={cx2 + 62} y1={oy + rh * n + 2} y2={oy + rh * n + 2} stroke={C.line} strokeWidth={3} opacity={F(f, rowAt[n], 8)} />
      </Stage>
      {all.map(([x, y], i) => {
        const s = fadeUp(f, rowAt[i], 10);
        const rep = i === n;
        return (
          <div key={i} style={{ position: 'absolute', left: ox, top: ry(i) - rh / 2, width: 260, height: rh, display: 'flex', alignItems: 'center', ...s, whiteSpace: 'nowrap', color: rep ? C.muted : C.ink }}>
            <div style={{ width: 130, textAlign: 'center' }}><Tex tex={x} size={size} color={rep ? C.muted : C.ink} /></div>
            <div style={{ width: 130, textAlign: 'center' }}><Tex tex={y} size={size} color={rep ? C.muted : C.ink} /></div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: ox, top: ry(n) + rh / 2 + 2, width: 260, textAlign: 'center', fontSize: 30, fontWeight: 800, color: C.muted, opacity: F(f, rowAt[n], 8), whiteSpace: 'nowrap' }}>↑ repeat</div>
      {rows.map((_, i) => {
        const yy = (ry(i) + ry(i + 1)) / 2 - rh / 2 + 0;
        const d1 = F(f, downAt[i], 8);
        const d2 = F(f, upAt[i], 8);
        const h1 = hl?.down && hl.down[0] === i ? 1 + 0.25 * ease(f, hl.down[1], 6) * (1 - ease(f, hl.down[2], 6)) : 1;
        const h2 = hl?.up && hl.up[0] === i ? 1 + 0.25 * ease(f, hl.up[1], 6) * (1 - ease(f, hl.up[2], 6)) : 1;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: ambX - 80, top: yy, width: 160, height: rh, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: d1 * (dim.includes(i) ? 0.45 : 1), transform: `scale(${h1})` }}>
              <Tex tex={down[i]} size={size} color={AMB} />
            </div>
            <div style={{ position: 'absolute', left: roseX - 80, top: yy, width: 160, height: rh, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: d2 * (dim.includes(i) ? 0.45 : 1), transform: `scale(${h2})` }}>
              <Tex tex={up[i]} size={size} color={ROSE} />
            </div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: ambX - 100, top: oy - 52, width: 200, textAlign: 'center', fontSize: 38, fontWeight: 900, color: AMB, opacity: F(f, Math.min(...downAt), 8) }}>down ↘</div>
      <div style={{ position: 'absolute', left: roseX - 100, top: oy - 52, width: 200, textAlign: 'center', fontSize: 38, fontWeight: 900, color: ROSE, opacity: F(f, Math.min(...upAt), 8) }}>up ↗</div>
      {dSum !== undefined && (
        <div style={{ position: 'absolute', left: ambX - 90, top: end + 10, width: 180, textAlign: 'center', borderTop: `4px solid ${AMB}`, opacity: F(f, dSumAt, 10) }}>
          <Tex tex={dSum} size={size + 6} color={AMB} />
        </div>
      )}
      {uSum !== undefined && (
        <div style={{ position: 'absolute', left: roseX - 90, top: end + 10, width: 180, textAlign: 'center', borderTop: `4px solid ${ROSE}`, opacity: F(f, uSumAt, 10) }}>
          <Tex tex={uSum} size={size + 6} color={ROSE} />
        </div>
      )}
    </div>
  );
};
export const laceEnd = (oy: number, n: number, rh = 64) => oy + rh * (n + 1) + 10 + 80;

export { AMB, BLU, GRN, VIO };
