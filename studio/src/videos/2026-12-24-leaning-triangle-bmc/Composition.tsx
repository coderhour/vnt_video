import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-leaning-triangle-bmc';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- the trapezoid (fig coordinates, y down; 39 px per unit) ----------
type Pt = [number, number];
const A: Pt = [320, 260], B: Pt = [788, 260], Cc: Pt = [980, 650], D: Pt = [200, 650], M: Pt = [260, 455];
const cen = (...p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const BMCc = cen(B, M, Cc);
const AMBER = '#f59e0b';
const DAMB = '#d97706';
const BLUE = C.blue;
const F_BMC = 'rgba(12, 194, 129, 0.24)';
const F_ABM = 'rgba(245, 158, 11, 0.26)';
const F_DCM = 'rgba(123, 97, 255, 0.20)';
const F_BLUE = 'rgba(60, 131, 246, 0.14)';

type Piece = { fill: number; to?: [number, number]; slide?: number; lab?: [string, number, string?]; spin?: [number, number] };
type PolyS = { pts: Pt[]; at: number; end?: number; stroke?: string; fill?: string; w?: number; dash?: boolean; op?: number };
type SegS = { a: Pt; b: Pt; at: number; end?: number; col?: string; w?: number; dash?: boolean; op?: number };
type TextS = { p: Pt; s: string; at: number; end?: number; col?: string; size?: number; dx?: number; dy?: number };
type FigP = {
  k?: number; ox?: number; oy?: number; lt?: number; mt?: number; tk?: number; t12?: number; t20?: number; t10?: number;
  glow?: Partial<Record<'12' | '20' | '10', number>>; bmc?: number; bmcLine?: number; pulse?: [number, number]; whole?: number; ghost?: number;
  abm?: Piece; dcm?: Piece; polys?: PolyS[]; segs?: SegS[]; texts?: TextS[]; op?: number;
};
const rot = (p: Pt, c: Pt, a: number): Pt => [c[0] + (p[0] - c[0]) * Math.cos(a) - (p[1] - c[1]) * Math.sin(a), c[1] + (p[0] - c[0]) * Math.sin(a) + (p[1] - c[1]) * Math.cos(a)];

const Fig: React.FC<FigP> = ({ k = 1, ox = 0, oy = 0, lt = 0, mt = INF, tk = INF, t12 = INF, t20 = INF, t10 = INF, glow = {}, bmc = INF, bmcLine = INF, pulse, whole = INF, ghost = INF, abm, dcm, polys = [], segs = [], texts = [], op = 1 }) => {
  const f = useCurrentFrame();
  const P = (q: Pt): Pt => [ox + k * q[0], oy + k * q[1]];
  const J = (pts: Pt[]) => pts.map((q) => P(q).join(',')).join(' ');
  const vis = (a: number, e = INF) => ease(f, a, 8) * (1 - ease(f, e - 7, 7));
  const txt = (q: Pt, s: string, col: string, size: number, o: number, key?: string | number, sc = 1) => (
    <text key={key} x={q[0]} y={q[1]} fill={col} opacity={o} fontSize={size} fontWeight={900} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round" style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: `scale(${sc})` }}>{s}</text>
  );
  const gl = (key: '12' | '20' | '10') => {
    const g = glow[key];
    return g === undefined || f < g ? 0 : Math.sin(Math.PI * Math.min(1, (f - g) / 34));
  };
  const num = (key: '12' | '20' | '10', q: Pt, s: string, start: number) => {
    if (f < start) return null;
    const g = gl(key);
    return txt(q, s, g > 0.05 ? VIO : INK, 54, ease(f, start, 8), key, 1 + 0.3 * g);
  };
  const piece = (pts: Pt[], col: string, fillc: string, p: Piece | undefined, key: string) => {
    if (!p || f < p.fill) return null;
    const sl = p.slide !== undefined ? ease(f, p.slide, 32) : 0;
    const [dx, dy] = p.to ?? [0, 0];
    const ang = p.spin ? ease(f, p.spin[0], p.spin[1] - p.spin[0]) * 180 : 0;
    const pm = P(M);
    const c = P(cen(...pts));
    return (
      <g key={key} transform={`translate(${dx * sl} ${dy * sl}) rotate(${ang} ${pm[0]} ${pm[1]})`} opacity={ease(f, p.fill, 8)}>
        <polygon points={J(pts)} fill={fillc} stroke={col} strokeWidth={4} strokeLinejoin="round" />
        {p.lab && f >= p.lab[1] && txt(c, p.lab[0], p.lab[2] ?? INK, 60, ease(f, p.lab[1], 6), 'l')}
      </g>
    );
  };
  const spinA = abm?.spin ? (ease(f, abm.spin[0], abm.spin[1] - abm.spin[0]) * Math.PI) : 0;
  const letter = (q: Pt, s: string, dx: number, dy: number, start: number, spinning = false) => {
    if (f < start) return null;
    const v = spinning ? rot(q, M, spinA) : q;
    const [x, y] = P(v);
    return txt([x + dx, y + dy], s, INK, 54, ease(f, start, 8), s);
  };
  const pulseO = pulse && f >= pulse[0] && f < pulse[1] ? 0.10 + 0.16 * (0.5 + 0.5 * Math.sin(f / 5)) : 0;
  const spin = !!abm?.spin;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op }} width={1920} height={1080}>
      {f >= whole && <polygon points={J([A, B, Cc, D])} fill={F_BLUE} opacity={ease(f, whole, 10)} />}
      {f >= bmc && <polygon points={J([B, M, Cc])} fill={F_BMC} opacity={ease(f, bmc, 8) * (pulse && f >= pulse[0] && f < pulse[1] ? 0.55 + 0.45 * Math.sin(f / 5) ** 2 : 1)} />}
      {pulseO > 0 && <polygon points={J([B, M, Cc])} fill="none" stroke={GRN} strokeWidth={10} strokeLinejoin="round" opacity={0.4 + 0.6 * Math.sin(f / 5) ** 2} />}
      {piece([A, B, M], AMBER, F_ABM, abm, 'abm')}
      {piece([D, Cc, M], VIO, F_DCM, dcm, 'dcm')}
      {polys.map((s, i) => f >= s.at && (
        <polygon key={i} points={J(s.pts)} fill={s.fill ?? 'none'} stroke={s.stroke ?? INK} strokeWidth={s.w ?? 8} strokeLinejoin="round" strokeDasharray={s.dash ? '16 12' : undefined} opacity={vis(s.at, s.end) * (s.op ?? 1)} />
      ))}
      <polygon points={J([A, B, Cc, D])} fill="none" stroke={f >= ghost ? MET : INK} strokeWidth={f >= ghost ? 4 : 6} strokeLinejoin="round" opacity={f >= ghost ? 0.7 : 1} />
      {f >= bmcLine && <polygon points={J([B, M, Cc])} fill="none" stroke={GRN} strokeWidth={10} strokeLinejoin="round" opacity={ease(f, bmcLine, 8)} />}
      {f >= t10 && (
        <g opacity={ease(f, t10, 8)}>
          <line x1={P(A)[0]} y1={P(A)[1]} x2={P([A[0], 650])[0]} y2={P([A[0], 650])[1]} stroke={INK} strokeWidth={5} strokeDasharray="14 11" />
          <polyline points={`${P([A[0], 650]).join(',')} ${P([A[0] + 24 / k, 650]).join(',')} ${P([A[0] + 24 / k, 650 - 24 / k]).join(',')} ${P([A[0], 650 - 24 / k]).join(',')}`} fill="none" stroke={INK} strokeWidth={4} />
        </g>
      )}
      {segs.map((s, i) => f >= s.at && (
        <line key={i} x1={P(s.a)[0]} y1={P(s.a)[1]} x2={P(s.b)[0]} y2={P(s.b)[1]} stroke={s.col ?? INK} strokeWidth={s.w ?? 10} strokeLinecap="round" strokeDasharray={s.dash ? '14 11' : undefined} opacity={vis(s.at, s.end) * (s.op ?? 1)} />
      ))}
      {f >= tk && [[A, M], [M, D]].map(([a, b], i) => {
        const m = P([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
        return <line key={i} x1={m[0] - 13} y1={m[1] - 4} x2={m[0] + 13} y2={m[1] + 4} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={ease(f, tk, 6)} />;
      })}
      {f >= mt && <circle cx={P(M)[0]} cy={P(M)[1]} r={9 * Math.min(1.2, pop(f, mt))} fill={INK} />}
      {letter(A, 'A', -30, -32, lt, spin)}
      {letter(B, 'B', spin ? -16 : 30, spin ? -38 : -32, lt)}
      {letter(Cc, 'C', 32, 34, lt)}
      {letter(D, 'D', -30, 36, lt)}
      {f >= mt && txt([P(M)[0] - (spin ? 34 : 40), P(M)[1] - (spin ? 38 : 0)], 'M', INK, 54, ease(f, mt, 8), 'M')}
      {num('12', [P([554, 260])[0], P([554, 260])[1] - 52], '12', t12)}
      {num('20', [P([590, 650])[0], P([590, 650])[1] + 58], '20', t20)}
      {num('10', [P(A)[0] + 42, P([A[0], 650])[1] - 65], '10', t10)}
      {texts.map((s, i) => f >= s.at && (f < (s.end ?? INF)) && txt([P(s.p)[0] + (s.dx ?? 0), P(s.p)[1] + (s.dy ?? 0)], s.s, s.col ?? INK, s.size ?? 60, vis(s.at, s.end), i, Math.min(1.12, pop(f, s.at))))}
    </svg>
  );
};

