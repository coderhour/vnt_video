import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-cube-cut-three-points';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = '#4a5163';
const BG = C.bg;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- 3D → screen ----------
type P3 = [number, number, number];
type O = { ox: number; oy: number; k: number; s?: number; flat?: boolean };
const pj = (o: O, p: P3): [number, number] => {
  const s = o.s ?? 1;
  const [x, y, z] = p;
  if (o.flat) return [o.ox + o.k * s * x, o.oy - o.k * s * z];
  return [o.ox + o.k * s * (55 * x + 30 * y), o.oy - o.k * s * (55 * z + 22 * y)];
};
const A: P3 = [0, 0, 0], B: P3 = [6, 0, 0], Cc: P3 = [6, 6, 0], D: P3 = [0, 6, 0];
const E: P3 = [0, 0, 6], F: P3 = [6, 0, 6], G: P3 = [6, 6, 6], H: P3 = [0, 6, 6];
const M: P3 = [3, 0, 0], N: P3 = [6, 3, 0], Pp: P3 = [6, 6, 2], Qq: P3 = [0, 0, 2];
const X: P3 = [9, 6, 0], Y: P3 = [0, -3, 0], R: P3 = [0, 6, 2], B2: P3 = [6, 0, 2], Tt: P3 = [6, 0, -2];
const SECTION = [M, N, Pp, H, Qq];
const SOLID = [A, M, N, Cc, D, Pp, H, Qq];
const TETRA = [D, X, Y, H];
const CORN_C = [Cc, N, X, Pp];
const CORN_A = [A, M, Y, Qq];
const EDGES_V: [P3, P3][] = [[A, B], [B, Cc], [Cc, G], [G, F], [F, B], [F, E], [E, A], [G, H], [H, E]];
const EDGES_H: [P3, P3][] = [[A, D], [D, Cc], [D, H]];
const PT: Record<string, P3> = { A, B, C: Cc, D, E, F, G, H, M, N, P: Pp, Q: Qq, X, Y, R };
const OFF: Record<string, [number, number]> = {
  A: [-34, 40], B: [34, 40], C: [42, 14], D: [-32, -24], E: [-36, -6], F: [36, 22], G: [42, -8], H: [-6, -38],
  M: [0, 46], N: [38, 28], P: [44, 0], Q: [-38, -4], X: [6, 46], Y: [-40, 14], R: [-40, 0],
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
/** A vertex letter, offset so it clears the corner. */
const Vl: React.FC<{ o: O; n: string; c?: string; size?: number } & Win> = ({ o, n, c = INK, size = 48, s = 0, e = INF }) => (
  <Tx o={o} p={PT[n]} dx={OFF[n][0]} dy={OFF[n][1]} c={c} size={size} s={s} e={e}>{n}</Tx>
);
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
/** The cube's twelve edges (hidden ones dashed). */
const Cube: React.FC<{ o: O; op?: number; w?: number; c?: string; hid?: boolean } & Win> = ({ o, op = 1, w = 4, c = INK, hid = true, s = 0, e = INF }) => (
  <>
    {EDGES_V.map(([a, b], i) => <Ln key={`v${i}`} o={o} a={a} b={b} c={c} w={w} op={op} s={s} e={e} />)}
    {hid && EDGES_H.map(([a, b], i) => <Ln key={`h${i}`} o={o} a={a} b={b} c={c} w={w * 0.8} op={op * 0.8} dash="14 11" s={s} e={e} />)}
  </>
);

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
// ---------- question card + choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i>{children}</i>;
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A cube <I>ABCDEFGH</I> has {mk(g(0), 'edge length 6')}, with <I>ABCD</I> the bottom face, <I>EFGH</I> the top face, and <I>E</I>, <I>F</I>, <I>G</I>, <I>H</I> directly above <I>A</I>, <I>B</I>, <I>C</I>, <I>D</I>. Point <I>M</I> is the {mk(g(1), <>midpoint of edge <I>AB</I></>)}, <I>N</I> is the {mk(g(2), <>midpoint of edge <I>BC</I></>)}, and <I>P</I> is the point on edge <I>CG</I> with {mk(g(3), <I>CP</I>)}{mk(g(3), ' = 2')}. The plane through <I>M</I>, <I>N</I> and <I>P</I> cuts the cube into two solids. What is the volume of the {mk(g(4), 'smaller solid')}?
    </div>
  );
};
const CHOICES = ['69', '72', '75', '78', '81'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// the small question-figure used on pause cards
const Mini: React.FC<{ o: O }> = ({ o }) => (
  <>
    <Svg>
      <Pg o={o} pts={SECTION} fill={VIO} fo={0.3} stroke={VIO} w={3} />
      <Cube o={o} w={3} />
      <Dt o={o} p={M} r={7} /><Dt o={o} p={N} r={7} /><Dt o={o} p={Pp} r={7} />
    </Svg>
  </>
);

// ---------- intro ----------
const OI: O = { ox: 520, oy: 760, k: 1.25 };
const Intro: SceneComponent = ({ scene }) => {
  const three = wf(scene, 0, 'three');
  const corner = wf(scene, 0, 'corner');
  return (
    <>
      <Svg>
        <Pg o={OI} pts={SECTION} fill={VIO} fo={0.35} stroke={VIO} w={5} />
        <Cube o={OI} />
        <Dt o={OI} p={M} r={12} /><Dt o={OI} p={N} r={12} /><Dt o={OI} p={Pp} r={12} />
        <Ring o={OI} p={M} r={26} s={three} e={three + 40} /><Ring o={OI} p={N} r={26} s={three + 4} e={three + 44} /><Ring o={OI} p={Pp} r={26} s={three + 8} e={three + 48} />
        <Tx o={OI} p={M} dy={52}>M</Tx><Tx o={OI} p={N} dx={44} dy={30}>N</Tx><Tx o={OI} p={Pp} dx={50}>P</Tx>
        <Dt o={OI} p={H} r={13} c={AMB} s={corner - 6} />
        <Ring o={OI} p={H} r={34} s={corner - 6} />
        <Tx o={OI} p={H} dx={-58} dy={-4} c={AMB} s={corner - 6}>H</Tx>
      </Svg>
      <Chip x={1300} y={300} start={three} color={VIO} soft size={54}>3 points, 1 flat cut</Chip>
      <Chip x={1300} y={440} start={corner} color={AMB} size={54}>Hits corner H!</Chip>
    </>
  );
};

// ---------- question ----------
const OQ: O = { ox: 80, oy: 650, k: 0.8 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, 0, 24);
  const o: O = { ox: OI.ox + (OQ.ox - OI.ox) * t, oy: OI.oy + (OQ.oy - OI.oy) * t, k: OI.k + (OQ.k - OI.k) * t };
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const pulses = [w(5, 'sixty-nine'), w(5, 'seventy-two'), w(5, 'seventy-five'), w(5, 'seventy-eight'), w(5, 'eighty-one')];
  const secOn = w(4, 'plane');
  const faceB = w(1, 'bottom'), faceT = w(1, 'sit');
  return (
    <>
      <QCard x={580} y={108} w={1300} m={[w(0, 'edge'), w(2, 'midpoint'), w(2, 'midpoint', 1), w(3, 'c p'), w(4, 'smaller')]} />
      <ChoiceRow x={580} y={770} pulses={pulses} start={4} />
      <Svg>
        <Pg o={o} pts={SECTION} fill={VIO} fo={0.35} stroke={VIO} w={5} s={0} e={30} />
        <Pg o={o} pts={SECTION} fill={VIO} fo={0.35} stroke={VIO} w={5} s={secOn} />
        <Pg o={o} pts={[A, B, Cc, D]} fill={GRN} fo={0.22} s={faceB} e={faceB + 60} />
        <Pg o={o} pts={[E, F, G, H]} fill={GRN} fo={0.22} s={faceT} e={faceT + 60} />
        <Cube o={o} />
        {/* L1: edge length 6 */}
        <Tx o={o} p={[0, 0, 3]} dx={-34} s={w(0, 'six')}>6</Tx>
        {/* L2: letters */}
        {(['A', 'B', 'C', 'D'] as const).map((n) => <Vl key={n} o={o} n={n} s={w(1, n.toLowerCase(), 0)} />)}
        {(['E', 'F', 'G', 'H'] as const).map((n) => <Vl key={n} o={o} n={n} s={w(1, n.toLowerCase(), 0)} />)}
        {/* L3: M N, ticks */}
        <Dt o={o} p={M} r={9} s={w(2, 'm')} />
        <Tx o={o} p={M} dy={46} s={w(2, 'm')}>M</Tx>
        <Tk o={o} a={A} b={M} s={w(2, 'midpoint')} /><Tk o={o} a={M} b={B} s={w(2, 'midpoint')} />
        <Dt o={o} p={N} r={9} s={w(2, 'n')} />
        <Tx o={o} p={N} dx={38} dy={28} s={w(2, 'n')}>N</Tx>
        <Tk o={o} a={B} b={N} s={w(2, 'midpoint', 1)} /><Tk o={o} a={N} b={Cc} s={w(2, 'midpoint', 1)} />
        {/* L4: P */}
        <Dt o={o} p={Pp} r={9} s={w(3, 'p')} />
        <Tx o={o} p={Pp} dx={44} s={w(3, 'p')}>P</Tx>
        <Ln o={o} a={Cc} b={Pp} c={AMB} w={7} s={w(3, 'c')} />
        <Tx o={o} p={[6, 6, 1]} dx={-34} dy={4} c={AMB} s={w(3, 'two')}>2</Tx>
      </Svg>
    </>
  );
};

