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
import WORDS from './words.json';

export const SLUG = '2026-12-28-hidden-triangle-5-7-8';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const R3 = Math.sqrt(3);
const GX = C.primary; // x trail
const VY = C.violet; // y trail
const AZ = C.amber; // z trail
const S1 = C.blue; // side AB / slice PAB
const S2 = '#d946a8'; // side BC / slice PBC
const S3 = '#14a8b8'; // side CA / slice PCA
const KC = S2; // K = xy + yz + zx
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const vx = cl(GX, 'x');
const vy = cl(VY, 'y');
const vz = cl(AZ, 'z');

const EQ = [`${vx}^2+${vx}${vy}+${vy}^2=25`, `${vy}^2+${vy}${vz}+${vz}^2=49`, `${vz}^2+${vz}${vx}+${vx}^2=64`];
const TARGET = `${vx}^2+${vy}^2+${vz}^2`;
const EQ_TINT = [S1, S2, S3];

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (t: string) => t.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (skip = which word of the phrase, nth = which occurrence). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    cur = -1;
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) {
        cur = k + tk.length;
        break;
      }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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
const CH = ['40', '49', '69', '89', '98'];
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
      <Lbl p={[cx + 168 * s * Math.cos((330 + 60) * Math.PI / 180), cy - 168 * s * Math.sin((330 + 60) * Math.PI / 180)]} text="120°" size={Math.max(48, 48 * s + 4)} color={C.muted} o={arcs} />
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

// ---------- main figure (to scale: AB = 5, BC = 7, CA = 8) ----------
const Am: Pt = [0, 0];
const Cm: Pt = [8, 0];
const Bm: Pt = [2.5, 4.33];
const Pm: Pt = [2.791, 2.148];
const Hm: Pt = [3.663, 2.82]; // foot of the height from B on line AP
const M = view(130, 770, 95);
const ang = (p: Pt, q: Pt) => {
  const a = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
  return a < 0 ? a + 360 : a;
};
const aPB = ang(Pm, Bm); // 97.6
const aPA = ang(Pm, Am); // 217.6
const aPC = ang(Pm, Cm); // 337.6

type MainProps = {
  m?: Map;
  trails?: [number, number, number];
  labels?: [number, number, number];
  pLbl?: number;
  arcs?: number;
  letters?: [number, number, number];
  sides?: [number, number, number];
  sideLbl?: [number, number, number];
  tri?: number;
  slices?: [number, number, number];
  trailO?: number;
  children?: React.ReactNode;
};
const Main: React.FC<MainProps> = ({ m = M, trails = [0, 0, 0], labels = [0, 0, 0], pLbl = 0, arcs = 0, letters = [0, 0, 0], sides = [0, 0, 0], sideLbl = [0, 0, 0], tri = 0, slices = [0, 0, 0], trailO = 1, children }) => {
  const A = m(Am);
  const B = m(Bm);
  const Cc = m(Cm);
  const P = m(Pm);
  const [lx, ly, lz] = [side(P, A, 40, [1, 1]), side(P, B, 38, [1, 0]), side(P, Cc, 40, [0, -1])];
  return (
    <g>
      <Poly3 pts={[A, B, Cc]} color={C.violet} o={0.1 * tri} />
      <Poly3 pts={[P, A, B]} color={S1} o={0.3 * slices[0]} />
      <Poly3 pts={[P, B, Cc]} color={S2} o={0.3 * slices[1]} />
      <Poly3 pts={[P, Cc, A]} color={S3} o={0.3 * slices[2]} />
      <Seg a={A} b={B} color={S1} w={9} p={sides[0]} />
      <Seg a={B} b={Cc} color={S2} w={9} p={sides[1]} />
      <Seg a={Cc} b={A} color={S3} w={9} p={sides[2]} />
      <Seg a={P} b={A} color={GX} w={8} p={trails[0]} o={trailO} />
      <Seg a={P} b={B} color={VY} w={8} p={trails[1]} o={trailO} />
      <Seg a={P} b={Cc} color={AZ} w={8} p={trails[2]} o={trailO} />
      {(trails[0] > 0 || pLbl > 0) && <Dot p={P} color={C.ink} r={11} o={trailO} />}
      <Lbl p={[P[0] + 62, P[1] - 32]} text="P" color={C.ink} o={pLbl} />
      <Lbl p={lx} text="x" color={GX} o={labels[0] * trailO} />
      <Lbl p={ly} text="y" color={VY} o={labels[1] * trailO} />
      <Lbl p={lz} text="z" color={AZ} o={labels[2] * trailO} />
      <Arc c={P} r={44} a1={aPB} a2={aPA} color={S1} o={arcs * trailO} w={7} p={arcs} />
      <Arc c={P} r={44} a1={aPA} a2={aPC} color={S3} o={arcs * trailO} w={7} p={arcs} />
      <Arc c={P} r={44} a1={aPC} a2={aPB + 360} color={S2} o={arcs * trailO} w={7} p={arcs} />
      <Lbl p={[P[0], P[1] + 104]} text="120°" size={48} color={C.muted} o={arcs * trailO} />
      <Lbl p={[A[0] - 40, A[1] + 34]} text="A" o={letters[0]} />
      <Lbl p={[B[0], B[1] - 44]} text="B" o={letters[1]} />
      <Lbl p={[Cc[0] + 40, Cc[1] + 34]} text="C" o={letters[2]} />
      <Lbl p={side(A, B, 44, [-1, -1])} text="5" color={S1} o={sideLbl[0]} />
      <Lbl p={side(B, Cc, 44, [1, -1])} text="7" color={S2} o={sideLbl[1]} />
      <Lbl p={side(Cc, A, 44, [0, 1])} text="8" color={S3} o={sideLbl[2]} />
      {children}
    </g>
  );
};

