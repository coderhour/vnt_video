import { createContext, useContext } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-30-two-balls-in-corner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- numbers (same as verify.py) ----------
const R3 = Math.sqrt(3);
const r = 3 - R3; // little r
const R = 3 + R3; // big R
const PANEL = 980;
const SMALL = C.primary; // little ball
const BIG = C.violet; // big ball
const FACE_COL = ['#3c83f6', '#f59f0a', '#14b8c4', '#e056c7']; // OAB, OBC, OCA, ABC

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const poly = (pts: Pt[]) => pts.map((p) => `${p[0]},${p[1]}`).join(' ');

// ---------- 3D view (oblique, matches the bank figure) ----------
const P3 = (x: number, y: number, z: number): Pt => [430 - 31.2 * x + 62.4 * y, 640 + 24 * x - 62.4 * z];
const O3 = P3(0, 0, 0);
const A3 = P3(6, 0, 0);
const B3 = P3(0, 6, 0);
const C3 = P3(0, 0, 6);
const G3 = P3(2, 2, 2);
const SC = P3(r, r, r); // little centre
const BC = P3(R, R, R); // big centre
const FAR = P3(7, 7, 7);
const BALL_R = 70;
const BALL_RR = 260;
const TOUCH_SMALL = [P3(r, r, 0), P3(0, r, r), P3(r, 0, r)]; // floor, wall x=0, wall y=0

const Ctx = createContext({ s: 1, bold: 1 });

/** Halo text. Size is in figure units; the zoom is compensated. */
const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 40, opacity = 1, anchor = 'middle' }) => {
  const { s } = useContext(Ctx);
  return opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size / s} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8 / s}>
      {text}
    </text>
  );
};

/** Maths label (KaTeX) at a screen position, centred. */
const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; opacity?: number }> = ({ x, y, tex, size = 52, color = C.ink, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity, background: 'rgba(246,247,251,0.88)', borderRadius: 14, padding: '2px 10px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const Ball: React.FC<{ c: Pt; rad: number; color: string; id: string; fill: number; opacity: number }> = ({ c, rad, color, id, fill, opacity }) => {
  const { s, bold } = useContext(Ctx);
  return opacity <= 0 ? null : (
    <g opacity={opacity}>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.85} />
          <stop offset="0.45" stopColor={color} stopOpacity={fill} />
          <stop offset="1" stopColor={color} stopOpacity={Math.min(1, fill * 1.5)} />
        </radialGradient>
      </defs>
      <circle cx={c[0]} cy={c[1]} r={rad} fill={`url(#${id})`} stroke={color} strokeWidth={(rad > 150 ? 7 : 6) * bold / s} />
      <circle cx={c[0]} cy={c[1]} r={7 * bold / s} fill={color} stroke="#fff" strokeWidth={2 / s} />
    </g>
  );
};

type Fig3Props = {
  s?: number; ax?: number; ay?: number; bold?: number; clip?: boolean; o?: number;
  names?: number; abc?: number; sixes?: number; rt?: number; face?: number; tint?: [number, number, number, number]; planes?: number;
  small?: number; big?: number; diag?: number; seg?: number; qmark?: number; edges?: number; children?: React.ReactNode;
};

/** The tetrahedron and its two balls. Opacities are 0..1 so scenes can fade pieces in. */
const Fig3: React.FC<Fig3Props> = ({ s = 1, ax = 430, ay = 640, bold = 1, clip, o = 1, names = 1, abc = 1, sixes = 0, rt = 0, face = 0.08, tint = [0, 0, 0, 0], planes = 0, small = 0, big = 0, diag = 0, seg = 0, qmark = 0, edges = 1, children }) => {
  const w = (n: number) => (n * bold) / s;
  const faces: Pt[][] = [[O3, A3, B3], [O3, B3, C3], [O3, C3, A3], [A3, B3, C3]];
  const k = 0.35;
  const ex: Pt = [-31.2 * k, 24 * k];
  const ey: Pt = [62.4 * k, 0];
  const ez: Pt = [0, -62.4 * k];
  const add = (...v: Pt[]): Pt => [O3[0] + v.reduce((a, b) => a + b[0], 0), O3[1] + v.reduce((a, b) => a + b[1], 0)];
  const marks: Pt[][] = [[add(), add(ex), add(ex, ey), add(ey)], [add(), add(ey), add(ey, ez), add(ez)], [add(), add(ez), add(ez, ex), add(ex)]];
  const planePts: Pt[][] = [
    [P3(0, 0, 0), P3(7, 0, 0), P3(7, 7, 0), P3(0, 7, 0)],
    [P3(0, 0, 0), P3(0, 7, 0), P3(0, 7, 7), P3(0, 0, 7)],
    [P3(0, 0, 0), P3(7, 0, 0), P3(7, 0, 7), P3(0, 0, 7)],
  ];
  const segEnd = mix(O3, FAR, diag);
  return (
    <Ctx.Provider value={{ s, bold }}>
      {clip && (
        <defs>
          <clipPath id="fclip"><rect x={0} y={110} width={940} height={750} /></clipPath>
        </defs>
      )}
      <g opacity={o} clipPath={clip ? 'url(#fclip)' : undefined}>
        <g transform={`translate(${ax - s * 430} ${ay - s * 640}) scale(${s})`}>
          {planes > 0 && planePts.map((p, i) => <polygon key={i} points={poly(p)} fill={FACE_COL[i]} opacity={0.13 * planes} />)}
          {faces.map((p, i) => (tint[i] > 0 ? <polygon key={i} points={poly(p)} fill={FACE_COL[i]} opacity={tint[i]} /> : null))}
          <Ball c={SC} rad={BALL_R} color={SMALL} id="gsmall" fill={0.3} opacity={small} />
          <polygon points={poly(faces[3])} fill={C.blue} opacity={face * abc} />
          <g opacity={edges} stroke={C.ink} fill="none" strokeLinecap="round" strokeLinejoin="round">
            {[A3, B3, C3].map((p, i) => <line key={i} x1={O3[0]} y1={O3[1]} x2={p[0]} y2={p[1]} strokeWidth={w(4)} strokeDasharray={`${w(14)} ${w(10)}`} opacity={0.7} />)}
          </g>
          <polygon points={poly(faces[3])} fill="none" stroke={C.ink} strokeWidth={w(6)} strokeLinejoin="round" opacity={edges * abc} />
          {rt > 0 && marks.map((m, i) => <polygon key={i} points={poly(m)} fill="none" stroke={C.ink} strokeWidth={w(3)} opacity={rt} />)}
          <Ball c={BC} rad={BALL_RR} color={BIG} id="gbig" fill={0.2} opacity={big} />
          {diag > 0 && <line x1={O3[0]} y1={O3[1]} x2={segEnd[0]} y2={segEnd[1]} stroke={C.amber} strokeWidth={w(6)} strokeDasharray={`${w(16)} ${w(10)}`} strokeLinecap="round" />}
          {seg > 0 && (
            <>
              <line x1={SC[0]} y1={SC[1]} x2={lerp(SC[0], BC[0], seg)} y2={lerp(SC[1], BC[1], seg)} stroke={C.ink} strokeWidth={w(7)} strokeDasharray={`${w(12)} ${w(9)}`} strokeLinecap="round" />
              <circle cx={SC[0]} cy={SC[1]} r={w(7)} fill={SMALL} stroke="#fff" strokeWidth={w(2)} />
              <circle cx={BC[0]} cy={BC[1]} r={w(7)} fill={BIG} stroke="#fff" strokeWidth={w(2)} opacity={seg} />
            </>
          )}
          <Lab p={[(SC[0] + BC[0]) / 2 + 52, (SC[1] + BC[1]) / 2 + 12]} text="?" size={64} opacity={qmark} color={C.ink} />
          {names > 0 && (
            <>
              <Lab p={[O3[0] - 30, O3[1] + 24]} text="O" opacity={names} />
              <Lab p={[A3[0] - 34, A3[1] + 28]} text="A" opacity={names} />
              <Lab p={[B3[0] + 36, B3[1]]} text="B" opacity={names} />
              <Lab p={[C3[0], C3[1] - 34]} text="C" opacity={names} />
            </>
          )}
          {sixes > 0 && (
            <>
              <Lab p={[309, 676]} text="6" opacity={sixes} color={C.amber} size={48} />
              <Lab p={[617, 604]} text="6" opacity={sixes} color={C.amber} size={48} />
              <Lab p={[398, 453]} text="6" opacity={sixes} color={C.amber} size={48} />
            </>
          )}
          {children}
        </g>
      </g>
    </Ctx.Provider>
  );
};

