import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-chords-half-circle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i. Throws if the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    let found = false;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) {
        cur = k + toks.length;
        found = true;
        break;
      }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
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

// ---------- geometry ----------
// Screen pixels (y down). Question figure = the bank SVG x 2.8, NOT to scale (7 looks about 1.2 times 2), but every drawn fact is true in it.
type G = { A: Pt; B: Pt; C: Pt; D: Pt; O: Pt; M: Pt; R: number };
const G1: G = { A: [184, 470], B: [856, 470], C: [712.6, 194.8], D: [405.2, 154.2], O: [520, 470], M: [630.6, 312.1], R: 336 };
/** True-shape figure: A(-r,0) B(r,0), chords BC = CD = a walk up the upper arc, k px per unit. */
const geom = (r: number, a: number, k: number, cx: number, cy: number): G => {
  const th = 2 * Math.asin(a / (2 * r));
  const mp = (x: number, y: number): Pt => [cx + x * k, cy - y * k];
  const B = mp(r, 0);
  const D = mp(r * Math.cos(2 * th), r * Math.sin(2 * th));
  return { A: mp(-r, 0), B, C: mp(r * Math.cos(th), r * Math.sin(th)), D, O: mp(0, 0), M: [(B[0] + D[0]) / 2, (B[1] + D[1]) / 2], R: r * k };
};
const G2 = geom(9, 6, 340 / 9, 520, 470); // variant: 6, 6, 14, r = 9
/** The same figure shrunk by k about its centre and moved to (cx, cy). */
const small = (g: G, k: number, cx: number, cy: number): G => {
  const m = (p: Pt): Pt => [cx + (p[0] - g.O[0]) * k, cy + (p[1] - g.O[1]) * k];
  return { A: m(g.A), B: m(g.B), C: m(g.C), D: m(g.D), O: m(g.O), M: m(g.M), R: g.R * k };
};

type Cam = (p: Pt) => Pt;
const ID: Cam = (p) => p;
/** Uniform zoom s about base point `src`, which lands on `dest`. */
const mkCam = (s: number, dest: Pt, src: Pt = [520, 470]): Cam => (p) => [dest[0] + s * (p[0] - src[0]), dest[1] + s * (p[1] - src[1])];

const BLUE = C.blue;
const VIO = C.violet;
const GRN = C.primary;
const AMB = C.amber;
const RED = C.red;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const strike = (s: string) => `{\\color{#ef4343}\\cancel{${s}}}`;

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const norm = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerpP = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const off = (p: Pt, d: Pt, n: number): Pt => [p[0] + d[0] * n, p[1] + d[1] * n];

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], p)} y2={lerp(a[1], b[1], p)} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 28 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);

const Shade: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={o} />;

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const [ux, uy] = norm(p, q);
  const [mx, my] = mid(p, q);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 16} y1={cy + ux * 16} x2={cx + uy * 16} y2={cy - ux * 16} />;
      })}
    </g>
  );
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const d1 = norm(t, toward);
  const d2 = norm(t, along);
  const a = off(t, d1, s);
  const b = off(a, d2, s);
  const c = off(t, d2, s);
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4.5} opacity={o} />;
};

/** Small ">" arrow marks along a segment, to say "parallel". */
const Chev: React.FC<{ p: Pt; q: Pt; color: string; o: number }> = ({ p, q, color, o }) => {
  if (o <= 0) return null;
  const u = norm(p, q);
  const m = mid(p, q);
  const tip = off(m, u, 14);
  const nrm: Pt = [-u[1], u[0]];
  const a = off(off(tip, u, -26), nrm, 18);
  const b = off(off(tip, u, -26), nrm, -18);
  return <path d={`M ${a[0]} ${a[1]} L ${tip[0]} ${tip[1]} L ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

type LetterO = number | { A?: number; B?: number; C?: number; D?: number };
const NTS: Pt = [210, 822];

/** The circle, quadrilateral ABCD and letters. Overlays go in `children` (same pixel space, same camera). `nts` = place of the "not to scale" tag. */
const Fig: React.FC<{
  g: G;
  cam?: Cam;
  s?: number;
  circ?: number;
  quad?: number;
  quadO?: number;
  letters?: LetterO;
  clip?: boolean;
  nts?: Pt;
  ntsPulse?: number;
  children?: React.ReactNode;
}> = ({ g, cam = ID, s = 1, circ = 1, quad = 1, quadO = 1, letters = 1, clip = false, nts, ntsPulse = 0, children }) => {
  const [ox, oy] = cam(g.O);
  const R = g.R * s;
  const A = cam(g.A);
  const B = cam(g.B);
  const Cc = cam(g.C);
  const D = cam(g.D);
  const lo = typeof letters === 'number' ? { A: letters, B: letters, C: letters, D: letters } : { A: 0, B: 0, C: 0, D: 0, ...letters };
  const L = (p: Pt, base: Pt, n: number): Pt => off(p, norm(g.O, base), n);
  // keep a letter clear of the chapter pill (top-left, down to y ~ 118, across to x ~ 510)
  const clear = (p: Pt, q: Pt): Pt => (q[1] < 138 && q[0] < 520 ? [p[0] - 70, p[1]] : q);
  const d = `M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${Cc[0]} ${Cc[1]} L ${D[0]} ${D[1]} Z`;
  return (
    <>
      <defs>
        <clipPath id="figclip">
          <rect x={0} y={0} width={945} height={870} />
        </clipPath>
      </defs>
      <g clipPath={clip ? 'url(#figclip)' : undefined}>
        <circle cx={ox} cy={oy} r={R} fill={C.card} fillOpacity={clip ? 0 : 0.7 * Math.min(1, circ * 2)} stroke={C.ink} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${ox} ${oy})`} />
        {quad > 0 && quadO > 0 && <path d={d} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - quad} opacity={quadO} />}
        {children}
        <Lbl p={L(A, g.A, 46)} text="A" o={lo.A} />
        <Lbl p={L(B, g.B, 48)} text="B" o={lo.B} />
        <Lbl p={L(Cc, g.C, 50)} text="C" o={lo.C} />
        <Lbl p={clear(D, L(D, g.D, 50))} text="D" o={lo.D} />
      </g>
      {nts && <Lbl p={nts} text="not to scale" color={ntsPulse > 0.05 ? RED : C.muted} size={48 + 10 * ntsPulse} />}
    </>
  );
};

