import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Confetti, Mark, Text } from '../../lib/ui';

export const SLUG = '2026-11-30-three-cevians-middle';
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
/** d = BD/BC, e = CE/CA, f = AF/AB. */
const build = (A: Pt, B: Pt, C2: Pt, d = 1 / 2, e = 1 / 3, f = 1 / 4): G => {
  const D = lerp(B, C2, d);
  const E = lerp(C2, A, e);
  const F = lerp(A, B, f);
  return { A, B, C: C2, D, E, F, P: isect(A, D, B, E), Q: isect(B, E, C2, F), R: isect(C2, F, A, D) };
};
const mixG = (g1: G, g2: G, t: number): G => Object.fromEntries(KEYS.map((k) => [k, lerp(g1[k], g2[k], t)])) as G;

const DY = 50;
// the bank figure x3.4 (offset 60,20), moved down 50 px so the chapter pill never touches A
const MAIN = build([400, 122 + DY], [196, 700 + DY], [1012, 700 + DY]);
// Solution 2 grid: px = (180 + 32x, 780 - 32y)
const GRID = build([180, 140], [180, 780], [500, 780]);
const VARI = build([520, 200], [200, 750], [960, 750], 1 / 3, 1 / 3, 1 / 3);

const PANEL = 1080;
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
const sideLab = (a: Pt, b: Pt, t: number, inside: Pt, off = 52): Pt => {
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

const LAB_OFF: Record<string, Pt> = { A: [0, -44], B: [-40, 30], C: [40, 30], D: [0, 48], E: [46, -8], F: [-46, -6], P: [46, 30], Q: [-26, -54], R: [-72, 26] };
const GRID_OFF: Record<string, Pt> = { A: [55, 12], B: [-40, 30], C: [40, 30], D: [0, 40], E: [46, -8], F: [-46, -6], P: [46, 30], Q: [86, 24], R: [50, -26] };
const BADGE_OFF: Record<string, Pt> = { A: [-78, -8], B: [-84, -26], C: [80, -26], D: [84, 56], E: [108, -8], F: [-116, -6] };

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
};

/** Base figure: outline, D, E, F, the three cevians, P Q R and the shaded middle triangle. */
const Fig: React.FC<FigP> = ({ g, off = LAB_OFF, k = 1, draw = 1, lab = 1, d = 1, e = 1, f = 1, ad = 1, be = 1, cf = 1, pqr = 1, pts = 1, area = 0, areaText = '120' }) => {
  const L = (key: keyof G, text: string, o: number, color = C.ink) => <Lab p={add(g[key], off[key][0] * k, off[key][1] * k)} text={text} opacity={o} color={color} size={52 * k} />;
  const leader = off.Q[0] > 70;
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
      {pts > 0 && leader && <Ln a={g.Q} b={add(g.Q, off.Q[0] - 36, off.Q[1] - 14)} width={3} opacity={pts} color={C.muted} />}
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
      {area > 0 && <Lab p={add(g.A, 0, 258 * k)} text={areaText} size={50 * k} color={C.muted} opacity={area} />}
    </>
  );
};

