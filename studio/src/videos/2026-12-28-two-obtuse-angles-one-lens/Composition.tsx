import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-two-obtuse-angles-one-lens';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const SIDE_COL = [GREEN, VIO]; // half-disk on AB (angle APB), on BC (angle BPC)
const INF = 1e9;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i. `skip` = which word of the phrase, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (maths coords, y up, square side 2) ----------
type G = { k: number; m: (p: Pt) => Pt };
const mkG = (ox: number, oy: number, k: number): G => ({ k, m: (p) => [ox + k * p[0], oy - k * p[1]] });
const CORN: Pt[] = [[0, 0], [2, 0], [2, 2], [0, 2]]; // A B C D
const MID: Pt[] = [[1, 0], [2, 1]]; // M and N: centres of the half-disks on AB and BC
const O: Pt = [1, 1];
const LET = ['A', 'B', 'C', 'D'];
const LOFF: Pt[] = [[-34, 30], [34, 30], [34, -30], [-34, -30]];

const G0 = mkG(150, 730, 270); // main figure
const GQ = mkG(110, 590, 200); // question / pause figure
const sub = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const angDeg = (P: Pt, X: Pt, Y: Pt) => {
  const ux = X[0] - P[0], uy = X[1] - P[1], vx = Y[0] - P[0], vy = Y[1] - P[1];
  const c = (ux * vx + uy * vy) / Math.hypot(ux, uy) / Math.hypot(vx, vy);
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
};
const angI = (P: Pt, i: number) => angDeg(P, CORN[i], CORN[i + 1]);

const nrm = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