/** Side-length labels outside the chords: BC, CD, DA. */
const Sides: React.FC<{ g: G; cam?: Cam; o: [number, number, number]; txt?: [string, string, string]; col?: [string, string, string] }> = ({ g, cam = ID, o, txt = ['2', '2', '7'], col = [BLUE, BLUE, GRN] }) => {
  const B = cam(g.B);
  const Cc = cam(g.C);
  const D = cam(g.D);
  const A = cam(g.A);
  const O = cam(g.O);
  // outside the arc when it runs close to the chord, else between chord and arc: never on the circle line
  const place = (p: Pt, q: Pt, t: string): Pt => {
    const m = mid(p, q);
    const sag = Math.hypot(p[0] - O[0], p[1] - O[1]) - Math.hypot(m[0] - O[0], m[1] - O[1]);
    return off(m, norm(O, m), sag > 100 ? 52 : sag + (t.length > 1 ? 54 : 40));
  };
  return (
    <>
      <Lbl p={place(B, Cc, txt[0])} text={txt[0]} color={col[0]} size={58} o={o[0]} />
      <Lbl p={place(Cc, D, txt[1])} text={txt[1]} color={col[1]} size={58} o={o[1]} />
      <Lbl p={place(D, A, txt[2])} text={txt[2]} color={col[2]} size={58} o={o[2]} />
    </>
  );
};

// ---------- panel helpers ----------
const PX0 = 1000;

const Eq: React.FC<{ y: number; start: number; tex: string; tex2?: string; swap?: number; size?: number; x?: number; color?: string; out?: number }> = ({ y, start, tex, tex2, swap, size = 56, x = PX0, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const t = tex2 !== undefined && swap !== undefined && f >= swap ? tex2 : tex;
  const vis = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (vis <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * vis }}>
      <Tex tex={t} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 48, out, children }) => {
  const f = useCurrentFrame();
  const vis = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (vis <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 12) * vis }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; out?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start, out, color = RED, children }) => {
  const f = useCurrentFrame();
  const vis = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (vis <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '14px 28px', boxShadow: '0 8px 30px rgba(239,67,67,0.14)', ...fadeUp(f, start), opacity: ease(f, start, 14) * vis }}>
      {children}
    </div>
  );
};

const Reveal: React.FC<{ x: number; y: number; start: number; label: string }> = ({ x, y, start, label }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '12px 56px', fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {label}
        </div>
      )}
    </>
  );
};

// ---------- the question card (right column, same place in every scene that shows it) ----------
const CH = ['4', '8', '\\sqrt{65}', '9', '11'];
const QT = (n: string) => <Tex tex={n} size={50} />;

