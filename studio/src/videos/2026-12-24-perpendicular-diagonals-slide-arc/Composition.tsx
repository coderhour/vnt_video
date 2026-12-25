import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-perpendicular-diagonals-slide-arc';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const tx = String.raw;
const PANEL = 960;
const DEG = Math.PI / 180;
const O: Pt = [500, 490];
const R = 300;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp = (a: Pt, b: Pt, t: number): Pt => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const bump = (f: number, s: number, d = 34) => (f < s || f > s + d ? 0 : Math.sin((Math.PI * (f - s)) / d));
const ptAt = (deg: number, r = R): Pt => [O[0] + r * Math.cos(deg * DEG), O[1] - r * Math.sin(deg * DEG)];
/** Rotate a screen point about O clockwise on screen by `th` degrees. */
const rot = (p: Pt, th: number): Pt => {
  const dx = p[0] - O[0];
  const dy = O[1] - p[1];
  const a = Math.atan2(dy, dx) - th * DEG;
  const r = Math.hypot(dx, dy);
  return [O[0] + r * Math.cos(a), O[1] - r * Math.sin(a)];
};
const arcPts = (a1: number, a2: number, r = R, n = 60): Pt[] => Array.from({ length: n + 1 }, (_, i) => ptAt(a1 + ((a2 - a1) * i) / n, r));

