import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-overlap-28-in-neither';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // shaded overlap
const OK = C.green; // right answer
const VIO = C.violet; // helper lines
const BLU = C.blue; // left pair
const AMB = C.amber; // white (bare) parts and the right pair
const RED = C.red;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (s: string) => s.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is missing. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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
const pls = (f: number, s: number, d = 40) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- geometry (maths coordinates, y grows UPWARD) ----------
type Pt = [number, number];
const mk = (ox: number, oy: number, u: number) => (p: Pt): Pt => [ox + p[0] * u, oy - p[1] * u];
const isect = (p: Pt, q: Pt, r: Pt, s: Pt): Pt => {
  const d1x = q[0] - p[0], d1y = q[1] - p[1], d2x = s[0] - r[0], d2y = s[1] - r[1];
  const t = ((r[0] - p[0]) * d2y - (r[1] - p[1]) * d2x) / (d1x * d2y - d1y * d2x);
  return [p[0] + t * d1x, p[1] + t * d1y];
};
/** A bottom-left, B bottom-right, C top-right, D top-left; P on CD, Q on AB; X = AP ∩ DQ, Y = BP ∩ CQ. */
const G = (w: number, h: number, p: number, q: number) => {
  const A: Pt = [0, 0], B: Pt = [w, 0], Cn: Pt = [w, h], D: Pt = [0, h], P: Pt = [p, h], Q: Pt = [q, 0];
  return { A, B, Cn, D, P, Q, X: isect(A, P, D, Q), Y: isect(B, P, Cn, Q) };
};
const area = (a: Pt[]) => Math.abs(a.reduce((s, t, i) => s + t[0] * a[(i + 1) % a.length][1] - a[(i + 1) % a.length][0] * t[1], 0)) / 2;
const mean = (a: Pt[]): Pt => [a.reduce((s, t) => s + t[0], 0) / a.length, a.reduce((s, t) => s + t[1], 0) / a.length];

// Same picture as the bank figure (P a quarter of the way from D, Q halfway): 12 x 10, overlap 28 when the rectangle is 120 (verify.py).
const MAIN = { w: 12, h: 10, p: 3, q: 6 };
// The variant is drawn 9 x 10 (area 90) with Q in the middle and P found so that the overlap is exactly 19 (verify.py).
const VARP = (() => {
  let lo = 0.09, hi = 4.5;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    const g = G(9, 10, m, 4.5);
    if (area([g.P, g.X, g.Q, g.Y]) < 19) lo = m; else hi = m;
  }
  return lo;
})();
const VAR = { w: 9, h: 10, p: VARP, q: 4.5 };

const FIG = mk(1080, 765, 60); // working figure 720 x 600, y 165..765 (Q's label clears a two-line caption)
const QM = mk(1150, 700, 56); // question figure 672 x 560
const PM = mk(930, 640, 36); // pause figure 432 x 360
const VM = mk(1190, 765, 60); // variant figure 540 x 600
const VPM = mk(1000, 640, 40); // variant pause figure 360 x 400

