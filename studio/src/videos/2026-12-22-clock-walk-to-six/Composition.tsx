import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, mulberry32 } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { useMemo } from 'react';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-clock-walk-to-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (p: number) => { const q = Math.max(0, Math.min(1, p)); return q * q * (3 - 2 * q); };
// colour per price tag (1,3,5,7,9,11) and per distance (0..6)
const TC = ['#f59f0a', '#3c83f6', '#e0509a', '#0ea5a5', '#92613a', '#475569'];
const DC = ['#21c45d', '#f59f0a', '#3c83f6', '#e0509a', '#0ea5a5', '#92613a', '#475569'];
const tcTex = (i: number, s: string) => T`\textcolor{${TC[i]}}{${s}}`;

// KaTeX, HTML output only: the hidden MathML copy leaked a second superscript in headless renders (shown as X^2 twice).
const Tex: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 56, color = 'inherit' }) => {
  const html = useMemo(() => katex.renderToString(tex, { throwOnError: true, output: 'html' }), [tex]);
  return <span style={{ fontSize: size, color }} dangerouslySetInnerHTML={{ __html: html }} />;
};
// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 120, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

/** Straight horizontal bracket with a label above it. */
const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; label: React.ReactNode }> = ({ x1, x2, y, start, end = INF, color = C.ink, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const xe = lerp(x1, x2, ease(f, start, 14));
  return (
    <>
      <Ov>
        <path d={`M${x1},${y + 16} L${x1},${y} L${xe},${y} M${xe},${y + 16} L${xe},${y}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" opacity={fade(f, start, end)} />
      </Ov>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y - 10, transform: 'translate(-50%, -100%)', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: fade(f, start + 4, end) }}>{label}</div>
    </>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 40 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <Ov>
      <g stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={p}>
        <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
        <line x1={x + r} y1={y - r} x2={x - r} y2={y + r} />
      </g>
    </Ov>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 34 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  return (
    <Ov>
      <path d={`M${x - r},${y} L${x - r * 0.3},${y + r * 0.7} L${x + r},${y - r * 0.8}`} fill="none" stroke={OK} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
    </Ov>
  );
};

/** A hop: arc from a to b. sign +1 bows to the right of travel (below on a left-to-right line), -1 the other way. */
type P = [number, number];
const Hop: React.FC<{ a: P; b: P; sign: 1 | -1; color: string; start: number; end?: number; bulge?: number; dashed?: boolean; label?: React.ReactNode; labelStart?: number; trimA?: number; trimB?: number; w?: number; lx?: number; ly?: number }> = ({
  a, b, sign, color, start, end = INF, bulge = 55, dashed = false, label, labelStart, trimA = 48, trimB = 50, w = 9, lx = 0, ly = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const u: P = [dx / len, dy / len];
  const perp: P = [-u[1] * sign, u[0] * sign];
  const mid: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ctrl: P = [mid[0] + perp[0] * 2 * bulge, mid[1] + perp[1] * 2 * bulge];
  const p0: P = [a[0] + u[0] * trimA, a[1] + u[1] * trimA];
  const p1: P = [b[0] - u[0] * trimB, b[1] - u[1] * trimB];
  const p = ease(f, start, 18);
  const ang = Math.atan2(p1[1] - ctrl[1], p1[0] - ctrl[0]);
  const head = 28;
  const h1: P = [p1[0] + head * Math.cos(ang + 2.7), p1[1] + head * Math.sin(ang + 2.7)];
  const h2: P = [p1[0] + head * Math.cos(ang - 2.7), p1[1] + head * Math.sin(ang - 2.7)];
  const apex: P = [mid[0] + perp[0] * bulge + lx, mid[1] + perp[1] * bulge + ly];
  const ls = labelStart ?? INF;
  return (
    <>
      <Ov>
        <g opacity={fade(f, start, end)}>
          <path d={`M${p0[0]},${p0[1]} Q${ctrl[0]},${ctrl[1]} ${p1[0]},${p1[1]}`} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dashed ? '0.03 0.025' : '1'} strokeDashoffset={dashed ? 0 : 1 - p} opacity={dashed ? p : 1} />
          {p > 0.85 && <polygon points={`${p1[0]},${p1[1]} ${h1[0]},${h1[1]} ${h2[0]},${h2[1]}`} fill={color} />}
        </g>
      </Ov>
      {f >= ls && label && (
        <div style={{ position: 'absolute', left: apex[0], top: apex[1], transform: `translate(-50%, -50%) scale(${pop(f, ls)})`, background: 'rgba(246,247,251,0.94)', borderRadius: 14, padding: '0 10px', whiteSpace: 'nowrap', opacity: fade(f, ls, end) }}>
          <Tex tex={String(label)} size={48} color={color} />
        </div>
      )}
    </>
  );
};


// ---------- the shared clock ----------
const CX = 560, CY = 470, CR = 270, LR = 332;
const KP = (k: number, r = CR): P => [CX + r * Math.sin((k * Math.PI) / 6), CY - r * Math.cos((k * Math.PI) / 6)];
const num = (k: number) => (((k % 12) + 12) % 12 === 0 ? 12 : ((k % 12) + 12) % 12);
const mod12 = (x: number) => ((x % 12) + 12) % 12;

type RingSpec = { k: number; start: number; end?: number };
const ClockBase: React.FC<{ rings?: RingSpec[]; op?: number; ringOp?: number }> = ({ rings = [], op = 1, ringOp = 1 }) => {
  const f = useCurrentFrame();
  const lit = (k: number) => rings.some((r) => r.k === k && f >= r.start && f < (r.end ?? INF));
  return (
    <div style={{ opacity: op }}>
      <Ov>
        <circle cx={CX} cy={CY} r={CR} fill="#fff" stroke="#dfe3ee" strokeWidth={8} />
        {Array.from({ length: 12 }, (_, k) => {
          const [x, y] = KP(k);
          return <circle key={k} cx={x} cy={y} r={13} fill="#c4cada" />;
        })}
        {rings.map((r, i) => {
          if (f < r.start || f >= (r.end ?? INF)) return null;
          const [x, y] = KP(r.k);
          const pulse = 1 + 0.05 * Math.sin((f - r.start) / 6);
          return <circle key={i} cx={x} cy={y} r={34 * pop(f, r.start) * pulse} fill="none" stroke={OK} strokeWidth={9} opacity={ringOp * fade(f, r.start, r.end ?? INF)} />;
        })}
      </Ov>
      {Array.from({ length: 12 }, (_, k) => {
        const [x, y] = KP(k, LR);
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', fontSize: 54, fontWeight: 800, color: lit(k) ? OK : C.ink, whiteSpace: 'nowrap' }}>{num(k)}</div>
        );
      })}
    </div>
  );
};

const Token: React.FC<{ x: number; y: number; o?: number; r?: number; start?: number }> = ({ x, y, o = 1, r = 26, start = -99 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = start < 0 ? 1 : pop(f, start);
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: VIO, border: '4px solid #fff', boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(60,40,160,0.35)', opacity: o, transform: `scale(${s})` }} />;
};

/** token position hopping dot to dot along `seq` (clock indices 0..11). */
const walkAt = (f: number, start: number, seq: number[], step = 14, dur = 8): P => {
  if (f < start) return KP(seq[0]);
  const i = Math.max(0, Math.min(seq.length - 2, Math.floor((f - start) / step)));
  const p = sm((f - start - i * step) / dur);
  const a = KP(seq[i]), b = KP(seq[i + 1]);
  return [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];
};
const hopsDone = (f: number, start: number, n: number, step = 14, dur = 8) => (f < start + dur ? 0 : Math.min(n, Math.floor((f - start - dur) / step) + 1));

const stepsToSeq = (steps: string, from = 0): number[] => {
  const out = [from];
  let x = 0;
  for (const s of steps) { x += s === '+' ? 1 : -1; out.push(mod12(from + x)); }
  return out;
};
const SEQ8 = [0, 11, 0, 1, 2, 3, 4, 5, 6]; // demo walk: 8 moves (a visible retreat to 11 first), first reaches 6 at the end
const GHOST = stepsToSeq('++-++-----' + '-+--+--+--'); // seeded wiggly average-looking trip (20 moves), ends at 6

/** chord path through clock dots, drawn segment by segment (`step` frames apart). wiggle = seeded sideways bulge. */
const Trail: React.FC<{ seq: number[]; color: string; start: number; end?: number; step?: number; w?: number; op?: number; wiggle?: number; seed?: number; dash?: string; r?: number }> = ({
  seq, color, start, end = INF, step = 6, w = 10, op = 1, wiggle = 0, seed = 7, dash, r = CR,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const rnd = mulberry32(seed);
  return (
    <Ov>
      <g opacity={op * fade(f, start, end)}>
        {seq.slice(0, -1).map((k, i) => {
          const a = KP(k, r), b = KP(seq[i + 1], r);
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
          const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
          const bulge = wiggle * (rnd() * 2 - 1) * 1.6 + (wiggle ? (i % 2 ? 1 : -1) * wiggle * 0.5 : 0);
          const cx = mx - (dy / len) * bulge, cy = my + (dx / len) * bulge;
          const p = ease(f, start + i * step, 8);
          if (p <= 0) return null;
          return <path key={i} d={`M${a[0]},${a[1]} Q${cx},${cy} ${b[0]},${b[1]}`} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ?? '1'} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} />;
        })}
      </g>
    </Ov>
  );
};

/** straight arrow a -> b (optionally bent through control point c). */
const Arrow: React.FC<{ a: P; b: P; c?: P; color: string; start: number; end?: number; w?: number; head?: number; trimA?: number; trimB?: number }> = ({ a, b, c, color, start, end = INF, w = 9, head = 26, trimA = 0, trimB = 0 }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const ref = c ?? b;
  const d0 = Math.hypot(ref[0] - a[0], ref[1] - a[1]) || 1;
  const p0: P = [a[0] + ((ref[0] - a[0]) / d0) * trimA, a[1] + ((ref[1] - a[1]) / d0) * trimA];
  const ref2 = c ?? a;
  const d1 = Math.hypot(b[0] - ref2[0], b[1] - ref2[1]) || 1;
  const p1: P = [b[0] - ((b[0] - ref2[0]) / d1) * trimB, b[1] - ((b[1] - ref2[1]) / d1) * trimB];
  const p = ease(f, start, 16);
  const ang = Math.atan2(p1[1] - ref2[1], p1[0] - ref2[0]);
  const h1: P = [p1[0] - head * Math.cos(ang - 0.45), p1[1] - head * Math.sin(ang - 0.45)];
  const h2: P = [p1[0] - head * Math.cos(ang + 0.45), p1[1] - head * Math.sin(ang + 0.45)];
  const dpath = c ? `M${p0[0]},${p0[1]} Q${c[0]},${c[1]} ${p1[0]},${p1[1]}` : `M${p0[0]},${p0[1]} L${p1[0]},${p1[1]}`;
  return (
    <Ov>
      <g opacity={fade(f, start, end)}>
        <path d={dpath} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - p} />
        {p > 0.85 && <polygon points={`${p1[0]},${p1[1]} ${h1[0]},${h1[1]} ${h2[0]},${h2[1]}`} fill={color} />}
      </g>
    </Ov>
  );
};

// ---------- question card + choices ----------
const CARD_X = 1000, CARD_W = 880;
const QCard: React.FC<{ t: number[]; mk1?: number; mk2?: number; variant?: boolean; mk3?: number }> = ({ t, mk1 = INF, mk2 = INF, variant = false, mk3 = INF }) => {
  const f = useCurrentFrame();
  const row = (top: number, st: number, content: React.ReactNode) => (
    <div style={{ position: 'absolute', left: CARD_X + 44, top, whiteSpace: 'nowrap', fontSize: 44, fontWeight: 700, lineHeight: 1.25, ...fadeUp(f, st, 10) }}>{content}</div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: CARD_X, top: 100, width: CARD_W, height: variant ? 330 : 450, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t[0] - 4, 10) }} />
      {row(128, t[0], <>A token starts on the <b>12</b>.</>)}
      {!variant ? (
        <>
          {row(196, t[1], <>Each move: a random neighbour,</>)}
          {row(250, t[1] + 6, <>each with chance <Tex tex={T`\dfrac12`} size={52} />.</>)}
          {row(380, t[2], <>What is the <Mark on={mk1}>expected</Mark> number of</>)}
          {row(440, t[2] + 4, <>moves until it <Mark on={mk2}>first reaches 6</Mark>?</>)}
        </>
      ) : (
        <>
          {row(196, t[1], <>Same clock, same random moves.</>)}
          {row(276, t[2], <>Expected moves until it</>)}
          {row(336, t[2] + 4, <>first reaches <Mark on={mk3}>3</Mark>?</>)}
        </>
      )}
    </>
  );
};

const VALS = ['6', '12', '24', '36', '72'];
const ChoiceRow: React.FC<{ x: number; y: number; starts: number[]; lit?: number; litStart?: number; size?: number }> = ({ x, y, starts, lit = -1, litStart = INF, size = 44 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {VALS.map((v, i) => {
        const on = i === lit && f >= litStart;
        const p = on ? ease(f, litStart, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: on ? '0 6px 22px rgba(33,196,93,0.45)' : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ color: on ? '#d6f8e1' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

/** pause-card scenes: scaled countdown under the card */
const PauseCount: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: `${CX}px ${CY + 10}px` }}>
    <Countdown scene={scene} seconds={5} x={CX} y={CY + 10} tick={TICK} />
  </div>
);

// ---------- the ladder ----------
const LX1 = 1250, LX2 = 1650, TAGX = 1730;
const ry = (d: number) => 800 - 105 * d;
const RUNGS: Record<'six' | 'three', number[][]> = {
  six: [[6], [5, 7], [4, 8], [3, 9], [2, 10], [1, 11], [12]],
  three: [[3], [2, 4], [1, 5], [12, 6], [11, 7], [10, 8], [9]],
};
const chipX = (d: number, i: number, n: number) => (n === 1 ? 1450 : 1400 + 100 * i);
const gapVal = (g: number) => 13 - 2 * g; // price between rung g and rung g-1
const gapY = (g: number) => (ry(g) + ry(g - 1)) / 2;

/** token on the ladder: keys = [frame, rung] */
const ladY = (f: number, keys: [number, number][]) => {
  let d = keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, d0] = keys[i], [f1, d1] = keys[i + 1];
    if (f >= f1) d = d1;
    else if (f > f0) { d = lerp(d0, d1, sm((f - f0) / (f1 - f0))); break; }
    else break;
  }
  return ry(d) - 34;
};
const LadderToken: React.FC<{ keys: [number, number][]; start?: number }> = ({ keys, start = -99 }) => {
  const f = useCurrentFrame();
  return <Token x={1300} y={ladY(f, keys)} start={start} />;
};

type TagSpec = { start: number; end?: number; text?: string; color?: string; pulse?: number[]; glow?: boolean; glowFrom?: number };
const Ladder: React.FC<{ kind?: 'six' | 'three'; t0?: number; fly?: boolean; rungStart?: (d: number) => number; chipStart?: (d: number) => number; tags?: Record<number, TagSpec | TagSpec[]>; showLabels?: boolean; op?: number; boxChips?: number[]; boxStart?: number }> = ({
  kind = 'six', t0 = -99, fly = false, rungStart, chipStart, tags = {}, showLabels = true, op = 1, boxChips = [], boxStart = INF,
}) => {
  const f = useCurrentFrame();
  const rs = rungStart ?? ((d: number) => t0 + d * 7);
  const cs = chipStart ?? ((d: number) => t0 + d * 7 + 4);
  const rungs = RUNGS[kind];
  return (
    <div style={{ opacity: op }}>
      <Ov>
        {rungs.map((_, d) => {
          const p = ease(f, rs(d), 12);
          if (p <= 0) return null;
          return (
            <line key={d} x1={LX1} y1={ry(d)} x2={LX1 + (LX2 - LX1) * p} y2={ry(d)} stroke={d === 0 ? OK : '#9aa2b4'} strokeWidth={d === 0 ? 11 : 8} strokeLinecap="round" />
          );
        })}
        {boxChips.length > 0 && f >= boxStart && (
          <rect x={1340} y={ry(1) - 72} width={230} height={86} rx={20} fill="none" stroke={OK} strokeWidth={7} opacity={ease(f, boxStart, 12) * (0.65 + 0.35 * Math.sin((f - boxStart) / 5))} />
        )}
      </Ov>
      {rungs.map((nums, d) => {
        const show = showLabels && f >= rs(d);
        return (
          <div key={d}>
            {show && (
              <div style={{ position: 'absolute', right: 1920 - 1225, top: ry(d) - 28, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: ease(f, rs(d), 10) }}>
                distance <span style={{ color: DC[d] }}>{d}</span>
              </div>
            )}
            {nums.map((n, i) => {
              const s0 = cs(d);
              if (f < s0) return null;
              const tx = chipX(d, i, nums.length), tyc = ry(d) - 34;
              const [fx, fy] = KP(mod12(n), LR);
              const p = fly ? sm((f - s0) / 24) : 1;
              const x = fly ? lerp(fx, tx, p) : tx, y = fly ? lerp(fy, tyc, p) : tyc;
              const tgt = d === 0;
              return (
                <div key={n} style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${fly ? 1 : pop(f, s0)})`, background: '#fff', border: `4px solid ${tgt ? OK : DC[d]}`, borderRadius: 18, minWidth: 60, textAlign: 'center', padding: '0 10px', fontSize: 48, fontWeight: 900, color: tgt ? OK : C.ink, opacity: fly ? Math.min(1, (f - s0) / 5 + 0.15) : 1, boxShadow: '0 3px 10px rgba(30,40,80,0.1)', lineHeight: 1.2 }}>{n}</div>
              );
            })}
          </div>
        );
      })}
      {Object.entries(tags).flatMap(([gs, tgs]) => (Array.isArray(tgs) ? tgs : [tgs]).map((tg, j) => [gs + '-' + j, Number(gs), tg] as [string, number, TagSpec])).map(([key, g, tg]) => {
        if (f < tg.start || f >= (tg.end ?? INF)) return null;
        const v = gapVal(g);
        const col = tg.color ?? TC[(v - 1) / 2];
        const pul = (tg.pulse ?? []).reduce((m, ps) => Math.max(m, f >= ps && f < ps + 20 ? Math.sin(((f - ps) / 20) * Math.PI) : 0), 0);
        return (
          <div key={key} style={{ position: 'absolute', left: TAGX, top: gapY(g), transform: `translate(-50%,-50%) scale(${pop(f, tg.start) * (1 + 0.45 * pul)})`, opacity: fade(f, tg.start, tg.end ?? INF), whiteSpace: 'nowrap' }}>
            {f >= (tg.glow ? tg.start : tg.glowFrom ?? INF) && <div style={{ position: 'absolute', left: '50%', top: '50%', width: 110, height: 110, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: 'rgba(33,196,93,0.28)', boxShadow: `0 0 ${18 + 14 * Math.sin((f - tg.start) / 5)}px rgba(33,196,93,0.7)` }} />}
            <div style={{ position: 'relative', fontSize: 62, fontWeight: 900, color: col, textShadow: pul > 0 ? `0 0 ${20 * pul}px ${col}` : 'none' }}>{tg.text ?? v}</div>
          </div>
        );
      })}
    </div>
  );
};

