import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-cube-foam-coat';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // cube
const BLU = '#5aa9ff'; // face slabs
const PUR = '#7b61ff'; // edge quarter cylinders
const ORA = '#ff9f1c'; // corner eighth balls
const RED = C.red; // traps
const OK = C.green;
const INK = C.ink;
const MUTE = C.muted;
const OLD = '#a99bff';

// ---------- small building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
/** A maths row (KaTeX) that fades in at `start`; `box` draws the green answer box; `beat` pulses it. */
const Rw: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: boolean; beat?: number; center?: boolean }> = ({
  x, y, tex, start, end = INF, size = 60, color = INK, box = false, beat, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bs = beat !== undefined ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - beat) / 22))) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 14}px) scale(${bs})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)),
      ...(box ? { border: `6px solid ${OK}`, borderRadius: 24, padding: '8px 28px', background: '#fff', boxShadow: '0 8px 28px rgba(33,196,93,0.25)' } : {}) }}>
      <Tex tex={tex} size={size} color={box ? OK : color} />
    </div>
  );
};
/** A row of KaTeX parts; a part with `hi` gets a highlight background from that frame on. */
type HPart = { t: string; hi?: number; c?: string };
const HRow: React.FC<{ x: number; y: number; parts: HPart[]; start: number; size?: number; label?: string; lc?: string }> = ({ x, y, parts, start, size = 54, label, lc = INK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>
      {label && <span style={{ fontSize: 38, fontWeight: 800, color: lc, width: 190 }}>{label}</span>}
      {parts.map((p, i) => (
        <span key={i} style={{ padding: '2px 12px', borderRadius: 14, background: p.hi !== undefined ? `rgba(12,194,129,${0.22 * ease(f, p.hi, 10)})` : 'transparent', outline: p.hi !== undefined && f >= p.hi ? `4px solid rgba(12,194,129,${0.9 * ease(f, p.hi, 10)})` : 'none' }}>
          <Tex tex={p.t} size={size} color={p.c ?? INK} />
        </span>
      ))}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2', fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const XMark: React.FC<{ x: number; y: number; r?: number; start: number; end?: number; w?: number }> = ({ x, y, r = 40, start, end = INF, w = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r, overflow: 'visible' }} width={2 * r} height={2 * r}>
      <g transform={`translate(${r} ${r}) scale(${Math.min(1.1, p)})`} stroke={RED} strokeWidth={w} strokeLinecap="round">
        <line x1={-r * 0.7} y1={-r * 0.7} x2={r * 0.7} y2={r * 0.7} />
        <line x1={r * 0.7} y1={-r * 0.7} x2={-r * 0.7} y2={r * 0.7} />
      </g>
    </svg>
  );
};
const Tick: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 76 }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={OK} center weight={900}>✓</Label>
);
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- 3D: one projection for the whole video ----------
type V3 = [number, number, number];
type Cam = { s: number; cx: number; cy: number };
type Op = number | ((f: number) => number);
type Off = V3 | ((f: number) => V3);
const CAM: Cam = { s: 95, cx: 640, cy: 450 };
const pr = (p: V3, c: Cam): [number, number] => [c.cx + c.s * 0.866 * (p[0] - p[1]), c.cy + c.s * (0.5 * (p[0] + p[1]) - p[2])];
const add = (p: V3, o: V3): V3 => [p[0] + o[0], p[1] + o[1], p[2] + o[2]];
const RAD = 1.2247; // a unit ball projects to a disk of radius RAD * s
const val = <T,>(v: T | ((f: number) => T), f: number): T => (typeof v === 'function' ? (v as (f: number) => T)(f) : v);
const hull = (pts: [number, number][]): [number, number][] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: [number, number], a: [number, number], b: [number, number]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  const up: [number, number][] = [];
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};
const dPath = (pts: [number, number][]) => 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') + 'Z';
/** visibility: fade in at start, out before end, times a base opacity. */
const vis = (f: number, start: number, end: number, op: Op) => val(op, f) * ease(f, start, 8) * (1 - ease(f, end - 7, 7));

// point sets
const DEG = Math.PI / 180;
const SPH: V3[] = [];
for (let la = -90; la <= 90; la += 15) for (let lo = 0; lo < 360; lo += 15) {
  const c = Math.cos(la * DEG);
  SPH.push([c * Math.cos(lo * DEG), c * Math.sin(lo * DEG), Math.sin(la * DEG)]);
}
const sphere = (c: V3, keep: (d: V3) => boolean = () => true): V3[] => SPH.filter(keep).map((d) => add(c, d));
const eighth = (c: V3): V3[] => [c, ...sphere(c, (d) => d[0] * c[0] >= -1e-9 && d[1] * c[1] >= -1e-9 && d[2] * c[2] >= -1e-9)];
/** quarter cylinder along `axis` on the edge whose other two coordinates have signs a, b. */
const qcyl = (axis: number, a: number, b: number): V3[] => {
  const o1 = (axis + 1) % 3, o2 = (axis + 2) % 3;
  const out: V3[] = [];
  for (const t of [-1, 1]) {
    for (let th = 0; th <= 90; th += 15) {
      const p: V3 = [0, 0, 0];
      p[axis] = t; p[o1] = a * (1 + Math.cos(th * DEG)); p[o2] = b * (1 + Math.sin(th * DEG));
      out.push(p);
    }
    const q: V3 = [0, 0, 0];
    q[axis] = t; q[o1] = a; q[o2] = b;
    out.push(q);
  }
  return out;
};
const outward = (axis: number, a: number, b: number): V3 => {
  const o: V3 = [0, 0, 0];
  o[(axis + 1) % 3] = a; o[(axis + 2) % 3] = b;
  return o;
};
const boxPts = (lo: V3, hi: V3): V3[] => {
  const o: V3[] = [];
  for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) o.push([x, y, z]);
  return o;
};
const CORNERS: V3[] = boxPts([-1, -1, -1], [1, 1, 1]);
const EDGES: { axis: number; a: number; b: number }[] = [];
for (let axis = 0; axis < 3; axis++) for (const a of [1, -1]) for (const b of [1, -1]) EDGES.push({ axis, a, b });

