import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Confetti, Mark, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-quarter-slices-middle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (screen px, y down) ----------

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const add = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const cen = (p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const isect = (p1: Pt, p2: Pt, p3: Pt, p4: Pt): Pt => {
  const den = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
  const t = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / den;
  return lerp(p1, p2, t);
};
type G = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; F: Pt; P: Pt; Q: Pt; R: Pt };
const KEYS: (keyof G)[] = ['A', 'B', 'C', 'D', 'E', 'F', 'P', 'Q', 'R'];
/** k = BD/BC = CE/CA = AF/AB. */
const build = (A: Pt, B: Pt, C2: Pt, k: number): G => {
  const D = lerp(B, C2, k);
  const E = lerp(C2, A, k);
  const F = lerp(A, B, k);
  return { A, B, C: C2, D, E, F, P: isect(A, D, B, E), Q: isect(B, E, C2, F), R: isect(C2, F, A, D) };
};
const mixG = (g1: G, g2: G, t: number): G => Object.fromEntries(KEYS.map((k) => [k, lerp(g1[k], g2[k], t)])) as G;

const DY = 36;
// brief.md figure, moved down 36 px so the chapter pill never touches A
const MAIN = build([520, 120 + DY], [180, 740 + DY], [1020, 740 + DY], 1 / 4);
// Solution 2 grid: px = (150 + 46x, 780 - 46y), 13 units (brief: 50 px, shrunk so D's label clears the captions)
const U = 46; // grid unit in px
const gp = (x: number, y: number): Pt => [150 + U * x, 780 - U * y];
const GRID = build(gp(0, 13), gp(0, 0), gp(13, 0), 1 / 4);
const VARI = build([820, 130 + DY], [200, 740 + DY], [1060, 740 + DY], 1 / 5);

const PANEL = 1090;
const T1 = C.violet;
const T2 = C.amber;
const T3 = C.blue;

// ---------- drawing helpers ----------

const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 52, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const Ln: React.FC<{ a: Pt; b: Pt; color?: string; width?: number; p?: number; dashed?: boolean; opacity?: number }> = ({ a, b, color = C.ink, width = 5, p = 1, dashed, opacity = 1 }) =>
  p <= 0 || opacity <= 0 ? null : dashed ? (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="14 12" opacity={opacity} />
  ) : (
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={opacity} />
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; opacity?: number }> = ({ p, color = C.ink, r = 10, opacity = 1 }) => (opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={opacity} />);

const Fill: React.FC<{ pts: Pt[]; color: string; opacity: number; fo?: number; stroke?: number; dashed?: boolean }> = ({ pts, color, opacity, fo = 0.3, stroke = 0, dashed }) =>
  opacity <= 0 ? null : (
    <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} fillOpacity={fo} opacity={opacity} stroke={stroke ? color : 'none'} strokeWidth={stroke} strokeLinejoin="round" strokeDasharray={dashed ? '16 12' : undefined} />
  );

/** A short stroke across segment a-b at fraction t. */
const Tk: React.FC<{ a: Pt; b: Pt; t: number; opacity: number; color?: string; len?: number; w?: number }> = ({ a, b, t, opacity, color = C.ink, len = 15, w = 6 }) => {
  if (opacity <= 0) return null;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const nn: Pt = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  const m = lerp(a, b, t);
  return <line x1={m[0] - nn[0] * len} y1={m[1] - nn[1] * len} x2={m[0] + nn[0] * len} y2={m[1] + nn[1] * len} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={opacity} />;
};

/** Unit normal of a-b pointing away from `inside`. */
const outN = (a: Pt, b: Pt, inside: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let n: Pt = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  const m = lerp(a, b, 0.5);
  if ((m[0] - inside[0]) * n[0] + (m[1] - inside[1]) * n[1] < 0) n = [-n[0], -n[1]];
  return n;
};
const sideLab = (a: Pt, b: Pt, t: number, inside: Pt, off = 46): Pt => {
  const n = outN(a, b, inside);
  const m = lerp(a, b, t);
  return [m[0] + n[0] * off, m[1] + n[1] * off];
};

const bump = (f: number, s: number, hold = 30) => ease(f, s, 8) * (1 - ease(f, s + hold, 12));

/** Round weight badge. */
const Badge: React.FC<{ p: Pt; v: string; color: string; opacity: number }> = ({ p, v, color, opacity }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} transform={`translate(${p[0]} ${p[1]}) scale(${0.6 + 0.4 * opacity})`}>
      <circle r={36} fill={color} stroke="#fff" strokeWidth={5} />
      <text fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={50} textAnchor="middle" dominantBaseline="central">
        {v}
      </text>
    </g>
  );

const LAB_OFF: Record<string, Pt> = { A: [46, -16], B: [-40, 30], C: [40, 30], D: [0, 42], E: [46, -8], F: [-46, -6], P: [-52, -52], Q: [-10, 56], R: [-48, 42] };
const GRID_OFF: Record<string, Pt> = { A: [-44, -4], B: [-40, 30], C: [40, 30], D: [0, 42], E: [46, -8], F: [-46, -6], P: [-52, -34], Q: [32, 64], R: [48, -42] };
const BADGE_OFF: Record<string, Pt> = { A: [-78, -8], B: [-84, -26], C: [74, -20], D: [86, 34], E: [108, -8], F: [-116, -6] };
const mixOff = (o1: Record<string, Pt>, o2: Record<string, Pt>, t: number): Record<string, Pt> => Object.fromEntries(Object.keys(o1).map((k) => [k, lerp(o1[k], o2[k], t)]));

type FigP = {
  g: G;
  off?: Record<string, Pt>;
  k?: number; // stroke / label scale (thumbnail)
  draw?: number;
  lab?: number;
  d?: number;
  e?: number;
  f?: number;
  ad?: number;
  be?: number;
  cf?: number;
  pqr?: number;
  pts?: number;
  area?: number;
  areaText?: string;
  areaAt?: Pt;
};

