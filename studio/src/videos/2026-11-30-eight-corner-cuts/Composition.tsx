import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-eight-corner-cuts';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const RED = C.red;
const OK = C.green;
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const MET = '#8d9ab3';
const REDS = 'rgba(239, 67, 67, 0.38)';
const VIOS = 'rgba(123, 97, 255, 0.20)';
const VIOC = 'rgba(123, 97, 255, 0.34)';
const BLUS = 'rgba(60, 131, 246, 0.20)';
const BLUC = 'rgba(60, 131, 246, 0.34)';
const AMBS = 'rgba(245, 159, 10, 0.34)';
const GRNS = 'rgba(12, 194, 129, 0.22)';

// ---------- 3D: the projection from the brief (yaw -35 deg about z, pitch 22 deg about x) ----------
type V3 = [number, number, number];
type Cam = { k: number; ox: number; oy: number };
const CAM0: Cam = { k: 64, ox: 520, oy: 680 };
const D2R = Math.PI / 180;
const proj = (p: V3, c: Cam = CAM0): [number, number] => {
  const a = -35 * D2R;
  const b = 22 * D2R;
  const x1 = p[0] * Math.cos(a) - p[1] * Math.sin(a);
  const y1 = p[0] * Math.sin(a) + p[1] * Math.cos(a);
  const Y = y1 * Math.sin(b) + p[2] * Math.cos(b);
  return [c.ox + c.k * x1, c.oy - c.k * Y];
};
const depth = (p: V3) => {
  const a = -35 * D2R;
  const b = 22 * D2R;
  const y1 = p[0] * Math.sin(a) + p[1] * Math.cos(a);
  return y1 * Math.cos(b) - p[2] * Math.sin(b);
};
const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
const lc = (a: Cam, b: Cam, t: number): Cam => ({ k: a.k + (b.k - a.k) * t, ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t });

const vis = (f: number, s: number, e: number) => ease(f, s, 10) * (1 - ease(f, e - 8, 8));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

type Base = { cam?: Cam; s?: number; e?: number; op?: number };

const Poly: React.FC<Base & { p: V3[]; fill?: string; stroke?: string; sw?: number; dash?: string; off?: V3 }> = ({ p, cam = CAM0, s = -100, e = INF, op = 1, fill = 'none', stroke = 'none', sw = 4, dash, off }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e) * op;
  if (o < 0.003) return null;
  const pts = p.map((q) => proj(off ? add(q, off) : q, cam).join(',')).join(' ');
  return <Svg><polygon points={pts} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} opacity={o} /></Svg>;
};

const Seg: React.FC<Base & { a: V3; b: V3; stroke?: string; sw?: number; dash?: string; off?: V3; grow?: boolean }> = ({ a, b, cam = CAM0, s = -100, e = INF, op = 1, stroke = MET, sw = 5, dash, off, grow = true }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e) * op;
  if (o < 0.003) return null;
  const A = proj(off ? add(a, off) : a, cam);
  const B = proj(off ? add(b, off) : b, cam);
  const g = grow ? ease(f, s, 16) : 1;
  return <Svg><line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * g} y2={A[1] + (B[1] - A[1]) * g} stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={o} /></Svg>;
};

const Dot: React.FC<Base & { p: V3; fill?: string; r?: number; off?: V3 }> = ({ p, cam = CAM0, s = -100, e = INF, op = 1, fill = RED, r = 11, off }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e) * op;
  if (o < 0.003) return null;
  const A = proj(off ? add(p, off) : p, cam);
  return <Svg><circle cx={A[0]} cy={A[1]} r={r * pop(f, s)} fill={fill} stroke="#fff" strokeWidth={3} opacity={o} /></Svg>;
};

const Tet: React.FC<Base & { p: V3[]; fill?: string; cutFill?: string; stroke?: string; sw?: number; off?: V3; hide?: boolean }> = ({ p, cam = CAM0, s = -100, e = INF, op = 1, fill = VIOS, cutFill, stroke = VIO, sw = 3, off }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e) * op;
  if (o < 0.003) return null;
  const q = p.map((v) => proj(off ? add(v, off) : v, cam));
  const face = (a: number, b: number, c: number, fl: string) => <polygon key={`${a}${b}${c}`} points={[a, b, c].map((i) => q[i].join(',')).join(' ')} fill={fl} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />;
  return (
    <Svg>
      <g opacity={o}>
        {face(0, 1, 2, fill)}
        {face(0, 1, 3, fill)}
        {face(0, 2, 3, fill)}
        {face(1, 2, 3, cutFill ?? fill)}
      </g>
    </Svg>
  );
};

const Label: React.FC<{ x: number; y: number; s?: number; e?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, s = -100, e = INF, size = 48, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: center ? 'translate(-50%, -50%)' : undefined, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: o, textShadow: '0 0 6px #f6f7fb, 0 0 6px #f6f7fb, 0 0 10px #f6f7fb' }}>{children}</div>
  );
};

/** Label next to a 3D point. */
const Tag: React.FC<Base & { p: V3; dx?: number; dy?: number; size?: number; color?: string; children: React.ReactNode }> = ({ p, cam = CAM0, dx = 0, dy = 0, s = -100, e = INF, size = 48, color = C.ink, children }) => {
  const A = proj(p, cam);
  return <Label x={A[0] + dx} y={A[1] + dy} s={s} e={e} size={size} color={color}>{children}</Label>;
};

