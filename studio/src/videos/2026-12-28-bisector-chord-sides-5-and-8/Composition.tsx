import { createContext, useContext } from 'react';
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

export const SLUG = '2026-12-28-bisector-chord-sides-5-and-8';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GREEN = C.primary; // 30 degrees
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const OK = C.green;
const BLUE = C.blue;
const AMB_T = '#b7791f'; // amber dark enough for text
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!ws) throw new Error(`no words for ${s.id}:${i}`);
  return ws.flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i. `skip` = which word of the phrase, `nth` = which occurrence. */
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

// ---------- points (px on the 1920x1080 frame, y down; from verify.py) ----------
const PM = {
  A: [353.2, 232.7] as Pt, B: [300.2, 600] as Pt, C: [819.8, 600] as Pt, M: [560, 750] as Pt, O: [560, 450] as Pt,
  K: [500, 600] as Pt, P: [284.3, 710.2] as Pt, Q: [732.3, 531.1] as Pt, H: [310.8, 526.5] as Pt, N: [560, 600] as Pt,
};
// Before the pause: NOT to scale on purpose (angles 70, 58, 52), so neither 5 nor 8 works as a ruler for AM (see verify.py).
const PRE = { A: [528.6, 151.6] as Pt, B: [278.1, 552.6] as Pt, C: [841.9, 552.6] as Pt, M: [560, 750] as Pt, O: [560, 450] as Pt };
const PV = {
  A: [476, 162] as Pt, B: [260, 450] as Pt, C: [860, 450] as Pt, M: [560, 750] as Pt, O: [560, 450] as Pt,
  P: [224, 498] as Pt, Q: [812, 414] as Pt,
};
type Pts = { A: Pt; B: Pt; C: Pt; M: Pt; O: Pt };
const R = 300;

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const ang = (v: Pt, w: Pt) => Math.atan2(w[1] - v[1], w[0] - v[0]);
const polar = (v: Pt, a: number, r: number): Pt => [v[0] + r * Math.cos(a), v[1] + r * Math.sin(a)];
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const d: Pt = [b[0] - a[0], b[1] - a[1]];
  const t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
  return [a[0] + d[0] * t, a[1] + d[1] * t];
};
const BIS = ang(PM.A, PM.M);
/** Label spots for the degree labels: between AB and the bisector, and between the bisector and AC. */
const spotB = (P: Pts) => polar(P.A, (ang(P.A, P.M) + ang(P.A, P.B)) / 2, 230);
const spotC = (P: Pts) => polar(P.A, (ang(P.A, P.M) + ang(P.A, P.C)) / 2, 230);
const S_AB = spotB(PM);
const S_AC = spotC(PM);
const pulse = (f: number, t: number, d = 36) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

// ---------- mapping + drawing helpers ----------
type Map = (p: Pt) => Pt;
const ID_MAP: Map = (p) => p;
const MapCtx = createContext<Map>(ID_MAP);
const useM = () => useContext(MapCtx);
const useK = () => {
  const m = useM();
  return m([1, 0])[0] - m([0, 0])[0];
};
const Fg: React.FC<{ m?: Map; children: React.ReactNode }> = ({ m = ID_MAP, children }) => (
  <Stage>
    <MapCtx.Provider value={m}>{children}</MapCtx.Provider>
  </Stage>
);
const mk = (ox: number, oy: number, k: number, px = 260, py = 150): Map => (p) => [ox + (p[0] - px) * k, oy + (p[1] - py) * k];

