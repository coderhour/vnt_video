import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-cube-slanted-cut-tip';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const GRY = '#9aa1b3';
const INK = '#4a5163';
const BG = C.bg;

// ---------- 3D -> screen (x right, y back, z up) ----------
type P3 = [number, number, number];
/** u px per unit, (x0, y0) = A; fl = 1: flat front face (x, z); fl = 2: flat left face (y, z); dx/dy = pixel shift. */
type O = { u: number; x0: number; y0: number; fl?: 0 | 1 | 2; dx?: number; dy?: number };
const pj = (o: O, p: P3): [number, number] => {
  const [x, y, z] = p;
  const dx = o.dx ?? 0, dy = o.dy ?? 0;
  if (o.fl) return [o.x0 + o.u * (o.fl === 1 ? x : y) + dx, o.y0 - o.u * z + dy];
  return [o.x0 + o.u * (x + 0.41 * y) + dx, o.y0 - o.u * (z + 0.287 * y) + dy];
};
const VC: O = { u: 80, x0: 130, y0: 785 };
const VT: O = { u: 50, x0: 170, y0: 770 };
const lerpO = (a: O, b: O, t: number): O => ({ u: a.u + (b.u - a.u) * t, x0: a.x0 + (b.x0 - a.x0) * t, y0: a.y0 + (b.y0 - a.y0) * t });
const A: P3 = [0, 0, 0], B: P3 = [6, 0, 0], Cc: P3 = [6, 6, 0], D: P3 = [0, 6, 0];
const E: P3 = [0, 0, 6], F: P3 = [6, 0, 6], G: P3 = [6, 6, 6], H: P3 = [0, 6, 6];
const P3M = (k: number): P3 => [k, 0, 6];
const P3N = (k: number): P3 => [0, k, 6];
const P3P = (k: number): P3 => [0, 0, 36 / (6 - k)];
const M: P3 = P3M(3), N: P3 = P3N(3), Pp: P3 = P3P(3);
const EDGES_V: [P3, P3][] = [[A, B], [B, Cc], [Cc, G], [G, F], [F, B], [F, E], [E, A], [G, H], [H, E]];
const EDGES_H: [P3, P3][] = [[A, D], [D, Cc], [D, H]];
const PT: Record<string, P3> = { A, B, C: Cc, D, E, F, G, H, M, N, P: Pp };
const OFF: Record<string, [number, number]> = {
  A: [-36, 34], B: [34, 40], C: [44, 14], D: [38, 30], E: [-38, -6], F: [36, -28], G: [38, -22], H: [-30, -30], M: [28, -34], N: [-44, -16], P: [44, 0],
};

const hull = (pts: [number, number][]) => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [];
  for (const q of p) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up: [number, number][] = [];
  for (const q of [...p].reverse()) {
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  lo.pop();
  up.pop();
  return lo.concat(up);
};

// window opacity for anything that appears at s and leaves at e
const win = (f: number, s: number, e: number, d = 8) => (s <= 0 ? 1 : ease(f, s, d)) * (1 - ease(f, e - 7, 7));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    {children}
  </svg>
);