/** A dimension bracket between two 3D points, pushed sideways by d (pixels), with a label. */
const Brk: React.FC<Base & { a: V3; b: V3; d: [number, number]; label: React.ReactNode; color?: string; size?: number; off?: V3; ld?: number }> = ({ a, b, d, label, cam = CAM0, s = -100, e = INF, color = AMB, size = 52, off, ld = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o < 0.003) return null;
  const A = proj(off ? add(a, off) : a, cam);
  const B = proj(off ? add(b, off) : b, cam);
  const A2 = [A[0] + d[0], A[1] + d[1]];
  const B2 = [B[0] + d[0], B[1] + d[1]];
  const len = Math.hypot(d[0], d[1]) || 1;
  const mx = (A2[0] + B2[0]) / 2 + (d[0] / len) * 36 + ld;
  const my = (A2[1] + B2[1]) / 2 + (d[1] / len) * 36;
  return (
    <>
      <Svg>
        <g opacity={o} stroke={color} strokeWidth={5} strokeLinecap="round" fill="none">
          <line x1={A[0]} y1={A[1]} x2={A2[0]} y2={A2[1]} />
          <line x1={B[0]} y1={B[1]} x2={B2[0]} y2={B2[1]} />
          <line x1={A2[0]} y1={A2[1]} x2={B2[0]} y2={B2[1]} />
        </g>
      </Svg>
      <Label x={mx} y={my} s={s} e={e} size={size} color={color} weight={900}>{label}</Label>
    </>
  );
};

const Arrow: React.FC<Base & { a: V3; b: V3; stroke?: string; sw?: number }> = ({ a, b, cam = CAM0, s = -100, e = INF, stroke = AMB, sw = 8 }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e);
  if (o < 0.003) return null;
  const A = proj(a, cam);
  const B0 = proj(b, cam);
  const g = ease(f, s, 18);
  const B = [A[0] + (B0[0] - A[0]) * g, A[1] + (B0[1] - A[1]) * g];
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
  const h = 26;
  const p1 = [B[0] - h * Math.cos(ang - 0.45), B[1] - h * Math.sin(ang - 0.45)];
  const p2 = [B[0] - h * Math.cos(ang + 0.45), B[1] - h * Math.sin(ang + 0.45)];
  return (
    <Svg>
      <g opacity={o} stroke={stroke} strokeWidth={sw} strokeLinecap="round" fill="none">
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} />
        <polyline points={`${p1.join(',')} ${B.join(',')} ${p2.join(',')}`} />
      </g>
    </Svg>
  );
};

// ---------- the cube, its corner pieces and overlaps ----------
const CubeFig: React.FC<Base & { n?: number; dim?: number }> = ({ cam = CAM0, n = 6, s = -100, e = INF, op = 1, dim = 1 }) => {
  const q = (x: number, y: number, z: number): V3 => [x, y, z];
  const faces: V3[][] = [
    [q(0, 0, 0), q(n, 0, 0), q(n, 0, n), q(0, 0, n)],
    [q(n, 0, 0), q(n, n, 0), q(n, n, n), q(n, 0, n)],
    [q(0, 0, n), q(n, 0, n), q(n, n, n), q(0, n, n)],
  ];
  const solid: [V3, V3][] = [
    [q(0, 0, 0), q(n, 0, 0)], [q(n, 0, 0), q(n, 0, n)], [q(n, 0, n), q(0, 0, n)], [q(0, 0, n), q(0, 0, 0)],
    [q(n, 0, 0), q(n, n, 0)], [q(n, n, 0), q(n, n, n)], [q(n, n, n), q(n, 0, n)], [q(n, n, n), q(0, n, n)], [q(0, n, n), q(0, 0, n)],
  ];
  const hidden: [V3, V3][] = [[q(0, n, 0), q(n, n, 0)], [q(0, n, 0), q(0, 0, 0)], [q(0, n, 0), q(0, n, n)]];
  const o = op * dim;
  return (
    <>
      {faces.map((p, i) => <Poly key={i} p={p} cam={cam} s={s} e={e} op={o} fill="rgba(60, 131, 246, 0.07)" />)}
      {hidden.map(([a, b], i) => <Seg key={`h${i}`} a={a} b={b} cam={cam} s={s} e={e} op={o} grow={false} stroke={MET} sw={4} dash="4 11" />)}
      {solid.map(([a, b], i) => <Seg key={`s${i}`} a={a} b={b} cam={cam} s={s} e={e} op={o} grow={false} stroke={MET} sw={5} />)}
    </>
  );
};

const cornersOf = (n: number): V3[] => {
  const out: V3[] = [];
  for (const x of [0, n]) for (const y of [0, n]) for (const z of [0, n]) out.push([x, y, z]);
  return out;
};
const inward = (c: V3): V3 => [c[0] > 0 ? -1 : 1, c[1] > 0 ? -1 : 1, c[2] > 0 ? -1 : 1];
const pyrPts = (c: V3, k: number): V3[] => {
  const d = inward(c);
  return [c, [c[0] + k * d[0], c[1], c[2]], [c[0], c[1] + k * d[1], c[2]], [c[0], c[1], c[2] + k * d[2]]];
};
const cutFace = (c: V3, k: number): V3[] => pyrPts(c, k).slice(1);

/** One corner piece; liftS = frame it starts sliding outward (INF: stays in place). */
const Pyr: React.FC<Base & { c: V3; k?: number; liftS?: number; amt?: number; fill?: string; cutFill?: string; stroke?: string }> = ({ c, k = 4, liftS = -100, amt = 1.0, fill = VIOS, cutFill = VIOC, stroke = VIO, cam = CAM0, s = -100, e = INF, op = 1 }) => {
  const f = useCurrentFrame();
  const d = inward(c);
  const l = ease(f, liftS, 26) * amt;
  const off: V3 = [-d[0] * l, -d[1] * l, -d[2] * l];
  return <Tet p={pyrPts(c, k)} off={off} fill={fill} cutFill={cutFill} stroke={stroke} cam={cam} s={s} e={e} op={op} />;
};

const ORDER = [0, 4, 2, 6, 1, 5, 3, 7]; // corner indices in the order they step out