/** Convex piece = hull of projected sample points. */
const Blob: React.FC<{ pts: V3[]; cam?: Cam; fill: string; op?: Op; stroke?: string; sw?: number; dash?: string; start?: number; end?: number; off?: Off }> = ({
  pts, cam = CAM, fill, op = 0.5, stroke, sw = 4, dash, start = -100, end = INF, off,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, op);
  if (o <= 0.004) return null;
  const of = off ? val(off, f) : ([0, 0, 0] as V3);
  const h = hull(pts.map((p) => pr(add(p, of), cam)));
  return <path d={dPath(h)} fill={fill} fillOpacity={o} stroke={stroke ?? fill} strokeOpacity={Math.min(1, o * 1.6)} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} />;
};
const SH: Record<string, [string, string, string]> = {
  [GRN]: ['#46dba8', GRN, '#08a46d'],
  [BLU]: ['#9bcdff', BLU, '#3f8be0'],
  [RED]: ['#f58a8a', RED, '#c92f2f'],
};
/** Box: three visible faces, 12 edges (hidden ones dashed when `hid`). */
const Box: React.FC<{ lo: V3; hi: V3; cam?: Cam; color?: string; op?: Op; sw?: number; stroke?: string; hid?: boolean; start?: number; end?: number; off?: Off; k?: (f: number) => number }> = ({
  lo, hi, cam = CAM, color = GRN, op = 0.85, sw = 4, stroke = '#1e2b3a', hid = false, start = -100, end = INF, off, k,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, op);
  if (o <= 0.004) return null;
  const kk = k ? k(f) : 1;
  const of = off ? val(off, f) : ([0, 0, 0] as V3);
  const l = lo.map((v) => v * kk) as V3, h = hi.map((v) => v * kk) as V3;
  const P = (x: number, y: number, z: number) => pr(add([x, y, z], of), cam);
  const poly = (pts: [number, number][]) => pts.map((p) => p.join(',')).join(' ');
  const cols = SH[color] ?? [color, color, color];
  const faces: [string, [number, number][]][] = [
    [cols[0], [P(l[0], l[1], h[2]), P(h[0], l[1], h[2]), P(h[0], h[1], h[2]), P(l[0], h[1], h[2])]],
    [cols[1], [P(h[0], l[1], l[2]), P(h[0], h[1], l[2]), P(h[0], h[1], h[2]), P(h[0], l[1], h[2])]],
    [cols[2], [P(l[0], h[1], l[2]), P(h[0], h[1], l[2]), P(h[0], h[1], h[2]), P(l[0], h[1], h[2])]],
  ];
  const corner = (i: number, j: number, m: number) => P(i ? h[0] : l[0], j ? h[1] : l[1], m ? h[2] : l[2]);
  const lines: { a: [number, number]; b: [number, number]; hidden: boolean }[] = [];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    lines.push({ a: corner(0, i, j), b: corner(1, i, j), hidden: !i && !j });
    lines.push({ a: corner(i, 0, j), b: corner(i, 1, j), hidden: !i && !j });
    lines.push({ a: corner(i, j, 0), b: corner(i, j, 1), hidden: !i && !j });
  }
  return (
    <g opacity={o}>
      {faces.map(([c, pts], i) => <polygon key={i} points={poly(pts)} fill={c} stroke="none" />)}
      {lines.map((l2, i) => (
        <line key={i} x1={l2.a[0]} y1={l2.a[1]} x2={l2.b[0]} y2={l2.b[1]} stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeDasharray={hid && l2.hidden ? `${sw * 2} ${sw * 2}` : undefined} opacity={hid && l2.hidden ? 0.5 : 1} />
      ))}
    </g>
  );
};
/** The coat silhouette: the cube's corners grown by a disk (exact projection of "all points within thick"). */
const coatHull = (cam: Cam, thick: number, k = 1): [number, number][] => {
  const pts: [number, number][] = [];
  for (const c of CORNERS) {
    const [x, y] = pr([c[0] * k, c[1] * k, c[2] * k], cam);
    for (let a = 0; a < 360; a += 10) pts.push([x + Math.cos(a * DEG) * RAD * cam.s * thick, y + Math.sin(a * DEG) * RAD * cam.s * thick]);
  }
  return hull(pts);
};
const Coat: React.FC<{ cam?: Cam; thick?: Op; k?: (f: number) => number; fill?: string; op?: Op; stroke?: string; sw?: number; dash?: string; start?: number; end?: number }> = ({
  cam = CAM, thick = 1, k, fill = PUR, op = 0.14, stroke = PUR, sw = 5, dash, start = -100, end = INF,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, op);
  if (o <= 0.004) return null;
  const h = coatHull(cam, Math.max(0.001, val(thick, f)), k ? k(f) : 1);
  return <path d={dPath(h)} fill={fill} fillOpacity={o} stroke={stroke} strokeOpacity={Math.min(1, o * 4)} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} />;
};
const Seg: React.FC<{ a: V3; b: V3; cam?: Cam; color?: string; sw?: number; dash?: string; start: number; end?: number; off?: Off }> = ({ a, b, cam = CAM, color = INK, sw = 6, dash, start, end = INF, off }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 1);
  if (o <= 0.004) return null;
  const of = off ? val(off, f) : ([0, 0, 0] as V3);
  const A = pr(add(a, of), cam), B = pr(add(b, of), cam);
  const p = ease(f, start, 14);
  return <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * p} y2={A[1] + (B[1] - A[1]) * p} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