// ---------- geometry (checked by verify.py) ----------
type Geo = { A: number; B: number; C: number; D: number; E: number; v: Record<'A' | 'B' | 'C' | 'D' | 'E' | 'P', Pt> };
const meet = (a: Pt, c: Pt, b: Pt, d: Pt): Pt => {
  const [ux, uy, vx, vy] = [c[0] - a[0], c[1] - a[1], d[0] - b[0], d[1] - b[1]];
  const t = ((b[0] - a[0]) * vy - (b[1] - a[1]) * vx) / (ux * vy - uy * vx);
  return [a[0] + t * ux, a[1] + t * uy];
};
const mkGeo = (chord: number, slide: number, Dang: number): Geo => {
  const arc = (2 * Math.asin(chord / 2 / (chord === 10 ? 13 : 10))) / DEG;
  const C_ = Dang - arc;
  const B_ = C_ - slide + 360;
  const v = { A: ptAt(200), B: ptAt(B_), C: ptAt(C_), D: ptAt(Dang), E: ptAt(20), P: [0, 0] as Pt };
  v.P = meet(v.A, v.C, v.B, v.D);
  return { A: 200, B: B_, C: C_, D: Dang, E: 20, v };
};
const G = mkGeo(10, 100, 120); // radius 13, CD = 10, arc CD slid 100° puts D on E
const GV = mkGeo(12, 98, 118); // radius 10, CD = 12, slide 98°

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; progress?: number; dash?: string; opacity?: number }> = ({ a, b, color, w = 6, progress = 1, dash, opacity = 1 }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; opacity?: number }> = ({ p, color = C.ink, r = 9, opacity = 1 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={opacity} />;

const Poly: React.FC<{ pts: Pt[]; fill?: string; opacity?: number; stroke?: string; w?: number; close?: boolean }> = ({ pts, fill = 'none', opacity = 1, stroke, w = 6, close = true }) =>
  opacity <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')}${close ? ' Z' : ''}`} fill={fill} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />;

const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; size?: number; color?: string; opacity?: number }> = ({ v, a, b, size = 26, color = C.ink, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const u = (p: Pt): Pt => {
    const l = Math.hypot(p[0] - v[0], p[1] - v[1]);
    return [((p[0] - v[0]) / l) * size, ((p[1] - v[1]) / l) * size];
  };
  const [ua, ub] = [u(a), u(b)];
  return <path d={`M ${v[0] + ua[0]} ${v[1] + ua[1]} L ${v[0] + ua[0] + ub[0]} ${v[1] + ua[1] + ub[1]} L ${v[0] + ub[0]} ${v[1] + ub[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={opacity} />;
};

const AngleArc: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; opacity?: number }> = ({ v, a, b, r = 56, color, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]);
  const a2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const pts = Array.from({ length: 25 }, (_, i) => [v[0] + r * Math.cos(a1 + (d * i) / 24), v[1] + r * Math.sin(a1 + (d * i) / 24)] as Pt);
  return <Poly pts={pts} stroke={color} w={8} opacity={opacity} close={false} />;
};
/** Point `dist` from v along the bisector of the angle a-v-b. */
const bis = (v: Pt, a: Pt, b: Pt, dist: number): Pt => {
  const u = (p: Pt) => {
    const l = Math.hypot(p[0] - v[0], p[1] - v[1]);
    return [(p[0] - v[0]) / l, (p[1] - v[1]) / l];
  };
  const [ua, ub] = [u(a), u(b)];
  const s = Math.hypot(ua[0] + ub[0], ua[1] + ub[1]);
  return [v[0] + ((ua[0] + ub[0]) / s) * dist, v[1] + ((ua[1] + ub[1]) / s) * dist];
};

const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; rotate?: number }> = ({ p, text, color = C.ink, size = 54, opacity = 1, rotate = 0 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} transform={rotate ? `rotate(${rotate} ${p[0]} ${p[1]})` : undefined} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

/** Label beside chord p-q, `off` px away from O (negative: toward O). */
const sideLab = (p: Pt, q: Pt, off: number): Pt => {
  const m = lerp(p, q, 0.5);
  let nx = -(q[1] - p[1]);
  let ny = q[0] - p[0];
  const l = Math.hypot(nx, ny);
  nx /= l;
  ny /= l;
  if (nx * (m[0] - O[0]) + ny * (m[1] - O[1]) < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [m[0] + nx * off, m[1] + ny * off];
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 52, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Chip: React.FC<{ x: number; y: number; tex: string; start: number; letter: string; state?: 'neutral' | 'green' | 'red'; size?: number; mark?: boolean }> = ({ x, y, tex, start, letter, state = 'neutral', size = 46, mark }) => {
  const f = useCurrentFrame();
  const col = state === 'green' ? C.green : state === 'red' ? C.red : C.ink;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10) }}>
      <div style={{ background: state === 'green' ? 'rgba(33,196,93,0.16)' : state === 'red' ? 'rgba(239,67,67,0.1)' : C.card, border: `4px solid ${state === 'neutral' ? 'transparent' : col}`, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, color: col, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
        <span style={{ color: C.muted, fontSize: 34, marginRight: 14 }}>{letter}</span>
        <Tex tex={tex} size={size} color={col} />
        {mark && <span style={{ color: C.red, fontSize: 56, marginLeft: 16 }}>✗</span>}
      </div>
    </div>
  );
};

const CH = [tx`\sqrt{69}`, '12', '24', '26', tx`2\sqrt{194}`];
const CHX = [0, 270, 460, 0, 190]; // x offsets from PANEL: row 1 = A B C, row 2 = D E
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; state?: (i: number) => 'neutral' | 'green' | 'red'; size?: number }> = ({ y, start, state, size }) => (
  <>
    {CH.map((c, i) => (
      <Chip key={i} x={PANEL + CHX[i]} y={y + (i < 3 ? 0 : 120)} letter={'ABCDE'[i]} tex={c} start={start(i)} state={state?.(i)} size={size} />
    ))}
  </>
);

const GuessChip: React.FC<{ x: number; y: number; text: string; start: number; color?: string; size?: number }> = ({ x, y, text, start, color = C.violet, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10) }}>
      <div style={{ background: C.card, border: `5px solid ${color}`, borderRadius: 999, padding: '10px 40px', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{text}</div>
    </div>
  );
};

// ---------- the figure ----------
type FigProps = {
  g?: Geo;
  circ?: number;
  oOp?: number;
  radOp?: number; // dashed radius (+ its label)
  radText?: string;
  radT?: number;
  sides?: number; // BC, DA
  abOp?: number;
  cdOp?: number;
  dots?: number[];
  letters?: number;
  eOp?: number;
  eDy?: number; // nudge E's label up
  diag?: [number, number];
  diagOp?: number;
  rm?: number;
  rmColor?: string;
  pLab?: number;
  cdLab?: string | null;
  cdLabOp?: number;
  abLab?: string | null;
  abLabOp?: number;
  abLabColor?: string;
  glowAB?: number;
  glowCD?: number;
  arcAB?: number;
  arcCD?: number;
  arcW?: number;
  dim?: number;
  children?: React.ReactNode;
};
const Fig: React.FC<FigProps> = ({
  g = G, circ = 1, oOp = 1, radOp = 0, radText = '13', radT = 0.66, sides = 1, abOp = 1, cdOp = 1, dots = [1, 1, 1, 1], letters = 1, eOp = 0, eDy = 0, diag = [1, 1], diagOp = 1,
  rm = 1, rmColor = C.ink, pLab = 0, cdLab = '10', cdLabOp = 1, abLab = '?', abLabOp = 1, abLabColor = C.primary, glowAB = 0, glowCD = 0, arcAB = 0, arcCD = 0, arcW = 15, dim = 0, children,
}) => {
  const { A, B, C: Cc, D, P, E } = g.v;
  const cdC = lerp(Cc, D, 0.5);
  const vs = [A, B, Cc, D];
  const names = ['A', 'B', 'C', 'D'];
  const angs = [g.A, g.B, g.C, g.D];
  const radEnd = ptAt(250);
  return (
    <>
      <g opacity={1 - 0.55 * dim}>
        {circ > 0 && <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={C.muted} strokeWidth={6} opacity={circ} strokeDasharray={1} pathLength={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${O[0]} ${O[1]})`} />}
        {radOp > 0 && (
          <>
            <Seg a={O} b={radEnd} color={C.ink} w={5} dash="12 9" opacity={radOp} />
            <Lab p={[mix(O[0], radEnd[0], radT) - 46, mix(O[1], radEnd[1], radT)]} text={radText} size={52} opacity={radOp} />
          </>
        )}
        <Seg a={Cc} b={D} color={C.violet} w={7 + glowCD * 8} opacity={cdOp} />
        <Seg a={A} b={B} color={C.primary} w={7 + glowAB * 8} opacity={abOp} />
        <Seg a={B} b={Cc} color={C.ink} w={7} opacity={sides} />
        <Seg a={D} b={A} color={C.ink} w={7} opacity={sides} />
        {diag[0] > 0 && <Seg a={A} b={Cc} color={C.muted} w={6} progress={diag[0]} opacity={diagOp} />}
        {diag[1] > 0 && <Seg a={B} b={D} color={C.muted} w={6} progress={diag[1]} opacity={diagOp} />}
      </g>
      {glowAB > 0 && <Seg a={A} b={B} color={C.primary} w={30} opacity={0.25 * glowAB} />}
      {glowCD > 0 && <Seg a={Cc} b={D} color={C.violet} w={30} opacity={0.25 * glowCD} />}
      {arcAB > 0 && <Poly pts={arcPts(g.A, g.B)} stroke={C.primary} w={arcW} opacity={arcAB} close={false} />}
      {arcCD > 0 && <Poly pts={arcPts(g.D, g.C)} stroke={C.violet} w={arcW} opacity={arcCD} close={false} />}
      <RightMark v={P} a={Cc} b={D} color={rmColor} opacity={rm * diag[0] * diag[1]} />
      {oOp > 0 && <Dot p={O} r={10 + 6 * (oOp > 1 ? oOp - 1 : 0)} opacity={Math.min(1, oOp)} />}
      {oOp > 0 && <Lab p={[O[0] + 34, O[1] + 34]} text="O" size={52} opacity={Math.min(1, oOp)} />}
      {vs.map((p, i) => (
        <g key={i}>
          <Dot p={p} r={11} opacity={dots[i]} />
          <Lab p={ptAt(angs[i], R + 52)} text={names[i]} opacity={letters * dots[i]} />
        </g>
      ))}
      {eOp > 0 && (
        <>
          <Dot p={E} r={11} opacity={eOp} />
          <Lab p={[ptAt(20, R + 52)[0], ptAt(20, R + 52)[1] + eDy]} text="E" opacity={eOp} />
        </>
      )}
      {pLab > 0 && (
        <>
          <Dot p={P} r={8} opacity={pLab} />
          <Lab p={[P[0] + 2, P[1] + 46]} text="P" size={50} opacity={pLab} />
        </>
      )}
      {cdLab && <Lab p={sideLab(Cc, D, -50)} text={cdLab} color={C.violet} size={56} opacity={cdLabOp} />}
      {abLab && <Lab p={sideLab(A, B, 48)} text={abLab} color={abLabColor} size={abLab === '?' ? 66 : 56} opacity={abLabOp} />}
      {children}
    </>
  );
};