/** All eight corner pieces, drawn far to near. */
const AllPyrs: React.FC<Base & { n?: number; k?: number; liftAt: (i: number) => number; show?: (i: number) => number; amt?: number; fill?: string; cutFill?: string; stroke?: string }> = ({ n = 6, k = 4, liftAt, show, amt = 1.0, fill = VIOS, cutFill = VIOC, stroke = VIO, cam = CAM0, s = -100, e = INF, op = 1 }) => {
  const cs = cornersOf(n).map((c, i) => ({ c, i })).sort((a, b) => depth(b.c) - depth(a.c));
  return (
    <>
      {cs.map(({ c, i }) => <Pyr key={i} c={c} k={k} liftS={liftAt(i)} s={show ? show(i) : s} e={e} amt={amt} fill={fill} cutFill={cutFill} stroke={stroke} cam={cam} op={op} />)}
    </>
  );
};

/** The 12 edge overlaps: for an edge along axis a with the other two coordinates (b, c). */
const EDGES: { a: number; b: number; c: number }[] = [];
for (let a = 0; a < 3; a++) for (const b of [0, 6]) for (const c of [0, 6]) EDGES.push({ a, b, c });
const ovPts = (a: number, b: number, c: number, n = 6, k = 4): V3[] => {
  const lo = n - k;
  const mid = n / 2;
  const dd = k - mid;
  const ib = b === 0 ? 1 : -1;
  const ic = c === 0 ? 1 : -1;
  const mk = (t: number, u: number, v: number): V3 => {
    const r: number[] = [0, 0, 0];
    r[a] = t;
    r[(a + 1) % 3] = u;
    r[(a + 2) % 3] = v;
    return r as V3;
  };
  return [mk(lo, b, c), mk(k, b, c), mk(mid, b + ib * dd, c), mk(mid, b, c + ic * dd)];
};
const OV0 = ovPts(0, 0, 0);

// the kept solid: 24 vertices, drawn as its outline
const keptVerts = (): V3[] => {
  const out: V3[] = [];
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
    if (a === b) continue;
    const c = 3 - a - b;
    for (const fa of [0, 6]) for (const fc of [1, 5]) {
      const r: number[] = [0, 0, 0];
      r[a] = fa;
      r[b] = 3;
      r[c] = fc;
      out.push(r as V3);
    }
  }
  return out;
};
const hull = (pts: [number, number][]) => {
  const p = [...pts].sort((u, v) => u[0] - v[0] || u[1] - v[1]);
  const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  const up: [number, number][] = [];
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};
const Kept: React.FC<Base> = ({ cam = CAM0, s = -100, e = INF, op = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e) * op;
  if (o < 0.003) return null;
  const h = hull(keptVerts().map((v) => proj(v, cam)));
  return <Svg><polygon points={h.map((q) => q.join(',')).join(' ')} fill={GRNS} stroke={C.primary} strokeWidth={5} strokeLinejoin="round" opacity={o} /></Svg>;
};

// the diamond
const TIPS: V3[] = [[-2, 3, 3], [8, 3, 3], [3, -2, 3], [3, 8, 3], [3, 3, -2], [3, 3, 8]];
const OEDGES: [number, number][] = [];
for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (i >> 1 !== j >> 1) OEDGES.push([i, j]);
const Octa: React.FC<Base & { stroke?: string; fill?: string }> = ({ cam = CAM0, s = -100, e = INF, op = 1, stroke = VIO, fill = 'rgba(123, 97, 255, 0.05)' }) => (
  <>
    {[0, 1].flatMap((i) => [2, 3].flatMap((j) => [4, 5].map((k) => <Poly key={`${i}${j}${k}`} p={[TIPS[i], TIPS[j], TIPS[k]]} cam={cam} s={s} e={e} op={op} fill={fill} />)))}
    {OEDGES.map(([i, j]) => <Seg key={`${i}-${j}`} a={TIPS[i]} b={TIPS[j]} cam={cam} s={s} e={e} op={op} stroke={stroke} sw={4} />)}
  </>
);
const MIDSQ: V3[] = [TIPS[0], TIPS[2], TIPS[1], TIPS[3]];

/** The tip of the diamond that pokes out of the cube through the face of axis a, sign sg (+1 / -1). */
const tipPyr = (a: number, sg: number): V3[] => {
  const mk = (t: number, u: number, v: number): V3 => {
    const r: number[] = [3, 3, 3];
    r[a] = t;
    r[(a + 1) % 3] = u;
    r[(a + 2) % 3] = v;
    return r as V3;
  };
  const plane = 3 + 3 * sg;
  return [mk(3 + 5 * sg, 3, 3), mk(plane, 5, 3), mk(plane, 3, 5), mk(plane, 1, 3), mk(plane, 3, 1)];
};
const TipPyr: React.FC<Base & { a: number; sg: number; fill?: string; stroke?: string }> = ({ a, sg, cam = CAM0, s = -100, e = INF, op = 1, fill = REDS, stroke = RED }) => {
  const p = tipPyr(a, sg);
  return (
    <>
      {[1, 2, 3, 4].map((i) => <Poly key={i} p={[p[0], p[i], p[(i % 4) + 1]]} cam={cam} s={s} e={e} op={op} fill={fill} stroke={stroke} sw={3} />)}
    </>
  );
};
const TIPS6: [number, number][] = [[0, -1], [0, 1], [1, -1], [1, 1], [2, -1], [2, 1]];

// ---------- text building blocks ----------
const INK = C.ink;
const RX = 1160;
const SY = (i: number) => 150 + 135 * i;
const rc = (s: string) => T`\textcolor{#ef4343}{${s}}`;

const Eq: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x = RX, y, start, end = INF, tex, size = 56, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 14, borderRadius: 7, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }}>
      {children}
    </div>
  );
};

