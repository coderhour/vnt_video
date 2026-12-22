import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-tetrahedron-sliding-edges';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // stick AB
const PUR = '#7b61ff'; // stick CD
const ORA = '#ff9f1c'; // the gap
const RED = C.red;
const OK = C.green;
const INK = C.ink;
const MUTE = C.muted;
const GRN_D = '#08a46d';
const PUR_D = '#5b45d6';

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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textShadow: '0 0 5px #fff, 0 0 5px #fff, 0 0 8px #fff, 0 0 8px #fff', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2', fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- 3D: one projection for the whole video ----------
type V3 = [number, number, number];
type V2 = [number, number];
type Cam = { s: number; ox: number; oy: number };
type Op = number | ((f: number) => number);
const val = <U,>(v: U | ((f: number) => U), f: number): U => (typeof v === 'function' ? (v as (f: number) => U)(f) : v);
const pr = (p: V3, c: Cam): V2 => [c.ox + c.s * p[0] + 0.46 * c.s * p[1], c.oy - 0.29 * c.s * p[1] - c.s * p[2]];
const MAIN: Cam = { s: 56, ox: 560, oy: 700 };
const vis = (f: number, start: number, end: number, op: Op) => val(op, f) * ease(f, start, 8) * (1 - ease(f, end - 7, 7));
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const crs = (u: V3, v: V3): V3 => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const dot = (u: V3, v: V3) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const mix3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const unit = (a: V2, b: V2): V2 => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const pts2 = (ps: V2[]) => ps.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
const hull = (pts: V2[]): V2[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: V2, a: V2, b: V2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: V2[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  const up: V2[] = [];
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};

const VIEW: V3 = [0.46, -1, 0.29]; // toward the camera
const FACES: [number, number, number][] = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]]; // ABC ABD ACD BCD
const EDGES: { n: string; a: number; b: number; fs: [number, number] }[] = [
  { n: 'AB', a: 0, b: 1, fs: [0, 1] }, { n: 'CD', a: 2, b: 3, fs: [2, 3] },
  { n: 'AC', a: 0, b: 2, fs: [0, 2] }, { n: 'AD', a: 0, b: 3, fs: [1, 2] },
  { n: 'BC', a: 1, b: 2, fs: [0, 3] }, { n: 'BD', a: 1, b: 3, fs: [1, 3] },
];
const frontFace = (P: V3[], fi: number): boolean => {
  const [a, b, c] = FACES[fi];
  const opp = [0, 1, 2, 3].find((i) => !FACES[fi].includes(i))!;
  let n = crs(sub(P[b], P[a]), sub(P[c], P[a]));
  if (dot(n, sub(P[opp], P[a])) > 0) n = [-n[0], -n[1], -n[2]];
  return dot(n, VIEW) > 0;
};

/** Window fade for a group of SVG shapes. */
const G: React.FC<{ start?: number; end?: number; op?: Op; children: React.ReactNode }> = ({ start = -100, end = INF, op = 1, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, op);
  if (o <= 0.004) return null;
  return <g opacity={o}>{children}</g>;
};

/** The tetrahedron: thick green AB, thick purple CD, four thin grey edges (hidden ones dashed). */
const Tet: React.FC<{ P: V3[]; cam?: Cam; start?: number; end?: number; op?: Op; thin?: Op; ab?: Op; cd?: Op; sw?: number; letters?: number; faces?: { i: number; color: string; op: Op }[]; tags?: Partial<Record<'A' | 'B' | 'C' | 'D', string>> }> = ({
  P, cam = MAIN, start = -100, end = INF, op = 1, thin = 1, ab = 1, cd = 1, sw = 12, letters, faces = [], tags,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, op);
  if (o <= 0.004) return null;
  const S = P.map((p) => pr(p, cam));
  const front = [0, 1, 2, 3].map((i) => frontFace(P, i));
  const cen: V2 = [S.reduce((a, p) => a + p[0], 0) / 4, S.reduce((a, p) => a + p[1], 0) / 4];
  const names = ['A', 'B', 'C', 'D'] as const;
  return (
    <g opacity={o}>
      {faces.map((fc, i) => <polygon key={i} points={pts2(FACES[fc.i].map((k) => S[k]))} fill={fc.color} fillOpacity={val(fc.op, f)} stroke="none" />)}
      {EDGES.map((e) => {
        const stick = e.n === 'AB' || e.n === 'CD';
        const hidden = !front[e.fs[0]] && !front[e.fs[1]];
        const eo = stick ? val(e.n === 'AB' ? ab : cd, f) : val(thin, f);
        return (
          <line key={e.n} x1={S[e.a][0]} y1={S[e.a][1]} x2={S[e.b][0]} y2={S[e.b][1]} stroke={e.n === 'AB' ? GRN : e.n === 'CD' ? PUR : '#4a5160'}
            strokeWidth={stick ? sw : 5} strokeLinecap="round" strokeDasharray={!stick && hidden ? '12 10' : undefined} opacity={eo * (hidden && !stick ? 0.8 : 1)} />
        );
      })}
      {letters !== undefined && names.map((nm, i) => {
        const u = unit(cen, S[i]);
        const col = i < 2 ? GRN_D : PUR_D;
        return (
          <text key={nm} x={S[i][0] + u[0] * 46} y={S[i][1] + u[1] * 46} fontSize={52} fontWeight={900} fill={col} textAnchor="middle" dominantBaseline="central"
            stroke="#fff" strokeWidth={8} paintOrder="stroke" opacity={ease(f, letters, 10)}>{tags?.[nm] ?? nm}</text>
        );
      })}
    </g>
  );
};
const S3: React.FC<{ a: V3; b: V3; cam?: Cam; color?: string; sw?: number; dash?: string; start: number; end?: number; op?: Op; draw?: boolean }> = ({ a, b, cam = MAIN, color = INK, sw = 6, dash, start, end = INF, op = 1, draw = true }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, op);
  if (o <= 0.004) return null;
  const A = pr(a, cam), B = pr(b, cam);
  const p = draw ? ease(f, start, 14) : 1;
  return <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * p} y2={A[1] + (B[1] - A[1]) * p} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
