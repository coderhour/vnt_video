import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-twisted-cube-rectangles';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const BLU = C.blue;
const AMB = C.amber;
const MUT = C.muted;
const OK = C.green;
const T = String.raw;

// ---------- 3D figure: one projection everywhere ----------
type V3 = [number, number, number];
const P3 = (p: V3): [number, number] => [160 + 170 * p[0] + 75 * p[1], 800 - 45 * p[1] - 170 * p[2]];
const S2 = (p: V3) => P3(p).join(',');
const lerp = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const useO = (t: number, out?: number, dur = 10) => {
  const f = useCurrentFrame();
  return ease(f, t, dur) * (out === undefined ? 1 : fadeTo(f, out, 0, dur));
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    {children}
  </svg>
);
/** An svg layer that fades in at t and (optionally) out at `out`. */
const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const o = useO(t, out);
  return o <= 0 ? null : (
    <Svg>
      <g opacity={o}>{children}</g>
    </Svg>
  );
};

const Cube: React.FC<{ zmax?: number; dim?: number }> = ({ zmax = 2, dim = 1 }) => {
  const dots: V3[] = [];
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z <= zmax; z++) dots.push([x, y, z]);
  const lines: [V3, V3][] = [];
  for (const [x, y, z] of dots) {
    if (x < 2) lines.push([[x, y, z], [x + 1, y, z]]);
    if (y < 2) lines.push([[x, y, z], [x, y + 1, z]]);
    if (z < zmax) lines.push([[x, y, z], [x, y, z + 1]]);
  }
  const E: V3[] = [[0, 0, 0], [2, 0, 0], [2, 2, 0], [0, 2, 0]];
  const top = (p: V3): V3 => [p[0], p[1], zmax];
  const edges: [V3, V3][] = [];
  for (let i = 0; i < 4; i++) {
    edges.push([E[i], E[(i + 1) % 4]], [top(E[i]), top(E[(i + 1) % 4])], [E[i], top(E[i])]);
  }
  return (
    <Svg>
      <g opacity={dim}>
        {lines.map(([a, b], i) => (
          <line key={i} x1={P3(a)[0]} y1={P3(a)[1]} x2={P3(b)[0]} y2={P3(b)[1]} stroke="#e4e4e4" strokeWidth={2.5} />
        ))}
        {edges.map(([a, b], i) => (
          <line key={i} x1={P3(a)[0]} y1={P3(a)[1]} x2={P3(b)[0]} y2={P3(b)[1]} stroke="#bbb" strokeWidth={3.5} />
        ))}
        {dots.map((p, i) => (
          <circle key={i} cx={P3(p)[0]} cy={P3(p)[1]} r={11} fill="#333" opacity={0.82 - 0.17 * p[1]} />
        ))}
      </g>
    </Svg>
  );
};

/** Right-angle mark drawn in 3D (projected): at corner c between neighbours a and b. */
const raPath = (a: [number, number], c: [number, number], b: [number, number], s = 36) => {
  const da = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1;
  const db = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1;
  const p1: [number, number] = [c[0] + ((a[0] - c[0]) / da) * s, c[1] + ((a[1] - c[1]) / da) * s];
  const p3: [number, number] = [c[0] + ((b[0] - c[0]) / db) * s, c[1] + ((b[1] - c[1]) / db) * s];
  const p2: [number, number] = [p1[0] + p3[0] - c[0], p1[1] + p3[1] - c[1]];
  return `M${p1} L${p2} L${p3}`;
};

const Poly3: React.FC<{ p: V3[]; t?: number; out?: number; color?: string; fill?: number; w?: number; dash?: string; mark?: number; sides?: number[]; sideColor?: string; sideW?: number }> = ({
  p, t = 0, out, color = VIO, fill = 0.2, w = 7, dash, mark, sides = [], sideColor = GRN, sideW,
}) => {
  const sc = p.map(P3);
  return (
    <G t={t} out={out}>
      <polygon points={p.map(S2).join(' ')} fill={color} fillOpacity={fill} stroke={color} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} />
      {sides.map((i) => (
        <line key={i} x1={sc[i][0]} y1={sc[i][1]} x2={sc[(i + 1) % 4][0]} y2={sc[(i + 1) % 4][1]} stroke={sideColor} strokeWidth={sideW ?? w + 4} strokeLinecap="round" />
      ))}
      {mark !== undefined && <path d={raPath(sc[(mark + 3) % 4], sc[mark], sc[(mark + 1) % 4])} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
    </G>
  );
};

const Seg3: React.FC<{ a: V3; b: V3; t?: number; out?: number; color?: string; w?: number; dash?: string; arrow?: boolean }> = ({ a, b, t = 0, out, color = GRN, w = 8, dash, arrow }) => {
  const [x1, y1] = P3(a);
  const [x2, y2] = P3(b);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  return (
    <G t={t} out={out}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
      {arrow && <path d={`M${x2},${y2} l${-26 * Math.cos(ang - 0.5)},${-26 * Math.sin(ang - 0.5)} M${x2},${y2} l${-26 * Math.cos(ang + 0.5)},${-26 * Math.sin(ang + 0.5)}`} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" />}
    </G>
  );
};

const Box3: React.FC<{ x: [number, number]; y: [number, number]; z: [number, number]; t?: number; out?: number; color?: string; w?: number }> = ({ x, y, z, t = 0, out, color = MUT, w = 4 }) => {
  const c = (i: number, j: number, k: number): V3 => [x[i], y[j], z[k]];
  const es: [V3, V3][] = [];
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
    es.push([c(0, a, b), c(1, a, b)], [c(a, 0, b), c(a, 1, b)], [c(a, b, 0), c(a, b, 1)]);
  }
  return (
    <G t={t} out={out}>
      {es.map(([a, b], i) => (
        <line key={i} x1={P3(a)[0]} y1={P3(a)[1]} x2={P3(b)[0]} y2={P3(b)[1]} stroke={color} strokeWidth={w} strokeDasharray="14 10" />
      ))}
    </G>
  );
};

/** A whole layer of the block, tinted. axis 0/1/2 = x/y/z, k = 0..2. */
const Plane3: React.FC<{ axis: 0 | 1 | 2; k: number; t?: number; out?: number; color?: string; fill?: number; zmax?: number }> = ({ axis, k, t = 0, out, color = GRN, fill = 0.22, zmax = 2 }) => {
  const m: V3 = [2, 2, zmax];
  const corner = (a: number, b: number): V3 => {
    const o = [0, 1, 2].filter((i) => i !== axis);
    const v: V3 = [0, 0, 0];
    v[axis] = k;
    v[o[0]] = a * m[o[0]];
    v[o[1]] = b * m[o[1]];
    return v;
  };
  const ps = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)];
  return (
    <G t={t} out={out}>
      <polygon points={ps.map(S2).join(' ')} fill={color} fillOpacity={fill} stroke={color} strokeWidth={4} strokeLinejoin="round" />
    </G>
  );
};