/** Side ticks: midpoint of BC, thirds of CA (from C), quarters of AB (from A). `thirdsAll` = thirds on every side (variant). */
const Ticks: React.FC<{ g: G; mid?: number; thr?: number; qtr?: number; all?: number; color?: string; len?: number }> = ({ g, mid = 1, thr = 1, qtr = 1, all = 0, color = C.ink, len = 15 }) => (
  <>
    <Tk a={g.B} b={g.D} t={0.5} opacity={mid} color={color} len={len} />
    <Tk a={g.D} b={g.C} t={0.5} opacity={mid} color={color} len={len} />
    {[1 / 3, 2 / 3].map((t) => (
      <Tk key={`c${t}`} a={g.C} b={g.A} t={t} opacity={thr} color={color} len={len} />
    ))}
    {[1 / 4, 2 / 4, 3 / 4].map((t) => (
      <Tk key={`a${t}`} a={g.A} b={g.B} t={t} opacity={qtr} color={color} len={len} />
    ))}
    {[1 / 3, 2 / 3].map((t) => (
      <g key={`v${t}`}>
        <Tk a={g.B} b={g.C} t={t} opacity={all} color={color} len={len} />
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

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PANEL, size = 54, color = C.ink, out }) => {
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

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const aef = bump(f, at(scene, 1, 0.12), 80);
  const q = fadeUp(f, 4);
  return (
    <>
      <Stage>
        <Fig g={g} />
        <Ticks g={g} />
        <Poly pts={[g.A, g.E, g.F]} color={C.red} width={9} dashed opacity={aef} />
        <XMark at={[1700, 300]} size={70} opacity={ease(f, at(scene, 0, 0.6), 8)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1180, top: 290, background: C.card, borderRadius: 40, padding: '0 56px', fontSize: 210, fontWeight: 900, color: C.red, border: `8px solid ${C.red}`, boxShadow: '0 10px 40px rgba(239,67,67,0.18)', ...q }}>20?</div>
    </>
  );
};

const CHOICES = ['8', '10', '12', '15', '20'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const tk = ease(f, at(scene, 2, 0.15), 10);
  const tkE = ease(f, at(scene, 2, 0.55), 10);
  const tkF = ease(f, at(scene, 3, 0.2), 10);
  const tkAB = ease(f, at(scene, 3, 0.35), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: PANEL - 20, top: 110, width: 800, background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: 40, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        Triangle ABC has <Mark on={at(scene, 1, 0.4)}>area 120</Mark>. <Mark on={at(scene, 2, 0.15)}>D is the midpoint of BC.</Mark> <Mark on={at(scene, 2, 0.55)}>E is on CA, with <span style={{ whiteSpace: 'nowrap' }}>CE : EA = 1 : 2.</span></Mark> <Mark on={at(scene, 3, 0.3)}>F is on AB, with <span style={{ whiteSpace: 'nowrap' }}>AF : FB = 1 : 3.</span></Mark> AD, BE and CF cross and make a small shaded triangle. <Mark on={at(scene, 4, 0.6)}>What is its area?</Mark>
      </div>
      <div style={{ position: 'absolute', left: PANEL - 20, top: 640, display: 'flex', gap: 14 }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, at(scene, 4, 0.75 + i * 0.04), 10), background: C.card, borderRadius: 18, padding: '10px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 40, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
      <Stage>
        <Fig g={g} draw={ease(f, 6, 20)} d={tk} e={tkE} f={tkF} ad={ease(f, at(scene, 4, 0.1), 18)} be={ease(f, at(scene, 4, 0.22), 18)} cf={ease(f, at(scene, 4, 0.34), 18)} pqr={ease(f, at(scene, 4, 0.62), 16)} pts={0} area={ease(f, at(scene, 1, 0.5), 10)} />
        <Ticks g={g} mid={tk} thr={tkE} qtr={tkF} />
        <Lab p={sideLab(g.C, g.A, 1 / 6, g.B)} text="1" color={C.violet} opacity={tkE} />
        <Lab p={sideLab(g.C, g.A, 2 / 3, g.B)} text="2" color={C.violet} opacity={tkE} />
        <Lab p={sideLab(g.A, g.B, 1 / 8, g.C)} text="1" color={C.violet} opacity={tkAB} />
        <Lab p={sideLab(g.A, g.B, 5 / 8, g.C)} text="3" color={C.violet} opacity={tkAB} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const hMid = bump(f, at(scene, 0, 0.05), 60);
  const hE = bump(f, at(scene, 0, 0.5), 70);
  const hF = bump(f, at(scene, 1, 0.02), 60);
  return (
    <>
      <Stage>
        <Fig g={g} area={1} pts={0} />
        <Ticks g={g} />
        <Ln a={g.B} b={g.C} color={C.primary} width={11} opacity={hMid} />
        <Ln a={g.C} b={g.E} color={C.primary} width={11} opacity={hE} />
        <Ln a={g.A} b={g.F} color={C.primary} width={11} opacity={hF} />
        <Lab p={sideLab(g.C, g.A, 1 / 6, g.B)} text="1" color={C.violet} />
        <Lab p={sideLab(g.C, g.A, 2 / 3, g.B)} text="2" color={C.violet} />
        <Lab p={sideLab(g.A, g.B, 1 / 8, g.C)} text="1" color={C.violet} />
        <Lab p={sideLab(g.A, g.B, 5 / 8, g.C)} text="3" color={C.violet} />
      </Stage>
      <Text x={PANEL} y={120} w={800} size={44} weight={900} color={C.muted} style={fadeUp(f, at(scene, 0, 0.02))}>
        What we know
      </Text>
      <Check x={PANEL} y={200} start={at(scene, 0, 0.05)}>
        <Tex tex={'BD = DC'} size={54} />
      </Check>
      <Check x={PANEL} y={310} start={at(scene, 0, 0.5)}>
        <Tex tex={'CE = \\dfrac13\\,CA'} size={54} />
      </Check>
      <Check x={PANEL} y={470} start={at(scene, 1, 0.02)}>
        <Tex tex={'AF = \\dfrac14\\,AB'} size={54} />
      </Check>
      <Chip x={PANEL} y={640} start={at(scene, 1, 0.6)} color={C.green}>
        <Tex tex={'\\text{shaded} = \\,?'} size={56} />
      </Chip>
    </>
  );
};

const NW: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;

const makePause = (vari: boolean, prompt: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const g = vari ? VARI : MAIN;
  return (
    <>
      <Stage>
        <Fig g={g} pts={0} area={vari ? 0 : 1} areaText="120" />
        <Ticks g={g} mid={vari ? 0 : 1} thr={vari ? 0 : 1} qtr={vari ? 0 : 1} all={vari ? 1 : 0} />
        {vari && <Lab p={cen([g.P, g.Q, g.R])} text="?" color={C.green} size={44} />}
      </Stage>
      <Text x={PANEL + 40} y={110} w={800} size={42} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={1500} y={570} tick={TICK} />
    </>
  );
};

const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const a1 = ease(f, at(scene, 1, 0.1), 14);
  const a2 = ease(f, at(scene, 1, 0.4), 14);
  const a3 = ease(f, at(scene, 1, 0.7), 14);
  const pulse = 1 + 0.4 * bump(f, at(scene, 2, 0.1), 60);
  return (
    <>
      <Stage>
        <Fill pts={t.ABP} color={T1} opacity={a1} fo={0.3 * pulse} />
        <Fill pts={t.BCQ} color={T2} opacity={a2} fo={0.3 * pulse} />
        <Fill pts={t.CAR} color={T3} opacity={a3} fo={0.3 * pulse} />
        <Fig g={g} pts={ease(f, at(scene, 0, 0.35), 10)} pqr={1} />
        <Ticks g={g} />
      </Stage>
      <Eq y={130} start={at(scene, 2, 0.25)} size={54} tex={'[ABP]+[BCQ]+[CAR]'} />
      <Eq y={225} start={at(scene, 2, 0.4)} size={54} tex={'\\;+\\,[PQR] = 120'} />
      <Eq y={380} start={at(scene, 3, 0.2)} size={54} color={C.green} tex={'\\text{shaded} = 120'} />
      <Eq y={475} start={at(scene, 3, 0.45)} size={54} color={C.green} tex={'-[ABP]-[BCQ]-[CAR]'} />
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

const Abp: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const L = (i: number, x = 0) => at(scene, i, x);
  const e5 = ease(f, L(5, 0.05), 14);
  const rowsOut = L(5, 0.02);
  return (
    <>
      <Stage>
        <Fill pts={[g.A, g.B, g.D]} color={T2} opacity={e5} fo={0.18} stroke={0} />
        <Fill pts={t.ABP} color={T1} opacity={e5} fo={0.34} />
        <Fig g={g} pts={1} pqr={0.5} />
        <Ticks g={g} />
        <Ln a={g.A} b={g.D} color={T1} width={12} p={ease(f, L(0, 0.35), 16)} />
        <Ln a={g.A} b={g.D} color={C.ink} width={14} opacity={e5} />
        {/* line 2: E balances C (1 piece) against A (2 pieces) */}
        <Ln a={g.C} b={g.E} color={T1} width={12} opacity={ease(f, L(2, 0.2), 10) * (1 - ease(f, L(3, 0.1), 10))} />
        <Ln a={g.E} b={g.A} color={C.violet} width={12} dashed opacity={ease(f, L(2, 0.35), 10) * (1 - ease(f, L(3, 0.1), 10))} />
        <Lab p={sideLab(g.C, g.A, 1 / 6, g.B)} text="1" color={C.ink} opacity={ease(f, L(2, 0.2), 10)} />
        <Lab p={sideLab(g.C, g.A, 2 / 3, g.B)} text="2" color={C.ink} opacity={ease(f, L(2, 0.35), 10)} />
        <Badges g={g} color={T1} items={[{ k: 'B', v: '2', o: ease(f, L(1, 0.45), 10) }, { k: 'C', v: '2', o: ease(f, L(1, 0.7), 10) }, { k: 'A', v: '1', o: ease(f, L(3, 0.2), 10) }, { k: 'D', v: '4', o: ease(f, L(3, 0.55), 10) }]} />
        {/* line 4: AD in five equal parts */}
        <StepTicks a={g.A} b={g.D} n={5} opacity={ease(f, L(4, 0.1), 10)} color={C.ink} />
        <Lab p={add(lerp(g.A, g.D, 0.3), 45, 0)} text="4" color={C.ink} opacity={ease(f, L(4, 0.3), 10)} />
        <Lab p={add(lerp(g.P, g.D, 0.5), -40, 0)} text="1" color={C.ink} opacity={ease(f, L(4, 0.45), 10)} />
        <Tag pts={t.ABP} text="48" color={T1} opacity={ease(f, L(6, 0.55), 10)} at={[350, 610]} />
      </Stage>
      <Eq y={130} start={L(2, 0.7)} out={rowsOut} tex={'C = 2\\times A'} />
      <Eq y={230} start={L(3, 0.6)} out={rowsOut} tex={'D = 2+2 = 4'} />
      <Eq y={330} start={L(4, 0.15)} out={rowsOut} color={T1} tex={'AP:PD = 4:1'} />
      <Eq y={430} start={L(4, 0.55)} out={rowsOut} color={T1} tex={'AP = \\dfrac45\\,AD'} />
      <Eq y={130} start={L(5, 0.3)} size={50} tex={'\\dfrac{[ABP]}{[ABD]} = \\dfrac{AP}{AD}'} />
      <Eq y={300} start={L(6, 0.1)} tex={'[ABD] = \\dfrac12\\cdot 120 = 60'} />
      <Eq y={460} start={L(6, 0.45)} color={T1} tex={'[ABP] = \\dfrac45\\cdot 60 = 48'} />
    </>
  );
};

const Bcq: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const L = (i: number, x = 0) => at(scene, i, x);
  const e4 = ease(f, L(4, 0.05), 14);
  const rowsOut = L(4, 0.02);
  return (
    <>
      <Stage>
        <Fill pts={[g.B, g.C, g.E]} color={T2} opacity={e4} fo={0.16} />
        <Fill pts={t.BCQ} color={T2} opacity={e4} fo={0.38} />
        <Fill pts={t.ABP} color={T1} opacity={0.0} />
        <Fig g={g} pts={1} pqr={0.5} />
        <Ticks g={g} />
        <Ln a={g.B} b={g.E} color={T2} width={12} p={ease(f, L(0, 0.4), 16)} />
        <Ln a={g.B} b={g.E} color={C.ink} width={14} opacity={e4} />
        <Lab p={sideLab(g.A, g.B, 1 / 8, g.C)} text="1" color={C.ink} opacity={ease(f, L(1, 0.15), 10)} />
        <Lab p={sideLab(g.A, g.B, 5 / 8, g.C)} text="3" color={C.ink} opacity={ease(f, L(1, 0.3), 10)} />
        <Badges g={g} color={T2} items={[{ k: 'A', v: '3', o: ease(f, L(1, 0.5), 10) }, { k: 'B', v: '1', o: ease(f, L(1, 0.75), 10) }, { k: 'C', v: '6', o: ease(f, L(2, 0.5), 10) }, { k: 'E', v: '9', o: ease(f, L(3, 0.4), 10) }]} />
        <StepTicks a={g.B} b={g.E} n={10} opacity={ease(f, L(3, 0.45), 10)} />
        <Lab p={add(lerp(g.B, g.Q, 0.5), -6, -40)} text="9" color={C.ink} opacity={ease(f, L(3, 0.65), 10)} />
        <Lab p={add(lerp(g.Q, g.E, 0.5), 20, 40)} text="1" color={C.ink} opacity={ease(f, L(3, 0.75), 10)} />
        <Tag pts={t.BCQ} text="36" color={T2} opacity={ease(f, L(4, 0.6), 10)} at={[730, 690]} />
      </Stage>
      <Chip x={PANEL} y={120} start={L(0, 0.3)} out={rowsOut} color={T2} size={46}>
        fresh weights for BE
      </Chip>
      <Eq y={250} start={L(1, 0.5)} out={rowsOut} tex={'A = 3,\\; B = 1'} />
      <Eq y={350} start={L(2, 0.5)} out={rowsOut} tex={'C = 2\\times A = 6'} />
      <Eq y={450} start={L(3, 0.35)} out={rowsOut} tex={'E = 3+6 = 9'} />
      <Eq y={550} start={L(3, 0.6)} out={rowsOut} color={T2} tex={'BQ:QE = 9:1'} />
      <Eq y={130} start={L(4, 0.2)} tex={'[BCE] = \\dfrac13\\cdot 120 = 40'} />
      <Eq y={290} start={L(4, 0.55)} color={T2} tex={'[BCQ] = \\dfrac{9}{10}\\cdot 40 = 36'} />
    </>
  );
};

const Car: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const L = (i: number, x = 0) => at(scene, i, x);
  const e3 = ease(f, L(3, 0.05), 14);
  const rowsOut = L(3, 0.02);
  return (
    <>
      <Stage>
        <Fill pts={[g.C, g.A, g.F]} color={T3} opacity={e3} fo={0.16} />
        <Fill pts={t.CAR} color={T3} opacity={e3} fo={0.38} />
        <Fig g={g} pts={1} pqr={0.5} />
        <Ticks g={g} />
        <Ln a={g.C} b={g.F} color={T3} width={12} p={ease(f, L(0, 0.4), 16)} />
        <Ln a={g.C} b={g.F} color={C.ink} width={14} opacity={e3} />
        <Badges g={g} color={T3} items={[{ k: 'B', v: '1', o: ease(f, L(1, 0.15), 10) }, { k: 'C', v: '1', o: ease(f, L(1, 0.3), 10) }, { k: 'A', v: '3', o: ease(f, L(1, 0.5), 10) }, { k: 'F', v: '4', o: ease(f, L(1, 0.8), 10) }]} />
        <StepTicks a={g.C} b={g.F} n={5} opacity={ease(f, L(2, 0.2), 10)} />
        <Lab p={add(lerp(g.C, g.R, 0.5), 36, 36)} text="4" color={C.ink} opacity={ease(f, L(2, 0.5), 10)} />
        <Lab p={add(lerp(g.R, g.F, 0.5), -10, -44)} text="1" color={C.ink} opacity={ease(f, L(2, 0.65), 10)} />
        <Tag pts={t.CAR} text="24" color={T3} opacity={ease(f, L(3, 0.65), 10)} at={[g.R[0] + 120, g.R[1] - 10]} />
      </Stage>
      <Chip x={PANEL} y={120} start={L(0, 0.3)} out={rowsOut} color={T3} size={46}>
        fresh weights for CF
      </Chip>
      <Eq y={250} start={L(1, 0.2)} out={rowsOut} tex={'B = C = 1'} />
      <Eq y={350} start={L(1, 0.5)} out={rowsOut} tex={'A = 3'} />
      <Eq y={450} start={L(1, 0.8)} out={rowsOut} tex={'F = 3+1 = 4'} />
      <Eq y={550} start={L(2, 0.3)} out={rowsOut} color={T3} tex={'CR:RF = 4:1'} />
      <Eq y={130} start={L(3, 0.2)} tex={'[CAF] = \\dfrac14\\cdot 120 = 30'} />
      <Eq y={290} start={L(3, 0.55)} color={T3} tex={'[CAR] = \\dfrac45\\cdot 30 = 24'} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const fin = at(scene, 1, 0.85);
  const terms: [string, number, string][] = [['120', 0.05, C.ink], ['-\\,48', 0.3, T1], ['-\\,36', 0.55, T2], ['-\\,24', 0.8, T3]];
  const s12 = fadeUp(f, at(scene, 1, 0.4));
  const glow = 1 + bump(f, at(scene, 1, 0.4), 90);
  return (
    <>
      <Stage>
        <Fill pts={t.ABP} color={T1} opacity={0.3} fo={0.3} />
        <Fill pts={t.BCQ} color={T2} opacity={0.3} fo={0.3} />
        <Fill pts={t.CAR} color={T3} opacity={0.3} fo={0.3} />
        <Fig g={g} pts={1} pqr={0.9} />
        <Fill pts={[g.P, g.Q, g.R]} color={C.green} opacity={0.5 * (glow - 1)} fo={0.6} stroke={8} />
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 270, display: 'flex', gap: 18, alignItems: 'center', whiteSpace: 'nowrap' }}>
        {terms.map(([tex, t0, col]) => (
          <div key={tex} style={fadeUp(f, at(scene, 0, t0))}>
            <Tex tex={tex} size={62} color={col} />
          </div>
        ))}
        <div style={s12}>
          <Tex tex={'= 12'} size={62} color={C.green} />
        </div>
      </div>
      <Chip x={PANEL + 80} y={470} start={fin} color={C.green} size={100}>
        <span style={{ color: C.green }}>C: 12</span>
      </Chip>
      <ChimeAt start={fin} />
      <Confetti x={1400} y={540} start={fin} seed={5} />
    </>
  );
};

