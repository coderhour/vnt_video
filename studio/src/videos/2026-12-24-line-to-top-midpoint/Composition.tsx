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

export const SLUG = '2026-12-24-line-to-top-midpoint';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const DKA = '#a85a00'; // amber text on an amber fill
const BLU = C.blue;
const MET = '#8d9ab3';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when it isn't spoken. */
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

// ---------- generic building blocks (HTML) ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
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
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 220 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** A trap choice chip: appears with its letter and value, then is struck out. */
const TrapChip: React.FC<{ x: number; y: number; start: number; strike: number; end?: number; letter: string; value: string }> = ({ x, y, start, strike, end = INF, letter, value }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const struck = f >= strike;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${RED}`, borderRadius: 18, padding: '8px 34px', fontSize: 60, fontWeight: 900, color: struck ? '#a9afbd' : INK, textDecoration: struck ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 8, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <span style={{ color: struck ? '#a9afbd' : VIO }}>{letter}</span> {value}
    </div>
  );
};

// ---------- the figure (SVG, px on the 1920x1080 frame) ----------
type P = [number, number];
const A: P = [160, 780], B: P = [880, 780], Cc: P = [880, 240], D: P = [160, 240];
const E0 = (ex: number, top = 240): P => [ex, top];
/** F = BE meets AC, for E at x = ex on the top side. */
const fOf = (ex: number, top = 240, bot = 780): P => {
  const t = 720 / (1600 - ex);
  return [160 + 720 * t, bot - (bot - top) * t];
};
/** Solution 2's flatter rectangle (2 : 1): on the 4 : 3 one, B's distance to AC lands on BF. */
const FLAT = { top: 330, bot: 690, fd: [58, 18] as P };
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const cen = (...p: P[]): P => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const pts = (p: P[]) => p.map((q) => q.join(',')).join(' ');
const pulse = (f: number, s: number, n = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / n)));

const Svg: React.FC<{ dx?: number; children: React.ReactNode }> = ({ dx = 0, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
    <g transform={`translate(${dx},0)`}>{children}</g>
  </svg>
);
const Poly: React.FC<{ p: P[]; from: number; to?: number; fill?: string; stroke?: string; sw?: number; dash?: string }> = ({ p, from, to = INF, fill = 'none', stroke = 'none', sw = 6, dash }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <polygon points={pts(p)} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} opacity={ease(f, from, 8) * (1 - ease(f, to - 7, 7))} />;
};
const Seg: React.FC<{ a: P; b: P; from: number; to?: number; color?: string; w?: number; dash?: string; dur?: number; cap?: 'round' | 'butt' }> = ({ a, b, from, to = INF, color = INK, w = 6, dash, dur = 1, cap = 'round' }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = ease(f, from, dur);
  const e: P = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap={cap} strokeDasharray={dash} opacity={1 - ease(f, to - 7, 7)} />;
};
const Txt: React.FC<{ x: number; y: number; from: number; to?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, from, to = INF, size = 56, color = INK, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={Math.max(48, size)} fontWeight={900} fill={color} opacity={ease(f, from, 8) * (1 - ease(f, to - 7, 7))}>{children}</text>;
};
const Dt: React.FC<{ p: P; from: number; to?: number; color?: string; r?: number }> = ({ p, from, to = INF, color = INK, r = 13 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.15, pop(f, from))} fill={color} />;
};
/** Angle arc at P between directions towards u and v. */
const Arc: React.FC<{ at: P; u: P; v: P; from: number; to?: number; color: string; r?: number; w?: number }> = ({ at: o, u, v, from, to = INF, color, r = 62, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const nu = Math.hypot(...u), nv = Math.hypot(...v);
  const a: P = [o[0] + (u[0] / nu) * r, o[1] + (u[1] / nu) * r], b: P = [o[0] + (v[0] / nv) * r, o[1] + (v[1] / nv) * r];
  const sweep = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
  return <path d={`M ${a[0]} ${a[1]} A ${r} ${r} 0 0 ${sweep} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={ease(f, from, 8) * (1 - ease(f, to - 7, 7))} />;
};
const Chev: React.FC<{ x: number; y: number; from: number; to?: number }> = ({ x, y, from, to = INF }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <polyline points={`${x - 12},${y - 20} ${x + 10},${y} ${x - 12},${y + 20}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, from, 8)} />;
};

/** Rectangle ABCD, diagonal AC, segment BE, F, ticks, point names. */
const Base: React.FC<{ ex: number; acFrom?: number; beFrom?: number; beDur?: number; fFrom?: number; ticks?: number; pulseAC?: number; pulseBE?: number; beColor?: string; names?: number; noFLabel?: boolean; top?: number; bot?: number; fd?: P; note?: boolean }> = ({
  ex, acFrom = -99, beFrom = -99, beDur = 1, fFrom = -99, ticks = INF, pulseAC = INF, pulseBE = INF, beColor = INK, names = -99, noFLabel = false, top = 240, bot = 780, fd = [52, 4], note = false,
}) => {
  const f = useCurrentFrame();
  const A: P = [160, bot], B: P = [880, bot], Cc: P = [880, top], D: P = [160, top];
  const E = E0(ex, top), F = fOf(ex, top, bot);
  const tk = (m: P) => <line x1={m[0]} y1={m[1] - 14} x2={m[0]} y2={m[1] + 14} stroke={INK} strokeWidth={7} strokeLinecap="round" />;
  return (
    <>
      <polygon points={pts([A, B, Cc, D])} fill="#fff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <Seg a={A} b={Cc} from={acFrom} w={6 + 6 * pulse(f, pulseAC)} dur={beDur} color={INK} />
      <Seg a={B} b={E} from={beFrom} w={6 + 6 * pulse(f, pulseBE)} dur={beDur} color={beColor} />
      {f >= ticks && <g opacity={ease(f, ticks, 8)}>{tk(mid(D, E))}{tk(mid(E, Cc))}</g>}
      <Dt p={E} from={names} r={9} />
      <Dt p={F} from={fFrom} color={INK} />
      {[['A', 118, bot + 35], ['B', 918, bot + 35], ['C', 918, top - 35], ['D', 118, top - 35]].map(([t, x, y]) => <Txt key={t as string} x={x as number} y={y as number} from={names}>{t}</Txt>)}
      <Txt x={ex} y={top - 50} from={names}>E</Txt>
      {note && <Txt x={520} y={817} from={names} size={48} color={MET}>not drawn to scale</Txt>}
      {!noFLabel && <Txt x={F[0] + fd[0]} y={F[1] + fd[1]} from={fFrom} size={52}>F</Txt>}
    </>
  );
};

// ---------- question card, choices ----------
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['12', '16', '18', '20', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 920, display: 'flex', flexWrap: 'wrap', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i]);
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w?: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 960, y = 130, w = 920, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      Rectangle ABCD has {mk(m1, 'area 48')}. E is {mk(m2, 'the midpoint of DC')}, and {mk(m3, 'BE meets diagonal AC at F')}. What is {mk(m4, 'the area of triangle ABF')}?
    </div>
  );
};
const Chip48: React.FC<{ from: number; to?: number }> = ({ from, to = INF }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = pop(f, from);
  return (
    <g transform={`translate(330 370) scale(${Math.min(1.1, p)})`} opacity={1 - ease(f, to - 7, 7)}>
      <rect x={-130} y={-40} width={260} height={80} rx={40} fill="#fff" stroke={INK} strokeWidth={4} />
      <text textAnchor="middle" dominantBaseline="central" fontSize={50} fontWeight={900} fill={INK}>Area 48</text>
    </g>
  );
};

// ---------- ruler (parts of the height) ----------
const Ruler: React.FC<{ split: number; n1: number; n2: number; t1: number; t2: number; ticks?: number; end?: number }> = ({ split, n1, n2, t1, t2, ticks = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < t1 || f >= end) return null;
  const x = 950;
  const part = (split - 240) / n1;
  const cuts: number[] = [];
  for (let k = 1; k < n2; k++) cuts.push(split + k * part);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={1 - ease(f, end - 7, 7)}>
      <line x1={x} y1={240} x2={x} y2={split} stroke={VIO} strokeWidth={12} strokeLinecap="round" opacity={ease(f, t1, 10)} />
      <line x1={x - 18} y1={240} x2={x + 18} y2={240} stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={ease(f, t1, 10)} />
      <line x1={x - 18} y1={split} x2={x + 18} y2={split} stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={ease(f, t1, 10)} />
      <text x={x + 34} y={(240 + split) / 2} dominantBaseline="central" fontSize={52} fontWeight={900} fill={VIO} opacity={ease(f, t1, 10)}>1 part</text>
      {f >= t2 && <line x1={x} y1={split} x2={x} y2={780} stroke={GRN} strokeWidth={12} strokeLinecap="round" opacity={ease(f, t2, 10)} />}
      {f >= t2 && <line x1={x - 18} y1={780} x2={x + 18} y2={780} stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={ease(f, t2, 10)} />}
      {f >= t2 && cuts.map((y) => <line key={y} x1={x - 18} y1={y} x2={x + 18} y2={y} stroke={GRN} strokeWidth={6} opacity={ease(f, t2, 10)} />)}
      {f >= t2 && <text x={x + 34} y={(split + 780) / 2} dominantBaseline="central" fontSize={52} fontWeight={900} fill={GRN} opacity={ease(f, t2, 10)}>{n2} parts</text>}
      {f >= ticks && <line x1={x - 60} y1={split} x2={x + 18} y2={split} stroke={MET} strokeWidth={5} strokeDasharray="10 8" opacity={ease(f, ticks, 8)} />}
    </svg>
  );
};

// ---------- shared pieces of the scenes ----------
const R = 980; // right column x
const row = (y: number, parts: Part[], end = INF, size = 60) => <EqSplit x={R} y={y} parts={parts} end={end} size={size} />;

const PauseRing: React.FC<{ scene: Scene }> = ({ scene }) => (
  <>
    <Label x={1230} y={672} start={0} size={64} weight={900}>Pause &amp; try it!</Label>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '1650px 700px' }}>
      <Countdown scene={scene} seconds={5} x={1650} y={730} tick={TICK} label="" />
    </div>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const ex = 630, F = fOf(ex);
  const tSl = wf(scene, 0, 'slanted'), tCr = wf(scene, 0, 'crosses'), tBe = wf(scene, 0, 'below');
  return (
    <Svg dx={400}>
      <Base ex={ex} note acFrom={4} beFrom={tSl} beDur={22} fFrom={tCr + 6} />
      <Poly p={[A, B, F]} from={tBe} fill="rgba(12,194,129,0.28)" stroke={GRN} sw={8} />
    </Svg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const ex = 630, F = fOf(ex);
  const tMid = wf(scene, 1, 'midpoint'), t48 = wf(scene, 1, 'forty eight');
  const tSeg = wf(scene, 2, 'segment'), tDia = wf(scene, 2, 'diagonal'), tPt = wf(scene, 2, 'point');
  const tTri = wf(scene, 3, 'triangle');
  const pulses = sq(scene, 4, 'twelve sixteen eighteen twenty twenty');
  return (
    <>
      <Svg>
        <Base ex={ex} note acFrom={-99} beFrom={-99} fFrom={tPt + 4} ticks={tMid + 6} pulseAC={tDia} pulseBE={tSeg} names={-99} />
        <Chip48 from={t48} />
        <Poly p={[A, B, F]} from={tTri} fill="rgba(12,194,129,0.28)" stroke={GRN} sw={8} />
      </Svg>
      <QCard m1={t48} m2={tMid} m3={tSeg} m4={wf(scene, 3, 'area')} />
      <ChoiceRow x={R} y={470} size={48} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const ex = 630, F = fOf(ex);
  const tAB = wf(scene, 0, 'whole bottom');
  const tH = wf(scene, 1, 'high');
  return (
    <>
      <Svg>
        <Base ex={ex} note ticks={-99} fFrom={-99} />
        <Poly p={[A, B, F]} from={-99} fill="rgba(12,194,129,0.28)" stroke={GRN} sw={8} />
        <Seg a={A} b={B} from={tAB} color={GRN} w={16} dur={16} />
        <Seg a={F} b={[F[0], 780]} from={tH} color={VIO} w={8} dash="16 12" dur={16} />
        <Txt x={F[0] - 130} y={640} from={tH + 10} color={VIO}>height?</Txt>
      </Svg>
      <QCard />
      <ChoiceRow x={R} y={470} size={48} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const ex = 630, F = fOf(ex);
  return (
    <>
      <Svg>
        <Base ex={ex} note fFrom={-99} ticks={-99} />
        <Poly p={[A, B, F]} from={-99} fill="rgba(12,194,129,0.28)" stroke={GRN} sw={8} />
      </Svg>
      <QCard y={110} />
      <ChoiceRow x={R} y={450} size={48} />
      <PauseRing scene={scene} />
    </>
  );
};

// ---------- solution 1: how high is F? ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const ex = 630 - 110 * ease(f, 4, 26);
  const F = fOf(ex);
  const E = E0(ex);
  const tBel = wf(scene, 0, 'below'), tAbo = wf(scene, 0, 'above');
  const tPar = wf(scene, 1, 'parallel'), tMat = wf(scene, 1, 'matching');
  const tSh = wf(scene, 2, 'shape');
  const p = ease(f, tSh, 44);
  const ang = (180 * p * Math.PI) / 180, sc = 1 - 0.5 * p;
  const tf = (q: P): P => {
    const dx = q[0] - F[0], dy = q[1] - F[1];
    return [F[0] + sc * (dx * Math.cos(ang) - dy * Math.sin(ang)), F[1] + sc * (dx * Math.sin(ang) + dy * Math.cos(ang))];
  };
  const dir = (a: P, b: P): P => [b[0] - a[0], b[1] - a[1]];
  const beat = pulse(f, tSh + 44, 22);
  const tHalf = wf(scene, 3, 'half'), tAs = wf(scene, 3, 'as long'), tSo = wf(scene, 3, 'so');
  const tH = wf(scene, 4, 'includes'), tEv = wf(scene, 4, 'every');
  return (
    <>
      <Svg>
        <Base ex={ex} ticks={-99} fFrom={-99} />
        <Poly p={[A, B, F]} from={tBel} fill="rgba(12,194,129,0.28)" stroke={GRN} sw={8} />
        <Poly p={[Cc, E, F]} from={tAbo} fill="rgba(123,97,255,0.26)" stroke={VIO} sw={8 + 8 * beat} />
        <Chev x={250} y={780} from={tPar} /><Chev x={276} y={780} from={tPar} /><Chev x={250} y={240} from={tPar} /><Chev x={276} y={240} from={tPar} />
        <Arc at={A} u={dir(A, B)} v={dir(A, Cc)} from={tMat} color={AMB} />
        <Arc at={Cc} u={dir(Cc, E)} v={dir(Cc, A)} from={tMat} color={AMB} />
        <Arc at={B} u={dir(B, A)} v={dir(B, E)} from={tMat + 14} color={BLU} r={78} />
        <Arc at={E} u={dir(E, Cc)} v={dir(E, B)} from={tMat + 14} color={BLU} r={78} />
        {f >= tSh && f < L[3] + 20 && (
          <polygon points={pts([tf(A), tf(B), tf(F)])} fill="rgba(12,194,129,0.18)" stroke={GRN} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, tSh, 8) * (1 - ease(f, L[3] + 6, 14))} />
        )}
        <Seg a={F} b={[F[0], 780]} from={tH} color={INK} w={6} dash="12 10" dur={12} />
        <Seg a={F} b={[F[0], 240]} from={tH} color={INK} w={6} dash="12 10" dur={12} />
      </Svg>
      <Chip x={R} y={250} start={tBel} end={L[3]} color={GRN} size={56}>ABF</Chip>
      <Chip x={R} y={370} start={tAbo} end={L[3]} color={VIO} size={56}>CEF</Chip>
      {row(500, [[T`\text{AB}\parallel\text{DC}`, tPar]], L[3])}
      <Chip x={R} y={640} start={tSh} end={L[3]} color={GRN} size={56} soft>same shape</Chip>
      {row(200, [[T`\text{EC}=\dfrac{1}{2}\text{DC}`, tHalf]])}
      {row(350, [[T`\text{DC}=\text{AB}`, tAs]])}
      {row(460, [[T`\text{EC}=\dfrac{1}{2}\text{AB}`, tSo]])}
      {row(640, [[T`\text{every length}\times\dfrac{1}{2}`, tEv]])}
    </>
  );
};

// ---------- solution 1: the height as parts ----------
const Sol1Area: SceneComponent = ({ scene }) => {
  const ex = 520, F = fOf(ex), E = E0(ex);
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const t1 = wf(scene, 0, 'one part'), t2 = wf(scene, 0, 'two parts');
  const tThree = wf(scene, 1, 'three parts'), tTw = wf(scene, 1, 'two thirds');
  const tArea = wf(scene, 2, 'area'), tBase = wf(scene, 2, 'base a b'), t48 = wf(scene, 2, 'forty eight');
  const tHt = wf(scene, 3, 'height');
  const tTw2 = wf(scene, 3, 'two thirds', 0, 0, 1), t32 = wf(scene, 3, 'thirty'), tHalf = wf(scene, 3, 'half');
  const t16 = wf(scene, 4, 'sixteen');
  const tB = wf(scene, 4, 'choice b', 1);
  return (
    <>
      <Svg>
        <Base ex={ex} ticks={-99} fFrom={-99} />
        <Poly p={[A, B, F]} from={-99} fill="rgba(12,194,129,0.28)" stroke={GRN} sw={8} />
        <Poly p={[Cc, E, F]} from={-99} fill="rgba(123,97,255,0.26)" stroke={VIO} sw={8} />
        <Seg a={A} b={B} from={tBase} to={L[3]} color={GRN} w={16} dur={12} />
        <Seg a={F} b={[F[0], 780]} from={tHt} color={INK} w={6} dash="12 10" dur={12} />
      </Svg>
      <Ruler split={420} n1={1} n2={2} t1={t1} t2={t2} ticks={t1} end={L[2]} />
      <EqSplit x={1230} y={250} parts={[[T`1+2=3\text{ parts}`, tThree]]} end={L[2]} />
      <EqSplit x={1230} y={400} parts={[[T`\text{F is }\dfrac{2}{3}\text{ up}`, tTw]]} end={L[2]} />
      {row(170, [[T`\text{area}=\dfrac{1}{2}\times\text{base}\times\text{height}`, tArea]], L[4])}
      {row(320, [[T`\text{AB}\times\text{full height}`, tBase], [T`=48`, t48]], L[4])}
      {row(450, [[T`\dfrac{2}{3}\times 48`, tTw2], [T`=32`, t32]], L[4])}
      {row(640, [[T`\dfrac{1}{2}\times 32=\;?`, tHalf]], L[4])}
      {row(420, [[T`\dfrac{1}{2}\times 32=16`, t16]], INF)}
      <Badge x={1700} y={270} value="16" start={t16} />
      <Confetti x={1700} y={270} start={t16} seed={16} />
      <ChoiceRow x={940} y={640} size={48} greenAt={tB} start={L[4]} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: equal pieces ----------
const Sol2: SceneComponent = ({ scene }) => {
  const { top, bot } = FLAT;
  const A: P = [160, bot], B: P = [880, bot], Cc: P = [880, top], D: P = [160, top];
  const ex = 520, F = fOf(ex, top, bot), E = E0(ex, top);
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const tDF = wf(scene, 0, 'draw');
  const tTri = wf(scene, 1, 'triangles'), tEqb = wf(scene, 1, 'equal bases'), tTip = wf(scene, 1, 'tip'), tEq = wf(scene, 1, 'areas are equal', 2);
  const t1 = wf(scene, 2, 'one piece');
  const tBCF = wf(scene, 3, 'now'), tShare = wf(scene, 3, 'share'), tFar = wf(scene, 3, 'equally');
  const tEq4 = wf(scene, 4, 'equal'), tD2 = wf(scene, 4, 'two pieces'), tB2 = wf(scene, 4, 'two pieces', 0, 0, 1);
  const tBCE = wf(scene, 5, 'triangle'), tHalf = wf(scene, 5, 'half'), tQ = wf(scene, 5, 'quarter'), t12 = wf(scene, 5, 'twelve');
  const t3 = wf(scene, 6, 'three pieces'), tFour = wf(scene, 6, 'four');
  // feet of the perpendiculars from B and D to AC (AC runs 2 across, 1 up), each with a square corner mark
  const foot1: P = [736, 402], foot2: P = [304, 618];
  const box = ([x, y]: P, k: number): P[] => [[x, y], [x + 18 * k, y - 9 * k], [x + 27 * k, y + 9 * k], [x + 9 * k, y + 18 * k]];
  const cD = cen(D, E, F), cC = cen(Cc, E, F), cB = cen(B, Cc, F);
  return (
    <>
      <Svg>
        <Base ex={ex} {...FLAT} ticks={-99} fFrom={-99} />
        <Seg a={D} b={F} from={tDF} color={BLU} w={8} dur={16} />
        <Poly p={[D, E, F]} from={tTri} to={L[3]} fill="rgba(60,131,246,0.26)" stroke={BLU} sw={6} />
        <Poly p={[Cc, E, F]} from={tTri} to={L[3]} fill="rgba(123,97,255,0.26)" stroke={VIO} sw={6} />
        <Seg a={D} b={E} from={tEqb} to={L[3]} color={BLU} w={16} dur={10} />
        <Seg a={E} b={Cc} from={tEqb} to={L[3]} color={VIO} w={16} dur={10} />
        {/* later lines: DCF (= DEF + CEF) and BCF */}
        <Poly p={[D, E, F]} from={L[3]} fill="rgba(60,131,246,0.20)" stroke={BLU} sw={5} />
        <Poly p={[Cc, E, F]} from={L[3]} fill="rgba(123,97,255,0.20)" stroke={VIO} sw={5} />
        <Poly p={[B, Cc, F]} from={tBCF} fill="rgba(245,159,10,0.30)" stroke={AMB} sw={6} />
        <Seg a={Cc} b={F} from={tShare} to={L[4]} color={INK} w={16} dur={10} />
        <Seg a={B} b={foot1} from={tFar} to={L[4]} color={INK} w={8} dash="14 10" dur={14} />
        <Seg a={D} b={foot2} from={tFar} to={L[4]} color={INK} w={8} dash="14 10" dur={14} />
        <Poly p={box(foot1, 1)} from={tFar + 14} to={L[4]} stroke={INK} sw={5} />
        <Poly p={box(foot2, -1)} from={tFar + 14} to={L[4]} stroke={INK} sw={5} />
        <Poly p={[B, Cc, E]} from={tBCE} fill="rgba(245,159,10,0.12)" stroke={AMB} sw={8} />
        <Seg a={E} b={Cc} from={tHalf} color={VIO} w={16} dur={10} />
        <Txt x={cD[0] + 25} y={cD[1]} from={t1} color={BLU}>1</Txt>
        <Txt x={cC[0]} y={cC[1] + 4} from={t1} color={VIO}>1</Txt>
        <Txt x={cB[0] + 10} y={cB[1] + 20} from={tB2} color={DKA}>2</Txt>
      </Svg>
      {row(250, [[T`\text{DEF}=\text{CEF}`, tEq]], L[3])}
      <Chip x={R} y={250} start={tShare} end={L[4]} color={INK} size={52} soft>same base CF</Chip>
      <Chip x={R} y={390} start={tFar} end={L[4]} color={AMB} size={52} soft>same distance from AC</Chip>
      {row(230, [[T`\text{BCF}=\text{DCF}`, tEq4]], L[5])}
      {row(360, [[T`\text{DCF}=1+1=2`, tD2]], L[5])}
      {row(490, [[T`\text{BCF}=2`, tB2]], L[5])}
      {row(230, [[T`\dfrac{1}{4}\times 48`, tQ], [T`=12`, t12]])}
      {row(400, [[T`2+1=3\text{ pieces}`, t3]])}
      {row(540, [[T`12\div 3=4`, tFour]])}
      {row(400, [[T`\dfrac{1}{4}=\dfrac{1}{2}\times\dfrac{1}{2}`, tQ]], L[6])}
      <Label x={1310} y={135} start={tBCE} end={L[6]} size={52} color={AMB}>BCE: base EC, half the top</Label>
    </>
  );
};

const Sol2Area: SceneComponent = ({ scene }) => {
  const { top, bot } = FLAT;
  const A: P = [160, bot], B: P = [880, bot], Cc: P = [880, top];
  const ex = 520, F = fOf(ex, top, bot);
  const tABC = wf(scene, 0, 'triangle'), tHalf = wf(scene, 0, 'half'), t24 = wf(scene, 0, 'twenty'), tTake = wf(scene, 0, 'take away'), t2f = wf(scene, 0, 'which'), t8 = wf(scene, 0, 'eight');
  const t16 = wf(scene, 1, 'sixteen');
  const cB = cen(B, Cc, F);
  return (
    <>
      <Svg>
        <Base ex={ex} {...FLAT} ticks={-99} fFrom={-99} />
        <Poly p={[A, B, Cc]} from={tABC} fill="rgba(12,194,129,0.18)" stroke={GRN} sw={8} />
        <Poly p={[B, Cc, F]} from={tTake} fill="rgba(245,159,10,0.38)" stroke={AMB} sw={8} />
        <Txt x={450} y={628} from={t24} color={GRN}>24</Txt>
        <Txt x={cB[0] + 10} y={cB[1] + 20} from={t8} color={DKA}>8</Txt>
      </Svg>
      {row(210, [[T`\dfrac{1}{2}\times 48`, tHalf], [T`=24`, t24]])}
      {row(380, [[T`2\times 4`, t2f], [T`=8`, t8]])}
      {row(520, [[T`24-8=16`, t16]])}
      <Chip x={R} y={680} start={t16 + 6} color={OK} size={56}>✓ same answer: 16</Chip>
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const ex = 520, E = E0(ex), F = fOf(ex);
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const G: P = [520, 510];
  const t0 = wf(scene, 0, 'choice'), t0tri = wf(scene, 0, 'triangle'), t0tip = wf(scene, 0, 'tip'), t0low = wf(scene, 0, 'but');
  const t1 = wf(scene, 1, 'choice'), t1h = wf(scene, 1, 'halfway'), t1d = wf(scene, 1, 'diagonals'), t1x = wf(scene, 1, 'cross');
  const t2d = wf(scene, 2, 'diagonal'), t2m = wf(scene, 2, 'midpoint');
  const t3 = wf(scene, 3, 'choice'), t34 = wf(scene, 3, 'three quarters'), t23 = wf(scene, 3, "it's");
  const t4 = wf(scene, 4, 'choice'), t4tri = wf(scene, 4, 'triangle'), t4four = wf(scene, 4, 'four'), t4took = wf(scene, 4, 'took');
  const t5in = wf(scene, 5, 'inside'), t5p = wf(scene, 5, 'piece'), t5e = wf(scene, 5, 'eight');
  const cC = cen(Cc, E, F), cB = cen(B, Cc, F);
  const y34 = 375, y23 = 420;
  return (
    <>
      <Svg>
        <Base ex={ex} ticks={-99} fFrom={-99} noFLabel />
        {/* L0: ABE */}
        <Poly p={[A, B, E]} from={t0tri} to={L[1]} fill="rgba(239,67,67,0.16)" stroke={RED} sw={7} />
        <Txt x={430} y={640} from={wf(scene, 0, 'twenty')} to={L[1]} color={RED}>24</Txt>
        {/* L1: half height */}
        <Poly p={[A, B, G]} from={t1h} to={L[2]} fill="rgba(239,67,67,0.16)" stroke={RED} sw={7} />
        <Seg a={B} b={D} from={t1d} to={L[3]} color={MET} w={6} dash="14 10" dur={14} />
        <Dt p={G} from={t1x} to={L[2]} color={RED} r={14} />
        <Txt x={520} y={700} from={wf(scene, 1, 'twelve')} to={L[2]} color={RED}>12</Txt>
        {/* L3: three quarters vs two thirds */}
        <Seg a={[160, y34]} b={[935, y34]} from={t34} to={L[4]} color={RED} w={7} dash="14 10" dur={14} />
        <Seg a={[160, y23]} b={[935, y23]} from={t23} to={t4took} color={OK} w={8} dur={14} />
        <text x={F[0] + 52} y={F[1] + 4} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={INK} stroke="#fff" strokeWidth={14} paintOrder="stroke">F</text>
        {/* L4: ABC minus CEF */}
        <Poly p={[A, B, Cc]} from={t4took} fill="rgba(12,194,129,0.10)" stroke={MET} sw={7} dash="14 10" />
        <Poly p={[Cc, E, F]} from={t4tri} fill="rgba(123,97,255,0.28)" stroke={VIO} sw={7} />
        <Txt x={cC[0]} y={cC[1] - 14} from={t4four} to={t5in} color={VIO}>4</Txt>
        <Txt x={cC[0]} y={cC[1] - 14} from={t5in} color={RED}>✗</Txt>
        <Poly p={[B, Cc, F]} from={t5p} fill="rgba(245,159,10,0.38)" stroke={AMB} sw={8} />
        <Txt x={cB[0] + 10} y={cB[1] + 20} from={t5e} color={DKA}>8</Txt>
      </Svg>
      <TrapChip x={1420} y={150} start={t0} strike={t0tip} end={L[1]} letter="E" value="24" />
      <Label x={1420} y={300} start={t0tip} end={L[1]} size={52}>tip all the way up at E</Label>
      <Label x={1420} y={400} start={t0low} end={L[1]} size={52} color={RED}>but F is lower</Label>
      <TrapChip x={1420} y={150} start={t1} strike={t1x} end={L[2]} letter="A" value="12" />
      <Label x={1420} y={300} start={t1h} end={L[2]} size={52}>F halfway up?</Label>
      <Label x={1420} y={300} start={t2d} end={L[3]} size={52} color={MET}>BD goes to the corner D</Label>
      <Label x={1420} y={420} start={t2m} end={L[3]} size={52} color={OK}>BE goes to the midpoint E</Label>
      <TrapChip x={1420} y={150} start={t3} strike={t23} end={L[4]} letter="C" value="18" />
      <EqSplit x={1000} y={230} parts={[[T`\dfrac{3}{4}`, t34]]} end={L[4]} size={64} color={RED} />
      <EqSplit x={1000} y={430} parts={[[T`\dfrac{2}{3}`, t23]]} end={t4took} size={64} color={OK} />
      <TrapChip x={1420} y={150} start={t4} strike={t5in} letter="D" value="20" />
      {row(300, [[T`\text{ABC}-\text{CEF}`, t4took]])}
      <Chip x={R} y={440} start={t5in} color={RED} size={52}>✗ CEF isn't inside ABC</Chip>
      {row(570, [[T`\text{ABC}-\text{BCF}`, t5p]])}
    </>
  );
};

// ---------- variant ----------
const VarBar: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const x0 = 1000, w = 200;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={ease(f, from, 10)}>
      <rect x={x0} y={250} width={3 * w - 6} height={70} rx={14} fill="#fff" stroke={MET} strokeWidth={5} />
      <rect x={x0 + 3 * w} y={250} width={w - 6} height={70} rx={14} fill={VIO} stroke={VIO} strokeWidth={5} />
      {[1, 2].map((k) => <line key={k} x1={x0 + k * w - 3} y1={256} x2={x0 + k * w - 3} y2={314} stroke={MET} strokeWidth={4} strokeDasharray="8 8" />)}
      <text x={x0 + 294} y={285} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={INK}>DE</text>
      <text x={x0 + 700} y={285} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill="#fff">EC</text>
      <text x={x0 + 400} y={205} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={MET}>DC</text>
    </svg>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const ex = 580, F = fOf(ex);
  const t100 = wf(scene, 0, 'hundred'), tQ = wf(scene, 0, 'quarter');
  const tAsk = wf(scene, 1, 'triangle', 0, 0, 0);
  return (
    <>
      <Svg>
        <Base ex={ex} note fFrom={wf(scene, 1, 'meets')} />
        <Poly p={[A, B, F]} from={wf(scene, 1, 'triangle')} fill="rgba(12,194,129,0.28)" stroke={GRN} sw={8} />
        <Txt x={F[0] - 130} y={640} from={tAsk + 6} color={GRN}>?</Txt>
      </Svg>
      <Chip x={R} y={105} start={t100} color={INK} size={56} soft>Area 100</Chip>
      <VarBar from={tQ - 12} />
      <Label x={1400} y={400} start={tQ} size={56} color={VIO}>EC is a quarter of DC</Label>
      <Label x={1400} y={540} start={tAsk} size={56}>Area of triangle ABF = ?</Label>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const ex = 580, F = fOf(ex);
  return (
    <>
      <Svg>
        <Base ex={ex} note fFrom={-99} />
        <Poly p={[A, B, F]} from={-99} fill="rgba(12,194,129,0.28)" stroke={GRN} sw={8} />
        <Txt x={F[0] - 130} y={640} from={-99} color={GRN}>?</Txt>
      </Svg>
      <Chip x={R} y={105} start={-99} color={INK} size={56} soft>Area 100</Chip>
      <VarBar from={-99} />
      <Label x={1400} y={400} start={-99} size={56} color={VIO}>EC is a quarter of DC</Label>
      <Label x={1400} y={500} start={-99} size={56}>Area of triangle ABF = ?</Label>
      <PauseRing scene={scene} />
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const ex = 700, F = fOf(ex), E = E0(ex);
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const tQ = wf(scene, 0, 'quarter'), t4x = wf(scene, 0, 'four times');
  const t15 = wf(scene, 1, 'five parts'), t45 = wf(scene, 1, 'four fifths');
  const t45b = wf(scene, 2, 'four fifths'), t80 = wf(scene, 2, 'eighty'), tHalf = wf(scene, 2, 'half');
  const t40 = wf(scene, 3, 'forty');
  return (
    <>
      <Svg>
        <Base ex={ex} fFrom={-99} />
        <Poly p={[A, B, F]} from={-99} fill="rgba(12,194,129,0.28)" stroke={GRN} sw={8} />
        <Poly p={[Cc, E, F]} from={-99} fill="rgba(123,97,255,0.26)" stroke={VIO} sw={8} />
        <Seg a={F} b={[F[0], 780]} from={t4x} color={INK} w={6} dash="12 10" dur={12} />
        <Seg a={F} b={[F[0], 240]} from={t4x} color={INK} w={6} dash="12 10" dur={12} />
      </Svg>
      {row(230, [[T`\text{EC}=\dfrac{1}{4}\text{AB}`, tQ]], L[1])}
      {row(380, [[T`\text{heights }4:1`, t4x]], L[1])}
      <Ruler split={348} n1={1} n2={4} t1={wf(scene, 1, 'one part')} t2={wf(scene, 1, 'four parts')} end={L[2]} />
      <EqSplit x={1230} y={250} parts={[[T`1+4=5\text{ parts}`, t15]]} end={L[2]} />
      <EqSplit x={1230} y={400} parts={[[T`\text{F is }\dfrac{4}{5}\text{ up}`, t45]]} end={L[2]} />
      {row(210, [[T`\dfrac{4}{5}\times 100`, t45b], [T`=80`, t80]], L[3])}
      {row(430, [[T`\dfrac{1}{2}\times 80=\;?`, tHalf]], L[3])}
      {row(430, [[T`\dfrac{1}{2}\times 80=40`, t40]])}
      <Badge x={1700} y={270} value="40" start={t40} />
      <Confetti x={1700} y={270} start={t40} seed={40} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2].map((i) => at(scene, i));
  const tSl = wf(scene, 2, 'slide'), tSee = wf(scene, 2, 'see you');
  const k = f - tSl;
  const ex = k < 0 ? 520 : 520 + 220 * ease(f, tSl, 36) - 380 * ease(f, tSl + 40, 40);
  const F = fOf(ex), E = E0(ex);
  const t1 = wf(scene, 0, 'two triangles'), t2 = wf(scene, 1, 'bases');
  return (
    <>
      <Svg>
        <Base ex={ex} fFrom={-99} />
        <Poly p={[A, B, F]} from={t1} fill="rgba(12,194,129,0.28)" stroke={GRN} sw={8} />
        <Poly p={[Cc, E, F]} from={t1} fill="rgba(123,97,255,0.26)" stroke={VIO} sw={8} />
        <Seg a={A} b={B} from={t2} color={GRN} w={16} dur={10} />
        <Seg a={E} b={Cc} from={t2 + 14} color={VIO} w={16} dur={10} />
      </Svg>
      {row(250, [[T`\text{same shape}`, t1]], L[1])}
      <Ruler split={420} n1={1} n2={2} t1={wf(scene, 1, 'high')} t2={wf(scene, 1, 'high', 0, 12)} end={L[2]} />
      <SignOff start={tSee} text="Slide E along the top and watch F move. Happy exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  'sol1-area': Sol1Area,
  sol2: Sol2,
  'sol2-area': Sol2Area,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale rectangle with the slanted line, ABF shaded. No answer, no heights, no choices.
export const Thumb: React.FC = () => {
  const ex = 630, F = fOf(ex);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Where’s', 'the', <span key="u" style={{ color: RED }}>crossing?</span>]}>
      <svg width={640} height={560} viewBox="60 140 900 760">
        <polygon points={pts([A, B, F])} fill="rgba(12,194,129,0.30)" />
        <polygon points={pts([A, B, Cc, D])} fill="none" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <line x1={A[0]} y1={A[1]} x2={Cc[0]} y2={Cc[1]} stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <line x1={B[0]} y1={B[1]} x2={ex} y2={240} stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <circle cx={F[0]} cy={F[1]} r={20} fill={INK} />
        <text x={F[0] + 70} y={F[1] + 6} textAnchor="middle" dominantBaseline="central" fontSize={96} fontWeight={900} fill={INK}>F</text>
        <g transform="translate(300 360)">
          <rect x={-120} y={-60} width={240} height={120} rx={60} fill="#fff" stroke={INK} strokeWidth={8} />
          <text textAnchor="middle" dominantBaseline="central" fontSize={92} fontWeight={900} fill={INK}>48</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