// ---------- slice view: the plane x = y through OC and the diagonal ----------
const S = (u: number, z: number): Pt => [140 + 60 * u, 800 - 60 * z];
const SO = S(0, 0);
const SM = S(3 * Math.SQRT2, 0);
const SCC = S(0, 6);
const SG = S(2 * Math.SQRT2, 2);
const SS = S(r * Math.SQRT2, r); // little centre
const SB = S(R * Math.SQRT2, R); // big centre
const DIAG_DIR: Pt = [Math.SQRT2 * 60, -60]; // per unit t
const SD = (t: number): Pt => [SO[0] + DIAG_DIR[0] * t, SO[1] + DIAG_DIR[1] * t];

const Slice: React.FC<{ small?: number; big?: number; diag?: number; rt?: number; o?: number; label?: number; children?: React.ReactNode }> = ({ small = 0, big = 0, diag = 1, rt = 0, o = 1, label = 1, children }) => {
  const end = SD(6.3 * diag);
  const a: Pt = [-0.816, 0.577];
  const b: Pt = [0.577, 0.816];
  const q = 30;
  const m: Pt[] = [SG, [SG[0] + a[0] * q, SG[1] + a[1] * q], [SG[0] + (a[0] + b[0]) * q, SG[1] + (a[1] + b[1]) * q], [SG[0] + b[0] * q, SG[1] + b[1] * q]];
  return (
    <Ctx.Provider value={{ s: 1, bold: 1 }}>
      <g opacity={o}>
        <polygon points={poly([SO, SM, SCC])} fill={FACE_COL[0]} opacity={0.1} />
        <line x1={60} y1={SO[1]} x2={880} y2={SO[1]} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <polyline points={poly([SCC, SO, SM])} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
        <line x1={SCC[0]} y1={SCC[1]} x2={SM[0]} y2={SM[1]} stroke={FACE_COL[3]} strokeWidth={8} strokeLinecap="round" />
        <Ball c={SS} rad={76} color={SMALL} id="ssmall" fill={0.3} opacity={small} />
        <Ball c={SB} rad={284} color={BIG} id="sbig" fill={0.2} opacity={big} />
        {diag > 0 && <line x1={SO[0]} y1={SO[1]} x2={end[0]} y2={end[1]} stroke={C.amber} strokeWidth={6} strokeDasharray="16 10" strokeLinecap="round" />}
        {rt > 0 && <polygon points={poly(m)} fill="none" stroke={C.ink} strokeWidth={4} opacity={rt} />}
        <Lab p={[SO[0] - 34, SO[1] + 20]} text="O" />
        <Lab p={[SCC[0] - 34, SCC[1] - 8]} text="C" />
        <Lab p={[SM[0], SM[1] + 40]} text="M" />
        <Lab p={[SCC[0] + 195, SCC[1] + 120]} text="face ABC" color={FACE_COL[3]} size={34} opacity={label} anchor="start" />
        {children}
      </g>
    </Ctx.Provider>
  );
};

const SliceTag: React.FC<{ f: number }> = ({ f }) => (
  <Text x={100} y={118} w={800} size={32} weight={700} color={C.muted} style={fadeUp(f, 6)}>
    slice through O, C and the middle of AB (M)
  </Text>
);

// ---------- small helpers ----------

/** A maths row on the right panel: fades up at `start`, optionally fades out at `fadeAt`, optionally slides to `moveTo` at `moveAt`. */
const Eq: React.FC<{ y: number; start: number; tex: string; size?: number; color?: string; fadeAt?: number; x?: number; box?: string; moveTo?: number; moveAt?: number }> = ({ y, start, tex, size = 52, color, fadeAt, x = PANEL, box, moveTo, moveAt }) => {
  const f = useCurrentFrame();
  const op = ease(f, start, 14) * (fadeAt === undefined ? 1 : 1 - ease(f, fadeAt, 12));
  if (op <= 0) return null;
  const yy = moveTo === undefined || moveAt === undefined ? y : lerp(y, moveTo, ease(f, moveAt, 18));
  return (
    <div style={{ position: 'absolute', left: x, top: yy + (1 - ease(f, start, 14)) * 22, opacity: op, whiteSpace: 'nowrap', ...(box && { border: `5px solid ${box}`, borderRadius: 22, padding: '4px 22px', marginLeft: -27 }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const ChimeAt: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** 0 → 1 at `a`, back to 0 at `b`. */
const bump = (f: number, a: number, b: number, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));

const Pulse: React.FC<{ p: Pt; start: number; color: string; dur?: number }> = ({ p, start, color, dur = 40 }) => {
  const f = useCurrentFrame();
  const t = (f - start) / dur;
  if (t < 0 || t > 1) return null;
  return <circle cx={p[0]} cy={p[1]} r={14 + 40 * t} fill="none" stroke={color} strokeWidth={7} opacity={1 - t} />;
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; width?: number; opacity?: number }> = ({ a, b, color, width = 9, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const u: Pt = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const n: Pt = [-u[1], u[0]];
  const h = 26;
  const p1: Pt = [b[0] - u[0] * h + n[0] * h * 0.55, b[1] - u[1] * h + n[1] * h * 0.55];
  const p2: Pt = [b[0] - u[0] * h - n[0] * h * 0.55, b[1] - u[1] * h - n[1] * h * 0.55];
  return (
    <g opacity={opacity}>
      <line x1={a[0]} y1={a[1]} x2={b[0] - u[0] * 8} y2={b[1] - u[1] * 8} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon points={poly([b, p1, p2])} fill={color} />
    </g>
  );
};

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; opacity?: number; dash?: string; t?: number }> = ({ a, b, color, width = 6, opacity = 1, dash, t = 1 }) =>
  opacity <= 0 || t <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], t)} y2={lerp(a[1], b[1], t)} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />
  );

const CHOICE_TEX = ['2\\sqrt3', '3\\sqrt2', '6', '4\\sqrt3', '6\\sqrt3'];