// ---------- asked ----------
const OA: O = { ox: 330, oy: 760, k: 1.25 };
const Asked: SceneComponent = ({ scene }) => {
  const w = (p: string, n = 0) => wf(scene, 0, p, n);
  const g = w('solid');
  return (
    <>
      <Svg>
        <Hull o={OA} pts={SOLID} fill={GRN} fo={0.32} s={g} />
        <Pg o={OA} pts={SECTION} fill={VIO} fo={0} stroke={VIO} w={5} />
        <Cube o={OA} />
        <Dt o={OA} p={M} r={11} /><Dt o={OA} p={N} r={11} /><Dt o={OA} p={Pp} r={11} />
        <Tx o={OA} p={M} dy={48}>M</Tx><Tx o={OA} p={N} dx={42} dy={30}>N</Tx><Tx o={OA} p={Pp} dx={48}>P</Tx>
        {(['A', 'C', 'D'] as const).map((n) => (
          <g key={n}>
            <Ring o={OA} p={PT[n]} r={28} s={w(n.toLowerCase())} e={w(n.toLowerCase()) + 80} c={OK} />
            <Vl o={OA} n={n} c={OK} s={w(n.toLowerCase())} />
          </g>
        ))}
      </Svg>
      <Chip x={1180} y={250} start={w('whole')} color={VIO} soft size={60}>6 × 6 × 6 = 216</Chip>
      <Chip x={1180} y={420} start={w('smaller')} color={GRN} size={60}>smaller piece = ?</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={108} w={1300} />
    <ChoiceRow x={60} y={770} />
    <Mini o={{ ox: 1420, oy: 325, k: 0.45 }} />
    <Countdown scene={scene} seconds={5} x={1650} y={615} tick={TICK} />
  </>
);

// ---------- solution 1: floor ----------
const O1: O = { ox: 300, oy: 700, k: 1.2 };
const Floor: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L2 = at(scene, 1);
  const a = w(0, 'extend');
  const deg = w(0, 'forty-five');
  const arcP = (r: number) => {
    const [mx, my] = pj(O1, M);
    const [bx, by] = pj(O1, B);
    const [nx, ny] = pj(O1, N);
    const ub = [bx - mx, by - my], un = [nx - mx, ny - my];
    const lb = Math.hypot(ub[0], ub[1]), ln = Math.hypot(un[0], un[1]);
    return `M ${mx + (ub[0] / lb) * r} ${my + (ub[1] / lb) * r} A ${r} ${r} 0 0 0 ${mx + (un[0] / ln) * r} ${my + (un[1] / ln) * r}`;
  };
  return (
    <>
      <Svg>
        <Pg o={O1} pts={[A, B, Cc, D]} fill={C.violet} fo={0.07} />
        <Cube o={O1} op={0.4} w={3} />
        <Ln o={O1} a={[0, -3, 0]} b={[9, 6, 0]} c={VIO} w={6} dash="18 12" gd={60} s={a} />
        <Dt o={O1} p={M} r={11} /><Dt o={O1} p={N} r={11} />
        <Ln o={O1} a={M} b={N} c={VIO} w={8} />
        <Tk o={O1} a={M} b={B} s={w(0, 'since')} /><Tk o={O1} a={B} b={N} s={w(0, 'matches')} />
        <path d={arcP(90)} fill="none" stroke={AMB} strokeWidth={7} opacity={ease(useCurrentFrame(), deg, 10)} />
        {(['B', 'D', 'M', 'N'] as const).map((n) => <Vl key={n} o={O1} n={n} />)}
        <Tx o={O1} p={Cc} dx={-14} dy={-44}>C</Tx>
        <Tx o={O1} p={A} dx={-30} dy={-30}>A</Tx>
        {/* L2 */}
        <Ln o={O1} a={Cc} b={X} c={INK} w={5} dash="14 10" gd={25} s={w(1, 'd')} />
        <Ln o={O1} a={A} b={Y} c={INK} w={5} dash="14 10" gd={25} s={w(1, 'd', 1)} />
        <Dt o={O1} p={X} r={12} c={RED} s={w(1, 'x')} /><Vl o={O1} n="X" c={RED} s={w(1, 'x')} />
        <Dt o={O1} p={Y} r={12} c={RED} s={w(1, 'y')} /><Vl o={O1} n="Y" c={RED} s={w(1, 'y')} />
        <Tx o={O1} p={[7.5, 6, 0]} dy={-44} c={AMB} s={w(1, 'three')}>3</Tx>
        <Tx o={O1} p={[0, -1.5, 0]} dx={8} dy={58} c={AMB} s={w(1, 'three', 1)}>3</Tx>
      </Svg>
      <Label x={1250} y={180} start={a} end={L2} size={56} color={VIO}>line M N, stretched</Label>
      <Chip x={1250} y={290} start={w(0, 'since')} end={L2} color={VIO} soft size={56}>MB = BN</Chip>
      <Chip x={1250} y={400} start={deg} end={L2} color={AMB} soft size={56}>45° line</Chip>
      <EqSplit x={1250} y={250} parts={[[T`DX =`, w(2, 'makes')], [T`9`, w(2, 'nine')]]} size={72} />
      <EqSplit x={1250} y={370} parts={[[T`DY =`, w(2, 'makes')], [T`9`, w(2, 'nine')]]} size={72} />
    </>
  );
};