const QUESTION_TEX = (
  <>
    <Tex tex={tx`r = 13,\; AC \perp BD`} size={48} />
    <br />
    <Tex tex={tx`CD = 10,\; AB = \;?`} size={48} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chip = ease(f, at(scene, 0, 0.1), 12);
  const ghost = ease(f, at(scene, 1, 0.1), 12) * (1 - ease(f, at(scene, 1, 0.88), 10));
  const u: Pt = [G.v.B[0] - G.v.A[0], G.v.B[1] - G.v.A[1]];
  const ul = Math.hypot(u[0], u[1]);
  const g1: Pt = [O[0] - (u[0] / ul) * R, O[1] - (u[1] / ul) * R];
  const g2: Pt = [O[0] + (u[0] / ul) * R, O[1] + (u[1] / ul) * R];
  return (
    <>
      <Stage>
        <Fig glowAB={bump(f, at(scene, 1, 0.1), 60) * 0.8 + ghost * 0.6} oOp={1 + bump(f, at(scene, 1, 0.1), 40)}>
          <Seg a={g1} b={g2} color={C.red} w={9} dash="16 12" opacity={ghost} />
        </Fig>
        <XMark at={[1650, 290]} size={110} opacity={ease(f, at(scene, 0, 0.6), 8)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1020, top: 160, ...(chip > 0 && { transform: `scale(${0.8 + 0.2 * chip})` }), opacity: chip, background: 'rgba(239,67,67,0.12)', border: `6px solid ${C.red}`, borderRadius: 40, padding: '8px 60px', fontSize: 180, fontWeight: 900, color: C.red }}>26?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0.1);
  const d = [ease(f, at(scene, 0, 0.45), 10), ease(f, at(scene, 0, 0.55), 10), ease(f, at(scene, 0, 0.65), 10), ease(f, at(scene, 0, 0.75), 10)];
  const ac = ease(f, at(scene, 1, 0.15), 14);
  const bd = ease(f, at(scene, 1, 0.45), 14);
  const rm = ease(f, at(scene, 1, 0.8), 8);
  const hCD = bump(f, at(scene, 2, 0.08), 40);
  const hAB = bump(f, at(scene, 2, 0.55), 40);
  const sides = ease(f, at(scene, 0, 0.8), 12);
  const circB = bump(f, l0, 36);
  return (
    <>
      <Stage>
        <Fig circ={ease(f, 0, 14)} oOp={0} radOp={ease(f, at(scene, 0, 0.5), 10)} dots={d} letters={1} sides={sides} abOp={sides} cdOp={sides} diag={[ac, bd]} rm={rm} cdLab="10" cdLabOp={ease(f, at(scene, 2, 0.1), 8)} abLab="?" abLabOp={ease(f, at(scene, 2, 0.58), 8)} glowAB={hAB} glowCD={hCD}>
          <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={C.primary} strokeWidth={10} opacity={circB * 0.7} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 100, width: 880, background: C.card, borderRadius: 32, padding: '24px 36px', fontSize: 42, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Quadrilateral <Tex tex="ABCD" size={42} /> has all <Mark on={l0}>four corners on a circle</Mark> of radius <Tex tex="13" size={42} />. Its diagonals <Mark on={at(scene, 1, 0.3)}><Tex tex="AC" size={42} /> and <Tex tex="BD" size={42} /> cross at a right angle</Mark>. <Mark on={at(scene, 2, 0.1)}><Tex tex="CD = 10" size={42} /></Mark>. What is <Mark on={at(scene, 2, 0.55)}><Tex tex="AB" size={42} /></Mark>?
      </div>
      <ChoiceRow y={470} start={(i) => (i < 3 ? at(scene, 3, 0.18 + i * 0.3) : at(scene, 4, 0.1 + (i - 3) * 0.5))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = [at(scene, 0, 0.12), at(scene, 0, 0.42), at(scene, 0, 0.72)];
  const l1 = ease(f, at(scene, 1, 0.3), 12);
  const circB = bump(f, a[0], 40);
  const hCD = Math.max(bump(f, a[1], 40), l1);
  const hAB = l1 * (0.7 + 0.3 * Math.sin(f / 5));
  return (
    <>
      <Stage>
        <Fig radOp={1} glowCD={hCD} glowAB={hAB} abLab="?" rmColor={bump(f, a[2], 40) > 0.3 ? C.red : C.ink}>
          <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={C.primary} strokeWidth={10} opacity={circB * 0.7} />
        </Fig>
      </Stage>
      <GuessChip x={PANEL} y={120} text="radius 13" start={a[0]} color={C.primary} />
      <GuessChip x={PANEL} y={260} text="CD = 10" start={a[1]} color={C.violet} />
      <GuessChip x={PANEL} y={400} text="90° crossing" start={a[2]} color={C.red} />
      <div style={{ position: 'absolute', left: PANEL, top: 600, display: 'flex', alignItems: 'center', gap: 30, opacity: l1, transform: `translateY(${(1 - l1) * 20}px)` }}>
        <Tex tex="CD" size={80} color={C.violet} />
        <span style={{ fontSize: 100, fontWeight: 900, color: C.red }}>?</span>
        <Tex tex="AB" size={80} color={C.primary} />
      </div>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const g = variant ? GV : G;
  return (
    <>
      <Stage>
        <Fig g={g} oOp={1} radT={variant ? 0.3 : 0.66} radOp={1} radText={variant ? '?' : '13'} abLab={variant ? '16' : '?'} abLabColor={variant ? C.primary : C.primary} cdLab={variant ? '12' : '10'} />
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: variant ? 90 : 110, width: 880, textAlign: 'center', ...fadeUp(f, 6) }}>
        {variant ? (
          <>
            <Tex tex={tx`AC \perp BD`} size={48} /> <br />
            <Tex tex={tx`AB = 16,\; CD = 12,\; r = \;?`} size={48} />
          </>
        ) : (
          QUESTION_TEX
        )}
      </div>
      {!variant && <ChoiceRow y={300} start={() => 12} size={48} />}
      {variant ? <Countdown scene={scene} seconds={5} x={1440} y={520} tick={TICK} /> : (
        <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '1440px 700px' }}>
          <Countdown scene={scene} seconds={5} x={1440} y={700} tick={TICK} />
        </div>
      )}
    </>
  );
};