// =====================================================================
// scenes
// =====================================================================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gt = [wf(scene, 0, 'trails'), wf(scene, 0, 'campfire'), wf(scene, 0, 'third')];
  const g = (i: number): number => pulse(f, gt[i], gt[i] + 26) * 0.8 + ease(f, gt[i], 6) * 0.2;
  const link = ease(f, wf(scene, 1, 'solves'), 24);
  const x2 = lerp(780, 960, link);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Eq key={i} x={1000} y={250 + i * 150} start={-30} size={68} tex={EQ[i]} />
      ))}
      <Stage>
        <Camp cx={450} cy={500} s={1} glow={[g(0), g(1), g(2)]} arcs={ease(f, wf(scene, 0, 'third'), 14)} />
        {link > 0 && (
          <g opacity={link}>
            <line x1={780} y1={470} x2={x2} y2={470} stroke={C.violet} strokeWidth={7} strokeDasharray="16 14" strokeLinecap="round" />
            <path d={`M ${x2 - 26} 446 L ${x2} 470 L ${x2 - 26} 494`} fill="none" stroke={C.violet} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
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
      <Text x={100} y={126} w={1300} size={48} weight={800} color={C.muted} style={fadeUp(f, -20)}>
        x, y and z are positive numbers.
      </Text>
      {[0, 1, 2].map((i) => (
        <Eq key={i} x={100} y={200 + i * 112} start={-20} size={64} tex={EQ[i]} tint={tint(i)} tintColor={EQ_TINT[i]} />
      ))}
      <Eq x={100} y={560} start={-20} size={72} tex={`\\text{Find }${TARGET}`} tint={tt} tintColor={C.primary} />
      <Chips x={100} y={700} />
      <Stage>
        <Camp cx={1540} cy={450} s={0.92} glow={[0.5, 0.5, 0.5]} arcs={1} o={0.9} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = ease(f, wf(scene, 0, 'one by one'), 18);
  const messy = fadeUp(f, wf(scene, 1, 'messy'));
  return (
    <>
      <Text x={110} y={140} w={900} size={48} weight={800} color={C.primary} style={fadeUp(f, 0)}>
        We want this:
      </Text>
      <BoxTex x={110} y={220} tex={TARGET} size={104} start={wf(scene, 0, 'squares')} />
      <Text x={110} y={470} w={900} size={48} weight={800} color={C.muted} style={fadeUp(f, wf(scene, 0, 'not'))}>
        Not these, one by one:
      </Text>
      <div style={{ position: 'absolute', left: 110, top: 540, ...fadeUp(f, wf(scene, 0, 'not')) }}>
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
      {[0, 1, 2].map((i) => (
        <Eq key={i} x={1180} y={150 + i * 105} start={-20} size={60} tex={EQ[i]} />
      ))}
      <Chips x={110} y={710} />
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
      <Text x={100} y={125} w={1000} size={48} weight={800} color={C.muted} style={fadeUp(f, 4)}>
        x, y, z positive
      </Text>
      <Stage>
        <Camp cx={985} cy={400} s={0.8} glow={[0.5, 0.5, 0.5]} arcs={1} o={0.9} />
      </Stage>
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
  const l1 = wf(scene, 1, 'pythagoras');
  const wider = wf(scene, 1, 'wider');
  const th = lerp(90, 60, ease(f, wider, 40)); // math angle of side b
  const bTip: Pt = [O[0] + 340 * Math.cos((th * Math.PI) / 180), O[1] - 340 * Math.sin((th * Math.PI) / 180)];
  const open = ease(f, l1, 12);
  const deg = Math.round(180 - th);
  const aLbl = ease(f, wf(scene, 2, 'sides'), 10);
  const ext = ease(f, wf(scene, 2, 'extend'), 18);
  const arc60 = ease(f, wf(scene, 3, 'sixty degrees'), 16);
  const t30 = wf(scene, 3, 'thirty');
  const perp = ease(f, t30, 16);
  const tag = ease(f, t30, 10);
  const lb = ease(f, wf(scene, 4, 'b over two'), 10);
  const lh = ease(f, wf(scene, 4, 'b root three'), 10);
  const big = ease(f, wf(scene, 5, 'pythagoras'), 14);
  const merged = wf(scene, 6, 'add up');
  const doneT = wf(scene, 6, 'we get', 1);
  const done = ease(f, doneT, 8);
  const claim = `c^2=a^2+ab+b^2\\iff 120^\\circ\\;${done > 0.5 ? cl('#21c45d', '\\checkmark') : '?'}`;
  const bMid = side(O, bTip, 40, [-1, -1]);
  return (
    <>
      <Eq x={80} y={125} start={wf(scene, 0, 'look')} size={64} tex={`x^2+${cl(C.violet, 'xy')}+y^2`} />
      <Eq x={620} y={131} start={wf(scene, 0, 'pythagoras')} size={56} color={C.muted} tex="a^2+b^2=c^2" />
      <Eq x={80} y={220} start={wf(scene, 1, 'one hundred twenty')} size={56} tex={claim} />
      <Eq x={80} y={305} start={wf(scene, 5, 'a plus b')} size={56} tex="c^2=\left(a+\dfrac{b}{2}\right)^2+\left(\dfrac{b\sqrt3}{2}\right)^2" />
      <Eq x={80} y={530} start={wf(scene, 6, 'expand')} size={56} tex={`=a^2+ab+${merged <= f ? cl(C.primary, '\\dfrac{b^2}{4}+\\dfrac{3b^2}{4}') : '\\dfrac{b^2}{4}+\\dfrac{3b^2}{4}'}`} />
      <Eq x={80} y={710} start={doneT} size={56} tex={`=a^2+ab+${cl(C.primary, 'b^2')}`} box={done} />
      <Stage>
        <Poly3 pts={[O, Fp, Qp]} color={C.primary} o={0.16 * ease(f, t30, 12)} />
        <Poly3 pts={[Ap, Fp, Qp]} color={C.violet} o={0.14 * big} />
        <Seg a={O} b={Ap} color={S1} w={9} p={open} />
        <Seg a={O} b={f < wf(scene, 2, 'sides') ? bTip : Qp} color={S2} w={9} p={open} />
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
const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (a: number, b: number) => ease(f, a, b);
  const [tx, ty, tz] = sq(scene, 0, 'x y z', 'trails');
  const tr: [number, number, number] = [t(tx, 18), t(ty, 18), t(tz, 18)];
  const lab: [number, number, number] = [t(tx, 8), t(ty, 8), t(tz, 8)];
  const [la, lb, lc] = sq(scene, 1, 'a b c', 'ends');
  const letters: [number, number, number] = [t(la, 8), t(lb, 8), t(lc, 8)];
  const ab = wf(scene, 1, 'a b squared');
  const bc = wf(scene, 2, 'b c squared');
  const ca = wf(scene, 2, 'c a squared');
  const sides: [number, number, number] = [t(ab, 22), t(bc, 22), t(ca, 22)];
  const starts = [ab, bc, ca];
  const [t5, t7, t8] = sq(scene, 3, 'five seven eight', 'sides');
  const lens = [t5, t7, t8];
  const sideLbl: [number, number, number] = [t(t5, 8), t(t7, 8), t(t8, 8)];
  const sideTex = [`AB^2=25${f >= t5 ? '\\ \\Rightarrow\\ AB=5' : ''}`, `BC^2=49${f >= t7 ? '\\ \\Rightarrow\\ BC=7' : ''}`, `CA^2=64${f >= t8 ? '\\ \\Rightarrow\\ CA=8' : ''}`];
  const popS = pop(f, wf(scene, 3, "heron's"));
  void lens;
  return (
    <>
      <Stage>
        <Main trails={tr} labels={lab} pLbl={t(wf(scene, 0, 'point'), 8)} arcs={t(wf(scene, 0, 'third'), 18)} letters={letters} sides={sides} sideLbl={sideLbl} />
      </Stage>
      {[0, 1, 2].map((i) => (
        <div key={i}>
          <Eq x={1000} y={120 + i * 195} start={starts[i] - 8} size={56} tex={EQ[i]} tint={ease(f, starts[i], 8)} tintColor={EQ_TINT[i]} />
          <Eq x={1000} y={210 + i * 195} start={starts[i] + 10} size={60} tex={sideTex[i]} color={EQ_TINT[i]} />
        </div>
      ))}
      {popS > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 705, transform: `scale(${popS})`, transformOrigin: 'left center', whiteSpace: 'nowrap', background: C.card, padding: '8px 34px', borderRadius: 26, border: `7px solid ${C.violet}`, boxShadow: '0 12px 30px rgba(123,97,255,0.25)', fontSize: 64, fontWeight: 900, color: C.violet }}>
          Heron's formula
        </div>
      )}
    </>
  );
};