const Ring3: React.FC<{ pts: V3[]; t?: number; out?: number; color?: string; r?: number }> = ({ pts, t = 0, out, color = VIO, r = 19 }) => (
  <G t={t} out={out}>
    {pts.map((p, i) => (
      <circle key={i} cx={P3(p)[0]} cy={P3(p)[1]} r={r} fill="none" stroke={color} strokeWidth={5} />
    ))}
  </G>
);

const Cross: React.FC<{ x: number; y: number; t: number; out?: number; size?: number }> = ({ x, y, t, out, size = 60 }) => (
  <G t={t} out={out}>
    <path d={`M${x - size},${y - size} L${x + size},${y + size} M${x + size},${y - size} L${x - size},${y + size}`} stroke={RED} strokeWidth={14} strokeLinecap="round" />
  </G>
);

// ---------- top-view inset (3 x 3 dots) ----------
type Ins = { ox: number; oy: number; s: number; flip?: boolean };
const INS: Ins = { ox: 1180, oy: 260, s: 130 };
const INF: Ins = { ...INS, flip: true };
const ip = (I: Ins, a: number, b: number): [number, number] => [I.ox + I.s * a, I.oy + I.s * (I.flip ? 2 - b : b)];

const IDots: React.FC<{ I?: Ins; cols?: number; rows?: number; t?: number; out?: number }> = ({ I = INS, cols = 3, rows = 3, t = 0, out }) => (
  <G t={t} out={out}>
    {Array.from({ length: cols }).flatMap((_, a) =>
      Array.from({ length: rows }).map((__, b) => (
        <g key={`${a}-${b}`}>
          {a < cols - 1 && <line x1={ip(I, a, b)[0]} y1={ip(I, a, b)[1]} x2={ip(I, a + 1, b)[0]} y2={ip(I, a + 1, b)[1]} stroke="#e4e4e4" strokeWidth={3} />}
          {b < rows - 1 && <line x1={ip(I, a, b)[0]} y1={ip(I, a, b)[1]} x2={ip(I, a, b + 1)[0]} y2={ip(I, a, b + 1)[1]} stroke="#e4e4e4" strokeWidth={3} />}
        </g>
      )),
    )}
    {Array.from({ length: cols }).flatMap((_, a) =>
      Array.from({ length: rows }).map((__, b) => <circle key={`d${a}-${b}`} cx={ip(I, a, b)[0]} cy={ip(I, a, b)[1]} r={12} fill="#333" opacity={0.75} />),
    )}
  </G>
);
const ISeg: React.FC<{ I?: Ins; a: [number, number]; b: [number, number]; t?: number; out?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ I = INS, a, b, t = 0, out, color = VIO, w = 9, dash, op = 1 }) => (
  <G t={t} out={out}>
    <line x1={ip(I, a[0], a[1])[0]} y1={ip(I, a[0], a[1])[1]} x2={ip(I, b[0], b[1])[0]} y2={ip(I, b[0], b[1])[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={op} />
  </G>
);
const IPoly: React.FC<{ I?: Ins; p: [number, number][]; t?: number; out?: number; color?: string; fill?: number; w?: number; dash?: string }> = ({ I = INS, p, t = 0, out, color = VIO, fill = 0.2, w = 7, dash }) => (
  <G t={t} out={out}>
    <polygon points={p.map(([a, b]) => ip(I, a, b).join(',')).join(' ')} fill={color} fillOpacity={fill} stroke={color} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} />
  </G>
);
const IRight: React.FC<{ I?: Ins; a: [number, number]; c: [number, number]; b: [number, number]; t: number; out?: number }> = ({ I = INS, a, c, b, t, out }) => (
  <G t={t} out={out}>
    <path d={raPath(ip(I, a[0], a[1]), ip(I, c[0], c[1]), ip(I, b[0], b[1]), 32)} fill="none" stroke={INK} strokeWidth={5} />
  </G>
);

// ---------- text helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 14}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; t?: number; out?: number; center?: boolean }> = ({ x, y, tex, size = 58, color = INK, t = 0, out, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </H>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 50, w, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined, textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; t?: number; out?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, t = 0, out, border, size = 48, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '16px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));
/** [start, end) windows: n items shown one after another from t0, each d frames. */
const win = (i: number, t0: number, d: number): { t: number; out: number } => ({ t: t0 + i * d, out: t0 + (i + 1) * d - 2 });

/** Group chips along the top of the right panel. `v[i]` = value (shown from `t[i]`), else "?". */
const Chips: React.FC<{ act?: number; v?: (string | null)[]; t?: number[]; hi?: number; hiT?: number }> = ({ act = -1, v = [null, null, null], t = [0, 0, 0], hi = -1, hiT = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 980, top: 118, display: 'flex', gap: 20 }}>
      {[0, 1, 2].map((i) => {
        const show = v[i] !== null && f >= t[i];
        const pz = hi === i ? pulse(f, hiT, 40) : 0;
        return (
          <div key={i} style={{ width: 286, boxSizing: 'border-box', height: 108, background: C.card, borderRadius: 24, border: `5px solid ${act === i || pz > 0 ? VIO : 'transparent'}`, boxShadow: `0 4px 14px rgba(30,40,80,0.07), 0 0 ${30 * pz}px rgba(123,97,255,${0.7 * pz})`, textAlign: 'center', transform: `scale(${1 + 0.05 * pz})` }}>
            <div style={{ fontSize: 34, fontWeight: 800, color: MUT, marginTop: 4 }}>Group {i + 1}</div>
            <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1, color: show ? INK : '#c8ccd6' }}>{show ? v[i] : '?'}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- the example rectangles ----------
const G1: V3[] = [[0, 0, 0], [2, 0, 0], [2, 0, 1], [0, 0, 1]];
const G2: V3[] = [[0, 0, 0], [0, 2, 1], [2, 2, 1], [2, 0, 0]];
const G30: V3[] = [[1, 0, 0], [2, 1, 0], [1, 2, 0], [0, 1, 0]];
const G31: V3[] = [[0, 1, 0], [1, 2, 0], [2, 1, 1], [1, 0, 1]];
const G32: V3[] = [[0, 1, 0], [1, 2, 0], [2, 1, 2], [1, 0, 2]];
// bottom side B1-B2 (z = 0), the top side is the same diagonal moved by t = (tx, ty, 1)
const CORNER: { b1: [number, number]; b2: [number, number]; t: [number, number]; sq: [number, number] }[] = [
  { b1: [1, 2], b2: [2, 1], t: [-1, -1], sq: [1, 1] }, // projects nearly edge-on: shown first, never last
  { b1: [1, 0], b2: [0, 1], t: [1, 1], sq: [0, 0] },
  { b1: [0, 1], b2: [1, 2], t: [1, -1], sq: [0, 1] },
  { b1: [1, 0], b2: [2, 1], t: [-1, 1], sq: [1, 0] },
];
const cornerRect = (c: (typeof CORNER)[number]): V3[] => [
  [c.b1[0], c.b1[1], 0],
  [c.b2[0], c.b2[1], 0],
  [c.b2[0] + c.t[0], c.b2[1] + c.t[1], 1],
  [c.b1[0] + c.t[0], c.b1[1] + c.t[1], 1],
];

// ---------- choices + question card ----------
const CH = ['54', '81', '234', '288', '342'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: (i: number) => number; hi?: Record<number, number>; glow?: [number, number]; reds?: Record<number, number> }> = ({ x, y, start = () => 0, hi = {}, glow }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10 }}>
      {CH.map((c, i) => {
        const gl = glow && glow[0] === i ? ease(f, glow[1], 14) : 0;
        const h = hi[i] !== undefined ? pulse(f, hi[i], 50) : 0;
        return (
          <div key={i} style={{ position: 'relative', width: 172, boxSizing: 'border-box', textAlign: 'center', ...fadeUp(f, start(i), 10), background: gl > 0 ? `rgba(33,196,93,${0.18 + 0.4 * gl})` : h > 0 ? `rgba(123,97,255,${0.16 * h})` : C.card, border: gl > 0 ? `5px solid ${OK}` : h > 0 ? `5px solid ${VIO}` : '5px solid transparent', borderRadius: 22, padding: '8px 0', fontSize: 50, fontWeight: 800, boxShadow: gl > 0 ? `0 0 ${34 * gl}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: MUT, fontSize: 34, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ x?: number; y?: number; t?: number }> = ({ x = 980, y = 130, t = 4 }) => (
  <Card x={x} y={y} w={900} t={t} size={42}>
    <div>
      The 27 points <Tex tex={T`(x,y,z)`} size={48} /> with each of <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`x,\ y,\ z`} size={48} /></span> equal to 0, 1 or 2 are marked. How many rectangles, including squares, have all four vertices among the marked points? The sides do not have to be parallel to an axis.
    </div>
  </Card>
);

/** x, y, z legend in the empty top-left corner. */
const Axes: React.FC<{ t: number; out?: number }> = ({ t, out }) => (
  <>
    <G t={t} out={out}>
      <g stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none">
        <path d="M130,340 L330,340 M310,326 L330,340 L310,354" />
        <path d="M130,340 L240,274 M218,274 L240,274 L232,296" />
        <path d="M130,340 L130,180 M116,202 L130,180 L144,202" />
      </g>
    </G>
    <Tag x={346} y={312} t={t} out={out} size={54}>x</Tag>
    <Tag x={254} y={236} t={t} out={out} size={54}>y</Tag>
    <Tag x={150} y={150} t={t} out={out} size={54}>z</Tag>
    <Tag x={380} y={190} t={t} out={out} size={48} color={MUT}>each 0, 1 or 2</Tag>
  </>
);

// ================= scenes =================
const Intro: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Cube />
      <Poly3 p={G1} t={a(0, 0.1)} out={a(1, 0)} color={GRN} />
      <Tag x={720} y={290} t={a(0, 0.1)} out={a(1, 0.5)} color={RED} size={96}>81?</Tag>
      <Cross x={810} y={335} t={a(0, 0.72)} out={a(1, 0.5)} size={70} />
      <Poly3 p={G2} t={a(1, 0.0)} out={a(1, 0.45)} />
      <Tag x={720} y={290} t={a(1, 0.0)} out={a(1, 0.45)} color={VIO} size={80}>it leans</Tag>
      <Poly3 p={G31} t={a(1, 0.5)} out={a(1, 0.95)} mark={1} sides={[0]} />
      <Tag x={720} y={290} t={a(1, 0.5)} out={a(1, 0.95)} color={VIO} size={80}>it twists</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const dots: V3[] = [];
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) dots.push([x, y, z]);
  return (
    <>
      <Cube />
      <QCard t={0} />
      <ChoiceRow x={980} y={600} start={() => 8} hi={{ 0: a(3, 0.05), 1: a(3, 0.35), 2: a(3, 0.65), 3: a(4, 0.1), 4: a(4, 0.6) }} />
      <Axes t={a(0, 0.5)} out={a(1, 0.9)} />
      <Ring3 pts={dots} t={a(0, 0.75)} out={a(1, 0.9)} color={BLU} r={20} />
      <Poly3 p={G31} t={a(2, 0)} out={a(3, 0)} mark={1} sides={[0]} />
      <Tag x={980} y={700} t={a(2, 0.1)} out={a(3, 0)} color={VIO} size={52}>not parallel to any axis</Tag>
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Cube />
      <Tx x={980} y={230} tex={T`3\times3\times3=27\text{ dots}`} size={72} t={a(0, 0.1)} />
      <Poly3 p={G2} t={a(1, 0.0)} out={a(1, 0.5)} />
      <Poly3 p={G31} t={a(1, 0.5)} mark={1} sides={[0]} />
      <Tag x={980} y={440} t={a(1, 0.1)} size={58} color={VIO}>tilted ones count</Tag>
    </>
  );
};

const Try1: SceneComponent = ({ scene: s }) => (
  <>
    <Cube />
    <Tag x={980} y={125} t={4} size={54}>How many rectangles?</Tag>
    <Countdown scene={s} seconds={5} x={1430} y={480} tick={TICK} />
    <ChoiceRow x={980} y={745} />
  </>
);

const SlotIcon: React.FC<{ k: number }> = ({ k }) => (
  <svg width={150} height={90} viewBox="0 0 150 90">
    {k === 0 && <rect x={20} y={14} width={110} height={62} fill={GRN} fillOpacity={0.22} stroke={GRN} strokeWidth={6} />}
    {k === 1 && <polygon points="20,76 50,14 130,14 100,76" fill={VIO} fillOpacity={0.22} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />}
    {k === 2 && <polygon points="45,76 110,66 125,24 60,34" fill={VIO} fillOpacity={0.22} stroke={VIO} strokeWidth={6} strokeLinejoin="round" />}
  </svg>
);

const Sort: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const names = ['2 straight sides', '1 straight side', '0 straight sides'];
  return (
    <>
      <Cube />
      {[0, 1, 2].map((i) => (
        <H key={i} t={a(0, 0.1 + 0.1 * i)}>
          <div style={{ position: 'absolute', left: 980, top: 140 + i * 136, width: 880, height: 116, boxSizing: 'border-box', background: C.card, border: `5px ${f >= a(2, 0.15 + 0.25 * i) ? 'solid' : 'dashed'} ${f >= a(2, 0.15 + 0.25 * i) ? VIO : '#c8ccd6'}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px', fontSize: 50, fontWeight: 900 }}>
            <span>
              <span style={{ color: MUT }}>Group {i + 1}</span>
              {f >= a(2, 0.15 + 0.25 * i) && <span style={{ marginLeft: 22 }}>{names[i]}</span>}
            </span>
            {f >= a(2, 0.15 + 0.25 * i) && <SlotIcon k={i} />}
          </div>
        </H>
      ))}
      <Seg3 a={[0, 0, 0]} b={[2, 0, 0]} t={a(1, 0.3)} out={a(1, 0.62)} />
      <Tag x={980} y={580} t={a(1, 0.3)} out={a(1, 0.62)} color={GRN} size={54}>straight: along a grid line</Tag>
      <Seg3 a={[0, 0, 0]} b={[0, 2, 1]} t={a(1, 0.62)} out={a(2, 0)} color={RED} dash="16 12" />
      <Tag x={980} y={580} t={a(1, 0.62)} out={a(2, 0)} color={RED} size={54}>slanted: not along a grid line</Tag>
    </>
  );
};

const SIDE = 0;
const G1Scene: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const pairs: [number, number][] = [[0, 1], [1, 2], [0, 2]];
  const steps: { c: [number, number]; r: [number, number] }[] = [];
  for (const c of pairs) for (const r of pairs) steps.push({ c, r });
  const d = Math.round((s.lines[2].frames * 0.7) / 9);
  const k = Math.max(0, Math.min(8, Math.floor((f - a(2, 0.12)) / d)));
  const started = f >= a(2, 0.12);
  const rectAt = (i: number): [number, number][] => [[steps[i].c[0], steps[i].r[0]], [steps[i].c[1], steps[i].r[0]], [steps[i].c[1], steps[i].r[1]], [steps[i].c[0], steps[i].r[1]]];
  const famD = Math.round(s.lines[1].frames / 9.5);
  return (
    <>
      <Cube />
      <Chips act={0} v={['81', null, null]} t={[a(3, 0.55), 0, 0]} />
      <Poly3 p={G1} t={a(0, 0.25)} out={a(1, 0)} color={GRN} mark={0} />
      <Plane3 axis={1} k={0} t={a(0, 0.6)} out={a(1, 0)} />
      {Array.from({ length: 9 }).map((_, i) => {
        const w = win(i, a(1, 0.05), famD);
        return <Plane3 key={i} axis={([2, 1, 0] as const)[Math.floor(i / 3)]} k={i % 3} t={w.t} out={w.out} color={[GRN, BLU, AMB][Math.floor(i / 3)]} fill={0.28} />;
      })}
      <Tag x={980} y={300} t={a(1, 0.05)} out={a(2, 0)} size={60}>3 ways × 3 layers</Tag>
      {/* inset: one rectangle slides through its 9 spots */}
      <IDots t={a(2, 0.02)} />
      {started && steps.slice(0, k).map((_, i) => <IPoly key={i} p={rectAt(i)} color={GRN} fill={0.07} w={0.01} />)}
      {started && <IPoly p={rectAt(k)} color={GRN} fill={0.25} w={9} />}
      {started && <Tag x={1500} y={330} t={0} size={84} color={GRN}>×{k + 1}</Tag>}
      <Tx x={980} y={580} tex={T`\dbinom{3}{2}\times\dbinom{3}{2}=3\times3=9`} size={58} t={a(2, 0.72)} />
      <Tx x={980} y={680} tex={T`3\times3\times9=81`} size={66} t={a(3, 0.1)} color={GRN} />
    </>
  );
};

const G2Scene: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  // slice inset: columns = y, rows = z (up)
  const sl = (c: number, r: number): [number, number] => [c, 2 - r];
  const dots9: [number, number][] = [];
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) dots9.push([c, r]);
  const pairs: [[number, number], [number, number]][] = [];
  for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) pairs.push([dots9[i], dots9[j]]);
  const kind = (p: [[number, number], [number, number]]) => {
    const dx = Math.abs(p[0][0] - p[1][0]);
    const dy = Math.abs(p[0][1] - p[1][1]);
    if (dx === 0 || dy === 0) return -1;
    const m = Math.max(dx, dy) + Math.min(dx, dy);
    return m === 2 ? 0 : m === 3 ? 1 : 2;
  };
  const batchCol = [GRN, VIO, BLU];
  const batchName = ['8 short diagonals', '8 knight moves', '2 corner to corner'];
  const straightPairs = pairs.filter((p) => kind(p) < 0);
  const rectX = (p: number, q: number): V3[] => [[p, 0, 0], [p, 2, 1], [q, 2, 1], [q, 0, 0]];
  const slicePairs: [number, number][] = [[0, 1], [0, 2], [1, 2]];
  const rotated: V3[][] = [
    [[0, 0, 0], [1, 0, 2], [1, 2, 2], [0, 2, 0]],
    [[0, 0, 0], [1, 2, 0], [1, 2, 2], [0, 0, 2]],
  ];
  return (
    <>
      <Cube />
      <Chips act={1} v={['81', '162', null]} t={[0, a(7, 0.35), 0]} />
      {/* L1-L2 */}
      <Poly3 p={G2} t={a(0, 0.1)} out={a(2, 0)} sides={[1, 3]} />
      <Tag x={980} y={300} t={a(0, 0.3)} out={a(1, 0)} color={GRN} size={56}>straight sides: left to right</Tag>
      <Poly3 p={G2} t={a(1, 0)} out={a(2, 0)} sides={[1, 3]} mark={0} />
      <Seg3 a={G2[0]} b={G2[1]} t={a(1, 0.4)} out={a(2, 0)} color={RED} w={12} />
      <Tag x={980} y={300} t={a(1, 0.1)} out={a(2, 0)} color={RED} size={56}>this side: no left-right move</Tag>
      {/* L3 slice x = 0 */}
      <Plane3 axis={0} k={0} t={a(2, 0.1)} out={a(3, 0)} color={VIO} />
      <Seg3 a={[0, 0, 0]} b={[0, 2, 1]} t={a(2, 0.4)} out={a(5, 0)} color={VIO} w={11} />
      <IDots t={a(2, 0.3)} out={a(5, 0)} />
      <ISeg a={sl(0, 0)} b={sl(2, 1)} t={a(2, 0.5)} out={a(5, 0)} />
      <Tag x={1500} y={330} t={a(2, 0.6)} out={a(3, 0)} size={50} w={360}>a slanted segment</Tag>
      <Tag x={1500} y={330} t={a(3, 0.1)} out={a(4, 0)} size={56} w={360} color={VIO}>how many slanted?</Tag>
      {/* L5 counting */}
      <Tx x={980} y={580} tex={T`\dbinom{9}{2}=36`} t={a(4, 0.05)} out={a(5, 0)} size={62} />
      <Tx x={980} y={745} tex={T`36-18=18`} t={a(4, 0.55)} out={a(5, 0)} size={62} color={VIO} />
      <G t={a(4, 0.28)} out={a(4, 0.56)}>
        {straightPairs.map((p, i) => (
          <line key={i} x1={ip(INS, sl(...p[0])[0], sl(...p[0])[1])[0]} y1={ip(INS, sl(...p[0])[0], sl(...p[0])[1])[1]} x2={ip(INS, sl(...p[1])[0], sl(...p[1])[1])[0]} y2={ip(INS, sl(...p[1])[0], sl(...p[1])[1])[1]} stroke={MUT} strokeWidth={8} opacity={0.55} strokeLinecap="round" />
        ))}
      </G>
      <Tag x={1500} y={330} t={a(4, 0.3)} out={a(4, 0.56)} size={46} w={380} color={MUT}>18 along rows or columns</Tag>
      {[0, 1, 2].map((b) => (
        <G key={b} t={a(4, 0.6 + 0.12 * b)} out={a(5, 0)}>
          {pairs.filter((p) => kind(p) === b).map((p, i) => (
            <line key={i} x1={ip(INS, sl(...p[0])[0], sl(...p[0])[1])[0]} y1={ip(INS, sl(...p[0])[0], sl(...p[0])[1])[1]} x2={ip(INS, sl(...p[1])[0], sl(...p[1])[1])[0]} y2={ip(INS, sl(...p[1])[0], sl(...p[1])[1])[1]} stroke={batchCol[b]} strokeWidth={6} opacity={0.6} strokeLinecap="round" />
          ))}
        </G>
      ))}
      {batchName.map((n, b) => (
        <Tag key={b} x={1500} y={290 + 60 * b} t={a(4, 0.6 + 0.12 * b)} out={a(5, 0)} size={44} w={380} color={batchCol[b]}>{n}</Tag>
      ))}
      {/* L6 copy to a second slice */}
      {slicePairs.map(([p, q], i) => {
        const w = win(i, a(5, 0.18), Math.round(s.lines[5].frames * 0.25));
        return (
          <g key={i}>
            <Poly3 p={rectX(p, q)} t={w.t} out={i === 2 ? a(6, 0) : w.out} sides={[1, 3]} />
            <Tag x={1180} y={300} t={w.t} out={i === 2 ? a(6, 0) : w.out} color={VIO} size={56}>slices {p + 1} and {q + 1}</Tag>
          </g>
        );
      })}
      <Tag x={1180} y={420} t={a(5, 0.2)} out={a(6, 0)} color={VIO} size={90}>×3</Tag>
      {/* L7 three directions */}
      {[rectX(0, 2), rotated[0], rotated[1]].map((p, i) => {
        const w = win(i, a(6, 0.1), Math.round(s.lines[6].frames * 0.3));
        return (
          <g key={i}>
            <Poly3 p={p} t={w.t} out={i === 2 ? a(7, 0) : w.out} />
            <Tag x={1180} y={300} t={w.t} out={i === 2 ? a(7, 0) : w.out} color={GRN} size={56}>straight side along {'xyz'[i]}</Tag>
          </g>
        );
      })}
      <Tag x={1180} y={420} t={a(6, 0.15)} out={a(7, 0)} color={GRN} size={90}>×3</Tag>
      {/* L8 */}
      <Tx x={980} y={330} tex={T`18\times3\times3=162`} size={70} t={a(7, 0.05)} color={VIO} />
    </>
  );
};