const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color = C.ink, w = 4, o = 1, dash, p = 1 }) => {
  const m = useM();
  if (o <= 0 || p <= 0) return null;
  const A = m(a);
  const B = m(b);
  return <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * p} y2={A[1] + (B[1] - A[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 10, o = 1 }) => {
  const m = useM();
  if (o <= 0) return null;
  const q = m(p);
  return <circle cx={q[0]} cy={q[1]} r={r} fill={color} opacity={o} />;
};

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 34 }) => {
  const m = useM();
  if (o <= 0) return null;
  const q = m(p);
  return <circle cx={q[0]} cy={q[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
};

const Lbl: React.FC<{ p: Pt; text: string; off?: Pt; color?: string; size?: number; o?: number }> = ({ p, text, off = [0, 0], color = C.ink, size = 48, o = 1 }) => {
  const m = useM();
  if (o <= 0) return null;
  const q = m(p);
  return (
    <text x={q[0] + off[0]} y={q[1] + off[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );
};

/** KaTeX label inside the figure (fractions etc). */
const TLbl: React.FC<{ p: Pt; tex: string; off?: Pt; size?: number; o?: number; w?: number }> = ({ p, tex, off = [0, 0], size = 56, o = 1, w = 300 }) => {
  const m = useM();
  if (o <= 0) return null;
  const q = m(p);
  return (
    <foreignObject x={q[0] + off[0] - w / 2} y={q[1] + off[1] - 90} width={w} height={180} opacity={o}>
      <div style={{ width: w, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUNITO, fontWeight: 800 }}>
        <Tex tex={tex} size={size} />
      </div>
    </foreignObject>
  );
};

const Shade: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) => {
  const m = useM();
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => m(p).join(',')).join(' ')} fill={color} opacity={o} />;
};

const Outline: React.FC<{ pts: Pt[]; color: string; w?: number; o: number }> = ({ pts, color, w = 8, o }) => {
  const m = useM();
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => m(p).join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" opacity={o} />;
};

const arcD = (cx: number, cy: number, r: number, a1: number, a2: number) => {
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const x2 = cx + r * Math.cos(a1 + d);
  const y2 = cy + r * Math.sin(a1 + d);
  return `M ${x1} ${y1} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${x2} ${y2}`;
};

/** Angle mark at vertex v between rays to p and q, radius r px. */
const Ang: React.FC<{ v: Pt; p: Pt; q: Pt; r?: number; color: string; o?: number; w?: number }> = ({ v, p, q, r = 130, color, o = 1, w = 7 }) => {
  const m = useM();
  if (o <= 0) return null;
  const V = m(v);
  const P = m(p);
  const Q = m(q);
  const path = arcD(V[0], V[1], r, Math.atan2(P[1] - V[1], P[0] - V[0]), Math.atan2(Q[1] - V[1], Q[0] - V[0]));
  return <path d={path} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  const m = useM();
  if (o <= 0) return null;
  const P = m(p);
  const Q = m(q);
  const len = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
  const ux = (Q[0] - P[0]) / len;
  const uy = (Q[1] - P[1]) / len;
  const mx = (P[0] + Q[0]) / 2;
  const my = (P[1] + Q[1]) / 2;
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

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 24 }) => {
  const m = useM();
  if (o <= 0) return null;
  const T = m(t);
  const nrm = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = nrm(T, m(toward));
  const d2 = nrm(T, m(along));
  const a: Pt = [T[0] + d1[0] * s, T[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [T[0] + d2[0] * s, T[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Arc of the circumcircle between points p and q (minor arc). */
const CircArc: React.FC<{ O: Pt; p: Pt; q: Pt; color: string; w?: number; o: number }> = ({ O, p, q, color, w = 12, o }) => {
  const m = useM();
  const k = useK();
  if (o <= 0) return null;
  const Om = m(O);
  return <path d={arcD(Om[0], Om[1], R * k, Math.atan2(m(p)[1] - Om[1], m(p)[0] - Om[0]), Math.atan2(m(q)[1] - Om[1], m(q)[0] - Om[0]))} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Circle + triangle + vertex letters + ray A->M and point M. Pts-driven so it draws the main and the variant figure. */
const Base: React.FC<{ P: Pts; ray?: number; mDot?: number; dim?: number; lblOff?: Partial<Record<'A' | 'B' | 'C' | 'M', Pt>> }> = ({ P, ray = 0, mDot = 0, dim = 1, lblOff = {} }) => {
  const m = useM();
  const k = useK();
  const Om = m(P.O);
  const off = { A: [-40, -30] as Pt, B: [-46, 4] as Pt, C: [46, 4] as Pt, M: [0, 50] as Pt, ...lblOff };
  return (
    <g opacity={dim}>
      <circle cx={Om[0]} cy={Om[1]} r={R * k} fill="none" stroke={C.muted} strokeWidth={3} />
      <Seg a={P.A} b={P.B} />
      <Seg a={P.B} b={P.C} />
      <Seg a={P.C} b={P.A} />
      <Seg a={P.A} b={P.M} p={ray} />
      <Dot p={P.M} o={mDot} />
      <Lbl p={P.A} text="A" off={off.A} />
      <Lbl p={P.B} text="B" off={off.B} />
      <Lbl p={P.C} text="C" off={off.C} />
      <Lbl p={P.M} text="M" off={off.M} o={mDot} />
    </g>
  );
};

/** Side labels 5 and 8 of the main figure (each can be lit). */
const Sides: React.FC<{ P?: Pts; o5?: number; o8?: number; l5?: number; l8?: number }> = ({ P = PM, o5 = 1, o8 = 1, l5 = 0, l8 = 0 }) => (
  <>
    <Lbl p={mid(P.A, P.B)} text="5" off={[-38, 0]} o={o5} color={l5 > 0.2 ? VIO : C.ink} />
    <Lbl p={mid(P.A, P.C)} text="8" off={[32, -32]} o={o8} color={l8 > 0.2 ? VIO : C.ink} />
  </>
);

/** The 60 degree angle at A of the main figure, with its label. */
const Angle60: React.FC<{ P?: Pts; o?: number; lit?: number }> = ({ P = PM, o = 1, lit = 0 }) => (
  <>
    <Ang v={P.A} p={P.B} q={P.C} color={lit > 0.2 ? VIO : GREEN} o={o} />
    <Lbl p={spotB(P)} text="60°" color={lit > 0.2 ? VIO : GREEN} o={o} />
  </>
);
const Angles30: React.FC<{ P?: Pts; t: number; tl: number }> = ({ P = PM, t, tl }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Ang v={P.A} p={P.B} q={P.M} color={GREEN} o={ease(f, t, 10)} />
      <Ang v={P.A} p={P.M} q={P.C} color={GREEN} o={ease(f, t, 10)} />
      <Lbl p={spotB(P)} text="30°" color={GREEN} o={ease(f, tl, 10)} />
      <Lbl p={spotC(P)} text="30°" color={GREEN} o={ease(f, tl, 10)} />
    </>
  );
};

// ---------- panel helpers ----------
type Part = [string, number];
/** One or several maths parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x?: number; y: number; parts: Part[]; size?: number; color?: string; end?: number }> = ({ x = 940, y, parts, size = 56, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', color, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};
const Eq: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size, color }) => (
  <EqSplit x={x} y={y} parts={[[tex, start]]} size={size} color={color} end={end} />
);

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode; size?: number }> = ({ x, y, start, end = INF, color = VIO, children, size = 48 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  if (o <= 0) return null;
  return (
    <Pill x={x} y={y} color={color} style={{ fontSize: size, opacity: o, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      {children}
    </Pill>
  );
};

const Answer: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number }> = ({ x, y, start, end = INF, tex, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})`, transformOrigin: 'left center' }}>
      <div style={{ background: OK, color: '#fff', borderRadius: 24, padding: '8px 30px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
        <Tex tex={tex} size={size} color="#fff" />
      </div>
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const T = (tex: string, size = 48) => <Tex tex={tex} size={size} />;

// ---------- question card + the five value chips ----------
const CHS = ['\\dfrac{7\\sqrt3}{3}', '\\dfrac{40\\sqrt3}{13}', '\\dfrac{13\\sqrt3}{3}', '\\dfrac{13\\sqrt3}{2}', '13\\sqrt3'];

const QCard: React.FC<{ x: number; y: number; w: number; start?: number; size?: number; m60?: number; m5?: number; m8?: number; mq?: number }> = ({ x, y, w, start = 0, size = 48, m60 = INF, m5 = INF, m8 = INF, mq = INF }) => {
  const f = useCurrentFrame();
  const mkm = (on: number, c: React.ReactNode) => <span style={{ whiteSpace: 'nowrap' }}>{on >= INF ? c : <Mark on={on}>{c}</Mark>}</span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start, 10) }}>
      In the figure, triangle {T('ABC', size)} has {mkm(m60, T('\\angle BAC = 60^\\circ', size))}, {mkm(m5, T('AB = 5', size))} and {mkm(m8, T('AC = 8', size))}. The bisector of {T('\\angle BAC', size)} meets the circle through {T('A', size)}, {T('B', size)}, {T('C', size)} again at {T('M', size)}. {mkm(mq, <>What is {T('AM', size)}?</>)}
    </div>
  );
};

const Chips: React.FC<{ x: number; y: number; w: number; start?: number; hi?: number[]; green?: number; compact?: boolean }> = ({ x, y, w, start = 0, hi = [], green = INF, compact = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: compact ? 8 : 12, ...fadeUp(f, start, 10) }}>
      {CHS.map((t, i) => {
        const p = hi[i] === undefined ? 0 : pulse(f, hi[i], 40);
        const ok = i === 2 && f >= green;
        return (
          <div key={i} style={{ background: ok ? 'rgba(33,196,93,0.18)' : C.card, border: `4px solid ${ok ? OK : p > 0.1 ? VIO : 'transparent'}`, color: ok ? OK : C.ink, borderRadius: 18, padding: compact ? '0px 10px' : '8px 14px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${(1 + 0.08 * p) * (ok ? Math.min(1.1, pop(f, green)) : 1)})` }}>
            <Tex tex={t} size={56} color={ok ? OK : C.ink} />
            {ok ? <span style={{ fontSize: 56, fontWeight: 900, marginLeft: 10 }}>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

/** The "AM = ?" tag beside the bisector of the question figure. */
const AMq: React.FC<{ o: number }> = ({ o }) => <Lbl p={mid(PRE.A, PRE.M)} text="AM = ?" off={[128, 44]} color={VIO} size={52} o={o} />;
/** Question figure (off-scale) and its honest note. */
const PreBase: React.FC<{ ray?: number; mDot?: number }> = (p) => <Base P={PRE} {...p} lblOff={{ A: [-36, -28] }} />;
const NotToScale: React.FC<{ p?: Pt }> = ({ p = [230, 790] }) => <Lbl p={p} text="not to scale" color={C.muted} />;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tAC = wf(scene, 0, 'side');
  const tAM = wf(scene, 0, 'chord');
  const pAC = pulse(f, tAC, 34);
  const pAM = pulse(f, tAM, 40);
  return (
    <>
      <Fg>
        <NotToScale />
        <PreBase ray={1} mDot={1} />
        <Seg a={PRE.A} b={PRE.C} color={VIO} w={14} o={pAC} />
        <Seg a={PRE.A} b={PRE.M} color={AMB} w={14} o={pAM} />
        <Angle60 P={PRE} />
        <Sides P={PRE} />
      </Fg>
      <div style={{ position: 'absolute', left: 1000, top: 330, fontSize: 130, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 0, 'longer')) }}>
        <span style={{ color: VIO }}>AC</span> or <span style={{ color: AMB_T }}>AM</span>?
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t60 = wf(scene, 1, 'sixty');
  const t5 = wf(scene, 1, 'five');
  const t8 = wf(scene, 1, 'eight');
  const tRay = wf(scene, 2, 'meets');
  const tM = wf(scene, 2, 'point m', 1);
  const tQ = wf(scene, 2, 'what');
  const hi = [wf(scene, 3, 'seven'), wf(scene, 3, 'forty'), wf(scene, 3, 'thirteen'), wf(scene, 3, 'thirteen', 0, 0, 1), wf(scene, 3, 'thirteen', 0, 0, 2)];
  return (
    <>
      <Fg>
        <NotToScale />
        <PreBase ray={ease(f, tRay, 24)} mDot={pop(f, tM)} />
        <Angle60 P={PRE} lit={pulse(f, t60, 40)} />
        <Sides P={PRE} l5={pulse(f, t5, 40)} l8={pulse(f, t8, 40)} />
        <AMq o={ease(f, tQ, 10)} />
      </Fg>
      <QCard x={960} y={100} w={920} m60={t60} m5={t5} m8={t8} mq={tQ} />
      <Chips x={960} y={540} w={920} start={20} hi={hi} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTwo = wf(scene, 0, 'two');
  const tThirty = wf(scene, 0, 'thirty');
  const tPast = wf(scene, 1, 'past');
  const tCirc = wf(scene, 1, 'circle');
  const tWhole = wf(scene, 1, 'from');
  const tr = ease(f, tWhole, 40);
  return (
    <>
      <Fg>
        <NotToScale />
        <PreBase ray={1} mDot={1} />
        <Angle60 P={PRE} o={1 - ease(f, tTwo, 8)} />
        <Angles30 P={PRE} t={tTwo} tl={tThirty} />
        <Seg a={PRE.B} b={PRE.C} color={AMB} w={11} o={pulse(f, tPast, 40)} />
        <Ring p={PRE.M} color={VIO} o={pulse(f, tCirc, 40)} />
        <Seg a={PRE.A} b={PRE.M} color={AMB} w={13} p={tr} o={tr > 0 ? 1 : 0} />
        <Sides P={PRE} />
        <AMq o={1} />
      </Fg>
      <QCard x={960} y={100} w={920} />
      <Chips x={960} y={540} w={920} />
    </>
  );
};

const MP_MAIN = mk(60, 200, 0.76, 230, 190);
const MP_VAR = mk(60, 180, 0.72, 200, 120);
const Pause: React.FC<{ scene: Scene; variant: boolean }> = ({ scene, variant }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <Fg m={MP_VAR}>
          <VarBase ray={1} />
          <VarSides />
          <Lbl p={mid(PV.A, PV.M)} text="AM = ?" off={[128, 40]} color={VIO} size={52} />
        </Fg>
      ) : (
        <Fg m={MP_MAIN}>
          <NotToScale p={[400, 895]} />
          <PreBase ray={1} mDot={1} />
          <Angle60 P={PRE} />
          <Sides P={PRE} />
          <Lbl p={mid(PRE.A, PRE.M)} text="AM = ?" off={[110, 114]} color={VIO} size={52} />
        </Fg>
      )}
      <Countdown scene={scene} seconds={5} x={805} y={430} tick={TICK} />
      {variant ? (
        <div style={{ position: 'absolute', left: 1060, top: 140, width: 820, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: 56, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6, 10) }}>
          Now {T('\\angle A = 90^\\circ', 56)}, {T('AB = 6', 56)} and {T('AC = 8', 56)}. <span style={{ whiteSpace: 'nowrap' }}>What is {T('AM', 56)}?</span>
        </div>
      ) : (
        <>
          <QCard x={1060} y={100} w={820} start={6} />
          <Chips x={1060} y={526} w={820} start={10} compact />
        </>
      )}
    </>
  );
};

