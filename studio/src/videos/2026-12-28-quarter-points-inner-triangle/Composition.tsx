import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Confetti, Mark, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-quarter-points-inner-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- word timing (words.json) ----------

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws if absent. */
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
const mapG = (g: G, fn: (p: Pt, k: keyof G) => Pt): G => ({
  A: fn(g.A, 'A'), B: fn(g.B, 'B'), C: fn(g.C, 'C'), D: fn(g.D, 'D'), E: fn(g.E, 'E'), F: fn(g.F, 'F'), P: fn(g.P, 'P'), Q: fn(g.Q, 'Q'), R: fn(g.R, 'R'),
});
/** k = BD/BC = CE/CA = AF/AB. */
const build = (A: Pt, B: Pt, C2: Pt, k: number): G => {
  const D = lerp(B, C2, k);
  const E = lerp(C2, A, k);
  const F = lerp(A, B, k);
  return { A, B, C: C2, D, E, F, P: isect(A, D, B, E), Q: isect(B, E, C2, F), R: isect(C2, F, A, D) };
};
const mixG = (g1: G, g2: G, t: number): G => mapG(g1, (p, k) => lerp(p, g2[k], t));
const DY = 50; // keeps the apex label clear of the chapter pill
const shrink = (g: G, s: number, ox: number, oy: number): G => mapG(g, (p): Pt => [ox + (p[0] - 160) * s, oy + (p[1] - 122 - DY) * s]);

// main figure, Solution-2 grid (px = (180 + 46x, 780 - 46y)), variant (cut in fifths)
const MAIN = build([460, 122 + DY], [160, 700 + DY], [1012, 700 + DY], 1 / 4);
const GRID = build([180, 780], [778, 780], [180, 182], 1 / 4);
const VARI = build([860, 122 + DY], [160, 700 + DY], [1012, 700 + DY], 1 / 5);
const MINI = shrink(MAIN, 0.6, 100, 425);
const VMINI = shrink(VARI, 0.6, 100, 425);
const gp = (x: number, y: number): Pt => [180 + 46 * x, 780 - 46 * y];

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

const Ring: React.FC<{ p: Pt; color: string; opacity: number; r?: number }> = ({ p, color, opacity, r = 22 }) =>
  opacity <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={6} opacity={opacity} />;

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
      <circle r={38} fill={color} stroke="#fff" strokeWidth={5} />
      <text fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={50} textAnchor="middle" dominantBaseline="central">
        {v}
      </text>
    </g>
  );

const LAB_OFF: Record<string, Pt> = { A: [0, -32], B: [-40, 30], C: [40, 30], D: [0, 48], E: [46, -8], F: [-46, -6], P: [46, -34], Q: [-96, -24], R: [34, 76] };
const GRID_OFF: Record<string, Pt> = { A: [-44, 30], B: [40, 32], C: [48, -24], D: [44, -34], E: [-46, -8], F: [0, 40], P: [-76, -14], Q: [60, -40], R: [-50, -22] };
const BADGE_OFF: Record<string, Pt> = { A: [-80, -8], B: [-84, -26], C: [58, -52], D: [86, 50], E: [108, -8], F: [-116, -6] };

type FigP = {
  g: G;
  off?: Record<string, Pt>;
  k?: number; // stroke / label scale (thumbnail)
  draw?: number;
  d?: number;
  e?: number;
  f?: number;
  ad?: number;
  be?: number;
  cf?: number;
  pqr?: number;
  pts?: number;
};

/** Base figure: outline, D, E, F, the three cevians, P Q R and the shaded middle triangle. */
const Fig: React.FC<FigP> = ({ g, off = LAB_OFF, k = 1, draw = 1, d = 1, e = 1, f = 1, ad = 1, be = 1, cf = 1, pqr = 1, pts = 1 }) => {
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
      {L('D', 'D', d)}
      {L('E', 'E', e)}
      {L('F', 'F', f)}
      {L('P', 'P', pts)}
      {L('Q', 'Q', pts)}
      {L('R', 'R', pts)}
      <Dot p={g.P} opacity={pts} r={8 * k} color={C.green} />
      <Dot p={g.Q} opacity={pts} r={8 * k} color={C.green} />
      <Dot p={g.R} opacity={pts} r={8 * k} color={C.green} />
    </>
  );
};