// ---------- sol1-heron ----------
const Heron: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const full: [number, number, number] = [1, 1, 1];
  const [d5, d3, d2] = sq(scene, 0, 'five three two', 'turn');
  const tArea = wf(scene, 1, 'the area');
  const tTen = wf(scene, 1, 'ten root three');
  return (
    <>
      <Stage>
        <Main trails={full} labels={full} pLbl={1} arcs={1} letters={full} sides={full} sideLbl={full} tri={1} trailO={0.25} />
      </Stage>
      <Eq x={680} y={97} start={-10} size={56} tex="\text{Area}=\sqrt{s(s-5)(s-7)(s-8)}" />
      <Pill x={680} y={200} color={C.violet} style={{ ...fadeUp(f, -10), fontSize: 48 }}>s = half the perimeter</Pill>
      <Eq x={1000} y={290} start={wf(scene, 0, 'half')} size={56} tex="s=\dfrac{5+7+8}{2}=10" />
      <Eq x={880} y={430} start={d5 - 6} size={56} tex={`s-5=5${f >= d3 - 6 ? ',\\ s-7=3' : ''}${f >= d2 - 6 ? ',\\ s-8=2' : ''}`} />
      <Eq x={1000} y={528} start={wf(scene, 1, 'multiply')} size={58} tex={`10\\cdot5\\cdot3\\cdot2${f >= wf(scene, 1, 'three hundred') ? '=300' : ''}`} />
      <Eq x={1000} y={620} start={tArea} size={58} tex="\text{Area}=\sqrt{300}" />
      <Eq x={1000} y={716} start={tTen - 24} size={58} tex="=\sqrt{100}\cdot\sqrt3=10\sqrt3" box={ease(f, tTen, 10)} />
    </>
  );
};

