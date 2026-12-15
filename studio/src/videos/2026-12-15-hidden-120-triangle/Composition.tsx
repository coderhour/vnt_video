import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { BrandMark, SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-15-hidden-120-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const R3 = Math.sqrt(3);
const GX = C.primary; // x trail
const VY = C.violet; // y trail
const AZ = C.amber; // z trail
const S1 = C.blue; // side AB / slice PAB
const S2 = '#d946a8'; // side BC / slice PBC
const S3 = '#14a8b8'; // side CA / slice PCA
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const vx = cl(GX, 'x');
const vy = cl(VY, 'y');
const vz = cl(AZ, 'z');

const EQ = [`${vx}^2+${vx}${vy}+${vy}^2=27`, `${vy}^2+${vy}${vz}+${vz}^2=16`, `${vz}^2+${vz}${vx}+${vx}^2=43`];
const TARGET = `${vx}${vy}+${vy}${vz}+${vz}${vx}`;
const EQ_TINT = [S1, S2, S3];

// ---------- small helpers ----------
type Map = (p: Pt) => Pt;
const view = (ox: number, oy: number, k: number) => (p: Pt): Pt => [ox + p[0] * k, oy - p[1] * k];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; tint?: number; tintColor?: string; box?: number; pad?: number }> = ({
  y, tex, start, x = 100, size = 56, color = C.ink, out, tint = 0, tintColor = C.violet, box = 0, pad = 14,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (out === undefined ? 1 : 1 - ease(f, out, 10)) * (s.opacity as number);
  if (o <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute', left: x - pad, top: y - pad / 2, whiteSpace: 'nowrap', padding: `${pad / 2}px ${pad}px`, borderRadius: 18,
        background: tint > 0 ? `${tintColor}${Math.round(tint * 34).toString(16).padStart(2, '0')}` : 'transparent',
        border: `6px solid ${box > 0 ? `rgba(33,196,93,${box})` : 'transparent'}`,
        transform: s.transform, opacity: o,
      }}
    >
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, p = 1, o = 1, dash }) =>
  p <= 0 || o <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], p)} y2={lerp(a[1], b[1], p)} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />
  );

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

/** Arc around c, from math angle a1 to a2 (degrees, y up); p = how much is drawn. */
const Arc: React.FC<{ c: Pt; r: number; a1: number; a2: number; color: string; o?: number; w?: number; p?: number }> = ({ c, r, a1, a2, color, o = 1, w = 6, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = a1 + (a2 - a1) * p;
  const pt = (a: number): Pt => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] - r * Math.sin((a * Math.PI) / 180)];
  const [sx, sy] = pt(a1);
  const [ex, ey] = pt(e);
  return <path d={`M ${sx} ${sy} A ${r} ${r} 0 ${Math.abs(e - a1) > 180 ? 1 : 0} ${e > a1 ? 0 : 1} ${ex} ${ey}`} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeLinecap="round" />;
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 24 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={o} />;
};

const Poly3: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={o} />;