const Dot: React.FC<{ p: V3; cam?: Cam; color?: string; r?: number; start: number; end?: number }> = ({ p, cam = CAM, color = INK, r = 14, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 1);
  if (o <= 0.004) return null;
  const [x, y] = pr(p, cam);
  return <circle cx={x} cy={y} r={r * Math.min(1.15, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
};
/** A text label anchored at a 3D point. */
const P3: React.FC<{ p: V3; cam?: Cam; dx?: number; dy?: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ p, cam = CAM, dx = 0, dy = 0, start, end = INF, size = 52, color = INK, center = true, children }) => {
  const [x, y] = pr(p, cam);
  return <Label x={x + dx} y={y + dy} start={start} end={end} size={size} color={color} center={center} weight={900}>{children}</Label>;
};
/** Plain 2D shapes (SVG) with a fade window. */
const G: React.FC<{ start?: number; end?: number; op?: Op; children: React.ReactNode }> = ({ start = -100, end = INF, op = 1, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, op);
  if (o <= 0.004) return null;
  return <g opacity={o}>{children}</g>;
};

// ---------- the 2D rounded square (end-on view of the coat) ----------
const RS: React.FC<{ cx?: number; cy?: number; u?: number; start: number; end?: number; hiCorner?: boolean; labels?: { sq?: number; strip?: number; arc?: number } }> = ({ cx = 640, cy = 450, u = 110, start, end = INF, hiCorner = false, labels }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const strips = [
    [-1, 1, 2, 1, 0], [-1, -2, 2, 1, 1], [1, -1, 1, 2, 2], [-2, -1, 1, 2, 3],
  ]; // x, y(bottom, y up), w, h, idx
  const arcs = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
  return (
    <g opacity={o}>
      {strips.map(([x, y, w, h, i]) => (
        <rect key={i} x={cx + x * u} y={cy - (y + h) * u} width={w * u} height={h * u} fill={BLU} fillOpacity={0.7} stroke="#fff" strokeWidth={3} opacity={hiCorner && ![0, 2].includes(i as number) ? 0.3 : 1} />
      ))}
      {arcs.map(([sx, sy], i) => {
        const Cx = cx + sx * u, Cy = cy - sy * u;
        const sweep = sx * sy > 0 ? 0 : 1;
        const hi = sx === 1 && sy === 1;
        return <path key={i} d={`M${Cx} ${Cy} L${Cx + sx * u} ${Cy} A${u} ${u} 0 0 ${sweep} ${Cx} ${Cy - sy * u} Z`} fill={PUR} fillOpacity={0.75} stroke="#fff" strokeWidth={3} opacity={hiCorner && !hi ? 0.3 : 1} />;
      })}
      <rect x={cx - u} y={cy - u} width={2 * u} height={2 * u} fill={GRN} fillOpacity={0.9} stroke="#fff" strokeWidth={3} />
      {labels && (
        <g fontWeight={900} fontSize={54} textAnchor="middle" fill="#fff" dominantBaseline="central">
          <text x={cx} y={cy} opacity={ease(f, labels.sq ?? INF, 8)}>4</text>
          {[[0, 1.5], [0, -1.5], [1.5, 0], [-1.5, 0]].map(([x, y], i) => <text key={i} x={cx + x * u} y={cy - y * u} opacity={ease(f, labels.strip ?? INF, 8)}>2</text>)}
          {arcs.map(([sx, sy], i) => <text key={i} x={cx + sx * 1.3 * u} y={cy - sy * 1.3 * u} fontSize={50} opacity={ease(f, labels.arc ?? INF, 8)}>π/4</text>)}
        </g>
      )}
    </g>
  );
};

// ---------- question card + choices ----------
const CH = [T`8+\dfrac{22\pi}{3}`, '32', T`32+\dfrac{4\pi}{3}`, T`32+6\pi`, T`32+\dfrac{22\pi}{3}`];
const Choices5: React.FC<{ x: number; y: number; gap?: number; size?: number; w?: number; start: (i: number) => number; hi?: number }> = ({ x, y, gap = 96, size = 34, w = 440, start, hi = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((t, i) => {
        const win = i === 4 && f >= hi;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * gap, width: w, boxSizing: 'border-box', height: gap - 6, display: 'flex', alignItems: 'center', gap: 20, background: win ? '#dcfce7' : '#fff', border: `5px solid ${win ? OK : '#e3e6ee'}`, borderRadius: 20, padding: '0 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start(i), 10), transform: win ? `scale(${1 + 0.06 * Math.sin(Math.PI * Math.min(1, (f - hi) / 22))})` : fadeUp(f, start(i), 10).transform }}>
            <span style={{ fontSize: 36, fontWeight: 900, color: win ? OK : MUTE, width: 36 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} color={win ? OK : INK} />
          </div>
        );
      })}
    </>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; fade?: boolean }> = ({ x, y, w, sz = 44, fade = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.34, ...(fade ? fadeUp(f, 0, 8) : {}) }}>
      A solid cube has edge length 2. What is the volume of the solid made of all points at most 1 unit from some point of the cube?
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Svg>
        <Coat thick={(f) => ease(f, 16, 80)} fill={PUR} op={0.16} sw={0} />
        <Box lo={[-1, -1, -1]} hi={[1, 1, 1]} hid />
        <Coat thick={(f) => ease(f, 16, 80)} op={0.1} stroke={PUR} sw={6} dash="14 10" />
      </Svg>
      <Chip x={1010} y={400} start={L1 + 4} color={PUR} size={64}>Volume = ?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const cam: Cam = { s: 72, cx: 420, cy: 470 };
  const P: V3 = [0.3, 0.2, 2], Q: V3 = [0.3, 0.2, 1];
  return (
    <>
      <QCard x={860} y={130} w={1020} />
      <Choices5 x={900} y={350} start={(i) => 14 + i * 10} />
      <Svg>
        <Box lo={[-1, -1, -1]} hi={[1, 1, 1]} cam={cam} hid />
        <Seg a={[1, -1, 1]} b={[1, 1, 1]} cam={cam} color={PUR} sw={10} start={L1 + 10} end={L2} />
        <Seg a={P} b={Q} cam={cam} dash="12 10" color={RED} start={L2 + 20} />
        <Dot p={P} cam={cam} color={RED} start={L2 + 8} />
        <Dot p={Q} cam={cam} color={INK} r={10} start={L2 + 30} />
      </Svg>
      <P3 p={[1, 0, 1]} cam={cam} dx={90} dy={-10} start={L1 + 14} end={L2} color={PUR} size={64}>2</P3>
      <P3 p={P} cam={cam} dx={-44} dy={-30} start={L2 + 10} color={RED} size={54}>P</P3>
      <P3 p={[0.3, 0.2, 1.5]} cam={cam} dx={110} dy={-30} start={L2 + 40} color={RED} size={54}>≤ 1</P3>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const cam: Cam = { s: 90, cx: 500, cy: 450 };
  const IN: V3 = [1, -1.6, 0.3], OUT: V3 = [1.5, -2.6, 1.4]; // 0.6 from the cube (inside), 1.72 (outside)
  const INN: V3 = [1, -1, 0.3], OUTN: V3 = [1, -1, 1];
  return (
    <>
      <Svg>
        <Coat cam={cam} thick={1} fill={PUR} op={0.12} sw={5} dash="14 10" start={14} />
        <Box lo={[-1, -1, -1]} hi={[1, 1, 1]} cam={cam} hid />
        <Seg a={IN} b={INN} cam={cam} color={OK} sw={6} start={L1 + 14} />
        <Dot p={IN} cam={cam} color={OK} start={L1 + 6} />
        <Seg a={OUT} b={OUTN} cam={cam} color={RED} sw={6} dash="12 10" start={L1 + 70} />
        <Dot p={OUT} cam={cam} color={RED} start={L1 + 60} />
      </Svg>
      <Tick x={pr(IN, cam)[0] + 40} y={pr(IN, cam)[1] - 30} start={L1 + 28} size={80} />
      <XMark x={pr(OUT, cam)[0] + 50} y={pr(OUT, cam)[1] - 40} start={L1 + 84} r={36} w={12} />
      <Chip x={1010} y={190} start={at(scene, 0, 0.1)} color={GRN} size={58}>edge 2</Chip>
      <Chip x={1010} y={310} start={at(scene, 0, 0.5)} color={PUR} size={58}>at most 1</Chip>
      <Label x={1010} y={450} start={L1 + 40} size={46} weight={800} color={OK}>✓ inside: within 1</Label>
      <Label x={1010} y={530} start={L1 + 90} size={46} weight={800} color={RED}>✗ outside: more than 1 away</Label>
      <Chip x={1010} y={680} start={L2 + 6} color={INK} size={58}>Volume = cube + coat</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1150} sz={42} fade={false} />
    <Choices5 x={60} y={340} gap={92} w={560} start={() => -100} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// solution 1: faces
const SLABS: { lo: V3; hi: V3; back: boolean }[] = [
  { lo: [-1, -1, -2], hi: [1, 1, -1], back: true },
  { lo: [-2, -1, -1], hi: [-1, 1, 1], back: true },
  { lo: [-1, -2, -1], hi: [1, -1, 1], back: true },
  { lo: [1, -1, -1], hi: [2, 1, 1], back: false },
  { lo: [-1, 1, -1], hi: [1, 2, 1], back: false },
  { lo: [-1, -1, 1], hi: [1, 1, 2], back: false },
];
const slabDir = (i: number): V3 => [[0, 0, -1], [-1, 0, 0], [0, -1, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]][i] as V3;
const Slab: React.FC<{ i: number; start: number; op?: Op; cam?: Cam; end?: number }> = ({ i, start, op = (f: number) => 0.6 - 0.28 * ease(f, start + 30, 10), cam = CAM, end }) => {
  const d = slabDir(i);
  return <Box lo={SLABS[i].lo} hi={SLABS[i].hi} cam={cam} color={BLU} op={op} sw={3} start={start} end={end} off={(f) => { const k = (1 - ease(f, start, 16)) * 0.7; return [d[0] * k, d[1] * k, d[2] * k]; }} />;
};
const Faces: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const order = [5, 3, 4, 1, 2, 0]; // top first, then the rest
  const t = (k: number) => (k === 0 ? L2 + 24 : L3 + 4 + (k - 1) * 22);
  const cnt = order.map((_, k) => t(k));
  const P: V3 = [0.4, -0.4, 2.0], Q: V3 = [0.4, -0.4, 1];
  return (
    <>
      <Svg>
        {[0, 1, 2].map((i) => <Slab key={i} i={i} start={t(order.indexOf(i))} />)}
        <Box lo={[-1, -1, -1]} hi={[1, 1, 1]} hid />
        <G start={L1 - 4} end={L2 + 20} op={0.5}><polygon points={[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]].map((p) => pr(p as V3, CAM).join(',')).join(' ')} fill={BLU} /></G>
        <Seg a={P} b={Q} color={RED} dash="12 10" start={L1 + 26} end={L2 + 20} />
        <Dot p={P} color={RED} start={L1 + 14} end={L2 + 20} />
        {[3, 4, 5].map((i) => <Slab key={i} i={i} start={t(order.indexOf(i))} />)}
      </Svg>
      <P3 p={P} dx={-50} dy={-34} start={L1 + 16} end={L2 + 20} color={RED} size={52}>P</P3>
      <P3 p={[0.4, -0.4, 1.5]} dx={90} dy={-10} start={L1 + 40} end={L2 + 20} color={RED} size={52}>≤ 1</P3>
      <P3 p={[0, 1, 2]} dx={0} dy={-4} start={L2 + 40} end={L3} color={INK} size={56}>2</P3>
      <P3 p={[1, 0, 2]} dx={64} dy={-4} start={L2 + 52} end={L3} color={INK} size={56}>2</P3>
      <P3 p={[1, 1, 1.5]} dx={74} dy={-10} start={L2 + 64} end={L3} color={INK} size={56}>1</P3>
      {cnt.map((s, k) => <Chip key={k} x={1480} y={170} start={s} end={cnt[k + 1] ?? INF} color={BLU} size={64}>×{k + 1}</Chip>)}
      <Rw x={1080} y={340} tex={T`6\times(2\cdot2\cdot1)=24`} start={lineEnd(scene, 3) - 60} size={64} beat={lineEnd(scene, 3) - 20} />
    </>
  );
};