// ---------- SVG helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 7, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 9, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />;

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const d1 = nrm(t, toward);
  const d2 = nrm(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Filled angle sector at p between the directions to a and b (screen px points). */
const Wedge: React.FC<{ p: Pt; a: Pt; b: Pt; r: number; color: string; o?: number; fillO?: number }> = ({ p, a, b, r, color, o = 1, fillO = 0.4 }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(a[1] - p[1], a[0] - p[0]);
  const a2 = Math.atan2(b[1] - p[1], b[0] - p[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const p1: Pt = [p[0] + r * Math.cos(a1), p[1] + r * Math.sin(a1)];
  const p2: Pt = [p[0] + r * Math.cos(a2), p[1] + r * Math.sin(a2)];
  return <path d={`M ${p[0]} ${p[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 ${Math.abs(d) > Math.PI ? 1 : 0} ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`} fill={color} fillOpacity={fillO} stroke={color} strokeWidth={4} opacity={o} />;
};

/** Square with corner letters, drawing itself on. `sides` = opacity of the two "2" side labels. */
const Square: React.FC<{ g: G; draw?: number; sides?: number; ls?: number }> = ({ g, draw = 1, sides = 0, ls = 48 }) => {
  const pts = CORN.map(g.m) as Pt[];
  return (
    <>
      <Poly pts={pts} color={C.ink} width={6} fill={C.card} fillOpacity={1} progress={draw} />
      {pts.map((p, i) => <Lbl key={i} p={[p[0] + LOFF[i][0] * (ls / 48), p[1] + LOFF[i][1] * (ls / 48)]} text={LET[i]} size={ls} />)}
      <Lbl p={[(pts[0][0] + pts[1][0]) / 2, pts[0][1] + 56]} text="2" color={GREEN} o={sides} />
      <Lbl p={[pts[1][0] + 60, (pts[1][1] + pts[2][1]) / 2]} text="2" color={GREEN} o={sides} />
    </>
  );
};

const sweepOf = (p1: Pt, p2: Pt, c: Pt) => ((p1[0] - c[0]) * (p2[1] - c[1]) - (p1[1] - c[1]) * (p2[0] - c[0]) > 0 ? 1 : 0);

/** Half-disk on side i (0 = AB, 1 = BC; centre = side midpoint, radius 1 unit). draw = outline progress, fillO = fill opacity. */
const HalfDisk: React.FC<{ g: G; i: number; draw?: number; fillO?: number; color?: string; w?: number; ow?: number }> = ({ g, i, draw = 1, fillO = 0, color, w = 6, ow = 1 }) => {
  const col = color ?? SIDE_COL[i];
  const X = g.m(CORN[i]);
  const Y = g.m(CORN[i + 1]);
  const arc = `A ${g.k} ${g.k} 0 0 1 ${Y[0]} ${Y[1]}`;
  return (
    <>
      {fillO > 0 && <path d={`M ${X[0]} ${X[1]} ${arc} Z`} fill={col} fillOpacity={fillO} />}
      {draw > 0 && <path d={`M ${X[0]} ${X[1]} ${arc}`} fill="none" stroke={col} strokeWidth={w} opacity={ow} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />}
    </>
  );
};

/** The lens: from corner B to the centre O, between the two arcs. */
const lensD = (g: G) => {
  const K = g.m(CORN[1]);
  const Oc = g.m(O);
  const c1 = g.m(MID[0]);
  const c2 = g.m(MID[1]);
  return `M ${K[0]} ${K[1]} A ${g.k} ${g.k} 0 0 ${sweepOf(K, Oc, c1)} ${Oc[0]} ${Oc[1]} A ${g.k} ${g.k} 0 0 ${sweepOf(Oc, K, c2)} ${K[0]} ${K[1]} Z`;
};
const Lens: React.FC<{ g: G; o: number; color?: string; stroke?: boolean; fill?: string }> = ({ g, o, color = GREEN, stroke = true, fill }) =>
  o <= 0 ? null : <path d={lensD(g)} fill={fill ?? color} fillOpacity={fill ? o : 0.62 * o} stroke={stroke ? color : 'none'} strokeWidth={4} strokeOpacity={o} strokeLinejoin="round" />;

/** Quarter-disks of the little square MBNO: centre M (i = 0) or N (i = 1), both through B and O. */
const quarterD = (g: G, i: number) => {
  const B = g.m(CORN[1]);
  const Oc = g.m(O);
  const c = g.m(MID[i]);
  return `M ${c[0]} ${c[1]} L ${B[0]} ${B[1]} A ${g.k} ${g.k} 0 0 ${i === 0 ? 0 : 1} ${Oc[0]} ${Oc[1]} Z`;
};
const triD = (g: G, i: number) => {
  const B = g.m(CORN[1]);
  const Oc = g.m(O);
  const c = g.m(MID[i]);
  return `M ${c[0]} ${c[1]} L ${B[0]} ${B[1]} L ${Oc[0]} ${Oc[1]} Z`;
};

/** P joined to A, B, C; wedge opacities for ∠APB, ∠BPC (0 = none). */
const PCluster: React.FC<{ g: G; P: Pt; wedges?: number[]; r?: number; o?: number; label?: boolean; segW?: number }> = ({ g, P, wedges = [0, 0], r = 60, o = 1, label = true, segW = 5 }) => {
  if (o <= 0) return null;
  const p = g.m(P);
  const cs = CORN.map(g.m) as Pt[];
  return (
    <g opacity={o}>
      {[0, 1].map((i) => <Wedge key={i} p={p} a={cs[i]} b={cs[i + 1]} r={r} color={SIDE_COL[i]} o={wedges[i]} fillO={0.45} />)}
      {[0, 1, 2].map((i) => <Seg key={i} a={p} b={cs[i]} color={C.ink} w={segW} o={0.85} />)}
      <Dot p={p} r={segW + 5} />
      {label && <Lbl p={[p[0] + 4, p[1] - 32]} text="P" size={48} />}
    </g>
  );
};

/** Whole circle on side AB (centre M, radius 1), clipped above the captions. `lower` = opacity of the part outside the square. */
const CircleAB: React.FC<{ g: G; id: string; up?: number; lower?: number; fillO?: number; color?: string; w?: number }> = ({ g, id, up = 1, lower = 1, fillO = 0, color = GREEN, w = 7 }) => {
  const A = g.m(CORN[0]);
  const B = g.m(CORN[1]);
  const M = g.m(MID[0]);
  return (
    <>
      <defs>
        <clipPath id={id}><rect x={0} y={0} width={1920} height={838} /></clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        {fillO > 0 && <circle cx={M[0]} cy={M[1]} r={g.k} fill={color} fillOpacity={fillO} />}
        {up > 0 && <path d={`M ${A[0]} ${A[1]} A ${g.k} ${g.k} 0 0 1 ${B[0]} ${B[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - up} />}
        {lower > 0 && <path d={`M ${B[0]} ${B[1]} A ${g.k} ${g.k} 0 0 1 ${A[0]} ${A[1]}`} fill="none" stroke={color} strokeWidth={w} strokeDasharray="14 12" opacity={lower * 0.8} />}
      </g>
    </>
  );
};

// ---------- HTML helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 860, size = 58, color = C.ink, out }) => {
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

/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x?: number; y: number; parts: [string, number][]; size?: number; color?: string }> = ({ x = 860, y, parts, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, out, color, size = 48, w, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', whiteSpace: w ? 'normal' : 'nowrap', background: color, color: '#fff', borderRadius: w ? 40 : 999, padding: '10px 30px', fontSize: size, fontWeight: 900, lineHeight: 1.2, ...s, opacity: o }}>
      {children}
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number }> = ({ x, y, ok, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const CH_TEX = ['\\dfrac{\\pi}{8}-\\dfrac{1}{4}', '\\dfrac{\\pi}{16}', '\\dfrac{\\pi}{4}-\\dfrac{1}{2}', '\\dfrac{\\pi}{8}', '\\dfrac{\\pi}{2}-1'];
const Chips: React.FC<{ x: number; y: number; pulses?: [number, number][]; wrap?: number }> = ({ x, y, pulses, wrap }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: wrap ? 'wrap' : 'nowrap', width: wrap, gap: 16, whiteSpace: 'nowrap' }}>
      {CH_TEX.map((t, i) => {
        const pl = pulses ? sub(f, pulses[i][0], pulses[i][1]) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, 4 + i * 4, 10), background: C.card, borderRadius: 18, padding: '8px 22px', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', outline: pl > 0 ? `${6 * pl}px solid ${AMB}` : undefined, transform: `scale(${1 + 0.06 * pl})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={50} />
          </div>
        );
      })}
    </div>
  );
};

/** The question card (the bank's wording). `on` = frames at which the two marks light up. */
const QCard: React.FC<{ x: number; y: number; w: number; on?: [number, number, number] }> = ({ x, y, w, on = [INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: 46, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Square <Tex tex="ABCD" size={48} /> has <Mark on={on[0]}>side length <Tex tex="2" size={48} /></Mark>. <Mark on={on[1]}>A point <Tex tex="P" size={48} /> is chosen at random</Mark> inside it. What is the probability that <Mark on={on[2]}>both</Mark>{' '}
      <Tex tex="\angle APB" size={48} /> and <Tex tex="\angle BPC" size={48} /> are obtuse?
    </div>
  );
};

/** Right-hand card of the variant question. */
const VCard: React.FC<{ x: number; y: number; w: number; on?: number }> = ({ x, y, w, on = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: 48, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Same square, same random point <Tex tex="P" size={50} />. What is the probability that <Mark on={on}>at least one</Mark> of <Tex tex="\angle APB" size={50} /> and <Tex tex="\angle BPC" size={50} /> is obtuse?
    </div>
  );
};

// ---------- scenes ----------
const P0: Pt = [0.75, 1.3]; // the question's P: both angles acute

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tag = ease(f, wf(scene, 0, 'pi'), 12);
  const cross = ease(f, wf(scene, 0, 'wrong'), 10);
  const w1 = ease(f, wf(scene, 1, 'one'), 12);
  const w2 = ease(f, wf(scene, 1, 'two'), 12);
  return (
    <>
      <Stage>
        <Square g={G0} />
        <PCluster g={G0} P={P0} wedges={[w1, w2]} r={62} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 300, background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '34px 44px', boxShadow: '0 8px 30px rgba(239,67,67,0.18)', opacity: tag, transform: `translateX(${(1 - tag) * 90}px)` }}>
        <Tex tex="\dfrac{\pi}{8}\ ?" size={96} color={RED} />
        <div style={{ position: 'absolute', left: 14, top: '52%', height: 10, width: `${cross * 100 - 8}%`, background: RED, borderRadius: 5, transform: 'rotate(-6deg)' }} />
      </div>
      <Mk x={1320} y={400} ok={false} start={wf(scene, 0, 'wrong') + 8} />
      <Chip x={1000} y={620} start={wf(scene, 1, 'we')} color={VIO}>2 angles</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sideOn = wf(scene, 1, 'side length');
  const pOn = ease(f, wf(scene, 2, 'point'), 10);
  const wa = ease(f, wf(scene, 3, 'angle a p b'), 10);
  const wb = ease(f, wf(scene, 3, 'angle b p c'), 10);
  const cs = [wf(scene, 4, 'choice a'), wf(scene, 4, 'choice b'), wf(scene, 5, 'choice c'), wf(scene, 5, 'choice d'), wf(scene, 6, 'choice e')];
  const pulses: [number, number][] = [[cs[0], cs[1]], [cs[1], cs[2]], [cs[2], cs[3]], [cs[3], cs[4]], [cs[4], scene.frames - 20]];
  return (
    <>
      <Stage>
        <Square g={GQ} sides={ease(f, sideOn, 10)} />
        <PCluster g={GQ} P={P0} wedges={[wa, wb]} r={52} segW={4} o={pOn} />
      </Stage>
      <QCard x={640} y={130} w={1220} on={[sideOn, wf(scene, 2, 'point'), wf(scene, 3, 'both')]} />
      <Chips x={50} y={684} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [wa, wb] = [wf(scene, 0, 'two'), wf(scene, 0, 'two') + 18];
  const a = ease(f, wa, 10) * (0.55 + 0.45 * pulse(f, wa, wa + 20));
  const b = ease(f, wb, 10) * (0.55 + 0.45 * pulse(f, wb, wb + 20));
  return (
    <>
      <Stage>
        <Square g={GQ} sides={1} />
        <PCluster g={GQ} P={P0} wedges={[a, b]} r={52} segW={4} />
      </Stage>
      <QCard x={640} y={130} w={1220} />
      <Chip x={640} y={480} start={wf(scene, 1, 'obtuse')} color={VIO}>obtuse: <span style={{ fontWeight: 900 }}>&gt; 90°</span></Chip>
      <Eq x={640} y={580} start={wf(scene, 1, 'both')} size={60} tex="\text{chance of both obtuse} = \,?" />
      <Chips x={50} y={684} />
    </>
  );
};

/** Pause card: the figure, the question, the choices and the countdown ring (scaled so everything fits). */
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Square g={GQ} sides={1} />
      <PCluster g={GQ} P={P0} r={50} segW={4} />
    </Stage>
    <QCard x={640} y={110} w={840} />
    <Chips x={640} y={575} wrap={1240} />
    <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.75)', transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={2240} y={440} tick={TICK} />
    </div>
  </>
);

