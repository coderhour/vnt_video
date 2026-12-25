import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-square-folds-around-ball';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f08a1c'; // floor orange
const RED = C.red;
const BLU = C.blue;
const TEAL = '#10a8bd';
const INK = '#4a5163';
const BG = C.bg;
const cl = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- 3D: paper frame -> solid frame -> screen ----------
type V = [number, number, number];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crs = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: V) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: V): V => mul(a, 1 / (len(a) || 1));
const rotAxis = (p: V, k: V, th: number): V => {
  const c = Math.cos(th), s = Math.sin(th);
  return add(add(mul(p, c), mul(crs(k, p), s)), mul(k, dot(k, p) * (1 - c)));
};
const rotLine = (p: V, a: V, b: V, th: number): V => add(a, rotAxis(sub(p, a), unit(sub(b, a)), th));

type G = { s: number; base: Record<string, V>; sg: number; t1: number; t2: number; R: V[]; tv: V; ax: V; th: number; Cd: V; r: number };
const geoms: Record<number, G> = {};
const geom = (s: number): G => {
  if (geoms[s]) return geoms[s];
  const h = s / 2;
  const base: Record<string, V> = { A: [-h, -h, 0], B: [h, -h, 0], C: [h, h, 0], D: [-h, h, 0], M: [h, 0, 0], N: [0, h, 0] };
  const t1 = Math.PI - Math.acos(2 / 3), t2 = Math.PI - Math.acos(1 / 3);
  const sg = rotLine(base.B, base.A, base.M, -t1)[2] > 0 ? -1 : 1;
  const Pf = rotLine(base.B, base.A, base.M, sg * t1);
  const frame = (o: V, p1: V, p2: V) => {
    const e1 = unit(sub(p1, o)), e3 = unit(crs(sub(p1, o), sub(p2, o)));
    return [e1, crs(e3, e1), e3];
  };
  const mkMap = (Md: V, Nd: V) => {
    const Ad: V = [0, 0, s];
    const se = frame(base.A, base.M, base.N), de = frame(Ad, Md, Nd);
    const R: V[] = [0, 1, 2].map((r) => [0, 1, 2].map((c) => se.reduce((t, e, i) => t + de[i][r] * e[c], 0)) as V);
    const ap = (p: V): V => add(R.map((row) => dot(row, sub(p, base.A))) as V, Ad);
    return { R, ap };
  };
  let mp = mkMap([h, 0, 0], [0, h, 0]);
  if (len(mp.ap(Pf)) > 1e-6) mp = mkMap([0, h, 0], [h, 0, 0]);
  const Cd: V = [h / 2, h / 2, s / 2];
  const R = mp.R;
  const tv = sub(sub(mp.ap([0, 0, 0]), [0, 0, 0]), Cd); // R*0 + (Ad - R*A) - Cd
  const th = Math.acos(Math.max(-1, Math.min(1, (R[0][0] + R[1][1] + R[2][2] - 1) / 2)));
  const anti: V = [R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]];
  // a half-turn (the case here) has no antisymmetric part: R = 2kk' - I, so k is a column of (R + I) / 2
  const ax = len(anti) > 1e-6 ? unit(anti) : unit([0, 1, 2].map((c) => R[0][c] + (c === 0 ? 1 : 0)) as V);
  return (geoms[s] = { s, base, sg, t1, t2, R, tv, ax, th, Cd, r: s / 8 });
};
/** All named points for a fold progress and a "stand it on the floor" progress (stand=1: P at the origin, shifted to the solid's centre). */
const pose = (g: G, prog: number, stand: number): Record<string, V> => {
  const b = g.base;
  const raw: Record<string, V> = {
    A: b.A, M: b.M, N: b.N,
    B: rotLine(b.B, b.A, b.M, g.sg * prog * g.t1),
    C: rotLine(b.C, b.M, b.N, g.sg * prog * g.t2),
    D: rotLine(b.D, b.N, b.A, g.sg * prog * g.t1),
  };
  const out: Record<string, V> = {};
  for (const k of Object.keys(raw)) out[k] = add(rotAxis(raw[k], g.ax, stand * g.th), mul(g.tv, stand));
  out.P = out.B;
  return out;
};
/** A point given in the solid's own frame (P at the origin, M on one floor axis, N on the other, A up). */
const sol = (g: G, q: V): V => sub(q, g.Cd);

type Cam = { u: number; ox: number; oy: number; az: number; el: number };
const rad = Math.PI / 180;
const pj = (c: Cam, p: V): [number, number, number] => {
  const a = c.az * rad, e = c.el * rad;
  const X = -p[0] * Math.sin(a) + p[1] * Math.cos(a);
  const Y = -Math.sin(e) * (p[0] * Math.cos(a) + p[1] * Math.sin(a)) + p[2] * Math.cos(e);
  const W = Math.cos(e) * (p[0] * Math.cos(a) + p[1] * Math.sin(a)) + p[2] * Math.sin(e);
  return [c.ox + c.u * X, c.oy - c.u * Y, W];
};
const viewDir = (c: Cam): V => [Math.cos(c.el * rad) * Math.cos(c.az * rad), Math.cos(c.el * rad) * Math.sin(c.az * rad), Math.sin(c.el * rad)];
/** Camera for a fold progress and a stand progress. */
const camAt = (u: number, ox: number, oy: number, prog: number, stand: number): Cam => ({
  u: u * lerp(1, 0.95, stand), ox, oy: oy + 45 * stand, az: lerp(-90, 35, stand), el: lerp(lerp(90, 38, prog), 22, stand),
});
/** One 0..1 clock for "fold the flaps, then stand the solid on its floor". */
const fst = (t: number) => ({ prog: Math.min(1, t / 0.7), stand: cl((t - 0.7) / 0.3) });
const camSide: (u: number, ox: number, oy: number) => Cam = (u, ox, oy) => ({ u, ox, oy, az: -10, el: 22 });

