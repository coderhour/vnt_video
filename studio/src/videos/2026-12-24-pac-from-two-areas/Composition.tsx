import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-pac-from-two-areas';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const BLU = '#3c83f6'; // PAB
const AMB = '#f59f0a'; // PBC
const GRN = C.primary; // PAC, the target
const VIO = C.violet; // PDA
const GRY = '#9ca3af'; // PCD / ABC
const RED = C.red;
const OK = C.green;
const INK = C.ink;
const INF = 1e9;
const PX = 1000; // right panel x
const COL: Record<string, string> = { PAB: BLU, PBC: AMB, PAC: GRN, PDA: VIO, PCD: GRY, ABC: GRY };

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; throws when it is not there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, after an optional phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    let found = false;
    for (let k = 0; k + t.length <= ws.length && !found; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; found = true; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (chimes). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const v = (f: number, from: number, to?: number, d = 10) => ease(f, from, d) * (to === undefined ? 1 : fadeTo(f, to, 0, 8));
const T = String.raw;

// ---------- geometry: A bottom-left, B bottom-right, C top-right, D top-left ----------
type Fx = { ox: number; oy: number; ux: number; uy: number; W: number; H: number; p: Pt };
const gx = (F: Fx, x: number, y: number): Pt => [F.ox + F.ux * x, F.oy - F.uy * y];
const PT = (F: Fx): Record<string, Pt> => ({ A: gx(F, 0, 0), B: gx(F, F.W, 0), C: gx(F, F.W, F.H), D: gx(F, 0, F.H), P: gx(F, F.p[0], F.p[1]) });
const tp = (F: Fx, name: string): Pt[] => name.split('').map((n) => PT(F)[n]);
const cen = (F: Fx, name: string): Pt => {
  const q = tp(F, name);
  return [q.reduce((a, p) => a + p[0], 0) / q.length, q.reduce((a, p) => a + p[1], 0) / q.length];
};
/** Label spot in the thin PAC: straight above P, just over half-way up to the diagonal. */
const pacAt = (F: Fx): Pt => gx(F, F.p[0], F.p[1] + 0.55 * ((F.H / F.W) * F.p[0] - F.p[1]));
const poly = (q: Pt[]) => q.map((p) => p.join(',')).join(' ');
const add = (p: Pt, d: Pt): Pt => [p[0] + d[0], p[1] + d[1]];
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const lerpF = (a: Fx, b: Fx, t: number): Fx => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, ux: a.ux + (b.ux - a.ux) * t, uy: a.uy + (b.uy - a.uy) * t, W: a.W, H: a.H, p: mix(a.p, b.p, t) });
const withP = (F: Fx, p: Pt): Fx => ({ ...F, p });

const FQ: Fx = { ox: 130, oy: 740, ux: 64, uy: 68, W: 12, H: 8, p: [5.76, 2.64] }; // off-scale: 768 x 544, P at 48% / 33%
const FS: Fx = { ox: 70, oy: 760, ux: 70, uy: 70, W: 12, H: 8, p: [7, 3] }; // true scale: 840 x 560
const FV: Fx = { ox: 110, oy: 740, ux: 76, uy: 82, W: 10, H: 6, p: [5.5, 1.8] }; // off-scale: 760 x 492
const FVT: Fx = { ox: 95, oy: 760, ux: 80, uy: 80, W: 10, H: 6, p: [7, 2] }; // true scale: 800 x 480

// ---------- SVG pieces ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = INK, size = 52, o = 1, anchor = 'middle' }) =>
  o <= 0.01 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Tri: React.FC<{ F: Fx; name: string; color?: string; o?: number; op?: number; outline?: boolean; w?: number; off?: Pt }> = ({ F, name, color, o = 1, op = 0.35, outline = false, w = 8, off = [0, 0] }) =>
  o <= 0.01 ? null : (
    <polygon points={poly(tp(F, name).map((p) => add(p, off)))} fill={outline ? 'none' : color ?? COL[name]} fillOpacity={op} stroke={outline ? color ?? COL[name] : 'none'} strokeWidth={w} strokeLinejoin="round" opacity={o} />
  );

const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color = INK, w = 5, o = 1, dash, p = 1 }) => {
  if (o <= 0.01 || p <= 0) return null;
  const e = mix(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 30 }) =>
  o <= 0.01 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={s * 0.36} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CORNERS = ['A', 'B', 'C', 'D'] as const;
/** Corner label: the letter, and (coordinate mode) its coordinates, each with its own opacity. */
const CornerLbl: React.FC<{ F: Fx; n: (typeof CORNERS)[number]; o: number; c?: number }> = ({ F, n, o, c }) => {
  if (o <= 0.01) return null;
  const P = PT(F)[n];
  const left = n === 'A' || n === 'D';
  const bottom = n === 'A' || n === 'B';
  const coords = { A: '(0, 0)', B: `(${F.W}, 0)`, C: `(${F.W}, ${F.H})`, D: `(0, ${F.H})` }[n];
  const common = { fontFamily: NUNITO, fontWeight: 900, dominantBaseline: 'central' as const, paintOrder: 'stroke', stroke: C.bg, strokeWidth: 9, strokeLinejoin: 'round' as const };
  if (c === undefined) {
    const d: Pt = left ? [-42, bottom ? 30 : -30] : [46, bottom ? 30 : -30];
    return <text x={P[0] + d[0]} y={P[1] + d[1]} fill={INK} opacity={o} fontSize={52} textAnchor="middle" {...common}>{n}</text>;
  }
  const x = left ? Math.max(40, P[0] - 90) : P[0] + 55;
  const y = bottom ? P[1] + 52 : P[1] - 50;
  return (
    <text x={x} y={y} fill={INK} opacity={o} fontSize={48} textAnchor={left ? 'start' : 'end'} {...common}>
      {left ? n + ' ' : ''}
      <tspan fillOpacity={c} strokeOpacity={c}>{coords}</tspan>
      {left ? '' : ' ' + n}
    </text>
  );
};