// ---------- Solution 1: hidden half-circles ----------
const PA: Pt = [1.5, Math.sqrt(3) / 2]; // on the circle on AB: exactly 90 deg
const PB: Pt = [1.2, 0.35]; // inside: 140 deg
const PC: Pt = [1.2, 1.4]; // outside: 70 deg

const Thales: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const g = G0;
  const circ = ease(f, wf(scene, 2, 'circle'), 40);
  const m1 = ease(f, t(3, 0.05), 24);
  const m2 = ease(f, t(4, 0.05), 24);
  const P: Pt = f < t(4, 0.05) ? lerp(PA, PB, m1) : lerp(PB, PC, m2);
  const pStart = wf(scene, 2, 'diameter');
  const pOn = ease(f, pStart, 10) * (1 - ease(f, t(5, 0), 10));
  const deg = angDeg(P, CORN[0], CORN[1]);
  const lower = ease(f, wf(scene, 2, 'circle'), 20) * (1 - ease(f, t(5, 0), 14));
  const diskO = ease(f, t(5, 0.1), 16) * 0.22;
  const dd = Math.round(deg);
  const state = Math.abs(deg - 90) < 0.6 ? 0 : deg > 90 ? 1 : 2;
  const p = g.m(P);
  const cs = CORN.map(g.m) as Pt[];
  const rd = ease(f, wf(scene, 5, 'radius'), 14);
  const bc = ease(f, wf(scene, 6, 'half'), 28);
  return (
    <>
      <Stage>
        <Square g={g} sides={1} />
        {diskO > 0 && <HalfDisk g={g} i={0} draw={0} fillO={diskO} />}
        <HalfDisk g={g} i={1} draw={bc} fillO={0.13 * bc} />
        <CircleAB g={g} id="th-clip" up={circ} lower={lower} />
        <g opacity={pOn}>
          <Wedge p={p} a={cs[0]} b={cs[1]} r={58} color={GREEN} fillO={0.5} />
          <Seg a={p} b={cs[0]} color={C.ink} w={5} />
          <Seg a={p} b={cs[1]} color={C.ink} w={5} />
          <Dot p={p} r={11} />
          <Lbl p={[p[0] + 4, p[1] - 32]} text="P" size={48} />
          {state === 0 && <RightMark at={p} toward={cs[0]} along={cs[1]} o={1} s={24} />}
        </g>
        {rd > 0 && (
          <g opacity={rd * (1 - ease(f, t(6, 0), 10))}>
            <Seg a={g.m([1, 0])} b={g.m([2, 0])} color={RED} w={9} />
            <Dot p={g.m([1, 0])} r={10} />
            <Lbl p={[g.m([1.5, 0])[0], g.m([1.5, 0])[1] - 40]} text="r = 1" size={48} color={RED} />
          </g>
        )}
      </Stage>
      <Eq y={150} start={wf(scene, 0, 'good area')} size={58} tex="\text{chance} = \dfrac{\text{good area}}{\text{square's area}}" />
      <Eq y={315} start={wf(scene, 0, 'four')} size={58} tex="\text{square's area} = 2 \times 2 = 4" />
      <Eq y={425} start={wf(scene, 1, 'exactly')} size={64} out={pStart} tex="\angle APB = 90^\circ\ ?" />
      {pOn > 0.5 && (
        <div style={{ position: 'absolute', left: 860, top: 425, opacity: pOn, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 28 }}>
          <Tex tex={`\\angle APB = ${dd}^\\circ`} size={72} />
          <span style={{ background: state === 1 ? C.green : state === 0 ? C.ink : VIO, color: '#fff', borderRadius: 999, padding: '8px 26px', fontSize: 48, fontWeight: 900 }}>
            {state === 1 ? 'obtuse: inside' : state === 0 ? 'on the circle' : 'acute: outside'}
          </span>
        </div>
      )}
      <Eq y={425} start={wf(scene, 5, 'half')} size={58} color={GREEN} tex="\text{half-disk on } AB:\ r = 1" />
      <Eq y={535} start={wf(scene, 6, 'half')} size={58} color={VIO} tex="\text{half-disk on } BC:\ r = 1" />
    </>
  );
};

