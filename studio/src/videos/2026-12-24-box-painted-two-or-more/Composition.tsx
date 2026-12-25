import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-box-painted-two-or-more';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a524';
const RED = C.red;
const NEU = '#eef0f3';
const GREY = '#8d9ab3';


/** Frame just after the spoken end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const W = (t: string) => <span>{t}</span>;

// ---------- text building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(52, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; inAt?: number; variant?: boolean; m1?: number; m2?: number; m3?: number }> = ({
  x = 60, y = 150, w, sz = 48, inAt = 0, variant = false, m1 = INF, m2 = INF, m3 = INF,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, inAt, 8) }}>
      {variant ? (
        <>A {mk(m1, '3 × 4 × 5')} box is painted on all six faces, then cut into unit cubes. How many of the unit cubes have {mk(m3, 'at least two painted faces')}?</>
      ) : (
        <>A {mk(m1, '4 × 5 × 6')} box is painted on all six faces. Then it is cut into {mk(m2, '120 unit cubes')}. How many of the unit cubes have {mk(m3, 'at least two painted faces')}?</>
      )}
    </div>
  );
};
const CHOICES = ['36', '44', '48', '56', '64'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; cross?: Record<number, number>; start?: number; end?: number }> = ({
  x, y, size = 48, pulses = [], greenAt = INF, cross = {}, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const cr = cross[i] === undefined ? 0 : ease(f, cross[i], 10);
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : cr > 0 ? C.muted : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
            {cr > 0 && <div style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${cr * 100}% + 12px)`, height: 9, marginTop: -4, borderRadius: 5, background: RED, transform: 'rotate(-6deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the box (oblique projection, true unit cubes) ----------
type Pose = { a: number; ox: number; oy: number };
type P3 = [number, number, number];
type Dims = [number, number, number]; // x (wide), y (tall), z (deep)
type Box = [number, number, number, number, number, number];
const pt = (p: Pose, [x, y, z]: P3): [number, number] => [p.ox + p.a * x + p.a * 0.5 * z, p.oy - p.a * y - p.a * 0.4222 * z];
const pts = (p: Pose, q: P3[]) => q.map((v) => pt(p, v).join(',')).join(' ');
const quads = ([x0, x1, y0, y1, z0, z1]: Box): Record<'front' | 'top' | 'right', P3[]> => ({
  front: [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]],
  top: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]],
  right: [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]],
});
const gridLines = ([x0, x1, y0, y1, z0, z1]: Box): [P3, P3][] => {
  const out: [P3, P3][] = [];
  for (let x = Math.ceil(x0 + 0.01); x < x1 - 0.01; x++) { out.push([[x, y0, z0], [x, y1, z0]]); out.push([[x, y1, z0], [x, y1, z1]]); }
  for (let y = Math.ceil(y0 + 0.01); y < y1 - 0.01; y++) { out.push([[x0, y, z0], [x1, y, z0]]); out.push([[x1, y, z0], [x1, y, z1]]); }
  for (let z = Math.ceil(z0 + 0.01); z < z1 - 0.01; z++) { out.push([[x0, y1, z], [x1, y1, z]]); out.push([[x1, y0, z], [x1, y1, z]]); }
  return out;
};
const FACE_KEYS = ['front', 'top', 'right'] as const;
const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity }}>{children}</svg>
);
const boxOf = (d: Dims): Box => [0, d[0], 0, d[1], 0, d[2]];

type Cell = { c: P3; color: string; start: number; end?: number; x?: boolean; ring?: number; ghost?: boolean };
/** The painted box: neutral faces, a purple coat (paintAt), unit-cube grid, and coloured unit cubes on it. `shell` < 1 makes it see-through. */
const Cube: React.FC<{ d: Dims; pose: Pose; paintAt?: number; shell?: number; gridOp?: number; cells?: Cell[]; start?: number; end?: number; sw?: number }> = ({
  d, pose, paintAt = -100, shell = 1, gridOp = 1, cells = [], start = 0, end = INF, sw = 5,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const box = boxOf(d);
  const qd = quads(box);
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const paintO = 0.5 * ease(f, paintAt, 16) * shell;
  return (
    <Svg opacity={o}>
      {FACE_KEYS.map((k) => <polygon key={k} points={pts(pose, qd[k])} fill={NEU} fillOpacity={shell} />)}
      {FACE_KEYS.map((k) => <polygon key={`p${k}`} points={pts(pose, qd[k])} fill={VIO} fillOpacity={paintO} />)}
      {gridLines(box).map(([a, b], i) => <line key={i} x1={pt(pose, a)[0]} y1={pt(pose, a)[1]} x2={pt(pose, b)[0]} y2={pt(pose, b)[1]} stroke="#8f86d8" strokeOpacity={0.7 * gridOp * Math.max(shell, 0.4)} strokeWidth={2.5} />)}
      {cells.map((cl, idx) => {
        if (f < cl.start || f >= (cl.end ?? INF)) return null;
        const [i, j, k] = cl.c;
        const cq = quads([i, i + 1, j, j + 1, k, k + 1]);
        const vis = cl.ghost ? [...FACE_KEYS] : FACE_KEYS.filter((fk) => (fk === 'front' ? k === 0 : fk === 'top' ? j === d[1] - 1 : i === d[0] - 1));
        if (!vis.length) return null;
        const op = ease(f, cl.start, 8) * (1 - ease(f, (cl.end ?? INF) - 6, 6));
        const ring = cl.ring !== undefined && f >= cl.ring && f < cl.ring + 30 ? Math.sin((Math.PI * (f - cl.ring)) / 30) : 0;
        const ps = pts(pose, cq[vis[0]]).split(' ').map((s) => s.split(',').map(Number));
        const c0 = [ps.reduce((s, u) => s + u[0], 0) / 4, ps.reduce((s, u) => s + u[1], 0) / 4];
        const r = pose.a * 0.28;
        return (
          <g key={idx} opacity={op}>
            {vis.map((fk) => <polygon key={fk} points={pts(pose, cq[fk])} fill={cl.color} fillOpacity={cl.ghost ? 0.16 : 0.94} stroke={cl.ghost ? (cl.color === GREY ? '#4b5675' : cl.color) : ring > 0 ? '#fff' : '#ffffffaa'} strokeWidth={cl.ghost ? 4 : ring > 0 ? 4 + 5 * ring : 2} strokeDasharray={cl.ghost ? '10 7' : undefined} strokeLinejoin="round" />)}
            {cl.x && <g stroke="#fff" strokeWidth={Math.max(4, pose.a * 0.08)} strokeLinecap="round"><line x1={c0[0] - r} y1={c0[1] - r} x2={c0[0] + r} y2={c0[1] + r} /><line x1={c0[0] - r} y1={c0[1] + r} x2={c0[0] + r} y2={c0[1] - r} /></g>}
          </g>
        );
      })}
      <g fill="none" stroke="#8d96ab" strokeWidth={sw} strokeLinejoin="round">
        {FACE_KEYS.map((k) => <polygon key={k} points={pts(pose, qd[k])} />)}
      </g>
    </Svg>
  );
};

/** A plain sub-block drawn x-ray style (the inner block). */
const Block: React.FC<{ pose: Pose; box: Box; start: number; end?: number; color?: string }> = ({ pose, box, start, end = INF, color = '#5f73a3' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = quads(box);
  return (
    <Svg opacity={ease(f, start, 12) * (1 - ease(f, end - 8, 8))}>
      {FACE_KEYS.map((k) => <polygon key={k} points={pts(pose, q[k])} fill="#b9c8e6" fillOpacity={0.92} stroke={color} strokeWidth={5} strokeLinejoin="round" />)}
      {gridLines(box).map(([a, b], i) => <line key={i} x1={pt(pose, a)[0]} y1={pt(pose, a)[1]} x2={pt(pose, b)[0]} y2={pt(pose, b)[1]} stroke="#8fa1c9" strokeWidth={2} />)}
    </Svg>
  );
};

type EdgeLine = { a: P3; b: P3; color: string; start: number; end?: number; dash?: string; w?: number };
const Edges: React.FC<{ pose: Pose; lines: EdgeLine[] }> = ({ pose, lines }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {lines.map((l, i) => {
        if (f < l.start || f >= (l.end ?? INF)) return null;
        const p = ease(f, l.start, 10);
        const [x1, y1] = pt(pose, l.a);
        const [x2, y2] = pt(pose, l.b);
        const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
        const o = 1 - ease(f, (l.end ?? INF) - 6, 6);
        return (
          <g key={i} opacity={o}>
            <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={l.color} strokeOpacity={0.35} strokeWidth={(l.w ?? 14) + 12} strokeLinecap="round" strokeDasharray={l.dash} />
            <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={l.color} strokeWidth={l.w ?? 14} strokeLinecap="round" strokeDasharray={l.dash} />
          </g>
        );
      })}
    </Svg>
  );
};

/** Outline of a face-shaped patch. */
const Patch: React.FC<{ pose: Pose; face: P3[]; color: string; start: number; end?: number; dash?: boolean }> = ({ pose, face, color, start, end = INF, dash = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Svg opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))}>
      <polygon points={pts(pose, face)} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={7} strokeDasharray={dash ? '18 12' : undefined} strokeLinejoin="round" />
    </Svg>
  );
};

