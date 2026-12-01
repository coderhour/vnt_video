import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-largest-square-in-cube';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GREEN = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- 3D helpers ----------
// Unit cube: x left->right, y front->back, z up. Oblique projection X = ox + k(x + 0.4333y), Y = oy - k(z + 0.25y).
type V3 = [number, number, number];
type M = (p: V3) => Pt;
const mk = (ox: number, oy: number, k: number): M => (p) => [ox + k * (p[0] + (130 / 300) * p[1]), oy - k * (p[2] + 0.25 * p[1])];
const sqA = (a: number): V3[] => [[a, 0, 0], [0, a, 1], [1 - a, 1, 1], [1, 1 - a, 0]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mid = (a: V3, b: V3, t = 0.5): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const CEN: V3 = [0.5, 0.5, 0.5];
const px = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const lerp2 = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** The a=1/4 square, shrunk by `sc` and turned by `th` inside its own plane (about the cube's centre). */
const tiltSq = (sc: number, th: number): V3[] => {
  const P = sqA(0.25);
  const nn = cross(sub(P[1], P[0]), sub(P[3], P[0]));
  const l = Math.hypot(...nn);
  const n: V3 = [nn[0] / l, nn[1] / l, nn[2] / l];
  return P.map((p) => {
    const v = sub(p, CEN).map((x) => x * sc) as V3;
    const w = cross(n, v);
    return [0, 1, 2].map((k) => CEN[k] + v[k] * Math.cos(th) + w[k] * Math.sin(th)) as V3;
  });
};

const FRONT: V3[] = [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]];
const FLOOR: V3[] = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]];
const O3: V3 = [0, 0, 0];

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 50, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 11, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke={C.card} strokeWidth={3} />);

/** Arrow a -> b that grows with p. */
const Arr: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number }> = ({ a, b, color, w = 8, p = 1, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const e = lerp2(a, b, p);
  const ang = Math.atan2(e[1] - a[1], e[0] - a[0]);
  const hd = (s: number) => [e[0] - 22 * Math.cos(ang + s), e[1] - 22 * Math.sin(ang + s)].join(' ');
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      <path d={`M ${hd(0.5)} L ${e[0]} ${e[1]} L ${hd(-0.5)}`} />
    </g>
  );
};

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 16} y1={cy + ux * 16} x2={cx + uy * 16} y2={cy - ux * 16} />;
      })}
    </g>
  );
};

const poly = (m: M, pts: V3[]) => pts.map(m);
const pts2s = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');