const SolAngles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, C: Cc, D, P } = G.v;
  const B = G.v.B;
  const tri = ease(f, at(scene, 0, 0.3), 14);
  const l1 = ease(f, at(scene, 1, 0.3), 12);
  const l2a = ease(f, at(scene, 2, 0.1), 20);
  const l2d = ease(f, at(scene, 2, 0.5), 20);
  const l5 = ease(f, at(scene, 5, 0.1), 14);
  const xLab = bis(A, Cc, D, 170);
  const yLab = bis(D, A, B, 130);
  return (
    <>
      <Stage>
        <Fig pLab={ease(f, at(scene, 0, 0.15), 8)} dim={tri * 0.8} arcAB={Math.max(l2d, 0) * (1 - 0.4 * (1 - l5))} arcCD={l2a * (1 - 0.4 * (1 - l5))} arcW={10 + 8 * l5} cdLab={null} abLab={null}>
          <Poly pts={[A, P, D]} fill={C.amber} opacity={0.3 * tri} />
          <Poly pts={[A, P, D]} stroke={C.amber} w={8} opacity={tri} />
          {l2a > 0 && <Poly pts={[A, ...arcPts(G.D, mix(G.D, G.C, l2a), R, 30)]} fill={C.violet} opacity={0.16} />}
          {l2d > 0 && <Poly pts={[D, ...arcPts(G.A, mix(G.A, G.B, l2d), R, 40)]} fill={C.primary} opacity={0.14} />}
          <RightMark v={P} a={A} b={D} size={30} color={C.amber} opacity={l1} />
          <AngleArc v={A} a={Cc} b={D} r={100} color={C.violet} opacity={l1} />
          <AngleArc v={D} a={A} b={B} r={90} color={C.primary} opacity={l1} />
          <Lab p={xLab} text="x" color={C.violet} opacity={l1} />
          <Lab p={yLab} text="y" color={C.primary} opacity={l1} />
          <Lab p={[P[0] + 88, P[1]]} text="90°" size={48} color={C.amber} opacity={ease(f, at(scene, 1, 0.1), 10)} />
        </Fig>
      </Stage>
      <Eq y={110} start={at(scene, 1, 0.5)} tex={tx`x + y = 90^\circ`} size={64} color={C.amber} />
      <div style={{ position: 'absolute', left: PANEL, top: 240, background: C.card, borderRadius: 24, padding: '14px 34px', fontSize: 42, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 3, 0.1)) }}>angle on the circle = ½ × its arc</div>
      <Eq y={370} start={at(scene, 3, 0.6)} tex={tx`x = \tfrac12\,\text{arc }CD`} size={52} color={C.violet} />
      <Eq y={460} start={at(scene, 3, 0.8)} tex={tx`y = \tfrac12\,\text{arc }AB`} size={52} color={C.primary} />
      <Eq y={565} start={at(scene, 4, 0.4)} tex={tx`\tfrac12\,\text{arc }AB + \tfrac12\,\text{arc }CD = 90^\circ`} size={48} />
      <Eq y={665} start={at(scene, 5, 0.1)} tex={tx`\text{arc }AB + \text{arc }CD = 180^\circ`} size={52} color={C.green} />
      <Pill x={PANEL} y={750} color={C.amber} style={{ ...fadeUp(f, at(scene, 5, 0.5)), fontSize: 40 }}>half the circle</Pill>
    </>
  );
};

const SolSlide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, C: Cc, D } = G.v;
  const t0 = at(scene, 1, 0.35);
  const t1 = at(scene, 3, 0.45);
  const e = ease(f, t0, t1 - t0);
  const th = 100 * e;
  const cp = ease(f, at(scene, 1, 0.05), 12);
  const C2 = rot(Cc, th);
  const D2 = rot(D, th);
  const lab10 = rot(sideLab(Cc, D, -50), th);
  const pulse0 = bump(f, at(scene, 0, 0.3), 40);
  const joined = ease(f, at(scene, 4, 0.2), 14);
  const ae = ease(f, at(scene, 5, 0.1), 20);
  const radOp = 1 - ease(f, at(scene, 5, 0.05), 10);
  const copyArc: Pt[] = arcPts(G.D - th, G.C - th);
  return (
    <>
      <Stage>
        <Fig pLab={0} diagOp={0.5} sides={0.4} cdOp={0.5} abOp={0.5} radOp={radOp} arcAB={1} arcCD={0.35} arcW={14 + 8 * pulse0} cdLab={null} abLab={null} eOp={ease(f, at(scene, 3, 0.55), 8)}>
          {joined > 0 && <Poly pts={arcPts(200, 380)} stroke={C.amber} w={34} opacity={0.4 * joined} close={false} />}
          <Seg a={O} b={Cc} color={C.violet} w={4} dash="8 8" opacity={0.4 * cp * (1 - e)} />
          <Seg a={O} b={D} color={C.violet} w={4} dash="8 8" opacity={0.4 * cp * (1 - e)} />
          {cp > 0 && (
            <>
              <Poly pts={copyArc} stroke={C.violet} w={16} opacity={cp} close={false} />
              <Seg a={C2} b={D2} color={C.violet} w={8} opacity={cp} />
              <Seg a={O} b={C2} color={C.violet} w={4} dash="8 8" opacity={0.5 * cp} />
              <Seg a={O} b={D2} color={C.violet} w={4} dash="8 8" opacity={0.5 * cp} />
              <Dot p={C2} r={10} color={C.violet} opacity={cp} />
              <Dot p={D2} r={10} color={C.violet} opacity={cp} />
              <Lab p={lab10} text="10" color={C.violet} size={56} opacity={ease(f, at(scene, 2, 0.05), 10)} />
            </>
          )}
          {ae > 0 && <Seg a={A} b={G.v.E} color={C.ink} w={10} progress={ae} />}
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 2, 0.4)} tex={tx`\text{length stays } 10`} size={52} color={C.violet} />
      <Eq y={290} start={at(scene, 4, 0.3)} tex={tx`\text{arc }AB + \text{arc }CD = 180^\circ`} size={52} color={C.amber} />
      <Eq y={430} start={at(scene, 5, 0.35)} tex={tx`AE = 2 \times 13 = 26`} size={64} color={C.green} />
      <Pill x={PANEL} y={580} color={C.ink} style={{ ...fadeUp(f, at(scene, 5, 0.6)), fontSize: 44 }}>AE is a diameter</Pill>
    </>
  );
};

