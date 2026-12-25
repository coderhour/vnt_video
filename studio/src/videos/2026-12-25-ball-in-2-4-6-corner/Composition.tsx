import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-ball-in-2-4-6-corner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- colours: the same in every scene ----------
const FLOOR = C.amber; // OAB
const SWALL = C.blue; // OAC (small wall)
const BWALL = C.violet; // OBC (big wall)
const SLANT = '#14b8c4'; // ABC
const BALL = C.primary;
const FACES = [FLOOR, SWALL, BWALL, SLANT];
const PX = 920; // right panel x

// ---------- 3D view: true orthographic, azimuth 35, elevation 22 (the ball is a true circle) ----------
type View = ((x: number, y: number, z: number) => Pt) & { U: number };
const mkView = (U: number, ox: number, oy: number, az = 35, el = 22): View => {
  const t = (az * Math.PI) / 180;
  const e = (el * Math.PI) / 180;
  const fn = (x: number, y: number, z: number): Pt => [
    ox + U * (-x * Math.sin(t) + y * Math.cos(t)),
    oy - U * (-Math.sin(e) * (x * Math.cos(t) + y * Math.sin(t)) + z * Math.cos(e)),
  ];
  return Object.assign(fn, { U });
};
const V = mkView(96, 330, 725); // main view
const VV = mkView(130, 300, 680); // variant view (2, 2, 4)
const R = 2 / 3;
const rr = 0.5;
const GP = (v: View, r: number): Pt => v(r, r, r);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const poly = (pts: Pt[]) => pts.map((p) => `${p[0]},${p[1]}`).join(' ');
const bump = (f: number, a: number, b: number, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));

const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 48, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; opacity?: number; dash?: string; t?: number }> = ({ a, b, color, width = 6, opacity = 1, dash, t = 1 }) =>
  opacity <= 0 || t <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], t)} y2={lerp(a[1], b[1], t)} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />;

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; width?: number; opacity?: number }> = ({ a, b, color, width = 8, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const u: Pt = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const n: Pt = [-u[1], u[0]];
  const h = 24;
  return (
    <g opacity={opacity}>
      <line x1={a[0]} y1={a[1]} x2={b[0] - u[0] * 8} y2={b[1] - u[1] * 8} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon points={poly([b, [b[0] - u[0] * h + n[0] * h * 0.55, b[1] - u[1] * h + n[1] * h * 0.55], [b[0] - u[0] * h - n[0] * h * 0.55, b[1] - u[1] * h - n[1] * h * 0.55]])} fill={color} />
    </g>
  );
};

/** Right-angle mark at `p` between directions toward `a` and `b` (screen points). */
const RightMark: React.FC<{ p: Pt; a: Pt; b: Pt; k?: number; color?: string; opacity?: number }> = ({ p, a, b, k = 24, color = C.ink, opacity = 1 }) => {
  const un = (q: Pt): Pt => {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [((q[0] - p[0]) / d) * k, ((q[1] - p[1]) / d) * k];
  };
  const ua = un(a);
  const ub = un(b);
  return opacity <= 0 ? null : <polygon points={poly([p, [p[0] + ua[0], p[1] + ua[1]], [p[0] + ua[0] + ub[0], p[1] + ua[1] + ub[1]], [p[0] + ub[0], p[1] + ub[1]]])} fill="none" stroke={color} strokeWidth={3.5} opacity={opacity} />;
};

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, size = 52, color = C.ink, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity, background: 'rgba(246,247,251,0.88)', borderRadius: 14, padding: '2px 10px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

/** A maths row on the right panel: fades up at `start`, out at `fadeAt`. */
const Eq: React.FC<{ y: number; start: number; tex: string; size?: number; color?: string; fadeAt?: number; x?: number; box?: string; scale?: number }> = ({ y, start, tex, size = 52, color, fadeAt, x = PX, box, scale = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const op = p * (fadeAt === undefined ? 1 : 1 - ease(f, fadeAt, 12));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 22, opacity: op, whiteSpace: 'nowrap', transform: `scale(${scale})`, transformOrigin: 'left center', ...(box && { border: `5px solid ${box}`, borderRadius: 22, padding: '4px 22px', marginLeft: -27 }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const ChimeAt: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Note: React.FC<{ y: number; start: number; fadeAt?: number; color?: string; x?: number; size?: number; w?: number; children: React.ReactNode }> = ({ y, start, fadeAt, color = C.muted, x = PX, size = 38, w = 940, children }) => {
  const f = useCurrentFrame();
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...fadeUp(f, start), opacity: ease(f, start, 14) * (fadeAt === undefined ? 1 : 1 - ease(f, fadeAt, 12)) }}>
      {children}
    </Text>
  );
};

// ---------- the 3D figure ----------
type FigProps = {
  v?: View; dims?: [number, number, number]; rad?: number;
  tint?: [number, number, number, number]; ball?: number; ballLift?: number; lines?: number[]; edges?: [number, number, number];
  abc?: number; names?: number; letters?: Pt[]; lens?: number | number[]; rt?: number; slantFill?: number; children?: React.ReactNode; bold?: number;
};

const Fig: React.FC<FigProps> = ({ v = V, dims = [2, 4, 6], rad = R, tint = [0, 0, 0, 0], ball = 1, ballLift = 0, lines = [0, 0, 0, 0], edges = [1, 1, 1], abc = 1, names = 1, letters = [[-34, 22], [32, 6], [0, -34]], lens = 1, rt = 1, slantFill = 0.08, children, bold = 1 }) => {
  const [a, b, c] = dims;
  const O = v(0, 0, 0);
  const A = v(a, 0, 0);
  const B = v(0, b, 0);
  const Cc = v(0, 0, c);
  const G = GP(v, rad);
  const faces: Pt[][] = [[O, A, B], [O, A, Cc], [O, B, Cc], [A, B, Cc]];
  const k = 0.28;
  const e = (x: number, y: number, z: number): Pt => [v(x, y, z)[0] - O[0], v(x, y, z)[1] - O[1]];
  const ex = e(k, 0, 0);
  const ey = e(0, k, 0);
  const ez = e(0, 0, k);
  const m = (p: Pt, q: Pt): Pt[] => [O, [O[0] + p[0], O[1] + p[1]], [O[0] + p[0] + q[0], O[1] + p[1] + q[1]], [O[0] + q[0], O[1] + q[1]]];
  const ends = [A, Cc, B, A];
  void ends;
  const corners = [A, B, Cc];
  const lens3: [Pt, string][] = [[mix(O, A, 0.5), String(a)], [mix(O, B, 0.5), String(b)], [mix(O, Cc, 0.5), String(c)]];
  const off: Pt[] = [[-18, -28], [20, -34], [34, 0]]; // beside OA, OB, OC, clear of AB / AC
  const faceOrder = [0, 1, 2, 3];
  return (
    <g>
      {faceOrder.map((i) => (tint[i] > 0 ? <polygon key={i} points={poly(faces[i])} fill={FACES[i]} opacity={tint[i]} /> : null))}
      <polygon points={poly(faces[3])} fill={SLANT} opacity={slantFill * abc} />
      <g opacity={1}>
        {corners.map((p, i) => <Seg key={i} a={O} b={p} color={C.ink} width={4 * bold} dash="14 10" opacity={0.7 * edges[i]} t={edges[i]} />)}
      </g>
      {ball > 0 && (
        <g opacity={ball} transform={`translate(0 ${-ballLift})`}>
          <defs>
            <radialGradient id={`gb-${Math.round(v.U)}`} cx="35%" cy="30%" r="75%">
              <stop offset="0" stopColor="#fff" stopOpacity={0.85} />
              <stop offset="0.5" stopColor={BALL} stopOpacity={0.35} />
              <stop offset="1" stopColor={BALL} stopOpacity={0.6} />
            </radialGradient>
          </defs>
          <circle cx={G[0]} cy={G[1]} r={rad * v.U} fill={`url(#gb-${Math.round(v.U)})`} stroke={BALL} strokeWidth={6 * bold} />
        </g>
      )}
      <polygon points={poly(faces[3])} fill="none" stroke={SLANT} strokeWidth={7 * bold} strokeLinejoin="round" opacity={abc} />
      {rt > 0 && [m(ex, ey), m(ey, ez), m(ez, ex)].map((q, i) => <polygon key={i} points={poly(q)} fill="none" stroke={C.ink} strokeWidth={3} opacity={rt} />)}
      {lines.map((l, i) => (l > 0 ? <Seg key={i} a={G} b={[O, A, B, Cc][i]} color={BALL} width={5} dash="10 8" t={l} /> : null))}
      {names > 0 && (
        <>
          <Lab p={[O[0] + 36, O[1] - 36]} text="O" opacity={names} />
          <Lab p={[A[0] + letters[0][0], A[1] + letters[0][1]]} text="A" opacity={names} />
          <Lab p={[B[0] + letters[1][0], B[1] + letters[1][1]]} text="B" opacity={names} />
          <Lab p={[Cc[0] + letters[2][0], Cc[1] + letters[2][1]]} text="C" opacity={names} />
        </>
      )}
      {lens3.map(([p, t], i) => <Lab key={i} p={[p[0] + off[i][0], p[1] + off[i][1]]} text={t} color={C.ink} opacity={Array.isArray(lens) ? lens[i] : lens} />)}
      {children}
    </g>
  );
};

// ---------- shared UI ----------
const CHOICES = ['\\dfrac{6}{11}', '\\dfrac{2}{3}', '\\dfrac{12}{11}', '\\dfrac{4}{3}', '2'];

const ChoiceRow: React.FC<{ start: (i: number) => number; y: number; x?: number; marks?: Record<number, 'red' | 'green'>; dim?: number }> = ({ start, y, x = PX, marks = {}, dim = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: dim }}>
      {CHOICES.map((c, i) => {
        const mk = marks[i];
        const col = mk === 'red' ? C.red : mk === 'green' ? C.green : C.muted;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', gap: 10, background: mk === 'green' ? 'rgba(33,196,93,0.16)' : C.card, border: `4px solid ${mk ? col : 'transparent'}`, borderRadius: 24, padding: '8px 16px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', position: 'relative' }}>
            <div style={{ width: 46, height: 46, borderRadius: '50%', background: mk ? col : C.line, color: mk ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 900 }}>{'ABCDE'[i]}</div>
            <Tex tex={c} size={48} color={mk === 'red' ? C.red : undefined} />
            {mk === 'red' && <div style={{ position: 'absolute', right: -8, top: -22, width: 40, height: 40, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 28, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</div>}
          </div>
        );
      })}
    </div>
  );
};