/** Side ticks in n equal parts (BC from B, CA from C, AB from A), plus the first piece of each side drawn bold (BD, CE, AF). */
const Ticks: React.FC<{ g: G; n?: number; ob?: number; oc?: number; oa?: number; bold?: [number, number, number]; color?: string; len?: number }> = ({ g, n = 4, ob = 1, oc = 1, oa = 1, bold = [0, 0, 0], color = C.ink, len = 15 }) => (
  <>
    {range(n - 1).map((i) => (
      <g key={i}>
        <Tk a={g.B} b={g.C} t={(i + 1) / n} opacity={ob} color={color} len={len} />
        <Tk a={g.C} b={g.A} t={(i + 1) / n} opacity={oc} color={color} len={len} />
        <Tk a={g.A} b={g.B} t={(i + 1) / n} opacity={oa} color={color} len={len} />
      </g>
    ))}
    <Ln a={g.B} b={g.D} color={C.primary} width={12} opacity={bold[0]} />
    <Ln a={g.C} b={g.E} color={C.primary} width={12} opacity={bold[1]} />
    <Ln a={g.A} b={g.F} color={C.primary} width={12} opacity={bold[2]} />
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

/** Several KaTeX parts on one baseline, each fading in at its own frame (a result shows only when it is said). */
const Parts: React.FC<{ y: number; parts: [string, number][]; x?: number; size?: number; color?: string; out?: number }> = ({ y, parts, x = PANEL, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0 || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: o }}>
      {parts.map(([tex, s]) => (
        <div key={tex} style={fadeUp(f, s)}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PANEL, size = 56, color = C.ink, out }) => (
  <Parts y={y} x={x} size={size} color={color} out={out} parts={[[tex, start]]} />
);

/** KaTeX centred on a screen point (tags on the figure). */
const TexAt: React.FC<{ p: Pt; tex: string; size?: number; color?: string; start: number }> = ({ p, tex, size = 56, color = C.ink, start }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', opacity: s, whiteSpace: 'nowrap' }}>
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

const ChimeAt: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const tri = (g: G) => ({ ABP: [g.A, g.B, g.P] as Pt[], BCQ: [g.B, g.C, g.Q] as Pt[], CAR: [g.C, g.A, g.R] as Pt[] });

/** Badges on the vertices for one seesaw round. */
const Badges: React.FC<{ g: G; color: string; items: { k: 'A' | 'B' | 'C' | 'D' | 'E' | 'F'; v: string; o: number }[] }> = ({ g, color, items }) => (
  <>
    {items.map((it) => (
      <Badge key={it.k} p={add(g[it.k], BADGE_OFF[it.k][0], BADGE_OFF[it.k][1])} v={it.v} color={color} opacity={it.o} />
    ))}
  </>
);

const NW: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;

// ---------- question card + choices ----------

const CHOICES = ['\\dfrac17', '\\dfrac14', '\\dfrac4{13}', '\\dfrac5{16}', '\\dfrac38'];

/** The question text. `m` = frames at which its five sentences are highlighted (null: plain). */
const QCard: React.FC<{ x: number; y: number; w: number; m: number[] | null; start?: number; pad?: number }> = ({ x, y, w, m, start = 0, pad = 22 }) => {
  const f = useCurrentFrame();
  const M = (i: number, children: React.ReactNode) => (m ? <Mark on={m[i]}>{children}</Mark> : <>{children}</>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: `${pad}px 36px`, fontSize: 48, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      In triangle ABC, {M(0, <>D is on BC with <NW>BD = 1/4 BC.</NW></>)} {M(1, <>E is on CA with <NW>CE = 1/4 CA.</NW></>)} {M(2, <>F is on AB with <NW>AF = 1/4 AB.</NW></>)} {M(3, <>AD, BE and CF make a small triangle.</>)} {M(4, <>What fraction of ABC is it?</>)}
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; wrap?: number }> = ({ x, y, start, wrap }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: 'wrap', gap: 12, width: wrap }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', background: C.card, borderRadius: 18, padding: '10px 14px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 48, fontWeight: 800, marginRight: 8 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={56} />
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const tQ = wf(scene, 0, 'one quarter');
  const tX = wf(scene, 0, 'wrong');
  const tM = wf(scene, 1, 'something');
  const tC = wf(scene, 1, 'counted');
  // the magnifier sweeps over the whole figure, marking nothing
  const way: Pt[] = [[250, 690], [470, 330], [720, 670], [900, 550]];
  const mp = ease(f, tM, 70) * (way.length - 1);
  const seg = Math.min(way.length - 2, Math.floor(mp));
  const mpos = lerp(way[seg], way[seg + 1], mp - seg);
  const mo = ease(f, tM, 8);
  return (
    <>
      <Stage>
        <Fig g={g} pts={0} />
        <Ticks g={g} />
        <XMark at={[1690, 432]} size={70} opacity={ease(f, tX, 8)} />
        {mo > 0 && (
          <g transform={`translate(${mpos[0]} ${mpos[1]})`} opacity={mo}>
            <circle r={92} fill="rgba(255,255,255,0.22)" stroke={C.violet} strokeWidth={11} />
            <line x1={66} y1={66} x2={140} y2={140} stroke={C.violet} strokeWidth={18} strokeLinecap="round" />
          </g>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: 1180, top: 215, background: C.card, borderRadius: 40, padding: '28px 56px', border: `8px solid ${C.red}`, boxShadow: '0 10px 40px rgba(239,67,67,0.18)', ...fadeUp(f, tQ) }}>
        <Tex tex={'\\dfrac14\\,?'} size={150} color={C.red} />
      </div>
      <Chip x={1180} y={705} start={tC} color={C.violet} size={64}>
        counted twice?
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const tD = wf(scene, 1, 'point d', 1);
  const tBD = wf(scene, 1, 'one quarter');
  const tE = wf(scene, 2, 'e');
  const tCE = wf(scene, 2, 'one quarter');
  const tF = wf(scene, 3, 'f');
  const tAF = wf(scene, 3, 'one quarter');
  const tAD = wf(scene, 4, 'a d');
  const tBE = wf(scene, 4, 'b e');
  const tCF = wf(scene, 4, 'c f');
  const tPQR = wf(scene, 4, 'small triangle');
  const tWhat = wf(scene, 4, 'what');
  const oD = ease(f, tD, 10);
  const oE = ease(f, tE, 10);
  const oF = ease(f, tF, 10);
  const oBD = ease(f, tBD, 10);
  const oCE = ease(f, tCE, 10);
  const oAF = ease(f, tAF, 10);
  const cev = ease(f, tAD - 20, 12);
  const tagOut = 1 - cev;
  return (
    <>
      <QCard x={PANEL - 20} y={100} w={800} m={[wf(scene, 1, 'point d'), tE, tF, tAD - 6, tWhat]} />
      <ChoiceRow x={PANEL - 20} y={556} start={(i) => i * 2} />
      <Stage>
        <Fig g={g} draw={ease(f, 4, 20)} d={oD} e={oE} f={oF} ad={ease(f, tAD, 18)} be={ease(f, tBE, 18)} cf={ease(f, tCF, 18)} pqr={ease(f, tPQR, 16)} pts={0} />
        <Ticks g={g} ob={oD} oc={oE} oa={oF} bold={[oBD, oCE, oAF]} />
        <Lab p={[640, 812]} text="BD = 1/4 BC" color={C.primary} opacity={oBD * tagOut} />
        <Lab p={[775, 690]} text="CE = 1/4 CA" color={C.primary} opacity={oCE * tagOut} size={50} />
        <Lab p={[520, 520]} text="AF = 1/4 AB" color={C.primary} opacity={oAF * tagOut} size={50} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  // a dot goes from each corner to the quarter mark of the side that follows
  const legs: [Pt, Pt, number][] = [[g.B, g.D, wf(scene, 0, 'b to c')], [g.C, g.E, wf(scene, 0, 'c to a')], [g.A, g.F, wf(scene, 0, 'a to b')]];
  const tGoal = wf(scene, 1, 'we want');
  const pr = legs.map(([, , s]) => ease(f, s, 24));
  return (
    <>
      <QCard x={PANEL - 20} y={100} w={800} m={null} />
      <ChoiceRow x={PANEL - 20} y={556} start={() => 0} />
      <Chip x={610} y={125} start={tGoal} color={C.green}>
        <Tex tex={'\\dfrac{[\\text{small}]}{[ABC]} = ?'} size={56} />
      </Chip>
      <Stage>
        <Fig g={g} d={pr[0] >= 1 ? 1 : 0} e={pr[1] >= 1 ? 1 : 0} f={pr[2] >= 1 ? 1 : 0} pts={0} />
        <Ticks g={g} />
        {legs.map(([a, b], i) => (
          <Ln key={i} a={a} b={b} p={pr[i]} color={C.primary} width={12} />
        ))}
        {legs.map(([a, b, s], i) => {
          const p = lerp(a, b, pr[i]);
          const live = f >= s && pr[i] < 1;
          return live ? <circle key={i} cx={p[0]} cy={p[1]} r={17} fill={C.primary} stroke="#fff" strokeWidth={4} /> : null;
        })}
        {legs.map(([, b, s], i) => (
          <Ring key={i} p={b} color={C.primary} opacity={bump(f, s + 22, 40)} />
        ))}
      </Stage>
    </>
  );
};

/** Pause card: question, choices, the figure and the countdown. */
const makePause = (vari: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const g = vari ? VMINI : MINI;
  return (
    <>
      {vari ? (
        <Text x={60} y={130} w={1800} size={48} weight={700} style={fadeUp(f, 6)}>
          The triangle has area 105. Cut every side one to four, going around: <NW>BD : DC = 1 : 4</NW>, <NW>CE : EA = 1 : 4</NW>, <NW>AF : FB = 1 : 4</NW>. How big is the middle triangle?
        </Text>
      ) : (
        <QCard x={60} y={122} w={1800} m={null} pad={8} />
      )}
      {!vari && <ChoiceRow x={700} y={490} start={() => 0} wrap={560} />}
      <Stage>
        <Fig g={g} k={0.93} pts={0} />
        <Ticks g={g} n={vari ? 5 : 4} len={11} />
        {vari && <Lab p={cen([g.P, g.Q, g.R])} text="?" color={C.green} size={52} />}
      </Stage>
      <Countdown scene={scene} seconds={5} x={1560} y={595} tick={TICK} />
    </>
  );
};

const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const tP = wf(scene, 0, 'p');
  const tQ = wf(scene, 0, 'q');
  const tR = wf(scene, 0, 'r');
  const a1 = ease(f, wf(scene, 1, 'a b p'), 14);
  const a2 = ease(f, wf(scene, 1, 'b c q'), 14);
  const a3 = ease(f, wf(scene, 1, 'c a r'), 14);
  const tFill = wf(scene, 2, 'fill');
  const pulse = 1 + 0.4 * bump(f, tFill, 60);
  const L = (key: 'P' | 'Q' | 'R', s: number) => <Lab p={add(g[key], LAB_OFF[key][0], LAB_OFF[key][1])} text={key} opacity={ease(f, s, 10)} />;
  return (
    <>
      <Stage>
        <Fill pts={t.ABP} color={T1} opacity={a1} fo={0.3 * pulse} />
        <Fill pts={t.BCQ} color={T2} opacity={a2} fo={0.3 * pulse} />
        <Fill pts={t.CAR} color={T3} opacity={a3} fo={0.3 * pulse} />
        <Fig g={g} pts={0} pqr={1} />
        <Ticks g={g} />
        <Dot p={g.P} r={8} color={C.green} opacity={ease(f, tP, 10)} />
        <Dot p={g.Q} r={8} color={C.green} opacity={ease(f, tQ, 10)} />
        <Dot p={g.R} r={8} color={C.green} opacity={ease(f, tR, 10)} />
        {L('P', tP)}
        {L('Q', tQ)}
        {L('R', tR)}
      </Stage>
      <Parts y={130} parts={[['[ABP]', wf(scene, 1, 'a b p')], ['+[BCQ]', wf(scene, 1, 'b c q')], ['+[CAR]', wf(scene, 1, 'c a r')]]} />
      <Parts y={230} parts={[['+\\,[PQR]', wf(scene, 2, 'shaded')], ['= [ABC]', wf(scene, 2, 'whole')]]} />
      <Parts y={380} color={C.green} parts={[['\\text{shaded} = 1', wf(scene, 3, 'shaded')], ['-\\,[ABP]', wf(scene, 3, 'minus')]]} />
      <Parts y={480} color={C.green} parts={[['-\\,[BCQ]-[CAR]', wf(scene, 3, 'minus')]]} />
    </>
  );
};

const Abp: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
  const tCE = w(2, 'one piece');
  const tEA = w(2, 'is three', 1);
  const tAw = w(2, 'a weighs');
  const tCw = w(2, 'c weighs');
  const tDBC = w(3, 'd balances');
  const tBD1 = w(3, 'one piece');
  const tDC3 = w(3, 'is three', 1);
  const tT = w(3, 'three threes');
  const tN = w(3, 'nine');
  const t12 = w(4, 'twelve');
  const t13 = w(5, 'a p');
  const e5 = ease(f, w(6, 'a b p'), 14);
  const e6 = ease(f, w(6, 'a b d'), 14);
  const tL6 = w(6, 'triangles');
  const l6 = 1 - ease(f, tL6, 10);
  const rowsOut = w(5, 'a weighs');
  const seesawOut = tCE - 4;
  const ss = ease(f, w(1, 'seesaw'), 12) * (1 - ease(f, seesawOut, 8));
  const heavy = ease(f, w(1, 'heavier'), 10) * (1 - ease(f, seesawOut, 8));
  const e2 = ease(f, tCE - 4, 8) * (1 - ease(f, tDBC - 4, 8));
  const e3 = ease(f, tDBC, 8) * (1 - ease(f, t12 - 8, 8));
  const barOp = ease(f, t13, 12) * l6;
  return (
    <>
      <Stage>
        <Fill pts={[g.A, g.B, g.D]} color={T2} opacity={e6} fo={0.18} />
        <Fill pts={t.ABP} color={T1} opacity={e5} fo={0.34} />
        <Fig g={g} pts={1} pqr={0.5} />
        <Ticks g={g} />
        <Ln a={g.A} b={g.D} color={T1} width={12} p={ease(f, w(0, 'on a d', 1), 16)} />
        <Ln a={g.A} b={g.D} color={C.ink} width={14} opacity={e6} />
        <Ring p={g.P} color={C.green} opacity={bump(f, w(0, 'where p', 1), 50) + bump(f, t12 + 40, 60)} r={26} />
        {/* line 2: E balances C (1 piece) against A (3 pieces) */}
        <Ln a={g.C} b={g.E} color={T1} width={12} opacity={e2} />
        <Ln a={g.E} b={g.A} color={C.violet} width={12} dashed opacity={e2} />
        <Lab p={sideLab(g.C, g.A, 1 / 8, g.B)} text="1" color={C.ink} opacity={ease(f, tCE, 10)} />
        <Lab p={sideLab(g.C, g.A, 5 / 8, g.B)} text="3" color={C.ink} opacity={ease(f, tEA, 10)} />
        {/* line 3: D balances B (1 piece) against C (3 pieces) */}
        <Ln a={g.B} b={g.D} color={T1} width={12} opacity={e3} />
        <Ln a={g.D} b={g.C} color={C.violet} width={12} dashed opacity={e3} />
        <Lab p={sideLab(g.B, g.C, 1 / 8, g.A)} text="1" color={C.ink} opacity={ease(f, tBD1, 10)} />
        <Lab p={sideLab(g.B, g.C, 5 / 8, g.A)} text="3" color={C.ink} opacity={ease(f, tDC3, 10)} />
        <Badges g={g} color={T1} items={[{ k: 'A', v: '1', o: ease(f, tAw, 10) }, { k: 'C', v: '3', o: ease(f, tCw, 10) }, { k: 'B', v: '9', o: ease(f, tN, 10) }, { k: 'D', v: '12', o: ease(f, t12, 10) }]} />
        {/* line 5: AD in thirteen equal parts, twelve on the A side */}
        <StepTicks a={g.A} b={g.D} n={13} opacity={barOp} color={C.ink} />
        <Lab p={add(lerp(g.A, g.P, 0.5), -52, 0)} text="12" color={C.ink} opacity={ease(f, w(5, 'twelve'), 10) * l6} />
        <Lab p={add(lerp(g.P, g.D, 0.5), 46, -4)} text="1" size={48} color={C.ink} opacity={ease(f, w(5, 'p d'), 10) * l6} />
        {/* line 6: ABP and ABD share the tip B */}
        <Poly pts={t.ABP} color={T1} width={9} dashed opacity={e5} />
        <Poly pts={[g.A, g.B, g.D]} color={T2} width={9} dashed opacity={e6} />
        <Ring p={g.B} color={C.red} opacity={bump(f, w(6, 'tip'), 60)} r={30} />
        <Lab p={[328, 570]} text="3/13" color={T1} size={56} opacity={ease(f, w(7, 'three thirteenths'), 10)} />
        {/* seesaw sketch (line 1) */}
        <g opacity={ss}>
          <rect x={1160} y={520} width={640} height={18} rx={9} fill={C.ink} />
          <polygon points="1480,538 1430,610 1530,610" fill={C.muted} />
          <rect x={1210} y={440} width={80} height={80} rx={10} fill={T2} />
          <Lab p={[1250, 390]} text="light" color={C.ink} size={48} opacity={1} />
        </g>
        <g opacity={heavy}>
          <rect x={1520} y={400} width={120} height={120} rx={12} fill={T1} />
          <Lab p={[1580, 350]} text="heavy" color={C.ink} size={48} opacity={1} />
        </g>
      </Stage>
      <Eq y={130} start={tEA} out={rowsOut} tex={'CE : EA = 1 : 3'} />
      <Parts y={225} out={rowsOut} parts={[['A = 1', tAw], ['\\quad C = 3', tCw]]} />
      <Eq y={320} start={tDC3} out={rowsOut} tex={'BD : DC = 1 : 3'} />
      <Parts y={415} out={rowsOut} parts={[['B = 3\\times 3', tT], ['= 9', tN]]} />
      <Parts y={510} out={rowsOut} parts={[['D = 9 + 3', w(4, 'plus')], ['= 12', t12]]} />
      {/* line 5: the 13-part bar of AD */}
      <div style={{ opacity: barOp }}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {range(13).map((i) => (
            <rect key={i} x={1100 + i * 54} y={150} width={52} height={70} rx={6} fill={i < 12 ? T1 : T2} opacity={0.85} />
          ))}
          <Lab p={[1070, 185]} text="A" size={52} />
          <Lab p={[1836, 185]} text="D" size={52} />
          <Lab p={[1100 + 6 * 54, 270]} text="12" color={T1} opacity={ease(f, w(5, 'twelve'), 10)} />
          <Lab p={[1100 + 12.5 * 54, 270]} text="1" color={T2} opacity={ease(f, w(5, 'p d'), 10)} />
        </svg>
      </div>
      <Eq y={340} start={w(5, 'twelve times')} tex={'AP : PD = 12 : 1'} color={T1} out={tL6} />
      <Eq y={460} start={w(5, 'twelve thirteenths')} tex={'AP = \\dfrac{12}{13}\\,AD'} color={T1} out={tL6} />
      <Eq y={130} size={56} start={w(6, 'areas')} tex={'\\dfrac{[ABP]}{[ABD]} = \\dfrac{AP}{AD}'} out={w(7, 'a b d')} />
      <Eq y={270} start={w(7, 'one quarter')} tex={'[ABD] = \\dfrac14'} />
      <Parts y={450} color={T1} parts={[['\\dfrac{12}{13}\\cdot\\dfrac14', w(7, 'twelve thirteenths')], ['= \\dfrac3{13}', w(7, 'three thirteenths')]]} />
    </>
  );
};

/** Round arrows A -> B -> C -> A (the names turn). */
const Turn: React.FC<{ p: Pt; arrows: number[] }> = ({ p, arrows }) => {
  const nodes: Pt[] = [add(p, 0, 0), add(p, -170, 215), add(p, 170, 215)];
  const names = ['A', 'B', 'C'];
  const col = [T1, T2, T3];
  return (
    <>
      {nodes.map((a, i) => {
        const b = nodes[(i + 1) % 3];
        const d: Pt = [b[0] - a[0], b[1] - a[1]];
        const l = Math.hypot(d[0], d[1]);
        const u: Pt = [d[0] / l, d[1] / l];
        const s: Pt = [a[0] + u[0] * 62, a[1] + u[1] * 62];
        const e: Pt = [b[0] - u[0] * 70, b[1] - u[1] * 70];
        const o = arrows[i];
        return (
          <g key={i} opacity={Math.max(0.25, o)}>
            <Ln a={s} b={e} width={9} color={o > 0.5 ? col[i] : C.muted} />
            <polygon points={`${e[0]},${e[1]} ${e[0] - u[0] * 26 - u[1] * 16},${e[1] - u[1] * 26 + u[0] * 16} ${e[0] - u[0] * 26 + u[1] * 16},${e[1] - u[1] * 26 - u[0] * 16}`} fill={o > 0.5 ? col[i] : C.muted} />
          </g>
        );
      })}
      {nodes.map((a, i) => (
        <g key={names[i]}>
          <circle cx={a[0]} cy={a[1]} r={50} fill={C.card} stroke={C.ink} strokeWidth={6} />
          <Lab p={a} text={names[i]} size={56} />
        </g>
      ))}
    </>
  );
};

const TurnScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
  const tTurn = w(0, 'turn');
  const tAB = w(0, 'a becomes b');
  const tBC = w(0, 'b becomes c');
  const tCA = w(0, 'c becomes a');
  const tBCQ = w(0, 'b c q');
  const tAgain = w(3, 'turn');
  const old = 1 - ease(f, tTurn, 10);
  const mid = ease(f, tTurn, 10) * (1 - ease(f, tAgain, 10));
  const last = ease(f, tAgain, 10);
  const q = ease(f, w(1, 'q is'), 10);
  const e2 = ease(f, w(2, 'b c q'), 14);
  const e3 = ease(f, w(3, 'c a r'), 14);
  const arrowsA = [ease(f, tAB, 10), ease(f, tBC, 10), ease(f, tCA, 10)];
  const arrowsB = [ease(f, tAgain, 10), ease(f, tAgain + 8, 10), ease(f, tAgain + 16, 10)];
  const arrows = [Math.max(arrowsA[0] * (1 - last), arrowsB[0]), Math.max(arrowsA[1] * (1 - last), arrowsB[1]), Math.max(arrowsA[2] * (1 - last), arrowsB[2])];
  return (
    <>
      <Stage>
        <Fill pts={t.ABP} color={T1} opacity={0.3} fo={0.2} />
        <Fill pts={[g.B, g.C, g.E]} color={T2} opacity={e2} fo={0.14} />
        <Fill pts={t.BCQ} color={T2} opacity={ease(f, tBCQ, 14)} fo={0.38} />
        <Fill pts={[g.C, g.A, g.F]} color={T3} opacity={e3} fo={0.14} />
        <Fill pts={t.CAR} color={T3} opacity={e3} fo={0.38} />
        <Fig g={g} pts={1} pqr={0.5} />
        <Ticks g={g} />
        <Ln a={g.B} b={g.E} color={T2} width={12} p={ease(f, w(1, 'from b to e', 1), 16) * (1 - last)} />
        <Ln a={g.C} b={g.F} color={T3} width={12} p={ease(f, tAgain + 24, 16)} />
        <Badges g={g} color={T1} items={[{ k: 'A', v: '1', o: old }, { k: 'C', v: '3', o: old }, { k: 'B', v: '9', o: old }, { k: 'D', v: '12', o: old }]} />
        <Badges g={g} color={T2} items={[{ k: 'B', v: '1', o: Math.min(mid, ease(f, tAB, 10)) }, { k: 'C', v: '9', o: Math.min(mid, ease(f, tBC, 10)) }, { k: 'A', v: '3', o: Math.min(mid, ease(f, tCA, 10)) }, { k: 'E', v: '12', o: Math.min(mid, q) }]} />
        <Badges g={g} color={T3} items={[{ k: 'C', v: '1', o: ease(f, tAgain, 10) }, { k: 'B', v: '3', o: ease(f, tAgain + 8, 10) }, { k: 'A', v: '9', o: ease(f, tAgain + 16, 10) }, { k: 'F', v: '12', o: ease(f, tAgain + 24, 10) }]} />
        <Lab p={[328, 570]} text="3/13" color={T1} size={56} />
        <Lab p={[640, 714]} text="3/13" color={T2} size={56} opacity={ease(f, w(2, 'three thirteenths'), 10)} />
        <Lab p={[594, 392]} text="3/13" color={T3} size={56} opacity={ease(f, w(3, 'three thirteenths'), 10)} />
      </Stage>
      <Stage>
        <Turn p={[1480, 160]} arrows={arrows} />
      </Stage>
      <Eq x={1140} y={470} start={w(1, 'twelve')} tex={'BQ = \\dfrac{12}{13}\\,BE'} color={T2} out={w(2, 'triangle')} />
      <Eq x={1140} y={470} start={w(2, 'one quarter')} tex={'[BCE] = \\dfrac14'} out={tAgain} />
      <Eq x={1140} y={630} start={w(2, 'three thirteenths')} tex={'[BCQ] = \\dfrac3{13}'} color={T2} out={tAgain} />
      <Parts x={1140} y={470} color={T3} parts={[['[CAR]', w(3, 'c a r')], ['= \\dfrac3{13}', w(3, 'three thirteenths')]]} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const t = tri(g);
  const tFour = wf(scene, 1, 'four');
  const tC = wf(scene, 1, 'answer is c', 2);
  const out = ease(f, tFour, 14);
  const glow = bump(f, tFour, 90);
  return (
    <>
      <Stage>
        <Fill pts={t.ABP} color={T1} opacity={0.3 * (1 - out)} fo={0.3} />
        <Fill pts={t.BCQ} color={T2} opacity={0.3 * (1 - out)} fo={0.3} />
        <Fill pts={t.CAR} color={T3} opacity={0.3 * (1 - out)} fo={0.3} />
        <Fig g={g} pts={1} pqr={0.9} />
        <Ticks g={g} />
        <Fill pts={[g.P, g.Q, g.R]} color={C.green} opacity={0.5 * glow} fo={0.6} stroke={8} />
        <Lab p={[328, 570]} text="3/13" color={T1} size={56} opacity={1 - out} />
        <Lab p={[640, 714]} text="3/13" color={T2} size={56} opacity={1 - out} />
        <Lab p={[594, 392]} text="3/13" color={T3} size={56} opacity={1 - out} />
      </Stage>
      <Parts y={190} size={62} parts={[['3\\cdot\\dfrac3{13}', wf(scene, 0, 'three pieces')], ['= \\dfrac9{13}', wf(scene, 0, 'nine')]]} />
      <Parts y={400} size={62} parts={[['1 - \\dfrac9{13}', wf(scene, 1, 'take that')], ['= \\dfrac4{13}', tFour]]} color={C.green} />
      <Chip x={PANEL + 40} y={620} start={tC} color={C.green} size={90}>
        <span style={{ color: C.green }}>C: </span>
        <Tex tex={'\\dfrac4{13}'} size={90} color={C.green} />
      </Chip>
      <ChimeAt start={lineEnd(scene, 1)} />
      <Confetti x={1450} y={680} start={tC} seed={5} />
    </>
  );
};

// ---- Solution 2 ----

const GridLines: React.FC<{ opacity: number }> = ({ opacity }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} stroke={C.line} strokeWidth={2}>
      {range(14).map((i) => (
        <line key={`x${i}`} x1={180 + 46 * i} y1={182} x2={180 + 46 * i} y2={780} />
      ))}
      {range(14).map((i) => (
        <line key={`y${i}`} x1={180} y1={182 + 46 * i} x2={778} y2={182 + 46 * i} />
      ))}
    </g>
  );

const Shape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tM = wf(scene, 1, 'stretch');
  const m = ease(f, tM, Math.round(scene.lines[1].frames * 0.65));
  const g = mixG(MAIN, GRID, m);
  const gridOp = ease(f, wf(scene, 3, 'right triangle'), 14);
  const tkOp = 1 - ease(f, tM, 8);
  const off = Object.fromEntries(Object.keys(LAB_OFF).map((k): [string, Pt] => [k, lerp(LAB_OFF[k], GRID_OFF[k], m)]));
  const t13a = wf(scene, 3, 'thirteen', 0, 0, 0);
  const t13b = wf(scene, 3, 'thirteen', 0, 0, 1);
  const tBar = wf(scene, 4, 'thirteen parts', 1);
  const barOp = ease(f, tBar, 12);
  return (
    <>
      <Stage>
        <GridLines opacity={gridOp} />
        <Fig g={g} off={off} pts={m > 0.5 ? 0 : 1} />
        <Ticks g={g} ob={tkOp} oc={tkOp} oa={tkOp} bold={[tkOp, tkOp, tkOp]} />
        <Lab p={[480, 820]} text="13" color={C.red} opacity={ease(f, t13a, 10)} />
        <Lab p={[120, 480]} text="13" color={C.red} opacity={ease(f, t13b, 10)} />
        {/* the 13-part bar of AD, drawn at the grid's own scale (46 px a unit) */}
        <g opacity={barOp}>
          {range(13).map((i) => (
            <rect key={i} x={860 + i * 46} y={640} width={44} height={60} rx={6} fill={i < 12 ? T1 : T2} opacity={0.85} />
          ))}
        </g>
      </Stage>
      <Text x={860} y={130} w={1000} size={50} weight={800} style={fadeUp(f, wf(scene, 1, 'every'))}>
        Stretch or slant it: every area changes by the same factor.
      </Text>
      <Chip x={860} y={295} start={wf(scene, 2, 'same fraction')} color={C.primary} size={52}>
        same fraction
      </Chip>
      <Parts x={860} y={420} size={56} parts={[['A(0,0)', wf(scene, 3, 'origin')], [',\\ B(13,0)', t13a], [',\\ C(0,13)', t13b]]} />
      <Text x={860} y={530} w={1000} size={50} weight={800} color={C.primary} style={fadeUp(f, tBar - 20)}>
        AD is cut into 13 parts
      </Text>
      <Text x={860} y={730} w={1000} size={50} weight={800} style={{ ...fadeUp(f, wf(scene, 4, 'whole numbers')), opacity: ease(f, wf(scene, 4, 'whole numbers'), 12) }}>
        so the crossings are whole numbers
      </Text>
    </>
  );
};

const Lines2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GRID;
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
  const rowsOut = w(3, 'a d');
  const pop = (s: number) => ease(f, s, 8);
  const tP = w(3, 'at nine', 1);
  const tQ = w(3, 'at one', 1);
  const tR = w(3, 'at three', 1);
  const stepOp = ease(f, w(0, 'its x'), 10) * (1 - ease(f, w(1, 'f'), 10));
  const Dx = gp(9.75, 3.25); // D
  const Dy = gp(9.75, 0); // its foot on AB
  return (
    <>
      <Stage>
        <GridLines opacity={1} />
        <Fig g={g} off={GRID_OFF} pts={0} pqr={0} ad={0} be={0} cf={0} d={0} e={0} f={0} />
        <Ring p={g.D} color={T1} opacity={bump(f, w(0, 'quarter'), 80)} />
        <Ring p={g.F} color={T2} opacity={bump(f, w(1, 'quarter'), 80)} />
        <Ring p={g.E} color={C.ink} opacity={bump(f, w(2, 'quarter'), 80)} />
        <Dot p={g.D} opacity={pop(w(0, 'quarter'))} />
        <Dot p={g.F} opacity={pop(w(1, 'quarter'))} />
        <Dot p={g.E} opacity={pop(w(2, 'quarter'))} />
        <Lab p={add(g.D, 44, -34)} text="D" opacity={pop(w(0, 'quarter'))} />
        <Lab p={add(g.F, 0, 40)} text="F" opacity={pop(w(1, 'quarter'))} />
        <Lab p={add(g.E, -46, -8)} text="E" opacity={pop(w(2, 'quarter'))} />
        {/* steps to D: 9.75 right, 3.25 up */}
        <Ln a={g.A} b={Dy} p={1} color={T1} width={9} opacity={stepOp} />
        <Ln a={Dy} b={Dx} p={1} color={T1} width={9} opacity={stepOp} dashed />
        <Lab p={[400, 820]} text="9.75" color={T1} opacity={stepOp} size={50} />
        <Lab p={add(Dx, -70, 75)} text="3.25" color={T1} opacity={stepOp} size={50} />
        <Ln a={g.A} b={g.D} color={T1} width={9} opacity={ease(f, w(0, 'a d'), 10)} />
        <Ln a={g.B} b={g.E} color={C.ink} width={9} opacity={ease(f, w(2, 'line b e'), 10)} />
        <Ln a={g.C} b={g.F} color={T2} width={9} opacity={ease(f, w(1, 'line c f'), 10)} />
        <Fill pts={[g.P, g.Q, g.R]} color={C.green} opacity={pop(tR + 40)} fo={0.4} />
        <Dot p={g.P} r={14} color={C.green} opacity={pop(tP)} />
        <Dot p={g.Q} r={14} color={C.green} opacity={pop(tQ)} />
        <Dot p={g.R} r={14} color={C.green} opacity={pop(tR)} />
        <Lab p={add(g.P, -76, -14)} text="P" opacity={pop(tP)} />
        <Lab p={add(g.Q, 60, -40)} text="Q" opacity={pop(tQ)} />
        <Lab p={add(g.R, -50, -22)} text="R" opacity={pop(tR)} />
      </Stage>
      <Parts x={860} y={130} out={rowsOut} color={T1} parts={[['AD:\\ x =', w(0, 'x equals')], ['3y', w(0, 'three', 0, 1)]]} />
      <Parts x={860} y={240} out={rowsOut} color={T2} parts={[['F(3.25,\\,0)', w(1, 'quarter')], ['\\quad CF:\\ y =', w(1, 'y equals')], ['13', w(1, 'thirteen')], ['-\\,4x', w(1, 'minus')]]} />
      {/* where the 4 and the 39 come from */}
      <Parts x={860} y={330} out={rowsOut} color={C.muted} parts={[['13\\div 3.25 = 4\\ \\text{down per 1 right}', w(1, 'four')]]} />
      <Parts x={860} y={460} out={rowsOut} parts={[['E(0,\\,9.75)', w(2, 'quarter')], ['\\quad BE:\\ 3x + 4y', w(2, 'three')], ['= 39', w(2, 'thirty')]]} />
      <Parts x={860} y={550} out={rowsOut} color={C.muted} parts={[['3\\cdot 13 = 39,\\quad 4\\cdot 9.75 = 39', w(2, 'thirty')]]} />
      <Parts x={860} y={130} parts={[['P(9,\\,3):\\ 9 = 3\\cdot 3,\\ 27 + 12 = 39', tP]]} />
      <Parts x={860} y={260} parts={[['Q(1,\\,9):\\ 3 + 36 = 39,\\ 13 - 4 = 9', tQ]]} size={56} />
      <Parts x={860} y={390} parts={[['R(3,\\,1):\\ 13 - 12 = 1,\\ 3 = 3\\cdot 1', tR]]} size={56} />
    </>
  );
};

