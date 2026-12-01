import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-sliced-corner-64-cubes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GR = C.primary;
const PU = C.violet;
const RD = C.red;
const DK = '#333333';
const GY = '#9aa1b2';
const AMB = C.amber;

// ---------- 3D projection (oblique, NOT isometric): P(x,y,z) = (500+78x-62y, 840-32x-38y-98z) ----------

const mkP = (s = 1, dx = 0, dy = 0) => (x: number, y: number, z: number): Pt => [500 + dx + s * (78 * x - 62 * y), 800 + dy + s * (-32 * x - 38 * y - 98 * z)];

const pts = (a: Pt[]) => a.map((p) => p.join(',')).join(' ');
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- small drawing helpers (pixels, inside <Stage>) ----------

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; draw?: number }> = ({ a, b, color, w = 8, o = 1, dash, draw = 1 }) => {
  if (o <= 0 || draw <= 0) return null;
  const e = lerp(a, b, draw);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Poly: React.FC<{ p: Pt[]; fill?: string; fo?: number; stroke?: string; w?: number; o?: number; dash?: string }> = ({ p, fill = 'none', fo = 1, stroke, w = 4, o = 1, dash }) =>
  o <= 0 ? null : <polygon points={pts(p)} fill={fill} fillOpacity={fo} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = DK, size = 52, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 13, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke="#fff" strokeWidth={3} />);

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number }> = ({ a, b, color, o = 1, w = 6 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = (s: number) => [b[0] - 22 * Math.cos(ang + s), b[1] - 22 * Math.sin(ang + s)].join(' ');
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${head(0.5)} L ${b[0]} ${b[1]} L ${head(-0.5)}`} />
    </g>
  );
};

const pulse = (f: number, a: number, b: number) => (f >= a && f <= b ? 0.5 + 0.5 * Math.sin(((f - a) / 7) * Math.PI) : 0);

// ---------- HTML helpers ----------

const TexAt: React.FC<{ p: Pt; tex: string; start: number; size?: number; out?: number; anchor?: 'c' | 'l' | 'r'; color?: string }> = ({ p, tex, start, size = 52, out, anchor = 'c', color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const tx = anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(${tx}, -50%)`, opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 990, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; tex: string }> = ({ x, y, start, out, size = 56, tex }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `6px solid ${C.green}`, borderRadius: 20, padding: '8px 26px', opacity: o, whiteSpace: 'nowrap', background: C.card }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; out?: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, size = 44, color = C.muted, w = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} align={align} style={{ ...s, opacity: o }}>
      {children}
    </Text>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color, size = 44, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the big cube (Figure 1) ----------

const FACE_R = '#e8ebf3';
const FACE_L = '#dadee9';
const FACE_T = '#f2f3f8';

const Fig: React.FC<{ n?: number; dx?: number; dy?: number; cut?: number; cutDots?: number; pulseCorners?: number; grid?: boolean; aLabel?: boolean; children?: React.ReactNode }> = ({
  n = 4, dx = 0, dy = 0, cut = 1, cutDots = 1, pulseCorners = 0, grid = true, aLabel = true, children,
}) => {
  const P = mkP(4 / n, dx, dy);
  const A = P(0, 0, 0);
  const X = P(n, 0, 0);
  const Y = P(0, n, 0);
  const Z = P(0, 0, n);
  const range = Array.from({ length: n + 1 }, (_, i) => i);
  const gl = (a: Pt, b: Pt, i: number) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={DK} strokeOpacity={0.3} strokeWidth={2.5} />;
  return (
    <g>
      <Poly p={[A, X, P(n, 0, n), Z]} fill={FACE_R} />
      <Poly p={[A, Y, P(0, n, n), Z]} fill={FACE_L} />
      <Poly p={[Z, P(n, 0, n), P(n, n, n), P(0, n, n)]} fill={FACE_T} />
      {grid && range.map((i) => gl(P(i, 0, 0), P(i, 0, n), i))}
      {grid && range.map((i) => gl(P(0, 0, i), P(n, 0, i), 100 + i))}
      {grid && range.map((i) => gl(P(0, i, 0), P(0, i, n), 200 + i))}
      {grid && range.map((i) => gl(P(0, 0, i), P(0, n, i), 300 + i))}
      {grid && range.map((i) => gl(P(i, 0, n), P(i, n, n), 400 + i))}
      {grid && range.map((i) => gl(P(0, i, n), P(n, i, n), 500 + i))}
      <Poly p={[A, X, P(n, 0, n), P(n, n, n), P(0, n, n), Y]} stroke={DK} w={5} />
      <line x1={A[0]} y1={A[1]} x2={Z[0]} y2={Z[1]} stroke={DK} strokeWidth={5} strokeLinecap="round" />
      <line x1={Z[0]} y1={Z[1]} x2={P(n, 0, n)[0]} y2={P(n, 0, n)[1]} stroke={DK} strokeWidth={5} />
      <line x1={Z[0]} y1={Z[1]} x2={P(0, n, n)[0]} y2={P(0, n, n)[1]} stroke={DK} strokeWidth={5} />
      <line x1={Z[0]} y1={Z[1]} x2={P(n, n, n)[0]} y2={P(n, n, n)[1]} stroke={DK} strokeWidth={0} />
      {cut > 0 && (
        <g opacity={cut}>
          <Poly p={[X, Y, Z]} fill={GR} fo={0.3} />
          <Seg a={X} b={Z} color={GR} w={9} />
          <Seg a={Y} b={Z} color={GR} w={9} />
          <Seg a={X} b={Y} color={GR} w={8} dash="4 16" />
        </g>
      )}
      {children}
      {[X, Y, Z].map((p, i) => (
        <Dot key={i} p={p} color={GR} r={13 + 9 * pulseCorners} o={cutDots} />
      ))}
      <Dot p={A} color={PU} r={14 + 9 * pulseCorners} />
      {aLabel && <Lbl p={[448 + dx, 806 + dy]} text="A" color={PU} size={52} />}
    </g>
  );
};

const EdgeTags: React.FC<{ dx?: number; o?: [number, number, number]; txt?: string; size?: number }> = ({ dx = 0, o = [1, 1, 1], txt = '4', size = 52 }) => (
  <g>
    <Lbl p={[680 + dx, 765]} text={txt} color={PU} size={size} o={o[0]} />
    <Lbl p={[355 + dx, 755]} text={txt} color={PU} size={size} o={o[1]} />
    <Lbl p={[455 + dx, 600]} text={txt} color={PU} size={size} o={o[2]} />
  </g>
);