const Poly3: React.FC<{ pts: V3[]; cam?: Cam; fill: string; op?: Op; stroke?: string; sw?: number; dash?: string; start?: number; end?: number; hullIt?: boolean }> = ({ pts, cam = MAIN, fill, op = 0.3, stroke, sw = 4, dash, start = -100, end = INF, hullIt = false }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, op);
  if (o <= 0.004) return null;
  const S = pts.map((p) => pr(p, cam));
  return <polygon points={pts2(hullIt ? hull(S) : S)} fill={fill} fillOpacity={o} stroke={stroke ?? fill} strokeOpacity={Math.min(1, o * 2.2)} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} />;
};
const Dot3: React.FC<{ p: V3; cam?: Cam; color?: string; r?: number; start: number; end?: number }> = ({ p, cam = MAIN, color = INK, r = 14, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 1);
  if (o <= 0.004) return null;
  const [x, y] = pr(p, cam);
  return <circle cx={x} cy={y} r={r * Math.min(1.15, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;
};
/** Right-angle mark at 3D point p between 3D directions u and v. */
const RA: React.FC<{ p: V3; u: V3; v: V3; cam?: Cam; size?: number; color?: string; start: number; end?: number; glow?: number }> = ({ p, u, v, cam = MAIN, size = 24, color = INK, start, end = INF, glow }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 1);
  if (o <= 0.004) return null;
  const c = pr(p, cam);
  const du = unit(c, pr([p[0] + u[0], p[1] + u[1], p[2] + u[2]], cam));
  const dv = unit(c, pr([p[0] + v[0], p[1] + v[1], p[2] + v[2]], cam));
  const g = glow !== undefined ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glow) / 40))) : 0;
  const sz = size * (1 + 0.5 * g);
  const q = (a: number, b: number): V2 => [c[0] + du[0] * a + dv[0] * b, c[1] + du[1] * a + dv[1] * b];
  return (
    <g opacity={o}>
      {g > 0.02 && <circle cx={c[0]} cy={c[1]} r={sz * 2.1} fill={ORA} fillOpacity={0.3 * g} />}
      <polyline points={pts2([q(sz, 0), q(sz, sz), q(0, sz)])} fill="none" stroke={g > 0.02 ? ORA : color} strokeWidth={5 + 3 * g} strokeLinejoin="round" />
    </g>
  );
};
/** Letter / number label next to a 3D point. */
const P3: React.FC<{ p: V3; cam?: Cam; dx?: number; dy?: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ p, cam = MAIN, dx = 0, dy = 0, start, end = INF, size = 52, color = INK, children }) => {
  const [x, y] = pr(p, cam);
  return <Label x={x + dx} y={y + dy - size * 0.6} start={start} end={end} size={size} color={color} center weight={900}>{children}</Label>;
};

// ---------- positions ----------
/** a0 slides A and B along the x axis, t slides C and D along their line (the y direction). */
const tet = (a0: number, t: number): V3[] => [[a0, 0, 0], [a0 + 6, 0, 0], [2, -3 + t, 5], [2, 5 + t, 5]];
const PP: V3 = [2, 0, 0];
const QQ: V3 = [2, 0, 5];
const X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1];
const neg = (v: V3): V3 => [-v[0], -v[1], -v[2]];
const dropShadow = { filter: 'drop-shadow(0 4px 10px rgba(30,40,80,0.10))' };