// ----- Solution 1: matching triangles -----
/** The twin-triangle figure of solution 1; each item has its own opacity so the scenes can build it step by step. */
const Fig1: React.FC<{ chords?: number; ext?: number; mp?: number; mq?: number; pl?: number; ql?: number; tk1?: number; tk2?: number; dim?: number }> = ({ chords = 1, ext = 1, mp = 1, mq = 1, pl = 1, ql = 1, tk1 = 1, tk2 = 1, dim = 1 }) => (
  <>
    <Base P={PM} ray={1} mDot={1} dim={dim} />
    <Seg a={PM.B} b={PM.M} w={5} p={chords} o={dim} />
    <Seg a={PM.C} b={PM.M} w={5} p={chords} o={dim} />
    <Seg a={PM.B} b={PM.P} w={4} dash="12 9" p={ext} o={dim} />
    <Seg a={PM.M} b={PM.P} w={5} p={mp} o={dim} />
    <Seg a={PM.M} b={PM.Q} w={5} p={mq} o={dim} />
    <Dot p={PM.P} r={9} o={pl * dim} />
    <Dot p={PM.Q} r={9} o={ql * dim} />
    <Lbl p={PM.P} text="P" off={[-38, 10]} o={pl * dim} />
    <Lbl p={PM.Q} text="Q" off={[36, -34]} o={ql * dim} />
    <RightMark at={PM.P} toward={PM.M} along={PM.A} o={pl * dim} s={22} />
    <RightMark at={PM.Q} toward={PM.M} along={PM.A} o={ql * dim} s={22} />
    <Ticks p={PM.B} q={PM.M} n={1} color={C.ink} o={tk1 * dim} />
    <Ticks p={PM.C} q={PM.M} n={1} color={C.ink} o={tk1 * dim} />
    <Ticks p={PM.M} q={PM.P} n={2} color={C.ink} o={tk2 * dim} />
    <Ticks p={PM.M} q={PM.Q} n={2} color={C.ink} o={tk2 * dim} />
  </>
);