const Counter: React.FC<{ x: number; y: number; starts: number[]; color?: string }> = ({ x, y, starts, color = RED }) => {
  const f = useCurrentFrame();
  const n = starts.filter((s) => f >= s).length;
  if (n === 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 130, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{'×'}{n}</div>;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Frac: React.FC<{ n: string; size?: number }> = ({ n, size = 52 }) => <Tex tex={T`\dfrac{${n}}{3}`} size={size} />;

const chime = (s: Scene, i: number) => Math.min(s.lines[i].from + s.lines[i].frames - 4, at(s, i, 0.92));

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0.05) => at(scene, i, t);
  return (
    <>
      <CubeFig />
      <AllPyrs liftAt={() => 12} />
      <Chip x={1180} y={330} start={L(0, 0.35)} color={RED} soft size={118}>392/3 ?</Chip>
      <Strike x={1180} y={415} w={560} start={L(1, 0.02)} />
      <Tet p={OV0} s={L(1, 0.1)} fill={REDS} stroke={RED} sw={4} />
      <Seg a={[2, 0, 0]} b={[4, 0, 0]} s={L(1, 0.1)} stroke={RED} sw={14} />
    </>
  );
};

const CHOICES = ['136', '392', '404', '416', '500'];
const CHPOS: [number, number][] = [[1190, 520], [1420, 520], [1650, 520], [1190, 690], [1420, 690]];

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0.05) => at(scene, i, t);
  const f = useCurrentFrame();
  const seqT = L(2, 0.8);
  const step = 14;
  const liftAt = (i: number) => (i === 0 ? L(2, 0.45) : seqT + step * ORDER.indexOf(i));
  const showAt = (i: number) => (i === 0 ? L(2, 0.4) : seqT + step * ORDER.indexOf(i) - 8);
  const O: V3 = [0, 0, 0];
  return (
    <>
      <CubeFig />
      <Brk a={[0, 0, 0]} b={[0, 0, 6]} d={[-48, 0]} label="6" s={L(0, 0.3)} e={L(1, 0.02)} />
      <Dot p={[4, 0, 0]} s={L(1, 0.4)} e={L(2, 0.4)} />
      <Dot p={[0, 4, 0]} s={L(1, 0.5)} e={L(2, 0.4)} />
      <Dot p={[0, 0, 4]} s={L(1, 0.6)} e={L(2, 0.4)} />
      <Brk a={O} b={[4, 0, 0]} d={[0, 42]} label="4" s={L(1, 0.4)} e={L(2, 0.4)} />
      <Brk a={O} b={[0, 4, 0]} d={[-34, -44]} label="4" s={L(1, 0.5)} e={L(2, 0.4)} />
      <Brk a={O} b={[0, 0, 4]} d={[-48, 0]} label="4" s={L(1, 0.6)} e={L(2, 0.4)} />
      <Poly p={cutFace(O, 4)} s={L(2, 0.1)} fill={REDS} stroke={RED} sw={5} e={L(2, 0.4)} />
      <AllPyrs liftAt={liftAt} show={showAt} />
      <div style={{ position: 'absolute', left: 1190, top: 120, width: 690, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', boxShadow: '0 4px 18px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 4) }}>
        A cube has edge <b>6</b>. Cut off each corner by the plane through the 3 points <b>4</b> from it. What volume is left?
      </div>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ position: 'absolute', left: CHPOS[i][0], top: CHPOS[i][1], width: 215, boxSizing: 'border-box', background: C.card, borderRadius: 18, padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, i < 2 ? L(4, 0.1 + 0.4 * i) : L(5, 0.05 + 0.3 * (i - 2)), 10) }}>
          <span style={{ color: C.muted, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Frac n={c} />
        </div>
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0.05) => at(scene, i, t);
  return (
    <>
      <CubeFig />
      <Tet p={pyrPts([0, 0, 0], 4)} s={L(1, 0.05)} fill={VIOS} cutFill={VIOC} />
      <Brk a={[0, 0, 0]} b={[4, 0, 0]} d={[0, -44]} label="4" s={L(1, 0.15)} />
      <Eq x={1190} y={190} start={L(0, 0.1)} tex={T`6\times6\times6`} size={120} />
      <Chip x={1190} y={440} start={L(1, 0.5)} color={VIO} size={56}>Volume left = ?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <CubeFig />
    <AllPyrs liftAt={() => -100} />
    <Countdown scene={scene} seconds={5} x={1480} y={560} tick={TICK} />
  </>
);

const Sol1Corner: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0.05) => at(scene, i, t);
  const O: V3 = [0, 0, 0];
  const base: V3[] = [O, [4, 0, 0], [0, 4, 0]];
  return (
    <>
      <CubeFig dim={0.7} />
      <Tet p={pyrPts(O, 4)} s={L(0, 0.35)} fill={VIOS} cutFill={VIOC} />
      <Poly p={base} s={L(3, 0.1)} fill={AMBS} stroke={AMB} sw={5} />
      <Seg a={O} b={[0, 0, 4]} s={L(4, 0.1)} stroke={RED} sw={9} />
      <Dot p={O} fill={INK} s={L(0, 0.35)} r={12} />
      <Tag p={O} dx={-95} dy={30} s={L(0, 0.4)}>(0, 0, 0)</Tag>
      {([[4, 0, 0], [0, 4, 0], [0, 0, 4]] as V3[]).map((p, i) => <Dot key={i} p={p} s={L(1, 0.35 + 0.2 * i)} />)}
      <Tag p={[4, 0, 0]} dx={20} dy={46} s={L(1, 0.35)}>(4, 0, 0)</Tag>
      <Tag p={[0, 4, 0]} dx={110} dy={20} s={L(1, 0.55)}>(0, 4, 0)</Tag>
      <Tag p={[0, 0, 4]} dx={-110} dy={-6} s={L(1, 0.75)}>(0, 0, 4)</Tag>
      <Brk a={O} b={[0, 0, 4]} d={[-30, 0]} label="4" s={L(4, 0.15)} color={RED} e={INF} />
      <Eq y={SY(0)} start={L(2, 0.1)} end={L(2, 0.55)} tex={T`x+y+z=4`} />
      <Eq y={SY(0)} start={L(2, 0.55)} tex={T`x+y+z\le4`} />
      <Eq y={270} start={L(3, 0.35)} tex={T`\tfrac12\cdot4\cdot4=8`} />
      <Eq y={385} start={L(4, 0.3)} tex={T`V=\tfrac13\cdot\text{base}\cdot\text{height}`} size={52} />
      <Eq y={500} start={L(5, 0.15)} tex={T`\tfrac13\cdot8\cdot4=\dfrac{32}{3}`} />
      <Eq y={660} start={L(5, 0.6)} tex={T`8\cdot\dfrac{32}{3}=\dfrac{256}{3}`} />
    </>
  );
};