const SolFinish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, E } = G.v;
  const tri = ease(f, at(scene, 0, 0.2), 14);
  const pulse = bump(f, at(scene, 0, 0.5), 40);
  const l1 = ease(f, at(scene, 1, 0.2), 10);
  const l4 = ease(f, at(scene, 4, 0.55), 10);
  const done = f >= at(scene, 4, 0.55);
  return (
    <>
      <Stage>
        <Fig diagOp={0.3} rm={0} oOp={1} radOp={0} sides={0.3} cdOp={0} cdLab={null} abLab={done ? '24' : '?'} abLabColor={done ? C.green : C.primary} eOp={1}>
          <Poly pts={[A, B, E]} fill={C.amber} opacity={0.22 * tri} />
          <Seg a={B} b={E} color={C.violet} w={9} opacity={tri} />
          <Seg a={A} b={E} color={C.ink} w={10} />
          <Dot p={B} r={11 + 12 * pulse} color={C.amber} opacity={pulse > 0 ? 0.8 : 0} />
          <RightMark v={B} a={A} b={E} size={30} color={C.red} opacity={l1} />
          <Lab p={[B[0] + 66, (B[1] + E[1]) / 2 + 20]} text="10" color={C.violet} size={56} opacity={l1} />
          <Lab p={[O[0] - 34, O[1] - 78]} text="26" size={56} opacity={l1} />
        </Fig>
      </Stage>
      <Eq y={110} start={at(scene, 2, 0.35)} tex={tx`AB^2 + 10^2 = 26^2`} size={64} />
      <Eq y={240} start={at(scene, 3, 0.3)} tex={tx`AB^2 = 676 - 100 = 576`} size={64} />
      <Eq y={370} start={at(scene, 4, 0.4)} tex={tx`AB = \sqrt{576} = 24`} size={72} color={C.green} />
      <ChoiceRow y={540} start={() => at(scene, 1, 0.1)} state={(i) => (i === 2 && l4 > 0 ? 'green' : 'neutral')} />
      <Chime start={at(scene, 4, 1)} />
      <Confetti x={1400} y={500} start={at(scene, 4, 1)} seed={9} />
    </>
  );
};

const SolDiameter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, E } = G.v;
  const ae = ease(f, at(scene, 0, 0.55), 20);
  const ce = ease(f, at(scene, 2, 0.1), 14);
  const be = ease(f, at(scene, 2, 0.55), 14);
  return (
    <>
      <Stage>
        <Fig eOp={ease(f, at(scene, 0, 0.8), 8)} diagOp={0.55} cdLab={null} abLab={null} rm={0}>
          <Seg a={A} b={E} color={C.ink} w={10} progress={ae} />
          <Seg a={Cc} b={E} color={C.ink} w={8} progress={ce} />
          <Seg a={B} b={E} color={C.ink} w={8} progress={be} />
          <RightMark v={Cc} a={A} b={E} size={30} color={C.red} opacity={ce} />
          <RightMark v={B} a={A} b={E} size={30} color={C.red} opacity={be} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 130, background: C.card, borderRadius: 24, padding: '14px 34px', fontSize: 42, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 1, 0.15)) }}>diameter + third corner → 90°</div>
      <Eq y={290} start={at(scene, 2, 0.3)} tex={tx`\angle ACE = 90^\circ`} size={56} color={C.red} />
      <Eq y={400} start={at(scene, 2, 0.7)} tex={tx`\angle ABE = 90^\circ`} size={56} color={C.red} />
    </>
  );
};

/** Two matching chevrons pointing along direction (dx, dy), centred at m. */
const Chev: React.FC<{ m: Pt; d: Pt; color: string; opacity: number }> = ({ m, d, color, opacity }) => {
  const l = Math.hypot(d[0], d[1]);
  const [ux, uy] = [d[0] / l, d[1] / l];
  const [nx, ny] = [-uy, ux];
  return (
    <>
      {[-14, 14].map((s) => {
        const c: Pt = [m[0] + ux * s, m[1] + uy * s];
        return <Poly key={s} pts={[[c[0] - ux * 18 + nx * 18, c[1] - uy * 18 + ny * 18], c, [c[0] - ux * 18 - nx * 18, c[1] - uy * 18 - ny * 18]]} stroke={color} w={7} opacity={opacity} close={false} />;
      })}
    </>
  );
};

