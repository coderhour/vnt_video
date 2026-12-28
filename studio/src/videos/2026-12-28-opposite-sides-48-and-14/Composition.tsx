import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-opposite-sides-48-and-14';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const tx = String.raw;
const INF = 1e9;
const PANEL = 960;
const DEG = Math.PI / 180;
const O: Pt = [500, 470];
const R = 320;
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

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws if not spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (checked by verify.py) ----------
type Geo = { A: number; B: number; C: number; D: number; E: number; slide: number; v: Record<'A' | 'B' | 'C' | 'D' | 'E' | 'P' | 'M', Pt> };
const meet = (a: Pt, c: Pt, b: Pt, d: Pt): Pt => {
  const [ux, uy, vx, vy] = [c[0] - a[0], c[1] - a[1], d[0] - b[0], d[1] - b[1]];
  const t = ((b[0] - a[0]) * vy - (b[1] - a[1]) * vx) / (ux * vy - uy * vx);
  return [a[0] + t * ux, a[1] + t * uy];
};
/** Perpendicular diagonals: arc AB = 2·half, arc CD = 180 − 2·half (degrees), D at `Dang`; A at 200°, E at 20°. */
const mkGeo = (half: number, Dang: number): Geo => {
  const B_ = 200 + 2 * half;
  const C_ = Dang - (180 - 2 * half);
  const v = { A: ptAt(200), B: ptAt(B_), C: ptAt(C_), D: ptAt(Dang), E: ptAt(20), P: [0, 0] as Pt, M: [0, 0] as Pt };
  v.P = meet(v.A, v.C, v.B, v.D);
  v.M = lerp(v.A, v.B, 0.5);
  return { A: 200, B: B_, C: C_, D: Dang, E: 20, slide: Dang - 20, v };
};
const HALF = Math.asin(24 / 25) / DEG;
const G = mkGeo(HALF, 120); // to scale (radius 25), solutions only; arc CD slid 100° puts D on E
const GQ = mkGeo(81, 100); // before the answer: off scale, so measuring gives 24 or 45, not 25 (verify.py)
const GV = mkGeo(72, 90); // variant: off scale, measuring gives 16 or 26, not 17; slide 70°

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

/** A line of maths that fades up at `start`. */
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, x = PANEL, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ y: number; parts: [string, number, string?][]; size?: number; color?: string; lastColor?: string; x?: number }> = ({ y, parts, size = 60, color = C.ink, lastColor, x = PANEL }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center' }}>
      {parts.map(([t, s, pc], i) => {
        const col = pc ?? (i === parts.length - 1 && lastColor ? lastColor : color);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={t} size={size} color={col} />
          </span>
        );
      })}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Chip: React.FC<{ x: number; y: number; tex: string; start: number; letter: string; state?: 'neutral' | 'green' | 'red'; size?: number; mark?: boolean; hi?: number }> = ({ x, y, tex, start, letter, state = 'neutral', size = 48, mark, hi = INF }) => {
  const f = useCurrentFrame();
  const col = state === 'green' ? C.green : state === 'red' ? C.red : C.ink;
  const lit = state === 'neutral' && f >= hi && f < hi + 40;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10) }}>
      <div style={{ background: state === 'green' ? 'rgba(33,196,93,0.16)' : state === 'red' ? 'rgba(239,67,67,0.1)' : C.card, border: `4px solid ${state === 'neutral' ? (lit ? C.primary : 'transparent') : col}`, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, color: col, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
        <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{letter}</span>
        <Tex tex={tex} size={size} color={col} />
        {mark && <span style={{ color: C.red, fontSize: 56, marginLeft: 16 }}>✗</span>}
      </div>
    </div>
  );
};

const CH = ['7', '24', '25', '31', '50'];
const CHX = [0, 230, 460, 0, 230]; // x offsets from PANEL: row 1 = A B C, row 2 = D E
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; state?: (i: number) => 'neutral' | 'green' | 'red'; size?: number; hi?: (i: number) => number }> = ({ y, start, state, size, hi }) => (
  <>
    {CH.map((c, i) => (
      <Chip key={i} x={PANEL + CHX[i]} y={y + (i < 3 ? 0 : 120)} letter={'ABCDE'[i]} tex={c} start={start(i)} state={state?.(i)} size={size} hi={hi?.(i)} />
    ))}
  </>
);

