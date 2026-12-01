import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-random-triangle-cube';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- the unit cube (oblique projection, maths axes, z up) ----------
type V3 = [number, number, number];
type Map = (v: V3) => Pt;
/** P(x,y,z) = (ox + 380x + 190y, oy - 380z - 140y), all times s. */
const mk = (ox: number, oy: number, s = 1): Map => (v) => [ox + (380 * v[0] + 190 * v[1]) * s, oy - (380 * v[2] + 140 * v[1]) * s];
const M1 = mk(560, 780);

const FZ: V3[] = [[0, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1]];
const FX: V3[] = [[1, 0, 0], [0, 0, 0], [1, 1, 0], [1, 0, 1]];
const FY: V3[] = [[0, 1, 0], [0, 0, 0], [1, 1, 0], [0, 1, 1]];
const BIG: V3[] = [[1, 1, 1], [0, 1, 1], [1, 0, 1], [1, 1, 0]];
const GOOD: V3[] = [[0, 0, 0], [1, 1, 0], [1, 0, 1], [0, 1, 1]];
const RED = C.red;
const VIO = C.violet;
const GRN = C.primary;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

const CORNERS: V3[] = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
const EDGES: [V3, V3][] = [];
CORNERS.forEach((a, i) =>
  CORNERS.forEach((b, j) => {
    if (j > i && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) === 1) EDGES.push([a, b]);
  }),
);
const isHidden = (a: V3, b: V3) => (a[0] === 0 && a[1] === 1 && a[2] === 0) || (b[0] === 0 && b[1] === 1 && b[2] === 0);

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

const CubeWire: React.FC<{ m: Map; o?: number; color?: string; w?: number }> = ({ m, o = 1, color = C.ink, w = 6 }) => (
  <g opacity={o}>
    {EDGES.map(([a, b], i) => (
      <Seg key={i} a={m(a)} b={m(b)} color={color} w={w} dash={isHidden(a, b) ? '14 11' : undefined} o={isHidden(a, b) ? 0.55 : 1} />
    ))}
  </g>
);

const Axes: React.FC<{ m: Map; o?: number }> = ({ m, o = 1 }) => {
  const x = m([1, 0, 0]);
  const y = m([1, 1, 0]);
  const z = m([0, 0, 1]);
  const s = m([1, 0, 0])[0] - m([0, 0, 0])[0];
  const k = s / 380;
  return (
    <>
      <Lbl p={[x[0] + 46 * k + 6, x[1] + 28]} text="x" color={C.blue} o={o} />
      <Lbl p={[y[0] + 44, y[1] - 8]} text="y" color={VIO} o={o} />
      <Lbl p={[z[0] - 42, z[1] + 4]} text="z" color={C.amber} o={o} />
    </>
  );
};

const FACES = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]];
/** A translucent tetrahedron: 4 faces + 6 edges. `off` / `sc` explode it (screen px, scale about its centre). */
const Tet: React.FC<{ m: Map; v: V3[]; color: string; fill?: number; edge?: number; draw?: number; off?: Pt; sc?: number; w?: number }> = ({
  m, v, color, fill = 0.2, edge = 1, draw = 1, off = [0, 0], sc = 1, w = 6,
}) => {
  if (draw <= 0) return null;
  const p0 = v.map(m);
  const cx = p0.reduce((a, p) => a + p[0], 0) / 4;
  const cy = p0.reduce((a, p) => a + p[1], 0) / 4;
  const p = p0.map(([x, y]) => [cx + (x - cx) * sc + off[0], cy + (y - cy) * sc + off[1]] as Pt);
  return (
    <g>
      {FACES.map((f, i) => (
        <path key={i} d={`M ${f.map((j) => p[j].join(' ')).join(' L ')} Z`} fill={color} opacity={fill * Math.min(1, draw * 1.4)} />
      ))}
      {[[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].map(([a, b], i) => (
        <line key={i} x1={p[a][0]} y1={p[a][1]} x2={p[b][0]} y2={p[b][1]} stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} opacity={edge} />
      ))}
    </g>
  );
};

const centroid = (m: Map, v: V3[], off: Pt = [0, 0]): Pt => {
  const p = v.map(m);
  return [p.reduce((a, q) => a + q[0], 0) / v.length + off[0], p.reduce((a, q) => a + q[1], 0) / v.length + off[1]];
};