/** Point on the side of segment pq (mid + d px) that points toward `hint`. */
const side = (p: Pt, q: Pt, d: number, hint: Pt): Pt => {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if (nx * hint[0] + ny * hint[1] < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [(p[0] + q[0]) / 2 + nx * d, (p[1] + q[1]) / 2 + ny * d];
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const BoxTex: React.FC<{ x: number; y: number; tex: string; size: number; start: number; color?: string; border?: string }> = ({ x, y, tex, size, start, color = C.ink, border = C.green }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'inline-block', padding: '10px 28px', borderRadius: 22, border: `7px solid ${border}`, background: C.card, whiteSpace: 'nowrap', ...s }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// ---------- chips ----------
const CH = ['12', '24', '48', '72', '96'];
type ChipSt = { wrong?: number; right?: number };
const Chips: React.FC<{ x: number; y: number; states?: ChipSt[]; start?: number }> = ({ x, y, states = [], start = -20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const st = states[i] ?? {};
        const wrong = st.wrong === undefined ? 0 : ease(f, st.wrong, 8);
        const right = st.right === undefined ? 0 : ease(f, st.right, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : C.ink;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 3, 10), background: bg, color: fg, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 800, boxShadow: right > 0 ? `0 0 ${30 * right}px rgba(33,196,93,0.8)` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- campfire ----------
const CAMP_ANG = [90, 330, 210]; // x up, y down-right?? (screen) -> see Camp: x top, y bottom-left, z bottom-right
const Camp: React.FC<{ cx: number; cy: number; s: number; glow: [number, number, number]; arcs?: number; o?: number }> = ({ cx, cy, s, glow, arcs = 1, o = 1 }) => {
  const cols = [GX, VY, AZ];
  const names = ['x', 'y', 'z'];
  const angs = [90, 210, 330]; // x top, y bottom-left, z bottom-right (math degrees, y up)
  const L = 250 * s;
  const f = useCurrentFrame();
  const flick = 1 + 0.04 * Math.sin(f * 0.35);
  return (
    <g opacity={o}>
      {angs.map((a, i) => {
        const e: Pt = [cx + L * Math.cos((a * Math.PI) / 180), cy - L * Math.sin((a * Math.PI) / 180)];
        const g = glow[i];
        return (
          <g key={i}>
            {g > 0 && <line x1={cx} y1={cy} x2={e[0]} y2={e[1]} stroke={cols[i]} strokeWidth={26 * s} opacity={0.22 * g} strokeLinecap="round" />}
            <Seg a={[cx, cy]} b={e} color={cols[i]} w={9 * s + 4 * g} p={1} o={0.35 + 0.65 * g} />
            <Dot p={e} color={cols[i]} r={14 * s} o={0.35 + 0.65 * g} />
            <Lbl p={[cx + (L + 52 * s) * Math.cos((a * Math.PI) / 180), cy - (L + 52 * s) * Math.sin((a * Math.PI) / 180)]} text={names[i]} color={cols[i]} size={52 * s + 8} o={0.4 + 0.6 * g} />
          </g>
        );
      })}
      {[0, 1, 2].map((i) => (
        <Arc key={i} c={[cx, cy]} r={92 * s} a1={angs[i] + 14} a2={angs[i] + 106} color={C.muted} w={5} o={arcs} />
      ))}
      <Lbl p={[cx + 130 * s * Math.cos((330 + 60) * Math.PI / 180 + 0), cy - 130 * s * Math.sin((330 + 60) * Math.PI / 180)]} text="120°" size={48 * s + 4} color={C.muted} o={arcs} />
      {/* logs */}
      <line x1={cx - 44 * s} y1={cy + 34 * s} x2={cx + 44 * s} y2={cy + 6 * s} stroke="#8a5a2b" strokeWidth={16 * s} strokeLinecap="round" />
      <line x1={cx + 44 * s} y1={cy + 34 * s} x2={cx - 44 * s} y2={cy + 6 * s} stroke="#a87038" strokeWidth={16 * s} strokeLinecap="round" />
      {/* flame */}
      <g transform={`translate(${cx} ${cy + 8 * s}) scale(${s * flick})`}>
        <path d="M 0 -62 C 24 -34 40 -14 28 12 C 22 24 8 28 0 28 C -8 28 -22 24 -28 12 C -40 -14 -10 -30 0 -62 Z" fill="#ff8a1e" />
        <path d="M 0 -26 C 12 -10 18 0 12 14 C 8 22 -8 22 -12 14 C -18 0 -6 -10 0 -26 Z" fill="#ffd23c" />
      </g>
    </g>
  );
};
void CAMP_ANG;

// ---------- main figure ----------
const Bm: Pt = [0, 0];
const Cm: Pt = [4, 0];
const Am: Pt = [0, 3 * R3];
const Pm: Pt = [0.987, 0.921];
const M = view(520, 800, 119);
const ang = (p: Pt, q: Pt) => (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI; // math angle of p->q
const aPA = ang(Pm, Am);
const aPB = ang(Pm, Bm) < 0 ? ang(Pm, Bm) + 360 : ang(Pm, Bm);
const aPC = ang(Pm, Cm) < 0 ? ang(Pm, Cm) + 360 : ang(Pm, Cm);

type MainProps = {
  m?: Map;
  trails?: [number, number, number];
  labels?: [number, number, number];
  arcs?: number;
  letters?: [number, number, number];
  sides?: [number, number, number];
  tri?: number;
  slices?: [number, number, number];
  rm?: number;
  dim?: number;
  children?: React.ReactNode;
};
const Main: React.FC<MainProps> = ({ m = M, trails = [0, 0, 0], labels = [0, 0, 0], arcs = 0, letters = [0, 0, 0], sides = [0, 0, 0], tri = 0, slices = [0, 0, 0], rm = 0, dim = 1, children }) => {
  const A = m(Am);
  const B = m(Bm);
  const Cc = m(Cm);
  const P = m(Pm);
  const [lx, ly, lz] = [side(P, A, 40, [1, 0]), side(P, B, 34, [-1, -1]), side(P, Cc, 40, [0, -1])];
  const k = m([1, 0])[0] - m([0, 0])[0];
  return (
    <g opacity={dim}>
      <Poly3 pts={[A, B, Cc]} color={C.violet} o={0.1 * tri} />
      <Poly3 pts={[P, A, B]} color={S1} o={0.3 * slices[0]} />
      <Poly3 pts={[P, B, Cc]} color={S2} o={0.3 * slices[1]} />
      <Poly3 pts={[P, Cc, A]} color={S3} o={0.3 * slices[2]} />
      <Seg a={A} b={B} color={S1} w={9} p={sides[0]} />
      <Seg a={B} b={Cc} color={S2} w={9} p={sides[1]} />
      <Seg a={Cc} b={A} color={S3} w={9} p={sides[2]} />
      <Seg a={P} b={A} color={GX} w={8} p={trails[0]} />
      <Seg a={P} b={B} color={VY} w={8} p={trails[1]} />
      <Seg a={P} b={Cc} color={AZ} w={8} p={trails[2]} />
      {trails[0] > 0 && <Dot p={P} color={C.ink} r={11} />}
      <Lbl p={[P[0] + 34, P[1] + 50]} text="P" color={C.ink} o={labels[0] > 0 ? 1 : 0} />
      <Lbl p={lx} text="x" color={GX} o={labels[0]} />
      <Lbl p={ly} text="y" color={VY} o={labels[1]} />
      <Lbl p={lz} text="z" color={AZ} o={labels[2]} />
      <Arc c={P} r={44} a1={aPA} a2={aPB} color={S1} o={arcs} w={7} p={arcs} />
      <Arc c={P} r={44} a1={aPB} a2={aPC} color={S2} o={arcs} w={7} p={arcs} />
      <Arc c={P} r={44} a1={aPC} a2={aPA + 360} color={S3} o={arcs} w={7} p={arcs} />
      <Lbl p={[P[0] + 78, P[1] - 64]} text="120°" size={48} color={C.muted} o={arcs} />
      <Lbl p={[A[0] - 42, A[1] - 8]} text="A" o={letters[0]} />
      <Lbl p={[B[0] - 42, B[1] + 32]} text="B" o={letters[1]} />
      <Lbl p={[Cc[0] + 42, Cc[1] + 32]} text="C" o={letters[2]} />
      <RightMark at={B} toward={Cc} along={A} o={rm} s={30} />
      {children}
    </g>
  );
};

// =====================================================================
// scenes
// =====================================================================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number): number => pulse(f, at(scene, 0, 0.18 + i * 0.27), at(scene, 0, 0.18 + i * 0.27 + 0.3)) * 0.8 + ease(f, at(scene, 0, 0.18 + i * 0.27), 6) * 0.2;
  const link = ease(f, at(scene, 1, 0.1), 24);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Eq key={i} x={100} y={250 + i * 150} start={-30} size={68} tex={EQ[i]} />
      ))}
      <Stage>
        <Camp cx={1420} cy={500} s={1} glow={[g(0), g(1), g(2)]} arcs={ease(f, at(scene, 0, 0.8), 14)} />
        {link > 0 && (
          <g opacity={link}>
            <line x1={1130} y1={470} x2={lerp(1130, 880, link)} y2={470} stroke={C.violet} strokeWidth={7} strokeDasharray="16 14" strokeLinecap="round" />
            <path d={`M ${lerp(1130, 880, link) + 26} 446 L ${lerp(1130, 880, link)} 470 L ${lerp(1130, 880, link) + 26} 494`} fill="none" stroke={C.violet} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tint = (i: number) => ease(f, at(scene, 2 + i, 0), 8) * (1 - ease(f, at(scene, 3 + i, 0), 8));
  const tt = ease(f, at(scene, 5, 0), 10);
  return (
    <>
      <Text x={100} y={118} w={1300} size={46} weight={800} color={C.muted} style={fadeUp(f, -20)}>
        x, y and z are positive numbers.
      </Text>
      {[0, 1, 2].map((i) => (
        <Eq key={i} x={100} y={200 + i * 112} start={-20} size={64} tex={EQ[i]} tint={tint(i)} tintColor={EQ_TINT[i]} />
      ))}
      <Eq x={100} y={560} start={-20} size={72} tex={`\\text{Find }${TARGET}`} tint={tt} tintColor={C.primary} />
      <Chips x={100} y={700} />
      <Stage>
        <Camp cx={1560} cy={400} s={0.55} glow={[0.5, 0.5, 0.5]} arcs={1} o={0.9} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = ease(f, at(scene, 0, 0.5), 18);
  const messy = fadeUp(f, at(scene, 1, 0.15));
  return (
    <>
      <Text x={110} y={140} w={900} size={46} weight={800} color={C.primary} style={fadeUp(f, 0)}>
        We want this:
      </Text>
      <BoxTex x={110} y={220} tex={TARGET} size={104} start={at(scene, 0, 0.05)} />
      <Text x={110} y={470} w={900} size={46} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.35))}>
        Not these, one by one:
      </Text>
      <div style={{ position: 'absolute', left: 110, top: 540, ...fadeUp(f, at(scene, 0, 0.4)) }}>
        <div style={{ position: 'relative', display: 'inline-block', opacity: 1 - 0.5 * strike }}>
          <Tex tex={`${vx},\\ ${vy},\\ ${vz}`} size={96} />
          <div style={{ position: 'absolute', left: 0, top: '52%', height: 9, width: `${strike * 100}%`, background: C.muted, borderRadius: 6 }} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 760, top: 530, ...messy }}>
        <svg width={420} height={120} viewBox="0 0 420 120">
          <rect x={4} y={14} width={404} height={92} rx={46} fill="#fff3e0" stroke={C.amber} strokeWidth={6} />
          <path d="M 40 66 q 12 -34 24 0 t 24 0 t 24 0 t 24 0" fill="none" stroke={C.amber} strokeWidth={7} strokeLinecap="round" />
          <text x={240} y={64} fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={C.amber} textAnchor="middle" dominantBaseline="central">messy</text>
        </svg>
      </div>
    </>
  );
};

const PauseQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Eq key={i} x={100} y={190 + i * 112} start={-20} size={60} tex={EQ[i]} />
      ))}
      <Eq x={100} y={540} start={-20} size={66} tex={`${TARGET}=\\,?`} color={C.primary} />
      <Chips x={100} y={690} />
      <Text x={100} y={125} w={1000} size={44} weight={800} color={C.muted} style={fadeUp(f, 4)}>
        x, y, z positive
      </Text>
      <Countdown scene={scene} seconds={5} x={1520} y={480} tick={TICK} />
    </>
  );
};

// ---------- derivation figure (sol1-pattern) ----------
const D = view(1500, 620, 170);
const O = D([0, 0]);
const Ap = D([-3, 0]);
const Qp = D([1, R3]);
const Fp = D([1, 0]);
const Pattern: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0.15);
  const th = lerp(90, 60, ease(f, at(scene, 1, 0.35), 40)); // math angle of side b
  const bTip: Pt = [O[0] + 340 * Math.cos((th * Math.PI) / 180), O[1] - 340 * Math.sin((th * Math.PI) / 180)];
  const open = ease(f, l1, 12);
  const deg = Math.round(180 - th);
  const aLbl = ease(f, at(scene, 2, 0.3), 10);
  const ext = ease(f, at(scene, 2, 0.55), 18);
  const arc60 = ease(f, at(scene, 3, 0.05), 16);
  const perp = ease(f, at(scene, 3, 0.3), 16);
  const tag = ease(f, at(scene, 3, 0.55), 10);
  const lb = ease(f, at(scene, 4, 0.2), 10);
  const lh = ease(f, at(scene, 4, 0.6), 10);
  const big = ease(f, at(scene, 5, 0.05), 14);
  const merged = at(scene, 6, 0.55);
  const done = ease(f, at(scene, 6, 0.85), 8);
  const claim = `c^2=a^2+ab+b^2\\iff 120^\\circ\\;${done > 0.5 ? cl('#21c45d', '\\checkmark') : '?'}`;
  const bMid = side(O, bTip, 40, [-1, -1]);
  return (
    <>
      <Eq x={80} y={120} start={at(scene, 0, 0.1)} size={64} tex={`x^2+${cl(C.violet, 'xy')}+y^2`} />
      <Eq x={80} y={210} start={at(scene, 0, 0.5)} size={56} color={C.muted} tex="a^2+b^2=c^2" />
      <Eq x={80} y={300} start={at(scene, 1, 0.3)} size={54} tex={claim} />
      <Eq x={80} y={410} start={at(scene, 5, 0.1)} size={50} tex="c^2=\left(a+\dfrac{b}{2}\right)^2+\left(\dfrac{b\sqrt3}{2}\right)^2" />
      <Eq x={80} y={590} start={at(scene, 6, 0.1)} size={50} tex={`=a^2+ab+${merged <= f ? cl(C.primary, '\\dfrac{b^2}{4}+\\dfrac{3b^2}{4}') : '\\dfrac{b^2}{4}+\\dfrac{3b^2}{4}'}`} />
      <Eq x={80} y={740} start={at(scene, 6, 0.6)} size={56} tex={`=a^2+ab+${cl(C.primary, 'b^2')}`} box={done} />
      <Stage>
        <Poly3 pts={[O, Fp, Qp]} color={C.primary} o={0.16 * ease(f, at(scene, 3, 0.4), 12)} />
        <Poly3 pts={[Ap, Fp, Qp]} color={C.violet} o={0.14 * big} />
        {/* side a and side b */}
        <Seg a={O} b={Ap} color={S1} w={9} p={open} />
        <Seg a={O} b={f < at(scene, 2, 0) ? bTip : Qp} color={S2} w={9} p={open} />
        <Seg a={Ap} b={Qp} color={C.violet} w={7} p={big} />
        <Seg a={O} b={Fp} color={C.muted} w={7} p={ext} dash="14 12" />
        <Seg a={Qp} b={Fp} color={C.muted} w={7} p={perp} dash="14 12" />
        <RightMark at={Fp} toward={O} along={Qp} o={perp} s={26} />
        <Arc c={O} r={64} a1={th} a2={180} color={C.red} w={7} o={open} />
        <Lbl p={[O[0] + 112 * Math.cos(((th + 180) / 2 * Math.PI) / 180), O[1] - 112 * Math.sin(((th + 180) / 2 * Math.PI) / 180)]} text={`${deg}°`} size={48} color={C.red} o={open} />
        <Arc c={O} r={64} a1={0} a2={60} color={C.primary} w={7} o={arc60} p={arc60} />
        <Lbl p={[O[0] + 108, O[1] - 36]} text="60°" size={48} color={C.primary} o={arc60} />
        <Lbl p={[(O[0] + Ap[0]) / 2, O[1] + 44]} text="a" color={S1} o={aLbl} />
        <Lbl p={bMid} text="b" color={S2} o={aLbl} />
        <Lbl p={[lerp(Ap[0], Qp[0], 0.5) - 30, lerp(Ap[1], Qp[1], 0.5) - 32]} text="c" color={C.violet} o={big} />
        <Lbl p={[(O[0] + Fp[0]) / 2, O[1] + 44]} text="b/2" color={C.primary} o={lb} />
        <Lbl p={[Fp[0] + 100, (Fp[1] + Qp[1]) / 2]} text="b√3/2" color={C.primary} o={lh} />
      </Stage>
      <Pill x={1340} y={185} color={C.primary} style={{ opacity: tag, fontSize: 48 }}>30-60-90</Pill>
    </>
  );
};