// ---- Solution 2 ----

const GridLines: React.FC<{ opacity: number }> = ({ opacity }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} stroke={C.line} strokeWidth={2}>
      {range(11).map((i) => (
        <line key={`x${i}`} x1={180 + 32 * i} y1={140} x2={180 + 32 * i} y2={780} />
      ))}
      {range(21).map((i) => (
        <line key={`y${i}`} x1={180} y1={140 + 32 * i} x2={500} y2={140 + 32 * i} />
      ))}
    </g>
  );

const Shape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, x = 0) => at(scene, i, x);
  const m = ease(f, L(1, 0.2), Math.round(scene.lines[1].frames * 0.65));
  const g = mixG(MAIN, GRID, m);
  const gridOp = ease(f, L(3, 0.1), 14);
  const tkOp = 1 - ease(f, L(1, 0.15), 8);
  const off = m > 0.98 ? GRID_OFF : LAB_OFF;
  return (
    <>
      <Stage>
        <GridLines opacity={gridOp} />
        <Fig g={g} off={off} pts={m > 0.5 ? 0 : 1} area={1 - ease(f, L(1, 0.1), 8)} />
        <Ticks g={g} mid={tkOp} thr={tkOp} qtr={tkOp} />
        <Lab p={add(GRID.B, -40, 30)} text="" opacity={0} />
      </Stage>
      <Text x={720} y={170} w={1100} size={48} weight={800} style={fadeUp(f, L(2, 0.1))}>
        Stretch or slant it: every area changes by the same factor.
      </Text>
      <Text x={720} y={310} w={1100} size={48} weight={800} color={C.primary} style={fadeUp(f, L(2, 0.55))}>
        So shaded : whole is the same for ANY triangle with these ratios.
      </Text>
      <Eq x={720} y={470} start={L(3, 0.45)} size={52} tex={'B(0,0),\\quad C(10,0),\\quad A(0,20)'} />
      <Eq x={720} y={600} start={L(4, 0.3)} size={56} color={C.green} tex={'\\text{area} = \\dfrac12\\cdot 10\\cdot 20 = 100'} />
    </>
  );
};