/** The cube. `tint` fills one face (red by default). `hidden` = dashed back edges. */
const Cube: React.FC<{ m: M; o?: number; tint?: number; face?: V3[]; tintColor?: string; hidden?: boolean; dim?: number }> = ({ m, o = 1, tint = 0, face = FRONT, tintColor = RED, hidden = true, dim = 1 }) => {
  const sil: V3[] = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1], [0, 0, 1]];
  const E = (a: V3, b: V3, key: string, dash?: string, col = C.ink, w = 6) => <Seg key={key} a={m(a)} b={m(b)} color={col} w={w} dash={dash} />;
  return (
    <g opacity={o * dim}>
      <polygon points={pts2s(poly(m, sil))} fill={C.card} />
      {tint > 0 && <polygon points={pts2s(poly(m, face))} fill={tintColor} fillOpacity={0.3 * tint} />}
      {hidden && (
        <>
          {E([0, 1, 0], [0, 0, 0], 'h1', '12 10', C.muted, 5)}
          {E([0, 1, 0], [1, 1, 0], 'h2', '12 10', C.muted, 5)}
          {E([0, 1, 0], [0, 1, 1], 'h3', '12 10', C.muted, 5)}
        </>
      )}
      {E([1, 0, 0], [1, 0, 1], 'i1')}
      {E([1, 0, 1], [0, 0, 1], 'i2')}
      {E([1, 0, 1], [1, 1, 1], 'i3')}
      <polygon points={pts2s(poly(m, sil))} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

/** The square from its four 3D corners. */
const Sq: React.FC<{ m: M; pts: V3[]; progress?: number; color?: string; fill?: number; w?: number; o?: number; dashed?: boolean }> = ({ m, pts, progress = 1, color = GREEN, fill = 0.25, w = 8, o = 1, dashed = false }) => (
  <Poly pts={pts.map(m)} progress={progress} color={color} width={w} fill={color} fillOpacity={fill} opacity={o} dashed={dashed} />
);

/** Number labels 1-4 just outside the corners. */
const CornerNums: React.FC<{ m: M; pts: V3[]; o?: number[]; size?: number; off?: Pt[] }> = ({ m, pts, o = [1, 1, 1, 1], size = 52, off = [[0, 50], [-40, -30], [0, -48], [48, 34]] }) => {
  return (
    <>
      {pts.map((p, i) => (
        <Lbl key={i} p={px(m(p), off[i][0], off[i][1])} text={String(i + 1)} color={GREEN} size={size} o={o[i]} />
      ))}
    </>
  );
};

/** Little 'edge = n' labels on three cube edges. */
const EdgeLabels: React.FC<{ m: M; text: string; o?: number }> = ({ m, text, o = 1 }) => (
  <>
    <Lbl p={px(m([0.5, 0, 0]), 0, 44)} text={text} color={C.muted} o={o} />
    <Lbl p={px(m([1, 0.5, 0]), 44, 22)} text={text} color={C.muted} o={o} />
    <Lbl p={px(m([0, 0, 0.5]), -38, 0)} text={text} color={C.muted} o={o} />
  </>
);

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; y1?: number; moveAt?: number }> = ({ y, tex, start, x = 1000, size = 52, color = C.ink, out, y1, moveAt = 0 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  const top = y1 === undefined ? y : y + (y1 - y) * ease(f, moveAt, 16);
  return (
    <div style={{ position: 'absolute', left: x, top, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = C.green }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color = C.green, out, children, size = 48 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 900, color, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};

const M1 = mk(200, 770, 360);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(690, 810, 380);
  const s1 = at(scene, 0, 0.5);
  const pr = ease(f, s1, 40);
  const chipPos = m([0.5, 0, 0.5]);
  return (
    <>
      <Text x={960} y={125} w={1500} size={72} weight={900} align="center" style={fadeUp(f, 0)}>
        Largest square in a cube?
      </Text>
      <Stage>
        <Cube m={m} o={ease(f, 0, 14)} tint={ease(f, 8, 20)} />
        <Sq m={m} pts={sqA(0.25)} progress={pr} fill={0.3} w={10} />
      </Stage>
      <div style={{ position: 'absolute', left: chipPos[0] - 130, top: chipPos[1] - 20, background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '8px 34px', fontSize: 84, fontWeight: 900, color: RED, boxShadow: '0 8px 30px rgba(239,67,67,0.18)', ...fadeUp(f, 14) }}>
        1?
      </div>
    </>
  );
};

const CH = [
  <Tex key="a" tex="1" size={48} />,
  <Tex key="b" tex={T`\dfrac{3\sqrt2}{4}`} size={48} />,
  <Tex key="c" tex={T`\dfrac98`} size={48} />,
  <Tex key="d" tex={T`\dfrac{\sqrt6}{2}`} size={48} />,
  <Tex key="e" tex={T`\sqrt2`} size={48} />,
];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(1290, 640, 280);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1000, background: C.card, borderRadius: 32, padding: '36px 50px', fontSize: 46, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A cube has <Mark on={at(scene, 0, 0.5)}>edges of length <Tex tex="1" size={48} /></Mark>. What is the <Mark on={at(scene, 1, 0.35)}>side length of the largest square</Mark> that fits inside it? The square <Mark on={at(scene, 1, 0.8)}>may be tilted</Mark>.
      </div>
      <Choices x={100} y={690} start={(i) => at(scene, i < 3 ? 2 : 3, 0.1 + (i < 3 ? i : i - 3) * 0.3)} items={CH} />
      <Stage>
        <Cube m={m} o={ease(f, 6, 20)} />
        <EdgeLabels m={m} text="1" o={ease(f, at(scene, 0, 0.6), 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1380, top: 730, ...fadeUp(f, at(scene, 4, 0.05)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 84, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </div>
    </>
  );
};

const MA = M1;

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = scene.lines[0];
  const t = Math.max(0, Math.min(1, (f - at(scene, 0, 0)) / (l0.frames - 8)));
  const sc = 1 - 0.45 * Math.sin(Math.PI * t);
  const th = 0.2 * Math.sin(2 * Math.PI * t);
  const pts = tiltSq(sc, th);
  const p1 = at(scene, 1, 0.1);
  const pulse = (i: number) => 1 + 0.9 * Math.max(0, Math.sin(((f - p1 - i * 6) / 24) * Math.PI)) * (f > p1 ? 1 : 0) * (f < p1 + 90 ? 1 : 0);
  return (
    <>
      <Stage>
        <Cube m={MA} />
        <Sq m={MA} pts={pts} fill={0.25} />
        {pts.map((p, i) => (
          <Dot key={i} p={MA(p)} color={VIO} r={13 * pulse(i)} o={ease(f, p1 - 6, 8)} />
        ))}
      </Stage>
      <Check x={1000} y={230} start={at(scene, 0, 0.1)}>Any angle you like</Check>
      <Check x={1000} y={330} start={at(scene, 0, 0.55)}>All of it stays inside the cube</Check>
      <div style={{ position: 'absolute', left: 1000, top: 470, whiteSpace: 'nowrap', background: C.card, border: `6px solid ${VIO}`, borderRadius: 26, padding: '14px 34px', ...fadeUp(f, p1) }}>
        <Tex tex={T`\text{fits} \iff \text{4 corners inside}`} size={56} color={VIO} />
      </div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Cube m={M1} />
      </Stage>
      <EdgesOne />
      <Text x={1390} y={120} w={900} size={52} weight={800} align="center" style={fadeUp(f, 6)}>
        Largest square in a cube of edge 1?
      </Text>
      <Countdown scene={scene} seconds={5} x={1390} y={620} tick={TICK} />
    </>
  );
};
const EdgesOne: React.FC = () => (
  <Stage>
    <EdgeLabels m={M1} text="1" />
  </Stage>
);

// a(t) over the slide line: 1/4 -> 0 -> 1/2 -> 1/4
const slideA = (t: number) => interpolate(t, [0, 0.12, 0.6, 0.92, 1], [0.25, 0, 0.5, 0.25, 0.25], { ...clamp, easing: Easing.inOut(Easing.quad) });

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M1;
  const l4 = scene.lines[4];
  const t4 = (f - at(scene, 4, 0)) / l4.frames;
  const a = f < at(scene, 4, 0) ? 0.25 : slideA(Math.max(0, t4));
  const P = sqA(a);
  const s1 = at(scene, 1, 0.3);
  const s2 = at(scene, 2, 0.3);
  const s3 = at(scene, 3, 0.1);
  const s4 = at(scene, 4, 0);
  const eo1 = ease(f, s1, 10);
  const eo2 = ease(f, s2, 10);
  const o34 = ease(f, s3, 12);
  const showA = f < s4 + 1 ? 1 : 1;
  const c = m(CEN);
  const slideO = ease(f, s4, 10);
  return (
    <>
      <Stage>
        <Cube m={m} />
        {/* a-edges highlighted */}
        <Seg a={m(O3)} b={m(P[0])} color={AMB} w={16} o={eo1} />
        <Seg a={m([0, 0, 1])} b={m(P[1])} color={AMB} w={16} o={eo2} />
        <Lbl p={px(lerp2(m(O3), m(P[0]), 0.5), 0, -42)} text="a" color={AMB} size={56} o={eo1 * showA} />
        <Lbl p={px(lerp2(m([0, 0, 1]), m(P[1]), 0.5), 24, 44)} text="a" color={AMB} size={56} o={eo2} />
        {/* mirror lines through the centre */}
        <Seg a={m(P[0])} b={m(P[2])} color={VIO} w={6} dash="14 10" o={o34} />
        <Seg a={m(P[1])} b={m(P[3])} color={VIO} w={6} dash="14 10" o={o34} />
        <Dot p={c} color={VIO} r={13} o={o34} />
        {/* the shape, once it slides */}
        <Sq m={m} pts={P} progress={slideO} fill={0.25} />
        <Dot p={m(P[0])} color={GREEN} o={eo1} />
        <Dot p={m(P[1])} color={GREEN} o={eo2} />
        <Dot p={m(P[2])} color={GREEN} o={o34} />
        <Dot p={m(P[3])} color={GREEN} o={o34} />
        <CornerNums m={m} pts={P} o={[eo1, eo2, o34, o34]} />
      </Stage>
      {/* the slider: the value is never read out */}
      <div style={{ position: 'absolute', left: 1000, top: 300, ...fadeUp(f, s4) }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: AMB, marginBottom: 14 }}>slide a</div>
        <svg width={800} height={110} viewBox="0 0 800 110">
          <line x1={30} y1={50} x2={770} y2={50} stroke={C.line} strokeWidth={16} strokeLinecap="round" />
          <circle cx={30 + a * 740} cy={50} r={26} fill={AMB} stroke={C.card} strokeWidth={5} />
          <text x={30} y={105} fontSize={44} fontWeight={800} fill={C.muted} textAnchor="middle">0</text>
          <text x={770} y={105} fontSize={44} fontWeight={800} fill={C.muted} textAnchor="middle">1</text>
        </svg>
      </div>
    </>
  );
};

const Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M1;
  const a = 0.25;
  const P = sqA(a);
  const Q: V3 = [0, a, 0];
  const R: V3 = [1 - a, a, 1];
  const sp = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const dim12 = 1 - 0.55 * ease(f, at(scene, 2, 0), 10);
  const c1 = (s: string) => cl(VIO, s);
  const c2 = (s: string) => cl(AMB, s);
  return (
    <>
      <Stage>
        <Cube m={m} />
        <Sq m={m} pts={P} fill={0.14} color={GREEN} w={7} />
        <Seg a={m(P[0])} b={m(P[1])} color={VIO} w={14} o={sp(0, 0.05) * dim12 + (1 - dim12 > 0 ? 0 : 0)} />
        {/* P1 -> O -> Q -> P2 */}
        <Arr a={m(P[0])} b={m(O3)} color={VIO} p={sp(0, 0.2, 14)} o={dim12} w={9} />
        <Arr a={m(O3)} b={m(Q)} color={VIO} p={sp(0, 0.45, 14)} o={dim12} w={9} />
        <Arr a={m(Q)} b={m(P[1])} color={VIO} p={sp(0, 0.65, 14)} o={dim12} w={9} />
        <Lbl p={px(lerp2(m(P[0]), m(O3), 0.5), -20, 50)} text="a left" color={VIO} o={sp(0, 0.25) * dim12} />
        <Lbl p={px(lerp2(m(O3), m(Q), 0.5), -78, -26)} text="a back" color={VIO} o={sp(0, 0.5) * dim12} />
        <Lbl p={px(lerp2(m(Q), m(P[1]), 0.5), -84, 0)} text="1 up" color={VIO} o={sp(0, 0.7) * dim12} />
        {/* P2 -> R -> P3 on the top face */}
        <Seg a={m(P[1])} b={m(P[2])} color={AMB} w={14} o={sp(2, 0.2)} />
        <Arr a={m(P[1])} b={m(R)} color={AMB} p={sp(3, 0.1, 14)} w={9} />
        <Arr a={m(R)} b={m(P[2])} color={AMB} p={sp(3, 0.4, 14)} w={9} />
        <Lbl p={px(m([0.5, a, 1]), 0, -118)} text="1 − a across" color={AMB} o={sp(3, 0.15)} />
        <Lbl p={[742, 340]} text="1 − a back" color={AMB} anchor="start" o={sp(3, 0.45)} />
        <CornerNums m={m} pts={P} off={[[52, 48], [-40, -30], [0, -48], [48, 34]]} />
      </Stage>
      <Eq y={130} start={at(scene, 1, 0.3)} tex={c1(T`P_1P_2^2 = a^2 + a^2 + 1^2`)} />
      <Eq y={240} start={at(scene, 3, 0.55)} tex={c2(T`P_2P_3^2 = 2(1-a)^2`)} />
      <Eq y={355} start={at(scene, 4, 0.45)} tex={T`2a^2 + 1 = 2(1-a)^2`} />
      <Eq y={465} start={at(scene, 5, 0.5)} tex={T`2a^2 + 1 = 2 - 4a + 2a^2`} out={at(scene, 6, 0.1)} />
      <Eq y={465} start={at(scene, 6, 0.1)} tex={T`\cancel{2a^2} + 1 = 2 - 4a + \cancel{2a^2}`} />
      <Eq y={575} start={at(scene, 6, 0.4)} tex={T`1 = 2 - 4a`} />
      <Eq y={680} start={at(scene, 6, 0.65)} tex={T`a = \dfrac14`} color={C.green} size={64} />
      <Boxed x={975} y={668} w={290} h={185} start={at(scene, 6, 0.8)} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M1;
  const a = 0.25;
  const P = sqA(a);
  const sp = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const D1: V3 = [0.75, 0, 0];
  const D2: V3 = [0.75, 1, 0];
  return (
    <>
      <Stage>
        <Cube m={m} tint={sp(6, 0.05, 18) * 0.7} />
        <Sq m={m} pts={P} fill={0.25} />
        <Seg a={m(P[0])} b={m(P[1])} color={VIO} w={12} o={sp(0, 0.1)} />
        {/* diagonal P1 P3 and its steps */}
        <Seg a={m(P[0])} b={m(P[2])} color={C.ink} w={7} dash="14 10" o={sp(1, 0.1)} />
        <Arr a={m(P[0])} b={m(D1)} color={C.blue} p={sp(1, 0.25, 12)} w={8} />
        <Arr a={m(D1)} b={m(D2)} color={C.blue} p={sp(1, 0.45, 12)} w={8} />
        <Arr a={m(D2)} b={m(P[2])} color={C.blue} p={sp(1, 0.65, 12)} w={8} />
        <Lbl p={px(lerp2(m(P[0]), m(D1), 0.5), 60, 52)} text="½ across" color={C.blue} o={sp(1, 0.3)} />
        <Lbl p={px(lerp2(m(D1), m(D2), 0.5), 62, 52)} text="1 back" color={C.blue} o={sp(1, 0.5)} />
        <Lbl p={px(lerp2(m(D2), m(P[2]), 0.5), -66, 0)} text="1 up" color={C.blue} o={sp(1, 0.7)} />
        {/* right angle at P2 and matching sides */}
        <RightAngle m={m} p={P[1]} u={P[0]} v={P[2]} o={sp(3, 0.15)} />
        <Ticks p={m(P[0])} q={m(P[1])} n={1} color={VIO} o={sp(3, 0.45)} />
        <Ticks p={m(P[2])} q={m(P[3])} n={1} color={VIO} o={sp(3, 0.45)} />
        <Ticks p={m(P[1])} q={m(P[2])} n={2} color={AMB} o={sp(3, 0.55)} />
        <Ticks p={m(P[3])} q={m(P[0])} n={2} color={AMB} o={sp(3, 0.55)} />
        <CornerNums m={m} pts={P} off={[[0, 50], [-40, -30], [0, -48], [52, -22]]} />
      </Stage>
      <Eq y={90} start={at(scene, 0, 0.45)} tex={T`P_1P_2^2 = 2\cdot\dfrac1{16} + 1 = \dfrac98`} size={48} />
      <Eq y={225} start={at(scene, 1, 0.55)} tex={T`P_1P_3^2 = \dfrac14 + 1 + 1`} size={48} />
      <Eq y={365} start={at(scene, 2, 0.3)} tex={T`= \dfrac94 = \dfrac98 + \dfrac98 \;\;\checkmark`} size={48} color={C.green} />
      <Eq y={510} start={at(scene, 4, 0.4)} tex={T`s = \sqrt{\dfrac98} = \dfrac{3}{2\sqrt2}`} size={48} />
      <Eq y={655} start={at(scene, 5, 0.3)} tex={T`\dfrac{3}{2\sqrt2}\cdot\dfrac{\sqrt2}{\sqrt2} = \dfrac{3\sqrt2}{4}`} size={48} />
      <Answer x={1730} y={400} value="B" start={at(scene, 5, 1)} chime={CHIME} />
      <Chip x={1000} y={790} start={at(scene, 6, 0.1)} color={C.green} size={54}>
        <Tex tex={T`\approx 1.06 > 1`} size={50} color={C.green} />
      </Chip>
      <Confetti x={1730} y={400} start={at(scene, 6, 0.05)} seed={5} />
    </>
  );
};

