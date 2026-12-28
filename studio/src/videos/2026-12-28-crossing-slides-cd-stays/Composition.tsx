import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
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

export const SLUG = '2026-12-28-crossing-slides-cd-stays';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const tx = String.raw;
const INF = 1e9;
const PANEL = 960;
const DEG = Math.PI / 180;
const O: Pt = [500, 455];
const R = 320;
const PUR = C.violet; // AB (given)
const GRN = C.primary; // CD (wanted)
const RED = C.red;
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

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i; `skip` = which word of the phrase, `nth` = which occurrence. Throws if missing. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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
type Geo = { A: number; B: number; C: number; D: number; E: number; v: Record<'A' | 'B' | 'C' | 'D' | 'E' | 'P', Pt> };
const meet = (a: Pt, c: Pt, b: Pt, d: Pt): Pt => {
  const [ux, uy, vx, vy] = [c[0] - a[0], c[1] - a[1], d[0] - b[0], d[1] - b[1]];
  const t = ((b[0] - a[0]) * vy - (b[1] - a[1]) * vx) / (ux * vy - uy * vx);
  return [a[0] + t * ux, a[1] + t * uy];
};
const mkGeo = (A: number, B: number, Cn: number, D: number, E: number): Geo => {
  const v = { A: ptAt(A), B: ptAt(B), C: ptAt(Cn), D: ptAt(D), E: ptAt(E), P: [0, 0] as Pt };
  v.P = meet(v.A, v.C, v.B, v.D);
  return { A, B, C: Cn, D, E, v };
};
const ARC_AB = 2 * Math.asin(3 / 5) / DEG; // 73.74
const ARC_CD = 180 - ARC_AB; // 106.26
const A0 = 220;
const B0 = A0 + ARC_AB; // 293.74
const mainGeo = (D: number) => mkGeo(A0, B0, D - ARC_CD, D, A0 + 180 - 360); // E = A + 180 (40)
const G = mainGeo(175); // C = 68.74, E = 40
// before the pause: off scale on purpose (arcs 85 + 95), so 5 or 6 used as a ruler never gives 8
const askGeo = (D: number) => mkGeo(A0, A0 + 85, D - 95, D, 40);
const GQ = askGeo(175);
const SLIDE = 135; // arc CD slides clockwise until C lands on B
// variant: AB 7, BC 15, CD 24 on a circle of radius 12.5 (diameter 25)
const VAB = 2 * Math.asin(7 / 25) / DEG; // 32.52
const VBC = 2 * Math.asin(15 / 25) / DEG; // 73.74
const VCD = 2 * Math.asin(24 / 25) / DEG; // 147.48
const V0 = 185;
const GV = mkGeo(V0, V0 + VAB, V0 + VAB + VBC, V0 + VAB + VBC + VCD - 360, V0 + VAB + VCD - 360);
const VF = V0 + VBC; // F = C slid by arc AB: 258.74
const GVQ = mkGeo(170, 210, 306, 86, 350); // variant before its pause, off scale (arcs 40, 96, 140, 84)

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

// ---------- panel building blocks ----------
type Part = [string, number];
const OPS = /^(\+|-|\\times)/; // a part that starts with an operator needs `{}` for even spacing around it
/** One maths row: parts (KaTeX) on one baseline, each fading in at its own frame (a total shows only when it is said). */
const Eq: React.FC<{ y: number; parts: Part[]; x?: number; size?: number; color?: string; lastColor?: string }> = ({ y, parts, x = PANEL, size = 60, color = C.ink, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center' }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', marginLeft: i > 0 && OPS.test(t) ? -14 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={i > 0 && OPS.test(t) ? `{}${t}` : t} size={size} color={col} />
          </span>
        );
      })}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 52, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap', background: soft ? C.card : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '8px 34px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Chip: React.FC<{ x: number; y: number; tex: string; start: number; letter: string; state?: 'neutral' | 'green' | 'red'; size?: number; mark?: boolean; hl?: number }> = ({ x, y, tex, start, letter, state = 'neutral', size = 56, mark, hl = 0 }) => {
  const f = useCurrentFrame();
  const col = state === 'green' ? C.green : state === 'red' ? C.red : C.ink;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10) }}>
      <div style={{ background: state === 'green' ? 'rgba(33,196,93,0.16)' : state === 'red' ? 'rgba(239,67,67,0.1)' : C.card, border: `4px solid ${state === 'neutral' ? 'transparent' : col}`, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, color: col, boxShadow: `0 4px 14px rgba(30,40,80,0.07), 0 0 0 ${6 * hl}px ${PUR}`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
        <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{letter}</span>
        <Tex tex={tex} size={size} color={col} />
        {mark && <span style={{ color: C.red, fontSize: 64, marginLeft: 16 }}>✗</span>}
      </div>
    </div>
  );
};

const CH = ['4', '6', '7', '8', '10'];
const CHX = [0, 180, 360, 540, 720]; // x offsets from PANEL
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; state?: (i: number) => 'neutral' | 'green' | 'red'; size?: number; hl?: (i: number) => number }> = ({ y, start, state, size, hl }) => (
  <>
    {CH.map((c, i) => (
      <Chip key={i} x={PANEL + CHX[i]} y={y} letter={'ABCDE'[i]} tex={c} start={start(i)} state={state?.(i)} size={size} hl={hl?.(i)} />
    ))}
  </>
);

