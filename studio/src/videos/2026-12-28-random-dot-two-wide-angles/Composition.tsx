import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-random-dot-two-wide-angles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const S3 = Math.sqrt(3);
const GREEN = C.primary;
const VIO = C.violet;
const GOLD = '#f2a900';
const RED = C.red;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws when it isn't there. */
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
/** First spoken word `word` after the phrase `after` in line i. */
const wa = (s: Scene, i: number, word: string, after: string) => {
  const ws = WS(s, i);
  const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      for (let m = k + toks.length; m < ws.length; m++) if (ws[m][0] === word) return s.lines[i].from + ws[m][1];
      break;
    }
  }
  throw new Error(`word "${word}" after "${after}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- maps and units ----------
type Map = (p: Pt) => Pt;
const mk = (ox: number, oy: number, k: number): Map => (p) => [ox + k * p[0], oy - k * p[1]];
const M = mk(120, 720, 190); // main figure, 190 px per unit
const MQ = mk(110, 626, 95); // small figure under the question card
const A0: Pt = [0, 0];
const B0: Pt = [4, 0];
const C0: Pt = [4, 2];
const D0: Pt = [0, 2];
const M1U: Pt = [2, 0];
const M2U: Pt = [2, 2];
const XU: Pt = [2 - S3, 1];
const YU: Pt = [2 + S3, 1];
const MIDU: Pt = [2, 1];
const P0: Pt = [2, 1];

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- SVG helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 7, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(48, size)} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 9, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />;

const Ring: React.FC<{ p: Pt; o: number }> = ({ p, o }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={22 + 22 * o} fill="none" stroke={GOLD} strokeWidth={8} opacity={o} />);

const nrm = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const d1 = nrm(t, toward);
  const d2 = nrm(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Filled angle sector at p between the directions to a and b. */
const Wedge: React.FC<{ p: Pt; a: Pt; b: Pt; r: number; color: string; o?: number; fillO?: number }> = ({ p, a, b, r, color, o = 1, fillO = 0.4 }) => {
  if (o <= 0 || r <= 0) return null;
  const a1 = Math.atan2(a[1] - p[1], a[0] - p[0]);
  const a2 = Math.atan2(b[1] - p[1], b[0] - p[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const p1: Pt = [p[0] + r * Math.cos(a1), p[1] + r * Math.sin(a1)];
  const p2: Pt = [p[0] + r * Math.cos(a2), p[1] + r * Math.sin(a2)];
  return <path d={`M ${p[0]} ${p[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`} fill={color} fillOpacity={fillO} stroke={color} strokeWidth={4} opacity={o} />;
};

/** Rectangle ABCD with corner letters; side labels 4 (under AB) and 2 (right of BC) fade in with `s4` / `s2`. */
const Rect: React.FC<{ m: Map; draw?: number; letters?: number; s4?: number; s2?: number; dy?: number }> = ({ m, draw = 1, letters = 1, s4 = 0, s2 = 0, dy = 52 }) => {
  const [A, B, Cc, D] = [A0, B0, C0, D0].map(m) as Pt[];
  return (
    <>
      <Poly pts={[A, B, Cc, D]} color={C.ink} width={6} fill={C.card} fillOpacity={1} progress={draw} />
      <Lbl p={[A[0] - 38, A[1] + 32]} text="A" o={letters} />
      <Lbl p={[B[0] + 38, B[1] + 32]} text="B" o={letters} />
      <Lbl p={[Cc[0] + 38, Cc[1] - 16]} text="C" o={letters} />
      <Lbl p={[D[0] - 38, D[1] - 16]} text="D" o={letters} />
      <Lbl p={[(A[0] + B[0]) / 2, A[1] + dy]} text="4" color={GREEN} o={s4} />
      <Lbl p={[B[0] + 80, (B[1] + Cc[1]) / 2]} text="2" color={VIO} o={s2} />
    </>
  );
};

/** P with its four segments and two angle wedges (r = wedge radius, wo = wedge opacity, o = dot opacity). */
const Cluster: React.FC<{ m: Map; P: Pt; r1: number; r2: number; wo?: number; o?: number }> = ({ m, P, r1, r2, wo = 1, o = 1 }) => {
  const [A, B, Cc, D] = [A0, B0, C0, D0].map(m) as Pt[];
  const p = m(P);
  return (
    <>
      <Wedge p={p} a={A} b={B} r={r1} color={GREEN} o={wo} />
      <Wedge p={p} a={Cc} b={D} r={r2} color={VIO} o={wo} />
      <Seg a={p} b={A} color={GREEN} w={5} o={wo} />
      <Seg a={p} b={B} color={GREEN} w={5} o={wo} />
      <Seg a={p} b={Cc} color={VIO} w={5} o={wo} />
      <Seg a={p} b={D} color={VIO} w={5} o={wo} />
      <Dot p={p} r={10} o={o} />
    </>
  );
};

const arcTo = (R: number, b: Pt, sweep: 0 | 1) => `A ${R} ${R} 0 0 ${sweep} ${b[0]} ${b[1]}`;
/** Closed piece: points joined by lines, then one arc from the last point back to the first. */
const piece = (pts: Pt[], R: number, sweep: 0 | 1) => `M ${pts.map((q) => q.join(' ')).join(' L ')} ${arcTo(R, pts[0], sweep)} Z`;

/** The two circles (radius 2 units) with fills and the lens; the half circle on AB (green) and on CD (violet). */
const Circles: React.FC<{ m: Map; id: string; d1?: number; d2?: number; f1?: number; f2?: number; lens?: number; w?: number }> = ({ m, id, d1 = 0, d2 = 0, f1 = 0, f2 = 0, lens = 0, w = 7 }) => {
  const k = m([1, 0])[0] - m([0, 0])[0];
  const R = 2 * k;
  const [M1, M2, A, B, Cc, D] = [M1U, M2U, A0, B0, C0, D0].map(m) as Pt[];
  return (
    <>
      <defs>
        <clipPath id={`${id}-c1`}><circle cx={M1[0]} cy={M1[1]} r={R} /></clipPath>
        <clipPath id={`${id}-rect`}><path d={`M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${Cc[0]} ${Cc[1]} L ${D[0]} ${D[1]} Z`} /></clipPath>
      </defs>
      <g clipPath={`url(#${id}-rect)`}>
        {f1 > 0 && <circle cx={M1[0]} cy={M1[1]} r={R} fill={GREEN} fillOpacity={0.16 * f1} />}
        {f2 > 0 && <circle cx={M2[0]} cy={M2[1]} r={R} fill={VIO} fillOpacity={0.16 * f2} />}
      </g>
      {lens > 0 && (
        <g clipPath={`url(#${id}-c1)`}>
          <circle cx={M2[0]} cy={M2[1]} r={R} fill={GOLD} fillOpacity={0.8 * lens} />
        </g>
      )}
      {d1 > 0 && <path d={`M ${A[0]} ${A[1]} ${arcTo(R, B, 1)}`} fill="none" stroke={GREEN} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d1} />}
      {d2 > 0 && <path d={`M ${D[0]} ${D[1]} ${arcTo(R, Cc, 0)}`} fill="none" stroke={VIO} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d2} />}
    </>
  );
};

