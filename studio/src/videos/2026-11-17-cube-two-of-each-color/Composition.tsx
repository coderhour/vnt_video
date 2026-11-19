import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-11-17-cube-two-of-each-color';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- cube maths (matches verify.py: U top, D bottom, F front, K back, L left, R right) ----------

type Face = 'U' | 'D' | 'F' | 'K' | 'L' | 'R';
type Col = 'r' | 'w' | 'b' | 'g';
type Paint = Partial<Record<Face, Col>>;
type V3 = [number, number, number];
type Mat = number[][];
type Turn = { axis: V3; deg: number };

const FACES: Face[] = ['U', 'D', 'F', 'K', 'L', 'R'];
const N: Record<Face, V3> = { U: [0, 0, 1], D: [0, 0, -1], F: [0, -1, 0], K: [0, 1, 0], L: [-1, 0, 0], R: [1, 0, 0] };
const TAN: Record<Face, [V3, V3]> = {
  U: [[1, 0, 0], [0, 1, 0]], D: [[1, 0, 0], [0, 1, 0]],
  F: [[1, 0, 0], [0, 0, 1]], K: [[1, 0, 0], [0, 0, 1]],
  L: [[0, 1, 0], [0, 0, 1]], R: [[0, 1, 0], [0, 0, 1]],
};
const NAME: Record<Face, string> = { U: 'top', D: 'bottom', F: 'front', K: 'back', L: 'left', R: 'right' };
const PC: Record<Col, string> = { r: '#e5484d', w: '#ffffff', b: '#3e63dd', g: '#2b9a66' };
const GREY = '#e9ecef';
const I3: Mat = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

const rod = (axis: V3, deg: number): Mat => {
  const l = Math.hypot(...axis);
  const [x, y, z] = axis.map((a) => a / l);
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  return [
    [t * x * x + c, t * x * y - s * z, t * x * z + s * y],
    [t * x * y + s * z, t * y * y + c, t * y * z - s * x],
    [t * x * z - s * y, t * y * z + s * x, t * z * z + c],
  ];
};
const rotV = (m: Mat, v: V3): V3 => [0, 1, 2].map((i) => m[i][0] * v[0] + m[i][1] * v[1] + m[i][2] * v[2]) as V3;
const faceOf = (v: V3): Face => FACES.find((f) => N[f].every((c, i) => Math.abs(c - v[i]) < 1e-6))!;

const SPIN: Turn = { axis: [0, 0, 1], deg: 90 }; // front -> right -> back -> left
const SPIN_BACK: Turn = { axis: [0, 0, 1], deg: -90 };
const HALF_EDGE: Turn = { axis: [0, 1, 1], deg: 180 }; // about the bottom-front / top-back midpoints
const HALF_Y: Turn = { axis: [0, 1, 0], deg: 180 }; // about the front-back axis
const THIRD: Turn = { axis: [1, -1, 1], deg: 120 }; // top -> front -> right around a corner

const turnPaint = (paint: Paint, t: Turn): Paint => {
  const m = rod(t.axis, t.deg);
  const out: Paint = {};
  for (const f of FACES) {
    const c = paint[f];
    if (c) out[faceOf(rotV(m, N[f]).map(Math.round) as V3)] = c;
  }
  return out;
};

const P = (s: string): Paint => Object.fromEntries(s.split(' ').filter(Boolean).map((t) => [t[0], t[2]])) as Paint;
const mix = (...ps: Paint[]): Paint => Object.assign({}, ...ps);

/** The last value whose start frame has passed. */
const seq = <T,>(f: number, steps: [number, T][]): T => {
  let cur = steps[0][1];
  for (const [t, v] of steps) if (f >= t) cur = v;
  return cur;
};

type Anim = { turn: Turn; p: number };
/** A real rotation of the 3D cube from t0 over dur frames; the colours move to their new faces when it ends. */
const turnState = (f: number, t0: number, dur: number, before: Paint, turn: Turn): { paint: Paint; anim?: Anim } => {
  if (f < t0) return { paint: before };
  if (f < t0 + dur) return { paint: before, anim: { turn, p: ease(f, t0, dur) } };
  return { paint: turnPaint(before, turn) };
};

// ---------- 3D cube (oblique view: top, front, right solid; the rest on the net) ----------

const TH = (-35 * Math.PI) / 180;
const PH = (30 * Math.PI) / 180;
const proj = (p: V3, cx: number, cy: number, L: number): V3 => {
  const x1 = p[0] * Math.cos(TH) - p[1] * Math.sin(TH);
  const y1 = p[0] * Math.sin(TH) + p[1] * Math.cos(TH);
  return [cx + x1 * L, cy - (p[2] * Math.cos(PH) + y1 * Math.sin(PH)) * L, -y1 * Math.cos(PH) + p[2] * Math.sin(PH)];
};

type Corner = { p: V3; c: string; o?: number };
const Cube3D: React.FC<{
  cx: number;
  cy: number;
  L: number;
  paint: Paint;
  anim?: Anim;
  hl?: Partial<Record<Face, string>>;
  explode?: Partial<Record<Face, number>>;
  axis?: number;
  corners?: Corner[];
  o?: number;
}> = ({ cx, cy, L, paint, anim, hl = {}, explode = {}, axis = 0, corners = [], o = 1 }) => {
  if (o <= 0) return null;
  const M = anim ? rod(anim.turn.axis, anim.turn.deg * anim.p) : I3;
  const sw = Math.max(3, L * 0.018);
  const items = FACES.map((face) => {
    const n = rotV(M, N[face]);
    const nd = proj(n, 0, 0, 1)[2];
    const ex = explode[face] ?? 0;
    const [u, v] = TAN[face];
    const c = N[face].map((x) => x * (0.5 + ex));
    const pts = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => {
      const q: V3 = [c[0] + 0.5 * (a * u[0] + b * v[0]), c[1] + 0.5 * (a * u[1] + b * v[1]), c[2] + 0.5 * (a * u[2] + b * v[2])];
      const r = proj(rotV(M, q), cx, cy, L);
      return [r[0], r[1]];
    });
    return { face, nd, ex, pts };
  })
    .filter((i) => i.nd > 0.001 || i.ex > 0)
    .sort((a, b) => a.nd - b.nd);
  const d = (pts: number[][]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
  const ends = [proj(rotV(I3, [0, -0.75, -0.75]), cx, cy, L), proj(rotV(I3, [0, 0.75, 0.75]), cx, cy, L)];
  return (
    <g opacity={o}>
      {items.map(({ face, nd, ex, pts }) => {
        const col = paint[face];
        return (
          <g key={face}>
            <path d={d(pts)} fill={col ? PC[col] : GREY} stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={ex > 0 && nd <= 0.001 ? `${sw * 2.5} ${sw * 1.8}` : undefined} />
            {hl[face] && nd > 0.001 && <path d={d(pts)} fill="none" stroke={hl[face]} strokeWidth={sw * 2} strokeLinejoin="round" />}
          </g>
        );
      })}
      {axis > 0 && (
        <g opacity={axis}>
          <line x1={ends[0][0]} y1={ends[0][1]} x2={ends[1][0]} y2={ends[1][1]} stroke={C.violet} strokeWidth={sw * 1.5} strokeDasharray={`${sw * 3} ${sw * 2}`} strokeLinecap="round" />
          <circle cx={ends[0][0]} cy={ends[0][1]} r={sw * 1.6} fill={C.violet} />
          <circle cx={ends[1][0]} cy={ends[1][1]} r={sw * 1.6} fill={C.violet} />
        </g>
      )}
      {corners.map((k, i) => {
        const r = proj(rotV(M, k.p), cx, cy, L);
        return <circle key={i} cx={r[0]} cy={r[1]} r={L * 0.085} fill="none" stroke={k.c} strokeWidth={sw * 1.8} opacity={k.o ?? 1} />;
      })}
    </g>
  );
};