const NotToScale: React.FC<{ x?: number; y: number; start?: number }> = ({ x = PANEL, y, start = -99 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 700, color: C.muted, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>not to scale</div>;
};

const GuessChip: React.FC<{ x: number; y: number; text: string; start: number; color?: string; size?: number }> = ({ x, y, text, start, color = C.violet, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10) }}>
      <div style={{ background: C.card, border: `5px solid ${color}`, borderRadius: 999, padding: '10px 40px', fontSize: Math.max(48, size), fontWeight: 900, color, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{text}</div>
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
  radAng?: number;
  radT?: number;
  abOff?: number; // AB label offset from the chord
  cdOff?: number; // CD label offset from the chord (negative: toward O)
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
  bcLab?: string | null;
  bcLabOp?: number;
  daLab?: string | null;
  daLabOp?: number;
  daColor?: string;
  glowAB?: number;
  glowCD?: number;
  glowDA?: number;
  arcAB?: number;
  arcCD?: number;
  arcW?: number;
  dim?: number;
  children?: React.ReactNode;
};
const Fig: React.FC<FigProps> = ({
  g = G, circ = 1, oOp = 1, radOp = 0, radText = '5', radAng = 340, radT = 0.8, abOff = -44, cdOff = -50, sides = 1, abOp = 1, cdOp = 1, dots = [1, 1, 1, 1], letters = 1, eOp = 0, eDy = 0, diag = [1, 1], diagOp = 1,
  rm = 1, rmColor = C.ink, pLab = 0, cdLab = '?', cdLabOp = 1, abLab = '6', abLabOp = 1, bcLab = null, bcLabOp = 1, daLab = null, daLabOp = 1, daColor = C.ink, glowAB = 0, glowCD = 0, glowDA = 0, arcAB = 0, arcCD = 0, arcW = 15, dim = 0, children,
}) => {
  const { A, B, C: Cc, D, P, E } = g.v;
  const vs = [A, B, Cc, D];
  const names = ['A', 'B', 'C', 'D'];
  const angs = [g.A, g.B, g.C, g.D];
  const radEnd = ptAt(radAng);
  const radMid = lerp(O, radEnd, radT);
  return (
    <>
      <g opacity={1 - 0.55 * dim}>
        {circ > 0 && <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={C.muted} strokeWidth={6} opacity={circ} strokeDasharray={1} pathLength={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${O[0]} ${O[1]})`} />}
        {radOp > 0 && (
          <>
            <Seg a={O} b={radEnd} color={C.ink} w={5} dash="12 9" opacity={radOp} />
            <Lab p={[radMid[0], radMid[1] - 44]} text={radText} size={52} opacity={radOp} />
          </>
        )}
        <Seg a={Cc} b={D} color={GRN} w={7 + glowCD * 8} opacity={cdOp} />
        <Seg a={A} b={B} color={PUR} w={7 + glowAB * 8} opacity={abOp} />
        <Seg a={B} b={Cc} color={C.ink} w={7} opacity={sides} />
        <Seg a={D} b={A} color={daColor} w={7 + glowDA * 8} opacity={sides} />
        {diag[0] > 0 && <Seg a={A} b={Cc} color={C.muted} w={6} progress={diag[0]} opacity={diagOp} />}
        {diag[1] > 0 && <Seg a={B} b={D} color={C.muted} w={6} progress={diag[1]} opacity={diagOp} />}
      </g>
      {glowAB > 0 && <Seg a={A} b={B} color={PUR} w={30} opacity={0.25 * glowAB} />}
      {glowCD > 0 && <Seg a={Cc} b={D} color={GRN} w={30} opacity={0.25 * glowCD} />}
      {glowDA > 0 && <Seg a={D} b={A} color={RED} w={30} opacity={0.25 * glowDA} />}
      {arcAB > 0 && <Poly pts={arcPts(g.A, g.B)} stroke={PUR} w={arcW} opacity={arcAB} close={false} />}
      {arcCD > 0 && <Poly pts={arcPts(g.D, g.C)} stroke={GRN} w={arcW} opacity={arcCD} close={false} />}
      <RightMark v={P} a={Cc} b={D} color={rmColor} opacity={rm * diag[0] * diag[1]} />
      {oOp > 0 && <Dot p={O} r={10 + 6 * (oOp > 1 ? oOp - 1 : 0)} opacity={Math.min(1, oOp)} />}
      {oOp > 0 && <Lab p={[O[0] + 36, O[1] + 34]} text="O" size={52} opacity={Math.min(1, oOp)} />}
      {vs.map((p, i) => (
        <g key={i}>
          <Dot p={p} r={11} opacity={dots[i]} />
          <Lab p={ptAt(angs[i], R + 52)} text={names[i]} opacity={letters * dots[i]} />
        </g>
      ))}
      {eOp > 0 && (
        <>
          <Dot p={E} r={11} opacity={eOp} />
          <Lab p={[ptAt(g.E, R + 52)[0], ptAt(g.E, R + 52)[1] + eDy]} text="E" opacity={eOp} />
        </>
      )}
      {pLab > 0 && (
        <>
          <Dot p={P} r={8} opacity={pLab} />
          <Lab p={[P[0] + 12, P[1] + 60]} text="P" size={50} opacity={pLab} />
        </>
      )}
      {cdLab && <Lab p={sideLab(Cc, D, cdOff)} text={cdLab} color={GRN} size={cdLab === '?' ? 66 : 56} opacity={cdLabOp} />}
      {abLab && <Lab p={sideLab(A, B, abOff)} text={abLab} color={PUR} size={56} opacity={abLabOp} />}
      {bcLab && <Lab p={sideLab(B, Cc, 54)} text={bcLab} size={56} opacity={bcLabOp} />}
      {daLab && <Lab p={sideLab(D, A, 54)} text={daLab} color={RED} size={daLab === '?' ? 66 : 56} opacity={daLabOp} />}
      {children}
    </>
  );
};

// ---------- scenes ----------
const QCard: React.FC<{ start: number; on?: number[] }> = ({ start, on = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PANEL, top: 110, width: 908, background: C.card, borderRadius: 32, padding: '22px 28px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Quadrilateral <Tex tex="ABCD" size={48} /> has all <Mark on={on[0]}>four corners on a circle</Mark> of radius <Tex tex="5" size={48} />. Its diagonals <Mark on={on[1]}><Tex tex="AC" size={48} /> and <Tex tex="BD" size={48} /> cross at a right angle</Mark>. <Mark on={on[2]}><Tex tex="AB = 6" size={48} /></Mark>. What is <Mark on={on[3]}><Tex tex="CD" size={48} /></Mark>?
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = Math.min(1, f / (scene.lines[1].from - 8));
  const g = askGeo(175 - 50 * Math.sin(Math.PI * u)); // C and D slide together; A, B stay; the crossing stays 90
  const t1 = wf(scene, 1, 'side c d');
  const cardF = wf(scene, 1, 'how long') - 8; // question and choices up before frame 240
  const glow = ease(f, t1, 12) * (0.7 + 0.3 * Math.sin(f / 5));
  return (
    <>
      <Stage>
        <Fig g={g} glowCD={glow} oOp={1}>
          <Dot p={g.v.P} r={0} />
        </Fig>
      </Stage>
      {f < cardF && <Tag x={PANEL} y={190} start={wf(scene, 0, 'right angle')} color={RED} soft>crossing stays 90°</Tag>}
      <QCard start={cardF} />
      <ChoiceRow y={540} start={() => cardF} />
      <NotToScale y={690} start={cardF} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rad = wf(scene, 0, 'radius five', 0);
  const d = [ease(f, wf(scene, 0, 'a b c d', 0), 10), ease(f, wf(scene, 0, 'a b c d', 1), 10), ease(f, wf(scene, 0, 'a b c d', 2), 10), ease(f, wf(scene, 0, 'a b c d', 3), 10)];
  const ac = ease(f, wf(scene, 1, 'a c'), 14);
  const bd = ease(f, wf(scene, 1, 'b d'), 14);
  const rm = ease(f, wf(scene, 1, 'right angle'), 8);
  const sixF = wf(scene, 2, 'six');
  const cdF = wf(scene, 2, 'side c d');
  const hAB = bump(f, wf(scene, 2, 'a b'), 40);
  const hCD = bump(f, cdF, 40);
  const sides = ease(f, wf(scene, 0, 'has all four'), 12);
  const circB = bump(f, wf(scene, 0, 'circle'), 36);
  return (
    <>
      <Stage>
        <Fig g={GQ} circ={ease(f, 0, 14)} oOp={ease(f, rad, 8)} radOp={ease(f, rad, 10)} dots={d} sides={sides} abOp={sides} cdOp={sides} diag={[ac, bd]} rm={rm} cdLab="?" cdLabOp={ease(f, cdF, 8)} abLab="6" abLabOp={ease(f, sixF, 8)} glowAB={hAB} glowCD={hCD}>
          <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={PUR} strokeWidth={10} opacity={circB * 0.7} />
        </Fig>
      </Stage>
      <QCard start={-99} on={[wf(scene, 0, 'all four'), wf(scene, 1, 'a c'), sixF, cdF]} />
      <ChoiceRow y={540} start={() => -99} hl={(i) => bump(f, [wf(scene, 3, 'four'), wf(scene, 3, 'six'), wf(scene, 3, 'seven'), wf(scene, 4, 'eight'), wf(scene, 4, 'ten')][i] - 6, 40)} />
      <NotToScale y={690} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = [wf(scene, 0, 'radius'), wf(scene, 0, 'one side'), wf(scene, 0, 'right angle')];
  const l1 = ease(f, wf(scene, 1, 'across'), 12);
  const circB = bump(f, a[0], 40);
  const hAB = Math.max(bump(f, a[1], 40), l1 * (0.7 + 0.3 * Math.sin(f / 5)));
  const hCD = l1;
  return (
    <>
      <Stage>
        <Fig g={GQ} radOp={1} glowCD={hCD} glowAB={hAB} rmColor={bump(f, a[2], 40) > 0.3 ? RED : C.ink}>
          <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={PUR} strokeWidth={10} opacity={circB * 0.7} />
        </Fig>
      </Stage>
      <GuessChip x={PANEL} y={110} text="radius 5" start={a[0]} color={C.blue} />
      <GuessChip x={PANEL} y={235} text="AB = 6" start={a[1]} color={PUR} />
      <GuessChip x={PANEL} y={360} text="90° crossing" start={a[2]} color={RED} />
      <div style={{ position: 'absolute', left: PANEL, top: 490, display: 'flex', alignItems: 'center', gap: 30, opacity: l1, transform: `translateY(${(1 - l1) * 20}px)` }}>
        <Tex tex="AB" size={80} color={PUR} />
        <span style={{ fontSize: 100, fontWeight: 900, color: RED }}>?</span>
        <Tex tex="CD" size={80} color={GRN} />
      </div>
      <ChoiceRow y={650} start={() => -99} />
      <NotToScale y={770} />
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const g = variant ? GVQ : GQ;
  return (
    <>
      <Stage>
        {variant ? (
          <Fig g={g} oOp={1} radOp={1} radText="?" radAng={330} abOff={54} cdOff={56} abLab="7" bcLab="15" cdLab="24" daLab="?" />
        ) : (
          <Fig g={g} oOp={1} radOp={1} abLab="6" cdLab="?" />
        )}
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: variant ? 105 : 100, width: 920, textAlign: 'center', ...fadeUp(f, 6) }}>
        {variant ? (
          <>
            <Tex tex={tx`AC \perp BD`} size={56} /> <br />
            <Tex tex={tx`AB = 7,\; BC = 15`} size={56} /> <br />
            <Tex tex={tx`CD = 24,\; DA = \;?`} size={56} />
          </>
        ) : (
          <>
            <Tex tex={tx`r = 5,\; AC \perp BD`} size={60} />
            <br />
            <Tex tex={tx`AB = 6,\; CD = \;?`} size={60} />
          </>
        )}
      </div>
      <NotToScale x={945} y={variant ? 480 : 640} />
      {!variant && <ChoiceRow y={330} start={() => 12} size={56} />}
      {variant ? <Countdown scene={scene} seconds={5} x={1440} y={620} tick={TICK} /> : (
        <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.74)', transformOrigin: '1440px 655px' }}>
          <Countdown scene={scene} seconds={5} x={1440} y={655} tick={TICK} />
        </div>
      )}
    </>
  );
};

const SolAngles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, P } = G.v;
  const tri = ease(f, wf(scene, 0, 'triangle'), 14);
  const l1 = ease(f, wf(scene, 1, 'ninety'), 12);
  const t2a = wf(scene, 2, 'arc c d');
  const t2d = wf(scene, 2, 'arc a b');
  const l2a = ease(f, t2a, 20);
  const l2d = ease(f, t2d, 20);
  const l5 = ease(f, wf(scene, 5, 'one hundred eighty'), 14);
  const xLab = bis(A, Cc, D, 66);
  const yLab = bis(D, A, B, 82);
  return (
    <>
      <Stage>
        <Fig pLab={ease(f, wf(scene, 0, 'point p', 1), 8)} dim={tri * 0.8} arcAB={l2d * (1 - 0.4 * (1 - l5))} arcCD={l2a * (1 - 0.4 * (1 - l5))} arcW={10 + 8 * l5} cdLab={null} abLab={null}>
          <Poly pts={[A, P, D]} fill={C.amber} opacity={0.3 * tri} />
          <Poly pts={[A, P, D]} stroke={C.amber} w={8} opacity={tri} />
          {l2a > 0 && <Poly pts={[A, ...arcPts(G.D, mix(G.D, G.C, l2a), R, 30)]} fill={GRN} opacity={0.16} />}
          {l2d > 0 && <Poly pts={[D, ...arcPts(G.A, mix(G.A, G.B, l2d), R, 40)]} fill={PUR} opacity={0.14} />}
          <RightMark v={P} a={A} b={D} size={30} color={C.amber} opacity={l1} />
          <AngleArc v={A} a={Cc} b={D} r={100} color={GRN} opacity={ease(f, wf(scene, 2, 'angle at a'), 10)} />
          <AngleArc v={D} a={A} b={B} r={114} color={PUR} opacity={ease(f, wf(scene, 2, 'angle at d'), 10)} />
          <Lab p={xLab} text="x" color={GRN} opacity={ease(f, wf(scene, 2, 'angle at a'), 10)} />
          <Lab p={yLab} text="y" color={PUR} opacity={ease(f, wf(scene, 2, 'angle at d'), 10)} />
          <Lab p={[P[0] + 92, P[1] + 4]} text="90°" size={48} color={C.amber} opacity={ease(f, wf(scene, 1, 'ninety'), 10)} />
        </Fig>
      </Stage>
      <Eq y={60} parts={[[tx`x + y`, wf(scene, 1, 'other two')], [tx`= 90^\circ`, wf(scene, 1, 'ninety', 0, 0, 1)]]} size={64} color={C.amber} />
      <div style={{ position: 'absolute', left: PANEL, top: 150, background: C.card, borderRadius: 24, padding: '14px 34px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, wf(scene, 3, 'half')) }}>angle on the circle = ½ × its arc</div>
      <Eq y={255} parts={[[tx`x = \text{half of arc }CD`, wf(scene, 3, 'arc')]]} size={60} color={GRN} />
      <Eq y={345} parts={[[tx`y = \text{half of arc }AB`, wf(scene, 3, 'opens')]]} size={60} color={PUR} />
      <Eq y={440} parts={[[tx`\text{half of arc }AB`, wf(scene, 4, 'arc a b')]]} size={56} />
      <Eq y={520} parts={[[tx`+\ \text{half of arc }CD`, wf(scene, 4, 'plus')], [tx`= 90^\circ`, wf(scene, 4, 'ninety')]]} size={56} />
      <Eq y={615} parts={[[tx`\text{arc }AB + \text{arc }CD`, wf(scene, 5, 'two arcs')], [tx`= 180^\circ`, wf(scene, 5, 'one hundred eighty')]]} size={60} color={C.green} />
      <Tag x={PANEL} y={720} start={wf(scene, 5, 'half the circle')} color={C.amber} size={48}>half the circle</Tag>
    </>
  );
};

/** Parts of the 5-2-10 row, shared by the slide scene. */
const SolSlide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, E } = G.v;
  const t0 = wf(scene, 1, 'around');
  const t1 = wf(scene, 3, 'lands on b', 2);
  const e = ease(f, t0, t1 - t0);
  const th = SLIDE * e;
  const cp = ease(f, wf(scene, 1, 'arc c d'), 12);
  const C2 = rot(Cc, th);
  const D2 = rot(D, th);
  const lab = rot(sideLab(Cc, D, 60), th);
  const pulse0 = bump(f, scene.lines[0].from + 10, 40);
  const joined = ease(f, wf(scene, 4, 'together'), 14);
  const aeT = wf(scene, 5, 'diameter');
  const ae = ease(f, aeT, 20);
  const eOp = ease(f, wf(scene, 3, 'end e', 1), 8);
  const radOp = 1 - ease(f, wf(scene, 1, 'arc c d'), 10);
  const copyArc: Pt[] = arcPts(G.D - th, G.C - th);
  const tenF = wf(scene, 5, 'ten');
  return (
    <>
      <Stage>
        <Fig pLab={0} diagOp={0.5} sides={0.4} cdOp={0.5} abOp={0.5} radOp={radOp} arcAB={1} arcCD={0.35} arcW={14 + 8 * pulse0} cdLab={null} abLab={null} eOp={eOp}>
          {joined > 0 && <Poly pts={arcPts(A0, A0 + 180)} stroke={C.amber} w={34} opacity={0.4 * joined} close={false} />}
          <Seg a={O} b={Cc} color={GRN} w={4} dash="8 8" opacity={0.4 * cp * (1 - e)} />
          <Seg a={O} b={D} color={GRN} w={4} dash="8 8" opacity={0.4 * cp * (1 - e)} />
          {cp > 0 && (
            <>
              <Poly pts={copyArc} stroke={GRN} w={16} opacity={cp} close={false} />
              <Seg a={C2} b={D2} color={GRN} w={8} opacity={cp} />
              <Seg a={O} b={C2} color={GRN} w={4} dash="8 8" opacity={0.5 * cp} />
              <Seg a={O} b={D2} color={GRN} w={4} dash="8 8" opacity={0.5 * cp} />
              <Dot p={C2} r={10} color={GRN} opacity={cp} />
              <Dot p={D2} r={10} color={GRN} opacity={cp} />
              <Lab p={lab} text="?" color={GRN} size={66} opacity={ease(f, wf(scene, 2, 'chord'), 10)} />
            </>
          )}
          {ae > 0 && <Seg a={A} b={E} color={C.ink} w={10} progress={ae} />}
          <Lab p={[O[0] - 34, O[1] - 78]} text="10" size={56} opacity={ease(f, tenF, 8)} />
          <Dot p={B} r={0} />
        </Fig>
      </Stage>
      <Tag x={PANEL} y={140} start={wf(scene, 2, 'length')} color={GRN} soft size={52}>length never changes</Tag>
      <Eq y={300} parts={[[tx`\text{arc }AB + \text{arc }CD`, wf(scene, 4, 'two arcs')], [tx`= 180^\circ`, wf(scene, 4, 'half')]]} size={60} color={C.amber} />
      <Eq y={430} parts={[[tx`AE =`, aeT], [tx`2`, wf(scene, 5, 'two')], [tx`\times 5`, wf(scene, 5, 'five')], [tx`= 10`, tenF]]} size={72} color={C.green} />
      <Tag x={PANEL} y={580} start={aeT} color={C.ink} size={52}>AE is a diameter</Tag>
    </>
  );
};

const SolFinish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, E } = G.v;
  const tri = ease(f, wf(scene, 0, 'triangle'), 14);
  const pulse = bump(f, wf(scene, 0, 'third corner'), 40);
  const l1 = ease(f, wf(scene, 1, 'ninety'), 10);
  const cdF = wf(scene, 1, 'c d');
  const eightF = wf(scene, 4, 'is eight', 1, 0, 1);
  const green = f >= eightF;
  const mid = lerp(B, E, 0.5);
  return (
    <>
      <Stage>
        <Fig diagOp={0} rm={0} oOp={1} radOp={0} sides={0} cdOp={0} cdLab={null} abLab="6" eOp={1}>
          <Poly pts={[A, B, E]} fill={C.amber} opacity={0.22 * tri} />
          <Seg a={B} b={E} color={GRN} w={9 + (green ? 4 : 0)} opacity={tri} />
          <Seg a={A} b={E} color={C.ink} w={10} />
          <Dot p={B} r={11 + 12 * pulse} color={C.amber} opacity={pulse > 0 ? 0.8 : 0} />
          <RightMark v={B} a={A} b={E} size={30} color={RED} opacity={l1} />
          <Lab p={[mid[0] + 64, mid[1] + 6]} text="CD" color={GRN} size={56} opacity={ease(f, cdF, 8)} />
          <Lab p={[O[0] - 34, O[1] - 78]} text="10" size={56} />
        </Fig>
      </Stage>
      <Eq y={110} parts={[[tx`6^2`, wf(scene, 2, 'six')], [tx`+ CD^2`, wf(scene, 2, 'c d')], [tx`= 10^2`, wf(scene, 2, 'ten')]]} size={72} />
      <Eq y={240} parts={[[tx`CD^2 =`, wf(scene, 3, 'c d')], [tx`100`, wf(scene, 3, 'one hundred')], [tx`- 36`, wf(scene, 3, 'thirty')], [tx`= 64`, wf(scene, 3, 'sixty')]]} size={72} />
      <Eq y={370} parts={[[tx`CD = \sqrt{64}`, wf(scene, 4, 'square')], [tx`= 8`, wf(scene, 4, 'eight')]]} size={80} color={C.green} />
      <ChoiceRow y={550} start={() => 0} state={(i) => (i === 3 && green ? 'green' : 'neutral')} />
      <Chime start={lineEnd(scene, 4)} />
      <Confetti x={1400} y={500} start={lineEnd(scene, 4)} seed={9} />
    </>
  );
};

const SolDiameter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, E } = G.v;
  const aeT = wf(scene, 0, 'diameter from a');
  const ae = ease(f, aeT, 20);
  const ceT = wf(scene, 2, 'angle a c e');
  const beT = wf(scene, 2, 'angle a b e');
  const ce = ease(f, ceT, 14);
  const be = ease(f, beT, 14);
  return (
    <>
      <Stage>
        <Fig eOp={ease(f, wf(scene, 0, 'end e', 1), 8)} diagOp={0.55} cdLab={null} abLab={null} rm={0}>
          <Seg a={A} b={E} color={C.ink} w={10} progress={ae} />
          <Seg a={Cc} b={E} color={C.ink} w={8} progress={ce} />
          <Seg a={B} b={E} color={C.ink} w={8} progress={be} />
          <RightMark v={Cc} a={A} b={E} size={30} color={RED} opacity={ce} />
          <RightMark v={B} a={A} b={E} size={30} color={RED} opacity={be} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 120, width: 908, background: C.card, borderRadius: 24, padding: '14px 28px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, scene.lines[1].from + 10) }}>
        diameter + third corner on the circle → 90°
      </div>
      <Eq y={350} parts={[[tx`\angle ACE`, wf(scene, 2, 'angle a c e')], [tx`= 90^\circ`, wf(scene, 2, 'right angle')]]} size={64} color={RED} />
      <Eq y={480} parts={[[tx`\angle ABE`, wf(scene, 2, 'angle a b e')], [tx`= 90^\circ`, wf(scene, 2, 'angle a b e', 2)]]} size={64} color={RED} />
    </>
  );
};

/** Two matching chevrons pointing along direction d, centred at m. */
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
  const l0 = ease(f, wf(scene, 0, 'diagonal a c'), 12);
  const l1T = wf(scene, 1, 'c e and b d');
  const l1 = ease(f, l1T, 14);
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
          <RightMark v={Cc} a={A} b={E} size={30} color={RED} opacity={l0} />
          <RightMark v={P} a={Cc} b={D} size={30} color={RED} opacity={l0} />
          <Dot p={P} r={8} opacity={l0} />
          <Chev m={lerp(Cc, E, 0.5)} d={[E[0] - Cc[0], E[1] - Cc[1]]} color={PAR} opacity={l1} />
          <Chev m={lerp(B, D, 0.5)} d={[E[0] - Cc[0], E[1] - Cc[1]]} color={PAR} opacity={l1} />
        </Fig>
      </Stage>
      <Eq y={150} parts={[[tx`AC \perp CE`, wf(scene, 0, 'perpendicular')]]} size={64} color={RED} />
      <Eq y={270} parts={[[tx`AC \perp BD`, wf(scene, 0, 'b d')]]} size={64} color={RED} />
      <Eq y={420} parts={[[tx`CE \parallel BD`, wf(scene, 1, 'are parallel', 1, 0, 1)]]} size={80} color={PAR} />
    </>
  );
};

const FOLD1: Pt = ptAt(54.37);
const FOLD2: Pt = ptAt(234.37);
const SolFold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, E } = G.v;
  const fu: Pt = [FOLD2[0] - FOLD1[0], FOLD2[1] - FOLD1[1]];
  const fl = Math.hypot(fu[0], fu[1]);
  const un: Pt = [fu[0] / fl, fu[1] / fl];
  const nrm: Pt = [-un[1], un[0]];
  const ext = (s: number): Pt => [FOLD1[0] - un[0] * 30 + un[0] * (fl + 60) * s, FOLD1[1] - un[1] * 30 + un[1] * (fl + 60) * s];
  const l0 = ease(f, wf(scene, 0, 'fold'), 18);
  const l1 = ease(f, wf(scene, 1, 'folds onto itself'), 12);
  const t0 = wf(scene, 2, 'c d lands');
  const fe = ease(f, t0, 50);
  const refl = (p: Pt): Pt => {
    const d = (p[0] - O[0]) * nrm[0] + (p[1] - O[1]) * nrm[1];
    return [p[0] - 2 * d * fe * nrm[0], p[1] - 2 * d * fe * nrm[1]];
  };
  const tri = ease(f, scene.lines[3].from + 4, 14);
  const mCE = lerp(Cc, E, 0.5);
  const mBD = lerp(B, D, 0.5);
  const tick = (a: Pt, b: Pt, t: number) => {
    const p = lerp(a, b, t);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, ny] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    return <Seg key={`${a}${t}`} a={[p[0] - nx * 14, p[1] - ny * 14]} b={[p[0] + nx * 14, p[1] + ny * 14]} color={RED} w={6} opacity={l1} />;
  };
  const arrow = (a: Pt, b: Pt) => {
    const p = lerp(a, b, 0.5);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const [qx, qy] = [-uy, ux];
    const h: Pt = [p[0] + qx * 44, p[1] + qy * 44];
    return (
      <g opacity={l1 * (1 - fe)}>
        <Seg a={[h[0] - ux * 60, h[1] - uy * 60]} b={[h[0] + ux * 60, h[1] + uy * 60]} color={C.ink} w={5} />
        <Poly pts={[[h[0] + ux * 60 - ux * 18 + qx * 12, h[1] + uy * 60 - uy * 18 + qy * 12], [h[0] + ux * 60, h[1] + uy * 60], [h[0] + ux * 60 - ux * 18 - qx * 12, h[1] + uy * 60 - uy * 18 - qy * 12]]} stroke={C.ink} w={5} close={false} />
      </g>
    );
  };
  const labP = refl(sideLab(Cc, D, 64));
  const eqT = wf(scene, 2, 'same length');
  return (
    <>
      <Stage>
        <Fig eOp={1} diagOp={0.5} cdLab={null} abLab={tri > 0 ? '6' : null} abLabOp={tri} rm={0} dim={0.25}>
          <Seg a={A} b={E} color={C.ink} w={7} opacity={0.5} />
          <Seg a={Cc} b={E} color={C.ink} w={8} />
          <Seg a={B} b={E} color={C.ink} w={8} />
          <Seg a={ext(0)} b={ext(1)} color={RED} w={7} dash="18 12" progress={l0} />
          <RightMark v={mCE} a={Cc} b={ext(0.2)} size={24} color={RED} opacity={l1} />
          <RightMark v={mBD} a={D} b={ext(0.2)} size={24} color={RED} opacity={l1} />
          {tick(Cc, E, 0.25)}
          {tick(Cc, E, 0.75)}
          {tick(D, B, 0.25)}
          {tick(D, B, 0.75)}
          {arrow(Cc, E)}
          {arrow(D, B)}
          {fe > 0 && (
            <>
              <Seg a={refl(Cc)} b={refl(D)} color={GRN} w={10} />
              <Dot p={refl(Cc)} r={10} color={GRN} />
              <Dot p={refl(D)} r={10} color={GRN} />
              <Lab p={labP} text="CD" color={GRN} size={56} />
            </>
          )}
          <Poly pts={[A, B, E]} fill={C.amber} opacity={0.2 * tri} />
          <Lab p={[O[0] - 34, O[1] - 78]} text="10" size={56} opacity={ease(f, wf(scene, 3, 'ten'), 8)} />
        </Fig>
      </Stage>
      <Eq y={90} parts={[[tx`CD = EB`, eqT]]} size={72} color={GRN} />
      <Eq y={220} parts={[[tx`AB = 6,`, wf(scene, 3, 'six')], [tx`AE = 10`, wf(scene, 3, 'ten')]]} size={64} />
      <Eq y={350} parts={[[tx`EB^2 =`, wf(scene, 4, 'e b squared')], [tx`100`, wf(scene, 4, 'one hundred')], [tx`- 36`, wf(scene, 4, 'thirty')], [tx`= 64`, wf(scene, 4, 'sixty')]]} size={64} />
      <Eq y={480} parts={[[tx`EB = 8`, wf(scene, 4, 'e b is eight', 3)]]} size={72} color={C.green} />
      <Eq y={610} parts={[[tx`CD = 8`, wf(scene, 4, 'c d is eight', 3)]]} size={72} color={C.green} />
      <Tag x={PANEL} y={740} start={wf(scene, 5, 'slide')} color={GRN} soft size={48}>↻ slide the arc</Tag>
      <Tag x={PANEL + 440} y={740} start={wf(scene, 5, 'fold')} color={PUR} soft size={48}>⇋ fold the circle</Tag>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, E, C: Cc, D } = G.v;
  const M = lerp(Cc, D, 0.5); // midpoint of CD (trap A)
  const ae = ease(f, wf(scene, 0, 'diameter'), 18);
  const arcBE = ease(f, wf(scene, 1, 'half a circle'), 20);
  const card = (i: number) => f >= at(scene, i, 0) && (i === 5 ? true : f < at(scene, i + 1, 0));
  const inE = f < at(scene, 2, 0);
  const inB = card(2);
  const inC = card(4);
  const inB3 = card(3);
  const inA = f >= at(scene, 5, 0);
  const small = inB || inB3 || inC;
  const hd = (i: number, label: string, s: number) => <Chip x={PANEL} y={90} letter={'ABCDE'[i]} tex={label} start={s} state="red" size={64} mark />;
  // small circle (the square story) at the right of the panel
  const SO: Pt = [1420, 640];
  const SR = 150;
  const sq: Pt[] = [45, 135, 225, 315].map((a) => [SO[0] + SR * Math.cos(a * DEG), SO[1] - SR * Math.sin(a * DEG)] as Pt);
  const smallT = wf(scene, 2, 'square');
  const sm = ease(f, smallT, 18);
  return (
    <>
      <Stage>
        <Fig abLab="6" cdLab={null} diagOp={0.35} sides={0.35} cdOp={inA ? 0.5 : inE ? 1 : 0.6} eOp={inE ? 1 : 0} rm={0} arcAB={inE || inC ? 1 : 0} arcCD={inC ? 1 : 0} arcW={14}>
          {inE && <Seg a={A} b={E} color={C.ink} w={10} progress={ae} />}
          {inE && <Poly pts={arcPts(B0, A0 + 180)} stroke={GRN} w={14} opacity={arcBE} close={false} />}
          {inE && <Lab p={[O[0] - 34, O[1] - 78]} text="10" size={56} opacity={ease(f, wf(scene, 0, 'ten'), 8)} />}
          {inA && (
            <>
              <Poly pts={[D, M, O]} fill={C.amber} opacity={0.25} />
              <Poly pts={[D, M, O]} stroke={C.amber} w={7} />
              <RightMark v={M} a={D} b={O} size={26} color={RED} />
              <Lab p={[(O[0] + M[0]) / 2 + 44, (O[1] + M[1]) / 2 - 18]} text="3" size={52} color={C.amber} opacity={ease(f, wf(scene, 5, 'three'), 8)} />
              <Lab p={[(D[0] + M[0]) / 2 - 8, (D[1] + M[1]) / 2 - 44]} text="4" size={52} color={C.amber} opacity={ease(f, wf(scene, 5, 'four', 0, 0, 1), 8)} />
              <Lab p={[(D[0] + O[0]) / 2 - 30, (D[1] + O[1]) / 2 + 36]} text="5" size={52} color={C.amber} opacity={ease(f, wf(scene, 5, 'five'), 8)} />
            </>
          )}
        </Fig>
      </Stage>
      {inE && hd(4, '10', at(scene, 0, 0.05))}
      {inE && <Eq y={250} parts={[[tx`\text{arc }AB + \text{arc }CD = 180^\circ`, wf(scene, 1, 'half a circle')]]} size={56} />}
      {inE && <Eq y={370} parts={[[tx`CD < AE`, wf(scene, 1, 'shorter')]]} size={72} color={C.green} />}
      {(inB || inB3) && hd(1, '6', at(scene, 2, 0.05))}
      {inC && hd(2, '7', at(scene, 4, 0.05))}
      {small && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <circle cx={SO[0]} cy={SO[1]} r={SR} fill="none" stroke={C.muted} strokeWidth={6} opacity={sm} />
          <Poly pts={sq} stroke={C.ink} w={8} fill="rgba(51,51,51,0.06)" opacity={sm} />
          {[45, 135, 225, 315].map((a) => <Dot key={a} p={[SO[0] + SR * Math.cos(a * DEG), SO[1] - SR * Math.sin(a * DEG)]} r={9} opacity={sm} />)}
          <Seg a={sq[0]} b={sq[1]} color={PUR} w={12} opacity={sm} />
          <Seg a={sq[2]} b={sq[3]} color={GRN} w={12} opacity={sm} />
        </svg>
      )}
      {inB && <Eq y={230} parts={[[tx`CD = AB`, wf(scene, 2, 'equal to')]]} size={72} color={RED} />}
      {inB3 && <Eq y={230} parts={[[tx`\sqrt{5^2 + 5^2}`, wf(scene, 3, 'quarter')], [tx`= \sqrt{50}`, wf(scene, 3, 'about')], [tx`\approx 7.07`, wf(scene, 3, 'seven')]]} size={60} />}
      {inB3 && <Tag x={PANEL} y={360} start={wf(scene, 3, 'not six')} color={RED} soft size={56}>not 6</Tag>}
      {inC && <Tag x={PANEL} y={230} start={wf(scene, 4, 'quarter circle')} color={C.amber} soft size={52}>each side ≈ 7.07</Tag>}
      {inC && <Tag x={PANEL} y={350} start={wf(scene, 4, "arcs aren't equal")} color={RED} soft size={52}>arcs not equal</Tag>}
      {inA && <Chip x={PANEL} y={90} letter="A" tex="4" start={at(scene, 5, 0.05)} state="red" size={64} mark />}
      {inA && <Eq y={250} parts={[[tx`3^2`, wf(scene, 5, 'three')], [tx`+ 4^2`, wf(scene, 5, 'four', 0, 0, 1)], [tx`= 5^2`, wf(scene, 5, 'five')]]} size={72} />}
      {inA && <Eq y={390} parts={[[tx`CD = 2 \times 4`, wf(scene, 5, 'half of c d', 1)]]} size={72} />}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const abF = wf(scene, 1, 'seven');
  const bcF = wf(scene, 1, 'fifteen');
  const cdF = wf(scene, 1, 'twenty four');
  const radF = wf(scene, 2, 'radius');
  const daF = wf(scene, 2, 'd a');
  return (
    <>
      <Stage>
        <Fig g={GVQ} oOp={1} radOp={ease(f, radF, 10)} radText="?" radAng={330} abOff={54} cdOff={56} abLab="7" bcLab="15" cdLab="24" abLabOp={ease(f, abF, 10)} bcLabOp={ease(f, bcF, 10)} cdLabOp={ease(f, cdF, 10)} daLab="?" daLabOp={ease(f, daF, 10)} glowDA={ease(f, daF, 10) * (0.7 + 0.3 * Math.sin(f / 5))} daColor={RED} diag={[ease(f, 4, 14), ease(f, 12, 14)]} rm={ease(f, wf(scene, 0, 'perpendicular'), 8)} />
      </Stage>
      <Eq y={130} parts={[[tx`AB = 7`, abF]]} size={84} color={PUR} />
      <Eq y={260} parts={[[tx`BC = 15`, bcF]]} size={84} />
      <Eq y={390} parts={[[tx`CD = 24`, cdF]]} size={84} color={GRN} />
      <NotToScale x={1500} y={150} />
      <Tag x={PANEL} y={560} start={radF} color={C.blue} soft size={60}>radius: not given</Tag>
      <Tag x={PANEL} y={700} start={daF} color={RED} size={72}>DA = ?</Tag>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { A, B, C: Cc, D, E } = GV.v;
  const F = ptAt(VF);
  const t0 = wf(scene, 0, 'slide');
  const t1 = wf(scene, 0, 'together');
  const e = ease(f, t0, t1 - t0);
  const th = VBC * e; // arc CD slides clockwise by the size of arc AB's partner: C lands on B
  const slide1 = Math.min(th, VBC);
  const tri = ease(f, wf(scene, 1, 'legs'), 14);
  const aeT = wf(scene, 1, 'diameter');
  const ae = ease(f, aeT, 18);
  const C2 = rot(Cc, slide1);
  const D2 = rot(D, slide1);
  const l3 = ease(f, scene.lines[3].from + 4, 14);
  const t3 = wf(scene, 3, 'so');
  const t3e = wf(scene, 3, 'legs');
  const e3 = ease(f, t3, t3e - t3);
  const th3 = VAB * e3; // arc BC slides clockwise by the size of arc AB: B lands on A
  const phase3 = f >= scene.lines[3].from;
  const B2 = rot(B, th3);
  const Cc2 = rot(Cc, th3);
  const tri3 = ease(f, t3e, 14);
  const dfT = wf(scene, 4, 'd a');
  const daF = wf(scene, 5, 'twenty', 0, 0, 1);
  return (
    <>
      <Stage>
        <Fig g={GV} abOff={54} radOp={0} diagOp={0.45} sides={0.3} cdOp={phase3 ? 0.25 : 0.5} abLab="7" cdLab={null} eOp={ease(f, t1, 8) * (phase3 ? 0 : 1)} rm={0} arcAB={phase3 ? 0.35 : 1} arcCD={0}
          daLab={phase3 ? (f >= daF ? '20' : '?') : null} daLabOp={ease(f, wf(scene, 4, 'd a'), 8)} daColor={phase3 ? RED : C.ink}>
          {!phase3 && (
            <>
              <Poly pts={[A, B, E]} fill={C.amber} opacity={0.22 * tri} />
              <Poly pts={arcPts(GV.D - slide1, GV.C - 360 - slide1)} stroke={GRN} w={14} opacity={ease(f, t0, 8)} close={false} />
              <Seg a={C2} b={D2} color={GRN} w={9} opacity={ease(f, t0, 8)} />
              <Lab p={rot(sideLab(Cc, D, 56), slide1)} text="24" color={GRN} size={56} opacity={ease(f, t0, 8)} />
              <Seg a={A} b={E} color={C.ink} w={10} progress={ae} />
              <RightMark v={B} a={A} b={E} size={30} color={RED} opacity={tri} />
              <Lab p={[O[0] - 26, O[1] - 78]} text="diameter" size={48} rotate={-5} opacity={ae} />
            </>
          )}
          {phase3 && (
            <>
              <Poly pts={arcPts(GV.B - th3, GV.C - th3)} stroke={C.ink} w={14} opacity={0.9 * l3} close={false} />
              <Poly pts={arcPts(GV.D, GV.A, R, 40)} stroke={RED} w={14} opacity={l3} close={false} />
              <Dot p={Cc2} r={10} color={C.ink} opacity={l3} />
              <Dot p={B2} r={10} color={C.ink} opacity={l3} />
              <Dot p={F} r={11} opacity={tri3} />
              <Lab p={ptAt(VF, R + 52)} text="F" opacity={tri3} />
              <Poly pts={[D, A, F]} fill={C.amber} opacity={0.22 * tri3} />
              <Seg a={D} b={F} color={C.ink} w={10} opacity={tri3} />
              <Seg a={A} b={F} color={C.ink} w={9} opacity={tri3} />
              <RightMark v={A} a={D} b={F} size={30} color={RED} opacity={tri3} />
              <Lab p={[(A[0] + F[0]) / 2 + 24, (A[1] + F[1]) / 2 - 50]} text="15" size={52} opacity={tri3} />
              <Lab p={[(O[0] + F[0]) / 2 + 50, (O[1] + F[1]) / 2 + 10]} text="25" size={52} opacity={tri3} />
            </>
          )}
        </Fig>
      </Stage>
      <Tag x={PANEL} y={100} start={t0 - 4} color={GRN} soft size={48}>{phase3 ? 'slide arc BC next to arc DA' : 'slide arc CD next to arc AB'}</Tag>
      <Eq y={205} parts={[[tx`7^2 + 24^2`, wf(scene, 1, 'legs')], [tx`= \text{diameter}^2`, aeT]]} size={60} />
      <Eq y={295} parts={[[tx`49`, wf(scene, 2, 'forty nine')], [tx`+ 576`, wf(scene, 2, 'five hundred')], [tx`= 625`, wf(scene, 2, 'six hundred')]]} size={64} />
      <Eq y={380} parts={[[tx`\text{diameter}`, wf(scene, 2, 'diameter is')], [tx`= 25`, wf(scene, 2, 'twenty five', 0, 0, 1)]]} size={64} color={C.amber} />
      <Eq y={490} parts={[[tx`DA^2 =`, dfT], [tx`625`, wf(scene, 4, 'six hundred')], [tx`- 225`, wf(scene, 4, 'two hundred')], [tx`= 400`, wf(scene, 4, 'four hundred')]]} size={64} />
      <Eq y={585} parts={[[tx`15^2 = 225`, wf(scene, 4, 'two hundred')]]} size={56} color={C.muted} />
      <Tag x={PANEL} y={690} start={daF} color={C.green} size={72}>DA = 20</Tag>
      <Chime start={lineEnd(scene, 5)} />
      <Confetti x={1400} y={540} start={lineEnd(scene, 5)} seed={4} />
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
          {l1 === 0 && <Poly pts={arcPts(A0, B0)} stroke={C.amber} w={34} opacity={0.3 * gl} close={false} />}
          {l1 === 0 && <Poly pts={arcPts(175, 175 - ARC_CD)} stroke={C.amber} w={34} opacity={0.3 * gl} close={false} />}
          {l1 > 0 && (
            <>
              <Poly pts={arcPts(B0, A0 + 180)} stroke={GRN} w={16} opacity={l1} close={false} />
              <Poly pts={[A, B, E]} fill={C.amber} opacity={0.2 * l1} />
              <Seg a={B} b={E} color={GRN} w={9} opacity={l1} />
              <Seg a={A} b={E} color={C.ink} w={10} opacity={l1} />
              <RightMark v={B} a={A} b={E} size={30} color={RED} opacity={l1} />
            </>
          )}
        </Fig>
      </Stage>
      <Eq y={130} parts={[[tx`\text{opposite arcs}`, wf(scene, 0, 'opposite arcs')], [tx`= \text{half the circle}`, wf(scene, 0, 'half the circle')]]} size={56} color={C.amber} />
      <Eq y={280} parts={[[tx`AB^2 + CD^2`, wf(scene, 1, 'legs')], [tx`= \text{diameter}^2`, wf(scene, 1, 'diameter')]]} size={64} color={C.green} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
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

/** Small curved arrow along the rim, from angle `a` sweeping clockwise by `sw` degrees, at radius `r`. */
const RimArrow: React.FC<{ a: number; sw: number; r: number; m: (p: Pt) => Pt }> = ({ a, sw, r, m }) => {
  const pts = Array.from({ length: 13 }, (_, i) => m(ptAt(a - (sw * i) / 12, r)));
  const end = pts[12];
  const prev = pts[10];
  const l = Math.hypot(end[0] - prev[0], end[1] - prev[1]);
  const [ux, uy] = [(end[0] - prev[0]) / l, (end[1] - prev[1]) / l];
  return (
    <>
      <Poly pts={pts} stroke={C.red} w={12} close={false} />
      <Poly pts={[[end[0] - ux * 26 - uy * 20, end[1] - uy * 26 + ux * 20], end, [end[0] - ux * 26 + uy * 20, end[1] - uy * 26 - ux * 20]]} stroke={C.red} w={12} close={false} />
    </>
  );
};

// YouTube thumbnail (`<slug>-thumb`): circle, ABCD, perpendicular diagonals, 6 on AB, thick green CD with a big "?", rim arrows at C and D. No E, no diameter, no 8.
export const Thumb: React.FC = () => {
  const { A, B, C: Cc, D, P } = GQ.v;
  const s = 0.84;
  const m = (p: Pt): Pt => [340 + (p[0] - O[0]) * s, 332 + (p[1] - O[1]) * s];
  const mid = m(sideLab(Cc, D, -90));
  const abm = m(sideLab(A, B, 44));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap', fontSize: 96 }}>How Long</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap', fontSize: 96 }}>Is It?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
        <circle cx={340} cy={332} r={R * s} fill="none" stroke={C.muted} strokeWidth={7} />
        <Poly pts={[A, B, Cc, D].map(m)} stroke={C.ink} w={8} fill="rgba(51,51,51,0.07)" />
        <Seg a={m(A)} b={m(Cc)} color={C.muted} w={6} />
        <Seg a={m(B)} b={m(D)} color={C.muted} w={6} />
        <Seg a={m(Cc)} b={m(D)} color={GRN} w={18} />
        <Seg a={m(A)} b={m(B)} color={PUR} w={18} />
        <RightMark v={m(P)} a={m(Cc)} b={m(D)} size={24} color={C.ink} />
        <Dot p={[340, 332]} r={9} />
        <RimArrow a={GQ.C - 9} sw={26} r={R + 34} m={m} />
        <RimArrow a={GQ.D - 9} sw={26} r={R + 34} m={m} />
        <Lab p={m(ptAt(A0, R + 62))} text="A" size={64} />
        <Lab p={m(ptAt(GQ.B, R + 62))} text="B" size={64} />
        <Lab p={m(ptAt(GQ.C, R + 62))} text="C" size={64} />
        <Lab p={m(ptAt(GQ.D, R + 62))} text="D" size={64} />
        <Lab p={abm} text="6" size={66} color={PUR} />
        <Lab p={mid} text="?" size={130} color={GRN} />
      </svg>
    </ThumbFrame>
  );
};