/** Tint of horizontal layer k (0 = bottom) on the two front faces. */
const LayerTint: React.FC<{ k: number; color?: string; o?: number; fo?: number }> = ({ k, color = PU, o = 1, fo = 0.22 }) => {
  const P = mkP();
  return (
    <g opacity={o}>
      <Poly p={[P(0, 0, k), P(4, 0, k), P(4, 0, k + 1), P(0, 0, k + 1)]} fill={color} fo={fo} />
      <Poly p={[P(0, 0, k), P(0, 4, k), P(0, 4, k + 1), P(0, 0, k + 1)]} fill={color} fo={fo} />
    </g>
  );
};

const LayerLines: React.FC<{ o: [number, number, number]; color?: string }> = ({ o, color = PU }) => {
  const P = mkP();
  return (
    <g>
      {[1, 2, 3].map((z, i) => (
        <g key={z}>
          <Seg a={P(0, 0, z)} b={P(4, 0, z)} color={color} w={7} draw={o[i]} />
          <Seg a={P(0, 0, z)} b={P(0, 4, z)} color={color} w={7} draw={o[i]} />
        </g>
      ))}
    </g>
  );
};

// ---------- one unit cube, drawn big (hidden edges dashed) ----------

type V3 = [number, number, number];
const CORNERS: V3[] = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]]; // N, Nx, Ny, Nz, Nxy, Nxz, Nyz, F

const mkV = (o: Pt, k: number) => (v: V3): Pt => [o[0] + k * (78 * v[0] - 62 * v[1]), o[1] + k * (-32 * v[0] - 38 * v[1] - 98 * v[2])];

const MiniCube: React.FC<{ o: Pt; k: number; hidden?: boolean; tri?: number; fo?: number }> = ({ o, k, hidden = false, tri = 0, fo = 1 }) => {
  const V = mkV(o, k);
  const [N, Nx, Ny, Nz, Nxy, Nxz, Nyz, F] = CORNERS.map(V);
  return (
    <g opacity={fo}>
      <Poly p={[N, Nx, Nxz, Nz]} fill={FACE_R} />
      <Poly p={[N, Ny, Nyz, Nz]} fill={FACE_L} />
      <Poly p={[Nz, Nxz, F, Nyz]} fill={FACE_T} />
      {hidden && (
        <g stroke={DK} strokeOpacity={0.55} strokeWidth={3.5} strokeDasharray="10 9">
          <line x1={Nxy[0]} y1={Nxy[1]} x2={Nx[0]} y2={Nx[1]} />
          <line x1={Nxy[0]} y1={Nxy[1]} x2={Ny[0]} y2={Ny[1]} />
          <line x1={Nxy[0]} y1={Nxy[1]} x2={F[0]} y2={F[1]} />
        </g>
      )}
      <Poly p={[N, Nx, Nxz, F, Nyz, Ny]} stroke={DK} w={5} />
      <g stroke={DK} strokeWidth={4}>
        <line x1={N[0]} y1={N[1]} x2={Nz[0]} y2={Nz[1]} />
        <line x1={Nz[0]} y1={Nz[1]} x2={Nxz[0]} y2={Nxz[1]} />
        <line x1={Nz[0]} y1={Nz[1]} x2={Nyz[0]} y2={Nyz[1]} />
      </g>
      {tri > 0 && <Poly p={[Nxy, Nxz, Nyz]} fill={GR} fo={0.55 * tri} stroke={GR} w={6} o={tri} />}
    </g>
  );
};

/** Corner score bubbles for a unit cube whose lowest score is L (cut level 4). */
const Bubbles: React.FC<{ o: Pt; k: number; L: number; start: number; stagger?: number }> = ({ o, k, L, start, stagger = 3 }) => {
  const f = useCurrentFrame();
  const V = mkV(o, k);
  return (
    <g>
      {CORNERS.map((c, i) => {
        const sc = L + c[0] + c[1] + c[2];
        const col = sc < 4 ? GR : sc === 4 ? PU : DK;
        const p = V(c);
        const a = ease(f, start + i * stagger, 8);
        if (a <= 0) return null;
        return (
          <g key={i} opacity={a}>
            <circle cx={p[0]} cy={p[1]} r={34} fill="#fff" stroke={col} strokeWidth={6} />
            <text x={p[0]} y={p[1] + 1} fill={col} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">
              {sc}
            </text>
          </g>
        );
      })}
    </g>
  );
};

// ---------- top views ----------

const Top: React.FC<{ ox: number; oy: number; u: number; N?: number; k?: number; a?: number; b?: number; shade?: number; shadeB?: number; strip?: number; grey?: number; sa?: number; sb?: number; sw?: number; children?: React.ReactNode }> = ({
  ox, oy, u, N = 4, k = 0, a, b, shade = 1, shadeB, strip = 1, grey = 0, sa, sb, sw = 5, children,
}) => {
  const sA = sa ?? N - 2 - k;
  const sB = sb ?? N - 1 - k;
  const lo = a ?? N - 1 - k;
  const hi = b ?? N - k;
  const sq: React.ReactNode[] = [];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const s = i + j;
      let fill = '#fff';
      let fo = 1;
      if (s === sA) { fill = GR; fo = 0.32 * shade; }
      else if (s === sB) { fill = GR; fo = 0.62 * (shadeB ?? shade); }
      else if (grey > 0 && (s === sA - 1 || s === sB + 1)) { fill = GY; fo = 0.28 * grey; }
      sq.push(<rect key={`${i}-${j}`} x={ox + u * i} y={oy - u * (j + 1)} width={u} height={u} fill="#fff" stroke="none" />);
      if (fill !== '#fff') sq.push(<rect key={`s${i}-${j}`} x={ox + u * i} y={oy - u * (j + 1)} width={u} height={u} fill={fill} fillOpacity={fo} />);
    }
  const g: React.ReactNode[] = [];
  for (let i = 0; i <= N; i++) {
    g.push(<line key={`v${i}`} x1={ox + u * i} y1={oy} x2={ox + u * i} y2={oy - u * N} stroke={DK} strokeOpacity={0.35} strokeWidth={sw > 3 ? 2.5 : 2} />);
    g.push(<line key={`h${i}`} x1={ox} y1={oy - u * i} x2={ox + u * N} y2={oy - u * i} stroke={DK} strokeOpacity={0.35} strokeWidth={sw > 3 ? 2.5 : 2} />);
  }
  const hi2 = Math.min(hi, N);
  const lo2 = Math.min(lo, N);
  return (
    <g>
      {sq}
      {g}
      <rect x={ox} y={oy - u * N} width={u * N} height={u * N} fill="none" stroke={DK} strokeWidth={sw} />
      {strip > 0 && lo >= 0 && <Poly p={[[ox + u * lo2, oy], [ox + u * hi2, oy], [ox, oy - u * hi2], [ox, oy - u * lo2]]} fill={GR} fo={0.3} o={strip} />}
      {children}
    </g>
  );
};