// ---------- sol1-slices ----------
// the slice drawn on its own: P at the origin, A to the left (x), B at 60 degrees from the extension (y)
const SP = view(1480, 480, 170);
const sP = SP([0, 0]);
const sA = SP([-2.2, 0]);
const sB = SP([0.675, 1.169]);
const sH = SP([0.675, 0]);
const sEnd = SP([1.3, 0]);
const Slices: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (a: number, b = 12) => ease(f, a, b);
  const t0 = wf(scene, 0, 'slices');
  const sl: [number, number, number] = [t(t0), t(t0 + 14), t(t0 + 28)];
  const full: [number, number, number] = [1, 1, 1];
  const focus = t(wf(scene, 1, 'a slice'));
  const all3 = wf(scene, 3, 'all three');
  const dim = focus * (1 - t(all3));
  const slF: [number, number, number] = [sl[0], sl[1] * (1 - 0.8 * dim), sl[2] * (1 - 0.8 * dim)];
  const tH = wf(scene, 1, 'height');
  const ext = t(tH, 16);
  const hgt = t(tH + 12, 16);
  const arc = t(wf(scene, 1, 'sixty'), 14);
  const lh = t(wf(scene, 1, 'y root three'), 10);
  const tK = wf(scene, 3, 'call');
  const tArea2 = wf(scene, 2, 'root three over four');
  return (
    <>
      <Stage>
        <Main trails={full} labels={full} pLbl={1} arcs={0.0001} letters={full} sides={full} slices={slF} />
        {focus > 0 && (
          <g opacity={focus}>
            <Seg a={sA} b={sP} color={GX} w={8} />
            <Seg a={sP} b={sB} color={VY} w={8} />
            <Seg a={sB} b={sA} color={S1} w={6} />
            <Poly3 pts={[sA, sP, sB]} color={S1} o={0.25} />
            <Dot p={sP} color={C.ink} r={10} />
            <Lbl p={side(sA, sP, 36, [0, 1])} text="x" color={GX} />
            <Lbl p={side(sP, sB, 40, [-1, -1])} text="y" color={VY} />
            <Seg a={sP} b={sEnd} color={C.muted} w={7} p={ext} dash="14 12" />
            <Seg a={sB} b={sH} color={C.muted} w={7} p={hgt} dash="14 12" />
            <RightMark at={sH} toward={sP} along={sB} o={hgt} s={22} />
            <Arc c={sP} r={58} a1={0} a2={60} color={C.primary} w={7} o={arc} p={arc} />
            <Lbl p={[sP[0] + 112, sP[1] + 38]} text="60°" size={48} color={C.primary} o={arc} />
            <Lbl p={[sH[0] + 118, (sB[1] + sH[1]) / 2]} text="y√3/2" color={C.primary} o={lh} />
          </g>
        )}
      </Stage>
      <Pill x={1000} y={120} color={C.violet} style={{ ...fadeUp(f, wf(scene, 1, 'a slice')), fontSize: 48, display: f < all3 ? 'block' : 'none' }}>slice PAB: sides x and y</Pill>
      <Eq x={960} y={560} start={wf(scene, 2, 'so its area')} out={all3 - 8} size={56} tex={`\\text{area}=\\dfrac12\\cdot x\\cdot\\dfrac{y\\sqrt3}{2}${f >= tArea2 ? '=\\dfrac{\\sqrt3}{4}xy' : ''}`} />
      <Eq x={960} y={560} start={all3} size={56} tex={`\\dfrac{\\sqrt3}{4}(xy+yz+zx)${f >= tK + 20 ? '=\\dfrac{\\sqrt3}{4}K' : ''}`} />
      <Pill x={1040} y={735} color={KC} style={{ ...fadeUp(f, tK), fontSize: 52, display: f < tK ? 'none' : 'block' }}>K = xy + yz + zx</Pill>
    </>
  );
};