// ---------- shared SVG bits ----------
const win = (f: number, s: number, e: number, d = 8) => (s <= 0 ? 1 : ease(f, s, d)) * (1 - ease(f, e - 7, 7));
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
type Win = { s?: number; e?: number };
const Tx: React.FC<{ x: number; y: number; c?: string; size?: number; children: React.ReactNode } & Win> = ({ x, y, c = INK, size = 48, s = 0, e = INF, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={c} textAnchor="middle" dominantBaseline="central" opacity={win(f, s, e, 8)}
      style={{ paintOrder: 'stroke', stroke: BG, strokeWidth: 9, strokeLinejoin: 'round' }}>{children}</text>
  );
};
const Seg: React.FC<{ a: [number, number]; b: [number, number]; c?: string; w?: number; dash?: string; gd?: number; op?: number } & Win> = ({ a, b, c = INK, w = 5, dash, gd = 0, op = 1, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const t = gd ? ease(f, s, gd) : 1;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * t} y2={a[1] + (b[1] - a[1]) * t} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * win(f, s, e, 6)} />;
};
const Dot: React.FC<{ p: [number, number]; r?: number; c?: string } & Win> = ({ p, r = 11, c = VIO, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * (s <= 0 ? 1 : Math.min(1.1, pop(f, s)))} fill={c} opacity={win(f, s, e, 4)} />;
};
const Poly: React.FC<{ pts: [number, number][]; fill?: string; fo?: number; stroke?: string; w?: number; dash?: string } & Win> = ({ pts, fill = 'none', fo = 0.3, stroke, w = 4, dash, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const v = win(f, s, e, 10);
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} fillOpacity={fo * v} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} strokeOpacity={v} />;
};
/** Equal-length tick across a screen-space segment. */
const Tk: React.FC<{ a: [number, number]; b: [number, number]; c?: string } & Win> = ({ a, b, c = VIO, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = (-(b[1] - a[1]) / L) * 14, ny = ((b[0] - a[0]) / L) * 14;
  return <line x1={mx - nx} y1={my - ny} x2={mx + nx} y2={my + ny} stroke={c} strokeWidth={6} strokeLinecap="round" opacity={win(f, s, e, 8)} />;
};
/** Right-angle mark at v between the directions to a and b (3D points, same camera). */
const RA: React.FC<{ cam: Cam; v: V; a: V; b: V; k: number; c?: string } & Win> = ({ cam, v, a, b, k, c = INK, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const ua = mul(unit(sub(a, v)), k), ub = mul(unit(sub(b, v)), k);
  const q = [add(v, ua), add(add(v, ua), ub), add(v, ub)].map((p) => pj(cam, p).slice(0, 2).join(','));
  return <polyline points={q.join(' ')} fill="none" stroke={c} strokeWidth={4} opacity={win(f, s, e, 8)} />;
};
/** Right-angle mark in flat 2D (screen directions). */
const RA2: React.FC<{ v: [number, number]; a: [number, number]; b: [number, number]; k?: number; c?: string } & Win> = ({ v, a, b, k = 26, c = INK, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const ua = [a[0] - v[0], a[1] - v[1]], ub = [b[0] - v[0], b[1] - v[1]];
  const la = Math.hypot(ua[0], ua[1]) || 1, lb = Math.hypot(ub[0], ub[1]) || 1;
  const p1 = [v[0] + (ua[0] / la) * k, v[1] + (ua[1] / la) * k], p3 = [v[0] + (ub[0] / lb) * k, v[1] + (ub[1] / lb) * k];
  const p2 = [p1[0] + (ub[0] / lb) * k, p1[1] + (ub[1] / lb) * k];
  return <polyline points={`${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`} fill="none" stroke={c} strokeWidth={4} opacity={win(f, s, e, 8)} />;
};

// ---------- the folding paper / solid ----------
const FACES: { n: string; v: [string, string, string]; col: string }[] = [
  { n: 'AMN', v: ['A', 'M', 'N'], col: TEAL },
  { n: 'ABM', v: ['A', 'B', 'M'], col: BLU },
  { n: 'ADN', v: ['A', 'D', 'N'], col: VIO },
  { n: 'MCN', v: ['M', 'C', 'N'], col: AMB },
];
const scr = (cam: Cam, p: V): [number, number] => {
  const q = pj(cam, p);
  return [q[0], q[1]];
};
type FoldProps = {
  g: G; cam: Cam; prog: number; stand: number;
  fo?: number[]; mono?: string; pulse?: (number | undefined)[]; letters?: string; ball?: number; creases?: number; edgeW?: number;
};
/** The paper at fold progress `prog`: four coloured faces, edges (hidden ones dashed once closed), vertex letters, the ball. */
const Fold: React.FC<FoldProps> = ({ g, cam, prog, stand, fo = [0.3, 0.3, 0.3, 0.3], mono, pulse = [], letters = 'AMNBCD', ball = 0, creases = 1, edgeW = 5 }) => {
  const f = useCurrentFrame();
  const ps = pose(g, prog, stand);
  const closed = prog >= 0.999;
  const nm = (n: string) => (closed && 'BCD'.includes(n) ? 'P' : n);
  const wv = viewDir(cam);
  const pts = Object.entries(ps).filter(([k]) => 'AMNBCDP'.includes(k) && k.length === 1).map(([, v]) => v);
  const uniq = closed ? [ps.A, ps.M, ps.N, ps.P] : [ps.A, ps.M, ps.N, ps.B, ps.C, ps.D];
  void pts;
  const cen = mul(uniq.reduce((t, p) => add(t, p), [0, 0, 0] as V), 1 / uniq.length);
  const faces = FACES.map((fc, i) => {
    const vs = fc.v.map((n) => ps[n]);
    const fc3 = mul(add(add(vs[0], vs[1]), vs[2]), 1 / 3);
    let nrm = crs(sub(vs[1], vs[0]), sub(vs[2], vs[0]));
    if (dot(nrm, sub(fc3, cen)) < 0) nrm = mul(nrm, -1);
    const front = dot(nrm, wv) > 0;
    const depth = pj(cam, fc3)[2];
    const pu = pulse[i] === undefined ? 0 : Math.sin(Math.PI * cl((f - (pulse[i] as number)) / 28));
    return { ...fc, i, vs, front, depth, pu };
  });
  // edges, de-duplicated; hidden when no face on it faces us
  const edges = new Map<string, { a: V; b: V; fr: boolean; crease: boolean }>();
  for (const fc of faces) {
    for (let k = 0; k < 3; k++) {
      const n1 = fc.v[k], n2 = fc.v[(k + 1) % 3];
      const key = [nm(n1), nm(n2)].sort().join('');
      if (key[0] === key[1]) continue;
      const e = edges.get(key);
      const crease = ['AM', 'MN', 'AN'].includes(key);
      if (e) e.fr = e.fr || fc.front;
      else edges.set(key, { a: ps[n1], b: ps[n2], fr: fc.front, crease });
    }
  }
  const lab = uniq.length ? uniq : [];
  const cs = scr(cam, cen);
  const names = letters.split('').filter((n) => !(closed && 'BCD'.includes(n)));
  if (closed && letters.includes('B')) names.push('P');
  const shown = names.filter((n, i) => names.indexOf(n) === i);
  void lab;
  const bc = ball > 0 ? ballCenter(g, stand) : null;
  const bs = bc ? scr(cam, bc) : null;
  return (
    <g>
      {[...faces].sort((a, b) => a.depth - b.depth).map((fc) => (
        <polygon key={fc.n} points={fc.vs.map((p) => scr(cam, p).join(',')).join(' ')} fill={mono ?? fc.col} fillOpacity={Math.min(0.9, (fo[fc.i] ?? 0.3) + 0.4 * fc.pu)} stroke="none" />
      ))}
      {[...edges.values()].map((e, i) => {
        const a = scr(cam, e.a), b = scr(cam, e.b);
        const dashed = e.crease && prog < 0.03 ? creases : 0;
        const hid = closed && !e.fr;
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={edgeW} strokeLinecap="round" strokeDasharray={dashed || hid ? '14 11' : undefined} opacity={hid ? 0.7 : 1} />;
      })}
      {bs && <circle cx={bs[0]} cy={bs[1]} r={cam.u * g.r} fill={GRN} fillOpacity={0.22 * ball} stroke={GRN} strokeWidth={5} strokeOpacity={ball} />}
      {shown.map((n) => {
        const q = scr(cam, ps[n === 'P' ? 'B' : n]);
        const dx = q[0] - cs[0], dy = q[1] - cs[1], L = Math.hypot(dx, dy) || 1;
        if (n === 'P') return <Tx key={n} x={q[0] + 46} y={q[1] - 30} size={52}>P</Tx>;
        return <Tx key={n} x={q[0] + (dx / L) * 44} y={q[1] + (dy / L) * 44 + 4} size={52}>{n}</Tx>;
      })}
    </g>
  );
};
const ballCenter = (g: G, stand: number): V => {
  const ps = pose(g, 1, stand);
  const vs = [ps.A, ps.M, ps.N, ps.P];
  const area = (a: V, b: V, c: V) => len(crs(sub(b, a), sub(c, a))) / 2;
  const w = [area(vs[1], vs[2], vs[3]), area(vs[0], vs[2], vs[3]), area(vs[0], vs[1], vs[3]), area(vs[0], vs[1], vs[2])];
  const S = w.reduce((a, b) => a + b, 0);
  return mul(vs.reduce((t, p, i) => add(t, mul(p, w[i])), [0, 0, 0] as V), 1 / S);
};
/** Foot of the perpendicular from the ball's centre to a face (named vertex triple), in the pose. */
const foot = (g: G, stand: number, names: [string, string, string]): V => {
  const ps = pose(g, 1, stand);
  const [a, b, c] = names.map((n) => ps[n]);
  const n = unit(crs(sub(b, a), sub(c, a)));
  const ct = ballCenter(g, stand);
  return sub(ct, mul(n, dot(sub(ct, a), n)));
};

// ---------- text blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: win(f, start, end, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: win(f, start, end, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: win(f, start, end, 10) }}>{children}</div>;
};
const Box: React.FC<{ x: number; y: number; w: number; start: number; color: string; size?: number; end?: number; children: React.ReactNode }> = ({ x, y, w, start, color, size = 50, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '14px 30px', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, fontSize: size, fontWeight: 800, color: C.ink, lineHeight: 1.25, opacity: win(f, start, end, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};
const Strike: React.FC<{ x: number; y: number; w: number; start: number; rot?: number }> = ({ x, y, w, start, rot = -3 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%' }} />;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const QMark: React.FC<{ x: number; y: number; start: number; size?: number; end?: number }> = ({ x, y, start, size = 130, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: VIO, opacity: ease(f, start, 10), transform: `scale(${pop(f, start)})` }}>?</div>;
};
/** A bar that fades out at both ends (length unknown) or a sharp one. */
const Bar: React.FC<{ x: number; y: number; w: number; color: string; start: number; blur?: boolean; end?: number; label: React.ReactNode }> = ({ x, y, w, color, start, blur, end = INF, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const id = `bar${x}${y}`;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: win(f, start, end, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      <div style={{ fontSize: 50, fontWeight: 900, color, marginBottom: 6, whiteSpace: 'nowrap' }}>{label}</div>
      <svg width={w + 80} height={50}>
        <defs><linearGradient id={id}><stop offset="0" stopColor={color} stopOpacity={0} /><stop offset="0.18" stopColor={color} /><stop offset="0.82" stopColor={color} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient></defs>
        <rect x={blur ? 0 : 40} y={6} width={blur ? w + 80 : w} height={38} rx={19} fill={blur ? `url(#${id})` : color} />
      </svg>
    </div>
  );
};
/** Round letter chips for the five choices. */
const CH = ['3', '4', '6', '8', '9'];
const Chips: React.FC<{ x: number; y: number; start?: number; pulses?: (number | undefined)[]; cross?: (number | undefined)[]; win?: number; size?: number; gap?: number }> = ({ x, y, start = 0, pulses = [], cross = [], win: wn = INF, size = 52, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * cl((f - (pulses[i] as number)) / 26));
        const x1 = cross[i] !== undefined && f >= (cross[i] as number);
        const ok = i === 0 && f >= wn;
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', background: ok ? OK : C.card, color: ok ? '#fff' : C.ink, border: `4px solid ${ok ? OK : p > 0.05 ? VIO : x1 ? RED : 'transparent'}`, borderRadius: 999, padding: '4px 22px 4px 6px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, opacity: x1 ? 0.55 : 1 }}>
            <span style={{ width: size + 8, height: size + 8, borderRadius: '50%', background: ok ? '#fff' : VIO, color: ok ? OK : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size - 8 }}>{'ABCDE'[i]}</span>
            {c}
            {x1 && <span style={{ position: 'absolute', right: -6, top: -16, color: RED, fontSize: size + 10, fontWeight: 900 }}>✕</span>}
          </div>
        );
      })}
    </div>
  );
};
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const RX = 960;

// ---------- cameras for the figure area (left) ----------
const FLAT = (u = 26, ox = 450, oy = 505) => camAt(u, ox, oy, 0, 0);
const SOLID = (u = 24, ox = 450, oy = 470) => camAt(u, ox, oy, 1, 1);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geom(24);
  const p = ease(f, L(scene, 0, 0.12), L(scene, 0, 0.85) - L(scene, 0, 0.12));
  return (
    <>
      <Svg><Fold g={g} cam={camAt(24, 450, 470, fst(p).prog, fst(p).stand)} prog={fst(p).prog} stand={fst(p).stand} letters="AMN" ball={ease(f, L(scene, 0, 0.9), 14)} /></Svg>
      <Bar x={RX} y={210} w={360} color={GRN} start={L(scene, 1, 0.1)} blur label="the ball's width" />
      <Bar x={RX} y={420} w={360} color={AMB} start={L(scene, 1, 0.3)} blur label="half the square's side" />
      <QMark x={1620} y={300} start={L(scene, 1, 0.55)} />
      <Chip x={RX} y={640} start={L(scene, 1, 0.7)} color={VIO} size={64}>Guess now!</Chip>
    </>
  );
};