/** Pieces of the lens on the main map (X, Y = ends of the chord). */
const geo = (m: Map) => {
  const [M1, M2, X, Y, Mid] = [M1U, M2U, XU, YU, MIDU].map(m) as Pt[];
  const R = 2 * (m([1, 0])[0] - m([0, 0])[0]);
  return {
    M1, M2, X, Y, Mid, R,
    sector1: `M ${M1[0]} ${M1[1]} L ${X[0]} ${X[1]} ${arcTo(R, Y, 1)} Z`, // 120° slice from M1 (opens up)
    sector2: `M ${M2[0]} ${M2[1]} L ${X[0]} ${X[1]} ${arcTo(R, Y, 0)} Z`, // 120° slice from M2 (opens down)
    upper: piece([X, Y], R, 0), // segment of circle 1 above the chord
    lower: piece([X, Y], R, 1), // segment of circle 2 below the chord
    lensD: `M ${X[0]} ${X[1]} ${arcTo(R, Y, 1)} ${arcTo(R, X, 1)} Z`,
  };
};
const G = geo(M);

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o: number }> = ({ a, b, color, o }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hd = (s: number) => [b[0] - 24 * Math.cos(ang + s), b[1] - 24 * Math.sin(ang + s)].join(' ');
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${hd(0.5)} L ${b[0]} ${b[1]} L ${hd(-0.5)}`} />
    </g>
  );
};

// ---------- HTML helpers ----------
type Part = [string, number];
/** A part that continues a row with an operator gets KaTeX's binary spacing. */
const cont = (t: string, i: number) => (i > 0 && /^([-+]|\\cdot|\\div)/.test(t) ? `{}${t}` : t);
/** Several maths parts on one baseline, each fading in at its own frame; the row leaves at `end`. */
const Eq: React.FC<{ y: number; parts: Part[]; x?: number; size?: number; color?: string; lastColor?: string; end?: number }> = ({ y, parts, x = 1020, size = 56, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'baseline', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            <Tex tex={cont(t, i)} size={size} color={col} />
          </span>
        );
      })}
    </div>
  );
};

const Fade: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end = INF, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 7, 7));
  if (o <= 0) return null;
  return <div style={{ ...s, opacity: o }}>{children}</div>;
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, end = INF, size = 56, children }) => (
  <Fade start={start} end={end}>
    <Pill x={0} y={0} color={color} style={{ position: 'absolute', left: x, top: y, fontSize: size, whiteSpace: 'nowrap' }}>{children}</Pill>
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 52, w, children }) => (
  <Fade start={start} end={end}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', fontSize: size, fontWeight: 900, color, lineHeight: 1.25 }}>{children}</div>
  </Fade>
);

const OkMark: React.FC<{ ok: boolean }> = ({ ok }) => (
  <svg width={54} height={54} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? C.green : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);

/** Dashed answer box; solid green once `done`. Its content parts fade in at their own frames. */
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; parts: Part[]; done: number; end?: number }> = ({ x, y, w, h, start, parts, done, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const on = f >= done;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px ${on ? 'solid' : 'dashed'} ${on ? C.green : C.muted}`, borderRadius: 20, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, background: on ? 'rgba(33,196,93,0.12)' : 'transparent', whiteSpace: 'nowrap' }}>
      <span style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
        {parts.map(([t, s], i) => (
          <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={cont(t, i)} size={56} color={C.green} /></span>
        ))}
      </span>
    </div>
  );
};

const CH_TEX = ['\\dfrac{\\pi}{3}-\\dfrac{\\sqrt3}{2}', '\\dfrac{\\pi}{6}-\\dfrac{\\sqrt3}{8}', '\\dfrac{\\pi}{4}-\\dfrac{\\sqrt3}{8}', '\\dfrac{\\pi}{3}-\\dfrac{\\sqrt3}{4}', '\\dfrac{\\pi}{3}-\\dfrac{\\sqrt3}{8}'];