const G3Flat: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const A: V3 = [0, 1, 1];
  const u: V3 = [1, 1, 1];
  const v: V3 = [1, -1, -1];
  const Au: V3 = [A[0] + u[0], A[1] + u[1], A[2] + u[2]];
  const Av: V3 = [A[0] + v[0], A[1] + v[1], A[2] + v[2]];
  const Auv: V3 = [A[0] + u[0] + v[0], A[1] + u[1] + v[1], A[2] + u[2] + v[2]];
  const mid = (p: V3, q: V3) => {
    const m = P3(lerp(p, q, 0.5));
    return m;
  };
  const mu = mid(A, Au);
  const mv = mid(A, Av);
  return (
    <>
      <Cube />
      <Chips act={2} v={['81', '162', null]} t={[0, 0, 0]} />
      <Poly3 p={G31} t={a(0, 0.1)} out={a(2, 0.0)} mark={1} />
      <Tag x={980} y={300} t={a(0, 0.3)} out={a(1, 0)} color={VIO} size={58}>no straight side</Tag>
      {/* L2 fitting rule */}
      <Poly3 p={G31} t={a(1, 0.05)} out={a(2, 0)} mark={1} />
      <Box3 x={[0, 2]} y={[0, 2]} z={[0, 1]} t={a(1, 0.2)} out={a(2, 0)} />
      <Card x={980} y={290} w={880} t={a(1, 0.2)} out={a(2, 0)} size={44}>each direction: side 1 + side 2 ≤ 2 steps</Card>
      <Tag x={980} y={392} t={a(1, 0.3)} out={a(2, 0)} size={44} color={MUT} w={880}>the block is only 2 steps wide</Tag>
      <Tx x={1000} y={465} tex={T`x:\ 1+1=2`} size={52} t={a(1, 0.5)} out={a(2, 0)} />
      <Tx x={1000} y={540} tex={T`y:\ 1+1=2`} size={52} t={a(1, 0.65)} out={a(2, 0)} />
      <Tx x={1000} y={615} tex={T`z:\ 0+1=1`} size={52} t={a(1, 0.8)} out={a(2, 0)} />
      {/* L3 */}
      <Card x={980} y={290} w={880} t={a(2, 0.1)} out={a(3, 0)} border={VIO} size={52}>Both sides slant all 3 ways?</Card>
      {/* L4-L6 demo */}
      <Poly3 p={[A, Au, Auv, Av]} t={a(3, 0.1)} out={a(6, 0)} color={RED} fill={0.05} w={5} dash="14 10" />
      <Seg3 a={A} b={Au} t={a(3, 0.15)} out={a(6, 0)} color={RED} w={9} dash="16 10" />
      <Seg3 a={A} b={Av} t={a(3, 0.3)} out={a(6, 0)} color={RED} w={9} dash="16 10" />
      <Seg3 a={A} b={Auv} t={a(3, 0.55)} out={a(6, 0)} color={MUT} w={7} dash="6 9" />
      <Tag x={mu[0] - 140} y={mu[1] - 30} t={a(3, 0.4)} out={a(6, 0)} color={RED} size={50}><Tex tex={T`\sqrt3`} size={52} color={RED} /></Tag>
      <Tag x={mv[0] + 20} y={mv[1] - 20} t={a(3, 0.5)} out={a(6, 0)} color={RED} size={50}><Tex tex={T`\sqrt3`} size={52} color={RED} /></Tag>
      <Tag x={980} y={290} t={a(3, 0.3)} out={a(6, 0)} color={RED} size={46} w={880}>each side is the long diagonal of a small cube</Tag>
      <Tx x={980} y={400} tex={T`\text{diagonal}^2=3+3=6`} size={60} t={a(4, 0.3)} out={a(6, 0)} />
      <Tx x={980} y={500} tex={T`(1,1,1)+(1,-1,-1)=(2,0,0)`} size={52} t={a(5, 0.1)} out={a(6, 0)} />
      <Tag x={980} y={580} t={a(5, 0.25)} out={a(6, 0)} size={46} color={MUT}>entries are 0 or 2</Tag>
      <Tx x={980} y={650} tex={T`\text{diagonal}^2\in\{0,4,8,12\}`} size={56} t={a(5, 0.45)} out={a(6, 0)} />
      <Tag x={980} y={735} t={a(5, 0.65)} out={a(6, 0)} size={54} color={RED}>a multiple of 4, never 6</Tag>
      <Cross x={mid(A, Auv)[0]} y={mid(A, Auv)[1]} t={a(5, 0.7)} out={a(6, 0)} size={90} />
      {/* L7 */}
      <Plane3 axis={2} k={0} t={a(6, 0.3)} color={GRN} fill={0.1} />
      <Poly3 p={G31} t={a(6, 0.05)} mark={1} sides={[0]} />
      <Tag x={980} y={300} t={a(6, 0.2)} size={56} color={GRN} w={880}>one side lies flat in a layer</Tag>
      <Tag x={980} y={440} t={a(6, 0.55)} size={80} color={GRN}>the floor</Tag>
    </>
  );
};