// ---------- question ----------
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i>{children}</i>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geom(24);
  const fold = ease(f, L(scene, 1, 0.35), L(scene, 1, 1) - L(scene, 1, 0.35));
  const flat = f < L(scene, 1, 0.3);
  const cam = camAt(24, 450, 470, fst(fold).prog, fst(fold).stand);
  const cnt = f >= L(scene, 2, 0.1) && f < L(scene, 3, 0) ? Math.min(4, 1 + Math.floor((f - L(scene, 2, 0.1)) / Math.max(1, (L(scene, 2, 0.95) - L(scene, 2, 0.1)) / 4))) : 0;
  const pu = [L(scene, 2, 0.1), L(scene, 2, 0.3), L(scene, 2, 0.5), L(scene, 2, 0.7)];
  const ps = pose(g, 0, 0);
  const sc = (n: string) => scr(cam, ps[n]);
  const camF = camAt(24, 450, 470, 0, 0);
  const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(sc('B'), sc('M')), m1 = mid(sc('M'), sc('C')), n0 = mid(sc('C'), sc('N')), n1 = mid(sc('N'), sc('D'));
  const ballOn = ease(f, L(scene, 3, 0.1), 14);
  const stand = ease(f, L(scene, 2, 0.02), 12) * 0;
  void stand;
  return (
    <>
      <Svg>
        <Fold g={g} cam={cam} prog={fst(fold).prog} stand={fst(fold).stand} letters="AMNBCD" fo={[0.28, 0.28, 0.28, 0.28]} pulse={f >= L(scene, 2, 0) ? pu : []} ball={ballOn} creases={1} />
        {flat && <>
          <Tx x={(sc('A')[0] + sc('B')[0]) / 2} y={sc('A')[1] - 40} c={AMB} size={54} s={L(scene, 0, 0.2)} e={L(scene, 1, 0.3)}>24</Tx>
          <Dot p={sc('M')} s={L(scene, 0, 0.55)} e={L(scene, 1, 0.3)} /><Dot p={sc('N')} s={L(scene, 0, 0.7)} e={L(scene, 1, 0.3)} />
          <Tk a={sc('B')} b={sc('M')} s={L(scene, 0, 0.6)} e={L(scene, 1, 0.3)} /><Tk a={sc('M')} b={sc('C')} s={L(scene, 0, 0.6)} e={L(scene, 1, 0.3)} />
          <Tk a={sc('C')} b={sc('N')} s={L(scene, 0, 0.8)} e={L(scene, 1, 0.3)} /><Tk a={sc('N')} b={sc('D')} s={L(scene, 0, 0.8)} e={L(scene, 1, 0.3)} />
        </>}
        <Tx x={820} y={170} c={VIO} size={90} s={L(scene, 2, 0.1)} e={L(scene, 3, 0)}>{cnt}</Tx>
        {void [m0, m1, n0, n1]}
      </Svg>
      <div style={{ position: 'absolute', left: RX, top: 110, width: 920, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 42, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
        In square <I>ABCD</I> of {mk(L(scene, 0, 0.2), 'side 24')}, {mk(L(scene, 0, 0.6), <><I>M</I> is the midpoint of <I>BC</I> and <I>N</I> of <I>CD</I></>)}. The three right triangles <I>ABM</I>, <I>MCN</I>, <I>ADN</I> are {mk(L(scene, 1, 0.2), <>folded up along <I>AM</I>, <I>MN</I>, <I>NA</I> until <I>B</I>, <I>C</I>, <I>D</I> meet at one point <I>P</I></>)}, forming {mk(L(scene, 2, 0.2), <>tetrahedron <I>PAMN</I></>)}. What is the {mk(L(scene, 3, 0.3), 'radius of the sphere inscribed in it')}?
      </div>
      <Chips x={RX} y={640} pulses={[L(scene, 4, 0.1), L(scene, 4, 0.3), L(scene, 4, 0.5), L(scene, 4, 0.7), L(scene, 4, 0.85)]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geom(24);
  const p = ease(f, L(scene, 0, 0.1), 40);
  const cam = camAt(24, 450, 470, fst(p).prog, fst(p).stand);
  const camE = camAt(24, 450, 470, 1, 1);
  const fl = foot(g, 1, ['A', 'M', 'N']);
  const bc = ballCenter(g, 1);
  const bs = scr(camE, bc), fs = scr(camE, fl);
  const fm = foot(g, 1, ['A', 'B', 'M']);
  const fms = scr(camE, fm);
  return (
    <>
      <Svg>
        <Fold g={g} cam={cam} prog={fst(p).prog} stand={fst(p).stand} letters={fst(p).prog >= 0.999 ? 'AMNP' : 'AMNBCD'} ball={ease(f, L(scene, 0, 0.7), 14)} />
        <Seg a={bs} b={fs} c={GRN} w={7} dash="10 8" gd={12} s={L(scene, 1, 0.3)} e={L(scene, 1, 0.65)} />
        <Seg a={bs} b={fms} c={GRN} w={7} dash="10 8" gd={12} s={L(scene, 1, 0.7)} />
        <Tx x={(bs[0] + fs[0]) / 2 + 36} y={(bs[1] + fs[1]) / 2} c={GRN} size={56} s={L(scene, 1, 0.35)} e={L(scene, 1, 0.65)}>r</Tx>
        <Tx x={(bs[0] + fms[0]) / 2 - 30} y={(bs[1] + fms[1]) / 2 - 24} c={GRN} size={56} s={L(scene, 1, 0.75)}>r</Tx>
      </Svg>
      <Box x={RX} y={180} w={880} start={L(scene, 0, 0.1)} color={VIO}>We know: side 24, three folds</Box>
      <Box x={RX} y={340} w={880} start={L(scene, 0, 0.6)} color={GRN}>We want: the ball's radius <b style={{ color: GRN }}>r</b></Box>
      <Chip x={RX} y={520} start={L(scene, 1, 0.1)} color={GRN} size={56} soft>r = center to a face it touches</Chip>
    </>
  );
};

// ---------- pause ----------
const Pause: React.FC<{ scene: Scene; side: number; text: string }> = ({ scene, side, text }) => {
  const g = geom(side);
  return (
    <>
      <Svg><Fold g={g} cam={camAt(side === 24 ? 22 : 15, 450, side === 24 ? 440 : 475, 1, 1)} prog={1} stand={1} letters="AMN" ball={1} /></Svg>
      <Box x={RX} y={100} w={920} start={0} color={VIO} size={44}>{text}</Box>
      <Countdown scene={scene} seconds={5} x={1420} y={540} tick={TICK} />
      {side === 24 && <Chips x={RX} y={765} size={44} gap={10} />}
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} side={24} text="Square of side 24, three folds, a snug ball. Radius?" />;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} side={40} text="Same folds, side 40. Radius of the ball?" />;

// ---------- solution 1 ----------
const Sol1Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geom(24);
  const p = ease(f, L(scene, 1, 0.05), L(scene, 1, 0.8) - L(scene, 1, 0.05));
  const cam = camAt(24, 450, 470, fst(p).prog, fst(p).stand);
  const ps = pose(g, fst(p).prog, fst(p).stand);
  const sc = (n: string) => scr(cam, ps[n]);
  const closed = fst(p).prog >= 0.999;
  return (
    <>
      <Svg>
        <Fold g={g} cam={cam} prog={fst(p).prog} stand={fst(p).stand} letters={closed ? 'AMNP' : 'AMNBCD'} fo={[0.22, 0.28, 0.28, 0.28]} />
        <RA cam={cam} v={ps.B} a={ps.A} b={ps.M} k={2.2} s={L(scene, 0, 0.3)} />
        <RA cam={cam} v={ps.C} a={ps.M} b={ps.N} k={2.2} s={L(scene, 0, 0.5)} />
        <RA cam={cam} v={ps.D} a={ps.N} b={ps.A} k={2.2} s={L(scene, 0, 0.7)} />
        <Seg a={sc('A')} b={sc('P')} c={BLU} w={9} gd={14} s={L(scene, 2, 0.1)} e={L(scene, 2, 1)} />
        <Tx x={(sc('A')[0] + sc('P')[0]) / 2 - 50} y={(sc('A')[1] + sc('P')[1]) / 2} c={BLU} size={56} s={L(scene, 2, 0.15)} e={L(scene, 2, 1)}>24</Tx>
        <Seg a={sc('M')} b={sc('P')} c={AMB} w={9} gd={14} s={L(scene, 2, 0.4)} e={L(scene, 2, 1)} />
        <Seg a={sc('N')} b={sc('P')} c={AMB} w={9} gd={14} s={L(scene, 2, 0.5)} e={L(scene, 2, 1)} />
        <Tx x={(sc('M')[0] + sc('P')[0]) / 2} y={(sc('M')[1] + sc('P')[1]) / 2 + 44} c={AMB} size={52} s={L(scene, 2, 0.45)} e={L(scene, 2, 1)}>12</Tx>
        <Tx x={(sc('N')[0] + sc('P')[0]) / 2 + 30} y={(sc('N')[1] + sc('P')[1]) / 2 + 40} c={AMB} size={52} s={L(scene, 2, 0.55)} e={L(scene, 2, 1)}>12</Tx>
      </Svg>
      <Box x={RX} y={170} w={900} start={L(scene, 0, 0.2)} color={INK}>B, C, D were right angles</Box>
      <Box x={RX} y={330} w={900} start={L(scene, 1, 0.1)} color={VIO}>3 right angles meet at P</Box>
      <Eq x={RX} y={480} tex={T`PA = AB = 24`} start={L(scene, 2, 0.15)} color={BLU} />
      <Eq x={RX} y={580} tex={T`PM = BM = 12`} start={L(scene, 2, 0.45)} color={AMB} />
      <Eq x={RX} y={670} tex={T`PN = DN = 12`} start={L(scene, 2, 0.6)} color={AMB} />
    </>
  );
};

const SolFig: React.FC<{ g: G; cam: Cam; ball?: number; letters?: string; fo?: number[]; stand?: number }> = ({ g, cam, ball = 0, letters = 'AMNP', fo = [0.22, 0.22, 0.22, 0.3], stand = 1 }) => (
  <Fold g={g} cam={cam} prog={1} stand={stand} letters={letters} ball={ball} fo={fo} />
);
const Sol1Volume: SceneComponent = ({ scene }) => {
  const g = geom(24);
  const cam = SOLID();
  const ps = pose(g, 1, 1);
  const sc = (n: string) => scr(cam, ps[n]);
  return (
    <>
      <Svg>
        <SolFig g={g} cam={cam} fo={[0.12, 0.12, 0.12, 0.5]} />
        <Seg a={sc('P')} b={sc('M')} c={AMB} w={8} s={L(scene, 0, 0.3)} /><Seg a={sc('P')} b={sc('N')} c={AMB} w={8} s={L(scene, 0, 0.4)} />
        <Tx x={(sc('P')[0] + sc('M')[0]) / 2} y={(sc('P')[1] + sc('M')[1]) / 2 + 44} c={AMB} size={52} s={L(scene, 0, 0.4)}>12</Tx>
        <Tx x={(sc('P')[0] + sc('N')[0]) / 2 + 40} y={(sc('P')[1] + sc('N')[1]) / 2 + 36} c={AMB} size={52} s={L(scene, 0, 0.5)}>12</Tx>
        <Seg a={sc('P')} b={sc('A')} c={BLU} w={9} gd={14} s={L(scene, 1, 0.1)} />
        <Tx x={(sc('P')[0] + sc('A')[0]) / 2 - 50} y={(sc('P')[1] + sc('A')[1]) / 2} c={BLU} size={56} s={L(scene, 1, 0.3)}>24</Tx>
        <RA cam={cam} v={ps.P} a={ps.A} b={ps.M} k={2} s={L(scene, 1, 0.45)} />
        <RA cam={cam} v={ps.P} a={ps.A} b={ps.N} k={2} s={L(scene, 1, 0.55)} />
        <RA cam={cam} v={ps.P} a={ps.M} b={ps.N} k={2} s={L(scene, 1, 0.65)} />
      </Svg>
      <Label x={RX} y={150} start={L(scene, 0, 0.2)} size={46} color={AMB}>floor = triangle PMN</Label>
      <Eq x={RX} y={240} tex={T`\dfrac12 \cdot 12 \cdot 12 = 72`} start={L(scene, 0, 0.6)} color={AMB} />
      <Label x={RX} y={400} start={L(scene, 1, 0.2)} size={46} color={BLU}>PA stands straight up</Label>
      <Eq x={RX} y={490} tex={T`\text{height} = 24`} start={L(scene, 1, 0.5)} color={BLU} />
      <Eq x={RX} y={650} tex={T`\text{volume} = \dfrac13 \cdot 72 \cdot 24 = 576`} start={L(scene, 2, 0.5)} />
    </>
  );
};

const Sol1Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geom(24);
  const cam = SOLID();
  const ps = pose(g, 1, 1);
  const bc = ballCenter(g, 1);
  const o = scr(cam, bc);
  const sc = (n: string) => scr(cam, ps[n]);
  const drift = ease(f, L(scene, 1, 0.1), 24) * (1 - ease(f, L(scene, 3, 0.05), 24));
  const pieces = FACES.map((fc, i) => {
    const vs = fc.v.map((n) => scr(cam, ps[n === 'B' ? 'P' : n === 'C' ? 'P' : n === 'D' ? 'P' : n]));
    return { fc, vs, i };
  });
  // four faces of the tetra: PMN (floor), PAM, PAN, AMN
  const faceNames: [string, [string, string, string], string][] = [['PMN', ['P', 'M', 'N'], AMB], ['PAM', ['P', 'A', 'M'], BLU], ['PAN', ['P', 'A', 'N'], VIO], ['AMN', ['A', 'M', 'N'], TEAL]];
  void pieces;
  const showLines = f < L(scene, 1, 0.1);
  return (
    <>
      <Svg>
        {drift === 0 && <SolFig g={g} cam={cam} fo={[0.1, 0.1, 0.1, 0.1]} />}
        {showLines && (['P', 'A', 'M', 'N'] as const).map((n, i) => <Seg key={n} a={o} b={sc(n)} c={GRN} w={6} dash="12 9" gd={12} s={L(scene, 0, 0.25 + i * 0.18)} />)}
        <Dot p={o} r={12} c={GRN} s={L(scene, 0, 0.2)} e={f < L(scene, 1, 0.1) ? INF : 0} />
        {drift > 0 && faceNames.map(([nm, vn, col], i) => {
          const vs = vn.map((n) => sc(n));
          const fc: [number, number] = [(vs[0][0] + vs[1][0] + vs[2][0]) / 3, (vs[0][1] + vs[1][1] + vs[2][1]) / 3];
          const d: [number, number] = [fc[0] - o[0], fc[1] - o[1]];
          const L2 = Math.hypot(d[0], d[1]) || 1;
          const ex = i === 3 ? 1 : 0; // the front piece AMN comes further toward the viewer
          const sh: [number, number] = [(d[0] / L2) * 50 * drift + 45 * ex * drift, (d[1] / L2) * 50 * drift + 55 * ex * drift];
          const pts = [...vs, o].map((p) => [p[0] + sh[0], p[1] + sh[1]] as [number, number]);
          const hull = convexHull(pts);
          const cx = fc[0] + sh[0] + (d[0] / L2) * 25, cy = fc[1] + sh[1] + (d[1] / L2) * 25;
          return (
            <g key={nm}>
              <polygon points={hull.map((p) => p.join(',')).join(' ')} fill={col} fillOpacity={0.3} stroke={col} strokeWidth={5} strokeLinejoin="round" />
              <Tx x={cx} y={cy} c={INK} size={64} s={L(scene, 1, 0.3 + i * 0.16)} e={L(scene, 3, 0.05)}>{String(i + 1)}</Tx>
            </g>
          );
        })}
      </Svg>
      <Eq x={RX} y={130} tex={T`\text{volume} = 576`} start={0} />
      <Label x={RX} y={250} start={L(scene, 1, 0.2)} size={46}>4 small pyramids, one on each face</Label>
      <PieceIcon x={1180} y={640} start={L(scene, 2, 0.15)} e={L(scene, 3, 0.05)} />
      <Label x={1560} y={470} start={L(scene, 2, 0.5)} end={L(scene, 3, 0.05)} size={50} color={GRN}>height = r</Label>
      <Eq x={RX} y={380} tex={T`\dfrac13 r\,\color{#f08a1c}{F_1} + \dfrac13 r\,\color{#3c83f6}{F_2} + \dfrac13 r\,\color{#7b61ff}{F_3} + \dfrac13 r\,\color{#10a8bd}{F_4}`} start={L(scene, 3, 0.1)} size={48} />
      <Eq x={RX} y={520} tex={T`\text{volume} = \dfrac13 \cdot r \cdot \text{surface area}`} start={L(scene, 3, 0.55)} size={52} />
    </>
  );
};
const convexHull = (pts: [number, number][]) => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  const up: [number, number][] = [];
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  lo.pop(); up.pop();
  return lo.concat(up);
};
/** One small pyramid resting on a face, the radius dropping from its tip at a right angle. */
const PieceIcon: React.FC<{ x: number; y: number; start: number; e?: number }> = ({ x, y, start, e = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= e) return null;
  const o = win(f, start, e, 10);
  const base: [number, number][] = [[x, y], [x + 330, y], [x + 230, y - 80]];
  const tip: [number, number] = [x + 190, y - 330], ft: [number, number] = [x + 190, y - 38];
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <polygon points={base.map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={0.3} stroke={VIO} strokeWidth={5} />
      <polygon points={`${base[0].join(',')} ${base[1].join(',')} ${tip.join(',')}`} fill={VIO} fillOpacity={0.12} stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
      <line x1={base[2][0]} y1={base[2][1]} x2={tip[0]} y2={tip[1]} stroke={VIO} strokeWidth={5} />
      <line x1={tip[0]} y1={tip[1]} x2={ft[0]} y2={ft[1]} stroke={GRN} strokeWidth={8} strokeDasharray="12 9" opacity={ease(f, start + 20, 12)} />
      <Tx x={ft[0] + 38} y={(tip[1] + ft[1]) / 2} c={GRN} size={56} s={start + 24}>r</Tx>
      <polyline points={`${ft[0] - 24},${ft[1]} ${ft[0] - 24},${ft[1] - 24} ${ft[0]},${ft[1] - 24}`} fill="none" stroke={INK} strokeWidth={4} opacity={ease(f, start + 30, 10)} />
    </svg>
  );
};

