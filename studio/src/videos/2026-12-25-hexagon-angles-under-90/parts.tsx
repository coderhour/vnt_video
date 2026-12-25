import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Countdown } from '../../lib/PauseCard';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-hexagon-angles-under-90';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const INK = C.ink;
export const RED = C.red;
export const OK = C.green;
export const VIO = C.violet;
export const GRN = C.primary;
export const AMB = '#d98200';
export const BLU = '#3c83f6';
export const S3 = Math.sqrt(3);
const D2R = Math.PI / 180;

export type Pt = [number, number];
export type M = ((x: number, y: number) => Pt) & { s: number };
export const mk2 = (ox: number, oy: number, s: number) => mk(ox, oy, s);
const mk = (ox: number, oy: number, s: number): M => Object.assign((x: number, y: number): Pt => [ox + s * x, oy - s * y], { s });
export const H = mk(480, 470, 200); // main view
export const K = mk(480, 720 - 380 * S3, 380); // zoom on side AB
export const Z = mk(480, 130, 360); // zoom on slice OAB
export const V = mk(480, 470, 300); // square
export const I = mk(0, 0, 1); // pixel space (y down is NOT flipped: use with care)
export const pxPt = (m: M, p: Pt): Pt => m(p[0], p[1]);

// ---- geometry
export const COR: Pt[] = [[-1, -S3], [1, -S3], [2, 0], [1, S3], [-1, S3], [-2, 0]]; // A..F, counter-clockwise, AB is the bottom side
export const O: Pt = [0, 0];
export const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const lp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const SMID = (i: number): Pt => mid(COR[i % 6], COR[(i + 1) % 6]); // side midpoints (M = SMID(0))
export const XN = (i: number): Pt => mid(O, COR[i % 6]); // crossings = midpoints of OA..OF (N = XN(0))
export const rot = (p: Pt, deg: number): Pt => {
  const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
};
export const angDeg = (v: Pt, p: Pt, q: Pt) => {
  const a = Math.atan2(p[1] - v[1], p[0] - v[0]), b = Math.atan2(q[1] - v[1], q[0] - v[0]);
  return Math.abs(((b - a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) / D2R;
};
export const arcPts = (c: Pt, r: number, a0: number, a1: number, n = 40): Pt[] =>
  Array.from({ length: n + 1 }, (_, k) => { const t = a0 + ((a1 - a0) * k) / n; return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)] as Pt; });
/** radius arc from p to q around c, the short way. */
export const arcBetween = (c: Pt, p: Pt, q: Pt, n = 30): Pt[] => {
  const a = Math.atan2(p[1] - c[1], p[0] - c[0]), b = Math.atan2(q[1] - c[1], q[0] - c[0]);
  const d = ((b - a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
  return arcPts(c, Math.hypot(p[0] - c[0], p[1] - c[1]), a, a + d, n);
};
/** half-disk of radius 1 on side i (bulging into the hexagon). */
export const halfDisk = (i: number): Pt[] => {
  const phi = (-90 + 60 * i) * D2R;
  return arcPts(SMID(i), 1, phi + Math.PI / 2, phi + (3 * Math.PI) / 2);
};
export const capArc = (i: number) => arcBetween(SMID(i), XN(i), XN(i + 1));
export const GOOD: Pt[] = [0, 1, 2, 3, 4, 5].flatMap((i) => capArc(i));
export const SMALL: Pt[] = [0, 1, 2, 3, 4, 5].map((i) => XN(i));
export const R6 = [0, 1, 2, 3, 4, 5];

// ---- timing
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const pulse = (f: number, a: number, b: number) => (f >= a && f < b ? 0.5 + 0.5 * Math.sin((f - a) / 5) : 0);

// ---- svg primitives (all in a math view m)
const pp = (m: M, ps: Pt[]) => ps.map((p) => m(p[0], p[1]).join(',')).join(' ');
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);
/** Fades its children in at frame a (and out at b). */
export const W: React.FC<{ a: number; b?: number; op?: number; children: React.ReactNode }> = ({ a, b, op = 1, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b) * op;
  return o > 0 ? <g opacity={o}>{children}</g> : null;
};
export const Poly: React.FC<{ m: M; p: Pt[]; fill?: string; fo?: number; stroke?: string; sw?: number; dash?: boolean; closed?: boolean }> = ({ m, p, fill, fo = 0.3, stroke, sw = 7, dash, closed = true }) =>
  closed ? (
    <polygon points={pp(m, p)} fill={fill ?? 'none'} fillOpacity={fo} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash ? '16 11' : undefined} />
  ) : (
    <polyline points={pp(m, p)} fill="none" stroke={stroke ?? INK} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash ? '16 11' : undefined} />
  );