const ZOOM: Cam = { k: 86, ox: 250, oy: 560 };
const Sol1Overlap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0.05) => at(scene, i, t);
  const f = useCurrentFrame();
  const cam = lc(CAM0, ZOOM, ease(f, 0, 40));
  const tick = (x: number, s: number, lab: string, col = INK) => (
    <>
      <Seg a={[x, 0, 0]} b={[x, 0, -0.35]} cam={cam} s={s} stroke={col} sw={6} grow={false} />
      <Tag p={[x, 0, 0]} cam={cam} dy={46} s={s} color={col}>{lab}</Tag>
    </>
  );
  return (
    <>
      <CubeFig cam={cam} dim={0.5} />
      <Tet p={pyrPts([0, 0, 0], 4)} cam={cam} s={L(0, 0.1)} fill={VIOS} cutFill={VIOC} />
      <Tet p={pyrPts([6, 0, 0], 4)} cam={cam} s={L(0, 0.4)} fill={BLUS} cutFill={BLUC} stroke={BLU} />
      {tick(0, L(0, 0.1), '0')}
      {tick(6, L(0, 0.4), '6')}
      <Brk a={[0, 0, 0]} b={[4, 0, 0]} cam={cam} d={[0, 96]} label="4" s={L(0, 0.5)} color={VIO} ld={-44} />
      <Brk a={[6, 0, 0]} b={[2, 0, 0]} cam={cam} d={[0, 146]} label="4" s={L(0, 0.75)} color={BLU} />
      {tick(4, L(0, 0.5), '4')}
      {tick(2, L(0, 0.75), '2')}
      {tick(3, L(3, 0.1), '3', RED)}
      <Seg a={[2, 0, 0]} b={[4, 0, 0]} cam={cam} s={L(2, 0.2)} stroke={RED} sw={14} />
      <Dot p={[3, 1, 0]} cam={cam} s={L(3, 0.4)} />
      <Dot p={[3, 0, 1]} cam={cam} s={L(3, 0.5)} />
      <Seg a={[3, 0, 0]} b={[3, 1, 0]} cam={cam} s={L(3, 0.4)} stroke={RED} sw={5} dash="10 8" />
      <Seg a={[3, 0, 0]} b={[3, 0, 1]} cam={cam} s={L(3, 0.5)} stroke={RED} sw={5} dash="10 8" />
      <Tet p={OV0} cam={cam} s={L(4, 0.05)} fill={REDS} cutFill="rgba(239, 67, 67, 0.55)" stroke={RED} sw={5} />
      <Poly p={[OV0[0], OV0[1], OV0[2]]} cam={cam} s={L(4, 0.5)} stroke={AMB} sw={6} fill={AMBS} />
      <Seg a={[3, 0, 0]} b={[3, 0, 1]} cam={cam} s={L(5, 0.1)} stroke={AMB} sw={9} />
      <Eq y={SY(0)} start={L(1, 0.35)} tex={T`4+4=8>6`} />
      <Eq y={SY(1)} start={L(3, 0.7)} tex={T`4-3=1`} />
      <Eq y={SY(2)} start={L(4, 0.5)} tex={T`\tfrac12\cdot2\cdot1=1`} />
      <Eq y={SY(3)} start={L(5, 0.45)} tex={T`\tfrac13\cdot1\cdot1=\dfrac13`} />
    </>
  );
};

const Sol1Total: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0.05) => at(scene, i, t);
  const stagger = EDGES.map((_, i) => L(0, 0.08) + i * 8);
  const O: V3 = [0, 0, 0];
  return (
    <>
      <CubeFig dim={0.8} />
      {EDGES.map(({ a, b, c }, i) => <Tet key={i} p={ovPts(a, b, c)} s={stagger[i]} e={L(1, 0.0)} fill={REDS} cutFill="rgba(239, 67, 67, 0.55)" stroke={RED} sw={3} />)}
      {EDGES.map(({ a, b, c }, i) => <Tet key={`b${i}`} p={ovPts(a, b, c)} s={L(3, 0.0)} fill={REDS} cutFill="rgba(239, 67, 67, 0.55)" stroke={RED} sw={3} />)}
      <Win from={L(0, 0.05)} to={L(1, 0.0)}>
        <Counter x={RX + 20} y={SY(0)} starts={stagger} />
      </Win>
      {/* L1: two corners without a shared edge... walk along the edges */}
      <Tet p={pyrPts(O, 4)} s={L(1, 0.05)} e={L(2, 0.0)} fill={VIOS} cutFill={VIOC} />
      <Tet p={pyrPts([6, 6, 0], 4)} s={L(1, 0.15)} e={L(2, 0.0)} fill={BLUS} cutFill={BLUC} stroke={BLU} />
      <Seg a={O} b={[6, 0, 0]} s={L(1, 0.4)} e={L(2, 0.0)} stroke={AMB} sw={8} />
      <Seg a={[6, 0, 0]} b={[6, 6, 0]} s={L(1, 0.5)} e={L(2, 0.0)} stroke={AMB} sw={8} />
      <Tag p={[3, 0, 0]} dy={56} s={L(1, 0.4)} e={L(2, 0.0)} color={AMB}>6</Tag>
      <Tag p={[6, 3, 0]} dx={50} dy={26} s={L(1, 0.5)} e={L(2, 0.0)} color={AMB}>6</Tag>
      <Eq y={SY(0)} start={L(1, 0.3)} end={L(2, 0.0)} tex={T`6+6=12`} color={AMB} />
      <Eq y={SY(1)} start={L(1, 0.6)} end={L(2, 0.0)} tex={T`4+4=8`} color={VIO} />
      {/* L2: three corners */}
      <Tet p={pyrPts(O, 4)} s={L(2, 0.05)} e={L(3, 0.0)} fill={VIOS} cutFill={VIOC} />
      <Tet p={pyrPts([6, 0, 0], 4)} s={L(2, 0.1)} e={L(3, 0.0)} fill={BLUS} cutFill={BLUC} stroke={BLU} />
      <Tet p={pyrPts([0, 6, 0], 4)} s={L(2, 0.15)} e={L(3, 0.0)} fill="rgba(245,159,10,0.14)" cutFill="rgba(245,159,10,0.28)" stroke={AMB} />
      <Seg a={[6, 0, 0]} b={[0, 6, 0]} s={L(2, 0.5)} e={L(3, 0.0)} stroke={RED} sw={8} dash="14 10" />
      <Label x={RX} y={SY(0)} s={L(2, 0.5)} e={L(3, 0.0)} size={64} color={RED} center={false}>never meet</Label>
      <Eq y={140} start={L(3, 0.1)} tex={T`216-\dfrac{256}{3}+12\cdot\dfrac13`} size={52} />
      <Eq y={290} start={L(4, 0.15)} tex={T`216=\dfrac{648}{3}`} />
      <Eq y={440} start={L(5, 0.15)} tex={T`\dfrac{648-256+12}{3}`} />
      <Eq y={610} start={L(6, 0.1)} tex={T`=\dfrac{404}{3}`} size={62} color={OK} />
      <Answer x={1740} y={700} value="C" start={chime(scene, 6)} chime={CHIME} />
    </>
  );
};