// ---------- question card + choices ----------
const QTEXT = 'In tetrahedron ABCD, AB = 6 and CD = 8. Lines AB and CD are perpendicular, and the shortest distance between them is 5. What is the volume of the tetrahedron?';
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; text?: string; fade?: boolean }> = ({ x, y, w, sz = 44, text = QTEXT, fade = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.34, ...(fade ? fadeUp(f, 0, 8) : {}) }}>
      {text}
    </div>
  );
};
const CHS = ['20', '32', '40', '48', '80'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; start: (i: number) => number }> = ({ x, y, w = 160, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHS.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * (w + 14), top: y, width: w, height: 92, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: '#fff', border: '5px solid #e3e6ee', borderRadius: 20, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start(i), 10) }}>
          <span style={{ fontSize: 40, fontWeight: 900, color: MUTE }}>{'ABCDE'[i]}</span>
          <span style={{ fontSize: 52, fontWeight: 900 }}>{t}</span>
        </div>
      ))}
    </>
  );
};

// ---------- scenes ----------
const LC: Cam = { s: 44, ox: 200, oy: 700 };
const RC: Cam = { s: 44, ox: 1040, oy: 700 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const tg = 4 * ease(f, L1 + 14, 70);
  const gA: V3 = [2, -3 + tg, 5], gB: V3 = [2, 5 + tg, 5];
  return (
    <>
      <Svg>
        <Tet P={tet(0, 0)} cam={LC} sw={11} />
        <Tet P={tet(0, 4)} cam={RC} sw={11} />
        <S3 a={[2, -5, 5]} b={[2, 11, 5]} cam={LC} color={PUR} sw={5} dash="3 12" start={L1 + 4} draw={false} op={0.7} />
        <S3 a={gA} b={gB} cam={LC} color={PUR} sw={11} dash="14 10" start={L1 + 10} op={0.55} draw={false} />
      </Svg>
      <Label x={760} y={60} start={4} size={92} weight={900} center>Left or right?</Label>
      <Chip x={332} y={250} start={10} color={GRN} size={64} center>L</Chip>
      <Chip x={1175} y={250} start={18} color={PUR} size={64} center>R</Chip>
    </>
  );
};