// ---------- sol1-build ----------
const SIDE_TEX = ['AB^2=27', 'BC^2=16', 'CA^2=43'];
const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (a: number, b: number) => ease(f, a, b);
  const tr: [number, number, number] = [t(at(scene, 0, 0.15), 18), t(at(scene, 0, 0.35), 18), t(at(scene, 0, 0.55), 18)];
  const lab: [number, number, number] = [t(at(scene, 0, 0.3), 8), t(at(scene, 0, 0.5), 8), t(at(scene, 0, 0.7), 8)];
  const letters: [number, number, number] = [t(at(scene, 1, 0.1), 8), t(at(scene, 1, 0.1), 8), t(at(scene, 1, 0.1), 8)];
  const sides: [number, number, number] = [t(at(scene, 1, 0.4), 22), t(at(scene, 2, 0.05), 22), t(at(scene, 2, 0.5), 22)];
  const starts = [at(scene, 1, 0.45), at(scene, 2, 0.1), at(scene, 2, 0.55)];
  const popS = pop(f, at(scene, 3, 0.1));
  return (
    <>
      <Stage>
        <Main trails={tr} labels={lab} arcs={t(at(scene, 0, 0.8), 18)} letters={letters} sides={sides} />
      </Stage>
      {[0, 1, 2].map((i) => {
        const on = ease(f, starts[i] - 6, 8) * (1 - (i < 2 ? ease(f, starts[i + 1] - 6, 8) * 0.55 : 0));
        return (
          <div key={i}>
            <Eq x={1150} y={140 + i * 175} start={starts[i] - 8} size={54} tex={EQ[i]} tint={ease(f, starts[i], 8)} tintColor={EQ_TINT[i]} />
            <Eq x={1150} y={222 + i * 175} start={starts[i] + 6} size={64} tex={SIDE_TEX[i]} color={EQ_TINT[i]} />
            <div style={{ display: 'none' }}>{on}</div>
          </div>
        );
      })}
      {popS > 0 && (
        <div style={{ position: 'absolute', left: 1150, top: 700, transform: `scale(${popS})`, transformOrigin: 'left center', whiteSpace: 'nowrap', background: C.card, padding: '8px 34px', borderRadius: 26, border: `7px solid ${C.violet}`, boxShadow: '0 12px 30px rgba(123,97,255,0.25)' }}>
          <Tex tex="27+16=43" size={92} color={C.violet} />
        </div>
      )}
    </>
  );
};