const Regions: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G0;
  const PL: Pt = [1.6, 0.6];
  const pOn = ease(f, 6, 10);
  const lens = ease(f, wf(scene, 1, 'overlap'), 14);
  const p = g.m(PL);
  return (
    <>
      <Stage>
        <Square g={g} sides={1} />
        <HalfDisk g={g} i={0} draw={1} fillO={0.13} />
        <HalfDisk g={g} i={1} draw={1} fillO={0.13} />
        <Lens g={g} o={lens} />
        <PCluster g={g} P={PL} o={pOn} wedges={[1, 1]} r={52} label={false} segW={4} />
        <Lbl p={[p[0] + 2, p[1] - 30]} text="P" size={48} o={pOn} />
      </Stage>
      <Eq y={190} start={wf(scene, 0, 'both')} size={62} color={GREEN} tex={`\\angle APB = ${Math.round(angI(PL, 0))}^\\circ`} />
      <Eq y={310} start={wf(scene, 0, 'obtuse')} size={62} color={VIO} tex={`\\angle BPC = ${Math.round(angI(PL, 1))}^\\circ`} />
      <Chip x={860} y={450} start={wf(scene, 1, 'lens')} color={GREEN}>lens</Chip>
    </>
  );
};

// ---------- the lens, zoomed ----------
const kz = 380;
const Zm = (p: Pt): Pt => [250 + kz * (p[0] - 1), 740 - kz * p[1]]; // maths (1,0) = M
const ZM = Zm([1, 0]);
const ZB = Zm([2, 0]);
const ZN = Zm([2, 1]);
const ZO = Zm([1, 1]);