/** Base figure: outline, D, E, F, the three cevians, P Q R and the shaded middle triangle. */
const Fig: React.FC<FigP> = ({ g, off = LAB_OFF, k = 1, draw = 1, lab = 1, d = 1, e = 1, f = 1, ad = 1, be = 1, cf = 1, pqr = 1, pts = 1, area = 0, areaText = '65', areaAt = [50, 135] }) => {
  const L = (key: keyof G, text: string, o: number, color = C.ink) => <Lab p={add(g[key], off[key][0] * k, off[key][1] * k)} text={text} opacity={o} color={color} size={52 * k} />;
  return (
    <>
      <Fill pts={[g.P, g.Q, g.R]} color={C.green} opacity={pqr} fo={0.42} />
      <Poly pts={[g.A, g.B, g.C]} color={C.ink} width={6 * k} progress={draw} />
      <Ln a={g.A} b={g.D} p={ad} width={5 * k} />
      <Ln a={g.B} b={g.E} p={be} width={5 * k} />
      <Ln a={g.C} b={g.F} p={cf} width={5 * k} />
      <Dot p={g.D} opacity={d} r={10 * k} />
      <Dot p={g.E} opacity={e} r={10 * k} />
      <Dot p={g.F} opacity={f} r={10 * k} />
      {L('A', 'A', draw)}
      {L('B', 'B', draw)}
      {L('C', 'C', draw)}
      {L('D', 'D', d * lab)}
      {L('E', 'E', e * lab)}
      {L('F', 'F', f * lab)}
      {L('P', 'P', pts)}
      {L('Q', 'Q', pts)}
      {L('R', 'R', pts)}
      <Dot p={g.P} opacity={pts} r={8 * k} color={C.green} />
      <Dot p={g.Q} opacity={pts} r={8 * k} color={C.green} />
      <Dot p={g.R} opacity={pts} r={8 * k} color={C.green} />
      {area > 0 && <Lab p={add(g.A, areaAt[0] * k, areaAt[1] * k)} text={areaText} size={50 * k} color={C.muted} opacity={area} />}
    </>
  );
};

/** Side ticks at 1/n, 2/n, ... along BC, CA and AB (so D is the first tick from B, E from C, F from A). */
const Ticks: React.FC<{ g: G; n?: number; bc?: number; ca?: number; ab?: number; color?: string; len?: number }> = ({ g, n = 4, bc = 1, ca = 1, ab = 1, color = C.ink, len = 15 }) => (
  <>
    {range(n - 1).map((i) => (
      <g key={i}>
        <Tk a={g.B} b={g.C} t={(i + 1) / n} opacity={bc} color={color} len={len} />
        <Tk a={g.C} b={g.A} t={(i + 1) / n} opacity={ca} color={color} len={len} />
        <Tk a={g.A} b={g.B} t={(i + 1) / n} opacity={ab} color={color} len={len} />
      </g>
    ))}
  </>
);

/** Equal-step ticks along a-b (n parts). */
const StepTicks: React.FC<{ a: Pt; b: Pt; n: number; opacity: number; color?: string }> = ({ a, b, n, opacity, color = C.ink }) => (
  <>
    {range(n - 1).map((i) => (
      <Tk key={i} a={a} b={b} t={(i + 1) / n} opacity={opacity} color={color} len={13} w={5} />
    ))}
  </>
);

// ---------- panel helpers ----------

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (words.json); throws when it is not there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PANEL, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number; out?: number }> = ({ x, y, start, color, children, size = 48, out }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 24, padding: '8px 32px', fontSize: size, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: `5px solid ${color}`, whiteSpace: 'nowrap', ...fadeUp(f, start), ...(out === undefined ? {} : { opacity: (fadeUp(f, start).opacity as number) * (1 - ease(f, out, 10)) }) }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ pts: Pt[]; text: string; color: string; opacity: number; at?: Pt; size?: number }> = ({ pts, text, color, opacity, at: pos, size = 60 }) => <Lab p={pos ?? cen(pts)} text={text} color={color} size={size} opacity={opacity} />;

const ChimeAt: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const tri = (g: G) => ({ ABP: [g.A, g.B, g.P] as Pt[], BCQ: [g.B, g.C, g.Q] as Pt[], CAR: [g.C, g.A, g.R] as Pt[] });

type PartT = [string, number] | [string, number, string];
/** One KaTeX row built from parts that each fade in on their own spoken word. */
const Parts: React.FC<{ x?: number; y: number; parts: PartT[]; size?: number; color?: string; out?: number; gap?: number }> = ({ x = PANEL, y, parts, size = 56, color = C.ink, out, gap = 12 }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o }}>
      {parts.map(([tex, start, col], i) => (
        <div key={i} style={fadeUp(f, start)}>
          <Tex tex={tex} size={size} color={col ?? color} />
        </div>
      ))}
    </div>
  );
};

/** A staircase (axis-parallel steps) drawn progressively. */
const Stair: React.FC<{ pts: Pt[]; color: string; p: number; width?: number; opacity?: number }> = ({ pts, color, p, width = 8, opacity = 1 }) =>
  p <= 0 || opacity <= 0 ? null : (
    <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={opacity} />
  );

const NW: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;

const Ring: React.FC<{ p: Pt; color: string; opacity: number }> = ({ p, color, opacity }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={24} fill="none" stroke={color} strokeWidth={6} opacity={opacity} />;

const GridLines: React.FC<{ opacity: number }> = ({ opacity }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} stroke={C.line} strokeWidth={2}>
      {range(14).map((i) => (
        <g key={i}>
          <line x1={gp(i, 0)[0]} y1={gp(0, 0)[1]} x2={gp(i, 0)[0]} y2={gp(0, 13)[1]} />
          <line x1={gp(0, 0)[0]} y1={gp(0, i)[1]} x2={gp(13, 0)[0]} y2={gp(0, i)[1]} />
        </g>
      ))}
    </g>
  );

/** Small seesaw icon: the heavy weight sits near the pivot, the light one far out. */
const Seesaw: React.FC<{ opacity: number; heavy: number }> = ({ opacity, heavy }) =>
  opacity <= 0 ? null : (
    <g transform="translate(1400 215)" opacity={opacity}>
      <polygon points="-44,66 44,66 0,4" fill={C.muted} />
      <rect x={-230} y={-8} width={460} height={16} rx={8} fill={C.ink} />
      <circle cx={-70} cy={-8 - 44} r={44} fill={T1} opacity={heavy} />
      <circle cx={170} cy={-8 - 18} r={18} fill={C.green} opacity={0.95} />
    </g>
  );

const CAP = (g: G) => ({ ABD: [g.A, g.B, g.D] as Pt[], BCE: [g.B, g.C, g.E] as Pt[], CAF: [g.C, g.A, g.F] as Pt[] });