// solution 1: edges
const Edges: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const P: V3 = [1.75, 1.35, 0.2], Q: V3 = [1, 1, 0.2];
  const qc = qcyl(2, 1, 1);
  const cam = CAM;
  return (
    <>
      <Win to={L2 - 4}>
        <Svg>
          <Box lo={[-1, -1, -1]} hi={[1, 1, 1]} hid />
          <Seg a={[1, 1, -1]} b={[1, 1, 1]} color={PUR} sw={12} start={L1 + 8} />
          <Seg a={P} b={Q} color={RED} dash="12 10" start={20} />
          <Dot p={P} color={RED} start={8} />
          <Dot p={Q} color={INK} r={11} start={30} />
        </Svg>
        <P3 p={P} dx={60} dy={-10} start={10} color={RED} size={52}>P</P3>
      </Win>
      <Win from={L2 - 2} to={L3 - 4}>
        <Svg><RS start={L2 + 2} hiCorner /></Svg>
        <Svg>
          {(() => { const x = 640 + 110, y = 450 - 110; return (
            <G start={L2 + 40}>
              <path d={`M${x + 34} ${y} L${x + 34} ${y - 34} L${x} ${y - 34}`} fill="none" stroke={INK} strokeWidth={6} />
            </G>
          ); })()}
        </Svg>
        <Label x={640 + 110 + 120} y={450 - 110 - 80} start={L2 + 44} size={52} weight={900} color={INK}>90°</Label>
        <Label x={1000} y={300} start={L2 + 60} size={50} weight={800} color={PUR} w={820}>the edge piece: a quarter turn around the corner</Label>
      </Win>
      <Win from={L3 - 2}>
        <Svg>
          <Slab i={3} start={L3} op={0.22} />
          <Slab i={4} start={L3} op={0.22} />
          <Box lo={[-1, -1, -1]} hi={[1, 1, 1]} hid />
          <Blob pts={qc} fill={PUR} op={0.7} start={L3 + 4} sw={4} />
          <Seg a={[1, 1, 1]} b={[2, 1, 1]} color="#fff" sw={7} start={L3 + 24} />
        </Svg>
        <P3 p={[1.5, 1, 1]} dx={130} dy={-24} start={L3 + 24} color={INK} size={52} center={false}>r = 1</P3>
        <P3 p={[1, 1, 0]} dx={110} dy={40} start={L3 + 60} color={INK} size={52} center={false}>length 2</P3>
        <Seg a={[2.05, 1, -1]} b={[2.05, 1, 1]} color={INK} sw={5} start={L3 + 56} />
      </Win>
    </>
  );
};

// solution 1: sum of edges
const EdgeSum: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const N = EDGES.length;
  const sp = (scene.lines[0].frames * 0.82) / N;
  const tk = (k: number) => 10 + k * sp;
  const dep = (e: { axis: number; a: number; b: number }) => { const m: V3 = [0, 0, 0]; m[(e.axis + 1) % 3] = e.a; m[(e.axis + 2) % 3] = e.b; return m[0] + m[1] + m[2]; };
  const backE = EDGES.map((e, k) => ({ e, k })).filter(({ e }) => dep(e) < -0.5);
  const frontE = EDGES.map((e, k) => ({ e, k })).filter(({ e }) => dep(e) >= -0.5);
  const piece = ({ e, k }: { e: { axis: number; a: number; b: number }; k: number }) => {
    const d = outward(e.axis, e.a, e.b);
    return <Blob key={k} pts={qcyl(e.axis, e.a, e.b)} fill={PUR} op={(f) => 0.5 * (1 - 0.35 * ease(f, tk(k) + sp, 6))} sw={3} start={tk(k)} off={(f) => { const q = (1 - ease(f, tk(k), 14)) * 0.9; return [d[0] * q, d[1] * q, d[2] * q]; }} />;
  };
  const cyl = (x: number, s: number, key: number) => (
    <G key={key} start={s}>
      <rect x={x - 90} y={400} width={180} height={190} fill="#8b77ff" />
      <ellipse cx={x} cy={590} rx={90} ry={34} fill="#8b77ff" />
      <ellipse cx={x} cy={400} rx={90} ry={34} fill="#b5a8ff" stroke="#fff" strokeWidth={4} />
    </G>
  );
  const q = L1 + 6;
  const mv = (f: number) => 1 - ease(f, q + 40, 26);
  return (
    <>
      <Win to={L1 - 2}>
        <Svg>
          {backE.map(piece)}
          <Box lo={[-1, -1, -1]} hi={[1, 1, 1]} hid />
          {frontE.map(piece)}
        </Svg>
        {EDGES.map((_, k) => <Chip key={k} x={1480} y={170} start={tk(k)} end={k < N - 1 ? tk(k + 1) : INF} color={PUR} size={64}>×{k + 1}</Chip>)}
      </Win>
      <Win from={L1 - 2}>
        <Svg>
          {[[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([sx, sy], i) => {
            const Cx = 520, Cy = 330, u = 90;
            return (
              <G key={i} start={q} end={q + 76}>
                <g transform={`translate(${sx * 1}, ${-sy * 1})`}>
                  <MovingQuarter sx={sx} sy={sy} cx={Cx} cy={Cy} u={u} m={mv} />
                </g>
              </G>
            );
          })}
          {[240, 520, 800].map((x, i) => cyl(x, q + 70 + i * 14, i))}
        </Svg>
        <Label x={520} y={650} center start={q + 70} size={50} color={PUR} weight={900}>3 full cylinders</Label>
      </Win>
      <Rw x={1080} y={250} tex={T`\pi\cdot1^2\cdot2=2\pi`} start={L2 + 14} size={66} color={PUR} />
      <Rw x={1080} y={400} tex={T`3\times2\pi=6\pi`} start={L3 + 6} size={72} color={PUR} beat={L3 + 40} />
    </>
  );
};
/** A quarter disc flying from its spread-out spot into the full disc. */
const MovingQuarter: React.FC<{ sx: number; sy: number; cx: number; cy: number; u: number; m: (f: number) => number }> = ({ sx, sy, cx, cy, u, m }) => {
  const f = useCurrentFrame();
  const d = m(f) * 150;
  const Cx = cx + sx * d, Cy = cy - sy * d;
  const sweep = sx * sy > 0 ? 0 : 1;
  return <path d={`M${Cx} ${Cy} L${Cx + sx * u} ${Cy} A${u} ${u} 0 0 ${sweep} ${Cx} ${Cy - sy * u} Z`} fill={PUR} fillOpacity={0.8} stroke="#fff" strokeWidth={3} />;
};