const SolParallel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, E, P } = G.v;
  const l0 = ease(f, at(scene, 0, 0.2), 12);
  const l1 = ease(f, at(scene, 1, 0.2), 14);
  const PAR = '#6f5fd0';
  return (
    <>
      <Stage>
        <Fig eOp={1} diagOp={0.6} cdLab={null} abLab={null} rm={0} dim={0.3}>
          <Seg a={A} b={E} color={C.ink} w={8} opacity={0.5} />
          <Seg a={Cc} b={E} color={l1 > 0 ? PAR : C.ink} w={8 + 4 * l1} />
          <Seg a={B} b={E} color={C.ink} w={8} />
          <Seg a={A} b={Cc} color={C.amber} w={10} opacity={l0} />
          <Seg a={B} b={D} color={l1 > 0 ? PAR : C.muted} w={6 + 6 * l1} />
          <RightMark v={Cc} a={A} b={E} size={30} color={C.red} opacity={l0} />
          <RightMark v={P} a={Cc} b={D} size={30} color={C.red} opacity={l0} />
          <Dot p={P} r={8} opacity={l0} />
          <Chev m={lerp(Cc, E, 0.5)} d={[E[0] - Cc[0], E[1] - Cc[1]]} color={PAR} opacity={l1} />
          <Chev m={lerp(B, D, 0.5)} d={[E[0] - Cc[0], E[1] - Cc[1]]} color={PAR} opacity={l1} />
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.5)} tex={tx`AC \perp CE`} size={56} color={C.red} />
      <Eq y={260} start={at(scene, 0, 0.7)} tex={tx`AC \perp BD`} size={56} color={C.red} />
      <Eq y={400} start={at(scene, 1, 0.55)} tex={tx`CE \parallel BD`} size={72} color={PAR} />
    </>
  );
};