/** Area labels for the three outside triangles (placed by hand on MAIN). */
const TAGS: Record<'ABP' | 'BCQ' | 'CAR', Pt> = { ABP: [352, 590], BCQ: [660, 716], CAR: [668, 440] };

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const c = CAP(g);
  const s0 = wf(scene, 0, 'each');
  const s1 = wf(scene, 0, 'slices');
  const s2 = wf(scene, 0, 'quarter');
  const b0 = bump(f, s0, 22);
  const b1 = bump(f, s1 + 8, 22);
  const b2 = bump(f, s2 + 8, 22);
  const q = 1 + 0.12 * bump(f, wf(scene, 1, 'guess'), 40);
  return (
    <>
      <Stage>
        <Fill pts={c.ABD} color={T1} opacity={b0} fo={0.3} />
        <Fill pts={c.BCE} color={T2} opacity={b1} fo={0.3} />
        <Fill pts={c.CAF} color={T3} opacity={b2} fo={0.3} />
        <Fig g={g} pts={0} />
        <Ticks g={g} />
        <Ln a={g.A} b={g.D} color={T1} width={12} opacity={b0} />
        <Ln a={g.B} b={g.E} color={T2} width={12} opacity={b1} />
        <Ln a={g.C} b={g.F} color={T3} width={12} opacity={b2} />
        <Lab p={add(cen(c.ABD), 0, 10)} text="1/4" color={T1} opacity={b0} size={64} />
        <Lab p={add(cen(c.BCE), 0, 20)} text="1/4" color={T2} opacity={b1} size={64} />
        <Lab p={add(cen(c.CAF), -20, -10)} text="1/4" color={T3} opacity={b2} size={64} />
        <g transform={`translate(${cen([g.P, g.Q, g.R])[0]} ${cen([g.P, g.Q, g.R])[1]}) scale(${q})`} opacity={ease(f, wf(scene, 1, 'middle'), 10)}>
          <Lab p={[0, 0]} text="?" color={C.green} size={86} />
        </g>
      </Stage>
      <Chip x={PANEL + 60} y={360} start={wf(scene, 1, 'how')} color={C.green} size={76}>
        Middle piece = ?
      </Chip>
    </>
  );
};

const CHOICES = ['13', '15', '20', '25', '26'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const tkD = ease(f, wf(scene, 2, 'd'), 10);
  const tkBC = ease(f, wf(scene, 2, 'b d'), 10);
  const tkE = ease(f, wf(scene, 3, 'e'), 10);
  const tkF = ease(f, wf(scene, 3, 'f'), 10);
  const tkCA = ease(f, wf(scene, 3, 'c e'), 10);
  const tkAB = ease(f, wf(scene, 3, 'a f'), 10);
  const one2 = ease(f, wf(scene, 2, 'one'), 10);
  const one3 = ease(f, wf(scene, 3, 'one'), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: PANEL - 20, top: 110, width: 810, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Triangle ABC has <Mark on={wf(scene, 1, 'area')}>area 65</Mark>. <Mark on={wf(scene, 2, 'd')}>D is on BC, with <NW>BD : DC = 1 : 3.</NW></Mark> <Mark on={wf(scene, 3, 'e')}>E is on CA and F is on AB, with <NW>CE : EA = AF : FB = 1 : 3.</NW></Mark> AD, BE and CF cross and make a small shaded triangle. <br />
        <Mark on={wf(scene, 4, 'what')}>What is its area?</Mark>
      </div>
      <div style={{ position: 'absolute', left: PANEL - 20, top: 670, display: 'flex', gap: 14 }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, 4 + i * 2, 10), background: C.card, borderRadius: 18, padding: '10px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
      <Stage>
        <Fig g={g} draw={ease(f, 6, 20)} d={tkD} e={tkE} f={tkF} ad={ease(f, wf(scene, 4, 'a d'), 18)} be={ease(f, wf(scene, 4, 'b e'), 18)} cf={ease(f, wf(scene, 4, 'c f'), 18)} pqr={ease(f, wf(scene, 4, 'shaded'), 16)} pts={0} area={ease(f, wf(scene, 1, 'area'), 10)} />
        <Ticks g={g} bc={tkBC} ca={tkCA} ab={tkAB} />
        <Lab p={sideLab(g.B, g.C, 1 / 8, g.A)} text="1" color={C.violet} opacity={one2} />
        <Lab p={sideLab(g.B, g.C, 5 / 8, g.A)} text="3" color={C.violet} opacity={ease(f, wf(scene, 2, 'three'), 10)} />
        <Lab p={sideLab(g.C, g.A, 1 / 8, g.B)} text="1" color={C.violet} opacity={one3} />
        <Lab p={sideLab(g.C, g.A, 5 / 8, g.B)} text="3" color={C.violet} opacity={ease(f, wf(scene, 3, 'three'), 10)} />
        <Lab p={sideLab(g.A, g.B, 1 / 8, g.C)} text="1" color={C.violet} opacity={one3} />
        <Lab p={sideLab(g.A, g.B, 5 / 8, g.C)} text="3" color={C.violet} opacity={ease(f, wf(scene, 3, 'three'), 10)} />
      </Stage>
    </>
  );
};

/** The five choices as a column (asked + pause cards). */
const ChoiceCol: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap: 10 }}>
    {CHOICES.map((c, i) => (
      <div key={c} style={{ background: C.card, borderRadius: 18, padding: '4px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
        <span style={{ color: C.muted, fontSize: 48, marginRight: 8 }}>{'ABCDE'[i]}</span>
        {c}
      </div>
    ))}
  </div>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const sideP = (phrase: string, dur: number) => ease(f, wf(scene, 0, phrase), dur);
  const q0 = wf(scene, 0, 'quarter');
  const hD = bump(f, q0, 90);
  const hE = bump(f, q0 + 22, 90);
  const hF = bump(f, q0 + 44, 90);
  return (
    <>
      <Stage>
        <Fig g={g} area={1} pts={0} />
        <Ticks g={g} />
        <Ln a={g.B} b={g.C} color={C.primary} width={9} p={sideP('b to c', 40)} opacity={0.55} />
        <Ln a={g.C} b={g.A} color={C.primary} width={9} p={sideP('c to a', 40)} opacity={0.55} />
        <Ln a={g.A} b={g.B} color={C.primary} width={9} p={sideP('a to b', 40)} opacity={0.55} />
        <Ln a={g.B} b={g.D} color={C.amber} width={15} opacity={hD} />
        <Ln a={g.C} b={g.E} color={C.amber} width={15} opacity={hE} />
        <Ln a={g.A} b={g.F} color={C.amber} width={15} opacity={hF} />
        <Lab p={sideLab(g.B, g.C, 1 / 8, g.A)} text="1/4" color={C.amber} size={52} opacity={hD} />
        <Lab p={sideLab(g.C, g.A, 1 / 8, g.B, 66)} text="1/4" color={C.amber} size={52} opacity={hE} />
        <Lab p={sideLab(g.A, g.B, 1 / 8, g.C, 66)} text="1/4" color={C.amber} size={52} opacity={hF} />
      </Stage>
      <Text x={PANEL} y={120} w={800} size={48} weight={900} color={C.muted} style={fadeUp(f, wf(scene, 0, 'go'))}>
        What we know
      </Text>
      <Check x={PANEL} y={185} start={q0}>
        <Tex tex={'BD = \\dfrac14\\,BC'} size={56} />
      </Check>
      <Check x={PANEL} y={350} start={q0 + 22}>
        <Tex tex={'CE = \\dfrac14\\,CA'} size={56} />
      </Check>
      <Check x={PANEL} y={515} start={q0 + 44}>
        <Tex tex={'AF = \\dfrac14\\,AB'} size={56} />
      </Check>
      <ChoiceCol x={1660} y={210} />
      <Chip x={PANEL + 40} y={695} start={wf(scene, 1, 'we')} color={C.green}>
        <Tex tex={'\\text{shaded} = \\,?'} size={56} />
      </Chip>
    </>
  );
};

const makePause = (vari: boolean, prompt: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const g = vari ? VARI : MAIN;
  return (
    <>
      <Stage>
        <Fig g={g} pts={0} area={vari ? 0 : 1} />
        <Ticks g={g} n={vari ? 5 : 4} />
        {vari && <Lab p={cen([g.P, g.Q, g.R])} text="?" color={C.green} size={60} />}
      </Stage>
      <Text x={PANEL} y={110} w={790} size={48} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      {!vari && <ChoiceCol x={PANEL + 20} y={325} />}
      <Countdown scene={scene} seconds={5} x={vari ? 1500 : 1580} y={570} tick={TICK} />
    </>
  );
};

const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const a1 = ease(f, wf(scene, 1, 'p'), 14);
  const a2 = ease(f, wf(scene, 1, 'q'), 14);
  const a3 = ease(f, wf(scene, 1, 'r'), 14);
  const pulse = 1 + 0.4 * bump(f, wf(scene, 2, 'fill'), 60);
  const pl = (k: string) => ease(f, wf(scene, 0, k), 10);
  return (
    <>
      <Stage>
        <Fill pts={t.ABP} color={T1} opacity={a1} fo={0.3 * pulse} />
        <Fill pts={t.BCQ} color={T2} opacity={a2} fo={0.3 * pulse} />
        <Fill pts={t.CAR} color={T3} opacity={a3} fo={0.3 * pulse} />
        <Fig g={g} pts={0} pqr={1} />
        <Ticks g={g} />
        {(['P', 'Q', 'R'] as const).map((k) => (
          <g key={k}>
            <Dot p={g[k]} r={8} color={C.green} opacity={pl(k.toLowerCase())} />
            <Lab p={add(g[k], LAB_OFF[k][0], LAB_OFF[k][1])} text={k} opacity={pl(k.toLowerCase())} />
          </g>
        ))}
      </Stage>
      <Parts y={130} parts={[['[ABP]+[BCQ]+[CAR]', wf(scene, 2, 'those')]]} />
      <Parts y={225} parts={[['\\;+\\,[PQR] = 65', wf(scene, 2, 'plus')]]} />
      <Parts y={380} color={C.green} parts={[['\\text{shaded} = 65', wf(scene, 3, 'sixty')]]} />
      <Parts y={470} color={C.green} parts={[['-[ABP]-[BCQ]', wf(scene, 3, 'minus')]]} />
      <Parts y={560} color={C.green} parts={[['-[CAR]', wf(scene, 3, 'pieces')]]} />
    </>
  );
};