type Win = { s?: number; e?: number };
const Ln: React.FC<{ o: O; a: P3; b: P3; c?: string; w?: number; op?: number; dash?: string; gd?: number } & Win> = ({ o, a, b, c = INK, w = 4, op = 1, dash, gd = 0, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const [x1, y1] = pj(o, a);
  const [x2, y2] = pj(o, b);
  const t = gd ? ease(f, s, gd) : 1;
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * t} y2={y1 + (y2 - y1) * t} stroke={c} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * win(f, s, e, 6)} />;
};
/** Polygon through the given 3D points, in order. */
const Pg: React.FC<{ o: O; pts: P3[]; fill: string; fo?: number; stroke?: string; w?: number; dash?: string } & Win> = ({ o, pts, fill, fo = 0.3, stroke, w = 4, dash, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const q = pts.map((p) => pj(o, p).join(',')).join(' ');
  const v = win(f, s, e, 10);
  return <polygon points={q} fill={fill} fillOpacity={fo * v} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} strokeOpacity={v} />;
};
/** Silhouette (convex hull) of a convex solid's vertices. */
const Hull: React.FC<{ o: O; pts: P3[]; fill: string; fo?: number; stroke?: string; w?: number } & Win> = ({ o, pts, fill, fo = 0.3, stroke, w = 4, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const q = hull(pts.map((p) => pj(o, p))).map((p) => p.join(',')).join(' ');
  const v = win(f, s, e, 10);
  return <polygon points={q} fill={fill} fillOpacity={fo * v} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" strokeOpacity={v} />;
};
const Dt: React.FC<{ o: O; p: P3; r?: number; c?: string } & Win> = ({ o, p, r = 10, c = VIO, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const [x, y] = pj(o, p);
  return <circle cx={x} cy={y} r={r * (s <= 0 ? 1 : Math.min(1.1, pop(f, s)))} fill={c} opacity={win(f, s, e, 4)} />;
};
const Ring: React.FC<{ o: O; p: P3; c?: string; r?: number } & Win> = ({ o, p, c = AMB, r = 30, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const [x, y] = pj(o, p);
  return <circle cx={x} cy={y} r={r + 7 * Math.sin((f - s) / 5)} fill="none" stroke={c} strokeWidth={6} opacity={win(f, s, e, 6)} />;
};
/** Text on the figure: at a 3D point + a pixel offset. */
const Tx: React.FC<{ o: O; p: P3; dx?: number; dy?: number; c?: string; size?: number; children: React.ReactNode } & Win> = ({ o, p, dx = 0, dy = 0, c = INK, size = 48, s = 0, e = INF, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const [x, y] = pj(o, p);
  return (
    <text x={x + dx} y={y + dy} fontSize={size} fontWeight={900} fill={c} textAnchor="middle" dominantBaseline="central" opacity={win(f, s, e, 8)}
      style={{ paintOrder: 'stroke', stroke: BG, strokeWidth: 9, strokeLinejoin: 'round' }}>
      {children}
    </text>
  );
};
/** Equal-length tick across the middle of a segment. */
const Tk: React.FC<{ o: O; a: P3; b: P3; c?: string } & Win> = ({ o, a, b, c = VIO, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const [x1, y1] = pj(o, a);
  const [x2, y2] = pj(o, b);
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * 14, ny = (dx / L) * 14;
  return <line x1={mx - nx} y1={my - ny} x2={mx + nx} y2={my + ny} stroke={c} strokeWidth={6} strokeLinecap="round" opacity={win(f, s, e, 8)} />;
};
/** Right-angle square at vertex v between a and b (flat views). */
const RightAngle: React.FC<{ o: O; v: P3; a: P3; b: P3; c?: string } & Win> = ({ o, v, a, b, c = INK, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const [vx, vy] = pj(o, v);
  const [ax, ay] = pj(o, a);
  const [bx, by] = pj(o, b);
  const ua = [(ax - vx) / Math.hypot(ax - vx, ay - vy), (ay - vy) / Math.hypot(ax - vx, ay - vy)];
  const ub = [(bx - vx) / Math.hypot(bx - vx, by - vy), (by - vy) / Math.hypot(bx - vx, by - vy)];
  const d = 24;
  const p1 = [vx + ua[0] * d, vy + ua[1] * d], p3 = [vx + ub[0] * d, vy + ub[1] * d], p2 = [p1[0] + ub[0] * d, p1[1] + ub[1] * d];
  return <polyline points={`${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`} fill="none" stroke={c} strokeWidth={4} opacity={win(f, s, e, 8)} />;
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
type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 56, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: win(f, start, end, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: win(f, start, end, 10) }}>{children}</div>
  );
};
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: win(f, start, end, 8) }} />;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- shared figure bits ----------
const cl = (v: number) => Math.max(0, Math.min(1, v));
const Vl: React.FC<{ o: O; n: string; p?: P3; d?: [number, number]; c?: string; size?: number } & Win> = ({ o, n, p, d, c = INK, size = 48, s = 0, e = INF }) => (
  <Tx o={o} p={p ?? PT[n]} dx={(d ?? OFF[n])[0]} dy={(d ?? OFF[n])[1]} c={c} size={size} s={s} e={e}>{n}</Tx>
);
const hp = (o: O, ps: P3[]) => hull(ps.map((p) => pj(o, p))).map((p) => p.join(',')).join(' ');
/** The cube + the cut + A's piece (green) + the other piece (grey, can slide). cutS = frame the cut starts to draw (INF = no cut). */
const Fig: React.FC<{ o: O; k?: number; frame?: number; piece?: number; other?: number; slide?: [number, number]; cutS?: number; cutD?: number; cutOp?: number; edges?: boolean }> = ({
  o, k = 3, frame = 1, piece = 0, other = 0, slide = [0, 0], cutS = -999, cutD = 10, cutOp = 0.35, edges = true,
}) => {
  const f = useCurrentFrame();
  const Mk = P3M(k), Nk = P3N(k);
  const so: O = { ...o, dx: slide[0], dy: slide[1] };
  const cutOn = f >= cutS;
  return (
    <>
      {other > 0 && <polygon points={hp(so, [B, Cc, D, F, G, H, Mk, Nk])} fill={GRY} fillOpacity={0.28 * other} stroke={GRY} strokeOpacity={other} strokeWidth={4} strokeLinejoin="round" />}
      {EDGES_V.map(([a, b], i) => <Ln key={`v${i}`} o={o} a={a} b={b} w={4} op={frame} />)}
      {EDGES_H.map(([a, b], i) => <Ln key={`h${i}`} o={o} a={a} b={b} w={3.5} op={0.8 * frame} dash="14 11" />)}
      {piece > 0 && <polygon points={hp(o, [A, B, D, E, Mk, Nk])} fill={GRN} fillOpacity={piece} stroke={GRN} strokeOpacity={piece * 2} strokeWidth={4} strokeLinejoin="round" />}
      {cutOn && <polygon points={[B, Mk, Nk, D].map((p) => pj(o, p).join(',')).join(' ')} fill={AMB} fillOpacity={cutOp * ease(f, cutS + 3 * cutD, 12)} />}
      {edges && (
        <>
          <Ln o={o} a={B} b={Mk} c={AMB} w={7} s={cutS} gd={cutD} />
          <Ln o={o} a={Mk} b={Nk} c={AMB} w={7} s={cutS + cutD} gd={cutD} />
          <Ln o={o} a={Nk} b={D} c={AMB} w={6} dash="14 10" s={cutS + 2 * cutD} gd={cutD} />
          <Ln o={o} a={D} b={B} c={AMB} w={6} dash="14 10" s={cutS + 3 * cutD} gd={cutD} />
        </>
      )}
    </>
  );
};
const Badge2: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
/** Straight bracket with a centred number, parallel to a screen-space segment, shifted by (ox, oy). */
const Dim: React.FC<{ x1: number; y1: number; x2: number; y2: number; label: string; c?: string; lx?: number; ly?: number } & Win> = ({ x1, y1, x2, y2, label, c = AMB, lx = -40, ly = 0, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const o = win(f, s, e, 8);
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * ease(f, s, 10)} y2={y1 + (y2 - y1) * ease(f, s, 10)} stroke={c} strokeWidth={6} strokeLinecap="round" />
      <line x1={x1 - 12} y1={y1} x2={x1 + 12} y2={y1} stroke={c} strokeWidth={6} /><line x1={x2 - 12} y1={y2} x2={x2 + 12} y2={y2} stroke={c} strokeWidth={6} />
      <text x={(x1 + x2) / 2 + lx} y={(y1 + y2) / 2 + ly} fontSize={50} fontWeight={900} fill={c} textAnchor="middle" dominantBaseline="central" style={{ paintOrder: 'stroke', stroke: BG, strokeWidth: 9, strokeLinejoin: 'round' }}>{label}</text>
    </g>
  );
};
const Cards: React.FC<{ more?: number; less?: number; y: number; x?: number; tick?: number; pulse?: number; size?: number; w?: number }> = ({ more = INF, less = INF, y, x = 1000, tick = INF, pulse = INF, size = 76, w = 780 }) => {
  const f = useCurrentFrame();
  const pl = 1 + 0.06 * Math.sin(Math.PI * cl((f - pulse) / 30)) * (pulse < INF ? 1 : 0);
  const one = (start: number, col: string, txt: string, yy: number, win2: boolean) =>
    f >= start && (
      <div style={{ position: 'absolute', left: x, top: yy, width: w, boxSizing: 'border-box', padding: '6px 34px', background: '#fff', border: `6px solid ${col}`, borderRadius: 30, color: col, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (win2 ? 1 : 1 - 0.55 * ease(f, tick, 10)), transform: `scale(${pl * Math.min(1.06, pop(f, start))})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(win2 && f >= tick ? { background: col, color: '#fff' } : {}) }}>
        {txt}{win2 && f >= tick ? ' ✓' : ''}
      </div>
    );
  return (
    <>
      {one(more, GRN, 'more than ¼', y, true)}
      {one(less, VIO, 'less than ¼', y + size + 70, false)}
    </>
  );
};
const QMark: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 150 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: VIO, opacity: ease(f, start, 10), transform: `scale(${pop(f, start)})` }}>?</div>;
};
const Box: React.FC<{ x: number; y: number; w: number; start: number; color: string; size?: number; end?: number; children: React.ReactNode }> = ({ x, y, w, start, color, size = 52, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '14px 30px', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, fontSize: size, fontWeight: 800, color: C.ink, lineHeight: 1.25, opacity: win(f, start, end, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

// ---------- question card + choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i>{children}</i>;
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A cube <I>ABCDEFGH</I> has {mk(g(0), 'edge 6')}. <I>ABCD</I> is the bottom face, and <I>E</I>, <I>F</I>, <I>G</I>, <I>H</I> are directly above <I>A</I>, <I>B</I>, <I>C</I>, <I>D</I>. {mk(g(1), <><I>M</I> is the midpoint of <I>EF</I> and <I>N</I> is the midpoint of <I>EH</I></>)}. {mk(g(2), <>A flat cut through <I>B</I>, <I>D</I>, <I>N</I>, <I>M</I></>)} splits the cube into two pieces. What is the volume of the {mk(g(3), <>piece that contains <I>A</I></>)}?
    </div>
  );
};
const CHOICES = ['36', '54', '63', '72', '81'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; start?: number; size?: number }> = ({ x, y, pulses = [], start = 0, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * cl((f - pulses[i]) / 26));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
const RX = 940; // right panel
const R2 = (s: Scene, i: number, t = 0) => at(s, i, t);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tint = ease(f, R2(scene, 0, 0.1), 14);
  const sl = Math.sin(Math.PI * cl((f - R2(scene, 0, 0.22)) / 55));
  return (
    <>
      <Svg>
        <Fig o={VC} piece={0.38 * tint} other={1} slide={[70 * sl, -40 * sl]} />
        <Vl o={VC} n="A" c={GRN} size={96} d={[-52, 44]} />
      </Svg>
      <Cards more={R2(scene, 0, 0.45)} less={R2(scene, 0, 0.6)} y={300} pulse={R2(scene, 1, 0)} />
      <QMark x={1815} y={340} start={R2(scene, 0, 0.8)} size={130} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, t = 0.5) => R2(scene, i, t);
  const m = [w(0, 0.7), w(1, 0.2), w(2, 0.3), w(3, 0.2)];
  const pulses = [w(4, 0.4), w(4, 0.6), w(4, 0.85), w(5, 0.25), w(5, 0.65)];
  return (
    <>
      <Svg>
        <Pg o={VC} pts={[A, B, Cc, D]} fill={AMB} fo={0.4} s={R2(scene, 0, 0.45)} e={R2(scene, 0, 1)} />
        <Pg o={VC} pts={[E, F, G, H]} fill={VIO} fo={0.35} s={R2(scene, 0, 0.8)} e={R2(scene, 1, 0)} />
        <Fig o={VC} cutS={R2(scene, 2, 0.3)} cutD={12} />
        <Hull o={VC} pts={[A, B, D, E, M, N]} fill={GRN} fo={0.38} s={R2(scene, 3, 0.15)} />
        <Dt o={VC} p={M} r={11} s={R2(scene, 1, 0.1)} /><Dt o={VC} p={N} r={11} s={R2(scene, 1, 0.5)} />
        <Tk o={VC} a={E} b={M} s={R2(scene, 1, 0.25)} /><Tk o={VC} a={M} b={F} s={R2(scene, 1, 0.25)} />
        <Tk o={VC} a={E} b={N} s={R2(scene, 1, 0.65)} /><Tk o={VC} a={N} b={H} s={R2(scene, 1, 0.65)} />
        {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((n) => <Vl key={n} o={VC} n={n} />)}
        <Vl o={VC} n="M" s={R2(scene, 1, 0.1)} /><Vl o={VC} n="N" s={R2(scene, 1, 0.5)} />
        <Tx o={VC} p={[3, 0, 0]} dy={4} c={AMB} s={R2(scene, 0, 0.7)}>6</Tx>
      </Svg>
      <QCard x={RX} y={90} w={940} m={m} />
      <ChoiceRow x={RX} y={640} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const FlatTri: React.FC<{ x: number; y: number; leg: number; color: string; names: [string, string, string]; start: number; num: string }> = ({ x, y, leg, color, names, start, num }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 12);
  const d = 20;
  return (
    <g opacity={o}>
      <polygon points={`${x},${y} ${x + leg},${y} ${x},${y - leg}`} fill={color} fillOpacity={0.4} stroke={color} strokeWidth={5} strokeLinejoin="round" />
      <polyline points={`${x + d},${y} ${x + d},${y - d} ${x},${y - d}`} fill="none" stroke={INK} strokeWidth={4} />
      <text x={x + leg / 2} y={y + 44} fontSize={50} fontWeight={900} fill={INK} textAnchor="middle">{num}</text>
      <text x={x - 36} y={y - leg / 2} fontSize={50} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">{num}</text>
      <text x={x - 34} y={y + 38} fontSize={44} fontWeight={900} fill={color} textAnchor="middle">{names[0]}</text>
      <text x={x + leg + 34} y={y + 6} fontSize={44} fontWeight={900} fill={color} textAnchor="middle">{names[1]}</text>
      <text x={x + 6} y={y - leg - 30} fontSize={44} fontWeight={900} fill={color} textAnchor="middle">{names[2]}</text>
    </g>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = R2(scene, 1, 0.1), t = R2(scene, 2, 0.1);
  return (
    <>
      <Svg>
        <Fig o={VC} piece={0.38} other={1 - ease(f, g, 14)} />
        <Pg o={VC} pts={[A, B, D]} fill={AMB} fo={0.5} s={g} />
        <Pg o={VC} pts={[E, M, N]} fill={VIO} fo={0.55} s={t} />
        {['A', 'B', 'D', 'E'].map((n) => <Vl key={n} o={VC} n={n} />)}
        <Vl o={VC} n="M" /><Vl o={VC} n="N" />
        <Tx o={VC} p={[3, 0, 0]} dy={4} c={AMB} s={g + 10}>6</Tx>
        <Tx o={VC} p={[0, 3, 0]} dx={-40} dy={2} c={AMB} s={g + 16}>6</Tx>
        <RightAngle o={VC} v={A} a={B} b={D} s={g + 20} />
        <Tx o={VC} p={[1.5, 0, 6]} dy={46} c={VIO} s={t + 10}>3</Tx>
        <Tx o={VC} p={[0, 1.5, 6]} dx={-40} dy={-4} c={VIO} s={t + 16}>3</Tx>
        <RightAngle o={VC} v={E} a={M} b={N} s={t + 20} />
        <FlatTri x={1000} y={720} leg={240} color={AMB} names={['A', 'B', 'D']} start={g + 6} num="6" />
        <FlatTri x={1480} y={720} leg={120} color={VIO} names={['E', 'M', 'N']} start={t + 6} num="3" />
      </Svg>
      <Label x={1000} y={780} start={g + 10} size={48} color={AMB}>bottom</Label>
      <Label x={1480} y={780} start={t + 10} size={48} color={VIO}>top</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig o={VC} piece={0.38} other={1} />{['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'M', 'N'].map((n) => <Vl key={n} o={VC} n={n} />)}</Svg>
    <Box x={RX} y={100} w={940} start={0} color={VIO} size={44}>Edge 6, cut through B, D, N, M. Volume of the piece with A?</Box>
    <Countdown scene={scene} seconds={5} x={1410} y={610} tick={TICK} />
    <ChoiceRow x={RX} y={265} />
  </>
);

// ---------- solution 1: stretch ----------
const OFL: O = { u: 50, x0: 1050, y0: 790, fl: 1 };
const OFL2: O = { u: 50, x0: 1550, y0: 790, fl: 2 };
/** The tall pyramid P-ABD (green outline), optionally with its tip (E, M, N, P) shaded / lifted. */
const Pyr: React.FC<{ o: O; k?: number; fo?: number; outline?: number; tip?: number; lift?: number; tipDash?: boolean; red?: boolean } & Win> = ({ o, k = 3, fo = 0.18, outline = 1, tip = 0, lift = 0, tipDash = true, red = false, s = 0, e = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const v = win(f, s, e, 10);
  const P = P3P(k), Mk = P3M(k), Nk = P3N(k);
  const col = red ? RED : GRN;
  const to: O = { ...o, dy: lift };
  return (
    <g opacity={v}>
      <polygon points={hp(o, [A, B, D, P])} fill={col} fillOpacity={fo} stroke={col} strokeOpacity={outline} strokeWidth={red ? 9 : 6} strokeLinejoin="round" />
      <Ln o={o} a={A} b={D} c={col} w={4} dash="14 11" op={outline} /><Ln o={o} a={B} b={D} c={col} w={4} dash="14 11" op={outline} /><Ln o={o} a={D} b={P} c={col} w={4} dash="14 11" op={outline} />
      {tip > 0 && (
        <>
          <polygon points={hp(to, [E, Mk, Nk, P])} fill={VIO} fillOpacity={0.4 * tip} stroke={VIO} strokeOpacity={tip} strokeWidth={5} strokeLinejoin="round" />
          <Ln o={to} a={E} b={Mk} c={VIO} w={6} op={tip} /><Ln o={to} a={Mk} b={Nk} c={VIO} w={6} op={tip} dash={tipDash ? '12 9' : undefined} /><Ln o={to} a={Nk} b={E} c={VIO} w={6} op={tip} dash={tipDash ? '12 9' : undefined} />
        </>
      )}
    </g>
  );
};
const Stretch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = lerpO(VC, VT, ease(f, 0, 25));
  const L = (i: number, t = 0) => R2(scene, i, t);
  const fp = (p: P3) => pj(OFL, p);
  const [bx, by] = fp(B), [mx, my] = fp(M), [fx, fy] = fp(F), [ex, ey] = fp(E), [px, py] = fp(Pp);
  return (
    <>
      <Svg>
        <Fig o={o} piece={0.38} frame={0.28} />
        {['A', 'B', 'D', 'E', 'M', 'N'].map((n) => <Vl key={n} o={o} n={n} />)}
        {/* line 0: widths 6 -> 3 */}
        <Tx o={o} p={[3, 0, 0]} dy={4} c={AMB} s={L(0, 0.35)} e={L(2, 0)}>6</Tx>
        <Tx o={o} p={[1.5, 0, 6]} dy={46} c={AMB} s={L(0, 0.55)} e={L(2, 0)}>3</Tx>
        <Ln o={o} a={A} b={B} c={AMB} w={9} s={L(0, 0.35)} e={L(2, 0)} /><Ln o={o} a={E} b={M} c={AMB} w={9} s={L(0, 0.55)} e={L(2, 0)} />
        {/* stretched lines in 3D */}
        <Ln o={o} a={M} b={Pp} c={AMB} w={7} dash="14 10" s={L(3, 0.2)} gd={20} />
        <Ln o={o} a={E} b={Pp} c={INK} w={5} dash="14 10" s={L(4, 0.2)} gd={16} />
        <Dt o={o} p={Pp} r={13} c={VIO} s={L(4, 0.45)} />
        <Vl o={o} n="P" c={VIO} s={L(4, 0.45)} />
        <Ln o={o} a={D} b={N} c={AMB} w={7} s={L(5, 0.15)} gd={12} />
        <Ln o={o} a={N} b={Pp} c={AMB} w={7} dash="14 10" s={L(5, 0.4)} gd={20} />
        {/* flat front face */}
        <polygon points={[A, B, F, E].map((p) => fp(p).join(',')).join(' ')} fill="#fff" fillOpacity={0.6 * ease(f, L(1, 0), 10)} stroke={GRY} strokeWidth={4} strokeOpacity={ease(f, L(1, 0), 10)} />
        <Ln o={OFL} a={B} b={M} c={AMB} w={8} s={L(1, 0.25)} gd={22} />
        {/* step 1: up 6, left 3 */}
        <Ln o={OFL} a={B} b={F} c={INK} w={5} dash="10 8" s={L(2, 0.15)} gd={14} />
        <Ln o={OFL} a={F} b={M} c={INK} w={5} dash="10 8" s={L(2, 0.35)} gd={10} />
        <Ln o={OFL} a={M} b={E} c={VIO} w={9} s={L(2, 0.6)} gd={12} />
        {/* step 2: same step again */}
        <Ln o={OFL} a={M} b={Pp} c={AMB} w={8} dash="14 10" s={L(3, 0.2)} gd={22} />
        <Ln o={OFL} a={M} b={[3, 0, 12]} c={INK} w={5} dash="10 8" s={L(3, 0.35)} gd={12} />
        <Ln o={OFL} a={[3, 0, 12]} b={Pp} c={INK} w={5} dash="10 8" s={L(3, 0.5)} gd={10} />
        <Ln o={OFL} a={E} b={Pp} c={VIO} w={8} dash="14 10" s={L(4, 0.2)} gd={16} />
        <Dt o={OFL} p={Pp} r={13} c={VIO} s={L(4, 0.45)} />
        <Dt o={OFL} p={M} r={9} c={AMB} s={L(1, 0.2)} />
        {['A', 'B', 'E', 'F'].map((n) => <Vl key={n} o={OFL} n={n} s={L(1, 0)} />)}
        <Vl o={OFL} n="P" c={VIO} d={[-34, -4]} s={L(4, 0.45)} />
        <Vl o={OFL} n="M" d={[26, -30]} s={L(1, 0.25)} />
        {/* left face flat */}
        <polygon points={[A, D, H, E].map((p) => pj(OFL2, p).join(',')).join(' ')} fill="#fff" fillOpacity={0.6 * ease(f, L(5, 0), 10)} stroke={GRY} strokeWidth={4} strokeOpacity={ease(f, L(5, 0), 10)} />
        <Ln o={OFL2} a={D} b={N} c={AMB} w={8} s={L(5, 0.15)} gd={14} />
        <Ln o={OFL2} a={N} b={Pp} c={AMB} w={8} dash="14 10" s={L(5, 0.4)} gd={20} />
        <Ln o={OFL2} a={E} b={Pp} c={VIO} w={6} dash="14 10" s={L(5, 0.3)} gd={14} />
        <Dt o={OFL2} p={Pp} r={13} c={VIO} s={L(5, 0.6)} />
        {['A', 'D', 'E', 'H', 'N'].map((n) => <Vl key={n} o={OFL2} n={n} d={n === 'N' ? [26, -30] : n === 'D' ? [38, 6] : n === 'H' ? [34, -6] : undefined} s={L(5, 0.1)} />)}
        <Vl o={OFL2} n="P" c={VIO} d={[-34, -4]} s={L(5, 0.6)} />
        <Tx o={OFL2} p={[0, 1.5, 6]} dy={-36} c={AMB} s={L(5, 0.5)}>3</Tx>
        <Tx o={OFL2} p={[0, 0, 9]} dx={-40} c={VIO} s={L(5, 0.6)}>6</Tx>
      </Svg>
      <QMark x={390} y={340} start={L(0, 0.6)} size={110} />
      <Label x={1200} y={30} start={L(1, 0)} size={46} color={C.muted} center>front face</Label>
      <Label x={1440} y={100} start={L(5, 0.1)} size={46} color={C.muted}>left face, seen flat</Label>
      <Label x={bx + 30} y={(by + fy) / 2 - 30} start={L(2, 0.2)} end={L(3, 0)} size={48} color={INK}>up 6</Label>
      <Label x={(fx + mx) / 2} y={fy - 112} start={L(2, 0.4)} end={L(3, 0)} size={48} color={INK} center>left 3</Label>
      <Label x={(mx + ex) / 2} y={ey + 20} start={L(2, 0.65)} end={L(3, 0)} size={48} color={VIO} center>3 more</Label>
      <Label x={mx + 30} y={(my + py) / 2 - 24} start={L(3, 0.3)} end={L(4, 0)} size={48} color={INK}>up 6</Label>
      <Label x={(mx + px) / 2} y={py - 70} start={L(3, 0.5)} end={L(4, 0)} size={48} color={INK} center>left 3</Label>
      <Label x={ex - 80} y={(ey + py) / 2 - 24} start={L(4, 0.5)} size={56} color={VIO}>6</Label>
    </>
  );
};

// ---------- solution 1: the tall pyramid ----------
const Big: SceneComponent = ({ scene }) => {
  const tipOn = ease(useCurrentFrame(), at(scene, 0, 0.35), 14);
  const L = (i: number, t = 0) => R2(scene, i, t);
  const [ax, ay] = pj(VT, A), [px, py] = pj(VT, Pp);
  return (
    <>
      <Svg>
        {EDGES_V.map(([a, b], i) => <Ln key={i} o={VT} a={a} b={b} c={GRY} w={3} op={0.6} />)}
        {EDGES_H.map(([a, b], i) => <Ln key={`h${i}`} o={VT} a={a} b={b} c={GRY} w={3} dash="12 9" op={0.5} />)}
        <Pyr o={VT} fo={0.2} tip={tipOn} />
        <Pg o={VT} pts={[A, B, D]} fill={AMB} fo={0.5} s={L(1, 0.1)} e={L(2, 0)} />
        {['A', 'B', 'D', 'E', 'M', 'N', 'P'].map((n) => <Vl key={n} o={VT} n={n} />)}
        <Dim x1={ax - 70} y1={ay} x2={px - 70} y2={py} label="12" lx={-40} s={L(2, 0.4)} />
        <Tx o={VT} p={[1.5, 0, 6]} dy={46} c={VIO} s={L(0, 0.5)} e={L(1, 0)}>tip</Tx>
        <Tx o={VT} p={[3, 0, 0]} dy={4} c={AMB} s={L(1, 0.2)} e={L(2, 0)}>6</Tx>
        <Tx o={VT} p={[0, 3, 0]} dx={-40} c={AMB} s={L(1, 0.3)} e={L(2, 0)}>6</Tx>
        <Dt o={VT} p={Pp} r={10} c={VIO} />
      </Svg>
      <Eq x={RX} y={90} tex={T`\dfrac12\cdot 6\cdot 6=18`} start={L(1, 0.5)} />
      <Eq x={RX} y={230} tex={T`6+6=12`} start={L(2, 0.45)} />
      <Eq x={RX} y={370} tex={T`V=\dfrac13\cdot\text{base}\cdot\text{height}`} start={L(3, 0.5)} />
      <EqSplit x={RX} y={530} parts={[[T`\dfrac13\cdot 18\cdot 12=`, L(4, 0.2)], [T`72`, L(4, 0.85)]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: the tip ----------
const Tip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => R2(scene, i, t);
  const lift = -30 * ease(f, 0, 14);
  const [ex, ey] = pj(VT, E), [px, py] = pj(VT, Pp);
  return (
    <>
      <Svg>
        {EDGES_V.map(([a, b], i) => <Ln key={i} o={VT} a={a} b={b} c={GRY} w={3} op={0.6} />)}
        {EDGES_H.map(([a, b], i) => <Ln key={`h${i}`} o={VT} a={a} b={b} c={GRY} w={3} dash="12 9" op={0.5} />)}
        <Fig o={VT} piece={0.3} frame={0} edges={false} />
        <Pyr o={VT} fo={0.08} outline={0.4} tip={1} lift={lift} />
        <Pg o={{ ...VT, dy: lift }} pts={[E, M, N]} fill={VIO} fo={0.35} s={L(0, 0.1)} e={L(1, 0)} />
        {['A', 'B', 'D', 'E', 'M', 'N'].map((n) => <Vl key={n} o={VT} n={n} />)}
        <Dim x1={ex - 70} y1={ey + lift} x2={px - 70} y2={py + lift} label="6" lx={-40} s={L(1, 0.55)} />
        <Tx o={{ ...VT, dy: lift }} p={Pp} dx={44} c={VIO}>P</Tx>
        <Tx o={VT} p={[1.5, 0, 6]} dy={50} c={VIO} s={L(0, 0.5)} e={L(1, 0)}>tip</Tx>
        <Ln o={VT} a={A} b={B} c={AMB} w={8} s={L(3, 0.1)} e={L(4, 0)} /><Ln o={VT} a={A} b={D} c={AMB} w={8} s={L(3, 0.4)} e={L(4, 0)} />
        <Ln o={{ ...VT, dy: lift }} a={E} b={M} c={AMB} w={8} s={L(3, 0.1)} e={L(4, 0)} /><Ln o={{ ...VT, dy: lift }} a={E} b={N} c={AMB} w={8} s={L(3, 0.4)} e={L(4, 0)} />
      </Svg>
      <Eq x={RX} y={30} tex={T`\dfrac12\cdot 3\cdot 3=\dfrac92`} start={L(1, 0.15)} />
      <Eq x={RX} y={190} tex={T`\dfrac13\cdot\dfrac92\cdot 6=9`} start={L(2, 0.25)} />
      <Eq x={RX} y={345} tex={T`EM\leftrightarrow AB:\ 3\leftrightarrow 6`} start={L(3, 0.2)} size={52} />
      <Eq x={RX} y={420} tex={T`EN\leftrightarrow AD:\ 3\leftrightarrow 6`} start={L(3, 0.4)} size={52} />
      <Eq x={RX} y={495} tex={T`EP\leftrightarrow AP:\ 6\leftrightarrow 12`} start={L(3, 0.6)} size={52} />
      <Chip x={1590} y={420} start={L(3, 0.48)} color={VIO} soft size={52}>× ½ each</Chip>
      <Eq x={RX} y={600} tex={T`\left(\dfrac12\right)^3=\dfrac18`} start={L(4, 0.15)} />
      <EqSplit x={1420} y={600} parts={[[T`\dfrac18\cdot 72=`, L(4, 0.6)], [T`9`, L(4, 0.8)]]} lastColor={VIO} />
      <Label x={1760} y={600} start={L(4, 0.95)} size={80} color={OK}>✓</Label>
    </>
  );
};

// ---------- solution 1: answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => R2(scene, i, t);
  const view = ease(f, L(1, 0), 22);
  const o = lerpO(VT, VC, view);
  const up = ease(f, L(0, 0), 26);
  const fade = 1 - ease(f, L(0, 0.35), 14);
  const end = L(0, 0.93);
  return (
    <>
      <Svg>
        <Fig o={o} piece={0.4} frame={0.5 + 0.5 * view} cutS={-999} />
        {fade > 0 && f < L(1, 0) + 10 && <Pyr o={o} fo={0} outline={0} tip={fade} lift={-130 * up} />}
        {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'M', 'N'].map((n) => <Vl key={n} o={o} n={n} s={n === 'C' || n === 'F' || n === 'G' ? L(1, 0) : 0} />)}
      </Svg>
      <EqSplit x={RX} y={90} parts={[[T`72-9=`, L(0, 0.15)], [T`63`, L(0, 0.85)]]} lastColor={GRN} />
      <Badge2 x={1680} y={250} value="C 63" start={end} />
      <Chime start={end} />
      <Confetti x={1680} y={250} start={end} seed={3} />
      <Eq x={RX} y={300} tex={T`6\cdot 6\cdot 6=216`} start={L(1, 0.25)} />
      <EqSplit x={RX} y={430} parts={[[T`216\div 4=`, L(1, 0.55)], [T`54`, L(1, 0.85)]]} />
      <Eq x={RX} y={550} tex={T`63>54`} start={L(2, 0.35)} />
      <Cards more={L(2, 0.1)} less={L(2, 0.1)} y={630} x={RX} tick={L(2, 0.5)} size={64} w={740} />
    </>
  );
};

// ---------- solution 2 ----------
const Part: React.FC<{ o: O; pts: P3[]; col: string; fo?: number; solid: [P3, P3][]; dashed: [P3, P3][]; dx?: number; dy?: number; op?: number }> = ({ o, pts, col, fo = 0.35, solid, dashed, dx = 0, dy = 0, op = 1 }) => {
  const q: O = { ...o, dx: (o.dx ?? 0) + dx, dy: (o.dy ?? 0) + dy };
  return (
    <g opacity={op}>
      <polygon points={hp(q, pts)} fill={col} fillOpacity={fo} stroke={col} strokeWidth={5} strokeLinejoin="round" />
      {solid.map(([a, b], i) => <Ln key={`s${i}`} o={q} a={a} b={b} c={col} w={6} />)}
      {dashed.map(([a, b], i) => <Ln key={`d${i}`} o={q} a={a} b={b} c={col} w={4.5} dash="12 9" />)}
    </g>
  );
};
const SH1: [number, number] = [230, -40];
const Sol2Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => R2(scene, i, t);
  const sw = L(1, 0.4);
  const sl = ease(f, L(1, 0.55), 22);
  const split = f >= sw;
  return (
    <>
      <Svg>
        <Fig o={VC} piece={split ? 0 : 0.4} frame={0.25} edges={!split} cutOp={split ? 0 : 0.35} />
        {split && (
          <>
            <Part o={VC} pts={[E, B, D, M, N]} col={VIO} fo={0.3} solid={[[E, M], [M, N], [N, E], [B, M]]} dashed={[[N, D], [D, B], [E, D]]} dx={90 * sl} dy={-50 * sl} />
            <Part o={VC} pts={[A, B, D, E]} col={GRN} fo={0.4} solid={[[A, B], [A, E], [E, B]]} dashed={[[A, D], [B, D], [E, D]]} />
          </>
        )}
        <Ln o={VC} a={E} b={B} c={AMB} w={8} s={L(1, 0.15)} gd={14} />
        <Ln o={VC} a={E} b={D} c={AMB} w={6} dash="12 9" s={L(1, 0.25)} gd={14} />
        <Ln o={VC} a={B} b={D} c={AMB} w={6} dash="12 9" s={L(1, 0.2)} gd={10} />
        <Pg o={VC} pts={[A, B, D]} fill={AMB} fo={0.5} s={L(2, 0.1)} e={L(3, 0.4)} />
        {['A', 'B', 'D', 'E'].map((n) => <Vl key={n} o={VC} n={n} />)}
        <Tx o={VC} p={[0, 0, 3]} dx={-44} c={AMB} s={L(2, 0.5)}>6</Tx>
      </Svg>
      <Label x={RX} y={70} start={L(3, 0.1)} size={48} color={GRN}><span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 26px' }}>corner pyramid</span></Label>
      <EqSplit x={RX} y={190} parts={[[T`\dfrac13\cdot 18\cdot 6=`, L(3, 0.2)], [T`36`, L(3, 0.8)]]} lastColor={GRN} />
    </>
  );
};
const O3: O = { u: 60, x0: 1400, y0: 800, fl: 2 };
const P1: [P3[], [P3, P3][], [P3, P3][]] = [[E, M, N, B], [[E, M], [M, N], [N, E], [B, M], [B, E]], [[B, N]]];
const P2: [P3[], [P3, P3][], [P3, P3][]] = [[E, N, D, B], [[E, N], [E, B]], [[B, D], [N, D], [E, D], [B, N]]];
const Sol2Rest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => R2(scene, i, t);
  const sl = ease(f, L(0, 0.3), 24);
  const o1: O = { ...VC, dx: SH1[0] * sl, dy: SH1[1] * sl };
  return (
    <>
      <Svg>
        <polygon points={hp(VC, [A, B, D, E])} fill="none" stroke={GRY} strokeWidth={4} strokeDasharray="10 8" opacity={0.7} />
        <Part o={VC} pts={P2[0]} col={BLU} fo={0.3 + 0.25 * (f >= L(3, 0) ? 1 : 0)} solid={P2[1]} dashed={P2[2]} />
        <Part o={VC} pts={P1[0]} col={VIO} fo={0.3} solid={P1[1]} dashed={P1[2]} dx={o1.dx} dy={o1.dy} />
        <Pg o={o1} pts={[E, M, N]} fill={VIO} fo={0.5} s={L(1, 0.2)} e={L(2, 0)} />
        {['E', 'M', 'N', 'B'].map((n) => <Vl key={n} o={o1} n={n} />)}
        {['D', 'N', 'B'].map((n) => <Vl key={n + 'b'} o={VC} n={n} s={L(0, 0.5)} d={n === 'N' ? [-40, 6] : n === 'B' ? [20, 44] : undefined} />)}
        <Ln o={o1} a={F} b={B} c={AMB} w={7} dash="12 9" s={L(2, 0.1)} gd={18} />
        <Tx o={o1} p={[6, 0, 3]} dx={46} c={AMB} s={L(2, 0.2)}>6</Tx>
        {/* AB = 6, square to the left face */}
        <Ln o={VC} a={A} b={B} c={AMB} w={9} s={L(5, 0.2)} gd={12} />
        <Tx o={VC} p={[3, 0, 0]} dy={4} c={AMB} s={L(5, 0.35)}>6</Tx>
        <RightAngle o={VC} v={A} a={B} b={D} s={L(5, 0.4)} />
        {/* left face seen flat */}
        <polygon points={[A, D, H, E].map((p) => pj(O3, p).join(',')).join(' ')} fill="#fff" fillOpacity={0.6 * ease(f, L(3, 0), 10)} stroke={GRY} strokeWidth={4} strokeOpacity={ease(f, L(3, 0), 10)} />
        <Pg o={O3} pts={[E, N, D]} fill={BLU} fo={0.45} s={L(3, 0.25)} />
        <Ln o={O3} a={N} b={H} c={AMB} w={7} dash="12 9" s={L(4, 0.2)} gd={14} />
        <Ln o={O3} a={H} b={D} c={AMB} w={8} s={L(4, 0.45)} gd={14} />
        <RightAngle o={O3} v={H} a={N} b={D} s={L(4, 0.7)} />
        {['A', 'D', 'E', 'H', 'N'].map((n) => <Vl key={n + 'f'} o={O3} n={n} d={n === 'N' ? [0, 44] : n === 'D' ? [38, 6] : n === 'H' ? [34, -6] : undefined} s={L(3, 0.2)} />)}
        <Tx o={O3} p={[0, 1.5, 6]} dy={-40} c={BLU} s={L(4, 0.1)}>3</Tx>
        <Tx o={O3} p={[0, 6, 3]} dx={46} c={AMB} s={L(4, 0.55)}>6</Tx>
      </Svg>
      <Label x={1320} y={300} start={L(3, 0.2)} size={44} color={C.muted}>left face, seen flat</Label>
      <Eq x={RX} y={50} tex={T`\text{area}=\dfrac92`} start={L(1, 0.5)} />
      <Eq x={RX} y={200} tex={T`\dfrac13\cdot\dfrac92\cdot 6=9`} start={L(2, 0.5)} />
      <Eq x={RX} y={500} tex={T`\dfrac12\cdot 3\cdot 6=9`} start={L(4, 0.6)} />
      <Eq x={RX} y={700} tex={T`\dfrac13\cdot 9\cdot 6=18`} start={L(5, 0.6)} />
    </>
  );
};
const Sol2Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => R2(scene, i, t);
  const sl = 1 - ease(f, L(0, 0.05), 26);
  const o1: O = { ...VC, dx: SH1[0] * sl, dy: SH1[1] * sl };
  return (
    <>
      <Svg>
        <Part o={VC} pts={P2[0]} col={BLU} fo={0.3} solid={P2[1]} dashed={P2[2]} />
        <Part o={VC} pts={P1[0]} col={VIO} fo={0.3} solid={P1[1]} dashed={P1[2]} dx={o1.dx} dy={o1.dy} />
        <Part o={VC} pts={[A, B, D, E]} col={GRN} fo={0.4} solid={[[A, B], [A, E], [E, B]]} dashed={[[A, D], [B, D], [E, D]]} />
        {EDGES_V.map(([a, b], i) => <Ln key={i} o={VC} a={a} b={b} w={4} op={0.5} />)}
        {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'M', 'N'].map((n) => <Vl key={n} o={VC} n={n} />)}
      </Svg>
      <EqSplit x={RX} y={90} parts={[[T`36`, L(0, 0.1)], [T`+\,9`, L(0, 0.35)], [T`+\,18`, L(0, 0.55)], [T`=\,63`, L(0, 0.85)]]} lastColor={GRN} />
      <Chip x={1620} y={90} start={L(0, 0.9)} color={OK} size={56}>C</Chip>
      <Box x={RX} y={330} w={900} start={L(1, 0.35)} color={GRN} size={50}><b>Stretch:</b> sides meet at one point</Box>
      <Box x={RX} y={500} w={900} start={L(1, 0.6)} color={VIO} size={50}><b>Slice:</b> always inside the solid</Box>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ y: number; start: number; letter: string; h?: number; children: React.ReactNode }> = ({ y, start, letter, h = 190, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={RX} y={y} w={940} h={h} start={start} color={RED} />
      <Label x={RX + 30} y={y + 24} start={start} size={64} color={RED} weight={900}>{letter}</Label>
      {f >= start && children}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => R2(scene, i, t);
  const view = ease(f, L(3, 0), 22);
  const o = lerpO(VT, VC, view);
  return (
    <>
      <Svg>
        {view < 1 ? (
          <>
            {EDGES_V.map(([a, b], i) => <Ln key={i} o={o} a={a} b={b} c={GRY} w={3} op={0.6 * (1 - view)} />)}
            <Fig o={o} piece={0.3 * (1 - view)} frame={0} edges={false} />
            <Pyr o={o} fo={0.1} outline={1 - view} tip={1 - view} red={f < L(1, 0)} s={0} e={L(3, 0.3)} />
            {['A', 'B', 'D', 'E'].map((n) => <Vl key={n} o={o} n={n} s={0} e={L(3, 0)} />)}
          </>
        ) : null}
        {f >= L(3, 0) && (
          <>
            <Pg o={VC} pts={[A, B, Cc, D]} fill={AMB} fo={0.4} s={L(3, 0.1)} />
            <Fig o={VC} piece={0} frame={1} cutS={INF} />
            <Part o={VC} pts={[A, B, D, E]} col={GRN} fo={0.5} solid={[[A, B], [A, E], [E, B]]} dashed={[[A, D], [B, D], [E, D]]} />
            {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((n) => <Vl key={n} o={VC} n={n} />)}
          </>
        )}
      </Svg>
      <Chip x={560} y={24} start={0} color={OK} size={50}>C · 63</Chip>
      <Chip x={RX - 410} y={110} start={L(1, 0.2)} end={L(2, 0)} color={VIO} soft size={52}>− 9</Chip>
      <Chip x={RX - 410} y={200} start={L(1, 0.6)} end={L(2, 0)} color={RED} soft size={52}>− 9 again</Chip>
      <Chip x={RX - 410} y={110} start={L(2, 0.3)} end={L(3, 0)} color={VIO} soft size={52}>+ 9</Chip>
      <Chip x={940} y={760} start={L(3, 0.5)} color={RED} soft size={46}>missing: 9 and 18</Chip>
      <TCard y={105} start={L(0, 0)} letter="D" h={130}><Eq x={RX + 130} y={135} tex={T`72`} start={L(0, 0.55)} /><Label x={RX + 330} y={141} start={L(0, 0.55)} size={46} color={RED}>whole tall pyramid</Label></TCard>
      <TCard y={250} start={L(1, 0)} letter="B" h={130}><Eq x={RX + 130} y={280} tex={T`72-9-9=54`} start={L(1, 0.35)} /><Strike x={1322} y={322} w={64} start={L(1, 0.7)} /></TCard>
      <TCard y={395} start={L(2, 0)} letter="E" h={130}><Eq x={RX + 130} y={425} tex={T`72+9=81`} start={L(2, 0.35)} /><Strike x={1160} y={467} w={46} start={L(2, 0.7)} /></TCard>
      <TCard y={540} start={L(3, 0)} letter="A" h={190}>
        <Eq x={RX + 130} y={570} tex={T`6\cdot 6=36`} start={L(3, 0.2)} />
        <Label x={RX + 130} y={665} start={L(3, 0.4)} size={46} color={RED}>area of one face, not a volume</Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const K2 = 2;
const M2 = P3M(K2), N2 = P3N(K2), P2p = P3P(K2);
const VarQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => R2(scene, i, t);
  return (
    <>
      <Svg>
        <Fig o={VC} k={K2} frame={1} piece={0.4 * ease(f, L(1, 0.5), 14)} cutS={L(1, 0.1)} cutD={10} />
        {['A', 'B', 'C', 'D', 'F', 'G', 'H'].map((n) => <Vl key={n} o={VC} n={n} />)}
        <Vl o={VC} n="E" d={[-52, 14]} />
        <Dt o={VC} p={M2} r={11} s={L(0, 0.55)} /><Dt o={VC} p={N2} r={11} s={L(0, 0.6)} />
        <Tx o={VC} p={M2} dx={30} dy={-34} s={L(0, 0.55)}>M</Tx><Tx o={VC} p={N2} dx={-6} dy={-46} s={L(0, 0.6)}>N</Tx>
        <Tx o={VC} p={[1, 0, 6]} dy={46} c={VIO} s={L(0, 0.7)}>2</Tx>
        <Tx o={VC} p={[0, 1, 6]} dx={-42} dy={6} c={VIO} s={L(0, 0.75)}>2</Tx>
        <Tx o={VC} p={[3, 0, 0]} dy={4} c={AMB} s={L(0, 0.4)}>6</Tx>
      </Svg>
      <Box x={RX} y={100} w={940} start={0} color={VIO} size={54}>Edge 6, EM = EN = 2. Cut through B, D, N, M. Volume of A's piece?</Box>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig o={VC} k={K2} piece={0.4} />
      {['A', 'B', 'C', 'D', 'F', 'G', 'H'].map((n) => <Vl key={n} o={VC} n={n} />)}
      <Vl o={VC} n="E" d={[-52, 14]} />
      <Tx o={VC} p={M2} dx={30} dy={-34}>M</Tx><Tx o={VC} p={N2} dx={-6} dy={-46}>N</Tx>
      <Tx o={VC} p={[1, 0, 6]} dy={46} c={VIO}>2</Tx><Tx o={VC} p={[0, 1, 6]} dx={-42} dy={6} c={VIO}>2</Tx>
    </Svg>
    <Box x={RX} y={90} w={940} start={0} color={VIO} size={54}>Edge 6, EM = EN = 2. Cut through B, D, N, M. Volume of A's piece?</Box>
    <Countdown scene={scene} seconds={5} x={1410} y={620} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => R2(scene, i, t);
  const o = lerpO(VC, VT, ease(f, 0, 25));
  const fp = (p: P3) => pj(OFL, p);
  const [bx, by] = fp(B), [fx, fy] = fp(F), [mx, my] = fp(M2), [px, py] = fp(P2p);
  const [ax, ay] = pj(VT, A), [qx, qy] = pj(VT, P2p);
  const end = L(6, 0.93);
  const pe = L(3, 0);
  const M9: P3 = [2, 0, 9];
  return (
    <>
      <Svg>
        <Fig o={o} k={K2} piece={0.38} frame={0.28} />
        <Ln o={o} a={M2} b={P2p} c={AMB} w={7} dash="14 10" s={L(1, 0.4)} gd={18} />
        <Ln o={o} a={N2} b={P2p} c={AMB} w={7} dash="14 10" s={L(2, 0.1)} gd={18} />
        <Ln o={o} a={E} b={P2p} c={INK} w={5} dash="14 10" s={L(2, 0.1)} gd={14} />
        <Pyr o={VT} k={K2} fo={0.12} outline={0.9} tip={ease(f, L(4, 0), 14)} s={pe} />
        {['A', 'B', 'D', 'E'].map((n) => <Vl key={n} o={o} n={n} />)}
        <Tx o={o} p={M2} dx={30} dy={-34}>M</Tx><Tx o={o} p={N2} dx={-44} dy={-16}>N</Tx>
        <Dt o={o} p={P2p} r={12} c={VIO} s={L(2, 0.3)} /><Tx o={o} p={P2p} dx={44} c={VIO} s={L(2, 0.3)}>P</Tx>
        <Dim x1={ax - 70} y1={ay} x2={qx - 70} y2={qy} label="9" lx={-40} s={L(2, 0.5)} />
        {/* flat front face */}
        {f < pe && (
          <>
            <polygon points={[A, B, F, E].map((p) => fp(p).join(',')).join(' ')} fill="#fff" fillOpacity={0.6 * ease(f, 0, 10)} stroke={GRY} strokeWidth={4} strokeOpacity={ease(f, 0, 10)} />
            <Ln o={OFL} a={B} b={M2} c={AMB} w={8} s={L(0, 0.15)} gd={20} />
            <Ln o={OFL} a={B} b={F} c={INK} w={5} dash="10 8" s={L(0, 0.35)} gd={12} />
            <Ln o={OFL} a={F} b={M2} c={INK} w={5} dash="10 8" s={L(0, 0.55)} gd={12} />
            <Ln o={OFL} a={M2} b={P2p} c={AMB} w={8} dash="14 10" s={L(1, 0.2)} gd={18} />
            <Ln o={OFL} a={M2} b={M9} c={INK} w={5} dash="10 8" s={L(1, 0.35)} gd={10} />
            <Ln o={OFL} a={M9} b={P2p} c={INK} w={5} dash="10 8" s={L(1, 0.55)} gd={10} />
            <Ln o={OFL} a={E} b={P2p} c={VIO} w={8} dash="14 10" s={L(2, 0.2)} gd={12} />
            <Dt o={OFL} p={P2p} r={12} c={VIO} s={L(2, 0.3)} />
            {['A', 'B', 'E', 'F'].map((n) => <Vl key={n + 'f'} o={OFL} n={n} />)}
            <Vl o={OFL} n="M" p={M2} d={[0, 44]} /><Vl o={OFL} n="P" p={P2p} c={VIO} d={[-34, -4]} s={L(2, 0.3)} />
          </>
        )}
      </Svg>
      <Label x={bx + 30} y={(by + fy) / 2 - 30} start={L(0, 0.4)} end={L(1, 0.15)} size={48}>up 6</Label>
      <Label x={(fx + mx) / 2} y={fy - 70} start={L(0, 0.6)} end={L(1, 0.15)} size={48} center>left 4</Label>
      <Label x={mx + 26} y={(my + py) / 2 - 24} start={L(1, 0.4)} end={pe} size={48}>up 3</Label>
      <Label x={(mx + px) / 2} y={py - 62} start={L(1, 0.65)} end={pe} size={48} center color={VIO}>left 2</Label>
      <Eq x={RX} y={70} tex={T`6+3=9`} start={L(2, 0.6)} />
      <EqSplit x={RX} y={170} parts={[[T`\dfrac13\cdot 18\cdot 9=`, L(3, 0.25)], [T`54`, L(3, 0.85)]]} />
      <Eq x={RX} y={320} tex={T`\dfrac12\cdot 2\cdot 2=2,\quad h=3`} start={L(4, 0.35)} />
      <Eq x={RX} y={470} tex={T`\dfrac13\cdot 2\cdot 3=2`} start={L(5, 0.35)} />
      <EqSplit x={RX} y={620} parts={[[T`54-2=`, L(6, 0.15)], [T`52`, L(6, 0.8)]]} lastColor={GRN} />
      <Badge2 x={1700} y={520} value="52" start={end} />
      <Chime start={end} />
      <Confetti x={1700} y={520} start={end} seed={9} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => R2(scene, i, t);
  return (
    <>
      <Svg>
        <Fig o={VT} piece={0.38} frame={0.28} />
        <Ln o={VT} a={M} b={Pp} c={AMB} w={7} dash="14 10" s={L(0, 0.3)} gd={20} />
        <Ln o={VT} a={N} b={Pp} c={AMB} w={7} dash="14 10" s={L(0, 0.4)} gd={20} />
        <Ln o={VT} a={E} b={Pp} c={INK} w={5} dash="14 10" s={L(0, 0.5)} gd={14} />
        <Dt o={VT} p={Pp} r={13} c={VIO} s={L(0, 0.7)} />
        {['A', 'B', 'D', 'E', 'M', 'N'].map((n) => <Vl key={n} o={VT} n={n} />)}
        <Vl o={VT} n="P" c={VIO} s={L(0, 0.7)} />
        <Icon pts="1000,700 1240,700 1120,440" col={GRN} s={L(1, 0.1)} />
        <Icon pts="1380,700 1500,700 1440,570" col={VIO} s={L(1, 0.5)} />
        <Icon pts="1600,700 1840,700 1780,570 1660,570" col={GRN} s={L(1, 0.85)} />
      </Svg>
      <Label x={RX} y={150} start={L(0, 0.35)} size={56} color={AMB}>stretch the sides to one point</Label>
      <Label x={1120} y={730} start={L(1, 0.1)} size={46} center>tall pyramid</Label>
      <Label x={1275} y={590} start={L(1, 0.5)} size={110} color={RED} weight={900}>−</Label>
      <Label x={1440} y={730} start={L(1, 0.5)} size={46} center>tip</Label>
      <Label x={1530} y={590} start={L(1, 0.85)} size={110} weight={900}>=</Label>
      <Label x={1720} y={730} start={L(1, 0.85)} size={46} center>A's piece</Label>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};
const Icon: React.FC<{ pts: string; col: string; s: number }> = ({ pts, col, s }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  return <polygon points={pts} fill={col} fillOpacity={0.3 * ease(f, s, 10)} stroke={col} strokeWidth={6} strokeLinejoin="round" strokeOpacity={ease(f, s, 10)} />;
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-stretch': Stretch,
  'sol1-big': Big,
  'sol1-tip': Tip,
  'sol1-answer': Answer1,
  'sol2-corner': Sol2Corner,
  'sol2-rest': Sol2Rest,
  'sol2-sum': Sol2Sum,
  traps: Traps,
  variant: VarQ,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cube, A's piece green, the other piece grey and slid back, the amber cut. No answer, no choices.
const OTH: O = { u: 66, x0: 40, y0: 565 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="m" style={{ whiteSpace: 'nowrap' }}>More Than</span>, <span key="q" style={{ color: GRN, display: 'inline-flex', alignItems: 'center', gap: 8 }}><Tex tex={T`\dfrac14`} size={120} />?</span>]}>
    <svg width={640} height={640} viewBox="0 0 640 640" style={{ overflow: 'visible' }}>
      <Fig o={OTH} piece={0.5} other={1} slide={[24, -20]} />
      <Tx o={OTH} p={A} dx={-14} dy={44} c={GRN} size={84}>A</Tx>
    </svg>
  </ThumbFrame>
);
export type { Scene };