// ---------- question card and the five value chips ----------
const QTXT = 'In trapezoid ABCD, AB = 12 is parallel to DC = 20, and the height is 10. Point M is the midpoint of AD. What is the area of the shaded triangle BMC?';
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      In trapezoid ABCD, {mk(m1, 'AB = 12')} is parallel to {mk(m2, 'DC = 20')}, and {mk(m3, 'the height is 10')}. {mk(m4, 'Point M is the midpoint of AD')}. What is the area of {mk(m5, 'the shaded triangle BMC')}?
    </div>
  );
};
void QTXT;
const VAL = ['40', '60', '80', '100', '160'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; start?: number }> = ({ x, y, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>{v}</div>
        );
      })}
    </div>
  );
};
// layout Q: the figure on the left, the card and the chips on the right
const QX = 1060, QW = 820;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const q = wf(scene, 0, 'much');
  return (
    <Fig k={1.15} ox={281} oy={-73} lt={INF} bmc={wf(scene, 0, 'leans')} pulse={[wf(scene, 0, 'leans'), INF]}
      texts={[{ p: BMCc, s: '?', at: q, size: 110, col: VIO }]} />
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const t12 = wf(scene, 1, 'twelve'), t20 = wf(scene, 1, 'twenty'), t10 = wf(scene, 2, 'ten');
  const tM = wf(scene, 2, 'point m', 1), tMid = wf(scene, 2, 'midpoint'), tSh = wf(scene, 3, 'shaded');
  const pulses = [wf(scene, 4, 'forty'), wf(scene, 4, 'sixty'), wf(scene, 4, 'eighty'), wf(scene, 4, 'one hundred', 0, 0, 0), wf(scene, 4, 'one hundred', 0, 0, 1)];
  return (
    <>
      <Fig bmc={0} lt={0} t12={t12} t20={t20} t10={t10} glow={{ '12': t12, '20': t20, '10': t10 }} mt={tM} tk={tMid} bmcLine={tSh} />
      <QCard x={QX} y={120} w={QW} m1={t12} m2={t20} m3={t10} m4={tMid} m5={tSh} />
      <ChoiceRow x={QX} y={610} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const par = wf(scene, 0, 'parallel'), hh = wf(scene, 0, 'height'), tilt = wf(scene, 1, 'tilted');
  return (
    <>
      <Fig bmc={0} bmcLine={0} t12={0} t20={0} t10={0} mt={0} tk={0} glow={{ '12': par, '20': par + 6, '10': hh }}
        segs={[{ a: B, b: M, at: tilt, col: VIO, w: 16 }, { a: M, b: Cc, at: tilt, col: VIO, w: 16 }]} />
      <QCard x={QX} y={120} w={QW} />
      <ChoiceRow x={QX} y={610} />
    </>
  );
};

// layout P (pause): small figure left, card in the middle, countdown right
const PK = 0.7, POX = -48, POY = 110;
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig k={PK} ox={POX} oy={POY} bmc={0} bmcLine={0} t12={0} t20={0} t10={0} mt={0} tk={0} />
    <QCard x={700} y={110} w={650} />
    <ChoiceRow x={700} y={650} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- right-column helpers ----------
const RX = 1100;
/** 5-brackets left of the figure: M is halfway down. */
const fiveSegs = (t1: number, t2: number, tl: number): { segs: SegS[]; texts: TextS[] } => ({
  segs: [
    { a: [130, 455], b: [884, 455], at: tl, col: MET, w: 5, dash: true },
    { a: [130, 260], b: [130, 455], at: t1, col: INK, w: 6 }, { a: [130, 260], b: [320, 260], at: t1, col: MET, w: 4, dash: true },
    { a: [130, 455], b: [130, 650], at: t2, col: INK, w: 6 }, { a: [130, 650], b: [200, 650], at: t2, col: MET, w: 4, dash: true },
  ],
  texts: [{ p: [88, 357], s: '5', at: t1, size: 56 }, { p: [88, 552], s: '5', at: t2, size: 56 }],
});

// ---------- solution 1 ----------
const Whole: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  return (
    <>
      <Fig bmc={0} t12={0} t20={0} t10={0} mt={0} tk={0} whole={L3 + 30} />
      <Chip x={RX} y={150} start={wf(scene, 0, 'cut')} color={GRN} size={56}>whole − white</Chip>
      <EqSplit x={RX} y={290} size={68} parts={[[T`12 \:+`, wf(scene, 1, 'twelve')], [T`20 =`, wf(scene, 1, 'twenty')], [T`32`, wf(scene, 1, 'thirty two')]]} />
      <EqSplit x={RX} y={410} size={68} parts={[[T`32 \div 2 =`, wf(scene, 1, 'half')], [T`16`, wf(scene, 1, 'sixteen')]]} />
      <EqSplit x={RX} y={530} size={68} parts={[[T`16 \:\times`, wf(scene, 2, 'sixteen')], [T`10 =`, wf(scene, 2, 'ten')], [T`160`, wf(scene, 2, 'one hundred')]]} lastColor={VIO} />
    </>
  );
};