// ---------- solution 1: back face ----------
const OB: O = { ox: 90, oy: 780, k: 0.85 };
const OF: O = { ox: 1060, oy: 760, k: 58, flat: true }; // flat back face: x right, z up (y ignored)
const Back: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const fx = (x: number, z: number): P3 => [x, 0, z];
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  return (
    <>
      <Svg>
        {/* oblique: the back face and the cut line */}
        <Cube o={OB} op={0.45} w={3} />
        <Pg o={OB} pts={[Cc, D, H, G]} fill={VIO} fo={0.16} s={w(0, 'face')} />
        <Ln o={OB} a={Cc} b={X} c={INK} w={4} dash="12 9" />
        <Dt o={OB} p={X} r={10} c={RED} /><Vl o={OB} n="X" c={RED} />
        <Ln o={OB} a={X} b={Pp} c={VIO} w={7} gd={25} s={w(0, 'x')} />
        <Ln o={OB} a={Pp} b={H} c={VIO} w={7} gd={30} s={L3 + 20} />
        <Dt o={OB} p={Pp} r={10} /><Vl o={OB} n="P" c={VIO} />
        <Vl o={OB} n="C" /><Vl o={OB} n="D" /><Vl o={OB} n="G" />
        <Dt o={OB} p={H} r={10} c={OK} s={w(3, 'h')} /><Vl o={OB} n="H" c={OK} s={w(3, 'h')} />
        {/* flat view of the back face */}
        <Pg o={OF} pts={[fx(0, 0), fx(6, 0), fx(6, 6), fx(0, 6)]} fill={VIO} fo={0.1} stroke={INK} w={4} />
        <Ln o={OF} a={fx(6, 0)} b={fx(9, 0)} c={INK} w={4} dash="12 9" />
        <Tx o={OF} p={fx(0, 0)} dx={-4} dy={42}>D</Tx><Tx o={OF} p={fx(6, 0)} dx={0} dy={42}>C</Tx>
        <Tx o={OF} p={fx(6, 6)} dx={40} dy={-4}>G</Tx><Tx o={OF} p={fx(0, 6)} dx={-6} dy={-38}>H</Tx>
        <Dt o={OF} p={fx(9, 0)} r={11} c={RED} s={w(0, 'x')} /><Tx o={OF} p={fx(9, 0)} dy={42} c={RED} s={w(0, 'x')}>X</Tx>
        <Dt o={OF} p={fx(6, 2)} r={11} s={w(0, 'p')} /><Tx o={OF} p={fx(6, 2)} dx={42} dy={-4} c={VIO} s={w(0, 'p')}>P</Tx>
        <Ln o={OF} a={fx(9, 0)} b={fx(6, 2)} c={VIO} w={8} gd={30} s={w(0, 'x')} />
        {/* L2: 3 across, up 2 */}
        <Ln o={OF} a={fx(6, 0)} b={fx(6, 2)} c={AMB} w={8} s={w(1, 'and')} />
        <Ln o={OF} a={fx(9, 0)} b={fx(6, 0)} c={AMB} w={8} s={w(1, 'x')} />
        <RightAngle o={OF} v={fx(6, 0)} a={fx(9, 0)} b={fx(6, 2)} s={w(1, 'and')} />
        <Tx o={OF} p={fx(7.5, 0)} dy={-38} c={AMB} s={w(1, 'three')}>3</Tx>
        <Tx o={OF} p={fx(6, 1)} dx={-34} c={AMB} s={w(1, 'two')}>2</Tx>
        {/* L3: six more across, up four */}
        <Ln o={OF} a={fx(6, 2)} b={fx(0, 6)} c={VIO} w={8} gd={40} s={L3 + 6} />
        <Ln o={OF} a={fx(6, 2)} b={fx(0, 2)} c={AMB} w={8} s={w(2, 'six')} />
        <Ln o={OF} a={fx(0, 2)} b={fx(0, 6)} c={AMB} w={8} s={w(2, 'it')} />
        <Dt o={OF} p={fx(0, 2)} r={9} c={AMB} s={w(2, 'six')} />
        <Tx o={OF} p={fx(3, 2)} dy={-38} c={AMB} s={w(2, 'six')}>6</Tx>
        <Tx o={OF} p={fx(0, 4)} dx={-34} c={AMB} s={w(2, 'four')}>4</Tx>
        {/* L4: lands on H */}
        <Ring o={OF} p={fx(0, 6)} c={OK} r={30} s={w(3, 'lands')} />
        <Dt o={OF} p={fx(0, 6)} r={11} c={OK} s={w(3, 'lands')} />
      </Svg>
      <Label x={1010} y={150} start={0} size={48} color={C.muted}>back face C D H G, flat</Label>
      <EqSplit x={100} y={150} parts={[[T`2 + 4 =`, L4 + 4], [T`6`, w(3, 'six')]]} size={72} lastColor={OK} />
      <Chip x={450} y={150} start={w(3, 'right')} color={OK} size={54}>✓ lands on H</Chip>
      <Label x={90} y={150} start={w(1, 'from')} end={L3} size={48} color={AMB}>X to C: 3 across, up 2</Label>
      <Label x={90} y={150} start={L3 + 2} end={L4} size={48} color={AMB}>6 more across, up 4</Label>
    </>
  );
};