const distOf = (k: number) => (k === 0 ? 6 : Math.abs(6 - k));
const DistTag: React.FC<{ k: number; start: number; end?: number; d?: number; op?: number }> = ({ k, start, end = INF, d, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const dd = d ?? distOf(k);
  const [x, y] = KP(k, 200);
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${pop(f, start)})`, fontSize: 64, fontWeight: 900, color: DC[dd], opacity: op * fade(f, start, end) }}>{dd}</div>;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; op?: number }> = ({ x, y, w, start, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <Ov>
      <line x1={x - w / 2} y1={y + 40} x2={x - w / 2 + w * ease(f, start, 12)} y2={y - 40} stroke={C.ink} strokeWidth={12} strokeLinecap="round" opacity={op} />
    </Ov>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const chipT = S(0, 0.3), strikeT = S(0, 0.55);
  const dim = 1 - 0.55 * ease(f, strikeT + 6, 10);
  return (
    <>
      <ClockBase rings={[{ k: 6, start: S(0, 0.25) }]} />
      <Trail seq={[0, 1, 2, 3, 4, 5, 6]} color={OK} start={S(1, 0.05)} step={5} w={16} op={0.5} />
      <Trail seq={[0, 11, 10, 9, 8, 7, 6]} color={OK} start={S(1, 0.05)} step={5} w={16} op={0.5} />
      <Trail seq={GHOST} color={VIO} start={S(1, 0.4)} step={3} w={9} op={0.6} wiggle={34} seed={11} r={CR} />
      <Token {...pos(KP(0))} />
      {f >= chipT && (
        <div style={{ position: 'absolute', left: 1400, top: 260, transform: `translate(-50%, -50%) scale(${pop(f, chipT)})`, background: RED, color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 84, fontWeight: 900, opacity: dim, whiteSpace: 'nowrap' }}>6 moves?</div>
      )}
      <Strike x={1400} y={260} w={380} start={strikeT} op={dim} />
      <Pill x={1400} y={430} center start={S(1, 0.1)} color={OK} size={52} soft>fastest trip: 6 moves</Pill>
      <Pill x={1400} y={560} center start={S(1, 0.55)} color={VIO} size={52} soft>average trip = ?</Pill>
    </>
  );
};
const pos = (p: P) => ({ x: p[0], y: p[1] });

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const starts = [0, 1, 2, 3, 4].map(() => S(0, 0.02));
  return (
    <>
      <ClockBase rings={[{ k: 6, start: -99 }]} />
      <Arrow a={KP(0)} b={KP(1)} c={[KP(0.5, 232)[0], KP(0.5, 232)[1]]} color={GRN} start={S(1, 0.35)} trimA={32} trimB={34} w={8} />
      <Arrow a={KP(0)} b={KP(11)} c={[KP(11.5, 232)[0], KP(11.5, 232)[1]]} color={GRN} start={S(1, 0.4)} trimA={32} trimB={34} w={8} />
      <Eq x={KP(0.55, 175)[0]} y={KP(0.55, 175)[1] - 36} center tex={T`\dfrac12`} start={S(1, 0.5)} size={56} color={GRN} />
      <Eq x={KP(11.45, 175)[0]} y={KP(11.45, 175)[1] - 36} center tex={T`\dfrac12`} start={S(1, 0.55)} size={56} color={GRN} />
      <Token {...pos(KP(0))} start={S(0, 0.45)} />
      <QCard t={[S(0, 0.02), S(0, 0.02), S(0, 0.02)]} mk1={S(2, 0.3)} mk2={S(2, 0.6)} />
      <ChoiceRow x={1000} y={580} starts={starts} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const w0 = S(0, 0.05), STEP = 12;
  const p = walkAt(f, w0, SEQ8, STEP, 8);
  const done = hopsDone(f, w0, 8, STEP, 8);
  return (
    <>
      <ClockBase rings={[{ k: 6, start: -99 }]} />
      <Trail seq={SEQ8} color={VIO} start={w0} step={STEP} w={9} op={0.55} />
      <Trail seq={[11, 0]} color={VIO} start={w0 + STEP} step={STEP} w={9} op={0.9} wiggle={44} seed={5} />
      <Token {...pos(p)} />
      <Label x={1000} y={170} start={S(0, 0.05)} size={52} color={C.muted}>moves so far</Label>
      <div style={{ position: 'absolute', left: 1000, top: 250, display: 'flex', gap: 14, opacity: ease(f, S(0, 0.05), 10) }}>
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} style={{ width: 54, height: 54, borderRadius: '50%', boxSizing: 'border-box', border: `5px solid ${i < done ? VIO : '#d5d9e6'}`, background: i < done ? VIO : '#fff' }} />
        ))}
      </div>
      <Pill x={1000} y={340} start={S(0, 0.86)} color={VIO} size={52}>this try: {8} moves</Pill>
      <Pill x={1440} y={500} center start={S(1, 0.1)} color={OK} size={46} soft>goal: average # of moves until first at 6</Pill>
      <Pill x={1440} y={640} center start={S(2, 0.2)} color={VIO} size={50} soft>expected = long-run average</Pill>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <ClockBase rings={[{ k: 6, start: -99 }]} />
    <Token {...pos(KP(0))} />
    <QCard t={[-99, -99, -99]} />
    <ChoiceRow x={1000} y={580} starts={[-99, -99, -99, -99, -99]} />
    <PauseCount scene={scene} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <ClockBase rings={[{ k: 3, start: -99 }]} />
    <Token {...pos(KP(0))} />
    <QCard variant t={[-99, -99, -99]} />
    <PauseCount scene={scene} />
  </>
);

// ---------- sol1-fold ----------
const Sol1Fold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const foldT = S(3, 0.05);
  const clockOp = 1 - 0.72 * ease(f, foldT, 20);
  const tokKeys = S(4, 0.2);
  const k = sm((f - tokKeys) / 26);
  const tok: P = [lerp(KP(0)[0], 1300, k), lerp(KP(0)[1], ry(6) - 34, k)];
  return (
    <>
      <ClockBase rings={[{ k: 6, start: -99 }]} op={clockOp} />
      <div style={{ opacity: clockOp }}>
        <DistTag k={5} start={S(1, 0.12)} /><DistTag k={7} start={S(1, 0.16)} />
        <DistTag k={4} start={S(1, 0.55)} /><DistTag k={8} start={S(1, 0.59)} />
        <DistTag k={6} start={S(2, 0.08)} />
        <DistTag k={3} start={S(2, 0.22)} /><DistTag k={9} start={S(2, 0.25)} />
        <DistTag k={2} start={S(2, 0.4)} /><DistTag k={10} start={S(2, 0.43)} />
        <DistTag k={1} start={S(2, 0.58)} /><DistTag k={11} start={S(2, 0.61)} />
        <DistTag k={0} start={S(2, 0.78)} />
      </div>
      <Win from={S(0, 0.3)} to={foldT}>
        <Pill x={1440} y={250} center start={S(0, 0.3)} color={VIO} size={54} soft>what really matters?</Pill>
      </Win>
      <Win from={S(2, 0.3)} to={foldT}>
        <Pill x={1440} y={400} center start={S(2, 0.3)} color={OK} size={50} soft>only the distance to 6</Pill>
      </Win>
      <Ladder t0={foldT} fly />
      <Token {...pos(f < tokKeys ? KP(0) : tok)} />
    </>
  );
};

const LAD_TOP = [[-99, 6]] as [number, number][];
// ---------- sol1-price ----------
const Sol1Price: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const keys: [number, number][] = [[-99, 6], [S(1, 0.7), 6], [S(1, 0.9), 5], [S(3, 0.15), 5], [S(3, 0.4), 6], [S(3, 0.7), 6], [S(3, 0.92), 5]];
  const tag3 = S(5, 0.75);
  const l2End = S(4, 0.0);
  const tags: Record<number, TagSpec[]> = {
    6: [{ start: S(0, 0.6), end: S(1, 0.3), text: '?', color: C.muted }, { start: S(1, 0.3), text: '1', color: TC[0] }],
    5: [{ start: S(2, 0.1), end: tag3, text: 'P', color: VIO }, { start: tag3, text: '3', color: TC[1] }],
  };
  return (
    <>
      <Label x={100} y={125} start={S(0, 0.05)} size={46} color={C.ink} weight={800}>price = avg moves to go 1 rung lower</Label>
      <Ladder tags={tags} />
      {/* L1: both moves from the top go down */}
      <Arrow a={[1340, ry(6) + 6]} b={[1340, ry(5) - 6]} color={GRN} start={S(1, 0.12)} end={S(2, 0)} w={9} />
      <Arrow a={[1600, ry(6) + 6]} b={[1600, ry(5) - 6]} color={GRN} start={S(1, 0.2)} end={S(2, 0)} w={9} />
      <Label x={100} y={240} start={S(1, 0.1)} end={S(2, 0)} size={50} color={GRN}>both moves go down</Label>
      <Label x={100} y={320} start={S(1, 0.55)} end={S(2, 0)} size={50} color={C.ink}>top rung: exactly 1 move</Label>
      {/* L2: on rung 5 */}
      <Arrow a={[1600, ry(5) + 8]} b={[1600, ry(4) - 8]} color={OK} start={S(2, 0.15)} end={l2End} w={9} />
      <Arrow a={[1600, ry(5) - 8]} b={[1600, ry(6) + 8]} color={RED} start={S(2, 0.5)} end={l2End} w={9} />
      <Eq x={1625} y={gapY(5) - 46} tex={T`\dfrac12`} start={S(2, 0.2)} end={l2End} size={56} color={OK} />
      <Eq x={1625} y={gapY(6) - 46} tex={T`\dfrac12`} start={S(2, 0.55)} end={l2End} size={56} color={RED} />
      <Label x={100} y={240} start={S(2, 0.2)} end={S(3, 0)} size={50} color={OK}>half: step down</Label>
      <Label x={100} y={320} start={S(2, 0.55)} end={S(3, 0)} size={50} color={RED}>half: slip back up</Label>
      {/* L3: the slip path */}
      <Arrow a={[1600, ry(5) - 8]} b={[1600, ry(6) + 8]} color={RED} start={S(3, 0.12)} end={S(4, 0)} w={9} />
      <Label x={100} y={240} start={S(3, 0.2)} end={S(4, 0)} size={50} color={RED}>slip: 1 move up</Label>
      <Label x={100} y={320} start={S(3, 0.55)} end={S(4, 0)} size={50} color={VIO}>then pay P again</Label>
      {/* L4/L5: rows */}
      <Eq x={100} y={230} tex={T`P = 1 + \dfrac12(1+P)`} start={S(4, 0.2)} size={66} />
      <Eq x={100} y={410} tex={T`2P = 2 + 1 + P`} start={S(5, 0.08)} size={66} />
      <Eq x={100} y={510} tex={T`2P = 3 + P`} start={S(5, 0.3)} size={66} />
      <Eq x={100} y={610} tex={T`P = 3`} start={S(5, 0.55)} size={72} color={TC[1]} />
      <LadderToken keys={keys} />
    </>
  );
};

// ---------- sol1-pattern ----------
const GAPS_DOWN = [6, 5, 4, 3, 2, 1];
const Sol1Pattern: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const tagT = [0.48, 0.6, 0.7, 0.79, 0.87, 0.94].map((t) => S(3, t));
  // L4: token steps down, each tag pulses when paid
  const keys: [number, number][] = [[-99, 6]];
  const pulses: number[] = [];
  for (let i = 0; i < 6; i++) {
    const a = S(4, 0.04 + 0.155 * i), b = S(4, 0.04 + 0.155 * i + 0.11);
    keys.push([a, 6 - i], [b, 5 - i]);
    pulses.push(b);
  }
  const tags: Record<number, TagSpec> = {};
  GAPS_DOWN.forEach((g, i) => { tags[g] = { start: tagT[i], pulse: [pulses[i]] }; });
  const row = (
    <div style={{ position: 'absolute', left: 100, top: 118, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, S(5, 0.08), 12) }}>
      <Tex tex={`${tcTex(0, '1')}+${tcTex(1, '3')}+${tcTex(2, '5')}+${tcTex(3, '7')}+${tcTex(4, '9')}+${tcTex(5, '11')}=`} size={54} />
      <span style={{ fontSize: 64, fontWeight: 900, color: OK, opacity: ease(f, S(5, 0.86), 6), transform: `scale(${f >= S(5, 0.86) ? pop(f, S(5, 0.86)) : 0})` }}>36</span>
    </div>
  );
  const CELL = 76, GX = 120, GY = 215;
  const layerT = (k: number) => S(6, 0.04 + 0.13 * (k - 1));
  const cells: React.ReactNode[] = [];
  for (let r = 1; r <= 6; r++) for (let c = 1; c <= 6; c++) {
    const k = Math.max(r, c);
    cells.push(
      <div key={`${r}-${c}`} style={{ position: 'absolute', left: GX + (c - 1) * CELL, top: GY + (r - 1) * CELL, width: CELL - 4, height: CELL - 4, borderRadius: 10, background: TC[k - 1], opacity: ease(f, layerT(k) + (c === k ? r : 7 - c) * 1.2, 8), transform: `scale(${0.8 + 0.2 * ease(f, layerT(k), 8)})` }} />,
    );
  }
  return (
    <>
      <Ladder tags={tags} />
      <LadderToken keys={keys} />
      {/* L1 mini diagram */}
      <Win from={S(1, 0.05)} to={S(2, 0)}>
        <Ov>
          <line x1={150} y1={250} x2={700} y2={250} stroke="#9aa2b4" strokeWidth={8} strokeLinecap="round" />
          <line x1={150} y1={470} x2={700} y2={470} stroke="#9aa2b4" strokeWidth={8} strokeLinecap="round" />
        </Ov>
        <Label x={730} y={222} start={S(1, 0.05)} size={48} color={C.muted}>rung above</Label>
        <Label x={730} y={442} start={S(1, 0.05)} size={48} color={C.muted}>this rung</Label>
      </Win>
      <Arrow a={[200, 462]} b={[200, 258]} color={RED} start={S(1, 0.2)} end={S(2, 0)} w={9} />
      <Label x={225} y={330} start={S(1, 0.3)} end={S(2, 0)} size={48} color={RED}>price above</Label>
      <Arrow a={[520, 258]} b={[520, 462]} color={VIO} start={S(1, 0.6)} end={S(2, 0)} w={9} />
      <Label x={545} y={330} start={S(1, 0.7)} end={S(2, 0)} size={48} color={VIO}>this price again</Label>
      {/* L2 rows */}
      <Eq x={100} y={200} tex={T`P_d = 1 + \dfrac12\left(P_{d+1}+P_d\right)`} start={S(2, 0.25)} end={S(5, 0)} size={60} />
      <Eq x={100} y={360} tex={T`2P_d = 2 + P_{d+1} + P_d`} start={S(2, 0.45)} end={S(5, 0)} size={60} />
      <Eq x={100} y={450} tex={T`P_d = P_{d+1} + 2`} start={S(2, 0.65)} end={S(5, 0)} size={68} color={VIO} />
      {/* L5 row, L6 squares */}
      {f >= S(5, 0.08) && row}
      <Win from={S(6, 0.0)}>
        {cells}
        <Label x={GX + 3 * CELL} y={GY + 6 * CELL + 6} center start={S(6, 0.8)} size={64} color={C.ink} weight={900}>6 × 6</Label>
      </Win>
      <Badge x={860} y={420} value="36" start={S(7, 0.22)} r={100} />
      <Win from={S(7, 0.15)}>
        <ChoiceRow x={100} y={778} starts={[-99, -99, -99, -99, -99]} lit={3} litStart={S(7, 0.8)} size={40} />
      </Win>
      <Chime start={S(7, 0.9)} />
    </>
  );
};

// ---------- sol2 ----------
const XV = (v: number) => 1420 + 70 * v;
const XY = 250;
const fmtX = (v: number) => (v < 0 ? `−${-v}` : `${v}`);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const steps = '++---';
  const xs = [0, 1, 2, 1, 0, -1];
  const seq = stepsToSeq(steps);
  const w0 = S(1, 0.12), STEP = 24;
  const inL1 = f >= w0 && f < S(2, 0);
  const cp = inL1 ? walkAt(f, w0, seq, STEP, 10) : f >= S(2, 0) ? KP(0) : KP(0);
  const i = Math.max(0, Math.min(4, Math.floor((f - w0) / STEP)));
  const pp = sm((f - w0 - i * STEP) / 10);
  const xv = f >= S(2, 0) ? 0 : f < w0 ? 0 : lerp(xs[i], xs[i + 1], pp);
  const endGlow = (ph: number) => 0.6 + 0.4 * Math.sin((f - S(2, 0.1)) / 4 + ph);
  const lit = f >= S(2, 0.1);
  const lineOp = ease(f, S(0, 0.3), 14);
  return (
    <>
      <ClockBase rings={[{ k: 6, start: -99 }]} />
      <Win from={S(8, 0.3)}>
        <Trail seq={[0, 1, 2, 3, 4, 5, 6]} color={BLU} start={S(8, 0.3)} step={5} w={14} op={0.7} dash="22 14" />
        <Trail seq={[0, 11, 10, 9, 8, 7, 6]} color={AMB} start={S(8, 0.35)} step={5} w={14} op={0.7} dash="22 14" />
        <Label x={KP(3, 150)[0] - 20} y={KP(3, 150)[1] - 30} center start={S(8, 0.5)} size={50} color={BLU} weight={900}>6 steps</Label>
        <Label x={KP(9, 150)[0] + 20} y={KP(9, 150)[1] - 30} center start={S(8, 0.5)} size={50} color={AMB} weight={900}>6 steps</Label>
      </Win>
      <Token {...pos(cp)} />
      {/* X line */}
      <div style={{ opacity: lineOp }}>
        <Ov>
          <line x1={XV(-6) - 20} y1={XY} x2={XV(6) + 20} y2={XY} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
          {Array.from({ length: 13 }, (_, j) => j - 6).map((v) => (
            <line key={v} x1={XV(v)} y1={XY - 14} x2={XV(v)} y2={XY + 14} stroke={Math.abs(v) === 6 ? OK : C.muted} strokeWidth={6} strokeLinecap="round" />
          ))}
        </Ov>
        {[-6, -4, -2, 0, 2, 4, 6].map((v) => (
          <div key={v} style={{ position: 'absolute', left: XV(v), top: XY + 26, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: Math.abs(v) === 6 ? OK : C.muted, whiteSpace: 'nowrap' }}>{fmtX(v)}</div>
        ))}
        <div style={{ position: 'absolute', left: XV(0), top: XY + 62, transform: 'translateX(-50%)', fontSize: 44, fontWeight: 800, color: VIO, opacity: 1 - ease(f, S(5, 0), 8) }}>= the 12</div>
        {[-6, 6].map((v) => (
          <div key={v} style={{ position: 'absolute', left: XV(v), top: XY - 112, transform: `translateX(-50%) scale(${lit ? 1 + 0.12 * endGlow(0) : 1})`, background: lit ? OK : '#fff', color: lit ? '#fff' : OK, border: `5px solid ${OK}`, borderRadius: 999, padding: '0 26px', fontSize: 52, fontWeight: 900, boxShadow: lit ? `0 0 ${14 + 14 * endGlow(0)}px rgba(33,196,93,0.65)` : 'none' }}>6</div>
        ))}
      </div>
      <Win from={S(0, 0.5)}><Token x={XV(xv)} y={XY} r={22} /></Win>
      {/* L1 +1 / -1 */}
      {steps.split('').map((s, j) => {
        const a = w0 + j * STEP;
        if (f < a || f >= a + STEP) return null;
        return <Label key={j} x={(XV(xs[j]) + XV(xs[j + 1])) / 2} y={XY - 100} center start={a} end={a + STEP} size={54} color={s === '+' ? BLU : AMB} weight={900}>{s === '+' ? '+1' : '−1'}</Label>;
      })}
      <Label x={1000} y={430} start={S(1, 0.05)} end={S(2, 0)} size={48} color={C.muted}>clockwise: +1 · other way: −1</Label>
      {/* L3, L4 */}
      <Win from={S(3, 0.1)} to={S(5, 0.05)}>
        <div style={{ position: 'absolute', left: 1260, top: 400, width: 360, height: 120, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, ...fadeUp(f, S(3, 0.1), 10) }}>
          <Tex tex={T`X^2 = 0`} size={72} color={VIO} />
        </div>
      </Win>
      <Arrow a={[1380, 530]} b={[1200, 610]} color={BLU} start={S(4, 0.4)} end={S(5, 0.05)} trimB={10} />
      <Arrow a={[1500, 530]} b={[1690, 610]} color={AMB} start={S(4, 0.5)} end={S(5, 0.05)} trimB={10} />
      <Eq x={1060} y={610} tex={T`(X-1)^2`} start={S(4, 0.45)} end={S(5, 0.05)} size={64} color={AMB} />
      <Eq x={1560} y={610} tex={T`(X+1)^2`} start={S(4, 0.55)} end={S(5, 0.05)} size={64} color={BLU} />
      {/* L5 */}
      <Eq x={1440} y={345} center tex={T`\dfrac{(X+1)^2+(X-1)^2}{2}`} start={S(5, 0.08)} end={S(6, 0)} size={52} />
      <Eq x={1440} y={500} center tex={T`=\dfrac{2X^2+2}{2}`} start={S(5, 0.3)} end={S(6, 0)} size={52} />
      <Eq x={1440} y={655} center tex={T`=X^2+1`} start={S(5, 0.5)} end={S(6, 0)} size={60} color={VIO} />
      <Pill x={1440} y={775} center start={S(5, 0.72)} end={S(6, 0)} color={OK} size={46}>+1 per move on average</Pill>
      {/* L6 */}
      <Eq x={1200} y={400} center tex={T`(-6)^2=36`} start={S(6, 0.2)} end={S(7, 0)} size={60} color={OK} />
      <Eq x={1700} y={400} center tex={T`6^2=36`} start={S(6, 0.4)} end={S(7, 0)} size={60} color={OK} />
      <Pill x={1440} y={540} center start={S(6, 0.65)} end={S(7, 0)} color={OK} size={50} soft>always 36 at the end</Pill>
      {/* L7 */}
      <Eq x={1440} y={400} center tex={T`\text{start } 0 \;\to\; \text{end } 36`} start={S(7, 0.1)} end={S(8, 0)} size={60} />
      <Pill x={1440} y={540} center start={S(7, 0.45)} end={S(8, 0)} color={OK} size={50}>+1 per move ⇒ 36 moves</Pill>
      {/* L8 */}
      <Pill x={1440} y={420} center start={S(8, 0.4)} color={VIO} size={50} soft>same distance both ways round</Pill>
    </>
  );
};

// ---------- traps ----------
const RCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; head: string; note: string; op?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, head, note, op = 1, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26, padding: '14px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: op * fade(f, start, end), ...fadeUp(f, start, 10) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900 }}>{head}</span>
        <span style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>{note}</span>
      </div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const l4 = S(4, 0);
  const tags: Record<number, TagSpec> = {};
  GAPS_DOWN.forEach((g, i) => { tags[g] = { start: S(4, 0.08 + 0.07 * i), color: OK, glowFrom: g <= 2 ? S(4, 0.6) : INF }; });
  return (
    <>
      <Win to={l4}>
        <ClockBase rings={[{ k: 6, start: -99 }]} />
        <Trail seq={[0, 1, 2, 3, 4, 5, 6]} color={OK} start={S(0, 0.6)} step={5} w={16} op={0.5} />
        <Trail seq={[0, 11, 10, 9, 8, 7, 6]} color={OK} start={S(0, 0.65)} step={5} w={16} op={0.5} />
        <Token {...pos(KP(0))} />
      </Win>
      <RCard x={1000} y={110} w={880} h={285} start={S(0, 0.3)} end={l4} head="A · 6" note="the fewest moves">
        <div style={{ position: 'absolute', left: 30, top: 112, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', ...fadeUp(f, S(1, 0.15), 10) }}>
          <span style={{ fontSize: 42, fontWeight: 700 }}>all six the same way:</span>
          <span style={{ opacity: ease(f, S(1, 0.45), 10) }}><Tex tex={T`\text{chance}=\dfrac{2}{64}`} size={58} /></span>
        </div>
      </RCard>
      <RCard x={1000} y={410} w={880} h={170} start={S(2, 0.1)} end={l4} head="B · 12" note="if every rung cost 2">
        <div style={{ position: 'absolute', left: 30, top: 92, whiteSpace: 'nowrap' }}><Tex tex={T`2+2+2+2+2+2=12`} size={58} /></div>
      </RCard>
      <RCard x={1000} y={600} w={880} h={170} start={S(3, 0.1)} end={l4} head="C · 24" note="if every rung cost 4">
        <div style={{ position: 'absolute', left: 30, top: 92, whiteSpace: 'nowrap' }}><Tex tex={T`4+4+4+4+4+4=24`} size={58} /></div>
      </RCard>
      <Win from={l4}>
        <Ladder tags={tags} boxChips={[1]} boxStart={S(6, 0.1)} />
        <LadderToken keys={[[-99, 6]]} />
        <Pill x={100} y={160} start={S(4, 0.05)} end={S(5, 0)} color={OK} size={52} soft>the real prices</Pill>
        <Label x={100} y={260} start={S(4, 0.2)} end={S(5, 0)} size={48} color={C.muted}>1, 3, 5, 7, 9, 11: not equal</Label>
        <Label x={100} y={350} start={S(4, 0.6)} end={S(5, 0)} size={50} color={OK}>near the 6, a slip is costly</Label>
      </Win>
      <RCard x={100} y={190} w={860} h={420} start={S(5, 0.1)} head="E · 72" note="doubling 36" op={1 - 0.65 * ease(f, S(6, 0), 10)}>
        <div style={{ position: 'absolute', left: 30, top: 105 }}><Tex tex={T`36\times 2=72`} size={72} /></div>
        <Arrow a={[420, 300]} b={[170, 300]} color={BLU} start={S(5, 0.45)} w={11} head={32} />
        <Arrow a={[440, 300]} b={[690, 300]} color={AMB} start={S(5, 0.55)} w={11} head={32} />
        <Label x={300} y={335} center start={S(5, 0.6)} size={46} color={BLU}>one way</Label>
        <Label x={565} y={335} center start={S(5, 0.7)} size={46} color={AMB}>other way</Label>
      </RCard>
      <Pill x={100} y={650} start={S(6, 0.15)} color={OK} size={46} soft>rung 1 lists 5 and 7: both ways</Pill>
    </>
  );
};

// ---------- variant ----------
const VarQ: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <ClockBase rings={[{ k: 6, start: -99, end: S(0, 0.4) }, { k: 3, start: S(0, 0.5) }]} />
      <Token {...pos(KP(0))} />
      <QCard variant t={[S(0, 0.1), S(0, 0.4), S(1, 0.05)]} mk3={S(1, 0.55)} />
    </>
  );
};

const VarA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const clockOp = (1 - 0.7 * ease(f, S(1, 0), 15)) * (1 - ease(f, S(3, 0), 10));
  const rs = (d: number) => S(1, 0.08) + d * 14;
  const tagT = [0.28, 0.41, 0.55, 0.68, 0.81, 0.91].map((t) => S(2, t));
  const tags: Record<number, TagSpec> = {};
  GAPS_DOWN.forEach((g, i) => {
    const pul = g === 3 ? S(3, 0.55) : g === 2 ? S(3, 0.72) : g === 1 ? S(3, 0.88) : INF;
    tags[g] = { start: tagT[i], glowFrom: g <= 3 ? S(3, 0.1) : INF, pulse: [pul] };
  });
  const keys: [number, number][] = [[-99, 3], [S(3, 0.5), 3], [S(3, 0.6), 2], [S(3, 0.68), 2], [S(3, 0.77), 1], [S(3, 0.84), 1], [S(3, 0.93), 0]];
  const mkT = S(1, 0.5);
  return (
    <>
      <ClockBase rings={[{ k: 3, start: -99 }]} op={clockOp} />
      <Win to={S(1, 0.3)}>
        <Trail seq={[0, 1, 2, 3]} color={OK} start={S(0, 0.2)} step={8} w={16} op={0.8} />
        <Trail seq={[0, 11, 10, 9, 8, 7, 6, 5, 4, 3]} color={AMB} start={S(0, 0.5)} step={5} w={12} op={0.8} />
        <Label x={KP(1.5, 180)[0] - 10} y={KP(1.5, 180)[1] - 34} center start={S(0, 0.4)} size={64} color={OK} weight={900}>3</Label>
        <Label x={KP(7.5, 180)[0]} y={KP(7.5, 180)[1] - 34} center start={S(0, 0.75)} size={64} color={AMB} weight={900}>9</Label>
        <Pill x={1000} y={300} start={S(0, 0.35)} color={OK} size={50} soft>clockwise: 3 steps</Pill>
        <Pill x={1000} y={430} start={S(0, 0.7)} color={AMB} size={50} soft>other way: 9 steps</Pill>
      </Win>
      <Win to={mkT}><Token {...pos(KP(0))} o={clockOp} /></Win>
      <Ladder kind="three" rungStart={rs} chipStart={(d) => rs(d) + 4} tags={tags} />
      <LadderToken keys={keys} start={mkT} />
      <Win from={S(3, 0.1)}>
        <Ov>
          <path d={`M1810,${gapY(3) - 50} L1830,${gapY(3) - 50} L1830,${gapY(1) + 50} L1810,${gapY(1) + 50}`} fill="none" stroke={OK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, S(3, 0.1), 12)} />
        </Ov>
        <Label x={100} y={230} start={S(3, 0.15)} end={S(5, 0)} size={52} color={OK}>only the bottom 3 rungs</Label>
      </Win>
      <div style={{ position: 'absolute', left: 100, top: 330, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, S(4, 0.1), 12), opacity: fade(f, S(4, 0.1), S(5, 0)) }}>
        {f >= S(4, 0.1) && f < S(5, 0) && <>
          <Tex tex={`${tcTex(3, '7')}+${tcTex(4, '9')}+${tcTex(5, '11')}=`} size={68} />
          <span style={{ fontSize: 82, fontWeight: 900, color: OK, opacity: ease(f, S(4, 0.73), 6), transform: `scale(${f >= S(4, 0.73) ? pop(f, S(4, 0.73)) : 0})` }}>27</span>
        </>}
      </div>
      <Chime start={S(4, 0.9)} />
      <Eq x={100} y={330} tex={T`3\times 9=27`} start={S(5, 0.25)} size={80} color={OK} />
      <Eq x={100} y={470} tex={T`6\times 6=36`} start={S(5, 0.6)} size={64} color={C.muted} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const tags: Record<number, TagSpec> = {};
  GAPS_DOWN.forEach((g, i) => { tags[g] = { start: S(2, 0.1 + 0.11 * i) }; });
  return (
    <>
      <Ladder t0={-99} tags={tags} />
      <LadderToken keys={[[-99, 6]]} />
      <div style={{ position: 'absolute', left: 100, top: 170, width: 880, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, padding: '24px 36px', fontSize: 50, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, S(1, 0.15), 12) }}>
        Track the distance to the goal.
        <div style={{ color: VIO, marginTop: 10 }}>Price one step at a time.</div>
      </div>
      <Pill x={100} y={520} start={S(2, 0.6)} color={OK} size={50} soft>slips near the goal cost more</Pill>
      <SignOff start={S(3, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-fold': Sol1Fold,
  'sol1-price': Sol1Price,
  'sol1-pattern': Sol1Pattern,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VarQ,
  try2: Pause2,
  'variant-a': VarA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): big clock, token on 12, green ring on 6, dashed wiggly trail, "?" move counter. No answer, no choices.
export const Thumb: React.FC = () => {
  const TC0: P = [330, 330];
  const tr = 262;
  const kp = (k: number, r = tr): P => [TC0[0] + r * Math.sin((k * Math.PI) / 6), TC0[1] - r * Math.cos((k * Math.PI) / 6)];
  const rnd = mulberry32(5);
  const segs = GHOST.slice(0, -1).map((k, i) => {
    const a = kp(k), b = kp(GHOST[i + 1]);
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const bl = 14 * (rnd() * 2 - 1) + (i % 2 ? 12 : -12);
    return `M${a[0]},${a[1]} Q${mx - (dy / len) * bl},${my + (dx / len) * bl} ${b[0]},${b[1]}`;
  });
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="u">It&apos;s <span style={{ color: RED }}>6</span>?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg width={660} height={660} viewBox="0 0 660 660" style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={TC0[0]} cy={TC0[1]} r={tr} fill="#fff" stroke="#dfe3ee" strokeWidth={10} />
          {Array.from({ length: 12 }, (_, k) => <circle key={k} cx={kp(k)[0]} cy={kp(k)[1]} r={14} fill="#c4cada" />)}
          <path d={segs.join(' ')} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray="16 14" opacity={0.7} />
          <circle cx={kp(6)[0]} cy={kp(6)[1]} r={46} fill="none" stroke={OK} strokeWidth={13} />
          <circle cx={kp(0)[0]} cy={kp(0)[1]} r={34} fill={VIO} stroke="#fff" strokeWidth={6} />
        </svg>
        {Array.from({ length: 12 }, (_, k) => k).filter((k) => k !== 0).map((k) => (
          <div key={k} style={{ position: 'absolute', left: kp(k, 188)[0], top: kp(k, 188)[1], transform: 'translate(-50%,-50%)', fontSize: 58, fontWeight: 900, color: k === 6 ? OK : C.ink }}>{k}</div>
        ))}
        <div style={{ position: 'absolute', left: kp(0, 188)[0], top: kp(0, 188)[1], transform: 'translate(-50%,-50%)', fontSize: 58, fontWeight: 900, color: C.ink }}>12</div>
        <div style={{ position: 'absolute', left: 330, top: 330, transform: 'translate(-50%,-50%)', fontSize: 170, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