const Sol1Twins: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, o = 0, n = 0) => wf(scene, i, ph, sk, o, n);
  const tM = w(0, 'point m', 1);
  const tCloser = w(0, 'closer');
  const tCirc = w(1, 'circle');
  const tArc = w(2, 'cut');
  const tCh = w(2, 'chords');
  const tEq = w(2, 'equals');
  const tExt = w(3, 'line');
  const tP = w(3, 'foot p', 1);
  const tMQ = w(3, 'side');
  const tQ = w(3, 'foot q', 1);
  const tAPM = w(4, 'a p m');
  const tAQM = w(4, 'a q m');
  const tShare = w(4, 'share');
  const tEq2 = w(5, 'equals');
  const tEq3 = w(5, 'equals', 0, 0, 1);
  const chords = ease(f, tCh, 14);
  const faint = ease(f, tCloser, 10) * (1 - ease(f, tCh, 6));
  const mp = ease(f, tExt, 14);
  const mq = ease(f, tMQ, 14);
  return (
    <>
      <Fg>
        <Base P={PM} ray={1} mDot={1} />
        <Seg a={PM.M} b={PM.B} color={C.muted} w={3} dash="10 10" o={faint} />
        <Seg a={PM.M} b={PM.C} color={C.muted} w={3} dash="10 10" o={faint} />
        <Lbl p={lerp(PM.M, PM.B, 0.5)} text="?" off={[-34, 72]} color={VIO} o={faint} />
        <Lbl p={lerp(PM.M, PM.C, 0.5)} text="?" off={[34, 72]} color={VIO} o={faint} />
        <Ring p={PM.M} color={VIO} o={pulse(f, tM, 40)} />
        <Angles30 t={w(1, 'thirty')} tl={w(1, 'thirty')} />
        <Ring p={PM.A} color={VIO} o={pulse(f, tCirc, 40)} r={26} />
        <CircArc O={PM.O} p={PM.M} q={PM.B} color={AMB} o={ease(f, tArc, 12) * (1 - ease(f, tExt, 10) * 0.6)} />
        <CircArc O={PM.O} p={PM.M} q={PM.C} color={AMB} o={ease(f, tArc, 12) * (1 - ease(f, tExt, 10) * 0.6)} />
        <Shade pts={[PM.A, PM.P, PM.M]} color={VIO} o={0.14 * ease(f, tAPM, 12)} />
        <Shade pts={[PM.A, PM.Q, PM.M]} color={GREEN} o={0.16 * ease(f, tAQM, 12)} />
        <Fig1 chords={chords} ext={mp} mp={mp} mq={mq} pl={ease(f, tP, 8)} ql={ease(f, tQ, 8)} tk1={ease(f, tEq, 8)} tk2={ease(f, tEq2, 8)} />
        <Seg a={PM.A} b={PM.M} color={AMB} w={11} o={ease(f, tShare, 10)} />
        <Sides />
        <Lbl p={PM.M} text="M" off={[0, 50]} />
      </Fg>
      <Tag x={940} y={120} color={C.muted} start={0} end={tArc}>now drawn to scale</Tag>
      <Eq y={130} start={tEq} tex="MB = MC" />
      <Eq y={240} start={tEq2} tex="MP = MQ" />
      <Eq y={350} start={tEq3} tex="AP = AQ" />
    </>
  );
};

const Sol1Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, o = 0, n = 0) => wf(scene, i, ph, sk, o, n);
  const tMPB = w(0, 'm p b');
  const tMQC = w(0, 'm q c');
  const tBP = w(2, 'b p');
  const tCQ = w(2, 'c q');
  const tEqx = w(2, 'call');
  const tAP = w(3, 'a p');
  const tAQ = w(3, 'a q');
  const gone = w(5, 'then');
  const l6 = w(6, 'that');
  return (
    <>
      <Fg>
        <Fig1 />
        <Shade pts={[PM.M, PM.P, PM.B]} color={VIO} o={0.2 * ease(f, tMPB, 12)} />
        <Shade pts={[PM.M, PM.Q, PM.C]} color={GREEN} o={0.2 * ease(f, tMQC, 12)} />
        <Seg a={PM.B} b={PM.P} color={GREEN} w={11} o={ease(f, tBP, 10)} />
        <Seg a={PM.Q} b={PM.C} color={GREEN} w={11} o={ease(f, tCQ, 10)} />
        <Lbl p={mid(PM.B, PM.P)} text="x" off={[-34, 6]} color={GREEN} o={ease(f, tEqx, 8)} />
        <Lbl p={mid(PM.Q, PM.C)} text="x" off={[38, -30]} color={GREEN} o={ease(f, tEqx, 8)} />
        <Seg a={PM.A} b={PM.B} color={VIO} w={10} o={ease(f, tAP, 10)} />
        <Seg a={PM.A} b={PM.Q} color={AMB} w={10} o={ease(f, tAQ, 10)} />
        <Sides />
      </Fg>
      <Eq y={120} start={tEqx} end={gone} tex={`BP = CQ = ${cl(GREEN, 'x')}`} />
      <Eq y={215} start={w(3, 'five')} end={gone} tex={`AP = ${cl(VIO, '5')} + ${cl(GREEN, 'x')}`} />
      <Eq y={310} start={w(3, 'eight')} end={gone} tex={`AQ = ${cl(AMB_T, '8')} - ${cl(GREEN, 'x')}`} />
      <Eq y={405} start={w(4, 'equals')} end={gone} tex="AP = AQ" />
      <Eq y={500} start={w(4, 'five')} end={l6} tex="5 + x = 8 - x" />
      <Eq y={595} start={w(5, 'two')} end={l6} tex="2x = 3" />
      <Eq y={680} start={w(5, 'three over two')} end={l6} tex="x = \dfrac32" />
      <Eq y={140} start={l6} tex="x = \dfrac32" />
      <EqSplit y={300} parts={[['AP = 5 + \\dfrac32', w(6, 'five')], ['= \\dfrac{13}{2}', w(6, 'thirteen')]]} />
    </>
  );
};