// ---------- drawing ----------
const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'middle' | 'start' }> = ({ p, text, color = C.ink, size = 56, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

type FigProps = {
  m: (p: Pt) => Pt; w: number; h: number; p: number; q: number;
  g1?: number; g2?: number; a1?: number; a2?: number; s1?: number; s2?: number; ov?: number; wh?: number; whColor?: string;
  ovLab?: string; ovLabA?: number; ovLabColor?: string; whLab?: string; whLabA?: number; whLabColor?: string;
  letters?: number; dotP?: number; dotQ?: number; size?: number; children?: React.ReactNode;
};
const pts = (m: (p: Pt) => Pt, a: Pt[]) => a.map((t) => m(t).join(',')).join(' ');
const Pg: React.FC<{ m: (p: Pt) => Pt; a: Pt[]; fill?: string; op?: number; stroke?: string; sw?: number; dash?: string }> = ({ m, a, fill = 'none', op = 1, stroke, sw = 6, dash }) =>
  op <= 0 ? null : <polygon points={pts(m, a)} fill={fill} fillOpacity={op} stroke={stroke} strokeWidth={stroke ? sw : 0} strokeOpacity={op} strokeLinejoin="round" strokeDasharray={dash} />;
const Sg: React.FC<{ m: (p: Pt) => Pt; a: Pt; b: Pt; color: string; w?: number; prog?: number; op?: number; dash?: string }> = ({ m, a, b, color, w = 7, prog = 1, op = 1, dash }) => {
  if (prog <= 0 || op <= 0) return null;
  const A = m(a), B = m(b);
  return <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * prog} y2={A[1] + (B[1] - A[1]) * prog} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} strokeDasharray={dash} />;
};
/** Double-headed arrow with an optional label (pixels). */
const Dim: React.FC<{ a: Pt; b: Pt; color: string; op: number; label?: string; lx?: number; ly?: number; anchor?: 'middle' | 'start' }> = ({ a, b, color, op, label, lx = 0, ly = 0, anchor = 'middle' }) => {
  if (op <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = (q: Pt, d: number) => {
    const hh = (s: number) => [q[0] - d * 18 * Math.cos(ang + s), q[1] - d * 18 * Math.sin(ang + s)].join(' ');
    return `M ${hh(0.5)} L ${q[0]} ${q[1]} L ${hh(-0.5)}`;
  };
  return (
    <g opacity={op}>
      <g stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        <path d={head(b, 1)} />
        <path d={head(a, -1)} />
      </g>
      {label && <Lab p={[(a[0] + b[0]) / 2 + lx, (a[1] + b[1]) / 2 + ly]} text={label} color={color} size={52} anchor={anchor} />}
    </g>
  );
};

const Fig: React.FC<FigProps> = ({ m, w, h, p, q, g1 = 1, g2 = 1, a1 = 0, a2 = 0, s1 = 0, s2 = 0, ov = 0, wh = 0, whColor = AMB, ovLab, ovLabA = 1, ovLabColor = C.ink, whLab, whLabA = 1, whLabColor = C.ink, letters = 1, dotP = 1, dotQ = 1, size = 56, children }) => {
  const g = G(w, h, p, q);
  const tri1: Pt[] = [g.A, g.B, [p, h * g1]];
  const tri2: Pt[] = [g.D, g.Cn, [q, h * (1 - g2)]];
  const ovp: Pt[] = [g.P, g.X, g.Q, g.Y];
  const wl: Pt[] = [g.D, g.A, g.X], wr: Pt[] = [g.Cn, g.B, g.Y];
  const off: [string, Pt, Pt][] = [['A', g.A, [-32, 30]], ['B', g.B, [32, 30]], ['C', g.Cn, [32, -6]], ['D', g.D, [-32, -6]]];
  const P = m(g.P), Q = m(g.Q);
  return (
    <g>
      <defs>
        <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="14" stroke={C.ink} strokeWidth="4" opacity="0.6" />
        </pattern>
      </defs>
      <Pg m={m} a={[g.A, g.B, g.Cn, g.D]} fill="#fff" op={1} stroke={C.ink} sw={6} />
      <Pg m={m} a={tri1} fill={GRN} op={a1} />
      <Pg m={m} a={tri2} fill={VIO} op={a2} />
      <Pg m={m} a={ovp} fill={GRN} op={ov} />
      <Pg m={m} a={wl} fill={whColor} op={wh} />
      <Pg m={m} a={wr} fill={whColor} op={wh} />
      <Pg m={m} a={tri1} stroke={GRN} sw={6} op={s1} />
      <Pg m={m} a={tri2} stroke={VIO} sw={6} op={s2} />
      <Pg m={m} a={[g.A, g.B, g.Cn, g.D]} stroke={C.ink} sw={6} />
      {off.map(([t, c, d]) => <Lab key={t} p={[m(c)[0] + d[0], m(c)[1] + d[1]]} text={t} size={48} color={C.muted} opacity={letters} />)}
      {ovLab && <Lab p={m(mean(ovp))} text={ovLab} size={size} color={ovLabColor} opacity={ovLabA} />}
      {whLab && <Lab p={m(mean(wl))} text={whLab} size={size} color={whLabColor} opacity={whLabA} />}
      {whLab && <Lab p={m(mean(wr))} text={whLab} size={size} color={whLabColor} opacity={whLabA} />}
      {dotP > 0 && <g opacity={dotP}><circle cx={P[0]} cy={P[1]} r={11} fill={C.ink} /><Lab p={[P[0], P[1] - 40]} text="P" size={48} /></g>}
      {dotQ > 0 && <g opacity={dotQ}><circle cx={Q[0]} cy={Q[1]} r={11} fill={C.ink} /><Lab p={[Q[0], Q[1] + 42]} text="Q" size={48} /></g>}
      {children}
    </g>
  );
};

// ---------- HTML building blocks ----------
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const VALS = ['14', '28', '32', '60', '92'];
const Chips: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; redAt?: number[]; only?: number[]; start?: number }> = ({ x, y, pulses = [], greenAt = INF, redAt = [], only, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VALS.map((v, i) => {
        if (only && !only.includes(i)) return null;
        const p = pulses[i] === undefined ? 0 : pls(f, pulses[i], 26);
        const green = i === 1 && f >= greenAt;
        const red = redAt[i] !== undefined && f >= redAt[i];
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {v}{green ? ' ✓' : ''}
            {red && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 7, borderRadius: 4, background: RED, opacity: ease(f, redAt[i] + 4, 8) }} />}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w = 800, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mkk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In {mkk(m1, 'rectangle ABCD')}, P is on CD and Q is on AB. The {mkk(m2, 'shaded overlap')} of triangles PAB and QCD has {mkk(m3, 'area 28')}. What is the total area of the parts {mkk(m4, 'in neither triangle')}?
    </div>
  );
};
const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; end?: number; children: React.ReactNode }> = ({ x, y, w, h, start, color, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'center', gap: 24, padding: '0 36px', fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap' }}>{children}</div>;
};
const Tick: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: '50%', background: OK, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
      <svg width={84} height={84} viewBox="0 0 54 54"><path d="M13 28 L23 38 L42 17" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTwo = wf(scene, 0, 'two'), tTri = wf(scene, 0, 'triangles'), tOv = wf(scene, 0, 'overlap'), tSz = wf(scene, 0, "rectangle's");
  const g1 = ease(f, tTwo, 28), g2 = ease(f, tTri + 8, 28);
  return (
    <>
      <Label x={540} y={290} start={tTwo} size={72} color={GRN} center>Two triangles</Label>
      <Label x={540} y={420} start={tOv} size={72} color={OK} center>One overlap</Label>
      <Label x={540} y={550} start={tSz} size={72} color={AMB} center>Size? Unknown!</Label>
      <Stage>
        <Fig m={FIG} {...MAIN} g1={g1} g2={g2} a1={0.2 * g1} a2={0.2 * g2} s1={g1} s2={g2} ov={0.7 * ease(f, tOv, 10)} letters={0} dotP={0} dotQ={0} />
      </Stage>
    </>
  );
};