// ---------- solution 1: volume ----------
const OV: O = { ox: 260, oy: 650, k: 1.0 };
const RX = 1010;
const Vol: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0, off = 0) => wf(scene, i, p, n, off);
  const L3 = at(scene, 3), L4 = at(scene, 4), L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8);
  const end7 = lineEnd(scene, 7);
  const cc = w(8, 'choice');
  return (
    <>
      <Svg>
        <Cube o={OV} op={0.5} w={3} />
        {/* the big pyramid DXYH */}
        <Hull o={OV} pts={TETRA} fill={GRN} fo={0.12} s={w(0, 'pyramid')} e={L7} />
        <Hull o={OV} pts={TETRA} fill={GRN} fo={0.06} s={L7} />
        <Ln o={OV} a={X} b={Y} c={GRN} w={6} dash="14 10" />
        <Ln o={OV} a={D} b={X} c={GRN} w={6} dash="14 10" /><Ln o={OV} a={D} b={Y} c={GRN} w={6} dash="14 10" />
        <Ln o={OV} a={H} b={X} c={GRN} w={7} gd={20} s={w(0, 'x')} />
        <Ln o={OV} a={H} b={Y} c={GRN} w={7} gd={20} s={w(0, 'y')} />
        <Pg o={OV} pts={[D, X, Y]} fill={GRN} fo={0.3} s={w(1, 'base')} e={L7} />
        <Ln o={OV} a={D} b={H} c={GRN} w={8} s={w(1, 'height')} />
        {/* corners poking out */}
        <Hull o={OV} pts={CORN_C} fill={AMB} fo={0.5} stroke={AMB} w={4} s={w(3, 'at')} />
        <Hull o={OV} pts={CORN_A} fill={AMB} fo={0.5} stroke={AMB} w={4} s={w(5, 'past')} />
        {/* the solid we keep */}
        <Hull o={OV} pts={SOLID} fill={GRN} fo={0.34} s={L7} />
        <Pg o={OV} pts={SECTION} fill={VIO} fo={0.25} stroke={VIO} w={5} s={w(0, 'cut')} />
        {(['A', 'C', 'D', 'H', 'M', 'N', 'P'] as const).map((n) => <Vl key={n} o={OV} n={n} />)}
        <Dt o={OV} p={X} r={11} c={RED} /><Vl o={OV} n="X" c={RED} />
        <Dt o={OV} p={Y} r={11} c={RED} /><Vl o={OV} n="Y" c={RED} />
        <Dt o={OV} p={Qq} r={10} s={w(5, 'q')} /><Vl o={OV} n="Q" s={w(5, 'q')} />
        <Tx o={OV} p={[6, 4.5, 0]} dx={40} dy={34} c={AMB} s={w(3, 'three')}>3</Tx>
        <Tx o={OV} p={[7.5, 6, 0]} dy={-40} c={AMB} s={w(3, 'three')}>3</Tx>
        <Tx o={OV} p={[6, 6, 1]} dx={-30} dy={-14} c={AMB} s={w(3, 'two')}>2</Tx>
        <Tx o={OV} p={Cc} dx={90} dy={64} c={AMB} s={w(4, 'three', 2)}>= 3</Tx>
        <Tx o={OV} p={[0, 0, 1]} dx={-34} c={AMB} s={w(5, 'two')}>2</Tx>
        <Tx o={OV} p={A} dx={-150} dy={-25} c={AMB} s={w(5, 'three')}>= 3</Tx>
      </Svg>
      <Chip x={RX} y={130} start={w(0, 'd', 0)} color={GRN} soft size={52}>pyramid DXYH</Chip>
      <EqSplit x={RX} y={225} end={L3} parts={[[T`\text{base} = \dfrac{1}{2}`, w(1, 'half')], [T`\times 9`, w(1, 'nine')], [T`\times 9`, w(1, 'nine', 1)], [T`= \dfrac{81}{2}`, w(1, 'eighty-one')]]} />
      <EqSplit x={RX} y={360} end={L3} parts={[[T`\text{height } DH =`, w(1, 'height')], [T`6`, w(1, 'six')]]} />
      <EqSplit x={RX} y={485} end={L6} parts={[[T`V = \dfrac{1}{3}`, w(2, 'one')], [T`\times \dfrac{81}{2}`, w(2, 'base')], [T`\times 6`, w(2, 'height')], [T`= 81`, w(2, 'eighty-one')]]} />
      <EqSplit x={RX} y={225} end={L6} parts={[[T`CN = CX =`, w(3, 'c n')], [T`3`, w(3, 'three')]]} />
      <EqSplit x={RX} y={300} end={L6} parts={[[T`CP =`, w(3, 'c p')], [T`2`, w(3, 'two')]]} />
      <EqSplit x={RX} y={630} end={L6} size={56} parts={[[T`\dfrac{1}{3}`, w(4, 'one')], [T`\times\dfrac{1}{2}`, w(4, 'half')], [T`\times 3`, w(4, 'three')], [T`\times 3`, w(4, 'three', 1)], [T`\times 2`, w(4, 'two')], [T`= 3`, w(4, 'three', 2)]]} />
      <EqSplit x={RX} y={770} end={L6} parts={[[T`AQ =`, w(5, 'q')], [T`2`, w(5, 'two')]]} />
      <EqSplit x={RX} y={250} size={72} end={L8} parts={[[T`81`, w(6, 'eighty-one')], [T`- 3`, w(6, 'minus')], [T`- 3`, w(6, 'minus', 1)], [T`=`, w(6, 'leaves')]]} />
      <Badge x={1700} y={330} value="75" start={L7} />
      <Confetti x={1700} y={330} start={L7} seed={5} />
      <Chime start={end7} />
      <Label x={RX} y={440} start={w(8, 'less')} size={54} color={C.ink}>less than half the cube</Label>
      <Label x={RX} y={530} start={w(8, 'one')} size={54} color={C.ink}>other solid: 141</Label>
      <ChoiceRow x={60} y={775} start={cc - 8} greenAt={cc} />
    </>
  );
};