const G3Count: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const f = useCurrentFrame();
  const slabs: { x: [number, number]; y: [number, number]; z: [number, number] }[] = [];
  for (const k of [0, 1]) slabs.push({ x: [0, 2], y: [0, 2], z: [k, k + 1] }, { x: [0, 2], y: [k, k + 1], z: [0, 2] }, { x: [k, k + 1], y: [0, 2], z: [0, 2] });
  const sd = Math.round((s.lines[5].frames * 0.55) / 6);
  const nSlab = Math.max(1, Math.min(6, Math.floor((f - a(5, 0.4)) / sd) + 1));
  const cd = Math.round((s.lines[6].frames * 0.8) / 4);
  const cIdx = Math.max(0, Math.min(3, Math.floor((f - a(6, 0.1)) / cd)));
  const cShow = f >= a(6, 0.1) && f < a(8, 0);
  const cr = CORNER[cIdx];
  const topPts = (c: (typeof CORNER)[number]): [[number, number], [number, number]] => [[c.b1[0] + c.t[0], c.b1[1] + c.t[1]], [c.b2[0] + c.t[0], c.b2[1] + c.t[1]]];
  return (
    <>
      <Cube />
      <Chips act={2} v={['81', '162', '45']} t={[0, 0, a(9, 0.6)]} />
      <IDots I={INF} t={a(0, 0.1)} />
      <Tag x={1180} y={536} t={a(0, 0.2)} out={a(2, 0)} size={42} color={MUT}>the floor, seen from above</Tag>
      {/* L1 */}
      <Poly3 p={G31} t={a(0, 0.05)} out={a(2, 0)} fill={0.1} w={5} />
      <Seg3 a={[1, 2, 0]} b={[2, 1, 1]} t={a(0, 0.35)} out={a(2, 0)} color={VIO} w={9} />
      <Seg3 a={[2, 1, 1]} b={[2, 1, 0]} t={a(0, 0.5)} out={a(2, 0)} color={MUT} w={5} dash="8 8" />
      <Seg3 a={[1, 2, 0]} b={[2, 1, 0]} t={a(0, 0.55)} out={a(2, 0)} color={VIO} w={7} dash="12 9" />
      <Seg3 a={[0, 1, 0]} b={[1, 2, 0]} t={a(0, 0.1)} out={a(2, 0)} color={GRN} w={12} />
      <ISeg I={INF} a={[0, 1]} b={[1, 2]} t={a(0, 0.1)} out={a(1, 0)} color={GRN} w={13} />
      <ISeg I={INF} a={[1, 2]} b={[2, 1]} t={a(0, 0.55)} out={a(1, 0)} color={VIO} w={9} dash="14 10" />
      <IRight I={INF} a={[0, 1]} c={[1, 2]} b={[2, 1]} t={a(0, 0.75)} out={a(1, 0)} />
      <Tag x={1500} y={290} t={a(0, 0.6)} out={a(1, 0)} size={46} color={VIO} w={380}>shadow of the other side</Tag>
      {/* L2 */}
      <ISeg I={INF} a={[0, 0]} b={[1, 2]} t={a(1, 0.05)} out={a(1, 0.5)} color={GRN} w={13} />
      <ISeg I={INF} a={[1, 2]} b={[3, 1]} t={a(1, 0.15)} out={a(1, 0.5)} color={RED} w={9} dash="14 10" />
      <Cross x={ip(INF, 3, 1)[0]} y={ip(INF, 3, 1)[1]} t={a(1, 0.3)} out={a(1, 0.5)} size={26} />
      <Tag x={1600} y={410} t={a(1, 0.2)} out={a(1, 0.5)} size={50} color={RED}>3 steps!</Tag>
      <Tag x={1500} y={230} t={a(1, 0.05)} out={a(1, 0.5)} size={44} color={GRN} w={380}>knight-move side</Tag>
      <ISeg I={INF} a={[0, 0]} b={[2, 2]} t={a(1, 0.52)} out={a(2, 0)} color={GRN} w={13} />
      <ISeg I={INF} a={[2, 2]} b={[3, 1]} t={a(1, 0.6)} out={a(2, 0)} color={RED} w={9} dash="14 10" />
      <Cross x={ip(INF, 3, 1)[0]} y={ip(INF, 3, 1)[1]} t={a(1, 0.78)} out={a(2, 0)} size={26} />
      <Tag x={1600} y={410} t={a(1, 0.68)} out={a(2, 0)} size={50} color={RED}>3 steps!</Tag>
      <Tag x={1500} y={230} t={a(1, 0.55)} out={a(2, 0)} size={44} color={GRN} w={380}>corner-to-corner side</Tag>
      {/* L3 */}
      <IPoly I={INF} p={[[0, 1], [1, 1], [1, 2], [0, 2]]} t={a(2, 0.05)} out={a(5, 0)} color={GRN} fill={0.1} w={4} />
      <ISeg I={INF} a={[0, 1]} b={[1, 2]} t={a(2, 0.2)} out={a(4, 0)} color={GRN} w={13} />
      <Seg3 a={[0, 1, 0]} b={[1, 2, 0]} t={a(2, 0.2)} out={a(4, 0)} color={GRN} w={12} />
      <Tag x={1500} y={290} t={a(2, 0.3)} out={a(3, 0)} size={52} color={GRN} w={380}>short diagonal</Tag>
      {/* L4 */}
      <ISeg I={INF} a={[1, 2]} b={[2, 1]} t={a(3, 0.1)} out={a(4, 0)} color={VIO} w={9} dash="14 10" />
      <IRight I={INF} a={[0, 1]} c={[1, 2]} b={[2, 1]} t={a(3, 0.1)} out={a(4, 0)} />
      <Seg3 a={[1, 2, 0]} b={[2, 1, 0]} t={a(3, 0.1)} out={a(4, 0)} color={VIO} w={7} dash="12 9" />
      <Seg3 a={[2, 1, 0]} b={[2, 1, 2]} t={a(3, 0.45)} out={a(4, 0)} color={VIO} w={9} arrow />
      <Tag x={1500} y={290} t={a(3, 0.4)} out={a(4, 0)} size={50} color={VIO} w={380}>climb 0, 1 or 2</Tag>
      {/* L5 climb 0 */}
      <IPoly I={INF} p={[[1, 0], [2, 1], [1, 2], [0, 1]]} t={a(4, 0.1)} out={a(5, 0)} />
      <Poly3 p={G30} t={a(4, 0.1)} out={a(5, 0)} mark={0} sides={[3]} />
      <Tag x={1500} y={290} t={a(4, 0.2)} out={a(5, 0)} size={50} color={VIO} w={380}>climb 0: a tilted square</Tag>
      <Tx x={980} y={600} tex={T`9\times1=9`} size={58} t={a(4, 0.55)} />
      {/* L6 climb 1 */}
      <Poly3 p={G31} t={a(5, 0.05)} out={a(6, 0)} mark={1} sides={[0]} />
      <Box3 x={[0, 2]} y={[0, 2]} z={[0, 1]} t={a(5, 0.1)} out={a(5, 0.4)} />
      {slabs.map((sb, i) => {
        const w = win(i, a(5, 0.4), sd);
        return <Box3 key={i} x={sb.x} y={sb.y} z={sb.z} t={w.t} out={i === 5 ? a(6, 0) : w.out} color={VIO} w={5} />;
      })}
      <Tag x={1500} y={290} t={a(5, 0.1)} out={a(6, 0)} size={50} color={VIO} w={380}>climb 1: a 2×2×1 slab</Tag>
      <Tag x={1500} y={440} t={a(5, 0.4)} out={a(6, 0)} size={84} color={VIO}>{nSlab} slab{nSlab > 1 ? 's' : ''}</Tag>
      {/* L7 four corner squares */}
      {cShow && (
        <>
          <IPoly I={INF} p={[[cr.sq[0], cr.sq[1]], [cr.sq[0] + 1, cr.sq[1]], [cr.sq[0] + 1, cr.sq[1] + 1], [cr.sq[0], cr.sq[1] + 1]]} color={GRN} fill={0.12} w={4} />
          <IPoly I={INF} p={[[1 - cr.sq[0], 1 - cr.sq[1]], [2 - cr.sq[0], 1 - cr.sq[1]], [2 - cr.sq[0], 2 - cr.sq[1]], [1 - cr.sq[0], 2 - cr.sq[1]]]} color={VIO} fill={0.08} w={4} dash="8 8" />
          <ISeg I={INF} a={cr.b1} b={cr.b2} color={GRN} w={13} />
          <ISeg I={INF} a={topPts(cr)[0]} b={topPts(cr)[1]} color={VIO} w={9} op={0.6} />
          <Poly3 p={cornerRect(cr)} sides={[0]} mark={1} />
          <Ring3 pts={cornerRect(cr)} color={VIO} r={17} />
          <Tag x={1500} y={290} t={0} size={46} color={GRN} w={380}>bottom side</Tag>
          <Tag x={1500} y={340} t={0} size={46} color={VIO} w={380}>top side</Tag>
          <Tag x={1500} y={440} t={0} size={84} color={GRN}>×{cIdx + 1}</Tag>
        </>
      )}
      <Tx x={980} y={665} tex={T`6\times4=24`} size={58} t={a(7, 0.3)} />
      {/* L9 climb 2 */}
      <Poly3 p={G32} t={a(8, 0.05)} out={a(9, 0.3)} mark={1} sides={[0]} />
      <Tag x={1500} y={290} t={a(8, 0.05)} out={a(9, 0)} size={50} color={VIO} w={380}>climb 2: fills the cube</Tag>
      {(['x', 'y', 'z'] as const).map((n, i) => {
        const w = win(i, a(8, 0.4), Math.round(s.lines[8].frames * 0.16));
        return (
          <g key={n}>
            <Tag x={1500 + 120 * i} y={400} t={w.t} out={a(9, 0)} size={80} color={VIO} center>↑{n}</Tag>
          </g>
        );
      })}
      <Tx x={980} y={730} tex={T`3\times4=12`} size={58} t={a(8, 0.7)} />
      {/* L10 */}
      <Tx x={980} y={795} tex={T`9+24+12=45`} size={62} t={a(9, 0.15)} color={VIO} />
    </>
  );
};