/** Right-angle mark at corner p (3D), between the sides towards u and v. */
const RightAngle: React.FC<{ m: M; p: V3; u: V3; v: V3; o: number; s?: number }> = ({ m, p, u, v, o, s = 24 }) => {
  if (o <= 0) return null;
  const t = m(p);
  const nrm = (q: Pt): Pt => {
    const l = Math.hypot(q[0] - t[0], q[1] - t[1]);
    return [(q[0] - t[0]) / l, (q[1] - t[1]) / l];
  };
  const d1 = nrm(m(u));
  const d2 = nrm(m(v));
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={o} />;
};

// ---------- Solution 2 ----------
const Track: React.FC<{ x: number; y: number; w: number; label: string; segs: { v: number; color: string; text?: string }[]; o?: number; wasted?: number }> = ({ x, y, w, label, segs, o = 1, wasted = 0 }) => {
  let acc = 0;
  return (
    <g opacity={o}>
      <text x={x - 40} y={y + 18} fontSize={46} fontWeight={800} fill={C.ink} textAnchor="end" fontFamily={NUNITO}>{label}</text>
      <rect x={x} y={y} width={w} height={40} rx={14} fill={C.card} stroke={C.line} strokeWidth={5} />
      {segs.map((s, i) => {
        const x0 = x + acc * w;
        acc += s.v;
        return s.v > 0.005 ? (
          <g key={i}>
            <rect x={x0} y={y} width={s.v * w} height={40} rx={i === 0 ? 14 : 4} fill={s.color} />
            {s.text && s.v * w > 70 && <text x={x0 + (s.v * w) / 2} y={y + 22} fontSize={34} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>{s.text}</text>}
          </g>
        ) : null;
      })}
      <line x1={x + w} y1={y - 12} x2={x + w} y2={y + 52} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      {wasted > 0 && (
        <text x={x + w / 2} y={y + 22} fontSize={46} fontWeight={900} fill={RED} textAnchor="middle" dominantBaseline="central" opacity={wasted} fontFamily={NUNITO}>
          wasted!
        </text>
      )}
    </g>
  );
};