// ---------- question / asked / pause ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tRect = wf(scene, 1, 'rectangle'), tP = wf(scene, 1, 'p'), tQ = wf(scene, 1, 'q');
  const t1 = wf(scene, 2, 'p a b'), t2 = wf(scene, 2, 'q c d'), tSh = wf(scene, 2, 'shaded'), t28 = wf(scene, 2, 'twenty eight');
  const tNo = wf(scene, 3, 'neither');
  const pulses = ['fourteen', 'twenty eight', 'thirty two', 'sixty', 'ninety two'].map((w) => wf(scene, 4, w));
  return (
    <>
      <QCard m1={tRect} m2={tSh} m3={wf(scene, 2, 'area')} m4={tNo} />
      <Chips x={60} y={690} pulses={pulses} />
      <Stage>
        <Fig m={QM} {...MAIN} letters={ease(f, tRect, 12)} dotP={ease(f, tP, 8)} dotQ={ease(f, tQ, 8)}
          a1={0.2 * ease(f, t1, 12)} s1={ease(f, t1, 12)} a2={0.2 * ease(f, t2, 12)} s2={ease(f, t2, 12)} ov={0.7 * ease(f, tSh, 12)}
          ovLab="28" ovLabA={ease(f, t28, 8)} ovLabColor={C.ink}
          wh={0.5 * pls(f, tNo, 50)} whLab="?" whLabA={ease(f, tNo, 8)} whLabColor={AMB} />
      </Stage>
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = wf(scene, 0, 'triangle p a b'), tB = wf(scene, 0, 'triangle q c d'), tW = wf(scene, 1, 'white');
  return (
    <>
      <QCard />
      <Chips x={60} y={690} />
      <Stage>
        <Fig m={QM} {...MAIN} a1={0.2 + 0.4 * pls(f, tA, 60)} s1={1} a2={0.2 + 0.4 * pls(f, tB, 60)} s2={1} ov={0.7} ovLab="28"
          wh={0.5 * pls(f, tW, 50)} whLab="?" whLabColor={AMB} />
      </Stage>
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Chips x={60} y={690} />
    <Stage>
      <Fig m={PM} {...MAIN} a1={0.2} s1={1} a2={0.2} s2={1} ov={0.7} ovLab="28" size={48} whLab="?" whLabColor={AMB} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: add the two triangles ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const tStart = wf(scene, 0, 'triangle p a b'), tWide = wf(scene, 0, 'wide'), tTall = wf(scene, 0, 'tall');
  const tWh = wf(scene, 1, 'wherever');
  const tHalf1 = wf(scene, 1, 'half of base'), tIs = wf(scene, 1, 'is half');
  const tQ = wf(scene, 2, 'triangle q c d'), tTop = wf(scene, 2, 'top side'), tDown = wf(scene, 2, 'way down'), tAn = wf(scene, 2, 'another half');
  const tWhole = wf(scene, 3, 'whole');
  const p = MAIN.p + 6 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - tWh) / 60)));
  const a1 = 0.25 * ease(f, tStart, 12) * (1 - ease(f, L2, 12));
  const a2 = 0.25 * ease(f, tQ, 12);
  const keep1 = f >= L3 ? 0.25 : 0;
  const A1 = Math.max(a1, keep1 * ease(f, L3, 12)), A2 = f >= L3 ? 0.25 : a2;
  const m = FIG;
  const pa = f < L2; // PAB alone
  return (
    <>
      <Label x={60} y={140} start={tStart} end={L2} size={60} color={GRN}>Triangle PAB</Label>
      <Label x={60} y={140} start={tQ} end={L3} size={60} color={VIO}>Triangle QCD</Label>
      <EqSplit x={60} y={250} parts={[[T`\dfrac12 \times \text{base} \times \text{height}`, tHalf1]]} end={L2} />
      <EqSplit x={60} y={425} parts={[[T`\text{PAB} = \text{half of the rectangle}`, tIs]]} color={GRN} />
      <EqSplit x={60} y={525} parts={[[T`\text{QCD} = \text{half of the rectangle}`, tAn]]} color={VIO} />
      <EqSplit x={60} y={640} parts={[[T`\dfrac12 + \dfrac12 = 1`, tWhole - 14], [T`\text{whole rectangle}`, tWhole]]} color={C.ink} lastColor={OK} />
      <Stage>
        <Fig m={m} {...MAIN} p={pa ? p : MAIN.p} a1={A1} a2={A2} s1={(pa ? ease(f, tStart, 12) : 0) + (f >= L3 ? ease(f, L3, 12) : 0)} s2={f >= L2 ? ease(f, tQ, 12) : 0} dotP={1} dotQ={1}>
          {pa && f < L2 - 8 && <>
            <Dim a={m([0.3, 1])} b={m([11.7, 1])} color={VIO} op={ease(f, tWide, 8)} label="base" ly={-46} lx={60} />
            <Dim a={m([pa ? p : 3, 0.2])} b={m([pa ? p : 3, 9.8])} color={VIO} op={ease(f, tTall, 8) * (1 - ease(f, tWh, 6))} label="height" lx={14} anchor="start" />
          </>}
          {pa && <Lab p={m([(12 + p) / 3 + 2.2, 3.4])} text="½" size={80} color={GRN} opacity={ease(f, tIs, 8)} />}
          {f >= L2 && f < L3 && <>
            <Dim a={m([0.3, 9])} b={m([11.7, 9])} color={VIO} op={ease(f, tTop, 8) * (f < L3 ? 1 : 0)} label="base" ly={46} lx={190} />
            <Dim a={m([6, 9.8])} b={m([6, 0.2])} color={VIO} op={ease(f, tDown, 8)} label="height" lx={14} ly={-60} anchor="start" />
            <Lab p={m([4.3, 6.7])} text="½" size={80} color={VIO} opacity={ease(f, tAn, 8)} />
          </>}
        </Fig>
      </Stage>
    </>
  );
};