const Sol1Paper: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geom(24);
  const tp = ease(f, L(scene, 1, 0.1), L(scene, 1, 0.85) - L(scene, 1, 0.1));
  const stand = 1 - Math.min(1, tp * 2), prog = 1 - Math.max(0, tp * 2 - 1);
  const cam = camAt(24, 450, 470, prog, stand);
  const done = tp >= 0.999;
  const ps = pose(g, prog, stand);
  const sc = (n: string) => scr(cam, ps[n]);
  return (
    <>
      <Svg>
        <Fold g={g} cam={cam} prog={prog} stand={stand} letters={done ? 'AMNBCD' : 'AMNP'} fo={done ? [0.4, 0.4, 0.4, 0.4] : [0.28, 0.28, 0.28, 0.28]} />
        <Tx x={(sc('A')[0] + sc('B')[0]) / 2} y={sc('A')[1] - 40} c={INK} size={54} s={L(scene, 2, 0.2)}>24</Tx>
        <Tx x={sc('A')[0] - 86} y={(sc('A')[1] + sc('D')[1]) / 2} c={INK} size={54} s={L(scene, 2, 0.25)}>24</Tx>
      </Svg>
      <Eq x={RX} y={130} tex={T`\text{volume} = 576`} start={0} />
      <Eq x={RX} y={250} tex={T`\text{surface} = \color{#3c83f6}{?} + \color{#7b61ff}{?} + \color{#f08a1c}{?} + \color{#10a8bd}{?}`} start={L(scene, 0, 0.2)} end={L(scene, 1, 0.8)} />
      <Label x={RX} y={250} start={L(scene, 1, 0.88)} size={50} color={TEAL}>4 faces = the whole paper</Label>
      <Eq x={RX} y={370} tex={T`\text{surface} = 24 \cdot 24 = 576`} start={L(scene, 2, 0.6)} />
      <Chip x={RX} y={520} start={L(scene, 3, 0.2)} color={VIO} size={52} soft>just luck: side = 24</Chip>
      <Eq x={RX} y={650} tex={T`\text{volume} = 576 \quad \text{surface} = 576`} start={L(scene, 3, 0.1)} color={INK} size={52} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const g = geom(24);
  const cam = SOLID();
  const bc = ballCenter(g, 1);
  const o = scr(cam, bc);
  const ft = scr(cam, foot(g, 1, ['P', 'M', 'N']));
  return (
    <>
      <Svg>
        <SolFig g={g} cam={cam} ball={1} letters="AMN" />
        <Seg a={o} b={ft} c={GRN} w={7} dash="10 8" />
        <Tx x={o[0] + 38} y={(o[1] + ft[1]) / 2} c={GRN} size={56}>r</Tx>
      </Svg>
      <Eq x={RX} y={150} tex={T`576 = \dfrac13 \cdot r \cdot 576`} start={L(scene, 0, 0.3)} />
      <Eq x={RX} y={310} tex={T`\dfrac13 \cdot r = 1`} start={L(scene, 1, 0.1)} />
      <Eq x={RX} y={470} tex={T`r = 3`} start={L(scene, 1, 0.8)} color={OK} size={90} />
      <Chips x={RX} y={680} win={L(scene, 1, 0.95)} />
      <Chime start={L(scene, 1, 0.95)} />
    </>
  );
};