// ---------- cell and edge helpers ----------
const visible = (d: Dims, [i, j, k]: P3) => k === 0 || j === d[1] - 1 || i === d[0] - 1;
const ALLC = (d: Dims): P3[] => [0, d[0] - 1].flatMap((i) => [0, d[1] - 1].flatMap((j) => [0, d[2] - 1].map((k): P3 => [i, j, k])));
const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, n) => a + n);
/** Edge-middle cubes per direction (both end cubes removed). */
const MIDS = (d: Dims) => {
  const [X, Y, Z] = d;
  const e = (v: number, n: number) => [0, n - 1].map((u) => (v === 0 ? u : u));
  return {
    x: e(0, Y).flatMap((j) => e(0, Z).flatMap((k) => range(1, X - 2).map((i): P3 => [i, j, k]))),
    y: e(0, X).flatMap((i) => e(0, Z).flatMap((k) => range(1, Y - 2).map((j): P3 => [i, j, k]))),
    z: e(0, X).flatMap((i) => e(0, Y).flatMap((j) => range(1, Z - 2).map((k): P3 => [i, j, k]))),
  };
};
/** One end cube is left on every edge: cells 0..n-2 along each edge. */
const ONEOFF = (d: Dims): P3[] => {
  const [X, Y, Z] = d;
  const m = MIDS(d);
  const ex = [0, Y - 1].flatMap((j) => [0, Z - 1].flatMap((k) => range(0, X - 2).map((i): P3 => [i, j, k])));
  const ey = [0, X - 1].flatMap((i) => [0, Z - 1].flatMap((k) => range(0, Y - 2).map((j): P3 => [i, j, k])));
  const ez = [0, X - 1].flatMap((i) => [0, Y - 1].flatMap((j) => range(0, Z - 2).map((k): P3 => [i, j, k])));
  void m;
  return [...ex, ...ey, ...ez];
};
const dedupe = (l: P3[]) => { const s = new Set<string>(); return l.filter((c) => { const k = c.join(','); if (s.has(k)) return false; s.add(k); return true; }); };
const cellsOf = (d: Dims, l: P3[], color: string, start: number, extra: Partial<Cell> = {}): Cell[] =>
  dedupe(l).filter((c) => visible(d, c)).map((c) => ({ c, color, start, ...extra }));