const LensZoom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const lensO = 0.3 * ease(f, 4, 12);
  const lensD2 = `M ${ZB[0]} ${ZB[1]} A ${kz} ${kz} 0 0 0 ${ZO[0]} ${ZO[1]} A ${kz} ${kz} 0 0 0 ${ZB[0]} ${ZB[1]} Z`;
  const pc = pulse(f, t(0, 0.4), t(0, 0.9));
  const [mF, nF] = sq(scene, 1, 'm n');
  const showM = ease(f, mF, 10);
  const showN = ease(f, nF, 10);
  const showB = ease(f, wf(scene, 2, 'corner'), 10);
  const showO = ease(f, wf(scene, 3, 'o'), 10);
  const r1 = ease(f, wf(scene, 3, 'one'), 14);
  const sqF = ease(f, wf(scene, 4, 'little'), 20);
  const rm = ease(f, wf(scene, 4, 'side'), 12);
  const chord = ease(f, wf(scene, 5, 'cut'), 18);
  const sec = ease(f, wf(scene, 6, 'pi'), 16);
  const tri = ease(f, wf(scene, 6, 'triangle'), 16);
  const whole = ease(f, wf(scene, 7, 'twice'), 16);
  const secD = `M ${ZM[0]} ${ZM[1]} L ${ZB[0]} ${ZB[1]} A ${kz} ${kz} 0 0 0 ${ZO[0]} ${ZO[1]} Z`;
  return (
    <>
      <Stage>
        <defs>
          <clipPath id="zoom-panel"><rect x={60} y={120} width={760} height={715} rx={28} /></clipPath>
        </defs>
        <rect x={60} y={120} width={760} height={715} rx={28} fill={C.card} stroke={C.line} strokeWidth={4} />
        <g clipPath="url(#zoom-panel)">
          <circle cx={ZM[0]} cy={ZM[1]} r={kz} fill="none" stroke={GREEN} strokeWidth={7 + 6 * pc} />
          <circle cx={ZN[0]} cy={ZN[1]} r={kz} fill="none" stroke={VIO} strokeWidth={7 + 6 * pc} />
          <path d={lensD2} fill={GREEN} fillOpacity={lensO * (1 - 0.4 * whole) + 0.3 * whole} />
          <path d={secD} fill={VIO} fillOpacity={0.3 * sec * (1 - whole)} stroke="none" />
          <path d={`M ${ZM[0]} ${ZM[1]} L ${ZB[0]} ${ZB[1]} L ${ZO[0]} ${ZO[1]} Z`} fill={RED} fillOpacity={0.42 * tri * (1 - whole)} />
          <Seg a={ZM} b={ZB} color={C.ink} w={6} p={sqF} />
          <Seg a={ZB} b={ZN} color={C.ink} w={6} p={sqF} />
          <Seg a={ZN} b={ZO} color={C.ink} w={6} p={Math.max(sqF, r1)} />
          <Seg a={ZO} b={ZM} color={C.ink} w={6} p={Math.max(sqF, r1)} />
          <Seg a={ZB} b={ZO} color={RED} w={7} p={chord} dash="14 10" />
          <RightMark at={ZM} toward={ZB} along={ZO} o={rm} s={34} />
          <RightMark at={ZB} toward={ZM} along={ZN} o={rm} s={34} />
          <RightMark at={ZN} toward={ZB} along={ZO} o={rm} s={34} />
          <RightMark at={ZO} toward={ZN} along={ZM} o={rm} s={34} />
          <Dot p={ZM} r={12} o={ease(f, wf(scene, 1, 'a b'), 10)} />
          <Dot p={ZN} r={12} o={ease(f, wf(scene, 1, 'b c'), 10)} />
          <Dot p={ZB} r={13} o={showB} color={RED} />
          <Dot p={ZO} r={13} o={showO} color={RED} />
          <Lbl p={[ZM[0] - 4, ZM[1] + 44]} text="M" o={showM} />
          <Lbl p={[ZN[0] + 38, ZN[1] - 4]} text="N" o={showN} />
          <Lbl p={[ZB[0] + 38, ZB[1] + 38]} text="B" o={showB} />
          <Lbl p={[ZO[0] - 34, ZO[1] - 34]} text="O" o={showO} />
          <Lbl p={[(ZM[0] + ZO[0]) / 2 - 30, (ZM[1] + ZO[1]) / 2]} text="1" color={GREEN} o={r1} />
          <Lbl p={[(ZN[0] + ZO[0]) / 2, ZN[1] - 34]} text="1" color={VIO} o={r1} />
          <Lbl p={[(ZM[0] + ZB[0]) / 2, ZM[1] + 40]} text="1" o={sqF} />
          <Lbl p={[ZB[0] + 34, (ZB[1] + ZN[1]) / 2]} text="1" o={sqF} />
        </g>
      </Stage>
      <Eq y={180} x={880} start={mF} out={t(6, 0)} size={58} color={GREEN} tex="M = \text{midpoint of } AB" />
      <Eq y={280} x={880} start={nF} out={t(6, 0)} size={58} color={VIO} tex="N = \text{midpoint of } BC" />
      <Eq y={380} x={880} start={wf(scene, 3, 'center')} out={t(6, 0)} size={58} tex="O = \text{center of } ABCD" />
      <Eq y={480} x={880} start={wf(scene, 4, 'little')} out={t(6, 0)} size={58} tex="MBNO = \text{square, side } 1" />
      <Eq y={620} x={880} start={wf(scene, 5, 'each')} out={t(6, 0)} size={56} color={RED} tex="\text{half} = \text{quarter-disk} - \text{triangle}" />
      <Eq y={140} x={880} start={wf(scene, 6, 'pi over four')} size={58} color={VIO} tex="\text{quarter-disk} = \dfrac{1}{4}\cdot\pi\cdot 1^2 = \dfrac{\pi}{4}" />
      <Eq y={300} x={880} start={wf(scene, 6, 'one over two')} size={58} color={RED} tex="\text{triangle} = \dfrac{1}{2}\cdot 1\cdot 1 = \dfrac{1}{2}" />
      <Eq y={470} x={880} start={wf(scene, 7, 'twice')} size={58} color={GREEN} tex="\text{lens} = 2\left(\dfrac{\pi}{4}-\dfrac{1}{2}\right)" />
      <Eq y={665} x={880} start={wf(scene, 7, 'pi over two')} size={62} color={GREEN} tex="= \dfrac{\pi}{2} - 1" />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G0;
  const fr = sq(scene, 1, 'pi minus one');
  const arr = ease(f, wf(scene, 0, 'both'), 16);
  const showE = ease(f, wf(scene, 0, 'divide'), 12);
  return (
    <>
      <Stage>
        <Square g={g} sides={1} />
        <HalfDisk g={g} i={0} draw={1} ow={0.45} />
        <HalfDisk g={g} i={1} draw={1} ow={0.45} />
        <Lens g={g} o={1} />
        <defs>
          <marker id="ah" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={RED} /></marker>
        </defs>
        {showE > 0 && (
          <g opacity={arr} fill="none" stroke={RED} strokeWidth={5} strokeLinecap="round">
            <path d="M 1190 290 Q 1140 380 1086 306" markerEnd="url(#ah)" />
            <path d="M 1190 290 Q 1060 460 946 338" markerEnd="url(#ah)" />
          </g>
        )}
      </Stage>
      <Eq y={170} start={wf(scene, 0, 'divide')} size={62} tex="\left(\dfrac{\pi}{2}-1\right) \div 4 = \,?" />
      <EqSplit y={450} size={66} parts={[['= \\dfrac{\\pi}{8}', fr[0]], ['{}- \\dfrac{1}{4}', fr[1]]]} />
      <Answer x={1640} y={640} value="A" start={lineEnd(scene, 1)} chime={CHIME} />
    </>
  );
};