const GapMarks: React.FC<{ cam?: Cam; start: number; end?: number; glow?: number }> = ({ cam = MAIN, start, end = INF, glow }) => (
  <>
    <RA p={PP} u={Z} v={X} cam={cam} start={start} end={end} glow={glow} />
    <RA p={QQ} u={neg(Z)} v={Y} cam={cam} start={start} end={end} glow={glow} />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      <QCard x={980} y={100} w={890} sz={42} />
      <ChoiceRow x={990} y={520} start={(i) => at(scene, 5, 0.1 + i * 0.12)} />
      <Svg>
        <Tet P={tet(0, 0)} letters={6} />
        <S3 a={PP} b={QQ} color={ORA} sw={8} dash="14 10" start={L3 + 20} />
        <GapMarks start={L3 + 36} />
      </Svg>
      <P3 p={[3, 0, 0]} dy={64} start={L2 + 20} color={GRN_D} size={64}>6</P3>
      <P3 p={[2, 1, 5]} dx={-70} dy={-42} start={L2 + 70} color={PUR_D} size={64}>8</P3>
      <Label x={290} y={500} start={L3 + 6} size={56} weight={900} center>AB ⟂ CD</Label>
      <P3 p={[2, 0, 2.5]} dx={44} start={L3 + 50} color="#e08600" size={64}>5</P3>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const P = tet(0, 0);
  const cs = [at(scene, 0, 0.35), at(scene, 0, 0.5), at(scene, 0, 0.65), at(scene, 0, 0.8)];
  const n = cs.filter((c) => f >= c).length;
  const faceCols = ['#46dba8', '#9bcdff', '#c2b6ff', '#ffc680'];
  const fo = (i: number) => (g: number) => g * 0; void fo;
  const faces = faceCols.map((color, i) => ({ i, color, op: (ff: number) => 0.3 * ease(ff, at(scene, 0, 0.05 + i * 0.1), 8) * (1 - ease(ff, L1, 14)) }));
  const pulse = 1 + 0.5 * Math.max(0, Math.sin((f - L2) / 7)) * ease(f, L2, 6);
  return (
    <>
      <Svg>
        <Tet P={P} letters={4} faces={faces} thin={(ff) => 1 - 0.7 * ease(ff, L1, 14)} />
        {P.map((p, i) => <Dot3 key={i} p={p} color={ORA} r={13} start={cs[i]} end={L1 - 4} />)}
        <S3 a={PP} b={QQ} color={ORA} sw={8 * pulse} dash="14 10" start={L2 + 6} />
        <GapMarks start={L2 + 20} />
      </Svg>
      <Chip x={1000} y={170} start={cs[0]} end={L1 - 2} color={ORA} size={64}>{n} corner{n === 1 ? '' : 's'}</Chip>
      <Chip x={1000} y={170} start={L1 + 10} color={GRN} size={60}>AB</Chip>
      <Chip x={1180} y={170} start={L1 + 24} color={PUR} size={60}>CD</Chip>
      <Label x={1000} y={290} start={L1 + 50} size={50} color={MUTE} weight={800}>two sticks that never touch</Label>
      <P3 p={[2, 0, 2.5]} dx={44} start={L2 + 30} color="#e08600" size={64}>5</P3>
      <Chip x={1000} y={400} start={L2 + 40} color={INK} size={60}>Goal: volume</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const cam: Cam = { s: 40, ox: 140, oy: 785 };
  const [x5, y5] = pr([2, 0, 2.5], cam);
  return (
    <>
      <QCard x={60} y={100} w={1160} sz={40} fade={false} />
      <ChoiceRow x={60} y={360} start={() => -100} />
      <Svg>
        <Tet P={tet(0, 0)} cam={cam} sw={10} letters={0} />
        <S3 a={PP} b={QQ} cam={cam} color={ORA} sw={7} dash="12 9" start={0} draw={false} />
        <GapMarks cam={cam} start={0} />
      </Svg>
      <Label x={x5 + 18} y={y5 - 36} start={0} size={56} color="#e08600" weight={900}>5</Label>
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

// ---- Solution 1: slide the edges ----
const FOOT_B: V3 = [6 - 150 / 29, 0, 60 / 29]; // foot of B on the plane through A and line CD
const PLANE: V3[] = [[0, -5, 0], [0, 9, 0], [2, 9, 5], [2, -5, 5]];
const Tick: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => (
  <Label x={1010} y={y} start={start} size={50} weight={800} color={INK}><span style={{ color: OK, fontWeight: 900 }}>✓ </span>{children}</Label>
);
const Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const L1 = L(1), L6 = L(6);
  const t = f < L1 || f >= L6 ? 0 : 2 - 2 * Math.cos((2 * Math.PI * 3 * (f - L1)) / (L6 - L1));
  const P = tet(0, t);
  return (
    <>
      <Svg>
        <S3 a={[2, -6, 5]} b={[2, 11, 5]} color={PUR} sw={5} dash="3 12" start={L1 + 4} draw={false} op={0.7} />
        <Poly3 pts={PLANE} fill={PUR} op={0.08} stroke={PUR} dash="12 10" sw={3} start={L(4)} />
        <Tet P={P} letters={0} faces={[{ i: 2, color: PUR, op: (ff) => 0.28 * ease(ff, L(2), 10) }]} />
        <S3 a={P[0]} b={[2, 0, 5]} color={INK} sw={5} dash="10 8" start={L(3)} />
        <RA p={[2, 0, 5]} u={sub([0, 0, 0], [2, 0, 5])} v={Y} start={L(3) + 14} />
        <S3 a={[6, 0, 0]} b={FOOT_B} color={GRN_D} sw={6} dash="10 8" start={L(5)} />
        <RA p={FOOT_B} u={[2 / 5 * 0 + 5, 0, -2]} v={[2, 0, 5]} start={L(5) + 14} size={20} />
      </Svg>
      <Rw x={1010} y={130} tex={T`V=\dfrac13\times\text{base area}\times\text{height}`} start={6} size={54} />
      <Tick y={290} start={L(2) + 10}>base CD: same line</Tick>
      <Tick y={370} start={L(3) + 20}>A to line CD: same</Tick>
      <Tick y={450} start={L(4) + 30}>triangle ACD: same plane</Tick>
      <Label x={FOOT_B[0] * 0 + pr([4.3, 0, 1.4], MAIN)[0]} y={pr([4.3, 0, 1.4], MAIN)[1] - 40} start={L(5) + 20} size={60} weight={900} color={GRN_D}>h</Label>
      <Tick y={530} start={L(5) + 40}>B to the plane: h, same</Tick>
      <Chip x={1300} y={640} start={L6 + 10} color={OK} size={110} center>L = R</Chip>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

const Easy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const len1 = L2 - L1;
  const u0 = Math.min(1, Math.max(0, f / Math.max(1, L1 - 4)));
  let a0 = 0, t = 0;
  if (f < L1) a0 = 1 - Math.cos(2 * Math.PI * u0) > 0 ? 1 - Math.cos(2 * Math.PI * u0) : 0; // 0 -> 2 -> 0
  else { t = 3 * ease(f, L1 + 4, len1 * 0.42); a0 = 2 * ease(f, L1 + len1 * 0.5, len1 * 0.4); }
  const P = tet(a0, t);
  return (
    <>
      <Svg>
        <S3 a={[-3, 0, 0]} b={[11, 0, 0]} color={GRN} sw={5} dash="3 12" start={4} end={L1 - 4} draw={false} op={0.8} />
        <S3 a={[2, -6, 5]} b={[2, 11, 5]} color={PUR} sw={5} dash="3 12" start={L1 + 2} end={L1 + len1 * 0.5} draw={false} op={0.8} />
        <S3 a={[-3, 0, 0]} b={[11, 0, 0]} color={GRN} sw={5} dash="3 12" start={L1 + len1 * 0.5} end={L2} draw={false} op={0.8} />
        <Tet P={P} letters={0} />
        <S3 a={[2, 0, 0]} b={[2, 0, 5]} color={ORA} sw={8} dash="14 10" start={L2 + 10} />
        <RA p={[2, 0, 0]} u={Z} v={X} start={L2 + 24} glow={L4 + 6} />
        <RA p={[2, 0, 5]} u={neg(Z)} v={Y} start={L2 + 24} glow={L4 + 6} />
      </Svg>
      <Label x={pr([2, 0, 2.5], MAIN)[0] + 28} y={pr([2, 0, 2.5], MAIN)[1] - 36} start={L2 + 30} end={L3} size={56} color="#e08600" weight={900}>gap</Label>
      <Label x={pr([2, 0, 2.5], MAIN)[0] + 28} y={pr([2, 0, 2.5], MAIN)[1] - 36} start={L3 + 20} size={56} color="#e08600" weight={900}>AC = 5</Label>
      <Chip x={1120} y={200} start={L1 + 10} end={L2} color={PUR} size={54}>1. slide CD</Chip>
      <Chip x={1120} y={300} start={L1 + Math.round(len1 * 0.5)} end={L2} color={GRN} size={54}>2. slide AB</Chip>
      <Chip x={1140} y={560} start={L4 + 8} color={ORA} size={54}>AC ⟂ AB</Chip>
      <Chip x={1140} y={660} start={L4 + 24} color={ORA} size={54}>AC ⟂ CD</Chip>
    </>
  );
};

const EASY = tet(2, 3);
const Volume: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Svg>
        <S3 a={[2, 0, 0]} b={[8, 0, 0]} color={GRN} sw={26} start={L(2)} end={L(4)} op={0.3} draw={false} />
        <Tet P={EASY} letters={0} faces={[{ i: 2, color: PUR, op: (ff) => 0.3 * ease(ff, L(0), 10) }]} />
        <RA p={[2, 0, 5]} u={neg(Z)} v={Y} start={L(0) + 20} />
        <RA p={[2, 0, 0]} u={Z} v={X} start={L(2) + 10} />
        <S3 a={[2, 0, 0]} b={[2, 3.4, 0]} color={PUR} sw={5} dash="10 8" start={L(2) + 20} />
        <RA p={[2, 0, 0]} u={Y} v={X} start={L(2) + 34} size={20} />
      </Svg>
      <P3 p={[2, 0, 2.5]} dx={-44} start={L(1) + 10} color="#e08600" size={60}>5</P3>
      <P3 p={[2, 4, 5]} dx={-56} dy={-30} start={L(1) + 40} color={PUR_D} size={60}>8</P3>
      <P3 p={[5, 0, 0]} dy={66} start={L(3) + 14} color={GRN_D} size={64}>6</P3>
      <Label x={940} y={140} start={L(2) + 30} size={46} color={MUTE} weight={800}>AB sticks straight out of the wall</Label>
      <Rw x={1100} y={250} tex={T`\tfrac12\times5\times8=20`} start={L(1) + 60} size={64} color={PUR_D} />
      <Rw x={1100} y={400} tex={T`\tfrac13\times20\times6=40`} start={L(4) + 12} size={64} box beat={lineEnd(scene, 4) - 6} />
      <Chip x={1100} y={590} start={L(5) + 4} color={OK} size={64}>C · 40</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---- Solution 2: slice it ----
const CutPlane: V3[] = [[2, -4.5, -0.6], [2, 6.5, -0.6], [2, 6.5, 5.8], [2, -4.5, 5.8]];
const Cut: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Svg>
        <Poly3 pts={CutPlane} fill={ORA} op={0.2} stroke={ORA} dash="14 10" sw={4} start={L(1)} />
        <Tet P={tet(0, 0)} letters={0} />
        <RA p={PP} u={X} v={Y} start={L(1) + 40} size={22} />
        <Dot3 p={PP} color={INK} r={13} start={L(3) + 10} />
      </Svg>
      <Chip x={1000} y={170} start={L(0) + 20} color={ORA} size={58}>2 pyramids</Chip>
      <Label x={1000} y={310} start={L(1) + 40} size={50} color={MUTE} weight={800}>a flat cut holding CD</Label>
      <Rw x={1000} y={400} tex={T`\text{CD}\perp\text{AB}`} start={L(2) + 14} size={70} />
      <Label x={1380} y={400} start={L(2) + 40} size={70} color={OK} weight={900}>✓</Label>
      <P3 p={PP} dx={40} dy={50} start={L(3) + 14} size={60}>P</P3>
    </>
  );
};

const Slice: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const P = tet(0, 0);
  return (
    <>
      <Svg>
        <Poly3 pts={CutPlane} fill={ORA} op={0.1} stroke={ORA} dash="14 10" sw={3} start={2} />
        <Tet P={P} letters={0} thin={0.5} />
        <Poly3 pts={[PP, P[2], P[3]]} fill={ORA} op={0.35} stroke={ORA} start={L(0)} />
        <S3 a={PP} b={QQ} color={ORA} sw={8} dash="14 10" start={L(1)} />
        <GapMarks start={L(1) + 16} />
        <Dot3 p={PP} color={INK} r={13} start={0} />
        <Dot3 p={QQ} color={INK} r={13} start={L(1)} />
      </Svg>
      <P3 p={PP} dx={40} dy={50} start={0} size={60}>P</P3>
      <P3 p={QQ} dx={46} dy={30} start={L(1) + 10} size={60}>Q</P3>
      <P3 p={[2, 1, 5]} dx={-70} dy={-42} start={L(0) + 40} color={PUR_D} size={60}>8</P3>
      <P3 p={[2, 0, 2.5]} dx={-44} start={L(1) + 50} color="#e08600" size={64}>5</P3>
      <Label x={1000} y={150} start={L(0) + 10} size={52} weight={900} color="#e08600">slice: triangle PCD</Label>
      <Label x={1000} y={260} start={L(1) + 20} size={46} weight={800} color={MUTE} w={860}>PQ ⟂ CD, so PQ is the slice's height</Label>
      <Rw x={1000} y={430} tex={T`\tfrac12\times8\times5=20`} start={L(2) + 40} size={68} color="#e08600" />
    </>
  );
};