// ---------- sol1-solve ----------
const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTen = wf(scene, 0, 'ten root three');
  const cancelled = f >= wf(scene, 1, 'root three');
  const rowB = cancelled ? 'K=10\\cancel{\\sqrt3}\\cdot\\dfrac{4}{\\cancel{\\sqrt3}}' : 'K=10\\sqrt3\\cdot\\dfrac{4}{\\sqrt3}';
  const rev = wf(scene, 1, 'k is forty', 2);
  const res = pop(f, rev);
  const nd = wf(scene, 1, 'not done');
  const pu = 1 + 0.12 * pulse(f, nd, nd + 30);
  return (
    <>
      <Eq x={300} y={120} start={wf(scene, 0, 'same')} size={64} tex={`\\dfrac{\\sqrt3}{4}K=${f >= tTen - 4 ? '10\\sqrt3' : '\\text{area}'}`} />
      <Eq x={300} y={310} start={wf(scene, 1, 'multiply')} size={64} tex={rowB} />
      {res > 0.01 && (
        <div style={{ position: 'absolute', left: 300, top: 490, transform: `scale(${Math.min(res, 1.05)})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
          <Tex tex="K=40" size={110} color={KC} />
        </div>
      )}
      <div style={{ position: 'absolute', left: 300, top: 690, opacity: ease(f, nd, 10), transform: `scale(${pu})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
        <Tex tex={`${TARGET}=\\,?`} size={84} color={C.primary} />
      </div>
    </>
  );
};

// ---------- sol1-finish ----------
const sqc = (v: string, c: string, on: boolean) => (on ? cl(c, `${v}^2`) : `${v}^2`);
const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tl = wf(scene, 0, 'each square');
  const on = [f >= tl, f >= tl + 18, f >= tl + 36];
  const kOn = f >= wf(scene, 0, 'one k');
  const kc = (s: string) => (kOn ? cl(KC, s) : s);
  const e = [
    `${sqc('x', GX, on[0])}+${kc('xy')}+${sqc('y', VY, on[1])}=25`,
    `${sqc('y', VY, on[1])}+${kc('yz')}+${sqc('z', AZ, on[2])}=49`,
    `${sqc('z', AZ, on[2])}+${kc('zx')}+${sqc('x', GX, on[0])}=64`,
  ];
  const t138 = wf(scene, 1, 'one hundred');
  const tForty = wf(scene, 2, 'forty');
  const t98 = wf(scene, 2, 'ninety');
  const t49 = wf(scene, 3, 'forty nine');
  const r = ease(f, t49, 8);
  const sum = `2(${vx}^2+${vy}^2+${vz}^2)+${cl(KC, 'K')}`;
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Eq key={i} x={140} y={110 + i * 85} start={wf(scene, 0, 'now add', 0, i * 6)} size={58} tex={e[i]} />
      ))}
      <div style={{ position: 'absolute', left: 140, top: 374, width: 700, height: 6, background: C.line, borderRadius: 3, opacity: ease(f, wf(scene, 0, 'each square'), 8) }} />
      <Eq x={140} y={384} start={wf(scene, 1, 'so two')} size={58} tex={`${sum}${f >= t138 ? '=138' : ''}`} />
      <Eq x={1000} y={200} start={t138} size={56} color={C.muted} tex="25+49+64=138" />
      <Eq x={140} y={474} start={wf(scene, 2, 'take away')} size={58} tex={`2(${vx}^2+${vy}^2+${vz}^2)=138-${f >= tForty ? '40' : cl(KC, 'K')}${f >= t98 ? '=98' : ''}`} />
      <Eq x={140} y={572} start={wf(scene, 3, 'cut it')} size={58} tex={`${TARGET}=98\\div2${f >= t49 ? '=49' : ''}`} box={r} />
      <Chips x={140} y={715} states={[{}, { right: t49 + 2 }, {}, {}, {}]} start={-20} />
      <Chime at={lineEnd(scene, 3)} />
      <Confetti x={1300} y={420} start={t49} seed={11} />
    </>
  );
};