/** `marks` = frames for the two highlights (question scene only); `start` = when the card fades in (negative = already there). */
const QCard: React.FC<{ start: number; choicesAt?: number; marks?: [number, number]; variant?: boolean; ch?: boolean }> = ({ start, choicesAt = start + 12, marks = [-1, -1], variant = false, ch = true }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: PX0, top: 105, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 38px', fontSize: 48, fontWeight: 600, lineHeight: 1.38, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
        {variant ? (
          <>
            Now {QT('BC = CD = 6')} and <span style={{ whiteSpace: 'nowrap' }}>{QT('DA = 14')}.</span> {QT('AB')} is still a diameter. What is {QT('AB')}?
          </>
        ) : (
          <>
            Quadrilateral <Mark on={marks[0]}>{QT('ABCD')} has its corners on a circle</Mark>, and <Mark on={marks[1]}>{QT('\\overline{AB}')} is a diameter</Mark> of the circle. Also {QT('BC = CD = 2')} and {QT('DA = 7')}. The figure is not drawn to scale. What is {QT('AB')}?
          </>
        )}
      </div>
      {ch && !variant && <Choices x={PX0} y={600} start={(i) => choicesAt + i * 5} items={CH.map((c) => <Tex key={c} tex={c} size={50} />)} />}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const [t1, t2, t3] = sq(scene, 0, 'two two seven');
  const seg = (a: number) => ease(f, a - 14, 16);
  const ab = pulse(f, at(scene, 1, 0.05), at(scene, 1, 0.6)) + ease(f, at(scene, 1, 0.6), 10) * 0.55;
  const circ = ease(f, 0, 30);
  return (
    <>
      <QCard start={at(scene, 1, 0.0)} choicesAt={at(scene, 1, 0.0)} />
      <Stage>
        <Fig g={g} circ={circ} quad={0} letters={{ A: ease(f, t3, 8), B: ease(f, 20, 8), C: ease(f, t1, 8), D: ease(f, t2, 8) }}>
          <Seg a={g.B} b={g.C} color={C.ink} w={9} p={seg(t1)} />
          <Seg a={g.C} b={g.D} color={C.ink} w={9} p={seg(t2)} />
          <Seg a={g.D} b={g.A} color={C.ink} w={9} p={seg(t3)} />
          <Seg a={g.A} b={g.B} color={C.ink} w={8} o={ease(f, at(scene, 1, 0.05), 6)} />
          <Seg a={g.A} b={g.B} color={VIO} w={14} o={Math.min(1, ab)} />
          <Lbl p={[520, 420]} text="?" color={VIO} size={110} o={ease(f, at(scene, 1, 0.05), 8)} />
          <Sides g={g} o={[pop(f, t1) > 0 ? 1 : 0, pop(f, t2) > 0 ? 1 : 0, pop(f, t3) > 0 ? 1 : 0]} />
        </Fig>
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const [la, lb, lc, ld] = sq(scene, 0, 'a b c d', 'quadrilateral');
  const dia = wf(scene, 1, 'diameter');
  const [two, seven] = sq(scene, 2, 'two seven');
  const ABhi = pulse(f, wf(scene, 1, 'a'), dia + 30) + ease(f, dia + 30, 10) * 0.5;
  const ring = (a: number) => pulse(f, a, a + 14) * 0.9;
  return (
    <>
      <QCard start={-30} marks={[la, dia]} />
      <div style={{ position: 'absolute', left: PX0 + 40, top: 700, ...fadeUp(f, at(scene, 3, 0.05)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: -6 }}>your math tutor</div>
      </div>
      <Stage>
        <Fig g={g} nts={NTS}>
          <Ring p={g.A} color={VIO} o={ring(la)} />
          <Ring p={g.B} color={VIO} o={ring(lb)} />
          <Ring p={g.C} color={VIO} o={ring(lc)} />
          <Ring p={g.D} color={VIO} o={ring(ld)} />
          <Seg a={g.A} b={g.B} color={VIO} w={14} o={Math.min(1, ABhi)} />
          <Sides g={g} o={[ease(f, two, 8), ease(f, two + 12, 8), ease(f, seven, 8)]} />
          <Lbl p={[520, 420]} text="AB = ?" color={VIO} size={62} o={ease(f, wf(scene, 2, 'long'), 8)} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const np = pulse(f, wf(scene, 0, 'not'), wf(scene, 0, 'scale', 20));
  const hl = ease(f, wf(scene, 1, 'a'), 10);
  const glow = 0.5 + 0.5 * Math.sin(f / 6);
  const ruler = ease(f, wf(scene, 0, 'measuring'), 10);
  const cx = ease(f, wf(scene, 0, 'help'), 6);
  return (
    <>
      <QCard start={-30} />
      <Stage>
        <Fig g={g} nts={NTS} ntsPulse={np}>
          <Seg a={g.A} b={g.B} color={VIO} w={14 + 6 * glow * hl} o={hl} />
          <Sides g={g} o={[1, 1, 1]} />
        </Fig>
        <g opacity={ruler}>
          <rect x={1010} y={735} width={360} height={70} rx={10} fill="#fde68a" stroke={C.ink} strokeWidth={5} />
          {Array.from({ length: 11 }, (_, i) => <line key={i} x1={1035 + i * 31} y1={735} x2={1035 + i * 31} y2={i % 2 ? 765 : 780} stroke={C.ink} strokeWidth={4} />)}
        </g>
        <XMark at={[1190, 770]} size={110} opacity={cx} />
      </Stage>
      <Chip x={PX0 + 400} y={730} start={wf(scene, 1, "that's")} color={VIO} size={52}>goal: AB = ?</Chip>
    </>
  );
};

const makePause = (g0: G, variant: boolean): SceneComponent => ({ scene }) => {
  const g = small(g0, 0.5, 275, 455);
  const labels: [string, string, string] = variant ? ['6', '6', '14'] : ['2', '2', '7'];
  return (
    <>
      <QCard start={-30} variant={variant} />
      <Stage>
        <Fig g={g} nts={variant ? undefined : [275, 720]}>
          <Seg a={g.A} b={g.B} color={VIO} w={12} />
          <Sides g={g} o={[1, 1, 1]} txt={labels} />
          <Lbl p={[g.O[0], g.O[1] - 50]} text="AB = ?" color={VIO} size={52} />
        </Fig>
      </Stage>
      <Countdown scene={scene} seconds={5} x={757} y={600} tick={TICK} />
    </>
  );
};

const THALES_ANG = [158, 128, 62, 36, 147, 109.98];

const Thales: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const times = [wf(scene, 0, 'any'), wf(scene, 0, 'other'), wf(scene, 0, 'circle'), wf(scene, 0, 'both'), wf(scene, 0, 'diameter'), wf(scene, 2, 'the')];
  let a = THALES_ANG[0];
  for (let i = 1; i < times.length; i++) if (f >= times[i]) a = lerp(THALES_ANG[i - 1], THALES_ANG[i], ease(f, times[i], 12));
  const R = g.R;
  const P: Pt = [g.O[0] + R * Math.cos((a * Math.PI) / 180), g.O[1] - R * Math.sin((a * Math.PI) / 180)];
  const po = ease(f, times[0], 8);
  const mk = ease(f, wf(scene, 1, 'angle'), 8);
  const u1 = norm(P, g.A);
  const u2 = norm(P, g.B);
  const bis = norm([0, 0], [u1[0] + u2[0], u1[1] + u2[1]]);
  const settle = ease(f, times[5] + 8, 14);
  return (
    <>
      <Stage>
        <Fig g={g} quadO={0} nts={NTS} letters={{ A: 1, B: 1, C: 0, D: settle }}>
          <Seg a={g.A} b={g.B} color={C.ink} w={8} />
          <Shade pts={[g.A, g.D, g.B]} color={GRN} o={0.14 * settle} />
          <Seg a={g.B} b={g.D} color={AMB} w={9} dash="16 12" o={settle} />
          <Seg a={g.D} b={g.A} color={C.ink} w={8} o={settle} />
          <Seg a={P} b={g.A} color={VIO} w={8} o={po * (1 - settle)} />
          <Seg a={P} b={g.B} color={VIO} w={8} o={po * (1 - settle)} />
          <RightMark at={P} toward={g.A} along={g.B} o={mk} s={Math.min(24, 0.5 * Math.hypot(P[0] - g.A[0], P[1] - g.A[1]), 0.5 * Math.hypot(P[0] - g.B[0], P[1] - g.B[1]))} />
          <Dot p={P} color={VIO} r={13} o={po} />
          <Lbl p={off(P, bis, 78)} text="90°" color={VIO} size={52} o={mk} />
          <Lbl p={((q: Pt): Pt => [q[0], Math.max(q[1], 142)])(off(P, norm(g.O, P), 52))} text="P" color={VIO} size={52} o={po * (1 - settle)} />
        </Fig>
      </Stage>
      <Eq y={150} start={wf(scene, 1, 'ninety')} tex={'\\angle APB = 90^\\circ'} />
      <Eq y={270} start={wf(scene, 2, 'right')} tex={'\\angle ADB = 90^\\circ'} />
    </>
  );
};

/** What the figure keeps from the Thales scene on: triangle ABD, its diagonal BD, the right angle at D. */
const Base: React.FC<{ g: G; o?: number }> = ({ g, o = 1 }) => (
  <>
    <Shade pts={[g.A, g.D, g.B]} color={GRN} o={0.1 * o} />
    <Seg a={g.B} b={g.D} color={AMB} w={8} dash="16 12" o={o} />
    <RightMark at={g.D} toward={g.A} along={g.B} o={o} s={20} />
  </>
);

const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const o0 = ease(f, wf(scene, 0, 'center'), 10);
  const oRad = ease(f, wf(scene, 0, 'radius'), 14);
  const oLbl = ease(f, wf(scene, 0, 'o'), 8);
  const t1 = wf(scene, 1, 'two');
  const cHi = pulse(f, t1 - 6, t1 + 70) * 0.9;
  const tk = ease(f, t1 + 10, 10);
  const o1 = wf(scene, 1, 'o is');
  const od = ease(f, o1, 14);
  const o2 = ease(f, at(scene, 2, 0.05), 40);
  const m0 = wf(scene, 3, 'halfway');
  const m4 = ease(f, m0, 10);
  const half = ease(f, wf(scene, 3, 'half'), 10);
  const rt = ease(f, wf(scene, 3, 'right'), 10);
  const farC = off(g.C, norm(g.O, g.C), 16);
  return (
    <>
      <Stage>
        <Fig g={g} nts={NTS}>
          <Base g={g} />
          <Seg a={g.C} b={g.B} color={BLUE} w={13} o={cHi} />
          <Seg a={g.C} b={g.D} color={BLUE} w={13} o={cHi} />
          <Ticks p={g.B} q={g.C} n={1} color={BLUE} o={tk} />
          <Ticks p={g.C} q={g.D} n={1} color={BLUE} o={tk} />
          <Seg a={g.O} b={g.B} color={VIO} w={9} p={oRad} />
          <Seg a={g.O} b={g.D} color={VIO} w={9} p={od} />
          <Ticks p={g.O} q={g.B} n={2} color={VIO} o={od} />
          <Ticks p={g.O} q={g.D} n={2} color={VIO} o={od} />
          <Lbl p={[690, 432]} text="r" color={VIO} size={52} o={oRad} />
          <Lbl p={[418, 330]} text="r" color={VIO} size={52} o={od} />
          <Seg a={g.O} b={farC} color={RED} w={7} dash="14 10" p={o2} />
          <Dot p={g.O} color={C.ink} r={10} o={o0} />
          <Lbl p={[g.O[0], g.O[1] + 44]} text="O" size={50} o={oLbl} />
          <RightMark at={g.M} toward={g.B} along={g.O} o={rt} s={18} />
          <Ticks p={g.B} q={g.M} n={3} color={AMB} o={half} />
          <Ticks p={g.M} q={g.D} n={3} color={AMB} o={half} />
          <Dot p={g.M} color={RED} r={10} o={m4} />
          <Lbl p={[g.M[0] + 52, g.M[1] + 8]} text="M" size={50} o={ease(f, wf(scene, 3, 'm'), 8)} />
          <Sides g={g} o={[tk, tk, 0]} />
        </Fig>
      </Stage>
      <Eq y={150} start={t1} tex={`CB = CD = ${cl('#3c83f6', '2')}`} />
      <Eq y={260} start={wf(scene, 1, 'one radius')} tex={`OB = OD = ${cl('#7b61ff', 'r')}`} />
      <Eq y={390} start={wf(scene, 3, 'half')} tex={'BM = MD,\\quad OC \\perp BD'} />
    </>
  );
};

const Midline: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const [oAt, mAt] = [wf(scene, 0, 'o'), wf(scene, 0, 'm')];
  const ring = ease(f, oAt, 10);
  const ring2 = ease(f, mAt, 10);
  const seg = wf(scene, 1, 'segment');
  const om = ease(f, seg, 16);
  const da = ease(f, wf(scene, 1, 'third'), 10);
  const par = ease(f, wf(scene, 1, 'third', 24), 10);
  const half = ease(f, wf(scene, 1, 'half'), 10);
  return (
    <>
      <Stage>
        <Fig g={g} nts={NTS}>
          <Base g={g} />
          <Seg a={g.O} b={g.C} color={RED} w={6} dash="14 10" o={0.5} />
          <Seg a={g.D} b={g.A} color={GRN} w={13} o={da} />
          <Seg a={g.O} b={g.M} color={VIO} w={13} o={1} p={om} />
          <Chev p={g.O} q={g.M} color={VIO} o={par} />
          <Chev p={g.D} q={g.A} color={GRN} o={par} />
          <Ring p={g.O} color={VIO} o={ring} />
          <Ring p={g.M} color={VIO} o={ring2} />
          <Dot p={g.O} color={C.ink} />
          <Dot p={g.M} color={C.ink} />
          <Lbl p={[g.O[0], g.O[1] + 46]} text="O" size={50} o={ring} />
          <Lbl p={[g.M[0] + 52, g.M[1] + 8]} text="M" size={50} o={ring2} />
          <Lbl p={[g.O[0] - 112, g.O[1] - 118]} text="half" color={VIO} size={52} o={half} />
          <Sides g={g} o={[0, 0, 1]} />
        </Fig>
      </Stage>
      <Eq y={150} start={wf(scene, 1, 'third', 24)} tex={`${cl('#7b61ff', 'OM')} \\parallel ${cl('#21c45d', 'DA')}`} />
      <Eq y={270} start={wf(scene, 2, 'half')} tex={'OM = \\dfrac{1}{2}\\, DA'} />
      <Eq y={440} start={wf(scene, 2, 'seven')} tex={'OM = \\dfrac{1}{2} \\cdot 7 = \\dfrac{7}{2}'} />
    </>
  );
};