/** The 8 corner cubes (the hidden one as a dashed ghost). */
const cornerCells = (d: Dims, color: string, start: number, extra: Partial<Cell> = {}): Cell[] => [
  ...cellsOf(d, ALLC(d), color, start, extra),
  ...ALLC(d).filter((c) => !visible(d, c)).map((c): Cell => ({ c, color, start, ghost: true })),
];
/** The 12 box edges as lines (hidden edges dashed), grouped by direction. */
const edgeLines = (d: Dims, color: string, st: { x: number; y: number; z: number }, end?: number): EdgeLine[] => {
  const [X, Y, Z] = d;
  const out: EdgeLine[] = [];
  for (const j of [0, Y]) for (const k of [0, Z]) out.push({ a: [0, j, k], b: [X, j, k], color, start: st.x, end, w: 12, dash: j === 0 && k === Z ? '14 10' : undefined });
  for (const i of [0, X]) for (const k of [0, Z]) out.push({ a: [i, 0, k], b: [i, Y, k], color, start: st.y, end, w: 12, dash: i === 0 && k === Z ? '14 10' : undefined });
  for (const i of [0, X]) for (const j of [0, Y]) out.push({ a: [i, j, 0], b: [i, j, Z], color, start: st.z, end, w: 12, dash: i === 0 && j === 0 ? '14 10' : undefined });
  return out;
};
const ARM = '#cdbfff';

const DIMS: Dims = [6, 4, 5];
const VD: Dims = [5, 3, 4];
const BP: Pose = { a: 80, ox: 130, oy: 760 };
const VP: Pose = { a: 84, ox: 130, oy: 780 };

/** Edge-length labels 6 / 4 / 5 beside the box. */
const DimLabels: React.FC<{ pose: Pose; d: Dims; start: number; end?: number; size?: number }> = ({ pose, d, start, end, size = 52 }) => {
  const [x0, y0] = pt(pose, [0, 0, 0]);
  const a = pose.a;
  return (
    <>
      <Label x={x0 + (d[0] * a) / 2} y={y0 + 6} start={start} end={end} size={size} color={VIO} weight={900}>{d[0]}</Label>
      <Label x={x0 - 40} y={y0 - (d[1] * a) / 2 - 36} start={start + 6} end={end} size={size} color={VIO} weight={900}>{d[1]}</Label>
      <Label x={x0 + d[0] * a + d[2] * a * 0.25 + 52} y={y0 - d[2] * a * 0.2111 - 36} start={start + 12} end={end} size={size} color={VIO} weight={900}>{d[2]}</Label>
    </>
  );
};