// ---------- sol1-right ----------
const Right: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rm = pop(f, at(scene, 0, 0.1));
  const full: [number, number, number] = [1, 1, 1];
  const B = M(Bm);
  const Cc = M(Cm);
  const A = M(Am);
  return (
    <>
      <Stage>
        <Main trails={full} labels={full} arcs={1} letters={full} sides={full} tri={ease(f, at(scene, 2, 0.1), 16)} rm={Math.min(1, rm)}>
          <Lbl p={[B[0] - 70, (A[1] + B[1]) / 2]} text="3√3" color={S1} o={ease(f, at(scene, 1, 0.5), 10)} />
          <Lbl p={[(B[0] + Cc[0]) / 2 + 20, B[1] + 20]} text="4" color={S2} o={ease(f, at(scene, 1, 0.1), 10)} />
        </Main>
      </Stage>
      <Pill x={1150} y={180} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.2)), fontSize: 46 }}>right angle at B</Pill>
      <Eq x={1150} y={320} start={at(scene, 1, 0.1)} size={64} tex="BC=\sqrt{16}=4" />
      <Eq x={1150} y={430} start={at(scene, 1, 0.5)} size={64} tex="AB=\sqrt{27}=3\sqrt3" />
      <Eq x={1100} y={560} start={at(scene, 2, 0.15)} size={62} tex="\text{Area}=\dfrac12\cdot3\sqrt3\cdot4" />
      <Eq x={1100} y={715} start={at(scene, 2, 0.6)} size={66} tex="=6\sqrt3" box={ease(f, at(scene, 2, 0.8), 10)} />
    </>
  );
};

// ---------- sol1-slices ----------
const SP = view(1580, 520, 115);
const sP = SP([0, 0]);
const sA = SP([-4.388, 0]);
const sB = SP([1.35 * 0.5, 1.35 * (R3 / 2)]);
const sH = SP([1.35 * 0.5, 0]);
const sEnd = SP([1.35 * 0.5 + 0.55, 0]);
const Slices: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (a: number, b = 12) => ease(f, a, b);
  const sl: [number, number, number] = [t(at(scene, 0, 0.15)), t(at(scene, 0, 0.45)), t(at(scene, 0, 0.75))];
  const full: [number, number, number] = [1, 1, 1];
  const focus = t(at(scene, 1, 0.05));
  const slF: [number, number, number] = [sl[0], sl[1] * (1 - 0.7 * focus), sl[2] * (1 - 0.7 * focus)];
  const ext = t(at(scene, 1, 0.3), 16);
  const hgt = t(at(scene, 1, 0.5), 16);
  const arc = t(at(scene, 1, 0.7), 14);
  const lh = t(at(scene, 1, 0.85), 10);
  return (
    <>
      <Stage>
        <Main trails={full} labels={full} arcs={0.0001} letters={full} sides={full} slices={slF} />
        {focus > 0 && (
          <g opacity={focus}>
            <Seg a={sA} b={sP} color={GX} w={8} />
            <Seg a={sP} b={sB} color={VY} w={8} />
            <Seg a={sB} b={sA} color={S1} w={6} />
            <Poly3 pts={[sA, sP, sB]} color={S1} o={0.25} />
            <Dot p={sP} color={C.ink} r={10} />
            <Lbl p={side(sA, sP, 34, [0, 1])} text="x" color={GX} />
            <Lbl p={side(sP, sB, 38, [-1, -1])} text="y" color={VY} />
            <Seg a={sP} b={sEnd} color={C.muted} w={7} p={ext} dash="14 12" />
            <Seg a={sB} b={sH} color={C.muted} w={7} p={hgt} dash="14 12" />
            <RightMark at={sH} toward={sP} along={sB} o={hgt} s={22} />
            <Arc c={sP} r={58} a1={0} a2={60} color={C.primary} w={7} o={arc} p={arc} />
            <Lbl p={[sP[0] + 118, sP[1] + 36]} text="60°" size={48} color={C.primary} o={arc} />
            <Lbl p={[sH[0] + 118, (sB[1] + sH[1]) / 2]} text="y√3/2" color={C.primary} o={lh} />
          </g>
        )}
      </Stage>
      <Eq x={1060} y={600} start={at(scene, 2, 0.35)} out={at(scene, 3, 0.1)} size={54} tex="\text{area}=\dfrac12\cdot x\cdot\dfrac{y\sqrt3}{2}=\dfrac{\sqrt3}{4}xy" />
      <Eq x={1060} y={640} start={at(scene, 3, 0.3)} size={54} tex={`\\dfrac{\\sqrt3}{4}(xy+yz+zx)${f >= at(scene, 3, 0.7) ? '=\\dfrac{\\sqrt3}{4}K' : ''}`} />
      <Pill x={1520} y={160} color={C.violet} style={{ ...fadeUp(f, at(scene, 1, 0.1)), fontSize: 38 }}>slice PAB</Pill>
      <Pill x={1060} y={190} color={C.primary} style={{ ...fadeUp(f, at(scene, 3, 0.75)), fontSize: 48, display: f < at(scene, 3, 0.75) ? 'none' : 'block' }}>K = xy + yz + zx</Pill>
    </>
  );
};