// ---------- the net (cross) ----------

const NETPOS: Record<Face, [number, number]> = { U: [0, -1], L: [-1, 0], F: [0, 0], R: [1, 0], K: [2, 0], D: [0, 1] };
const GAP = 6 / 130;
type NHL = Partial<Record<Face, { c: string; dash?: boolean; o?: number }>>;
const SHAPE: Record<Face, 'c' | 't' | 's'> = { U: 'c', D: 'c', F: 't', K: 't', L: 's', R: 's' };

const Net: React.FC<{
  ox: number;
  oy: number;
  s: number;
  paint: Paint;
  hl?: NHL;
  marks?: number;
  pin?: number;
  q?: boolean;
  o?: number;
}> = ({ ox, oy, s, paint, hl = {}, marks = 0, pin = 0, q = true, o = 1 }) => {
  const p = s * (1 + GAP);
  return (
    <g opacity={o}>
      {FACES.map((face) => {
        const x = ox + NETPOS[face][0] * p;
        const y = oy + NETPOS[face][1] * p;
        const col = paint[face];
        const dark = col === 'r' || col === 'b' || col === 'g';
        const h = hl[face];
        const m = s * 0.14;
        const mx = x + s * 0.74, my = y + s * 0.74;
        return (
          <g key={face}>
            <rect x={x} y={y} width={s} height={s} rx={s * 0.06} fill={col ? PC[col] : GREY} stroke="#c9ced6" strokeWidth={Math.max(1.5, s * 0.025)} />
            {s >= 70 && <text x={x + s * 0.07} y={y + s * 0.22} fontFamily={NUNITO} fontWeight={700} fontSize={Math.max(22, s * 0.2)} fill={dark ? 'rgba(255,255,255,0.85)' : '#8a91a0'}>{NAME[face]}</text>}
            {!col && q && s >= 60 && <text x={x + s / 2} y={y + s * 0.58} fontFamily={NUNITO} fontWeight={900} fontSize={s * 0.5} fill="#b4bac6" textAnchor="middle">?</text>}
            {marks > 0 && (
              <g opacity={marks} fill={C.violet}>
                {SHAPE[face] === 'c' && <circle cx={mx} cy={my} r={m} />}
                {SHAPE[face] === 't' && <path d={`M ${mx} ${my - m * 1.15} L ${mx + m * 1.1} ${my + m * 0.9} L ${mx - m * 1.1} ${my + m * 0.9} Z`} />}
                {SHAPE[face] === 's' && <rect x={mx - m} y={my - m} width={m * 2} height={m * 2} />}
              </g>
            )}
            {h && <rect x={x} y={y} width={s} height={s} rx={s * 0.06} fill="none" stroke={h.c} strokeWidth={Math.max(3, s * 0.06)} strokeDasharray={h.dash ? `${s * 0.1} ${s * 0.07}` : undefined} opacity={h.o ?? 1} />}
          </g>
        );
      })}
      {pin > 0 && (() => {
        const x = ox + NETPOS.D[0] * p + s * 0.72, y = oy + NETPOS.D[1] * p + s * 0.42;
        return (
          <g opacity={pin} transform={`translate(0 ${(1 - pin) * -20})`}>
            <line x1={x} y1={y} x2={x - s * 0.1} y2={y + s * 0.3} stroke={C.ink} strokeWidth={s * 0.04} strokeLinecap="round" />
            <circle cx={x} cy={y} r={s * 0.12} fill={C.amber} stroke={C.ink} strokeWidth={s * 0.03} />
          </g>
        );
      })()}
    </g>
  );
};

const Ring: React.FC<{ cx: number; cy: number; r?: number; c?: string }> = ({ cx, cy, r = 20, c = C.violet }) => <circle cx={cx} cy={cy} r={r} fill="none" stroke={c} strokeWidth={6} />;

// ---------- the main figure: 3D cube + net, always in sync ----------

type MainP = {
  paint: Paint;
  anim?: Anim;
  hl?: Partial<Record<Face, string>>;
  nhl?: NHL;
  marks?: number;
  pin?: number;
  explode?: Partial<Record<Face, number>>;
  axis?: number;
  corners?: Corner[];
  cx?: number; cy?: number; L?: number;
  ox?: number; oy?: number; s?: number;
  o?: number;
};
const Main: React.FC<MainP> = ({ paint, anim, hl, nhl, marks, pin, explode, axis, corners, cx = 500, cy = 440, L = 290, ox = 1150, oy = 330, s = 130, o = 1 }) => (
  <g opacity={o}>
    <Cube3D cx={cx} cy={cy} L={L} paint={paint} anim={anim} hl={hl} explode={explode} axis={axis} corners={corners} />
    <Net ox={ox} oy={oy} s={s} paint={paint} hl={nhl} marks={marks} pin={pin} />
  </g>
);
const QMAIN = { cx: 430, cy: 610, L: 175, ox: 1062, oy: 572, s: 78 }; // small figure under the question card
const BMAIN = { cx: 480, cy: 400, L: 232 }; // cube at 0.8 scale (net stays at the default spot)

// ---------- chips: a mini cube + mini net on a white card ----------

const CHIP_W = 206;
const Chip: React.FC<{ x: number; y: number; paint: Paint; o?: number; dy?: number; ring?: string }> = ({ x, y, paint, o = 1, dy = 0, ring }) => {
  if (o <= 0) return null;
  const s = 24;
  const p = s * (1 + GAP);
  return (
    <g transform={`translate(${x} ${y + dy})`} opacity={o}>
      <rect width={CHIP_W} height={100} rx={18} fill="#fff" stroke={ring ?? 'none'} strokeWidth={ring ? 5 : 0} style={{ filter: 'drop-shadow(0 4px 10px rgba(30,40,80,0.10))' }} />
      <Cube3D cx={46} cy={52} L={50} paint={paint} />
      <Net ox={96 + p} oy={50 + p - (2 * p + s) / 2} s={s} paint={paint} q={false} />
    </g>
  );
};

const Mini: React.FC<{ x: number; y: number; s: number; paint: Paint; o?: number; hl?: NHL }> = ({ x, y, s, paint, o = 1, hl }) => {
  const p = s * (1 + GAP);
  return <Net ox={x + p} oy={y + p} s={s} paint={paint} q={false} o={o} hl={hl} />;
};