/** Wedge zoom: scale s, from the wedge B-O-M-C at the left (t = 0) to the whole figure (t = 1). */
const zoomCam = (s: number, t: number): Cam => mkCam(s, [lerp(174, 520, t), lerp(732, 470, t)]);

const Pyth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const s = 1.8;
  const cam = zoomCam(s, 0);
  const [B, O, M, Cc] = [g.B, g.O, g.M, g.C].map(cam) as Pt[];
  const oc = ease(f, wf(scene, 0, 'o'), 14);
  const cm = pulse(f, wf(scene, 1, 'piece'), wf(scene, 1, 'equal')) + ease(f, wf(scene, 1, 'equal'), 10) * 0.55;
  const cmLbl = ease(f, wf(scene, 1, 'r'), 10);
  const bmo = ease(f, wf(scene, 2, 'triangle'), 14);
  const bmc = ease(f, wf(scene, 3, 'triangle'), 14);
  const twoL = ease(f, wf(scene, 3, 'equals'), 10);
  return (
    <>
      <Stage>
        <Fig g={g} cam={cam} s={s} clip letters={{ B: 1, C: 1 }} nts={NTS}>
          <Shade pts={[B, M, O]} color={VIO} o={0.2 * bmo * (1 - bmc * 0.5)} />
          <Shade pts={[B, M, Cc]} color={RED} o={0.28 * bmc} />
          <Seg a={O} b={Cc} color={RED} w={6} dash="14 10" o={0.6} />
          <Seg a={O} b={B} color={C.ink} w={7} />
          <Seg a={B} b={M} color={C.ink} w={7} />
          <Seg a={O} b={Cc} color={VIO} w={12} o={oc * (1 - Math.min(1, cm))} p={1} />
          <Seg a={M} b={Cc} color={RED} w={16} o={Math.min(1, cm)} />
          <RightMark at={M} toward={B} along={O} o={1} s={24} />
          <Dot p={O} color={C.ink} r={10} />
          <Dot p={M} color={C.ink} r={10} />
          <Lbl p={[O[0] - 34, O[1] - 38]} text="O" size={50} />
          <Lbl p={[M[0] - 50, M[1] + 8]} text="M" size={50} />
          <Lbl p={off(lerpP(O, Cc, 0.8), [-0.82, -0.57], 50)} text="r" color={VIO} size={52} o={oc * (1 - ease(f, wf(scene, 1, 'piece'), 8))} />
          <Lbl p={off(mid(M, Cc), [-0.82, -0.57], 112)} text="r − 7/2" color={RED} size={52} o={cmLbl} />
          <Lbl p={[mid(O, B)[0], mid(O, B)[1] + 50]} text="r" color={VIO} size={52} o={bmo} />
          <Lbl p={off(mid(O, M), [-0.82, -0.57], 62)} text="7/2" color={C.ink} size={52} />
          <Lbl p={off(mid(B, Cc), [0.89, -0.46], 107)} text="2" color={BLUE} size={52} o={twoL} />
        </Fig>
      </Stage>
      <Eq y={92} start={wf(scene, 0, 'r')} tex={`OC = ${cl('#7b61ff', 'r')}`} />
      <Eq y={172} start={wf(scene, 1, 'r')} tex={`${cl('#ef4343', 'CM')} = r - \\dfrac{7}{2}`} />
      <Eq y={326} start={wf(scene, 2, 'squared')} tex={'BM^2 = r^2 - \\left(\\dfrac{7}{2}\\right)^2'} />
      <Eq y={518} start={wf(scene, 2, 'forty-nine')} tex={'\\phantom{BM^2} = r^2 - \\dfrac{49}{4}'} />
      <Eq y={700} start={wf(scene, 3, 'plus')} tex={'BM^2 + CM^2'} />
      <Eq y={700} start={wf(scene, 3, 'equals')} tex={'\\phantom{BM^2 + CM^2} = 2^2 = 4'} />
    </>
  );
};

const Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const t = ease(f, at(scene, 4, 0), 24);
  const s = lerp(1.8, 1, t);
  const cam = zoomCam(s, t);
  const [B, O, M, Cc, A] = [g.B, g.O, g.M, g.C, g.A].map(cam) as Pt[];
  const ad = ease(f, wf(scene, 4, 'twice'), 12);
  return (
    <>
      <Stage>
        <Fig g={g} cam={cam} s={s} clip letters={{ A: t, B: 1, C: t, D: t }} nts={NTS}>
          <Seg a={O} b={Cc} color={RED} w={6} dash="14 10" o={0.6} />
          <Shade pts={[B, M, O]} color={VIO} o={0.2 * (1 - t)} />
          <Seg a={O} b={B} color={C.ink} w={7} />
          <Seg a={B} b={M} color={C.ink} w={7} />
          <Seg a={A} b={O} color={VIO} w={12} o={ad} />
          <Seg a={O} b={B} color={VIO} w={12} o={ad} />
          <RightMark at={M} toward={B} along={O} o={1} s={Math.max(14, 24 * s * 0.6)} />
          <Dot p={O} color={C.ink} r={10} />
          <Dot p={M} color={C.ink} r={10} />
          <Lbl p={[O[0] - 34, O[1] - 38]} text="O" size={50} />
          <Lbl p={[M[0] - 50, M[1] + 8]} text="M" size={50} />
          <Lbl p={[mid(A, O)[0], mid(A, O)[1] + 46]} text="4" color={VIO} size={56} o={ad} />
          <Lbl p={[mid(O, B)[0], mid(O, B)[1] + 46]} text="4" color={VIO} size={56} o={ad} />
        </Fig>
      </Stage>
      <Eq y={95} start={at(scene, 0, 0)} tex={'\\left(r^2 - \\dfrac{49}{4}\\right)'} tex2={`\\left(r^2 - ${strike('\\dfrac{49}{4}')}\\right)`} swap={wf(scene, 0, 'cancel')} />
      <Eq y={256} start={at(scene, 0, 0.1)} tex={'+\\left(r^2 - 7r + \\dfrac{49}{4}\\right) = 4'} tex2={`+\\left(r^2 - 7r + ${strike('\\dfrac{49}{4}')}\\right) = 4`} swap={wf(scene, 0, 'cancel')} />
      <Eq y={424} start={wf(scene, 1, 'two')} tex={'2r^2 - 7r - 4 = 0'} />
      <Eq y={508} start={wf(scene, 2, 'two')} tex={'(2r + 1)(r - 4) = 0'} />
      <Eq y={596} start={wf(scene, 3, 'a')} tex={'r = -\\dfrac{1}{2}'} tex2={`r = ${strike('-\\dfrac{1}{2}')}`} swap={wf(scene, 3, 'negative')} />
      <Eq y={620} x={1450} start={wf(scene, 3, 'four')} tex={`r = ${cl('#21c45d', '4')}`} />
      <Chip x={1640} y={610} start={wf(scene, 3, 'four')} color={VIO} size={48}>radius</Chip>
      <Eq y={752} start={wf(scene, 4, 'twice')} tex={'AB = 2r'} tex2={'AB = 2r = 8'} swap={wf(scene, 4, 'eight')} />
      <Reveal x={1650} y={785} start={lineEnd(scene, 4)} label="B  8" />
    </>
  );
};

const Ptolemy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const dg = ease(f, wf(scene, 1, 'diagonal'), 18);
  const marks = ease(f, wf(scene, 2, 'angles'), 10);
  const dl = ease(f, wf(scene, 2, 'd'), 10);
  const abd = ease(f, wf(scene, 3, 'triangle'), 14) * (1 - ease(f, wf(scene, 4, 'triangle'), 10));
  const abc = ease(f, wf(scene, 4, 'triangle'), 14);
  return (
    <>
      <Stage>
        <Fig g={g} nts={NTS}>
          <Seg a={g.A} b={g.B} color={BLUE} w={11} o={dg} />
          <Seg a={g.C} b={g.D} color={BLUE} w={11} o={dg} />
          <Seg a={g.B} b={g.C} color={AMB} w={11} o={dg} />
          <Seg a={g.D} b={g.A} color={AMB} w={11} o={dg} />
          <Shade pts={[g.A, g.D, g.B]} color={GRN} o={0.16 * abd} />
          <Shade pts={[g.A, g.C, g.B]} color={RED} o={0.16 * abc} />
          <Seg a={g.A} b={g.C} color={VIO} w={9} p={dg} />
          <Seg a={g.B} b={g.D} color={VIO} w={9} p={dg} />
          <RightMark at={g.C} toward={g.A} along={g.B} o={marks} s={22} />
          <RightMark at={g.D} toward={g.A} along={g.B} o={marks} s={22} />
          <Sides g={g} o={[1, 1, 1]} col={[AMB, BLUE, AMB]} />
          <Lbl p={[520, 515]} text="d" color={BLUE} size={60} o={dl} />
        </Fig>
      </Stage>
      <Chip x={PX0} y={105} start={wf(scene, 0, 'ptolemy\'s')} color={VIO} size={48}>Ptolemy's theorem</Chip>
      <Eq y={195} start={wf(scene, 1, 'diagonal')} tex={`${cl('#7b61ff', 'AC \\cdot BD')}`} />
      <Eq y={275} start={wf(scene, 1, 'equals')} tex={`= ${cl('#3c83f6', 'AB \\cdot CD')} + ${cl('#f59f0a', 'BC \\cdot DA')}`} />
      <Eq y={375} start={wf(scene, 2, 'd')} tex={'AB = d'} />
      <Eq y={465} start={wf(scene, 3, 'root')} tex={'BD = \\sqrt{d^2 - 49}'} />
      <Eq y={555} start={wf(scene, 4, 'root')} tex={'AC = \\sqrt{d^2 - 4}'} />
      <Eq y={645} start={at(scene, 5, 0)} tex={'\\sqrt{d^2 - 4}\\,\\sqrt{d^2 - 49}'} />
      <Eq y={730} start={wf(scene, 5, 'two')} tex={'= 2 \\cdot 7 + 2 \\cdot d'} />
    </>
  );
};

