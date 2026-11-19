import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-17-spider-room-path';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const AMB = C.amber;
const BLU = C.blue;
const RED = C.red;
const GRN = C.green;
const PINK = '#e0509a';
const GREY = '#e9ecef';
const VIO_SOFT = 'rgba(123, 97, 255, 0.14)';
const AMB_SOFT = 'rgba(245, 159, 10, 0.18)';
const BLU_SOFT = 'rgba(60, 131, 246, 0.16)';

// ---------- 3D room (the bank's oblique projection) ----------
// x = length, y = width (into the screen), z = height; svg(x, y, z) = (16x + 6.9333y, -4y - 16z), scaled by s.

type P3 = [number, number, number];
type Dim = [number, number, number];
type Proj = (p: P3) => Pt;
type Rot = (p: P3) => P3;
const ROOM: Dim = [10, 6, 8];

const obl = (ox: number, oy: number, s: number): Proj => ([x, y, z]) => [ox + s * (16 * x + 6.9333 * y), oy + s * (-4 * y - 16 * z)];
const tall = (ox: number, oy: number, k: number): Proj => ([x, y, z]) => [ox + k * (x + 0.433 * y), oy - k * (0.25 * y + z)];
const netp = (ox: number, oy: number, u: number): Proj => ([x, y]) => [ox + u * x, oy - u * y];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const blend = (a: Proj, b: Proj, t: number): Proj => (p) => {
  const A = a(p);
  const B = b(p);
  return [lerp(A[0], B[0], t), lerp(A[1], B[1], t)];
};
const ID: Rot = (p) => p;
/** Hinge the back wall (y = W) down about the back-bottom edge: fold 0 = upright, 1 = flat beyond the floor. */
const rotBack = (fold: number, W = 6): Rot => {
  const th = (fold * Math.PI) / 2;
  const sn = Math.sin(th);
  const cs = Math.cos(th);
  return ([x, y, z]) => (y === W && z > 0 ? [x, W + z * sn, z * cs] : [x, y, z]);
};

type FaceName = 'floor' | 'left' | 'back' | 'front' | 'end' | 'ceil';
const FACE_ORDER: FaceName[] = ['floor', 'left', 'back', 'front', 'end', 'ceil'];
const faceOf = (n: FaceName, [L, W, H]: Dim): P3[] => {
  switch (n) {
    case 'floor': return [[0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0]];
    case 'ceil': return [[0, 0, H], [L, 0, H], [L, W, H], [0, W, H]];
    case 'front': return [[0, 0, 0], [L, 0, 0], [L, 0, H], [0, 0, H]];
    case 'back': return [[0, W, 0], [L, W, 0], [L, W, H], [0, W, H]];
    case 'end': return [[L, 0, 0], [L, W, 0], [L, W, H], [L, 0, H]];
    case 'left': return [[0, 0, 0], [0, W, 0], [0, W, H], [0, 0, H]];
  }
};
const edgesOf = ([L, W, H]: Dim) => {
  const e: { a: P3; b: P3; hid: boolean; main: boolean }[] = [];
  const add = (a: P3, b: P3, hid: boolean) => e.push({ a, b, hid, main: (a[2] === 0 && b[2] === 0) || (a[1] === W && b[1] === W) });
  for (const [y, z] of [[0, 0], [W, 0], [0, H], [W, H]]) add([0, y, z], [L, y, z], y === W && z === 0);
  for (const [x, z] of [[0, 0], [L, 0], [0, H], [L, H]]) add([x, 0, z], [x, W, z], x === 0 && z === 0);
  for (const [x, y] of [[0, 0], [L, 0], [0, W], [L, W]]) add([x, y, 0], [x, y, H], x === 0 && y === W);
  return e;
};

const Room: React.FC<{
  proj: Proj;
  rot?: Rot;
  dim?: Dim;
  other?: number;
  dashed?: boolean;
  w?: number;
  faces?: Partial<Record<FaceName, [string, number]>>;
}> = ({ proj, rot = ID, dim = ROOM, other = 1, dashed = true, w = 5, faces = {} }) => {
  const pj = (p: P3) => proj(rot(p));
  return (
    <g>
      {FACE_ORDER.map((n) => {
        const fc = faces[n];
        if (!fc || fc[1] <= 0) return null;
        return <polygon key={n} points={faceOf(n, dim).map((p) => pj(p).join(',')).join(' ')} fill={fc[0]} fillOpacity={fc[1]} />;
      })}
      {edgesOf(dim).map((e, i) => {
        const o = e.main ? 1 : other;
        if (o <= 0) return null;
        const a = pj(e.a);
        const b = pj(e.b);
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.ink} strokeWidth={w} strokeLinecap="round" strokeDasharray={e.hid && dashed ? `${w * 2.4} ${w * 2}` : undefined} opacity={(e.hid && dashed ? 0.5 : 1) * o} />;
      })}
    </g>
  );
};