// ---------- small HTML helpers ----------

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, start, size = 60, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const st = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...st, opacity: (st.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; kind: 'x' | 'ok'; o?: number; size?: number }> = ({ x, y, kind, o = 1, size = 60 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: kind === 'x' ? C.red : C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      {kind === 'x' ? '✗' : '✓'}
    </div>
  );

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; ring?: string; o?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, start, ring, o = 1, children, style }) => {
  const f = useCurrentFrame();
  const st = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 8px 26px rgba(30,40,80,0.09)', border: ring ? `5px solid ${ring}` : '5px solid transparent', boxSizing: 'border-box', ...st, opacity: (st.opacity as number) * o, ...style }}>
      {children}
    </div>
  );
};

const Swatch: React.FC<{ c: Col; size?: number }> = ({ c, size = 40 }) => (
  <span style={{ display: 'inline-block', width: size, height: size, borderRadius: '50%', background: PC[c], border: `3px solid ${c === 'w' ? '#c9ced6' : PC[c]}`, boxSizing: 'border-box', verticalAlign: 'middle' }} />
);

const SwPill: React.FC<{ x: number; y: number; c: Col; label: string; start: number; size?: number }> = ({ x, y, c, label, start, size = 40 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 12, background: C.card, borderRadius: 999, padding: '8px 24px 8px 14px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Swatch c={c} size={size * 0.9} />
      {label}
    </div>
  );
};

const Icon: React.FC<{ x: number; y: number; kind: 'spin' | 'half'; start: number; cross?: number; size?: number; o?: number }> = ({ x, y, kind, start, cross = 0, size = 80, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="-40 -40 80 80" style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      <path d="M -22 -4 A 24 24 0 1 1 -8 22" fill="none" stroke={C.violet} strokeWidth={7} strokeLinecap="round" />
      <path d="M -34 -6 L -22 -20 L -10 -6 Z" fill={C.violet} />
      {kind === 'half' && <text x={0} y={7} fontFamily={NUNITO} fontWeight={900} fontSize={22} textAnchor="middle" fill={C.violet}>180</text>}
      {cross > 0 && (
        <g stroke={C.red} strokeWidth={8} strokeLinecap="round" opacity={cross}>
          <line x1={-34} y1={-34} x2={34} y2={34} />
          <line x1={34} y1={-34} x2={-34} y2={34} />
        </g>
      )}
    </svg>
  );
};

