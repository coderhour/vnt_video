import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-box-84-outer-cubes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const RED = C.red;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- oblique box renderer: front face undistorted (x across, y up), length z goes back to the right ----------
type P3 = (x: number, y: number, z: number) => [number, number];
const mkO = (s: number, ox: number, oy: number, kx = 0.55, ky = 0.38): P3 => (x, y, z) => [ox + x * s + z * kx * s, oy - y * s - z * ky * s];
const pts = (P: P3, a: number[][]) => a.map(([x, y, z]) => P(x, y, z).map((v) => v.toFixed(1)).join(',')).join(' ');

type Kind = 'blue' | 'neutral' | 'violet' | 'red' | 'glass';
const KC: Record<Kind, { f: string; t: string; r: string; st: string }> = {
  blue: { f: '#6aa5f8', t: '#a9c9fc', r: '#4f86e0', st: '#1f4fa8' },
  neutral: { f: '#eef1f8', t: '#f6f8fc', r: '#d3d9e8', st: '#7d8598' },
  violet: { f: '#a894ff', t: '#c5b8ff', r: '#8a72f2', st: '#5f46e0' },
  red: { f: '#f7a3a3', t: '#fac4c4', r: '#ee7d7d', st: '#c02a2a' },
  glass: { f: 'rgba(123,97,255,0.10)', t: 'rgba(123,97,255,0.10)', r: 'rgba(123,97,255,0.10)', st: '#5f46e0' },
};
type CellSpec = Kind | { k: Kind; dx?: number; dy?: number; op?: number; glow?: string };