/** Badges on the vertices for one seesaw round. */
const Badges: React.FC<{ g: G; color: string; items: { k: 'A' | 'B' | 'C' | 'D' | 'E' | 'F'; v: string; o: number }[] }> = ({ g, color, items }) => (
  <>
    {items.map((it) => (
      <Badge key={it.k} p={add(g[it.k], BADGE_OFF[it.k][0], BADGE_OFF[it.k][1])} v={it.v} color={color} opacity={it.o} />
    ))}
  </>
);

const PS = 1170; // clear of the C badge
const SeesawScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const e = (i: number, p: string, nth = 0) => ease(f, w(i, p, nth), 10);
  const showTicks = ease(f, w(6, 'twelve'), 12);
  return (
    <>
      <Stage>
        <Fill pts={t.ABP} color={T1} opacity={ease(f, w(0, 'a'), 14)} fo={0.3} />
        <Fig g={g} pts={0} pqr={0.35} />
        <Ticks g={g} />
        <Dot p={g.P} r={9} color={C.green} opacity={e(0, 'p')} />
        <Lab p={add(g.P, LAB_OFF.P[0], LAB_OFF.P[1])} text="P" opacity={e(0, 'p')} />
        <Ln a={g.A} b={g.D} color={T1} width={12} p={ease(f, w(0, 'on'), 14)} />
        {/* line 2: D splits BC in 1 piece and 3 pieces; line 3: E splits CA */}
        <Lab p={sideLab(g.B, g.C, 1 / 8, g.A)} text="1" color={C.violet} opacity={e(2, 'one')} />
        <Lab p={sideLab(g.B, g.C, 5 / 8, g.A)} text="3" color={C.violet} opacity={e(2, 'three')} />
        <Lab p={sideLab(g.C, g.A, 1 / 8, g.B)} text="1" color={C.violet} opacity={e(3, 'one')} />
        <Lab p={sideLab(g.C, g.A, 5 / 8, g.B)} text="3" color={C.violet} opacity={e(3, 'three')} />
        <Badges
          g={g}
          color={T1}
          items={[
            { k: 'A', v: '1', o: e(4, 'one') },
            { k: 'C', v: '3', o: e(4, 'three') },
            { k: 'B', v: '9', o: e(4, 'nine') },
            { k: 'D', v: '12', o: e(4, 'twelve') },
          ]}
        />
        <StepTicks a={g.A} b={g.D} n={13} opacity={showTicks} color={C.ink} />
        <Dot p={g.P} r={13} color={C.green} opacity={showTicks} />
        <Seesaw opacity={e(1, 'seesaw')} heavy={ease(f, w(1, 'heavier'), 10)} />
      </Stage>
      <Parts x={PS} y={290} parts={[['B = 3\\times C', w(2, 'three times')]]} />
      <Parts x={PS} y={372} parts={[['C = 3\\times A', w(3, 'three times')]]} />
      <Parts x={PS} y={454} parts={[['D = 9+3', w(4, 'nine', 1)], ['= 12', w(4, 'twelve')]]} />
      <Parts x={PS} y={536} color={T1} parts={[['AP:PD = 12:1', w(5, 'twelve', 1)]]} />
      <Parts x={PS} y={615} color={T1} parts={[['AP = \\dfrac{12}{13}\\,AD', w(6, 'twelve')]]} />
      <Parts x={PS} y={775} size={56} color={C.muted} parts={[['1+12 = 13', w(6, 'thirteenths', 0, 8)]]} />
    </>
  );
};