/** The rectangle, the diagonal AC, P with its segments and the corner labels. */
const Fig: React.FC<{ F: Fx; rect?: number; diag?: number; diagW?: number; segs?: Record<string, number>; pdot?: number; plab?: number; cor?: number[]; coord?: number[]; ring?: number; pcol?: string; note?: number; pd?: Pt }> = ({
  F, rect = 1, diag = 0, diagW = 5, segs = {}, pdot = 1, plab = 1, cor = [1, 1, 1, 1], coord, ring = 0, pcol = INK, note = 0, pd = [-8, 38],
}) => {
  const Pp = PT(F);
  return (
    <g>
      <polygon points={poly([Pp.A, Pp.B, Pp.C, Pp.D])} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" strokeDasharray={1} pathLength={1} opacity={rect > 0.01 ? 1 : 0} strokeDashoffset={1 - rect} />
      {diag > 0.01 && <Seg a={Pp.A} b={Pp.C} color={diagW > 5 ? GRN : INK} w={diagW} p={diag} />}
      {Object.entries(segs).map(([n, o]) => <Seg key={n} a={Pp.P} b={Pp[n]} w={4} o={0.7 * o} />)}
      {ring > 0.01 && <circle cx={Pp.P[0]} cy={Pp.P[1]} r={14 + 26 * ring} fill="none" stroke={GRN} strokeWidth={8} opacity={1 - ring * 0.6} />}
      {pdot > 0.01 && <circle cx={Pp.P[0]} cy={Pp.P[1]} r={11} fill={pcol} opacity={pdot} />}
      <Lbl p={add(Pp.P, pd)} text="P" o={plab} size={52} />
      <Lbl p={[(Pp.D[0] + Pp.C[0]) / 2, Pp.D[1] - 50]} text="not to scale" color="#4b5563" size={48} o={note} />
      {CORNERS.map((n, i) => <CornerLbl key={n} F={F} n={n} o={cor[i]} c={coord ? coord[i] : undefined} />)}
    </g>
  );
};

/** Side tag ("12") outside the rectangle. AB bottom, BC right. */
const SideTag: React.FC<{ F: Fx; side: 'AB' | 'BC'; text: string; o?: number; color?: string }> = ({ F, side, text, o = 1, color = INK }) => {
  const p = side === 'AB' ? add(gx(F, F.W / 2, 0), [0, 52]) : add(gx(F, F.W, F.H / 2), [50, 0]);
  return <Lbl p={p} text={text} o={o} color={color} size={52} />;
};

// ---------- HTML pieces ----------
const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; strike?: number }> = ({ x, y, tex, start, end = INF, size = 56, color, strike }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const p = ease(f, start, 12);
  const sp = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: p * (1 - ease(f, end - 8, 8)), transform: `translateY(${(1 - p) * 16}px)` }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <Tex tex={tex} size={size} color={color} />
        {sp > 0 && <div style={{ position: 'absolute', left: -10, top: '50%', height: 9, marginTop: -4, borderRadius: 5, background: RED, width: `calc(${sp * 100}% + 20px)` }} />}
      </div>
    </div>
  );
};

type Part = [string, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; end?: number; lastColor?: string }> = ({ x, y, parts, size = 58, color = INK, end = INF, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 10, alignItems: 'center', opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={/^[=<]/.test(t) ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; solid?: boolean; strike?: number; wrap?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color = INK, size = 50, solid = false, strike, wrap = false, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: wrap ? 40 : 999, padding: wrap ? '10px 34px' : '4px 30px', fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: wrap ? 'normal' : 'nowrap', width: wrap ? 840 : undefined, boxSizing: 'border-box', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (1 - ease(f, end - 8, 8)) }}>
      {children}
      {sp > 0 && <div style={{ position: 'absolute', left: 14, top: '50%', height: 9, marginTop: -4, borderRadius: 5, background: RED, width: `calc(${sp * 100}% - 28px)` }} />}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};