const Sum: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const P = tet(0, 0);
  const A = P[0], B = P[1], Cc = P[2], D = P[3];
  const hl = (x: number) => 0.9 * x;
  void hl;
  return (
    <>
      <Svg>
        <Poly3 pts={[A, PP, Cc, D]} hullIt fill={GRN} op={0.25} start={L(0)} end={L(2) + 40} />
        <Poly3 pts={[B, PP, Cc, D]} hullIt fill={PUR} op={0.25} start={L(1)} end={L(2) + 40} />
        <Tet P={P} letters={0} />
        <S3 a={PP} b={Cc} color={ORA} sw={4} start={L(0)} />
        <S3 a={PP} b={D} color={ORA} sw={4} start={L(0)} />
        <S3 a={A} b={PP} color={GRN} sw={20} start={L(0) + 14} op={0.6} />
        <S3 a={PP} b={B} color={PUR} sw={20} start={L(1) + 6} op={0.6} />
        <Dot3 p={PP} color={INK} r={13} start={0} />
      </Svg>
      <P3 p={PP} dx={0} dy={52} start={0} size={60}>P</P3>
      <Chip x={1000} y={120} start={L(0) + 16} end={L(2)} color={GRN} size={54}>top: height PA</Chip>
      <Chip x={1000} y={220} start={L(1) + 10} end={L(2)} color={PUR} size={54}>bottom: height PB</Chip>
      <Rw x={980} y={130} tex={T`\tfrac13\cdot20\cdot PA+\tfrac13\cdot20\cdot PB`} start={L(2) + 6} size={52} />
      <Rw x={980} y={250} tex={T`PA+PB=6`} start={L(3) + 6} size={58} />
      <Rw x={980} y={350} tex={T`\tfrac13\times20\times6=40`} start={L(3) + 70} size={58} color={OK} />
      <Rw x={980} y={470} tex={T`\tfrac16\times{\color{#0cc281}6}\times{\color{#7b61ff}8}\times{\color{#ff9f1c}5}`} start={L(4) + 10} size={64} />
      <Card x={970} y={600} w={900} h={190} start={L(5) + 4} color={OK} />
      <Rw x={1010} y={620} tex={T`V=\tfrac16\times AB\times CD\times\text{gap}`} start={L(5) + 14} size={56} />
      <Label x={1010} y={715} start={L(5) + 30} size={46} weight={800} color={MUTE}>if AB ⟂ CD</Label>
    </>
  );
};