// solution 1: corners
const Corners: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const c0: V3 = [1, -1, 1];
  const P: V3 = [1.7, -1.7, 1.7];
  const fly = (c: V3) => (f: number): V3 => { const q = ease(f, L2 + 100, 36); return [-c[0] * q, -c[1] * q, -c[2] * q]; };
  const tk = (i: number) => L2 + 6 + i * 11;
  return (
    <>
      <Svg>
        <Box lo={[-1, -1, -1]} hi={[1, 1, 1]} hid op={(f) => 1 - ease(f, L2 + 80, 24) * 0.9} />
        <Seg a={P} b={c0} color={RED} dash="12 10" start={24} end={L1 + 4} />
        <Dot p={P} color={RED} start={10} end={L1 + 4} />
        <Dot p={c0} color={INK} r={11} start={34} end={L1 + 4} />
        <Seg a={c0} b={[-1, -1, 1]} color={INK} sw={9} start={L1 + 40} end={L2} />
        <Seg a={c0} b={[1, 1, 1]} color={INK} sw={9} start={L1 + 46} end={L2} />
        <Seg a={c0} b={[1, -1, -1]} color={INK} sw={9} start={L1 + 52} end={L2} />
        <Blob pts={eighth(c0)} fill={ORA} op={0.75} start={L1 + 4} end={L2 + 6} sw={4} />
        {CORNERS.map((c, i) => <Blob key={i} pts={eighth(c)} fill={ORA} op={0.6} start={tk(i)} sw={3} off={fly(c)} />)}
      </Svg>
      <P3 p={P} dx={64} dy={-14} start={12} end={L1 + 4} color={RED} size={52}>P</P3>
      <Label x={780} y={620} start={L1 + 60} end={L2} size={50} weight={900} color={INK}>3 walls meet</Label>
      <Chip x={1010} y={250} start={tk(0)} end={L3} color={ORA} size={58}>8 corners</Chip>
      <Label x={800} y={640} start={L2 + 140} end={L3 + 60} size={52} weight={900} color={ORA}>1 whole ball</Label>
      <Rw x={1080} y={400} tex={T`\dfrac{4}{3}\pi\cdot1^3=\dfrac{4\pi}{3}`} start={L3 + 10} size={66} color={ORA} beat={lineEnd(scene, 3) - 20} />
    </>
  );
};

// the assembled coat in colours
const Assembled: React.FC<{ cam: Cam; start: number; op?: number }> = ({ cam, start, op = 0.5 }) => (
  <>
    {[0, 1, 2].map((i) => <Box key={'b' + i} lo={SLABS[i].lo} hi={SLABS[i].hi} cam={cam} color={BLU} op={op} sw={2} start={start} />)}
    {EDGES.filter((e) => outward(e.axis, e.a, e.b).reduce((a, b) => a + b, 0) < -0.5).map((e, i) => <Blob key={'e' + i} pts={qcyl(e.axis, e.a, e.b)} cam={cam} fill={PUR} op={op} sw={2} start={start} />)}
    {CORNERS.filter((c) => c[0] + c[1] + c[2] < -0.5).map((c, i) => <Blob key={'c' + i} pts={eighth(c)} cam={cam} fill={ORA} op={op} sw={2} start={start} />)}
    <Box lo={[-1, -1, -1]} hi={[1, 1, 1]} cam={cam} hid start={start} />
    {[3, 4, 5].map((i) => <Box key={'f' + i} lo={SLABS[i].lo} hi={SLABS[i].hi} cam={cam} color={BLU} op={op} sw={2} start={start} />)}
    {EDGES.filter((e) => outward(e.axis, e.a, e.b).reduce((a, b) => a + b, 0) >= -0.5).map((e, i) => <Blob key={'g' + i} pts={qcyl(e.axis, e.a, e.b)} cam={cam} fill={PUR} op={op} sw={2} start={start} />)}
    {CORNERS.filter((c) => c[0] + c[1] + c[2] >= -0.5).map((c, i) => <Blob key={'h' + i} pts={eighth(c)} cam={cam} fill={ORA} op={op} sw={2} start={start} />)}
  </>
);

const Total: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const e = lineEnd(scene, 3);
  const cam: Cam = { s: 66, cx: 790, cy: 440 };
  return (
    <>
      <Svg><Assembled cam={cam} start={2} /></Svg>
      <Choices5 x={60} y={150} w={470} start={() => -100} hi={e} />
      <Rw x={1090} y={160} tex={T`8+24`} start={6} size={70} />
      <Rw x={1090} y={160} tex={T`8+24=32`} start={L1 + 6} size={70} />
      <Rw x={1090} y={270} tex={T`6\pi=\dfrac{18\pi}{3}`} start={L2 + 6} size={56} color={PUR} />
      <Rw x={1090} y={430} tex={T`\dfrac{18\pi}{3}+\dfrac{4\pi}{3}=\dfrac{22\pi}{3}`} start={L2 + 70} size={56} />
      <Rw x={1090} y={610} tex={T`32+\dfrac{22\pi}{3}`} start={L3 + 40} size={64} box beat={e - 8} />
      <Chime start={e} />
    </>
  );
};

// solution 2
const Idea: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const kf = (f: number) => 1 - ease(f, 14, 100);
  const O: V3 = [0, 0, 0];
  const ax = (v: V3, t: string, c: string, s: number) => {
    const A = pr(O, CAM), B = pr([v[0] * 1.9, v[1] * 1.9, v[2] * 1.9], CAM);
    return (
      <G key={t} start={s}>
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={c} strokeWidth={8} strokeLinecap="round" />
        <circle cx={B[0]} cy={B[1]} r={13} fill={c} />
        <text x={B[0] + (v[0] - v[1]) * 40} y={B[1] + 18 + (v[0] + v[1] - 2 * v[2]) * 16} fontSize={64} fontWeight={900} fill={c} textAnchor="middle">{t}</text>
      </G>
    );
  };
  return (
    <>
      <Svg>
        <Coat thick={1} k={kf} op={(f) => 0.14 * (1 - ease(f, L1 - 6, 14))} sw={5} end={L1 + 4} />
        <Box lo={[-1, -1, -1]} hi={[1, 1, 1]} k={kf} hid op={(f) => (kf(f) < 0.03 ? 0 : 0.85)} />
        <Dot p={O} color={INK} r={10} start={100} end={L1 + 4} />
        <Blob pts={sphere(O)} fill={ORA} op={0.5} start={L1 + 6} sw={5} />
        {ax([1, 0, 0], 'x', '#e0457b', L2 + 6)}
        {ax([0, 1, 0], 'y', '#2f8f5f', L2 + 22)}
        {ax([0, 0, 1], 'z', '#2f6fe0', L2 + 38)}
      </Svg>
      <Chip x={1010} y={250} start={L1 + 10} color={ORA} size={58}>ball, radius 1</Chip>
      <Rw x={1080} y={380} tex={T`\dfrac{4\pi}{3}`} start={L1 + 50} size={84} color={ORA} />
    </>
  );
};

const HB = (sgn: number, c: V3, axis: number): V3[] => sphere(c, (d) => sgn * d[axis] >= -1e-9);
const circX = (x: number): V3[] => { const o: V3[] = []; for (let a = 0; a < 360; a += 15) o.push([x, Math.cos(a * DEG), Math.sin(a * DEG)]); return o; };