const HL = (s: string) => cl('#7b61ff', s);

const Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const fadeAll = at(scene, 4, 0.0);
  const fig = 1 - ease(f, at(scene, 5, 0.0), 12);
  const e = (i: number, tex: string, y: number, st: number, extra: { tex2?: string; swap?: number } = {}) => (
    <Eq key={i} x={975} y={y} start={st} out={fadeAll} tex={tex} {...extra} />
  );
  return (
    <>
      <div style={{ opacity: fig }}>
        <Stage>
          <Fig g={g} nts={NTS}>
            <Seg a={g.A} b={g.C} color={VIO} w={8} />
            <Seg a={g.B} b={g.D} color={VIO} w={8} />
            <Sides g={g} o={[1, 1, 1]} col={[AMB, BLUE, AMB]} />
            <Lbl p={[520, 515]} text="d" color={BLUE} size={60} />
          </Fig>
        </Stage>
      </div>
      {e(0, '(d^2 - 49)(d^2 - 4)', 95, wf(scene, 0, 'square'))}
      {e(1, '= (14 + 2d)^2 = 4(d + 7)^2', 175, wf(scene, 0, 'square', 40))}
      {e(2, `(d - 7)${HL('(d + 7)')}(d^2 - 4)`, 255, wf(scene, 0, 'share'))}
      {e(3, `= 4${HL('(d + 7)')}(d + 7)`, 335, wf(scene, 0, 'factor', 24))}
      {e(4, '(d - 7)(d^2 - 4) = 4(d + 7)', 415, wf(scene, 1, 'minus'))}
      {e(5, 'd^3 - 7d^2 - 4d + 28 = 4d + 28', 495, wf(scene, 2, 'multiply'), { tex2: `d^3 - 7d^2 - 4d + ${strike('28')} = 4d + ${strike('28')}`, swap: wf(scene, 2, 'tidy') })}
      {e(6, 'd^3 - 7d^2 - 8d = 0', 575, wf(scene, 2, 'tidy', 20))}
      {e(7, 'd^2 - 7d - 8 = 0', 655, wf(scene, 2, 'd', 0, 1))}
      {e(8, '(d - 8)(d + 1) = 0', 735, wf(scene, 3, "that's"), { tex2: '(d - 8)(d + 1) = 0 \\,\\Rightarrow\\, d = 8', swap: wf(scene, 3, 'eight', 0, 1) })}
      <Eq y={105} start={at(scene, 4, 0.05)} tex={'d = 8'} size={60} />
      <Eq y={210} start={wf(scene, 4, 'root')} tex={'BD = \\sqrt{64 - 49} = \\sqrt{15}'} />
      <Eq y={310} start={wf(scene, 4, 'root', 0, 1)} tex={'AC = \\sqrt{64 - 4} = \\sqrt{60}'} />
      <Eq y={430} start={wf(scene, 4, 'thirty')} tex={'\\sqrt{15}\\cdot\\sqrt{60} = 30'} />
      <Eq y={530} start={wf(scene, 4, 'fourteen')} tex={'2 \\cdot 7 + 2 \\cdot 8 = 14 + 16'} tex2={'2 \\cdot 7 + 2 \\cdot 8 = 14 + 16 = 30'} swap={wf(scene, 4, 'thirty', 0, 1)} />
      <Chip x={PX0} y={640} start={wf(scene, 4, 'thirty', 6, 1)} color={C.green} size={48}>✓ matches</Chip>
      <WhichOne scene={scene} />
    </>
  );
};

const WhichOne: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s = wf(scene, 5, 'when');
  return (
    <div style={{ position: 'absolute', left: 90, top: 150, width: 800, display: 'flex', flexDirection: 'column', gap: 24, ...fadeUp(f, s) }}>
      <div style={{ fontSize: 60, fontWeight: 900, textAlign: 'center', color: VIO }}>Which one?</div>
      <div style={{ background: C.card, borderRadius: 24, padding: '22px 30px', fontSize: 52, fontWeight: 800, textAlign: 'center', border: `5px solid ${GRN}`, ...fadeUp(f, wf(scene, 5, 'four')) }}>
        Four corners on a circle
      </div>
      <div style={{ textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, ...fadeUp(f, wf(scene, 5, 'you')) }}>↓</div>
      <div style={{ background: C.card, borderRadius: 24, padding: '22px 30px', fontSize: 52, fontWeight: 800, border: `5px solid ${VIO}`, color: VIO, textAlign: 'center', ...fadeUp(f, wf(scene, 5, 'ptolemy')) }}>
        Ptolemy
      </div>
    </div>
  );
};