const Abp: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const o1 = ease(f, w(0, 'share'), 14);
  return (
    <>
      <Stage>
        <Fill pts={[g.A, g.B, g.D]} color={T2} opacity={o1} fo={0.18} />
        <Fill pts={t.ABP} color={T1} opacity={o1} fo={0.34} />
        <Fig g={g} pts={0} pqr={0.4} />
        <Ticks g={g} />
        <Dot p={g.P} r={9} color={C.green} />
        <Lab p={add(g.P, LAB_OFF.P[0], LAB_OFF.P[1])} text="P" />
        <Ln a={g.A} b={g.D} color={C.ink} width={14} opacity={ease(f, w(0, 'bases'), 14)} />
        <Lab p={sideLab(g.B, g.C, 1 / 8, g.A)} text="1" color={C.violet} opacity={ease(f, w(1, 'one'), 10)} />
        <Lab p={sideLab(g.B, g.C, 5 / 8, g.A)} text="3" color={C.violet} opacity={ease(f, w(1, 'one'), 10)} />
        <Tag pts={t.ABP} text="15" color={T1} opacity={ease(f, w(2, 'fifteen'), 10)} at={TAGS.ABP} />
      </Stage>
      <Parts y={110} parts={[['BD = \\dfrac14\\,BC', w(1, 'one')]]} />
      <Parts y={275} parts={[['[ABD] = \\dfrac14', w(1, 'one', 1)], ['\\cdot 65', w(1, 'sixty')], ['= \\dfrac{65}{4}', w(1, 'sixty', 0) + 22]]} />
      <Parts y={440} color={T1} parts={[['[ABP] = \\dfrac{12}{13}', w(2, 'twelve')], ['\\cdot\\dfrac{65}{4}', w(2, 'one')]]} />
      <Parts y={605} size={56} parts={[['\\dfrac{12}{4}\\cdot\\dfrac{65}{13}', w(2, "that's")], ['= 3\\cdot 5', w(2, "that's", 0) + 14], ['= 15', w(2, 'fifteen'), T1]]} />
    </>
  );
};

const PO = 1160;
const Others: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const e = (i: number, p: string, nth = 0) => ease(f, w(i, p, nth), 10);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const one = (i: number, p: string, nth = 0) => ease(f, w(i, p, nth), 10) * (i >= 3 ? 1 : 1 - ease(f, l3, 10));
  const hiBC = ease(f, w(0, 'b c'), 14) * (1 - ease(f, l3, 12));
  const hiCA = ease(f, l3 + 10, 14);
  return (
    <>
      <Stage>
        <Fill pts={t.BCQ} color={T2} opacity={hiBC} fo={0.38} />
        <Fill pts={t.CAR} color={T3} opacity={hiCA} fo={0.38} />
        <Fig g={g} pts={0} pqr={0.4} />
        <Ticks g={g} />
        <Dot p={g.Q} r={9} color={C.green} />
        <Lab p={add(g.Q, LAB_OFF.Q[0], LAB_OFF.Q[1])} text="Q" opacity={1} />
        <Dot p={g.R} r={9} color={C.green} opacity={ease(f, l3, 10)} />
        <Lab p={add(g.R, LAB_OFF.R[0], LAB_OFF.R[1])} text="R" opacity={ease(f, l3, 10)} />
        <Ln a={g.B} b={g.E} color={C.ink} width={13} opacity={hiBC} />
        <Ln a={g.C} b={g.F} color={C.ink} width={13} opacity={hiCA} />
        <Badges
          g={g}
          color={T2}
          items={[
            { k: 'B', v: '1', o: one(1, 'one') },
            { k: 'A', v: '3', o: one(1, 'three', 2) },
            { k: 'C', v: '9', o: one(1, 'nine') },
            { k: 'E', v: '12', o: one(2, 'twelve') },
          ]}
        />
        <Badges
          g={g}
          color={T3}
          items={[
            { k: 'C', v: '1', o: one(3, 'one') },
            { k: 'B', v: '3', o: one(3, 'three') },
            { k: 'A', v: '9', o: one(3, 'nine') },
            { k: 'F', v: '12', o: one(3, 'twelve') },
          ]}
        />
        <Tag pts={t.BCQ} text="15" color={T2} opacity={e(2, 'fifteen')} at={TAGS.BCQ} />
        <Tag pts={t.CAR} text="15" color={T3} opacity={e(3, 'fifteen')} at={TAGS.CAR} />
      </Stage>
      <Chip x={PO} y={120} start={w(0, 'fresh')} out={l3} color={T2} size={48}>
        fresh weights for BE
      </Chip>
      <Parts x={PO} y={250} out={l2} parts={[['A = 3\\times B', w(1, 'three')]]} />
      <Parts x={PO} y={340} out={l2} parts={[['C = 3\\times A', w(1, 'three', 1)]]} />
      <Parts x={PO} y={250} out={l3} parts={[['E = 3+9', w(2, 'carries', 0, 4)], ['= 12', w(2, 'twelve')]]} />
      <Parts x={PO} y={340} out={l3} color={T2} parts={[['BQ:QE = 12:1', w(2, 'same')]]} />
      <Parts x={PO} y={440} out={l3} parts={[['[BCE] = \\dfrac14\\cdot 65', w(2, 'split')]]} />
      <Parts x={PO} y={605} out={l3} color={T2} parts={[['[BCQ] = \\dfrac{12}{13}\\cdot\\dfrac{65}{4}', w(2, 'triangle')], ['= 15', w(2, 'fifteen')]]} />
      <Chip x={PO} y={120} start={l3 + 14} color={T3} size={48}>
        fresh weights for CF
      </Chip>
      <Parts x={PO} y={250} parts={[['F = 9+3', w(3, 'f', 1)], ['= 12', w(3, 'twelve')]]} />
      <Parts x={PO} y={340} color={T3} parts={[['CR:RF = 12:1', w(3, 'twelve', 0, 10)]]} />
      <Parts x={PO} y={440} parts={[['[CAF] = \\dfrac14\\cdot 65', w(3, 'twelve', 0, 20)]]} />
      <Parts x={PO} y={605} color={T3} parts={[['[CAR] = \\dfrac{12}{13}\\cdot\\dfrac{65}{4}', w(3, 'c a r')], ['= 15', w(3, 'fifteen')]]} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const fin = lineEnd(scene, 1);
  const done = ease(f, w(1, 'twenty'), 10);
  const glow = bump(f, w(1, 'twenty'), 90);
  const out = ease(f, w(1, 'leaves'), 20);
  return (
    <>
      <Stage>
        <Fill pts={t.ABP} color={T1} opacity={0.3 * (1 - 0.8 * out)} fo={0.3} />
        <Fill pts={t.BCQ} color={T2} opacity={0.3 * (1 - 0.8 * out)} fo={0.3} />
        <Fill pts={t.CAR} color={T3} opacity={0.3 * (1 - 0.8 * out)} fo={0.3} />
        <Fig g={g} pts={0} pqr={0.9} />
        <Fill pts={[g.P, g.Q, g.R]} color={C.green} opacity={0.6 * glow} fo={0.6} stroke={8} />
      </Stage>
      <Parts y={270} size={62} gap={18} parts={[['65', w(0, 'sixty'), C.ink], ['-\\,15', w(0, 'three'), T1], ['-\\,15', w(0, 'three') + 14, T2], ['-\\,15', w(0, 'fifteens'), T3]]} />
      <div style={{ position: 'absolute', left: PANEL + 595, top: 270, ...fadeUp(f, w(0, 'fifteens') + 12), opacity: (fadeUp(f, w(0, 'fifteens') + 12).opacity as number) * (1 - done) }}>
        <Tex tex={'= \\,?'} size={62} color={C.muted} />
      </div>
      <div style={{ position: 'absolute', left: PANEL + 595, top: 270, ...fadeUp(f, w(1, 'twenty')) }}>
        <Tex tex={'= 20'} size={62} color={C.green} />
      </div>
      <Chip x={PANEL + 80} y={470} start={w(1, 'c')} color={C.green} size={100}>
        <span style={{ color: C.green }}>C: 20</span>
      </Chip>
      <ChimeAt start={fin} />
      <Confetti x={1400} y={540} start={w(1, 'c')} seed={5} />
    </>
  );
};