const Corners: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const fv = sq(scene, 1, 'five five', 'so');
  const five = fiveSegs(fv[0], fv[1], wf(scene, 1, 'halfway'));
  const tAway = wf(scene, 4, 'away');
  return (
    <>
      <Fig bmc={0} t12={0} t20={0} t10={0} mt={0} tk={0}
        abm={{ fill: wf(scene, 0, 'a b m'), slide: tAway, to: [800, 0], lab: ['30', wf(scene, 2, 'thirty'), DAMB] }}
        dcm={{ fill: wf(scene, 0, 'd c m'), lab: ['50', wf(scene, 3, 'fifty'), VIO] }}
        segs={five.segs} texts={five.texts} />
      <EqSplit x={RX} y={150} size={66} end={L[4]} parts={[[T`12`, wf(scene, 2, 'twelve')], [T`\times\: 5 =`, wf(scene, 2, 'five')], [T`60`, wf(scene, 2, 'sixty')]]} />
      <EqSplit x={RX} y={250} size={66} end={L[4]} parts={[[T`\dfrac{60}{2} =`, wf(scene, 2, 'sixty')], [T`30`, wf(scene, 2, 'thirty')]]} lastColor={DAMB} />
      <EqSplit x={RX} y={470} size={66} end={L[4]} parts={[[T`20`, wf(scene, 3, 'twenty')], [T`\times\: 5 =`, wf(scene, 3, 'five')], [T`100`, wf(scene, 3, 'one hundred')]]} />
      <EqSplit x={RX} y={570} size={66} end={L[4]} parts={[[T`\dfrac{100}{2} =`, wf(scene, 3, 'one hundred')], [T`50`, wf(scene, 3, 'fifty')]]} lastColor={VIO} />
      <EqSplit x={RX} y={600} size={68} parts={[[T`160 \:-`, wf(scene, 4, 'one hundred')], [T`30 =`, wf(scene, 4, 'thirty')], [T`130`, wf(scene, 4, 'one hundred', 0, 0, 1)]]} />
    </>
  );
};