// ---------- solution 2: slice at P's height ----------
const OS: O = { ox: 190, oy: 650, k: 1.0 };
const SRX = 900;
const Top: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Svg>
        <Cube o={OS} op={0.5} w={3} />
        <Pg o={OS} pts={[Qq, B2, Pp, R]} fill={C.blue} fo={0.2} stroke={C.blue} w={4} s={w(0, 'slice')} />
        <Hull o={OS} pts={[Qq, R, Pp, H]} fill={GRN} fo={0.32} stroke={GRN} w={4} s={L2} />
        <Pg o={OS} pts={[Qq, R, Pp]} fill={GRN} fo={0.4} s={w(1, 'base')} />
        <Ln o={OS} a={R} b={H} c={GRN} w={8} s={w(2, 'h')} />
        {(['A', 'C', 'D', 'H', 'M', 'N'] as const).map((n) => <Vl key={n} o={OS} n={n} />)}
        <Dt o={OS} p={Pp} r={11} s={w(0, 'p')} /><Vl o={OS} n="P" c={VIO} s={w(0, 'p')} />
        <Dt o={OS} p={Qq} r={11} s={w(0, 'q')} /><Vl o={OS} n="Q" c={VIO} s={w(0, 'q')} />
        <Tx o={OS} p={[6, 6, 1]} dx={30} c={AMB} s={w(0, 'two')}>2</Tx>
        <Tx o={OS} p={[0, 3, 2]} dx={-38} dy={-10} c={GRN} s={w(1, 'six')}>6</Tx>
        <Tx o={OS} p={[3, 6, 2]} dy={40} c={GRN} s={w(1, 'six', 1)}>6</Tx>
        <Tx o={OS} p={[0, 6, 4]} dx={-34} c={AMB} s={w(2, 'four')}>4</Tx>
        <RightAngle o={OS} v={R} a={Qq} b={Pp} s={w(1, 'right')} />
      </Svg>
      <Chip x={SRX} y={140} start={w(0, 'two')} end={L2} color={C.blue} soft size={54}>flat slice at height 2</Chip>
      <Chip x={SRX} y={140} start={L2} color={GRN} soft size={54}>pyramid Q R P H</Chip>
      <EqSplit x={SRX} y={260} parts={[[T`\dfrac{1}{2} \times 6 \times 6 =`, w(2, 'base')], [T`18`, w(2, 'eighteen')]]} />
      <EqSplit x={SRX} y={410} parts={[[T`\text{height } 4`, w(2, 'four')]]} />
      <EqSplit x={SRX} y={520} parts={[[T`\dfrac{1}{3}`, w(2, 'one')], [T`\times 18`, w(2, 'eighteen', 1)], [T`\times 4`, w(2, 'four', 1)], [T`= 24`, w(2, 'twenty-four')]]} lastColor={GRN} />
    </>
  );
};
const Slab: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end4 = lineEnd(scene, 4);
  return (
    <>
      <Svg>
        <Cube o={OS} op={0.4} w={3} />
        <Hull o={OS} pts={[A, B, Cc, D, Qq, B2, Pp, R]} fill={C.blue} fo={0.12} stroke={C.blue} w={4} s={w(0, 'slab')} />
        <Hull o={OS} pts={[M, B, N, Qq, B2, Pp]} fill={AMB} fo={0.5} stroke={AMB} w={4} s={w(0, 'wedge')} e={L5} />
        {/* the wedge grown into a pyramid, tip under the floor */}
        <Hull o={OS} pts={[Tt, Qq, B2, Pp]} fill={AMB} fo={0.3} stroke={AMB} w={4} s={L2} e={L5} />
        <Ln o={OS} a={B2} b={Tt} c={AMB} w={7} dash="10 8" s={w(1, 'height')} e={L5} />
        <Hull o={OS} pts={[Tt, M, B, N]} fill={RED} fo={0.4} stroke={RED} w={4} s={L3} e={L5} />
        <Ln o={OS} a={B} b={Tt} c={RED} w={7} s={L3} e={L5} />
        <Dt o={OS} p={Tt} r={11} c={RED} s={w(1, 'point')} e={L5} />
        {(['A', 'C', 'D', 'M', 'N'] as const).map((n) => <Vl key={n} o={OS} n={n} />)}
        <Vl o={OS} n="P" c={VIO} /><Vl o={OS} n="Q" c={VIO} />
        <Dt o={OS} p={Pp} r={10} /><Dt o={OS} p={Qq} r={10} />
        <Tx o={OS} p={[6, 6, 1]} dx={30} c={AMB}>2</Tx>
        <Tx o={OS} p={B2} dx={46} dy={14} c={AMB} s={w(1, 'six')} e={L3}>6</Tx>
        <Tx o={OS} p={[6, 0, -1]} dx={42} c={AMB} s={w(1, 'four')} e={L3}>4</Tx>
        <Tx o={OS} p={[6, 0, -1]} dx={42} c={RED} s={L3 + 60} e={L5}>2</Tx>
        <Tx o={OS} p={[4.5, 0, 0]} dy={-34} c={RED} s={w(2, 'three')} e={L5}>3</Tx>
      </Svg>
      <EqSplit x={SRX} y={150} end={L5} parts={[[T`6 \times 6 \times 2 =`, w(0, 'six')], [T`72`, w(0, 'seventy-two')]]} />
      <EqSplit x={SRX} y={260} end={L5} size={56} parts={[[T`\text{wedge:}\ \dfrac{1}{3}\times\dfrac{1}{2}`, w(1, 'its')], [T`\times 6 \times 6`, w(1, 'six')], [T`\times 4`, w(1, 'four')], [T`= 24`, w(1, 'twenty-four')]]} />
      <EqSplit x={SRX} y={430} end={L5} size={56} parts={[[T`\text{tip:}\ \dfrac{1}{3}\times\dfrac{1}{2}`, w(2, 'extra')], [T`\times 3 \times 3`, w(2, 'three')], [T`\times 2`, w(2, 'two')], [T`= 3`, w(2, 'three', 1)]]} lastColor={RED} />
      <EqSplit x={SRX} y={565} end={L5} parts={[[T`24 - 3 =`, w(2, 'so')], [T`21`, w(2, 'twenty-one')]]} />
      <EqSplit x={SRX} y={655} end={L5} parts={[[T`72 - 21 =`, w(3, 'seventy-two')], [T`51`, w(3, 'fifty-one')]]} />
      <EqSplit x={SRX} y={745} end={L5} parts={[[T`51 + 24 =`, w(3, 'add')]]} />
      <Badge x={1450} y={400} value="75" start={L5} />
      <Confetti x={1450} y={400} start={L5} seed={7} />
      <Chime start={end4} />
      <Chip x={1130} y={600} start={w(5, 'easy')} color={C.blue} soft size={54}>Slice into easy layers</Chip>
    </>
  );
};