const GuessChip: React.FC<{ x: number; y: number; text: string; start: number; color?: string; size?: number }> = ({ x, y, text, start, color = C.violet, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10) }}>
      <div style={{ background: C.card, border: `5px solid ${color}`, borderRadius: 999, padding: '10px 40px', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{text}</div>
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; start: number; children: React.ReactNode }> = ({ x = PANEL, y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, maxWidth: 900, background: C.card, borderRadius: 24, padding: '12px 34px', fontSize: 48, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>{children}</div>
  );
};

// ---------- the figure ----------
type FigProps = {
  g?: Geo;
  circ?: number;
  oOp?: number;
  oLab?: Pt; // O label, relative to its dot
  radOp?: number; // dashed radius (+ its label)
  radAng?: number;
  radT?: number;
  radOff?: Pt;
  sides?: number; // BC, DA
  abOp?: number;
  cdOp?: number;
  dots?: number[];
  letters?: number;
  eOp?: number;
  diag?: [number, number];
  diagOp?: number;
  rm?: number;
  rmColor?: string;
  pLab?: number;
  cdLab?: string | null;
  cdLabOp?: number;
  cdDx?: number;
  abLab?: string | null;
  abLabOp?: number;
  abDx?: number;
  glowAB?: number;
  glowCD?: number;
  arcAB?: number;
  arcCD?: number;
  arcW?: number;
  dim?: number;
  children?: React.ReactNode;
};
const Fig: React.FC<FigProps> = ({
  g = G, circ = 1, oOp = 1, oLab = [34, 34], radOp = 0, radAng = 250, radT = 0.12, radOff = [-46, 0], sides = 1, abOp = 1, cdOp = 1, dots = [1, 1, 1, 1], letters = 1, eOp = 0, diag = [1, 1], diagOp = 1,
  rm = 1, rmColor = C.ink, pLab = 0, cdLab = '14', cdLabOp = 1, cdDx = 0, abLab = '48', abLabOp = 1, abDx = 60, glowAB = 0, glowCD = 0, arcAB = 0, arcCD = 0, arcW = 15, dim = 0, children,
}) => {
  const { A, B, C: Cc, D, P, E } = g.v;
  const vs = [A, B, Cc, D];
  const names = ['A', 'B', 'C', 'D'];
  const angs = [g.A, g.B, g.C, g.D];
  const radEnd = ptAt(radAng);
  const abP = sideLab(A, B, 48);
  return (
    <>
      <g opacity={1 - 0.55 * dim}>
        {circ > 0 && <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={C.muted} strokeWidth={6} opacity={circ} strokeDasharray={1} pathLength={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${O[0]} ${O[1]})`} />}
        {radOp > 0 && (
          <>
            <Seg a={O} b={radEnd} color={C.ink} w={5} dash="12 9" opacity={radOp} />
            <Lab p={[mix(O[0], radEnd[0], radT) + radOff[0], mix(O[1], radEnd[1], radT) + radOff[1]]} text="?" size={66} color={C.red} opacity={radOp} />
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
      {oOp > 0 && <Lab p={[O[0] + oLab[0], O[1] + oLab[1]]} text="O" size={52} opacity={Math.min(1, oOp)} />}
      {vs.map((p, i) => (
        <g key={i}>
          <Dot p={p} r={11} opacity={dots[i]} />
          <Lab p={i === 2 ? [ptAt(angs[i], R + 52)[0] + (g.C > 70 ? 80 : 14), ptAt(angs[i], R + 52)[1] + 6] : ptAt(angs[i], R + 52)} text={names[i]} opacity={letters * dots[i]} />
        </g>
      ))}
      {eOp > 0 && (
        <>
          <Dot p={E} r={11} opacity={eOp} />
          <Lab p={ptAt(20, R + 52)} text="E" opacity={eOp} />
        </>
      )}
      {pLab > 0 && (
        <>
          <Dot p={P} r={8} opacity={pLab} />
          <Lab p={[P[0] + 14, P[1] + 62]} text="P" size={50} opacity={pLab} />
        </>
      )}
      {cdLab && <Lab p={[sideLab(Cc, D, 56)[0] + cdDx, sideLab(Cc, D, 56)[1]]} text={cdLab} color={C.violet} size={56} opacity={cdLabOp} />}
      {abLab && <Lab p={[abP[0] + abDx, abP[1]]} text={abLab} color={C.primary} size={56} opacity={abLabOp} />}
      {children}
    </>
  );
};

/** The off-scale figure shown until the first pause ends. */
const PRE = { g: GQ, oLab: [34, -36] as Pt, radT: 0.6, cdDx: 20 };

const QCard: React.FC<{ start: number; fade?: boolean; marks?: number[]; y?: number }> = ({ start, fade = true, marks = [INF, INF, INF, INF, INF], y = 125 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PANEL, top: y, width: 880, background: C.card, borderRadius: 32, padding: '20px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...(fade ? fadeUp(f, start) : {}) }}>
      Quadrilateral <Tex tex="ABCD" size={48} /> is <Mark on={marks[0]}>inscribed in a circle</Mark>, and its diagonals <Mark on={marks[1]}><Tex tex="AC" size={48} /> and <Tex tex="BD" size={48} /> are perpendicular</Mark>. If <Mark on={marks[2]}><Tex tex="AB = 48" size={48} /></Mark> and <Mark on={marks[3]}><Tex tex="CD = 14" size={48} /></Mark>, what is the <Mark on={marks[4]}>radius</Mark> of the circle?
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t48 = wf(scene, 0, 'forty eight');
  const t14 = wf(scene, 0, 'fourteen');
  const tRm = wf(scene, 0, 'right angle');
  const tSize = wf(scene, 1, 'size');
  const l1 = at(scene, 1, 0);
  return (
    <>
      <Stage>
        <Fig {...PRE} glowAB={bump(f, t48, 40)} glowCD={bump(f, t14, 40)} abLabOp={ease(f, t48, 8)} cdLabOp={ease(f, t14, 8)} rmColor={bump(f, tRm, 40) > 0.3 ? C.red : C.ink} radOp={ease(f, tSize, 10)} abDx={60}>
          <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={C.primary} strokeWidth={10} opacity={bump(f, tSize, 50) * 0.7} />
        </Fig>
      </Stage>
      <QCard start={l1 + 6} />
      <ChoiceRow y={565} start={(i) => at(scene, 1, 0.3 + i * 0.12)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = wf(scene, 0, 'four corners');
  const d = [wf(scene, 0, 'quadrilateral a'), wf(scene, 0, 'b'), wf(scene, 0, 'c'), wf(scene, 0, 'd')].map((s) => ease(f, s, 10));
  const sides = ease(f, wf(scene, 0, 'has'), 12);
  const ac = ease(f, wf(scene, 1, 'a c'), 14);
  const bd = ease(f, wf(scene, 1, 'b d'), 14);
  const t48 = wf(scene, 2, 'forty eight');
  const t14 = wf(scene, 2, 'fourteen');
  const tR = wf(scene, 2, 'radius');
  const rm = ease(f, wf(scene, 1, 'right angle'), 8);
  const hi = [wf(scene, 3, 'seven'), wf(scene, 3, 'twenty four'), wf(scene, 3, 'twenty five'), wf(scene, 4, 'thirty one'), wf(scene, 4, 'fifty')];
  return (
    <>
      <Stage>
        <Fig {...PRE} circ={ease(f, 0, 14)} oOp={ease(f, tR, 10)} radOp={ease(f, tR, 10)} dots={d} sides={sides} abOp={sides} cdOp={sides} diag={[ac, bd]} rm={rm} cdLabOp={ease(f, t14, 8)} abLabOp={ease(f, t48, 8)} glowAB={bump(f, t48, 40)} glowCD={bump(f, t14, 40)}>
          <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={C.primary} strokeWidth={10} opacity={bump(f, l0, 36) * 0.7} />
        </Fig>
      </Stage>
      <QCard start={0} fade={false} marks={[l0, wf(scene, 1, 'cross'), t48, t14, tR]} />
      <ChoiceRow y={565} start={() => -10} hi={(i) => hi[i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = [wf(scene, 0, 'opposite'), wf(scene, 0, 'sides'), wf(scene, 0, 'right angle')];
  const tR = wf(scene, 1, 'radius');
  const tGap = wf(scene, 1, 'how can');
  const gl = ease(f, tGap, 12);
  return (
    <>
      <Stage>
        <Fig {...PRE} radOp={1} glowCD={Math.max(bump(f, a[1], 40), gl)} glowAB={Math.max(bump(f, a[0], 40), gl * (0.7 + 0.3 * Math.sin(f / 5)))} rmColor={bump(f, a[2], 40) > 0.3 ? C.red : C.ink} />
      </Stage>
      <GuessChip x={PANEL} y={100} text="AB = 48" start={a[0]} color={C.primary} />
      <GuessChip x={PANEL} y={240} text="CD = 14" start={a[1]} color={C.violet} />
      <GuessChip x={PANEL} y={380} text="90° crossing" start={a[2]} color={C.red} />
      <GuessChip x={PANEL} y={560} text="radius = ?" start={tR} color={C.ink} />
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {variant ? (
          <Fig g={GV} oOp={1} radOp={1} radT={0.65} abLab="30" cdLab="16" abDx={0} />
        ) : (
          <Fig {...PRE} radOp={1} />
        )}
      </Stage>
      {variant ? (
        <>
          <div style={{ position: 'absolute', left: PANEL, top: 110, width: 880, textAlign: 'center', ...fadeUp(f, 6) }}>
            <Tex tex={tx`AC \perp BD`} size={60} /> <br />
            <Tex tex={tx`AB = 30,\; CD = 16,\; r = \;?`} size={60} />
          </div>
          <Countdown scene={scene} seconds={5} x={1440} y={620} tick={TICK} />
        </>
      ) : (
        <>
          <div style={{ position: 'absolute', left: PANEL, top: 110, width: 880, textAlign: 'center', ...fadeUp(f, 6) }}>
            <Tex tex={tx`AC \perp BD,\; AB = 48`} size={56} /> <br />
            <Tex tex={tx`CD = 14,\; r = \;?`} size={56} />
          </div>
          <ChoiceRow y={320} start={() => 12} size={48} />
          <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '1440px 700px' }}>
            <Countdown scene={scene} seconds={5} x={1440} y={700} tick={TICK} label={<span />} />
          </div>
        </>
      )}
    </>
  );
};

const SolAngles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 0, 20); // off-scale figure of the question -> true shape
  const g = m < 1 ? mkGeo(mix(81, HALF, m), mix(100, 120, m)) : G;
  const { A, B, C: Cc, D, P } = g.v;
  const tri = ease(f, wf(scene, 0, 'triangle'), 14);
  const l1 = ease(f, wf(scene, 1, 'ninety degrees'), 12);
  const l2a = ease(f, wf(scene, 2, 'arc c d'), 20);
  const l2d = ease(f, wf(scene, 2, 'arc a b'), 20);
  const l5 = ease(f, wf(scene, 5, 'one hundred eighty'), 14);
  const xLab = bis(A, Cc, D, 230);
  const yLab = bis(D, A, B, 58);
  return (
    <>
      <Stage>
        <Fig g={g} oLab={[34, mix(-36, 34, m)]} pLab={ease(f, wf(scene, 0, 'point p', 1), 8)} dim={tri * 0.8} arcAB={l2d * (1 - 0.4 * (1 - l5))} arcCD={l2a * (1 - 0.4 * (1 - l5))} arcW={10 + 8 * l5} cdLab={null} abLab={null}>
          <Poly pts={[A, P, D]} fill={C.amber} opacity={0.3 * tri} />
          <Poly pts={[A, P, D]} stroke={C.amber} w={8} opacity={tri} />
          {l2a > 0 && <Poly pts={[A, ...arcPts(G.D, mix(G.D, G.C, l2a), R, 30)]} fill={C.violet} opacity={0.16} />}
          {l2d > 0 && <Poly pts={[D, ...arcPts(G.A, mix(G.A, G.B, l2d), R, 40)]} fill={C.primary} opacity={0.14} />}
          <RightMark v={P} a={A} b={D} size={30} color={C.amber} opacity={l1} />
          <AngleArc v={A} a={Cc} b={D} r={110} color={C.violet} opacity={l1} />
          <AngleArc v={D} a={A} b={B} r={90} color={C.primary} opacity={l1} />
          <Lab p={xLab} text="x" color={C.violet} opacity={ease(f, wf(scene, 1, 'other two angles'), 10)} />
          <Lab p={yLab} text="y" color={C.primary} opacity={ease(f, wf(scene, 1, 'other two angles'), 10)} />
          <Lab p={[P[0] + 92, P[1] + 8]} text="90°" size={52} color={C.amber} opacity={l1} />
        </Fig>
      </Stage>
      <Eq y={100} start={wf(scene, 1, 'angles add')} tex={tx`x + y = 90^\circ`} size={64} color={C.amber} />
      <Card y={225} start={wf(scene, 3, 'half')}>angle on the circle = ½ arc</Card>
      <EqSplit y={350} size={56} parts={[[tx`\dfrac12\text{ arc }AB`, wf(scene, 4, 'half of arc a b'), C.primary], [tx`+\,\dfrac12\text{ arc }CD`, wf(scene, 4, 'plus'), C.violet], [tx`=\,90^\circ`, wf(scene, 4, 'ninety'), C.amber]]} />
      <EqSplit y={510} size={60} color={C.ink} lastColor={C.green} parts={[[tx`\text{arc }AB + \text{arc }CD`, wf(scene, 5, 'two arcs')], [tx`=\,180^\circ`, wf(scene, 5, 'one hundred eighty')]]} />
      <Pill x={PANEL} y={650} color={C.amber} style={{ ...fadeUp(f, wf(scene, 5, 'half the circle')), fontSize: 48 }}>half the circle</Pill>
    </>
  );
};

const SolSlide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, C: Cc, D } = G.v;
  const t0 = wf(scene, 1, 'slide');
  const t1 = wf(scene, 3, 'lands on b', 2);
  const e = ease(f, t0, t1 - t0);
  const th = G.slide * e;
  const cp = ease(f, wf(scene, 1, 'arc c d'), 12);
  const C2 = rot(Cc, th);
  const D2 = rot(D, th);
  const lab14 = rot(sideLab(Cc, D, -50), th);
  const pulse0 = bump(f, wf(scene, 0, 'two separate pieces'), 40);
  const joined = ease(f, wf(scene, 4, 'together'), 14);
  const ae = ease(f, wf(scene, 5, 'a to e'), 20);
  const radOp = 1 - ease(f, wf(scene, 5, 'a to e'), 10);
  const copyArc: Pt[] = arcPts(G.D - th, G.C - th);
  return (
    <>
      <Stage>
        <Fig pLab={0} diagOp={0.5} sides={0.4} cdOp={0.5} abOp={0.5} radOp={radOp} arcAB={1} arcCD={0.35} arcW={14 + 8 * pulse0} cdLab={null} abLab={null} eOp={ease(f, wf(scene, 3, 'other end e', 2), 8)}>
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
              <Lab p={lab14} text="14" color={C.violet} size={56} opacity={ease(f, wf(scene, 2, 'side'), 10)} />
            </>
          )}
          {ae > 0 && <Seg a={A} b={G.v.E} color={C.ink} w={10} progress={ae} />}
        </Fig>
      </Stage>
      <Eq y={120} start={wf(scene, 2, 'length stays')} tex={tx`\text{length stays } 14`} size={60} color={C.violet} />
      <Eq y={260} start={wf(scene, 4, 'half the circle')} tex={tx`\text{arc }AB + \text{arc }CD = 180^\circ`} size={56} color={C.amber} />
      <Pill x={PANEL} y={420} color={C.ink} style={{ ...fadeUp(f, wf(scene, 5, 'diameter')), fontSize: 52 }}>AE is a diameter</Pill>
    </>
  );
};

const SolFinish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, E } = G.v;
  const tri = ease(f, wf(scene, 0, 'triangle'), 14);
  const pulse = bump(f, wf(scene, 0, 'third corner'), 40);
  const l1 = ease(f, wf(scene, 1, 'ninety degrees'), 10);
  const t48 = wf(scene, 1, 'forty eight');
  const t14 = wf(scene, 1, 'fourteen');
  const tD = wf(scene, 1, 'diameter');
  const tR = wf(scene, 5, 'twenty five');
  const half = ease(f, wf(scene, 5, 'half'), 16);
  const done = f >= tR;
  const endC = lineEnd(scene, 5);
  return (
    <>
      <Stage>
        <Fig diagOp={0.3} rm={0} oOp={1} radOp={0} sides={0.3} cdOp={0} cdLab={null} abLabOp={ease(f, t48, 8)} eOp={1}>
          <Poly pts={[A, B, E]} fill={C.amber} opacity={0.22 * tri} />
          <Seg a={B} b={E} color={C.violet} w={9} opacity={tri} />
          <Seg a={A} b={E} color={C.ink} w={10} />
          {half > 0 && (
            <>
              <Seg a={O} b={E} color={C.green} w={14} opacity={half} />
            </>
          )}
          <Dot p={B} r={11 + 12 * pulse} color={C.amber} opacity={pulse > 0 ? 0.8 : 0} />
          <RightMark v={B} a={A} b={E} size={30} color={C.red} opacity={l1} />
          <Lab p={[B[0] + 62, (B[1] + E[1]) / 2 + 16]} text="14" color={C.violet} size={56} opacity={ease(f, t14, 8)} />
          <Lab p={[O[0] - 60, O[1] - 66]} text="diameter" size={48} rotate={-20} opacity={ease(f, tD, 8) * (1 - half)} />
        </Fig>
      </Stage>
      <EqSplit y={100} size={64} parts={[[tx`\text{diameter}^2`, wf(scene, 2, 'pythagorean')], [tx`=\,48^2`, wf(scene, 2, 'forty eight')], [tx`+\,14^2`, wf(scene, 2, 'plus')]]} />
      <EqSplit y={200} size={64} parts={[[tx`=\,2304`, wf(scene, 3, 'two thousand three')], [tx`+\,196`, wf(scene, 3, 'one hundred ninety six')], [tx`=\,2500`, wf(scene, 3, 'two thousand five')]]} />
      <EqSplit y={300} size={64} parts={[[tx`50 \times 50 = 2500`, wf(scene, 4, 'fifty times fifty')]]} />
      <Eq y={395} start={wf(scene, 4, 'diameter is fifty', 2)} tex={tx`\text{diameter} = 50`} size={72} color={C.amber} />
      <Eq y={490} start={wf(scene, 5, 'half')} tex={tx`\text{radius} = 50 \div 2 = 25`} size={64} color={C.green} />
      <ChoiceRow y={620} start={() => wf(scene, 5, 'choice c')} state={(i) => (i === 2 && done ? 'green' : 'neutral')} />
      <Chime start={endC} />
      <Confetti x={1500} y={620} start={endC} seed={9} />
    </>
  );
};

const SolDiameter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, E } = G.v;
  const ae = ease(f, wf(scene, 0, 'diameter from a'), 20);
  const ce = ease(f, wf(scene, 2, 'a c e'), 14);
  const be = ease(f, wf(scene, 2, 'a b e'), 14);
  return (
    <>
      <Stage>
        <Fig eOp={ease(f, wf(scene, 0, 'far end'), 8)} diagOp={0.55} cdLab={null} abLab={null} rm={0}>
          <Seg a={A} b={E} color={C.ink} w={10} progress={ae} />
          <Seg a={Cc} b={E} color={C.ink} w={8} progress={ce} />
          <Seg a={B} b={E} color={C.ink} w={8} progress={be} />
          <RightMark v={Cc} a={A} b={E} size={30} color={C.red} opacity={ce} />
          <RightMark v={B} a={A} b={E} size={30} color={C.red} opacity={be} />
        </Fig>
      </Stage>
      <Card y={110} start={wf(scene, 1, 'diameter')}>
        diameter + third corner<br />on the circle = 90°
      </Card>
      <Eq y={330} start={wf(scene, 2, 'a c e')} tex={tx`\angle ACE = 90^\circ`} size={64} color={C.red} />
      <Eq y={450} start={wf(scene, 2, 'a b e')} tex={tx`\angle ABE = 90^\circ`} size={64} color={C.red} />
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
  const tAC = wf(scene, 0, 'diagonal a c');
  const tBD = wf(scene, 0, 'diagonal b d');
  const l0 = ease(f, tAC, 12);
  const l0b = ease(f, tBD, 12);
  const l1 = ease(f, wf(scene, 1, 'parallel'), 14);
  const PAR = '#6f5fd0';
  return (
    <>
      <Stage>
        <Fig eOp={1} diagOp={0.6} cdLab={null} abLab={null} rm={0} dim={0.3}>
          <Seg a={A} b={E} color={C.ink} w={8} opacity={0.5} />
          <Seg a={Cc} b={E} color={l1 > 0 ? PAR : C.ink} w={8 + 4 * l1} />
          <Seg a={B} b={E} color={C.ink} w={8} />
          <Seg a={A} b={Cc} color={C.amber} w={10} opacity={l0} />
          <Seg a={B} b={D} color={l1 > 0 ? PAR : l0b > 0 ? C.amber : C.muted} w={6 + 6 * Math.max(l1, l0b)} />
          <RightMark v={Cc} a={A} b={E} size={30} color={C.red} opacity={l0} />
          <RightMark v={P} a={Cc} b={D} size={30} color={C.red} opacity={l0b} />
          <Dot p={P} r={8} opacity={l0b} />
          <Chev m={lerp(Cc, E, 0.5)} d={[E[0] - Cc[0], E[1] - Cc[1]]} color={PAR} opacity={l1} />
          <Chev m={lerp(B, D, 0.5)} d={[E[0] - Cc[0], E[1] - Cc[1]]} color={PAR} opacity={l1} />
        </Fig>
      </Stage>
      <Eq y={130} start={wf(scene, 0, 'perpendicular')} tex={tx`AC \perp CE`} size={64} color={C.red} />
      <Eq y={250} start={tBD} tex={tx`AC \perp BD`} size={64} color={C.red} />
      <Eq y={400} start={wf(scene, 1, 'so c e')} tex={tx`CE \parallel BD`} size={72} color={PAR} />
    </>
  );
};

const FOLD1: Pt = ptAt(53.74);
const FOLD2: Pt = ptAt(233.74);
/** Right triangle (7, 24, 25) drawn at 14 px per unit with its right angle at the bottom left. */
const SmallTri: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const f = useCurrentFrame();
  const s = ease(f, t, 12);
  const [p0, p1, p2]: Pt[] = [[x, y], [x + 24 * 14, y], [x, y - 7 * 14]];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: s, overflow: 'visible' }} viewBox="0 0 1920 1080">
      <Poly pts={[p0, p1, p2]} fill={C.amber} opacity={0.2} />
      <Poly pts={[p0, p1, p2]} stroke={C.amber} w={7} />
      <RightMark v={p0} a={p1} b={p2} size={24} color={C.red} />
      <Lab p={[(p0[0] + p1[0]) / 2, p0[1] + 40]} text="24" size={52} color={C.amber} />
      <Lab p={[p0[0] - 36, (p0[1] + p2[1]) / 2]} text="7" size={52} color={C.amber} />
      <Lab p={[(p1[0] + p2[0]) / 2 + 32, (p1[1] + p2[1]) / 2 - 36]} text="25" size={52} color={C.amber} />
    </svg>
  );
};

const SolFold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, E } = G.v;
  const fu: Pt = [FOLD2[0] - FOLD1[0], FOLD2[1] - FOLD1[1]];
  const fl = Math.hypot(fu[0], fu[1]);
  const un: Pt = [fu[0] / fl, fu[1] / fl];
  const nrm: Pt = [-un[1], un[0]];
  const ext = (s: number): Pt => [FOLD1[0] - un[0] * 30 + un[0] * (fl + 60) * s, FOLD1[1] - un[1] * 30 + un[1] * (fl + 60) * s];
  const l0 = ease(f, wf(scene, 0, 'fold'), 18);
  const tChord = wf(scene, 1, 'chord');
  const l1 = ease(f, tChord, 12);
  const t0 = wf(scene, 2, 'lands');
  const fe = ease(f, t0, 50);
  const refl = (p: Pt): Pt => {
    const d = (p[0] - O[0]) * nrm[0] + (p[1] - O[1]) * nrm[1];
    return [p[0] - 2 * d * fe * nrm[0], p[1] - 2 * d * fe * nrm[1]];
  };
  const tri = ease(f, wf(scene, 3, 'legs'), 14);
  const mCE = lerp(Cc, E, 0.5);
  const mBD = lerp(B, D, 0.5);
  const tick = (a: Pt, b: Pt, t: number) => {
    const p = lerp(a, b, t);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, ny] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    return <Seg key={`${a}${t}`} a={[p[0] - nx * 14, p[1] - ny * 14]} b={[p[0] + nx * 14, p[1] + ny * 14]} color={C.red} w={6} opacity={l1} />;
  };
  const arrow = (a: Pt, b: Pt, op: number) => {
    const p = lerp(a, b, 0.5);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const [qx, qy] = [-uy, ux];
    const h: Pt = [p[0] + qx * 44, p[1] + qy * 44];
    return (
      <g opacity={op * (1 - fe)}>
        <Seg a={[h[0] - ux * 60, h[1] - uy * 60]} b={[h[0] + ux * 60, h[1] + uy * 60]} color={C.ink} w={5} />
        <Poly pts={[[h[0] + ux * 60 - ux * 18 + qx * 12, h[1] + uy * 60 - uy * 18 + qy * 12], [h[0] + ux * 60, h[1] + uy * 60], [h[0] + ux * 60 - ux * 18 - qx * 12, h[1] + uy * 60 - uy * 18 - qy * 12]]} stroke={C.ink} w={5} close={false} />
      </g>
    );
  };
  const lab14 = sideLab(Cc, D, -50);
  const tL = ease(f, wf(scene, 2, 'fourteen'), 10);
  const tA = wf(scene, 1, 'c lands on e');
  const tB = wf(scene, 1, 'd lands on b');
  return (
    <>
      <Stage>
        <Fig eOp={1} diagOp={0.5} cdLab={null} abLabOp={ease(f, wf(scene, 3, 'forty eight'), 8)} rm={0} dim={0.25}>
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
          {arrow(Cc, E, ease(f, tA, 10))}
          {arrow(D, B, ease(f, tB, 10))}
          {fe > 0 && (
            <>
              <Seg a={refl(Cc)} b={refl(D)} color={C.violet} w={10} />
              <Dot p={refl(Cc)} r={10} color={C.violet} />
              <Dot p={refl(D)} r={10} color={C.violet} />
              <Lab p={fe < 1 ? refl(lab14) : [B[0] + 62, (B[1] + E[1]) / 2 + 16]} text="14" color={C.violet} size={56} opacity={fe < 1 ? 1 : tL} />
            </>
          )}
          <Poly pts={[A, B, E]} fill={C.amber} opacity={0.2 * tri} />
          <Lab p={[806, 236]} text="chord" size={48} color={C.red} opacity={l1 * (1 - fe)} />
          <Lab p={[656, 482]} text="chord" size={48} color={C.red} opacity={l1 * (1 - fe)} />
        </Fig>
      </Stage>
      <EqSplit y={90} size={60} parts={[[tx`48 = 2 \times 24`, wf(scene, 3, 'twice twenty four')]]} />
      <EqSplit y={190} size={60} parts={[[tx`14 = 2 \times 7`, wf(scene, 3, 'twice seven')]]} />
      <SmallTri x={PANEL + 70} y={400} t={wf(scene, 4, 'seven')} />
      <Pill x={PANEL + 480} y={310} color={C.violet} style={{ ...fadeUp(f, wf(scene, 4, 'twice as big')), fontSize: 56 }}>× 2</Pill>
      <EqSplit y={470} size={60} parts={[[tx`\text{diameter} = 2 \times 25`, wf(scene, 5, 'two times twenty five')]]} />
      <Eq y={575} start={wf(scene, 5, 'radius is twenty five')} tex={tx`\text{radius} = 25`} size={72} color={C.green} />
      <Pill x={PANEL} y={710} color={C.violet} style={{ ...fadeUp(f, wf(scene, 6, 'slide')), fontSize: 48 }}>↻ slide the arc</Pill>
      <Pill x={PANEL + 440} y={710} color={C.primary} style={{ ...fadeUp(f, wf(scene, 6, 'fold')), fontSize: 48 }}>⇋ fold the circle</Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, E, M } = G.v;
  const cM = lerp(Cc, D, 0.5);
  const card = (i: number) => f >= at(scene, i, 0) && (i === 5 ? true : f < at(scene, i + 1, 0));
  const inE = card(0);
  const inAB = card(1) || card(2);
  const inHalf = card(2);
  const inArcs = card(3);
  const inD = card(4);
  const inPath = card(5);
  const ae0 = ease(f, wf(scene, 0, 'fifty'), 18);
  const rad0 = ease(f, wf(scene, 0, 'radius'), 12);
  const tA = wf(scene, 1, 'side c d');
  const tB = wf(scene, 1, 'side a b');
  const arcBE = ease(f, at(scene, 3, 0.1), 20);
  const t1 = ease(f, wf(scene, 5, 'a to b'), 16);
  const t2 = ease(f, wf(scene, 5, 'b to e'), 16);
  const r5 = ease(f, wf(scene, 5, 'going straight'), 16);
  const hd = (i: number, label: string, s: number, x = PANEL) => <Chip x={x} y={108} letter={'ABCDE'[i]} tex={label} start={s} state="red" size={56} mark />;
  return (
    <>
      <Stage>
        <Fig abLab={null} cdLab={null} diagOp={0.2} sides={0.3} cdOp={inAB ? 1 : 0.4} abOp={inAB || inArcs ? 1 : 0.6} eOp={inE || inD || inPath ? 1 : 0} rm={0} arcAB={inArcs ? 1 : 0} arcW={14}>
          {inE && <Seg a={A} b={E} color={C.ink} w={10} progress={ae0} />}
          {inE && <Lab p={[O[0] - 110, O[1] - 20]} text="50" size={56} opacity={ae0 > 0.9 ? 1 : 0} />}
          {inE && <Seg a={O} b={E} color={C.amber} w={18} opacity={rad0} />}
          {inE && <Lab p={[O[0] + 130, O[1] - 98]} text="radius" size={48} color={C.amber} opacity={rad0} />}
          {inAB && (
            <>
              <Seg a={A} b={M} color={C.red} w={16} opacity={ease(f, tB, 10)} />
              <Seg a={Cc} b={cM} color={C.red} w={16} opacity={ease(f, tA, 10)} />
              <Lab p={[(A[0] + M[0]) / 2, M[1] + 52]} text="24" size={52} color={C.red} opacity={ease(f, tB + 20, 10)} />
              <Lab p={sideLab(Cc, cM, 56)} text="7" size={52} color={C.red} opacity={ease(f, tA + 10, 10)} />
            </>
          )}
          {inArcs && (
            <>
              <Poly pts={arcPts(G.B, 380)} stroke={C.violet} w={14} opacity={arcBE} close={false} />
              <Seg a={O} b={M} color={C.red} w={6} dash="10 8" opacity={ease(f, at(scene, 3, 0.55), 10)} />
              <Dot p={M} r={9} color={C.red} opacity={ease(f, at(scene, 3, 0.55), 10)} />
            </>
          )}
          {inPath && (
            <>
              <Seg a={A} b={B} color={C.red} w={11} progress={t1} />
              <Seg a={B} b={E} color={C.red} w={11} progress={t2} />
              <Seg a={A} b={E} color={C.ink} w={11} progress={r5} />
              <Lab p={[M[0] + 60, M[1] + 56]} text="48" size={52} color={C.red} opacity={t1 > 0.9 ? 1 : 0} />
              <Lab p={[B[0] + 62, (B[1] + E[1]) / 2 + 16]} text="14" size={52} color={C.red} opacity={t2 > 0.9 ? 1 : 0} />
              <Lab p={[O[0] - 110, O[1] - 20]} text="50" size={56} opacity={r5 > 0.9 ? 1 : 0} />
            </>
          )}
        </Fig>
      </Stage>
      {inE && hd(4, '50', wf(scene, 0, 'choice e'))}
      {inE && <Card y={250} start={wf(scene, 0, 'diameter')}>AE = diameter = 50</Card>}
      {inE && <GuessChip x={PANEL} y={400} text="we want the radius" start={wf(scene, 0, 'radius')} color={C.green} size={52} />}
      {inAB && hd(0, '7', wf(scene, 1, 'seven'))}
      {inAB && hd(1, '24', wf(scene, 1, 'twenty four'), PANEL + 330)}
      {inAB && <Eq y={250} start={tA} tex={tx`14 \div 2 = 7`} size={64} />}
      {inAB && <Eq y={360} start={tB} tex={tx`48 \div 2 = 24`} size={64} />}
      {inHalf && <Card y={500} start={at(scene, 2, 0.05)}>half a side = radius<br />only if that side is a diameter</Card>}
      {inArcs && <Card y={250} start={wf(scene, 3, 'neither side')}>AB misses the center O</Card>}
      {inD && hd(3, '31', wf(scene, 4, 'thirty one'))}
      {inD && <Eq y={250} start={wf(scene, 4, 'add')} tex={tx`(48 + 14) \div 2 = 31`} size={64} />}
      {inD && <GuessChip x={PANEL} y={400} text="adds the legs ✗" start={wf(scene, 4, 'then take')} color={C.red} size={52} />}
      {inPath && hd(3, '31', at(scene, 5, 0))}
      {inPath && <Eq y={250} start={wf(scene, 5, 'sixty two')} tex={tx`48 + 14 = 62`} size={64} color={C.red} />}
      {inPath && <Eq y={370} start={wf(scene, 5, 'shorter')} tex={tx`50 < 62`} size={72} color={C.green} />}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t30 = wf(scene, 1, 'thirty');
  const t16 = wf(scene, 1, 'sixteen');
  const tR = wf(scene, 1, 'radius');
  return (
    <>
      <Stage>
        <Fig g={GV} oOp={1} radOp={ease(f, tR, 10)} radT={0.65} abLab="30" cdLab="16" abDx={0} abLabOp={ease(f, t30, 10)} cdLabOp={ease(f, t16, 10)} diag={[ease(f, 4, 14), ease(f, 12, 14)]} rm={ease(f, wf(scene, 0, 'perpendicular'), 8)} glowAB={bump(f, t30, 40)} glowCD={bump(f, t16, 40)} />
      </Stage>
      <Eq y={130} start={t30} tex="AB = 30" size={84} color={C.primary} />
      <Eq y={260} start={t16} tex="CD = 16" size={84} color={C.violet} />
      <Eq y={400} start={tR} tex={tx`r = \;?`} size={100} color={C.red} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, E } = GV.v;
  const t0 = wf(scene, 0, 'slide');
  const t1 = wf(scene, 0, 'arc a b', 2);
  const e = ease(f, t0, t1 - t0);
  const th = GV.slide * e;
  const tri = ease(f, wf(scene, 1, 'thirty'), 14);
  const ae = ease(f, wf(scene, 1, 'diameter'), 18);
  const joined = ease(f, wf(scene, 0, 'together'), 14);
  const C2 = rot(Cc, th);
  const D2 = rot(D, th);
  const lab = rot(sideLab(Cc, D, -50), th);
  const endC = lineEnd(scene, 4);
  return (
    <>
      <Stage>
        <Fig g={GV} radOp={0} diagOp={0.45} sides={0.3} cdOp={0.5} abLab="30" abDx={0} cdLab={null} eOp={ease(f, t1, 8)} rm={0}>
          {joined > 0 && <Poly pts={arcPts(200, 380)} stroke={C.amber} w={34} opacity={0.35 * joined} close={false} />}
          <Poly pts={[A, B, E]} fill={C.amber} opacity={0.22 * tri} />
          <Poly pts={arcPts(GV.D - th, GV.C - th)} stroke={C.violet} w={14} opacity={0.9} close={false} />
          <Seg a={C2} b={D2} color={C.violet} w={9} />
          <Lab p={lab} text="16" color={C.violet} size={56} />
          <Seg a={A} b={E} color={C.ink} w={10} progress={ae} />
          <RightMark v={B} a={A} b={E} size={30} color={C.red} opacity={tri} />
          <Lab p={[O[0] - 60, O[1] - 66]} text="diameter" size={48} rotate={-20} opacity={ae} />
        </Fig>
      </Stage>
      <Pill x={PANEL} y={118} color={C.violet} style={{ ...fadeUp(f, t0), fontSize: 48 }}>slide arc CD next to arc AB</Pill>
      <EqSplit y={240} size={60} parts={[[tx`30^2`, wf(scene, 2, 'thirty')], [tx`+\,16^2`, wf(scene, 2, 'plus sixteen')], [tx`=\,900`, wf(scene, 2, 'nine hundred')], [tx`+\,256`, wf(scene, 2, 'two hundred fifty six')]]} />
      <EqSplit y={360} size={64} parts={[[tx`=\,1156`, wf(scene, 3, 'one thousand')], [tx`=\,34 \times 34`, wf(scene, 3, 'thirty four')]]} />
      <Eq y={480} start={wf(scene, 4, 'thirty four')} tex={tx`\text{diameter} = 34`} size={72} color={C.amber} />
      <Pill x={PANEL} y={620} color={C.green} style={{ ...fadeUp(f, wf(scene, 4, 'seventeen')), fontSize: 64 }}>radius = 17</Pill>
      <Chime start={endC} />
      <Confetti x={1500} y={620} start={endC} seed={4} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, E } = G.v;
  const l1 = ease(f, wf(scene, 1, 'right triangle'), 14);
  const gl = 0.6 + 0.4 * Math.sin(f / 6);
  return (
    <>
      <Stage>
        <Fig diagOp={0.5} cdLab={null} abLab={null} arcAB={1} arcCD={1 - l1} arcW={16} eOp={l1} sides={0.5} cdOp={0.5}>
          {l1 === 0 && <Poly pts={arcPts(200, G.B)} stroke={C.amber} w={34} opacity={0.3 * gl} close={false} />}
          {l1 === 0 && <Poly pts={arcPts(G.D, G.C)} stroke={C.amber} w={34} opacity={0.3 * gl} close={false} />}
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
      <Eq y={110} start={wf(scene, 0, 'opposite arcs')} tex={tx`\text{arc }AB + \text{arc }CD`} size={64} color={C.amber} />
      <Eq y={220} start={wf(scene, 0, 'half the circle')} tex={tx`=\,\text{half the circle}`} size={64} color={C.amber} />
      <Eq y={380} start={wf(scene, 1, 'opposite sides')} tex={tx`AB^2 + CD^2 = \text{diameter}^2`} size={60} color={C.green} />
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

// YouTube thumbnail (`<slug>-thumb`): circle, ABCD, perpendicular diagonals, 48 on AB, 14 on CD, dashed radius with "?". No E, no diameter, no answer.
export const Thumb: React.FC = () => {
  const { A, B, C: Cc, D, P } = GQ.v;
  const s = 0.78;
  const m = (p: Pt): Pt => [340 + (p[0] - O[0]) * s, 340 + (p[1] - O[1]) * s];
  const mid = m(sideLab(A, B, 62));
  const rEnd = m(ptAt(250));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap', fontSize: 84 }}>What&apos;s the</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap', fontSize: 100 }}>Radius?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <circle cx={340} cy={340} r={R * s} fill="none" stroke={C.muted} strokeWidth={7} />
        <Poly pts={[A, B, Cc, D].map(m)} stroke={C.ink} w={8} fill="rgba(51,51,51,0.07)" />
        <Seg a={m(A)} b={m(Cc)} color={C.muted} w={6} />
        <Seg a={m(B)} b={m(D)} color={C.muted} w={6} />
        <Seg a={m(Cc)} b={m(D)} color={C.violet} w={14} />
        <Seg a={m(A)} b={m(B)} color={C.primary} w={18} />
        <Seg a={[340, 340]} b={rEnd} color={C.ink} w={6} dash="12 9" />
        <RightMark v={m(P)} a={m(Cc)} b={m(D)} size={17} color={C.ink} />
        <Dot p={[340, 340]} r={9} />
        <Lab p={m(ptAt(200, R + 54))} text="A" size={64} />
        <Lab p={m(ptAt(GQ.B, R + 54))} text="B" size={64} />
        <Lab p={m(ptAt(GQ.C - 10, R + 46))} text="C" size={64} />
        <Lab p={m(ptAt(GQ.D + 10, R + 46))} text="D" size={64} />
        <Lab p={m(sideLab(Cc, D, 60))} text="14" size={70} color={C.violet} />
        <Lab p={[mid[0] + 40, mid[1] + 6]} text="48" size={70} color={C.primary} />
        <Lab p={[mix(340, rEnd[0], 0.6) - 44, mix(340, rEnd[1], 0.6) + 4]} text="?" size={90} color={C.red} />
      </svg>
    </ThumbFrame>
  );
};