// ---------- mini cubes ----------
const MiniCube: React.FC<{ x: number; y: number; faces: number; start: number; a?: number; ring?: boolean | number; q?: boolean; tick?: boolean }> = ({ x, y, faces, start, a = 64, ring, q, tick }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pose: Pose = { a, ox: x, oy: y };
  const qd = quads([0, 1, 0, 1, 0, 1]);
  const ks = FACE_KEYS.slice(0, faces);
  const fc = pts(pose, qd.front).split(' ').map((s) => s.split(',').map(Number));
  return (
    <Svg opacity={ease(f, start, 8)}>
      {FACE_KEYS.map((k) => <polygon key={k} points={pts(pose, qd[k])} fill={ks.includes(k) ? VIO : NEU} fillOpacity={ks.includes(k) ? 0.7 : 1} stroke="#8d96ab" strokeWidth={4} strokeLinejoin="round" />)}
      {ring !== undefined && ring !== false && f >= (ring === true ? 0 : ring) && <ellipse cx={x + a * 0.75} cy={y - a * 0.62} rx={a * 1.45} ry={a * 1.2} fill="none" stroke={AMB} strokeWidth={9} />}
      {q && <text x={(fc[0][0] + fc[2][0]) / 2} y={(fc[0][1] + fc[2][1]) / 2 + a * 0.3} textAnchor="middle" fontSize={a * 0.95} fontWeight={900} fill="#aab2c4" fontFamily="Nunito, sans-serif">?</text>}
      {tick && <path d={`M ${x + a * 1.9} ${y - a * 0.8} l ${a * 0.3} ${a * 0.35} l ${a * 0.6} ${-a * 0.8}`} fill="none" stroke={OK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />}
    </Svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pose: Pose = { a: 100, ox: 250, oy: 800 };
  const spots: [number, number, number][] = [[1330, 330, 0], [1560, 560, 14], [1250, 640, 28]];
  const go = (n: number) => ease(f, 30 + n * 10, 26);
  return (
    <>
      <Cube d={DIMS} pose={pose} gridOp={0.45 + 0.55 * ease(f, 8, 40)} />
      {spots.map(([x, y, ph], n) => {
        const k = go(n);
        const sx = pt(pose, [6, 3, 1])[0], sy = pt(pose, [6, 3, 1])[1];
        const cx = sx + (x - sx) * k, cy = sy + (y - sy) * k + Math.sin((f + ph) / 11) * 10 * k;
        return (
          <React.Fragment key={n}>
            <MiniCube x={cx} y={cy} faces={0} a={80 * (0.4 + 0.6 * k)} start={30 + n * 10} q />
            <Chip x={cx + 125} y={cy - 150} start={50 + n * 10} color={AMB} size={52} center>?</Chip>
          </React.Fragment>
        );
      })}
    </>
  );
};

// ---------- question ----------
const QPOSE: Pose = { a: 56, ox: 110, oy: 790 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard w={1800} y={150} inAt={L(1) - 6} m1={L(1, 0.3)} m2={L(2, 0.4)} m3={L(3, 0.5)} />
      <ChoiceRow x={60} y={340} start={L(4)} pulses={[L(4, 0.05), L(4, 0.25), L(4, 0.45), L(4, 0.62), L(4, 0.8)]} />
      <Cube d={DIMS} pose={QPOSE} paintAt={L(1, 0.5)} gridOp={0.4 + 0.6 * ease(f, L(2), 20)} />
      <DimLabels pose={QPOSE} d={DIMS} start={L(1, 0.2)} size={52} />
      <EqSplit x={900} y={560} parts={[[T`4 \times 5 \times 6`, L(1, 0.5)], [T`= 120`, L(2, 0.5)]]} size={72} lastColor={GRN} />
      <Chip x={900} y={690} start={L(2, 0.5)} color={GRN} soft size={52}>120 unit cubes</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (t: number) => at(scene, 0, t);
  return (
    <>
      <QCard w={1800} y={150} inAt={-50} m3={L(0.05)} />
      <ChoiceRow x={60} y={340} start={-50} />
      <Label x={100} y={470} center={false} start={L(0.02)} size={64} weight={900} color={VIO}>at least 2  =  2 or more</Label>
      <MiniCube x={330} y={775} faces={2} start={L(0.4)} a={90} ring tick />
      <Label x={290} y={560} center={false} start={L(0.4)} size={56} color={AMB} weight={900}>2 painted faces</Label>
      <MiniCube x={1020} y={775} faces={3} start={L(0.7)} a={90} ring tick />
      <Label x={980} y={560} center={false} start={L(0.7)} size={56} color={AMB} weight={900}>3 painted faces</Label>
    </>
  );
};

// ---------- try1 / try2 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={150} inAt={-50} />
    <ChoiceRow x={60} y={500} start={-50} />
    <Cube d={DIMS} pose={{ a: 46, ox: 920, oy: 820 }} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={150} inAt={-50} variant />
    <Cube d={VD} pose={{ a: 62, ox: 160, oy: 760 }} />
    <DimLabels pose={{ a: 62, ox: 160, oy: 760 }} d={VD} start={-50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Where: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cells: Cell[] = [
    { c: [2, 1, 2], color: GREY, start: L(1, 0.1), end: L(1, 0.5), ghost: true, ring: L(1, 0.1) },
    { c: [2, 1, 0], color: ARM, start: L(1, 0.55), end: L(2), ring: L(1, 0.55) },
    { c: [2, 3, 0], color: AMB, start: L(2, 0.35), end: L(3), ring: L(2, 0.35) },
    { c: [5, 3, 0], color: OK, start: L(3, 0.3), ring: L(3, 0.3) },
  ];
  return (
    <>
      <Cube d={DIMS} pose={BP} cells={cells} shell={1} />
      <Label x={1000} y={200} center={false} start={L(1, 0.1)} end={L(1, 0.52)} size={60} weight={900} color={GREY}>inside: 0 painted faces</Label>
      <Label x={1000} y={200} center={false} start={L(1, 0.55)} end={L(2)} size={60} weight={900} color={VIO}>face middle: 1 painted face</Label>
      <Label x={1000} y={200} center={false} start={L(2, 0.35)} end={L(3)} size={60} weight={900} color={AMB}>edge: 2 painted faces</Label>
      <Label x={1000} y={200} center={false} start={L(3, 0.3)} size={60} weight={900} color={OK}>corner: 3 painted faces</Label>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const mids = MIDS(DIMS);
  const m = (l: P3[], s: number) => cellsOf(DIMS, l, AMB, s);
  const cells: Cell[] = [
    ...cornerCells(DIMS, OK, L(0, 0.3)),
    ...m(mids.y, L(3, 0.1)), ...m(mids.z, L(3, 0.4)), ...m(mids.x, L(3, 0.7)),
    ...([[0, 3, 0], [5, 3, 0], [5, 0, 0], [5, 3, 4]] as P3[]).map((c, n): Cell => ({ c, color: GREY, start: L(2, 0.15 + n * 0.2), end: L(3, 0.2), x: true })),
  ];
  const end = lineEnd(scene, 6);
  return (
    <>
      <Cube d={DIMS} pose={BP} cells={cells} />
      <Edges pose={BP} lines={edgeLines(DIMS, AMB, { y: L(1, 0.35), z: L(1, 0.6), x: L(1, 0.85) }, L(3, 0.1))} />
      <Win from={L(0)} to={L(1)}>
        <EqSplit x={1000} y={200} parts={[[W('8 corner cubes'), L(0, 0.4)]]} size={64} lastColor={OK} />
        <EqSplit x={1000} y={300} parts={[[W('3 painted faces each'), L(0, 0.7)]]} size={56} />
      </Win>
      <Win from={L(1)} to={L(4)}>
        <EqSplit x={1000} y={170} parts={[[W('4 edges of length 4'), L(1, 0.4)], [W('→ 2 left'), L(3, 0.2)]]} size={56} />
        <EqSplit x={1000} y={255} parts={[[W('4 edges of length 5'), L(1, 0.62)], [W('→ 3 left'), L(3, 0.5)]]} size={56} />
        <EqSplit x={1000} y={340} parts={[[W('4 edges of length 6'), L(1, 0.85)], [W('→ 4 left'), L(3, 0.8)]]} size={56} />
        <Label x={1000} y={470} center={false} start={L(2, 0.1)} end={L(3, 0.2)} size={52} color={GREY} weight={800}>end cubes: already counted</Label>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <EqSplit x={1000} y={200} parts={[[T`2 + 3 + 4`, L(4, 0.1)], [T`= 9`, L(4, 0.3)]]} />
        <EqSplit x={1000} y={310} parts={[[T`4 \times 9`, L(4, 0.55)], [T`= 36`, L(4, 0.8)]]} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <EqSplit x={1000} y={200} parts={[[T`8 + 36`, L(5, 0.35)]]} />
      </Win>
      <Win from={L(6)}>
        <EqSplit x={1000} y={200} parts={[[T`8 + 36`, L(6)], [T`= 44`, L(6, 0.05)]]} lastColor={OK} size={72} />
      </Win>
      <ChoiceRow x={1000} y={720} start={L(6)} greenAt={end} />
      <Confetti x={1500} y={500} start={end} seed={14} />
      <Badge x={1500} y={500} value="44" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = DIMS[0], Y = DIMS[1], Z = DIMS[2];
  const shell = 1 - 0.78 * ease(f, L(1, 0.3), 20) * (1 - ease(f, L(3), 14));
  const face: Cell[] = [
    ...range(1, X - 2).flatMap((i) => range(1, Y - 2).map((j): P3 => [i, j, 0])),
    ...range(1, X - 2).flatMap((i) => range(1, Z - 2).map((k): P3 => [i, Y - 1, k])),
    ...range(1, Y - 2).flatMap((j) => range(1, Z - 2).map((k): P3 => [X - 1, j, k])),
  ].map((c) => ({ c, color: ARM, start: L(3, 0.3) }));
  const bar = (x0: number, w: number, color: string, start: number) => (
    <Win from={start}><div style={{ position: 'absolute', left: x0, top: 235, width: w, height: 60, background: color, borderRadius: 10 }} /></Win>
  );
  const fa = (a: P3[], c: string, s: number) => <Patch pose={BP} face={a} color={c} start={s} end={L(5)} />;
  return (
    <>
      <Cube d={DIMS} pose={BP} shell={shell} cells={face} />
      <Block pose={BP} box={[1, X - 1, 1, Y - 1, 1, Z - 1]} start={L(1, 0.45)} end={L(3)} />
      {fa([[X, 1, 1], [X, 1, Z - 1], [X, Y - 1, Z - 1], [X, Y - 1, 1]], AMB, L(4, 0.3))}
      {fa([[1, 1, 0], [X - 1, 1, 0], [X - 1, Y - 1, 0], [1, Y - 1, 0]], AMB, L(4, 0.55))}
      {fa([[1, Y, 1], [X - 1, Y, 1], [X - 1, Y, Z - 1], [1, Y, Z - 1]], AMB, L(4, 0.8))}
      <Win from={L(0)}>
        <Label x={1000} y={165} center={false} start={L(0, 0.2)} size={52} weight={900}>120 cubes</Label>
        <div style={{ position: 'absolute', left: 1000, top: 235, width: 800, height: 60, background: '#e3e7f0', borderRadius: 10 }} />
      </Win>
      {bar(1000, 160, GREY, L(2, 0.5))}
      {bar(1160, 347, VIO, L(5, 0.7))}
      {bar(1507, 293, OK, L(6, 0.6))}
      <Win from={L(2)}>
        <EqSplit x={1000} y={330} parts={[[T`2 \times 3 \times 4`, L(2, 0.3)], [T`= 24`, L(2, 0.75)]]} size={64} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Label x={1000} y={430} center={false} start={L(3, 0.5)} size={56} color={VIO} weight={900}>exactly 1 painted face</Label>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <EqSplit x={1000} y={430} parts={[[T`2 \times 3`, L(4, 0.4)]]} size={64} />
        <EqSplit x={1000} y={515} parts={[[T`2 \times 4`, L(4, 0.62)]]} size={64} />
        <EqSplit x={1000} y={600} parts={[[T`3 \times 4`, L(4, 0.85)]]} size={64} />
      </Win>
      <Win from={L(5)}>
        <EqSplit x={1000} y={430} parts={[[T`6 + 8 + 12`, L(5, 0.12)], [T`= 26`, L(5, 0.35)]]} size={64} />
        <EqSplit x={1000} y={515} parts={[[T`26 \times 2`, L(5, 0.6)], [T`= 52`, L(5, 0.8)]]} size={64} />
      </Win>
      <Win from={L(6)}>
        <EqSplit x={1000} y={615} parts={[[T`120 - 24 - 52`, L(6, 0.2)], [T`= 44`, L(6, 0.55)]]} size={64} lastColor={OK} />
      </Win>
      <Chip x={1000} y={755} start={L(7, 0.5)} color={GRN} soft size={52}>use it to check your answer</Chip>
    </>
  );
};

// ---------- common traps ----------
/** One corner cube slipped off a sample x, y and z edge (no shared cubes). */
const SLIP: P3[] = [[5, 3, 0], [0, 0, 0], [5, 0, 4]];
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const mids = MIDS(DIMS);
  const allMids = [...mids.x, ...mids.y, ...mids.z];
  const cells: Cell[] = [
    ...cellsOf(DIMS, allMids, AMB, L(0, 0.1)).map((c) => ({ ...c, end: L(1) })),
    ...cornerCells(DIMS, RED, L(0, 0.6)).map((c) => ({ ...c, end: L(1) })),
    ...cellsOf(DIMS, [...allMids, ...ALLC(DIMS)].filter((c) => !SLIP.some((u) => u.join() === c.join())), AMB, L(1, 0.2)).map((c) => ({ ...c, end: L(3) })),
    ...cellsOf(DIMS, SLIP, GREY, L(1, 0.4), { x: true }).map((c) => ({ ...c, end: L(3) })),
    ...cellsOf(DIMS, allMids, AMB, L(3)).map((c) => ({ ...c, end: L(5) })),
    ...cornerCells(DIMS, RED, L(3, 0.4)).map((c) => ({ ...c, end: L(4) })),
    ...cornerCells(DIMS, OK, L(4, 0.5)).map((c) => ({ ...c, end: L(5) })),
    ...cellsOf(DIMS, [...allMids, ...ALLC(DIMS)], AMB, L(5, 0.1)).map((c) => ({ ...c, end: L(6) })),
    { c: [5, 3, 0], color: OK, start: L(6, 0.1), ring: L(6, 0.1) },
  ];
  const cr = { 0: L(0, 0.9), 2: L(1, 0.4), 3: L(4, 0.5), 4: L(5, 0.5) };
  const s = (a: P3, b: P3, st: number): EdgeLine => ({ a, b, color: RED, start: st, w: 12 });
  const [X, Y, Z] = DIMS;
  return (
    <>
      <Cube d={DIMS} pose={BP} cells={cells} />
      <Edges pose={BP} lines={[s([X, Y, 0], [0, Y, 0], L(6, 0.3)), s([X, Y, 0], [X, 0, 0], L(6, 0.4)), s([X, Y, 0], [X, Y, Z], L(6, 0.5))]} />
      <Win from={L(0)} to={L(1)}>
        <EqSplit x={1000} y={170} parts={[[W('A: the edges only'), L(0, 0.15)]]} size={60} />
        <EqSplit x={1000} y={260} parts={[[T`36`, L(0, 0.2)]]} />
        <Label x={1000} y={360} center={false} start={L(0, 0.55)} size={56} color={RED} weight={900}>no corners! 3 faces count too</Label>
      </Win>
      <Win from={L(1)} to={L(4)}>
        <EqSplit x={1000} y={170} parts={[[W('C: one corner cube off each edge'), L(1, 0.4)]]} size={56} />
        <EqSplit x={1000} y={255} parts={[[T`3 + 4 + 5`, L(2, 0.2)], [T`= 12`, L(2, 0.4)]]} />
        <EqSplit x={1000} y={345} parts={[[T`4 \times 12`, L(2, 0.65)], [T`= 48`, L(2, 0.85)]]} />
        <Label x={1000} y={450} center={false} start={L(3, 0.45)} size={60} color={RED} weight={900}>12 corners?</Label>
        <Label x={1000} y={535} center={false} start={L(3, 0.7)} size={60} color={OK} weight={900}>a box has only 8</Label>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <EqSplit x={1000} y={170} parts={[[W('D: the same slip, plus corners'), L(4, 0.1)]]} size={56} />
        <EqSplit x={1000} y={260} parts={[[T`48 + 8`, L(4, 0.35)], [T`= 56`, L(4, 0.6)]]} />
      </Win>
      <Win from={L(5)}>
        <EqSplit x={1000} y={170} parts={[[T`4 \times (4 + 5 + 6)`, L(5, 0.4)], [T`= 60`, L(5, 0.7)]]} size={64} />
        <EqSplit x={1000} y={260} parts={[[T`64 > 60`, L(5, 0.8)]]} color={RED} />
        <Label x={1000} y={380} center={false} start={L(6, 0.35)} size={56} color={RED} weight={900}>this corner sits on 3 edges</Label>
        <Label x={1000} y={465} center={false} start={L(6, 0.65)} size={64} color={RED} weight={900}>counted 3 times!</Label>
      </Win>
      <ChoiceRow x={1000} y={740} start={L(0)} cross={cr} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard w={1800} y={150} inAt={L(0)} variant m1={L(0, 0.3)} m3={L(1, 0.4)} />
      <Cube d={VD} pose={VP} paintAt={L(0, 0.2)} />
      <DimLabels pose={VP} d={VD} start={L(0, 0.35)} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const mids = MIDS(VD);
  const m = (l: P3[], s: number) => cellsOf(VD, l, AMB, s);
  const cells: Cell[] = [...cornerCells(VD, OK, L(0, 0.3)), ...m(mids.y, L(1, 0.5)), ...m(mids.z, L(1, 0.7)), ...m(mids.x, L(1, 0.9))];
  const end = lineEnd(scene, 4);
  return (
    <>
      <Cube d={VD} pose={VP} cells={cells} />
      <Win from={L(0)}>
        <EqSplit x={1000} y={170} parts={[[W('8 corner cubes'), L(0, 0.4)]]} size={64} lastColor={OK} />
      </Win>
      <Win from={L(1)}>
        <EqSplit x={1000} y={270} parts={[[W('length 3 → 1 left'), L(1, 0.5)]]} size={56} />
        <EqSplit x={1000} y={355} parts={[[W('length 4 → 2 left'), L(1, 0.7)]]} size={56} />
        <EqSplit x={1000} y={440} parts={[[W('length 5 → 3 left'), L(1, 0.9)]]} size={56} />
      </Win>
      <Win from={L(2)}>
        <EqSplit x={1000} y={540} parts={[[T`1 + 2 + 3`, L(2, 0.1)], [T`= 6`, L(2, 0.3)]]} />
        <EqSplit x={1000} y={630} parts={[[T`4 \times 6`, L(2, 0.6)], [T`= 24`, L(2, 0.85)]]} />
      </Win>
      <Win from={L(3)}>
        <EqSplit x={1000} y={730} parts={[[T`8 + 24`, L(3, 0.3)], [T`= 32`, L(4, 0.1)]]} lastColor={OK} size={72} />
      </Win>
      <Confetti x={1620} y={640} start={end} seed={32} />
      <Badge x={1640} y={640} value="32" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const kinds: [string, number, string][] = [['corner', 3, OK], ['edge', 2, AMB], ['face', 1, VIO], ['inside', 0, GREY]];
  return (
    <>
      <Win from={0} to={L(2) + 400}>
        {kinds.map(([name, n, col], i) => {
          const x = 220 + i * 430;
          return (
            <React.Fragment key={name}>
              <MiniCube x={x} y={500} faces={n} start={L(0, 0.2 + i * 0.16)} a={96} ring={i < 2 ? L(1, 0.15 + i * 0.15) : undefined} />
              <Label x={x + 72} y={585} start={L(0, 0.25 + i * 0.16)} size={56} color={col} weight={900}>{name}</Label>
            </React.Fragment>
          );
        })}
        <Label x={960} y={700} start={L(1, 0.5)} size={64} color={GRN} weight={900}>corners + edges = 2 or more</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun with it!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-where': Where,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the plain painted 4x4... box with cut lines and one loose cube tagged "?". No numbers, no highlight.
export const Thumb: React.FC = () => {
  const pose: Pose = { a: 60, ox: 0, oy: 560 };
  const loose: Pose = { a: 84, ox: 480, oy: 160 };
  const lq = quads([0, 1, 0, 1, 0, 1]);
  const fc = pts(loose, lq.front).split(' ').map((s) => s.split(',').map(Number));
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Coated', <span key="u" style={{ color: VIO }}>Twice?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <svg width={660} height={600} style={{ position: 'absolute', left: -20, top: 20, overflow: 'visible' }}>
          <g>
            {FACE_KEYS.map((k) => <polygon key={k} points={pts(pose, quads(boxOf(DIMS))[k])} fill={NEU} />)}
            {FACE_KEYS.map((k) => <polygon key={`p${k}`} points={pts(pose, quads(boxOf(DIMS))[k])} fill={VIO} fillOpacity={0.55} />)}
            {gridLines(boxOf(DIMS)).map(([a, b], i) => <line key={i} x1={pt(pose, a)[0]} y1={pt(pose, a)[1]} x2={pt(pose, b)[0]} y2={pt(pose, b)[1]} stroke="#fff" strokeOpacity={0.8} strokeWidth={3} />)}
            {FACE_KEYS.map((k) => <polygon key={`o${k}`} points={pts(pose, quads(boxOf(DIMS))[k])} fill="none" stroke="#6a5bd0" strokeWidth={6} strokeLinejoin="round" />)}
            {FACE_KEYS.map((k) => <polygon key={`l${k}`} points={pts(loose, lq[k])} fill={k === 'front' ? NEU : '#dde1ea'} stroke="#8d96ab" strokeWidth={6} strokeLinejoin="round" />)}
            <text x={(fc[0][0] + fc[2][0]) / 2} y={(fc[0][1] + fc[2][1]) / 2 + 30} textAnchor="middle" fontSize={84} fontWeight={900} fill={AMB} fontFamily="Nunito, sans-serif">?</text>
          </g>
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