// ---------- sol2 ----------
const Sub: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const canc = f >= wf(scene, 1, 'cancels');
  const zz = canc ? '\\cancel{z^2}' : 'z^2';
  const t15 = wf(scene, 2, 'fifteen');
  const tT = wf(scene, 3, 'call');
  return (
    <>
      <Eq x={120} y={110} start={wf(scene, 0, 'prefer')} size={64} tex="K=xy+yz+zx=\,?" />
      <Eq x={120} y={215} start={-10} size={56} color={C.muted} tex={`2(${vx}^2+${vy}^2+${vz}^2)+K=138`} />
      <Eq x={120} y={330} start={wf(scene, 1, 'take')} size={56} tex={`(${zz}+zx+x^2)-(y^2+yz+${zz})=64-49`} />
      <Eq x={120} y={440} start={wf(scene, 2, "what's")} size={56} tex={`x^2-y^2+z(x-y)=${f >= t15 ? '15' : '64-49'}`} />
      <Eq x={120} y={550} start={wf(scene, 2, 'factors')} size={64} tex={`(x-y)(x+y+z)${f >= t15 ? '=15' : ''}`} box={ease(f, tT, 8)} />
      <Pill x={1200} y={430} color={C.violet} style={{ ...fadeUp(f, tT), fontSize: 52 }}>T = x + y + z</Pill>
      <Eq x={1200} y={540} start={tT + 8} size={56} tex="(x-y)T=15" />
      <Eq x={1200} y={640} start={wf(scene, 3, 'twenty four')} size={56} tex="(z-x)T=24" />
      <Eq x={1200} y={740} start={wf(scene, 3, 'thirty nine')} size={56} tex="(z-y)T=39" />
    </>
  );
};

const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2322 = wf(scene, 0, 'two thousand');
  return (
    <>
      <Eq x={90} y={118} start={wf(scene, 0, 'square and add')} size={56} tex={`${cl(C.violet, '\\bigl[(x-y)^2+(z-x)^2+(z-y)^2\\bigr]')}\\,T^2`} />
      <Eq x={90} y={215} start={wf(scene, 0, 'makes')} size={56} tex={`=15^2+24^2+39^2${f >= t2322 ? '=2322' : ''}`} />
      <Text x={1200} y={135} w={660} size={48} weight={800} color={C.violet} style={fadeUp(f, wf(scene, 0, 'squares'))}>
        the squared differences
      </Text>
      <Eq x={90} y={330} start={wf(scene, 1, 'the squares')} size={56} tex={`${cl(C.violet, '(x-y)^2+(z-x)^2+(z-y)^2')}=2(x^2+y^2+z^2)-2K`} />
      <Eq x={90} y={430} start={wf(scene, 1, 'two k', 0, 6)} size={58} tex="=(138-K)-2K=138-3K" box={ease(f, wf(scene, 1, 'three k'), 8)} />
      <Eq x={90} y={560} start={wf(scene, 2, 'and t squared')} size={56} tex="T^2=x^2+y^2+z^2+2K" />
      <Eq x={90} y={660} start={wf(scene, 2, 'works out')} size={58} tex="=\dfrac{138-K}{2}+2K=\dfrac{138+3K}{2}" box={ease(f, wf(scene, 2, 'over two'), 8)} />
    </>
  );
};