const QCard: React.FC<{ x?: number; y?: number; w?: number; m?: [number, number, number] }> = ({ x = PX, y = 140, w = 880, m = [-999, -999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '20px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
      Rectangle ABCD has the corners shown. Point P is inside it. Triangle <ColMark on={m[0]} bg="rgba(60,131,246,0.25)">PAB has area 18</ColMark> and triangle <ColMark on={m[1]} bg="rgba(245,159,10,0.28)">PBC has area 20</ColMark>. What is the <ColMark on={m[2]} bg={C.primarySoft}>area of triangle PAC</ColMark>?
    </div>
  );
};

const CHOICES = ['2', '8', '10', '28', '30'];
const ChoiceRow: React.FC<{ x?: number; y?: number; start?: number; pulse?: (i: number) => number }> = ({ x = PX, y = 560, start = 10, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        return (
          <div key={c} style={{ background: C.card, borderRadius: 18, padding: '6px 22px', fontSize: 52, fontWeight: 900, boxShadow: on > 0.05 ? `0 0 0 ${6 * on}px ${GRN}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>{c}</div>
        );
      })}
    </div>
  );
};

const Pause: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.5)', transformOrigin: `1430px 640px` }}>
    <Countdown scene={scene} seconds={5} x={1970} y={760} tick={TICK} label={<span />} />
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const a = wf(s, 0, 'two'), b = wf(s, 0, 'triangle'), c = wf(s, 0, 'slanted');
  const pulse = 0.5 + 0.5 * Math.sin((f - c) / 7);
  const F = lerpF({ ...FQ, ox: 576 }, FQ, ease(f, s.frames - 20, 18)); // centred, then slides to its place on the question scene
  return (
    <>
      <Stage>
        <Tri F={F} name="PAB" o={v(f, a)} />
        <Tri F={F} name="PBC" o={v(f, b)} />
        <Tri F={F} name="PAC" color={GRN} outline o={v(f, c)} />
        <Tri F={F} name="PAC" color={GRN} op={0.12 + 0.18 * pulse} o={v(f, c)} />
        <Fig F={F} segs={{ A: 1, B: 1, C: 1 }} note={1} />
        <Lbl p={pacAt(F)} text="?" color={GRN} size={56} o={v(f, c)} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const rectAt = wf(s, 0, 'rectangle');
  const letters = sq(s, 0, 'a b c d', 'rectangle');
  const A = sq(s, 1, 'zero zero', 'a at')[1], B = sq(s, 1, 'twelve zero', 'b at')[1], Cc = sq(s, 1, 'twelve eight', 'c at')[1], D = sq(s, 1, 'zero eight', 'd at')[1];
  const pAt = wf(s, 2, 'point'), pab = wf(s, 2, 'p a b'), eight = wf(s, 2, 'eighteen'), pbc = wf(s, 2, 'p b c'), twenty = wf(s, 2, 'twenty');
  const pac = wf(s, 3, 'p a c');
  const pul = [wf(s, 3, 'two'), wf(s, 3, 'eight'), wf(s, 3, 'ten'), wf(s, 3, 'twenty'), wf(s, 3, 'thirty')];
  return (
    <>
      <Stage>
        <Tri F={FQ} name="PAB" o={v(f, pab)} />
        <Tri F={FQ} name="PBC" o={v(f, pbc)} />
        <Tri F={FQ} name="PAC" color={GRN} outline o={v(f, pac)} />
        <Fig F={FQ} rect={ease(f, rectAt, 40)} segs={{ A: v(f, pab), B: v(f, pab), C: v(f, pbc) }} pdot={v(f, pAt)} plab={v(f, pAt)} note={v(f, rectAt)}
          cor={letters.map((t) => v(f, t, undefined, 6))} coord={[A, B, Cc, D].map((t) => v(f, t, undefined, 8))} />
        <Lbl p={cen(FQ, 'PAB')} text="18" color={BLU} o={v(f, eight)} />
        <Lbl p={cen(FQ, 'PBC')} text="20" color={AMB} o={v(f, twenty)} />
        <Lbl p={pacAt(FQ)} text="?" color={GRN} size={56} o={v(f, pac)} />
      </Stage>
      <QCard m={[pab, pbc, pac]} />
      <ChoiceRow y={560} start={12} pulse={(i) => pul[i]} />
    </>
  );
};

const QStatic: React.FC = () => {
  return (
    <>
      <Stage>
        <Tri F={FQ} name="PAB" />
        <Tri F={FQ} name="PBC" />
        <Tri F={FQ} name="PAC" color={GRN} outline />
        <Fig F={FQ} segs={{ A: 1, B: 1, C: 1 }} coord={[1, 1, 1, 1]} note={1} />
        <Lbl p={cen(FQ, 'PAB')} text="18" color={BLU} />
        <Lbl p={cen(FQ, 'PBC')} text="20" color={AMB} />
        <Lbl p={pacAt(FQ)} text="?" color={GRN} size={56} />
      </Stage>
      <QCard />
      <ChoiceRow y={560} start={0} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tw = wf(s, 0, 'twelve'), ei = wf(s, 0, 'eight'), dg = wf(s, 1, 'diagonal'), hh = wf(s, 1, 'height'), hd = wf(s, 1, 'hard');
  const Pp = PT(FQ);
  // foot of the perpendicular from P to AC, in screen space
  const a = Pp.A, c = Pp.C, p = Pp.P;
  const dx = c[0] - a[0], dy = c[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  const foot: Pt = [a[0] + t * dx, a[1] + t * dy];
  const pulse = 0.5 + 0.5 * Math.sin((f - dg) / 7);
  return (
    <>
      <Stage>
        <Tri F={FQ} name="PAB" o={0.8} />
        <Tri F={FQ} name="PBC" o={0.8} />
        <Tri F={FQ} name="PAC" color={GRN} op={0.2 + 0.2 * pulse * ease(f, dg, 8)} />
        <Fig F={FQ} segs={{ A: 1, B: 1, C: 1 }} coord={[1, 1, 1, 1]} diag={1} diagW={5 + 7 * ease(f, dg, 14)} note={1} />
        <Lbl p={cen(FQ, 'PAB')} text="18" color={BLU} />
        <Lbl p={cen(FQ, 'PBC')} text="20" color={AMB} />
        <Seg a={p} b={foot} color={INK} w={6} dash="12 10" p={ease(f, hh, 14)} />
        <Lbl p={add(foot, [-30, -44])} text="?" color={GRN} size={60} o={v(f, hd)} />
        <SideTag F={FQ} side="AB" text="12" o={v(f, tw)} />
        <SideTag F={FQ} side="BC" text="8" o={v(f, ei)} />
      </Stage>
      <QCard />
      <ChoiceRow y={560} start={0} />
      <Chip x={PX} y={700} start={tw} color={INK} size={50}>12 wide</Chip>
      <Chip x={PX + 290} y={700} start={ei} color={INK} size={50}>8 tall</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QStatic />
    <Pause scene={scene} />
  </>
);

const Sol1Find: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const m = ease(f, wf(s, 0, "let's"), 40);
  const F = lerpF(FQ, FS, m);
  const Pp = PT(F);
  const g = (x: number, y: number) => gx(F, x, y);
  const pabAt = wf(s, 0, 'triangle'), twelve = wf(s, 0, 'twelve');
  const L2 = s.lines[2].from, L3 = s.lines[3].from, L4 = s.lines[4].from;
  const six = wf(s, 1, 'six'), six2 = wf(s, 1, 'six', 1), hgt = wf(s, 1, 'height'), eighteen = wf(s, 1, 'eighteen'), three = wf(s, 1, 'three');
  const pbc = wf(s, 2, 'triangle'), eight = wf(s, 2, 'eight'), half8 = wf(s, 2, 'half'), four = wf(s, 2, 'four');
  const four2 = wf(s, 3, 'four'), twenty = wf(s, 3, 'twenty'), hgt3 = wf(s, 3, 'its height'), five = wf(s, 3, 'five');
  const twelve4 = wf(s, 4, 'twelve'), minus = wf(s, 4, 'minus'), seven = wf(s, 4, 'seven'), seven2 = wf(s, 4, 'seven', 1), three4 = wf(s, 4, 'three');
  return (
    <>
      <Stage>
        <Tri F={F} name="PAB" o={v(f, pabAt) * (f < L2 ? 1 : 0.3)} />
        <Tri F={F} name="PBC" o={v(f, pbc) * (f < L4 ? 1 : 0.3)} />
        <Fig F={F} coord={[1, 1, 1, 1]} segs={{ A: v(f, pabAt), B: v(f, pabAt), C: v(f, pbc) }} note={1 - Math.min(1, m * 3)} pd={[-36, 42]} />
        <SideTag F={F} side="AB" text="12" o={v(f, twelve)} />
        <SideTag F={F} side="BC" text="8" o={v(f, eight)} />
        {/* height of PAB */}
        <Seg a={Pp.P} b={g(7, 0)} dash="12 10" w={5} p={ease(f, hgt, 14)} o={f < L3 ? 1 : 0.5} />
        <Lbl p={add(g(7, 1.5), [-30, 0])} text="h" o={v(f, hgt + 6) * (f < three ? 1 : 0)} />
        <Lbl p={add(g(7, 1.5), [-30, 0])} text="3" o={v(f, three)} />
        {/* height of PBC */}
        <Seg a={Pp.P} b={g(12, 3)} dash="12 10" w={5} p={ease(f, wf(s, 3, 'its height'), 14)} o={f < L4 ? 1 : 0.5} />
        <Lbl p={add(g(9.5, 3), [0, -34])} text="h" o={v(f, hgt3 + 6) * (f < five ? 1 : 0)} />
        <Lbl p={add(g(9.5, 3), [0, -34])} text="5" o={v(f, five)} />
        {/* the 7 across */}
        <Seg a={g(0, 0)} b={g(7, 0)} color={GRN} w={9} o={v(f, seven2)} />
        <Lbl p={add(g(3.5, 0), [0, -34])} text="7" color={GRN} o={v(f, seven2)} />
        <Lbl p={add(Pp.P, [-105, -34])} text="(7, 3)" color={INK} o={v(f, three4)} />
      </Stage>
      <Row x={PX} y={130} tex={T`\dfrac{1}{2} \times 12 = 6`} start={six} end={half8} />
      <EqSplit x={PX} y={270} parts={[[T`6 \times \text{height}`, six2], [T`= 18`, eighteen]]} end={half8} />
      <Row x={PX} y={355} tex={T`\text{height} = 3`} start={three} end={half8} />
      <EqSplit x={PX} y={130} parts={[[T`\dfrac{1}{2} \times 8`, half8], [T`= 4`, four]]} end={L4} />
      <EqSplit x={PX} y={270} parts={[[T`4 \times \text{height}`, four2], [T`= 20`, twenty]]} end={L4} />
      <Row x={PX} y={355} tex={T`\text{height} = 5`} start={five} end={L4} />
      <EqSplit x={PX} y={170} parts={[[T`12`, twelve4], [T`{}- 5`, minus], [T`= 7`, seven]]} />
      <Chip x={PX} y={290} start={three4} color={GRN} size={50}>P = (7, 3)</Chip>
    </>
  );
};

/** The three pieces of ABC around P, pushed apart by `sep` pixels. */
const PIECES = ['PAB', 'PBC', 'PAC'];
const pieceOff = (F: Fx, name: string, sep: number): Pt => {
  const c = cen(F, name), c0 = cen(F, 'ABC');
  const dx = c[0] - c0[0], dy = c[1] - c0[1], l = Math.hypot(dx, dy) || 1;
  return [(dx / l) * sep, (dy / l) * sep];
};

const Sol1Cut: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const F = FS;
  const g = (x: number, y: number) => gx(F, x, y);
  const Pp = PT(F);
  const L1 = s.lines[1].from, L2 = s.lines[2].from, L3 = s.lines[3].from, L4 = s.lines[4].from, L5 = s.lines[5].from;
  const diag = ease(f, wf(s, 0, 'diagonal'), 55);
  const twelveAcross = wf(s, 0, 'twelve across'), eightUp = wf(s, 0, 'eight up'), three = wf(s, 0, 'three'), two = wf(s, 0, 'two');
  const six = wf(s, 1, 'six'), four = wf(s, 1, 'four'), farther = wf(s, 1, 'farther'), only3 = wf(s, 1, 'three'), below = wf(s, 1, 'below');
  const abc = wf(s, 2, 'triangle'), half = wf(s, 2, 'half'), halfOf = wf(s, 2, 'half', 1), tw = wf(s, 2, 'twelve'), forty = wf(s, 2, 'forty');
  const ja = wf(s, 3, 'a'), jb = wf(s, 3, 'b'), jc = wf(s, 3, 'and'), cuts = wf(s, 3, 'cuts'), pieces = wf(s, 3, 'pieces');
  const nPab = wf(s, 3, 'p a b'), nPbc = wf(s, 3, 'p b c'), nPac = wf(s, 3, 'p a c');
  const sep = ease(f, cuts, 40) * 14;
  const sepOn = f >= cuts;
  const e18 = wf(s, 4, 'eighteen'), e20 = wf(s, 4, 'twenty'), e38 = wf(s, 4, 'thirty'), e48 = wf(s, 4, 'forty');
  const ten = wf(s, 5, 'ten');
  const pc = (nm: string, at2: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at2) / 30)));
  const lab = (nm: string): Pt => add(cen(F, nm), pieceOff(F, nm, sep));
  return (
    <>
      <Stage>
        <Tri F={F} name="ABC" o={v(f, abc) * (sepOn ? 0 : 1)} op={0.16} />
        {!sepOn && (
          <>
            <Fig F={F} coord={[1, 1, 1, 1]} diag={diag} diagW={5} pd={[-36, 42]} segs={{ A: v(f, ja), B: v(f, jb), C: v(f, jc) }} />
          </>
        )}
        {sepOn && (
          <>
            <Seg a={Pp.A} b={Pp.D} w={7} />
            <Seg a={Pp.D} b={Pp.C} w={7} />
            <Fig F={F} rect={0} coord={[1, 1, 1, 1]} pdot={0} plab={0} />
          </>
        )}
        <SideTag F={F} side="AB" text="12" />
        <SideTag F={F} side="BC" text="8" />
        {/* L1: steps 3 across, 2 up */}
        <Seg a={g(0, 0)} b={g(3, 0)} color={GRN} w={8} dash="10 8" o={v(f, three, six)} />
        <Seg a={g(3, 0)} b={g(3, 2)} color={GRN} w={8} dash="10 8" o={v(f, two, six)} />
        <Lbl p={add(g(1.5, 0), [0, -32])} text="3" color={GRN} o={v(f, three, six)} />
        <Lbl p={add(g(3, 1), [34, 0])} text="2" color={GRN} o={v(f, two, six)} />
        {/* L2: (6, 4) on the line, P below it */}
        <Seg a={g(6, 0)} b={g(6, 4)} color={INK} w={5} dash="10 8" p={ease(f, six, 20)} o={v(f, six, L3)} />
        <Seg a={g(0, 0)} b={g(6, 0)} color={GRN} w={9} o={v(f, six, L3)} />
        <Lbl p={add(g(3, 0), [0, -32])} text="6" color={GRN} o={v(f, six, L3)} />
        <Lbl p={add(g(6, 2), [-30, 0])} text="4" o={v(f, four, L3)} />
        <circle cx={g(6, 4)[0]} cy={g(6, 4)[1]} r={12} fill={GRN} opacity={v(f, four, L3)} />
        <Seg a={Pp.P} b={g(7, 0)} color={INK} w={5} dash="10 8" o={v(f, farther, L3)} />
        <Lbl p={add(g(7, 1.2), [32, 0])} text="3" o={v(f, only3, L3)} />
        <circle cx={Pp.P[0]} cy={Pp.P[1]} r={14 + 12 * pc('p', below)} fill="none" stroke={GRN} strokeWidth={7} opacity={v(f, below, L3) * (1 - pc('p', below) * 0.4)} />
        {/* L4-L6: the three pieces */}
        {sepOn && PIECES.map((nm) => (
          <g key={nm}>
            <Tri F={F} name={nm} op={0.4} off={pieceOff(F, nm, sep)} />
            <Tri F={F} name={nm} outline color={INK} w={4} off={pieceOff(F, nm, sep)} />
          </g>
        ))}
        {sepOn && <Tri F={F} name="PAB" outline w={10} o={pc('x', nPab)} off={pieceOff(F, 'PAB', sep)} />}
        {sepOn && <Tri F={F} name="PBC" outline w={10} o={pc('x', nPbc)} off={pieceOff(F, 'PBC', sep)} />}
        {sepOn && <Tri F={F} name="PAC" outline w={10} o={pc('x', nPac)} off={pieceOff(F, 'PAC', sep)} />}
        <Lbl p={lab('PAB')} text="18" color={BLU} o={v(f, e18)} />
        <Lbl p={lab('PBC')} text="20" color={AMB} o={v(f, e20)} />
        <Lbl p={add(pacAt(F), pieceOff(F, 'PAC', sep))} text="?" color={GRN} size={56} o={v(f, e20) * (f < ten ? 1 : 0)} />
        <Lbl p={add(pacAt(F), pieceOff(F, 'PAC', sep))} text="10" color={OK} size={56} o={v(f, ten)} />
      </Stage>
      {/* panel */}
      <Chip x={PX} y={170} start={twelveAcross} end={L1} color={INK} size={50}>12 across</Chip>
      <Chip x={PX + 340} y={170} start={eightUp} end={L1} color={INK} size={50}>8 up</Chip>
      <Chip x={PX} y={290} start={three} end={four} color={GRN} size={50}>3 across for 2 up</Chip>
      <Chip x={PX} y={170} start={four} end={L2} color={GRN} size={50}>(6, 4) is on the line</Chip>
      <Chip x={PX} y={290} start={below} end={L2} color={RED} size={50}>P is below the line</Chip>
      <Chip x={PX} y={170} start={half} end={nPab} color={INK} size={50}>half the rectangle</Chip>
      <EqSplit x={PX} y={290} parts={[[T`\dfrac{1}{2} \times 12 \times 8`, halfOf], [T`= 48`, forty]]} end={nPab} size={56} />
      <Chip x={PX} y={170} start={nPab} end={L4} color={BLU} size={50} solid>PAB</Chip>
      <Chip x={PX} y={280} start={nPbc} end={L4} color={AMB} size={50} solid>PBC</Chip>
      <Chip x={PX} y={390} start={nPac} end={L4} color={GRN} size={50} solid>PAC</Chip>
      <EqSplit x={PX} y={190} parts={[[T`18`, e18], [T`{}+ 20`, e20], [T`= 38`, e38]]} size={62} />
      <EqSplit x={PX} y={320} parts={[[T`48 - 38`, e48], [T`= 10`, ten]]} size={66} lastColor={OK} />
      <Chip x={PX} y={460} start={ten + 6} color={OK} size={56} solid>10 ✓</Chip>
      <Confetti x={1500} y={600} start={ten + 10} seed={7} />
      <Chime at={lineEnd(s, 5)} />
      {void [L5, tw]}
    </>
  );
};

const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L1 = s.lines[1].from, L2 = s.lines[2].from, L3 = s.lines[3].from, L4 = s.lines[4].from, L5 = s.lines[5].from, L6 = s.lines[6].from, L7 = s.lines[7].from;
  const find = wf(s, 0, 'find');
  const side = wf(s, 1, 'side'), dside = wf(s, 1, "d's"), pab1 = wf(s, 1, 'p a b'), pbc1 = wf(s, 1, 'p b c'), cover = wf(s, 1, 'cover');
  const least = wf(s, 2, 'forty'), but = wf(s, 2, 'but'), th38 = wf(s, 2, 'thirty'), back = wf(s, 2, 'so'), bside = wf(s, 2, "b's");
  const pbc3 = wf(s, 3, 'p b c'), pda3 = wf(s, 3, 'p d a'), heights = wf(s, 3, 'heights'), tw = wf(s, 3, 'twelve');
  const half4 = wf(s, 4, 'half'), forty4 = wf(s, 4, 'forty'), makes = wf(s, 4, 'makes'), t28 = wf(s, 4, 'twenty');
  const pbc5 = wf(s, 5, 'p b c'), forty5 = wf(s, 5, 'forty'), pab5 = wf(s, 5, 'p a b'), pac5 = wf(s, 5, 'p a c'), pda5 = wf(s, 5, 'p d a'), t285 = wf(s, 5, 'twenty');
  const t286 = wf(s, 6, 'twenty'), m18 = wf(s, 6, 'minus'), ten6 = wf(s, 6, 'ten');
  const when = wf(s, 7, 'finding');
  // P moves to the D side (ghost) in line 1 and comes back in line 2
  const ghost = ease(f, dside, 22) * (1 - ease(f, back, 24));
  const P = mix([7, 3], [4, 6.2], ghost) as Pt;
  const F = withP(FS, P);
  const g = (x: number, y: number) => gx(F, x, y);
  const Pp = PT(F);
  const triOn = (a: number, b: number) => v(f, a, b);
  const bar = (x: number, y: number, w: number, color: string, text: string, o: number, grad?: string) => (
    <div key={text + x + y} style={{ position: 'absolute', left: x, top: y, width: w, height: 84, boxSizing: 'border-box', background: grad ?? color, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 50, fontWeight: 900, opacity: o, whiteSpace: 'nowrap' }}>{text}</div>
  );
  const bars1 = v(f, pbc5), bars2 = v(f, pab5);
  const P60 = 15; // px per unit of area in the two 48-bars
  return (
    <>
      <Stage>
        {/* L2 (lines 1-2): D side and the two triangles on the ghost P */}
        <Tri F={withP(FS, P)} name="ABC" op={0.1} o={v(f, side, L3)} />
        <polygon points={poly([g(0, 0), g(12, 8), g(0, 8)])} fill={VIO} fillOpacity={0.18} opacity={v(f, dside, back)} />
        <Tri F={F} name="PAB" o={triOn(pab1, back + 10)} />
        <Tri F={F} name="PBC" o={triOn(pbc1, back + 10)} />
        <Tri F={FS} name="ABC" outline color={GRN} w={10} o={v(f, cover, L2)} />
        {/* L4 opposite triangles */}
        <Tri F={FS} name="PBC" o={v(f, pbc3, L7 + 99999)} op={f >= L5 ? 0.18 + 0.3 * v(f, pbc5) : 0.35} />
        <Tri F={FS} name="PDA" o={v(f, pda3, L6)} op={f >= L5 ? 0.2 : 0.35} />
        <Tri F={FS} name="PDA" outline w={10} o={v(f, pda5, L6)} />
        <Tri F={FS} name="PAB" o={v(f, pab5)} op={f >= pda5 ? 0.12 : 0.35} />
        <Tri F={FS} name="PAC" color={GRN} o={v(f, pac5)} op={f >= pda5 ? 0.12 : 0.35} />
        <Tri F={FS} name="PAC" color={GRN} o={v(f, L6)} op={0.4} />
        <Fig F={F} coord={[1, 1, 1, 1]} diag={ease(f, side, 20)} diagW={f >= side && f < L2 + 20 ? 9 : 5} segs={{ A: f >= L3 ? 0 : 1, B: f >= L3 ? 0 : 1, C: f >= L3 ? 0 : 1 }} pdot={1} pcol={ghost > 0.05 ? RED : INK} />
        <SideTag F={F} side="AB" text="12" />
        <SideTag F={F} side="BC" text="8" />
        {/* heights across: PBC (amber, 5) and PDA (violet, 7) add to 12 */}
        <Seg a={Pp.P} b={FS && gx(FS, 12, 3)} color={AMB} w={8} dash="12 10" p={ease(f, heights, 14)} o={v(f, pbc3, L4)} />
        <Seg a={Pp.P} b={gx(FS, 0, 3)} color={VIO} w={8} dash="12 10" p={ease(f, heights, 14)} o={v(f, pbc3, L4)} />
        <g opacity={v(f, tw, L4)}>
          <line x1={gx(FS, 0, 0)[0]} y1={640} x2={gx(FS, 12, 0)[0]} y2={640} stroke={INK} strokeWidth={6} />
          <line x1={gx(FS, 0, 0)[0]} y1={624} x2={gx(FS, 0, 0)[0]} y2={656} stroke={INK} strokeWidth={6} />
          <line x1={gx(FS, 12, 0)[0]} y1={624} x2={gx(FS, 12, 0)[0]} y2={656} stroke={INK} strokeWidth={6} />
        </g>
        <Lbl p={[gx(FS, 6, 0)[0], 690]} text="12" o={v(f, tw, L4)} />
        {/* areas */}
        <Lbl p={cen(FS, 'PBC')} text="20" color={AMB} o={v(f, makes, L6)} />
        <Lbl p={add(cen(FS, 'PDA'), [-10, 0])} text="28" color={VIO} o={v(f, t28, L6)} />
        <Lbl p={pacAt(FS)} text="10" color={OK} size={56} o={v(f, ten6)} />
      </Stage>
      <Chip x={PX} y={170} start={find} end={L1} color={VIO} size={50}>no need to find P</Chip>
      <Chip x={PX} y={170} start={side} end={L2} color={INK} size={50}>which side of AC?</Chip>
      <Chip x={PX} y={280} start={dside} end={L2} color={VIO} size={50}>D's side</Chip>
      <Chip x={PX} y={390} start={cover} end={L2} color={GRN} size={50}>cover all of ABC</Chip>
      <Row x={PX} y={170} tex={T`\ge 48`} start={least} end={pda3} strike={but} />
      <Row x={PX} y={280} tex={T`38 < 48`} start={th38} end={pda3} />
      <Chip x={PX} y={400} start={bside} end={pda3} color={OK} size={50} solid>B's side</Chip>
      <EqSplit x={PX} y={170} parts={[[T`\dfrac{1}{2} \times 8 \times 12`, half4], [T`= 48`, forty4]]} end={L5} size={56} />
      <EqSplit x={PX} y={340} parts={[[T`48 - 20`, makes], [T`= 28`, t28]]} end={L5} size={60} />
      {/* L6: two bars of 48 */}
      <div style={{ position: 'absolute', left: PX, top: 160, fontSize: 52, fontWeight: 900, color: INK, opacity: bars1 * (f < L6 ? 1 : 0) }}>both make 48</div>
      {f >= pbc5 && f < L6 && (
        <>
          {bar(PX, 240, 20 * P60, AMB, 'PBC 20', bars1)}
          {bar(PX + 20 * P60, 240, 28 * P60, VIO, 'PDA 28', bars1)}
          {bar(PX, 370, 20 * P60, AMB, 'PBC 20', bars1)}
          {bar(PX + 20 * P60, 370, 28 * P60, BLU, 'PAB + PAC', bars2, `linear-gradient(90deg, ${BLU} 64%, ${GRN} 64%)`)}
          <div style={{ position: 'absolute', left: PX, top: 470, fontSize: 52, fontWeight: 900, color: VIO, opacity: v(f, t285) }}>PDA matches PAB + PAC: 28</div>
          <div style={{ position: 'absolute', left: PX + 20 * P60 - 3, top: 232, width: 6, height: 232, background: INK, opacity: v(f, pda5) * 0.5 }} />
        </>
      )}
      <EqSplit x={PX} y={200} parts={[[T`28`, t286], [T`{}- 18`, m18], [T`= 10`, ten6]]} size={64} lastColor={OK} />
      <Chip x={PX} y={340} start={when} color={VIO} size={50} wrap>Pick this way when finding P itself would take extra work</Chip>
    </>
  );
};

const TRAP = { ox: 230, oy: 720, ux: 46, uy: 46, W: 12, H: 8, p: [7, 3] as Pt } as Fx;
const TCard: React.FC<{ from: number; to?: number; value: string; fig: React.ReactNode; children?: React.ReactNode }> = ({ from, to, value, fig, children }) => {
  const f = useCurrentFrame();
  const o = v(f, from, to);
  if (o <= 0.01) return null;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 120, top: 130, width: 1680, height: 690, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `8px solid ${RED}`, boxShadow: '0 10px 34px rgba(30,40,80,0.09)' }} />
      <div style={{ position: 'absolute', left: 170, top: 150, display: 'flex', alignItems: 'center', gap: 22 }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 18, padding: '0 28px', fontSize: 72, fontWeight: 900 }}>{value}</span>
        <svg width={64} height={64} viewBox="0 0 64 64"><XS x={32} y={32} s={20} /></svg>
      </div>
      <Stage><g>{fig}</g></Stage>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const T0 = 0, T1 = s.lines[1].from, T2 = s.lines[2].from, T3 = s.lines[3].from, T4 = s.lines[4].from;
  const Tg = TRAP;
  const base = (extra: React.ReactNode) => (<>{extra}<Fig F={Tg} cor={[1, 1, 1, 1]} /></>);
  const RX = 920;
  // card 1: two
  const tw1 = wf(s, 0, 'twenty'), e1 = wf(s, 0, 'eighteen'), pab0 = wf(s, 0, 'p a b'), piece = wf(s, 0, 'piece'), pbc0 = wf(s, 0, 'p b c', 0);
  // card 2: eight
  const t282 = wf(s, 1, 'twenty'), away = wf(s, 1, 'away'), pbc1 = wf(s, 1, 'p b c'), pab1 = wf(s, 1, 'p a b'), e182 = wf(s, 1, 'eighteen');
  // card 3: twenty-eight
  const pda2 = wf(s, 2, 'p d a'), step = wf(s, 2, 'step'), want = wf(s, 2, 'we want');
  // card 4: thirty
  const pcd3 = wf(s, 3, 'p c d'), top = wf(s, 3, 'top'), hgt = wf(s, 3, 'height'), five = wf(s, 3, 'five'), six = wf(s, 3, 'six'), thirty = wf(s, 3, 'thirty', 1);
  // card 5: habit
  const before = wf(s, 4, 'before'), pieces = wf(s, 4, 'pieces');
  return (
    <>
      <TCard from={T0} to={T1} value="2" fig={base(<><Tri F={Tg} name="PAB" o={v(f, e1)} /><Tri F={Tg} name="PBC" o={v(f, tw1)} /><Lbl p={cen(Tg, 'PAB')} text="18" color={BLU} o={v(f, e1)} /><Lbl p={cen(Tg, 'PBC')} text="20" color={AMB} o={v(f, tw1)} /></>)}>
        <EqSplit x={RX} y={250} parts={[[T`20`, tw1], [T`{}- 18`, e1]]} size={64} />
        <Chip x={RX} y={400} start={pab0} color={RED} size={50} strike={piece + 6}>PAB is a piece of PBC</Chip>
      </TCard>
      <TCard from={T1} to={T2} value="8" fig={base(<><Tri F={Tg} name="PAB" o={v(f, pab1)} /><Tri F={Tg} name="PBC" color={RED} op={0.45} o={v(f, pbc1)} /><Lbl p={cen(Tg, 'PAB')} text="18" color={BLU} o={v(f, e182)} /></>)}>
        <Row x={RX} y={250} tex={T`28 - 20`} start={t282} size={64} strike={away} />
        <Chip x={RX} y={400} start={pbc1} color={RED} size={50}>that takes away PBC</Chip>
        <EqSplit x={RX} y={540} parts={[[T`28`, pab1], [T`{}- \text{PAB}`, pab1 + 6]]} size={64} color={OK} />
      </TCard>
      <TCard from={T2} to={T3} value="28" fig={base(<><Tri F={Tg} name="PDA" o={v(f, pda2)} /><Tri F={Tg} name="PAC" color={GRN} outline o={v(f, want)} /><Lbl p={cen(Tg, 'PDA')} text="28" color={VIO} o={v(f, pda2)} /></>)}>
        <Chip x={RX} y={250} start={pda2} color={VIO} size={50}>PDA = 28</Chip>
        <Chip x={RX} y={380} start={step} color={INK} size={50}>a step on the way</Chip>
        <Chip x={RX} y={510} start={want} color={GRN} size={50}>we want PAC</Chip>
      </TCard>
      <TCard from={T3} to={T4} value="30" fig={base(<>
        <Tri F={Tg} name="PCD" o={v(f, pcd3)} />
        <Seg a={gx(Tg, 0, 8)} b={gx(Tg, 12, 8)} color={GRY} w={14} o={v(f, top)} />
        <Seg a={PT(Tg).P} b={gx(Tg, 7, 8)} dash="10 8" w={6} p={ease(f, hgt, 14)} />
        <Lbl p={add(gx(Tg, 7, 5.5), [34, 0])} text="5" o={v(f, five)} />
        <Lbl p={add(cen(Tg, 'PCD'), [-70, -20])} text="30" color={INK} o={v(f, T3 + 2)} />
      </>)}>
        <EqSplit x={RX} y={250} parts={[[T`8 - 3`, hgt], [T`= 5`, five]]} size={64} />
        <EqSplit x={RX} y={390} parts={[[T`6 \times 5`, six], [T`= 30`, thirty]]} size={64} />
        <Chip x={RX} y={530} start={pcd3} color={INK} size={50}>PCD, not PAC</Chip>
      </TCard>
      <div style={{ position: 'absolute', left: 280, top: 190, width: 1360, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `8px solid ${OK}`, padding: '36px 60px', boxShadow: '0 10px 34px rgba(30,40,80,0.09)', textAlign: 'center', fontSize: 60, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, before) }}>
        <div style={{ color: OK, fontSize: 52, marginBottom: 12 }}>The habit</div>
        Before you subtract, check which pieces make up the bigger area.
        <div style={{ marginTop: 28, opacity: v(f, pieces) }}><Tex tex={T`28 = \text{PAB} + \text{PAC}`} size={64} color={VIO} /></div>
      </div>
      {void [T0, T3]}
    </>
  );
};

const VCard: React.FC<{ m?: [number, number, number] }> = ({ m = [-999, -999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: 250, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '20px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
      Rectangle ABCD is 10 wide and 6 tall, with AB on the bottom. Point P is inside. Triangle <ColMark on={m[0]} bg="rgba(60,131,246,0.25)">PAB has area 10</ColMark> and triangle <ColMark on={m[1]} bg="rgba(245,159,10,0.28)">PBC has area 9</ColMark>. What is the <ColMark on={m[2]} bg={C.primarySoft}>area of triangle PAC</ColMark>?
    </div>
  );
};

const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const rect = wf(s, 0, 'rectangle'), ten = wf(s, 0, 'ten'), six = wf(s, 0, 'six'), pAt = wf(s, 0, 'point');
  const pab = wf(s, 1, 'p a b'), t10 = wf(s, 1, 'ten'), pbc = wf(s, 1, 'p b c'), nine = wf(s, 1, 'nine'), pac = wf(s, 1, 'p a c');
  const letters = sq(s, 0, 'a b c d', 'rectangle');
  return (
    <>
      <Stage>
        <Tri F={FV} name="PAB" o={v(f, pab)} />
        <Tri F={FV} name="PBC" o={v(f, pbc)} />
        <Tri F={FV} name="PAC" color={GRN} outline o={v(f, pac)} />
        <Fig F={FV} rect={ease(f, rect, 40)} segs={{ A: v(f, pab), B: v(f, pab), C: v(f, pbc) }} pdot={v(f, pAt)} plab={v(f, pAt)} note={v(f, rect)} cor={letters.map((t) => v(f, t, undefined, 6))} />
        <SideTag F={FV} side="AB" text="10" o={v(f, ten)} />
        <SideTag F={FV} side="BC" text="6" o={v(f, six)} />
        <Lbl p={cen(FV, 'PAB')} text="10" color={BLU} o={v(f, t10)} />
        <Lbl p={cen(FV, 'PBC')} text="9" color={AMB} o={v(f, nine)} />
        <Lbl p={pacAt(FV)} text="?" color={GRN} size={56} o={v(f, pac)} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 140, fontSize: 76, fontWeight: 900, color: GRN, ...fadeUp(f, 2) }}>Your turn!</div>
      <VCard m={[pab, pbc, pac]} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Tri F={FV} name="PAB" />
      <Tri F={FV} name="PBC" />
      <Tri F={FV} name="PAC" color={GRN} outline />
      <Fig F={FV} segs={{ A: 1, B: 1, C: 1 }} note={1} />
      <SideTag F={FV} side="AB" text="10" />
      <SideTag F={FV} side="BC" text="6" />
      <Lbl p={cen(FV, 'PAB')} text="10" color={BLU} />
      <Lbl p={cen(FV, 'PBC')} text="9" color={AMB} />
      <Lbl p={pacAt(FV)} text="?" color={GRN} size={56} />
    </Stage>
    <div style={{ position: 'absolute', left: PX, top: 140, fontSize: 76, fontWeight: 900, color: GRN }}>Your turn!</div>
    <VCard />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.5)', transformOrigin: '1430px 640px' }}>
      <Countdown scene={scene} seconds={5} x={1430} y={870} tick={TICK} label={<span />} />
    </div>
  </>
);

const VAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const F = FVT;
  const L1 = s.lines[1].from, L2 = s.lines[2].from, L3 = s.lines[3].from;
  const half = wf(s, 0, 'half'), ten0 = wf(s, 0, 'ten'), six0 = wf(s, 0, 'six'), thirty = wf(s, 0, 'thirty');
  const given = wf(s, 1, 'two'), nineteen = wf(s, 1, 'nineteen'), less = wf(s, 1, 'less'), soP = wf(s, 1, 'so'), bs = wf(s, 1, "b's");
  const fill = wf(s, 2, 'three'), t30 = wf(s, 2, 'thirty'), m19 = wf(s, 2, 'nineteen');
  const e11 = wf(s, 3, 'eleven');
  const Pp = PT(F);
  const sepOn = f >= fill;
  const win = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - fill) / 40)));
  const pc = (a: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 30)));
  void win; void pc;
  return (
    <>
      <Stage>
        <Tri F={F} name="ABC" op={0.16} o={v(f, half)} />
        <SideTag F={F} side="AB" text="10" />
        <SideTag F={F} side="BC" text="6" />
        {sepOn && <Tri F={F} name="PAB" op={0.4} o={v(f, fill)} />}
        {sepOn && <Tri F={F} name="PBC" op={0.4} o={v(f, fill)} />}
        {sepOn && <Tri F={F} name="PAC" color={GRN} op={0.4} o={v(f, fill)} />}
        <Fig F={F} diag={ease(f, half, 40)} pdot={v(f, soP)} plab={v(f, soP)} segs={{ A: v(f, fill), B: v(f, fill), C: v(f, fill) }} />
        <Lbl p={cen(F, 'PAB')} text="10" color={BLU} o={v(f, fill)} />
        <Lbl p={cen(F, 'PBC')} text="9" color={AMB} o={v(f, fill)} />
        <Lbl p={pacAt(F)} text="?" color={GRN} size={56} o={v(f, fill) * (f < e11 ? 1 : 0)} />
        <Lbl p={pacAt(F)} text="11" color={OK} size={56} o={v(f, e11)} />
        <circle cx={Pp.P[0]} cy={Pp.P[1]} r={0} />
      </Stage>
      <EqSplit x={PX} y={170} parts={[[T`\dfrac{1}{2} \times 10 \times 6`, half + 20], [T`= 30`, thirty]]} end={L2} size={58} />
      <EqSplit x={PX} y={170} parts={[[T`\dfrac{1}{2} \times 10 \times 6 = 30`, L2]]} size={50} color={C.muted} />
      <EqSplit x={PX} y={340} parts={[[T`10 + 9`, given], [T`= 19`, nineteen], [T`< 30`, less]]} end={t30} size={62} />
      <Chip x={PX} y={480} start={bs} end={t30} color={OK} size={50} solid>P is on B's side</Chip>
      <EqSplit x={PX} y={340} parts={[[T`30`, t30], [T`{}- 19`, m19], [T`= 11`, e11]]} size={66} lastColor={OK} />
      <Chip x={PX} y={470} start={e11 + 6} color={OK} size={56} solid>11 ✓</Chip>
      <Confetti x={1500} y={650} start={e11 + 10} seed={11} />
      <Chime at={lineEnd(s, 3)} />
      {void [L1, L3, ten0, six0]}
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const R: Fx = { ox: 110, oy: 700, ux: 62, uy: 62, W: 12, H: 8, p: [7, 3] };
  const L1 = s.lines[1].from, L2 = s.lines[2].from;
  const abc = wf(s, 0, 'slanted'), take = wf(s, 0, 'take'), know = wf(s, 0, 'triangles');
  const side = wf(s, 1, 'side'), pt = wf(s, 1, 'point');
  const rest = v(f, take);
  return (
    <>
      <Stage>
        <Tri F={R} name="ABC" color={GRY} op={0.2} />
        <Tri F={R} name="PAB" o={rest} />
        <Tri F={R} name="PBC" o={rest} />
        <Tri F={R} name="PAC" color={GRN} op={0.5} o={v(f, abc)} />
        <Fig F={R} diag={1} segs={{ A: 1, B: 1, C: 1 }} cor={[1, 1, 1, 1]} />
      </Stage>
      <Row x={PX} y={200} tex={T`\text{PAC} = \text{ABC} - \text{PAB} - \text{PBC}`} start={abc} end={L1} size={54} />
      <Chip x={PX} y={330} start={know} end={L1} color={GRN} size={50}>take away what you know</Chip>
      <Chip x={PX} y={200} start={side} end={L2} color={INK} size={50}>which side of the diagonal?</Chip>
      <Chip x={PX} y={320} start={pt} end={L2} color={OK} size={50}>check where P is</Chip>
      <SignOff start={at(s, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-find': Sol1Find,
  'sol1-cut': Sol1Cut,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the rectangle with P, 18 and 20 given, PAC = ?. No answer, no choices.
export const Thumb: React.FC = () => {
  const TF: Fx = { ox: 100, oy: 560, ux: 44, uy: 52, W: 12, H: 8, p: [5.76, 2.64] };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['The', 'Slanted', <span key="t" style={{ color: GRN }}>Triangle</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <Tri F={TF} name="PAB" />
        <Tri F={TF} name="PBC" />
        <Tri F={TF} name="PAC" color={GRN} op={0.3} />
        <Fig F={TF} segs={{ A: 1, B: 1, C: 1 }} />
        <Lbl p={add(cen(TF, 'PAB'), [0, 12])} text="18" color={BLU} size={60} />
        <Lbl p={cen(TF, 'PBC')} text="20" color={AMB} size={60} />
        <Lbl p={pacAt(TF)} text="?" color={GRN} size={56} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void pop;