// ---------- Solution 2: two quarter-disks fill the little square ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const g = G0;
  const [Mp, Np, Bp, Op] = [g.m(MID[0]), g.m(MID[1]), g.m(CORN[1]), g.m(O)];
  const [fm, fn] = sq(scene, 2, 'm n', 'centered');
  const dim = ease(f, wf(scene, 1, 'little'), 16);
  const qm = ease(f, fm, 14);
  const qn = ease(f, fn, 14);
  const dash = ease(f, wf(scene, 3, 'line'), 14);
  const triM = ease(f, wf(scene, 3, 'covers'), 14);
  const triN = ease(f, wf(scene, 3, 'own'), 14);
  const twice = ease(f, wf(scene, 5, 'lens'), 14);
  const fr = sq(scene, 4, 'pi plus pi is pi');
  return (
    <>
      <Stage>
        <defs>
          <pattern id="hatch2" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={7} height={18} fill={RED} />
          </pattern>
        </defs>
        <Square g={g} />
        <path d={quarterD(g, 0)} fill={GREEN} fillOpacity={0.34 * qm} stroke={GREEN} strokeWidth={5} strokeOpacity={qm} />
        <path d={quarterD(g, 1)} fill={VIO} fillOpacity={0.34 * qn} stroke={VIO} strokeWidth={5} strokeOpacity={qn} />
        <path d={triD(g, 0)} fill={GREEN} fillOpacity={0.3 * triM} />
        <path d={triD(g, 1)} fill={VIO} fillOpacity={0.3 * triN} />
        <Lens g={g} o={Math.max(ease(f, 4, 12) * (1 - qm), 0)} />
        {twice > 0 && <path d={lensD(g)} fill="url(#hatch2)" fillOpacity={0.75 * twice} stroke={RED} strokeWidth={4} strokeOpacity={twice} />}
        <path d={`M ${g.m([0, 0])[0]} ${g.m([0, 0])[1]} H ${Bp[0]} V ${g.m([2, 2])[1]} H ${g.m([0, 2])[0]} Z M ${Mp[0]} ${Mp[1]} H ${Bp[0]} V ${Np[1]} H ${Mp[0]} Z`} fill="#c9cfdf" fillOpacity={0.7 * dim} fillRule="evenodd" />
        <path d={`M ${Mp[0]} ${Mp[1]} L ${Bp[0]} ${Bp[1]} L ${Np[0]} ${Np[1]} L ${Op[0]} ${Op[1]} Z`} fill="none" stroke={C.ink} strokeWidth={6} opacity={dim} strokeLinejoin="round" />
        <Seg a={Bp} b={Op} color={RED} w={6} dash="14 10" p={dash} />
        <Dot p={Mp} r={11} o={dim} />
        <Dot p={Np} r={11} o={dim} />
        <Dot p={Op} r={11} o={dim} />
        <Lbl p={[Mp[0], Mp[1] + 46]} text="M" o={dim} />
        <Lbl p={[Np[0] + 44, Np[1]]} text="N" o={dim} />
        <Lbl p={[Op[0] - 32, Op[1] - 34]} text="O" o={dim} />
      </Stage>
      <Eq y={190} start={wf(scene, 1, 'whole')} out={fm - 10} size={58} tex="\text{lens inside } MBNO" />
      <Eq y={190} start={fm} out={t(4, 0)} size={58} color={GREEN} tex="\text{quarter-disk at } M" />
      <Eq y={290} start={fn} out={t(4, 0)} size={58} color={VIO} tex="\text{quarter-disk at } N" />
      <Chip x={860} y={410} start={wf(scene, 3, 'no gaps')} out={t(4, 0)} color={AMB}>no gaps</Chip>
      <EqSplit y={140} size={62} parts={[['\\dfrac{\\pi}{4}', fr[0]], ['{}+ \\dfrac{\\pi}{4}', fr[1]], ['{}= \\dfrac{\\pi}{2}', fr[4]]]} />
      <Chip x={860} y={300} start={wf(scene, 5, 'twice')} color={AMB}>counted twice</Chip>
      <Eq y={410} start={wf(scene, 6, 'area one', 1)} size={58} tex="\text{little square} = 1" />
      <Eq y={520} start={wf(scene, 6, 'pi over two')} size={62} color={GREEN} tex="\dfrac{\pi}{2} - 1 = \text{lens}" />
      <Chip x={860} y={710} start={wf(scene, 6, 'same')} out={wf(scene, 7, 'when')} color={GREEN}>same lens: choice A</Chip>
      <Chip x={860} y={690} w={680} start={wf(scene, 7, 'when')} color={VIO}>two overlapping shapes fill a simple shape</Chip>
    </>
  );
};