const Sol1Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, o = 0, n = 0) => wf(scene, i, ph, sk, o, n);
  const tL = w(0, 'long');
  const tShort = w(1, 'short');
  const tHyp = w(1, 'hypotenuse');
  const tSo = w(3, 'so');
  const tRev = w(4, 'thirteen');
  const t75 = w(5, 'seven');
  const swing = ease(f, w(5, 'side'), 28);
  const aAM = BIS + (ang(PM.A, PM.C) - BIS) * swing;
  const lenAM = 557.2;
  const swEnd = polar(PM.A, aAM, lenAM);
  return (
    <>
      <Fg>
        <Base P={PM} ray={1} mDot={1} dim={0.3} />
        <Seg a={PM.B} b={PM.P} w={4} dash="12 9" o={0.3} />
        <Outline pts={[PM.A, PM.P, PM.M]} color={VIO} w={7} o={1} />
        <Shade pts={[PM.A, PM.P, PM.M]} color={VIO} o={0.12} />
        <Dot p={PM.P} r={9} />
        <Lbl p={PM.P} text="P" off={[-38, 10]} />
        <RightMark at={PM.P} toward={PM.M} along={PM.A} o={1} s={22} />
        <Ang v={PM.A} p={PM.P} q={PM.M} color={GREEN} r={110} />
        <Lbl p={S_AB} text="30°" color={GREEN} />
        <Ang v={PM.M} p={PM.A} q={PM.P} color={GREEN} r={90} />
        <Lbl p={polar(PM.M, ang(PM.M, PM.A) - 0.5236, 165)} text="60°" color={GREEN} />
        <Lbl p={PM.A} text="A" off={[-40, -30]} />
        <Lbl p={PM.M} text="M" off={[0, 50]} />
        <Lbl p={mid(PM.A, PM.P)} text="long leg" off={[-110, 0]} color={VIO} o={ease(f, tL, 10)} />
        <Seg a={PM.P} b={PM.M} color={GREEN} w={11} o={ease(f, tShort, 10)} />
        <Seg a={PM.A} b={PM.M} color={AMB} w={11} o={ease(f, tHyp, 10) * (1 - ease(f, w(5, 'side'), 6))} />
        <Seg a={PM.A} b={swEnd} color={OK} w={13} o={ease(f, w(5, 'side'), 6)} />
        <Seg a={PM.A} b={PM.C} color={VIO} w={6} dash="10 10" o={ease(f, w(5, 'side'), 8)} />
      </Fg>
      <Eq y={90} start={tL} end={tSo} tex="AP = \dfrac{13}{2}" />
      <Eq y={262} start={w(1, 'for')} end={tSo} tex="PM = \dfrac{AP}{\sqrt3}" />
      <EqSplit y={440} end={tSo} parts={[['AM = 2 \\cdot PM', w(1, 'double')], ['= 2 \\cdot \\dfrac{13}{2} \\div \\sqrt3', w(2, 'gives')]]} />
      <EqSplit y={615} end={tSo} parts={[['AM = \\dfrac{13}{\\sqrt3}', w(2, 'thirteen')], ['\\cdot \\dfrac{\\sqrt3}{\\sqrt3}', w(2, 'multiply')]]} />
      <Eq y={130} start={w(3, 'is')} end={tRev} tex="AM = \; ?" size={90} />
      <Answer x={940} y={110} start={tRev} tex="AM = \dfrac{13\sqrt3}{3}" />
      <Eq y={370} start={t75} tex="AM \approx 7.5 < 8 = AC" />
      <Chips x={960} y={500} w={920} start={tSo} green={tRev + 20} />
      <Confetti x={1300} y={200} start={tRev + 6} seed={11} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ----- Solution 2: Ptolemy -----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, o = 0, n = 0) => wf(scene, i, ph, sk, o, n);
  const tDrop = w(0, 'drop');
  const tH = w(0, 'foot h', 1);
  const tAHC = w(1, 'triangle');
  const t3090 = w(1, 'thirty');
  const tHalf = w(1, 'half');
  const tFour = w(1, 'four');
  const tNext = w(4, 'next');
  const tAngles = w(4, 'angles');
  const tArc = w(4, 'same arc');
  const t30 = w(4, 'thirty');
  const tN = w(5, 'let n', 1);
  const tMid = w(5, 'middle');
  const tSince = w(5, 'since');
  const tMN = w(5, 'line');
  const tRt = w(5, 'right');
  const tTri = w(6, 'triangle');
  const tHalf7 = w(6, 'seven over two');
  const tSoMB = w(6, 'so m b');
  const tMB7 = w(6, 'seven over root three');
  const tQuad = w(7, 'points');
  const tOrder = w(7, 'order');
  const tD1 = w(8, 'diagonal');
  const tD2 = w(8, 'diagonal', 0, 0, 1);
  const tOpp = w(8, 'opposite');
  const tPairs = w(8, 'pairs');
  const tAMBC = w(9, 'a m');
  const tABMC = w(9, 'a b');
  const tPlus = w(9, 'plus');
  const tSeven = w(10, 'so seven');
  const tThirteen = w(10, 'thirteen');
  const tDiv = w(11, 'divide');
  const tT1 = w(11, 'thirteen');
  const tT2 = w(11, 'thirteen', 0, 0, 1);
  const clear2 = tAngles;
  const clear3 = tDiv;
  const ch = ease(f, tDrop, 14);
  const a30 = ease(f, tAngles, 10);
  const mbs = ease(f, tNext, 12);
  const mcs = ease(f, tSince, 12);
  const quad = ease(f, tQuad, 12) * (1 - ease(f, tD1, 8));
  const pc = ease(f, tD1, 10) * (1 - ease(f, tDiv, 10));
  const lbl7 = ease(f, w(3, 'seven'), 8);
  const sB = polar(PM.B, 0.9, 135);
  return (
    <>
      <Fg>
        <Base P={PM} ray={1} mDot={1} />
        <Shade pts={[PM.A, PM.H, PM.C]} color={GREEN} o={0.16 * ease(f, tAHC, 12) * (1 - ease(f, tNext, 10))} />
        <Seg a={PM.C} b={PM.H} dash="14 10" p={ch} o={1 - ease(f, tNext, 10)} />
        <RightMark at={PM.H} toward={PM.C} along={PM.A} o={ease(f, tH, 8) * (1 - ease(f, tNext, 10))} />
        <Dot p={PM.H} r={8} o={ease(f, tH, 8) * (1 - ease(f, tNext, 10))} />
        <Lbl p={PM.H} text="H" off={[-34, -10]} o={ease(f, tH, 8) * (1 - ease(f, tNext, 10))} />
        <Angle60 o={ease(f, w(1, 'angle'), 8) * (1 - ease(f, tNext, 10))} />
        <Lbl p={mid(PM.A, PM.B)} text="5" off={[-38, 0]} o={1 - ease(f, w(1, 'half'), 8) + ease(f, tNext + 8, 10)} />
        <Lbl p={mid(PM.A, PM.H)} text="4" off={[-36, 0]} color={VIO} o={ease(f, tFour, 8) * (1 - ease(f, tNext, 10))} />
        <Lbl p={mid(PM.H, PM.B)} text="1" off={[34, 8]} color={VIO} o={ease(f, w(2, 'one'), 8) * (1 - ease(f, tNext, 10))} />
        <TLbl p={mid(PM.H, PM.C)} tex="4\sqrt3" off={[0, -52]} w={170} o={ease(f, w(2, 'four root three'), 8) * (1 - ease(f, tNext, 10))} />
        <Lbl p={mid(PM.A, PM.C)} text="8" off={[32, -32]} />
        <Lbl p={[640, 600]} text="7" off={[0, 44]} color={VIO} o={lbl7 * (1 - ease(f, tHalf7, 8)) + ease(f, tQuad, 10)} />
        {/* MB: the two 30 degree angles on the arc MC */}
        <Seg a={PM.B} b={PM.M} w={5} p={mbs} />
        <Seg a={PM.C} b={PM.M} w={5} p={mcs} />
        <CircArc O={PM.O} p={PM.M} q={PM.C} color={AMB} o={ease(f, tArc, 12) * (1 - ease(f, tN, 10))} />
        <Ang v={PM.A} p={PM.M} q={PM.C} color={GREEN} o={a30 * (1 - ease(f, tSince, 10))} />
        <Ang v={PM.B} p={PM.M} q={PM.C} r={95} color={GREEN} o={a30 * (1 - ease(f, tSince, 10))} />
        <Lbl p={S_AC} text="30°" color={GREEN} o={ease(f, t30, 8) * (1 - ease(f, tSince, 10))} />
        <Lbl p={sB} text="30°" color={GREEN} o={ease(f, w(4, 'so angle'), 8) * (1 - ease(f, tSince, 10))} />
        {/* N, the middle of BC */}
        <Dot p={PM.N} r={9} o={ease(f, tN, 8)} />
        <Lbl p={PM.N} text="N" off={[34, -34]} o={ease(f, tN, 8)} />
        <Ticks p={PM.B} q={PM.N} n={2} color={GREEN} o={ease(f, tMid, 8)} />
        <Ticks p={PM.N} q={PM.C} n={2} color={GREEN} o={ease(f, tMid, 8)} />
        <Ticks p={PM.B} q={PM.M} n={1} color={C.ink} o={ease(f, tSince, 8)} />
        <Ticks p={PM.C} q={PM.M} n={1} color={C.ink} o={ease(f, tSince, 8)} />
        <Seg a={PM.N} b={PM.M} dash="12 9" p={ease(f, tMN, 12)} />
        <RightMark at={PM.N} toward={PM.M} along={PM.B} o={ease(f, tRt, 8)} s={22} />
        <Shade pts={[PM.M, PM.N, PM.B]} color={GREEN} o={0.18 * ease(f, tTri, 12) * (1 - ease(f, tQuad, 10))} />
        <TLbl p={mid(PM.B, PM.N)} tex="\dfrac72" off={[-45, -88]} w={130} o={ease(f, tHalf7, 8) * (1 - ease(f, tQuad, 10))} />
        <TLbl p={mid(PM.B, PM.M)} tex="\dfrac{7}{\sqrt3}" off={[-100, 70]} w={170} o={ease(f, tMB7, 8)} />
        <TLbl p={mid(PM.C, PM.M)} tex="\dfrac{7}{\sqrt3}" off={[100, 70]} w={170} o={ease(f, tMB7, 8)} />
        {/* Ptolemy */}
        <Outline pts={[PM.A, PM.B, PM.M, PM.C]} color={AMB} w={7} o={quad * 0.9} />
        {([PM.A, PM.B, PM.M, PM.C] as Pt[]).map((p, i) => (
          <Ring key={i} p={p} color={VIO} o={pulse(f, tOrder + i * 12, 22)} />
        ))}
        <Seg a={PM.A} b={PM.M} color={AMB} w={10} o={pc * ease(f, tD1, 8)} />
        <Seg a={PM.B} b={PM.C} color={AMB} w={10} o={pc * ease(f, tD2, 8)} />
        <Seg a={PM.A} b={PM.B} color={VIO} w={10} o={pc * ease(f, tOpp, 8)} />
        <Seg a={PM.C} b={PM.M} color={VIO} w={10} o={pc * ease(f, tOpp, 8)} />
        <Seg a={PM.A} b={PM.C} color={BLUE} w={10} o={pc * ease(f, tPairs, 8)} />
        <Seg a={PM.B} b={PM.M} color={BLUE} w={10} o={pc * ease(f, tPairs, 8)} />
      </Fg>
      {/* part 1: find BC */}
      <Tag x={940} y={120} color={GREEN} start={t3090} end={clear2}>30-60-90 triangle</Tag>
      <EqSplit y={215} end={clear2} parts={[['AH = 8 \\div 2', tHalf], ['= 4', tFour]]} />
      <Eq y={310} start={w(2, 'four root three')} end={clear2} tex="CH = 4\sqrt3" />
      <EqSplit y={405} end={clear2} parts={[['HB = 5 - 4', w(2, 'five')], ['= 1', w(2, 'one')]]} />
      <Eq y={500} start={w(3, 'squared')} end={clear2} tex="BC^2 = (4\sqrt3)^2 + 1^2" />
      <EqSplit y={595} end={clear2} parts={[['= 48 + 1', w(3, 'forty eight')], ['= 49', w(3, 'forty nine')]]} />
      <Eq y={690} start={w(3, 'seven')} end={clear2} tex="BC = 7" />
      {/* part 2: MB from the right triangle MNB */}
      <Eq y={120} start={tHalf7} end={tQuad} tex="BN = \dfrac72" />
      <Eq y={280} start={tSoMB} end={tQuad} tex="MB = 2 \cdot \dfrac72 \div \sqrt3" />
      <Eq y={440} start={tMB7} end={tQuad} tex="MB = \dfrac{7}{\sqrt3} = MC" />
      {/* Ptolemy legend and rows */}
      <Tag x={940} y={100} color={AMB_T} start={tD1} end={clear3}>diagonals: AM, BC</Tag>
      <Tag x={940} y={198} color={VIO} start={tOpp} end={clear3}>opposite sides: AB, MC</Tag>
      <Tag x={940} y={296} color={BLUE} start={tPairs} end={clear3}>opposite sides: AC, MB</Tag>
      <EqSplit
        x={900}
        y={400}
        end={clear3}
        parts={[
          [cl(AMB_T, 'AM{\\cdot}BC'), tAMBC],
          [`= ${cl(VIO, 'AB{\\cdot}MC')}`, tABMC],
          [`+\\;\\, ${cl(BLUE, 'AC{\\cdot}MB')}`, tPlus],
        ]}
      />
      <Eq y={500} start={tSeven} end={clear3} tex="7 \cdot AM = 5 \cdot \dfrac{7}{\sqrt3} + 8 \cdot \dfrac{7}{\sqrt3}" />
      <Eq y={640} start={tThirteen} end={clear3} tex="= 13 \cdot \dfrac{7}{\sqrt3}" />
      <Eq y={215} start={tT1} end={w(12, 'pick')} tex="AM = \dfrac{13}{\sqrt3}" />
      <Answer x={940} y={380} start={tT2} end={w(12, 'pick')} tex="= \dfrac{13\sqrt3}{3}" size={64} />
      <Tag x={960} y={330} color={VIO} start={w(12, 'pick')} size={48}>
        <span style={{ display: 'block', lineHeight: 1.2, whiteSpace: 'normal', textAlign: 'center' }}>Pick it when side BC<br />is quick to find</span>
      </Tag>
      <Chime start={lineEnd(scene, 11)} />
    </>
  );
};