export const Seg: React.FC<{ m: M; a: Pt; b: Pt; color?: string; w?: number; dash?: boolean; t?: number }> = ({ m, a, b, color = INK, w = 8, dash, t = 1 }) => {
  const [x1, y1] = m(a[0], a[1]), [x2, y2] = m(b[0], b[1]);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * t} y2={y1 + (y2 - y1) * t} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '16 11' : undefined} />;
};
export const Dot: React.FC<{ m: M; p: Pt; r?: number; color?: string }> = ({ m, p, r = 11, color = INK }) => {
  const [x, y] = m(p[0], p[1]);
  return <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={3} />;
};
export const LabAt: React.FC<{ x: number; y: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, color = INK, size = 48, children }) => (
  <text x={x} y={y} fontSize={size} fontWeight={800} fill={color} textAnchor="middle" dominantBaseline="central" stroke={C.bg} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">{children}</text>
);
export const Lab: React.FC<{ m: M; p: Pt; dx?: number; dy?: number; color?: string; size?: number; children: React.ReactNode }> = ({ m, p, dx = 0, dy = 0, color, size, children }) => {
  const [x, y] = m(p[0], p[1]);
  return <LabAt x={x + dx} y={y + dy} color={color} size={size}>{children}</LabAt>;
};
export const Sub: React.FC<{ s: string; n: string }> = ({ s, n }) => <>{s}<tspan fontSize={32} dy={9}>{n}</tspan></>;

const dirAng = (m: M, v: Pt, p: Pt) => { const [vx, vy] = m(v[0], v[1]), [px, py] = m(p[0], p[1]); return Math.atan2(py - vy, px - vx); };
const sweep = (m: M, v: Pt, p: Pt, q: Pt) => { const a = dirAng(m, v, p), b = dirAng(m, v, q); return [a, ((b - a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI] as const; };
/** pixel point on the bisector of angle pvq at radius r. */
export const wedgeMid = (m: M, v: Pt, p: Pt, q: Pt, r: number): Pt => {
  const [a, d] = sweep(m, v, p, q), [vx, vy] = m(v[0], v[1]);
  return [vx + r * Math.cos(a + d / 2), vy + r * Math.sin(a + d / 2)];
};
export const Wedge: React.FC<{ m: M; v: Pt; p: Pt; q: Pt; r: number; fill: string; fo?: number; stroke?: string }> = ({ m, v, p, q, r, fill, fo = 0.35, stroke }) => {
  const [a, d] = sweep(m, v, p, q), [vx, vy] = m(v[0], v[1]);
  const pts = Array.from({ length: 21 }, (_, k) => `${vx + r * Math.cos(a + (d * k) / 20)},${vy + r * Math.sin(a + (d * k) / 20)}`);
  return <polygon points={`${vx},${vy} ${pts.join(' ')}`} fill={fill} fillOpacity={fo} stroke={stroke ?? fill} strokeWidth={4} strokeLinejoin="round" />;
};
export const RightMark: React.FC<{ m: M; v: Pt; p: Pt; q: Pt; size?: number; color?: string }> = ({ m, v, p, q, size = 40, color = INK }) => {
  const [vx, vy] = m(v[0], v[1]), a = dirAng(m, v, p), b = dirAng(m, v, q);
  const u = [Math.cos(a) * size, Math.sin(a) * size], w = [Math.cos(b) * size, Math.sin(b) * size];
  return <polyline points={`${vx + u[0]},${vy + u[1]} ${vx + u[0] + w[0]},${vy + u[1] + w[1]} ${vx + w[0]},${vy + w[1]}`} fill="none" stroke={color} strokeWidth={5} />;
};

export const HOFF: Pt[] = [[-48, 14], [48, 14], [50, 0], [52, -22], [-56, 18], [-52, 0]];
export const Hex: React.FC<{ m?: M; labels?: boolean; sw?: number }> = ({ m = H, labels = true, sw = 8 }) => {
  const off = HOFF;
  return (
    <>
      <Poly m={m} p={COR} stroke={INK} sw={sw} />
      {labels && COR.map((c, i) => <Lab key={i} m={m} p={c} dx={off[i][0]} dy={off[i][1]}>{'ABCDEF'[i]}</Lab>)}
    </>
  );
};
/** the six half-disks as ONE flat tint (group opacity, so overlaps don't darken). */
export const Bites: React.FC<{ m?: M; which?: number[]; fo?: number; color?: string }> = ({ m = H, which = R6, fo = 0.3, color = RED }) => (
  <g opacity={fo}>{which.map((i) => <polygon key={i} points={pp(m, halfDisk(i))} fill={color} />)}</g>
);

// ---- html pieces
export const Eq: React.FC<{ x: number; y: number; a: number; b?: number; tex: string; size?: number; color?: string }> = ({ x, y, a, b, tex, size = 56, color = INK }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, a, 14)) * 18}px)` }}><Tex tex={tex} size={size} color={color} /></div>;
};
export const Note: React.FC<{ x: number; y: number; a: number; b?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, a, b, color, size = 52, children }) => {
  const f = useCurrentFrame();
  const o = win(f, a, b);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - ease(f, a, 14)) * 18}px)`, opacity: o, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};