const Ring: React.FC<{ p: Pt; color: string; opacity: number }> = ({ p, color, opacity }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={22} fill="none" stroke={color} strokeWidth={6} opacity={opacity} />;

const Lines2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GRID;
  const L = (i: number, x = 0) => at(scene, i, x);
  const rowsOut = L(3, 0.02);
  const pop = (i: number, x: number) => ease(f, L(i, x), 8);
  return (
    <>
      <Stage>
        <GridLines opacity={1} />
        <Fig g={g} off={GRID_OFF} pts={0} pqr={0} />
        <Ring p={g.D} color={T1} opacity={bump(f, L(0, 0.05), 80)} />
        <Ring p={g.F} color={T1} opacity={bump(f, L(0, 0.5), 80)} />
        <Ring p={g.E} color={C.ink} opacity={bump(f, L(1, 0.1), 80)} />
        <Ln a={g.B} b={g.E} color={C.ink} width={9} opacity={ease(f, L(1, 0.35), 10)} />
        <Ln a={g.A} b={g.D} color={T1} width={9} opacity={ease(f, L(2, 0.05), 10)} />
        <Ln a={g.C} b={g.F} color={T2} width={9} opacity={ease(f, L(2, 0.5), 10)} />
        <Fill pts={[g.P, g.Q, g.R]} color={C.green} opacity={pop(3, 0.78)} fo={0.4} />
        <Dot p={g.P} r={14} color={C.green} opacity={pop(3, 0.1)} />
        <Dot p={g.Q} r={14} color={C.green} opacity={pop(3, 0.42)} />
        <Dot p={g.R} r={14} color={C.green} opacity={pop(3, 0.72)} />
        <Lab p={add(g.P, 46, 30)} text="P" opacity={pop(3, 0.1)} />
        <Lab p={add(g.Q, 86, 24)} text="Q" opacity={pop(3, 0.42)} />
        <Ln a={g.Q} b={add(g.Q, 50, 10)} width={3} color={C.muted} opacity={pop(3, 0.42)} />
        <Lab p={add(g.R, 50, -26)} text="R" opacity={pop(3, 0.72)} />
      </Stage>
      <Eq x={720} y={130} start={L(0, 0.05)} out={rowsOut} tex={'D(5,0),\\quad F(0,15)'} />
      <Eq x={720} y={230} start={L(1, 0.1)} out={rowsOut} size={50} tex={'E\\left(\\dfrac{20}{3},\\dfrac{20}{3}\\right),\\quad BE:\\ y = x'} />
      <Eq x={720} y={400} start={L(2, 0.05)} out={rowsOut} color={T1} tex={'AD:\\ y = 20-4x'} />
      <Eq x={720} y={500} start={L(2, 0.5)} out={rowsOut} color={T2} tex={'CF:\\ y = 15-\\dfrac32 x'} />
      <Eq x={720} y={130} start={L(3, 0.1)} size={50} tex={'x = 20-4x \\Rightarrow x = 4,\\quad P(4,4)'} />
      <Eq x={720} y={240} start={L(3, 0.42)} size={50} tex={'x = 15-\\dfrac32 x \\Rightarrow x = 6,\\quad Q(6,6)'} />
      <Eq x={720} y={400} start={L(3, 0.72)} size={50} tex={'20-4x = 15-\\dfrac32 x \\Rightarrow x = 2,\\quad R(2,12)'} />
    </>
  );
};