// ---------- solution 1b: counted twice ----------
const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5);
  const tHow = wf(scene, 0, 'how'), tCov = wf(scene, 0, 'cover');
  const tTwice = wf(scene, 1, 'twice');
  const tBl = wf(scene, 2, 'blankets'), tBed = wf(scene, 2, 'bed'), tTog = wf(scene, 2, 'together');
  const tDbl = wf(scene, 3, 'double'), tStay = wf(scene, 3, 'stays'), tBare = wf(scene, 3, 'bare');
  const tBareP = wf(scene, 4, 'bare');
  const t28 = wf(scene, 5, 'twenty eight');
  const showFig = f < L2 || f >= L4;
  const figO = f < L2 ? 1 - ease(f, L2 - 10, 8) : ease(f, L4, 12);
  const slide = ease(f, tDbl, 24);
  const bx = 410, bw = 1100, by = 300, bh = 300;
  const b2x = bx + bw / 2 - 200 * slide;
  return (
    <>
      {/* the figure */}
      {showFig && (
        <div style={{ position: 'absolute', inset: 0, opacity: figO }}>
          <EqSplit x={60} y={260} parts={[[T`\dfrac12 + \dfrac12 = 1`, 0]]} end={L1} />
          <Label x={60} y={440} start={tHow} end={L1} size={56} color={AMB} w={900}>but white parts are left!</Label>
          <Label x={60} y={300} start={wf(scene, 1, 'counted')} end={L2} size={64} color={OK}>counted twice</Label>
          <EqSplit x={60} y={430} parts={[[T`\text{bare}`, wf(scene, 4, 'bare')], [T`= \text{doubled}`, wf(scene, 4, 'doubled')]]} color={AMB} lastColor={OK} />
          <EqSplit x={60} y={540} parts={[[T`\text{both bare parts}`, t28], [T`= 28`, t28]]} color={AMB} lastColor={OK} />
          <Stage>
            <Fig m={FIG} {...MAIN} a1={0.2} s1={1} a2={0.2} s2={1} ov={0.7} ovLab="28"
              wh={f < L1 ? 0.5 * pls(f, tCov, 70) : f >= L4 ? 0.3 + 0.2 * pls(f, tBareP, 40) : 0} whLab="?" whLabA={1 - ease(f, t28, 8)} whLabColor={AMB}>
              {f >= L1 && f < L2 && <Lab p={FIG([3.6, 7.6])} text="×2" size={72} color={C.ink} opacity={ease(f, tTwice, 8)} />}
            </Fig>
          </Stage>
        </div>
      )}
      {/* the bed and two blankets */}
      {f >= L2 && f < L4 && (
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, L2, 10) * (1 - ease(f, L4 - 10, 8)) }}>
          <div style={{ position: 'absolute', left: bx - 16, top: by - 16, width: bw + 32, height: bh + 32, boxSizing: 'border-box', borderRadius: 36, border: `8px solid ${C.muted}`, background: '#fff', opacity: ease(f, tBed, 10) }} />
          <Label x={bx} y={by - 100} start={tBed} size={56} color={C.muted}>the bed</Label>
          <div style={{ position: 'absolute', left: bx, top: by, width: bw / 2, height: bh, borderRadius: 24, background: 'rgba(12,194,129,0.40)', border: `6px solid ${GRN}`, boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, tBl))})` }} />
          <div style={{ position: 'absolute', left: b2x, top: by, width: bw / 2, height: bh, borderRadius: 24, background: 'rgba(123,97,255,0.38)', border: `6px solid ${VIO}`, boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, tBl + 14))})` }} />
          {f >= tDbl && <div style={{ position: 'absolute', left: bx + bw / 2 - 200, top: by + 6, width: 200 * slide, height: bh - 12, background: GRN, opacity: 0.8 * slide }} />}
          <div style={{ position: 'absolute', left: bx + bw / 4 - 90, top: by + 100, width: 180, textAlign: 'center', fontSize: 80, fontWeight: 900, color: GRN, opacity: ease(f, tTog, 10) * (1 - slide) }}>½</div>
          <div style={{ position: 'absolute', left: b2x + bw / 4 - 90, top: by + 100, width: 180, textAlign: 'center', fontSize: 80, fontWeight: 900, color: VIO, opacity: ease(f, tTog, 10) * (1 - slide) }}>½</div>
          <Label x={bx + bw / 2 - 100} y={by + bh + 40} start={tDbl + 6} size={56} color={OK} center>doubled</Label>
          <Label x={bx + bw - 100} y={by + bh + 40} start={tStay} size={56} color={AMB} center>bare</Label>
          <div style={{ position: 'absolute', left: bx + bw - 200, top: by + 6, width: 200, height: bh - 12, borderRadius: 14, border: `6px dashed ${AMB}`, boxSizing: 'border-box', opacity: ease(f, tStay, 10) * slide }} />
          <Label x={bx + bw / 2} y={by + bh + 120} start={tBare} size={60} color={C.ink} center>same width!</Label>
        </div>
      )}
      <Chips x={60} y={700} start={L5} greenAt={t28} />
      <Chime start={lineEnd(scene, 5)} />
      <Confetti x={560} y={600} start={lineEnd(scene, 5)} seed={7} />
    </>
  );
};