const Sol2Diamond: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0.05) => at(scene, i, t);
  const ctr: V3 = [3, 3, 3];
  return (
    <>
      <CubeFig dim={0.8} />
      {cornersOf(6).map((c, i) => <Poly key={i} p={cutFace(c, 4)} s={L(0, 0.15 + 0.07 * i)} fill={VIOC} stroke={VIO} sw={3} />)}
      <Octa s={L(1, 0.1)} />
      <Kept s={L(2, 0.2)} />
      <Label x={RX} y={150} s={L(2, 0.2)} size={50} w={700} center={false} color={C.primary}>Keep what is inside the cube AND inside the diamond</Label>
      <Dot p={ctr} fill={INK} s={L(3, 0.1)} e={L(5, 0.0)} r={12} />
      <Tag p={ctr} dx={74} dy={32} s={L(3, 0.1)} e={L(5, 0.0)}>(3, 3, 3)</Tag>
      <Arrow a={ctr} b={[0, 3, 3]} s={L(3, 0.3)} e={L(5, 0.0)} />
      <Tag p={[0, 3, 3]} dx={-10} dy={-46} s={L(3, 0.5)} e={L(5, 0.0)} color={AMB}>x = 0</Tag>
      <Dot p={TIPS[0]} s={L(4, 0.35)} e={L(5, 0.0)} />
      <Brk a={[0, 3, 3]} b={TIPS[0]} d={[0, 56]} label="2" s={L(4, 0.5)} e={L(5, 0.0)} />
      <Eq y={SY(2)} start={L(4, 0.15)} end={L(4, 0.55)} tex={T`x+3+3=4`} size={50} />
      <Eq y={SY(2)} start={L(4, 0.55)} tex={T`x+3+3=4\Rightarrow x=-2`} size={50} />
      <Poly p={MIDSQ} s={L(5, 0.25)} fill={AMBS} stroke={AMB} sw={5} />
      <Brk a={ctr} b={TIPS[5]} d={[-50, 0]} label="5" s={L(5, 0.1)} color={RED} />
      <Chip x={RX} y={SY(3) + 40} start={L(5, 0.4)} color={VIO} size={46}>2 pyramids, back to back</Chip>
    </>
  );
};