const BoxS: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
  const g = GRID;
  const P = g.P;
  const Q = g.Q;
  const R = g.R;
  const c1 = gp(9, 9); // right angle of the 24 triangle
  const c2 = gp(1, 1); // 8
  const c3 = gp(9, 1); // 6
  const box = [gp(1, 9), gp(9, 9), gp(9, 1), gp(1, 1)];
  const t24 = w(1, 'twenty');
  const t8 = w(1, 'eight');
  const t6 = w(1, 'six');
  const t26 = w(1, 'twenty six');
  const rowsOut = w(2, 'the big');
  const o1 = ease(f, t24, 12);
  const o2 = ease(f, t8, 12);
  const o3 = ease(f, t6, 12);
  return (
    <>
      <Stage>
        <GridLines opacity={0.6} />
        <Poly pts={[g.A, g.B, g.C]} color={C.ink} width={6} />
        <Ln a={g.A} b={g.D} color={C.muted} width={3} opacity={0.5} />
        <Ln a={g.B} b={g.E} color={C.muted} width={3} opacity={0.5} />
        <Ln a={g.C} b={g.F} color={C.muted} width={3} opacity={0.5} />
        <Fill pts={[R, P, Q]} color={C.green} opacity={1} fo={0.45} />
        <Fill pts={[P, c1, Q]} color={T1} opacity={o1} fo={0.35} />
        <Fill pts={[Q, c2, R]} color={T2} opacity={o2} fo={0.35} />
        <Fill pts={[R, c3, P]} color={T3} opacity={o3} fo={0.35} />
        <Poly pts={box} color={C.red} width={8} dashed opacity={ease(f, w(0, 'square'), 14)} />
        <Dot p={R} r={11} color={C.green} />
        <Dot p={P} r={11} color={C.green} />
        <Dot p={Q} r={11} color={C.green} />
        <Lab p={add(R, -54, -36)} text="R" />
        <Lab p={add(P, -70, -4)} text="P" />
        {(['A', 'B', 'C'] as const).map((k) => (
          <Lab key={k} p={add(g[k], GRID_OFF[k][0], GRID_OFF[k][1])} text={k} />
        ))}
        <Lab p={add(Q, 40, -44)} text="Q" />
        <Lab p={[(box[0][0] + box[1][0]) / 2, box[0][1] - 44]} text="8" color={C.red} opacity={ease(f, w(0, 'eight', 0, 0), 10)} />
        <Lab p={[box[1][0] + 40, (box[1][1] + box[2][1]) / 2]} text="8" color={C.red} opacity={ease(f, w(0, 'eight', 0, 1), 10)} />
        <Lab p={cen([P, c1, Q])} text="24" color={T1} opacity={o1} />
        <Lab p={add(cen([Q, c2, R]), 0, 30)} text="8" color={T2} opacity={o2} />
        <Lab p={add(cen([R, c3, P]), 34, -4)} text="6" color={T3} opacity={o3} />
        <Lab p={add(cen([R, P, Q]), -6, 20)} text="26" color={C.green} opacity={ease(f, t26, 10)} size={56} />
      </Stage>
      <Parts x={880} y={130} out={rowsOut} parts={[['8\\times 8', w(0, 'tall')], ['= 64', w(0, 'sixty')]]} />
      <Parts x={880} y={250} out={rowsOut} parts={[['64', w(1, 'cut')], ['-\\,24', t24], ['-\\,8', t8], ['-\\,6', t6]]} />
      <Parts x={880} y={370} out={rowsOut} color={C.green} parts={[['= 26', t26]]} />
      <Parts x={880} y={130} parts={[['[ABC] = \\dfrac{169}{2}', w(2, 'one hundred')]]} />
      <Parts x={880} y={290} parts={[['26 =', w(2, 'twenty six')], ['\\dfrac{52}{2}', w(2, 'fifty')]]} />
      <Parts x={880} y={450} parts={[['\\dfrac{52}{169}', w(3, 'fifty')], ['= \\dfrac{52\\div 13}{169\\div 13}', w(3, 'divide')], ['= \\dfrac4{13}', w(3, 'four')]]} color={C.green} />
      <ChimeAt start={lineEnd(scene, 3)} />
      <div style={{ position: 'absolute', left: 880, top: 645, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 800, lineHeight: 1.4, opacity: ease(f, w(4, 'seesaw'), 10) }}>
        <div style={fadeUp(f, w(4, 'seesaw'))}>
          <span style={{ color: T1 }}>seesaw:</span> fast
        </div>
        <div style={fadeUp(f, w(4, 'grid'))}>
          <span style={{ color: C.primary }}>grid:</span> always works
        </div>
      </div>
    </>
  );
};