// ---- Solution 2 ----

const Shape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const m = ease(f, w(0, 'stretch'), 90);
  const g = mixG(MAIN, GRID, m);
  const off = mixOff(LAB_OFF, GRID_OFF, m);
  const gridOp = ease(f, w(2, 'let\'s'), 14);
  return (
    <>
      <Stage>
        <GridLines opacity={gridOp} />
        <Fig g={g} off={off} pts={0} area={1 - ease(f, w(0, 'stretch'), 8)} />
        <Ticks g={g} />
      </Stage>
      <Text x={PANEL} y={150} w={780} size={48} weight={800} style={fadeUp(f, w(0, 'stretch'))}>
        Stretch or slant it: every area changes by the same factor.
      </Text>
      <Text x={PANEL} y={400} w={780} size={48} weight={800} color={C.primary} style={fadeUp(f, w(1, 'so'))}>
        So shaded : whole is the same for ANY triangle with these ratios.
      </Text>
      <Parts x={PANEL - 190} y={640} size={56} parts={[['B(0,0),', w(2, 'b')], ['C(13,0),', w(2, 'c')], ['A(0,13)', w(2, 'a', 1)]]} />
    </>
  );
};

const PG = 900;
const WALKS = {
  AD: { stair: [gp(0, 13), gp(1, 13), gp(1, 9), gp(2, 9), gp(2, 5), gp(3, 5), gp(3, 1)] as Pt[], dots: [gp(1, 9), gp(2, 5), gp(3, 1)] as Pt[] },
  BE: { stair: [gp(0, 0), gp(3, 0), gp(3, 1), gp(6, 1), gp(6, 2), gp(9, 2), gp(9, 3)] as Pt[], dots: [gp(3, 1), gp(6, 2), gp(9, 3)] as Pt[] },
  CF: { stair: [gp(13, 0), gp(9, 0), gp(9, 3), gp(5, 3), gp(5, 6), gp(1, 6), gp(1, 9)] as Pt[], dots: [gp(9, 3), gp(5, 6), gp(1, 9)] as Pt[] },
};

const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GRID;
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const fade6 = ease(f, w(6, 'those'), 14);
  const stairOp = 1 - 0.6 * fade6;
  const lone = 1 - fade6;
  const shared = (d: Pt) => [g.P, g.Q, g.R].some((s) => Math.abs(s[0] - d[0]) < 1 && Math.abs(s[1] - d[1]) < 1);
  const defs = [
    { k: 'AD' as const, col: T1, a: ['AD:\\ \\text{right }1', w(0, 'right')], b: [',\\ \\text{down }4', w(0, 'down')], dots: [['(1,9)', w(1, 'nine')], ['(2,5)', w(1, 'five')], ['(3,1)', w(1, 'one', 1)]], c1: w(0, 'right'), c2: w(0, 'repeat'), ring: w(0, 'quarter'), rp: g.D },
    { k: 'BE' as const, col: T2, a: ['BE:\\ \\text{right }3', w(2, 'right')], b: [',\\ \\text{up }1', w(2, 'up', 1)], dots: [['(3,1)', w(3, 'one')], ['(6,2)', w(3, 'two')], ['(9,3)', w(3, 'three', 1)]], c1: w(2, 'right'), c2: w(3, 'from'), ring: w(2, 'quarters'), rp: g.E },
    { k: 'CF' as const, col: T3, a: ['CF:\\ \\text{left }4', w(4, 'left')], b: [',\\ \\text{up }3', w(4, 'up', 1)], dots: [['(9,3)', w(5, 'three')], ['(5,6)', w(5, 'six')], ['(1,9)', w(5, 'nine', 1)]], c1: w(4, 'left'), c2: w(5, 'from'), ring: w(4, 'quarters'), rp: g.F },
  ];
  return (
    <>
      <Stage>
        <GridLines opacity={1} />
        <Fig g={g} off={GRID_OFF} pts={0} pqr={0} />
        {defs.map((d) => (
          <g key={d.k}>
            <Stair pts={WALKS[d.k].stair.slice(0, 3)} color={d.col} p={ease(f, d.c1, 30)} opacity={stairOp} />
            <Stair pts={WALKS[d.k].stair} color={d.col} p={ease(f, d.c2, 40)} opacity={stairOp} />
            <Ring p={d.rp} color={d.col} opacity={bump(f, d.ring, 80)} />
            {WALKS[d.k].dots.map((p, i) => (
              <Dot key={i} p={p} r={13} color={d.col} opacity={ease(f, d.dots[i][1] as number, 8) * (shared(p) ? 1 : 1 - fade6)} />
            ))}
          </g>
        ))}
        {(['P', 'Q', 'R'] as const).map((k) => (
          <g key={k}>
            <Ring p={g[k]} color={C.green} opacity={fade6} />
            <Lab p={add(g[k], GRID_OFF[k][0], GRID_OFF[k][1])} text={k} opacity={fade6} />
          </g>
        ))}
      </Stage>
      {defs.map((d, n) => (
        <Fragment key={d.k}>
          <Parts x={PG} y={120 + n * 190} size={56} color={d.col} parts={[d.a as PartT, d.b as PartT]} />
          <Parts x={PG} y={200 + n * 190} size={56} color={d.col} parts={d.dots.map(([t, c], i): PartT => [(i ? ',\\ ' : '') + t, c as number])} />
        </Fragment>
      ))}
      <Parts x={PG} y={700} size={56} color={C.green} parts={[['P(3,1),', w(6, 'those')], ['Q(9,3),', w(6, 'those', 0, 14)], ['R(1,9)', w(6, 'those', 0, 28)]]} />
    </>
  );
};