// ---------- solution 2: the slice ----------
const S2 = Math.SQRT2;
/** True-size slice P(0,0), A(0,24), K(6√2,0) in 2D at scale u, origin (ox, oy). */
const sliceXY = (u: number, ox: number, oy: number) => {
  const P: [number, number] = [ox, oy], A: [number, number] = [ox, oy - 24 * u], K: [number, number] = [ox + 6 * S2 * u, oy];
  const ctr: [number, number] = [ox + 3 * S2 * u, oy - 3 * u];
  return { P, A, K, ctr, r: 3 * u };
};
const Slice2D: React.FC<{ u: number; ox: number; oy: number; ball?: number; fill?: number; tint?: boolean; s?: number }> = ({ u, ox, oy, ball = 0, fill = 0.15, tint, s = 0 }) => {
  const f = useCurrentFrame();
  const { P, A, K, ctr, r } = sliceXY(u, ox, oy);
  if (f < s) return null;
  return (
    <g opacity={ease(f, s, 10)}>
      <polygon points={[P, A, K].map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {tint && <>
        <polygon points={[ctr, A, K].map((p) => p.join(',')).join(' ')} fill={BLU} fillOpacity={0.2} />
        <polygon points={[ctr, P, K].map((p) => p.join(',')).join(' ')} fill={AMB} fillOpacity={0.25} />
        <polygon points={[ctr, P, A].map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={0.25} />
      </>}
      {ball > 0 && <circle cx={ctr[0]} cy={ctr[1]} r={r} fill={GRN} fillOpacity={0.2 * ball} stroke={GRN} strokeWidth={5} strokeOpacity={ball} />}
      <Tx x={P[0] - 46} y={P[1] + 10} size={52}>P</Tx><Tx x={A[0] - 46} y={A[1] - 10} size={52}>A</Tx><Tx x={K[0] + 46} y={K[1] + 10} size={52}>K</Tx>
    </g>
  );
};
const Sol2Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geom(24);
  const side = f < L(scene, 1, 0);
  const cams = camSide(21, 450, 450);
  const sp = pose(g, 1, 1);
  const Kp = sol(g, [6, 6, 0]);
  const SC = (p: V) => scr(cams, p);
  const fold = ease(f, L(scene, 4, 0.1), L(scene, 4, 0.7) - L(scene, 4, 0.1));
  const cam = camAt(24, 450, 470, fold, 0);
  const ps = pose(g, fold, 0);
  const sc = (n: string) => scr(cam, ps[n]);
  const A2 = sc('A'), C2 = scr(cam, g.base.C), K2: [number, number] = [(sc('M')[0] + sc('N')[0]) / 2, (sc('M')[1] + sc('N')[1]) / 2];
  const O2 = scr(cam, [0, 0, 0]);
  const flatOn = f >= L(scene, 1, 0) && f < L(scene, 4, 0.7);
  const sl = sliceXY(22, 1150, 770);
  return (
    <>
      <Svg>
        {side && (
          <>
            <SolFig g={g} cam={cams} fo={[0.12, 0.12, 0.12, 0.12]} />
            <Poly pts={[SC(sp.P), SC(sp.A), SC(Kp)]} fill={VIO} fo={0.4} s={L(scene, 0, 0.4)} stroke={VIO} w={5} />
          </>
        )}
        {f >= L(scene, 1, 0) && f < L(scene, 4, 0.75) && (
          <>
            <Fold g={g} cam={cam} prog={fold} stand={0} letters={fold < 0.03 ? 'AMNCD' : 'AMNBCD'} fo={[0.2, 0.2, 0.2, 0.2]} />
          </>
        )}
        {flatOn && fold < 0.03 && (
          <>
            <Seg a={A2} b={C2} c={VIO} w={9} gd={20} s={L(scene, 1, 0.1)} />
            <Dot p={K2} r={13} s={L(scene, 1, 0.55)} /><Tx x={K2[0] - 50} y={K2[1] + 4} c={VIO} size={56} s={L(scene, 1, 0.55)}>K</Tx>
            <Tk a={sc('M')} b={K2} s={L(scene, 1, 0.75)} /><Tk a={K2} b={sc('N')} s={L(scene, 1, 0.75)} />
            <Poly pts={[O2, scr(cam, [12, 0, 0]), C2, scr(cam, [0, 12, 0])]} stroke={AMB} w={6} s={L(scene, 2, 0.45)} />
            <Tx x={(A2[0] + C2[0]) / 2 - 60} y={(A2[1] + C2[1]) / 2 + 10} c={VIO} size={46} s={L(scene, 2, 0.1)} e={L(scene, 2, 0.55)}>24√2</Tx>
            <Tx x={(O2[0] + C2[0]) / 2 - 62} y={(O2[1] + C2[1]) / 2 + 44} c={AMB} size={46} s={L(scene, 2, 0.5)} e={L(scene, 3, 0)}>12√2</Tx>
            <Seg a={C2} b={K2} c={GRN} w={12} s={L(scene, 3, 0.3)} />
            <Tx x={(C2[0] + K2[0]) / 2 - 50} y={(C2[1] + K2[1]) / 2 - 40} c={GRN} size={46} s={L(scene, 3, 0.35)}>6√2</Tx>
            <Seg a={A2} b={K2} c={BLU} w={12} s={L(scene, 3, 0.65)} />
            <Tx x={(A2[0] + K2[0]) / 2 - 60} y={(A2[1] + K2[1]) / 2 + 20} c={BLU} size={46} s={L(scene, 3, 0.7)}>18√2</Tx>
          </>
        )}
        {f >= L(scene, 4, 0.1) && fold >= 0.03 && f < L(scene, 4, 0.75) && (
          <>
            <Poly pts={[sc('A'), sc('B'), K2]} fill={VIO} fo={0.4} s={L(scene, 4, 0.68)} />
            <Seg a={A2} b={K2} c={BLU} w={9} />
            <Seg a={K2} b={sc('C')} c={GRN} w={9} />
            <Tx x={K2[0] - 50} y={K2[1] + 4} c={VIO} size={52}>K</Tx>
          </>
        )}
        <Slice2D u={22} ox={sl.P[0]} oy={sl.P[1]} s={L(scene, 4, 0.8)} />
        <RA2 v={sl.P} a={sl.A} b={sl.K} s={L(scene, 4, 0.85)} />
        <Tx x={sl.P[0] - 56} y={(sl.P[1] + sl.A[1]) / 2} c={VIO} size={52} s={L(scene, 4, 0.85)}>24</Tx>
        <Tx x={(sl.P[0] + sl.K[0]) / 2} y={sl.P[1] + 40} c={GRN} size={44} s={L(scene, 4, 0.88)}>6√2</Tx>
        <Tx x={(sl.A[0] + sl.K[0]) / 2 + 90} y={(sl.A[1] + sl.K[1]) / 2} c={BLU} size={44} s={L(scene, 4, 0.9)}>18√2</Tx>
      </Svg>
      <Label x={RX + 20} y={130} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)} size={48} color={VIO}>two matching halves</Label>
      <Label x={RX + 20} y={130} start={L(scene, 1, 0.3)} end={L(scene, 4, 0.1)} size={48} color={VIO}>the cut = diagonal AC</Label>
      <Eq x={RX + 20} y={230} tex={T`AC = 24\sqrt2`} start={L(scene, 2, 0.3)} end={L(scene, 4, 0.1)} color={VIO} />
      <Eq x={RX + 20} y={330} tex={T`CK = 6\sqrt2`} start={L(scene, 3, 0.35)} end={L(scene, 4, 0.1)} color={GRN} />
      <Eq x={RX + 20} y={430} tex={T`AK = 24\sqrt2 - 6\sqrt2 = 18\sqrt2`} start={L(scene, 3, 0.7)} end={L(scene, 4, 0.1)} color={BLU} size={50} />
    </>
  );
};