const QuestionCard: React.FC<{ f: number; marks?: [number, number, number] }> = ({ f, marks = [0, 0, 0] }) => (
  <div style={{ position: 'absolute', left: PANEL, top: 140, width: 880, background: C.card, borderRadius: 30, padding: '28px 40px', fontSize: 37, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
    Tetrahedron <Tex tex="OABC" size={38} /> has <Tex tex="OA=OB=OC=6" size={38} />, and the three edges at <Tex tex="O" size={38} /> are perpendicular. One ball lies{' '}
    <Mark on={marks[0]}>inside and touches all four faces</Mark>. A second ball lies{' '}
    <Mark on={marks[1]}>outside it, touching face ABC and the three planes through O</Mark>. <Mark on={marks[2]}>What is the distance between the centers?</Mark>
  </div>
);

const ChoiceRow: React.FC<{ start: (i: number) => number; y?: number; dim?: boolean }> = ({ start, y = 640, dim }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PANEL, top: y, width: 900, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
      {CHOICE_TEX.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), opacity: ease(f, start(i), 10) * (dim ? 0.5 : 1), background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={48} />
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = pop(f, at(scene, 0, 0.62));
  const x = ease(f, at(scene, 1, 0.1), 10);
  const cx = 1400;
  const cy = 470;
  return (
    <>
      <Stage>
        <Fig3 sixes={1} rt={1} small={1} big={1} seg={1} qmark={1} />
        {x > 0 && (
          <g opacity={x} stroke={C.red} strokeWidth={22} strokeLinecap="round">
            <line x1={cx - 190} y1={cy - 100} x2={lerp(cx - 190, cx + 190, x)} y2={lerp(cy - 100, cy + 100, x)} />
            <line x1={cx + 190} y1={cy - 100} x2={lerp(cx + 190, cx - 190, x)} y2={lerp(cy - 100, cy + 100, x)} />
          </g>
        )}
      </Stage>
      {chip > 0 && (
        <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) scale(${chip})`, background: C.red, color: '#fff', borderRadius: 999, padding: '10px 70px', boxShadow: '0 16px 40px rgba(239,67,67,0.3)' }}>
          <Tex tex="2\sqrt3\,?" size={150} color="#fff" />
        </div>
      )}
      <Text x={cx} y={590} w={800} size={46} weight={800} color={C.muted} align="center" style={fadeUp(f, at(scene, 0, 0.7))}>
        the tempting answer
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flash = bump(f, at(scene, 2, 0.15), at(scene, 2, 0.7), 8);
  return (
    <>
      <Stage>
        <Fig3
          sixes={ease(f, at(scene, 0, 0.45), 12)}
          rt={ease(f, at(scene, 0, 0.45), 12)}
          small={ease(f, at(scene, 1, 0.1), 16)}
          big={ease(f, at(scene, 2, 0.1), 18)}
          face={0.08 + 0.3 * flash}
          seg={ease(f, at(scene, 3, 0.2), 16)}
          qmark={ease(f, at(scene, 3, 0.4), 10)}
        />
      </Stage>
      <QuestionCard f={f} marks={[at(scene, 1, 0.3), at(scene, 2, 0.35), at(scene, 3, 0.1)]} />
      <ChoiceRow start={(i) => at(scene, 0, 0.2 + i * 0.05)} y={650} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, at(scene, 0, 0.35), 16);
  const hiS = ease(f, at(scene, 1, 0.1), 14);
  const hiB = ease(f, at(scene, 2, 0.1), 14);
  const pulseABC = bump(f, at(scene, 1, 0.4), at(scene, 1, 0.9), 10);
  return (
    <>
      <Stage>
        <Fig3
          sixes={1}
          rt={1}
          tint={[0.25 * t, 0.25 * t, 0.25 * t, 0]}
          planes={hiB}
          small={lerp(0.3, 1, hiS)}
          big={lerp(0.25, 1, hiB)}
          face={0.08 + 0.3 * pulseABC}
          seg={ease(f, at(scene, 2, 0.6), 14)}
          qmark={ease(f, at(scene, 2, 0.7), 10)}
        >
          <Lab p={[525, 686]} text="floor" size={40} opacity={t} color={FACE_COL[0]} />
          <Lab p={[700, 560]} text="wall" size={40} opacity={t} color={FACE_COL[1]} />
          <Lab p={[330, 560]} text="wall" size={40} opacity={t} color={FACE_COL[2]} />
        </Fig3>
      </Stage>
      <Check x={PANEL} y={190} start={at(scene, 0, 0.3)}>The corner O: a floor and two walls</Check>
      <Check x={PANEL} y={290} start={at(scene, 1, 0.15)}>
        <span style={{ color: SMALL }}>Small</span>&nbsp;ball: under face ABC
      </Check>
      <Check x={PANEL} y={390} start={at(scene, 2, 0.15)}>
        <span style={{ color: BIG }}>Big</span>&nbsp;ball: outside face ABC
      </Check>
      <Pill x={PANEL} y={520} color={C.amber} style={{ ...fadeUp(f, at(scene, 2, 0.7)), fontSize: 40 }}>
        distance between centers = ?
      </Pill>
    </>
  );
};

const makePause = (prompt: string, flat: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>{flat ? <Flat inside={1} outside={1} q={1} legs={1} /> : <Fig3 sixes={1} rt={1} small={1} big={1} seg={1} qmark={1} />}</Stage>
      <Text x={1330} y={140} w={760} size={44} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={1330} y={600} tick={TICK} />
    </>
  );
};

/** Sol 1, part 1: a ball in the corner has its centre on the diagonal. Zoomed in, then out. */
const Sol1Diag: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, at(scene, 4, 0.05), 26);
  const s = lerp(2.5, 1, z);
  const ax = lerp(400, 430, z);
  const ay = lerp(700, 640, z);
  const cube = ease(f, at(scene, 1, 0.1), 16);
  const tick = ease(f, at(scene, 0, 0.35), 14);
  const pts = {
    xo: P3(r, 0, 0), yo: P3(0, r, 0), xy: P3(r, r, 0), zo: P3(0, 0, r), xz: P3(r, 0, r), yz: P3(0, r, r),
  };
  const edge = (a: Pt, b: Pt, i: number) => <Seg key={i} a={a} b={b} color={C.ink} width={3 / s} opacity={0.55 * cube} />;
  const sx = (p: Pt): Pt => [ax + s * (p[0] - 430), ay + s * (p[1] - 640)];
  const n: Pt = [0.577, 0.816]; // perpendicular to the diagonal on screen (down-right)
  const dd = (p: Pt, k: number): Pt => [p[0] + n[0] * k, p[1] + n[1] * k];
  const guide = ease(f, at(scene, 4, 0.45), 14);
  return (
    <>
      <Stage>
        <Fig3 s={s} ax={ax} ay={ay} clip bold={0.9} names={z} abc={z} sixes={0} rt={0} face={0} small={1} big={z} diag={ease(f, at(scene, 4, 0.2), 20)} edges={1}>
          {[[O3, pts.xo], [pts.xo, pts.xy], [pts.xy, pts.yo], [pts.yo, O3], [pts.zo, pts.xz], [pts.zo, pts.yz], [pts.xo, pts.xz], [pts.yo, pts.yz], [pts.xy, SC], [pts.xz, SC], [pts.yz, SC], [O3, pts.zo]].map(([a, b], i) => edge(a, b, i))}
          {TOUCH_SMALL.map((p, i) => (
            <Seg key={i} a={SC} b={p} color={SMALL} width={7 / s} opacity={tick} />
          ))}
          <Seg a={O3} b={pts.xy} color={C.amber} width={8 / s} t={ease(f, at(scene, 2, 0.15), 16)} />
          <Seg a={pts.xy} b={SC} color={C.amber} width={8 / s} t={ease(f, at(scene, 3, 0.1), 16)} />
          <Seg a={O3} b={SC} color={C.red} width={8 / s} t={ease(f, at(scene, 3, 0.45), 16)} opacity={1 - z} />
          <Seg a={dd(O3, 16 / s)} b={dd(SC, 16 / s)} color={SMALL} width={12 / s} opacity={guide} />
          <Seg a={dd(O3, 34 / s)} b={dd(BC, 34 / s)} color={BIG} width={12 / s} opacity={guide} />
        </Fig3>
      </Stage>
      {/* labels r on the three perpendicular ticks (screen coordinates) */}
      {TOUCH_SMALL.map((p, i) => {
        const m = mix(SC, p, 0.5);
        const q = sx(m);
        const off: Pt[] = [[26, 22], [34, -6], [-34, -4]];
        return <TexAt key={i} x={q[0] + off[i][0] * 1.2} y={q[1] + off[i][1] * 1.2} tex="r" size={50} color={SMALL} opacity={tick * (1 - z)} />;
      })}
      <Eq y={190} start={at(scene, 2, 0.4)} tex="\sqrt{r^2+r^2}=r\sqrt2" />
      <Eq y={330} start={at(scene, 3, 0.45)} tex="\sqrt{(r\sqrt2)^2+r^2}=r\sqrt3" />
      <Eq y={500} start={at(scene, 4, 0.4)} size={48} tex="\text{to little center: }\sqrt3\,r" color={SMALL} />
      <Eq y={590} start={at(scene, 4, 0.6)} size={48} tex="\text{to big center: }\sqrt3\,R" color={BIG} />
    </>
  );
};

const Sol1Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = bump(f, at(scene, 1, 0.02), at(scene, 2, 0.0), 12);
  const hl = ease(f, at(scene, 0, 0.35), 14);
  const sq = bump(f, at(scene, 3, 0.3), at(scene, 4, 0.0), 10);
  const mid = (a: Pt, b: Pt): Pt => mix(a, b, 0.5);
  // tick marks across an edge (screen coords), perpendicular to it
  const tickAt = (a: Pt, b: Pt): React.ReactElement => {
    const m = mid(a, b);
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u: Pt = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
    return <line key={a[0] + b[0]} x1={m[0] - u[1] * 16} y1={m[1] + u[0] * 16} x2={m[0] + u[1] * 16} y2={m[1] - u[0] * 16} stroke={C.red} strokeWidth={8} strokeLinecap="round" />;
  };
  const sqU = 30;
  const sx0 = 590;
  const sy0 = 430;
  return (
    <>
      <SliceTag f={f} />
      <Stage>
        <Slice o={1 - three} rt={ease(f, at(scene, 1, 0.55), 12)} diag={ease(f, at(scene, 0, 0.1), 16)}>
          <Seg a={SO} b={SG} color={C.red} width={12} t={hl} />
          <circle cx={SG[0]} cy={SG[1]} r={12} fill={C.ink} opacity={hl} />
        </Slice>
        <Fig3 o={three} sixes={0} rt={0} diag={1} face={0.12}>
          {[[O3, A3], [O3, B3], [O3, C3]].map(([a, b]) => tickAt(a, b))}
          <circle cx={G3[0]} cy={G3[1]} r={11} fill={C.ink} />
          <Lab p={[G3[0] + 44, G3[1] + 6]} text="G" size={40} />
        </Fig3>
        {sq > 0 && (
          <g opacity={sq}>
            <rect x={sx0} y={sy0} width={6 * sqU} height={6 * sqU} fill={C.card} stroke={C.ink} strokeWidth={5} />
            <line x1={sx0 + 6 * sqU} y1={sy0} x2={sx0} y2={sy0 + 6 * sqU} stroke={FACE_COL[3]} strokeWidth={7} strokeDasharray="12 8" />
            <Lab p={[sx0 + 3 * sqU, sy0 + 6 * sqU + 32]} text="6" size={48} color={C.amber} />
            <Lab p={[sx0 - 28, sy0 + 3 * sqU]} text="6" size={48} color={C.amber} />
          </g>
        )}
      </Stage>
      <TexAt x={SG[0] - 78} y={SG[1] + 52} tex="h" size={60} color={C.red} opacity={hl * (1 - three)} />
      <TexAt x={sx0 + 4.4 * sqU + 22} y={sy0 + 4.4 * sqU + 10} tex="6\sqrt2" size={50} color={FACE_COL[3]} opacity={sq} />
      <Eq y={150} start={at(scene, 2, 0.1)} size={48} tex="[OAB]=\tfrac12\cdot6\cdot6=18" />
      <Eq y={232} start={at(scene, 2, 0.5)} tex="V=\tfrac13\cdot18\cdot6=36" />
      <Eq y={322} start={at(scene, 3, 0.2)} size={50} tex="AB=BC=CA=6\sqrt2" />
      <Eq y={412} start={at(scene, 4, 0.1)} size={48} tex="(6\sqrt2)^2=72" />
      <Eq y={500} start={at(scene, 4, 0.5)} size={50} tex="\tfrac{\sqrt3}{4}\cdot72=18\sqrt3" />
      <Eq y={600} start={at(scene, 5, 0.3)} size={50} tex="\tfrac13\cdot18\sqrt3\cdot h=36" />
      <Eq y={700} start={at(scene, 6, 0.35)} size={64} tex="h=2\sqrt3" color={C.green} box={C.green} />
    </>
  );
};

const Sol1Radii: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n: Pt = [0.577, 0.816];
  const off = (p: Pt, k: number): Pt => [p[0] + n[0] * k, p[1] + n[1] * k];
  const g1 = ease(f, at(scene, 0, 0.2), 16);
  const g2 = ease(f, at(scene, 0, 0.6), 16);
  const big1 = ease(f, at(scene, 3, 0.15), 16);
  const big2 = ease(f, at(scene, 3, 0.6), 16);
  const dimG = 1 - 0.55 * ease(f, at(scene, 3, 0.1), 10);
  return (
    <>
      <SliceTag f={f} />
      <Stage>
        <Slice small={1} big={ease(f, at(scene, 3, 0.05), 16)} rt={1} label={0}>
          <Seg a={SO} b={SS} color={SMALL} width={12} t={g1} opacity={dimG} />
          <Seg a={SS} b={SG} color="#08965f" width={12} t={g2} opacity={dimG} dash="3 14" />
          <circle cx={SS[0]} cy={SS[1]} r={10} fill={SMALL} opacity={g1} />
          <Seg a={off(SO, 22)} b={off(SB, 22)} color={BIG} width={12} t={big1} />
          <Arrow a={off(SB, 22)} b={off(SG, 22)} color="#4a35c9" width={10} opacity={big2} />
          <circle cx={SG[0]} cy={SG[1]} r={12} fill={C.ink} />
          <Pulse p={SG} start={at(scene, 4, 0.5)} color={C.red} />
          <Pulse p={SG} start={at(scene, 4, 0.75)} color={C.red} />
        </Slice>
      </Stage>
      <TexAt x={205} y={622} tex="\sqrt3\,r" size={48} color={SMALL} opacity={g1 * dimG} />
      <TexAt x={352} y={712} tex="r" size={48} color="#08965f" opacity={g2 * dimG} />
      <TexAt x={SB[0] + 60} y={SB[1] + 150} tex="\sqrt3\,R" size={52} color={BIG} opacity={big1} />
      <TexAt x={SB[0] - 128} y={SB[1] + 36} tex="R" size={52} color="#4a35c9" opacity={big2} />
      <Eq y={150} start={at(scene, 1, 0.3)} fadeAt={at(scene, 3, 0.0)} tex="\sqrt3\,r+r=2\sqrt3" />
      <Eq y={225} start={at(scene, 2, 0.05)} fadeAt={at(scene, 3, 0.0)} size={48} tex="r=\dfrac{2\sqrt3}{\sqrt3+1}" />
      <Eq y={385} start={at(scene, 2, 0.35)} fadeAt={at(scene, 3, 0.0)} size={48} tex="=\dfrac{2\sqrt3(\sqrt3-1)}{(\sqrt3+1)(\sqrt3-1)}" />
      <Eq y={545} start={at(scene, 2, 0.62)} fadeAt={at(scene, 3, 0.0)} size={48} tex="=\dfrac{6-2\sqrt3}{2}" />
      <Eq y={705} start={at(scene, 2, 0.88)} moveTo={150} moveAt={at(scene, 3, 0.0)} size={60} tex="r=3-\sqrt3" color={SMALL} box={SMALL} />
      <Eq y={270} start={at(scene, 4, 0.1)} size={52} tex="\sqrt3\,R-R=2\sqrt3" />
      <Eq y={365} start={at(scene, 4, 0.5)} size={50} tex="R=\dfrac{2\sqrt3}{\sqrt3-1}" />
      <Eq y={580} start={at(scene, 4, 0.8)} size={60} tex="R=3+\sqrt3" color={BIG} box={BIG} />
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const br = ease(f, at(scene, 0, 0.2), 18);
  const done = at(scene, 2, 0.97);
  return (
    <>
      <SliceTag f={f} />
      <Stage>
        <Slice small={1} big={1} rt={1} label={0}>
          <circle cx={SG[0]} cy={SG[1]} r={11} fill={C.ink} />
          <Seg a={SS} b={SB} color={C.red} width={9} t={br} />
          <circle cx={SS[0]} cy={SS[1]} r={10} fill={SMALL} />
          <circle cx={SB[0]} cy={SB[1]} r={10} fill={BIG} />
          <Pulse p={SG} start={at(scene, 3, 0.15)} color={C.red} />
          <Pulse p={SG} start={at(scene, 3, 0.4)} color={C.red} />
          <Lab p={[SG[0] - 40, SG[1] - 30]} text="G" size={48} opacity={ease(f, at(scene, 3, 0.1), 12)} />
        </Slice>
      </Stage>
      <TexAt x={(SS[0] + SB[0]) / 2 + 80} y={(SS[1] + SB[1]) / 2 + 60} tex="\text{centers}" size={48} color={C.red} opacity={br} />
      <Eq y={170} start={at(scene, 1, 0.05)} tex="R-r=2\sqrt3" color={C.muted} />
      <Eq y={270} start={at(scene, 1, 0.3)} size={48} tex="\sqrt3\,R-\sqrt3\,r=\sqrt3\,(R-r)" />
      <Eq y={370} start={at(scene, 1, 0.65)} size={52} tex="=\sqrt3\cdot2\sqrt3" />
      <Eq y={480} start={at(scene, 2, 0.45)} size={72} tex="=6" color={C.green} box={C.green} />
      <Pill x={PANEL} y={600} color={C.green} style={{ ...fadeUp(f, at(scene, 2, 0.6)), fontSize: 46 }}>Choice C: 6</Pill>
      <Answer x={1700} y={500} value="6" chime={CHIME} start={done} />
      <Confetti x={1700} y={500} start={done} seed={7} />
      <Text x={PANEL} y={690} w={900} size={38} weight={800} color={C.ink} style={fadeUp(f, at(scene, 3, 0.1))}>
        Check: both balls touch face ABC at G.
      </Text>
      <Eq y={745} start={at(scene, 3, 0.65)} size={48} tex="r+R=(3-\sqrt3)+(3+\sqrt3)=6" color={C.green} />
    </>
  );
};

const Sol2Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const segs1 = ease(f, at(scene, 0, 0.4), 20);
  const tintAt = [0.2, 0.4, 0.6, 0.8].map((t) => ease(f, at(scene, 1, t), 12));
  const toBig = ease(f, at(scene, 5, 0.05), 18);
  const wallsBig = [0.25, 0.5, 0.75].map((t) => ease(f, at(scene, 5, t), 12));
  const poke = ease(f, at(scene, 5, 0.8), 14);
  const smallGone = 1 - toBig;
  const tint: [number, number, number, number] = [
    0.28 * (tintAt[0] * smallGone + wallsBig[0] * toBig),
    0.28 * (tintAt[1] * smallGone + wallsBig[1] * toBig),
    0.28 * (tintAt[2] * smallGone + wallsBig[2] * toBig),
    0.28 * tintAt[3] * smallGone,
  ];
  const corners = [O3, A3, B3, C3];
  return (
    <>
      <Stage>
        <Fig3 sixes={0} rt={0} small={lerp(1, 0.3, toBig)} big={ease(f, at(scene, 5, 0.0), 18) * (1 - ease(f, at(scene, 9, 0.0), 14))} tint={tint} face={0.06}>
          {corners.map((p, i) => <Seg key={i} a={SC} b={p} color={C.amber} width={4} t={segs1} opacity={smallGone * 0.9} dash="10 8" />)}
          {TOUCH_SMALL.map((p, i) => <Seg key={i} a={SC} b={p} color={FACE_COL[i]} width={8} opacity={tintAt[i] * smallGone} />)}
          <Seg a={SC} b={G3} color={FACE_COL[3]} width={8} opacity={tintAt[3] * smallGone} />
          {corners.map((p, i) => <Seg key={i} a={BC} b={p} color={C.amber} width={4} t={toBig} opacity={0.9} dash="10 8" />)}
          {poke > 0 && (
            <g opacity={poke} stroke={C.red} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 12">
              <polygon points={poly([A3, B3, C3])} fill={C.red} fillOpacity={0.14} strokeDasharray="none" />
              {[A3, B3, C3].map((p, i) => <line key={i} x1={BC[0]} y1={BC[1]} x2={p[0]} y2={p[1]} />)}
            </g>
          )}
        </Fig3>
      </Stage>
      <Eq y={140} start={at(scene, 2, 0.35)} size={50} tex="36=\tfrac13\,r\,(\text{surface})" fadeAt={at(scene, 5, 0.0)} />
      <Eq y={220} start={at(scene, 3, 0.3)} size={48} tex="\text{surface}=3\cdot18+18\sqrt3" fadeAt={at(scene, 5, 0.0)} />
      <Eq y={300} start={at(scene, 3, 0.6)} size={48} tex="=54+18\sqrt3" fadeAt={at(scene, 5, 0.0)} />
      <Eq y={390} start={at(scene, 4, 0.35)} size={48} tex="r=\dfrac{108}{54+18\sqrt3}=\dfrac{6}{3+\sqrt3}" color={SMALL} fadeAt={at(scene, 7, 0.0)} moveTo={140} moveAt={at(scene, 5, 0.0)} />
      <Eq y={320} start={at(scene, 5, 0.85)} size={48} tex="\tfrac13R\cdot(3\cdot18)" fadeAt={at(scene, 7, 0.0)} />
      <Eq y={400} start={at(scene, 5, 0.92)} size={48} tex="=36+\tfrac13R\cdot18\sqrt3" fadeAt={at(scene, 7, 0.0)} />
      <Eq y={490} start={at(scene, 6, 0.4)} size={48} tex="R=\dfrac{108}{54-18\sqrt3}=\dfrac{6}{3-\sqrt3}" color={BIG} fadeAt={at(scene, 7, 0.0)} />
      <Eq y={150} start={at(scene, 7, 0.15)} size={48} tex="R-r=\dfrac{6(3+\sqrt3)-6(3-\sqrt3)}{(3-\sqrt3)(3+\sqrt3)}" />
      <Eq y={305} start={at(scene, 7, 0.6)} size={50} tex="\text{bottom}=9-3=6" />
      <Eq y={400} start={at(scene, 8, 0.1)} size={50} tex="\text{top}=6\cdot2\sqrt3" />
      <Eq y={495} start={at(scene, 8, 0.4)} size={54} tex="R-r=2\sqrt3" />
      <Eq y={600} start={at(scene, 8, 0.65)} size={56} tex="\sqrt3\cdot2\sqrt3=6" color={C.green} box={C.green} />
      <ChimeAt start={at(scene, 8, 0.97)} />
      <Pill x={PANEL} y={720} color={C.primary} style={{ ...fadeUp(f, at(scene, 9, 0.05)), fontSize: 36 }}>
        Touches every face? Split the volume!
      </Pill>
    </>
  );
};

const TrapCard: React.FC<{ start: number; end?: number; letter: string; val: string; h: number }> = ({ start, end, letter, val, h }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PANEL, top: 150, width: 880, height: h, opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: C.card, border: `5px solid ${C.red}`, borderRadius: 30, padding: '24px 36px', boxShadow: '0 8px 30px rgba(239,67,67,0.12)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900 }}>Choice {letter}</div>
        <Tex tex={val} size={60} color={C.red} />
        <div style={{ marginLeft: 'auto', fontSize: 60, fontWeight: 900, color: C.red }}>✗</div>
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = bump(f, at(scene, 4, 0.0), at(scene, 5, 0.0), 12); // 3D inset for choice B
  const bars = ease(f, at(scene, 1, 0.1), 16) * (1 - ease(f, at(scene, 2, 0.0), 10));
  const same = ease(f, at(scene, 3, 0.1), 16) * (1 - ease(f, at(scene, 4, 0.0), 10));
  const dbl = ease(f, at(scene, 5, 0.2), 16);
  const hh = ease(f, at(scene, 5, 0.55), 12);
  const mir = ease(f, at(scene, 6, 0.1), 14);
  const OP = SD(4); // O' = mirror of O across face ABC, 2h = 4 root 3 from O
  const up = (p: Pt, k: number): Pt => [p[0] - n[0] * k, p[1] - n[1] * k];
  const sliceOp = (1 - t3) * lerp(0.45, 1, Math.max(bars * (1 - ease(f, at(scene, 2, 0))), same, dbl));
  const M3 = mix(A3, B3, 0.5);
  const hyp = bars;
  const corner: Pt = [SB[0], SS[1]];
  const n: Pt = [0.577, 0.816];
  return (
    <>
      <SliceTag f={f} />
      <Stage>
        <Slice small={1} big={1} rt={1} label={0} o={sliceOp}>
          <Seg a={SS} b={corner} color={C.muted} width={5} t={bars} dash="10 8" />
          <Seg a={corner} b={SB} color={C.red} width={11} t={bars} />
          <Seg a={SS} b={SB} color={C.ink} width={7} t={hyp} />
          <Arrow a={[SO[0] + n[0] * 24, SO[1] + n[1] * 24]} b={[SS[0] + n[0] * 24, SS[1] + n[1] * 24]} color={SMALL} width={8} opacity={same} />
          <Arrow a={[SO[0] + n[0] * 46, SO[1] + n[1] * 46]} b={[SB[0] + n[0] * 46, SB[1] + n[1] * 46]} color={BIG} width={8} opacity={same} />
          <Seg a={up(SO, 30)} b={up(OP, 30)} color={C.red} width={10} t={dbl} />
          <circle cx={OP[0]} cy={OP[1]} r={11} fill={C.red} opacity={dbl} />
          <circle cx={SG[0]} cy={SG[1]} r={11} fill={C.ink} opacity={dbl} />
          <Lab p={[OP[0] + 30, OP[1] + 40]} text="O′" size={48} color={C.red} opacity={dbl} />
          <Pulse p={SB} start={at(scene, 6, 0.3)} color={BIG} />
          <Pulse p={SS} start={at(scene, 6, 0.5)} color={SMALL} />
        </Slice>
        <Fig3 o={t3} diag={0} face={0.1}>
          <Seg a={O3} b={M3} color={C.red} width={9} t={ease(f, at(scene, 4, 0.4), 16)} />
          <circle cx={M3[0]} cy={M3[1]} r={11} fill={C.ink} />
          <Lab p={[M3[0], M3[1] + 36]} text="M" size={40} />
        </Fig3>
      </Stage>
      <TexAt x={corner[0] + 70} y={(SS[1] + SB[1]) / 2 + 6} tex="2\sqrt3" size={50} color={C.red} opacity={bars} />
      <TexAt x={(SS[0] + SB[0]) / 2 + 62} y={(SS[1] + SB[1]) / 2 + 52} tex="\times\sqrt3" size={50} color={C.ink} opacity={hyp} />
      <TexAt x={up(OP, 30)[0] + 40} y={up(OP, 30)[1] - 50} tex="2h" size={52} color={C.red} opacity={dbl} />
      <TexAt x={up(mix(SO, SG, 0.5), 75)[0]} y={up(mix(SO, SG, 0.5), 75)[1]} tex="h" size={48} color={C.red} opacity={hh} />
      <TexAt x={up(mix(SG, OP, 0.5), 75)[0]} y={up(mix(SG, OP, 0.5), 75)[1]} tex="h" size={48} color={C.red} opacity={hh} />
      <TexAt x={640} y={700} tex="3\sqrt2" size={48} color={C.red} opacity={t3 * ease(f, at(scene, 4, 0.6), 10)} />
      <TrapCard start={at(scene, 0, 0.1)} end={at(scene, 2, 0.0)} letter="A" val="2\sqrt3" h={460} />
      <Eq x={PANEL + 40} y={270} start={at(scene, 0, 0.5)} fadeAt={at(scene, 2, 0.0)} size={48} tex="R-r=(3+\sqrt3)-(3-\sqrt3)" />
      <Eq x={PANEL + 40} y={350} start={at(scene, 0, 0.75)} fadeAt={at(scene, 2, 0.0)} size={50} tex="=2\sqrt3" color={C.red} />
      <Eq x={PANEL + 40} y={460} start={at(scene, 1, 0.3)} fadeAt={at(scene, 2, 0.0)} size={50} tex="\text{slanted: }2\sqrt3\cdot\sqrt3=6" color={C.green} />
      <TrapCard start={at(scene, 2, 0.05)} end={at(scene, 4, 0.0)} letter="E" val="6\sqrt3" h={590} />
      <Eq x={PANEL + 40} y={270} start={at(scene, 2, 0.45)} fadeAt={at(scene, 4, 0.0)} size={50} tex="\sqrt3\,r+\sqrt3\,R" />
      <Eq x={PANEL + 40} y={350} start={at(scene, 2, 0.65)} fadeAt={at(scene, 4, 0.0)} size={48} tex="=(3\sqrt3-3)+(3\sqrt3+3)" />
      <Eq x={PANEL + 40} y={430} start={at(scene, 2, 0.8)} fadeAt={at(scene, 4, 0.0)} size={50} tex="=6\sqrt3" color={C.red} />
      <Text x={PANEL + 40} y={530} w={800} size={38} weight={800} style={{ ...fadeUp(f, at(scene, 3, 0.3)), opacity: ease(f, at(scene, 3, 0.3), 14) * (1 - ease(f, at(scene, 4, 0.0), 10)) }}>
        Same side of O:<br />subtract the distances from O.
      </Text>
      <Eq x={PANEL + 40} y={640} start={at(scene, 3, 0.6)} fadeAt={at(scene, 4, 0.0)} size={50} tex="\sqrt3\,R-\sqrt3\,r=6" color={C.green} />
      <TrapCard start={at(scene, 4, 0.05)} end={at(scene, 5, 0.0)} letter="B" val="3\sqrt2" h={300} />
      <Eq x={PANEL + 40} y={270} start={at(scene, 4, 0.5)} fadeAt={at(scene, 5, 0.0)} size={50} tex="\sqrt{3^2+3^2}=3\sqrt2" />
      <Text x={PANEL + 40} y={360} w={800} size={38} weight={800} style={{ ...fadeUp(f, at(scene, 4, 0.7)), opacity: ease(f, at(scene, 4, 0.7), 14) * (1 - ease(f, at(scene, 5, 0.0), 10)) }}>
        O to the middle of AB: wrong length.
      </Text>
      <TrapCard start={at(scene, 5, 0.05)} letter="D" val="4\sqrt3" h={380} />
      <Eq x={PANEL + 40} y={270} start={at(scene, 5, 0.3)} size={50} tex="2h=2\cdot2\sqrt3=4\sqrt3" />
      <Text x={PANEL + 40} y={360} w={800} size={38} weight={800} style={fadeUp(f, at(scene, 5, 0.6))}>
        O′ = O mirrored across face ABC.
      </Text>
      <Text x={PANEL + 40} y={440} w={800} size={38} weight={800} color={C.red} style={fadeUp(f, at(scene, 6, 0.3))}>
        Mirrored? No: the balls are different sizes.
      </Text>
    </>
  );
};

// ---------- flat variant ----------
const F = (x: number, y: number): Pt => [160 + 32 * x, 795 - 32 * y];
const FO = F(0, 0);
const FA = F(6, 0);
const FB = F(0, 6);
const rf = 6 - 3 * Math.SQRT2;
const Rf = 6 + 3 * Math.SQRT2;
const FIN = F(rf, rf);
const FOUT = F(Rf, Rf);

const Flat: React.FC<{ inside?: number; outside?: number; legs?: number; q?: number; tri?: number; mid?: number; sq?: number }> = ({ inside = 0, outside = 0, legs = 0, q = 0, tri = 1, mid = 0, sq = 0 }) => {
  const rk = 22;
  const rinR = rf * 32;
  const routR = Rf * 32;
  const M = mix(FA, FB, 0.5);
  return (
    <Ctx.Provider value={{ s: 1, bold: 1 }}>
      <polygon points={poly([FO, FA, FB])} fill={FACE_COL[0]} opacity={0.1 * tri} />
      <Ball c={FOUT} rad={routR} color={BIG} id="fbig" fill={0.2} opacity={outside} />
      <Ball c={FIN} rad={rinR} color={SMALL} id="fsmall" fill={0.3} opacity={inside} />
      <polygon points={poly([FO, FA, FB])} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={tri} />
      <Seg a={FA} b={F(25, 0)} color={C.ink} width={4} dash="14 10" opacity={0.6 * legs} />
      <Seg a={FB} b={F(0, 21)} color={C.ink} width={4} dash="14 10" opacity={0.6 * legs} />
      <polyline points={poly([[FO[0] + rk, FO[1]], [FO[0] + rk, FO[1] - rk], [FO[0], FO[1] - rk]])} fill="none" stroke={C.ink} strokeWidth={3} opacity={tri} />
      <Lab p={[FO[0] + 108, FO[1] + 34]} text="6" color={C.amber} size={48} opacity={tri} />
      <Lab p={[FO[0] - 34, FO[1] - 108]} text="6" color={C.amber} size={48} opacity={tri} />
      <Lab p={[FO[0] - 28, FO[1] + 22]} text="O" opacity={tri} />
      <Lab p={[FA[0], FA[1] + 36]} text="A" opacity={tri} />
      <Lab p={[FB[0] - 34, FB[1] - 6]} text="B" opacity={tri} />
      {(inside > 0 || outside > 0) && <Seg a={FO} b={F(14, 14)} color={C.amber} width={5} dash="14 10" opacity={Math.max(inside, outside)} />}
      {q > 0 && (
        <>
          <Seg a={FIN} b={FOUT} color={C.ink} width={7} dash="12 9" opacity={q} />
          <circle cx={FIN[0]} cy={FIN[1]} r={8} fill={SMALL} />
          <circle cx={FOUT[0]} cy={FOUT[1]} r={8} fill={BIG} />
          <Lab p={[(FIN[0] + FOUT[0]) / 2 + 46, (FIN[1] + FOUT[1]) / 2 + 12]} text="?" size={64} opacity={q} />
        </>
      )}
      {sq > 0 && (
        <g opacity={sq}>
          <rect x={FO[0]} y={FO[1] - rf * 32} width={rf * 32} height={rf * 32} fill={C.amber} fillOpacity={0.25} stroke={C.amber} strokeWidth={4} />
          <Seg a={FO} b={FIN} color={C.red} width={6} />
        </g>
      )}
      {mid > 0 && (
        <>
          <Seg a={FA} b={FB} color={C.red} width={9} opacity={mid} />
          <Seg a={FO} b={M} color={C.red} width={7} opacity={mid} />
          <circle cx={M[0]} cy={M[1]} r={9} fill={C.ink} opacity={mid} />
        </>
      )}
    </Ctx.Provider>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Flat
          tri={ease(f, at(scene, 0, 0.3), 16)}
          inside={ease(f, at(scene, 1, 0.2), 16)}
          outside={ease(f, at(scene, 2, 0.2), 18)}
          legs={ease(f, at(scene, 2, 0.5), 16)}
          q={ease(f, at(scene, 3, 0.25), 14)}
        />
      </Stage>
      <Pill x={PANEL} y={160} color={C.violet} style={fadeUp(f, at(scene, 0, 0.2))}>Your turn: the flat version!</Pill>
      <Check x={PANEL} y={280} start={at(scene, 0, 0.5)}>
        Right triangle OAB, legs 6 and 6
      </Check>
      <Check x={PANEL} y={380} start={at(scene, 1, 0.2)}>
        <span style={{ color: SMALL }}>Inside</span>&nbsp;circle: touches 3 sides
      </Check>
      <Check x={PANEL} y={480} start={at(scene, 2, 0.2)}>
        <span style={{ color: BIG }}>Outside</span>&nbsp;circle: AB + both legs, longer
      </Check>
      <Pill x={PANEL} y={610} color={C.amber} style={{ ...fadeUp(f, at(scene, 3, 0.2)), fontSize: 40 }}>distance between centers = ?</Pill>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = at(scene, 4, 0.97);
  return (
    <>
      <Stage>
        <Flat
          inside={ease(f, at(scene, 0, 0.0), 10) * (1 - 0 * f)}
          outside={ease(f, at(scene, 3, 0.1), 16)}
          legs={ease(f, at(scene, 3, 0.1), 16)}
          sq={bump(f, at(scene, 0, 0.1), at(scene, 1, 0.0), 12)}
          mid={ease(f, at(scene, 1, 0.1), 14)}
          q={ease(f, at(scene, 4, 0.05), 14)}
        />
      </Stage>
      <TexAt x={FO[0] + 118} y={FO[1] - 128} tex="r\sqrt2" size={48} color={C.red} opacity={bump(f, at(scene, 0, 0.2), at(scene, 1, 0.0), 12)} />
      <TexAt x={FO[0] + 186} y={FO[1] - 186} tex="3\sqrt2" size={48} color={C.red} opacity={ease(f, at(scene, 1, 0.6), 12) * (1 - ease(f, at(scene, 3, 0.0), 10))} />
      <TexAt x={FO[0] + 230} y={FO[1] - 50} tex="6\sqrt2" size={48} color={C.red} opacity={ease(f, at(scene, 1, 0.15), 12) * (1 - ease(f, at(scene, 3, 0.0), 10))} />
      <Eq y={150} start={at(scene, 0, 0.3)} fadeAt={at(scene, 4, 0.0)} size={50} tex="O\to\text{center}=r\sqrt2" />
      <Eq y={235} start={at(scene, 1, 0.1)} fadeAt={at(scene, 4, 0.0)} size={50} tex="AB=6\sqrt2" />
      <Eq y={320} start={at(scene, 1, 0.5)} fadeAt={at(scene, 4, 0.0)} size={48} tex="h=\tfrac12\cdot6\sqrt2=3\sqrt2" />
      <Eq y={425} start={at(scene, 2, 0.15)} size={50} tex="\sqrt2\,r+r=3\sqrt2" />
      <Eq y={515} start={at(scene, 2, 0.6)} size={56} tex="r=6-3\sqrt2" color={SMALL} />
      <Eq y={625} start={at(scene, 3, 0.15)} size={50} tex="\sqrt2\,R-R=3\sqrt2" />
      <Eq y={715} start={at(scene, 3, 0.6)} size={56} tex="R=6+3\sqrt2" color={BIG} />
      <Eq y={190} start={at(scene, 4, 0.2)} size={50} tex="\sqrt2\,(R-r)=\sqrt2\cdot6\sqrt2" />
      <Eq y={290} start={at(scene, 4, 0.6)} size={72} tex="=12" color={C.green} box={C.green} />
      <Answer x={1700} y={800} value="12" chime={CHIME} start={done} />
      <Confetti x={1700} y={800} start={done} seed={5} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2, 0.0));
  const m = ease(f, at(scene, 1, 0.1), 40);
  const miniFade = 1 - ease(f, at(scene, 1, 0.05), 12);
  const textFade = 1 - ease(f, at(scene, 1, 0.0), 12);
  // number line: O at x0, 130 px per unit, y = ly
  const x0 = 300;
  const u = 130;
  const ly = 480;
  const mark = (v: number): Pt => [x0 + u * v, ly];
  const dsm = R3 * r;
  const dbg = R3 * R;
  const dh = 2 * R3;
  // mini 3D (scale .72 about O at (430, 640) shifted)
  const ms = 0.72;
  const ma = 440;
  const mb = 610;
  const sx = (p: Pt): Pt => [ma + ms * (p[0] - 430), mb + ms * (p[1] - 640)];
  const d0 = sx(O3);
  const d1 = sx(FAR);
  const l0 = mix(d0, [x0, ly], m);
  const l1 = mix(d1, [x0 + u * 8.9, ly], m);
  const lineBack = ease(f, at(scene, 1, 0.05), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1680, height: 640, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 60, top: 30, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 800, top: 120, width: 820, fontSize: 50, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, at(scene, 0, 0.15)), opacity: textFade * ease(f, at(scene, 0, 0.15), 14) }}>
          A ball in a three-wall corner: its center is on the diagonal,
          <div style={{ marginTop: 14 }}><Tex tex="\sqrt3\cdot\text{radius}" size={64} color={C.primary} /> <span style={{ fontSize: 44, color: C.muted }}>from the corner</span></div>
        </div>
      </div>
      <Stage>
        <g opacity={cardOut}>
          <g opacity={miniFade}>
            <Fig3 s={ms} ax={ma} ay={mb} names={0} small={1} face={0.1} diag={0}>
              <Seg a={O3} b={P3(r, r, 0)} color={C.amber} width={5} />
              <Seg a={P3(r, r, 0)} b={SC} color={C.amber} width={5} />
            </Fig3>
            <line x1={d0[0]} y1={d0[1]} x2={d1[0]} y2={d1[1]} stroke={C.amber} strokeWidth={6} strokeDasharray="16 10" strokeLinecap="round" opacity={ease(f, at(scene, 0, 0.35), 14) * (1 - m)} />
          </g>
          <g opacity={lineBack}>
            <line x1={l0[0]} y1={l0[1]} x2={l1[0]} y2={l1[1]} stroke={C.amber} strokeWidth={8} strokeLinecap="round" strokeDasharray={m > 0.99 ? undefined : '16 10'} />
          </g>
          {m > 0.6 && (
            <g opacity={ease(f, at(scene, 1, 0.45), 12)}>
              {[0, dsm, dh, dbg].map((v, i) => (
                <line key={i} x1={mark(v)[0]} y1={ly - 20} x2={mark(v)[0]} y2={ly + 20} stroke={[C.ink, SMALL, C.ink, BIG][i]} strokeWidth={8} strokeLinecap="round" />
              ))}
              <circle cx={mark(dsm)[0]} cy={ly} r={13} fill={SMALL} />
              <circle cx={mark(dbg)[0]} cy={ly} r={13} fill={BIG} />
              <circle cx={mark(dh)[0]} cy={ly} r={11} fill={C.red} />
            </g>
          )}
        </g>
      </Stage>
      {m > 0.6 && (
        <>
          <TexAt x={mark(0)[0]} y={ly + 76} tex="O" size={54} opacity={ease(f, at(scene, 1, 0.45), 12) * cardOut} />
          <TexAt x={mark(dsm)[0]} y={ly + 76} tex="\sqrt3\,r" size={54} color={SMALL} opacity={ease(f, at(scene, 1, 0.55), 12) * cardOut} />
          <TexAt x={mark(dh)[0] + 14} y={ly - 80} tex="2\sqrt3" size={54} color={C.red} opacity={ease(f, at(scene, 1, 0.65), 12) * cardOut} />
          <TexAt x={mark(dbg)[0]} y={ly + 76} tex="\sqrt3\,R" size={54} color={BIG} opacity={ease(f, at(scene, 1, 0.75), 12) * cardOut} />
        </>
      )}
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Two balls, one corner: how far apart are the centers?', false),
  'sol1-diag': Sol1Diag,
  'sol1-height': Sol1Height,
  'sol1-radii': Sol1Radii,
  'sol1-answer': Sol1Answer,
  'sol2-split': Sol2Split,
  traps: Traps,
  variant: Variant,
  try2: makePause('The flat version: how far apart are the two centers?', true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-11-30-two-balls-in-corner-thumb`): the tetrahedron, both balls, the "?" gap. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It&apos;s <Tex tex="2\sqrt3" size={96} color={C.red} />?</span>]}>
    <svg viewBox="190 175 700 660" style={{ width: '100%', height: '100%' }}>
      <Fig3 bold={1.5} names={1} sixes={1} rt={1} small={1} big={1} seg={1} qmark={1} face={0.1} />
    </svg>
  </ThumbFrame>
);