// ---------- traps ----------
const TRAPS: { letter: string; value: string; idea: string; tex: string; i: number }[] = [
  { letter: 'E', value: '81', idea: 'big pyramid only', tex: T`81`, i: 0 },
  { letter: 'D', value: '78', idea: 'only one corner off', tex: T`78 = 81 - 3`, i: 1 },
  { letter: 'B', value: '72', idea: 'three corners off', tex: T`72 = 81 - 3 - 3 - 3`, i: 2 },
  { letter: 'A', value: '69', idea: 'four corners off', tex: T`69 = 81 - 3 \times 4`, i: 4 },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pos = [[60, 120], [980, 120], [60, 470], [980, 470]];
  const strikeAt = [wf(scene, 0, 'outside', 0, -10), wf(scene, 1, 'corners', 0, -10), wf(scene, 2, 'top', 0, -4), wf(scene, 4, 'four', 0, -4)];
  const OT: O = { ox: 740, oy: 770, k: 0.3 };
  void f;
  return (
    <>
      {TRAPS.map((t, n) => {
        const [x, y] = pos[n];
        const s = at(scene, t.i);
        return (
          <div key={t.letter}>
            <Card x={x} y={y} w={880} h={320} start={s} />
            <Chip x={x + 36} y={y + 24} start={s + 4} color={RED} soft size={54}>{t.letter}  {t.value}</Chip>
            <Strike x={x + 30} y={y + 66} w={200} start={strikeAt[n]} />
            <Label x={x + 36} y={y + 130} end={t.i === 2 ? wf(scene, 3, 'but') : INF} start={wf(scene, t.i, t.i === 0 ? 'big' : t.i === 1 ? 'one' : t.i === 2 ? 'third' : 'four', 0, 0)} size={50} color={C.ink}>{t.idea}</Label>
            {t.i === 2 && <Label x={x + 36} y={y + 130} start={wf(scene, 3, 'but')} size={50} color={RED}>nothing above H</Label>}
            {t.i > 0 && <Eq x={x + 36} y={y + 215} start={wf(scene, t.i, t.i === 1 ? 'one' : t.i === 2 ? 'third' : 'four', 0, 6)} tex={t.tex} size={58} />}
          </div>
        );
      })}
      <Svg>
        <Hull o={OT} pts={[E, F, G, H]} fill={AMB} fo={0.6} s={wf(scene, 3, 'but')} />
        <Cube o={OT} w={3} s={at(scene, 2)} />
        <Dt o={OT} p={H} r={8} c={OK} s={wf(scene, 3, 'h')} />
      </Svg>
    </>
  );
};