// ----- Traps -----
const MT = mk(80, 130, 0.78, 250, 150);
const KF1 = foot(PM.K, PM.A, PM.B);
const KF2 = foot(PM.K, PM.A, PM.C);

const TrapCard: React.FC<{ y: number; start: number; end?: number; children: React.ReactNode }> = ({ y, start, end = INF, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end - 10, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 640, top: y, width: 1230, boxSizing: 'border-box', background: C.card, border: `5px solid ${RED}`, borderRadius: 26, display: 'flex', flexDirection: 'column', padding: '14px 34px', gap: 10, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      {children}
    </div>
  );
};
const note = { fontSize: 48, fontWeight: 800 } as const;
const CardRow: React.FC<{ gap?: number; children: React.ReactNode; o?: number }> = ({ gap = 28, children, o = 1 }) => o > 0 ? (
  <div style={{ display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o }}>{children}</div>
) : null;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, o = 0, n = 0) => wf(scene, i, ph, sk, o, n);
  const tMB = w(0, 'm b');
  const tSame = w(0, 'same');
  const tStops = w(1, 'stops');
  const tEarly = w(1, 'early');
  const tK = w(1, 'a k');
  const tHts = w(2, 'height');
  const tHalf = w(2, 'half');
  const tSo = w(3, 'so');
  const tTen = w(3, 'ten');
  const tWhole = w(3, 'whole');
  const l4 = w(4, 'thirteen');
  const tShortLeg = w(4, 'short');
  const tTimes = w(5, 'times');
  const tOther = w(5, 'other');
  const tDouble = w(5, 'double');
  const tRule = w(6, 'short');
  const tNever = w(6, 'never');
  const oldEnd = w(4, 'what'); // the AK result stays 3 s
  const tK0 = w(1, 'forty');
  const rule = ease(f, tRule, 12);
  return (
    <>
      <Fg m={MT}>
        <Base P={PM} ray={1} mDot={1} />
        <Seg a={PM.B} b={PM.M} color={RED} w={12} o={ease(f, tMB, 10) * (1 - ease(f, tStops - 4, 8))} />
        <Seg a={PM.A} b={PM.K} color={RED} w={12} o={ease(f, tStops, 10) * (1 - ease(f, oldEnd, 10))} />
        <Seg a={PM.K} b={PM.M} dash="12 9" w={5} o={ease(f, tEarly, 10) * (1 - ease(f, oldEnd, 10))} />
        <Dot p={PM.K} r={9} o={ease(f, tK, 8) * (1 - ease(f, oldEnd, 10))} />
        <Lbl p={PM.K} text="K" off={[36, 26]} o={ease(f, tK, 8) * (1 - ease(f, oldEnd, 10))} />
        <Lbl p={mid(PM.B, PM.M)} text="MB" off={[-36, 38]} color={RED} o={ease(f, tMB, 10) * (1 - ease(f, tStops - 4, 8))} />
        <Seg a={PM.K} b={KF1} dash="8 8" w={4} o={ease(f, tHts, 10) * (1 - ease(f, tSo + 20, 10))} />
        <Seg a={PM.K} b={KF2} dash="8 8" w={4} o={ease(f, tHts, 10) * (1 - ease(f, tSo + 20, 10))} />
        <Lbl p={mid(PM.K, KF1)} text="AK/2" off={[-10, 62]} color={VIO} o={ease(f, tHalf, 10) * (1 - ease(f, tSo + 20, 10))} />
        <Lbl p={mid(PM.K, KF2)} text="AK/2" off={[84, 18]} color={VIO} o={ease(f, tHalf, 10) * (1 - ease(f, tSo + 20, 10))} />
        <RightMark at={KF1} toward={PM.K} along={PM.A} o={ease(f, tHts, 10) * (1 - ease(f, tSo + 20, 10))} s={18} />
        <RightMark at={KF2} toward={PM.K} along={PM.A} o={ease(f, tHts, 10) * (1 - ease(f, tSo + 20, 10))} s={18} />
        <Shade pts={[PM.A, PM.B, PM.C]} color={GREEN} o={0.14 * ease(f, tWhole, 12) * (1 - ease(f, oldEnd, 10))} />
        {/* the short-leg mistake */}
        <Seg a={PM.B} b={PM.P} w={4} dash="12 9" o={ease(f, oldEnd, 10)} />
        <Shade pts={[PM.A, PM.P, PM.M]} color={VIO} o={0.14 * ease(f, oldEnd, 12)} />
        <Seg a={PM.A} b={PM.P} color={RED} w={12} o={ease(f, oldEnd, 10)} />
        <Seg a={PM.P} b={PM.M} color={AMB} w={10} o={ease(f, tOther, 10)} />
        <Seg a={PM.A} b={PM.M} color={OK} w={10} o={ease(f, tDouble, 10)} />
        <Dot p={PM.P} r={9} o={ease(f, oldEnd, 10)} />
        <Lbl p={PM.P} text="P" off={[-34, 6]} o={ease(f, oldEnd, 10)} />
        <RightMark at={PM.P} toward={PM.M} along={PM.A} o={ease(f, oldEnd, 10)} s={20} />
        <Seg a={PM.M} b={PM.P} w={4} o={ease(f, oldEnd, 10)} />
      </Fg>
      <TrapCard y={100} start={tMB} end={tK0}>
        <CardRow>
          <Tex tex="\dfrac{7\sqrt3}{3}" size={56} color={RED} />
          <div style={{ ...note, color: RED }}>= MB, not AM</div>
        </CardRow>
        <CardRow o={ease(f, tSame, 10)}>
          <Tex tex="MB = \dfrac{7}{\sqrt3} = \dfrac{7\sqrt3}{3}" size={56} />
        </CardRow>
      </TrapCard>
      <TrapCard y={100} start={tK0} end={oldEnd}>
        <CardRow>
          <Tex tex="\dfrac{40\sqrt3}{13}" size={56} color={RED} />
          <div style={{ ...note, color: RED, opacity: ease(f, tStops, 8) }}>= AK, stops at BC</div>
        </CardRow>
        <CardRow o={ease(f, tSo, 10)}>
          <Tex tex="\dfrac12 \cdot 5 \cdot \dfrac{AK}{2} + \dfrac12 \cdot 8 \cdot \dfrac{AK}{2} = \dfrac{13}{4} AK" size={56} />
        </CardRow>
        <CardRow o={ease(f, tWhole, 10)}>
          <Tex tex="\text{area} = \dfrac12 \cdot 5 \cdot 4\sqrt3" size={56} />
          <span style={{ opacity: ease(f, tTen, 8) }}><Tex tex="= 10\sqrt3" size={56} /></span>
        </CardRow>
        <CardRow o={ease(f, tTen + 6, 10)}>
          <Tex tex="\dfrac{13}{4} AK = 10\sqrt3 \;\Rightarrow\; AK = \dfrac{40\sqrt3}{13}" size={56} />
        </CardRow>
      </TrapCard>
      <TrapCard y={96} start={oldEnd}>
        <CardRow>
          <Tex tex="\dfrac{13\sqrt3}{2}" size={56} color={RED} />
          <div style={{ ...note, color: RED }}>= if AP is the short leg</div>
        </CardRow>
        <CardRow o={ease(f, tTimes, 10)}>
          <Tex tex="\dfrac{13}{2} \times \sqrt3 = \dfrac{13\sqrt3}{2}" size={56} />
          <div style={{ ...note, color: RED }}>✗ the other leg, PM</div>
        </CardRow>
      </TrapCard>
      <TrapCard y={468} start={tDouble}>
        <CardRow>
          <Tex tex="13\sqrt3" size={56} color={RED} />
          <div style={{ ...note, color: RED }}>= that, doubled</div>
        </CardRow>
        <CardRow>
          <Tex tex="2 \times \dfrac{13\sqrt3}{2} = 13\sqrt3" size={56} />
        </CardRow>
      </TrapCard>
      <Tag x={40} y={706} color={RED} start={tShortLeg} end={tRule}>AP is the LONG leg</Tag>
      <Pill x={40} y={706} color={VIO} style={{ fontSize: 48, lineHeight: 1.15, borderRadius: 30, padding: '10px 30px', opacity: rule, transform: `translateY(${(1 - rule) * 20}px)` }}>
        short leg =<br />long leg ÷ √3
      </Pill>
      <Tag x={640} y={756} color={RED} start={tNever} size={48}>never times √3</Tag>
    </>
  );
};