const Answer: SceneComponent = ({ scene }) => {
  const tE = wf(scene, 1, 'eighty');
  const end = lineEnd(scene, 1);
  return (
    <>
      <Fig bmc={0} mt={0} tk={0}
        dcm={{ fill: -99, slide: wf(scene, 0, 'away'), to: [800, 0], lab: ['50', -99, VIO] }}
        texts={[{ p: BMCc, s: '80', at: tE, col: OK, size: 72 }]} />
      <EqSplit x={RX} y={180} size={70} lastColor={OK} parts={[[T`130`, 0], [T`-\: 50 =`, wf(scene, 0, 'fifty')], [T`80`, tE]]} />
      <Badge x={1730} y={330} value="80" start={tE} size={170} />
      <Confetti x={1730} y={330} start={tE} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: spin a corner ----------
// 0.75: B's half turn about M (radius 563 units) must stay above the caption: bottom at y = 833
const K2 = 0.75, OX2 = 693, OY2 = 70;
const E: Pt = [-268, 650];
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const spinS = wf(scene, 1, 'half'), spinE = wf(scene, 1, 'since');
  const tEMB = wf(scene, 3, 'straight');
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const tick = (m: Pt, at_: number): SegS => ({ a: [m[0] - 0.346 * 14, m[1] - 0.938 * 14], b: [m[0] + 0.346 * 14, m[1] + 0.938 * 14], at: at_, col: INK, w: 6 });
  const tMid = wf(scene, 3, 'middle');
  const fh: Pt = [830.3, 244.4];
  return (
    <>
      <Fig k={K2} ox={OX2} oy={OY2} bmc={0} mt={0} ghost={L[4]}
        abm={{ fill: -99, spin: [spinS, spinE] }} dcm={{ fill: -99 }}
        polys={[
          { pts: [E, B, Cc], at: L[4], stroke: INK, fill: F_BLUE, w: 8 },
          { pts: [E, M, Cc], at: wf(scene, 5, 'halves'), stroke: BLUE, fill: 'rgba(60,131,246,0.20)', w: 6 },
        ]}
        segs={[
          { a: E, b: Cc, at: wf(scene, 2, 'lines'), col: BLUE, w: 12, end: L[4] },
          { a: E, b: B, at: tEMB, col: AMBER, w: 12, end: L[4] },
          tick(mid(E, M), tMid), tick(mid(M, B), tMid),
          { a: Cc, b: M, at: wf(scene, 5, 'line'), col: INK, w: 10 },
          { a: Cc, b: fh, at: wf(scene, 5, 'height'), col: VIO, w: 7, dash: true },
          { a: B, b: fh, at: wf(scene, 5, 'height'), col: MET, w: 6, dash: true },
          ...[[fh, [fh[0] - 0.938 * 28, fh[1] + 0.346 * 28]], [[fh[0] - 0.938 * 28, fh[1] + 0.346 * 28], [fh[0] - 0.938 * 28 + 0.347 * 28, fh[1] + 0.346 * 28 + 0.938 * 28]], [[fh[0] + 0.347 * 28, fh[1] + 0.938 * 28], [fh[0] - 0.938 * 28 + 0.347 * 28, fh[1] + 0.346 * 28 + 0.938 * 28]]].map(([a, b]) => ({ a: a as Pt, b: b as Pt, at: wf(scene, 5, 'height'), col: VIO, w: 4 })),
        ]}
        texts={[
          { p: [-34, 708], s: '12', at: wf(scene, 2, 'lines'), size: 54, dy: 14 },
          { p: [590, 708], s: '20', at: sq(scene, 2, 'd c', 'so')[0], size: 54, dy: 14 },
          { p: BMCc, s: '80', at: wf(scene, 6, 'eighty'), size: 64, col: OK },
        ]} />
      <EqSplit x={60} y={150} size={64} end={L[4]} parts={[[T`80 =`, wf(scene, 0, 'exactly')], [T`\dfrac{1}{2}`, wf(scene, 0, 'half')], [T`\times\: 160`, wf(scene, 0, 'trapezoid')]]} />
      <EqSplit x={60} y={150} size={64} end={L[6]} parts={[[T`\text{area} =`, wf(scene, 4, 'area')], [T`160`, wf(scene, 4, 'one hundred')]]} />
      <EqSplit x={60} y={150} size={64} lastColor={OK} parts={[[T`\dfrac{160}{2} =`, L[6] + 2], [T`80`, wf(scene, 6, 'eighty')]]} />
      <Chip x={60} y={330} start={wf(scene, 7, 'midpoint')} color={GRN} size={52}>Midpoint on a slanted side</Chip>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ y: number; val: string; text: string; start: number; bright: [number, number][]; strike: number }> = ({ y, val, text, start, bright, strike }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = bright.some(([a, b]) => f >= a && f < b);
  const o = ease(f, start, 8) * (on ? 1 : 0.4);
  const sk = ease(f, strike, 8);
  return (
    <div style={{ position: 'absolute', left: 1060, top: y, width: 810, height: 130, opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Card x={0} y={0} w={810} h={130} start={start} />
      <div style={{ position: 'absolute', left: 36, top: 22, fontSize: 76, fontWeight: 900, color: RED, whiteSpace: 'nowrap', lineHeight: '86px' }}>
        {val}
        <div style={{ position: 'absolute', left: -10, top: 40, height: 9, width: `${sk * 118}%`, borderRadius: 5, background: RED }} />
      </div>
      <div style={{ position: 'absolute', left: 250, top: 34, fontSize: 54, fontWeight: 800, color: INK, whiteSpace: 'nowrap', lineHeight: '64px' }}>{text}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const S = scene.frames;
  const five = fiveSegs(wf(scene, 3, 'five'), wf(scene, 3, 'five') + 4, wf(scene, 3, 'heights'));
  const t5 = wf(scene, 4, 'half'); // the 5s stay readable for 2 s after they are said
  return (
    <>
      <Fig bmc={0} t12={0} t20={0} mt={0} tk={0}
        whole={wf(scene, 0, 'whole')}
        polys={[
          { pts: [B, D, Cc], at: wf(scene, 1, 'triangle'), end: L[2], stroke: RED, w: 9, dash: true },
          { pts: [A, B, Cc], at: wf(scene, 2, 'triangle'), end: L[3], stroke: RED, w: 9, dash: true },
        ]}
        segs={[
          { a: B, b: [788, 650], at: wf(scene, 1, 'height'), end: L[2], col: INK, w: 5, dash: true },
          { a: Cc, b: [980, 260], at: wf(scene, 2, 'height'), end: L[3], col: INK, w: 5, dash: true },
          ...five.segs.map((s) => ({ ...s, end: t5 })),
        ]}
        texts={[
          { p: [828, 540], s: '10', at: wf(scene, 1, 'height'), end: L[2], size: 54 },
          { p: [940, 330], s: '10', at: wf(scene, 2, 'height'), end: L[3], size: 54 },
          ...five.texts.map((t) => ({ ...t, end: t5 })),
        ]} />
      <TCard y={120} val="160" text="whole trapezoid" start={wf(scene, 0, 'one hundred')} bright={[[L[0], L[1]]]} strike={wf(scene, 0, 'included')} />
      <TCard y={270} val="100" text="triangle BDC" start={wf(scene, 1, 'one hundred')} bright={[[L[1], L[2]], [L[3], L[4]]]} strike={wf(scene, 1, 'not')} />
      <TCard y={420} val="60" text="triangle ABC" start={wf(scene, 2, 'sixty')} bright={[[L[2], L[4]]]} strike={wf(scene, 2, 'triangle')} />
      <TCard y={570} val="40" text="halved twice" start={wf(scene, 4, 'forty')} bright={[[L[4], S]]} strike={wf(scene, 4, 'enough')} />
      <EqSplit x={1060} y={745} size={64} parts={[[T`160 \to`, wf(scene, 4, 'one hundred')], [T`80`, wf(scene, 4, 'half')], [T`\textcolor{#ef4343}{\cancel{\to 40}}`, wf(scene, 4, 'twice')]]} />
    </>
  );
};

// ---------- variant (a new trapezoid, not to scale) ----------
const VA: Pt = [330, 320], VB: Pt = [603, 320], VC: Pt = [689, 650], VD: Pt = [260, 650], VM: Pt = [295, 485];
const VBMC = cen(VB, VM, VC);
const VFig: React.FC<{ t7?: number; t11?: number; tM?: number; tB?: number; t63?: number; tQ?: number; t14?: number }> = ({ t7 = INF, t11 = INF, tM = INF, tB = INF, t63 = INF, tQ = INF, t14 = INF }) => {
  const f = useCurrentFrame();
  const J = (pts: Pt[]) => pts.map((q) => q.join(',')).join(' ');
  const txt = (x: number, y: number, s: string, col: string, size: number, start: number, key?: string) => f >= start && (
    <text key={key} x={x} y={y} fill={col} opacity={ease(f, start, 8)} fontSize={size} fontWeight={900} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">{s}</text>
  );
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {f >= tB && <polygon points={J([VB, VM, VC])} fill={F_BMC} opacity={ease(f, tB, 8)} />}
      <polygon points={J([VA, VB, VC, VD])} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {f >= tB && <polygon points={J([VB, VM, VC])} fill="none" stroke={GRN} strokeWidth={10} strokeLinejoin="round" opacity={ease(f, tB, 8)} />}
      {f >= tQ && <line x1={VA[0]} y1={VA[1]} x2={VA[0]} y2={650} stroke={INK} strokeWidth={5} strokeDasharray="14 11" opacity={ease(f, tQ, 8)} />}
      {f >= tM && [[VA, VM], [VM, VD]].map(([a, b], i) => <line key={i} x1={(a[0] + b[0]) / 2 - 13} y1={(a[1] + b[1]) / 2 - 4} x2={(a[0] + b[0]) / 2 + 13} y2={(a[1] + b[1]) / 2 + 4} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={ease(f, tM, 6)} />)}
      {f >= tM && <circle cx={VM[0]} cy={VM[1]} r={9} fill={INK} />}
      {txt(VA[0] - 30, VA[1] - 32, 'A', INK, 54, 0, 'A')}
      {txt(VB[0] + 30, VB[1] - 32, 'B', INK, 54, 0, 'B')}
      {txt(VC[0] + 32, VC[1] + 34, 'C', INK, 54, 0, 'C')}
      {txt(VD[0] - 30, VD[1] + 36, 'D', INK, 54, 0, 'D')}
      {txt(VM[0] - 40, VM[1], 'M', INK, 54, tM, 'M')}
      {txt((VA[0] + VB[0]) / 2, VA[1] - 52, '7', INK, 54, t7, '7')}
      {txt((VD[0] + VC[0]) / 2, 650 + 58, '11', INK, 54, t11, '11')}
      {txt(VBMC[0], VBMC[1], '63', GRN, 60, t63, '63')}
      {f < t14 && txt(VA[0] + 40, 585, '?', VIO, 66, tQ, 'q')}
      {txt(VA[0] + 46, 585, '14', OK, 62, t14, '14')}
    </svg>
  );
};
const VRows: React.FC<{ s: Scene; x: number; p?: boolean }> = ({ s, x, p }) => {
  const t = (i: number, w: string) => (p ? 0 : wf(s, i, w));
  return (
    <>
      <EqSplit x={x} y={200} size={64} parts={[[T`AB = 7`, t(0, 'seven')]]} />
      <EqSplit x={x} y={310} size={64} parts={[[T`DC = 11`, t(0, 'eleven')]]} />
      <EqSplit x={x} y={420} size={64} parts={[[T`\text{area } BMC = 63`, p ? 0 : wf(s, 1, 'sixty')]]} />
      <EqSplit x={x} y={530} size={64} color={VIO} parts={[[T`\text{height} \;=\; ?`, p ? 0 : wf(s, 2, 'height')]]} />
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VFig t7={wf(scene, 0, 'seven')} t11={wf(scene, 0, 'eleven')} tM={wf(scene, 1, 'midpoint')} tB={wf(scene, 1, 'triangle')} t63={wf(scene, 1, 'sixty')} tQ={wf(scene, 2, 'height')} />
    <VRows s={scene} x={900} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VFig t7={0} t11={0} tM={0} tB={0} t63={0} tQ={0} />
    <VRows s={scene} x={820} p />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const t14 = wf(scene, 3, 'fourteen');
  const r1 = sq(scene, 1, 'seven eleven nine', 'average');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
      <VFig t7={0} t11={0} tM={0} tB={0} t63={0} tQ={0} t14={t14} />
      <EqSplit x={900} y={190} size={64} parts={[[T`2 \times 63 =`, wf(scene, 0, 'twice')], [T`126`, wf(scene, 0, 'one hundred')]]} />
      <EqSplit x={900} y={300} size={64} parts={[[T`(7 \:+`, r1[0]], [T`11)`, r1[1]], [T`\div\: 2 =`, wf(scene, 1, 'is')], [T`9`, r1[2]]]} />
      <EqSplit x={900} y={410} size={64} parts={[[T`9 \:\times`, wf(scene, 1, 'nine', 0, 0, 1)], [T`\text{height} =`, wf(scene, 1, 'height')], [T`126`, wf(scene, 1, 'one hundred')]]} />
      <EqSplit x={900} y={520} size={64} lastColor={OK} parts={[[T`126 \div 9 =`, wf(scene, 2, 'one hundred')], [T`14`, t14]]} />
      <Badge x={1700} y={770} value="14" start={t14} size={170} />
      <Confetti x={1700} y={770} start={t14} seed={7} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Fig bmc={0} bmcLine={wf(scene, 1, 'leaning')} mt={0} abm={{ fill: -99 }} dcm={{ fill: -99 }} />
    <EqSplit x={RX} y={200} size={78} parts={[[W('whole'), wf(scene, 0, 'whole')], [W('−'), wf(scene, 0, 'cut')], [W('easy parts'), wf(scene, 0, 'easy')]]} />
    <Label x={RX} y={420} center={false} start={wf(scene, 1, 'leaning')} size={60} color={GRN}>leaning triangle</Label>
    <EqSplit x={RX} y={500} size={64} parts={[[T`= \dfrac{1}{2}`, wf(scene, 1, 'half')], [T`\text{of the trapezoid}`, wf(scene, 1, 'trapezoid')]]} />
    <SignOff start={wf(scene, 2, 'until') - 20} text="Cut one out of paper, give the corner a spin, and see for yourself!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-whole': Whole,
  'sol1-corners': Corners,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the trapezoid with its three numbers and the shaded triangle. No answer, no choices.
export const Thumb: React.FC = () => {
  const J = (pts: Pt[]) => pts.map((q) => q.join(',')).join(' ');
  const tx = (x: number, y: number, s: string, col = INK) => <text x={x} y={y} fill={col} fontSize={74} fontWeight={900} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10}>{s}</text>;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Slanted', <span key="u" style={{ color: RED }}>Slice?</span>]}>
      <svg width={680} height={560} viewBox="110 150 960 790">
        <polygon points={J([B, M, Cc])} fill={F_BMC} />
        <polygon points={J([A, B, Cc, D])} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <polygon points={J([B, M, Cc])} fill="none" stroke={GRN} strokeWidth={14} strokeLinejoin="round" />
        <line x1={A[0]} y1={A[1]} x2={A[0]} y2={650} stroke={INK} strokeWidth={7} strokeDasharray="16 12" />
        {tx(554, 190, '12')}
        {tx(590, 730, '20')}
        {tx(384, 585, '10')}
        {tx(BMCc[0] - 30, BMCc[1] - 10, '?', VIO)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