// ---------- solution 2: match the pieces ----------
const g0 = G(MAIN.w, MAIN.h, MAIN.p, MAIN.q);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const { A, B, Cn, D, P, Q, X, Y } = g0;
  const m = FIG;
  const tSeg = wf(scene, 0, 'segment'), tLeft = wf(scene, 0, 'left'), tRight = wf(scene, 0, 'right');
  const tAP = wf(scene, 1, 'a p'), tDQ = wf(scene, 1, 'd q'), tX = wf(scene, 1, 'x');
  const tDAQ = wf(scene, 2, 'd a q'), tPAQ = wf(scene, 2, 'p a q'), tBase = wf(scene, 2, 'base'), tTall = wf(scene, 2, 'tall');
  const tSame = wf(scene, 3, 'same area'), tAXQ = wf(scene, 3, 'triangle a x q');
  const tTake = wf(scene, 4, 'take'), tDAX = wf(scene, 4, 'white'), tPXQ = wf(scene, 4, 'overlap part');
  const tY = wf(scene, 5, 'right'), tCBQ = wf(scene, 5, 'works'), tQB = wf(scene, 5, 'base'), tGlowR = wf(scene, 5, 'q b');
  const tWp = wf(scene, 6, 'white'), t28 = wf(scene, 6, 'twenty eight'), tWhen = wf(scene, 7, 'when you');
  const gone = 1 - ease(f, tTake, 14);
  const rightOut = 1 - ease(f, L6, 14);
  return (
    <>
      <Label x={60} y={700} start={0} end={L7} size={60} color={OK}>overlap = 28</Label>
      <Label x={60} y={230} start={tLeft} end={L2} size={60} color={BLU}>left part</Label>
      <Label x={60} y={320} start={tRight} end={L2} size={60} color={AMB}>right part</Label>
      <Label x={60} y={230} start={tBase} end={L4} size={60} color={VIO}>same base AQ</Label>
      <Label x={60} y={320} start={tTall} end={L4} size={60} color={VIO}>same height</Label>
      <EqSplit x={60} y={430} parts={[[T`\text{DAQ} = \text{PAQ}`, tSame]]} color={BLU} end={L4} />
      <EqSplit x={60} y={250} parts={[[T`\text{DAX}`, wf(scene, 4, 'd a x')], [T`=`, wf(scene, 4, 'and')], [T`\text{PXQ}`, wf(scene, 4, 'p x q')]]} color={BLU} end={L7} />
      <EqSplit x={60} y={380} parts={[[T`\text{CBY}`, tGlowR + 10], [T`=`, tGlowR + 16], [T`\text{PYQ}`, tGlowR + 22]]} color={AMB} end={L7} />
      <EqSplit x={60} y={540} parts={[[T`\text{white parts}`, tWp], [T`=`, wf(scene, 6, 'equal')], [T`\text{overlap}`, wf(scene, 6, 'overlap')], [T`= 28`, t28]]} color={C.ink} lastColor={OK} end={L7} />
      <Panel x={60} y={260} w={640} h={250} start={at(scene, 7)} color={OK}>
        <div style={{ lineHeight: 1.25, whiteSpace: 'normal' }}><span style={{ color: OK }}>Pick it when</span><br />you want to see<br />which pieces match</div>
      </Panel>
      <Stage>
        <Fig m={m} {...MAIN} a1={0.2} s1={1} a2={0.2} s2={1} ov={0.7}>
          {/* left pair */}
          <Pg m={m} a={[D, A, X]} fill={BLU} op={ease(f, tDAX, 12)} />
          <Pg m={m} a={[P, X, Q]} fill={BLU} op={Math.max(ease(f, tLeft, 12) * (f < L2 ? 1 : 0), ease(f, tPXQ, 12))} />
          <Pg m={m} a={[P, Y, Q]} fill={AMB} op={Math.max(ease(f, tRight, 12) * (f < L2 ? 1 : 0), ease(f, tGlowR, 12))} />
          <Pg m={m} a={[Cn, B, Y]} fill={AMB} op={ease(f, tGlowR, 12)} />
          <Sg m={m} a={P} b={Q} color={VIO} w={8} prog={ease(f, tSeg, 22)} />
          {/* AP and DQ cross at X */}
          <Sg m={m} a={A} b={P} color={C.ink} w={9} prog={ease(f, tAP, 14)} op={f < L2 ? 1 : 0} />
          <Sg m={m} a={D} b={Q} color={C.ink} w={9} prog={ease(f, tDQ, 14)} op={f < L2 ? 1 : 0} />
          {/* DAQ and PAQ */}
          {f >= tDAQ && f < L4 && <><Pg m={m} a={[D, A, Q]} fill={BLU} op={0.16 * ease(f, tDAQ, 10)} /><Pg m={m} a={[D, A, Q]} stroke={BLU} sw={7} op={ease(f, tDAQ, 10)} /></>}
          {f >= tPAQ && f < L4 && <><Pg m={m} a={[P, A, Q]} fill={BLU} op={0.12 * ease(f, tPAQ, 10)} /><Pg m={m} a={[P, A, Q]} stroke={BLU} sw={7} dash="16 12" op={ease(f, tPAQ, 10)} /></>}
          {f >= tBase && f < L4 && <Sg m={m} a={A} b={Q} color={VIO} w={14} prog={ease(f, tBase, 14)} />}
          {f >= tTall && f < L4 && <>
            <Dim a={m([-1.15, 9.8])} b={m([-1.15, 0.2])} color={VIO} op={ease(f, tTall, 8)} />
            <Dim a={m([3, 9.8])} b={m([3, 0.2])} color={VIO} op={ease(f, tTall, 8)} />
          </>}
          {/* AXQ */}
          {f >= tAXQ && <g opacity={f < L4 ? ease(f, tAXQ, 10) : gone} transform={`translate(0 ${-30 * (1 - gone)})`}><Pg m={m} a={[A, X, Q]} fill="url(#hatch)" op={1} stroke={C.ink} sw={5} /></g>}
          {/* right side */}
          {f >= tCBQ && f < L6 + 14 && <><Pg m={m} a={[Cn, B, Q]} fill={AMB} op={0.1 * ease(f, tCBQ, 10) * rightOut} /><Pg m={m} a={[Cn, B, Q]} stroke={AMB} sw={7} op={ease(f, tCBQ, 10) * rightOut} /></>}
          {f >= tCBQ && f < L6 + 14 && <><Pg m={m} a={[P, B, Q]} fill={AMB} op={0.08 * ease(f, tCBQ + 6, 10) * rightOut} /><Pg m={m} a={[P, B, Q]} stroke={AMB} sw={7} dash="16 12" op={ease(f, tCBQ + 6, 10) * rightOut} /></>}
          {f >= tQB && <Sg m={m} a={Q} b={B} color={VIO} w={14} prog={ease(f, tQB, 14)} op={rightOut} />}
          {f >= tX && <><circle cx={m(X)[0]} cy={m(X)[1]} r={12} fill={C.ink} /><Lab p={[m(X)[0] - 34, m(X)[1] - 4]} text="X" size={52} /></>}
          {f >= tY && <><circle cx={m(Y)[0]} cy={m(Y)[1]} r={12} fill={C.ink} opacity={ease(f, tY, 8)} /><Lab p={[m(Y)[0] + 40, m(Y)[1] - 4]} text="Y" size={52} opacity={ease(f, tY, 8)} /></>}
        </Fig>
      </Stage>
    </>
  );
};