const Sol2Trim: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0.05) => at(scene, i, t);
  const tipStarts = TIPS6.map((_, i) => L(2, 0.12) + i * 20);
  return (
    <>
      <CubeFig dim={0.8} />
      <Octa />
      <Poly p={MIDSQ} s={L(0, 0.05)} e={L(2, 0.0)} fill={AMBS} stroke={AMB} sw={5} />
      <Seg a={TIPS[0]} b={TIPS[1]} s={L(0, 0.3)} e={L(2, 0.0)} stroke={AMB} sw={7} />
      <Seg a={TIPS[2]} b={TIPS[3]} s={L(0, 0.45)} e={L(2, 0.0)} stroke={AMB} sw={7} />
      <Tag p={[5.5, 3, 3]} dx={-10} dy={-48} s={L(0, 0.3)} e={L(2, 0.0)} color={AMB}>10</Tag>
      <Tag p={[3, 6.5, 3]} dx={36} dy={-40} s={L(0, 0.45)} e={L(2, 0.0)} color={AMB}>10</Tag>
      {TIPS6.map(([a, sg], i) => <TipPyr key={i} a={a} sg={sg} s={tipStarts[i]} />)}
      <Win from={L(2, 0.1)} to={L(3, 0.0)}>
        <Counter x={RX + 20} y={520} starts={tipStarts} />
      </Win>
      <Win from={L(3, 0.0)} to={L(4, 0.0)}>
        <Poly p={[[0, 1, 3], [0, 3, 1], [0, 5, 3], [0, 3, 5]]} s={L(3, 0.1)} fill="rgba(239,67,67,0.45)" stroke={RED} sw={5} />
        <Seg a={[0, 1, 3]} b={[0, 5, 3]} s={L(3, 0.25)} stroke={INK} sw={6} />
        <Seg a={[0, 3, 1]} b={[0, 3, 5]} s={L(3, 0.35)} stroke={INK} sw={6} />
        <Brk a={[0, 3, 3]} b={TIPS[0]} d={[0, 56]} label="2" s={L(3, 0.7)} color={RED} />
        <Tag p={[0, 3, 5]} dx={6} dy={-44} s={L(3, 0.3)} color={INK}>4</Tag>
        <Tag p={[0, 5, 3]} dx={60} dy={6} s={L(3, 0.4)} color={INK}>4</Tag>
      </Win>
      <Eq y={SY(0)} start={L(0, 0.5)} end={L(5, 0.0)} tex={T`\dfrac{10\cdot10}{2}=50`} />
      <Eq y={SY(1)} start={L(1, 0.4)} end={L(5, 0.0)} tex={T`2\cdot\tfrac13\cdot50\cdot5=\dfrac{500}{3}`} size={52} />
      <Eq y={SY(2)} start={L(3, 0.3)} end={L(5, 0.0)} tex={T`\dfrac{4\cdot4}{2}=8`} />
      <Eq y={SY(3)} start={L(4, 0.15)} end={L(5, 0.0)} tex={T`\tfrac13\cdot8\cdot2=\dfrac{16}{3}`} />
      <Eq y={SY(4)} start={L(4, 0.6)} end={L(5, 0.0)} tex={T`6\cdot\dfrac{16}{3}=32`} />
      <Eq y={SY(0)} start={L(5, 0.1)} tex={T`\dfrac{500}{3}-32=\dfrac{500}{3}-\dfrac{96}{3}`} size={50} />
      <Eq y={SY(1)} start={L(5, 0.6)} tex={T`=\dfrac{404}{3}`} size={62} color={OK} />
      <Chip x={RX} y={SY(3) + 20} start={L(6, 0.15)} color={VIO} size={44}><div style={{ lineHeight: 1.25 }}>messy overlaps {'→'}<br />one big shape, then trim</div></Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0.05) => at(scene, i, t);
  const sqPyr = (): V3[][] => {
    const b: V3[] = [[0, 0, 0], [4, 0, 0], [4, 4, 0], [0, 4, 0]];
    const ap: V3 = [2, 2, 4];
    return [b, [b[0], b[1], ap], [b[1], b[2], ap], [b[2], b[3], ap], [b[3], b[0], ap]];
  };
  const hd = (t: string, col: string, s: number, x: number, y: number) => (
    <Chip x={x} y={y} start={s} color={col} size={44}>{t}</Chip>
  );
  const mc: Cam = { k: 26, ox: 1531, oy: 725 };
  return (
    <>
      {/* B */}
      <Card x={90} y={110} w={830} h={240} start={L(0, 0.02)} />
      {hd('B: forgot the overlaps', RED, L(0, 0.05), 120, 128)}
      <Eq x={125} y={205} start={L(0, 0.35)} tex={T`216-\dfrac{256}{3}=\dfrac{392}{3}`} size={56} />
      {/* D */}
      <Card x={960} y={110} w={870} h={240} start={L(1, 0.02)} />
      {hd('D: overlaps added twice', RED, L(1, 0.05), 990, 128)}
      <Eq x={995} y={205} start={L(1, 0.35)} tex={T`\dfrac{392}{3}+2\cdot12\cdot\dfrac13=\dfrac{416}{3}`} size={50} />
      {/* A */}
      <Card x={90} y={370} w={830} h={480} start={L(2, 0.02)} />
      {hd('A: a square base', RED, L(2, 0.05), 120, 388)}
      {sqPyr().map((p, i) => <Poly key={i} p={p} cam={{ k: 30, ox: 140, oy: 700 }} s={L(2, 0.15)} fill={i === 0 ? REDS : 'rgba(239,67,67,0.12)'} stroke={RED} sw={3} />)}
      <Label x={235} y={770} s={L(2, 0.3)} size={48} color={RED}>4{'×'}4</Label>
      <Eq x={380} y={460} start={L(2, 0.5)} tex={T`\tfrac13\cdot16\cdot4=\dfrac{64}{3}`} size={46} />
      <Eq x={380} y={590} start={L(3, 0.1)} tex={T`216-8\cdot\dfrac{64}{3}`} size={46} />
      <Eq x={380} y={730} start={L(3, 0.5)} tex={T`=\dfrac{648-512}{3}=\dfrac{136}{3}`} size={46} />
      {/* E */}
      <Card x={960} y={370} w={870} h={480} start={L(4, 0.02)} />
      {hd('E: the diamond alone', RED, L(4, 0.05), 990, 388)}
      <Octa cam={mc} s={L(4, 0.1)} />
      {TIPS6.map(([a, sg], i) => <TipPyr key={i} a={a} sg={sg} cam={mc} s={L(4, 0.15)} />)}
      <Eq x={1010} y={520} start={L(4, 0.4)} tex={T`\dfrac{500}{3}`} size={80} color={RED} />
      <Label x={1010} y={730} s={L(4, 0.5)} size={40} color={C.muted} center={false}>red tips still on</Label>
    </>
  );
};

const VCAM: Cam = { k: 48, ox: 480, oy: 620 };
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0.05) => at(scene, i, t);
  const O: V3 = [0, 0, 0];
  return (
    <>
      <CubeFig cam={VCAM} n={8} />
      <Brk a={O} b={[0, 0, 8]} cam={VCAM} d={[-48, 0]} label="8" s={L(0, 0.4)} color={C.ink} />
      <Dot p={[6, 0, 0]} cam={VCAM} s={L(1, 0.3)} />
      <Dot p={[0, 6, 0]} cam={VCAM} s={L(1, 0.4)} />
      <Dot p={[0, 0, 6]} cam={VCAM} s={L(1, 0.5)} />
      <Brk a={O} b={[6, 0, 0]} cam={VCAM} d={[0, -44]} label="6" s={L(1, 0.3)} />
      <Tet p={pyrPts(O, 6)} cam={VCAM} s={L(1, 0.6)} fill={VIOS} cutFill={VIOC} />
      <Chip x={1170} y={250} start={L(0, 0.3)} color={VIO} size={64}>Edge 8</Chip>
      <Chip x={1170} y={420} start={L(1, 0.3)} color={RED} size={64} soft>Cut at 6</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <CubeFig cam={VCAM} n={8} />
    <Tet p={pyrPts([0, 0, 0], 6)} cam={VCAM} fill={VIOS} cutFill={VIOC} />
    <Countdown scene={scene} seconds={5} x={1480} y={560} tick={TICK} />
  </>
);