const Reach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(130, 750, 300);
  const sp = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const bx = 1170;
  const bw = 640;
  // line 2: the demo stack (one side + the other); line 3: the floor face
  const stack = sp(2, 0.35, 20);
  const face = sp(3, 0.15, 20);
  const demo = (1 - face);
  const ys = [190, 340, 490];
  const fl1 = [{ v: 0.45 * stack * demo + face * 1, color: VIO }, { v: 0.32 * stack * demo, color: AMB }];
  const fl2 = [{ v: 0.38 * stack * demo, color: VIO }, { v: 0.42 * stack * demo + face * 1, color: AMB }];
  const fl3 = [{ v: 0.3 * stack * demo, color: VIO }, { v: 0.3 * stack * demo, color: AMB }];
  return (
    <>
      <Stage>
        <Cube m={m} tint={face} face={FLOOR} />
        <Arr a={m(O3)} b={m([1, 1, 0])} color={VIO} w={11} p={sp(4, 0.15, 24)} />
        <Lbl p={px(m([0.5, 0.5, 0]), -10, 60)} text="flat" color={VIO} o={sp(4, 0.4)} />
        <g opacity={sp(1, 0.2)}>
          <Track x={bx} y={ys[0]} w={bw} label="left-right" segs={fl1} />
          <Track x={bx} y={ys[1]} w={bw} label="front-back" segs={fl2} />
          <Track x={bx} y={ys[2]} w={bw} label="up-down" segs={fl3} wasted={face} />
        </g>
        <Lbl p={[bx + bw, ys[0] - 40]} text="1" color={C.ink} o={sp(1, 0.4)} />
      </Stage>
      <div style={{ position: 'absolute', left: 760, top: 640, display: 'flex', gap: 22, alignItems: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, at(scene, 2, 0.2)) }}>
        <span style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '8px 28px' }}>one side</span>
        <span style={{ fontSize: 60 }}>+</span>
        <span style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 28px' }}>the other side</span>
      </div>
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M1;
  const P = sqA(0.25);
  const sp = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  const flash = ease(f, at(scene, 7, 0.1), 8) * (1 - ease(f, at(scene, 7, 0.75), 20));
  const flashF = flash > 0 ? 0.25 + 0.3 * flash : 0.0;
  const L = P[0]; // start corner (d,0,0)
  const D1: V3 = [0, 0, 0];
  const Q: V3 = [0, 0.25, 0];
  const bars = ease(f, at(scene, 2, 0.3), 16);
  const full = ease(f, at(scene, 3, 0.45), 24);
  const A2 = 1 - ease(f, at(scene, 4, 0.0), 10); // phase A out at line 4
  const tv = 0.55 + 0.45 * full; // t grows while the bars fill
  const dv = 0.25 * full + 0.2 * (1 - full);
  const hv = 0.6 + 0.4 * full;
  const x0 = 1390;
  const bw2 = 430;
  return (
    <>
      <Stage>
        <Cube m={m} />
        <Sq m={m} pts={P} fill={flashF} w={flash > 0 ? 8 + 5 * flash : 7} color={GREEN} o={flash > 0 ? 1 : 0} />
        {/* flat side from corner 1 to corner 4, with its x and y reach */}
        <Seg a={m(P[0])} b={m(P[3])} color={GREEN} w={14} o={sp(0, 0.1)} />
        <Seg a={m(P[0])} b={m([1, 0, 0])} color={GREEN} w={6} dash="12 9" o={sp(0, 0.35) * 0.9} />
        <Seg a={m([1, 0, 0])} b={m(P[3])} color={GREEN} w={6} dash="12 9" o={sp(0, 0.5) * 0.9} />
        <Lbl p={px(lerp2(m(P[0]), m([1, 0, 0]), 0.5), 0, 50)} text="t" color={GREEN} o={sp(0, 0.4)} />
        <Lbl p={px(lerp2(m([1, 0, 0]), m(P[3]), 0.5), 40, 14)} text="t" color={GREEN} o={sp(0, 0.55)} />
        <Lbl p={px(lerp2(m(P[0]), m(P[3]), 0.5), 0, -40)} text="t√2" color={GREEN} o={sp(0, 0.75)} />
        {/* climbing side */}
        <Seg a={m(P[0])} b={m(P[1])} color={VIO} w={14} o={sp(1, 0.1)} />
        <Arr a={m(L)} b={m(D1)} color={VIO} p={sp(1, 0.15, 12)} w={8} />
        <Arr a={m(D1)} b={m(Q)} color={VIO} p={sp(1, 0.4, 12)} w={8} />
        <Arr a={m(Q)} b={m(P[1])} color={VIO} p={sp(1, 0.6, 12)} w={8} />
        <Lbl p={px(lerp2(m(L), m(D1), 0.5), -30, 50)} text="d left" color={VIO} o={sp(1, 0.2)} />
        <Lbl p={px(lerp2(m(D1), m(Q), 0.5), -78, -26)} text="d back" color={VIO} o={sp(1, 0.45)} />
        <Lbl p={px(lerp2(m(Q), m(P[1]), 0.5), -66, 0)} text="h up" color={VIO} o={sp(1, 0.65)} />
        <CornerNums m={m} pts={P} o={[flash > 0 ? 1 : 0, flash > 0 ? 1 : 0, flash > 0 ? 1 : 0, flash > 0 ? 1 : 0]} />
      </Stage>
      {/* phase A: the three reach limits */}
      <div style={{ opacity: A2 }}>
        <Stage>
          <g opacity={sp(2, 0.1)}>
            <Track x={x0} y={182} w={bw2} label="" segs={[{ v: 0.55 * (1 - bars) + tv * bars * 0.78 * 1.0 * 0 + (tv * 0.75) * bars, color: GREEN, text: 't' }, { v: 0.2 * (1 - bars) * 0 + dv * bars, color: VIO, text: 'd' }]} />
            <Track x={x0} y={282} w={bw2} label="" segs={[{ v: tv * 0.75 * bars, color: GREEN, text: 't' }, { v: dv * bars, color: VIO, text: 'd' }]} />
            <Track x={x0} y={382} w={bw2} label="" segs={[{ v: hv * bars, color: VIO, text: 'h' }]} />
          </g>
        </Stage>
        <Eq x={1000} y={165} start={at(scene, 2, 0.1)} tex={T`t + d \le 1`} size={50} />
        <Eq x={1000} y={265} start={at(scene, 2, 0.35)} tex={T`t + d \le 1`} size={50} />
        <Eq x={1000} y={365} start={at(scene, 2, 0.6)} tex={T`h \le 1`} size={50} />
        <div style={{ position: 'absolute', left: 1000, top: 105, fontSize: 38, fontWeight: 800, color: C.muted, opacity: sp(2, 0.05) }}>left-right · front-back · up-down</div>
      </div>
      <Eq x={1000} y={480} y1={120} moveAt={at(scene, 4, 0)} start={at(scene, 3, 0.6)} tex={T`h = 1,\ d = 1 - t`} />
      <Eq x={1000} y={200} start={at(scene, 4, 0.4)} tex={T`d^2 + d^2 + 1 = 2t^2`} />
      <Eq x={1000} y={280} start={at(scene, 5, 0.3)} tex={T`2 - 4t + \cancel{2t^2} + 1 = \cancel{2t^2}`} size={48} />
      <Eq x={1000} y={355} start={at(scene, 5, 0.7)} tex={T`3 - 4t = 0`} size={48} />
      <Eq x={1000} y={440} start={at(scene, 6, 0.4)} tex={T`t = \dfrac34,\ s = \dfrac34\sqrt2 = \dfrac{3\sqrt2}{4}`} size={48} color={C.green} />
      <Eq x={1000} y={595} start={at(scene, 7, 0.3)} tex={T`d = \dfrac14 = a`} size={52} color={VIO} />
      <Chip x={1000} y={745} start={at(scene, 8, 0.3)} color={C.green} out={at(scene, 9, 0.1)} size={38}>
        computer search: nothing bigger · proved
      </Chip>
      <Chip x={1000} y={745} start={at(scene, 9, 0.35)} color={VIO} size={38}>
        Tilted in a box? Check each reach
      </Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M1;
  const P = sqA(0.25);
  const sp = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  // which choice is on screen
  const inA = (1 - sp(1, 0, 10));
  const inE = sp(1, 0, 10) * (1 - sp(3, 0, 10));
  const inD = sp(3, 0, 10) * (1 - sp(6, 0, 10));
  const inC = sp(6, 0, 10);
  const cc = m(CEN);
  const D1a = m(O3);
  const D1b = m([1, 1, 1]);
  const D2a = m([1, 0, 0]);
  const D2b = m([0, 1, 1]);
  const X0 = 1560;
  const Y0 = 370;
  const ang = 35.26 * (Math.PI / 180);
  const rl = 230;
  const line = (s: number): [Pt, Pt] => [[X0 - Math.cos(ang) * rl, Y0 - s * Math.sin(ang) * rl], [X0 + Math.cos(ang) * rl, Y0 + s * Math.sin(ang) * rl]];
  const [la1, la2] = line(1);
  const [lb1, lb2] = line(-1);
  const arcR = 130;
  const arc = `M ${X0 + arcR * Math.cos(ang)} ${Y0 - arcR * Math.sin(ang)} A ${arcR} ${arcR} 0 0 1 ${X0 + arcR * Math.cos(ang)} ${Y0 + arcR * Math.sin(ang)}`;
  const NL = (v: number) => 1010 + (v - 1) * 2000;
  return (
    <>
      <Stage>
        <Cube m={m} tint={inA * 0.8} dim={1} />
        <Sq m={m} pts={P} fill={0.25} o={inA + (1 - inA) * 0.0} />
        {/* A: face vs tilted */}
        <Lbl p={px(m([0.5, 0, 0.5]), 0, 0)} text="1" color={RED} size={64} o={inA * sp(0, 0.2)} />
        {/* E: face diagonal as the side, space diagonal is the longest line */}
        <Seg a={m([1, 0, 0])} b={m([0, 0, 1])} color={AMB} w={11} o={inE * sp(1, 0.3)} />
        <Lbl p={px(m([0.15, 0, 0.85]), 62, 22)} text="√2" color={AMB} o={inE * sp(1, 0.4)} />
        <Seg a={D1a} b={D1b} color={RED} w={9} dash="16 11" o={inE * sp(2, 0.2)} />
        <Lbl p={px(m([0.75, 0.75, 0.75]), -50, -50)} text="√3" color={RED} o={inE * sp(2, 0.5)} />
        {/* D: the two long diagonals */}
        <Seg a={D1a} b={D1b} color={RED} w={9} o={inD * sp(3, 0.3)} />
        <Seg a={D2a} b={D2b} color={RED} w={9} o={inD * sp(4, 0.15)} />
        <Dot p={cc} color={C.ink} r={12} o={inD * sp(4, 0.15)} />
        {/* the clean crossing diagram */}
        <g opacity={inD * sp(4, 0.2)}>
          <line x1={la1[0]} y1={la1[1]} x2={la2[0]} y2={la2[1]} stroke={RED} strokeWidth={9} strokeLinecap="round" />
          <line x1={lb1[0]} y1={lb1[1]} x2={lb2[0]} y2={lb2[1]} stroke={RED} strokeWidth={9} strokeLinecap="round" />
          <Dot p={[X0, Y0]} color={C.ink} r={12} />
        </g>
        <path d={arc} fill="none" stroke={C.ink} strokeWidth={7} opacity={inD * sp(5, 0.1)} />
        <Lbl p={[X0 + 140, Y0]} text="≈ 70.5°" color={C.ink} size={54} anchor="start" o={inD * sp(5, 0.15)} />
        <Lbl p={[X0 - 40, Y0 + 290]} text="a square needs 90°" color={C.muted} size={46} o={inD * sp(5, 0.5)} />
        <XMark at={[X0 + 220, Y0 + 290]} size={50} opacity={inD * sp(5, 0.7)} />
        {/* C: number line */}
        <g opacity={inC * sp(7, 0.1)}>
          <line x1={NL(1)} y1={740} x2={NL(1.43)} y2={740} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
          {[['A', 1], ['B', 1.0607], ['C', 1.125], ['D', 1.2247], ['E', 1.4142]].map(([l, v]) => (
            <g key={l as string}>
              <line x1={NL(v as number)} y1={720} x2={NL(v as number)} y2={760} stroke={l === 'B' ? C.green : l === 'C' ? RED : C.ink} strokeWidth={8} />
              <text x={NL(v as number)} y={692} fontSize={52} fontWeight={900} fill={l === 'B' ? C.green : l === 'C' ? RED : C.ink} textAnchor="middle" fontFamily={NUNITO}>{l as string}</text>
            </g>
          ))}
        </g>
      </Stage>
      <Chip x={1000} y={140} start={at(scene, 0, 0.05)} color={RED} out={at(scene, 1, 0.0)} size={52}>Choice A</Chip>
      <Eq x={1000} y={265} start={at(scene, 0, 0.5)} tex={T`1 < \dfrac{3\sqrt2}{4} \approx 1.06`} out={at(scene, 1, 0)} />
      <Chip x={1000} y={140} start={at(scene, 1, 0.05)} color={RED} out={at(scene, 3, 0.0)} size={52}>Choice E</Chip>
      <Eq x={1000} y={265} start={at(scene, 1, 0.5)} tex={T`\sqrt2 \cdot \sqrt2 = 2`} out={at(scene, 3, 0)} />
      <Eq x={1000} y={380} start={at(scene, 2, 0.55)} tex={T`2 > \sqrt3 \approx 1.73`} color={RED} out={at(scene, 3, 0)} />
      <Chip x={1000} y={140} start={at(scene, 3, 0.05)} color={RED} out={at(scene, 6, 0.0)} size={52}>Choice D</Chip>
      <Eq x={1000} y={265} start={at(scene, 3, 0.45)} tex={T`\dfrac{\sqrt6}{2}\cdot\sqrt2 = \sqrt3`} out={at(scene, 6, 0)} />
      <Chip x={1000} y={140} start={at(scene, 6, 0.05)} color={RED} size={52}>Choice C</Chip>
      <Eq x={1000} y={265} start={at(scene, 6, 0.35)} tex={T`\left(\dfrac{3\sqrt2}{4}\right)^2 = \dfrac98`} />
      <Chip x={1420} y={300} start={at(scene, 6, 0.6)} color={RED} size={44}>forgot the √</Chip>
      <Eq x={1000} y={470} start={at(scene, 7, 0.1)} tex={T`\dfrac98 = 1.125 > 1.06`} color={RED} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Cube m={M1} o={ease(f, 0, 12)} />
        <EdgeLabels m={M1} text="4" o={ease(f, 10, 12)} />
      </Stage>
      <Text x={1250} y={250} w={1000} size={64} weight={900} align="center" style={fadeUp(f, 6)}>
        Edge <span style={{ color: VIO }}>4</span>
      </Text>
      <Text x={1250} y={380} w={1000} size={52} weight={800} align="center" style={fadeUp(f, at(scene, 0, 0.45))}>
        Side of the largest square?
      </Text>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = sqA(0.25);
  return (
    <>
      <Stage>
        <Cube m={M1} />
        <EdgeLabels m={M1} text="4" />
        <Seg a={M1(O3)} b={M1(P[0])} color={AMB} w={16} />
        <Seg a={M1([0, 0, 1])} b={M1(P[1])} color={AMB} w={16} />
        <Lbl p={px(lerp2(M1(O3), M1(P[0]), 0.5), 0, -42)} text="a" color={AMB} size={56} />
        <Lbl p={px(lerp2(M1([0, 0, 1]), M1(P[1]), 0.5), 24, 44)} text="a" color={AMB} size={56} />
      </Stage>
      <Text x={1390} y={110} w={900} size={52} weight={800} align="center" style={fadeUp(f, 6)}>
        Edge 4: side of the largest square?
      </Text>
      <Countdown scene={scene} seconds={5} x={1390} y={620} tick={TICK} />
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M1;
  const P = sqA(0.25);
  const sp = (i: number, t: number, d = 12) => ease(f, at(scene, i, t), d);
  return (
    <>
      <Stage>
        <Cube m={m} />
        <EdgeLabels m={m} text="4" o={0.7} />
        <Sq m={m} pts={P} fill={0.25} />
        <Seg a={m(O3)} b={m(P[0])} color={AMB} w={16} />
        <Seg a={m([0, 0, 1])} b={m(P[1])} color={AMB} w={16} />
        <Lbl p={px(lerp2(m(O3), m(P[0]), 0.5), 0, -42)} text="a" color={AMB} size={56} />
              </Stage>
      <Eq y={130} start={at(scene, 0, 0.1)} tex={cl(VIO, T`P_1P_2^2 = a^2 + a^2 + 16`)} size={50} />
      <Eq y={230} start={at(scene, 0, 0.55)} tex={cl(AMB, T`P_2P_3^2 = 2(4-a)^2`)} size={50} />
      <Eq y={340} start={at(scene, 1, 0.1)} tex={T`2a^2 + 16 = 32 - 16a + 2a^2`} size={50} />
      <Eq y={440} start={at(scene, 1, 0.5)} tex={T`16 = 32 - 16a \Rightarrow a = 1`} size={50} />
      <Eq y={560} start={at(scene, 2, 0.25)} tex={T`s^2 = 1 + 1 + 16 = 18,\ s = 3\sqrt2`} size={50} color={C.green} />
      <Boxed x={975} y={545} w={880} h={95} start={at(scene, 2, 0.8)} />
      <Sequence from={at(scene, 2, 1)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Eq y={680} start={at(scene, 3, 0.35)} tex={T`\dfrac34 \cdot 4 \cdot \sqrt2 = 3\sqrt2`} size={50} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Cube m={M1} />
        <Sq m={M1} pts={sqA(0.25)} fill={0.25} />
      </Stage>
      <div style={{ position: 'absolute', left: 860, top: 250, width: 960, background: C.card, borderRadius: 32, padding: '36px 50px', fontSize: 58, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.1)) }}>
        Tilted shape in a box: check its <span style={{ color: VIO }}>reach in every direction</span>, and <span style={{ color: GREEN }}>balance all three</span>.
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="Keep exploring!" />
      <Confetti x={960} y={380} start={at(scene, 1, 0.3)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-sides': Sides,
  'sol1-answer': Answer1,
  'sol2-reach': Reach,
  'sol2-solve': Solve,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the cube with its red face and the tilted square. No answer.
export const Thumb: React.FC = () => {
  const m = mk(40, 590, 400);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span style={{ color: C.red }}>1?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Cube m={m} tint={1} />
        <Sq m={m} pts={sqA(0.25)} fill={0.3} w={12} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