/** Trap C's side sketch (not on the figure): B, C, D on one straight line, then DA = 7 at a right angle. */
const FakeTri: React.FC<{ o: number; tri: number; leg: number }> = ({ o, tri, leg }) => {
  const B: Pt = [1040, 460];
  const Cc: Pt = [1137, 460];
  const D: Pt = [1234, 460];
  const A: Pt = [1234, 800];
  return (
    <g opacity={o}>
      <Seg a={B} b={D} color={C.ink} w={8} />
      <Seg a={D} b={A} color={GRN} w={8} o={tri} />
      <Seg a={A} b={B} color={RED} w={8} o={tri} />
      <RightMark at={D} toward={B} along={A} o={tri} s={24} />
      {[B, Cc, D].map((p, i) => <Dot key={i} p={p} color={C.ink} r={9} />)}
      <Lbl p={[B[0] - 36, B[1] - 6]} text="B" size={52} />
      <Lbl p={[Cc[0], Cc[1] + 50]} text="C" size={52} />
      <Lbl p={[D[0] + 40, D[1] - 6]} text="D" size={52} />
      <Lbl p={[1088, 418]} text="2" color={BLUE} size={52} />
      <Lbl p={[1186, 418]} text="2" color={BLUE} size={52} />
      <Lbl p={[1276, 630]} text="7" color={GRN} size={52} o={tri} />
      <Lbl p={[1278, 800]} text="A" size={52} o={tri} />
      <Lbl p={[1056, 690]} text="√65?" color={RED} size={52} o={tri} />
      <Lbl p={[mid(B, D)[0], mid(B, D)[1] - 88]} text="4" color={VIO} size={56} o={leg} />
    </g>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G1;
  const sA = at(scene, 0, 0.03);
  const sC = at(scene, 1, 0.03);
  const sD = at(scene, 3, 0.03);
  const sE = at(scene, 5, 0.03);
  const nA = at(scene, 1, 0);
  const nC = at(scene, 3, 0);
  const nD = at(scene, 5, 0);
  const radius = pulse(f, wf(scene, 0, 'radius'), wf(scene, 0, 'we', -4));
  const dbl = ease(f, wf(scene, 0, 'double'), 12);
  const sketch = ease(f, wf(scene, 1, 'straight'), 12) * (1 - ease(f, wf(scene, 2, 'but'), 10));
  const tri = ease(f, wf(scene, 1, 'line'), 14);
  const leg = ease(f, wf(scene, 2, 'four'), 8);
  const bend = pulse(f, wf(scene, 2, 'bends'), wf(scene, 2, 'so', -4));
  const shorter = ease(f, wf(scene, 2, 'shorter'), 8);
  const bent = ease(f, wf(scene, 5, 'bent'), 24);
  const straight = ease(f, wf(scene, 5, 'straight'), 14);
  const lab = (tex: string, color = RED, size = 56) => <Tex tex={tex} size={size} color={color} />;
  return (
    <>
      <Stage>
        <Fig g={g} nts={NTS}>
          <Seg a={g.O} b={g.B} color={RED} w={14} o={radius * 0.9} />
          <Seg a={g.A} b={g.O} color={VIO} w={12} o={dbl * (1 - ease(f, nA, 10))} />
          <Seg a={g.O} b={g.B} color={VIO} w={12} o={dbl * (1 - ease(f, nA, 10))} />
          <Ring p={g.C} color={RED} o={bend * 0.9} r={34} />
          <Seg a={g.B} b={g.D} color={AMB} w={10} dash="14 10" o={Math.min(1, bend * 0.9 + shorter) * (1 - ease(f, nC, 10))} />
          <Seg a={g.B} b={g.C} color={RED} w={12} p={bent} />
          <Seg a={g.C} b={g.D} color={RED} w={12} p={bent} />
          <Seg a={g.D} b={g.A} color={RED} w={12} p={bent} />
          <Seg a={g.A} b={g.B} color={C.green} w={14} o={straight} />
          <Sides g={g} o={[1, 1, 1]} />
          <Lbl p={[520, 520]} text="AB < 11" color={C.green} size={56} o={ease(f, wf(scene, 5, 'longer'), 10)} />
        </Fig>
        <FakeTri o={sketch} tri={tri} leg={leg} />
        <XMark at={[1810, 275]} size={70} opacity={ease(f, wf(scene, 2, 'shorter'), 6) * (1 - ease(f, nC, 10))} />
      </Stage>
      {/* A */}
      <Chip x={PX0} y={120} start={sA} color={RED} size={48} out={nA}>Choice A</Chip>
      <Card x={PX0} y={230} w={640} start={wf(scene, 0, 'four')} out={nA}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {lab(`${strike('AB = 4')}`)}
          {lab('r = 4', VIO)}
          <div style={{ opacity: dbl }}>{lab('AB = 2r = 2 \\times 4', VIO)}</div>
        </div>
      </Card>
      {/* C */}
      <Chip x={PX0} y={120} start={sC} color={RED} size={48} out={nC}>Choice C</Chip>
      <Card x={PX0} y={215} w={750} start={wf(scene, 1, 'sixty-five')} out={nC}>{lab('AB = \\sqrt{7^2 + 4^2} = \\sqrt{65}')}</Card>
      <Eq y={360} x={PX0} start={wf(scene, 2, 'shorter')} out={nC} tex={`${cl('#ef4343', 'BD')} < 4`} />
      {/* D */}
      <Chip x={PX0} y={120} start={sD} color={RED} size={48} out={nD}>Choice D</Chip>
      <Card x={PX0 + 300} y={110} w={420} start={wf(scene, 3, 'seven')} out={nD}>{lab('7 + 2 = 9')}</Card>
      <Card x={PX0} y={255} w={790} start={wf(scene, 4, 'check')} out={nD}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {lab('AC = \\sqrt{81 - 4} = \\sqrt{77}', C.ink)}
          {lab('BD = \\sqrt{81 - 49} = \\sqrt{32}', C.ink)}
          <div style={{ opacity: ease(f, wf(scene, 4, 'about'), 10) }}>{lab('\\sqrt{77}\\cdot\\sqrt{32} \\approx 50')}</div>
          <div style={{ opacity: ease(f, wf(scene, 4, 'right', 0, 0), 10) }}>{lab('14 + 18 = 32')}</div>
        </div>
      </Card>
      <Eq y={690} start={wf(scene, 4, 'thirty')} out={nD} tex={'50 \\neq 32'} color={RED} />
      {/* E */}
      <Chip x={PX0} y={120} start={sE} color={RED} size={48}>Choice E</Chip>
      <Card x={PX0 + 300} y={110} w={560} start={wf(scene, 5, 'eleven')}>{lab('2 + 2 + 7 = 11')}</Card>
      <Eq y={250} start={wf(scene, 5, 'longer')} tex={`${cl('#ef4343', '\\text{bent path}')} > ${cl('#21c45d', 'AB')}`} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G2;
  const dr = ease(f, 4, 26);
  const [six, fourteen] = sq(scene, 0, 'six fourteen');
  const so = (a: number) => ease(f, a, 8);
  return (
    <>
      <Stage>
        <Fig g={g} circ={dr} quad={ease(f, 10, 24)} letters={ease(f, 22, 10)}>
          <Seg a={g.A} b={g.B} color={VIO} w={14} o={ease(f, wf(scene, 1, 'diameter'), 10)} />
          <Sides g={g} o={[so(six), so(six + 12), so(fourteen)]} txt={['6', '6', '14']} />
          <Lbl p={[520, 420]} text="AB = ?" color={VIO} size={62} o={ease(f, wf(scene, 1, 'how'), 10)} />
        </Fig>
      </Stage>
      <Chip x={PX0} y={170} start={six} color={BLUE} size={52}>BC = CD = 6</Chip>
      <Chip x={PX0} y={290} start={fourteen} color={GRN} size={52}>DA = 14</Chip>
      <Chip x={PX0} y={440} start={wf(scene, 1, 'how')} color={VIO} size={56}>AB = ?</Chip>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G2;
  const o = ease(f, at(scene, 0, 0.05), 10);
  return (
    <>
      <Stage>
        <Fig g={g}>
          <Seg a={g.B} b={g.D} color={AMB} w={7} dash="14 10" o={o} />
          <Seg a={g.O} b={g.C} color={RED} w={6} dash="12 8" o={o} />
          <Seg a={g.O} b={g.M} color={VIO} w={11} o={o} />
          <Seg a={g.A} b={g.B} color={VIO} w={12} o={ease(f, wf(scene, 4, 'diameter'), 10)} />
          <Dot p={g.O} color={C.ink} r={9} o={o} />
          <Dot p={g.M} color={C.ink} r={8} o={o} />
          <Lbl p={[g.O[0], g.O[1] + 46]} text="O" size={50} o={o} />
          <Lbl p={[g.M[0] - 56, g.M[1] - 5]} text="M" size={50} o={o} />
          <Lbl p={off(mid(g.O, g.M), [0.63, 0.78], 44)} text="7" color={VIO} size={52} o={ease(f, wf(scene, 0, 'seven'), 8)} />
          <Sides g={g} o={[1, 1, 1]} txt={['6', '6', '14']} />
        </Fig>
      </Stage>
      <Eq y={95} start={wf(scene, 0, 'seven')} tex={'OM = 7'} tex2={'OM = 7,\\; CM = r - 7'} swap={wf(scene, 0, 'piece')} />
      <Eq y={178} start={wf(scene, 1, 'squared')} tex={'(r^2 - 49) + (r - 7)^2'} />
      <Eq y={262} start={wf(scene, 1, 'thirty-six')} tex={'\\phantom{(r^2 - 49)} = 6^2 = 36'} />
      <Eq y={350} start={wf(scene, 2, 'two')} tex={'2r^2 - 14r = 36'} />
      <Eq y={434} start={wf(scene, 3, 'divide')} tex={'r^2 - 7r - 18 = 0'} />
      <Eq y={516} start={wf(scene, 3, 'r')} tex={'(r - 9)(r + 2) = 0'} />
      <Eq y={598} start={wf(scene, 4, 'nine')} tex={'r = 9'} tex2={'r = 9,\\ AB = 18'} swap={wf(scene, 4, 'eighteen')} />
      <Eq y={598} x={1560} start={wf(scene, 4, 'nine')} tex={`r = ${strike('-2')}`} />
      <Reveal x={1560} y={765} start={lineEnd(scene, 4)} label="18" />
    </>
  );
};

const Mini: React.FC<{ kind: 1 | 2 | 3; cx: number; cy: number }> = ({ kind, cx, cy }) => {
  const g = small(G1, 0.4, cx, cy);
  const shift: Record<'A' | 'B' | 'C' | 'D' | 'M' | 'O', Pt> = { A: [-32, 0], B: [32, 0], C: [32, -8], D: [-40, -4], M: [-42, 6], O: [0, 34] };
  const L = (k: keyof typeof shift) => <Lbl p={[g[k][0] + shift[k][0], g[k][1] + shift[k][1]]} text={k} size={48} />;
  return (
    <g>
      <circle cx={cx} cy={cy} r={g.R} fill={C.bg} stroke={C.ink} strokeWidth={5} />
      <Seg a={g.A} b={g.B} color={C.ink} w={5} />
      {kind === 1 && (
        <>
          <Seg a={g.A} b={g.D} color={VIO} w={6} />
          <Seg a={g.D} b={g.B} color={VIO} w={6} />
          <RightMark at={g.D} toward={g.A} along={g.B} o={1} s={12} />
          <Dot p={g.D} color={VIO} r={7} />
          {L('A')}{L('B')}{L('D')}
        </>
      )}
      {kind === 2 && (
        <>
          <Seg a={g.B} b={g.C} color={BLUE} w={7} />
          <Seg a={g.C} b={g.D} color={BLUE} w={7} />
          <Seg a={g.B} b={g.D} color={AMB} w={5} dash="10 8" />
          <Seg a={g.O} b={g.C} color={VIO} w={5} dash="10 8" />
          <RightMark at={g.M} toward={g.B} along={g.O} o={1} s={9} />
          <Dot p={g.M} color={RED} r={7} />
          {L('B')}{L('C')}{L('D')}{L('O')}
        </>
      )}
      {kind === 3 && (
        <>
          <Seg a={g.B} b={g.D} color={AMB} w={5} />
          <Seg a={g.D} b={g.A} color={GRN} w={8} />
          <Seg a={g.O} b={g.M} color={VIO} w={8} />
          <Dot p={g.O} color={C.ink} r={7} />
          <Dot p={g.M} color={C.ink} r={7} />
          {L('A')}{L('D')}{L('M')}{L('O')}
        </>
      )}
    </g>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards: { x: number; kind: 1 | 2 | 3; title: string; tex: string }[] = [
    { x: 80, kind: 1, title: 'Right angle in a semicircle', tex: '\\angle ADB = 90^\\circ' },
    { x: 680, kind: 2, title: 'Equal chords BC = CD', tex: 'OC \\perp BD' },
    { x: 1280, kind: 3, title: 'Midpoints, then Pythagoras', tex: 'OM = \\dfrac{1}{2}\\, DA' },
  ];
  return (
    <>
      {cards.map((c, i) => {
        const st = at(scene, i, 0.1);
        return (
          <div key={i} style={{ position: 'absolute', left: c.x, top: 130, width: 560, height: 650, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${[GRN, BLUE, VIO][i]}`, padding: '24px 20px', textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, st) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: [GRN, BLUE, VIO][i], lineHeight: 1.2, height: 120 }}>{c.title}</div>
            <svg viewBox="0 0 520 300" style={{ width: 520, height: 300 }}>
              <Mini kind={c.kind} cx={260} cy={150} />
            </svg>
            <div style={{ marginTop: 20 }}>
              <Tex tex={c.tex} size={56} />
            </div>
          </div>
        );
      })}
      <SignOff start={at(scene, 3, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(G1, false),
  'sol1-thales': Thales,
  'sol1-center': Center,
  'sol1-midline': Midline,
  'sol1-pyth': Pyth,
  'sol1-solve': Solve1,
  'sol2-ptolemy': Ptolemy,
  'sol2-solve': Solve2,
  traps: Traps,
  variant: Variant,
  try2: makePause(G2, true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure with AB = "?", no answer, no O, M or diagonals.
export const Thumb: React.FC = () => {
  const g = small(G1, 0.62, 340, 320);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Guess the', <span key="d" style={{ color: C.red }}>Diameter</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Fig g={g}>
          <Seg a={g.A} b={g.B} color={VIO} w={18} />
          <Lbl p={[340, 250]} text="?" color={VIO} size={200} />
          <Sides g={g} o={[1, 1, 1]} />
        </Fig>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