// ---- traps ----

const Trap: React.FC<{ x: number; y: number; w?: number; start: number; title: string; children?: React.ReactNode }> = ({ x, y, w = 780, start, title, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '8px 28px', display: 'flex', alignItems: 'center', gap: 26, border: `5px solid ${C.red}`, boxShadow: '0 6px 24px rgba(239,67,67,0.12)', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 56, fontWeight: 900, color: C.red }}>{title}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
  const tOv = w(1, 'overlap');
  const aef = ease(f, tOv, 14) * (1 - ease(f, w(5, 'choice'), 12));
  const tAFR = w(2, 'each overlap');
  const hi = ease(f, tAFR, 12);
  const tL4 = w(4, 'choice');
  const rowsOut = tL4;
  const outlines = 1 - ease(f, tL4, 12);
  const th = ease(f, w(5, 'each point'), 24) * (1 - ease(f, w(6, 'choice'), 16));
  const g = build(MAIN.A, MAIN.B, MAIN.C, 1 / 4 + th / 12); // the cuts slide to one third for choice A, then back
  const four = ease(f, w(3, 'four'), 12);
  return (
    <>
      <Stage>
        <Fill pts={[g.P, g.Q, g.R]} color={C.green} opacity={four} fo={0.42} />
        <Fig g={g} pts={0} pqr={0} />
        <Ticks g={g} oa={1 - th} ob={1 - th} oc={1 - th} />
        {[1 / 3, 2 / 3].map((tt) => (
          <g key={tt}>
            <Tk a={g.B} b={g.C} t={tt} opacity={th} color={C.red} len={20} w={8} />
            <Tk a={g.C} b={g.A} t={tt} opacity={th} color={C.red} len={20} w={8} />
            <Tk a={g.A} b={g.B} t={tt} opacity={th} color={C.red} len={20} w={8} />
          </g>
        ))}
        <Poly pts={[g.A, g.B, g.D]} color={T1} width={9} dashed opacity={ease(f, w(0, 'a b d'), 12) * outlines} />
        <Poly pts={[g.B, g.C, g.E]} color={T2} width={9} dashed opacity={ease(f, w(0, 'b c e'), 12) * outlines} />
        <Poly pts={[g.C, g.A, g.F]} color={T3} width={9} dashed opacity={ease(f, w(0, 'c a f'), 12) * outlines} />
        <Fill pts={[g.A, g.F, g.R]} color={C.red} opacity={aef * (0.75 + 0.25 * hi)} fo={0.5} />
        <Fill pts={[g.B, g.D, g.P]} color={C.red} opacity={aef * (1 - 0.6 * hi)} fo={0.5} />
        <Fill pts={[g.C, g.E, g.Q]} color={C.red} opacity={aef * (1 - 0.6 * hi)} fo={0.5} />
      </Stage>
      <Trap x={PANEL} y={100} start={w(0, 'choice b')} title="B:">
        <div style={fadeUp(f, w(0, 'one quarter'))}>
          <Tex tex={'\\dfrac14'} size={56} />
        </div>
        <div style={{ fontSize: 50, fontWeight: 800, color: C.muted, ...fadeUp(f, w(3, 'twice')) }}>corners taken twice</div>
      </Trap>
      <Parts y={285} out={w(3, 'we')} parts={[['1 - \\dfrac34', w(1, 'one minus')], ['= \\dfrac14', w(1, 'one quarter')]]} />
      <Parts y={440} out={rowsOut} color={C.red} parts={[['\\dfrac14', w(2, 'one quarter')], ['-\\,\\dfrac3{13}', w(2, 'three thirteenths')], ['= \\dfrac1{52}', w(2, "that's")]]} />
      <Parts y={285} out={rowsOut} parts={[['\\dfrac14 = \\dfrac{13}{52}', w(3, 'we')]]} />
      <Parts y={595} out={rowsOut} color={C.green} parts={[['\\dfrac{13}{52} + \\dfrac3{52}', w(3, 'add back')], ['= \\dfrac{16}{52}', w(3, 'sixteen')], ['= \\dfrac4{13}', w(3, 'four')]]} />
      <Trap x={PANEL} y={280} start={tL4} title="D:">
        <Tex tex={'\\dfrac14 + \\dfrac1{16} = \\dfrac5{16}'} size={56} />
      </Trap>
      <Trap x={PANEL} y={450} start={w(5, 'choice')} title="A:">
        <Tex tex={'\\dfrac17'} size={56} />
        <div style={{ fontSize: 50, fontWeight: 800, color: C.muted }}>cuts at thirds</div>
      </Trap>
      <Trap x={PANEL} y={620} start={w(6, 'choice')} title="E:">
        <Tex tex={'\\dfrac12\\cdot\\dfrac34 = \\dfrac38'} size={56} />
      </Trap>
    </>
  );
};