// ----- Variant -----
const VarBase: React.FC<{ ray?: number; mDot?: number }> = ({ ray = 0, mDot = 1 }) => (
  <Base P={PV} ray={ray} mDot={mDot} lblOff={{ A: [-46, -6], B: [-50, -24] }} />
);
const VarSides: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <>
    <Lbl p={mid(PV.A, PV.B)} text="6" off={[-46, -22]} o={o} />
    <Lbl p={mid(PV.A, PV.C)} text="8" off={[34, -30]} o={o} />
    <RightMark at={PV.A} toward={PV.B} along={PV.C} o={o} s={26} />
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tRay = wf(scene, 1, 'meets');
  const tMq = wf(scene, 1, 'at m', 1);
  const tQ = wf(scene, 1, 'what');
  const t90 = wf(scene, 0, 'ninety');
  const t6 = wf(scene, 0, 'six');
  const t8 = wf(scene, 0, 'eight');
  return (
    <>
      <Fg>
        <VarBase ray={ease(f, tRay, 24)} mDot={pop(f, tMq)} />
        <VarSides />
        <Lbl p={mid(PV.A, PV.M)} text="AM = ?" off={[150, 40]} color={VIO} size={52} o={ease(f, tQ, 10)} />
      </Fg>
      <div style={{ position: 'absolute', left: 1000, top: 150, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: 56, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4, 10) }}>
        Same setup, but now <span style={{ whiteSpace: 'nowrap' }}><Mark on={t90}>{T('\\angle A = 90^\\circ', 56)}</Mark>,</span> <span style={{ whiteSpace: 'nowrap' }}><Mark on={t6}>{T('AB = 6', 56)}</Mark></span> and <span style={{ whiteSpace: 'nowrap' }}><Mark on={t8}>{T('AC = 8', 56)}</Mark>.</span>
        <div><span style={{ whiteSpace: 'nowrap' }}>What is {T('AM', 56)}?</span></div>
      </div>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, o = 0, n = 0) => wf(scene, i, ph, sk, o, n);
  const tMB = w(0, 'm b');
  const tEq = w(0, 'equals');
  const tHt = w(0, 'heights');
  const tCall = w(0, 'call');
  const tAP = w(1, 'a p');
  const t45 = w(2, 'forty');
  const tLegs = w(2, 'equal');
  const tRev = w(4, 'seven');
  const l2 = w(2, 'half');
  const mb = ease(f, tMB, 14);
  const ht = ease(f, tHt, 14);
  return (
    <>
      <Fg>
        <VarBase ray={1} />
        <Seg a={PV.B} b={PV.M} w={5} p={mb} />
        <Seg a={PV.C} b={PV.M} w={5} p={mb} />
        <Ticks p={PV.B} q={PV.M} n={1} color={C.ink} o={ease(f, tEq, 8)} />
        <Ticks p={PV.C} q={PV.M} n={1} color={C.ink} o={ease(f, tEq, 8)} />
        <Seg a={PV.B} b={PV.P} w={4} dash="10 8" p={ht} />
        <Seg a={PV.M} b={PV.P} w={5} p={ht} />
        <Seg a={PV.M} b={PV.Q} w={5} p={ht} />
        <Dot p={PV.P} r={9} o={ease(f, tHt + 10, 6)} />
        <Dot p={PV.Q} r={9} o={ease(f, tHt + 10, 6)} />
        <Lbl p={PV.P} text="P" off={[-30, 38]} o={ease(f, tHt + 10, 8)} />
        <Lbl p={PV.Q} text="Q" off={[-10, -44]} o={ease(f, tHt + 10, 8)} />
        <RightMark at={PV.P} toward={PV.M} along={PV.A} o={ease(f, tHt + 14, 8)} s={22} />
        <RightMark at={PV.Q} toward={PV.M} along={PV.A} o={ease(f, tHt + 14, 8)} s={22} />
        <Lbl p={mid(PV.B, PV.P)} text="x" off={[-40, -2]} color={GREEN} o={ease(f, tCall, 8)} />
        <Lbl p={mid(PV.C, PV.Q)} text="x" off={[34, -36]} color={GREEN} o={ease(f, tCall, 8)} />
        <Seg a={PV.B} b={PV.P} color={GREEN} w={11} o={ease(f, tCall, 8)} />
        <Seg a={PV.C} b={PV.Q} color={GREEN} w={11} o={ease(f, tCall, 8)} />
        <Seg a={PV.A} b={PV.P} color={VIO} w={10} o={ease(f, tAP, 10)} />
        <Ang v={PV.A} p={PV.P} q={PV.M} r={110} color={GREEN} o={ease(f, l2, 10)} />
        <Ang v={PV.A} p={PV.M} q={PV.Q} r={110} color={GREEN} o={ease(f, l2, 10)} />
        <Lbl p={polar(PV.A, ang(PV.A, PV.M) + 0.39, 190)} text="45°" color={GREEN} o={ease(f, t45, 8)} />
        <Lbl p={polar(PV.A, ang(PV.A, PV.M) - 0.39, 190)} text="45°" color={GREEN} o={ease(f, t45, 8)} />
        <Ticks p={lerp(PV.A, PV.P, 0.36)} q={PV.P} n={2} color={GREEN} o={ease(f, tLegs, 8)} />
        <Ticks p={PV.P} q={lerp(PV.P, PV.M, 0.6)} n={2} color={GREEN} o={ease(f, tLegs, 8)} />
        <VarSides />
      </Fg>
      <Eq y={120} start={tCall} end={l2} tex={`BP = CQ = ${cl(GREEN, 'x')}`} />
      <Eq y={225} start={w(1, 'six')} end={l2} tex="6 + x = 8 - x" />
      <Eq y={330} start={w(1, 'one')} end={l2} tex="x = 1" />
      <Eq y={430} start={w(1, 'seven')} end={w(2, 'seven')} tex="AP = 7" />
      <EqSplit y={120} parts={[['90^\\circ \\div 2', w(2, 'half')], ['= 45^\\circ', t45]]} />
      <Eq y={225} start={w(2, 'seven')} tex="AP = PM = 7" />
      <Eq y={330} start={w(3, 'hypotenuse')} tex="\text{hypotenuse} = \text{leg} \times \sqrt2" />
      <Eq y={560} start={w(3, 'so a m')} end={tRev} tex="AM = \; ?" size={80} />
      <Answer x={940} y={540} start={tRev} tex="AM = 7\sqrt2" />
      <Confetti x={1300} y={600} start={tRev + 6} seed={13} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, ph: string, sk = 0, o = 0, n = 0) => wf(scene, i, ph, sk, o, n);
  const tEq = w(0, 'equally');
  const tAB = w(1, 'a b');
  const tAP = w(1, 'a p');
  const tAC = w(1, 'a c');
  const tHalf = w(1, 'halfway');
  const u = 100;
  const bar = (y: number, len: number, color: string, label: string, t: number) => (
    <div style={{ position: 'absolute', left: 960, top: y, width: len * u * ease(f, t, 16), height: 76, background: color, borderRadius: 18, overflow: 'hidden', whiteSpace: 'nowrap', color: '#fff', fontSize: 48, fontWeight: 900, lineHeight: '76px', paddingLeft: 24, boxSizing: 'border-box', opacity: ease(f, t, 6) }}>
      {label}
    </div>
  );
  return (
    <>
      <Fg>
        <Fig1 mp={ease(f, tAP, 10)} mq={0} pl={ease(f, tAP, 10)} ql={0} tk1={ease(f, tEq, 8)} tk2={0} chords={ease(f, tEq, 12)} ext={ease(f, tAP, 10)} />
        <Seg a={PM.M} b={PM.B} color={OK} w={10} o={ease(f, tEq, 10)} />
        <Seg a={PM.M} b={PM.C} color={OK} w={10} o={ease(f, tEq, 10)} />
        <Seg a={PM.A} b={PM.P} color={VIO} w={10} o={ease(f, tAP, 10)} />
      </Fg>
      <Eq y={130} start={tEq} tex="MB = MC" size={80} color={OK} />
      {bar(300, 5, VIO, 'AB = 5', tAB)}
      {bar(400, 6.5, GREEN, 'AP = 13/2', tAP)}
      {bar(500, 8, AMB_T, 'AC = 8', tAC)}
      <Eq y={640} start={tHalf} tex="AP = \dfrac{AB + AC}{2}" size={72} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: ({ scene }) => <Pause scene={scene} variant={false} />,
  'sol1-twins': Sol1Twins,
  'sol1-slide': Sol1Slide,
  'sol1-finish': Sol1Finish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => <Pause scene={scene} variant />,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): circle, triangle and the bisector chord with "?". No answer, no lengths on AM.
export const Thumb: React.FC = () => {
  const m = mk(46, 44, 0.9, 250, 140);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Bigger', 'Than', <span key="e" style={{ color: C.red }}>8?</span>]}>
      <svg viewBox="0 0 680 660" style={{ width: '100%', height: '100%' }}>
        <MapCtx.Provider value={m}>
          <NotToScale p={[356, 798]} />
          <PreBase ray={1} mDot={1} />
          <Seg a={PRE.A} b={PRE.M} color={AMB} w={16} />
          <Dot p={PRE.M} r={13} />
          <Lbl p={mid(PRE.A, PRE.M)} text="?" off={[64, 28]} color={RED} size={110} />
          <Angle60 P={PRE} />
          <Sides P={PRE} />
        </MapCtx.Provider>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