type ChipSpec = { start: number; pulse?: [number, number]; ok?: number };
const Chips: React.FC<{ specs: ChipSpec[]; y?: number }> = ({ specs, y = 694 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, display: 'flex', gap: 16, width: 1800 }}>
      {specs.map((s, i) => {
        const pl = s.pulse ? pulse(f, s.pulse[0], s.pulse[1]) : 0;
        const ok = s.ok === undefined ? 0 : ease(f, s.ok, 8);
        return (
          <div key={i} style={{ ...fadeUp(f, s.start, 10), background: ok > 0 ? C.green : C.card, color: ok > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '4px 16px 10px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', outline: pl > 0 ? `${6 * pl}px solid ${GOLD}` : undefined, transform: `scale(${1 + 0.05 * pl})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 40, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={CH_TEX[i]} size={48} />
            {ok > 0 && <span style={{ marginLeft: 10, fontSize: 48 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const card: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: 48, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };
const T = (s: string) => <Tex tex={s} size={50} />;
const NW = (s: string) => <span style={{ whiteSpace: 'nowrap' }}>{T(s)}</span>;

/** The question card; `m` = the frames at which AB = 4, BC = 2, "at random", "both > 90°" are marked. */
const QCard: React.FC<{ w?: number; m?: [number, number, number, number] }> = ({ w = 1740, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...card, left: 60, top: 108, width: w, ...fadeUp(f, 0) }}>
      Rectangle {T('ABCD')} has <Mark on={m[0]}>{NW('AB = 4')}</Mark> and <Mark on={m[1]}>{NW('BC = 2')}</Mark>. A point {T('P')} is chosen <Mark on={m[2]}>at random</Mark> inside the rectangle. What is the probability that {NW('\\angle APB')} and {NW('\\angle CPD')} are <Mark on={m[3]}>both greater than {T('90^\\circ')}</Mark>?
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tDot = wf(scene, 0, 'dot');
  const tAng = wf(scene, 0, 'angles');
  const tSq = wf(scene, 0, 'square corner');
  const tLik = wf(scene, 0, 'likely');
  const tUn = wf(scene, 0, 'unlikely');
  const sq = ease(f, tSq, 10);
  return (
    <>
      <Stage>
        <Rect m={M} draw={ease(f, 0, 14)} />
        <Cluster m={M} P={P0} r1={30 + 70 * ease(f, tAng, 18)} r2={30 + 70 * ease(f, tAng, 18)} wo={ease(f, tAng, 10)} o={ease(f, tDot, 8)} />
        <g opacity={sq}>
          <path d="M 1040 330 L 1040 480 L 1190 480" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 1040 440 L 1080 440 L 1080 480" fill="none" stroke={C.ink} strokeWidth={5} />
          <Lbl p={[1150, 400]} text="90°" size={60} />
        </g>
      </Stage>
      <Tag x={1020} y={600} color={GREEN} start={tLik}>likely?</Tag>
      <Tag x={1020} y={720} color={RED} start={tUn}>unlikely?</Tag>
    </>
  );
};

const specsFor = (scene: Scene): ChipSpec[] => {
  const p = (t: number): [number, number] => [t, t + 40];
  return [
    { start: 4, pulse: p(wf(scene, 4, 'choice a')) },
    { start: 8, pulse: p(wf(scene, 4, 'choice b')) },
    { start: 12, pulse: p(wf(scene, 5, 'choice c')) },
    { start: 16, pulse: p(wf(scene, 5, 'choice d')) },
    { start: 20, pulse: p(wf(scene, 6, 'choice e')) },
  ];
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s4 = ease(f, wf(scene, 1, 'four'), 10);
  const s2 = ease(f, wf(scene, 1, 'two'), 10);
  const tPt = wf(scene, 2, 'point');
  const w1 = ease(f, wf(scene, 3, 'angle'), 18);
  const w2 = ease(f, wf(scene, 3, 'angle', 0, 0, 1), 18);
  return (
    <>
      <Stage>
        <Rect m={MQ} s4={s4} s2={s2} dy={38} />
        <Cluster m={MQ} P={P0} r1={20 + 36 * w1} r2={20 + 36 * w2} wo={Math.max(w1, w2)} o={ease(f, tPt, 8)} />
      </Stage>
      <QCard m={[wf(scene, 1, 'four'), wf(scene, 1, 'two'), wf(scene, 2, 'random'), wf(scene, 3, 'both')]} />
      <Chips specs={specsFor(scene)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o1 = ease(f, wf(scene, 0, 'wide'), 30);
  const o2 = ease(f, wf(scene, 1, 'wide'), 30);
  const a = pulse(f, wf(scene, 0, 'wide'), wf(scene, 0, 'open', 0, 20));
  const b = pulse(f, wf(scene, 1, 'wide'), wf(scene, 1, 'open', 0, 20));
  return (
    <>
      <Stage>
        <Rect m={MQ} s4={1} s2={1} dy={38} />
        <Cluster m={MQ} P={P0} r1={20 + 36 + 34 * o1 + 6 * a} r2={20 + 36 + 34 * o2 + 6 * b} />
      </Stage>
      <QCard />
      <Chips specs={[0, 1, 2, 3, 4].map((i) => ({ start: i }))} />
      <Eq x={720} y={470} size={60} color={GREEN} parts={[['\\text{obtuse} > 90^\\circ', wf(scene, 0, 'obtuse')]]} />
      <Eq x={720} y={570} size={54} parts={[['\\text{probability} = \\text{good area} \\div \\text{whole area}', wf(scene, 1, 'probability')]]} />
    </>
  );
};

const PauseCard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <div style={{ ...card, left: 60, top: 108, width: 1320, ...fadeUp(f, 0) }}>{children}</div>;
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Rect m={MQ} s4={1} s2={1} dy={38} />
      <Cluster m={MQ} P={P0} r1={70} r2={70} />
    </Stage>
    <PauseCard>
      Rectangle {T('ABCD')}: {NW('AB = 4')}, {NW('BC = 2')}. {T('P')} is a random point inside. Probability that {NW('\\angle APB')} and {NW('\\angle CPD')} are both greater than {T('90^\\circ')}?
    </PauseCard>
    <Chips specs={[0, 1, 2, 3, 4].map((i) => ({ start: i }))} />
    <Countdown scene={scene} seconds={5} x={1640} y={480} tick={TICK} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Rect m={MQ} s4={1} s2={1} dy={38} />
      <Cluster m={MQ} P={P0} r1={70} r2={70} />
    </Stage>
    <PauseCard>
      Same rectangle, same random point {T('P')}. Probability that <Mark on={0}>at least one</Mark> of {NW('\\angle APB')} and {NW('\\angle CPD')} is greater than {T('90^\\circ')}?
    </PauseCard>
    <Countdown scene={scene} seconds={5} x={1640} y={480} tick={TICK} />
  </>
);

// P schedule for sol1-circle (units)
const Pc0: Pt = [0.4, 1.2];
const Pc1: Pt = [0.8, 1.6];
const Pc2: Pt = [3.2, 1.6];
const Pin: Pt = [0.4, 0.5];
const Pout: Pt = [0.4, 1.8];

const SolCircle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(scene, i, phrase, skip, off, nth);
  const [A, B, M1, M2] = [A0, B0, M1U, M2U].map(M) as Pt[];
  const tShow = t(0, 'angle');
  const tNin = t(0, 'ninety');
  const tT = t(1, 'theorem');
  const tH = t(1, 'thales');
  const tIn = t(2, 'inside');
  const tOut = t(3, 'outside');
  const tFill = t(4, 'inside');
  let P = Pc0;
  let kind: 'right' | 'wide' | 'narrow' = 'right';
  if (f >= tT) P = Pc1;
  if (f >= tH) P = Pc2;
  if (f >= tIn) { P = Pin; kind = 'wide'; }
  if (f >= tOut) { P = Pout; kind = 'narrow'; }
  const p = M(P);
  const ghosts: Pt[] = [];
  if (f >= tT) ghosts.push(Pc0);
  if (f >= tH) ghosts.push(Pc1);
  const pOn = ease(f, tShow, 8) * (1 - ease(f, at(scene, 4), 10));
  const tagText = kind === 'right' ? '90°' : kind === 'wide' ? '> 90°' : '< 90°';
  const tagOn = kind === 'right' ? ease(f, tNin, 8) : kind === 'wide' ? ease(f, t(2, 'wider'), 8) : ease(f, t(3, 'below'), 8);
  const tagPos: Pt = kind === 'narrow' ? [p[0] + 60, 298] : kind === 'wide' ? [p[0] + 130, p[1] - 36] : [p[0], P[1] > 1.5 ? 298 : p[1] - 58]; // 298 = above side CD
  const wr = kind === 'narrow' ? 44 : kind === 'wide' ? 70 : 60;
  const circ1 = ease(f, t(1, 'circle'), 40);
  const f1 = ease(f, tFill, 14);
  const circ2 = ease(f, t(5, 'c d'), 36);
  const f2 = ease(f, t(5, 'both'), 14);
  const glow = ease(f, t(5, 'overlap'), 14);
  const lensOn = ease(f, t(8, 'lens'), 14);
  const cen = ease(f, t(6, 'centers'), 10);
  const rad = ease(f, t(6, 'two'), 10);
  const mm = ease(f, t(7, 'centers'), 12);
  const r45 = Math.SQRT2;
  const rA = M([2 - r45, r45]);
  const rB = M([2 + r45, 2 - r45]);
  const tall = ease(f, t(8, 'tall'), 14);
  return (
    <>
      <Stage>
        <Rect m={M} s4={ease(f, t(6, 'two'), 10)} s2={ease(f, t(8, 'tall'), 10)} dy={56} />
        <Circles m={M} id="sc" d1={circ1} d2={circ2} f1={f1} f2={f2} lens={Math.max(lensOn, 0.25 * glow * (1 - lensOn))} />
        <Seg a={A} b={B} color={GREEN} w={12} o={circ1} />
        <Seg a={M([0, 2])} b={M([4, 2])} color={VIO} w={12} o={circ2} />
        <g opacity={pOn}>
          {ghosts.map((g, i) => <Dot key={i} p={M(g)} color={GREEN} r={10} o={0.5 * (1 - ease(f, tIn, 8))} />)}
          <Wedge p={p} a={A} b={B} r={wr} color={GREEN} fillO={kind === 'right' ? 0.15 : 0.4} />
          <Seg a={p} b={A} color={GREEN} w={5} />
          <Seg a={p} b={B} color={GREEN} w={5} />
          {kind === 'right' && <RightMark at={p} toward={A} along={B} o={ease(f, t(0, 'exactly'), 8)} s={24} />}
          <Dot p={p} r={11} />
          <Lbl p={[p[0] + 34, p[1] + 38]} text="P" size={48} />
          <Lbl p={tagPos} text={tagText} color={kind === 'narrow' ? C.muted : GREEN} size={52} o={tagOn} />
        </g>
        <g opacity={rad}>
          <Seg a={M1} b={rA} color={C.ink} w={6} dash="12 9" />
          <Seg a={M2} b={rB} color={C.ink} w={6} dash="12 9" />
          <Lbl p={[(M1[0] + rA[0]) / 2 - 36, (M1[1] + rA[1]) / 2 + 22]} text="2" size={50} />
          <Lbl p={[(M2[0] + rB[0]) / 2 + 40, (M2[1] + rB[1]) / 2 - 8]} text="2" size={50} />
        </g>
        <Dot p={M1} r={10} o={cen} />
        <Dot p={M2} r={10} o={cen} />
        <Seg a={M1} b={M2} color={C.ink} w={7} p={mm} />
        <Lbl p={[M1[0] + 34, M1[1] - 120]} text="2" size={50} o={ease(f, t(7, 'two'), 8)} />
        <Ring p={M2} o={pulse(f, t(7, 'passes'), t(7, 'passes', 0, 24))} />
        <Ring p={M1} o={pulse(f, t(7, 'center'), t(7, 'center', 0, 24))} />
        <Seg a={[905, M2[1]]} b={[905, M1[1]]} color={GOLD} w={9} p={tall} />
      </Stage>
      <Eq y={150} color={GREEN} parts={[['\\angle APB = 90^\\circ', tNin]]} end={at(scene, 2)} />
      <Note x={1020} y={270} start={tT} end={at(scene, 2)} color={VIO} size={60}>Thales' theorem</Note>
      <Eq y={360} size={52} parts={[['\\text{angle in a semicircle} = 90^\\circ', tH]]} end={at(scene, 2)} />
      <Eq y={150} color={GREEN} parts={[['\\text{inside} \\Rightarrow \\angle APB > 90^\\circ', t(2, 'wider')]]} end={at(scene, 3)} />
      <Eq y={150} color={C.muted} parts={[['\\text{outside} \\Rightarrow \\angle APB < 90^\\circ', t(3, 'below')]]} end={at(scene, 4)} />
      <Eq y={150} size={60} color={GREEN} parts={[['\\angle APB \\text{ obtuse}', t(4, 'obtuse')]]} end={at(scene, 5)} />
      <Eq y={250} parts={[['\\iff P \\text{ inside the circle}', tFill]]} end={at(scene, 5)} />
      <Eq y={340} parts={[['\\text{on diameter } AB', t(4, 'diameter')]]} end={at(scene, 5)} />
      <Eq y={150} size={60} parts={[['P \\text{ inside BOTH circles}', t(5, 'both')]]} end={at(scene, 6)} />
      <Note x={1020} y={270} start={t(5, 'overlap')} end={at(scene, 6)} color={GOLD} size={56}>the overlap</Note>
      <Eq y={150} size={60} parts={[['r = \\dfrac{4}{2} = 2', t(6, 'half')]]} end={at(scene, 7)} />
      <Eq y={150} size={56} parts={[['\\text{centers apart} = 2 = r', t(7, 'exactly')]]} end={at(scene, 8)} />
      <Tag x={1020} y={330} color={GOLD} start={t(8, 'lens')}>lens</Tag>
    </>
  );
};

const SolLens: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(scene, i, phrase, skip, off, nth);
  const { M1, M2, X, Y, Mid } = G;
  const tChord = t(0, 'chord');
  const chord = ease(f, tChord, 18);
  const one = ease(f, t(1, 'one above'), 14);
  const rad = ease(f, t(2, 'join'), 14);
  const half = ease(f, t(3, 'so half'), 12);
  const tEq = t(4, 'equilateral');
  const tri = ease(f, tEq, 18);
  const clean = ease(f, tEq, 10); // the "1" and its right angle give way to the triangle
  const a60l = ease(f, t(5, 'sixty'), 12);
  const a60r = ease(f, t(5, 'matches'), 12);
  const a120 = ease(f, t(5, 'hundred'), 14);
  const tSplit = at(scene, 6);
  const gone = 1 - ease(f, tSplit, 10); // triangle, angles, side labels leave when the lens splits
  const split = ease(f, t(6, 'equal'), 12);
  const upG = ease(f, t(6, 'one from'), 14);
  const loV = ease(f, t(6, 'each circle'), 14);
  const slice = ease(f, t(7, 'pizza'), 16) * (1 - ease(f, t(10, 'one'), 12));
  const tri1 = ease(f, t(7, 'triangle'), 14) * (1 - ease(f, t(10, 'one'), 12));
  const a120b = ease(f, t(8, 'one hundred'), 14) * (1 - ease(f, at(scene, 9), 10));
  const base = ease(f, t(9, 'base'), 12);
  const hgt = ease(f, t(9, 'height'), 12);
  const flash = pulse(f, t(10, 'two make'), t(10, 'two make', 0, 30));
  const lensBase = 0.4 * (1 - upG);
  const ang = (r: number, a: number, b: number): string => {
    const p1: Pt = [M1[0] + r * Math.sin(a), M1[1] - r * Math.cos(a)];
    const p2: Pt = [M1[0] + r * Math.sin(b), M1[1] - r * Math.cos(b)];
    return `M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${b > a ? 1 : 0} ${p2[0]} ${p2[1]}`;
  };
  const d = Math.PI / 3;
  return (
    <>
      <Stage>
        <Rect m={M} s4={1} s2={1} dy={56} />
        <Circles m={M} id="sl" d1={1} d2={1} f1={0.5} f2={0.5} w={6} />
        <path d={G.lensD} fill={GOLD} fillOpacity={lensBase + 0.5 * flash} />
        <path d={G.upper} fill={GREEN} fillOpacity={0.5 * upG} />
        <path d={G.lower} fill={VIO} fillOpacity={0.5 * loV * (1 - slice)} />
        <path d={G.sector1} fill={GREEN} fillOpacity={0.3 * slice} stroke={GREEN} strokeWidth={6 * slice} />
        <Poly pts={[M1, X, Y]} color={GREEN} width={8} fill={C.card} fillOpacity={0.9} progress={tri1} />
        <Seg a={X} b={Y} color={C.ink} w={7} dash="14 10" p={chord} />
        <Dot p={X} r={10} o={chord} />
        <Dot p={Y} r={10} o={chord} />
        <Seg a={M1} b={Mid} color={RED} w={8} p={Math.max(one * (1 - clean), hgt)} />
        <Lbl p={[M1[0] + 38, (M1[1] + Mid[1]) / 2 + 40]} text="1" size={56} color={RED} o={Math.max(one * (1 - clean), hgt)} />
        <RightMark at={Mid} toward={M1} along={Y} o={one * (1 - clean)} s={28} />
        <Seg a={M1} b={Y} color={C.ink} w={7} p={rad} />
        <Lbl p={[(M1[0] + Y[0]) / 2 + 40, (M1[1] + Y[1]) / 2 + 34]} text="2" size={56} o={ease(f, t(2, 'two'), 8)} />
        <Seg a={Mid} b={Y} color={VIO} w={10} p={half} o={gone} />
        <Lbl p={[(Mid[0] + Y[0]) / 2, Mid[1] - 40]} text="√3" size={52} color={VIO} o={ease(f, t(3, 'root'), 8) * gone} />
        {/* equilateral triangle M1 M2 X */}
        <g opacity={gone}>
          <Poly pts={[M1, M2, X]} color={GREEN} width={8} fill={GREEN} fillOpacity={0.18} progress={tri} />
          <Seg a={M1} b={M2} color={C.ink} w={5} p={tri} />
          <Lbl p={[M1[0] - 36, (M1[1] + M2[1]) / 2 + 120]} text="2" size={52} o={ease(f, t(4, 'all two', 1), 8) * (1 - a60l)} />
          <Lbl p={[(M2[0] + X[0]) / 2 - 38, (M2[1] + X[1]) / 2 - 30]} text="2" size={52} o={ease(f, t(4, 'all two', 1, 8), 8)} />
          <Lbl p={[(M1[0] + X[0]) / 2 - 38, (M1[1] + X[1]) / 2 + 34]} text="2" size={52} o={ease(f, t(4, 'all two', 1, 16), 8)} />
          <path d={ang(90, 0, -d)} fill="none" stroke={C.ink} strokeWidth={6} opacity={a60l * (1 - a120)} />
          <Lbl p={[M1[0] - 70, M1[1] - 120]} text="60°" size={48} o={a60l * (1 - a120)} />
          <path d={ang(90, 0, d)} fill="none" stroke={C.ink} strokeWidth={6} opacity={a60r * (1 - a120)} />
          <Lbl p={[M1[0] + 70, M1[1] - 120]} text="60°" size={48} o={a60r * (1 - a120)} />
          <path d={ang(120, -d, d)} fill="none" stroke={RED} strokeWidth={7} opacity={a120} />
          <Lbl p={[M1[0], M1[1] - 160]} text="120°" size={52} color={RED} o={a120} />
        </g>
        {/* 120° again for the slice */}
        <path d={ang(120, -d, d)} fill="none" stroke={RED} strokeWidth={7} opacity={a120b} />
        <Lbl p={[M1[0], M1[1] - 160]} text="120°" size={52} color={RED} o={a120b} />
        <Lbl p={[(X[0] + Y[0]) / 2, X[1] - 34]} text="2√3" size={52} o={base} />
      </Stage>
      <Eq y={150} parts={[['2^2 - 1^2', t(3, 'two squared')], ['= 3', t(3, 'is three')]]} end={tSplit} />
      <Eq y={250} color={VIO} parts={[['\\text{half chord} = \\sqrt3', t(3, 'root three', 0, 0, 0)]]} end={tSplit} />
      <Tag x={1020} y={370} color={GREEN} start={tEq} end={tSplit}>equilateral!</Tag>
      <Eq y={480} size={56} parts={[['\\text{angle} =', t(5, 'that angle')], ['60^\\circ', t(5, 'sixty')], ['+ 60^\\circ', t(5, 'matches')], ['= 120^\\circ', t(5, 'one hundred')]]} end={tSplit} />
      <Tag x={1020} y={150} color={GREEN} start={t(6, 'circular')} end={at(scene, 8)}>segment</Tag>
      <Tag x={1020} y={270} color={VIO} start={t(6, 'circular')} end={at(scene, 8)}>segment</Tag>
      <Eq y={400} size={52} parts={[['\\text{segment} = \\text{slice} - \\text{triangle}', t(7, 'segment')]]} end={at(scene, 8)} />
      <Eq y={108} parts={[['\\pi \\cdot 2^2', t(8, 'whole circle')], ['= 4\\pi', t(8, 'four pi')]]} />
      <Eq y={195} parts={[['\\dfrac13 \\cdot 4\\pi', t(8, 'third')], ['= \\dfrac{4\\pi}{3}', t(8, 'four pi over three')]]} color={GREEN} />
      <Eq y={350} parts={[['\\dfrac12 \\cdot 2\\sqrt3', t(9, 'two root three')], ['\\cdot 1', t(9, 'height one', 1)], ['= \\sqrt3', t(9, 'is root')]]} />
      <Eq y={505} parts={[['\\dfrac{4\\pi}{3}', t(10, 'four pi over three')], ['- \\sqrt3', t(10, 'minus root three')]]} color={GREEN} />
      <Eq y={665} parts={[['\\times 2 =', t(10, 'two make')], ['\\dfrac{8\\pi}{3}', t(10, 'eight pi over three')], ['- 2\\sqrt3', wa(scene, 10, 'minus', 'eight pi over three')]]} lastColor={C.green} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const t = (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(scene, i, phrase, skip, off, nth);
  const tD = t(1, 'choice d');
  const specs: ChipSpec[] = [0, 1, 2, 3, 4].map((i) => ({ start: i, ok: i === 3 ? tD : undefined }));
  const done = t(1, 'over four', 1);
  return (
    <>
      <Stage>
        <Rect m={MQ} s4={1} s2={1} dy={38} />
        <Circles m={MQ} id="sa" d1={1} d2={1} lens={0.8} w={5} />
      </Stage>
      <Eq x={700} y={120} size={60} parts={[['4 \\times 2', t(0, 'four times')], ['= 8', t(0, 'eight')]]} />
      <Eq x={700} y={215} parts={[['\\dfrac{8\\pi}{3} \\div 8', t(0, 'divide')], ['= \\dfrac{\\pi}{3}', t(1, 'pi over three')]]} />
      <Eq x={700} y={372} parts={[['2\\sqrt3 \\div 8', t(0, 'divide', 0, 20)], ['= \\dfrac{\\sqrt3}{4}', t(1, 'root three over four')]]} />
      <Box x={1300} y={215} w={560} h={205} start={t(0, 'probability')} done={done} parts={[['\\dfrac{\\pi}{3}', t(1, 'pi over three')], ['- \\dfrac{\\sqrt3}{4}', t(1, 'minus root')]]} />
      <Eq x={1300} y={440} size={64} color={GREEN} parts={[['\\approx 61\\%', t(2, 'sixty')]]} />
      <Note x={1300} y={570} start={t(2, 'more')} color={GREEN} size={52}>more likely than not!</Note>
      <Chips specs={specs} />
      <Sequence from={lineEnd(scene, 1)} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(scene, i, phrase, skip, off, nth);
  const { M1, M2, X, Y, Mid } = G;
  const tFig = t(7, 'when');
  const s1 = ease(f, t(0, 'slices'), 16);
  const s2 = ease(f, t(0, 'each'), 16);
  const lensO = ease(f, t(1, 'fill'), 14);
  const rh = ease(f, t(2, 'rhombus'), 26);
  const dots = [t(2, 'centers'), t(2, 'centers', 0, 10), t(2, 'ends'), t(2, 'chord')].map((s) => ease(f, s, 8));
  const twice = ease(f, t(3, 'twice'), 10);
  const tris = ease(f, t(4, 'equilateral'), 14);
  const tris2 = ease(f, t(4, 'triangles'), 14);
  const two = ease(f, t(4, 'side two', 1), 10);
  const area = ease(f, t(4, 'root three', 0, 0), 10);
  const tot = ease(f, t(5, 'two root three'), 10);
  const figO = 1 - ease(f, tFig, 12);
  return (
    <>
      <Stage>
        <g opacity={figO}>
          <Rect m={M} s4={1} s2={1} dy={56} />
          <Circles m={M} id="s2" d1={1} d2={1} w={4} />
          <path d={G.sector1} fill={GREEN} fillOpacity={0.3 * s1} stroke={GREEN} strokeWidth={5 * s1} />
          <path d={G.sector2} fill={VIO} fillOpacity={0.3 * s2} stroke={VIO} strokeWidth={5 * s2} />
          <path d={G.lensD} fill="none" stroke={GOLD} strokeWidth={10 * lensO} opacity={lensO} />
          <Poly pts={[M1, X, M2, Y]} color={C.ink} width={8} fill={C.ink} fillOpacity={0.22} progress={rh} />
          <Seg a={X} b={Y} color={C.ink} w={6} dash="12 9" o={tris2} />
          <Dot p={M1} r={12} o={dots[0]} />
          <Dot p={M2} r={12} o={dots[1]} />
          <Dot p={X} r={12} o={dots[2]} />
          <Dot p={Y} r={12} o={dots[3]} />
          <path d={`M ${M1[0]} ${M1[1]} L ${M2[0]} ${M2[1]} L ${X[0]} ${X[1]} Z`} fill={GREEN} fillOpacity={0.3 * tris} />
          <path d={`M ${M1[0]} ${M1[1]} L ${M2[0]} ${M2[1]} L ${Y[0]} ${Y[1]} Z`} fill={VIO} fillOpacity={0.3 * tris2} />
          <Seg a={M1} b={M2} color={C.ink} w={6} o={tris} />
          <Lbl p={[M1[0] - 40, M1[1] - 70]} text="2" size={52} o={two * (1 - tot)} />
          <Lbl p={[(M1[0] + X[0]) / 2 + 20, Mid[1] + 70]} text="√3" size={52} color={GREEN} o={area * (1 - tot)} />
          <Lbl p={[(M1[0] + Y[0]) / 2 - 20, Mid[1] + 70]} text="√3" size={52} color={VIO} o={area * (1 - tot)} />
          <Lbl p={[Mid[0], Mid[1] + 70]} text="2√3" size={52} o={tot} />
          <Lbl p={Mid} text="counted twice" size={56} color={RED} o={twice * (1 - ease(f, at(scene, 4), 8))} />
        </g>
      </Stage>
      <Eq y={125} size={52} parts={[['\\text{lens} =', t(3, 'the lens')], ['\\text{slice} + \\text{slice}', t(3, 'slice plus slice')], ['- \\text{rhombus}', t(3, 'minus')]]} end={tFig} />
      <Eq y={220} size={56} parts={[['\\text{each: } \\dfrac12 \\cdot 2 \\cdot \\sqrt3', t(4, 'each')], ['= \\sqrt3', t(4, 'root three')]]} end={tFig} />
      <Eq y={378} size={56} parts={[['\\text{lens} = \\dfrac{8\\pi}{3}', t(5, 'eight pi over three')], ['- 2\\sqrt3', t(5, 'minus two')]]} end={tFig} />
      <Eq y={536} size={56} parts={[['\\div 8 =', t(5, 'divide')], ['\\dfrac{\\pi}{3} - \\dfrac{\\sqrt3}{4}', t(5, 'same')]]} lastColor={C.green} end={tFig} />
      <Fade start={t(5, 'answer')} end={tFig}>
        <div style={{ position: 'absolute', left: 1020, top: 712, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
          <OkMark ok />
          <Pill x={0} y={0} color={C.green} style={{ position: 'relative', fontSize: 52 }}>same answer</Pill>
        </div>
      </Fade>
      <Fade start={t(7, 'when')}>
        <div style={{ position: 'absolute', left: 560, top: 240, width: 800, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 58, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', border: `6px solid ${GREEN}` }}>
          Two shapes overlap?{' '}
          <span style={{ color: GREEN, opacity: ease(f, t(7, 'add'), 10) }}>Add</span>{' '}
          <span style={{ opacity: ease(f, t(7, 'then'), 10) }}>them, then</span>{' '}
          <span style={{ color: RED, opacity: ease(f, t(7, 'take'), 10) }}>take away</span>{' '}
          <span style={{ opacity: ease(f, t(7, 'what'), 10) }}>what they share.</span>
        </div>
      </Fade>
    </>
  );
};

const TrapCard: React.FC<{ letter: string; rows: string[]; start: number; end?: number }> = ({ letter, rows, start, end }) => (
  <Fade start={start} end={end}>
    <div style={{ position: 'absolute', left: 1000, top: 150, width: 860, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 30, padding: '22px 34px', boxShadow: '0 8px 30px rgba(239,67,67,0.15)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 10 }}>
        <Pill x={0} y={0} color={RED} style={{ position: 'relative', fontSize: 48 }}>Choice {letter}</Pill>
        <OkMark ok={false} />
      </div>
      {rows.map((r, i) => <div key={i} style={{ whiteSpace: 'nowrap', marginTop: 10 }}><Tex tex={r} size={56} /></div>)}
    </div>
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(scene, i, phrase, skip, off, nth);
  const { M1, M2, X, Y } = G;
  const inL = (a: number, b: number) => ease(f, at(scene, a), 10) * (1 - ease(f, at(scene, b), 10));
  const eOn = inL(0, 1);
  const bOn = inL(1, 2);
  const aOn = inL(2, 3);
  const cOn = inL(3, 4);
  const lastOn = ease(f, at(scene, 4), 10);
  const eTri = ease(f, t(0, 'one triangle'), 12);
  return (
    <>
      <Stage>
        <Rect m={M} s4={1} s2={1} dy={56} />
        <Circles m={M} id="tr" d1={1} d2={1} w={4} />
        {/* E: both slices, only the triangle M1XY removed */}
        <path d={G.sector1} fill={RED} fillOpacity={0.28 * eOn} />
        <path d={G.sector2} fill={RED} fillOpacity={0.28 * eOn} />
        <Poly pts={[M1, X, Y]} color={RED} width={7} fill={C.card} fillOpacity={0.95} progress={eTri} opacity={eOn} />
        <Poly pts={[M2, X, Y]} color={RED} width={7} dashed progress={eTri} opacity={eOn} />
        <Lbl p={[M1[0], M1[1] - 110]} text="removed" size={48} color={RED} o={eOn * eTri} />
        <Lbl p={[M2[0], M2[1] + 120]} text="still counted" size={48} color={RED} o={eOn * eTri} />
        {/* B: only the upper segment */}
        <path d={G.upper} fill={RED} fillOpacity={0.5 * bOn} />
        <path d={G.lower} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="12 9" opacity={bOn} />
        <Lbl p={[M1[0], M1[1] - 70]} text="missing" size={48} color={RED} o={bOn} />
        {/* A: triangle without the half */}
        <Poly pts={[M1, X, Y]} color={RED} width={8} fill={RED} fillOpacity={0.3} progress={aOn} opacity={aOn} />
        <Lbl p={[M1[0], M1[1] - 80]} text="no ½!" size={56} color={RED} o={aOn} />
        {/* C: a half circle minus one triangle */}
        <circle cx={M1[0]} cy={M1[1]} r={G.R} fill={RED} fillOpacity={0.22 * cOn} clipPath="url(#tr-rect)" />
        <Poly pts={[M1, X, Y]} color={RED} width={7} fill={C.card} fillOpacity={0.95} progress={cOn} opacity={cOn} />
        <Lbl p={[500, 420]} text="half circle" size={48} color={RED} o={cOn} />
        {/* last line: two segments */}
        <path d={G.upper} fill={GREEN} fillOpacity={0.5 * lastOn} />
        <path d={G.lower} fill={VIO} fillOpacity={0.5 * lastOn} />
      </Stage>
      <TrapCard letter="E" start={t(0, 'choice e')} end={at(scene, 1)} rows={['\\bigl(\\dfrac{8\\pi}{3} - \\sqrt3\\bigr) \\div 8', '= \\dfrac{\\pi}{3} - \\dfrac{\\sqrt3}{8}']} />
      <Note x={1020} y={640} start={t(0, 'only one')} end={at(scene, 1)} size={52} w={860}>only <span style={{ color: RED }}>one</span> triangle taken away</Note>
      <TrapCard letter="B" start={t(1, 'choice b')} end={at(scene, 2)} rows={['\\bigl(\\dfrac{4\\pi}{3} - \\sqrt3\\bigr) \\div 8', '= \\dfrac{\\pi}{6} - \\dfrac{\\sqrt3}{8}']} />
      <Note x={1020} y={640} start={t(1, 'counts')} end={at(scene, 2)} size={52} w={860}>one segment is only half the lens</Note>
      <TrapCard letter="A" start={t(2, 'choice a')} end={at(scene, 3)} rows={['\\text{triangle} = \\textcolor{#ef4343}{\\cancel{2\\sqrt3 \\cdot 1}}', '\\bigl(\\dfrac{8\\pi}{3} - 4\\sqrt3\\bigr) \\div 8']} />
      <Note x={1020} y={640} start={t(2, 'without')} end={at(scene, 3)} size={52} w={860}>the <span style={{ color: RED }}>½</span> is missing</Note>
      <TrapCard letter="C" start={t(3, 'choice c')} end={at(scene, 4)} rows={['\\bigl(2\\pi - \\sqrt3\\bigr) \\div 8', '= \\dfrac{\\pi}{4} - \\dfrac{\\sqrt3}{8}']} />
      <Note x={1020} y={640} start={t(3, 'half circle')} end={at(scene, 4)} size={52} w={860}>a half circle, not a slice</Note>
      <Eq y={150} size={60} parts={[['\\text{slice} \\neq \\textcolor{#ef4343}{\\cancel{180^\\circ}}', t(4, 'slice')]]} />
      <Eq y={260} size={56} color={GREEN} parts={[['120^\\circ = \\dfrac13 \\text{ of the circle}', t(4, 'third')]]} />
      <Tag x={1020} y={430} color={GREEN} start={t(4, 'two segments')}>2 segments</Tag>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Rect m={M} draw={ease(f, 0, 14)} s4={ease(f, wf(scene, 0, 'rectangle'), 10)} s2={ease(f, wf(scene, 0, 'rectangle'), 10)} dy={56} />
        <Cluster m={M} P={P0} r1={80} r2={80} wo={ease(f, wf(scene, 0, 'random'), 12)} o={ease(f, wf(scene, 0, 'point'), 8)} />
      </Stage>
      <div style={{ ...card, left: 1000, top: 170, width: 860, ...fadeUp(f, 4) }}>
        Same rectangle, same random point {T('P')}. What is the probability that <Mark on={wf(scene, 1, 'at least')}>at least one</Mark> of {NW('\\angle APB')} or {NW('\\angle CPD')} is greater than {T('90^\\circ')}?
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(scene, i, phrase, skip, off, nth);
  const tDiv = t(4, 'divide');
  const f1 = ease(f, t(0, 'either'), 16);
  const f2 = ease(f, t(0, 'both'), 16);
  const lbl = ease(f, t(0, 'two pi'), 10);
  const tw = t(1, 'twice');
  const flash = pulse(f, tw, tw + 40);
  const lensO = Math.max(flash * 0.9, ease(f, t(1, 'take'), 12) * 0.5) * (1 - ease(f, tDiv, 10));
  return (
    <>
      <Stage>
        <Rect m={M} s4={1} s2={1} dy={56} />
        <Circles m={M} id="va" d1={ease(f, 4, 24)} d2={ease(f, t(0, 'or both'), 24)} f1={f1} f2={f2} lens={lensO} />
        <Lbl p={[255, 685]} text="2π" size={64} color={GREEN} o={lbl} />
        <Lbl p={[745, 375]} text="2π" size={64} color={VIO} o={lbl} />
        <Lbl p={[500, 530]} text="counted twice" size={52} color={RED} o={flash} />
      </Stage>
      <Eq y={130} size={52} parts={[['\\text{half circle} = \\dfrac12 \\cdot 4\\pi', t(0, 'half')], ['= 2\\pi', t(0, 'two pi')]]} end={at(scene, 1)} />
      <Eq y={130} parts={[['2\\pi + 2\\pi', t(1, 'add')], ['= 4\\pi', t(1, 'four pi')]]} end={tDiv} />
      <Eq y={230} parts={[['4\\pi - \\bigl(\\dfrac{8\\pi}{3} - 2\\sqrt3\\bigr)', t(1, 'take')]]} end={tDiv} />
      <Eq y={390} parts={[['4\\pi - \\dfrac{8\\pi}{3}', t(2, 'four pi minus')], ['= \\dfrac{4\\pi}{3}', t(2, 'is four pi over three')]]} end={tDiv} />
      <Eq y={550} parts={[['-(-2\\sqrt3)', t(3, 'taking')], ['= +2\\sqrt3', t(3, 'adding')]]} end={tDiv} />
      <Eq y={190} parts={[['\\bigl(\\dfrac{4\\pi}{3} + 2\\sqrt3\\bigr) \\div 8 =', tDiv]]} />
      <Box x={1020} y={360} w={640} h={210} start={t(4, 'probability')} done={t(4, 'over four', 1)} parts={[['\\dfrac{\\pi}{6}', t(4, 'pi over six')], ['+ \\dfrac{\\sqrt3}{4}', t(4, 'plus')]]} />
      <Sequence from={lineEnd(scene, 4)} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(scene, i, phrase, skip, off, nth);
  const c1 = ease(f, t(0, 'circle'), 30);
  const f1 = ease(f, t(0, 'inside'), 14);
  const c2 = ease(f, t(1, 'circles'), 30);
  const f2 = ease(f, t(1, 'circles', 0, 16), 14);
  const lens = ease(f, t(1, 'overlap'), 14);
  return (
    <>
      <Stage>
        <Rect m={M} s4={1} s2={1} dy={56} />
        <Circles m={M} id="rc" d1={c1} f1={f1} d2={c2} f2={f2} lens={lens} />
      </Stage>
      <Eq y={170} size={62} color={GREEN} parts={[['\\angle APB \\text{ obtuse}', t(0, 'obtuse')]]} end={at(scene, 1)} />
      <Eq y={260} size={58} parts={[['\\iff P \\text{ inside the circle}', t(0, 'inside')]]} end={at(scene, 1)} />
      <Eq y={350} size={58} parts={[['\\text{on diameter } AB', t(0, 'diameter')]]} end={at(scene, 1)} />
      <Eq y={170} size={62} color={GOLD} parts={[['\\text{overlap}', t(1, 'overlap')], ['\\div \\text{whole area}', t(1, 'divide')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-circle': SolCircle,
  'sol1-lens': SolLens,
  'sol1-answer': SolAnswer,
  sol2: SolTwo,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook + the 4 by 2 rectangle with P and its two wedges. No circles, no lens, no answer.
export const Thumb: React.FC = () => {
  const m = mk(60, 470, 140);
  const [A, B, Cc, D] = [A0, B0, C0, D0].map(m) as Pt[];
  const p = m(P0);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Likely or', <span key="r" style={{ color: RED }}>Not?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Poly pts={[A, B, Cc, D]} color={C.ink} width={8} fill={C.card} fillOpacity={1} />
        <Wedge p={p} a={A} b={B} r={96} color={GREEN} fillO={0.6} />
        <Wedge p={p} a={Cc} b={D} r={96} color={VIO} fillO={0.6} />
        <Seg a={p} b={A} color={GREEN} w={7} />
        <Seg a={p} b={B} color={GREEN} w={7} />
        <Seg a={p} b={Cc} color={VIO} w={7} />
        <Seg a={p} b={D} color={VIO} w={7} />
        <Dot p={p} r={13} />
        <Lbl p={[A[0] - 6, A[1] + 36]} text="A" size={44} />
        <Lbl p={[B[0] + 6, B[1] + 36]} text="B" size={44} />
        <Lbl p={[Cc[0] + 8, Cc[1] - 34]} text="C" size={44} />
        <Lbl p={[D[0] - 8, D[1] - 34]} text="D" size={44} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