const SolX: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const sl = (s: number) => (f: number) => ease(f, 40, 50) * s;
  return (
    <>
      <Svg>
        <G start={4} end={50}><polygon points={[[0, -1.5, -1.5], [0, 1.5, -1.5], [0, 1.5, 1.5], [0, -1.5, 1.5]].map((p) => pr(p as V3, CAM).join(',')).join(' ')} fill={INK} fillOpacity={0.1} stroke={INK} strokeWidth={4} strokeDasharray="10 8" /></G>
        <Blob pts={HB(-1, [0, 0, 0], 0)} fill={ORA} op={0.5} off={(f) => [-sl(1)(f), 0, 0]} />
        <Blob pts={[...circX(-1), ...circX(1)]} fill={PUR} op={0.5} start={L1} />
        <Blob pts={HB(1, [0, 0, 0], 0)} fill={ORA} op={0.5} off={(f) => [sl(1)(f), 0, 0]} />
        <Blob pts={circX(1)} fill={PUR} op={0.85} stroke="#4b36c9" sw={8} start={L1 + 50} />
      </Svg>
      <P3 p={[1.4, 0, 0]} dx={70} dy={-10} start={L1 + 56} color={PUR} size={56} center={false}>area π</P3>
      <Label x={950} y={630} start={at(scene, 0, 0.6)} size={48} weight={900} color={INK}>pull 2 apart</Label>
      <Rw x={1080} y={250} tex={T`\pi\times2=2\pi`} start={L2 + 30} size={74} color={PUR} beat={lineEnd(scene, 2) - 10} />
      <Label x={1080} y={400} start={lineEnd(scene, 2) - 30} size={54} weight={900} color={MUTE}>a capsule</Label>
    </>
  );
};

// capsule halves (y >= 0 / y <= 0)
const capHalf = (sgn: number): V3[] => [...HB(sgn, [-1, 0, 0], 1), ...HB(sgn, [1, 0, 0], 1)];
const stadium = (y: number): V3[] => {
  const o: V3[] = [];
  for (let t = -90; t <= 90; t += 15) { o.push([1 + Math.cos(t * DEG), y, Math.sin(t * DEG)]); o.push([-1 - Math.cos(t * DEG), y, Math.sin(t * DEG)]); }
  return o;
};
const SolY: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const sl = (f: number) => ease(f, 12, 56);
  const pil = (): V3[] => [[1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0]].flatMap((c) => sphere(c as V3));
  return (
    <>
      <Win to={L1 - 2}>
        <Svg>
          <Blob pts={capHalf(-1)} fill={OLD} op={0.5} off={(f) => [0, -sl(f), 0]} />
          <Blob pts={[...stadium(-1), ...stadium(1)]} fill={BLU} op={(f) => 0.5 * ease(f, 40, 30)} />
          <Blob pts={capHalf(1)} fill={OLD} op={0.5} off={(f) => [0, sl(f), 0]} />
        </Svg>
        <Label x={1000} y={640} start={30} size={48} weight={900} color={INK}>pull 2 apart</Label>
      </Win>
      <Win from={L1 - 2} to={L2 - 2}>
        <Svg>
          <rect x={640 - 150} y={450 - 150} width={300} height={300} fill={GRN} fillOpacity={0.9} stroke="#fff" strokeWidth={3} />
          <path d={`M${640 + 150} ${450 - 150} A150 150 0 0 1 ${640 + 150} ${450 + 150} Z`} fill={PUR} fillOpacity={0.75} stroke="#fff" strokeWidth={3} />
          <path d={`M${640 - 150} ${450 - 150} A150 150 0 0 0 ${640 - 150} ${450 + 150} Z`} fill={PUR} fillOpacity={0.75} stroke="#fff" strokeWidth={3} />
        </Svg>
        <Label x={640} y={470 - 20} center start={L1 + 30} size={56} weight={900} color="#fff">2×2</Label>
        <Label x={640 + 215} y={450 - 28} center start={L1 + 40} size={52} weight={900} color="#fff">π/2</Label>
        <Label x={640 - 215} y={450 - 28} center start={L1 + 40} size={52} weight={900} color="#fff">π/2</Label>
        <Label x={640} y={650} center start={L1 + 50} size={50} weight={800} color={MUTE}>4 wide, 2 tall</Label>
      </Win>
      <Win from={L2 - 2}>
        <Svg>
          <Blob pts={pil()} fill={OLD} op={0.55} sw={5} />
        </Svg>
        <Label x={640} y={690} center start={L2 + 30} size={48} weight={900} color={MUTE}>a pillow, 2 thick</Label>
      </Win>
      <Rw x={1080} y={250} tex={T`(\pi+4)\times2=2\pi+8`} start={L2 + 6} size={66} color={BLU} beat={lineEnd(scene, 2) - 10} />
    </>
  );
};

const rsq = (z: number): V3[] => {
  const o: V3[] = [];
  for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) for (let t = 0; t <= 90; t += 15) o.push([sx * (1 + Math.cos(t * DEG)), sy * (1 + Math.sin(t * DEG)), z]);
  return o;
};
const SolZ: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const sl = (f: number) => ease(f, 12, 56);
  const pilH = (sgn: number): V3[] => [[1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0]].flatMap((c) => HB(sgn, c as V3, 2));
  return (
    <>
      <Win to={L1 - 2}>
        <Svg>
          <Blob pts={pilH(-1)} fill={OLD} op={0.5} off={(f) => [0, 0, -sl(f)]} />
          <Blob pts={[...rsq(-1), ...rsq(1)]} fill={GRN} op={(f) => 0.4 * ease(f, 40, 30)} />
          <Blob pts={pilH(1)} fill={OLD} op={0.5} off={(f) => [0, 0, sl(f)]} />
        </Svg>
        <Label x={1000} y={700} start={30} size={48} weight={900} color={INK}>pull 2 apart</Label>
      </Win>
      <Win from={L1 - 2} to={L2 - 2}>
        <Svg><RS u={125} start={L1 + 2} labels={{ sq: at(scene, 1, 0.32), strip: at(scene, 1, 0.5), arc: at(scene, 1, 0.78) }} /></Svg>
      </Win>
      <Win from={L2 - 2}>
        <Svg>
          <Coat fill={PUR} op={0.16} sw={0} />
          <Box lo={[-1, -1, -1]} hi={[1, 1, 1]} hid op={0.5} />
          <Coat op={0.08} stroke={PUR} sw={6} dash="14 10" />
        </Svg>
        <Label x={640} y={770} center start={L2 + 60} size={48} weight={900} color={MUTE} end={INF}>the full coated cube</Label>
      </Win>
      <Rw x={1080} y={200} tex={T`4+8+\pi`} start={L2 + 4} size={66} color={GRN} />
      <Rw x={1080} y={320} tex={T`(4+8+\pi)\times2=24+2\pi`} start={L2 + 40} size={50} beat={lineEnd(scene, 2) - 10} />
    </>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const cam: Cam = { s: 62, cx: 790, cy: 420 };
  const l0 = [6, at(scene, 0, 0.4), at(scene, 0, 0.6), at(scene, 0, 0.8)];
  const hi = L1 + 20;
  return (
    <>
      <Svg><Assembled cam={cam} start={2} op={0.45} /></Svg>
      <Choices5 x={60} y={150} w={470} start={() => -100} hi={L3 + 80} />
      <HRow x={1080} y={120} start={l0[0]} size={46} label="ball" lc={ORA} parts={[{ t: T`\dfrac{4\pi}{3}`, c: ORA }]} />
      <HRow x={1080} y={225} start={l0[1]} size={46} label="gap 1" lc={PUR} parts={[{ t: T`2\pi`, c: PUR }]} />
      <HRow x={1080} y={300} start={l0[2]} size={46} label="gap 2" lc={BLU} parts={[{ t: '8', hi }, { t: T`+2\pi`, c: BLU }]} />
      <HRow x={1080} y={375} start={l0[3]} size={46} label="gap 3" lc={GRN} parts={[{ t: '24', hi: hi + 10 }, { t: T`+2\pi`, c: GRN }]} />
      <Rw x={1080} y={460} tex={T`8+24=32`} start={L1 + 40} size={54} />
      <Rw x={1080} y={535} tex={T`3\times2\pi+\dfrac{4\pi}{3}=\dfrac{22\pi}{3}`} start={L2 + 30} size={50} />
      <Rw x={1080} y={675} tex={T`32+\dfrac{22\pi}{3}`} start={L3 + 40} size={60} box />
    </>
  );
};