/** The row "□² + □² + □² = □²" with squares in the four face colours. */
const SqRow: React.FC<{ x: number; y: number; nums?: (string | null)[]; start: number; popAt?: number[] }> = ({ x, y, nums = [null, null, null, null], start, popAt = [] }) => {
  const f = useCurrentFrame();
  const ops = ['+', '+', '='];
  const items: React.ReactNode[] = [];
  nums.forEach((n, i) => {
    const s = popAt[i] === undefined ? 1 : pop(f, popAt[i]);
    items.push(
      <div key={`s${i}`} style={{ display: 'flex', alignItems: 'flex-start' }}>
        <div style={{ width: 104, height: 104, borderRadius: 20, border: `7px solid ${FACES[i]}`, background: `${FACES[i]}2e`, color: C.ink, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})` }}>{n && s > 0.05 ? n : ''}</div>
        <div style={{ fontSize: 48, fontWeight: 900, marginLeft: 4 }}>2</div>
      </div>,
    );
    if (i < 3) items.push(<div key={`o${i}`} style={{ fontSize: 64, fontWeight: 900, color: C.muted, margin: '0 16px', alignSelf: 'center' }}>{ops[i]}</div>);
  });
  return <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', ...fadeUp(f, start) }}>{items}</div>;
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, end, size = 38, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 12));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

const QCard: React.FC<{ f: number; marks: number[] }> = ({ f, marks }) => (
  <div style={{ position: 'absolute', left: PX, top: 130, width: 940, background: C.card, borderRadius: 30, padding: '24px 36px', fontSize: 37, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
    In tetrahedron <Tex tex="OABC" size={38} />, the edges <Tex tex="OA" size={38} />, <Tex tex="OB" size={38} /> and <Tex tex="OC" size={38} /> are perpendicular to each other, with{' '}
    <Mark on={marks[0]}><Tex tex="OA=2" size={38} />, <Tex tex="OB=4" size={38} /> and <Tex tex="OC=6" size={38} /></Mark>.{' '}
    <Mark on={marks[1]}>A sphere inside the tetrahedron touches all four faces</Mark>. <Mark on={marks[2]}>What is its radius?</Mark>
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.08);
  const dur = Math.round((at(scene, 0, 0.95) - t0) / 4);
  const pulse = (i: number) => bump(f, t0 + dur * i, t0 + dur * (i + 1), 8);
  const hop = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - at(scene, 1, 0.1)) / 24)) * Math.PI)) * 40;
  const G = GP(V, R);
  return (
    <>
      <Stage>
        <Fig tint={[0.15 + 0.4 * pulse(0), 0.15 + 0.4 * pulse(1), 0.15 + 0.4 * pulse(2), 0]} slantFill={0.08 + 0.35 * bump(f, at(scene, 0, 0.62), at(scene, 1, 0.0), 10)} ballLift={hop} lens={0} names={0} rt={1} />
        <Lab p={[G[0] + 120, G[1] - 70 - hop]} text="?" size={90} opacity={ease(f, at(scene, 1, 0.15), 10)} />
      </Stage>
      <SqRow x={PX} y={380} start={4} />
      <Note x={PX + 6} y={540} start={at(scene, 0, 0.6)}>three face areas, squared = slanted face, squared</Note>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr = (i: number) => ease(f, at(scene, 0, 0.1 + 0.25 * i), 22);
  const glow = bump(f, at(scene, 2, 0.15), at(scene, 3, 0.1), 12);
  const touches: Pt[] = [V(R, R, 0), V(R, 0, R), V(0, R, R), V(R + (6 * R) / 7, R + (3 * R) / 7, R + (2 * R) / 7)];
  return (
    <>
      <Stage>
        <Fig edges={[tr(0), tr(1), tr(2)]} rt={ease(f, at(scene, 0, 0.7), 12)} lens={[ease(f, at(scene, 1, 0.2), 10), ease(f, at(scene, 1, 0.5), 10), ease(f, at(scene, 1, 0.8), 10)]} names={ease(f, 4, 10)} ball={ease(f, 0, 6)}>
          {touches.map((p, i) => glow > 0 && <circle key={i} cx={p[0]} cy={p[1]} r={10 + 8 * glow} fill={BALL} stroke="#fff" strokeWidth={3} opacity={glow} />)}
        </Fig>
      </Stage>
      <QCard f={f} marks={[at(scene, 1, 0.1), at(scene, 2, 0.2), at(scene, 2, 0.6)]} />
      <ChoiceRow start={() => 0} y={510} />
      <Tag x={PX + 190} y={680} color={BALL} start={at(scene, 2, 0.5)}>radius = ?</Tag>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, at(scene, 0, 0.1), 14);
  const rl = ease(f, at(scene, 1, 0.3), 14);
  const T = V(R, R, 0);
  const G = GP(V, R);
  return (
    <>
      <Stage>
        <Fig tint={[0.3 * a, 0.3 * a, 0.3 * a, 0.1 * a]} slantFill={0.06} lens={1}>
          <Seg a={G} b={T} color={BALL} width={7} t={rl} />
          <RightMark p={T} a={V(R + 0.3, R, 0)} b={G} k={18} opacity={rl} />
          <Lab p={[T[0] + 28, (T[1] + G[1]) / 2 + 6]} text="r" color={BALL} size={52} opacity={rl} />
        </Fig>
      </Stage>
      {[
        { c: [V(0, 0, 0), V(2, 0, 0), V(0, 4, 0)] as Pt[], col: FLOOR, t: 'floor', k: 0.25, d: [24, 36] as Pt },
        { c: [V(0, 0, 0), V(2, 0, 0), V(0, 0, 6)] as Pt[], col: SWALL, t: 'small wall', k: 0.4, d: [-95, 0] as Pt },
        { c: [V(0, 0, 0), V(0, 4, 0), V(0, 0, 6)] as Pt[], col: BWALL, t: 'big wall', k: 0.55, d: [75, 20] as Pt },
        { c: [V(2, 0, 0), V(0, 4, 0), V(0, 0, 6)] as Pt[], col: SLANT, t: 'slanted face', k: 0.7, d: [330, -90] as Pt },
      ].map((o, i) => {
        const m: Pt = [(o.c[0][0] + o.c[1][0] + o.c[2][0]) / 3, (o.c[0][1] + o.c[1][1] + o.c[2][1]) / 3];
        const p: Pt = [m[0] + o.d[0], m[1] + o.d[1]];
        return (
          <Tag key={i} x={p[0]} y={p[1]} color={o.col} start={at(scene, 0, o.k)} size={32}>{o.t}</Tag>
        );
      })}
      <Note x={PX} y={330} start={at(scene, 0, 0.3)} color={C.ink} size={46}>The ball touches all 4 faces.</Note>
      <Note x={PX} y={420} start={at(scene, 1, 0.2)} color={BALL} size={52}>radius = r</Note>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>{variant ? <Fig v={VV} dims={[2, 2, 4]} rad={rr} /> : <Fig />}</Stage>
      {!variant && <ChoiceRow start={() => 0} y={100} />}
      <Text x={1390} y={variant ? 160 : 265} w={900} size={56} weight={800} align="center" style={fadeUp(f, 6)}>
        {'radius = ?'}
      </Text>
      <Countdown scene={scene} seconds={5} x={1390} y={variant ? 570 : 595} tick={TICK} />
    </>
  );
};

// pyramid pieces
const DIRS: Pt[] = [[-20, 80], [-110, 30], [110, 30], [75, -70]];
const SplitFig: React.FC<{ drift: number; count: number; rl: number; lines: number[]; baseFade: number }> = ({ drift, count, rl, lines, baseFade }) => {
  const O = V(0, 0, 0);
  const A = V(2, 0, 0);
  const B = V(0, 4, 0);
  const Cc = V(0, 0, 6);
  const G = GP(V, R);
  const faces: Pt[][] = [[O, A, B], [O, A, Cc], [O, B, Cc], [A, B, Cc]];
  const feet: Pt[] = [V(R, R, 0), V(R, 0, R), V(0, R, R), V(R + (6 * R) / 7, R + (3 * R) / 7, R + (2 * R) / 7)];
  return (
    <g transform={`translate(${330 * 0.2 * drift} ${420 * 0.2 * drift}) scale(${1 - 0.2 * drift})`}>
      <g opacity={baseFade}>
        <Fig lines={lines} tint={[0.12, 0.12, 0.12, 0]} ball={0.7} />
      </g>
      {drift > 0 &&
        faces.map((fc, i) => {
          const sh: Pt = [DIRS[i][0] * drift, DIRS[i][1] * drift];
          const op = i < count ? 1 : 0;
          return (
            <g key={i} transform={`translate(${sh[0]} ${sh[1]})`} opacity={op}>
              <polygon points={poly(fc)} fill={FACES[i]} opacity={0.38} stroke={FACES[i]} strokeWidth={5} strokeLinejoin="round" />
              {fc.map((p, j) => <Seg key={j} a={p} b={G} color={C.ink} width={3} opacity={0.55} />)}
              <circle cx={G[0]} cy={G[1]} r={7} fill={BALL} stroke="#fff" strokeWidth={2} />
              <Seg a={G} b={feet[i]} color={BALL} width={6} t={rl} />
              <Lab p={[mix(G, feet[i], 0.5)[0] + 22, mix(G, feet[i], 0.5)[1] - 10]} text="r" color={BALL} size={44} opacity={rl} />
            </g>
          );
        })}
    </g>
  );
};

const Sol1Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = [0, 1, 2, 3].map((i) => ease(f, at(scene, 0, 0.3 + 0.16 * i), 12));
  const out = ease(f, at(scene, 1, 0.05), 24);
  const back = ease(f, at(scene, 4, 0.05), 28);
  const drift = out * (1 - back);
  const count = Math.min(4, Math.max(0, Math.floor((f - at(scene, 1, 0.3)) / 14) + 1));
  const rl = ease(f, at(scene, 2, 0.35), 14) * (1 - back);
  const pyr = ease(f, at(scene, 2, 0.15), 16) * (1 - ease(f, at(scene, 4, 0.0), 12));
  // schematic of one pyramid on the right
  const base: Pt[] = [[1180, 420], [1580, 420], [1680, 340], [1280, 340]];
  const apex: Pt = [1420, 190];
  const foot: Pt = [1420, 380];
  return (
    <>
      <Stage>
        <SplitFig drift={drift} count={f < at(scene, 1, 0) ? 0 : count} rl={rl} lines={l0} baseFade={1 - ease(f, at(scene, 1, 0.0), 10) * (1 - back)} />
        <g opacity={pyr}>
          <polygon points={poly(base)} fill={FLOOR} opacity={0.35} stroke={FLOOR} strokeWidth={5} />
          {base.map((p, i) => <Seg key={i} a={p} b={apex} color={C.ink} width={3} opacity={0.6} />)}
          <Seg a={apex} b={foot} color={BALL} width={7} dash="10 8" />
          <RightMark p={foot} a={[foot[0] + 40, foot[1]]} b={apex} k={20} />
          <circle cx={apex[0]} cy={apex[1]} r={8} fill={BALL} />
          <Lab p={[foot[0] + 34, 290]} text="r" color={BALL} size={52} />
        </g>
      </Stage>
      <Tag x={1430} y={470} color={C.ink} start={at(scene, 2, 0.2)} end={at(scene, 4, 0)}>height = r</Tag>
      <Note x={PX} y={150} w={600} start={at(scene, 1, 0.3)} fadeAt={at(scene, 4, 0.0)} color={C.ink} size={50}>{`${Math.max(count, 1)} of 4 pyramids`}</Note>
      <Eq y={560} start={at(scene, 3, 0.55)} fadeAt={at(scene, 4, 0.1)} size={52} tex="\text{pyramid}=\dfrac13\cdot\text{base area}\cdot\text{height}" />
      <Eq y={600} x={PX} start={at(scene, 4, 0.5)} size={56} color={C.ink} box={BALL} tex="\text{volume}=\dfrac13\cdot r\cdot\text{surface area}" scale={1 + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 4, 0.75)) / 24)))} />
      <Note x={PX} y={790} start={at(scene, 4, 0.8)} color={C.muted} size={40}>(the same r in all four terms)</Note>
    </>
  );
};

/** true-size flat helper figures (right panel) */
const flat = (ox: number, oy: number, u: number) => (x: number, y: number): Pt => [ox + u * x, oy - u * y];
const FACE_PTS = { A: [0, 0], B: [4.472, 0], C: [0.894, 6.261], P: [0.894, 0] } as const;

const SlantFace: React.FC<{ ox: number; oy: number; u: number; ch?: number; fill?: number; stroke?: number; height?: number; label?: number }> = ({ ox, oy, u, ch = 1, fill = 0.12, stroke = 1, height = 0, label = 1 }) => {
  const p = flat(ox, oy, u);
  const A = p(...FACE_PTS.A);
  const B = p(...FACE_PTS.B);
  const Cc = p(...FACE_PTS.C);
  const P = p(...FACE_PTS.P);
  void ch;
  return (
    <g>
      <polygon points={poly([A, B, Cc])} fill={SLANT} opacity={fill} />
      <polygon points={poly([A, B, Cc])} fill="none" stroke={SLANT} strokeWidth={7} strokeLinejoin="round" opacity={stroke} />
      <Seg a={Cc} b={P} color={C.ink} width={5} t={height} dash="12 8" />
      <RightMark p={P} a={B} b={Cc} k={22} opacity={height} />
      <Lab p={[A[0] - 26, A[1] + 12]} text="A" opacity={label} />
      <Lab p={[B[0] + 26, B[1] + 12]} text="B" opacity={label} />
      <Lab p={[Cc[0] - 6, Cc[1] - 34]} text="C" opacity={label} />
      <Lab p={[P[0] + 6, P[1] + 38]} text="P" opacity={height * label} />
    </g>
  );
};

const FloorFlat: React.FC<{ ox: number; oy: number; u: number; op?: number; showBase?: number; mark?: number }> = ({ ox, oy, u, op = 1, showBase = 0, mark = 1 }) => {
  const p = flat(ox, oy, u);
  const O = p(0, 0);
  const A = p(2, 0);
  const B = p(0, 4);
  const P = p(1.6, 0.8);
  return (
    <g opacity={op}>
      <polygon points={poly([O, A, B])} fill={FLOOR} opacity={0.2} />
      <polygon points={poly([O, A, B])} fill="none" stroke={FLOOR} strokeWidth={7} strokeLinejoin="round" />
      <Seg a={O} b={P} color={C.ink} width={5} dash="12 8" />
      <RightMark p={P} a={A} b={O} k={20} opacity={mark} />
      <Seg a={A} b={B} color={SLANT} width={9} opacity={showBase} />
      <Lab p={[O[0] - 24, O[1] + 24]} text="O" size={44} />
      <Lab p={[A[0] + 8, A[1] + 40]} text="A" size={44} />
      <Lab p={[B[0] - 26, B[1] - 10]} text="B" size={44} />
      <Lab p={[P[0] + 30, P[1] + 22]} text="P" size={44} />
    </g>
  );
};

const Sol1Numbers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tF = [at(scene, 0, 0.45), at(scene, 2, 0.1), at(scene, 2, 0.6)];
  const vol = f >= at(scene, 1, 0.95) ? '8' : '?';
  const slots = [f >= tF[0] ? '4' : '?', f >= tF[1] ? '6' : '?', f >= tF[2] ? '12' : '?', '?'];
  const hl = [bump(f, at(scene, 0, 0.1), at(scene, 1, 0.0), 12), bump(f, at(scene, 1, 0.2), at(scene, 2, 0.0), 12), bump(f, at(scene, 2, 0.1), at(scene, 2, 0.55), 10), bump(f, at(scene, 2, 0.55), at(scene, 3, 0.0), 10)];
  const six = ease(f, at(scene, 1, 0.3), 12);
  const lift = ease(f, at(scene, 3, 0.35), 22);
  return (
    <>
      <Stage>
        <Fig tint={[0.14 + 0.35 * hl[0], 0.14 + 0.35 * hl[1], 0.14 + 0.35 * hl[2], 0.1 + 0.3 * hl[3]]} lens={[1, 1, six]}>
          <Seg a={V(0, 0, 0)} b={V(0, 0, 6)} color={C.red} width={7} opacity={six} />
        </Fig>
        <g opacity={lift} transform={`translate(0 ${(1 - lift) * 40})`}>
          <SlantFace ox={1560} oy={780} u={52} height={0} label={1} />
        </g>
      </Stage>
      <TexAt x={1680} y={350} tex="\text{slanted face}\;?" size={48} color={SLANT} opacity={lift} />
      <Eq y={140} start={4} size={56} tex={`\\text{volume}=${vol}`} color={C.ink} />
      <Eq y={225} start={4} size={52} tex={`\\text{surface}=${slots.join('+')}`} color={C.ink} />
      <Eq y={305} start={at(scene, 0, 0.45)} size={48} color={FLOOR} tex="\dfrac12\cdot2\cdot4=4" />
      <Eq y={435} start={at(scene, 1, 0.5)} size={48} color={C.ink} tex="\dfrac13\cdot4\cdot6=8" />
      <Eq y={565} start={at(scene, 2, 0.1)} size={48} color={SWALL} tex="\dfrac12\cdot2\cdot6=6" />
      <Eq y={695} start={at(scene, 2, 0.6)} size={48} color={BWALL} tex="\dfrac12\cdot4\cdot6=12" />
    </>
  );
};

const Sol1Slant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = V(0, 0, 0);
  const A = V(2, 0, 0);
  const B = V(0, 4, 0);
  const Cc = V(0, 0, 6);
  const Pp = V(1.6, 0.8, 0);
  const l0 = ease(f, at(scene, 0, 0.35), 16);
  const l1 = ease(f, at(scene, 1, 0.1), 14);
  const cop = ease(f, at(scene, 1, 0.5), 16);
  const cp = ease(f, at(scene, 1, 0.8), 14);
  // which flat figure is shown, and when (layout rows y = 500, 590, 680, 770)
  const phFloor = bump(f, 0, at(scene, 2, 0.0), 12) + bump(f, at(scene, 5, 0.0), at(scene, 7, 0.0), 12);
  const phFace = bump(f, at(scene, 2, 0.0), at(scene, 4, 0.0), 12);
  const phCop = bump(f, at(scene, 4, 0.0), at(scene, 5, 0.0), 12);
  const final = ease(f, at(scene, 8, 0.1), 14);
  const fig = (v: number) => Math.min(1, v) * (1 - final);
  const ABd = Math.hypot(A[0] - B[0], A[1] - B[1]);
  void ABd;
  const cfl = flat(1040, 460, 74)(0, 0);
  void cfl;
  return (
    <>
      <Stage>
        <g opacity={1 - 0.3 * final}>
          <Fig tint={[0.22, 0.05, 0.05, 0.03]} ball={0.35} lens={0.6}>
            <polygon points={poly([Cc, O, Pp])} fill={SLANT} opacity={0.3 * cop} />
            <Seg a={O} b={Pp} color={C.ink} width={7} t={l0} />
            <RightMark p={Pp} a={A} b={O} k={20} opacity={l0} />
            <Seg a={Pp} b={Cc} color={C.red} width={7} t={cp} />
            <RightMark p={Pp} a={B} b={Cc} k={18} opacity={cp} />
            <Seg a={O} b={Cc} color={SWALL} width={7} opacity={l1} />
            <Lab p={[Pp[0] + 14, Pp[1] + 34]} text="P" opacity={l0} />
          </Fig>
        </g>
        <g opacity={fig(phFloor)}>
          <FloorFlat ox={1080} oy={430} u={80} showBase={bump(f, at(scene, 5, 0.0), at(scene, 6, 0.0), 10)} mark={1} />
        </g>
        <g opacity={fig(phFace)}>
          <SlantFace ox={1080} oy={430} u={52} height={ease(f, at(scene, 2, 0.05), 14)} />
        </g>
        <g opacity={fig(phCop)}>
          <polygon points={poly([flat(1080, 430, 52)(0, 0), flat(1080, 430, 52)(1.789, 0), flat(1080, 430, 52)(0, 6)])} fill={SLANT} opacity={0.18} />
          <polygon points={poly([flat(1080, 430, 52)(0, 0), flat(1080, 430, 52)(1.789, 0), flat(1080, 430, 52)(0, 6)])} fill="none" stroke={SLANT} strokeWidth={7} strokeLinejoin="round" />
          <RightMark p={flat(1080, 430, 52)(0, 0)} a={flat(1080, 430, 52)(1, 0)} b={flat(1080, 430, 52)(0, 1)} k={24} />
          <Lab p={[1040, 430 + 30]} text="O" size={44} />
          <Lab p={[1080 + 52 * 1.789 + 24, 460]} text="P" size={44} />
          <Lab p={[1080 + 0, 430 - 52 * 6 - 34]} text="C" size={44} />
        </g>
      </Stage>
      <Tag x={PX + 130} y={600} color={C.ink} start={at(scene, 1, 0.12)} end={at(scene, 2, 0.0)}>OP ⊥ AB</Tag>
      <Tag x={PX + 400} y={600} color={SWALL} start={at(scene, 1, 0.2)} end={at(scene, 2, 0.0)}>OC ⊥ AB</Tag>
      <Note x={PX} y={680} w={900} start={at(scene, 1, 0.3)} fadeAt={at(scene, 2, 0.0)} color={C.ink} size={40}>AB lies flat on the floor, OC stands upright</Note>
      <TexAt x={1640} y={250} tex="CP\;\text{is the height}" size={48} color={C.red} opacity={bump(f, at(scene, 2, 0.1), at(scene, 4, 0), 12)} />
      <Eq y={505} start={at(scene, 2, 0.5)} fadeAt={at(scene, 4, 0.25)} size={52} tex="\text{area}=\dfrac12\cdot AB\cdot CP" />
      <Eq y={665} start={at(scene, 3, 0.4)} fadeAt={at(scene, 4, 0.25)} size={52} tex="\text{area}^2=\dfrac14\cdot AB^2\cdot CP^2" />
      <Eq y={745} start={at(scene, 4, 0.35)} fadeAt={at(scene, 5, 0.15)} size={52} tex="CP^2=OP^2+6^2=OP^2+36" />
      <Eq y={515} start={at(scene, 4, 0.85)} fadeAt={at(scene, 5, 0.0)} size={46} tex="\text{area}^2=\dfrac14AB^2\cdot OP^2+\dfrac14AB^2\cdot36" />
      <Eq y={515} start={at(scene, 5, 0.3)} fadeAt={at(scene, 7, 0.0)} size={50} tex="\dfrac14AB^2\cdot OP^2=\left(\dfrac12\cdot AB\cdot OP\right)^2" />
      <Eq y={690} start={at(scene, 5, 0.65)} fadeAt={at(scene, 7, 0.0)} size={56} box={FLOOR} tex="=4^2=16" />
      <Eq y={785} start={at(scene, 6, 0.3)} fadeAt={at(scene, 7, 0.0)} size={54} tex="AB^2=2^2+4^2=4+16=20" />
      <Eq y={180} start={at(scene, 7, 0.2)} fadeAt={at(scene, 8, 0.0)} size={54} tex="\dfrac14\cdot20\cdot36=180" />
      <Eq y={340} start={at(scene, 7, 0.45)} fadeAt={at(scene, 8, 0.0)} size={54} color={SWALL} tex="\dfrac14\cdot4\cdot36=36=6^2" />
      <Eq y={500} start={at(scene, 7, 0.7)} fadeAt={at(scene, 8, 0.0)} size={54} color={BWALL} tex="\dfrac14\cdot16\cdot36=144=12^2" />
      <SqRow x={PX} y={170} start={at(scene, 8, 0.1)} nums={['4', '6', '12', f >= at(scene, 8, 0.7) ? '14' : null]} popAt={[-1e6, -1e6, -1e6, at(scene, 8, 0.7)]} />
      <Eq y={380} start={at(scene, 8, 0.35)} size={46} tex="4^2+6^2+12^2=16+180=196=14^2" color={C.ink} />
      <Eq y={510} start={at(scene, 8, 0.7)} size={64} tex="\text{slanted area}=14" color={SLANT} box={SLANT} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number) => bump(f, at(scene, 0, 0.15 + 0.18 * i), at(scene, 0, 0.35 + 0.18 * i), 10);
  const cen = (p: Pt, d: Pt): Pt => [p[0] + d[0], p[1] + d[1]];
  const mid = (a: Pt, b: Pt, c: Pt): Pt => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
  const O = V(0, 0, 0);
  const A = V(2, 0, 0);
  const B = V(0, 4, 0);
  const Cc = V(0, 0, 6);
  const cents: Pt[] = [mid(O, A, B), mid(O, A, Cc), mid(O, B, Cc), mid(A, B, Cc)];
  const nums = ['4', '6', '12', '14'];
  const shift: Pt[] = [[0, 0], [-50, 0], [60, 0], [0, 0]];
  const done = at(scene, 2, 1.0) - 2;
  return (
    <>
      <Stage>
        <Fig tint={[0.14 + 0.3 * g(0), 0.14 + 0.3 * g(1), 0.14 + 0.3 * g(2), 0.1 + 0.3 * g(3)]} ball={0.5}>
          {cents.map((c, i) => {
            const p = cen(c, shift[i]);
            return <Lab key={i} p={p} text={nums[i]} color={FACES[i]} size={64} opacity={ease(f, at(scene, 0, 0.15 + 0.18 * i), 10)} />;
          })}
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.7)} size={60} tex="4+6+12+14=36" />
      <Eq y={280} start={at(scene, 1, 0.2)} size={56} tex="8=\dfrac13\cdot r\cdot36=12r" />
      <Eq y={455} start={at(scene, 2, 0.15)} size={60} tex="r=\dfrac{8}{12}=\dfrac23" box={BALL} />
      <ChoiceRow start={() => 0} y={620} marks={f >= done ? { 1: 'green' } : {}} />
      <ChimeAt start={done} />
    </>
  );
};

// ----- Solution 2 -----
const Sol2Score: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O = V(0, 0, 0);
  const A = V(2, 0, 0);
  const B = V(0, 4, 0);
  const Cc = V(0, 0, 6);
  const ax = ease(f, at(scene, 0, 0.35), 18);
  const slide = Math.min(1, Math.max(0, (f - at(scene, 3, 0.05)) / (at(scene, 3, 0.55) - at(scene, 3, 0.05))));
  const leg = slide * 3;
  const pts: Pt[] = [A, B, Cc, A];
  const i = Math.min(2, Math.floor(leg));
  const dot = mix(pts[i], pts[i + 1], leg - i);
  const fillF = ease(f, at(scene, 3, 0.6), 16);
  return (
    <>
      <Stage>
        <Fig tint={[0, 0, 0, 0.0]} ball={0.5} slantFill={0.08 + 0.3 * fillF} lens={ease(f, at(scene, 0, 0.1), 10) * 0.8} letters={[[-44, -34], [32, -36], [-38, -8]]}>
          <Arrow a={O} b={mix(O, V(2.6, 0, 0), ax)} color={FLOOR} opacity={ax} />
          <Arrow a={O} b={mix(O, V(0, 4.7, 0), ax)} color={BWALL} opacity={ax} />
          <Arrow a={O} b={mix(O, V(0, 0, 6.3), ax)} color={SWALL} opacity={ax} />
          <Lab p={[V(2.75, 0, 0)[0] - 30, V(2.75, 0, 0)[1] + 20]} text="x" color={FLOOR} opacity={ax} />
          <Lab p={[V(0, 4.7, 0)[0] + 44, V(0, 4.7, 0)[1] - 30]} text="y" color={BWALL} opacity={ax} />
          <Lab p={[V(0, 0, 6.3)[0] + 44, V(0, 0, 6.3)[1] + 8]} text="z" color={SWALL} opacity={ax} />
          {slide > 0 && slide < 1 && <circle cx={dot[0]} cy={dot[1]} r={14} fill={C.red} stroke="#fff" strokeWidth={3} />}
          <Lab p={[O[0] - 110, O[1] - 50]} text="score 0" size={36} color={C.muted} opacity={ease(f, at(scene, 3, 0.7), 12)} />
        </Fig>
      </Stage>
      <Tag x={V(1, 1.2, 2.2)[0] + 190} y={V(1, 1.2, 2.2)[1] - 70} color={SLANT} start={at(scene, 3, 0.65)}>score 12</Tag>
      <Eq y={170} start={at(scene, 1, 0.35)} size={58} tex="\text{score}=6x+3y+2z" />
      <Eq y={290} start={at(scene, 2, 0.2)} size={54} color={FLOOR} tex="A(2,0,0):\;6\cdot2=12" />
      <Eq y={390} start={at(scene, 2, 0.45)} size={54} color={BWALL} tex="B(0,4,0):\;3\cdot4=12" />
      <Eq y={490} start={at(scene, 2, 0.7)} size={54} color={SWALL} tex="C(0,0,6):\;2\cdot6=12" />
      <Note x={PX} y={260} start={at(scene, 1, 0.6)} fadeAt={at(scene, 2, 0.1)} size={50} color={C.ink}>6 = 12 ÷ 2, 3 = 12 ÷ 4, 2 = 12 ÷ 6</Note>
    </>
  );
};

/** a 6 x 3 x 2 box with its diagonal (own view, so the diagonal is not foreshortened); the legs are walked in turn */
const BoxDiag: React.FC<{ o: number; legs: [number, number, number]; diag: number }> = ({ o, legs, diag }) => {
  const v = mkView(62, 1060, 400, -50, 22);
  const P = (x: number, y: number, z: number) => v(x, y, z);
  const edges: [Pt, Pt][] = [
    [P(0, 0, 0), P(6, 0, 0)], [P(0, 0, 0), P(0, 3, 0)], [P(0, 0, 0), P(0, 0, 2)], [P(6, 0, 0), P(6, 3, 0)], [P(0, 3, 0), P(6, 3, 0)],
    [P(6, 0, 0), P(6, 0, 2)], [P(0, 3, 0), P(0, 3, 2)], [P(6, 3, 0), P(6, 3, 2)], [P(0, 0, 2), P(6, 0, 2)], [P(0, 0, 2), P(0, 3, 2)], [P(6, 0, 2), P(6, 3, 2)], [P(0, 3, 2), P(6, 3, 2)],
  ];
  return (
    <g opacity={o}>
      {edges.map(([a, b], i) => <Seg key={i} a={a} b={b} color={C.ink} width={3} opacity={0.4} />)}
      <Seg a={P(0, 0, 0)} b={P(6, 0, 0)} color={FLOOR} width={9} t={legs[0]} />
      <Seg a={P(6, 0, 0)} b={P(6, 3, 0)} color={BWALL} width={9} t={legs[1]} />
      <Seg a={P(6, 3, 0)} b={P(6, 3, 2)} color={SWALL} width={9} t={legs[2]} />
      <Seg a={P(0, 0, 0)} b={P(6, 3, 2)} color={C.red} width={8} t={diag} />
      <Lab p={[P(3, 0, 0)[0] + 6, P(3, 0, 0)[1] + 40]} text="6" size={52} color={FLOOR} opacity={legs[0]} />
      <Lab p={[P(6, 1.5, 0)[0] + 40, P(6, 1.5, 0)[1] + 8]} text="3" size={52} color={BWALL} opacity={legs[1]} />
      <Lab p={[P(6, 3, 1)[0] + 38, P(6, 3, 1)[1]]} text="2" size={52} color={SWALL} opacity={legs[2]} />
    </g>
  );
};

const Sol2Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = GP(V, R);
  const dir = (k: number): Pt => V(R + (6 * k) / 7, R + (3 * k) / 7, R + (2 * k) / 7);
  const arrow = ease(f, at(scene, 1, 0.3), 16);
  const wd = ((): Pt => {
    const d = dir(1);
    const m = Math.hypot(d[0] - G[0], d[1] - G[1]) || 1;
    return [(d[0] - G[0]) / m, (d[1] - G[1]) / m];
  })();
  const toFace = ease(f, at(scene, 6, 0.1), 18);
  // floor from above and big wall (true size), L2..L3
  const fp = flat(960, 440, 62);
  const wp = flat(1420, 440, 56);
  const o23 = bump(f, at(scene, 2, 0.0), at(scene, 4, 0.0), 12);
  const box = bump(f, at(scene, 1, 0.0), at(scene, 2, 0.0), 12);
  const rowFade = at(scene, 6, 0.0);
  const wallIn = ease(f, at(scene, 3, 0.45), 12);
  return (
    <>
      <Stage>
        <g>
          <Fig ball={0.8} lens={0.7} abc={1} slantFill={0.12}>
            <circle cx={G[0]} cy={G[1]} r={8} fill={BALL} stroke="#fff" strokeWidth={3} opacity={ease(f, at(scene, 0, 0.1), 10)} />
            <Arrow a={G} b={[G[0] + 70 * wd[0] * arrow, G[1] + 70 * wd[1] * arrow]} color={C.red} opacity={arrow} width={7} />
            <Seg a={G} b={dir(R)} color={BALL} width={8} t={toFace} />
          </Fig>
        </g>
        <BoxDiag o={box} legs={[ease(f, at(scene, 1, 0.3), 12), ease(f, at(scene, 1, 0.45), 12), ease(f, at(scene, 1, 0.6), 12)]} diag={ease(f, at(scene, 1, 0.75), 14)} />
        <g opacity={o23}>
          {/* floor from above: x to the right, y up */}
          <polygon points={poly([fp(0, 0), fp(2, 0), fp(0, 4)])} fill={FLOOR} opacity={0.2} />
          <polygon points={poly([fp(0, 0), fp(2, 0), fp(0, 4)])} fill="none" stroke={FLOOR} strokeWidth={6} />
          <Arrow a={fp(0, 0)} b={fp(1.6, 0.8)} color={C.red} width={6} />
          <RightMark p={fp(1.6, 0.8)} a={fp(2, 0)} b={fp(0, 0)} k={18} opacity={ease(f, at(scene, 3, 0.5), 12)} />
          <Lab p={[fp(0, 0)[0] - 22, fp(0, 0)[1] + 24]} text="O" size={40} />
          <Lab p={[fp(2, 0)[0] + 4, fp(2, 0)[1] + 38]} text="A" size={40} />
          <Lab p={[fp(0, 4)[0] - 26, fp(0, 4)[1] - 6]} text="B" size={40} />
          {/* big wall: y to the right, z up */}
          <g opacity={wallIn}>
          <polygon points={poly([wp(0, 0), wp(4, 0), wp(0, 6)])} fill={BWALL} opacity={0.15} />
          <polygon points={poly([wp(0, 0), wp(4, 0), wp(0, 6)])} fill="none" stroke={BWALL} strokeWidth={6} />
          <g>
            <Arrow a={wp(0, 0)} b={wp(2.769, 1.846)} color={C.red} width={6} />
            <RightMark p={wp(2.769, 1.846)} a={wp(4, 0)} b={wp(0, 0)} k={18} />
            <Lab p={[wp(0, 0)[0] - 22, wp(0, 0)[1] + 24]} text="O" size={40} />
            <Lab p={[wp(4, 0)[0] + 4, wp(4, 0)[1] + 38]} text="B" size={40} />
            <Lab p={[wp(0, 6)[0] - 4, wp(0, 6)[1] - 30]} text="C" size={40} />
          </g>
          </g>
        </g>
      </Stage>
      <TexAt x={1250} y={140} tex="\text{the walk: }6\times3\times2" size={48} color={C.red} opacity={box} />
      <TexAt x={1250} y={400} tex="\text{slope }\dfrac12" size={50} color={C.red} opacity={o23 * ease(f, at(scene, 2, 0.4), 12)} />
      <TexAt x={1235} y={250} tex="AB:\ -2" size={50} color={FLOOR} opacity={o23 * ease(f, at(scene, 2, 0.6), 12)} />
      <TexAt x={1760} y={150} tex="\text{slope }\dfrac23" size={50} color={C.red} opacity={ease(f, at(scene, 3, 0.65), 12) * o23} />
      <TexAt x={1760} y={275} tex="BC:\ -\dfrac32" size={50} color={BWALL} opacity={ease(f, at(scene, 3, 0.65), 12) * o23} />
      <Eq y={600} start={at(scene, 3, 0.35)} fadeAt={at(scene, 4, 0.0)} size={52} tex="\dfrac12\cdot(-2)=-1" color={C.red} />
      <Note x={PX} y={730} start={at(scene, 3, 0.7)} fadeAt={at(scene, 4, 0.0)} size={36}>going up keeps the right angle: AB is flat</Note>
      <Eq y={510} start={at(scene, 0, 0.35)} fadeAt={at(scene, 6, 0.0)} size={56} tex="6r+3r+2r=11r" />
      <Eq y={600} start={at(scene, 4, 0.3)} fadeAt={rowFade} size={46} tex="6\cdot6+3\cdot3+2\cdot2=36+9+4=49" />
      <Eq y={690} start={at(scene, 5, 0.2)} fadeAt={rowFade} size={52} tex="\sqrt{6^2+3^2+2^2}=\sqrt{49}=7" />
      <Eq y={780} start={at(scene, 5, 0.7)} fadeAt={rowFade} size={52} tex="49\div7=7\ \text{points per unit}" />
      <Eq y={520} start={at(scene, 6, 0.4)} size={56} tex="11r+7r=12" />
      <Eq y={610} start={at(scene, 7, 0.1)} size={56} tex="18r=12" />
      <Eq y={690} start={at(scene, 7, 0.4)} size={56} tex="r=\dfrac{12}{18}=\dfrac23" box={BALL} />
      <Tag x={G[0] + 170} y={G[1] - 330} color={BALL} start={at(scene, 6, 0.35)}>+7r</Tag>
      <Answer x={1700} y={640} value="B" start={at(scene, 7, 1.0) - 2} chime={CHIME} />
    </>
  );
};

const Sol2When: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = ease(f, at(scene, 0, 0.05), 14);
  const c2 = ease(f, at(scene, 0, 0.5), 14);
  return (
    <>
      <Stage>
        <rect x={150} y={190} width={780} height={560} rx={36} fill={C.card} opacity={c1} />
        <rect x={990} y={190} width={780} height={560} rx={36} fill={C.card} opacity={c2} />
        <g opacity={c1}>
          <Seg a={[470, 610]} b={[690, 610]} color={FLOOR} width={9} />
          <Seg a={[470, 610]} b={[470, 400]} color={SWALL} width={9} />
          <Seg a={[470, 610]} b={[370, 690]} color={BWALL} width={9} />
          <RightMark p={[470, 610]} a={[610, 610]} b={[470, 520]} k={26} />
          <RightMark p={[470, 610]} a={[470, 520]} b={[420, 650]} k={26} />
          <RightMark p={[470, 610]} a={[420, 650]} b={[610, 610]} k={26} />
        </g>
        <g opacity={c2}>
          <polygon points={poly([[1270, 690], [1610, 640], [1660, 620], [1370, 620]])} fill={FLOOR} opacity={0.25} stroke={FLOOR} strokeWidth={5} />
          <Seg a={[1270, 690]} b={[1465, 390]} color={C.ink} width={4} />
          <Seg a={[1610, 640]} b={[1465, 390]} color={C.ink} width={4} />
          <Seg a={[1660, 620]} b={[1465, 390]} color={C.ink} width={4} />
          <Seg a={[1370, 620]} b={[1465, 390]} color={C.ink} width={4} opacity={0.4} dash="10 8" />
          <circle cx={1465} cy={580} r={62} fill={BALL} opacity={0.3} stroke={BALL} strokeWidth={6} />
        </g>
      </Stage>
      <Text x={540} y={210} w={700} size={44} weight={800} align="center" style={{ opacity: c1 }}>3 right angles at a corner</Text>
      <Text x={540} y={290} w={700} size={52} weight={900} color={BALL} align="center" style={{ opacity: c1 }}>Solution 2</Text>
      <Text x={1380} y={210} w={700} size={44} weight={800} align="center" style={{ opacity: c2 }}>ball touches every face</Text>
      <Text x={1380} y={290} w={700} size={52} weight={900} color={BALL} align="center" style={{ opacity: c2 }}>Solution 1</Text>
    </>
  );
};

// ----- Traps -----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const side = bump(f, 0, at(scene, 2, 0.0), 12);
  const sc = ease(f, at(scene, 3, 0.0), 14);
  const boxO = bump(f, at(scene, 3, 0.0), at(scene, 5, 0.0), 12);
  const solid = bump(f, at(scene, 2, 0.0), at(scene, 3, 0.0), 12);
  const areas = ease(f, at(scene, 5, 0.0), 12);
  const c3 = ease(f, at(scene, 6, 0.3), 10);
  const mid3 = (a: Pt, b: Pt, c: Pt): Pt => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
  const cents: Pt[] = [mid3(V(0, 0, 0), V(2, 0, 0), V(0, 4, 0)), mid3(V(0, 0, 0), V(2, 0, 0), V(0, 0, 6)), mid3(V(0, 0, 0), V(0, 4, 0), V(0, 0, 6)), mid3(V(2, 0, 0), V(0, 4, 0), V(0, 0, 6))];
  const shiftA: Pt[] = [[0, 0], [-50, 0], [75, 0], [0, -25]];
  const marks: Record<number, 'red' | 'green'> = {};
  if (f >= at(scene, 1, 0.55)) [2, 3, 4].forEach((i) => (marks[i] = 'red'));
  if (f >= at(scene, 5, 0.9)) marks[0] = 'red';
  // side view: wall at x=300, A at x=300+2*130
  const wallX = 260;
  const u = 140;
  const baseY = 700;
  const rad = 92; // 2r = 184 wide, shown a bit smaller than 2 units (280)
  const boxV = mkView(72, 330, 730);
  const g = (a: number) => (a > 0 ? a : 0);
  void g;
  const bo = (a: Pt, b: Pt) => <Seg key={`${a}${b}`} a={a} b={b} color={C.ink} width={3.5} opacity={0.65} />;
  const bp = (x: number, y: number, z: number) => boxV(x, y, z);
  const boxEdges: [Pt, Pt][] = [
    [bp(2, 0, 0), bp(2, 4, 0)], [bp(0, 4, 0), bp(2, 4, 0)], [bp(2, 0, 0), bp(2, 0, 6)], [bp(0, 4, 0), bp(0, 4, 6)], [bp(2, 4, 0), bp(2, 4, 6)],
    [bp(0, 0, 6), bp(2, 0, 6)], [bp(0, 0, 6), bp(0, 4, 6)], [bp(2, 0, 6), bp(2, 4, 6)], [bp(0, 4, 6), bp(2, 4, 6)],
  ];
  return (
    <>
      <Stage>
        <g opacity={side}>
          <line x1={wallX} y1={230} x2={wallX} y2={baseY} stroke={BWALL} strokeWidth={14} strokeLinecap="round" />
          <line x1={wallX + 2 * u} y1={230} x2={wallX + 2 * u} y2={baseY} stroke={C.ink} strokeWidth={4} strokeDasharray="12 9" />
          <line x1={wallX - 60} y1={baseY} x2={wallX + 2 * u + 80} y2={baseY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <circle cx={wallX + rad} cy={baseY - rad} r={rad} fill={BALL} opacity={0.3} stroke={BALL} strokeWidth={6} />
          <circle cx={wallX + 2 * u} cy={baseY} r={9} fill={C.ink} />
          <Seg a={[wallX, 190]} b={[wallX + 2 * u, 190]} color={C.ink} width={5} />
          <Seg a={[wallX, 180]} b={[wallX, 200]} color={C.ink} width={5} />
          <Seg a={[wallX + 2 * u, 180]} b={[wallX + 2 * u, 200]} color={C.ink} width={5} />
          <Lab p={[wallX + u, 155]} text="2" size={52} />
          <Seg a={[wallX, baseY - 2 * rad - 30]} b={[wallX + 2 * rad, baseY - 2 * rad - 30]} color={BALL} width={5} />
          <Lab p={[wallX + rad, baseY - 2 * rad - 66]} text="2r" size={52} color={BALL} />
          <Lab p={[wallX + 2 * u, baseY + 44]} text="A" size={44} />
          <Lab p={[wallX, baseY + 44]} text="big wall" size={36} color={BWALL} />
        </g>
        <g opacity={solid}>
          <Fig ball={0} lens={0} names={1} slantFill={0.04} abc={0.3} />
          <Seg a={V(2, 0, 0)} b={V(0, 4, 0)} color={SLANT} width={8} />
          <Seg a={V(0, 4, 0)} b={V(0, 0, 6)} color={SLANT} width={8} />
          <Seg a={V(0, 0, 6)} b={V(2, 0, 0)} color={SLANT} width={8} />
        </g>
        <g opacity={areas}>
          <Fig ball={0.4} lens={0} tint={[0.14, 0.14, 0.14, 0.1]}>
            {cents.map((c, i) => (
              <Lab key={i} p={[c[0] + shiftA[i][0], c[1] + shiftA[i][1]]} text={i === 3 ? '22?' : ['4', '6', '12'][i]} color={i === 3 ? C.red : FACES[i]} size={64} opacity={i === 3 ? areas * (1 - c3) : areas} />
            ))}
            <Lab p={[cents[3][0] + shiftA[3][0], cents[3][1] + shiftA[3][1]]} text="14" color={SLANT} size={64} opacity={c3} />
          </Fig>
        </g>
        <g opacity={boxO}>
          <Fig v={boxV} ball={0} lens={0} names={0} rt={0} slantFill={0.06} abc={1} bold={0.8} />
          {boxEdges.map(([a, b], i) => bo(a, b))}
          <Seg a={bp(0, 0, 6)} b={bp(2, 0, 6)} color={C.ink} width={3.5} />
        </g>
      </Stage>
      <ChoiceRow start={() => 0} y={140} marks={marks} />
      <Eq y={310} start={at(scene, 1, 0.1)} fadeAt={at(scene, 2, 0.0)} size={56} color={BALL} tex="2r<2" />
      <Eq y={410} start={at(scene, 1, 0.35)} fadeAt={at(scene, 2, 0.0)} size={62} color={BALL} tex="r<1" box={BALL} />
      <Eq y={310} start={at(scene, 2, 0.35)} fadeAt={at(scene, 4, 0.0)} size={50} color={C.red} tex="\dfrac13\cdot r\cdot(4+6+12)=8" />
      <Eq y={440} start={at(scene, 2, 0.55)} fadeAt={at(scene, 4, 0.0)} size={50} color={C.red} tex="22r=24,\ r=\dfrac{12}{11}" />
      <Note x={PX} y={580} start={at(scene, 2, 0.7)} fadeAt={at(scene, 4, 0.0)} color={C.red} size={40}>the slanted face is missing</Note>
      <Eq y={670} start={at(scene, 3, 0.6)} fadeAt={at(scene, 4, 0.0)} size={52} tex="48\div6=8" />
      <Eq y={310} start={at(scene, 4, 0.3)} fadeAt={at(scene, 5, 0.0)} size={50} color={C.red} tex="\dfrac{48}{3}=16,\ r=\dfrac{3\cdot16}{36}=\dfrac43" />
      <Eq y={470} start={at(scene, 4, 0.7)} fadeAt={at(scene, 5, 0.0)} size={50} color={C.red} tex="\dfrac{48}{2}=24,\ r=\dfrac{3\cdot24}{36}=2" />
      <Eq y={310} start={at(scene, 5, 0.2)} fadeAt={at(scene, 6, 0.0)} size={50} color={C.red} tex="\text{slanted}=4+6+12=\cancel{22}" />
      <Eq y={400} start={at(scene, 5, 0.5)} fadeAt={at(scene, 6, 0.0)} size={50} color={C.red} tex="\text{surface}=22+22=44" />
      <Eq y={500} start={at(scene, 5, 0.75)} fadeAt={at(scene, 6, 0.0)} size={50} color={C.red} tex="r=\dfrac{24}{44}=\dfrac{6}{11}" />
      <Eq y={400} start={at(scene, 6, 0.4)} size={64} color={C.green} tex="4^2+6^2+12^2=14^2" box={C.green} />
      <Note x={PX} y={540} start={at(scene, 6, 0.6)} color={C.green} size={44}>squares add, not the areas</Note>
      {sc > 5 && <div />}
    </>
  );
};

// ----- Variant -----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (n: number) => ease(f, at(scene, 0, n), 10);
  return (
    <>
      <Stage>
        <Fig v={VV} dims={[2, 2, 4]} rad={rr} lens={[t(0.55), t(0.62), t(0.72)]} rt={t(0.4)} />
      </Stage>
      <Note x={PX} y={300} start={4} color={C.ink} size={56}>Your turn!</Note>
      <Note x={PX} y={400} start={at(scene, 0, 0.5)} color={C.muted} size={46}>edges 2, 2 and 4</Note>
    </>
  );
};

const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = (a: number, b: number) => bump(f, a, b, 10);
  const done = at(scene, 4, 1.0) - 2;
  return (
    <>
      <Stage>
        <Fig v={VV} dims={[2, 2, 4]} rad={rr} tint={[0.12 + 0.3 * hl(at(scene, 0, 0.1), at(scene, 1, 0.0)), 0.12 + 0.3 * hl(at(scene, 1, 0.1), at(scene, 2, 0.0)), 0.12 + 0.3 * hl(at(scene, 1, 0.3), at(scene, 2, 0.0)), 0.1 + 0.3 * hl(at(scene, 2, 0.5), at(scene, 3, 0.0))]} lens={1} ball={0.8} />
      </Stage>
      <Eq y={130} start={at(scene, 0, 0.2)} size={48} color={FLOOR} tex="\dfrac12\cdot2\cdot2=2" />
      <Eq y={130} x={1400} start={at(scene, 0, 0.6)} size={48} tex="\dfrac13\cdot2\cdot4=\dfrac83" />
      <Eq y={275} start={at(scene, 1, 0.25)} size={48} color={SWALL} tex="\dfrac12\cdot2\cdot4=4\ \text{(both walls)}" />
      <Eq y={415} start={at(scene, 2, 0.2)} size={46} tex="2^2+4^2+4^2=4+16+16=36=6^2" />
      <Eq y={495} start={at(scene, 3, 0.3)} size={50} tex="2+4+4+6=16" />
      <Eq y={570} start={at(scene, 4, 0.1)} size={48} tex="\dfrac13\cdot r\cdot16=\dfrac83" />
      <Eq y={705} start={at(scene, 4, 0.55)} size={52} tex="16r=8,\ r=\dfrac12" color={C.green} box={C.green} />
      <ChimeAt start={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0.0));
  const l = [0, 1, 2, 3].map((i) => ease(f, at(scene, 0, 0.1 + 0.08 * i), 12));
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Fig lines={l} ball={1} lens={0} />
        </Stage>
        <Eq y={200} start={at(scene, 0, 0.3)} size={56} tex="\text{volume}=\dfrac13\cdot r\cdot\text{surface area}" box={BALL} />
        <SqRow x={PX} y={400} start={at(scene, 1, 0.1)} nums={['4', '6', '12', '14']} />
        <Tag x={PX + 400} y={600} color={SLANT} start={at(scene, 1, 0.5)}>three right angles at one corner</Tag>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-split': Sol1Split,
  'sol1-numbers': Sol1Numbers,
  'sol1-slant': Sol1Slant,
  'sol1-solve': Sol1Solve,
  'sol2-score': Sol2Score,
  'sol2-walk': Sol2Walk,
  'sol2-when': Sol2When,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-25-ball-in-2-4-6-corner-thumb`): the corner and its ball, labels 2, 4, 6. No 14, no fractions, no choices.
const TV = mkView(98, 330, 640);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How Big', <span key="a">Is <span style={{ color: C.red }}>It?</span></span>]}>
    <svg viewBox="170 10 520 750" style={{ width: '100%', height: '100%' }}>
      <Fig v={TV} tint={[0.3, 0.3, 0.3, 0.2]} bold={1.4} lens={1} slantFill={0.15} />
    </svg>
  </ThumbFrame>
);