// ---------- question card + choices ----------

const QCard: React.FC<{ scene?: Scene; start?: number; out?: number; size?: number; marks?: boolean; y?: number; five?: boolean }> = ({ scene, start = 0, out, size = 42, marks, y = 150, five }) => {
  const f = useCurrentFrame();
  const m1 = scene && marks ? at(scene, 2, 0.45) : 99999;
  const m2 = scene && marks ? at(scene, 3, 0.45) : 99999;
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: y, width: 920, background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o, transform: s.transform }}>
      {five ? (
        <>A <b>5 by 5 by 5</b> cube is built from <b>125</b> unit cubes. <Mark on={99999}>A flat cut passes through the three corners next to A.</Mark> How many unit cubes are cut into two pieces?</>
      ) : (
        <>
          A 4 by 4 by 4 cube is built from 64 unit cubes.{' '}
          <Mark on={m1}>A flat cut passes through the three corners of the big cube that share an edge with corner A.</Mark>{' '}
          <Mark on={m2}>How many unit cubes are cut into two pieces?</Mark>
        </>
      )}
    </div>
  );
};

const CHOICES = ['10', '16', '19', '22', '31'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hit?: number; out?: number }> = ({ x, y, start, hit = 99999, out }) => {
  const f = useCurrentFrame();
  const h = ease(f, hit, 8);
  const ov = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: ov }}>
      {CHOICES.map((c, i) => {
        const on = i === 1 && h > 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro .. try1 ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, at(scene, 0, 0.3), 10);
  const strike = ease(f, at(scene, 0, 0.62), 10);
  return (
    <>
      <Stage>
        <Fig />
        {strike > 0 && <Seg a={[1180, 470]} b={[1180 + 240 * strike, 470 - 100 * strike]} color={RD} w={14} />}
      </Stage>
      <div style={{ position: 'absolute', left: 1180, top: 330, width: 240, textAlign: 'center', fontSize: 190, fontWeight: 900, color: RD, opacity: a, transform: `scale(${0.7 + 0.3 * a})` }}>31</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pl = pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.95));
  return (
    <>
      <Stage>
        <Fig cutDots={ease(f, at(scene, 2, 0.05), 10)} pulseCorners={pl}>
          <Dot p={[500, 800]} color={PU} r={14 + 9 * pl} />
        </Fig>
      </Stage>
      <QCard scene={scene} start={at(scene, 1, 0.05)} marks />
      <ChoiceRow x={960} y={500} start={(i) => (i < 3 ? at(scene, 4, 0.05 + i * 0.3) : at(scene, 5, 0.05 + (i - 3) * 0.4))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mkP();
  const A = P(0, 0, 0);
  const X = P(4, 0, 0);
  const Y = P(0, 4, 0);
  const Z = P(0, 0, 4);
  const e1 = ease(f, at(scene, 0, 0.1), 14);
  const e2 = ease(f, at(scene, 1, 0.1), 14);
  const n1 = at(scene, 2, 0.02);
  return (
    <>
      <Stage>
        <Fig cutDots={1}>
          <Seg a={A} b={X} color={PU} w={11} draw={e1} />
          <Seg a={A} b={Y} color={PU} w={11} draw={e1} />
          <Seg a={A} b={Z} color={PU} w={11} draw={e1} />
          <Poly p={[A, X, Z]} fill={GR} fo={0.3 * e2} />
          <Poly p={[A, Y, Z]} fill={GR} fo={0.3 * e2} />
          <Seg a={X} b={Z} color={GR} w={9} />
          <Seg a={Y} b={Z} color={GR} w={9} />
        </Fig>
        <EdgeTags o={[e1, e1, e1]} />
        <g opacity={ease(f, n1, 12)}>
          <MiniCube o={[1130, 740]} k={1.8} hidden tri={1} />
          <MiniCube o={[1560, 740]} k={1.8} hidden />
          <Dot p={mkV([1560, 740], 1.8)([1, 1, 1])} color={GY} r={15} />
        </g>
      </Stage>
      <QCard start={0} out={n1 - 6} size={36} y={150} />
      <Note x={1160} y={350} start={n1 + 6} size={52} w={400} color={GR} align="center">Cut in two</Note>
      <Note x={1590} y={350} start={n1 + 14} size={52} w={400} color={GY} align="center">Only touched</Note>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig cutDots={1}>
        <EdgeTags />
      </Fig>
    </Stage>
    <QCard start={0} size={38} y={110} />
    <Countdown scene={scene} seconds={5} x={1420} y={655} tick={TICK} />
  </>
);

// ---------- Solution 1 ----------

const FloorStack: React.FC<{ o: number; hi: number }> = ({ o, hi }) => (
  <div style={{ position: 'absolute', left: 1100, top: 190, opacity: o }}>
    {[4, 3, 2, 1].map((n) => (
      <div key={n} style={{ width: 460, height: 92, marginBottom: 14, borderRadius: 16, background: n === 1 ? `rgba(123,97,255,${0.18 + 0.5 * hi})` : C.card, border: `4px solid ${n === 1 && hi > 0 ? PU : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: n === 1 && hi > 0.5 ? '#fff' : C.ink }}>
        {n === 1 ? 'layer 1 (bottom)' : n === 4 ? 'layer 4 (top)' : `layer ${n}`}
      </div>
    ))}
  </div>
);

const Sol1Bottom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = mkP();
  const A = P(0, 0, 0);
  const X = P(4, 0, 0);
  const Y = P(0, 4, 0);
  const Z = P(0, 0, 4);
  const l1 = at(scene, 0, 0.35);
  const lay: [number, number, number] = [ease(f, l1, 18), ease(f, l1 + 10, 18), ease(f, l1 + 20, 18)];
  const d2 = ease(f, at(scene, 1, 0.1), 14);
  const d3 = ease(f, at(scene, 2, 0.1), 14);
  const stairStart = at(scene, 3, 0.1);
  const stairP = ease(f, stairStart, 70);
  const stair: Pt[] = [];
  for (let i = 0; i < 4; i++) {
    stair.push(P(4 - i, 0, i), P(4 - i, 0, i + 1));
  }
  stair.push(P(0, 0, 4));
  const segs = stair.length - 1;
  const l5 = ease(f, at(scene, 4, 0.1), 16);
  const l6 = at(scene, 5, 0);
  const topO = ease(f, l6, 14);
  const TX = 1120;
  const TY = 700;
  const U = 110;
  const l7 = at(scene, 6, 0.1);
  const l8 = at(scene, 7, 0.12);
  const l9 = at(scene, 8, 0.1);
  const g8 = ease(f, l8, 12);
  const pl8 = pulse(f, l8 + 14, at(scene, 7, 0.95));
  const tp = (x: number, y: number): Pt => [TX + U * x, TY - U * y];
  return (
    <>
      <Stage>
        <Fig>
          <LayerTint k={0} o={ease(f, at(scene, 0, 0.5), 14)} />
          <LayerLines o={lay} />
          <Seg a={X} b={Y} color={GR} w={13} o={d2} dash="3 18" />
          <Seg a={X} b={Z} color={GR} w={15} o={d3} />
          {stair.slice(0, -1).map((p, i) => {
            const t = Math.max(0, Math.min(1, stairP * segs - i));
            return <Seg key={i} a={p} b={stair[i + 1]} color={AMB} w={8} draw={t} />;
          })}
          <Seg a={P(3, 0, 1)} b={P(0, 3, 1)} color={GR} w={9} dash="14 12" o={l5} draw={l5} />
        </Fig>
        <EdgeTags o={[1 - d3, 1, 1 - d3]} />
        <Lbl p={[700, 775]} text="4 along" color={PU} size={50} o={d3} />
        <Lbl p={[515, 548]} text="4 up" color={PU} size={50} o={d3} anchor="start" />
        <Lbl p={[560, 716]} text="on the floor" color={GR} size={48} o={d2 * (1 - ease(f, at(scene, 2, 0), 10))} />
        <Lbl p={[890, 628]} text="1 up" color={AMB} size={48} o={ease(f, stairStart + 8, 10)} />
        <Lbl p={[880, 556]} text="1 in" color={AMB} size={48} o={ease(f, stairStart + 24, 10)} />
        <Lbl p={[530, 634]} text="3 from A" color={GR} size={46} o={l5} />
        {topO > 0 && (
          <g opacity={topO}>
            <Top ox={TX} oy={TY} u={U} N={4} k={0} shade={ease(f, l7, 14)} shadeB={ease(f, l7 + 18, 14)} strip={ease(f, l6 + 14, 16)} grey={g8}>
              {/* outlines + corner pulses for the beside-the-strip squares */}
              {[[1, 0], [0, 1], [3, 1], [2, 2], [1, 3]].map(([i, j]) => (
                <rect key={`${i}${j}`} x={TX + U * i + 4} y={TY - U * (j + 1) + 4} width={U - 8} height={U - 8} fill="none" stroke={GY} strokeWidth={6} opacity={g8} />
              ))}
              {[[2, 1], [1, 2], [3, 1], [2, 2], [1, 3]].map(([x, y]) => (
                <circle key={`${x}${y}`} cx={tp(x, y)[0]} cy={tp(x, y)[1]} r={12 + 12 * pl8} fill={PU} opacity={g8} stroke="#fff" strokeWidth={3} />
              ))}
              <Seg a={tp(4, 0)} b={tp(0, 4)} color={GR} w={9} draw={ease(f, l6 + 6, 16)} />
              <Seg a={tp(3, 0)} b={tp(0, 3)} color={GR} w={9} dash="14 12" draw={ease(f, l6 + 18, 16)} />
            </Top>
            <Lbl p={[1085, 738]} text="A" color={PU} size={52} />
            <Dot p={tp(0, 0)} color={PU} r={12} />
            <g opacity={1 - g8}>
              <Lbl p={[1620, 748]} text="floor" color={GR} size={48} o={ease(f, l6 + 16, 10)} />
              <Lbl p={[1455, 748]} text="1 up" color={GR} size={48} o={ease(f, l6 + 28, 10)} />
            </g>
            <Lbl p={[1070, 425]} text="3" color={GR} size={60} o={ease(f, l7 + 6, 10)} />
            <Lbl p={[1070, 315]} text="4" color={'#0a8f60'} size={60} o={ease(f, l7 + 24, 10)} />
          </g>
        )}
      </Stage>
      <FloorStack o={1 - topO} hi={ease(f, at(scene, 0, 0.5), 12)} />
      <Note x={1610} y={330} start={l8 + 8} size={42} w={270} color={C.muted}>touch at a corner = whole</Note>
      <Eq x={1120} y={765} start={l9} size={58} tex={T`3 + 4 = 7`} />
      <Badge x={1430} y={770} start={l9 + 10} color={PU} size={42}>bottom layer: 7</Badge>
    </>
  );
};

const Sol1Stack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = [990, 1220, 1450, 1680];
  const counts = [7, 5, 3, 1];
  const BY = 560;
  const U = 45;
  const st = [0, at(scene, 0, 0.3), at(scene, 2, 0.05), at(scene, 3, 0.05)];
  const shadeAt = [0, at(scene, 1, 0.1), at(scene, 2, 0.1), at(scene, 3, 0.1)];
  const cntAt = [0, at(scene, 1, 0.55), at(scene, 2, 0.55), at(scene, 3, 0.55)];
  const slide = ease(f, at(scene, 0, 0.45), 30);
  const P = mkP();
  const tintK = f < at(scene, 1, 0) ? 0 : f < at(scene, 2, 0) ? 1 : f < at(scene, 3, 0) ? 2 : 3;
  const topCube = ease(f, at(scene, 3, 0.15), 14);
  const l5 = at(scene, 4, 0);
  const l5e = at(scene, 4, 1) - 4;
  return (
    <>
      <Stage>
        <Fig>
          <LayerLines o={[1, 1, 1]} color="#b9aef7" />
          <LayerTint k={tintK} fo={0.3} />
          <Poly p={[P(0, 0, 3), P(1, 0, 3), P(1, 0, 4), P(0, 0, 4)]} fill={AMB} fo={0.75 * topCube} />
          <Poly p={[P(0, 0, 3), P(0, 1, 3), P(0, 1, 4), P(0, 0, 4)]} fill={AMB} fo={0.75 * topCube} />
          <Poly p={[P(0, 0, 4), P(1, 0, 4), P(1, 1, 4), P(0, 1, 4)]} fill={AMB} fo={0.75 * topCube} />
        </Fig>
        {xs.map((x, k) => {
          const vis = k === 0 ? 1 : ease(f, st[k], 12);
          if (vis <= 0) return null;
          const a = k === 1 ? 3 - slide : undefined;
          const shaded = k === 0 ? 1 : ease(f, shadeAt[k], 14);
          return (
            <g key={k} opacity={vis}>
              <Top ox={x} oy={BY} u={U} N={4} k={k} a={a === undefined ? undefined : a} b={a === undefined ? undefined : a + 1} shade={shaded} strip={k === 1 ? 1 - ease(f, shadeAt[1], 10) * 0.5 : 1 - 0.55 * shaded} sw={4} />
              <Lbl p={[x + 90, 345]} text={`layer ${k + 1}`} color={PU} size={48} />
            </g>
          );
        })}
        <Arrow a={[1170, 470]} b={[1216, 470]} color={AMB} o={ease(f, at(scene, 0, 0.35), 10) * (1 - ease(f, at(scene, 1, 0.6), 10))} />
      </Stage>
      <Note x={990} y={215} start={at(scene, 0, 0.1)} size={42} w={890} color={C.ink}>Each layer up, the strip moves 1 closer to A.</Note>
      {counts.map((c, k) => (
        <TexAt key={k} p={[xs[k] + 90, 625]} tex={String(c)} start={k === 0 ? 0 : cntAt[k]} size={64} color={C.ink} />
      ))}
      <Boxed x={1000} y={680} start={at(scene, 4, 0.6)} tex={T`7 + 5 + 3 + 1 = 16`} size={58} />
      <ChoiceRow x={990} y={110} start={() => l5} hit={l5e} />
      <Chime at={l5e} />
      <Eq x={1000} y={812} start={at(scene, 5, 0.25)} size={52} color={PU} tex={T`1 + 3 + 5 + 7 = 4^2`} />
    </>
  );
};

// ---------- Solution 2 ----------

const BIGN: Pt = [1400, 740];
const BIGK = 2.2;

const Sol2Score: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const DX = 200;
  const P = mkP(1, DX, 0);
  const A = P(0, 0, 0);
  const a2 = ease(f, at(scene, 1, 0.2), 14);
  const sample = a2 * (1 - ease(f, at(scene, 2, 0.3), 10));
  const t3 = ease(f, at(scene, 2, 0.3), 12) * (1 - ease(f, at(scene, 4, 0), 10));
  const glow = ease(f, at(scene, 3, 0.05), 12);
  const l5 = ease(f, at(scene, 4, 0.1), 14);
  const l6 = ease(f, at(scene, 5, 0.05), 14);
  const V = mkV(BIGN, BIGK);
  const [N, Nx, Ny, Nz, Nxy, Nxz, Nyz, F] = CORNERS.map(V);
  const X = P(4, 0, 0);
  const Y = P(0, 4, 0);
  const Z = P(0, 0, 4);
  const ar = a2 * (1 - l5);
  return (
    <>
      <Stage>
        <Fig dx={DX} cut={1}>
          <Poly p={[A, X, Z]} fill={GR} fo={0.3 * l5} />
          <Poly p={[A, Y, Z]} fill={GR} fo={0.3 * l5} />
          <Poly p={[X, P(4, 0, 4), P(4, 4, 4), P(0, 4, 4), Y, Z]} fill={GY} fo={0.3 * l5} />
          <Poly p={[X, Y, Z]} fill={GR} fo={0.35 * glow} stroke={GR} w={10 * glow} o={glow} />
          <Arrow a={A} b={P(2.2, 0, 0)} color={PU} o={ar} w={8} />
          <Arrow a={A} b={P(0, 2.2, 0)} color={PU} o={ar} w={8} />
          <Arrow a={A} b={P(0, 0, 2.2)} color={PU} o={ar} w={8} />
          <Dot p={P(2, 0, 1)} color={AMB} r={15} o={a2 * (1 - ease(f, at(scene, 2, 0.4), 10))} />
        </Fig>
        <Lbl p={[A[0] + 195, A[1] - 12]} text="x" color={PU} size={52} o={ar} />
        <Lbl p={[A[0] - 140, A[1] - 90]} text="y" color={PU} size={52} o={ar} />
        <Lbl p={[A[0] + 36, P(0, 0, 2.2)[1] - 10]} text="z" color={PU} size={52} o={ar} />
        <Seg a={P(2, 0, 1)} b={[1050, 600]} color={GY} w={4} o={sample} />
        <Seg a={Z} b={[1050, 408]} color={GY} w={4} o={t3} />
        {l6 > 0 && (
          <g opacity={l6}>
            <MiniCube o={BIGN} k={BIGK} hidden />
            <Arrow a={N} b={Nx} color={AMB} w={7} o={ease(f, at(scene, 5, 0.45), 8)} />
            <Arrow a={Nx} b={Nxy} color={AMB} w={7} o={ease(f, at(scene, 5, 0.55), 8)} />
            <Arrow a={Nxy} b={F} color={AMB} w={7} o={ease(f, at(scene, 5, 0.65), 8)} />
            <Dot p={N} color={PU} r={14} />
            <Dot p={F} color={DK} r={14} o={ease(f, at(scene, 5, 0.45), 8)} />
            <Lbl p={[N[0] - 100, N[1] + 28]} text="lowest" color={PU} size={50} />
            <Lbl p={[Nx[0] + 62, (N[1] + Nx[1]) / 2 + 20]} text="+1" color={AMB} size={50} o={ease(f, at(scene, 5, 0.45), 8)} />
            <Lbl p={[Nxy[0] + 70, Nxy[1] - 50]} text="+1" color={AMB} size={50} o={ease(f, at(scene, 5, 0.55), 8)} />
            <Lbl p={[F[0] + 56, F[1] - 24]} text="+1" color={AMB} size={50} o={ease(f, at(scene, 5, 0.65), 8)} />
          </g>
        )}
      </Stage>
      <Note x={1060} y={160} start={at(scene, 1, 0.55)} out={at(scene, 5, 0.05)} size={50} w={820} color={PU}>score = steps from A, added</Note>
      <TexAt p={[1060, 600]} tex={T`2 + 0 + 1 = 3`} start={at(scene, 1, 0.6)} out={at(scene, 2, 0.3)} size={50} anchor="l" />
      <TexAt p={[X[0] + 28, X[1]]} tex={T`4 + 0 + 0 = 4`} start={at(scene, 2, 0.3)} out={at(scene, 4, 0)} size={48} anchor="l" />
      <TexAt p={[Y[0] - 28, Y[1]]} tex={T`0 + 4 + 0 = 4`} start={at(scene, 2, 0.5)} out={at(scene, 4, 0)} size={48} anchor="r" />
      <TexAt p={[1060, 408]} tex={T`0 + 0 + 4 = 4`} start={at(scene, 2, 0.7)} out={at(scene, 4, 0)} size={48} anchor="l" />
      <Eq x={1060} y={235} start={at(scene, 3, 0.3)} out={at(scene, 5, 0.05)} size={64} tex={T`x + y + z = 4`} />
      <Note x={1060} y={315} start={at(scene, 3, 0.45)} out={at(scene, 5, 0.05)} size={48} w={400} color={GR}>score 4</Note>
      <TexAt p={[A[0] + 96, A[1] - 190]} tex={T`< 4`} start={at(scene, 4, 0.1)} out={at(scene, 5, 0.05)} size={64} color={'#0a8f60'} />
      <TexAt p={[A[0] + 160, A[1] - 550]} tex={T`> 4`} start={at(scene, 4, 0.25)} out={at(scene, 5, 0.05)} size={64} color={DK} />
      <Note x={1060} y={450} start={at(scene, 4, 0.45)} out={at(scene, 5, 0.05)} size={48} w={800} color={PU}>A scores 0</Note>
    </>
  );
};

const Sol2Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = 0.7;
  const TX = 90;
  const TY = 140;
  const fp = (p: Pt): Pt => [p[0] * S + TX, p[1] * S + TY];
  const P0 = mkP();
  const d110 = fp(P0(1, 1, 0));
  const d100 = fp(P0(1, 0, 0));
  const second = at(scene, 2, 0);
  const sw = ease(f, second, 8);
  const cutO = ease(f, at(scene, 1, 0.1), 14);
  const touchO = ease(f, at(scene, 3, 0.3), 12);
  const pl = pulse(f, at(scene, 3, 0.2), at(scene, 3, 0.95));
  const l5 = ease(f, at(scene, 4, 0.05), 14);
  const cubeO = 1 - l5;
  const BN: Pt = [1400, 740];
  const V = mkV(BN, BIGK);
  const [, , , , Nxy, Nxz, Nyz, F] = CORNERS.map(V);
  // number line
  const nx = (v: number) => 1120 + 95 * v;
  const rows: [number, string][] = [[1, GY], [2, GR], [3, GR], [4, GY]];
  return (
    <>
      <Stage>
        <g transform={`translate(${TX} ${TY}) scale(${S})`}>
          <Fig aLabel={false} />
        </g>
        <Seg a={d110} b={[d110[0], d110[1] + 100]} color={AMB} w={4} o={1 - sw} />
        <Seg a={d100} b={[d100[0], d100[1] + 100]} color={AMB} w={4} o={sw} />
        <Dot p={d110} color={AMB} r={12} o={1 - sw} />
        <Dot p={d100} color={AMB} r={12} o={sw} />
        <g opacity={cubeO}>
          <MiniCube o={BN} k={BIGK} hidden tri={f < second ? cutO : 0} />
          {f < second ? <Bubbles o={BN} k={BIGK} L={2} start={at(scene, 0, 0.35)} /> : <Bubbles o={BN} k={BIGK} L={1} start={second + 6} />}
          <Dot p={F} color={PU} r={14 + 12 * pl} o={f >= second ? 1 : 0} />
        </g>
        {l5 > 0 && (
          <g opacity={l5}>
            <Seg a={[nx(0), 470]} b={[nx(7) + 20, 470]} color={DK} w={4} />
            {Array.from({ length: 8 }, (_, v) => (
              <g key={v}>
                <line x1={nx(v)} y1={458} x2={nx(v)} y2={482} stroke={DK} strokeWidth={4} />
                <Lbl p={[nx(v), 520]} text={String(v)} color={v === 4 ? PU : DK} size={48} />
              </g>
            ))}
            <Seg a={[nx(4), 440]} b={[nx(4), 780]} color={PU} w={7} dash="10 9" />
            {rows.map(([L, col], i) => (
              <g key={L} opacity={ease(f, at(scene, 4, 0.35 + i * 0.1), 10)}>
                <rect x={nx(L)} y={455 + i * 0} width={0} height={0} fill="none" />
                <Seg a={[nx(L), 600 + i * 62]} b={[nx(L + 3), 600 + i * 62]} color={col} w={22} />
                <Dot p={[nx(L), 600 + i * 62]} color={col} r={14} />
                <Dot p={[nx(L + 3), 600 + i * 62]} color={col} r={14} />
                <Lbl p={[nx(0) - 20, 600 + i * 62]} text={`L = ${L}`} color={col === GR ? '#0a8f60' : C.muted} size={48} anchor="end" />
              </g>
            ))}
          </g>
        )}
      </Stage>
      <TexAt p={[d110[0] + 6, d110[1] + 130]} tex={T`(1, 1, 0)`} start={at(scene, 0, 0.1)} out={second} size={50} />
      <TexAt p={[d100[0] + 6, d100[1] + 130]} tex={T`(1, 0, 0)`} start={second + 4} size={50} />
      <TexAt p={[1400, 270]} tex={T`(1, 1, 0)`} start={at(scene, 0, 0.1)} out={second} size={56} />
      <TexAt p={[1400, 270]} tex={T`(1, 0, 0)`} start={second + 4} out={at(scene, 4, 0.05)} size={56} />
      <Badge x={1250} y={150} start={at(scene, 1, 0.55)} out={second} color={GR} size={48}>cut in two ✓</Badge>
      <Badge x={1250} y={150} start={at(scene, 3, 0.55)} out={at(scene, 4, 0.05)} color={GY} size={48}>only touched</Badge>
      <Eq x={985} y={150} start={at(scene, 4, 0.1)} size={56} tex={T`\text{cut} \iff \text{lowest score}`} />
      <Eq x={1200} y={235} start={at(scene, 4, 0.25)} size={56} tex={T`= \boxed{2}\ \text{or}\ \boxed{3}`} />
      <Note x={985} y={340} start={at(scene, 4, 0.4)} size={42} w={890} color={C.muted}>window: L to L + 3. The cut is at 4.</Note>
    </>
  );
};

const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 990;
  const tri = (a: string) => T`(${a})`;
  const row = (list: string[]) => list.map(tri).join(T`\ \ `);
  const b1 = 1 - ease(f, at(scene, 2, 0), 10);
  const l6 = at(scene, 5, 0);
  return (
    <>
      <Eq x={250} y={300} start={at(scene, 0, 0.1)} size={54} color={C.muted} tex={T`\text{cut} \iff`} />
      <Eq x={250} y={385} start={at(scene, 0, 0.1)} size={54} color={C.muted} tex={T`\text{lowest score}`} />
      <Eq x={250} y={470} start={at(scene, 0, 0.1)} size={54} color={C.muted} tex={T`= 2\ \text{or}\ 3`} />
      <Note x={X0} y={160} start={at(scene, 0, 0.05)} out={at(scene, 2, 0)} size={48} w={600} color={PU}>lowest score 2:</Note>
      <Eq x={X0} y={230} start={at(scene, 0, 0.5)} out={at(scene, 2, 0)} size={48} tex={row(['2,0,0', '0,2,0', '0,0,2'])} />
      <TexAt p={[1625, 255]} tex="3" start={at(scene, 0, 0.8)} out={at(scene, 2, 0)} size={64} anchor="l" color={'#0a8f60'} />
      <Eq x={X0} y={300} start={at(scene, 1, 0.25)} out={at(scene, 2, 0)} size={48} tex={row(['1,1,0', '1,0,1', '0,1,1'])} />
      <TexAt p={[1625, 325]} tex="3" start={at(scene, 1, 0.5)} out={at(scene, 2, 0)} size={64} anchor="l" color={'#0a8f60'} />
      <Eq x={X0} y={375} start={at(scene, 1, 0.75)} out={at(scene, 2, 0)} size={56} color={'#0a8f60'} tex={T`3 + 3 = 6`} />
      <div style={{ opacity: b1 * 0 }} />
      <Badge x={X0} y={160} start={at(scene, 2, 0.05)} color={PU} size={44}>lowest score 2: 6 cubes</Badge>
      <Note x={X0} y={245} start={at(scene, 2, 0.1)} size={48} w={600} color={PU}>lowest score 3:</Note>
      <Eq x={X0} y={315} start={at(scene, 2, 0.45)} size={48} tex={row(['3,0,0', '0,3,0', '0,0,3'])} />
      <TexAt p={[1625, 340]} tex="3" start={at(scene, 2, 0.75)} size={64} anchor="l" color={'#0a8f60'} />
      <Eq x={X0} y={385} start={at(scene, 3, 0.2)} size={48} tex={row(['2,1,0', '2,0,1', '1,2,0'])} />
      <Eq x={X0} y={455} start={at(scene, 3, 0.45)} size={48} tex={row(['0,2,1', '1,0,2', '0,1,2'])} />
      <TexAt p={[1625, 440]} tex={T`3 \times 2 = 6`} start={at(scene, 3, 0.7)} size={48} anchor="l" color={'#0a8f60'} />
      <Eq x={X0} y={525} start={at(scene, 4, 0.2)} size={48} tex={tri('1,1,1')} />
      <TexAt p={[1625, 550]} tex="1" start={at(scene, 4, 0.5)} size={64} anchor="l" color={'#0a8f60'} />
      <Eq x={X0} y={595} start={at(scene, 4, 0.7)} size={56} color={'#0a8f60'} tex={T`3 + 6 + 1 = 10`} />
      <Boxed x={X0} y={680} start={l6 + 14} tex={T`6 + 10 = 16`} size={58} />
      <Badge x={1500} y={690} start={l6 + 30} color={C.green} size={48}>choice B ✓</Badge>
      <Chime at={at(scene, 5, 1) - 4} />
      <Note x={X0} y={785} start={at(scene, 6, 0.25)} size={42} w={890} color={C.ink}>pick it when: the cut is tilted</Note>
    </>
  );
};

// ---------- traps ----------

const TrapCard: React.FC<{ y: number; tex: string; start: number; letter: string; cross?: number }> = ({ y, tex, start, letter, cross = 99999 }) => {
  const f = useCurrentFrame();
  const c = ease(f, cross, 10);
  return (
    <div style={{ position: 'absolute', left: 960, top: y, width: 880, display: 'flex', alignItems: 'center', gap: 22, background: C.card, border: `6px solid ${RD}`, borderRadius: 24, padding: '8px 30px', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: RD }}>{letter}</div>
      <Tex tex={tex} size={52} />
      {c > 0 && <div style={{ marginLeft: 'auto', fontSize: 60, fontWeight: 900, color: RD, opacity: c }}>✗</div>}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tiles: [number, number][] = [[1, 3], [2, 6], [3, 10], [4, 12]];
  const hi14 = pulse(f, at(scene, 1, 0.2), at(scene, 1, 0.95));
  const lit3 = ease(f, at(scene, 5, 0.1), 10);
  const flash = pulse(f, at(scene, 5, 0.35), at(scene, 5, 0.9));
  const mc = ease(f, at(scene, 3, 0.1), 12);
  return (
    <>
      {tiles.map(([L, c], i) => {
        const cutT = L === 2 || L === 3;
        const hot = (L === 1 || L === 4) ? hi14 : 0;
        const col = cutT ? GR : GY;
        const x = 960 + i * 225;
        const lit = L === 3 ? lit3 : 0;
        const fl = L === 2 ? flash : 0;
        return (
          <div key={L} style={{ position: 'absolute', left: x, top: 150, width: 205, height: 150, borderRadius: 22, background: cutT ? `rgba(12,194,129,${0.16 + 0.3 * lit})` : '#eceef4', border: `${6 + 5 * Math.max(hot, lit, fl)}px solid ${hot > 0 ? AMB : fl > 0.3 ? RD : col}`, textAlign: 'center', ...fadeUp(f, 4 + i * 4) }}>
            <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, marginTop: 10 }}>lowest {L}</div>
            <div style={{ fontSize: 68, fontWeight: 900, lineHeight: 1.1 }}>{c}</div>
          </div>
        );
      })}
      <Note x={1185} y={312} start={at(scene, 5, 0.35)} out={at(scene, 6, 0)} size={44} w={300} color={RD}>forgot 6</Note>
      <Note x={960} y={318} start={at(scene, 2, 0.35)} out={at(scene, 3, 0)} size={34} w={900} color={C.ink}>{'(3,1,0)×6 + (2,2,0)×3 + (2,1,1)×3 = 12'}</Note>
      <TrapCard y={400} letter="E" tex={T`3 + 6 + 10 + 12 = 31`} start={at(scene, 0, 0.5)} cross={at(scene, 3, 0.5)} />
      <TrapCard y={500} letter="C" tex={T`16 + 3 = 19`} start={at(scene, 4, 0.3)} />
      <TrapCard y={600} letter="A" tex={T`10`} start={at(scene, 5, 0.25)} />
      <TrapCard y={700} letter="D" tex={T`10 + 6 + 6 = 22`} start={at(scene, 6, 0.3)} />
      <div style={{ position: 'absolute', left: 250, top: 160, background: C.green, color: '#fff', borderRadius: 24, padding: '10px 34px', fontSize: 60, fontWeight: 900, ...fadeUp(f, 6) }}>
        <span style={{ fontSize: 36, opacity: 0.8, marginRight: 12 }}>B</span>16
      </div>
      <Stage>
        <g opacity={mc}>
          <MiniCube o={[560, 650]} k={2.0} hidden />
          <Dot p={mkV([560, 650], 2.0)([1, 1, 1])} color={GY} r={16} />
        </g>
      </Stage>
      <Note x={580} y={725} start={at(scene, 3, 0.15)} size={48} w={400} color={GY} align="center">only touched</Note>
    </>
  );
};

// ---------- variant ----------

const VariantFig: React.FC<{ q?: number }> = ({ q = 1 }) => (
  <Stage>
    <Fig n={5}>
      <EdgeTags txt="5" />
    </Fig>
    <Lbl p={[1130, 560]} text="" o={0} />
    <g opacity={q} />
  </Stage>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VariantFig />
      <QCard start={at(scene, 0, 0.1)} five size={40} y={150} />
      <Note x={985} y={520} start={at(scene, 0, 0.5)} size={56} w={500} color={PU}>125 unit cubes</Note>
      <div style={{ position: 'absolute', left: 1500, top: 500, fontSize: 130, fontWeight: 900, color: PU, ...fadeUp(f, at(scene, 1, 0.5)) }}>?</div>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantFig />
    <QCard five size={36} y={110} />
    <Countdown scene={scene} seconds={5} x={1420} y={655} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = [1000, 1175, 1350, 1525, 1700];
  const counts = [9, 7, 5, 3, 1];
  const U = 30;
  const BY = 560;
  const gO = 1 - ease(f, at(scene, 2, 0.02), 10);
  const l2 = at(scene, 1, 0);
  return (
    <>
      <Stage>
        <Fig n={5} />
        <g opacity={gO}>
          {xs.map((x, k) => {
            const vis = k === 0 ? ease(f, at(scene, 0, 0.35), 12) : ease(f, l2 + 10 + k * 14, 12);
            if (vis <= 0) return null;
            return (
              <g key={k} opacity={vis}>
                <Top ox={x} oy={BY} u={U} N={5} k={k} shade={1} strip={0.7} sw={4} />
                <Lbl p={[x + 75, 355]} text={`layer ${k + 1}`} color={PU} size={42} />
              </g>
            );
          })}
        </g>
      </Stage>
      <div style={{ opacity: gO }}>
        {counts.map((c, k) => (
          <TexAt key={k} p={[xs[k] + 75, 625]} tex={String(c)} start={k === 0 ? at(scene, 0, 0.7) : l2 + 24 + k * 14} size={60} />
        ))}
        <Note x={1000} y={170} start={at(scene, 0, 0.1)} out={at(scene, 2, 0.02)} size={42} w={880} color={C.ink}>rows of 4 and 5 squares in the bottom layer</Note>
        <Boxed x={1000} y={690} start={l2 + 110} out={at(scene, 2, 0.02)} tex={T`9 + 7 + 5 + 3 + 1 = 25`} size={58} />
      </div>
      <Chime at={at(scene, 1, 1) - 4} />
      <Eq x={985} y={190} start={at(scene, 2, 0.25)} size={64} tex={T`x + y + z = 5`} />
      <Eq x={985} y={310} start={at(scene, 2, 0.55)} size={50} tex={T`\text{cut} \iff \text{lowest score} = 3\ \text{or}\ 4`} />
      <Note x={985} y={400} start={at(scene, 3, 0.2)} size={38} w={880} color={C.ink}>{'score 3: 10 (same list as before)'}</Note>
      <Note x={985} y={470} start={at(scene, 4, 0.1)} size={32} w={940} color={C.ink}>{"score 4: (4,0,0)×3+(3,1,0)×6+(2,2,0)×3+(2,1,1)×3 = 15"}</Note>
      <Eq x={985} y={600} start={at(scene, 4, 0.5)} size={64} color={'#0a8f60'} tex={T`10 + 15 = 25`} />
      <Badge x={1500} y={610} start={at(scene, 4, 0.8)} color={C.green} size={48}>✓ same again</Badge>
      <Chime at={at(scene, 4, 1) - 4} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = ease(f, at(scene, 0, 0.1), 14);
  const c2 = ease(f, at(scene, 0, 0.55), 14);
  const A1: Pt = [480, 640];
  const A2: Pt = [1030, 640];
  const chip = (y: number, start: number, text: string, strike?: number) => (
    <div style={{ position: 'absolute', left: 1260, top: y, background: C.card, border: `5px solid ${strike ? GY : GR}`, borderRadius: 999, padding: '10px 34px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', color: strike ? C.muted : C.ink, textDecoration: strike && strike > 0.5 ? 'line-through' : 'none', textDecorationColor: RD, textDecorationThickness: 6, ...fadeUp(f, start) }}>
      {text}
    </div>
  );
  return (
    <>
      <Stage>
        <g opacity={c1}>
          <MiniCube o={A1} k={2.2} hidden tri={1} />
          <Bubbles o={A1} k={2.2} L={2} start={0} stagger={0} />
        </g>
        <g opacity={c2}>
          <MiniCube o={A2} k={2.2} hidden />
          <Dot p={mkV(A2, 2.2)([1, 1, 1])} color={GY} r={18} />
        </g>
      </Stage>
      <Note x={500} y={760} start={at(scene, 0, 0.3)} size={46} w={420} color={GR} align="center">cut in two ✓</Note>
      <Note x={1060} y={760} start={at(scene, 0, 0.7)} size={46} w={400} color={GY} align="center">only touched</Note>
      {chip(300, at(scene, 1, 0.1), 'layer by layer')}
      {chip(410, at(scene, 1, 0.45), 'score the corners')}
      {chip(520, at(scene, 1, 0.7), 'count touched cubes', ease(f, at(scene, 1, 0.8), 6))}
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-bottom': Sol1Bottom,
  'sol1-stack': Sol1Stack,
  'sol2-score': Sol2Score,
  'sol2-test': Sol2Test,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + Figure 1 with the cut. No answer, no counts.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span key="a"><span style={{ color: C.red }}>31</span>?</span>]}>
    <svg viewBox="190 130 660 760" style={{ width: '100%', height: '100%' }}>
      <Fig aLabel={false} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