// traps
const PieceBox: React.FC<{ x: number; y: number; start: number; color: string; name: string; tex: string; gone?: number }> = ({ x, y, start, color, name, tex, gone }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g = gone !== undefined ? ease(f, gone, 10) : 0;
  const c = g > 0.5 ? '#b9bfcc' : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 380, height: 230, boxSizing: 'border-box', background: g > 0.5 ? '#f1f2f6' : '#fff', border: `6px solid ${c}`, borderRadius: 26, ...fadeUp(f, start, 10), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
      <div style={{ fontSize: 40, fontWeight: 900, color: c }}>{name}</div>
      <div style={{ textDecoration: g > 0.5 ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 7 }}><Tex tex={tex} size={58} color={c} /></div>
      {g > 0.5 && <svg style={{ position: 'absolute', right: 14, top: 10 }} width={54} height={54} viewBox="-30 -30 60 60"><g stroke={RED} strokeWidth={9} strokeLinecap="round"><line x1={-18} y1={-18} x2={18} y2={18} /><line x1={18} y1={-18} x2={-18} y2={18} /></g></svg>}
    </div>
  );
};
const TrapHead: React.FC<{ start: number; end: number; text: string }> = ({ start, end, text }) => (
  <>
    <Card x={60} y={120} w={1800} h={680} start={start} end={end} color={RED} />
    <Chip x={100} y={150} start={start + 4} end={end} color={RED} size={60}>{text}</Chip>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = [at(scene, 0), at(scene, 1), at(scene, 3), at(scene, 4)];
  const eA = at(scene, 1) - 4, eB = at(scene, 3) - 4, eC = at(scene, 4) - 4;
  const pcs = (start: number, gone: number | null, goneIdx: number) => (
    <>
      <PieceBox x={100} y={250} start={start + 14} color={GRN} name="cube" tex="8" gone={goneIdx === 0 ? start + 12 : undefined} />
      <PieceBox x={510} y={250} start={start + 24} color={BLU} name="slabs" tex="24" gone={goneIdx === 1 && gone !== null ? gone : undefined} />
      <PieceBox x={920} y={250} start={start + 34} color={PUR} name="edges" tex={T`6\pi`} gone={goneIdx === 2 && gone !== null ? gone : undefined} />
      <PieceBox x={1330} y={250} start={start + 44} color={ORA} name="corners" tex={T`\dfrac{4\pi}{3}`} gone={goneIdx === 3 && gone !== null ? gone : undefined} />
    </>
  );
  const camB: Cam = { s: 74, cx: 500, cy: 520 };
  const PB: V3 = [1.75, 1.35, 0];
  const notch = at(scene, 2);
  return (
    <>
      <Win from={s[0] - 2} to={eA}>
        <TrapHead start={s[0]} end={INF} text="A · 8 + 22π/3 ≈ 31.0" />
        {pcs(s[0], s[0] + 20, 1)}
        <Rw x={100} y={500} tex={T`8+6\pi+\dfrac{4\pi}{3}\approx31.0`} start={s[0] + 70} size={56} color={RED} />
        <Rw x={100} y={660} tex={T`\text{cube}+\text{slabs}=8+24=32`} start={at(scene, 0, 0.62)} size={56} />
        <Rw x={1180} y={660} tex={T`31.0<32`} start={at(scene, 0, 0.82)} size={64} color={RED} />
      </Win>
      <Win from={s[1] - 2} to={eB}>
        <TrapHead start={s[1]} end={INF} text="B · 32" />
        <Svg>
          {[0, 1, 2].map((i) => <Box key={i} lo={SLABS[i].lo} hi={SLABS[i].hi} cam={camB} color={RED} op={0.9} sw={3} start={s[1] + 16} />)}
          <Box lo={[-1, -1, -1]} hi={[1, 1, 1]} cam={camB} color={GRN} op={0.9} sw={3} start={s[1] + 16} />
          {[3, 4, 5].map((i) => <Box key={i} lo={SLABS[i].lo} hi={SLABS[i].hi} cam={camB} color={RED} op={0.9} sw={3} start={s[1] + 16} />)}
          <Seg a={PB} b={[1, 1, 0]} cam={camB} color={INK} dash="10 8" sw={6} start={notch + 24} />
          <Dot p={PB} cam={camB} color={INK} r={16} start={notch + 10} />
        </Svg>
        <Chip x={1020} y={190} start={s[1] + 20} color={RED} size={46} soft>cube + slabs only</Chip>
        <Rw x={1020} y={310} tex={T`8+24=32`} start={s[1] + 30} size={64} />
        <Label x={1020} y={440} start={s[1] + 60} size={46} weight={800} color={RED} w={800}>no rounded pieces: sharp notches</Label>
        <P3 p={PB} cam={camB} dx={48} dy={-10} start={notch + 12} color={INK} size={50} center={false}>P</P3>
        <Label x={1020} y={560} start={notch + 40} size={46} weight={800} color={INK} w={820}>P is within 1 of the edge, but this shape misses it</Label>
        <XMark x={1780} y={230} start={s[1] + 90} r={44} />
      </Win>
      <Win from={s[2] - 2} to={eC}>
        <TrapHead start={s[2]} end={INF} text="C · 32 + 4π/3" />
        {pcs(s[2], s[2] + 30, 2)}
        <Rw x={100} y={510} tex={T`8+24+\dfrac{4\pi}{3}=32+\dfrac{4\pi}{3}`} start={s[2] + 56} size={56} color={RED} />
        <Label x={100} y={680} start={s[2] + 70} size={46} weight={800} color={MUTE}>the 6π of edge pieces is missing</Label>
      </Win>
      <Win from={s[3] - 2}>
        <TrapHead start={s[3]} end={INF} text="D · 32 + 6π" />
        {pcs(s[3], s[3] + 30, 3)}
        <Rw x={100} y={520} tex={T`8+24+6\pi=32+6\pi`} start={s[3] + 56} size={60} color={RED} />
        <Label x={100} y={680} start={s[3] + 70} size={46} weight={800} color={MUTE}>the whole ball of corners is missing</Label>
      </Win>
    </>
  );
};