const Fin2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4644 = wf(scene, 0, 'four thousand');
  const t14400 = wf(scene, 1, 'fourteen');
  const cards = ease(f, wf(scene, 3, 'which route'), 14);
  const rows = 1 - ease(f, wf(scene, 3, 'which route', 0, -6), 10);
  return (
    <>
      <div style={{ opacity: rows }}>
        <Eq x={110} y={120} start={wf(scene, 0, 'put them')} size={58} tex="(138-3K)\cdot\dfrac{138+3K}{2}=2322" />
        <Pill x={1130} y={155} color={C.violet} style={{ ...fadeUp(f, wf(scene, 0, 'together')), fontSize: 52 }}>× 2</Pill>
        <Eq x={110} y={280} start={wf(scene, 0, 'times')} size={58} tex={`(138-3K)(138+3K)${f >= t4644 ? '=4644' : ''}`} />
        <Eq x={110} y={395} start={wf(scene, 1, 'one hundred')} size={58} tex="138^2-9K^2=4644" />
        <Eq x={1150} y={395} start={wf(scene, 1, 'nineteen')} size={58} tex="138^2=19044" color={C.muted} />
        <Eq x={110} y={505} start={wf(scene, 1, 'so nine')} size={58} tex={`9K^2=19044-4644${f >= t14400 ? '=14400' : ''}`} />
        <Eq x={110} y={610} start={wf(scene, 2, 'k squared')} size={58} tex="K^2=1600" />
        <Eq x={110} y={715} start={wf(scene, 2, 'positive')} size={62} tex="K>0\ \Rightarrow\ K=40" box={ease(f, wf(scene, 2, 'k is forty', 2), 8)} />
        <Eq x={1000} y={650} start={wf(scene, 2, 'that gives')} size={62} tex="\dfrac{138-40}{2}=49" color={C.green} />
      </div>
      {cards > 0 && (
        <>
          {[
            { x: 200, title: '★ Picture', body: 'spot a² + ab + b²', color: C.primary },
            { x: 1000, title: 'Algebra', body: 'no picture needed', color: C.violet },
          ].map((c, i) => (
            <div key={i} style={{ position: 'absolute', left: c.x, top: 250, width: 720, height: 360, borderRadius: 32, background: C.card, border: `8px solid ${c.color}`, boxShadow: '0 12px 36px rgba(30,40,80,0.1)', padding: '40px 44px', opacity: cards, transform: `translateY(${(1 - cards) * 30}px)` }}>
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
        <div style={{ fontSize: 52, fontWeight: 900, color: C.red, marginBottom: 12 }}>{tag}</div>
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
  const ink = C.ink;
  return (
    <>
      <Chips x={300} y={140} states={st} />
      <TrapCard start={wf(scene, 1, 'choice')} out={at(scene, 2, 0)} tag="Choice A: stopped at K">
        <Eq x={rowX} y={380} start={wf(scene, 1, 'stop')} size={62} color={ink} tex="K=xy+yz+zx=40" />
        <Eq x={rowX} y={540} start={wf(scene, 1, 'not the squares')} size={62} color={C.red} tex="\cancel{x^2+y^2+z^2=40}" />
      </TrapCard>
      <TrapCard start={wf(scene, 2, 'choice')} out={at(scene, 3, 0)} tag="Choice C: K never taken away">
        <Eq x={rowX} y={380} start={wf(scene, 2, 'cut')} size={62} color={ink} tex="2(x^2+y^2+z^2)+K=138" />
        <Eq x={rowX} y={540} start={wf(scene, 2, 'forget')} size={62} color={C.red} tex="\cancel{x^2+y^2+z^2=\dfrac{138}{2}}" />
      </TrapCard>
      <TrapCard start={wf(scene, 3, 'choice')} out={at(scene, 4, 0)} tag="Choice D: added the two sums">
        <Eq x={rowX} y={380} start={wf(scene, 3, 'find')} size={62} color={ink} tex="K=40,\quad x^2+y^2+z^2=49" />
        <Eq x={rowX} y={540} start={wf(scene, 3, 'add')} size={62} color={C.red} tex="\cancel{x^2+y^2+z^2=40+49}" />
      </TrapCard>
      <TrapCard start={wf(scene, 4, 'choice')} tag="Choice E: forgot to halve">
        <Eq x={rowX} y={380} start={wf(scene, 4, 'take')} size={62} color={ink} tex="2(x^2+y^2+z^2)=138-40=98" />
        <Eq x={rowX} y={540} start={wf(scene, 4, 'forget')} size={62} color={C.red} tex="\cancel{x^2+y^2+z^2=98}" />
      </TrapCard>
      <Text x={300} y={340} w={1500} size={72} weight={800} color={C.muted} style={{ ...fadeUp(f, 4), display: f < wf(scene, 1, 'choice') ? 'block' : 'none' }}>
        One small slip each.
      </Text>
    </>
  );
};

// ---------- variant ----------
const EQV_RHS = ['4', '49', '49'];
const lhs = (i: number) => EQ[i].replace(/=\d+$/, '');
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [r0, r1, , , r2] = sq(scene, 0, 'four forty nine and forty nine');
  const rt = [r0, r1, r2];
  return (
    <>
      <Text x={100} y={125} w={1000} size={48} weight={800} color={C.violet} style={fadeUp(f, 0)}>
        Same left sides, new right sides
      </Text>
      {[0, 1, 2].map((i) => (
        <Eq key={i} x={100} y={220 + i * 125} start={wf(scene, 0, 'same left')} size={68} tex={`${lhs(i)}${f >= rt[i] ? `=${EQV_RHS[i]}` : ''}`} />
      ))}
      <Eq x={100} y={640} start={wf(scene, 0, 'new right')} size={64} tex={`\\text{Find }${TARGET}`} />
    </>
  );
};

const PauseV: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Eq key={i} x={100} y={190 + i * 112} start={-20} size={60} tex={`${lhs(i)}=${EQV_RHS[i]}`} />
      ))}
      <Eq x={100} y={540} start={-20} size={66} tex={`${TARGET}=\\,?`} color={C.primary} />
      <Text x={100} y={125} w={1000} size={48} weight={800} color={C.muted} style={fadeUp(f, 4)}>
        New right sides
      </Text>
      <Countdown scene={scene} seconds={5} x={1520} y={480} tick={TICK} />
    </>
  );
};