const VAns: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0.05) => at(scene, i, t);
  const O: V3 = [0, 0, 0];
  const v = (x: number, s: number, lab: string, col = INK) => (
    <>
      <Seg a={[x, 0, 0]} b={[x, 0, -0.4]} cam={VCAM} s={s} stroke={col} sw={6} grow={false} />
      <Tag p={[x, 0, 0]} cam={VCAM} dy={44} s={s} color={col}>{lab}</Tag>
    </>
  );
  const ov = ovPts(0, 0, 0, 8, 6);
  return (
    <>
      <CubeFig cam={VCAM} n={8} dim={0.8} />
      <Tet p={pyrPts(O, 6)} cam={VCAM} s={L(0, 0.1)} e={L(2, 0.0)} fill={VIOS} cutFill={VIOC} />
      <Tet p={pyrPts([8, 0, 0], 6)} cam={VCAM} s={L(1, 0.2)} e={L(2, 0.0)} fill={BLUS} cutFill={BLUC} stroke={BLU} />
      {v(0, L(1, 0.1), '0')}
      {v(8, L(1, 0.1), '8')}
      {v(4, L(1, 0.2), '4')}
      {v(6, L(1, 0.3), '6')}
      {v(2, L(1, 0.5), '2')}
      <Brk a={[0, 0, 0]} b={[6, 0, 0]} cam={VCAM} d={[0, -55]} label="6" s={L(1, 0.3)} color={VIO} e={L(2, 0.0)} />
      <Brk a={[8, 0, 0]} b={[2, 0, 0]} cam={VCAM} d={[0, 88]} label="6" s={L(1, 0.5)} color={BLU} e={L(2, 0.0)} />
      <Seg a={[2, 0, 0]} b={[6, 0, 0]} cam={VCAM} s={L(1, 0.8)} stroke={RED} sw={14} />
      <Tet p={ov} cam={VCAM} s={L(2, 0.1)} fill={REDS} cutFill="rgba(239,67,67,0.55)" stroke={RED} sw={4} />
      <Eq y={SY(0)} start={L(0, 0.15)} end={L(1, 0.0)} tex={T`\tfrac12\cdot6\cdot6=18`} />
      <Eq y={SY(1)} start={L(0, 0.45)} end={L(1, 0.0)} tex={T`\tfrac13\cdot18\cdot6=36`} />
      <Eq y={SY(2)} start={L(0, 0.75)} end={L(1, 0.0)} tex={T`8\cdot36=288`} />
      <Eq y={SY(0)} start={L(1, 0.35)} end={L(2, 0.0)} tex={T`6+6=12`} />
      <Eq y={SY(1)} start={L(1, 0.75)} end={L(2, 0.0)} tex={T`12-8=4`} />
      <Eq y={SY(0)} start={L(2, 0.1)} end={L(3, 0.0)} tex={T`\tfrac12\cdot4\cdot2=4`} />
      <Eq y={SY(1)} start={L(2, 0.4)} end={L(3, 0.0)} tex={T`\tfrac13\cdot4\cdot2=\dfrac83`} />
      <Eq y={SY(2)} start={L(2, 0.7)} end={L(3, 0.0)} tex={T`12\cdot\dfrac83=32`} />
      <Eq y={SY(0)} start={L(3, 0.15)} end={L(4, 0.0)} tex={T`288-32=256`} />
      <Eq y={SY(0)} start={L(4, 0.1)} tex={T`8^3=512`} />
      <Eq y={SY(1)} start={L(4, 0.5)} tex={T`512-256=256`} size={62} color={OK} />
      <Answer x={1700} y={640} value="256" start={chime(scene, 4)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0.05) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <CubeFig />
      <AllPyrs liftAt={() => -100} e={L(1, 0.05)} />
      {EDGES.map(({ a, b, c }, i) => <Tet key={i} p={ovPts(a, b, c)} s={L(1, 0.1) + i * 4} fill={REDS} cutFill="rgba(239,67,67,0.6)" stroke={RED} sw={4} />)}
      <div style={{ position: 'absolute', left: 1190, top: 190, width: 690, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.primary}`, borderRadius: 30, padding: '30px 36px', fontSize: 58, fontWeight: 900, lineHeight: 1.25, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, L(0, 0.15), 14) }}>
        Subtract the pieces, add back each overlap once
      </div>
      <Chip x={1190} y={560} start={L(1, 0.1)} color={RED} size={50} soft><div style={{ lineHeight: 1.25 }}>First: which pieces<br />can meet?</div></Chip>
      <SignOff start={L(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-corner': Sol1Corner,
  'sol1-overlap': Sol1Overlap,
  'sol1-total': Sol1Total,
  'sol2-diamond': Sol2Diamond,
  'sol2-trim': Sol2Trim,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cube with its eight corner pieces pulled out and one red overlap on the front edge.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="u" style={{ color: RED }}>392/3?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 640 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translate(-270px, -105px) scale(0.82)', transformOrigin: '0 0' }}>
        <CubeFig />
        <AllPyrs liftAt={() => -100} amt={1.5} />
        <Tet p={OV0} fill="rgba(239,67,67,0.6)" stroke={RED} sw={5} />
        <Seg a={[2, 0, 0]} b={[4, 0, 0]} stroke={RED} sw={16} grow={false} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