const BoxS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, x = 0) => at(scene, i, x);
  const g = GRID;
  // zoom x2 about the box centre, moved to (560, 470)
  const Z = (p: Pt): Pt => [2 * p[0] - 56, 2 * p[1] - 578];
  const gp = (x: number, y: number): Pt => Z([180 + 32 * x, 780 - 32 * y]);
  const R = gp(2, 12);
  const P = gp(4, 4);
  const Q = gp(6, 6);
  const c1 = gp(2, 4);
  const c2 = gp(6, 4);
  const c3 = gp(6, 12);
  const box = [gp(2, 12), gp(6, 12), gp(6, 4), gp(2, 4)];
  const zoom = ease(f, 0, 20);
  const o1 = ease(f, L(1, 0.1), 12);
  const o2 = ease(f, L(1, 0.4), 12);
  const o3 = ease(f, L(1, 0.65), 12);
  const rowsOut = L(2, 0.02);
  const Zg: G = Object.fromEntries(KEYS.map((k) => [k, Z(g[k])])) as G;
  return (
    <>
      <Stage>
        <clipPath id="zoomwin">
          <rect x={380} y={150} width={580} height={650} />
        </clipPath>
        <g opacity={zoom} clipPath="url(#zoomwin)">
          <Poly pts={[Zg.A, Zg.B, Zg.C]} color={C.ink} width={6} />
          <Ln a={Zg.A} b={Zg.D} />
          <Ln a={Zg.B} b={Zg.E} />
          <Ln a={Zg.C} b={Zg.F} />
        </g>
        <Fill pts={[R, P, Q]} color={C.green} opacity={1} fo={0.45} />
        <Fill pts={[R, c1, P]} color={T1} opacity={o1} fo={0.35} />
        <Fill pts={[P, c2, Q]} color={T2} opacity={o2} fo={0.35} />
        <Fill pts={[Q, c3, R]} color={T3} opacity={o3} fo={0.35} />
        <Poly pts={box} color={C.red} width={8} dashed opacity={ease(f, L(0, 0.15), 14)} />
        <Dot p={R} r={11} color={C.green} />
        <Dot p={P} r={11} color={C.green} />
        <Dot p={Q} r={11} color={C.green} />
        <Lab p={add(R, -44, -30)} text="R" />
        <Lab p={add(P, -34, 36)} text="P" />
        <Lab p={add(Q, 46, 20)} text="Q" />
        <Lab p={[(box[0][0] + box[1][0]) / 2 + 70, box[2][1] + 44]} text="4" color={C.red} opacity={ease(f, L(0, 0.45), 10)} />
        <Lab p={[box[1][0] + 40, (box[1][1] + box[2][1]) / 2]} text="8" color={C.red} opacity={ease(f, L(0, 0.55), 10)} />
        <Lab p={cen([R, c1, P])} text="8" color={T1} opacity={o1} />
        <Lab p={add(cen([P, c2, Q]), 0, 14)} text="2" color={T2} opacity={o2} />
        <Lab p={add(cen([Q, c3, R]), 26, -10)} text="12" color={T3} opacity={o3} />
        <Lab p={add(cen([R, P, Q]), 10, 30)} text="10" color={C.green} opacity={ease(f, L(1, 0.85), 10)} size={56} />
      </Stage>
      <Eq x={1000} y={130} start={L(0, 0.5)} out={rowsOut} tex={'4\\times 8 = 32'} />
      <Eq x={1000} y={240} start={L(1, 0.75)} out={rowsOut} tex={'32-8-2-12 = 10'} />
      <Eq x={1000} y={130} start={L(2, 0.2)} tex={'\\dfrac{10}{100} = \\dfrac1{10}'} />
      <Eq x={1000} y={310} start={L(2, 0.6)} color={C.green} size={62} tex={'\\dfrac1{10}\\cdot 120 = 12'} />
      <ChimeAt start={at(scene, 2, 0.85)} />
      <div style={{ position: 'absolute', left: 1000, top: 520, width: 800, background: C.card, borderRadius: 28, padding: '18px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 800, lineHeight: 1.4, ...fadeUp(f, L(3, 0.3)) }}>
        <span style={{ color: T1 }}>seesaw:</span> fast<br />
        <span style={{ color: C.primary }}>grid:</span> always works
      </div>
    </>
  );
};

// ---- traps ----

const Trap: React.FC<{ x: number; y: number; w?: number; start: number; title: string; children?: React.ReactNode }> = ({ x, y, w = 800, start, title, children }) => {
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
  const L = (i: number, x = 0) => at(scene, i, x);
  const aef = ease(f, L(1, 0.1), 14);
  return (
    <>
      <Stage>
        <Fig g={g} pts={0} area={1} />
        <Ticks g={g} />
        <Ln a={g.A} b={g.F} color={C.primary} width={11} opacity={ease(f, L(0, 0.42), 10) * (1 - aef)} />
        <Ln a={g.A} b={g.E} color={C.primary} width={11} opacity={ease(f, L(0, 0.72), 10) * (1 - aef)} />
        <Fill pts={[g.A, g.E, g.F]} color={C.red} opacity={aef} fo={0.14} />
        <Poly pts={[g.A, g.E, g.F]} color={C.red} width={9} dashed opacity={aef} />
        <Lab p={add(cen([g.A, g.E, g.F]), 20, 6)} text="20" color={C.red} opacity={aef} />
        <Lab p={add(cen([g.P, g.Q, g.R]), 0, 0)} text="12" color={C.green} opacity={ease(f, L(1, 0.6), 10)} size={56} />
      </Stage>
      <Trap x={PANEL} y={100} start={L(0, 0.1)} title="E: 20">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={fadeUp(f, L(0, 0.45))}>
            <Tex tex={'\\dfrac14\\cdot\\dfrac23\\cdot 120'} size={50} />
          </div>
          <div style={fadeUp(f, L(1, 0.1))}>
            <Tex tex={'= 20'} size={50} />
          </div>
        </div>
      </Trap>
      <Trap x={PANEL} y={268} start={L(2, 0.1)} title="B: 10">
        <Tex tex={'\\dfrac{10}{100}\\cdot 120 = 12'} size={50} />
      </Trap>
      <Trap x={PANEL} y={436} w={380} start={L(3, 0.05)} title="D: 15" />
      <Trap x={PANEL + 420} y={436} w={380} start={L(3, 0.12)} title="A: 8" />
      <Eq y={556} start={L(3, 0.35)} size={54} tex={'48+36+24 = 108'} />
      <Eq y={646} start={L(3, 0.65)} size={54} color={C.green} tex={'120-108 = 12'} />
      <Text x={PANEL + 40} y={740} w={800} size={48} weight={700} color={C.muted} style={fadeUp(f, L(3, 0.8))}>
        15 needs 105, 8 needs 112
      </Text>
    </>
  );
};

// ---- variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VARI;
  const L = (i: number, x = 0) => at(scene, i, x);
  return (
    <>
      <Stage>
        <Fig g={g} pts={0} d={1} pqr={ease(f, 10, 12)} />
        <Ticks g={g} mid={0} thr={0} qtr={0} all={1} />
        <Tk a={g.D} b={g.C} t={0.5} opacity={0} />
        {[1 / 3, 2 / 3].map((t) => (
          <g key={t}>
            <Tk a={g.C} b={g.A} t={t} opacity={1} />
            <Tk a={g.A} b={g.B} t={t} opacity={1} />
          </g>
        ))}
        <Lab p={cen([g.P, g.Q, g.R])} text="?" color={C.green} size={46} />
        <Lab p={[600, 420]} text="70" color={C.muted} size={50} />
      </Stage>
      <Text x={PANEL} y={150} w={800} size={46} weight={900} color={C.muted} style={fadeUp(f, L(0, 0.2))}>
        Your turn
      </Text>
      <Check x={PANEL} y={250} start={L(0, 0.5)}>
        <Tex tex={'\\text{area} = 70'} size={54} />
      </Check>
      <Check x={PANEL} y={370} start={L(1, 0.15)}>
        <Tex tex={'BD:DC = 1:2'} size={54} />
      </Check>
      <Check x={PANEL} y={480} start={L(1, 0.3)}>
        <Tex tex={'CE:EA = 1:2'} size={54} />
      </Check>
      <Check x={PANEL} y={590} start={L(1, 0.45)}>
        <Tex tex={'AF:FB = 1:2'} size={54} />
      </Check>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VARI;
  const t = tri(g);
  const L = (i: number, x = 0) => at(scene, i, x);
  const fin = L(3, 0.85);
  const a1 = ease(f, L(2, 0.35), 12);
  const a2 = ease(f, L(2, 0.6), 12);
  const a3 = ease(f, L(2, 0.8), 12);
  return (
    <>
      <Stage>
        <Fill pts={t.ABP} color={T1} opacity={a1} fo={0.32} />
        <Fill pts={t.BCQ} color={T2} opacity={a2} fo={0.32} />
        <Fill pts={t.CAR} color={T3} opacity={a3} fo={0.32} />
        <Fig g={g} pts={0} pqr={1} />
        <Ticks g={g} mid={0} thr={0} qtr={0} all={1} />
        {[1 / 3, 2 / 3].map((tt) => (
          <g key={tt}>
            <Tk a={g.C} b={g.A} t={tt} opacity={1} />
            <Tk a={g.A} b={g.B} t={tt} opacity={1} />
          </g>
        ))}
        <Badges g={g} color={T1} items={[{ k: 'A', v: '1', o: ease(f, L(0, 0.15), 10) }, { k: 'C', v: '2', o: ease(f, L(0, 0.4), 10) }, { k: 'B', v: '4', o: ease(f, L(0, 0.6), 10) }, { k: 'D', v: '6', o: ease(f, L(0, 0.85), 10) }]} />
        <Tag pts={t.ABP} text="20" color={T1} opacity={a1} at={[394, 545]} />
        <Tag pts={t.BCQ} text="20" color={T2} opacity={a2} at={add(cen(t.BCQ), 0, 30)} />
        <Tag pts={t.CAR} text="20" color={T3} opacity={a3} at={add(cen(t.CAR), 90, -10)} />
        <Lab p={cen([g.P, g.Q, g.R])} text="10" color={C.green} size={54} opacity={ease(f, fin, 10)} />
      </Stage>
      <Eq x={1030} y={110} start={L(1, 0.1)} color={T1} size={52} tex={'AP = \\dfrac67\\,AD'} />
      <Eq x={1030} y={260} start={L(1, 0.55)} size={52} tex={'[ABD] = \\dfrac13\\cdot 70'} />
      <Eq x={1030} y={410} start={L(2, 0.2)} size={52} tex={'\\dfrac67\\cdot\\dfrac{70}{3} = 20'} />
      <div style={{ position: 'absolute', left: 1030, top: 580, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
        <div style={fadeUp(f, L(3, 0.2))}>
          <Tex tex={'70 - 3\\cdot 20'} size={58} color={C.green} />
        </div>
        <div style={fadeUp(f, fin)}>
          <Tex tex={'= 10'} size={58} color={C.green} />
        </div>
      </div>
      <ChimeAt start={fin} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 1, 0));
  const chain: [string, string, number][] = [['seesaw weights', T1, 0.35], ['how the lines split', T2, 0.55], ['areas', C.primary, 0.75]];
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1680, height: 620, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 40, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 120, width: 1540, fontSize: 56, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, at(scene, 0, 0.1)) }}>
          A seesaw shows where crossing lines split each other, and those splits give the areas.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 400, display: 'flex', alignItems: 'center', gap: 30 }}>
          {chain.map(([t, col, x], i) => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 30, ...fadeUp(f, at(scene, 0, x)) }}>
              {i > 0 && <span style={{ fontSize: 60, fontWeight: 900, color: C.muted }}>→</span>}
              <span style={{ background: col, color: '#fff', borderRadius: 999, padding: '12px 36px', fontSize: 52, fontWeight: 900 }}>{t}</span>
            </div>
          ))}
        </div>
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />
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
      Area 120. <NW>BD = DC</NW>, <NW>CE : EA = 1 : 2</NW>, <NW>AF : FB = 1 : 3</NW>. Shaded area?
    </>,
  ),
  'sol1-plan': Plan,
  'sol1-abp': Abp,
  'sol1-bcq': Bcq,
  'sol1-car': Car,
  'sol1-answer': SolAnswer,
  'sol2-shape': Shape,
  'sol2-lines': Lines2,
  'sol2-box': BoxS,
  traps: Traps,
  variant: Variant,
  try2: makePause(true, 'Area 70. Every side is cut 1 : 2 going around. Find the middle triangle.'),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-11-30-three-cevians-middle-thumb`): the triangle with three cevians, the shaded middle, ticks and "120"; no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: C.red }}>20?</span>]}>
    <svg viewBox="90 100 1010 700" style={{ width: '100%', height: '100%' }}>
      <Fig g={MAIN} k={1.5} pts={0} lab={0} area={1} />
      <Ticks g={MAIN} len={22} />
    </svg>
  </ThumbFrame>
);