export const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
/** green rounded answer chip with a chime. */
export const Badge: React.FC<{ x: number; y: number; a: number; tex: string; size?: number }> = ({ x, y, a, tex, size = 64 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chime at={a} />
      {f >= a && <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${0.6 + 0.4 * ease(f, a, 10)})`, transformOrigin: 'left top', opacity: ease(f, a, 8), whiteSpace: 'nowrap', background: OK, color: '#fff', borderRadius: 28, padding: '10px 36px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}><Tex tex={tex} size={size} color="#fff" /></div>}
    </>
  );
};
const CH = [T`6\sqrt3-3\pi`, T`3\sqrt3-\pi`, T`\dfrac{3\sqrt3}{2}`, T`\pi`, T`3\sqrt3+\pi`];
/** question card (right) + neutral choices. */
export const QPanel: React.FC<{ y?: number; size?: number; marks?: number[]; variant?: boolean; cy?: number; csize?: number }> = ({ y = 95, size = 46, marks = [1e9, 1e9, 1e9], variant, cy, csize = 48 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 940, top: y, width: 940, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        {variant ? (
          <>Square ABCD has <Mark on={marks[0]}>side length 2</Mark>. A point P inside is good if <Mark on={marks[1]}><Tex tex={T`\angle APB<90^\circ`} size={size} /> and <Tex tex={T`\angle BPC<90^\circ`} size={size} /></Mark>. What is the <Mark on={marks[2]}>area</Mark> of the good points?</>
        ) : (
          <>A regular hexagon has <Mark on={marks[0]}>side length 2</Mark>. A point P inside is good if <Mark on={marks[1]}><Tex tex={T`\angle XPY<90^\circ`} size={size} /></Mark> for every side XY. What is the <Mark on={marks[2]}>area</Mark> of the set of good points?</>
        )}
      </div>
      {!variant && (
        <div style={{ position: 'absolute', left: 940, top: cy ?? y + 360, width: 940, display: 'flex', flexWrap: 'wrap', gap: csize < 40 ? 8 : 14, opacity: ease(f, 0, 8) }}>
          {CH.map((t, i) => (
            <div key={i} style={{ background: C.card, borderRadius: 18, padding: csize < 40 ? '4px 14px' : '6px 22px', display: 'flex', alignItems: 'center', gap: csize < 40 ? 8 : 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ color: C.muted, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
              <Tex tex={t} size={csize} />
            </div>
          ))}
        </div>
      )}
    </>
  );
};
export const Ring: React.FC<{ scene: Scene; x: number; y: number }> = ({ scene, x, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: `${x}px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);
export const fu = fadeUp;
