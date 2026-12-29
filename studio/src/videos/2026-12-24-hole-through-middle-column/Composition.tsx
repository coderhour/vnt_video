import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hole-through-middle-column';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const WALLC = { floor: OK, ceiling: AMB, left: BLU, right: VIO };

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of a word (words.json token, hyphens kept) in line i. */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [t, fr] of (WORDS as unknown as Words)[`${s.id}:${i}`]) if (t === w && seen++ === nth) return s.lines[i].from + fr + off;
  throw new Error(`word "${w}" (#${nth}) not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- 3D cube renderer (perspective camera; x right, y up, z toward the viewer: front = largest z) ----------
type Cam = { yaw: number; pitch: number; dist: number };
const SIDE: Cam = { yaw: 32, pitch: 24, dist: 14 };
const FRONT: Cam = { yaw: 0, pitch: 0, dist: 3 };
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ yaw: lerp(a.yaw, b.yaw, t), pitch: lerp(a.pitch, b.pitch, t), dist: 1 / lerp(1 / a.dist, 1 / b.dist, t) });
/** The same view, `deg` further around: 180 = from the back. */
const turn = (c: Cam, deg: number): Cam => ({ ...c, yaw: c.yaw + deg });
type V3 = [number, number, number];
const camPos = (c: Cam): V3 => {
  const y = (c.yaw * Math.PI) / 180, p = (c.pitch * Math.PI) / 180;
  return [c.dist * Math.sin(y) * Math.cos(p), c.dist * Math.sin(p), c.dist * Math.cos(y) * Math.cos(p)];
};
/** Projects a point given relative to the cube's center; s = px per unit at the center. */
const proj = (c: Cam, s: number, ox: number, oy: number) => {
  const y = (c.yaw * Math.PI) / 180, p = (c.pitch * Math.PI) / 180;
  const pos = camPos(c);
  return (v: V3): [number, number] => {
    const depth = c.dist - (v[0] * pos[0] + v[1] * pos[1] + v[2] * pos[2]) / c.dist;
    const k = (s * c.dist) / depth;
    return [
      ox + k * (v[0] * Math.cos(y) - v[2] * Math.sin(y)),
      oy - k * (-v[0] * Math.sin(y) * Math.sin(p) + v[1] * Math.cos(p) - v[2] * Math.cos(y) * Math.sin(p)),
    ];
  };
};
/** One unit square: cell + outward direction. `inner` = it faces the hole. */
type Face = { x: number; y: number; z: number; d: V3; inner: boolean };
type Loose = { x: number; y: number; z: number; col: string };
const DIRS: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const mixHex = (a: string, b: string, t: number) => {
  const p = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(p(a, i) * (1 - t) + p(b, i) * t).toString(16).padStart(2, '0')).join('');
};
const lit = (h: string, d: V3) => (d[1] > 0 ? mixHex(h, '#ffffff', 0.3) : d[0] ? mixHex(h, '#000000', 0.14) : d[1] < 0 ? mixHex(h, '#000000', 0.2) : h);
const WOOD = '#f3dfb8';
const INNER = '#b89a6a';
const inHole = (n: number, h: number, x: number, y: number) => h > 0 && Math.abs(x - (n - 1) / 2) < h / 2 && Math.abs(y - (n - 1) / 2) < h / 2;

const Cube: React.FC<{
  n?: number; hole?: number; cam?: Cam; s: number; ox: number; oy: number; gap?: number; layers?: (z: number) => number;
  col?: (f: Face) => string | undefined; loose?: Loose[]; W?: number; H?: number; op?: number;
}> = ({ n = 3, hole = 1, cam = SIDE, s, ox, oy, gap = 0, layers, col, loose = [], W = 1920, H = 1080, op = 1 }) => {
  const P = proj(cam, s, ox, oy);
  const eye = camPos(cam);
  const m = (n - 1) / 2;
  const cells: { x: number; y: number; z: number; c: V3; loose?: string; op: number }[] = [];
  for (const z of range(n)) for (const x of range(n)) for (const y of range(n)) {
    if (!inHole(n, hole, x, y)) cells.push({ x, y, z, c: [x - m, y - m, (z - m) * (1 + gap)], op: layers ? layers(z) : 1 });
  }
  loose.forEach((l) => cells.push({ x: l.x, y: l.y, z: l.z, c: [l.x - m, l.y - m, l.z - m], loose: l.col, op: 1 }));
  const far = (c: V3) => Math.abs(c[0] - eye[0]) + Math.abs(c[1] - eye[1]) + Math.abs(c[2] - eye[2]);
  cells.sort((a, b) => far(b.c) - far(a.c)); // a cube can only hide cubes farther along every axis
  return (
    <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
      <defs>
        <pattern id="hatch" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={16} height={16} fill="#d9dce6" /><rect width={6} height={16} fill="#9aa1b2" />
        </pattern>
      </defs>
      {cells.map((k, i) => k.op > 0 && (
        <g key={i} opacity={k.op}>
          {DIRS.map((d, j) => {
            const nx = k.x + d[0], ny = k.y + d[1], nz = k.z + d[2];
            const inside = [nx, ny, nz].every((v) => v >= 0 && v < n);
            const inner = inside && inHole(n, hole, nx, ny);
            if (!k.loose && inside && !inner && !(d[2] && gap > 0)) return null;
            const ce: V3 = [k.c[0] + d[0] / 2, k.c[1] + d[1] / 2, k.c[2] + d[2] / 2];
            if ((eye[0] - ce[0]) * d[0] + (eye[1] - ce[1]) * d[1] + (eye[2] - ce[2]) * d[2] <= 0) return null;
            const u: V3 = d[0] ? [0, 0.5, 0] : [0.5, 0, 0];
            const v: V3 = d[2] ? [0, 0.5, 0] : [0, 0, 0.5];
            const pts = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => P([ce[0] + a * u[0] + b * v[0], ce[1] + a * u[1] + b * v[1], ce[2] + a * u[2] + b * v[2]]).map((q) => q.toFixed(1)).join(',')).join(' ');
            const own = k.loose ?? col?.({ x: k.x, y: k.y, z: k.z, d, inner });
            const fill = own === 'hatch' ? 'url(#hatch)' : lit(own ?? (inner ? INNER : WOOD), d);
            return <polygon key={j} points={pts} fill={fill} stroke="#5d4c2e" strokeWidth={2.4} strokeLinejoin="round" />;
          })}
        </g>
      ))}
    </svg>
  );
};
const COLUMN = (dz: number, col = WOOD): Loose[] => range(3).map((z) => ({ x: 1, y: 1, z: z + dz, col }));
/** Which tunnel wall an inner square belongs to (its outward direction points into the hole). */
const wallOf = (f: Face): keyof typeof WALLC => (f.d[1] > 0 ? 'floor' : f.d[1] < 0 ? 'ceiling' : f.d[0] > 0 ? 'left' : 'right');

// ---------- text building blocks ----------
type Part = [string | React.ReactNode, number, string?];
/** Parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; end?: number }> = ({ x, y, parts, size = 64, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: c ?? C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={c ?? C.ink} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center, soft, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
/** A row of unit squares, each popping in at its own frame. */
const Squares: React.FC<{ x: number; y: number; starts: number[]; color: string; size?: number; group?: number }> = ({ x, y, starts, color, size = 52, group = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {starts.map((st, i) => f >= st && (
        <div key={i} style={{ position: 'absolute', left: x + i * size + Math.floor(i / group) * 26, top: y, width: size, height: size, boxSizing: 'border-box', background: color, border: '3px solid #fff', borderRadius: 8, transform: `scale(${Math.min(1, pop(f, st))})`, boxShadow: '0 2px 6px rgba(30,40,80,0.2)' }} />
      ))}
    </>
  );
};
/** A 3 x 3 face seen straight on; its center square turns red at `red` and drops out at `drop`. */
const FlatFace: React.FC<{ x: number; y: number; u: number; start: number; end?: number; color?: string; red?: number; drop?: number }> = ({ x, y, u, start, end = INF, color = WOOD, red = -1, drop = -1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = ease(f, drop, 26);
  const sq = (c: number, r: number, fill: string, extra = {}) => <rect key={`${c}${r}`} x={c * u + 4} y={r * u + 4} width={u} height={u} fill={fill} stroke="#5d4c2e" strokeWidth={3} {...extra} />;
  return (
    <svg width={3 * u + 8} height={3 * u + 8} style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {range(9).filter((i) => i !== 4).map((i) => sq(i % 3, Math.floor(i / 3), color))}
      <rect x={u + 4} y={u + 4} width={u} height={u} fill="#fff" stroke={C.muted} strokeWidth={3} strokeDasharray="8 6" />
      {k < 1 && <g opacity={1 - k} transform={`translate(0 ${k * u * 1.6})`}>{sq(1, 1, mixHex(WOOD, RED, ease(f, red, 8)))}</g>}
    </svg>
  );
};

// ---------- question card + choices ----------
const Hi: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = INF, b = INF, children }) => {
  const f = useCurrentFrame();
  return <span style={{ background: `rgba(12,194,129,${0.24 * ease(f, a, 10) * (1 - ease(f, b, 14))})`, borderRadius: 8 }}>{children}</span>;
};
const cardStyle = (x: number, y: number, w: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36 });
const QCard: React.FC<{ x: number; y: number; w: number; start?: number; hi?: [number, number][] }> = ({ x, y, w, start = -20, hi = [] }) => {
  const f = useCurrentFrame();
  const h = (i: number) => ({ a: hi[i]?.[0], b: hi[i]?.[1] });
  return (
    <div style={{ ...cardStyle(x, y, w), ...fadeUp(f, start, 8) }}>
      A <Hi {...h(0)}>3 by 3 by 3 cube is made of unit cubes</Hi>. <Hi {...h(1)}>The middle column of 3 cubes, from the center of the front face to the center of the back face, is removed</Hi> to make a <Hi {...h(2)}>square hole</Hi>. <Hi {...h(3)}>What is the total surface area of the new solid, inside and out?</Hi>
    </div>
  );
};
const CHOICES = ['52', '54', '62', '64', '66'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; start?: number; right?: number }> = ({ x, y, pulses = [], start = -20, right = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const g = i === 3 && f >= right;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: g ? OK : C.card, color: g ? '#fff' : C.ink, border: `4px solid ${g ? OK : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 54, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const how = wd(scene, 0, 'how');
  const push = 3 * ease(f, wd(scene, 0, 'poke', 0, 3), 34);
  const back = 9 * ease(f, how - 14, 26); // the peg pulls out again
  const gone = f >= how - 14;
  const cam = mixCam({ yaw: 32, pitch: 14, dist: 20 }, { yaw: 11, pitch: 7, dist: 9 }, ease(f, how, 34));
  const s = 112;
  const peg = 3 - push + back;
  return (
    <>
      <div style={{ position: 'absolute', left: 660, top: 170, width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, #ffe27a 0%, rgba(255,226,122,0.5) 45%, rgba(255,226,122,0) 70%)', opacity: ease(f, how, 20) }} />
      <Cube cam={cam} s={s} ox={960} oy={470} loose={[...(gone ? [] : COLUMN(-push)), ...(peg < 6 ? COLUMN(peg, '#7bbf9b') : [])]} />
      <div style={{ position: 'absolute', left: 1400, top: 330, fontSize: 200, lineHeight: 1, fontWeight: 900, color: VIO, opacity: ease(f, how, 8), transform: `scale(${Math.min(1.05, pop(f, how))})` }}>?</div>
    </>
  );
};

// ---------- question / asked / try1 ----------
const QF = { s: 88, ox: 430, oy: 420 };
const QP = proj(SIDE, QF.s, QF.ox, QF.oy);
const isMouth = (f: Face) => f.inner;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = [0, 1, 2].map((k) => wd(scene, 1, 'three', k));
  const L2 = at(scene, 2);
  const mid = wd(scene, 2, 'middle');
  const slide = 3.3 * ease(f, wd(scene, 2, 'three', 0, -8), 30);
  const rem = wd(scene, 2, 'removed');
  const fr = wd(scene, 2, 'front'), bk = wd(scene, 2, 'back');
  const hole = wd(scene, 3, 'square');
  const ins = wd(scene, 3, 'inside'), out = wd(scene, 3, 'out');
  const e = [QP([0, -1.5, 1.5]), QP([1.5, -1.5, 0]), QP([-1.5, 0, 1.5])];
  const off = [[-22, 14], [48, 8], [-42, -30]];
  const a = QP([0, 0, 3.4]), b = QP([0, 0, 1.5]), c = QP([0, 0, -2.6]), d = QP([0, 0, -7.4]);
  const inOn = f >= hole && f < wd(scene, 3, 'tunnel', 0, 24);
  const col = (k: Face) => {
    if (f >= ins && f < out && isMouth(k)) return AMB;
    if (f >= out && f < out + 34 && !k.inner) return '#ffd98a';
    return inOn && isMouth(k) ? AMB : undefined;
  };
  const removedOp = 1 - ease(f, rem, 14);
  return (
    <>
      {/* arrow leaving at the back: behind the solid */}
      {f >= bk - 10 && f < at(scene, 3) && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}><Arrow a={c} b={d} p={ease(f, bk - 10, 14)} /></svg>
      )}
      <Cube {...QF} col={col} loose={f < rem ? COLUMN(slide, f >= mid ? '#ffd07a' : WOOD) : []} />
      {f >= rem && removedOp > 0 && <Ghosts op={removedOp} />}
      {f >= fr - 10 && f < at(scene, 3) && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}><Arrow a={a} b={b} p={ease(f, fr - 10, 14)} /></svg>
      )}
      {three.map((st, i) => <Label key={i} x={e[i][0] + off[i][0]} y={e[i][1] + off[i][1]} start={st} end={L2} size={56} color={VIO}>3</Label>)}
      <Chip x={QF.ox} y={730} center soft start={wd(scene, 1, 'twenty-seven')} end={L2} color={VIO} size={52}>27 unit cubes</Chip>
      <Chip x={QF.ox} y={730} center soft start={wd(scene, 2, 'three')} end={at(scene, 3)} color={AMB} size={52}>3 cubes out</Chip>
      <Chip x={QF.ox} y={730} center soft start={hole} color={VIO} size={52}>square hole</Chip>
      <QCard x={700} y={140} w={1170} start={14} hi={[[three[0], L2], [mid, at(scene, 3)], [hole, wd(scene, 3, "what's")], [wd(scene, 3, "what's"), at(scene, 4)]]} />
      <ChoiceRow x={700} y={670} start={18} pulses={['fifty-two', 'fifty-four', 'sixty-two', 'sixty-four', 'sixty-six'].map((w) => wd(scene, 4, w))} />
    </>
  );
};
/** The three removed cubes, alone, fading out in front of the solid. */
const Ghosts: React.FC<{ op: number }> = ({ op }) => <Cube {...QF} op={op} layers={() => 0} loose={COLUMN(3.3, '#ffd07a')} />;
const Arrow: React.FC<{ a: [number, number]; b: [number, number]; p: number }> = ({ a, b, p }) => {
  const ex = lerp(a[0], b[0], p), ey = lerp(a[1], b[1], p), g = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const w = (o: number) => `${ex - 34 * Math.cos(g + o)},${ey - 34 * Math.sin(g + o)}`;
  return (
    <g opacity={Math.min(1, p * 3)}>
      <line x1={a[0]} y1={a[1]} x2={ex - 18 * Math.cos(g)} y2={ey - 18 * Math.sin(g)} stroke={VIO} strokeWidth={11} strokeLinecap="round" />
      <polygon points={`${ex},${ey} ${w(0.5)} ${w(-0.5)}`} fill={VIO} />
    </g>
  );
};
/** A fingertip pointing up-left whose tip is at (x, y). */
const Finger: React.FC<{ x: number; y: number; op: number }> = ({ x, y, op }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
    <g transform={`translate(${x} ${y}) rotate(-32)`}>
      <rect x={-23} y={-4} width={46} height={150} rx={23} fill="#f2b98f" stroke="#a8683f" strokeWidth={4} />
      <rect x={-12} y={5} width={24} height={30} rx={11} fill="#fde3d0" stroke="#a8683f" strokeWidth={2.5} />
    </g>
  </svg>
);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const touch = wd(scene, 0, 'touch'), wall = wd(scene, 0, 'tunnel');
  const L1 = at(scene, 1), one = wd(scene, 1, 'one');
  const p0 = QP([1, 1, 1.5]), p1 = QP([-0.5, 0.1, 1.1]); // an outside square on the front, then the tunnel's left wall
  const k = ease(f, wall - 16, 16);
  const on = (x: Face) => {
    if (f >= touch && x.d[2] === 1 && x.x === 2 && x.y === 2) return AMB;
    if (f >= wall && x.inner && x.d[0] === 1 && x.z === 2) return AMB;
    return undefined;
  };
  return (
    <>
      <Cube {...QF} col={on} />
      <Finger x={lerp(p0[0], p1[0], k)} y={lerp(p0[1], p1[1], k) + 26 * (1 - ease(f, touch - 14, 14))} op={ease(f, touch - 24, 10) * (1 - ease(f, L1 + 8, 12))} />
      <Chip x={QF.ox} y={720} center soft start={wd(scene, 0, 'square')} end={L1} color={VIO} size={52}>unit squares</Chip>
      <Squares x={QF.ox - 170} y={722} starts={[wd(scene, 1, 'little')]} color={AMB} size={72} />
      <Label x={QF.ox - 78} y={726} center={false} start={one - 14} size={54}>area 1</Label>
      <QCard x={700} y={140} w={1170} />
      <ChoiceRow x={700} y={670} />
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Cube s={74} ox={225} oy={450} />
    <QCard x={430} y={140} w={990} />
    <ChoiceRow x={430} y={690} />
    <Countdown scene={scene} seconds={5} x={1670} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const MF = { s: 118, ox: 470, oy: 470 };
const SolOutside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const each = wd(scene, 0, 'each'), nine = wd(scene, 0, 'nine');
  const hole = wd(scene, 2, 'opens'), red = wd(scene, 2, 'takes'), drop = wd(scene, 2, 'one', 1);
  const spin = wd(scene, 2, 'and'); // the solid turns around, so the hole in the back is seen too
  const X = 1010;
  return (
    <>
      <Cube {...MF} cam={turn(SIDE, 180 * ease(f, spin, 36))} hole={f >= hole ? 1 : 0} col={(k) => {
        if (k.inner) return undefined;
        if (f >= each && f < L(1) && k.d[2] === 1) return f >= each + ((2 - k.y) * 3 + k.x) * 6 ? '#8fdcb8' : undefined;
        if (f >= L(1) && f < L(2)) return '#8fdcb8';
        return undefined;
      }} />
      <Label x={MF.ox} y={140} start={L(2)} end={spin + 18} size={50} color={VIO}>seen from the front</Label>
      <Label x={MF.ox} y={140} start={spin + 18} size={50} color={VIO}>seen from the back</Label>
      <Chip x={X} y={150} start={wd(scene, 0, 'outside')} color={VIO} size={56}>Outside</Chip>
      <Eq x={X} y={260} size={64} parts={[[<span key="a">6 faces,</span>, wd(scene, 0, 'six')], [<span key="b">9 squares each</span>, nine]]} />
      <Eq x={X} y={350} size={72} parts={[[T`6`, wd(scene, 1, 'six')], [T`\times`, wd(scene, 1, 'times')], [T`9`, wd(scene, 1, 'nine')], [T`{=}\;54`, wd(scene, 1, 'fifty-four')]]} />
      <FlatFace x={X} y={470} u={58} start={wd(scene, 2, 'hole')} red={red} drop={drop} />
      <FlatFace x={X + 400} y={470} u={58} start={wd(scene, 2, 'one')} red={red} drop={drop} />
      <Label x={X + 200} y={490} center={false} start={wd(scene, 2, 'front')} size={50}>front</Label>
      <Label x={X + 600} y={490} center={false} start={wd(scene, 2, 'back')} size={50}>back</Label>
      <Label x={X + 200} y={565} center={false} start={drop} size={60} color={RED}>−1</Label>
      <Label x={X + 600} y={565} center={false} start={drop} size={60} color={RED}>−1</Label>
      <Eq x={X} y={700} size={80} parts={[[T`54`, wd(scene, 3, 'fifty-four')], [T`-`, wd(scene, 3, 'minus')], [T`2`, wd(scene, 3, 'two')], [T`{=}\;52`, wd(scene, 3, 'fifty-two'), VIO]]} />
    </>
  );
};
const WALLS = ['floor', 'ceiling', 'left', 'right'] as const;
const SolTunnel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = { floor: wd(scene, 0, 'floor'), ceiling: wd(scene, 0, 'ceiling'), left: wd(scene, 0, 'left'), right: wd(scene, 0, 'right') };
  const strip = wd(scene, 1, 'strip');
  const cam = mixCam(SIDE, { yaw: 0, pitch: 0, dist: 3.3 }, ease(f, wd(scene, 0, 'inside'), 40));
  const names = { floor: 'floor', ceiling: 'ceiling', left: 'left wall', right: 'right wall' };
  const X = 1010;
  return (
    <>
      {/* zoomed in on the hole; the solid's edges are cropped by the frame */}
      <div style={{ position: 'absolute', inset: 0, clipPath: 'inset(130px 1090px 255px 110px round 28px)' }}><Cube cam={cam} s={lerp(118, 175, ease(f, wd(scene, 0, 'inside'), 40))} ox={470} oy={477} col={(k) => (k.inner && f >= st[wallOf(k)] ? WALLC[wallOf(k)] : undefined)} /></div>
      <Chip x={X} y={150} start={wd(scene, 0, 'inside')} color={VIO} size={56}>Inside</Chip>
      <Label x={X + 260} y={156} center={false} start={wd(scene, 0, 'four')} size={56}>4 walls</Label>
      {WALLS.map((w, i) => (
        <span key={w}>
          <Chip x={X} y={270 + i * 100} start={st[w]} color={WALLC[w]} size={48}>{names[w]}</Chip>
          <Squares x={X + 400} y={272 + i * 100} size={70} color={WALLC[w]} starts={range(3).map((k) => strip + k * 7 + i * 5)} />
        </span>
      ))}
      <Eq x={X} y={700} size={80} parts={[[T`4`, wd(scene, 2, 'four')], [T`\times`, wd(scene, 2, 'times')], [T`3`, wd(scene, 2, 'three')], [T`{=}\;12`, wd(scene, 2, 'twelve'), VIO]]} />
    </>
  );
};
const SolTotal: SceneComponent = ({ scene }) => {
  const ans = wd(scene, 1, 'sixty-four');
  const X = 900;
  return (
    <>
      <Confetti x={1700} y={330} start={ans + 6} seed={12} />
      <Cube {...MF} ox={440} col={(k) => (k.inner ? WALLC[wallOf(k)] : undefined)} />
      <Label x={X + 72} y={240} start={wd(scene, 0, 'outside')} size={50} color={C.muted}>outside</Label>
      <Label x={X + 355} y={240} start={wd(scene, 0, 'inside')} size={50} color={C.muted}>inside</Label>
      <Eq x={X} y={310} size={116} parts={[[T`52`, wd(scene, 0, 'fifty-two')], [T`+`, wd(scene, 0, 'plus')], [T`12`, wd(scene, 0, 'twelve')], [T`=`, wd(scene, 0, 'makes')], [T`64`, ans, OK]]} />
      <Label x={X} y={490} center={false} start={wd(scene, 1, 'square')} size={56} color={OK}>square units</Label>
      <ChoiceRow x={X} y={650} right={ans} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: rings ----------
const RINGCAM: Cam = { yaw: 50, pitch: 20, dist: 18 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const slice = wd(scene, 0, 'slice');
  const gap = 1.6 * ease(f, slice + 12, 34);
  const glued = wd(scene, 1, 'faces');
  const around = wd(scene, 3, 'around');
  const hole = wd(scene, 4, 'around');
  const solo = f >= L(3) && f < L(5);
  // one ring: look at top + right, then swing under to see left + bottom, then straight in for the hole
  const swing = ease(f, wd(scene, 3, 'outside', 0, 18), 40);
  const c1 = mixCam({ yaw: 38, pitch: 28, dist: 14 }, { yaw: -38, pitch: -28, dist: 14 }, swing);
  const cam1 = mixCam(c1, { yaw: 0, pitch: 0, dist: 3 }, ease(f, hole - 12, 26));
  const outer = (k: Face) => !k.inner && k.d[2] === 0;
  const X = 970;
  const fr = wd(scene, 2, 'front'), bk = wd(scene, 2, 'back');
  const spin = wd(scene, 2, 'and'); // the rings turn around to show the back ring's 8 squares
  const hold = around - 16; // front + back stays up >= 2 s after "sixteen"
  const sides = wd(scene, 3, 'sides', 1);
  const twelve = range(12).map((i) => sides + Math.floor(i / 3) * 5 + (i % 3) * 2);
  return (
    <>
      {!solo && (
        <Cube cam={f < L(3) ? turn(mixCam(SIDE, RINGCAM, ease(f, slice, 34)), 80 * ease(f, spin, 36)) : RINGCAM} s={lerp(112, 104, ease(f, slice, 34))} ox={470} oy={425} gap={gap} col={(k) => {
          if (f >= L(5)) return outer(k) ? BLU : k.inner ? OK : undefined;
          const end = k.d[2] === 1 ? k.z === 2 : k.z === 0; // the very front / very back, else a glued face
          if (k.d[2] && !end && f >= glued) return 'hatch';
          if (k.d[2] && end && f >= (k.d[2] === 1 ? fr : spin)) return AMB;
          return undefined;
        }} />
      )}
      {solo && ( // the front ring alone: its layer sits at the origin so it turns in place
        <Ring cam={cam1} s={lerp(138, 130, ease(f, hole - 12, 26))} ox={470} oy={430} col={(k) => (outer(k) && f >= around ? BLU : k.inner && f >= hole ? OK : undefined)} />
      )}
      {/* lines 1-3 */}
      <Chip x={X} y={150} start={slice} end={hold - 6} color={VIO} size={56}>Slice front to back</Chip>
      <Label x={X} y={260} center={false} start={wd(scene, 0, 'three')} end={hold} size={56}>3 rings of 8 cubes</Label>
      <Label x={X} y={350} center={false} start={wd(scene, 1, 'glued')} end={hold} size={56} color={C.muted}>glued faces: hidden</Label>
      <FlatFace x={X} y={460} u={58} start={fr} end={hold} color={AMB} />
      <FlatFace x={X + 400} y={460} u={58} start={bk} end={hold} color={AMB} />
      <Label x={X + 200} y={480} center={false} start={fr} end={hold} size={50}>front</Label>
      <Label x={X + 600} y={480} center={false} start={bk} end={hold} size={50}>back</Label>
      <Label x={X + 200} y={550} center={false} start={wd(scene, 2, 'eight')} end={hold} size={64} color={AMB}>8</Label>
      <Label x={X + 600} y={550} center={false} start={wd(scene, 2, 'eight')} end={hold} size={64} color={AMB}>8</Label>
      <Eq x={X} y={690} size={76} end={hold} parts={[[T`8 + 8`, wd(scene, 2, "that's")], [T`{=}\;16`, wd(scene, 2, 'sixteen'), AMB]]} />
      <Label x={470} y={765} start={spin + 18} end={L(3)} size={50} color={VIO}>seen from the back</Label>
      {/* lines 4-7 */}
      <Eq x={X} y={140} size={64} parts={[[<span key="a">front and back:</span>, hold - 7], [T`16`, hold - 7, AMB]]} />
      <Chip x={470} y={745} center soft start={wd(scene, 3, 'one')} end={L(5)} color={VIO} size={52}>one ring</Chip>
      <Squares x={X} y={250} starts={twelve} group={3} color={BLU} size={54} />
      <Eq x={X} y={320} size={64} parts={[[<span key="a">outer sides:</span>, wd(scene, 3, 'outside')], [T`4`, wd(scene, 3, 'four')], [T`\times\;3`, wd(scene, 3, 'three')], [T`{=}\;12`, wd(scene, 3, 'twelve'), BLU]]} />
      <Squares x={X} y={430} starts={range(4).map((i) => wd(scene, 4, 'four') + i * 3)} color={OK} size={54} />
      <Label x={X + 240} y={426} center={false} start={wd(scene, 4, 'four')} size={52}>around the hole</Label>
      <Eq x={X} y={500} size={64} parts={[[<span key="a">each ring:</span>, wd(scene, 4, 'each')], [T`12 + 4`, wd(scene, 4, 'ring')], [T`{=}\;16`, wd(scene, 4, 'sixteen'), VIO]]} />
      <Eq x={X} y={625} size={68} parts={[[T`3`, wd(scene, 5, 'three')], [T`\times`, wd(scene, 5, 'times')], [T`16`, wd(scene, 5, 'sixteen'), VIO], [T`{=}\;48`, wd(scene, 5, 'forty-eight')]]} />
      <Eq x={X} y={730} size={76} parts={[[T`48`, wd(scene, 5, 'plus')], [T`+`, wd(scene, 5, 'plus')], [T`16`, wd(scene, 5, 'sixteen', 1), AMB], [T`{=}\;64`, wd(scene, 5, 'sixty-four'), OK]]} />
      <Chip x={470} y={745} center start={wd(scene, 6, 'every')} color={VIO} size={48}>every slice: same shape</Chip>
    </>
  );
};
/** One 3 x 3 x 1 ring centered on the origin (all of its faces are exposed). */
const Ring: React.FC<{ cam: Cam; s: number; ox: number; oy: number; col: (f: Face) => string | undefined }> = (p) => (
  <Cube {...p} gap={0.001} layers={(z) => (z === 1 ? 1 : 0)} />
);

// ---------- traps ----------
const TrapRow: React.FC<{ i: number; start: number; letter: string; val: string; strike?: number; good?: number; children: React.ReactNode }> = ({ i, start, letter, val, strike = INF, good = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const y = 130 + i * 142, color = good ? OK : RED;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: y, width: 1210, height: 126, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 26, opacity: ease(f, start, 8), boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }} />
      <Chip x={86} y={y + 21} start={good || start} color={color} soft={!good} size={54}>{letter}&nbsp; {val}{good ? ' ✓' : ''}</Chip>
      {f >= strike && <div style={{ position: 'absolute', left: 84, top: y + 60, width: 212 * ease(f, strike, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-6deg)', transformOrigin: '50% 50%' }} />}
      {children}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const line = [4, 3, 2, 1, 0].find((i) => f >= L(i)) ?? 0;
  const Y = (i: number) => 130 + i * 142 + 28;
  const TX = 1575;
  const never = wd(scene, 2, 'never');
  const s = 112;
  const mouth = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([a, b]) => proj(SIDE, s, TX, 420)([a, b, 1.5]).join(',')).join(' ');
  const plate = line === 2 && f >= never;
  return (
    <>
      <Cube s={s} ox={TX} oy={420} hole={line === 1 ? 0 : 1} col={(k) => {
        if (!k.inner) return line === 0 ? '#8fdcb8' : undefined;
        if (line === 0) return f >= wd(scene, 0, 'leaves') ? RED : undefined;
        return line >= 2 ? OK : undefined;
      }} />
      {plate && <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}><polygon points={mouth} fill="rgba(245,130,130,0.96)" stroke={RED} strokeWidth={7} strokeLinejoin="round" strokeDasharray="14 9" opacity={ease(f, never, 8)} /></svg>}
      <Label x={TX} y={720} start={wd(scene, 0, 'outside')} end={L(1)} size={52}>outside only</Label>
      <Label x={TX} y={720} start={wd(scene, 1, 'plain')} end={L(2)} size={52}>the plain cube</Label>
      <Label x={TX} y={720} start={wd(scene, 2, 'openings')} end={L(3)} size={52} color={RED}>opening still counted</Label>
      <Label x={TX} y={720} start={wd(scene, 3, 'twice')} end={L(4)} size={52} color={RED}>−2 at each opening</Label>
      <Label x={TX} y={720} start={wd(scene, 4, 'one')} size={52} color={OK}>−1 at each opening</Label>
      <TrapRow i={0} start={wd(scene, 0, 'fifty-two')} letter="A" val="52" strike={wd(scene, 0, 'leaves')}>
        <Label x={345} y={Y(0) + 4} center={false} size={50} start={wd(scene, 0, 'tunnel')}>leaves out the tunnel walls</Label>
      </TrapRow>
      <TrapRow i={1} start={wd(scene, 1, 'fifty-four')} letter="B" val="54" strike={wd(scene, 1, 'ignores')}>
        <Label x={345} y={Y(1) + 4} center={false} size={50} start={wd(scene, 1, 'ignores')}>ignores the tunnel</Label>
      </TrapRow>
      <TrapRow i={2} start={wd(scene, 2, 'sixty-six')} letter="E" val="66" strike={never}>
        <Label x={345} y={Y(2) + 4} center={false} size={48} start={wd(scene, 2, 'openings')}>openings kept:</Label>
        <Eq x={795} y={Y(2) - 8} size={60} parts={[[T`54`, wd(scene, 2, 'fifty-four')], [T`+\;12`, wd(scene, 2, 'twelve')], [T`{=}\;66`, wd(scene, 2, 'twelve', 0, 10)]]} />
      </TrapRow>
      <TrapRow i={3} start={wd(scene, 3, 'sixty-two')} letter="C" val="62" strike={wd(scene, 3, 'twice')}>
        <Label x={345} y={Y(3) + 4} center={false} size={48} start={wd(scene, 3, 'opening')}>openings off twice:</Label>
        <Eq x={820} y={Y(3) - 8} size={60} parts={[[T`66`, wd(scene, 3, 'sixty-six')], [T`-\;4`, wd(scene, 3, 'four')], [T`{=}\;62`, wd(scene, 3, 'four', 0, 10)]]} />
      </TrapRow>
      <TrapRow i={4} start={wd(scene, 4, 'sixty-six')} letter="D" val="64" good={wd(scene, 4, 'sixty-four')}>
        <Eq x={445} y={Y(4) - 8} size={64} parts={[[T`66`, wd(scene, 4, 'sixty-six')], [T`-\;2`, wd(scene, 4, 'two')], [T`{=}\;64`, wd(scene, 4, 'sixty-four'), OK]]} />
      </TrapRow>
    </>
  );
};

// ---------- variant ----------
const VText: React.FC<{ hi?: [number, number][] }> = ({ hi = [] }) => (
  <>
    A <Hi a={hi[0]?.[0]} b={hi[0]?.[1]}>5 by 5 by 5 cube is made of unit cubes</Hi>. <Hi a={hi[1]?.[0]} b={hi[1]?.[1]}>A 3 by 3 square hole goes straight through the middle, front to back</Hi>. <Hi a={hi[2]?.[0]}>What is the total surface area of the new solid, inside and out?</Hi>
  </>
);
const VCAM: Cam = { yaw: 32, pitch: 24, dist: 22 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const go = wd(scene, 1, 'hole');
  const five = [0, 1, 2].map((k) => wd(scene, 0, 'five', k));
  const P = proj(VCAM, 72, 400, 450);
  const e = [P([0, -2.5, 2.5]), P([2.5, -2.5, 0]), P([-2.5, 0, 2.5])];
  const off = [[-24, 14], [48, 8], [-42, -30]];
  return (
    <>
      <Cube n={5} hole={f >= go ? 3 : 0} cam={VCAM} s={72} ox={400} oy={450} col={(k) => (f >= L1 && f < go && k.d[2] === 1 && inHole(5, 3, k.x, k.y) ? '#ffd07a' : undefined)} />
      {five.map((st, i) => <Label key={i} x={e[i][0] + off[i][0]} y={e[i][1] + off[i][1]} start={st} size={56} color={VIO}>5</Label>)}
      <div style={{ ...cardStyle(760, 230, 1110), fontSize: 54 }}><VText hi={[[five[0], L1], [L1, at(scene, 2)], [wd(scene, 2, "what's"), INF]]} /></div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Cube n={5} hole={3} cam={VCAM} s={52} ox={245} oy={450} />
    <div style={{ ...cardStyle(470, 200, 950), fontSize: 52 }}><VText /></div>
    <Countdown scene={scene} seconds={5} x={1670} y={560} tick={TICK} />
  </>
);
/** Order of an inner square on a walk around the 3 x 3 hole: floor, right wall, ceiling, left wall. */
const walk = (k: Face) => { const w = wallOf(k); return w === 'floor' ? k.x - 1 : w === 'right' ? 2 + k.y : w === 'ceiling' ? 9 - k.x : 12 - k.y; };
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const nine = wd(scene, 1, 'nine'), take = wd(scene, 1, 'take');
  const w0 = wd(scene, 2, 'around'), w1 = wd(scene, 2, 'make');
  const deep = wd(scene, 3, 'five'), times = wd(scene, 3, 'five', 1);
  const spin = wd(scene, 1, 'front', 0, 12), home = L(2) - 42; // turn to the back for its 9 squares, then on around to the front
  const around = turn(VCAM, 180 * ease(f, spin, 34) + 180 * ease(f, home, 36));
  const cam = f < L(2) ? around : mixCam(VCAM, { yaw: 0, pitch: 0, dist: 5.5 }, ease(f, L(2), 40));
  const ans = wd(scene, 5, 'one');
  const X = 1000;
  const col = (k: Face) => {
    if (k.inner) {
      if (k.z === 4) return f >= lerp(w0, w1, walk(k) / 11) ? OK : undefined;
      return f >= lerp(deep, times, (4 - k.z) / 4) ? (k.z % 2 ? '#6fdca0' : OK) : undefined;
    }
    if (f < L(1)) return f >= wd(scene, 0, 'six') ? '#8fdcb8' : undefined;
    return f >= nine && f < take && k.d[2] && inHole(5, 3, k.x, k.y) ? RED : undefined;
  };
  return (
    <>
      <Confetti x={1750} y={690} start={ans + 6} seed={21} />
      <Cube n={5} hole={f >= take ? 3 : 0} cam={cam} s={lerp(80, 70, ease(f, L(2), 40))} ox={480} oy={470} col={col} />
      <Label x={480} y={124} start={L(1)} end={spin + 17} size={50} color={VIO}>seen from the front</Label>
      <Label x={480} y={124} start={spin + 17} end={home + 18} size={50} color={VIO}>seen from the back</Label>
      <Eq x={X} y={140} size={64} parts={[[T`6`, wd(scene, 0, 'six')], [T`\times\;25`, wd(scene, 0, 'twenty-five')], [T`{=}\;150`, wd(scene, 0, 'one')]]} />
      <Eq x={X} y={240} size={64} parts={[[<span key="o" style={{ color: RED }}>front</span>, wd(scene, 1, 'opens')], [T`9`, nine], [T`+`, wd(scene, 1, 'and')], [<span key="b" style={{ color: RED }}>back</span>, wd(scene, 1, 'and')], [T`9`, wd(scene, 1, 'nine', 1)], [T`{=}\;18`, wd(scene, 1, 'eighteen')]]} />
      <Eq x={X} y={340} size={64} parts={[[T`150 - 18`, wd(scene, 1, 'eighteen', 0, 10)], [T`{=}\;132`, wd(scene, 1, 'one'), VIO]]} />
      <Eq x={X} y={460} size={64} parts={[[<span key="a">around:</span>, w0], [T`4`, wd(scene, 2, 'four')], [T`\times\;3`, wd(scene, 2, 'three')], [T`{=}\;12`, wd(scene, 2, 'twelve')]]} />
      <Eq x={X} y={560} size={64} parts={[[<span key="a">5 deep:</span>, deep], [T`5`, times], [T`\times\;12`, wd(scene, 3, 'twelve')], [T`{=}\;60`, wd(scene, 3, 'sixty'), VIO]]} />
      <Eq x={X} y={690} size={92} parts={[[T`132`, wd(scene, 4, 'one')], [T`+`, wd(scene, 4, 'plus')], [T`60`, wd(scene, 4, 'sixty')], [T`=`, wd(scene, 4, 'is')], [T`192`, ans, OK]]} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const takes = wd(scene, 0, 'takes'), adds = wd(scene, 0, 'adds');
  const thread = wd(scene, 2, 'thread');
  const every = wd(scene, 1, 'every'), thr = wd(scene, 1, 'through');
  const cam = mixCam(mixCam(SIDE, FRONT, ease(f, adds - 14, 34)), SIDE, ease(f, L2 - 6, 24));
  const P = proj(SIDE, 112, 480, 460);
  const a = P([0, 0, 5]), b = P([0, 0, 1.1]), c = P([0, 0, -1.5]), d = P([0, 0, -7.8]);
  const str = ease(f, thread, 24);
  const seg = (p: [number, number], q: [number, number], t: number) => <line x1={p[0]} y1={p[1]} x2={lerp(p[0], q[0], t)} y2={lerp(p[1], q[1], t)} stroke={RED} strokeWidth={12} strokeLinecap="round" />;
  const mouthOp = ease(f, takes, 8) * (1 - ease(f, adds - 16, 8));
  const mouth = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([x, y]) => P([x, y, 1.5]).join(',')).join(' ');
  const X = 1000;
  return (
    <>
      {str > 0.5 && <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{seg(c, d, (str - 0.5) * 2)}</svg>}
      <Cube cam={cam} s={lerp(112, 102, ease(f, adds - 14, 34) * (1 - ease(f, L2 - 6, 24)))} ox={480} oy={460} col={(k) => (k.inner && f >= adds && (f < every ? f < L1 + 40 || k.z === 2 : f >= lerp(every, thr, (2 - k.z) / 2)) ? OK : undefined)} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {mouthOp > 0 && <polygon points={mouth} fill="rgba(239,67,67,0.55)" stroke={RED} strokeWidth={7} strokeDasharray="14 9" opacity={mouthOp} />}
        {str > 0 && seg(a, b, Math.min(1, str * 2))}
      </svg>
      <Chip x={X} y={220} start={0} color={VIO} size={60}>A tunnel…</Chip>
      <Label x={X} y={350} center={false} start={takes} size={72} color={RED}>− openings outside</Label>
      <Label x={X} y={470} center={false} start={adds} size={72} color={OK}>+ walls inside</Label>
      <Label x={X} y={610} center={false} start={wd(scene, 1, 'all')} size={56}>all the way through</Label>
      <SignOff start={wd(scene, 2, 'see', 0, -6)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause1,
  'sol1-outside': SolOutside, 'sol1-tunnel': SolTunnel, 'sol1-total': SolTotal,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the cube with its square hole, neutral walls. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Inside', 'and', <span key="o" style={{ color: RED }}>Out</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660 }}>
      <Cube s={130} ox={330} oy={315} W={660} H={660} />
    </div>
  </ThumbFrame>
);