/** Faint 1 m grid on the floor and the back wall (shows as the net's grid once flat). */
const RoomGrid: React.FC<{ proj: Proj; rot: Rot; o: number }> = ({ proj, rot, o }) => {
  if (o <= 0) return null;
  const L = (a: P3, b: P3, k: string) => {
    const p = proj(rot(a));
    const q = proj(rot(b));
    return <line key={k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />;
  };
  const ls: React.ReactNode[] = [];
  for (let i = 0; i <= 10; i++) {
    ls.push(L([i, 0, 0], [i, 6, 0], `fx${i}`));
    ls.push(L([i, 6, 0], [i, 6, 8], `bx${i}`));
  }
  for (let j = 1; j < 6; j++) ls.push(L([0, j, 0], [10, j, 0], `fy${j}`));
  for (let j = 1; j < 8; j++) ls.push(L([0, 6, j], [10, 6, j], `bz${j}`));
  return <g stroke={C.muted} strokeWidth={1.6} opacity={0.45 * o}>{ls}</g>;
};

const Route: React.FC<{ pts: P3[]; proj: Proj; rot?: Rot; p: number; color: string; w?: number; dash?: boolean; glow?: string }> = ({ pts, proj, rot = ID, p, color, w = 9, dash = false, glow }) => {
  if (p <= 0) return null;
  const d = `M ${pts.map((q) => proj(rot(q)).join(' ')).join(' L ')}`;
  return (
    <g>
      {glow && <path d={d} fill="none" stroke={glow} strokeWidth={w + 22} strokeLinecap="round" strokeLinejoin="round" opacity={0.35 * p} />}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={dash ? undefined : 1}
        strokeDasharray={dash ? `${w * 2} ${w * 1.4}` : 1}
        strokeDashoffset={dash ? 0 : 1 - p}
        opacity={dash ? p : 1}
      />
    </g>
  );
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 11, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; o: number; r?: number; color?: string }> = ({ p, o, r = 30, color = C.primary }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

/** A and B dots + letters (+ the 10 / 6 / 8 edge labels when `nums` > 0). `pl` pulses a number 0=10, 1=6, 2=8. */
const Marks: React.FC<{ proj: Proj; rot?: Rot; nums?: number; ab?: number; size?: number; pl?: [number, number, number]; ring?: number }> = ({ proj, rot = ID, nums = 0, ab = 1, size = 48, pl = [0, 0, 0], ring = 0 }) => {
  const pj = (p: P3) => proj(rot(p));
  const A = pj([0, 0, 0]);
  const B = pj([10, 6, 8]);
  const m10 = pj([5, 0, 0]);
  const m6 = pj([10, 3, 0]);
  const m8 = pj([0, 0, 4]);
  return (
    <g>
      <Ring p={A} o={ring} />
      <Ring p={B} o={ring} />
      <Dot p={A} o={ab} />
      <Dot p={B} o={ab} />
      <Lbl p={[A[0] - 36, A[1] + 36]} text="A" size={size} o={ab} />
      <Lbl p={[B[0] + 34, B[1] - 34]} text="B" size={size} o={ab} />
      <Lbl p={[m10[0], m10[1] + 56]} text="10" size={size * (1 + 0.4 * pl[0])} color={pl[0] > 0.1 ? C.primary : C.ink} o={nums} />
      <Lbl p={[m6[0] + 52, m6[1] + 16]} text="6" size={size * (1 + 0.4 * pl[1])} color={pl[1] > 0.1 ? C.primary : C.ink} o={nums} />
      <Lbl p={[m8[0] - 50, m8[1]]} text="8" size={size * (1 + 0.4 * pl[2])} color={pl[2] > 0.1 ? C.primary : C.ink} o={nums} />
    </g>
  );
};

// route points
const A3: P3 = [0, 0, 0];
const B3: P3 = [10, 6, 8];
const P1: P3 = [30 / 7, 6, 0];
const P2: P3 = [10, 10 / 3, 0];
const P3p: P3 = [10, 0, 5];
const TWIN: P3 = [40 / 7, 0, 8];
const LONG: P3[] = [A3, P1, B3];
const ENDW: P3[] = [A3, P2, B3];
const WALLS: P3[] = [A3, P3p, B3];
const MIRROR: P3[] = [A3, TWIN, B3];

// ---------- flat nets (2D, y up) ----------
type NO = [number, number, number]; // origin px (bottom-left), px per metre
const N = (o: NO, x: number, y: number): Pt => [o[0] + o[2] * x, o[1] - o[2] * y];

const NetRect: React.FC<{ o: NO; x0: number; y0: number; x1: number; y1: number; fill: string; fo?: number; op?: number }> = ({ o, x0, y0, x1, y1, fill, fo = 1, op = 1 }) => {
  if (op <= 0) return null;
  const [a, b] = [N(o, x0, y1), N(o, x1, y0)];
  const lines: React.ReactNode[] = [];
  for (let x = Math.ceil(x0) + 1; x < x1; x++) lines.push(<line key={`x${x}`} x1={N(o, x, y0)[0]} y1={a[1]} x2={N(o, x, y0)[0]} y2={b[1]} />);
  for (let y = Math.ceil(y0) + 1; y < y1; y++) lines.push(<line key={`y${y}`} x1={a[0]} y1={N(o, 0, y)[1]} x2={b[0]} y2={N(o, 0, y)[1]} />);
  return (
    <g opacity={op}>
      <rect x={a[0]} y={a[1]} width={b[0] - a[0]} height={b[1] - a[1]} fill={fill} fillOpacity={fo} />
      <g stroke={C.muted} strokeWidth={1.4} opacity={0.4}>{lines}</g>
      <rect x={a[0]} y={a[1]} width={b[0] - a[0]} height={b[1] - a[1]} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/** Bracket from a to b, bulging along unit normal n. */
const Br: React.FC<{ a: Pt; b: Pt; n: Pt; o: number; color?: string }> = ({ a, b, n, o, color = C.muted }) =>
  o <= 0 ? null : (
    <path d={`M ${a[0]} ${a[1]} L ${a[0] + n[0] * 16} ${a[1] + n[1] * 16} L ${b[0] + n[0] * 16} ${b[1] + n[1] * 16} L ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
  );

// ---------- HTML helpers ----------

/** Fades + rises in at `start`, optionally out at `end` (wraps absolutely-positioned children). */
const Fx: React.FC<{ start?: number; end?: number; rise?: boolean; children: React.ReactNode }> = ({ start = 0, end, rise = true, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: rise ? `translateY(${(1 - ease(f, start, 14)) * 22}px)` : undefined }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string }> = ({ x, y, tex, size = 60, color }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

const Chip: React.FC<{ x: number; y: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, color, size = 44, children }) => (
  <Pill x={x} y={y} color={color} style={{ fontSize: size, whiteSpace: 'nowrap' }}>{children}</Pill>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Card: React.FC<{ x: number; y: number; w: number; size?: number; children: React.ReactNode; border?: string }> = ({ x, y, w, size = 42, children, border }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '28px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `5px solid ${border}` : undefined }}>
    {children}
  </div>
);

// ---------- scene geometry ----------
const BIG = obl(300, 760, 3.4); // the room: x 300–985, y 243–760
const NET1: NO = [560, 740, 40];
const NET1P = netp(NET1[0], NET1[1], NET1[2]);
const SMALL = obl(90, 520, 1.9);
const TRAPR = obl(110, 620, 2.2);
const LEFT_FACES = (o: number) => ({ floor: ['#cfd4dc', o] as [string, number] });

const Spider: React.FC<{ p: Pt; s?: number }> = ({ p, s = 1 }) => (
  <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" fill="none">
    {[-1, 1].flatMap((sx) => [-30, -10, 10, 30].map((a, i) => <path key={`${sx}${i}`} d={`M ${sx * 10} ${a / 3} Q ${sx * 30} ${a - 12} ${sx * 40} ${a + 8}`} />))}
    <circle cx={0} cy={4} r={15} fill={C.ink} />
    <circle cx={0} cy={-12} r={9} fill={C.ink} />
  </g>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = ease(f, 8, 40);
  const a = ease(f, at(scene, 0, 0.4), 40);
  const tv = ease(f, 30, 12);
  const ta = ease(f, at(scene, 0, 0.55), 12);
  const q = ease(f, at(scene, 0, 0.75), 12);
  return (
    <>
      <Stage>
        <Room proj={BIG} faces={{ back: [VIO, 0.1 * v], end: [AMB, 0.12 * a] }} />
        <Marks proj={BIG} nums={1} />
        <Route pts={LONG} proj={BIG} p={v} color={VIO} w={11} />
        <Route pts={ENDW} proj={BIG} p={a} color={AMB} w={11} />
      </Stage>
      <div style={{ position: 'absolute', left: 520, top: 168, ...fadeUp(f, 30) , opacity: tv }}>
        <Pill x={0} y={0} color={VIO} style={{ position: 'relative' }}>long wall?</Pill>
      </div>
      <div style={{ position: 'absolute', left: 1040, top: 520, opacity: ta }}>
        <Pill x={0} y={0} color={AMB} style={{ position: 'relative' }}>end wall?</Pill>
      </div>
      <Text x={1130} y={290} w={300} size={190} weight={900} color={C.muted} align="center" style={{ opacity: q, transform: `scale(${0.7 + 0.3 * q})` }}>?</Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const num = (i: number) => pulse(f, at(scene, 1, 0.2 + i * 0.22), at(scene, 1, 0.38 + i * 0.22));
  const flash = (a: number, b: number) => pulse(f, at(scene, 2, a), at(scene, 2, b));
  const fl = flash(0.05, 0.3);
  const wl = flash(0.35, 0.62);
  const ce = flash(0.68, 0.95);
  const ring = pulse(f, at(scene, 3, 0.2), at(scene, 3, 0.6)) + pulse(f, at(scene, 3, 0.65), at(scene, 3, 0.95));
  const slide = ease(f, 0, 16);
  return (
    <>
      <Stage>
        <Room proj={BIG} faces={{ floor: ['#aeb5c0', 0.6 * fl], left: ['#aeb5c0', 0.5 * wl], back: ['#aeb5c0', 0.5 * wl], front: ['#aeb5c0', 0.5 * wl], end: ['#aeb5c0', 0.5 * wl], ceil: ['#aeb5c0', 0.6 * ce] }} />
        <Marks proj={BIG} nums={1} pl={[num(0), num(1), num(2)]} ring={Math.min(1, ring)} />
      </Stage>
      <div style={{ opacity: slide, transform: `translateX(${(1 - slide) * 80}px)` }}>
        <Card x={1070} y={130} w={810} size={40}>
          A room is <Mark on={at(scene, 1, 0.2)}>10 m</Mark> long, <Mark on={at(scene, 1, 0.42)}>6 m</Mark> wide and <Mark on={at(scene, 1, 0.64)}>8 m</Mark> tall. A spider walks on the floor, walls or ceiling from floor corner <b>A</b> to the opposite ceiling corner <b>B</b>. If <Mark on={at(scene, 4, 0.1)}><Tex tex="d" size={42} /></Mark> is the length of its shortest path, what is{' '}
          <Mark on={at(scene, 4, 0.5)}><Tex tex="d^2" size={42} /></Mark>?
        </Card>
      </div>
      <div style={{ position: 'absolute', left: 1070, top: 620, width: 810, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
        {['200', '296', '320', '360', '576'].map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, at(scene, 5, 0.1 + i * 0.14), 10), background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = BIG(A3);
  const b = BIG(B3);
  const mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const air = ease(f, at(scene, 0, 0.25), 24);
  const x = ease(f, at(scene, 0, 0.6), 10);
  return (
    <>
      <Stage>
        <Room proj={BIG} />
        <Marks proj={BIG} />
        <Route pts={[A3, B3]} proj={BIG} p={air} color={C.muted} w={7} dash />
        <g opacity={x} stroke={C.muted} strokeWidth={9} strokeLinecap="round">
          <line x1={mid[0] - 28} y1={mid[1] - 28} x2={mid[0] + 28} y2={mid[1] + 28} />
          <line x1={mid[0] + 28} y1={mid[1] - 28} x2={mid[0] - 28} y2={mid[1] + 28} />
        </g>
      </Stage>
      <Fx start={at(scene, 0, 0.1)}><Chip x={1090} y={250} color={C.primary}>walk on surfaces only</Chip></Fx>
      <Fx start={at(scene, 1, 0.1)}><Chip x={1090} y={400} color={VIO} size={36}>shortest walk A → B, then square it: d²</Chip></Fx>
    </>
  );
};

const makePause = (seconds: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Room proj={BIG} />
        <Marks proj={BIG} nums={1} />
      </Stage>
      <Text x={1480} y={170} w={760} size={48} align="center" style={fadeUp(f, 6)}>
        Shortest walk from A to B: what is d²?
      </Text>
      <Countdown scene={scene} seconds={seconds} x={1480} y={620} tick={TICK} />
    </>
  );
};

/** The room that hinges open: fold = back wall angle (0..1), morph = oblique → flat net view. */
const FoldRoom: React.FC<{ fold: number; morph: number; route: number; tint: number; grid?: number; floorFill?: number }> = ({ fold, morph, route, tint, grid = 0, floorFill = 0 }) => {
  const proj = blend(BIG, NET1P, morph);
  const rot = rotBack(fold);
  const other = Math.max(0, 1 - fold * 2.5);
  return (
    <>
      <Room proj={proj} rot={rot} other={other} dashed={fold < 0.02} faces={{ floor: [GREY, Math.max(floorFill, morph)], back: [VIO, 0.14 * tint] }} />
      <RoomGrid proj={proj} rot={rot} o={grid} />
      <Route pts={LONG} proj={proj} rot={rot} p={route} color={VIO} w={10} />
      <Marks proj={proj} rot={rot} />
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hint = 0.55 * (ease(f, at(scene, 0, 0.2), 14) - ease(f, at(scene, 0, 0.65), 14));
  const fold = Math.max(hint, ease(f, at(scene, 2, 0.1), 45));
  const morph = ease(f, at(scene, 2, 0.42), 45);
  const route = ease(f, at(scene, 1, 0.12), 42);
  const tint = ease(f, at(scene, 1, 0.3), 20);
  const grid = ease(f, at(scene, 2, 0.8), 14);
  const lab = (i: number, t: number) => ease(f, at(scene, i, t), 10);
  const P = NET1P([30 / 7, 6, 0]);
  const tri = ease(f, at(scene, 5, 0.1), 14);
  const A = N(NET1, 0, 0);
  const R = N(NET1, 10, 0);
  const T = N(NET1, 10, 14);
  const dia = ease(f, at(scene, 4, 0.1), 24);
  return (
    <>
      <Fx start={0} rise={false}>
          <Stage>
            <FoldRoom fold={fold} morph={morph} route={route} tint={tint} grid={grid} />
            <g opacity={tri}>
              <polygon points={`${A} ${R} ${T}`} fill={VIO} fillOpacity={0.12} />
              <Seg a={A} b={R} color={C.primary} w={12} />
              <Seg a={R} b={T} color={C.primary} w={12} />
            </g>
            <Dot p={P} color={VIO} r={13} o={ease(f, at(scene, 4, 0.5), 8)} />
            <Lbl p={[NET1[0] + 200, NET1[1] + 54]} text="10" o={lab(3, 0.15)} />
            <Lbl p={[526, N(NET1, 0, 3)[1]]} text="6" o={lab(3, 0.4)} />
            <Lbl p={[526, N(NET1, 0, 10)[1]]} text="8" o={lab(3, 0.5)} />
            <Br a={[490, N(NET1, 0, 0)[1]]} b={[490, N(NET1, 0, 14)[1]]} n={[-1, 0]} o={lab(3, 0.65)} />
            <Lbl p={[N(NET1, 10, 7)[0] + 54, N(NET1, 10, 7)[1]]} text="14" color={C.primary} o={tri} />
          </Stage>
      </Fx>
      <Fx start={at(scene, 0, 0.1)} end={at(scene, 2, 0.1)}><Chip x={1050} y={250} color={C.primary}>Unfold it flat</Chip></Fx>
      <Fx start={at(scene, 3, 0.65)}><Eq x={90} y={470} tex={String.raw`6 \,+\, 8 \,=\, 14`} size={58} /></Fx>
      <Fx start={at(scene, 4, 0.15)}><Chip x={1230} y={200} color={VIO} size={40}>straight line = shortest</Chip></Fx>
      <Fx start={at(scene, 5, 0.3)}><Eq x={1230} y={330} tex={String.raw`d^2 = 10^2 + 14^2`} /></Fx>
      <Fx start={at(scene, 6, 0.25)}><Eq x={1230} y={440} tex={String.raw`= 100 + 196 = 296`} /></Fx>
      <Fx start={at(scene, 6, 0.6)}><Chip x={1230} y={590} color={VIO}>long wall: 296</Chip></Fx>
    </>
  );
};

const O2: NO = [560, 500, 34];
const O3: NO = [560, 500, 34];

const SolMore: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const vis = (a: number, b?: number) => ease(f, L(a), 10) * (b === undefined ? 1 : 1 - ease(f, L(b), 8));
  const sm = SMALL;
  // routes on the small room
  const amber = ease(f, L(0, 0.2), 30) * (1 - ease(f, L(4), 8));
  const blue = ease(f, L(4, 0.2), 30) * (1 - ease(f, L(7), 8));
  const twin = ease(f, L(7, 0.3), 30) * (1 - ease(f, L(9), 8));
  const longR = ease(f, L(9, 0.1), 20);
  const win = ease(f, L(9, 0.85), 10);
  const n2 = vis(1, 4);
  const n3 = vis(5, 7);
  const lab = (i: number, t: number) => ease(f, L(i, t), 10);
  const bounce = pop(f, L(3, 0.1));
  const faces = {
    floor: [GREY, 0.9] as [string, number],
    end: [AMB, 0.18 * amber] as [string, number],
    front: [BLU, 0.16 * blue] as [string, number],
  };
  const endBlue = BLU; // end wall turns blue with the walls-only route
  const facesBlue = blue > 0 ? { ...faces, end: [endBlue, 0.16 * blue] as [string, number] } : faces;
  const chip296 = win > 0.5 ? GRN : VIO;
  return (
    <>
      <Stage>
        <Room proj={sm} w={4} faces={facesBlue} />
        <Marks proj={sm} size={44} />
        <Route pts={ENDW} proj={sm} p={amber} color={AMB} w={8} />
        <Route pts={WALLS} proj={sm} p={blue} color={BLU} w={8} />
        <Route pts={MIRROR} proj={sm} p={twin} color={PINK} w={8} />
        <Route pts={LONG} proj={sm} p={longR} color={VIO} w={9} glow={win > 0 ? GRN : undefined} />
        {/* Net 2: floor + end wall */}
        <g opacity={n2}>
          <NetRect o={O2} x0={0} y0={0} x1={10} y1={6} fill={GREY} />
          <NetRect o={O2} x0={10} y0={0} x1={18} y1={6} fill={AMB} fo={0.18} />
          <Seg a={N(O2, 0, 0)} b={N(O2, 18, 6)} color={AMB} w={9} o={ease(f, L(1, 0.7), 24)} />
          <Dot p={N(O2, 10, 10 / 3)} color={AMB} r={12} o={ease(f, L(1, 0.9), 8)} />
          <Seg a={N(O2, 0, 6)} b={N(O2, 18, 6)} color={AMB} w={14} o={ease(f, L(3, 0.35), 12) * 0.85} />
          <Lbl p={[N(O2, 0, 0)[0] - 36, N(O2, 0, 0)[1] + 34]} text="A" size={44} />
          <Lbl p={[N(O2, 18, 6)[0] + 34, N(O2, 18, 6)[1] - 34]} text="B" size={44} />
          <Lbl p={[N(O2, 5, 0)[0], O2[1] + 50]} text="10" o={lab(1, 0.2)} />
          <Lbl p={[N(O2, 14, 0)[0], O2[1] + 50]} text="8" o={lab(1, 0.4)} />
          <Br a={N(O2, 0, 0)} b={N(O2, 18, 0)} n={[0, 1]} o={lab(1, 0.55)} />
          <Lbl p={[O2[0] - 44, N(O2, 0, 3)[1]]} text="6" o={lab(1, 0.75)} />
        </g>
        {/* Net 3: front wall + end wall */}
        <g opacity={n3}>
          <NetRect o={O3} x0={0} y0={0} x1={10} y1={8} fill={BLU} fo={0.12} />
          <NetRect o={O3} x0={10} y0={0} x1={16} y1={8} fill={BLU} fo={0.22} />
          <Seg a={N(O3, 0, 0)} b={N(O3, 16, 8)} color={BLU} w={9} o={ease(f, L(5, 0.7), 24)} />
          <Dot p={N(O3, 10, 5)} color={BLU} r={12} o={ease(f, L(5, 0.9), 8)} />
          <Lbl p={[N(O3, 0, 0)[0] - 36, N(O3, 0, 0)[1] + 34]} text="A" size={44} />
          <Lbl p={[N(O3, 16, 8)[0] + 34, N(O3, 16, 8)[1] - 34]} text="B" size={44} />
          <Lbl p={[N(O3, 5, 0)[0], O3[1] + 50]} text="10" o={lab(5, 0.2)} />
          <Lbl p={[N(O3, 13, 0)[0], O3[1] + 50]} text="6" o={lab(5, 0.4)} />
          <Br a={N(O3, 0, 0)} b={N(O3, 16, 0)} n={[0, 1]} o={lab(5, 0.55)} />
          <Lbl p={[O3[0] - 44, N(O3, 0, 4)[1]]} text="8" o={lab(5, 0.75)} />
        </g>
      </Stage>
      {/* equation rows under the nets */}
      <Fx start={L(2, 0.3)} end={L(4)}><Eq x={560} y={720} tex={String.raw`18^2 + 6^2 = 324 + 36 = 360`} size={58} /></Fx>
      <Fx start={L(6, 0.3)} end={L(7)}><Eq x={560} y={720} tex={String.raw`16^2 + 8^2 = 256 + 64 = 320`} size={58} /></Fx>
      <Fx start={L(1, 0.5)} end={L(4)}><Eq x={620} y={636} tex={String.raw`10 + 8 = 18`} size={50} /></Fx>
      <Fx start={L(5, 0.5)} end={L(7)}><Eq x={620} y={636} tex={String.raw`10 + 6 = 16`} size={50} /></Fx>
      {/* results column */}
      <Fx start={0} rise={false}><Chip x={1280} y={200} color={chip296}>long wall: 296</Chip></Fx>
      <Fx start={L(2, 0.7)}><Chip x={1280} y={290} color={AMB}>end wall: 360</Chip></Fx>
      <Fx start={L(6, 0.7)}><Chip x={1280} y={380} color={BLU}>walls only: 320</Chip></Fx>
      <Fx start={L(3, 0.05)} end={L(4)}>
        <div style={{ position: 'absolute', left: 1280, top: 490, display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 56, fontWeight: 900, transform: `scale(${0.8 + 0.2 * bounce})` }}>296</div>
          <div style={{ fontSize: 60, fontWeight: 900 }}>{'<'}</div>
          <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 56, fontWeight: 900 }}>360</div>
        </div>
      </Fx>
      <Fx start={L(3, 0.3)} end={L(4)}><Chip x={1280} y={600} color={C.primary} size={40}>long wall wins!</Chip></Fx>
      <Fx start={L(3, 0.4)} end={L(4)}><Chip x={560} y={210} color={AMB} size={38}>long, skinny strip</Chip></Fx>
      <Fx start={L(7, 0.4)}><Chip x={90} y={600} color={PINK} size={38}>mirror twin → 296</Chip></Fx>
      <Fx start={L(8, 0.2)}><Chip x={1280} y={500} color={C.muted} size={36}>3+ faces: never shorter</Chip></Fx>
      <Fx start={L(9, 0.85)}><Chip x={1280} y={590} color={GRN} size={58}>296 · B</Chip></Fx>
      <Fx start={L(9, 0.85)}>
        <div style={{ position: 'absolute', left: 520, top: 720, display: 'flex', gap: 18 }}>
          {['200', '296', '320', '360', '576'].map((c, i) => (
            <div key={c} style={{ background: i === 1 ? GRN : C.card, color: i === 1 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ opacity: 0.6, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          ))}
        </div>
      </Fx>
      <Chime start={L(9, 0.9)} />
    </>
  );
};

const SQ = (x: number, y: number): Pt => [260 + 30 * x, 300 + 30 * y];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sq = ease(f, L(1, 0.1), 20);
  const split = ease(f, L(2, 0.25), 24);
  const lab = (i: number, t: number) => ease(f, L(i, t), 10);
  const cell = (x0: number, y0: number, x1: number, y1: number, fill: string, text: string, o: number, key: string) => {
    const a = SQ(x0, y0);
    const b = SQ(x1, y1);
    const c = SQ((x0 + x1) / 2, (y0 + y1) / 2);
    return (
      <g key={key} opacity={o}>
        <rect x={a[0]} y={a[1]} width={b[0] - a[0]} height={b[1] - a[1]} fill={fill} />
        <Lbl p={c} text={text} size={44} />
      </g>
    );
  };
  const boxO = ease(f, L(4, 0.1), 10);
  const hi = ease(f, L(9, 0.2), 10);
  const A = SQ(0, 0);
  const B = SQ(14, 14);
  return (
    <>
      <Stage>
        <g opacity={sq}>
          <rect x={A[0]} y={A[1]} width={B[0] - A[0]} height={B[1] - A[1]} fill={C.card} stroke={C.ink} strokeWidth={5} />
        </g>
        {cell(0, 0, 6, 6, VIO_SOFT, '6 × 6', split, 'tl')}
        {cell(6, 6, 14, 14, VIO_SOFT, '8 × 8', split, 'br')}
        {cell(6, 0, 14, 6, AMB_SOFT, '6 × 8', split, 'tr')}
        {cell(0, 6, 6, 14, AMB_SOFT, '6 × 8', split, 'bl')}
        <g opacity={split} stroke={C.ink} strokeWidth={4}>
          <line x1={SQ(6, 0)[0]} y1={SQ(6, 0)[1]} x2={SQ(6, 14)[0]} y2={SQ(6, 14)[1]} />
          <line x1={SQ(0, 6)[0]} y1={SQ(0, 6)[1]} x2={SQ(14, 6)[0]} y2={SQ(14, 6)[1]} />
        </g>
        <Lbl p={[SQ(3, 0)[0], SQ(3, 0)[1] - 34]} text="6" o={lab(1, 0.4)} />
        <Lbl p={[SQ(10, 0)[0], SQ(10, 0)[1] - 34]} text="8" o={lab(1, 0.55)} />
        <Lbl p={[SQ(0, 3)[0] - 36, SQ(0, 3)[1]]} text="6" o={lab(1, 0.65)} />
        <Lbl p={[SQ(0, 10)[0] - 36, SQ(0, 10)[1]]} text="8" o={lab(1, 0.8)} />
      </Stage>
      <Fx start={L(0, 0.3)} end={L(3, 0.5)}><Eq x={830} y={230} tex="14^2" size={72} /></Fx>
      <Fx start={L(3, 0.5)}>
        <div style={{ position: 'absolute', left: 830, top: 220, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
          <Tex tex={String.raw`d^2 =`} size={60} />
          <div style={{ border: `5px solid ${boxO > 0.5 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '2px 14px' }}>
            <Tex tex={String.raw`10^2 + 6^2 + 8^2`} size={60} />
          </div>
          <div style={{ marginLeft: 8 }}><Tex tex={String.raw`{\color{#f59f0a}{+\,2 \times 6 \times 8}}`} size={60} /></div>
        </div>
      </Fx>
      <Fx start={L(4, 0.3)} end={L(6)}><Chip x={900} y={315} color={C.primary} size={38}>same in every unfolding</Chip></Fx>
      <Fx start={L(5, 0.3)} end={L(9, 0.5)}><Eq x={830} y={390} tex={String.raw`100 + 36 + 64 = 200`} /></Fx>
      <Fx start={L(6, 0.3)} end={L(10)}><Eq x={830} y={470} tex={String.raw`d^2 = 200 + {\color{#f59f0a}{2 \times (\text{paired sides})}}`} size={56} /></Fx>
      <Fx start={L(6, 0.5)} end={L(7)}><Chip x={830} y={570} color={AMB} size={38}>the extra</Chip></Fx>
      <Fx start={L(7, 0.3)} end={L(10)}>
        <div style={{ position: 'absolute', left: 810, top: 546, width: 700, height: 86, borderRadius: 18, border: `5px solid ${GRN}`, opacity: hi }} />
        <Eq x={830} y={560} tex={String.raw`6 \text{ and } 8 \;\to\; 2 \times 48 = 96`} size={54} />
      </Fx>
      <Fx start={L(8, 0.2)} end={L(10)}><Eq x={830} y={640} tex={String.raw`6 \text{ and } 10 \;\to\; 2 \times 60 = 120`} size={54} /></Fx>
      <Fx start={L(8, 0.55)} end={L(10)}><Eq x={830} y={720} tex={String.raw`8 \text{ and } 10 \;\to\; 2 \times 80 = 160`} size={54} /></Fx>
      <Fx start={L(9, 0.35)}><Eq x={830} y={390} tex={String.raw`200 + 96 = 296`} color={GRN} /></Fx>
      <Fx start={L(10, 0.2)}>
        <Card x={830} y={560} w={1000} size={46} border={VIO}>corner → opposite corner:<br />keep the longest side by itself</Card>
      </Fx>
      <Chime start={L(9, 0.9)} />
    </>
  );
};

const TRAP = ['A · 200', 'C · 320', 'D · 360', 'E · 576'];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const px = TRAPR;
  const rooms = { floor: [GREY, 0.9] as [string, number] };
  const air = ease(f, L(1, 0.2), 26) * (1 - ease(f, L(2), 8));
  const blue = ease(f, L(2, 0.15), 30) * (1 - ease(f, L(3), 8));
  const amber = ease(f, L(3, 0.15), 30) * (1 - ease(f, L(4), 8));
  const e1 = ease(f, L(4, 0.35), 18);
  const e2 = ease(f, L(4, 0.62), 18);
  const e3 = ease(f, L(4, 0.8), 18);
  const walk = (a: number) => (a > 0 ? a : 0);
  const cardAt = [L(0, 0.1), L(2, 0.05), L(3, 0.05), L(4, 0.05)];
  const strikeAt = [L(1, 0.7), L(2, 0.85), L(3, 0.85), L(5, 0.8)];
  return (
    <>
      <Stage>
        <Room proj={px} w={4} faces={rooms} />
        <Marks proj={px} size={44} />
        <Route pts={[A3, B3]} proj={px} p={air} color={RED} w={7} dash />
        <Route pts={WALLS} proj={px} p={blue} color={BLU} w={8} />
        <Route pts={ENDW} proj={px} p={amber} color={AMB} w={8} />
        <Route pts={[A3, [10, 0, 0]]} proj={px} p={walk(e1)} color={RED} w={9} />
        <Route pts={[[10, 0, 0], [10, 6, 0]]} proj={px} p={walk(e2)} color={RED} w={9} />
        <Route pts={[[10, 6, 0], B3]} proj={px} p={walk(e3)} color={RED} w={9} />
        <Lbl p={[px([5, 0, 0])[0], px([5, 0, 0])[1] + 54]} text="10" o={e1} />
        <Lbl p={[px([10, 3, 0])[0] + 46, px([10, 3, 0])[1] + 16]} text="6" o={e2} />
        <Lbl p={[px([10, 6, 4])[0] + 40, px([10, 6, 4])[1]]} text="8" o={e3} />
      </Stage>
      {/* trap cards */}
      {TRAP.map((t, i) => {
        const s = ease(f, strikeAt[i], 10);
        return (
          <Fx key={t} start={cardAt[i]}>
            <div style={{ position: 'absolute', left: 1380, top: 190 + i * 112, width: 470, background: C.card, borderRadius: 22, padding: '12px 30px', fontSize: 54, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', color: s > 0.5 ? C.muted : C.ink }}>
              {t}
              <div style={{ position: 'absolute', left: 20, top: '50%', height: 8, borderRadius: 4, background: RED, width: `${s * 430}px` }} />
            </div>
          </Fx>
        );
      })}
      {/* middle column */}
      <Fx start={L(0, 0.3)} end={L(2)}><Eq x={640} y={300} tex={String.raw`10^2 + 6^2 + 8^2 = 200`} size={54} /></Fx>
      <Fx start={L(0, 0.55)} end={L(2)}>
        <Text x={640} y={390} w={600} size={48} color={C.muted} style={{ textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6 }}>+ extra</Text>
      </Fx>
      <Fx start={L(1, 0.3)} end={L(2)}><Chip x={640} y={470} color={RED} size={40}>through the air</Chip></Fx>
      <Fx start={L(2, 0.3)} end={L(3)}><Eq x={640} y={300} tex={String.raw`16^2 + 8^2 = 320`} /></Fx>
      <Fx start={L(3, 0.3)} end={L(4)}><Eq x={640} y={300} tex={String.raw`18^2 + 6^2 = 360`} /></Fx>
      <Fx start={L(4, 0.5)} end={L(5)}><Eq x={640} y={300} tex={String.raw`10 + 6 + 8 = 24`} /></Fx>
      <Fx start={L(5, 0.15)} end={L(6)}><Eq x={640} y={300} tex={String.raw`24 \times 24 = 576`} /></Fx>
      <Fx start={L(5, 0.5)} end={L(6)}><Chip x={640} y={410} color={C.muted} size={40}>real path, long way round</Chip></Fx>
      <Fx start={L(6, 0.3)}><Chip x={640} y={730} color={C.primary} size={44}>Path around a box? Unfold it → Pythagoras</Chip></Fx>
    </>
  );
};

// ---------- variant: the tall box ----------
const TALLB: Dim = [3, 2, 12];
const TP = tall(420, 760, 48);
const TA: P3 = [0, 0, 0];
const TB: P3 = [3, 2, 12];
const TMID: P3 = [3, 0, 7.2];

const BoxLabels: React.FC<{ o: number; cm: boolean; hl?: [number, number, number]; amb?: number }> = ({ o, cm, hl = [0, 0, 0], amb = 0 }) => {
  const a = TP([1.5, 0, 0]);
  const b = TP([3, 1, 0]);
  const c = TP([0, 0, 6]);
  const sfx = cm ? ' cm' : '';
  return (
    <>
      <Lbl p={[a[0], a[1] + 54]} text={`3${sfx}`} size={48 * (1 + 0.3 * hl[0])} color={amb > 0.5 ? AMB : C.ink} o={o} />
      <Lbl p={[b[0] + (cm ? 80 : 56), b[1] + 14]} text={`2${sfx}`} size={48 * (1 + 0.3 * hl[1])} color={amb > 0.5 ? AMB : C.ink} o={o} />
      <Lbl p={[c[0] - (cm ? 84 : 50), c[1]]} text={`12${sfx}`} size={48 * (1 + 0.3 * hl[2])} color={hl[2] > 0.1 ? VIO : C.ink} o={o} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ab = ease(f, L(1, 0.2), 10);
  const A = TP(TA);
  const B = TP(TB);
  return (
    <>
      <Stage>
        <Room proj={TP} dim={TALLB} w={5} />
        <Dot p={A} o={ab} />
        <Dot p={B} o={ab} />
        <Lbl p={[A[0] - 34, A[1] + 34]} text="A" o={ab} />
        <Lbl p={[B[0] + 34, B[1] - 34]} text="B" o={ab} />
        <BoxLabels o={ease(f, L(0, 0.4), 12)} cm />
      </Stage>
      <Fx start={0}>
        <Card x={800} y={190} w={1040} size={46}>
          A tall box is <Mark on={L(0, 0.35)}>3 cm</Mark> long, <Mark on={L(0, 0.55)}>2 cm</Mark> wide and <Mark on={L(0, 0.75)}>12 cm</Mark> tall.
          <Fx start={L(1, 0.05)} rise={false}><div style={{ position: 'relative', height: 0 }} /></Fx>
        </Card>
      </Fx>
      <Fx start={L(1, 0.1)}>
        <Card x={800} y={430} w={1040} size={46}>An ant walks on its faces from <b>A</b> to the opposite top corner <b>B</b>.</Card>
      </Fx>
      <Fx start={L(2, 0.1)}>
        <Card x={800} y={640} w={1040} size={46}>How long is its shortest path? <Mark on={L(2, 0.45)}>not squared!</Mark></Card>
      </Fx>
    </>
  );
};

const VarPause = (seconds: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const A = TP(TA);
  const B = TP(TB);
  return (
    <>
      <Stage>
        <Room proj={TP} dim={TALLB} w={5} />
        <Dot p={A} />
        <Dot p={B} />
        <Lbl p={[A[0] - 34, A[1] + 34]} text="A" />
        <Lbl p={[B[0] + 34, B[1] - 34]} text="B" />
        <BoxLabels o={1} cm />
      </Stage>
      <Text x={1400} y={170} w={900} size={48} align="center" style={fadeUp(f, 6)}>
        Shortest path from A to B, in cm?
      </Text>
      <Countdown scene={scene} seconds={seconds} x={1400} y={620} tick={TICK} />
    </>
  );
};

const NS: NO = [820, 700, 40];

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = TP(TA);
  const B = TP(TB);
  const route = ease(f, L(1, 0.25), 36);
  const tint = ease(f, L(1, 0.4), 20);
  const strip = ease(f, L(2, 0.25), 24);
  const dia = ease(f, L(2, 0.7), 24);
  const hl: [number, number, number] = [0, 0, pulse(f, L(0, 0.15), L(0, 0.5))];
  const pair = ease(f, L(0, 0.6), 10);
  const lab = (i: number, t: number) => ease(f, L(i, t), 10);
  return (
    <>
      <Stage>
        <Room proj={TP} dim={TALLB} w={5} faces={{ front: [BLU, 0.14 * tint], end: [BLU, 0.14 * tint] }} />
        <Route pts={[TA, TMID, TB]} proj={TP} p={route} color={VIO} w={9} />
        <Dot p={A} />
        <Dot p={B} />
        <Lbl p={[A[0] - 34, A[1] + 34]} text="A" />
        <Lbl p={[B[0] + 34, B[1] - 34]} text="B" />
        <BoxLabels o={1} cm hl={hl} amb={pair} />
        <g opacity={strip}>
          <NetRect o={NS} x0={0} y0={0} x1={3} y1={12} fill={BLU} fo={0.12} />
          <NetRect o={NS} x0={3} y0={0} x1={5} y1={12} fill={BLU} fo={0.22} />
          <Seg a={N(NS, 0, 0)} b={N(NS, 5, 12)} color={VIO} w={9} o={dia} />
          <Lbl p={[NS[0] + 60, NS[1] + 52]} text="3" o={lab(2, 0.5)} />
          <Lbl p={[NS[0] + 160, NS[1] + 52]} text="2" o={lab(2, 0.6)} />
          <Br a={N(NS, 0, 0)} b={N(NS, 5, 0)} n={[0, 1]} o={lab(2, 0.7)} />
          <Lbl p={[NS[0] + 100, NS[1] + 100]} text="5" o={lab(2, 0.8)} />
          <Lbl p={[NS[0] - 44, N(NS, 0, 6)[1]]} text="12" o={lab(2, 0.9)} />
          <Lbl p={[N(NS, 5, 12)[0] + 34, N(NS, 5, 12)[1] - 34]} text="B" />
          <Lbl p={[NS[0] - 36, NS[1] + 34]} text="A" />
        </g>
      </Stage>
      <Fx start={L(0, 0.15)} end={L(1)}><Chip x={90} y={330} color={VIO} size={38}>longest</Chip></Fx>
      <Fx start={L(0, 0.6)} end={L(1)}><Chip x={690} y={630} color={AMB} size={38}>pair</Chip></Fx>
      <Fx start={L(1, 0.5)}><Chip x={640} y={146} color={C.muted} size={38}>skips the floor</Chip></Fx>
      <Fx start={L(3, 0.2)}><Eq x={1130} y={380} tex={String.raw`5^2 + 12^2 = 25 + 144 = 169`} size={50} /></Fx>
      <Fx start={L(4, 0.15)}><Eq x={1130} y={500} tex={String.raw`13 \times 13 = 169`} size={58} /></Fx>
      <Fx start={L(4, 0.85)}><Chip x={1130} y={630} color={GRN} size={58}>d = 13 cm</Chip></Fx>
      <Chime start={L(4, 0.9)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fold = ease(f, L(0, 0.15), 40);
  const morph = ease(f, L(0, 0.45), 40);
  const grid = ease(f, L(0, 0.8), 14);
  const chips = ease(f, L(1, 0.4), 12);
  return (
    <>
      <Stage>
        <FoldRoom fold={fold} morph={morph} route={1} tint={1} grid={grid} />
      </Stage>
      <Fx start={L(0, 0.55)} end={L(1, 0.05)}>
        <Card x={1240} y={300} w={620} size={44}>Shortest path on a box: <b>unfold it flat</b>, draw a <b>straight line</b></Card>
      </Fx>
      <Fx start={L(1, 0.1)}>
        <Card x={1240} y={230} w={620} size={42}>Try every unfolding, keep the shortest.<br />Corner → opposite corner: pair the two shortest sides</Card>
      </Fx>
      <div style={{ position: 'absolute', left: 1240, top: 600, display: 'flex', gap: 16, opacity: chips, transform: `translateY(${(1 - chips) * 20}px)` }}>
        <Pill x={0} y={0} color={GRN} style={{ position: 'relative', fontSize: 46 }}>296</Pill>
        <Pill x={0} y={0} color={BLU} style={{ position: 'relative', fontSize: 46 }}>320</Pill>
        <Pill x={0} y={0} color={AMB} style={{ position: 'relative', fontSize: 46 }}>360</Pill>
      </div>
      <SignOff start={L(2, 0.1)} text="Happy exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5),
  sol1: Sol1,
  'sol1-more': SolMore,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: VarPause(5),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the two routes, no numbers, no answer.
const TH = obl(110, 570, 2.7);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Long wall', 'or', 'end wall?']}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Room proj={TH} w={6} faces={{ back: [VIO, 0.08], end: [AMB, 0.1] }} />
      <Route pts={LONG} proj={TH} p={1} color={VIO} w={16} />
      <Route pts={ENDW} proj={TH} p={1} color={AMB} w={16} />
      <Dot p={TH(B3)} r={15} />
      <Lbl p={[TH(B3)[0] - 4, TH(B3)[1] - 48]} text="B" size={60} />
      <Lbl p={[TH(A3)[0] - 14, TH(A3)[1] + 66]} text="A" size={60} />
      <Lbl p={[TH([5, 0, 0])[0], TH([5, 0, 0])[1] + 58]} text="10" size={52} />
      <Lbl p={[TH([10, 3, 0])[0] + 54, TH([10, 3, 0])[1] + 18]} text="6" size={52} />
      <Lbl p={[TH([0, 0, 4])[0] - 52, TH([0, 0, 4])[1]]} text="8" size={52} />
      <Spider p={[TH(A3)[0] + 4, TH(A3)[1] - 2]} s={1.1} />
      <Lbl p={[380, 80]} text="?" size={150} color={C.red} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