// variant triangle: AB = 2, BC = CA = 7 (tall and thin)
const VM = view(250, 735, 74);
const VA = VM([0, 0]);
const VB = VM([2, 0]);
const VC = VM([1, 4 * R3]);
const VarSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (a: number, b = 12) => ease(f, a, b);
  const [s2, s7a, s7b] = sq(scene, 0, 'two seven seven', 'sides');
  const tFour = wf(scene, 1, 'four root three');
  const rev = wf(scene, 3, 'forty three');
  const res = pop(f, rev);
  const t102 = wf(scene, 3, 'one hundred two');
  const t86 = wf(scene, 3, 'take away');
  const t16 = wf(scene, 2, 'sixteen');
  return (
    <>
      <Stage>
        <Poly3 pts={[VA, VB, VC]} color={C.violet} o={0.12 * t(0, 16)} />
        <Seg a={VA} b={VB} color={S1} w={9} p={t(0, 20)} />
        <Seg a={VB} b={VC} color={S2} w={9} p={t(0, 20)} />
        <Seg a={VC} b={VA} color={S3} w={9} p={t(0, 20)} />
        <Lbl p={[VA[0] - 40, VA[1] + 34]} text="A" />
        <Lbl p={[VB[0] + 40, VB[1] + 34]} text="B" />
        <Lbl p={[VC[0], VC[1] - 44]} text="C" />
        <Lbl p={[(VA[0] + VB[0]) / 2, VA[1] + 48]} text="2" color={S1} o={t(s2, 10)} />
        <Lbl p={[(VB[0] + VC[0]) / 2 + 40, (VB[1] + VC[1]) / 2]} text="7" color={S2} o={t(s7a, 10)} />
        <Lbl p={[(VC[0] + VA[0]) / 2 - 40, (VC[1] + VA[1]) / 2]} text="7" color={S3} o={t(s7b, 10)} />
      </Stage>
      <Eq x={640} y={110} start={wf(scene, 0, 'half')} size={56} tex="s=\dfrac{2+7+7}{2}=8" />
      <Eq x={640} y={260} start={wf(scene, 1, 'multiply')} size={56} tex={`8\\cdot6\\cdot1\\cdot1${f >= wf(scene, 1, 'forty eight') ? '=48' : ''}`} />
      <Eq x={640} y={365} start={wf(scene, 1, 'the area')} size={56} tex={`\\text{Area}=\\sqrt{48}${f >= tFour - 10 ? '=4\\sqrt3' : ''}`} />
      <Eq x={640} y={480} start={wf(scene, 2, 'root three over four')} size={56} tex={`\\dfrac{\\sqrt3}{4}K=4\\sqrt3`} />
      <Eq x={640} y={640} start={t16 - 6} size={80} tex="K=16" color={KC} />
      <Eq x={1276} y={150} start={t102 - 6} size={60} tex="4+49+49=102" />
      <Eq x={1276} y={270} start={t86 - 6} size={60} tex="102-16=86" />
      {res > 0.01 && (
        <div style={{ position: 'absolute', left: 1282, top: 420, transform: `scale(${Math.min(res, 1.05)})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
          <Tex tex="86\div2=43" size={80} color={C.green} />
        </div>
      )}
      <Chime at={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = view(120, 660, 74);
  const full: [number, number, number] = [1, 1, 1];
  return (
    <>
      <Stage>
        <Main m={m} trails={full} pLbl={1} arcs={ease(f, wf(scene, 0, 'one hundred twenty'), 14)} letters={full} sides={full} tri={ease(f, wf(scene, 0, 'join'), 14)} />
      </Stage>
      <Eq x={800} y={150} start={wf(scene, 0, 'a squared')} size={78} tex="a^2+ab+b^2" />
      <Eq x={800} y={280} start={wf(scene, 0, 'means')} size={70} tex="\to\ \text{a }120^\circ\text{ triangle}" color={C.violet} />
      <Text x={800} y={420} w={1000} size={56} weight={800} style={fadeUp(f, wf(scene, 0, 'join'))}>
        Join three, then find the big triangle's area two ways.
      </Text>
      <Pill x={800} y={640} color={C.primary} style={{ ...fadeUp(f, wf(scene, 0, 'find')), fontSize: 48 }}>Heron's formula</Pill>
      <Pill x={1280} y={640} color={C.violet} style={{ ...fadeUp(f, wf(scene, 0, 'area')), fontSize: 48 }}>the three slices</Pill>
      <SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />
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
  'sol1-heron': Heron,
  'sol1-slices': Slices,
  'sol1-solve': Solve,
  'sol1-finish': Finish,
  'sol2-subtract': Sub,
  'sol2-square': Square,
  'sol2-finish': Fin2,
  traps: Traps,
  variant: Variant,
  try2: PauseV,
  'variant-solve': VarSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): chip, hook and the three equations with 25, 49, 64 bold. No answer.
export const Thumb: React.FC = () => {
  const eqs = ['25', '49', '64'].map((n, i) => `${EQ[i].replace(/=\d+$/, '')}=\\mathbf{${n}}`);
  return (
    <div style={{ position: 'absolute', inset: 0, background: C.bg, fontFamily: NUNITO, color: C.ink }}>
      <div style={{ position: 'absolute', left: 60, top: 48, background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 40, fontWeight: 800 }}>AMC 10 Practice</div>
      <div style={{ position: 'absolute', left: 60, top: 135, fontSize: 104, fontWeight: 900, lineHeight: 1.08, whiteSpace: 'nowrap' }}>
        <div>
          Too Messy to <span style={{ color: C.red }}>Solve?</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 305, display: 'flex', flexDirection: 'column', gap: 14 }}>
        {eqs.map((e, i) => (
          <div key={i} style={{ whiteSpace: 'nowrap' }}>
            <Tex tex={e} size={74} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', right: 50, bottom: 28 }}>
        <BrandMark size={56} />
      </div>
    </div>
  );
};

export type { Scene };