const FOLD1: Pt = ptAt(47.38);
const FOLD2: Pt = ptAt(227.38);
const SolFold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, E } = G.v;
  const fu: Pt = [FOLD2[0] - FOLD1[0], FOLD2[1] - FOLD1[1]];
  const fl = Math.hypot(fu[0], fu[1]);
  const un: Pt = [fu[0] / fl, fu[1] / fl];
  const nrm: Pt = [-un[1], un[0]];
  const ext = (s: number): Pt => [FOLD1[0] - un[0] * 30 + un[0] * (fl + 60) * s, FOLD1[1] - un[1] * 30 + un[1] * (fl + 60) * s];
  const l0 = ease(f, at(scene, 0, 0.4), 18);
  const l1 = ease(f, at(scene, 1, 0.1), 12);
  const t0 = at(scene, 2, 0.15);
  const fe = ease(f, t0, 50);
  const refl = (p: Pt): Pt => {
    const d = (p[0] - O[0]) * nrm[0] + (p[1] - O[1]) * nrm[1];
    return [p[0] - 2 * d * fe * nrm[0], p[1] - 2 * d * fe * nrm[1]];
  };
  const tri = ease(f, at(scene, 3, 0.05), 14);
  const ic = ease(f, at(scene, 4, 0.1), 12);
  const foot = (a: Pt, b: Pt): Pt => {
    // intersection of fold line (through O) with chord a-b
    const m = lerp(a, b, 0.5);
    return m;
  };
  const mCE = foot(Cc, E);
  const mBD = foot(B, D);
  const tick = (a: Pt, b: Pt, t: number) => {
    const p = lerp(a, b, t);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, ny] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    return <Seg key={`${a}${t}`} a={[p[0] - nx * 14, p[1] - ny * 14]} b={[p[0] + nx * 14, p[1] + ny * 14]} color={C.red} w={6} opacity={l1} />;
  };
  const arrow = (a: Pt, b: Pt) => {
    const off: Pt = [nrm[0] * 0, nrm[1] * 0];
    const p = lerp(a, b, 0.5);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const [qx, qy] = [-uy, ux];
    const h: Pt = [p[0] + qx * 44 + off[0], p[1] + qy * 44 + off[1]];
    return (
      <g opacity={l1 * (1 - fe)}>
        <Seg a={[h[0] - ux * 60, h[1] - uy * 60]} b={[h[0] + ux * 60, h[1] + uy * 60]} color={C.ink} w={5} />
        <Poly pts={[[h[0] + ux * 60 - ux * 18 + qx * 12, h[1] + uy * 60 - uy * 18 + qy * 12], [h[0] + ux * 60, h[1] + uy * 60], [h[0] + ux * 60 - ux * 18 - qx * 12, h[1] + uy * 60 - uy * 18 - qy * 12]]} stroke={C.ink} w={5} close={false} />
      </g>
    );
  };
  const lab10 = sideLab(Cc, D, -50);
  const labP = refl(lab10);
  return (
    <>
      <Stage>
        <Fig eOp={1} diagOp={0.5} cdLab={null} abLab={null} rm={0} dim={0.25}>
          <Seg a={A} b={E} color={C.ink} w={7} opacity={0.5} />
          <Seg a={Cc} b={E} color={C.ink} w={8} />
          <Seg a={B} b={E} color={C.ink} w={8} />
          <Seg a={ext(0)} b={ext(1)} color={C.red} w={7} dash="18 12" progress={l0} />
          <RightMark v={mCE} a={Cc} b={ext(0.2)} size={24} color={C.red} opacity={l1} />
          <RightMark v={mBD} a={D} b={ext(0.2)} size={24} color={C.red} opacity={l1} />
          {tick(Cc, E, 0.25)}
          {tick(Cc, E, 0.75)}
          {tick(D, B, 0.25)}
          {tick(D, B, 0.75)}
          {arrow(Cc, E)}
          {arrow(D, B)}
          {fe > 0 && (
            <>
              <Seg a={refl(Cc)} b={refl(D)} color={C.violet} w={10} />
              <Dot p={refl(Cc)} r={10} color={C.violet} />
              <Dot p={refl(D)} r={10} color={C.violet} />
              <Lab p={labP} text="10" color={C.violet} size={56} />
            </>
          )}
          <Poly pts={[A, B, E]} fill={C.amber} opacity={0.2 * tri} />
        </Fig>
        <Lab p={[1700, 700]} text="" opacity={0} />
      </Stage>
      <Eq y={150} start={at(scene, 3, 0.25)} tex={tx`AB^2 + 10^2 = 26^2`} size={60} />
      <Eq y={270} start={at(scene, 3, 0.7)} tex={tx`AB = 24`} size={72} color={C.green} />
      <Pill x={PANEL} y={450} color={C.violet} style={{ ...fadeUp(f, at(scene, 4, 0.3)), opacity: ic, fontSize: 46 }}>↻ slide the arc</Pill>
      <Pill x={PANEL + 450} y={450} color={C.primary} style={{ ...fadeUp(f, at(scene, 4, 0.6)), fontSize: 46 }}>⇋ fold the circle</Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, E } = G.v;
  const M = lerp(A, B, 0.5);
  const ae = ease(f, at(scene, 0, 0.5), 18);
  const arcBE = ease(f, at(scene, 1, 0.1), 20);
  const card = (i: number) => f >= at(scene, i, 0) && (i === 5 ? true : f < at(scene, i + 1, 0));
  const inD = f < at(scene, 2, 0);
  const inA = card(2);
  const inB = card(3);
  const inE = f >= at(scene, 4, 0);
  const r5 = ease(f, at(scene, 5, 0.1), 16);
  const tip: Pt = [A[0] + (E[0] - A[0]) * (27.86 / 26), A[1] + (E[1] - A[1]) * (27.86 / 26)];
  const hd = (i: number, label: string, s: number) => <Chip x={PANEL} y={100} letter={'ABCDE'[i]} tex={label} start={s} state="red" size={56} mark />;
  return (
    <>
      <Stage>
        <Fig abLab={inB ? null : '?'} cdLab={null} diagOp={0.35} sides={0.35} cdOp={inE ? 0.5 : 0.4} eOp={inE ? 1 : inD || inA ? 1 : 0} eDy={inE ? -42 : 0} rm={0} arcAB={inD ? 1 : 0} arcCD={0} arcW={14}>
          {(inD || inA) && <Seg a={A} b={E} color={C.ink} w={10} progress={ae || (inA ? 1 : 0)} />}
          {inD && <Poly pts={arcPts(G.B, 380)} stroke={C.violet} w={14} opacity={arcBE} close={false} />}
          {inD && <Lab p={[O[0] - 34, O[1] - 78]} text="26" size={54} opacity={ease(f, at(scene, 0, 0.6), 8)} />}
          {inA && <Lab p={[O[0] - 34, O[1] - 78]} text="26" size={54} />}
          {inB && (
            <>
              <Poly pts={[A, M, O]} fill={C.amber} opacity={0.25} />
              <Poly pts={[A, M, O]} stroke={C.amber} w={7} />
              <RightMark v={M} a={A} b={O} size={26} color={C.red} />
              <Lab p={[O[0] - 42, (M[1] + O[1]) / 2 + 4]} text="5" size={52} color={C.amber} opacity={ease(f, at(scene, 3, 0.35), 8)} />
              <Lab p={[(A[0] + M[0]) / 2, M[1] + 44]} text="12" size={52} color={C.amber} opacity={ease(f, at(scene, 3, 0.55), 8)} />
              <Lab p={[(A[0] + O[0]) / 2 - 30, (A[1] + O[1]) / 2 - 36]} text="13" size={52} color={C.amber} opacity={ease(f, at(scene, 3, 0.15), 8)} />
            </>
          )}
          {inE && (
            <>
              <Seg a={A} b={E} color={C.ink} w={10} />
              <Seg a={E} b={tip} color={C.red} w={10} dash="14 10" progress={r5} />
              <Dot p={tip} r={11} color={C.red} opacity={r5} />
              <Lab p={[tip[0] + 28, tip[1] + 62]} text="≈ 28" size={50} color={C.red} opacity={r5} />
            </>
          )}
        </Fig>
      </Stage>
      {inD && hd(3, '26', at(scene, 0, 0.05))}
      {inD && <Eq y={260} start={at(scene, 1, 0.3)} tex={tx`\text{arc }AB + \text{arc }CD = 180^\circ`} size={48} />}
      {inD && <Eq y={370} start={at(scene, 1, 0.6)} tex={tx`AB < AE`} size={60} color={C.green} />}
      {inA && hd(0, tx`\sqrt{69}`, at(scene, 2, 0.05))}
      {inA && <Eq y={260} start={at(scene, 2, 0.3)} tex={tx`{\color{#ef4343}\cancel{13}}^2 - 10^2 = 69`} size={60} />}
      {inA && <GuessChip x={PANEL} y={400} text="26, not 13" start={at(scene, 2, 0.6)} color={C.green} />}
      {inB && hd(1, '12', at(scene, 3, 0.05))}
      {inB && <Eq y={260} start={at(scene, 3, 0.45)} tex={tx`5^2 + 12^2 = 13^2`} size={60} />}
      {inB && <Eq y={380} start={at(scene, 3, 0.75)} tex={tx`AB = 2 \times 12`} size={60} color={C.green} />}
      {inE && hd(4, tx`2\sqrt{194}`, at(scene, 4, 0.05))}
      {inE && <Eq y={260} start={at(scene, 4, 0.3)} tex={tx`26^2 + 10^2 = 676 + 100 = 776`} size={52} />}
      {inE && <Eq y={380} start={at(scene, 5, 0.1)} tex={tx`\sqrt{776} = 2\sqrt{194} \approx 28 > 26`} size={52} color={C.red} />}
      {inE && <GuessChip x={PANEL} y={520} text="longer than the diameter ✗" start={at(scene, 5, 0.5)} color={C.red} size={46} />}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={GV} oOp={1} radOp={ease(f, at(scene, 1, 0.5), 10)} radText="?" radT={0.3} abLab="16" cdLab="12" abLabOp={ease(f, at(scene, 1, 0.1), 10)} cdLabOp={ease(f, at(scene, 1, 0.25), 10)} diag={[ease(f, 4, 14), ease(f, 12, 14)]} rm={ease(f, at(scene, 0, 0.8), 8)} />
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.1)} tex="AB = 16" size={84} color={C.primary} />
      <Eq y={280} start={at(scene, 1, 0.25)} tex="CD = 12" size={84} color={C.violet} />
      <Eq y={420} start={at(scene, 1, 0.5)} tex={tx`r = \;?`} size={100} color={C.red} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, E } = GV.v;
  const t0 = at(scene, 0, 0.2);
  const e = ease(f, t0, 70);
  const th = 98 * e;
  const tri = ease(f, at(scene, 1, 0.1), 14);
  const ae = ease(f, at(scene, 1, 0.5), 18);
  const C2 = rot(Cc, th);
  const D2 = rot(D, th);
  const lab = rot(sideLab(Cc, D, -50), th);
  return (
    <>
      <Stage>
        <Fig g={GV} radOp={1 - ae} radText="?" radT={0.3} diagOp={0.45} sides={0.3} cdOp={0.5} abLab="16" cdLab={null} eOp={ease(f, at(scene, 0, 0.9), 8)} rm={0}>
          <Poly pts={[A, B, E]} fill={C.amber} opacity={0.22 * tri} />
          <Poly pts={arcPts(GV.D - th, GV.C - th)} stroke={C.violet} w={14} opacity={0.9} close={false} />
          <Seg a={C2} b={D2} color={C.violet} w={9} />
          <Lab p={lab} text="12" color={C.violet} size={56} />
          <Seg a={A} b={E} color={C.ink} w={10} progress={ae} />
          <RightMark v={B} a={A} b={E} size={30} color={C.red} opacity={tri} />
          <Lab p={[O[0] - 20, O[1] - 78]} text="diameter" size={46} rotate={-20} opacity={ae} />
        </Fig>
      </Stage>
      <Pill x={PANEL} y={110} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.1)), fontSize: 42 }}>slide arc CD next to arc AB</Pill>
      <Eq y={250} start={at(scene, 2, 0.2)} tex={tx`16^2 + 12^2 = 256 + 144 = 400`} size={52} />
      <Eq y={370} start={at(scene, 3, 0.2)} tex={tx`\text{diameter} = 20`} size={64} color={C.amber} />
      <Pill x={PANEL} y={500} color={C.green} style={{ ...fadeUp(f, at(scene, 3, 0.7)), fontSize: 64 }}>radius = 10</Pill>
      <Chime start={at(scene, 3, 1)} />
      <Confetti x={1400} y={540} start={at(scene, 3, 1)} seed={4} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, E } = G.v;
  const l1 = ease(f, at(scene, 1, 0.05), 14);
  const gl = 0.6 + 0.4 * Math.sin(f / 6);
  return (
    <>
      <Stage>
        <Fig diagOp={0.5} cdLab={null} abLab={null} arcAB={1} arcCD={1 - l1} arcW={16} glowAB={0} eOp={l1} sides={0.5} cdOp={0.5}>
          {l1 === 0 && <Poly pts={arcPts(200, 334.76)} stroke={C.amber} w={34} opacity={0.3 * gl} close={false} />}
          {l1 === 0 && <Poly pts={arcPts(120, 74.76)} stroke={C.amber} w={34} opacity={0.3 * gl} close={false} />}
          {l1 > 0 && (
            <>
              <Poly pts={arcPts(G.B, 380)} stroke={C.violet} w={16} opacity={l1} close={false} />
              <Poly pts={[A, B, E]} fill={C.amber} opacity={0.2 * l1} />
              <Seg a={B} b={E} color={C.violet} w={9} opacity={l1} />
              <Seg a={A} b={E} color={C.ink} w={10} opacity={l1} />
              <RightMark v={B} a={A} b={E} size={30} color={C.red} opacity={l1} />
            </>
          )}
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.5)} tex={tx`\text{arc }AB + \text{arc }CD = \text{half the circle}`} size={44} color={C.amber} />
      <Eq y={300} start={at(scene, 1, 0.3)} tex={tx`AB^2 + CD^2 = \text{diameter}^2`} size={56} color={C.green} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-angles': SolAngles,
  'sol1-slide': SolSlide,
  'sol1-finish': SolFinish,
  'sol2-diameter': SolDiameter,
  'sol2-parallel': SolParallel,
  'sol2-fold': SolFold,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): circle, ABCD, perpendicular diagonals, 10 on CD, thick green AB with a big "?". No E, no diameter, no answer.