const Total: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const endF = a(0, 0.93);
  return (
    <>
      <Cube dim={0.5} />
      {[['Group 1', '81', 0.0], ['Group 2', '162', 0.18], ['Group 3', '45', 0.4]].map(([n, v, tt], i) => (
        <Card key={n} x={980 + i * 300} y={170} w={280} t={a(0, tt as number)} size={34}>
          <div style={{ textAlign: 'center', color: MUT }}>{n}</div>
          <div style={{ textAlign: 'center', fontSize: 64, color: INK, lineHeight: 1.1 }}>{v}</div>
        </Card>
      ))}
      <Tx x={980} y={380} tex={T`81+162+45=`} size={76} t={a(0, 0.5)} />
      <Card x={1625} y={360} w={245} t={a(0, 0.75)} border={OK} size={70}>
        <div style={{ textAlign: 'center', color: OK }}>288</div>
      </Card>
      <H t={a(0, 0.78)}>
        <ChoiceRow x={980} y={600} glow={[3, a(0, 0.8)]} />
      </H>
      <Tag x={1370} y={700} t={a(0, 0.85)} size={64} color={OK}>✓ D</Tag>
      <Chime at={endF} />
    </>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const trap = (y: number, i: number, pill: string, color: string, body: React.ReactNode) => (
    <H t={a(i, 0.05)}>
      <div style={{ position: 'absolute', left: 980, top: y, width: 900, height: 100, boxSizing: 'border-box', background: C.card, border: `5px solid ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', gap: 22, padding: '0 22px', fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap' }}>
        <span style={{ background: color, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 50, fontWeight: 900 }}>{pill}</span>
        {body}
      </div>
    </H>
  );
  const sq1: V3[] = [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]];
  const sq2: V3[] = [[0, 0, 0], [2, 0, 0], [2, 0, 2], [0, 0, 2]];
  return (
    <>
      <Cube />
      <Chips act={-1} v={['81', '162', '45']} t={[0, 0, 0]} hi={0} hiT={a(0, 0.1)} />
      {trap(232, 0, 'B 81', RED, <span>only the straight ones</span>)}
      {trap(336, 1, 'A 54', RED, <span>only the squares</span>)}
      <Plane3 axis={1} k={0} t={a(0, 0.05)} out={a(1, 0)} />
      <Poly3 p={sq1} t={a(2, 0.05)} color={BLU} />
      <Poly3 p={sq2} t={a(2, 0.35)} color={AMB} fill={0.1} />
      <Poly3 p={G30} t={a(2, 0.65)} color={VIO} mark={0} />
      <Tx x={980} y={440} tex={T`{\color{#3c83f6}36}+{\color{#f59f0a}9}+{\color{#7b61ff}9}=54`} size={62} t={a(2, 0.1)} />
      {trap(520, 3, 'C 234', RED, <><Tex tex={T`288-54`} size={50} /><span style={{ color: OK }}>squares count!</span></>)}
      {trap(630, 4, 'E 342', RED, <><Tex tex={T`288+54`} size={50} /><span>squares twice</span></>)}
      {trap(740, 5, '243', MUT, <><Tex tex={T`81+162`} size={50} /><span style={{ color: MUT }}>forgot Group 3</span></>)}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <Cube zmax={1} />
    <Card x={980} y={250} w={880} t={s.lines[0].from + 20} size={56}>
      <Tex tex={T`3\times3\times2=18`} size={60} /> dots.
      <div style={{ marginTop: 10 }}>How many rectangles?</div>
    </Card>
  </>
);
const Try2: SceneComponent = ({ scene: s }) => (
  <>
    <Cube zmax={1} />
    <Tag x={980} y={125} t={4} size={50}>3×3×2 block: how many?</Tag>
    <Countdown scene={s} seconds={5} x={1430} y={520} tick={TICK} />
  </>
);

const VarAns: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const VI: Ins = { ox: 1560, oy: 400, s: 110 };
  const lab = (y: number, n: string, t: number) => <Tag x={980} y={y + 4} t={t} size={46} color={MUT}>{n}</Tag>;
  const wallSeg: [[number, number], [number, number]][] = [];
  for (let c = 0; c < 3; c++) for (let d = 0; d < 3; d++) if (c !== d) wallSeg.push([[c, 0], [d, 1]]);
  const wd = Math.round(s.lines[2].frames * 0.5 / 6);
  return (
    <>
      <Cube zmax={1} />
      {/* L1 */}
      <Plane3 axis={2} k={0} zmax={1} t={a(0, 0.05)} out={a(0, 0.3)} />
      <Plane3 axis={2} k={1} zmax={1} t={a(0, 0.25)} out={a(0, 0.5)} />
      {[0, 1, 2].map((k) => (
        <Plane3 key={`x${k}`} axis={0} k={k} zmax={1} color={BLU} t={win(k, a(0, 0.5), 18).t} out={win(k, a(0, 0.5), 18).out} />
      ))}
      {[0, 1, 2].map((k) => (
        <Plane3 key={`y${k}`} axis={1} k={k} zmax={1} color={AMB} t={win(k, a(0, 0.75), 14).t} out={k === 2 ? a(1, 0) : win(k, a(0, 0.75), 14).out} />
      ))}
      {lab(160, 'G1', a(0, 0.1))}
      <Tx x={1070} y={150} tex={T`2\times9=18`} size={54} t={a(0, 0.15)} />
      <Tx x={1070} y={220} tex={T`6\times3=18`} size={54} t={a(0, 0.55)} />
      <Tx x={1070} y={290} tex={T`18+18=36`} size={54} t={a(0, 0.85)} color={GRN} />
      {/* L2 */}
      {lab(390, 'G2', a(1, 0.1))}
      <Poly3 p={[[0, 0, 0], [1, 2, 0], [1, 2, 1], [0, 0, 1]]} t={a(1, 0.2)} out={a(2, 0)} />
      <Tx x={1070} y={380} tex={T`18\times1=18`} size={54} t={a(1, 0.6)} />
      {/* L3 */}
      <Plane3 axis={1} k={0} zmax={1} t={a(2, 0.55)} out={a(4, 0)} color={BLU} fill={0.3} />
      <Plane3 axis={1} k={2} zmax={1} t={a(2, 0.75)} out={a(4, 0)} color={BLU} fill={0.3} />
      <IDots I={VI} rows={2} t={a(2, 0.15)} out={a(4, 0)} />
      {wallSeg.map(([p, q], i) => {
        const w = win(i, a(2, 0.2), wd);
        return <ISeg key={i} I={VI} a={[p[0], 1 - p[1]]} b={[q[0], 1 - q[1]]} t={w.t} out={a(4, 0)} color={VIO} w={7} op={0.7} />;
      })}
      <Tag x={1560} y={560} t={a(2, 0.2)} out={a(4, 0)} size={46} color={VIO} w={320}>6 slanted</Tag>
      <Tx x={1070} y={450} tex={T`6\times3\times2=36`} size={54} t={a(3, 0.35)} />
      <Tx x={1070} y={520} tex={T`18+36=54`} size={54} t={a(3, 0.75)} color={GRN} />
      {/* L4 */}
      {lab(610, 'G3', a(4, 0.1))}
      <Poly3 p={G30.map((p) => [p[0], p[1], 0] as V3)} t={a(4, 0.1)} out={a(4, 0.35)} mark={0} />
      <Poly3 p={G30.map((p) => [p[0], p[1], 1] as V3)} t={a(4, 0.3)} out={a(4, 0.55)} mark={0} />
      {CORNER.map((c, i) => {
        const w = win(i, a(4, 0.5), Math.round(s.lines[4].frames * 0.12));
        return (
          <g key={i}>
            <Poly3 p={cornerRect(c)} t={w.t} out={i === 3 ? a(5, 0) : w.out} sides={[0]} mark={1} />
            <Ring3 pts={cornerRect(c)} t={w.t} out={i === 3 ? a(5, 0) : w.out} color={VIO} r={17} />
          </g>
        );
      })}
      <Tx x={1070} y={600} tex={T`2+4=6`} size={54} t={a(4, 0.7)} />
      {/* L5 */}
      <Card x={980} y={720} w={780} t={a(5, 0.2)} border={OK} size={66}>
        <Tex tex={T`36+54+6=96`} size={70} color={OK} />
      </Card>
      <Chime at={a(5, 0.9)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const a = (i: number, t = 0) => at(s, i, t);
  const names = ['both straight', 'one straight', 'none straight'];
  return (
    <>
      <Cube />
      {[0, 1, 2].map((i) => (
        <Card key={i} x={980} y={150 + i * 150} w={880} t={a(0, 0.2 + 0.2 * i)} out={a(1, 0)} size={50}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>
              <span style={{ color: MUT }}>Group {i + 1}</span> · {names[i]}
            </span>
            <SlotIcon k={i} />
          </div>
        </Card>
      ))}
      <Tag x={980} y={620} t={a(0, 0.75)} out={a(1, 0)} size={54} color={VIO}>count each group</Tag>
      <Poly3 p={G31} t={a(1, 0.05)} sides={[0]} mark={1} />
      <Card x={980} y={260} w={880} t={a(1, 0.1)} border={GRN} size={56}>
        Every twisted one has a <span style={{ color: GRN }}>short diagonal</span> side
      </Card>
      <SignOff start={a(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sort: Sort,
  g1: G1Scene,
  g2: G2Scene,
  'g3-flat': G3Flat,
  'g3-count': G3Count,
  total: Total,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the big dot cube with one twisted rectangle and its right angle. No numbers, no answer.
const ThumbCube: React.FC = () => {
  const dots: V3[] = [];
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) dots.push([x, y, z]);
  const E: V3[] = [[0, 0, 0], [2, 0, 0], [2, 2, 0], [0, 2, 0]];
  const sc = G32.map(P3);
  return (
    <svg width={660} height={590} viewBox="120 340 560 500">
      {E.flatMap((p, i) => {
        const q = E[(i + 1) % 4];
        const up = (r: V3): V3 => [r[0], r[1], 2];
        return [
          [p, q],
          [up(p), up(q)],
          [p, up(p)],
        ].map(([m, n], j) => <line key={`${i}${j}`} x1={P3(m)[0]} y1={P3(m)[1]} x2={P3(n)[0]} y2={P3(n)[1]} stroke="#bbb" strokeWidth={4} />);
      })}
      <polygon points={G32.map(S2).join(' ')} fill={VIO} fillOpacity={0.25} stroke={VIO} strokeWidth={9} strokeLinejoin="round" />
      <path d={raPath(sc[0], sc[1], sc[2], 44)} fill="none" stroke={INK} strokeWidth={7} />
      {dots.map((p, i) => (
        <circle key={i} cx={P3(p)[0]} cy={P3(p)[1]} r={13} fill="#333" opacity={0.85 - 0.17 * p[1]} />
      ))}
    </svg>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Spot the', <span key="t" style={{ color: VIO }}>Twisted</span>, 'Ones']}>
    <ThumbCube />
  </ThumbFrame>
);

export type { Scene };
// keep helpers referenced
void pop;
void clamp;
void SIDE;