const Sol2Center: SceneComponent = ({ scene }) => {
  const sl = sliceXY(26, 330, 810);
  const u = 38, ox = 1180, oy = 780; // floor from above, small
  const td = (x: number, y: number): [number, number] => [ox + u * x, oy - u * y];
  const k = 3 * u;
  return (
    <>
      <Svg>
        <Slice2D u={26} ox={330} oy={810} ball={1} />
        <Seg a={sl.ctr} b={[sl.ctr[0], sl.K[1]]} c={GRN} w={7} dash="10 8" s={L(scene, 0, 0.3)} />
        <Tx x={sl.ctr[0] + 36} y={sl.ctr[1] + 40} c={GRN} size={52} s={L(scene, 0, 0.35)}>r</Tx>
        <RA2 v={[sl.ctr[0], sl.K[1]]} a={[sl.ctr[0] - 30, sl.K[1]]} b={sl.ctr} k={22} s={L(scene, 0, 0.4)} />
        {(() => {
          // foot on AK: perpendicular from the centre to the line A-K
          const dx = sl.K[0] - sl.A[0], dy = sl.K[1] - sl.A[1], t = ((sl.ctr[0] - sl.A[0]) * dx + (sl.ctr[1] - sl.A[1]) * dy) / (dx * dx + dy * dy);
          const fa: [number, number] = [sl.A[0] + t * dx, sl.A[1] + t * dy];
          return (
            <>
              <Seg a={sl.ctr} b={fa} c={GRN} w={7} dash="10 8" s={L(scene, 0, 0.55)} />
              <Tx x={(sl.ctr[0] + fa[0]) / 2 + 36} y={(sl.ctr[1] + fa[1]) / 2 - 22} c={GRN} size={52} s={L(scene, 0, 0.6)}>r</Tx>
            </>
          );
        })()}
        <Seg a={sl.ctr} b={[sl.P[0], sl.ctr[1]]} c={AMB} w={8} gd={12} s={L(scene, 1, 0.1)} />
        <Tx x={(sl.ctr[0] + sl.P[0]) / 2} y={sl.ctr[1] - 36} c={AMB} size={52} s={L(scene, 1, 0.2)} e={L(scene, 2, 0.8)}>?</Tx>
        {/* floor from above */}
        <Poly pts={[td(0, 0), td(12, 0), td(0, 12)]} fill={AMB} fo={0.2} stroke={INK} w={5} s={L(scene, 1, 0.3)} />
        <Poly pts={[td(0, 0), td(3, 0), td(3, 3), td(0, 3)]} fill={GRN} fo={0.25} stroke={GRN} w={5} s={L(scene, 2, 0.1)} />
        <circle cx={td(3, 3)[0]} cy={td(3, 3)[1]} r={9} fill={GRN} opacity={ease(useCurrentFrame(), L(scene, 1, 0.45), 8)} />
        <Seg a={td(3, 3)} b={td(3, 0)} c={GRN} w={6} dash="8 6" s={L(scene, 1, 0.55)} />
        <Seg a={td(3, 3)} b={td(0, 3)} c={GRN} w={6} dash="8 6" s={L(scene, 1, 0.7)} />
        <Tx x={td(3, 1.5)[0] + 36} y={td(3, 1.5)[1]} c={GRN} size={44} s={L(scene, 1, 0.6)} e={L(scene, 2, 0.5)}>r</Tx>
        <Tx x={td(1.5, 3)[0]} y={td(1.5, 3)[1] - 34} c={GRN} size={44} s={L(scene, 1, 0.75)}>r</Tx>
        <Seg a={td(0, 0)} b={td(3, 3)} c={VIO} w={9} gd={14} s={L(scene, 2, 0.45)} />
        <Tx x={td(1.5, 1.5)[0] + 70} y={td(1.5, 1.5)[1] + 22} c={VIO} size={44} s={L(scene, 2, 0.55)}>r√2</Tx>
        <Tx x={td(0, 0)[0] - 40} y={td(0, 0)[1] + 8} size={46} s={L(scene, 1, 0.3)}>P</Tx>
        <Tx x={td(12, 0)[0] + 36} y={td(12, 0)[1] + 20} size={46} s={L(scene, 1, 0.3)}>M</Tx>
        <Tx x={td(0, 12)[0] - 40} y={td(0, 12)[1] - 10} size={46} s={L(scene, 1, 0.3)}>N</Tx>
        {void k}
      </Svg>
      <Label x={RX + 100} y={140} start={L(scene, 0, 0.75)} end={L(scene, 1, 0.2)} size={46} color={VIO}>MN is at a right angle to the slice</Label>
      <Label x={RX + 60} y={140} start={L(scene, 1, 0.3)} size={46} color={GRN}>from above: the floor, seen flat</Label>
      <Label x={RX + 100} y={230} start={L(scene, 2, 0.1)} size={46} color={GRN}>r × r square at P</Label>
      <Label x={190} y={sl.ctr[1] - 28} start={L(scene, 2, 0.8)} size={44} color={VIO} center>gap = r√2</Label>
    </>
  );
};