// ---------- variant ----------
const OVAR: O = { ox: 120, oy: 700, k: 1.0, s: 1 };
const VarFig: React.FC<{ o: O; sM?: number; sN?: number; sP?: number; s2?: number }> = ({ o, sM = 0, sN = 0, sP = 0, s2 = 0 }) => (
  <Svg>
    <Cube o={o} />
    {(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const).map((l) => <Vl key={l} o={o} n={l} />)}
    <Dt o={o} p={M} r={9} s={sM} /><Dt o={o} p={N} r={9} s={sN} /><Dt o={o} p={Pp} r={9} s={sP} />
    <Tx o={o} p={M} dy={46} c={VIO} s={sM}>M</Tx>
    <Tx o={o} p={N} dx={38} dy={28} c={VIO} s={sN}>N</Tx>
    <Tx o={o} p={Pp} dx={44} c={VIO} s={sP}>P</Tx>
    <Ln o={o} a={M} b={N} c={VIO} w={6} dash="12 9" s={sN} />
    <Ln o={o} a={Cc} b={Pp} c={AMB} w={7} s={sP} />
    <Tx o={o} p={[6, 6, 1]} dx={-34} dy={4} c={AMB} s={s2}>2</Tx>
  </Svg>
);
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  return (
    <>
      <Chip x={1000} y={170} start={0} color={GRN} size={54}>Your turn!</Chip>
      <VarFig o={OVAR} sM={w(0, 'm')} sN={w(0, 'n')} sP={w(1, 'p')} s2={w(1, 'two')} />
      <Tx12 s={w(0, 'twelve')} o={OVAR} />
      <VarCard x={1000} scene={scene} />
    </>
  );
};
const Tx12: React.FC<{ s: number; o: O }> = ({ s, o }) => (
  <Svg><Tx o={o} p={[0, 0, 3]} dx={-44} c={AMB} s={s}>12</Tx></Svg>
);
const VarCard: React.FC<{ x: number; scene: Scene }> = ({ x, scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const m = [w(0, 'twelve'), w(0, 'midpoints'), w(1, 'c p'), w(1, 'smaller')];
  return (
    <div style={{ position: 'absolute', left: x, top: 270, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.32, ...fadeUp(f, 10, 8) }}>
      A cube with {mk(m[0], 'edge 12')}. <I>M</I> and <I>N</I> are the {mk(m[1], <>midpoints of <I>AB</I> and <I>BC</I></>)}. <I>P</I> is on edge <I>CG</I> with {mk(m[2], <><I>CP</I> = 2</>)}. What is the volume of the {mk(m[3], 'smaller solid')}?
    </div>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={700} y={170} start={0} color={GRN} size={54}>Your turn!</Chip>
    <VarFig o={{ ox: 120, oy: 700, k: 0.9 }} />
    <div style={{ position: 'absolute', left: 700, top: 270, width: 640, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.32 }}>
      Cube with edge 12. <I>M</I>, <I>N</I> are midpoints of <I>AB</I>, <I>BC</I>. <I>CP</I> = 2. Volume of the smaller solid?
    </div>
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const OVA: O = { ox: 1040, oy: 690, k: 36, flat: true }; // flat back face, edge 12 -> 12*36 px
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const fx = (x: number, z: number): P3 => [x, 0, z];
  const L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 5);
  return (
    <>
      <Svg>
        <Pg o={OVA} pts={[fx(0, 0), fx(12, 0), fx(12, 12), fx(0, 12)]} fill={VIO} fo={0.1} stroke={INK} w={4} />
        <Ln o={OVA} a={fx(12, 0)} b={fx(18, 0)} c={INK} w={4} dash="12 9" />
        <Tx o={OVA} p={fx(0, 0)} dx={-6} dy={42}>D</Tx><Tx o={OVA} p={fx(12, 0)} dy={42}>C</Tx>
        <Tx o={OVA} p={fx(12, 12)} dx={40} dy={-4}>G</Tx><Tx o={OVA} p={fx(0, 12)} dx={-6} dy={-38}>H</Tx>
        <Dt o={OVA} p={fx(18, 0)} r={11} c={RED} s={w(0, 'x')} /><Tx o={OVA} p={fx(18, 0)} dy={42} c={RED} s={w(0, 'x')}>X</Tx>
        <Dt o={OVA} p={fx(12, 2)} r={11} s={w(1, 'back')} /><Tx o={OVA} p={fx(12, 2)} dx={42} dy={-4} c={VIO} s={w(1, 'back')}>P</Tx>
        <Ln o={OVA} a={fx(18, 0)} b={fx(0, 6)} c={VIO} w={8} gd={50} s={w(1, 'back')} />
        <Dt o={OVA} p={fx(0, 6)} r={12} c={OK} s={w(1, 'height')} />
        <Ring o={OVA} p={fx(0, 6)} c={OK} r={28} s={w(1, 'height')} e={w(1, 'height') + 90} />
        <Tx o={OVA} p={fx(0, 6)} dx={-44} c={OK} s={w(1, 'six', 1)}>6</Tx>
        <Tx o={OVA} p={fx(0, 9)} dx={-110} dy={0} c={C.muted} s={w(1, 'height')} size={48}>halfway</Tx>
        <Ln o={OVA} a={fx(0, 6)} b={fx(0, 12)} c={C.muted} w={5} dash="8 8" s={w(1, 'height')} />
        <Ln o={OVA} a={fx(0, 0)} b={fx(0, 6)} c={OK} w={7} s={w(1, 'six', 1)} />
        <Ln o={OVA} a={fx(0, 0)} b={fx(18, 0)} c={AMB} w={8} s={w(0, 'eighteen')} />
        <Tx o={OVA} p={fx(9, 0)} dy={92} c={AMB} s={w(0, 'eighteen')}>18</Tx>
        <Tx o={OVA} p={fx(15, 0)} dy={46} c={AMB} s={w(1, 'six')}>6</Tx>
        <Tx o={OVA} p={fx(6, 0)} dy={46} c={AMB} s={w(1, 'twelve')}>12</Tx>
      </Svg>
      <EqSplit x={60} y={160} parts={[[T`DX = DY =`, w(0, 'd')], [T`18`, w(0, 'eighteen')]]} size={60} />
      <EqSplit x={60} y={270} end={L4} size={56} parts={[[T`\dfrac{1}{3}`, w(2, 'one')], [T`\times\dfrac{1}{2}`, w(2, 'half')], [T`\times 18`, w(2, 'eighteen')], [T`\times 18`, w(2, 'eighteen', 1)], [T`\times 6`, w(2, 'six')], [T`= 324`, w(2, 'three')]]} />
      <EqSplit x={60} y={430} end={L4} size={56} parts={[[T`\dfrac{1}{3}`, w(3, 'one')], [T`\times\dfrac{1}{2}`, w(3, 'half')], [T`\times 6`, w(3, 'six')], [T`\times 6`, w(3, 'six', 1)], [T`\times 2`, w(3, 'two')], [T`= 12`, w(3, 'twelve')]]} />
      <EqSplit x={60} y={300} size={72} end={L5} parts={[[T`324`, L4 + 2], [T`- 12`, w(4, 'minus')], [T`- 12`, w(4, 'minus', 1)], [T`=`, w(4, 'leaves')]]} />
      <Badge x={400} y={520} value="300" start={L5} />
      <Confetti x={400} y={520} start={L5} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const OR: O = { ox: 1130, oy: 700, k: 1.0 };
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Svg>
        <Win2 end={L2}>
          <Cube o={OR} op={0.55} w={3} />
          <Hull o={OR} pts={TETRA} fill={GRN} fo={0.14} s={wf(scene, 0, 'pyramid')} />
          <Ln o={OR} a={X} b={Y} c={GRN} w={6} dash="14 10" s={wf(scene, 0, 'pyramid')} />
          <Ln o={OR} a={H} b={X} c={GRN} w={7} s={wf(scene, 0, 'pyramid')} />
          <Ln o={OR} a={H} b={Y} c={GRN} w={7} s={wf(scene, 0, 'pyramid')} />
          <Hull o={OR} pts={CORN_C} fill={AMB} fo={0.55} stroke={AMB} w={4} s={wf(scene, 0, 'corners')} />
          <Hull o={OR} pts={CORN_A} fill={AMB} fo={0.55} stroke={AMB} w={4} s={wf(scene, 0, 'corners')} />
        </Win2>
      </Svg>
      <Label x={60} y={230} start={wf(scene, 0, 'grow')} end={L2} size={70} weight={900}>Grow it into a pyramid</Label>
      <Label x={60} y={330} start={wf(scene, 0, 'you')} end={L2} size={56} weight={800} color={C.muted}>one you can measure</Label>
      <Chip x={60} y={460} start={wf(scene, 0, 'take')} end={L2} color={AMB} size={58}>then take back the corners</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="See you soon!" />
    </>
  );
};
const Win2: React.FC<{ end: number; children: React.ReactNode }> = ({ end, children }) => {
  const f = useCurrentFrame();
  return <g opacity={1 - ease(f, end - 8, 8)}>{children}</g>;
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-floor': Floor,
  'sol1-back': Back,
  'sol1-vol': Vol,
  'sol2-top': Top,
  'sol2-slab': Slab,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cube, the cut section and the piece that breaks off. No answer, no choices.
const OT2: O = { ox: 70, oy: 570, k: 0.95 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How Much', <span key="u" style={{ color: RED }}>Breaks Off?</span>]}>
    <svg width={660} height={640} viewBox="0 0 660 640">
      <Hull o={OT2} pts={SOLID} fill={GRN} fo={0.4} />
      <Pg o={OT2} pts={SECTION} fill={VIO} fo={0.4} stroke={VIO} w={6} />
      <Cube o={OT2} w={5} />
      <Dt o={OT2} p={M} r={13} /><Dt o={OT2} p={N} r={13} /><Dt o={OT2} p={Pp} r={13} />
      <Tx o={OT2} p={M} dy={52} size={60}>M</Tx><Tx o={OT2} p={N} dx={48} dy={34} size={60}>N</Tx><Tx o={OT2} p={Pp} dx={52} size={60}>P</Tx>
      <Tx o={OT2} p={[0, 0, 3]} dx={-44} c={INK} size={64}>6</Tx>
      <Tx o={OT2} p={[6, 6, 1]} dx={-44} dy={4} c={AMB} size={64}>2</Tx>
      <Ln o={OT2} a={Cc} b={Pp} c={AMB} w={9} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