// ---------- sol1-solve ----------
const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cancelled = f >= at(scene, 1, 0.55);
  const rowB = cancelled ? 'K=6\\cancel{\\sqrt3}\\cdot\\dfrac{4}{\\cancel{\\sqrt3}}' : 'K=6\\sqrt3\\cdot\\dfrac{4}{\\sqrt3}';
  const rev = at(scene, 2, 0.5);
  const res = pop(f, rev);
  return (
    <>
      <Eq x={300} y={120} start={at(scene, 0, 0.1)} size={64} tex="\dfrac{\sqrt3}{4}K=6\sqrt3" />
      <Eq x={300} y={330} start={at(scene, 1, 0.1)} size={64} tex={rowB} />
      {res > 0.01 && (
        <div style={{ position: 'absolute', left: 300, top: 545, transform: `scale(${Math.min(res, 1.05)})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
          <Tex tex="K=24" size={110} color={C.green} />
        </div>
      )}
      <Chips x={300} y={745} states={[{}, { right: rev + 2 }, {}, {}, {}]} start={-20} />
      <Chime at={at(scene, 2, 1)} />
      <Confetti x={960} y={420} start={at(scene, 2, 0.7)} seed={11} />
    </>
  );
};

// ---------- sol2 ----------
const sq = (v: string, c: string, on: boolean) => (on ? cl(c, `${v}^2`) : `${v}^2`);
const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = (i: number) => f >= at(scene, 1, 0.25 + i * 0.22) && f < at(scene, 1, 0.25 + i * 0.22) + 40;
  const litAll = (i: number) => f >= at(scene, 1, 0.25 + i * 0.22);
  const on = [litAll(0), litAll(1), litAll(2)];
  void lit;
  const kOn = f >= at(scene, 2, 0.45);
  const kc = (s: string) => (kOn ? cl(C.violet, s) : s);
  const e = [
    `${sq('x', GX, on[0])}+${kc('xy')}+${sq('y', VY, on[1])}=27`,
    `${sq('y', VY, on[1])}+${kc('yz')}+${sq('z', AZ, on[2])}=16`,
    `${sq('z', AZ, on[2])}+${kc('zx')}+${sq('x', GX, on[0])}=43`,
  ];
  return (
    <>
      <Pill x={110} y={130} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.45)), fontSize: 48 }}>
        K = xy + yz + zx
      </Pill>
      {[0, 1, 2].map((i) => (
        <Eq key={i} x={140} y={250 + i * 105} start={at(scene, 1, 0.02 + i * 0.08)} size={60} tex={e[i]} />
      ))}
      <div style={{ position: 'absolute', left: 140, top: 565, width: 700, height: 6, background: C.line, borderRadius: 3, opacity: ease(f, at(scene, 1, 0.9), 8) }} />
      <Eq x={140} y={600} start={at(scene, 2, 0.1)} size={62} tex={`2(${vx}^2+${vy}^2+${vz}^2)+${cl(C.violet, 'K')}=27+16+43=86`} box={ease(f, at(scene, 2, 0.75), 10)} />
    </>
  );
};

const Sub: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const canc = f >= at(scene, 0, 0.6);
  const zz = canc ? '\\cancel{z^2}' : 'z^2';
  return (
    <>
      <Eq x={120} y={160} start={at(scene, 0, 0.05)} size={54} tex={`(${zz}+zx+x^2)-(y^2+yz+${zz})=43-16`} />
      <Eq x={120} y={290} start={at(scene, 1, 0.0)} size={58} tex="x^2-y^2+zx-zy=27" />
      <Eq x={120} y={400} start={at(scene, 1, 0.35)} size={58} tex="(x-y)(x+y)+z(x-y)=27" />
      <Eq x={120} y={510} start={at(scene, 1, 0.7)} size={64} tex="(x-y)(x+y+z)=27" box={ease(f, at(scene, 2, 0.1), 8)} />
      <Pill x={1250} y={235} color={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.1)), fontSize: 48 }}>T = x + y + z</Pill>
      <Eq x={1220} y={340} start={at(scene, 2, 0.15)} size={50} tex="(x-y)T=27" />
      <Eq x={1220} y={440} start={at(scene, 2, 0.5)} size={50} tex="(x-z)T=27-16=11" />
      <Eq x={1220} y={540} start={at(scene, 2, 0.8)} size={50} tex="(z-y)T=43-27=16" />
    </>
  );
};

const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={80} y={140} start={at(scene, 0, 0.1)} size={52} tex="\bigl[(x-y)^2+(x-z)^2+(z-y)^2\bigr]\,T^2=27^2+11^2+16^2=1106" />
      <Text x={100} y={220} w={900} size={42} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.5))}>
        ↑ the sum of the squared differences
      </Text>
      <Eq x={90} y={330} start={at(scene, 1, 0.1)} size={56} tex="(x-y)^2+(x-z)^2+(z-y)^2=2(x^2+y^2+z^2)-2K" />
      <Eq x={90} y={430} start={at(scene, 1, 0.55)} size={58} tex="=(86-K)-2K=86-3K" box={ease(f, at(scene, 1, 0.9), 8)} />
      <Eq x={90} y={560} start={at(scene, 2, 0.1)} size={56} tex="T^2=x^2+y^2+z^2+2K" />
      <Eq x={90} y={660} start={at(scene, 2, 0.55)} size={58} tex="=\dfrac{86-K}{2}+2K=\dfrac{86+3K}{2}" box={ease(f, at(scene, 2, 0.9), 8)} />
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards = ease(f, at(scene, 4, 0.05), 14);
  const rows = 1 - ease(f, at(scene, 4, 0.0), 10);
  return (
    <>
      <div style={{ opacity: rows }}>
        <Eq x={110} y={130} start={at(scene, 0, 0.1)} size={58} tex="(86-3K)\cdot\dfrac{86+3K}{2}=1106" />
        <Eq x={110} y={295} start={at(scene, 0, 0.6)} size={58} tex="(86-3K)(86+3K)=2212" />
        <Eq x={110} y={405} start={at(scene, 1, 0.05)} size={58} tex="86^2-9K^2=2212" />
        <Eq x={1150} y={405} start={at(scene, 1, 0.5)} size={58} tex="86^2=7396" color={C.muted} />
        <Eq x={110} y={510} start={at(scene, 2, 0.1)} size={58} tex="9K^2=7396-2212=5184" />
        <Eq x={110} y={615} start={at(scene, 3, 0.05)} size={58} tex="K^2=576" />
        <Eq x={110} y={720} start={at(scene, 3, 0.5)} size={62} tex="K>0\ \Rightarrow\ K=24" box={ease(f, at(scene, 3, 0.8), 8)} />
      </div>
      {cards > 0 && (
        <>
          {[
            { x: 200, title: 'Picture', body: 'faster once you spot 120°', color: C.primary },
            { x: 1000, title: 'Algebra', body: 'always works', color: C.violet },
          ].map((c, i) => (
            <div key={i} style={{ position: 'absolute', left: c.x, top: 250, width: 720, height: 360, borderRadius: 32, background: C.card, border: `8px solid ${c.color}`, boxShadow: '0 12px 36px rgba(30,40,80,0.1)', padding: '40px 44px', opacity: cards, transform: `translateY(${(1 - cards) * 30 + i * 0}px)` }}>
              <div style={{ fontSize: 74, fontWeight: 900, color: c.color }}>{c.title}</div>
              <div style={{ fontSize: 54, fontWeight: 800, marginTop: 24, lineHeight: 1.25 }}>{c.body}</div>
            </div>
          ))}
        </>
      )}
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; out?: number; tag: string; children: React.ReactNode }> = ({ start, out, tag, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 200, top: 270, width: 1500, height: 540, borderRadius: 32, background: C.card, border: `8px solid ${C.red}`, boxShadow: '0 12px 36px rgba(239,67,67,0.15)', opacity: o, transform: `translateY(${(1 - o) * 24}px)`, padding: '24px 48px' }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: C.red, marginBottom: 12 }}>{tag}</div>
      </div>
      {children}
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st: ChipSt[] = [
    { wrong: at(scene, 1, 0.05) },
    { right: 0 },
    { wrong: at(scene, 2, 0.05) },
    { wrong: at(scene, 3, 0.05) },
    { wrong: at(scene, 4, 0.05) },
  ];
  const rowX = 250;
  return (
    <>
      <Chips x={300} y={140} states={st} />
      <TrapCard start={at(scene, 1, 0.1)} out={at(scene, 2, 0)} tag="Choice A: the 1/2 goes missing in each slice">
        <Eq x={rowX} y={380} start={at(scene, 1, 0.3)} size={62} color={C.red} tex="\dfrac{\sqrt3}{2}K=6\sqrt3" />
        <Eq x={rowX} y={600} start={at(scene, 1, 0.65)} size={66} color={C.red} tex="K=12\ \times" />
      </TrapCard>
      <TrapCard start={at(scene, 2, 0.1)} out={at(scene, 3, 0)} tag="Choice C: the 1/2 goes missing in the big triangle">
        <Eq x={rowX} y={375} start={at(scene, 2, 0.2)} size={58} color={C.red} tex="3\sqrt3\cdot4=12\sqrt3" />
        <Eq x={rowX} y={470} start={at(scene, 2, 0.5)} size={58} color={C.red} tex="\dfrac{\sqrt3}{4}K=12\sqrt3" />
        <Eq x={rowX} y={655} start={at(scene, 2, 0.8)} size={62} color={C.red} tex="K=48\ \times" />
      </TrapCard>
      <TrapCard start={at(scene, 3, 0.1)} out={at(scene, 4, 0)} tag="Choice D: times 4√3 instead of 4/√3">
        <Eq x={rowX} y={390} start={at(scene, 3, 0.25)} size={62} color={C.red} tex="6\sqrt3\cdot4\sqrt3=72\ \times" />
        <Eq x={rowX} y={520} start={at(scene, 3, 0.65)} size={62} color={C.green} tex="6\sqrt3\cdot\dfrac{4}{\sqrt3}=24\ \checkmark" />
      </TrapCard>
      <TrapCard start={at(scene, 4, 0.1)} tag="Choice E: BC² is 16, but BC is 4">
        <Eq x={rowX} y={362} start={at(scene, 4, 0.2)} size={58} color={C.red} tex="BC=16\ \times" />
        <Eq x={700} y={362} start={at(scene, 4, 0.35)} size={58} color={C.green} tex="BC=\sqrt{16}=4\ \checkmark" />
        <Eq x={rowX} y={445} start={at(scene, 4, 0.5)} size={58} color={C.red} tex="\dfrac12\cdot3\sqrt3\cdot16=24\sqrt3" />
        <Eq x={rowX} y={585} start={at(scene, 4, 0.75)} size={62} color={C.red} tex="\dfrac{\sqrt3}{4}K=24\sqrt3\ \Rightarrow\ K=96\ \times" />
      </TrapCard>
      <Text x={200} y={760} w={1500} size={42} weight={800} color={C.muted} style={{ ...fadeUp(f, 4), display: f < at(scene, 1, 0) ? 'block' : 'none' }}>
        One small slip each.
      </Text>
    </>
  );
};

// ---------- variant ----------
const EQV = [`${vx}^2+${vx}${vy}+${vy}^2=21`, `${vy}^2+${vy}${vz}+${vz}^2=12`, `${vz}^2+${vz}${vx}+${vx}^2=9`];
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={100} y={125} w={900} size={46} weight={800} color={C.violet} style={fadeUp(f, 0)}>
        Same left sides, new right sides
      </Text>
      {EQV.map((e, i) => (
        <Eq key={i} x={100} y={220 + i * 125} start={at(scene, 0, 0.15 + i * 0.12)} size={68} tex={e} box={i === 0 ? ease(f, at(scene, 0, 0.7), 10) : 0} />
      ))}
      <Eq x={100} y={640} start={at(scene, 0, 0.3)} size={64} tex={`\\text{Find }${TARGET}`} />
      <Pill x={1000} y={235} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.7)), fontSize: 40 }}>the biggest number is first now</Pill>
    </>
  );
};

const PauseV: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {EQV.map((e, i) => (
        <Eq key={i} x={100} y={190 + i * 112} start={-20} size={60} tex={e} />
      ))}
      <Eq x={100} y={540} start={-20} size={66} tex={`${TARGET}=\\,?`} color={C.primary} />
      <Text x={100} y={125} w={1000} size={44} weight={800} color={C.muted} style={fadeUp(f, 4)}>
        New right sides
      </Text>
      <Countdown scene={scene} seconds={5} x={1520} y={480} tick={TICK} />
    </>
  );
};

const VM = view(330, 740, 120);
const VC = VM([0, 0]);
const VA = VM([3, 0]);
const VB = VM([0, 2 * R3]);
const VarSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (a: number, b = 12) => ease(f, a, b);
  const rev = at(scene, 3, 0.55);
  const res = pop(f, rev);
  return (
    <>
      <Stage>
        <Poly3 pts={[VC, VA, VB]} color={C.violet} o={0.12 * t(at(scene, 2, 0.1), 16)} />
        <Seg a={VC} b={VA} color={S3} w={9} p={t(2, 20)} />
        <Seg a={VC} b={VB} color={S2} w={9} p={t(2, 20)} />
        <Seg a={VB} b={VA} color={S1} w={9} p={t(2, 20)} />
        <RightMark at={VC} toward={VA} along={VB} o={Math.min(1, pop(f, at(scene, 0, 0.55)))} s={28} />
        <Lbl p={[VC[0] - 44, VC[1] + 36]} text="C" />
        <Lbl p={[VA[0] + 40, VA[1] + 36]} text="A" />
        <Lbl p={[VB[0] - 44, VB[1] - 20]} text="B" />
        <Lbl p={[VC[0] - 90, (VC[1] + VB[1]) / 2]} text="2√3" color={S2} o={t(at(scene, 1, 0.5), 10)} />
        <Lbl p={[(VC[0] + VA[0]) / 2, VC[1] + 48]} text="3" color={S3} o={t(at(scene, 1, 0.7), 10)} />
      </Stage>
      <Eq x={900} y={140} start={at(scene, 0, 0.15)} size={62} tex="12+9=21" />
      <Pill x={1400} y={160} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.55)), fontSize: 40 }}>right angle at C</Pill>
      <Eq x={900} y={245} start={at(scene, 1, 0.1)} size={62} tex="\sqrt{12}=2\sqrt3" />
      <Eq x={900} y={350} start={at(scene, 2, 0.15)} size={60} tex="\text{Area}=\dfrac12\cdot2\sqrt3\cdot3=3\sqrt3" />
      <Eq x={900} y={495} start={at(scene, 3, 0.1)} size={60} tex="\dfrac{\sqrt3}{4}K=3\sqrt3" />
      {res > 0.01 && (
        <div style={{ position: 'absolute', left: 900, top: 690, transform: `scale(${Math.min(res, 1.05)})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
          <Tex tex="K=12" size={96} color={C.green} />
        </div>
      )}
      <Chime at={at(scene, 3, 1)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(330, 780, 100);
  const full: [number, number, number] = [1, 1, 1];
  return (
    <>
      <Stage>
        <Main m={m} trails={full} labels={[0, 0, 0]} arcs={ease(f, at(scene, 0, 0.3), 14)} letters={full} sides={full} tri={ease(f, at(scene, 0, 0.7), 14)} />
      </Stage>
      <Eq x={760} y={200} start={at(scene, 0, 0.1)} size={78} tex="a^2+ab+b^2" />
      <Eq x={760} y={330} start={at(scene, 0, 0.35)} size={70} tex="\to\ \text{a }120^\circ\text{ triangle}" color={C.violet} />
      <Text x={760} y={470} w={1000} size={58} weight={800} style={fadeUp(f, at(scene, 0, 0.7))}>
        Find its area two ways.
      </Text>
      <Pill x={760} y={590} color={C.primary} style={{ ...fadeUp(f, at(scene, 0, 0.8)), fontSize: 42 }}>the big triangle</Pill>
      <Pill x={1200} y={590} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.9)), fontSize: 42 }}>the three slices</Pill>
      <SignOff start={at(scene, 1, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseQ,
  'sol1-pattern': Pattern,
  'sol1-build': Build,
  'sol1-right': Right,
  'sol1-slices': Slices,
  'sol1-solve': Solve,
  'sol2-add': Add,
  'sol2-subtract': Sub,
  'sol2-square': Square,
  'sol2-finish': Finish,
  traps: Traps,
  variant: Variant,
  try2: PauseV,
  'variant-solve': VarSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the three equations + P with its trails and a faint triangle with a "?". No answer.
export const Thumb: React.FC = () => {
  const TM = view(130, 650, 105);
  const A = TM(Am);
  const B = TM(Bm);
  const Cc = TM(Cm);
  const P = TM(Pm);
  const eqs = ['27', '16', '43'].map((n, i) => `${EQ[i].replace(/=\d+$/, '')}=\\mathbf{${n}}`);
  return (
    <div style={{ position: 'absolute', inset: 0, background: C.bg, fontFamily: NUNITO, color: C.ink }}>
      <div style={{ position: 'absolute', left: 60, top: 48, background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 40, fontWeight: 800 }}>AMC 10 Practice</div>
      <div style={{ position: 'absolute', left: 60, top: 140, fontSize: 96, fontWeight: 900, lineHeight: 1.08, whiteSpace: 'nowrap' }}>
        <div>A Hidden</div>
        <div style={{ color: C.violet }}>Triangle?</div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 362, display: 'flex', flexDirection: 'column', gap: 0 }}>
        {eqs.map((e, i) => (
          <div key={i} style={{ whiteSpace: 'nowrap' }}>
            <Tex tex={e} size={54} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 560, top: 0 }}>
        <svg width={720} height={720} viewBox="0 0 720 720">
          <path d={`M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${Cc[0]} ${Cc[1]} Z`} fill="none" stroke={C.muted} strokeWidth={6} strokeDasharray="14 12" opacity={0.6} />
          <Seg a={P} b={A} color={GX} w={12} />
          <Seg a={P} b={B} color={VY} w={12} />
          <Seg a={P} b={Cc} color={AZ} w={12} />
          <Dot p={P} color={C.ink} r={14} />
          <Arc c={P} r={46} a1={aPA} a2={aPB} color={S1} w={9} />
          <Arc c={P} r={46} a1={aPB} a2={aPC} color={S2} w={9} />
          <Arc c={P} r={46} a1={aPC} a2={aPA + 360} color={S3} w={9} />
          <Lbl p={side(P, A, 46, [1, 0])} text="x" color={GX} size={64} />
          <Lbl p={side(P, B, 40, [-1, -1])} text="y" color={VY} size={64} />
          <Lbl p={side(P, Cc, 46, [0, -1])} text="z" color={AZ} size={64} />
          <Lbl p={[P[0] + 190, P[1] - 330]} text="?" color={C.violet} size={150} />
        </svg>
      </div>
      <div style={{ position: 'absolute', left: 60, bottom: 28 }}>
        <BrandMark size={52} />
      </div>
    </div>
  );
};

export type { Scene };