const Sol2Solve: SceneComponent = ({ scene }) => {
  const sl = sliceXY(26, 330, 810);
  return (
    <>
      <Svg>
        <Slice2D u={26} ox={330} oy={810} ball={1} fill={0.05} tint={false} />
        <Seg a={sl.ctr} b={sl.P} c={AMB} w={6} gd={10} s={L(scene, 0, 0.3)} />
        <Seg a={sl.ctr} b={sl.A} c={VIO} w={6} gd={10} s={L(scene, 0, 0.5)} />
        <Seg a={sl.ctr} b={sl.K} c={BLU} w={6} gd={10} s={L(scene, 0, 0.7)} />
        {(() => {
          const dx = sl.K[0] - sl.A[0], dy = sl.K[1] - sl.A[1], t = ((sl.ctr[0] - sl.A[0]) * dx + (sl.ctr[1] - sl.A[1]) * dy) / (dx * dx + dy * dy);
          const fa: [number, number] = [sl.A[0] + t * dx, sl.A[1] + t * dy];
          return (
            <>
              <Seg a={sl.ctr} b={fa} c={BLU} w={5} dash="8 7" s={L(scene, 1, 0.5)} />
              <Seg a={sl.ctr} b={[sl.ctr[0], sl.K[1]]} c={AMB} w={5} dash="8 7" s={L(scene, 1, 0.8)} />
              <Seg a={sl.ctr} b={[sl.P[0], sl.ctr[1]]} c={VIO} w={5} dash="8 7" s={L(scene, 2, 0.35)} />
              <Tx x={sl.P[0] - 70} y={(sl.P[1] + sl.A[1]) / 2} c={VIO} size={44} s={L(scene, 0, 0.9)}>PA = 24</Tx>
              <Tx x={sl.K[0] + 190} y={sl.K[1] - 40} c={AMB} size={44} s={L(scene, 0, 0.9)}>PK = 6√2</Tx>
              <Tx x={(sl.A[0] + sl.K[0]) / 2 + 100} y={(sl.A[1] + sl.K[1]) / 2} c={BLU} size={44} s={L(scene, 0, 0.9)}>AK = 18√2</Tx>
            </>
          );
        })()}
        <Poly pts={[sl.ctr, sl.A, sl.K]} fill={BLU} fo={0.25} s={L(scene, 0, 0.8)} />
        <Poly pts={[sl.ctr, sl.P, sl.K]} fill={AMB} fo={0.25} s={L(scene, 0, 0.85)} />
        <Poly pts={[sl.ctr, sl.P, sl.A]} fill={VIO} fo={0.25} s={L(scene, 0, 0.9)} />
      </Svg>
      <Label x={RX - 40} y={110} start={L(scene, 1, 0.05)} end={L(scene, 1, 0.5)} size={48} color={INK}>2 × area = base × height</Label>
      <Eq x={RX - 40} y={110} tex={T`18\sqrt2 \cdot r`} start={L(scene, 1, 0.55)} end={L(scene, 5, 0)} color={BLU} size={52} />
      <Eq x={RX - 40} y={190} tex={T`6\sqrt2 \cdot r`} start={L(scene, 1, 0.85)} end={L(scene, 5, 0)} color={AMB} size={52} />
      <Eq x={RX - 40} y={270} tex={T`24 \cdot r\sqrt2`} start={L(scene, 2, 0.4)} end={L(scene, 5, 0)} color={VIO} size={52} />
      <Eq x={RX - 40} y={370} tex={T`18r\sqrt2 + 6r\sqrt2 + 24r\sqrt2 = 48r\sqrt2`} start={L(scene, 2, 0.85)} size={50} />
      <Eq x={RX - 40} y={470} tex={T`\text{whole slice} \cdot 2 = 24 \cdot 6\sqrt2 = 144\sqrt2`} start={L(scene, 3, 0.4)} size={50} />
      <Eq x={RX - 40} y={565} tex={T`48r\sqrt2 = 144\sqrt2`} start={L(scene, 4, 0.1)} end={L(scene, 4, 0.5)} />
      <Eq x={RX - 40} y={570} tex={T`48r = 144`} start={L(scene, 4, 0.5)} end={L(scene, 4, 0.75)} />
      <Eq x={RX - 40} y={570} tex={T`r = 3`} start={L(scene, 4, 0.75)} color={OK} size={90} />
      <Badge x={1700} y={680} value="A" start={L(scene, 4, 0.9)} />
      <Chime start={L(scene, 4, 0.95)} />
      <Chip x={RX - 40} y={110} start={L(scene, 5, 0.1)} color={VIO} size={48} soft>matching halves → slice</Chip>
      <Chip x={RX - 40} y={200} start={L(scene, 5, 0.55)} color={GRN} size={48} soft>flat paper known → unfold</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geom(24);
  const u = 36, ox = 150, oy = 780;
  const td = (x: number, y: number): [number, number] => [ox + u * x, oy - u * y];
  const stage = f < L(scene, 2, 0) ? 0 : f < L(scene, 3, 0) ? 1 : f < L(scene, 4, 0) ? 2 : f < L(scene, 5, 0) ? 3 : 4;
  const cam = SOLID(22, 450, 500);
  const showTop = f < L(scene, 2, 0);
  return (
    <>
      <Svg>
        {showTop && (
          <>
            <Poly pts={[td(0, 0), td(12, 0), td(0, 12)]} fill={AMB} fo={0.2} stroke={INK} w={5} />
            <Seg a={td(-3, 0)} b={td(15, 0)} c={BLU} w={10} s={L(scene, 0, 0.2)} gd={14} />
            <Tx x={td(14, 0)[0]} y={td(14, 0)[1] + 46} c={BLU} size={44} s={L(scene, 0, 0.25)}>wall PAM</Tx>
            <Seg a={td(-1.4, 0)} b={td(-1.4, 12)} c={VIO} w={6} gd={14} s={L(scene, 0, 0.5)} />
            <Tx x={td(-1.4, 6)[0] - 44} y={td(-1.4, 6)[1]} c={VIO} size={52} s={L(scene, 0, 0.55)}>12</Tx>
            <Dot p={td(0, 12)} r={18} c={RED} s={L(scene, 0, 0.7)} />
            <Tx x={td(0, 12)[0] + 200} y={td(0, 12)[1] - 6} c={RED} size={44} s={L(scene, 0, 0.75)}>N: just one point</Tx>
            <Tx x={td(0, 0)[0] - 40} y={td(0, 0)[1] + 40} size={46}>P</Tx>
            <Tx x={td(12, 0)[0] + 10} y={td(12, 0)[1] - 38} size={46}>M</Tx>
            <circle cx={td(3, 3)[0]} cy={td(3, 3)[1]} r={3 * u} fill={GRN} fillOpacity={0.2} stroke={GRN} strokeWidth={5} opacity={ease(f, L(scene, 1, 0.1), 12)} />
          </>
        )}
        {stage === 1 && (
          <>
            <Poly pts={[td(0, 0), td(12, 0), td(12, 12), td(0, 12)]} fill={AMB} fo={0.12} stroke={AMB} w={5} dash="14 10" s={L(scene, 2, 0.1)} />
            <Poly pts={[td(0, 0), td(12, 0), td(0, 12)]} fill={AMB} fo={0.3} stroke={INK} w={5} />
            <Tx x={td(8, 9)[0]} y={td(8, 9)[1] - 24} c={RED} size={46} s={L(scene, 2, 0.2)}>not part</Tx>
            <Tx x={td(8, 9)[0]} y={td(8, 9)[1] + 26} c={RED} size={46} s={L(scene, 2, 0.2)}>of it</Tx>
          </>
        )}
        {(stage === 2 || stage === 4) && <SolFig g={g} cam={cam} letters="AMN" ball={0.7} fo={[0.12, 0.12, 0.12, 0.12]} />}
      </Svg>
      <Chips x={RX} y={110} size={44} gap={10} start={L(scene, 1, 0.1)} cross={[L(scene, 5, 0.4), L(scene, 5, 0.55), L(scene, 1, 0.55), L(scene, 1, 0.75), L(scene, 1, 0.95)].map((v, i) => (i === 0 ? undefined : i === 1 ? L(scene, 5, 0.55) : v)) as (number | undefined)[]} />
      <Bar x={RX} y={230} w={200} color={GRN} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} label={<Tex tex={T`\text{ball: } 2r`} size={46} color={GRN} />} />
      <Bar x={RX} y={350} w={400} color={AMB} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} label={<Tex tex={T`\text{half the side: } 12`} size={46} color={AMB} />} />
      <Eq x={RX} y={520} tex={T`2r < 12 \;\Rightarrow\; r < 6`} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} />
      <Eq x={RX} y={230} tex={T`\dfrac13 \cdot 144 \cdot 24 = 1152`} start={L(scene, 2, 0.35)} end={L(scene, 3, 0)} size={50} />
      <Eq x={RX} y={365} tex={T`1152 = \dfrac13 \cdot r \cdot 576`} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} size={50} />
      <Eq x={RX} y={510} tex={T`r = 6`} start={L(scene, 2, 0.85)} end={L(scene, 3, 0)} color={RED} size={70} />
      <Eq x={RX} y={250} tex={T`24 \div 3 = 8`} start={L(scene, 3, 0.4)} end={L(scene, 4, 0)} color={RED} size={64} />
      <Label x={RX} y={380} start={L(scene, 3, 0.75)} end={L(scene, 4, 0)} size={46} color={RED}>one edge, but the ball feels all 4 faces</Label>
      <Eq x={RX} y={230} tex={T`576 \div 3 = 192`} start={L(scene, 4, 0.3)} end={L(scene, 5, 0)} size={50} />
      <Eq x={RX} y={365} tex={T`576 = \dfrac13 \cdot r \cdot 192`} start={L(scene, 4, 0.55)} end={L(scene, 5, 0)} size={50} />
      <Eq x={RX} y={510} tex={T`r = 9`} start={L(scene, 4, 0.85)} end={L(scene, 5, 0)} color={RED} size={70} />
      {stage === 3 && (
        <Svg>
          <Fold g={g} cam={camAt(20, 330, 470, 0, 0)} prog={0} stand={0} letters="" fo={[0.25, 0.25, 0.25, 0.25]} />
          <rect x={330 - 12 * 20} y={470 - 12 * 20} width={8 * 20} height={24 * 20} fill={RED} fillOpacity={0.3 * ease(f, L(scene, 4, 0.2), 10)} />
        </Svg>
      )}
      <Eq x={RX} y={250} tex={T`576 = \dfrac14 \cdot r \cdot 576`} start={L(scene, 5, 0.25)} size={50} />
      <Strike x={RX + 165} y={350} w={80} rot={-40} start={L(scene, 5, 0.55)} />
      <Eq x={RX} y={400} tex={T`r = 4`} start={L(scene, 5, 0.35)} end={L(scene, 5, 0.6)} color={RED} size={70} />
      <Eq x={RX} y={470} tex={T`\dfrac13 \; \text{not} \; \dfrac14`} start={L(scene, 5, 0.65)} color={OK} size={64} />
    </>
  );
};