// ---- traps ----
const Corner40: React.FC<{ start: number }> = ({ start }) => <Chip x={1560} y={150} start={start + 20} color={OK} size={44} soft>C · 40</Chip>;
const TrapHead: React.FC<{ start: number; text: string }> = ({ start, text }) => (
  <>
    <Card x={60} y={110} w={1800} h={700} start={start} color={RED} />
    <Chip x={100} y={140} start={start + 4} color={RED} size={60}>{text}</Chip>
    <Corner40 start={start} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = [0, 1, 2, 3].map((i) => at(scene, i));
  const e = [at(scene, 1) - 4, at(scene, 2) - 4, at(scene, 3) - 4];
  const P = tet(0, 0);
  return (
    <>
      <Win from={s[0] - 2} to={e[0]}>
        <TrapHead start={s[0]} text="A · 20" />
        <Rw x={140} y={320} tex={T`\tfrac12\times8\times5=20`} start={s[0] + 20} size={90} color={RED} />
        <Label x={140} y={500} start={s[0] + 70} size={58} weight={900} color={INK}>the slice's area</Label>
        <Label x={140} y={590} start={s[0] + 100} size={52} weight={800} color={MUTE}>an area, not a volume</Label>
        <Svg>
          <G start={s[0] + 30}>
            <polygon points="1250,660 1650,660 1420,410" fill={ORA} fillOpacity={0.35} stroke={ORA} strokeWidth={5} />
            <line x1={1420} y1={410} x2={1420} y2={660} stroke={ORA} strokeWidth={6} strokeDasharray="12 9" />
          </G>
        </Svg>
        <Label x={1450} y={668} start={s[0] + 40} size={56} weight={900} color={PUR_D} center>8</Label>
        <Label x={1445} y={520} start={s[0] + 50} size={56} weight={900} color="#e08600">5</Label>
      </Win>
      <Win from={s[1] - 2} to={e[1]}>
        <TrapHead start={s[1]} text="B · 32" />
        <Rw x={140} y={320} tex={T`\tfrac16\times6\times8\times\textcolor{#ef4343}{\cancel{4}}=32`} start={s[1] + 20} size={90} />
        <Chip x={140} y={520} start={s[1] + 90} color={OK} size={60}>the gap is 5</Chip>
        <Label x={140} y={640} start={s[1] + 110} size={50} weight={800} color={MUTE}>it would need a gap of 4</Label>
      </Win>
      <Win from={s[2] - 2} to={e[2]}>
        <TrapHead start={s[2]} text="D · 48" />
        <Rw x={140} y={320} tex={T`6\times8=48`} start={s[2] + 20} size={90} color={RED} />
        <Chip x={140} y={520} start={s[2] + 80} color={RED} size={58} soft>no gap</Chip>
        <Chip x={460} y={520} start={s[2] + 110} color={RED} size={58} soft>no one sixth</Chip>
      </Win>
      <Win from={s[3] - 2}>
        <TrapHead start={s[3]} text="E · 80" />
        <Rw x={140} y={320} tex={T`\tfrac13\times6\times8\times5=80`} start={s[3] + 20} size={90} color={RED} />
        <Rw x={140} y={520} tex={T`\tfrac13\times\textcolor{#ef4343}{\tfrac12}=\tfrac16`} start={at(scene, 4) + 12} size={90} />
        <Label x={140} y={680} start={at(scene, 4) + 50} size={50} weight={800} color={RED}>the missing one half</Label>
      </Win>
    </>
  );
};