type SlabProps = {
  P: P3; w: number; h: number; t: number; x0?: number; y0?: number; z0?: number; kind?: Kind; cell?: (i: number, j: number) => CellSpec;
  grid?: boolean; sideGrid?: boolean; zig?: boolean; op?: number; sw?: number; frontOnly?: boolean; sop?: number;
};
/** One slab (or a whole box): front face as a w × h grid of cells, top and right faces behind it. */
const Slab: React.FC<SlabProps> = ({ P, w, h, t, x0 = 0, y0 = 0, z0 = 0, kind = 'neutral', cell, grid = true, sideGrid = false, zig = false, op = 1, sw = 2.5, sop = 1 }) => {
  const K = KC[kind];
  const top = [[x0, y0 + h, z0], [x0 + w, y0 + h, z0], [x0 + w, y0 + h, z0 + t], [x0, y0 + h, z0 + t]];
  const right = [[x0 + w, y0, z0], [x0 + w, y0, z0 + t], [x0 + w, y0 + h, z0 + t], [x0 + w, y0 + h, z0]];
  const L = (a: number[], b: number[], k: string) => {
    const [x1, y1] = P(a[0], a[1], a[2]);
    const [x2, y2] = P(b[0], b[1], b[2]);
    return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={K.st} strokeWidth={1.6} opacity={0.7} />;
  };
  const side: React.ReactNode[] = [];
  if (sideGrid) {
    for (let i = 1; i < w; i++) side.push(L([x0 + i, y0 + h, z0], [x0 + i, y0 + h, z0 + t], `a${i}`));
    for (let k = 1; k < t; k++) side.push(L([x0, y0 + h, z0 + k], [x0 + w, y0 + h, z0 + k], `b${k}`), L([x0 + w, y0, z0 + k], [x0 + w, y0 + h, z0 + k], `c${k}`));
    for (let j = 1; j < h; j++) side.push(L([x0 + w, y0 + j, z0], [x0 + w, y0 + j, z0 + t], `d${j}`));
  }
  const zm = z0 + t / 2;
  const zz = (n: number, a: (k: number) => number[]) => Array.from({ length: n + 1 }, (_, k) => a(k));
  const band = zig ? (() => {
    const N = 6, d = 0.13;
    const topLo = zz(N, (k) => [x0 + (w * k) / N, y0 + h, zm - d + (k % 2 ? 0.1 : -0.1)]);
    const topHi = zz(N, (k) => [x0 + (w * (N - k)) / N, y0 + h, zm + d + ((N - k) % 2 ? 0.1 : -0.1)]);
    const rLo = zz(N, (k) => [x0 + w, y0 + (h * k) / N, zm - d + (k % 2 ? 0.1 : -0.1)]);
    const rHi = zz(N, (k) => [x0 + w, y0 + (h * (N - k)) / N, zm + d + ((N - k) % 2 ? 0.1 : -0.1)]);
    return [[...topLo, ...topHi], [...rLo, ...rHi]];
  })() : null;
  const cells: React.ReactNode[] = [];
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const spec = cell ? cell(i, j) : kind;
      const o = typeof spec === 'string' ? { k: spec } : spec;
      const C2 = KC[o.k];
      const yy = h - 1 - j; // j = 0 is the top row
      cells.push(
        <polygon key={`${i},${j}`} points={pts(P, [[x0 + i, y0 + yy, z0], [x0 + i + 1, y0 + yy, z0], [x0 + i + 1, y0 + yy + 1, z0], [x0 + i, y0 + yy + 1, z0]])}
          fill={C2.f} stroke={grid || o.k !== kind ? C2.st : 'none'} strokeWidth={sw} strokeLinejoin="round" opacity={o.op ?? 1}
          transform={o.dx || o.dy ? `translate(${o.dx ?? 0} ${o.dy ?? 0})` : undefined} style={o.glow ? { filter: `drop-shadow(0 0 10px ${o.glow})` } : undefined} />,
      );
    }
  }
  const gl = kind === 'glass';
  return (
    <g opacity={op}>
      <g opacity={sop}>
        <polygon points={pts(P, right)} fill={K.r} stroke={K.st} strokeWidth={sw} strokeLinejoin="round" />
        <polygon points={pts(P, top)} fill={K.t} stroke={K.st} strokeWidth={sw} strokeLinejoin="round" />
        {side}
      </g>
      {band?.map((b, i) => <polygon key={i} points={pts(P, b)} fill="#fff" stroke="#3a3a3a" strokeWidth={3} strokeLinejoin="round" />)}
      {gl ? <polygon points={pts(P, [[x0, y0, z0], [x0 + w, y0, z0], [x0 + w, y0 + h, z0], [x0, y0 + h, z0]])} fill={K.f} stroke={K.st} strokeWidth={sw} /> : cells}
    </g>
  );
};

const Svg: React.FC<{ children: React.ReactNode; op?: number }> = ({ children, op = 1 }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>{children}</svg>
);