// ---------- quick check ----------
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G0;
  const cut = ease(f, 8, 20);
  const little = ease(f, wf(scene, 0, 'little'), 14);
  const lens = ease(f, wf(scene, 0, 'lens'), 14);
  const [fc, fd, fe] = sq(scene, 1, 'c d e');
  const Bp = g.m(CORN[1]);
  const Mp = g.m(MID[0]);
  const Np = g.m(MID[1]);
  const rows: [string, string, number][] = [['C \\approx 0.285', 'C', fc], ['D \\approx 0.393', 'D', fd], ['E \\approx 0.571', 'E', fe]];
  return (
    <>
      <Stage>
        <Square g={g} sides={1} />
        <Seg a={g.m([1, 0])} b={g.m([1, 2])} color={C.ink} w={4} dash="12 10" p={cut} />
        <Seg a={g.m([0, 1])} b={g.m([2, 1])} color={C.ink} w={4} dash="12 10" p={cut} />
        <path d={`M ${Mp[0]} ${Mp[1]} L ${Bp[0]} ${Bp[1]} L ${Np[0]} ${Np[1]} L ${g.m(O)[0]} ${g.m(O)[1]} Z`} fill={AMB} fillOpacity={0.3 * little} />
        <Lens g={g} o={lens} />
      </Stage>
      <Eq y={150} start={wf(scene, 1, 'less')} size={64} color={GREEN} tex="\text{answer} < \dfrac{1}{4} = 0.25" />
      <Chip x={860} y={320} start={wf(scene, 0, 'one fourth')} color={AMB}>little square = ¼ of the big square</Chip>
      {rows.map(([tex, , s], i) => (
        <div key={i}>
          <Eq y={480 + i * 115} start={s} size={62} tex={tex} />
          <Chip x={1320} y={488 + i * 115} start={s + 8} color={RED}>too big</Chip>
        </div>
      ))}
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; out?: number; label: string; rows: string[] }> = ({ start, out, label, rows }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 860, top: 160, background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '18px 40px 40px', boxShadow: '0 8px 30px rgba(239,67,67,0.18)', whiteSpace: 'nowrap', ...s, opacity: o }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: RED, marginBottom: 24 }}>{label} ✗</div>
      {rows.map((r, i) => <div key={i} style={{ marginTop: i ? 26 : 0 }}><Tex tex={r} size={58} /></div>)}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const g = G0;
  const win = (a: number, b: number) => ease(f, a, 14) * (1 - ease(f, b, 10));
  const D = win(wf(scene, 0, 'pi'), t(2, 0));
  const B = win(wf(scene, 2, 'pi'), t(3, 0));
  const Cx = win(wf(scene, 3, 'choice'), t(4, 0));
  const E = win(wf(scene, 4, 'pi'), t(5, 0));
  const mid = g.m([1.5, 0.5]);
  const struck = ease(f, wf(scene, 5, 'multiply') + 14, 10);
  const lensR = Math.max(Cx, E);
  return (
    <>
      <Stage>
        <Square g={g} sides={1} />
        <HalfDisk g={g} i={0} draw={1} ow={0.3} />
        <HalfDisk g={g} i={1} draw={1} ow={0.3} />
        {D > 0 && <HalfDisk g={g} i={0} draw={1} fillO={0.3 * D} color={RED} />}
        {B > 0 && <path d={quarterD(g, 0)} fill={RED} fillOpacity={0.34 * B} stroke={RED} strokeWidth={5} strokeOpacity={B} />}
        <Lens g={g} o={lensR} color={RED} />
        <Lbl p={mid} text="÷ 2" size={48} color={C.ink} o={Cx} />
      </Stage>
      <TrapCard start={wf(scene, 0, 'pi')} out={t(2, 0)} label="Choice D" rows={['\\dfrac{\\pi}{2} \\div 4 = \\dfrac{\\pi}{8}']} />
      <Chip x={860} y={480} start={wf(scene, 1, 'one')} out={t(2, 0)} color={RED}>one angle only</Chip>
      <TrapCard start={wf(scene, 2, 'pi')} out={t(3, 0)} label="Choice B" rows={['\\dfrac{\\pi}{4} \\div 4 = \\dfrac{\\pi}{16}']} />
      <TrapCard start={wf(scene, 3, 'choice')} out={t(4, 0)} label="Choice C" rows={['\\left(\\dfrac{\\pi}{2}-1\\right) \\div 2', '= \\dfrac{\\pi}{4}-\\dfrac{1}{2}']} />
      <Chip x={860} y={650} start={wf(scene, 3, 'side')} out={t(4, 0)} color={RED}>÷ side, not area</Chip>
      <TrapCard start={wf(scene, 4, 'pi')} out={t(5, 0)} label="Choice E" rows={['\\text{lens} = \\dfrac{\\pi}{2}-1']} />
      <Chip x={860} y={480} start={wf(scene, 4, 'dividing')} out={t(5, 0)} color={RED}>area, not ÷ 4 yet</Chip>
      <div style={{ position: 'absolute', left: 860, top: 170, ...fadeUp(f, wf(scene, 5, 'multiply')), background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '32px 40px', boxShadow: '0 8px 30px rgba(239,67,67,0.18)', whiteSpace: 'nowrap' }}>
        <Tex tex="\dfrac{\pi}{8} \times \dfrac{\pi}{8}" size={72} color={RED} />
        <div style={{ position: 'absolute', left: 14, top: '52%', height: 10, width: `${struck * 100 - 4}%`, background: RED, borderRadius: 5, transform: 'rotate(-6deg)' }} />
      </div>
      <Chip x={860} y={440} start={wf(scene, 5, 'changes')} color={RED}>the two angles are linked</Chip>
      <div style={{ position: 'absolute', left: 1400, top: 760, display: 'flex', alignItems: 'center', gap: 16, fontSize: 48, fontWeight: 900, color: C.green, ...fadeUp(f, 6) }}>
        <Mk x={0} y={0} ok start={6} />
        <span style={{ marginLeft: 66 }}>A stays right</span>
      </div>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Square g={G0} sides={1} />
      <PCluster g={G0} P={P0} r={58} />
    </Stage>
    <VCard x={860} y={200} w={1000} on={wf(scene, 1, 'at least')} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Square g={GQ} sides={1} />
      <PCluster g={GQ} P={P0} r={50} segW={4} />
    </Stage>
    <VCard x={640} y={150} w={780} />
    <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.75)', transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={2240} y={440} tick={TICK} />
    </div>
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G0;
  const ab = ease(f, wf(scene, 0, 'one'), 18);
  const bc = ease(f, wf(scene, 0, 'other'), 18);
  const lens = ease(f, wf(scene, 2, 'lens'), 14) * (1 - ease(f, at(scene, 3, 0.5), 14));
  const m = g.m([1.5, 0.5]);
  const f1 = sq(scene, 1, 'pi add pi');
  const f1b = wf(scene, 1, 'pi', 0, 1);
  const f4 = [wf(scene, 4, 'divide'), wf(scene, 4, 'pi'), wf(scene, 4, 'plus')];
  return (
    <>
      <Stage>
        <Square g={g} sides={1} />
        <HalfDisk g={g} i={0} draw={ab} fillO={0.26 * ab} />
        <HalfDisk g={g} i={1} draw={bc} fillO={0.26 * bc} />
        <Lens g={g} o={lens} color={RED} />
        <Lbl p={m} text="×2" size={56} o={lens} />
      </Stage>
      <Chip x={860} y={200} start={wf(scene, 0, 'inside')} out={at(scene, 1, 0)} color={VIO}>P in one half circle, or both</Chip>
      <EqSplit y={140} size={62} parts={[['\\dfrac{\\pi}{2}', f1[0]], ['{}+ \\dfrac{\\pi}{2}', f1[1]], ['{}= \\pi', f1b]]} />
      <Eq y={300} start={wf(scene, 2, 'pi')} size={62} tex="\pi - \text{lens}" />
      <EqSplit y={420} size={62} parts={[['\\pi - \\left(\\dfrac{\\pi}{2} - 1\\right)', wf(scene, 3, 'pi over two')], ['= \\dfrac{\\pi}{2} + 1', wf(scene, 3, 'pi over two', 0, 1)]]} />
      <EqSplit y={600} size={66} color={C.green} parts={[['\\left(\\dfrac{\\pi}{2} + 1\\right) \\div 4', f4[0]], ['{}= \\dfrac{\\pi}{8}', f4[1]], ['{}+ \\dfrac{1}{4}', f4[2]]]} />
      <Answer x={1700} y={290} value="✓" start={lineEnd(scene, 4)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const g = G0;
  const c = ease(f, 6, 30);
  const hd = ease(f, t(1, 0.0), 26);
  const lens = ease(f, t(1, 0.4), 14);
  const PI: Pt = [1.2, 0.5];
  const p = g.m(PI);
  const cs = CORN.map(g.m) as Pt[];
  const part0 = 1 - ease(f, t(1, 0), 10);
  return (
    <>
      <Stage>
        <Square g={g} />
        <CircleAB g={g} id="rc-clip" up={c} lower={c * part0} fillO={0.12 * c * part0} />
        <g opacity={ease(f, t(0, 0.3), 10) * part0}>
          <Wedge p={p} a={cs[0]} b={cs[1]} r={56} color={GREEN} fillO={0.5} />
          <Seg a={p} b={cs[0]} color={C.ink} w={5} />
          <Seg a={p} b={cs[1]} color={C.ink} w={5} />
          <Dot p={p} r={11} />
          <Lbl p={[p[0] + 4, p[1] - 32]} text="P" size={48} />
        </g>
        <HalfDisk g={g} i={0} draw={0} fillO={0.12 * hd} />
        <HalfDisk g={g} i={1} draw={hd} fillO={0.12 * hd} />
        <Lens g={g} o={lens} />
      </Stage>
      <Eq y={190} start={t(0, 0.5)} out={t(1, 0)} size={62} color={GREEN} tex="\angle APB > 90^\circ" />
      <Eq y={300} start={t(0, 0.65)} out={t(1, 0)} size={62} tex="\iff P \text{ inside the circle}" />
      <Eq y={190} start={t(1, 0.3)} size={62} tex="\text{two half-disks}" />
      <Eq y={300} start={t(1, 0.5)} size={62} color={GREEN} tex="\text{overlap} = \text{lens}" />
      <SignOff start={t(2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-thales': Thales,
  'sol1-regions': Regions,
  'sol1-lens': LensZoom,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  check: Check,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook + the square with P joined to A, B, C and the two angle arcs. No circles, no lens, no answer.
export const Thumb: React.FC = () => {
  const g = mkG(70, 590, 270);
  const cs = CORN.map(g.m) as Pt[];
  const p = g.m(P0);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where Can', <span key="r">P <span style={{ color: RED }}>Land?</span></span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Poly pts={cs} color={C.ink} width={9} fill={C.card} fillOpacity={1} />
        <Wedge p={p} a={cs[0]} b={cs[1]} r={70} color={GREEN} fillO={0.45} />
        <Wedge p={p} a={cs[1]} b={cs[2]} r={70} color={VIO} fillO={0.45} />
        {[0, 1, 2].map((i) => <Seg key={i} a={p} b={cs[i]} color={C.ink} w={7} />)}
        <Dot p={p} r={13} />
        <Lbl p={[p[0] + 6, p[1] - 40]} text="P" size={52} />
        {cs.map((c, i) => <Lbl key={i} p={[c[0] + LOFF[i][0], c[1] + LOFF[i][1]]} text={LET[i]} size={48} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