// ---- variant ----
const VC: Cam = { s: 56, ox: 160, oy: 740 };
const VP: V3[] = [[0, 0, 0], [4, 0, 0], [0, 0, 7], [0, 9, 7]];
const VarFig: React.FC<{ start: number; gap: number; cam?: Cam }> = ({ start, gap, cam = VC }) => (
  <>
    <Svg>
      <Tet P={VP} cam={cam} letters={start} />
      <S3 a={VP[0]} b={VP[2]} cam={cam} color={ORA} sw={8} dash="14 10" start={gap} />
      <RA p={VP[0]} u={Z} v={X} cam={cam} start={gap + 16} />
      <RA p={VP[2]} u={neg(Z)} v={Y} cam={cam} start={gap + 16} />
    </Svg>
    <P3 p={[2, 0, 0]} cam={cam} dy={66} start={start + 14} color={GRN_D} size={64}>4</P3>
    <P3 p={[0, 3.5, 7]} cam={cam} dx={-56} dy={-30} start={start + 24} color={PUR_D} size={64}>9</P3>
    <P3 p={[0, 0, 3.5]} cam={cam} dx={-44} start={gap + 24} color="#e08600" size={64}>7</P3>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={760} y={110} w={1100} sz={46} text="Now AB = 4 and CD = 9, and they are still perpendicular. The shortest distance between them is 7. What is the volume?" />
    <VarFig start={4} gap={at(scene, 1)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={600} y={100} w={1000} sz={40} fade={false} text="AB = 4, CD = 9, AB ⟂ CD, distance 7. What is the volume?" />
    <VarFig start={0} gap={0} cam={VC} />
    <Countdown scene={scene} seconds={5} x={1400} y={560} tick={TICK} />
  </>
);
const VarAns: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <VarFig start={0} gap={0} />
      <Rw x={820} y={150} tex={T`\tfrac16\times4\times9\times7`} start={L(0) + 20} size={72} />
      <Rw x={820} y={290} tex={T`4\times9=36`} start={L(1) + 10} size={68} />
      <Rw x={820} y={400} tex={T`36\times7=252`} start={L(1) + 90} size={68} />
      <Rw x={820} y={540} tex={T`252\div6=42`} start={L(2) + 50} size={76} box beat={lineEnd(scene, 2) - 8} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const t = 2 - 2 * Math.cos((2 * Math.PI * 2 * f) / Math.max(1, L1 - 6));
  const sm: Cam = { s: 44, ox: 120, oy: 640 };
  const sl: Cam = { s: 44, ox: 960, oy: 640 };
  const P = tet(0, 0);
  return (
    <>
      <Win to={L2}>
        <Svg>
          <Tet P={tet(0, f < L1 ? t : 0)} cam={sm} sw={10} />
          <Tet P={P} cam={sl} sw={10} start={L1 + 10} faces={[{ i: 2, color: ORA, op: 0.3 }]} />
          <Poly3 pts={CutPlane} cam={sl} fill={ORA} op={0.15} stroke={ORA} dash="12 9" sw={3} start={L1 + 10} />
        </Svg>
        <Label x={260} y={730} center start={10} size={60} weight={900} color={PUR_D}>slide</Label>
        <Label x={1100} y={730} center start={L1 + 14} size={60} weight={900} color="#e08600">slice</Label>
      </Win>
      <Win from={L2 - 2}>
        <Card x={300} y={260} w={1320} h={300} start={L2 + 2} color={OK} />
        <Rw x={960} y={310} center tex={T`V=\tfrac16\times AB\times CD\times\text{gap}`} start={L2 + 12} size={84} />
        <Label x={960} y={450} center start={L2 + 30} size={54} weight={800} color={MUTE}>when AB ⟂ CD</Label>
      </Win>
      <SignOff start={at(scene, 3, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-slide': Slide,
  'sol1-easy': Easy,
  'sol1-volume': Volume,
  'sol2-cut': Cut,
  'sol2-slice': Slice,
  'sol2-sum': Sum,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the two hook tetrahedra, 6 and 8 on the sticks, a dashed 5 on each, a "?" between. No answer.
export const Thumb: React.FC = () => {
  const l: Cam = { s: 40, ox: 20, oy: 500 };
  const r: Cam = { s: 40, ox: 390, oy: 500 };
  const gap = (cam: Cam) => {
    const a = pr(PP, cam), b = pr(QQ, cam);
    return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={ORA} strokeWidth={9} strokeDasharray="14 10" strokeLinecap="round" />;
  };
  const tx = (cam: Cam, p: V3, dx: number, dy: number, s: string, c: string) => {
    const q = pr(p, cam);
    return <text x={q[0] + dx} y={q[1] + dy} fontSize={64} fontWeight={900} fill={c} textAnchor="middle" dominantBaseline="central" stroke="#fff" strokeWidth={9} paintOrder="stroke">{s}</text>;
  };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which Is', 'Bigger?']}>
      <svg width={680} height={640} viewBox="0 0 680 640" style={{ overflow: 'visible' }}>
        <Tet P={tet(0, 0)} cam={l} sw={14} />
        <Tet P={tet(0, 4)} cam={r} sw={14} />
        <S3 a={[2, 1, 5]} b={[2, -1.8, 5]} cam={r} color={PUR} sw={8} dash="4 12" start={-100} draw={false} op={0.85} />
        {gap(l)}{gap(r)}
        {tx(l, [3, 0, 0], 0, 52, '6', GRN_D)}
        {tx(r, [3, 0, 0], 0, 52, '6', GRN_D)}
        {tx(l, [2, 1.5, 5], -44, -34, '8', PUR_D)}
        {tx(r, [2, 6, 5], -10, -50, '8', PUR_D)}
        {tx(l, [2, 0, 2.5], 38, 0, '5', '#e08600')}
        {tx(r, [2, 0, 2.5], 38, 0, '5', '#e08600')}
        <text x={310} y={300} fontSize={150} fontWeight={900} fill={RED} textAnchor="middle" dominantBaseline="central">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