/** Answer choices row; `mark` sets a state per choice ('x' trap, 'ok' correct). */
const CH = ['3', '4', '6', '8', '15'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; mark?: (i: number) => number; ok?: number; okAt?: number; size?: number; dim?: boolean }> = ({ x, y, start, mark = () => 0, ok = -1, okAt = 0, size = 44, dim = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const w = i === ok ? ease(f, okAt, 12) : 0;
        const m = mark(i);
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: w > 0 ? C.green : C.card, color: w > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: w > 0 ? '0 10px 26px rgba(33,196,93,0.4)' : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.1 * w})`, opacity: ease(f, start(i), 10) * (dim && w === 0 && m === 0 ? 0.6 : 1) }}>
            <span style={{ color: w > 0 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            <Badge x={size * 1.9} y={-size * 0.5} kind="x" o={m} size={size * 0.9} />
          </div>
        );
      })}
    </div>
  );
};

const QUESTION = (f: number, on: [number, number, number]) => (
  <>
    Each face of a cube is painted <Mark on={on[0]}>red, white or blue</Mark>, with <Mark on={on[1]}>exactly two faces of each color</Mark>. Two cubes are the same if one can be{' '}
    <Mark on={on[2]}>turned to look exactly like the other</Mark>. How many different cubes are possible?
  </>
);

const EX = P('U:r D:w F:r K:b L:w R:b'); // an example painting
void clamp;

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = 240;
  return (
    <>
      <Stage>
        <Cube3D cx={480} cy={410} L={L} paint={P('U:r D:r')} explode={{ D: 0.55 }} />
        <Cube3D cx={1440} cy={410} L={L} paint={P('U:r F:r')} />
      </Stage>
      <Pill x={480 - 150} y={150} color={C.violet} style={{ width: 300, textAlign: 'center', padding: '10px 0', ...fadeUp(f, at(scene, 0, 0.1)) }}>opposite</Pill>
      <Pill x={1440 - 150} y={150} color={C.violet} style={{ width: 300, textAlign: 'center', padding: '10px 0', ...fadeUp(f, at(scene, 0, 0.48)) }}>touching</Pill>
      <Text x={960} y={340} w={460} size={50} weight={900} align="center" style={{ lineHeight: 1.2 }}>Which gives<br />more cubes?</Text>
      {[480, 1440].map((x) => (
        <Text key={x} x={x} y={730} w={400} size={56} weight={900} align="center" color={C.muted}>? cubes</Text>
      ))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on: [number, number, number] = [at(scene, 1, 0.4), at(scene, 2, 0.2), at(scene, 3, 0.25)];
  const fill = seq(f, [
    [0, {} as Paint],
    [at(scene, 2, 0.2), P('U:r F:r')],
    [at(scene, 2, 0.45), P('U:r F:r D:w L:w')],
    [at(scene, 2, 0.7), EX],
  ]);
  const st = turnState(f, at(scene, 3, 0.55), 26, fill, SPIN);
  const sw = (i: number) => ease(f, at(scene, 1, 0.45 + i * 0.12), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 130, width: 1680, background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        {QUESTION(f, on)}
      </div>
      <Stage>
        <Main {...QMAIN} paint={st.paint} anim={st.anim} />
        {(['r', 'w', 'b'] as Col[]).map((c, i) => (
          <circle key={c} cx={1500 + i * 100} cy={580} r={36 * sw(i)} fill={PC[c]} stroke={c === 'w' ? '#c9ced6' : PC[c]} strokeWidth={4} />
        ))}
      </Stage>
      {[0, 1, 2].map((i) => (
        <Text key={i} x={1500 + i * 100} y={630} w={100} size={46} weight={900} align="center" color={C.muted} style={{ opacity: ease(f, at(scene, 2, 0.5 + i * 0.12), 10) }}>×2</Text>
      ))}
      <ChoiceRow x={620} y={768} size={40} start={(i) => at(scene, 4, 0.5 + i * 0.1)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = EX;
  const B = turnPaint(EX, SPIN);
  const l1 = fadeTo(f, at(scene, 1, 0.0), 0, 10);
  return (
    <>
      <Stage>
        <Main paint={A} />
        <Chip x={100} y={676} paint={A} o={ease(f, at(scene, 1, 0.1), 12)} />
        <Chip x={430} y={676} paint={B} o={ease(f, at(scene, 1, 0.2), 12)} />
      </Stage>
      <div style={{ opacity: l1 }}>
        <Pill x={100} y={690} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.05)), fontSize: 44 }}>6 faces</Pill>
        <SwPill x={340} y={686} c="r" label="2 red" start={at(scene, 0, 0.3)} />
        <SwPill x={590} y={686} c="w" label="2 white" start={at(scene, 0, 0.4)} />
        <SwPill x={870} y={686} c="b" label="2 blue" start={at(scene, 0, 0.5)} />
        <Icon x={1120} y={640} kind="spin" start={at(scene, 0, 0.7)} />
        <Text x={1210} y={658} w={700} size={44} weight={800} color={C.violet} style={fadeUp(f, at(scene, 0, 0.7))}>turning is free</Text>
      </div>
      <Text x={332} y={706} w={90} size={60} weight={900} align="center" color={C.ink} style={fadeUp(f, at(scene, 1, 0.2))}>=</Text>
      <Pill x={660} y={706} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.35)), fontSize: 40 }}>count once</Pill>
      <Card x={1014} y={650} w={800} h={110} start={at(scene, 1, 0.6)} ring={C.green} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>
        Count the truly different cubes
      </Card>
      <ChoiceRow x={620} y={788} size={30} start={() => 0} />
    </>
  );
};

const QCardPause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1180, background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        {variant ? (
          <>Paint <b>three</b> faces of a cube red, one white, one blue and one green. Two cubes are the same if one can be turned to look exactly like the other. How many different cubes are possible?</>
        ) : (
          QUESTION(f, [0, 0, 0])
        )}
      </div>
      {!variant && <ChoiceRow x={100} y={640} size={44} start={() => 0} />}
      {variant && (
        <>
          <SwPill x={100} y={640} c="r" label="3 red" start={0} />
          <SwPill x={380} y={640} c="w" label="1 white" start={0} />
          <SwPill x={700} y={640} c="b" label="1 blue" start={0} />
          <SwPill x={990} y={640} c="g" label="1 green" start={0} />
        </>
      )}
      <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
    </>
  );
};

const Try: SceneComponent = ({ scene }) => <QCardPause scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <QCardPause scene={scene} variant />;

const SolPin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cand: Face[] = ['U', 'F', 'R', 'K', 'L'];
  const nhl: NHL = {};
  cand.forEach((fc, i) => {
    const t0 = at(scene, 1, 0.12 + i * 0.15);
    const v = Math.max(0, 1 - Math.abs(f - t0 - 12) / 12);
    if (v > 0 && f < at(scene, 2, 0)) nhl[fc] = { c: C.red, dash: true, o: v };
  });
  const pin = ease(f, at(scene, 0, 0.55), 12);
  const base = f < at(scene, 2, 0.02) ? P('D:r') : mix(P('D:r'), P('R:r'));
  const st = f < at(scene, 2, 0.02) ? { paint: base } : turnState(f, at(scene, 2, 0.14), 28, base, SPIN_BACK);
  const paint = f < at(scene, 0, 0.45) ? {} : st.paint;
  const cards = ease(f, at(scene, 2, 0.5), 12);
  return (
    <>
      <Stage>
        <Main paint={paint} anim={st.anim} nhl={nhl} pin={pin} />
      </Stage>
      <Pill x={1014} y={650} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.5)), fontSize: 44, opacity: ease(f, at(scene, 1, 0.5), 10) * fadeTo(f, at(scene, 2, 0), 0, 10) }}>4 sides</Pill>
      {[0, 1].map((i) => (
        <Card key={i} x={1014 + i * 440} y={650} w={420} h={160} start={at(scene, 2, 0.5 + i * 0.12)} ring={i ? C.violet : C.primary}>
          <div style={{ position: 'absolute', left: 22, top: 20, fontSize: 44, fontWeight: 900, color: i ? C.violet : C.primary }}>Case {i + 1}</div>
          <div style={{ position: 'absolute', left: 22, top: 84, fontSize: 36, fontWeight: 800 }}>reds {i ? 'touching' : 'opposite'}</div>
        </Card>
      ))}
      <Stage>
        {[0, 1].map((i) => (
          <Mini key={i} x={1014 + i * 440 + 275} y={650 + 40} s={28} paint={i ? P('D:r F:r') : P('U:r D:r')} o={ease(f, at(scene, 2, 0.55 + i * 0.12), 10)} />
        ))}
      </Stage>
      <div style={{ display: 'none' }}>{cards}</div>
    </>
  );
};

const Tally: React.FC<{ x: number; y: number; items: { paint: Paint; at: number }[]; label?: string }> = ({ x, y, items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const e = ease(f, it.at, 14);
        return <Chip key={i} x={x + i * (CHIP_W + 14)} y={y} paint={it.paint} o={e} dy={(1 - e) * -50} />;
      })}
    </>
  );
};

const CaseA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const base = P('U:r D:r');
  const A1 = mix(base, P('F:w K:w L:b R:b'));
  const A2 = mix(base, P('F:w R:w K:b L:b'));
  const s1 = at(scene, 2, 0.25);
  let paint: Paint = f < at(scene, 1, 0.15) ? base : f < at(scene, 2, 0.05) ? A1 : A2;
  let anim: Anim | undefined;
  let cur = A2;
  // three quarter turns, so every side-by-side placement is carried to the next one
  for (let i = 0; i < 3; i++) {
    const t0 = s1 + i * 34;
    if (f >= t0) {
      const st = turnState(f, t0, 24, cur, SPIN);
      paint = st.paint;
      anim = st.anim;
    }
    cur = turnPaint(cur, SPIN);
  }
  const marks = Math.max(0, 1 - Math.abs(f - at(scene, 1, 0.55) - 14) / 14);
  const sidesHL: NHL = f < at(scene, 1, 0.15) ? { F: { c: C.violet, dash: true }, K: { c: C.violet, dash: true }, L: { c: C.violet, dash: true }, R: { c: C.violet, dash: true } } : {};
  const n = f >= at(scene, 2, 0.85) ? 2 : f >= at(scene, 1, 0.75) ? 1 : 0;
  return (
    <>
      <Stage>
        <Main paint={paint} anim={anim} marks={marks} nhl={sidesHL} />
        <Tally x={100} y={690} items={[{ paint: A1, at: at(scene, 1, 0.8) }, { paint: A2, at: at(scene, 2, 0.88) }]} />
      </Stage>
      <div style={{ opacity: fadeTo(f, at(scene, 1, 0), 0, 10) }}>
        <Pill x={1014} y={650} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.45)), fontSize: 44 }}>4 sides</Pill>
        <SwPill x={1240} y={646} c="w" label="2 white" start={at(scene, 0, 0.62)} />
        <SwPill x={1500} y={646} c="b" label="2 blue" start={at(scene, 0, 0.74)} />
      </div>
      <Pill x={1014} y={650} color={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.28)), fontSize: 40, opacity: ease(f, at(scene, 2, 0.28), 10) }}>a spin matches them</Pill>
      <Text x={560} y={705} w={420} size={50} weight={900} color={C.primary} style={{ opacity: n > 0 ? 1 : 0 }}>{n === 2 ? 'Case 1: 2 cubes' : '1 cube'}</Text>
    </>
  );
};

// case 2: the six ways to place the two whites
const WH: Face[][] = [['U', 'K'], ['L', 'R'], ['U', 'L'], ['K', 'R'], ['U', 'R'], ['K', 'L']];
const REDS = P('D:r F:r');
const cellPaint = (i: number, blue: boolean): Paint => {
  const whites = WH[i];
  const out: Paint = { ...REDS };
  for (const fc of whites) out[fc] = 'w';
  if (blue) for (const fc of ['U', 'K', 'L', 'R'] as Face[]) if (!out[fc]) out[fc] = 'b';
  return out;
};
const GX = 1000, GY = 490, GPX = 290, GPY = 175, GS = 46;
const cellPos = (i: number): [number, number] => [GX + Math.floor(i / 2) * GPX, GY + (i % 2) * GPY];
const FINAL: Record<number, [number, number]> = { 0: [GX, GY], 1: [GX, GY + GPY], 2: [GX + GPX, GY], 4: [GX + GPX, GY + GPY] };

const CaseB: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const blueAt = at(scene, 2, 0.35);
  const half = turnState(f, at(scene, 3, 0.4), 36, cellPaint(2, true), HALF_EDGE);
  const sidesQ = f < at(scene, 3, 0) ? REDS : half.paint;
  const mainPaint = f < blueAt ? REDS : half.paint;
  void sidesQ;
  const merge = (a: number) => ease(f, a, 18);
  const m1 = merge(at(scene, 5, 0.3)); // 4 into 3
  const m2 = merge(at(scene, 5, 0.65)); // 6 into 5
  const col = ease(f, at(scene, 7, 0.1), 22);
  const pos = (i: number): [number, number] => {
    const [x, y] = cellPos(i);
    const t = FINAL[i];
    return t ? [x + (t[0] - x) * col, y + (t[1] - y) * col] : [x, y];
  };
  const gone = (i: number) => (i === 3 ? m1 : i === 5 ? m2 : 0);
  const shift = (i: number): [number, number] => (i === 3 ? [0, -GPY * gone(i)] : i === 5 ? [0, -GPY * gone(i)] : [0, 0]);
  const gridO = ease(f, at(scene, 1, 0.1), 12);
  const eqO = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
  const lab = (t: string, a: number) => (
    <Text x={1420} y={0} w={460} size={38} weight={800} color={C.violet} style={{ ...fadeUp(f, a), top: undefined }}>{t}</Text>
  );
  void lab;
  const arrows: [string, number, number][] = [['bottom ↔ front', at(scene, 3, 0.8), 175], ['top ↔ back', at(scene, 4, 0.2), 240], ['left ↔ right', at(scene, 4, 0.5), 305]];
  return (
    <>
      <Stage>
        <Cube3D {...BMAIN} paint={mainPaint} anim={half.anim} axis={ease(f, at(scene, 3, 0.2), 10) * (f < at(scene, 3, 0.85) ? 1 : 0.4)} />
        <Net ox={1100} oy={250} s={91} paint={mainPaint} />
        {range(6).map((i) => {
          const [x, y] = pos(i);
          const [dx, dy] = shift(i);
          const o = gridO * (1 - (gone(i) > 0.6 ? 1 : gone(i) * 0.5));
          const cell = cellPaint(i, f >= blueAt);
          const ok = i === 0 || i === 1 ? ease(f, at(scene, 6, 0.3 + i * 0.25), 10) : 0;
          return (
            <g key={i} opacity={i === 3 || i === 5 ? 1 - m1 * (i === 3 ? 1 : 0) - m2 * (i === 5 ? 1 : 0) : 1}>
              <Net ox={x + dx + GS * 1.046} oy={y + dy + GS * 1.046} s={GS} paint={cell} q={false} o={o} />
              <circle cx={x + dx + 20} cy={y + dy + 20} r={20} fill={C.violet} opacity={o} />
              <text x={x + dx + 20} y={y + dy + 21} fontFamily={NUNITO} fontWeight={900} fontSize={26} fill="#fff" textAnchor="middle" dominantBaseline="middle" opacity={o}>{i + 1}</text>
              {ok > 0 && (
                <g opacity={ok}>
                  <circle cx={x + dx + 190} cy={y + dy + 10} r={22} fill={C.green} />
                  <path d={`M ${x + dx + 180} ${y + dy + 11} l 8 8 l 14 -16`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              )}
            </g>
          );
        })}
        <Tally x={100} y={730} items={range(4).map((k) => ({ paint: cellPaint([0, 1, 2, 4][k], true), at: at(scene, 7, 0.5 + k * 0.1) }))} />
      </Stage>
      <Pill x={1420} y={330} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.55)), fontSize: 40, opacity: ease(f, at(scene, 0, 0.55), 10) * fadeTo(f, at(scene, 1, 0.1), 0, 10) }}>4 faces left</Pill>
      {arrows.map(([t, a, y]) => (
        <Text key={t} x={1420} y={y - 20} w={460} size={40} weight={800} color={C.violet} style={fadeUp(f, a)}>{t}</Text>
      ))}
      <Eq x={100} y={650} tex={'4 \\times 3 \\div 2 = 6'} start={at(scene, 1, 0.5)} size={58} opacity={1 - ease(f, at(scene, 7, 0.1), 8)} />
      <Eq x={100} y={650} tex={'6 \\text{ ways} \\to 4 \\text{ cubes}'} start={at(scene, 7, 0.15)} size={58} color={C.green} />
      <Text x={1420} y={400} w={300} size={36} weight={800} color={C.muted} style={{ opacity: ease(f, at(scene, 2, 0.5), 10) * (1 - ease(f, at(scene, 3, 0), 8)) }}>same cube?</Text>
      {[0, 1].map((k) => {
        const [x, y] = [cellPos(k === 0 ? 2 : 4)[0], cellPos(k === 0 ? 2 : 4)[1]];
        const a = at(scene, 5, k === 0 ? 0.1 : 0.5);
        const o = eqO(a, at(scene, 5, k === 0 ? 0.55 : 0.95)) * (1 - ease(f, at(scene, 7, 0), 6));
        return (
          <Text key={k} x={x} y={y + 128} w={190} size={54} weight={900} align="center" color={C.violet} style={{ opacity: o, lineHeight: 1 }}>=</Text>
        );
      })}
      <Pill x={1000} y={448} color={C.violet} style={{ fontSize: 34, padding: '4px 22px', opacity: ease(f, at(scene, 7, 0.05), 10) * (1 - ease(f, at(scene, 7, 0.45), 10)) }}>any other turn moves a red</Pill>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o2 = ease(f, at(scene, 1, 0.0), 12);
  const win = ease(f, at(scene, 1, 0.75), 12);
  const cnt = (i: number) => (i === 0 ? ease(f, at(scene, 1, 0.35), 10) : ease(f, at(scene, 1, 0.55), 10));
  return (
    <>
      <Eq x={640} y={110} tex={f < at(scene, 0, 0.68) ? '2 + 4 = \\,?' : '2 + 4 = \\textcolor{#21c45d}{6}'} start={at(scene, 0, 0.15)} size={104} />
      <ChoiceRow x={520} y={255} size={52} start={(i) => 4 + i * 3} ok={2} okAt={at(scene, 0, 0.88)} dim />
      <Stage>
        <Cube3D cx={500} cy={590} L={180} paint={P('U:r D:r')} explode={{ D: 0.55 }} o={o2} />
        <Cube3D cx={1400} cy={590} L={180} paint={P('U:r F:r')} o={o2} />
        {win > 0 && (
          <g transform={`translate(1660 ${395 - (1 - win) * 20})`} opacity={win} fill={C.amber} stroke={C.ink} strokeWidth={4} strokeLinejoin="round">
            <path d="M -40 30 L -48 -20 L -20 4 L 0 -30 L 20 4 L 48 -20 L 40 30 Z" />
          </g>
        )}
      </Stage>
      <Text x={500} y={360} w={600} size={52} weight={900} align="center" style={{ opacity: cnt(0) }}>opposite: 2</Text>
      <Text x={1400} y={360} w={600} size={52} weight={900} align="center" style={{ opacity: cnt(1) }}>touching: 4</Text>
      <Pill x={960 - 190} y={570} color={C.primary} style={{ width: 380, textAlign: 'center', padding: '10px 0', fontSize: 44, ...fadeUp(f, at(scene, 1, 0.78)), opacity: win }}>touching wins!</Pill>
      <Confetti x={1550} y={330} start={at(scene, 0, 0.9)} seed={5} />
      <Answer x={1700} y={230} value="6" start={at(scene, 0, 0.9)} chime={CHIME} />
    </>
  );
};

// kind cards used in solution 2 and in the traps
const KINDS = ['All 3', 'Exactly 2', 'Exactly 1', 'None'];
const KindCard: React.FC<{ x: number; y: number; w?: number; h?: number; title: string; value?: React.ReactNode; start: number; ring?: string; o?: number; bad?: boolean }> = ({ x, y, w = 215, h = 150, title, value, start, ring, o = 1, bad }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} h={h} start={start} ring={ring} o={o}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 14, textAlign: 'center', fontSize: 34, fontWeight: 900 }}>{title}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 66, textAlign: 'center', fontSize: typeof value === 'string' && value.length > 2 ? 40 : 58, fontWeight: 900, color: bad ? C.red : C.primary, whiteSpace: 'nowrap', opacity: value === undefined ? 0 : ease(f, start + 6, 8) }}>{value}</div>
    </Card>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const paint = seq<Paint>(f, [
    [0, {}],
    [l(1, 0.35), P('U:r D:r F:w K:w L:b R:b')],
    [l(2, 0.0), P('U:r D:r F:w K:w')],
    [l(2, 0.55), P('U:r D:r F:w K:w L:b R:b')],
    [l(3, 0.3), P('U:r D:r F:w R:w K:b L:b')],
    [l(5, 0.0), cellPaint(2, true)],
  ]);
  const nhl: NHL = f >= l(2, 0.25) && f < l(2, 0.55) ? { L: { c: C.violet, dash: true }, R: { c: C.violet, dash: true } } : {};
  const act = (i: number) => (f >= l(i + 1, 0) && f < l(i + 2, 0) ? C.violet : undefined);
  const chipsO = ease(f, l(4, 0.2), 10) * (1 - ease(f, l(7, 0.0), 8));
  const mirrorO = ease(f, l(6, 0.25), 12) * (1 - ease(f, l(7, 0.0), 8));
  const three: Paint[] = [
    mix(P('U:r D:r F:w R:w K:b L:b')),
    mix(P('F:w K:w'), P('U:b D:b L:r F:r')).U ? P('F:w K:w U:b R:b D:r L:r') : {},
    P('L:b R:b U:r F:r D:w K:w'),
  ];
  // the same cube with red, white or blue as the opposite pair; the other two colours sit side by side
  const kinds: Paint[] = [P('U:r D:r F:w R:w K:b L:b'), P('U:w D:w F:b R:b K:r L:r'), P('U:b D:b F:r R:r K:w L:w')];
  void three;
  const tally = f >= l(7, 0.3);
  return (
    <>
      <Stage>
        <Main {...BMAIN} paint={paint} nhl={nhl} marks={ease(f, l(0, 0.35), 12)} />
        {kinds.map((p, i) => <Chip key={i} x={100 + i * (CHIP_W + 14)} y={650} paint={p} o={ease(f, l(4, 0.15 + i * 0.2), 10) * (1 - ease(f, l(5, 0), 8))} />)}
        <Chip x={100} y={650} paint={cellPaint(2, true)} o={ease(f, l(5, 0.1), 12) * (1 - ease(f, l(7, 0.0), 8))} />
        <Chip x={500} y={650} paint={cellPaint(4, true)} o={ease(f, l(5, 0.45), 12) * (1 - ease(f, l(7, 0.0), 8))} />
        <line x1={403} y1={630} x2={403} y2={770} stroke={C.violet} strokeWidth={6} strokeDasharray="14 10" opacity={mirrorO} />
      </Stage>
      <Pill x={100} y={650} color={C.violet} style={{ ...fadeUp(f, l(0, 0.5)), fontSize: 44, opacity: ease(f, l(0, 0.5), 10) * (1 - ease(f, l(1, 0.1), 8)) }}>3 opposite pairs</Pill>
      <Text x={960} y={606} w={900} size={34} weight={800} color={C.muted} style={{ opacity: ease(f, l(0, 0.55), 10) }}>colors on opposite faces:</Text>
      {KINDS.map((t, i) => (
        <KindCard key={t} x={960 + i * 230} y={650} title={t} start={l(0, 0.6 + i * 0.1)} ring={act(i)}
          value={i === 0 ? (f >= l(1, 0.55) ? '1' : undefined) : i === 1 ? (f >= l(2, 0.6) ? '0' : undefined) : i === 2 ? (f >= l(4, 0.4) ? '1 × 3 = 3' : f >= l(3, 0.75) ? '1' : undefined) : (f >= l(6, 0.5) ? '2' : undefined)}
          bad={i === 1} />
      ))}
      <Text x={100} y={700} w={800} size={52} weight={900} color={C.red} style={{ opacity: ease(f, l(2, 0.65), 10) * (1 - ease(f, l(3, 0), 8)) }}>✗ impossible</Text>
      <div style={{ opacity: ease(f, l(3, 0.45), 10) * (1 - ease(f, l(4, 0.0), 8)), position: 'absolute', left: 100, top: 660, fontSize: 46, fontWeight: 900, color: C.muted }}>
        whites across <span style={{ color: C.red }}>✗</span>
      </div>
      <Text x={100} y={766} w={800} size={40} weight={800} color={C.violet} style={{ opacity: ease(f, l(6, 0.6), 10) * (1 - ease(f, l(7, 0), 8)) }}>no turn matches them</Text>
      <Eq x={100} y={640} tex={'1 + 3 + 2 = 6'} start={l(7, 0.1)} size={70} color={tally ? C.green : C.ink} />
      <Card x={100} y={740} w={830} h={92} start={l(8, 0.55)} ring={C.green} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900 }}>
        Colors in pairs → sort by opposite faces
      </Card>
      <Sequence from={l(7, 0.88)} layout="none"><Audio src={CHIME} volume={0.15} /></Sequence>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const mk = (i: number) => (i === 2 ? 0 : ease(f, [l(0, 0.35), l(1, 0.3), 0, l(2, 0.3), l(3, 0.3)][i], 10));
  const cardsO = 1 - ease(f, l(2, 0.0), 8);
  const eqRow = (tex: string, a: number, b: number) => (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 590, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, opacity: ease(f, a, 10) * (1 - ease(f, b, 8)), whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={86} />
    </div>
  );
  const blink = Math.max(0, Math.sin(((f - l(1, 0.4)) / 10) * Math.PI)) * ease(f, l(1, 0.4), 4);
  const cand: Face[] = ['U', 'F', 'K', 'L', 'R'];
  const nhl: NHL = {};
  cand.forEach((fc, i) => {
    const t0 = l(3, 0.25 + i * 0.12);
    const v = f >= t0 + 8 ? 1 : Math.max(0, 1 - Math.abs(f - t0 - 8) / 8);
    if (v > 0) nhl[fc] = { c: C.red, dash: true, o: v };
  });
  return (
    <>
      <ChoiceRow x={560} y={150} size={44} start={() => 0} mark={mk} />
      <div style={{ opacity: cardsO }}>
        {[['All opposite', 1, 1], ['Exactly 1', 1, 1], ['None', 1, 2]].map(([t, v1, v2], i) => (
          <Card key={String(t)} x={380 + i * 440} y={300} w={400} h={200} start={l(0, 0.1 + i * 0.1)}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', fontSize: 42, fontWeight: 900 }}>{t}</div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 88, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.violet }}>{f >= l(1, 0.5) ? v2 : v1}</div>
            {i === 1 && f >= l(1, 0.2) && (
              <div style={{ position: 'absolute', left: 250, top: 100, fontSize: 50, fontWeight: 900, color: C.red, border: `4px dashed ${C.red}`, borderRadius: 14, padding: '0 10px', opacity: 0.25 + 0.75 * blink }}>× 3</div>
            )}
          </Card>
        ))}
      </div>
      {eqRow('1 + 1 + 1 = 3', l(0, 0.4), l(1, 0.3))}
      {eqRow('1 + 1 + 2 = 4', l(1, 0.5), l(2, 0.0))}
      {eqRow('2 + 6 = 8', l(2, 0.5), l(3, 0.0))}
      {eqRow('6 \\times 5 \\div 2 = 15', l(3, 0.5), l(4, 0.0))}
      {[0, 1, 2, 3].map((i) => {
        const a = [l(0, 0.5), l(1, 0.6), l(2, 0.6), l(3, 0.6)][i];
        const b = [l(1, 0.3), l(2, 0.0), l(3, 0.0), l(4, 0.0)][i];
        return <Badge key={i} x={1480} y={600} kind="x" o={ease(f, a, 8) * (1 - ease(f, b, 8))} size={90} />;
      })}
      <Stage>
        {range(6).map((i) => (
          <Mini key={i} x={330 + i * 200} y={310} s={32} paint={cellPaint(i, true)} o={ease(f, l(2, 0.15 + i * 0.05), 10) * (1 - ease(f, l(3, 0), 8))} />
        ))}
        <Net ox={900} oy={390} s={100} paint={P('D:r')} hl={nhl} o={ease(f, l(3, 0.05), 10) * (1 - ease(f, l(4, 0), 8))} />
      </Stage>
      <Icon x={1590} y={330} kind="half" start={l(2, 0.35)} cross={ease(f, l(2, 0.6), 8)} size={150} o={1 - ease(f, l(3, 0), 8)} />
      <Text x={1260} y={400} w={500} size={46} weight={900} color={C.red} style={{ opacity: ease(f, l(3, 0.7), 10) * (1 - ease(f, l(4, 0), 8)) }}>reds only, no turning</Text>
      <Text x={330} y={250} w={800} size={40} weight={800} color={C.muted} style={{ opacity: ease(f, l(3, 0.2), 10) * (1 - ease(f, l(4, 0), 8)) }}>6 spots × 5 left ÷ 2</Text>
      <Text x={330} y={250} w={800} size={40} weight={800} color={C.muted} style={{ opacity: ease(f, l(2, 0.2), 10) * (1 - ease(f, l(3, 0), 8)) }}>no half turn: all 6 ways</Text>
      <Card x={300} y={330} w={1320} h={240} start={l(4, 0.2)} ring={C.green}>
        <div style={{ position: 'absolute', left: 40, right: 40, top: 40, textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: 1.3 }}>
          Pin one face down first.<br />Then ask: which turns are left?
        </div>
      </Card>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 130, width: 1680, background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Paint <Mark on={at(scene, 0, 0.2)}>three faces of a cube red, one white, one blue and one green</Mark>. Two cubes are the same if one can be turned to look exactly like the other. How many different cubes are possible?
      </div>
      <Stage>
        <Main {...QMAIN} paint={{}} />
      </Stage>
      <SwPill x={1440} y={520} c="r" label="3 red" start={at(scene, 0, 0.3)} />
      <SwPill x={1440} y={600} c="w" label="1 white" start={at(scene, 0, 0.4)} />
      <SwPill x={1440} y={680} c="b" label="1 blue" start={at(scene, 0, 0.5)} />
      <SwPill x={1440} y={760} c="g" label="1 green" start={at(scene, 0, 0.6)} />
    </>
  );
};

const CORNER_NEAR: V3 = [0.5, -0.5, 0.5];
const CORNER_FAR: V3 = [-0.5, 0.5, -0.5];
const ORDERS = ['wbg', 'bgw', 'gwb', 'wgb', 'gbw', 'bwg'];

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const reds = P('U:r F:r R:r');
  const far0 = mix(reds, P('D:w K:b L:g'));
  const far = seq<Paint>(f, [[0, reds], [l(1, 0.45), mix(reds, P('D:w'))], [l(1, 0.6), mix(reds, P('D:w K:b'))], [l(1, 0.75), far0]]);
  const t3 = turnState(f, l(2, 0.12), 34, far0, THIRD);
  const band = P('U:r F:r D:r');
  const backCol = seq<Col | undefined>(f, [[0, undefined], [l(4, 0.15), 'w'], [l(4, 0.38), 'b'], [l(4, 0.6), 'g']]);
  const lr = seq<Paint>(f, [[0, {}], [l(5, 0.1), P('L:b R:g')]]);
  const t6 = turnState(f, l(5, 0.35), 30, mix(band, { K: 'w' } as Paint, lr), HALF_Y);
  let paint: Paint;
  let anim: Anim | undefined;
  if (f < l(3, 0)) {
    paint = f < l(2, 0.05) ? far : t3.paint;
    anim = f >= l(2, 0.05) ? t3.anim : undefined;
  } else if (f < l(5, 0)) {
    paint = mix(band, backCol ? ({ K: backCol } as Paint) : {});
  } else {
    paint = t6.paint;
    anim = t6.anim;
  }
  const corners: Corner[] = [];
  if (f >= l(0, 0.6) && f < l(3, 0)) corners.push({ p: CORNER_NEAR, c: C.violet, o: ease(f, l(0, 0.6), 10) });
  if (f >= l(1, 0.1) && f < l(2, 0.1)) corners.push({ p: CORNER_FAR, c: C.violet, o: ease(f, l(1, 0.1), 10) });
  const nhl: NHL = f >= l(1, 0.1) && f < l(1, 0.8) ? { D: { c: C.violet, dash: true }, K: { c: C.violet, dash: true }, L: { c: C.violet, dash: true } } : f >= l(4, 0) && f < l(5, 0) ? { K: { c: C.violet, dash: true } } : {};
  const marks = ease(f, l(0, 0.3), 12) * (1 - ease(f, l(3, 0), 8));
  const mirror = turnPaint(far0, THIRD);
  void mirror;
  const chipA = far0;
  const chipB = mix(reds, P('D:w K:g L:b'));
  const grp = ease(f, l(2, 0.55), 14);
  const tileO = (i: number) => ease(f, l(2, 0.35 + i * 0.03), 10) * (1 - ease(f, l(3, 0), 8));
  const sw = (ch: string): Col => (ch === 'w' ? 'w' : ch === 'b' ? 'b' : 'g');
  const threeChips = [
    mix(band, P('K:w L:b R:g')),
    mix(band, P('K:b L:w R:g')),
    mix(band, P('K:g L:w R:b')),
  ];
  return (
    <>
      <Stage>
        <Main {...BMAIN} paint={paint} anim={anim} corners={corners} nhl={nhl} marks={marks} />
        {ORDERS.map((o, i) => {
          const g = Math.floor(i / 3);
          const x = 100 + g * 440 + (i % 3) * 140 + grp * g * 10;
          return (
            <g key={o} opacity={tileO(i)}>
              <rect x={x} y={710} width={128} height={70} rx={14} fill="#fff" stroke="#c9ced6" strokeWidth={3} />
              {o.split('').map((ch, k) => <circle key={k} cx={x + 28 + k * 36} cy={745} r={14} fill={PC[sw(ch)]} stroke={ch === 'w' ? '#9aa1ad' : PC[sw(ch)]} strokeWidth={3} />)}
            </g>
          );
        })}
        <Chip x={1014} y={730} paint={chipA} o={ease(f, l(2, 0.78), 12) * (1 - ease(f, l(3, 0), 8))} />
        <Chip x={1330} y={730} paint={chipB} o={ease(f, l(2, 0.86), 12) * (1 - ease(f, l(3, 0), 8))} />
        <line x1={1286} y1={715} x2={1286} y2={845} stroke={C.violet} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, l(2, 0.9), 12) * (1 - ease(f, l(3, 0), 8))} />
        {threeChips.map((p, i) => <Chip key={i} x={100 + i * (CHIP_W + 14)} y={730} paint={p} o={ease(f, l(5, 0.55 + i * 0.1), 12) * (1 - ease(f, l(6, 0), 8))} />)}
      </Stage>
      <Card x={1014} y={640} w={560} h={76} start={l(0, 0.55)} ring={C.violet} o={1 - ease(f, l(3, 0), 8)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900 }}>
        3 reds at a corner
      </Card>
      <Card x={1014} y={640} w={560} h={76} start={l(3, 0.2)} ring={C.violet} o={1 - ease(f, l(6, 0), 8)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900 }}>
        2 reds opposite
      </Card>
      <Eq x={100} y={625} tex={'3 \\times 2 \\times 1 = 6 \\text{ orders}'} start={l(1, 0.78)} size={58} opacity={1 - ease(f, l(3, 0), 8)} />
      <Eq x={1580} y={745} tex={'6 \\div 3 = 2'} start={l(2, 0.6)} size={54} opacity={1 - ease(f, l(3, 0), 8)} />
      <Text x={1014} y={760} w={500} size={46} weight={900} color={C.primary} style={{ opacity: ease(f, l(4, 0.55), 10) * (1 - ease(f, l(5, 0), 8)) }}>3 choices</Text>
      <Text x={1014} y={760} w={600} size={46} weight={900} color={C.primary} style={{ opacity: ease(f, l(5, 0.8), 10) * (1 - ease(f, l(6, 0), 8)) }}>3 cubes</Text>
      <Eq x={1014} y={760} tex={f < l(6, 0.8) ? '2 + 3 = \\,?' : '2 + 3 = \\textcolor{#21c45d}{5}'} start={l(6, 0.1)} size={90} />
      <Confetti x={1730} y={300} start={l(6, 0.85)} seed={9} />
      <Answer x={1730} y={460} value="5" start={l(6, 0.85)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 2, 0.0), 0, 12);
  const rows = [
    { t: 'Pin one face down. Then sort the cubes by what sits on opposite faces.', a: at(scene, 0, 0.1), p: [P('D:r')] },
    { t: 'Mirror images can be 2 different cubes: check whether a turn matches them.', a: at(scene, 1, 0.1), p: [cellPaint(2, true), cellPaint(4, true)] },
  ];
  return (
    <>
      <div style={{ opacity: out }}>
        <Text x={960} y={120} w={1500} size={64} weight={900} align="center" color={C.primary} style={fadeUp(f, 4)}>The big idea</Text>
        {rows.map((r, i) => (
          <Card key={i} x={160} y={260 + i * 300} w={1600} h={250} start={r.a}>
            <div style={{ position: 'absolute', left: 520, right: 40, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>{r.t}</div>
          </Card>
        ))}
      </div>
      <Stage>
        <g opacity={out}>
          <g transform={`translate(420 385) scale(1.7) translate(${-CHIP_W / 2} -50)`}><Chip x={0} y={0} paint={rows[0].p[0]} o={ease(f, rows[0].a, 12)} /></g>
          {rows[1].p.map((p, k) => <Chip key={k} x={190 + k * 150} y={635} paint={p} o={ease(f, rows[1].a, 12) * 0} />)}
        </g>
        <g opacity={out * ease(f, rows[1].a, 12)} transform="translate(0 0)">
          <Mini x={230} y={625} s={36} paint={rows[1].p[0]} />
          <Mini x={440} y={625} s={36} paint={rows[1].p[1]} />
          <line x1={400} y1={615} x2={400} y2={745} stroke={C.violet} strokeWidth={5} strokeDasharray="12 9" />
        </g>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try,
  'sol1-pin': SolPin,
  'sol1-caseA': CaseA,
  'sol1-caseB': CaseB,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

export type { Scene };

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the guess, two cubes (reds touching vs apart), no counts.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Reds', 'together', 'or apart?']}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Cube3D cx={140} cy={330} L={200} paint={P('U:r F:r')} />
      <Cube3D cx={540} cy={290} L={200} paint={P('U:r D:r')} explode={{ D: 0.5 }} />
      <text x={340} y={340} fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={C.ink} textAnchor="middle">vs</text>
    </svg>
  </ThumbFrame>
);

void Ring;
void KINDS;