const Tag: React.FC<{ p: Pt; text?: string; color: string; o: number }> = ({ p, text = '1/6', color, o }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0] - 80, top: p[1] - 40, width: 160, height: 80, borderRadius: 24, background: C.card, border: `5px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', fontSize: 54, fontWeight: 900, color }}>
      {text}
    </div>
  );

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1240, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ y: number; start: number; color?: string; out?: number; x?: number; w?: number; size?: number; children: React.ReactNode }> = ({ y, start, color = C.muted, out, x = 1240, w = 640, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...fadeUp(f, start), opacity: (fadeUp(f, start).opacity as number) * o }}>
      {children}
    </Text>
  );
};

const BigCheck: React.FC<{ p: Pt; o: number }> = ({ p, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={p[0]} cy={p[1]} r={46} fill={C.primary} />
      <path d={`M ${p[0] - 22} ${p[1] + 2} L ${p[0] - 6} ${p[1] + 18} L ${p[0] + 24} ${p[1] - 16}`} stroke="#fff" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const Card: React.FC<{ y: number; letter: string; tex: string; note: string; start: number; out?: number }> = ({ y, letter, tex, note, start, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1240, top: y, width: 620, height: 200, borderRadius: 26, background: C.card, border: `6px solid ${RED}`, display: 'flex', alignItems: 'center', gap: 26, padding: '0 26px', boxSizing: 'border-box', transform: s.transform, opacity: o, boxShadow: '0 8px 26px rgba(239,67,67,0.14)' }}>
      <div style={{ width: 68, height: 68, borderRadius: '50%', background: RED, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <div style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={52} color={RED} />
        <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, marginTop: -4 }}>{note}</div>
      </div>
    </div>
  );
};

// ---------- the three bars of a triangle ----------
const BARS = [0.62, 0.45, 0.81]; // x, y, z as fractions of the unit
const BCOL = [C.blue, VIO, C.amber];
const BN = ['x', 'y', 'z'];
/** Triangle with sides BARS * u; base z from (ax, ay) going right. Returns the 3 segments [p0, p1] for x, y, z. */
const triSegs = (ax: number, ay: number, u: number): [Pt, Pt][] => {
  const [a, b, c] = BARS.map((t) => t * u);
  const A: Pt = [ax, ay];
  const B: Pt = [ax + c, ay];
  const cx = (b * b + c * c - a * a) / (2 * c);
  const Cc: Pt = [ax + cx, ay - Math.sqrt(b * b - cx * cx)];
  return [[B, Cc], [A, Cc], [A, B]];
};
const Bars: React.FC<{ ax: number; ay: number; u: number; snap: number; w?: number; labels?: number; stackY?: number; o?: number; size?: number }> = ({ ax, ay, u, snap, w = 18, labels = 1, stackY = 70, o = 1, size = 48 }) => {
  const fin = triSegs(ax, ay, u);
  const [lx, ly] = [ax, ay - 190];
  return (
    <g opacity={o}>
      {fin.map(([f0, f1], i) => {
        const len = BARS[i] * u;
        const s0: Pt = [lx, ly + i * stackY];
        const s1: Pt = [lx + len, ly + i * stackY];
        const p0: Pt = [s0[0] + (f0[0] - s0[0]) * snap, s0[1] + (f0[1] - s0[1]) * snap];
        const p1: Pt = [s1[0] + (f1[0] - s1[0]) * snap, s1[1] + (f1[1] - s1[1]) * snap];
        const mid: Pt = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
        const lab: Pt = i === 0 ? [mid[0] + 44, mid[1] - 8] : i === 1 ? [mid[0] - 44, mid[1] - 8] : [mid[0], mid[1] + 44 - snap * 0];
        const lab0: Pt = [p0[0] - 36, p0[1]];
        const lp: Pt = [lab0[0] + (lab[0] - lab0[0]) * snap, lab0[1] + (lab[1] - lab0[1]) * snap];
        return (
          <g key={i}>
            <Seg a={p0} b={p1} color={BCOL[i]} w={w} />
            <Lbl p={snap < 0.05 ? [p0[0] - 36, p0[1]] : lp} text={BN[i]} color={BCOL[i]} size={size} o={labels} />
          </g>
        );
      })}
    </g>
  );
};

// ---------- scenes ----------
const MIN = mk(560, 780);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const snap = ease(f, 26, 34);
  const hint = ease(f, at(scene, 0, 0.8), 24);
  const glow = ease(f, at(scene, 0, 0.7), 16);
  return (
    <>
      <Stage>
        <Bars ax={110} ay={700} u={400} snap={snap} />
        <CubeWire m={MIN} o={0.8 + 0.2 * glow} color={glow > 0 ? GRN : C.ink} w={6 + glow * 2} />
        <Tet m={MIN} v={GOOD} color={GRN} fill={0.14} edge={0.35} draw={hint} w={5} />
        <Axes m={MIN} o={0.9} />
      </Stage>
      <div style={{ position: 'absolute', left: 100, top: 150, display: 'flex', flexDirection: 'column', alignItems: 'center', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 26, padding: '10px 34px 16px', boxShadow: '0 8px 30px rgba(123,97,255,0.16)', whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.4)) }}>
        <Tex tex="= \dfrac12" size={64} color={C.violet} />
        <span style={{ fontSize: 42, fontWeight: 900, color: C.violet }}>make a triangle</span>
      </div>
    </>
  );
};

const MQ = mk(1400, 530, 0.55);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1180, background: C.card, borderRadius: 32, padding: '36px 50px', fontSize: 48, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <Tex tex="x" size={52} />, <Tex tex="y" size={52} /> and <Tex tex="z" size={52} /> are picked at random from <Tex tex="0" size={52} /> to <Tex tex="1" size={52} />. Each is chosen independently. What is the probability that they are the sides of a{' '}
        <Mark on={at(scene, 3, 0.45)}>triangle</Mark> with <Mark on={at(scene, 3, 0.7)}>perimeter at most <Tex tex="2" size={52} /></Mark>?
      </div>
      <Choices
        x={100}
        y={600}
        start={(i) => [at(scene, 4, 0.05), at(scene, 4, 0.33), at(scene, 4, 0.62), at(scene, 5, 0.1), at(scene, 5, 0.45)][i]}
        items={['\\dfrac16', '\\dfrac14', '\\dfrac13', '\\dfrac12', '\\dfrac23'].map((t) => (
          <Tex key={t} tex={t} size={64} />
        ))}
      />
      <Stage>
        <CubeWire m={MQ} />
        <Axes m={MQ} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fly = ease(f, at(scene, 1, 0.15), 34);
  const P = M1([0.3, 0.6, 0.5]);
  const from: Pt = [1130, 150];
  const pos: Pt = [from[0] + (P[0] - from[0]) * fly, from[1] + (P[1] - from[1]) * fly];
  const drop = ease(f, at(scene, 1, 0.55), 16);
  const fl = M1([0.3, 0.6, 0]);
  const xa = M1([0.3, 0, 0]);
  const ya = M1([0, 0.6, 0]);
  return (
    <>
      <Stage>
        <CubeWire m={M1} />
        <Axes m={M1} />
        {/* drop lines */}
        <Seg a={P} b={fl} color={C.muted} w={5} dash="10 8" o={drop} />
        <Seg a={fl} b={xa} color={C.blue} w={5} dash="10 8" o={drop} />
        <Seg a={fl} b={ya} color={VIO} w={5} dash="10 8" o={drop} />
        <Dot p={xa} color={C.blue} r={9} o={drop} />
        <Dot p={ya} color={VIO} r={9} o={drop} />
        <Dot p={pos} color={C.red} r={16} o={fly > 0 ? 1 : 0} />
        <Lbl p={[P[0] + 150, P[1] - 30]} text="(x, y, z)" color={C.ink} o={ease(f, at(scene, 1, 0.6), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1240, top: 190, fontSize: 48, fontWeight: 700, lineHeight: 1.5, width: 640, ...fadeUp(f, 0) }}>
        A real <Mark on={at(scene, 0, 0.25)}>triangle</Mark>
        <br />
        and <Mark on={at(scene, 0, 0.5)}>perimeter at most <Tex tex="2" size={52} /></Mark>
      </div>
      <Eq y={360} start={at(scene, 0, 0.7)} tex="x + y + z \le 2" />
      <Eq y={560} start={at(scene, 2, 0.1)} tex={'\\text{probability} = \\text{volume}'} size={50} />
      <Eq y={660} start={at(scene, 2, 0.55)} tex={'\\text{cube volume} = 1'} size={50} />
    </>
  );
};

const MP = mk(130, 700, 0.75);
const makePause = (seconds: number, prompt: React.ReactNode, fig: 'cube' | 'square'): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {fig === 'cube' ? (
          <>
            <CubeWire m={MP} />
            <Axes m={MP} />
          </>
        ) : (
          <g>
            <rect x={160} y={300} width={400} height={400} fill={C.card} stroke={C.ink} strokeWidth={7} />
            <Lbl p={[160 + 200, 740]} text="x" color={C.blue} />
            <Lbl p={[120, 500]} text="y" color={VIO} />
          </g>
        )}
      </Stage>
      <Text x={960} y={130} w={1300} size={48} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={seconds} x={1330} y={560} tick={TICK} />
    </>
  );
};

// the sketch of the triangle-rule on bars (left), rows on the right
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const snap = ease(f, 6, 30);
  const failIn = ease(f, at(scene, 2, 0.3), 16);
  const fade = 1 - failIn;
  // failing bars: z longer than x + y
  const zl = 440;
  const xl = 170;
  const yl = 170;
  const by = 560;
  return (
    <>
      <Stage>
        <Bars ax={110} ay={520} u={380} snap={snap} o={fade} />
        <g opacity={failIn}>
          <Seg a={[110, by]} b={[110 + zl, by]} color={C.amber} w={22} />
          <Seg a={[110, by + 80]} b={[110 + xl, by + 80]} color={C.blue} w={22} />
          <Seg a={[110 + xl, by + 80]} b={[110 + xl + yl, by + 80]} color={VIO} w={22} />
          <Seg a={[110 + xl + yl, by + 80]} b={[110 + zl, by + 80]} color={RED} w={8} dash="12 10" o={ease(f, at(scene, 2, 0.5), 10)} />
          <Lbl p={[110 + zl / 2, by - 40]} text="z" color={C.amber} />
          <Lbl p={[110 + xl / 2, by + 135]} text="x" color={C.blue} />
          <Lbl p={[110 + xl + yl / 2, by + 135]} text="y" color={VIO} />
        </g>
      </Stage>
      <Text x={110} y={190} w={600} size={50} weight={900} color={C.violet} style={fadeUp(f, 4)}>
        When is it a triangle?
      </Text>
      <Eq x={780} y={190} start={at(scene, 1, 0.3)} tex="x + y > z" size={60} />
      <Eq x={780} y={300} start={at(scene, 1, 0.55)} tex="x + z > y" size={60} />
      <Eq x={780} y={410} start={at(scene, 1, 0.8)} tex="y + z > x" size={60} />
      <Eq x={780} y={560} start={at(scene, 2, 0.25)} tex="z \ge x + y" size={64} color={RED} />
      <Note x={780} y={660} w={1000} size={46} color={RED} start={at(scene, 2, 0.55)}>
        a side too long: it fails
      </Note>
      <Pill x={1300} y={190} color={C.violet} style={{ ...fadeUp(f, at(scene, 3, 0.15)), fontSize: 46 }}>
        use the opposite
      </Pill>
      <Note x={1300} y={300} w={560} size={44} start={at(scene, 3, 0.45)} color={C.ink}>
        find when it fails, then take that away
      </Note>
    </>
  );
};

const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dz = ease(f, at(scene, 0, 0.25), 32);
  const dx = ease(f, at(scene, 4, 0.05), 28);
  const dy = ease(f, at(scene, 4, 0.45), 28);
  const ghost = ease(f, at(scene, 7, 0.1), 20);
  const top = [M1([0, 0, 1]), M1([1, 0, 1]), M1([0, 1, 1])];
  const hl = pulse(f, at(scene, 1, 0.05), at(scene, 2, 0.0)) + ease(f, at(scene, 2, 0), 1) * 0.0;
  const topShow = ease(f, at(scene, 1, 0.05), 14) * (1 - ease(f, at(scene, 2, 0.6), 14));
  const hgt = ease(f, at(scene, 2, 0.05), 16);
  const k = 1 - ghost * 0.85;
  void hl;
  const tagZ = ease(f, at(scene, 3, 0.8), 10);
  const tagX = ease(f, at(scene, 4, 0.3), 10);
  const tagY = ease(f, at(scene, 4, 0.7), 10);
  const note = ease(f, at(scene, 5, 0.1), 12) * (1 - ease(f, at(scene, 6, 0.1), 10));
  const fadeP1 = at(scene, 4, 0.0);
  return (
    <>
      <Stage>
        <CubeWire m={M1} />
        <Axes m={M1} />
        <Tet m={M1} v={FZ} color={RED} draw={dz} fill={0.2 * k * (1 - 0.45 * dx)} edge={k * (1 - 0.55 * dx)} />
        <Tet m={M1} v={FX} color={RED} draw={dx} fill={0.2 * k * (1 - 0.45 * dy)} edge={k * (1 - 0.55 * dy)} />
        <Tet m={M1} v={FY} color={RED} draw={dy} fill={0.2 * k} edge={k} />
        {/* top face triangle of the first corner */}
        <path d={`M ${top.map((p) => p.join(' ')).join(' L ')} Z`} fill={C.amber} opacity={0.4 * topShow} />
        <path d={`M ${top.map((p) => p.join(' ')).join(' L ')} Z`} fill="none" stroke={C.amber} strokeWidth={10} strokeLinejoin="round" opacity={topShow} />
        <Lbl p={[top[0][0] + (top[1][0] - top[0][0]) / 2, top[0][1] - 36]} text="1" color="#b97500" o={topShow} />
        <Lbl p={[(top[0][0] + top[2][0]) / 2 - 36, (top[0][1] + top[2][1]) / 2 - 18]} text="1" color="#b97500" o={topShow} />
        {/* height */}
        <Seg a={M1([0, 0, 1])} b={M1([0, 0, 0])} color={C.amber} w={12} o={hgt * (1 - ease(f, at(scene, 4, 0), 10))} />
        <Lbl p={[M1([0, 0, 0.5])[0] + 40, M1([0, 0, 0.5])[1]]} text="1" color="#b97500" o={hgt * (1 - ease(f, at(scene, 4, 0), 10))} />
      </Stage>
      {/* panel rows */}
      <Eq y={190} start={at(scene, 0, 0.35)} tex="z \ge x + y" color={RED} out={fadeP1} />
      <Eq y={290} start={at(scene, 1, 0.55)} tex={'\\text{base} = \\dfrac12 \\cdot 1 \\cdot 1 = \\dfrac12'} size={52} out={fadeP1} />
      <Eq y={420} start={at(scene, 2, 0.6)} tex={'\\text{height} = 1'} out={fadeP1} />
      <Eq y={520} start={at(scene, 3, 0.15)} tex={'\\dfrac13 \\cdot \\dfrac12 \\cdot 1 = \\dfrac16'} size={60} color={C.ink} out={fadeP1} />
      <Tag p={[750, 350]} color={RED} o={tagZ * k} />
      <Eq y={190} start={at(scene, 4, 0.1)} tex={'z \\ge x + y \\;\\Rightarrow\\; 1/6'} color={RED} size={52} />
      <Eq y={270} start={at(scene, 4, 0.45)} tex={'x \\ge y + z \\;\\Rightarrow\\; 1/6'} color={RED} size={52} />
      <Eq y={350} start={at(scene, 4, 0.75)} tex={'y \\ge x + z \\;\\Rightarrow\\; 1/6'} color={RED} size={52} />
      <Tag p={[1010, 720]} color={RED} o={tagX * k} />
      <Tag p={[690, 560]} color={RED} o={tagY * k} />
      <div style={{ opacity: note }}>
        <Eq y={450} start={at(scene, 5, 0.15)} tex={'z \\ge x+y \\text{ and } x \\ge y+z'} size={46} />
        <Eq y={520} start={at(scene, 5, 0.3)} tex={'\\Rightarrow z \\ge 2y+z \\Rightarrow y = 0'} size={46} />
        <Pill x={1240} y={610} color={C.muted} style={{ ...fadeUp(f, at(scene, 5, 0.5)), fontSize: 42 }}>
          flat sheet, no volume
        </Pill>
      </div>
      <Eq y={470} start={at(scene, 6, 0.2)} tex={'3 \\cdot \\dfrac16 = \\dfrac12'} size={60} color={RED} />
      <Note x={1600} y={500} w={260} start={at(scene, 6, 0.5)} color={RED} size={44}>
        fails
      </Note>
      <Eq y={640} start={at(scene, 7, 0.3)} tex={'1 - \\dfrac12 = \\dfrac12'} size={60} color={GRN} />
      <Note x={1660} y={670} w={220} start={at(scene, 7, 0.6)} color={GRN} size={44}>
        a triangle
      </Note>
    </>
  );
};

const Perim: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const db = ease(f, at(scene, 1, 0.25), 32);
  const edges = ease(f, at(scene, 2, 0.1), 16);
  const ok = ease(f, at(scene, 6, 0.4), 12) * (1 - ease(f, at(scene, 7, 0.05), 10));
  const apex = M1([1, 1, 1]);
  const ends = [M1([0, 1, 1]), M1([1, 0, 1]), M1([1, 1, 0])];
  const oneLbl: Pt[] = [[ends[0][0] + (apex[0] - ends[0][0]) / 2, apex[1] - 36], [(apex[0] + ends[1][0]) / 2 + 40, (apex[1] + ends[1][1]) / 2], [apex[0] + 46, (apex[1] + ends[2][1]) / 2]];
  const out1 = at(scene, 7, 0.0);
  const showC = ease(f, at(scene, 7, 0.0), 1);
  void showC;
  return (
    <>
      <Stage>
        <CubeWire m={M1} />
        <Axes m={M1} />
        <Tet m={M1} v={BIG} color={VIO} draw={db} fill={0.24} />
        {ends.map((e, i) => (
          <g key={i}>
            <Seg a={apex} b={e} color="#4b36c9" w={12} o={edges} />
            <Lbl p={oneLbl[i]} text="1" color="#4b36c9" o={edges} />
          </g>
        ))}
        <Dot p={apex} color="#4b36c9" r={13} o={db} />
        <BigCheck p={centroid(M1, BIG, [-10, 10])} o={ok} />
      </Stage>
      <Eq y={190} start={at(scene, 0, 0.55)} tex="x + y + z > 2" color={VIO} out={out1} />
      <Eq y={280} start={at(scene, 2, 0.6)} tex={'\\text{corner} = \\dfrac16'} color={VIO} out={out1} />
      <Note y={430} start={at(scene, 3, 0.2)} color={C.ink} size={44} out={out1}>
        every point a triangle?
      </Note>
      <Eq y={500} start={at(scene, 4, 0.2)} tex={'z \\ge x + y \\text{ means}'} size={48} out={out1} />
      <Eq y={580} start={at(scene, 4, 0.5)} tex={'x + y + z \\le z + z = 2z'} size={52} out={out1} />
      <Eq y={665} start={at(scene, 5, 0.25)} tex={'2z \\le 2'} size={56} out={out1} />
      <div style={{ opacity: ok }}>
        <Check x={1240} y={750} start={at(scene, 6, 0.4)}>all triangles</Check>
      </div>
      <Eq y={260} start={at(scene, 7, 0.25)} tex={'\\dfrac12 - \\dfrac16 = \\dfrac36 - \\dfrac16 = \\dfrac26'} size={52} />
      <Eq y={400} start={at(scene, 8, 0.1)} tex={'= \\dfrac13'} size={72} color={GRN} />
      <Answer x={1580} y={650} value="C" start={at(scene, 8, 0.88)} chime={CHIME} />
    </>
  );
};

const M2 = mk(600, 670, 0.8);
const CELLS_X = [270, 530, 790, 1050];
const CELL_Y = 430;
const PIECES = [FZ, FX, FY, BIG];
/** Offset that moves piece i's centre onto its cell in the exploded layout. */
const cellOff = (i: number): Pt => {
  const c = centroid(M2, PIECES[i]);
  return [CELLS_X[i] - c[0], CELL_Y - c[1]];
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dots = ease(f, at(scene, 1, 0.0), 14);
  const alt: V3[] = [[0, 0, 1], [1, 0, 0], [0, 1, 0], [1, 1, 1]];
  const altCol = [RED, RED, RED, VIO];
  const isAlt = (v: V3) => alt.findIndex((a) => a[0] === v[0] && a[1] === v[1] && a[2] === v[2]);
  const pls = Math.max(0, Math.sin(f * 0.28)) * (1 - ease(f, at(scene, 2, 0.0), 8));
  const showP = ease(f, at(scene, 2, 0.15), 22);
  const expl = ease(f, at(scene, 3, 0.1), 28) * (1 - ease(f, at(scene, 4, 0.1), 28));
  const back = ease(f, at(scene, 4, 0.1), 28);
  const ghostK = 1 - back * 0.8;
  const good = ease(f, at(scene, 4, 0.5), 24);
  const tagO = ease(f, at(scene, 3, 0.45), 10) * (1 - ease(f, at(scene, 4, 0.05), 10));
  const gEdges: [V3, V3, V3[]][] = [
    [GOOD[0], GOOD[1], [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]]],
    [GOOD[0], GOOD[2], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]],
    [GOOD[0], GOOD[3], [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]]],
    [GOOD[1], GOOD[2], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]],
    [GOOD[1], GOOD[3], [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]]],
    [GOOD[2], GOOD[3], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]],
  ];
  return (
    <>
      <Stage>
        <CubeWire m={M2} o={0.9 * (1 - expl)} />
        <Axes m={M2} o={1 - expl} />
        {/* the 8 corner dots */}
        {CORNERS.map((v, i) => {
          const a = isAlt(v as V3);
          const c = a >= 0 && f >= at(scene, 2, 0.0) ? altCol[a] : a >= 0 ? C.ink : C.muted;
          const p = M2(v);
          return (
            <g key={i}>
              {a >= 0 && pls > 0 && <circle cx={p[0]} cy={p[1]} r={16 + 22 * pls} fill="none" stroke={C.amber} strokeWidth={7} opacity={0.9 * dots} />}
              <Dot p={p} color={c} r={a >= 0 ? 15 : 11} o={dots * (1 - expl) * (1 - good * 0.8)} />
            </g>
          );
        })}
        {PIECES.map((v, i) => {
          const o = cellOff(i);
          return <Tet key={i} m={M2} v={v} color={i === 3 ? VIO : RED} draw={showP} fill={0.22 * ghostK} edge={ghostK} off={[o[0] * expl, o[1] * expl]} sc={1 - 0.5 * expl} />;
        })}
        {gEdges.map(([a, b, face], i) => {
          const s0 = at(scene, 5, 0.04 + i * 0.15);
          const o = pulse(f, s0, s0 + 22);
          return (
            <g key={i}>
              <path d={`M ${face.map((v) => M2(v as V3).join(' ')).join(' L ')} Z`} fill={GRN} opacity={0.2 * o} />
              <Seg a={M2(a)} b={M2(b)} color="#08966a" w={14} o={o} />
            </g>
          );
        })}
        <Tet m={M2} v={GOOD} color={GRN} draw={good} fill={0.5} edge={0.9} w={8} />
      </Stage>
      {PIECES.map((v, i) => (
        <Tag key={i} p={[CELLS_X[i], 650]} color={i === 3 ? VIO : RED} o={tagO} />
      ))}
      <Note y={190} start={at(scene, 2, 0.3)} color={C.ink} size={44}>
        <span style={{ color: RED }}>3</span> “no triangle” + <span style={{ color: VIO }}>1</span> “sum &gt; 2”
      </Note>
      <Eq y={330} start={at(scene, 3, 0.7)} tex={'4 \\text{ pieces}, \\dfrac16 \\text{ each}'} size={52} />
      <Eq y={480} start={at(scene, 4, 0.5)} tex={'1 - 4 \\cdot \\dfrac16 = \\dfrac13'} size={60} color={GRN} />
      <Note y={640} start={at(scene, 5, 0.3)} color={C.ink} size={44}>
        every edge is a diagonal of a square face
      </Note>
      <Pill x={1240} y={765} color={C.violet} style={{ ...fadeUp(f, at(scene, 6, 0.3)), fontSize: 40 }}>
        flat cuts: chop the corners
      </Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cubeOut = 1 - ease(f, at(scene, 3, 0.0), 14);
  const stick = ease(f, at(scene, 3, 0.15), 16);
  const cut = ease(f, at(scene, 4, 0.1), 18);
  const sep = ease(f, at(scene, 5, 0.05), 18);
  const cardsOut = at(scene, 3, 0.0);
  const bigOnly = ease(f, at(scene, 0, 0.1), 16) * (1 - ease(f, at(scene, 1, 0.0), 10));
  const redGhost = ease(f, at(scene, 1, 0.1), 16);
  const e = ease(f, at(scene, 2, 0.1), 16);
  // stick: x 300..900, y 330; cuts at 0.27 and 0.6
  const sx = 340;
  const sl = 620;
  const c1 = 0.27;
  const c2 = 0.62;
  const segs: [number, number, string, string][] = [[0, c1, BCOL[0], 'a'], [c1, c2, VIO, 'b'], [c2, 1, C.amber, 'c']];
  const bl = [0.62, 0.45, 0.81];
  return (
    <>
      <div style={{ opacity: cubeOut }}>
        <Stage>
          <CubeWire m={M1} />
          <Axes m={M1} />
          <Tet m={M1} v={BIG} color={VIO} draw={bigOnly + e * 0} fill={0.3} edge={bigOnly + (1 - bigOnly) * ease(f, at(scene, 1, 0), 1) * 0.35} />
          {[FZ, FX, FY].map((v, i) => (
            <Tet key={i} m={M1} v={v} color={RED} draw={redGhost} fill={0.1} edge={0.35} w={5} />
          ))}
          <Tet m={M1} v={BIG} color={VIO} draw={ease(f, at(scene, 2, 0.1), 14)} fill={0.3} edge={1} />
        </Stage>
        <Tag p={[1000, 340]} color={VIO} o={bigOnly} />
      </div>
      <Card y={160} letter="A" tex={'\\dfrac16'} note="the corner we removed" start={at(scene, 0, 0.2)} out={cardsOut} />
      <Card y={375} letter="D" tex={'1 - \\dfrac12 = \\dfrac12'} note="perimeter rule ignored" start={at(scene, 1, 0.25)} out={cardsOut} />
      <Card y={590} letter="E" tex={'\\dfrac12 + \\dfrac16 = \\dfrac23'} note="added, not subtracted" start={at(scene, 2, 0.35)} out={cardsOut} />
      {/* B: the broken stick */}
      <div style={{ opacity: stick }}>
        <Pill x={100} y={170} color={RED} style={{ fontSize: 46 }}>
          B: <span style={{ fontSize: 52 }}>1/4</span>
        </Pill>
        <Text x={340} y={250} w={800} size={46} weight={900} color={C.ink}>
          broken stick
        </Text>
        <Text x={340} y={520} w={900} size={46} weight={900} color={C.ink} style={{ opacity: sep }}>
          this problem: picked on their own
        </Text>
      </div>
      <Stage>
        <g opacity={stick}>
          <Seg a={[sx, 360]} b={[sx + sl, 360]} color={C.line} w={26} />
          {segs.map(([a, b, col, n], i) => {
            const gap = cut * 14 * (i - 1);
            return (
              <g key={n}>
                <Seg a={[sx + a * sl + 6 + gap, 360]} b={[sx + b * sl - 6 + gap, 360]} color={col} w={26} o={cut > 0 ? 1 : 0} />
                <Lbl p={[sx + ((a + b) / 2) * sl + gap, 425]} text={n} color={col} o={cut} />
              </g>
            );
          })}
          {[c1, c2].map((c, i) => (
            <g key={i} opacity={cut}>
              <Seg a={[sx + c * sl, 325]} b={[sx + c * sl, 395]} color={C.ink} w={6} />
            </g>
          ))}
        </g>
        <g opacity={sep}>
          {bl.map((t, i) => (
            <g key={i}>
              <Seg a={[sx, 610 + i * 70]} b={[sx + t * sl, 610 + i * 70]} color={BCOL[i]} w={26} />
              <Lbl p={[sx - 44, 610 + i * 70]} text={BN[i]} color={BCOL[i]} />
            </g>
          ))}
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1050, top: 300, whiteSpace: 'nowrap', opacity: cut }}>
        <Tex tex={'a + b + c = 1'} size={56} color={C.ink} />
      </div>
      <Note x={1050} y={380} w={800} size={40} start={at(scene, 4, 0.5)} color={C.muted}>
        tied together: always add to one
      </Note>
      <Note x={1050} y={640} w={800} size={40} start={at(scene, 5, 0.5)} color={C.muted}>
        three separate bars: a different shape
      </Note>
    </>
  );
};

const SQ_SHOW = ({ o = 1 }: { o?: number }) => (
  <g opacity={o}>
    <rect x={1300} y={300} width={300} height={300} fill={C.card} stroke={C.ink} strokeWidth={7} />
    <Lbl p={[1450, 650]} text="x" color={C.blue} />
    <Lbl p={[1255, 450]} text="y" color={VIO} />
  </g>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 200, width: 1050, background: C.card, borderRadius: 32, padding: '40px 50px', fontSize: 50, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Pick <Mark on={at(scene, 0, 0.5)}><Tex tex="x" size={54} /> and <Tex tex="y" size={54} /></Mark> at random from <Tex tex="0" size={54} /> to <Tex tex="1" size={54} />. What is the probability that <Mark on={at(scene, 1, 0.4)}><Tex tex="1, x, y" size={54} /></Mark> make a triangle, with{' '}
        <Mark on={at(scene, 2, 0.2)}>perimeter at most <Tex tex="5/2" size={56} /></Mark>?
      </div>
      <Stage>
        <SQ_SHOW o={ease(f, 8, 14)} />
      </Stage>
    </>
  );
};

const MV = (x: number, y: number): Pt => [700 + x * 440, 780 - y * 440];

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq: Pt[] = [MV(0, 0), MV(1, 0), MV(1, 1), MV(0, 1)];
  const up = [MV(1, 0), MV(1, 1), MV(0, 1)];
  const redT = [MV(1, 1), MV(0.5, 1), MV(1, 0.5)];
  const rest = [MV(1, 0), MV(1, 0.5), MV(0.5, 1), MV(0, 1)];
  const sh1 = ease(f, at(scene, 1, 0.25), 24);
  const sh4 = ease(f, at(scene, 4, 0.2), 24);
  const line3 = ease(f, at(scene, 3, 0.6), 20);
  const p = (pts: Pt[]) => `M ${pts.map((q) => q.join(' ')).join(' L ')} Z`;
  const rowsOut1 = at(scene, 3, 0.0);
  return (
    <>
      <Stage>
        <path d={p(sq)} fill={C.card} stroke={C.ink} strokeWidth={7} />
        <path d={p(up)} fill={GRN} opacity={0.3 * sh1 * (1 - sh4 * 0.0)} />
        <Seg a={MV(1, 0)} b={MV(0, 1)} color={GRN} w={8} o={ease(f, at(scene, 1, 0.1), 14)} />
        <path d={p(redT)} fill={RED} opacity={0.5 * sh4} />
        <path d={p(rest)} fill="none" stroke={GRN} strokeWidth={8} opacity={ease(f, at(scene, 5, 0.1), 14)} />
        <Seg a={MV(0.5, 1)} b={MV(1, 0.5)} color={RED} w={9} o={line3} />
        <path d={p(sq)} fill="none" stroke={C.ink} strokeWidth={7} />
        <Lbl p={[920, 815]} text="x" color={C.blue} o={0} />
        <Lbl p={[1140, 815]} text="1" color={C.blue} />
        <Lbl p={[1186, 780]} text="x" color={C.blue} />
        <Lbl p={[660, 340]} text="1" color={VIO} />
        <Lbl p={[700, 300]} text="y" color={VIO} />
        <Lbl p={[1030, 303]} text="1/2" color={RED} o={ease(f, at(scene, 4, 0.1), 10)} />
        <Lbl p={[1196, 450]} text="1/2" color={RED} o={ease(f, at(scene, 4, 0.1), 10)} />
        <Lbl p={[980, 450]} text="area 1/2" color="#08966a" size={48} o={ease(f, at(scene, 2, 0.35), 12) * (1 - ease(f, at(scene, 3, 0), 10))} />
      </Stage>
      <div style={{ opacity: 1 - ease(f, rowsOut1, 10) }}>
        <Note x={1290} y={170} w={580} start={at(scene, 0, 0.2)} size={44}>
          a point in a square
        </Note>
        <Eq x={1290} y={260} start={at(scene, 1, 0.1)} tex={'1 + x > y,\\; 1 + y > x'} size={48} color={C.muted} />
        <Note x={1290} y={340} w={580} start={at(scene, 1, 0.2)} size={40}>
          always true
        </Note>
        <Eq x={1290} y={420} start={at(scene, 1, 0.45)} tex={'x + y > 1'} size={60} color={GRN} />
        <Eq x={1290} y={540} start={at(scene, 2, 0.3)} tex={'\\text{area} = \\dfrac12'} size={60} color={GRN} />
      </div>
      <Eq x={1290} y={170} start={at(scene, 3, 0.15)} tex={'1 + x + y \\le \\dfrac52'} size={56} />
      <Eq x={1290} y={300} start={at(scene, 3, 0.45)} tex={'x + y \\le \\dfrac32'} size={60} />
      <Eq x={1290} y={450} start={at(scene, 4, 0.5)} tex={'\\dfrac12 \\cdot \\dfrac12 \\cdot \\dfrac12 = \\dfrac18'} size={56} color={RED} />
      <Eq x={1290} y={600} start={at(scene, 5, 0.25)} tex={'\\dfrac12 - \\dfrac18 = \\dfrac38'} size={60} color={GRN} />
      <Answer x={380} y={560} value="3/8" start={at(scene, 5, 0.95)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rnd = mulberry32(5);
  const pts = range(14).map(() => [rnd(), rnd(), rnd()] as V3);
  const MR = mk(620, 730, 0.85);
  const cut = ease(f, at(scene, 1, 0.3), 30);
  const dots = ease(f, at(scene, 0, 0.2), 20);
  const bigOff: Pt = [130 * cut, -40 * cut];
  return (
    <>
      <Stage>
        {/* square icon */}
        <rect x={110} y={430} width={320} height={320} fill={C.card} stroke={C.ink} strokeWidth={7} />
        {pts.map((q, i) => (
          <Dot key={i} p={[110 + q[0] * 320, 750 - q[1] * 320]} color={i % 2 ? C.blue : VIO} r={10} o={dots} />
        ))}
        <Lbl p={[270, 795]} text="square" color={C.muted} o={ease(f, at(scene, 0, 0.5), 10)} />
        {/* cube icon */}
        <CubeWire m={MR} />
        {pts.map((q, i) => (
          <Dot key={i} p={MR(q)} color={i % 2 ? C.blue : VIO} r={10} o={dots} />
        ))}
        <Tet m={MR} v={BIG} color={VIO} draw={ease(f, at(scene, 1, 0.1), 16)} fill={0.3} off={bigOff} />
        <Lbl p={[MR([0.5, 0, 0])[0], 795]} text="cube" color={C.muted} o={ease(f, at(scene, 0, 0.5), 10)} />
      </Stage>
      <Text x={960} y={150} w={1500} size={58} weight={900} color={C.violet} align="center" style={fadeUp(f, at(scene, 0, 0.1))}>
        random numbers are points
      </Text>
      <Text x={1330} y={450} w={540} size={50} weight={900} color={C.ink} style={fadeUp(f, at(scene, 1, 0.35))}>
        find the volume, then take it away
      </Text>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, 'Triangle, perimeter at most 2: what is the chance?', 'cube'),
  'sol1-rule': Rule,
  'sol1-corner': Corner,
  'sol1-perim': Perim,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, 'Do 1, x, y make a triangle with perimeter at most 5/2?', 'square'),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three bars forming a triangle over the cube with its corners cut; no answer.
const MT = mk(150, 600, 0.66);
export const Thumb: React.FC = () => {
  const tri = triSegs(150, 215, 330);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Pick', 'Any 3', 'Numbers']}>
      <svg viewBox="0 0 640 660" style={{ width: '100%', height: '100%' }}>
        {tri.map(([a, b], i) => (
          <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={BCOL[i]} strokeWidth={22} strokeLinecap="round" />
        ))}
        <CubeWire m={MT} w={8} />
        {[FZ, FX, FY].map((v, i) => (
          <Tet key={i} m={MT} v={v} color={RED} fill={0.3} w={7} />
        ))}
        <Tet m={MT} v={BIG} color={VIO} fill={0.34} w={7} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