// ---------- common traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const { A, B, P, Q, X, Y } = g0;
  const m = FIG;
  const tBut = wf(scene, 0, 'but'), tMatch = wf(scene, 0, 'match');
  const tSay = wf(scene, 1, 'rectangle'), t120 = wf(scene, 1, 'one hundred twenty'), tEach = wf(scene, 1, 'each'), t60 = wf(scene, 1, 'sixty');
  const tWhole = wf(scene, 2, 'one whole'), tWO = wf(scene, 2, 'that triangle');
  const tCov = wf(scene, 3, 'cover');
  const tNone = wf(scene, 4, 'none'), tWh = wf(scene, 4, 'white');
  const pair: Pt[][] = [[A, X, Q], [Q, B, Y]];
  return (
    <>
      <Win from={0} to={L1}>
        <Panel x={60} y={230} w={760} h={130} start={0} color={RED}>
          <span style={{ color: RED }}>14</span><span>bare = half the overlap</span>
          {f >= tBut && <div style={{ position: 'absolute', left: 20, top: 59, height: 8, width: 700 * ease(f, tBut, 12), borderRadius: 4, background: RED }} />}
        </Panel>
        <Panel x={60} y={430} w={760} h={200} start={tMatch} color={OK}>
          <div style={{ whiteSpace: 'normal', lineHeight: 1.25 }}><span style={{ color: AMB }}>white parts</span> match<br /><span style={{ color: GRN }}>all of the overlap</span></div>
        </Panel>
      </Win>
      <EqSplit x={60} y={240} parts={[[T`\text{say, rectangle} =`, tSay], [T`120`, t120]]} end={L2} color={C.ink} lastColor={C.ink} />
      <EqSplit x={60} y={390} parts={[[T`\text{each triangle} = \dfrac{120}{2}`, tEach], [T`= 60`, t60]]} end={L2} color={C.ink} lastColor={OK} />
      <EqSplit x={60} y={240} parts={[[T`\text{one triangle} = 60`, at(scene, 2, 0.02)]]} end={L3} color={C.ink} />
      <EqSplit x={60} y={390} parts={[[T`60`, wf(scene, 2, 'sixty', 0, 0, 1)], [T`-\;28`, wf(scene, 2, 'twenty eight')], [T`= 32`, wf(scene, 2, 'thirty two')]]} end={L3} color={C.ink} lastColor={BLU} />
      <EqSplit x={60} y={400} parts={[[T`92`, wf(scene, 3, 'ninety two')], [T`= 60`, wf(scene, 3, 'sixty')], [T`+\;32`, wf(scene, 3, 'thirty two')]]} color={C.ink} lastColor={C.ink} />
      <Win from={L4} to={INF}>
        <Chips x={60} y={230} only={[3, 2, 4]} redAt={[0, 0, L4 + 4, L4 + 4, L4 + 4]} />
      </Win>
      <EqSplit x={60} y={530} parts={[[T`120`, wf(scene, 4, 'one hundred twenty')], [T`-`, wf(scene, 4, 'minus')], [T`92`, wf(scene, 4, 'ninety two')], [T`= 28`, wf(scene, 4, 'twenty eight')]]} color={C.ink} lastColor={OK} />
      <Stage>
        <Fig m={m} {...MAIN} s1={1} s2={1}
          a1={f < L3 ? 0.2 + 0.3 * pls(f, tWhole, 50) : 0.2 + 0.25 * ease(f, tCov, 12)}
          a2={f < L3 ? 0.2 : 0.2 + 0.25 * ease(f, tCov, 12)}
          ov={0.7} ovLab={f < L1 ? '28' : undefined}
          wh={f < L1 ? 0.5 * ease(f, wf(scene, 0, 'white'), 10) : f >= tNone ? 0.5 * ease(f, tWh, 12) : 0}>
          {f >= tWO && f < L3 && pair.map((a, i) => <Pg key={i} m={m} a={a} fill={BLU} op={0.55 * ease(f, tWO, 12)} />)}
          {f < L1 && <Pg m={m} a={[P, X, Q, Y]} fill="none" stroke={GRN} sw={9} op={ease(f, tMatch, 10)} />}
        </Fig>
      </Stage>
    </>
  );
};