// ---------- variant ----------
const VarQ: SceneComponent = ({ scene }) => {
  const g = geom(40);
  const cam = camAt(14.5, 450, 470, 0, 0);
  const ps = pose(g, 0, 0);
  const sc = (n: string) => scr(cam, ps[n]);
  return (
    <>
      <Svg>
        <Fold g={g} cam={cam} prog={0} stand={0} letters="AMNBCD" fo={[0.25, 0.25, 0.25, 0.25]} />
        <Tx x={(sc('A')[0] + sc('B')[0]) / 2} y={sc('A')[1] - 40} c={AMB} size={54} s={L(scene, 0, 0.5)}>40</Tx>
        <Tk a={sc('B')} b={sc('M')} s={L(scene, 0, 0.4)} /><Tk a={sc('M')} b={sc('C')} s={L(scene, 0, 0.4)} />
        <Tk a={sc('C')} b={sc('N')} s={L(scene, 0, 0.5)} /><Tk a={sc('N')} b={sc('D')} s={L(scene, 0, 0.5)} />
      </Svg>
      <Box x={RX} y={250} w={880} start={L(scene, 0, 0.2)} color={VIO} size={56}>Same three folds, the square's side is 40</Box>
    </>
  );
};

const VarSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geom(40);
  const tp = ease(f, L(scene, 2, 0.2), L(scene, 2, 0.9) - L(scene, 2, 0.2));
  const stand = 1 - Math.min(1, tp * 2), prog = 1 - Math.max(0, tp * 2 - 1);
  const cam = camAt(14.5, 450, 470, prog, stand);
  const done = tp >= 0.999;
  const ps = pose(g, prog, stand);
  const sc = (n: string) => scr(cam, ps[n]);
  return (
    <>
      <Svg>
        <Fold g={g} cam={cam} prog={prog} stand={stand} letters={done ? 'AMNBCD' : 'AMNP'} fo={[0.25, 0.25, 0.25, 0.3]} />
        <Tx x={(sc('P')[0] + sc('M')[0]) / 2} y={(sc('P')[1] + sc('M')[1]) / 2 + 44} c={AMB} size={52} s={L(scene, 0, 0.3)} e={L(scene, 2, 0.2)}>20</Tx>
        <Tx x={(sc('P')[0] + sc('N')[0]) / 2 + 40} y={(sc('P')[1] + sc('N')[1]) / 2 + 36} c={AMB} size={52} s={L(scene, 0, 0.4)} e={L(scene, 2, 0.2)}>20</Tx>
        <Tx x={(sc('P')[0] + sc('A')[0]) / 2 - 50} y={(sc('P')[1] + sc('A')[1]) / 2} c={BLU} size={56} s={L(scene, 1, 0.1)} e={L(scene, 2, 0.2)}>40</Tx>
      </Svg>
      <Eq x={RX} y={110} tex={T`\dfrac12 \cdot 20 \cdot 20 = 200`} start={L(scene, 0, 0.4)} size={52} />
      <Eq x={RX} y={260} tex={T`\dfrac13 \cdot 200 \cdot 40 = \dfrac13 \cdot 8000`} start={L(scene, 1, 0.55)} size={52} />
      <Eq x={RX} y={410} tex={T`\text{surface} = 40 \cdot 40 = 1600`} start={L(scene, 2, 0.8)} size={52} />
      <Eq x={RX} y={520} tex={T`\dfrac13 \cdot 8000 = \dfrac13 \cdot r \cdot 1600`} start={L(scene, 3, 0.2)} size={52} />
      <Eq x={RX} y={670} tex={T`r = \dfrac{8000}{1600}`} start={L(scene, 4, 0.05)} end={L(scene, 4, 0.62)} size={64} />
      <Eq x={RX} y={670} tex={T`r = \dfrac{8000}{1600} = 5`} start={L(scene, 4, 0.62)} color={OK} size={64} />
      <Chime start={L(scene, 4, 0.95)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geom(24);
  const tp = ease(f, L(scene, 1, 0.1), L(scene, 1, 0.9) - L(scene, 1, 0.1));
  const stand = 1 - Math.min(1, tp * 2), prog = 1 - Math.max(0, tp * 2 - 1);
  const cam = camAt(24, 450, 470, prog, stand);
  const bc = ballCenter(g, 1);
  const o = scr(camAt(24, 450, 470, 1, 1), bc);
  const ps = pose(g, 1, 1);
  return (
    <>
      <Svg>
        <Fold g={g} cam={cam} prog={prog} stand={stand} letters="" fo={tp > 0 ? [0.4, 0.4, 0.4, 0.4] : [0.22, 0.22, 0.22, 0.3]} ball={tp > 0 ? 0 : 1} />
        {tp === 0 && (['P', 'A', 'M', 'N'] as const).map((n, i) => <Seg key={n} a={o} b={scr(cam, ps[n])} c={GRN} w={6} dash="12 9" gd={12} s={L(scene, 0, 0.25 + i * 0.15)} />)}
      </Svg>
      <Eq x={RX} y={200} tex={T`\text{volume} = \dfrac13 \cdot r \cdot \text{surface area}`} start={L(scene, 0, 0.3)} size={52} />
      <Label x={RX} y={420} start={L(scene, 1, 0.5)} size={46} color={TEAL}>no overlaps: surface = the paper</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-corner': Sol1Corner,
  'sol1-volume': Sol1Volume,
  'sol1-split': Sol1Split,
  'sol1-paper': Sol1Paper,
  'sol1-solve': Sol1Solve,
  'sol2-slice': Sol2Slice,
  'sol2-center': Sol2Center,
  'sol2-solve': Sol2Solve,
  traps: Traps,
  variant: VarQ,
  try2: Pause2,
  'variant-solve': VarSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the paper caught mid-fold in one plain colour with the ball on it. No answer, no choices.
export const Thumb: React.FC = () => {
  const g = geom(24);
  const cam: Cam = { u: 22, ox: 320, oy: 330, az: -90, el: 42 };
  const ps = pose(g, 0.6, 0);
  const cen = scr(cam, mul(add(add(ps.A, ps.M), ps.N), 1 / 3));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="s">Snug</span>, <span key="f" style={{ color: RED }}>Fit?</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640" style={{ overflow: 'visible' }}>
        <Fold g={g} cam={cam} prog={0.6} stand={0} letters="" mono="#8fa6d6" fo={[0.5, 0.5, 0.5, 0.5]} creases={1} edgeW={6} />
        <circle cx={cen[0]} cy={cen[1] - 3 * 22 * 0.9} r={3 * 22 * 1.15} fill={GRN} fillOpacity={0.35} stroke={GRN} strokeWidth={8} />
      </svg>
    </ThumbFrame>
  );
};
export type { Scene };