// ---------- text building blocks ----------
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Eq: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x = 980, y, start, end = INF, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** An equation whose parts appear one at a time (a total shows only when it is said). */
const EqParts: React.FC<{ x?: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x = 980, y, parts, size = 60, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 10, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 ? color : C.ink} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1, pop(f, start))})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 16}px)` }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Hi: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b = INF, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b, 14));
  return <span style={{ background: `rgba(12,194,129,${0.22 * o})`, borderRadius: 8, padding: '0 4px', fontWeight: o > 0.3 ? 800 : 700 }}>{children}</span>;
};

const NB = '\u00a0';
const QCard: React.FC<{ x: number; y: number; w: number; start?: number; variant?: boolean; hi?: number }> = ({ x, y, w, start = 0, variant = false, hi = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      A solid box {variant ? `4${NB}×${NB}5${NB}×${NB}n` : `3${NB}×${NB}4${NB}×${NB}n`} is built from unit cubes. Exactly <Hi a={hi}>{variant ? '138' : '84'} of the cubes are on the surface</Hi> of the box. What is n?
    </div>
  );
};
const CH = ['4', '5', '6', '7', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; win?: number; winStart?: number }> = ({ x, y, start = 0, win, winStart = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const g = win === i && f >= winStart;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: g ? OK : C.card, color: g ? '#fff' : C.ink, borderRadius: 18, padding: '6px 20px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- figures ----------
const LOFF = 5.3; // off-scale length of the n edge, in cube edges (nearest choice 5, never 8)
/** Edge labels for a w × h × len box. */
const Edges: React.FC<{ P: P3; w: number; h: number; len: number; a: string; b: string; c: string; start: number; end?: number; size?: number }> = ({ P, w, h, len, a, b, c, start, end = INF, size = 56 }) => {
  const [x1, y1] = P(w / 2, 0, 0);
  const [x2, y2] = P(0, h / 2, 0);
  const [x3, y3] = P(w, 0, len / 2);
  return (
    <>
      <Label x={x1} y={y1 + 6} start={start} end={end} size={size} color={VIO}>{a}</Label>
      <Label x={x2 - 46} y={y2 - 34} start={start} end={end} size={size} color={VIO}>{b}</Label>
      <Label x={x3 + 34} y={y3 + 6} start={start} end={end} size={size} color={VIO}>{c}</Label>
    </>
  );
};

/** The whole off-scale box, grid on the front only. */
const WholeBox: React.FC<{ P: P3; w: number; h: number; kind?: Kind; len?: number; op?: number }> = ({ P, w, h, kind = 'blue', len = LOFF, op = 1 }) => (
  <Svg op={op}><Slab P={P} w={w} h={h} t={len} kind={kind} zig /></Svg>
);

type SlabSpec = { z: number; kind: Kind; cell?: (i: number, j: number) => CellSpec; op?: number };
/** Slices fanned out along z, drawn back to front. */
const Slices: React.FC<{ P: P3; w: number; h: number; t: number; slabs: SlabSpec[]; op?: number }> = ({ P, w, h, t, slabs, op = 1 }) => (
  <Svg op={op}>
    {[...slabs].sort((a, b) => b.z - a.z).map((s, i) => <Slab key={i} P={P} w={w} h={h} t={t} z0={s.z} kind={s.kind} cell={s.cell} op={s.op} />)}
  </Svg>
);
const ringCell = (w: number, h: number, hide = true) => (i: number, j: number): CellSpec =>
  hide && i >= 1 && i <= w - 2 && j >= 1 && j <= h - 2 ? 'violet' : 'blue';

// layouts shared by the question scenes: figure left, card right
const QP = mkO(62, 110, 600);
const QX = 640, QW = 1220;

const Dots: React.FC<{ P: P3; z: number; start: number; end?: number }> = ({ P, z, start, end = INF }) => {
  const [x, y] = P(3, 0, z);
  return <Label x={x + 50} y={y + 8} start={start} end={end} size={72} weight={900} color={C.muted}>…</Label>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mkO(80, 300, 700, 0.55 + 0.05 * Math.sin(f / 22), 0.38);
  return (
    <>
      <WholeBox P={P} w={3} h={4} />
      <Label x={P(3, 0, LOFF / 2)[0] + 60} y={P(3, 0, LOFF / 2)[1] + 20} start={20} size={72} color={VIO}>n = ?</Label>
      <Label x={60} y={140} start={0} size={48} color={C.muted} center={false}>not to scale</Label>
      <Chip x={1100} y={420} start={24} color={VIO} size={72} soft>How long?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 6, 26);
  const P = mkO(lerp(80, 62, k), lerp(300, 110, k), lerp(700, 600, k), 0.55, 0.38);
  const L = (i: number) => at(scene, i);
  return (
    <>
      <WholeBox P={P} w={3} h={4} />
      <Label x={60} y={140} start={0} size={48} color={C.muted} center={false}>not to scale</Label>
      <QCard x={QX} y={110} w={QW} start={L(1)} hi={L(2)} />
      <Edges P={P} w={3} h={4} len={LOFF} a="3" b="4" c="n" start={L(1) + 10} />
      <Chip x={QX} y={470} start={L(2)} color={C.primary} size={56}>84 on the surface</Chip>
      <ChoiceRow x={QX} y={610} start={L(3)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const P = mkO(120, 120, 760, 0.55, 0.38);
  const L1 = at(scene, 0, 0.0), L2 = at(scene, 1);
  const [cx, cy] = P(0.5, 2.5, 0);
  const [mx, my] = P(1.5, 1.5, 0);
  return (
    <>
      <Svg><Slab P={P} w={3} h={3} t={3} kind="blue" sideGrid zig={false} cell={(i, j) => (i === 0 && j === 0 ? { k: 'blue', glow: AMB } : 'blue')} /></Svg>
      <Chip x={820} y={190} start={L1 + 20} color={C.blue} size={52}>surface: a face is outside</Chip>
      <MidCube P={P} cx={mx} cy={my} start={L2} />
      <Chip x={820} y={470} start={L2 + 6} color={VIO} size={52}>hidden: inside</Chip>
      <Chip x={820} y={620} start={at(scene, 1, 0.55)} color={C.ink} size={52} soft>84 = surface cubes only</Chip>
    </>
  );
};
/** The centre cube of the 3 × 3 × 3 cube, lifted out and shown on its own. */
const MidCube: React.FC<{ P: P3; cx: number; cy: number; start: number }> = ({ P, cx, cy, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const e = ease(f, start, 18);
  const Q = mkO(110, 1330, 560);
  return (
    <>
      <Svg op={e}>
        <circle cx={cx} cy={cy} r={22} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="6 6" />
        <line x1={cx + 24} y1={cy} x2={1320} y2={562} stroke={VIO} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" />
        <Slab P={Q} w={1} h={1} t={1} kind="violet" sideGrid={false} />
      </Svg>
    </>
  );
};

// ---------- try1 / try2 ----------
const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => {
  const w = variant ? 4 : 3, h = variant ? 5 : 4;
  const s = variant ? 56 : 62;
  const P = mkO(s, 110, variant ? 640 : 600, 0.55, 0.38);
  return (
    <>
      <WholeBox P={P} w={w} h={h} />
      <Label x={60} y={140} start={0} size={48} color={C.muted} center={false}>not to scale</Label>
      <Edges P={P} w={w} h={h} len={LOFF} a={String(w)} b={String(h)} c="n" start={0} />
      <QCard x={QX} y={110} w={QW} variant={variant} />
      {!variant && <ChoiceRow x={QX} y={470} />}
      <Countdown scene={scene} seconds={5} x={1620} y={580} tick={TICK} />
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => <PauseQ scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} variant />;

// ---------- solution 1 ----------
const SP = mkO(85, 110, 700, 0.55, 0.38);
const T = 0.45;
const zs = (e: number, last = true) => [0, 1, 2, 3].map((k) => (k === 3 && last ? (2 * lerp(T, 1.5, e)) + lerp(0, 1.4, e) : k * lerp(T, 1.5, e)));
const SolEnds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, 14, 50);
  const z = zs(e);
  const L = (i: number, t = 0) => at(scene, i, t);
  const endsOn = f >= L(2, 0.35);
  const slabs: SlabSpec[] = [0, 1, 2, 3].map((k) => ({ z: z[k], kind: endsOn && (k === 0 || k === 3) ? 'blue' : 'neutral' }));
  const hot = f >= L(1) && f < L(2);
  slabs[0] = { ...slabs[0], cell: hot ? () => ({ k: 'neutral', glow: AMB }) : undefined };
  const [dx, dy] = SP(3, 0, z[2] + T + (z[3] - z[2] - T) / 2);
  return (
    <>
      <Slices P={SP} w={3} h={4} t={T} slabs={slabs} />
      <Label x={dx + 50} y={dy + 8} start={L(0, 0.55)} size={72} weight={900} color={C.muted}>…</Label>
      <Edges P={SP} w={3} h={4} len={0} a="3" b="4" c="" start={L(1)} end={L(2)} />
      <Eq y={190} start={L(1, 0.3)} end={L(2)} tex="3 \times 4 = 12" />
      <Chip x={980} y={330} start={L(1, 0.65)} color={C.blue} size={56}>n slices</Chip>
      <Chip x={980} y={190} start={L(2, 0.3)} color={C.blue} size={52}>both ends: all 12 on the surface</Chip>
      <EqParts y={460} parts={[['12', L(3, 0.1)], ['+\\,12', L(3, 0.3)], ['=\\,24', L(3, 0.62)]]} color={C.blue} />
    </>
  );
};

const MP = mkO(100, 130, 720, 0.55, 0.38);
const SolMiddle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const peel = ease(f, L(1, 0.12), 26);
  const cell = (i: number, j: number): CellSpec => {
    const inner = i === 1 && j >= 1 && j <= 2;
    if (inner) return f >= L(0, 0.5) ? 'violet' : 'blue';
    const dx = ((i - 1) * 55 + 0) * peel, dy = ((j - 1.5) * 38) * peel;
    return { k: 'blue', dx, dy, op: 1 - 0.65 * peel };
  };
  return (
    <>
      <Svg><Slab P={MP} w={3} h={4} t={0.5} kind="blue" cell={cell} sop={1 - peel} /></Svg>
      <Chip x={980} y={110} start={L(0, 0.2)} color={C.blue} size={52}>ring: surface</Chip>
      <Chip x={980} y={210} start={L(0, 0.55)} color={VIO} size={52}>inside: hidden</Chip>
      <Eq y={330} start={L(1, 0.45)} end={L(2)} tex="3 \to 1" />
      <Eq x={1380} y={330} start={L(1, 0.7)} end={L(2)} tex="4 \to 2" />
      <Eq y={330} start={L(2, 0.0)} tex="1 \times 2 = 2" color={VIO} />
      <Eq y={460} start={L(2, 0.5)} tex="12 - 2 = 10" color={C.blue} />
    </>
  );
};

const TP = mkO(70, 90, 700, 0.55, 0.38);
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const z = zs(1);
  const last = f >= L(3);
  const close = ease(f, L(3, 0.1), 40);
  const slabs: SlabSpec[] = last
    ? Array.from({ length: 8 }, (_, k) => ({ z: k * lerp(1.5, 1, close), kind: (k === 0 || k === 7 ? 'blue' : 'neutral') as Kind, cell: k === 0 || k === 7 ? undefined : ringCell(3, 4) }))
    : [0, 1, 2, 3].map((k) => ({ z: z[k], kind: (k === 0 || k === 3 ? 'blue' : 'neutral') as Kind }));
  const slabsFinal: SlabSpec[] = last ? slabs.map((s, k) => ({ ...s, op: k === 0 || k === 7 ? 1 : 1 })) : slabs;
  return (
    <>
      <Slices P={TP} w={3} h={4} t={last ? 1 : T} slabs={slabsFinal} />
      {!last && <Label x={TP(3, 0, (z[2] + T + z[3]) / 2)[0] + 50} y={TP(3, 0, (z[2] + T + z[3]) / 2)[1] + 8} start={0} size={72} weight={900} color={C.muted}>…</Label>}
      <Chip x={980} y={556} start={L(1, 0.35)} color={C.blue} size={48}>10 per middle slice</Chip>
      <EqParts y={110} parts={[['84', L(0, 0.0)], ['-\\,24', L(0, 0.3)], ['=\\,60', L(0, 0.7)]]} />
      <EqParts y={220} parts={[['60', L(1, 0.0)], ['\\div\\,10', L(1, 0.3)], ['=\\,6', L(1, 0.7)]]} />
      <EqParts y={330} parts={[['6', L(2, 0.0)], ['+\\,2', L(2, 0.3)]]} />
      <Chip x={1380} y={332} start={L(2, 0.6)} color={VIO} size={52} soft>n = ?</Chip>
      <Eq y={440} start={L(3, 0.05)} tex="n = 8" color={OK} size={84} />
      <ChoiceRow x={980} y={650} start={0} win={4} winStart={L(3, 0.15)} />
      <Chime start={L(3, 0.35)} />
    </>
  );
};

// ---------- solution 2 ----------
const GP = mkO(75, 150, 700, 0.55, 0.38);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const glass = ease(f, L(2, 0.0), 24);
  const sides = f >= L(2, 0.5);
  const m1 = (x: number, y: number, k: string) => <Label key={k} x={x} y={y} start={L(2, 0.5)} end={L(3, 0.0)} size={52} color={VIO}>−1</Label>;
  const [a1x, a1y] = GP(0.5, 0, 0), [a2x, a2y] = GP(2.5, 0, 0);
  const [b1x, b1y] = GP(0, 0.5, 0), [b2x, b2y] = GP(0, 3.5, 0);
  const [c1x, c1y] = GP(3, 0, 0.5), [c2x, c2y] = GP(3, 0, LOFF - 0.5);
  const inner = glass > 0.01;
  return (
    <>
      {inner && <Svg op={glass}><Slab P={GP} w={1} h={2} x0={1} y0={1} z0={1} t={LOFF - 2} kind="violet" /></Svg>}
      <Svg op={1}><Slab P={GP} w={3} h={4} t={LOFF} kind={glass > 0.5 ? 'glass' : 'blue'} zig={glass < 0.5} /></Svg>
      <Edges P={GP} w={3} h={4} len={LOFF} a="3" b="4" c="n" start={0} end={L(2, 0.5)} />
      {sides && (
        <>
          {m1(a1x, a1y + 6, 'a1')}{m1(a2x, a2y + 6, 'a2')}
          {m1(b1x - 70, b1y - 36, 'b1')}{m1(b2x - 70, b2y - 36, 'b2')}
          {m1(c1x + 80, c1y + 24, 'c1')}{m1(c2x + 60, c2y + 4, 'c2')}
        </>
      )}
      <Eq y={100} start={L(1, 0.3)} tex="3 \times 4 \times n = 12n" end={L(5)} />
      <EqParts y={200} parts={[['1 \\times 2', L(3, 0.2)], ['\\times (n - 2)', L(3, 0.5)], ['= 2n - 4', L(3, 0.75)]]} color={VIO} end={L(5)} />
      <Eq y={300} start={L(4, 0.15)} tex="12n - 2n = 10n" end={L(5)} />
      <EqParts y={410} parts={[['12n - (2n - 4)', L(4, 0.68)], ['= 10n + 4', L(4, 0.84)]]} color={C.blue} end={L(5)} />
      <Chip x={1500} y={304} start={L(4, 0.66)} end={L(5)} color={AMB} size={48}>+4 back</Chip>
      <Eq y={100} start={L(5, 0.0)} tex="10n + 4 = 84" end={L(7)} />
      <Eq y={210} start={L(5, 0.35)} tex="10n = 80" end={L(7)} />
      <Eq y={320} start={L(5, 0.65)} tex="n = 8" color={OK} end={L(7)} size={72} />
      <Eq y={430} start={L(6, 0.1)} tex="12 \times 8 = 96" end={L(7)} />
      <Eq y={520} start={L(6, 0.4)} tex="2 \times 6 = 12" end={L(7)} />
      <Eq y={610} start={L(6, 0.7)} tex="96 - 12 = 84" end={L(7)} />
      <Chip x={980} y={420} start={L(7, 0.3)} color={C.primary} size={56}>one equation</Chip>
      <Eq y={190} start={L(7, 0.0)} tex="12n - (2n - 4) = 84" end={INF} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; letter: string; children: React.ReactNode }> = ({ y, start, letter, children }) => (
  <>
    <Card x={960} y={y} w={900} h={150} start={start} />
    <Chip x={990} y={y + 38} start={start + 4} color={RED} size={56}>{letter}</Chip>
    <div style={{ position: 'absolute', left: 1240, top: y + 28 }}>{children}</div>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const z = zs(1);
  const flash = f >= L(2, 0.3) && f < L(3) ? 0.55 + 0.45 * Math.sin((f - L(2)) / 4) : 0;
  const slabs: SlabSpec[] = [0, 1, 2, 3].map((k) => ({ z: z[k], kind: (k === 0 || k === 3) && flash > 0 ? 'red' : 'neutral' }));
  return (
    <>
      <Slices P={TP} w={3} h={4} t={T} slabs={slabs} />
      <Label x={TP(3, 0, (z[2] + T + z[3]) / 2)[0] + 50} y={TP(3, 0, (z[2] + T + z[3]) / 2)[1] + 8} start={0} size={72} weight={900} color={C.muted}>…</Label>
      <TrapCard y={110} start={L(0)} letter="D"><Fade s={L(0, 0.3)}><Tex tex="12n = 84" size={64} /></Fade></TrapCard>
      <TrapCard y={290} start={L(1)} letter="7 long"><Fade s={L(1, 0.4)}><Tex tex="84 - 10 = 74" size={64} color={RED} /></Fade></TrapCard>
      <TrapCard y={470} start={L(2)} letter="C"><Fade s={L(2, 0.3)}><span style={{ fontSize: 52, fontWeight: 800 }}>6 middle slices, no ends</span></Fade></TrapCard>
      <TrapCard y={650} start={L(3)} letter="A  B"><Fade s={L(3, 0.45)}><Tex tex="44 \qquad 54" size={64} color={RED} /></Fade></TrapCard>
    </>
  );
};
const Fade: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, s, 8) }}>{children}</div>;
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const P = mkO(56, 110, 640, 0.55, 0.38);
  return (
    <>
      <WholeBox P={P} w={4} h={5} />
      <Label x={60} y={140} start={0} size={48} color={C.muted} center={false}>not to scale</Label>
      <QCard x={QX} y={110} w={QW} variant hi={at(scene, 1)} />
      <Edges P={P} w={4} h={5} len={LOFF} a="4" b="5" c="n" start={8} />
    </>
  );
};

const VP = mkO(70, 90, 740, 0.55, 0.38);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const z = zs(1);
  const one = f >= L(1);
  const peel = ease(f, L(1, 0.15), 26);
  const cell = (i: number, j: number): CellSpec => {
    const inner = i >= 1 && i <= 2 && j >= 1 && j <= 3;
    if (inner) return f >= L(1, 0.2) ? 'violet' : 'blue';
    return { k: 'blue', dx: (i - 1.5) * 50 * peel, dy: (j - 2) * 34 * peel, op: 1 - 0.65 * peel };
  };
  const slabs: SlabSpec[] = [0, 1, 2, 3].map((k) => ({ z: z[k], kind: (k === 0 || k === 3 ? 'blue' : 'neutral') as Kind }));
  const dotsAt = VP(4, 0, (z[2] + T + z[3]) / 2);
  return (
    <>
      {!one && <Slices P={VP} w={4} h={5} t={T} slabs={slabs} />}
      {!one && <Label x={dotsAt[0] + 50} y={dotsAt[1] + 8} start={0} size={72} weight={900} color={C.muted}>…</Label>}
      {one && <Svg><Slab P={mkO(86, 190, 760, 0.55, 0.38)} w={4} h={5} t={0.5} kind="blue" cell={cell} sop={1 - peel} /></Svg>}
      <EqParts y={100} parts={[['4 \\times 5', L(0, 0.35)], ['=\\,20', L(0, 0.5)]]} />
      <EqParts y={200} parts={[['20', L(0, 0.7)], ['+\\,20', L(0, 0.8)], ['=\\,40', L(0, 0.9)]]} color={C.blue} />
      <Eq y={340} start={L(1, 0.4)} end={L(3)} tex="4 \to 2, \quad 5 \to 3" />
      <Eq y={450} start={L(1, 0.75)} end={L(3)} tex="2 \times 3 = 6" color={VIO} />
      <Eq y={560} start={L(2, 0.3)} end={L(3)} tex="20 - 6 = 14" color={C.blue} />
      <Eq y={340} start={L(3, 0.0)} tex="138 - 40 = 98" />
      <Eq y={450} start={L(3, 0.6)} tex="98 \div 14 = 7" />
      <Eq y={560} start={L(4, 0.35)} tex="7 + 2" />
      <Eq y={680} start={L(5, 0.0)} tex="n = 9" color={OK} size={84} />
      <Chime start={L(5, 0.4)} />
    </>
  );
};

// ---------- recap ----------
const Loaf: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  return (
    <Svg op={o}>
      <g transform="translate(1000 420)">
        <path d="M0,150 Q0,0 160,0 L560,0 Q720,0 720,150 L720,230 L0,230 Z" fill="#d9a05b" stroke="#8a5a1e" strokeWidth={6} />
        {[1, 2, 3, 4, 5].map((i) => <line key={i} x1={i * 120} y1={10} x2={i * 120} y2={230} stroke="#8a5a1e" strokeWidth={5} strokeLinecap="round" />)}
      </g>
    </Svg>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const z = zs(1);
  const slabs: SlabSpec[] = [0, 1, 2, 3].map((k) => ({ z: z[k], kind: (k === 0 || k === 3 ? 'blue' : 'neutral') as Kind, cell: k === 1 || k === 2 ? ringCell(3, 4) : undefined }));
  const glass = f < L(1);
  const sign = L(2, 0.55);
  return (
    <>
      {glass ? (
        <>
          <Svg><Slab P={GP} w={1} h={2} x0={1} y0={1} z0={1} t={LOFF - 2} kind="violet" /></Svg>
          <Svg><Slab P={GP} w={3} h={4} t={LOFF} kind="glass" /></Svg>
        </>
      ) : (
        <>
          <Slices P={TP} w={3} h={4} t={T} slabs={slabs} />
          <Label x={TP(3, 0, (z[2] + T + z[3]) / 2)[0] + 50} y={TP(3, 0, (z[2] + T + z[3]) / 2)[1] + 8} start={L(1)} size={72} weight={900} color={C.muted}>…</Label>
        </>
      )}
      <Label x={1400} y={180} start={L(0, 0.3)} end={L(1)} size={56} weight={900} color={VIO}>The hidden cubes form</Label>
      <Label x={1400} y={260} start={L(0, 0.45)} end={L(1)} size={56} weight={900} color={VIO}>a smaller box.</Label>
      <Label x={1360} y={180} start={L(1, 0.2)} end={L(2)} size={56} weight={900} color={C.blue}>Full ends + rings</Label>
      <Label x={1360} y={260} start={L(1, 0.5)} end={L(2)} size={56} weight={900} color={C.blue}>in the middle</Label>
      <Loaf start={L(2, 0.0)} end={sign + 4} />
      <SignOff start={sign} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ends': SolEnds,
  'sol1-middle': SolMiddle,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale box with edges 3, 4, ?. No cube lines along the length, no answer.
export const Thumb: React.FC = () => {
  const P = mkO(86, 80, 520, 0.55, 0.38);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Missing', <span key="u" style={{ color: RED }}>Edge?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg width={660} height={660} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Slab P={P} w={3} h={4} t={LOFF} kind="blue" zig />
        </svg>
        <Label x={P(1.5, 0, 0)[0]} y={P(1.5, 0, 0)[1] + 8} start={-20} size={60} color={VIO}>3</Label>
        <Label x={P(0, 2, 0)[0] - 40} y={P(0, 2, 0)[1] - 36} start={-20} size={60} color={VIO}>4</Label>
        <Label x={P(3, 0, LOFF / 2)[0] + 40} y={P(3, 0, LOFF / 2)[1] + 4} start={-20} size={72} color={RED} weight={900}>?</Label>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