// ---- variant ----

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VARI;
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
  const tBD = w(1, 'b d');
  const tCE = w(1, 'c e');
  const tAF = w(1, 'a f');
  const tQ = w(1, 'middle');
  const one = (a: Pt, b: Pt, s: number, inside: Pt) => (
    <>
      <Lab p={sideLab(a, b, 1 / 10, inside)} text="1" color={C.violet} opacity={ease(f, s, 10)} />
      <Lab p={sideLab(a, b, 3 / 5, inside)} text="4" color={C.violet} opacity={ease(f, s + 6, 10)} />
    </>
  );
  return (
    <>
      <Stage>
        <Fig g={g} pts={0} pqr={ease(f, tQ, 12)} />
        <Ticks g={g} n={5} />
        <Lab p={[440, 230]} text="Area 105" color={C.muted} size={52} opacity={ease(f, w(0, 'one hundred'), 10)} />
        {one(g.B, g.C, tBD, g.A)}
        {one(g.C, g.A, tCE, g.B)}
        {one(g.A, g.B, tAF, g.C)}
        <Lab p={cen([g.P, g.Q, g.R])} text="?" color={C.green} size={56} opacity={ease(f, tQ, 10)} />
      </Stage>
      <Text x={PANEL} y={150} w={800} size={52} weight={900} color={C.muted} style={fadeUp(f, w(0, 'your turn'))}>
        Your turn
      </Text>
      <Check x={PANEL} y={250} start={w(0, 'area')}>
        <Tex tex={'\\text{area} = 105'} size={56} />
      </Check>
      <Check x={PANEL} y={370} start={tBD}>
        <Tex tex={'BD : DC = 1 : 4'} size={56} />
      </Check>
      <Check x={PANEL} y={480} start={tCE}>
        <Tex tex={'CE : EA = 1 : 4'} size={56} />
      </Check>
      <Check x={PANEL} y={590} start={tAF}>
        <Tex tex={'AF : FB = 1 : 4'} size={56} />
      </Check>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VARI;
  const t = tri(g);
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
  const tF = w(3, 'forty');
  const a1 = ease(f, w(2, 'twenty'), 12);
  const a2 = ease(f, w(2, 'repeats'), 12);
  const a3 = ease(f, w(2, 'all three'), 12);
  return (
    <>
      <Stage>
        <Fill pts={t.ABP} color={T1} opacity={a1} fo={0.32} />
        <Fill pts={t.BCQ} color={T2} opacity={a2} fo={0.32} />
        <Fill pts={t.CAR} color={T3} opacity={a3} fo={0.32} />
        <Fig g={g} pts={0} pqr={1} />
        <Ticks g={g} n={5} />
        <Badges g={g} color={T1} items={[{ k: 'A', v: '1', o: ease(f, w(0, 'a weighs'), 10) }, { k: 'C', v: '4', o: ease(f, w(0, 'c weighs'), 10) }, { k: 'B', v: '16', o: ease(f, w(0, 'b weighs'), 10) }, { k: 'D', v: '20', o: ease(f, w(0, 'twenty'), 10) }]} />
        <Lab p={[400, 610]} text="20" color={T1} size={56} opacity={a1} />
        <Lab p={cen(t.BCQ)} text="20" color={T2} size={56} opacity={a2} />
        <Lab p={add(cen(t.CAR), -10, -6)} text="20" color={T3} size={56} opacity={a3} />
        <Lab p={cen([g.P, g.Q, g.R])} text="45" color={C.green} size={56} opacity={ease(f, tF, 10)} />
      </Stage>
      <Parts x={1150} y={95} color={T1} parts={[['D = 16 + 4', w(0, 'carries')], ['= 20', w(0, 'twenty')]]} />
      <Eq x={1150} y={195} start={w(1, 'twenty')} color={T1} tex={'AP = \\dfrac{20}{21}\\,AD'} />
      <Parts x={1150} y={350} parts={[['[ABD] = \\dfrac{105}{5}', w(1, 'fifth')], ['= 21', w(1, 'twenty one', 0, 1)]]} />
      <Parts x={1150} y={505} parts={[['\\dfrac{20}{21}\\cdot 21', w(2, 'that makes')], ['= 20', w(2, 'twenty')]]} />
      <Parts x={1150} y={685} color={C.green} size={60} parts={[['105', w(3, 'one')], ['-\\,3\\cdot 20', w(3, 'minus')], ['= 45', tF]]} />
      <ChimeAt start={lineEnd(scene, 3)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 1, 0));
  const chain: [string, string, number][] = [['seesaw weights', T1, wf(scene, 0, 'seesaw')], ['where the lines cut', T2, wf(scene, 0, 'crossing')], ['areas', C.primary, wf(scene, 0, 'areas')]];
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1680, height: 620, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 40, fontSize: 48, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 120, width: 1540, fontSize: 56, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, at(scene, 0, 0.1)) }}>
          A seesaw shows where crossing lines split each other, and those splits give the areas.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 400, display: 'flex', alignItems: 'center', gap: 30 }}>
          {chain.map(([tx, col, s], i) => (
            <div key={tx} style={{ display: 'flex', alignItems: 'center', gap: 30, ...fadeUp(f, s) }}>
              {i > 0 && <span style={{ fontSize: 60, fontWeight: 900, color: C.muted }}>→</span>}
              <span style={{ background: col, color: '#fff', borderRadius: 999, padding: '12px 36px', fontSize: 52, fontWeight: 900 }}>{tx}</span>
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
  try1: makePause(false),
  'sol1-plan': Plan,
  'sol1-abp': Abp,
  'sol1-turn': TurnScene,
  'sol1-answer': SolAnswer,
  'sol2-shape': Shape,
  'sol2-lines': Lines2,
  'sol2-box': BoxS,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`2026-12-28-quarter-points-inner-triangle-thumb`): the quartered triangle, three cevians and the shaded middle; no numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What', <span key="f" style={{ color: C.red }}>Fraction?</span>]}>
    <svg viewBox="50 130 1060 720" style={{ width: '100%', height: '100%' }}>
      <Fig g={MAIN} k={1.5} pts={0} d={0} e={0} f={0} />
      <Ticks g={MAIN} len={22} />
    </svg>
  </ThumbFrame>
);