const BoxS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GRID;
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const R = g.R;
  const P = g.P;
  const Q = g.Q;
  const c1 = gp(1, 1);
  const c2 = gp(9, 1);
  const c3 = gp(9, 9);
  const box = [gp(1, 9), gp(9, 9), gp(9, 1), gp(1, 1)];
  const o1 = ease(f, w(1, 'eight'), 12);
  const o2 = ease(f, w(1, 'six'), 12);
  const o3 = ease(f, w(1, 'twenty'), 12);
  const l4 = at(scene, 4, 0);
  const rowsOut = l4;
  return (
    <>
      <Stage>
        <GridLines opacity={0.6} />
        <Fig g={g} off={GRID_OFF} pts={0} pqr={0} />
        <Fill pts={[R, P, Q]} color={C.green} opacity={1} fo={0.45} />
        <Fill pts={[R, c1, P]} color={T1} opacity={o1} fo={0.35} />
        <Fill pts={[P, c2, Q]} color={T2} opacity={o2} fo={0.35} />
        <Fill pts={[Q, c3, R]} color={T3} opacity={o3} fo={0.35} />
        <Poly pts={box} color={C.red} width={8} dashed opacity={ease(f, w(0, 'box'), 14)} />
        <Dot p={R} r={11} color={C.green} />
        <Dot p={P} r={11} color={C.green} />
        <Dot p={Q} r={11} color={C.green} />
        <Lab p={add(R, GRID_OFF.R[0], GRID_OFF.R[1])} text="R" />
        <Lab p={add(P, GRID_OFF.P[0], GRID_OFF.P[1])} text="P" />
        <Lab p={add(Q, GRID_OFF.Q[0], GRID_OFF.Q[1])} text="Q" />
        <Lab p={[(box[2][0] + box[3][0]) / 2, box[0][1] - 36]} text="8" color={C.red} opacity={ease(f, w(0, 'eight'), 10)} />
        <Lab p={[box[1][0] + 46, (box[1][1] + box[2][1]) / 2]} text="8" color={C.red} opacity={ease(f, w(0, 'eight', 1), 10)} />
        <Lab p={add(cen([R, c1, P]), 0, 0)} text="8" color={T1} opacity={o1} />
        <Lab p={add(cen([P, c2, Q]), 12, 6)} text="6" color={T2} opacity={o2} />
        <Lab p={add(cen([Q, c3, R]), 36, -24)} text="24" color={T3} opacity={o3} />
        <Lab p={add(cen([R, P, Q]), 0, 4)} text="26" color={C.green} opacity={ease(f, w(1, 'twenty', 1), 10)} size={56} />
        <Lab p={[g.B[0] + 6.5 * U, g.B[1] + 44]} text="13" color={C.muted} opacity={ease(f, w(2, 'thirteen'), 10)} />
        <Lab p={[g.B[0] - 60, g.B[1] - 6.5 * U]} text="13" color={C.muted} opacity={ease(f, w(2, 'thirteen'), 10)} />
      </Stage>
      <Parts x={PG} y={105} size={56} out={rowsOut} parts={[['8\\times 8', w(0, 'eight')], ['= 64', w(0, 'sixty')]]} />
      <Parts x={PG} y={190} size={56} out={rowsOut} parts={[['64', w(1, 'cut')], ['-\\,8', w(1, 'eight')], ['-\\,6', w(1, 'six')], ['-\\,24', w(1, 'twenty')], ['= 26', w(1, 'twenty', 1)]]} gap={14} />
      <Parts x={PG} y={300} size={56} out={at(scene, 2, 0)} gap={34} parts={[['\\dfrac{2\\cdot 8}{2} = 8', w(1, 'eight'), T1], ['\\dfrac{6\\cdot 2}{2} = 6', w(1, 'six'), T2], ['\\dfrac{8\\cdot 6}{2} = 24', w(1, 'twenty'), T3]]} />
      <Parts x={PG} y={295} size={56} out={rowsOut} parts={[['\\text{whole} = \\dfrac{13^2}{2}', w(2, 'half')], ['= \\dfrac{169}{2}', w(2, 'squared', 0, 14)]]} />
      <Parts x={PG} y={465} size={56} out={rowsOut} parts={[['\\dfrac{26}{169/2}', w(2, 'double')], ['= \\dfrac{52}{169}', w(2, 'fifty')], ['= \\dfrac{4}{13}', w(3, 'four')]]} gap={14} />
      <Parts x={PG} y={640} size={60} color={C.green} out={rowsOut} parts={[['\\dfrac{4}{13}', w(3, 'four', 1)], ['\\cdot 65', w(3, 'sixty')], ['= 4\\cdot 5', w(3, 'is')], ['= 20', w(3, 'twenty')]]} gap={14} />
      <ChimeAt start={lineEnd(scene, 3)} />
      <div style={{ position: 'absolute', left: PG, top: 360, width: 820, background: C.card, borderRadius: 28, padding: '18px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 800, lineHeight: 1.4, ...fadeUp(f, w(4, 'when')) }}>
        <span style={{ color: T1 }}>seesaw:</span> fast
        <br />
        <span style={{ color: C.primary }}>grid:</span> always works
      </div>
    </>
  );
};

// ---- traps ----

const Trap: React.FC<{ x: number; y: number; w?: number; start: number; title: string; children?: React.ReactNode }> = ({ x, y, w = 780, start, title, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 26, border: `5px solid ${C.red}`, boxShadow: '0 6px 24px rgba(239,67,67,0.12)', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 52, fontWeight: 900, color: C.red }}>{title}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const abp = ease(f, w(0, 'one', 0), 14) * (1 - ease(f, at(scene, 1, 0), 10));
  const l2 = ease(f, at(scene, 2, 0), 10) * (1 - ease(f, at(scene, 3, 0), 10));
  const l3 = ease(f, at(scene, 3, 0), 10);
  return (
    <>
      <Stage>
        <Fill pts={t.ABP} color={C.red} opacity={abp} fo={0.16} />
        <Fill pts={t.BCQ} color={C.red} opacity={l3} fo={0.14} />
        <Fill pts={t.CAR} color={C.red} opacity={l3} fo={0.14} />
        <Fill pts={t.ABP} color={C.red} opacity={l3} fo={0.14} />
        <Fig g={g} pts={0} area={0} />
        <Ticks g={g} />
        <Poly pts={t.ABP} color={C.red} width={8} dashed opacity={abp} />
        <Ln a={g.A} b={g.D} color={T1} width={12} opacity={l2} />
        <StepTicks a={g.A} b={g.D} n={13} opacity={l2} color={C.ink} />
        <Dot p={g.P} r={13} color={C.green} opacity={l2} />
        <Tag pts={t.ABP} text="15" color={C.red} opacity={abp + l3} at={TAGS.ABP} />
        <Tag pts={t.BCQ} text="15" color={C.red} opacity={l3} at={TAGS.BCQ} />
        <Tag pts={t.CAR} text="15" color={C.red} opacity={l3} at={TAGS.CAR} />
      </Stage>
      <Trap x={PANEL} y={100} start={w(0, 'fifteen', 0, -6)} title="B: 15">
        <Tex tex={'[ABP] = 15'} size={56} />
      </Trap>
      <Trap x={PANEL} y={228} start={w(1, 'twenty', 0, -6)} title="E: 26">
        <span style={{ ...fadeUp(f, w(1, 'forgot')), fontSize: 48, fontWeight: 700, color: C.muted }}>grid area, not scaled</span>
      </Trap>
      <Trap x={PANEL} y={343} start={w(2, 'thirteen', 0, -6)} title="A: 13">
        <Tex tex={'1+12 = 13'} size={56} />
      </Trap>
      <Text x={PANEL + 30} y={454} w={780} size={48} weight={700} color={C.muted} style={fadeUp(f, w(2, 'weight', 1))}>
        a weight, not an area
      </Text>
      <Trap x={PANEL} y={530} start={w(3, 'twenty', 0, -6)} title="D: 25" />
      <Parts x={PANEL + 30} y={640} size={56} parts={[['65-25 = 40', w(3, 'forty')]]} />
      <Parts x={PANEL + 30} y={722} size={56} color={C.red} parts={[['15+15+15 = 45', w(3, 'forty', 1)]]} />
    </>
  );
};