// ---------- the variant ----------
const vg = G(VAR.w, VAR.h, VAR.p, VAR.q);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t90 = wf(scene, 0, 'ninety'), t71 = wf(scene, 1, 'seventy one'), tOv = wf(scene, 1, 'overlap');
  const tTurn = wf(scene, 0, 'turn');
  return (
    <>
      <Label x={60} y={170} start={tTurn} size={64} color={VIO}>Your turn!</Label>
      <EqSplit x={60} y={300} parts={[[T`\text{rectangle} = 90`, t90 - 10]]} />
      <EqSplit x={60} y={430} parts={[[T`\text{covered} = 71`, t71 - 10]]} lastColor={GRN} />
      <EqSplit x={60} y={560} parts={[[T`\text{overlap} = {?}`, tOv]]} color={AMB} />
      <Stage>
        <Fig m={VM} {...VAR} a1={0.2} s1={1} a2={0.2} s2={1} ov={0.7} ovLab="?" ovLabColor={C.ink}  />
      </Stage>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Label x={60} y={170} start={0} size={64} color={VIO}>Your turn!</Label>
    <EqSplit x={60} y={300} parts={[[T`\text{rectangle} = 90`, 0]]} />
    <EqSplit x={60} y={430} parts={[[T`\text{covered} = 71`, 0]]} lastColor={GRN} />
    <EqSplit x={60} y={560} parts={[[T`\text{overlap} = {?}`, 0]]} color={AMB} />
    <Stage>
      <Fig m={VPM} {...VAR} a1={0.2} s1={1} a2={0.2} s2={1} ov={0.7} ovLab="?" size={48}  />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4);
  const tHalf = wf(scene, 0, 'half'), t90 = wf(scene, 0, 'ninety'), tTwo = wf(scene, 0, 'two');
  const tCov = wf(scene, 1, 'cover'), t71 = wf(scene, 1, 'seventy one');
  const tOv = wf(scene, 2, 'overlap'), tN = wf(scene, 2, 'ninety'), tM = wf(scene, 2, 'minus'), tS = wf(scene, 2, 'seventy one');
  const t19 = wf(scene, 3, 'nineteen');
  const tBare = wf(scene, 4, 'bare'), tN4 = wf(scene, 4, 'ninety'), tM4 = wf(scene, 4, 'minus'), tS4 = wf(scene, 4, 'seventy one'), tToo = wf(scene, 4, 'too');
  const end = lineEnd(scene, 3);
  return (
    <>
      <EqSplit x={60} y={150} parts={[[T`\text{each} = \text{half of the rectangle}`, tHalf]]} />
      <EqSplit x={60} y={245} parts={[[T`\text{PAB} + \text{QCD}`, tTwo], [T`= 90`, t90]]} />
      <EqSplit x={60} y={340} parts={[[T`\text{covered} = 71`, t71 - 6]]} lastColor={GRN} />
      <EqSplit x={60} y={440} parts={[[T`\text{overlap} = `, tOv], [T`90`, tN], [T`-\;71`, tM], [T`=`, tS + 12]]} color={C.ink} />
      {f >= tS + 12 && f < t19 && <div style={{ position: 'absolute', left: 712, top: 436, width: 150, height: 90, border: `6px dashed ${C.muted}`, borderRadius: 18, boxSizing: 'border-box', opacity: ease(f, tS + 12, 8) }} />}
      {f >= t19 && <div style={{ position: 'absolute', left: 712, top: 436, width: 150, height: 90, borderRadius: 18, background: OK, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, t19))})` }}>19</div>}
      <EqSplit x={60} y={580} parts={[[T`\text{bare} =`, tBare], [T`90`, tN4], [T`-\;71`, tM4], [T`= 19`, tToo]]} color={AMB} lastColor={OK} />
      <Stage>
        <Fig m={VM} {...VAR} a1={0.2 + 0.2 * ease(f, tCov, 12)} a2={0.2 + 0.2 * ease(f, tCov, 12)} s1={1} s2={1} ov={0.7}
          ovLab={f >= t19 ? '19' : '?'} ovLabColor={C.ink}
          wh={f >= L4 ? 0.3 + 0.2 * pls(f, tBare, 40) : 0}>
        </Fig>
      </Stage>
      <Tick x={980} y={480} start={end} />
      <Chime start={end} />
      <Confetti x={980} y={480} start={end} seed={5} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const tOv = wf(scene, 0, 'overlap'), tBare = wf(scene, 0, 'bare');
  const out = 1 - ease(f, wf(scene, 1, 'happy') - 4, 10);
  return (
    <>
      <div style={{ opacity: out }}>
        <Label x={60} y={230} start={0} size={60} color={C.ink}>Two shapes add up<br />to the whole</Label>
        <EqSplit x={60} y={430} parts={[[T`\text{overlap}`, tOv], [T`=`, tBare - 10], [T`\text{bare}`, tBare]]} color={GRN} lastColor={AMB} />
        <Label x={60} y={620} start={L1} size={64} color={VIO}>Look for halves first!</Label>
        <Stage>
          <Fig m={FIG} {...MAIN} a1={0.2} s1={1} a2={0.2} s2={1} ov={0.7 * ease(f, tOv, 10)} wh={0.5 * ease(f, tBare, 10)}  />
        </Stage>
      </div>
      <SignOff start={wf(scene, 1, 'happy')} text="Happy puzzling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the rectangle with both triangles, 28 on the overlap, "?" on the white parts. No PQ, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Much', 'Stays', <span key="b" style={{ color: AMB }}>Bare?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Fig m={mk(52, 560, 51)} {...MAIN} a1={0.2} s1={1} a2={0.2} s2={1} ov={0.7} ovLab="28" size={64} wh={0.4} whLab="?" whLabColor={C.ink} letters={0} dotP={0} dotQ={0} />
    </svg>
  </ThumbFrame>
);