// variant
const VB = { lo: [-2, -1, -0.5] as V3, hi: [2, 1, 0.5] as V3 };
const CAMV: Cam = { s: 80, cx: 640, cy: 450 };
const VarQ: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Svg><Box lo={VB.lo} hi={VB.hi} cam={CAMV} hid /></Svg>
      <P3 p={[0, 1, -0.5]} cam={CAMV} dx={-40} dy={34} start={10} color={INK} size={64}>4</P3>
      <P3 p={[2, 0, -0.5]} cam={CAMV} dx={44} dy={20} start={24} color={INK} size={64}>2</P3>
      <P3 p={[2, 1, 0]} cam={CAMV} dx={-44} dy={-66} start={38} color={INK} size={64}>1</P3>
      <div style={{ position: 'absolute', left: 1010, top: 200, width: 850, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 700, lineHeight: 1.34, opacity: ease(useCurrentFrame(), L1 - 10, 12) }}>
        A box is 4 by 2 by 1. What is the volume of all points within 1 unit of the box?
      </div>
    </>
  );
};
const VarPause: SceneComponent = ({ scene }) => (
  <>
    <Svg><Box lo={VB.lo} hi={VB.hi} cam={{ s: 80, cx: 520, cy: 450 }} hid /></Svg>
    <P3 p={[0, 1, -0.5]} cam={{ s: 80, cx: 520, cy: 450 }} dx={-40} dy={34} start={0} color={INK} size={64}>4</P3>
    <P3 p={[2, 0, -0.5]} cam={{ s: 80, cx: 520, cy: 450 }} dx={44} dy={20} start={0} color={INK} size={64}>2</P3>
    <P3 p={[2, 1, 0]} cam={{ s: 80, cx: 520, cy: 450 }} dx={-44} dy={-66} start={0} color={INK} size={64}>1</P3>
    <Countdown scene={scene} seconds={5} x={1480} y={470} tick={TICK} />
  </>
);
const VarSol: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const cam: Cam = { s: 62, cx: 520, cy: 330 };
  const e = lineEnd(scene, 3);
  const g = [at(scene, 1, 0.2), at(scene, 1, 0.45), at(scene, 1, 0.7)];
  const gE = [[[-2, -1, -0.5], [2, -1, -0.5]], [[-2, 1, -0.5], [2, 1, -0.5]], [[-2, -1, 0.5], [2, -1, 0.5]], [[-2, 1, 0.5], [2, 1, 0.5]]] as V3[][];
  const gY = [[[2, -1, -0.5], [2, 1, -0.5]], [[-2, -1, -0.5], [-2, 1, -0.5]], [[2, -1, 0.5], [2, 1, 0.5]], [[-2, -1, 0.5], [-2, 1, 0.5]]] as V3[][];
  const gZ = [[[2, 1, -0.5], [2, 1, 0.5]], [[2, -1, -0.5], [2, -1, 0.5]], [[-2, 1, -0.5], [-2, 1, 0.5]], [[-2, -1, -0.5], [-2, -1, 0.5]]] as V3[][];
  const grp = (G3: V3[][], s: number, c: string) => G3.map((l, i) => <Seg key={i} a={l[0]} b={l[1]} cam={cam} color={c} sw={11} start={s + i * 3} end={s + 70} />);
  return (
    <>
      <Svg>
        <Box lo={VB.lo} hi={VB.hi} cam={cam} hid />
        {grp(gE, g[0], PUR)}
        {grp(gY, g[1], PUR)}
        {grp(gZ, g[2], PUR)}
      </Svg>
      <Rw x={60} y={560} tex={T`4\cdot2\cdot1=8`} start={5} size={54} />
      <Rw x={60} y={650} tex={T`2(8+4+2)=28`} start={at(scene, 0, 0.5)} size={54} color={BLU} />
      <Label x={1010} y={140} start={L1 + 10} size={48} weight={900} color={PUR}>edges:</Label>
      <Rw x={1250} y={130} tex={T`\pi(4+2+1)=7\pi`} start={L1 + 10} size={60} color={PUR} />
      <Label x={1010} y={240} start={L2 + 6} size={48} weight={900} color={ORA}>corners:</Label>
      <Rw x={1250} y={225} tex={T`\dfrac{4\pi}{3}`} start={L2 + 6} size={60} color={ORA} />
      <Rw x={1080} y={395} tex={T`8+28=36`} start={L3 + 6} size={56} />
      <Rw x={1080} y={470} tex={T`7\pi=\dfrac{21\pi}{3}`} start={L3 + 30} size={52} color={PUR} />
      <Rw x={1080} y={625} tex={T`36+\dfrac{25\pi}{3}`} start={L3 + 60} size={64} box beat={e - 8} />
      <Chime start={e} />
    </>
  );
};

// recap
const Recap: SceneComponent = ({ scene }) => {
  const cam: Cam = { s: 100, cx: 0, cy: 0 };
  const at3 = (cx: number, cy: number): Cam => ({ ...cam, cx, cy });
  const t = (i: number) => at(scene, 0, 0.12 + i * 0.28);
  const slab: V3[] = boxPts([-1, -1, -0.5], [1, 1, 0.5]);
  return (
    <>
      <Win to={at(scene, 1)}>
        <Svg>
          <Box lo={[-1, -1, -0.5]} hi={[1, 1, 0.5]} cam={at3(340, 400)} color={BLU} op={0.85} start={t(0)} />
          <Blob pts={qcyl(2, 1, 1).map((p) => [p[0] - 1, p[1] - 1, p[2] * 0.7] as V3)} cam={at3(960, 400)} fill={PUR} op={0.8} start={t(1)} sw={4} />
          <Blob pts={sphere([0, 0, 0])} cam={at3(1580, 400)} fill={ORA} op={0.8} start={t(2)} sw={4} />
        </Svg>
        <Label x={340} y={600} center start={t(0) + 6} size={58} weight={900} color={BLU}>faces: slabs</Label>
        <Label x={960} y={600} center start={t(1) + 6} size={58} weight={900} color={PUR}>edges: quarter cylinders</Label>
        <Label x={1580} y={600} center start={t(2) + 6} size={58} weight={900} color={ORA}>corners: one ball</Label>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-faces': Faces,
  'sol1-edges': Edges,
  'sol1-edgesum': EdgeSum,
  'sol1-corners': Corners,
  'sol1-total': Total,
  'sol2-idea': Idea,
  'sol2-x': SolX,
  'sol2-y': SolY,
  'sol2-z': SolZ,
  'sol2-sum': SolSum,
  traps: Traps,
  'var-q': VarQ,
  'var-pause': VarPause,
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the green cube inside its rounded foam coat, with the sharp 4x4x4 box (the trap) dashed in red. No answer, no numbers.
export const Thumb: React.FC = () => {
  const cam: Cam = { s: 72, cx: 340, cy: 320 };
  const sharp = hull(boxPts([-2, -2, -2], [2, 2, 2]).map((p) => pr(p, cam)));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="a"><span style={{ color: RED }}>32</span>?</span>]}>
      <svg width={680} height={640} viewBox="0 0 680 640" style={{ overflow: 'visible' }}>
        <path d={dPath(sharp)} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="16 12" opacity={0.55} />
        <Coat cam={cam} fill={PUR} op={0.18} sw={0} />
        {EDGES.filter((e) => outward(e.axis, e.a, e.b).reduce((a, b) => a + b, 0) < -0.5).map((e, i) => <Blob key={'e' + i} pts={qcyl(e.axis, e.a, e.b)} cam={cam} fill={PUR} op={0.28} sw={2} />)}
        <Box lo={[-1, -1, -1]} hi={[1, 1, 1]} cam={cam} hid sw={5} />
        {EDGES.filter((e) => outward(e.axis, e.a, e.b).reduce((a, b) => a + b, 0) >= -0.5).map((e, i) => <Blob key={'g' + i} pts={qcyl(e.axis, e.a, e.b)} cam={cam} fill={PUR} op={0.32} sw={2} />)}
        {CORNERS.filter((c) => c[0] + c[1] + c[2] >= -0.5).map((c, i) => <Blob key={'h' + i} pts={eighth(c)} cam={cam} fill={ORA} op={0.45} sw={2} />)}
        <Coat cam={cam} op={0.04} stroke={PUR} sw={6} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