// ---- variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VARI;
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, nth);
  const PV = 1160;
  const t5 = ease(f, w(1, 'one'), 14);
  return (
    <>
      <Stage>
        <Fig g={g} pts={0} pqr={t5} />
        <Ticks g={g} n={5} />
        <Lab p={cen([g.P, g.Q, g.R])} text="?" color={C.green} size={60} opacity={t5} />
      </Stage>
      <Text x={PV} y={150} w={700} size={48} weight={900} color={C.muted} style={fadeUp(f, w(0, 'your'))}>
        Your turn
      </Text>
      <Check x={PV} y={250} start={w(0, 'area')}>
        <Tex tex={'\\text{area} = 105'} size={56} />
      </Check>
      <Check x={PV} y={370} start={w(1, 'b')}>
        <Tex tex={'BD:DC = 1:4'} size={56} />
      </Check>
      <Check x={PV} y={480} start={w(1, 'c')}>
        <Tex tex={'CE:EA = 1:4'} size={56} />
      </Check>
      <Check x={PV} y={590} start={w(1, 'a', 1)}>
        <Tex tex={'AF:FB = 1:4'} size={56} />
      </Check>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VARI;
  const t = tri(g);
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, nth, off);
  const e = (i: number, p: string, nth = 0) => ease(f, w(i, p, nth), 10);
  const fin = lineEnd(scene, 3);
  const a1 = ease(f, w(2, 'twenty'), 12);
  const a2 = ease(f, w(2, 'repeats'), 12);
  const a3 = ease(f, w(2, 'corners'), 12);
  const PV = 1180;
  return (
    <>
      <Stage>
        <Fill pts={t.ABP} color={T1} opacity={a1} fo={0.32} />
        <Fill pts={t.BCQ} color={T2} opacity={a2} fo={0.32} />
        <Fill pts={t.CAR} color={T3} opacity={a3} fo={0.32} />
        <Fig g={g} pts={0} pqr={1} />
        <Ticks g={g} n={5} />
        <Badges
          g={g}
          color={T1}
          items={[
            { k: 'A', v: '1', o: e(0, 'one') },
            { k: 'C', v: '4', o: e(0, 'four') },
            { k: 'B', v: '16', o: e(0, 'sixteen') },
            { k: 'D', v: '20', o: e(0, 'twenty') },
          ]}
        />
        <Dot p={g.P} r={9} color={C.green} opacity={e(1, 'p')} />
        <Lab p={add(g.P, -42, -36)} text="P" opacity={e(1, 'p')} />
        <Tag pts={t.ABP} text="20" color={T1} opacity={a1} at={add(cen(t.ABP), -28, 30)} />
        <Tag pts={t.BCQ} text="20" color={T2} opacity={a2} at={add(cen(t.BCQ), -20, -14)} />
        <Tag pts={t.CAR} text="20" color={T3} opacity={a3} at={add(cen(t.CAR), -14, 0)} />
        <Lab p={cen([g.P, g.Q, g.R])} text="45" color={C.green} size={54} opacity={e(3, 'forty')} />
      </Stage>
      <Parts x={PV} y={100} size={56} parts={[['D = 16+4', w(0, 'carries')], ['= 20', w(0, 'twenty')]]} />
      <Parts x={PV} y={190} size={56} color={T1} parts={[['AP = \\dfrac{20}{21}\\,AD', w(1, 'twenty')]]} />
      <Parts x={PV} y={355} size={56} parts={[['[ABD] = \\dfrac15', w(1, 'one')], ['\\cdot 105', w(1, 'whole')], ['= 21', w(1, 'twenty one', 1)]]} />
      <Parts x={PV} y={520} size={56} parts={[['[ABP] = \\dfrac{20}{21}\\cdot 21', w(2, 'twenty', 0, -6)], ['= 20', w(2, 'twenty', 0, 10)]]} />
      <Parts x={PV + 30} y={725} size={58} color={C.green} parts={[['105 - 3\\cdot 20', w(3, 'one')], ['= 45', w(3, 'forty')]]} />
      <ChimeAt start={fin} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 1, 0));
  const chain: [string, string, number][] = [['seesaw weights', T1, wf(scene, 0, 'seesaw')], ['where the lines cut', T2, wf(scene, 0, 'split')], ['areas', C.primary, wf(scene, 0, 'areas')]];
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1680, height: 620, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 40, fontSize: 48, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 120, width: 1540, fontSize: 56, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, wf(scene, 0, 'remember')) }}>
          A seesaw shows where crossing lines split each other, and those splits give the areas.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 400, display: 'flex', alignItems: 'center', gap: 30 }}>
          {chain.map(([tt, col, st], i) => (
            <div key={tt} style={{ display: 'flex', alignItems: 'center', gap: 30, ...fadeUp(f, st) }}>
              {i > 0 && <span style={{ fontSize: 60, fontWeight: 900, color: C.muted }}>→</span>}
              <span style={{ background: col, color: '#fff', borderRadius: 999, padding: '12px 36px', fontSize: 52, fontWeight: 900 }}>{tt}</span>
            </div>
          ))}
        </div>
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(
    false,
    <>
      Area 65. <NW>BD : DC = 1 : 3</NW>, <NW>CE : EA = 1 : 3</NW>, <NW>AF : FB = 1 : 3</NW>. Shaded area?
    </>,
  ),
  'sol1-plan': Plan,
  'sol1-seesaw': SeesawScene,
  'sol1-abp': Abp,
  'sol1-others': Others,
  'sol1-answer': SolAnswer,
  'sol2-shape': Shape,
  'sol2-walk': Walk,
  'sol2-box': BoxS,
  traps: Traps,
  variant: Variant,
  try2: makePause(true, 'Area 105. Every side is cut 1 : 4 going around. Find the middle triangle.'),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-28-three-quarter-slices-middle-thumb`): the triangle with three cevians, the shaded middle, quarter ticks and "65"; no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Guess the', <span style={{ color: C.red }}>Middle</span>]}>
    <svg viewBox="90 70 1010 760" style={{ width: '100%', height: '100%' }}>
      <Fig g={MAIN} k={1.5} pts={0} lab={0} area={1} />
      <Ticks g={MAIN} len={22} />
    </svg>
  </ThumbFrame>
);