export const Thumb: React.FC = () => {
  const { A, B, C: Cc, D, P } = G.v;
  const s = 0.84;
  const m = (p: Pt): Pt => [340 + (p[0] - O[0]) * s, 322 + (p[1] - O[1]) * s];
  const mid = m(lerp(A, B, 0.5));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap', fontSize: 84 }}>Find the</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap', fontSize: 84 }}>Missing Side</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <circle cx={340} cy={322} r={R * s} fill="none" stroke={C.muted} strokeWidth={7} />
        <Poly pts={[A, B, Cc, D].map(m)} stroke={C.ink} w={8} fill="rgba(51,51,51,0.07)" />
        <Seg a={m(A)} b={m(Cc)} color={C.muted} w={6} />
        <Seg a={m(B)} b={m(D)} color={C.muted} w={6} />
        <Seg a={m(Cc)} b={m(D)} color={C.violet} w={14} />
        <Seg a={m(A)} b={m(B)} color={C.primary} w={22} />
        <RightMark v={m(P)} a={m(Cc)} b={m(D)} size={24} color={C.ink} />
        <Dot p={[340, 322]} r={9} />
        <Lab p={m(ptAt(200, R + 54))} text="A" size={70} />
        <Lab p={m(ptAt(G.B, R + 54))} text="B" size={70} />
        <Lab p={m(ptAt(G.C, R + 54))} text="C" size={70} />
        <Lab p={m(ptAt(G.D, R + 54))} text="D" size={70} />
        <Lab p={m(sideLab(Cc, D, -52))} text="10" size={72} color={C.violet} />
        <Lab p={[mid[0], mid[1] + 62]} text="?" size={120} color={C.primary} />
      </svg>
    </ThumbFrame>
  );
};
