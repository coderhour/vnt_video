import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-halfway-up-find-bn';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f59e0b';
const RED = C.red;
const INK = '#333333';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of one word in line i. */
const w1 = (s: Scene, i: number, tok: string, nth = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [t, fr] of ws) if (t === tok && seen++ === nth) return s.lines[i].from + fr;
  throw new Error(`word "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Scene-relative frame of a spoken phrase in line i (`skip` = word offset into the phrase). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
type Pt = [number, number];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

type Geo = { A: Pt; B: Pt; C: Pt; M: Pt; N: Pt; s: number };
/** Isosceles triangle: apex x, apex y, base y, half base; M = midpoint of BC, N = midpoint of AM. */
const mkGeo = (cx: number, top: number, base: number, half: number, s = 1): Geo => ({
  A: [cx, top], B: [cx - half, base], C: [cx + half, base], M: [cx, base], N: [cx, (top + base) / 2], s,
});
/** Off-scale figure (before the pause): height = base, so the "8" on AC reads BN as 5.06 (verify.py). */
const offScale = (cx: number, top: number, k: number) => mkGeo(cx, top, top + 560 * k, 280 * k, k);
const G_BIG = offScale(960, 180, 1); // intro, centre stage
const G_Q = offScale(560, 180, 1);
const G_PAUSE = offScale(330, 482, 0.48);
const G_TRUE = mkGeo(560, 186, 740, 320); // 80 px per unit
const G_VAR = mkGeo(540, 300, 700, 300); // 50 px per unit
const G_VAR_PAUSE = mkGeo(400, 440, 690, 187.5, 0.625);
const mix = (a: Geo, b: Geo, t: number): Geo => mkGeo(lerp(a.A, b.A, t)[0], lerp(a.A, b.A, t)[1], lerp(a.B, b.B, t)[1], a.C[0] - a.M[0] + (b.C[0] - b.M[0] - a.C[0] + a.M[0]) * t);

const pth = (pts: Pt[]) => `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
const unit = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const vis = (f: number, start: number, end = INF, d = 10) => (f < start ? 0 : ease(f, start, d) * (1 - ease(f, end - 7, 7)));
const pls = (f: number, start: number, dur = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));
const faded = (f: number, start: number, end = INF): React.CSSProperties => ({ opacity: vis(f, start, end) });

// ---------- SVG pieces (inside <Stage>) ----------
const Fill: React.FC<{ pts: Pt[]; fill?: string; op?: number; start: number; end?: number; stroke?: string; sw?: number; dash?: boolean; dx?: number; dy?: number; k?: number }> = ({
  pts, fill, op = 0.25, start, end = INF, stroke, sw = 6, dash = false, dx = 0, dy = 0, k = 1,
}) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end);
  if (v <= 0) return null;
  return (
    <g opacity={v * k} transform={`translate(${dx} ${dy})`}>
      {fill && <path d={pth(pts)} fill={fill} opacity={op} />}
      {stroke && <path d={pth(pts)} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash ? '14 11' : undefined} />}
    </g>
  );
};
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; start: number; end?: number; dash?: boolean; cap?: 'round' | 'butt' }> = ({ a, b, color, w = 9, start, end = INF, dash = false, cap = 'round' }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end);
  if (v <= 0) return null;
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap={cap} strokeDasharray={dash ? '14 11' : undefined} opacity={v} />;
};
/** A short tick across segment a→b at fraction t. */
const Tick: React.FC<{ a: Pt; b: Pt; t?: number; len?: number; color?: string; w?: number; start: number; end?: number; pulse?: number }> = ({ a, b, t = 0.5, len = 34, color = INK, w = 6, start, end = INF, pulse }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  const p = lerp(a, b, t);
  const u = unit(a, b);
  const n: Pt = [-u[1], u[0]];
  const k = pulse === undefined ? 1 : 1 + 0.6 * pls(f, pulse, 22);
  const L = (len / 2) * k;
  return <line x1={p[0] - n[0] * L} y1={p[1] - n[1] * L} x2={p[0] + n[0] * L} y2={p[1] + n[1] * L} stroke={pulse !== undefined && pls(f, pulse, 22) > 0.2 ? AMB : color} strokeWidth={w + (k - 1) * 6} strokeLinecap="round" opacity={v} />;
};
const Dot: React.FC<{ p: Pt; color: string; r?: number; start: number; end?: number }> = ({ p, color, r = 12, start, end = INF }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 6);
  if (v <= 0) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * pop(f, start)} fill={color} opacity={v} />;
};

// ---------- HTML pieces ----------
const Lab: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; start?: number; end?: number; halo?: boolean; children: React.ReactNode }> = ({
  x, y, size = 48, color = INK, weight = 900, start = 0, end = INF, halo = true, children,
}) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.1, opacity: v, textShadow: halo ? '0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff' : undefined }}>{children}</div>
  );
};
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when it is said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color: INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color = INK, size = 52, children }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 10);
  if (v <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: v, transform: `translateY(${(1 - v) * 14}px)` }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const QMark: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 150 }) => {
  const f = useCurrentFrame();
  const v = vis(f, start, end, 8);
  if (v <= 0) return null;
  const k = pop(f, start) * (1 + 0.06 * Math.sin(f / 6));
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, opacity: v, transform: `scale(${k})`, boxShadow: '0 10px 28px rgba(123,97,255,0.35)' }}>?</div>
  );
};

/** Right-angle square at v, along the directions of p1 and p2. */
const Sq: React.FC<{ v: Pt; p1: Pt; p2: Pt; r?: number; color?: string; start: number }> = ({ v, p1, p2, r = 34, color = INK, start }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  if (o <= 0) return null;
  const a = unit(v, p1), b = unit(v, p2);
  return <path d={`M ${v[0] + a[0] * r} ${v[1] + a[1] * r} L ${v[0] + (a[0] + b[0]) * r} ${v[1] + (a[1] + b[1]) * r} L ${v[0] + b[0] * r} ${v[1] + b[1] * r}`} fill="none" stroke={color} strokeWidth={6} opacity={o} />;
};

/** The bank figure: triangle, AM, BN (green), dots at M and N. Children go under the lines. */
const Base: React.FC<{ g: Geo; bnGlow?: [number, number]; children?: React.ReactNode }> = ({ g, bnGlow, children }) => {
  const f = useCurrentFrame();
  const gl = bnGlow ? vis(f, bnGlow[0], bnGlow[1], 8) * (0.3 + 0.12 * Math.sin(f / 5)) : 0;
  return (
    <g>
      {children}
      <path d={pth([g.A, g.B, g.C])} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <line x1={g.A[0]} y1={g.A[1]} x2={g.M[0]} y2={g.M[1]} stroke={INK} strokeWidth={6} />
      {gl > 0 && <line x1={g.B[0]} y1={g.B[1]} x2={g.N[0]} y2={g.N[1]} stroke={GRN} strokeWidth={34} strokeLinecap="round" opacity={gl} />}
      <line x1={g.B[0]} y1={g.B[1]} x2={g.N[0]} y2={g.N[1]} stroke={GRN} strokeWidth={11} strokeLinecap="round" />
      <circle cx={g.M[0]} cy={g.M[1]} r={11} fill={INK} />
      <circle cx={g.N[0]} cy={g.N[1]} r={11} fill={INK} />
    </g>
  );
};
/** Double ticks: AN = NM. */
const HalfTicks: React.FC<{ g: Geo; start?: number; pulse?: number }> = ({ g, start = -20, pulse }) => {
  const d = 7 / Math.abs(g.N[1] - g.A[1]);
  return (
    <>
      {[[g.A, g.N], [g.N, g.M]].flatMap(([a, b], k) => [-d, d].map((o) => <Tick key={`${k}${o}`} a={a} b={b} t={0.5 + o} len={30} color={VIO} w={5} start={start} pulse={pulse} />))}
    </>
  );
};

const LOFF: Record<string, Pt> = { A: [44, -6], B: [-42, 16], C: [42, 16], M: [0, 48], N: [38, 20], K: [-38, -22], P: [0, 48] };
/** Corner letters; `hot[name]` = frame a pulse starts. */
const Labels: React.FC<{ g: Geo; names?: string[]; extra?: Record<string, Pt>; hot?: Record<string, number>; start?: number; size?: number; off?: Record<string, Pt> }> = ({ g, names = ['A', 'B', 'C', 'M', 'N'], extra = {}, off = {}, hot = {}, start = -20, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {names.map((n) => {
        const p = extra[n] ?? g[n as 'A'];
        const o = off[n] ?? LOFF[n];
        const h = hot[n] === undefined ? 0 : pls(f, hot[n], 30);
        return (
          <div key={n} style={{ position: 'absolute', left: p[0] + o[0], top: p[1] + o[1], transform: `translate(-50%, -50%) scale(${1 + 0.4 * h})`, fontSize: size, fontWeight: 900, color: h > 0.2 ? VIO : INK, fontStyle: 'italic', lineHeight: 1, opacity: vis(f, start, INF, 8), textShadow: '0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff' }}>
            {n}
          </div>
        );
      })}
    </>
  );
};
/** "8" beside AC, the only length on the off-scale figure. */
const Eight: React.FC<{ g: Geo; start?: number; end?: number; on?: 'AC' | 'AB' }> = ({ g, start = -20, end = INF, on = 'AC' }) => {
  const q = lerp(g.A, on === 'AC' ? g.C : g.B, 0.5);
  return <Lab x={q[0] + (on === 'AC' ? 46 : -46)} y={q[1] - 24} size={56} start={start} end={end}>8</Lab>;
};
const NotToScale: React.FC<{ x: number; y: number; pulse?: number; end?: number }> = ({ x, y, pulse, end = INF }) => {
  const f = useCurrentFrame();
  const p = pulse === undefined ? 0 : pls(f, pulse, 40);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${1 + 0.2 * p})`, fontSize: 48, fontWeight: 800, fontStyle: 'italic', textAlign: 'center', lineHeight: 1.15, color: p > 0.2 ? RED : '#6b7280', opacity: 1 - ease(f, end - 7, 7) }}>
      not to<br />scale
    </div>
  );
};

// ---------- question card and the five value chips (values only: the figure owns the letters) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QText: React.FC<{ m?: [number, number, number, number] }> = ({ m = [INF, INF, INF, INF] }) => {
  const t = (s: string) => <Tex tex={s} size={48} />;
  return (
    <>
      Triangle {t('ABC')} is {mk(m[0], <>equilateral with side length {t('8')}</>)}. Point {t('M')} is the {mk(m[1], <>midpoint of {t('BC')}</>)}, and {t('N')} is the {mk(m[2], <>midpoint of {t('AM')}</>)}. What is {mk(m[3], <>{t('BN')}</>)}?
    </>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; start?: number; children: React.ReactNode }> = ({ x, y, w, sz = 48, start = -20, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {children}
    </div>
  );
};
const CHOICES = [T`2\sqrt3`, T`2\sqrt5`, T`2\sqrt6`, T`3\sqrt3`, T`2\sqrt7`];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, pulses = [], greenAt = INF, start = -20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pls(f, pulses[i], 34);
        const green = i === 4 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '10px 18px', fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.12 * p) * (green ? Math.min(1.1, pop(f, greenAt)) : 1)})` }}>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_BIG;
  const up = ease(f, w1(scene, 0, 'halfway'), 40);
  const s = w1(scene, 0, 'slide');
  const p = f < s ? lerp(g.M, g.N, up) : lerp(g.N, g.B, ease(f, s, 42));
  return (
    <>
      <Stage>
        <Base g={g} bnGlow={[s, INF]} />
        <circle cx={p[0]} cy={p[1]} r={24} fill={AMB} stroke="#fff" strokeWidth={5} />
      </Stage>
      <Labels g={g} off={{ B: [-62, 18] }} />
      <QMark x={g.N[0] - 100} y={g.M[1] - 92} start={w1(scene, 0, 'how')} size={120} />
    </>
  );
};

// ---------- question / asked ----------
const QX = 920;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = mix(G_BIG, G_Q, ease(f, 0, 12));
  const mid = w1(scene, 1, 'm'), n = w1(scene, 2, 'n');
  return (
    <>
      <Stage>
        <Base g={g} bnGlow={[wf(scene, 2, 'b n'), at(scene, 3) + 45]}>
          <Fill pts={[g.A, g.B, g.C]} stroke={AMB} sw={18} start={w1(scene, 1, 'every')} end={w1(scene, 1, 'midpoint')} />
        </Base>
        <HalfTicks g={g} start={w1(scene, 2, 'midpoint')} pulse={w1(scene, 2, 'midpoint') + 6} />
        <Dot p={g.M} color={VIO} r={16} start={mid} end={mid + 60} />
        <Dot p={g.N} color={VIO} r={16} start={n} end={n + 60} />
      </Stage>
      <Labels g={g} hot={{ M: mid, N: n }} />
      <Eight g={g} start={w1(scene, 1, 'eight')} />
      <NotToScale x={210} y={330} />
      <QCard x={QX} y={150} w={940} start={0}>
        <QText m={[w1(scene, 1, 'equilateral'), w1(scene, 1, 'midpoint'), w1(scene, 2, 'midpoint'), wf(scene, 2, 'b n')]} />
      </QCard>
      <EqSplit x={QX + 40} y={490} size={56} parts={[[T`AB = BC = CA`, w1(scene, 1, 'every')]]} />
      <ChoiceRow x={QX} y={600} start={0} pulses={['two root three', 'two root five', 'two root six', 'three root three', 'two root seven'].map((c) => wf(scene, 3, c))} />
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const g = G_Q;
  const m = w1(scene, 0, 'm'), n = w1(scene, 0, 'n');
  const seg = w1(scene, 1, 'slanted');
  return (
    <>
      <Stage>
        <Base g={g} bnGlow={[seg, INF]} />
        <HalfTicks g={g} pulse={w1(scene, 0, 'halfway')} />
        <Dot p={g.M} color={VIO} r={16} start={m} end={n} />
        <Dot p={g.N} color={VIO} r={16} start={n} end={at(scene, 1)} />
      </Stage>
      <Labels g={g} hot={{ M: m, N: n, B: wf(scene, 1, 'from b', 1) }} />
      <Eight g={g} />
      <NotToScale x={210} y={330} pulse={w1(scene, 1, 'careful')} />
      <QMark x={g.N[0] - 90} y={g.M[1] - 84} start={seg} size={110} />
      <QCard x={QX} y={150} w={940}>
        <QText />
      </QCard>
      <EqSplit x={QX + 40} y={490} size={56} parts={[[T`AB = BC = CA`, -20]]} />
      <ChoiceRow x={QX} y={600} />
    </>
  );
};

// ---------- pauses ----------
const Pause1: SceneComponent = ({ scene }) => {
  const g = G_PAUSE;
  return (
    <>
      <Stage>
        <Base g={g} />
      </Stage>
      <Labels g={g} />
      <Eight g={g} />
      <NotToScale x={130} y={550} />
      <QCard x={60} y={122} w={1250}>
        <QText />
      </QCard>
      <ChoiceRow x={500} y={500} />
      <Countdown scene={scene} seconds={5} x={1625} y={600} tick={TICK} />
    </>
  );
};
const VarText: React.FC<{ ten?: number; twelve?: number; s2?: number; s3?: number }> = ({ ten = -20, twelve = -20, s2 = -20, s3 = -20 }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={48} />;
  return (
    <>
      In triangle {t('ABC')}, <span style={{ opacity: ease(f, ten, 8) }}>{t('AB = AC = 10')} </span><span style={{ opacity: ease(f, twelve, 8) }}>and {t('BC = 12')}. </span>
      <span style={{ opacity: ease(f, s2, 8) }}>Point {t('M')} is the midpoint of {t('BC')}, and {t('N')} is the midpoint of {t('AM')}. </span>
      <span style={{ opacity: ease(f, s3, 8) }}>What is {t('BN')}?</span>
    </>
  );
};
/** 10 on AB and AC, 12 on a measure line under BC. */
const VarNums: React.FC<{ g: Geo; ten?: number; twelve?: number }> = ({ g, ten = -20, twelve = -20 }) => {
  const f = useCurrentFrame();
  const l = lerp(g.A, g.B, 0.5), r = lerp(g.A, g.C, 0.5), y = g.M[1] + 108;
  const [x1, x2] = [g.B[0], g.C[0]];
  return (
    <>
      <Stage>
        <path d={`M ${x1} ${y} H ${g.M[0] - 44} M ${g.M[0] + 44} ${y} H ${x2} M ${x1} ${y - 14} V ${y + 14} M ${x2} ${y - 14} V ${y + 14}`} stroke="#6b7280" strokeWidth={4} fill="none" opacity={vis(f, twelve)} />
      </Stage>
      <Lab x={l[0] - 50} y={l[1] - 26} size={56} start={ten}>10</Lab>
      <Lab x={r[0] + 50} y={r[1] - 26} size={56} start={ten}>10</Lab>
      <Lab x={g.M[0]} y={y} size={56} start={twelve}>12</Lab>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const g = G_VAR_PAUSE;
  return (
    <>
      <Stage>
        <Base g={g} />
      </Stage>
      <Labels g={g} />
      <VarNums g={g} />
      <QCard x={60} y={122} w={1250}>
        <VarText />
      </QCard>
      <Countdown scene={scene} seconds={5} x={1625} y={600} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const X = 970;
const DG = '#0a9a68';
const Legs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mo = w1(scene, 0, 'true');
  const g = mix(G_Q, G_TRUE, ease(f, mo, 24));
  const ab = wf(scene, 1, 'a b'), ac = wf(scene, 1, 'a c'), rt = w1(scene, 1, 'right');
  const bmn = wf(scene, 2, 'b m n'), bm = wf(scene, 3, 'b m');
  return (
    <>
      <Stage>
        <Base g={g} bnGlow={[w1(scene, 2, 'longest') - 8, at(scene, 3)]}>
          <Fill pts={[g.B, g.M, g.N]} fill={GRN} op={0.22} start={bmn} />
          <Seg a={g.A} b={g.B} color={AMB} w={18} start={ab} end={rt} />
          <Seg a={g.A} b={g.C} color={AMB} w={18} start={ac} end={rt} />
          <Seg a={g.B} b={g.M} color={AMB} w={18} start={bm} />
        </Base>
        <Sq v={g.M} p1={g.B} p2={g.A} start={rt} />
      </Stage>
      <Labels g={g} />
      <Eight g={g} />
      <NotToScale x={210} y={330} end={mo} />
      <Lab x={(g.B[0] + g.M[0]) / 2} y={g.M[1] + 48} size={56} color="#b45309" start={w1(scene, 3, 'four')}>4</Lab>
      <Note x={X} y={170} w={880} start={w1(scene, 0, 'hunt')} size={56}>Find a right triangle with <span style={{ color: DG }}>BN</span></Note>
      <EqSplit x={X} y={280} size={60} parts={[[T`AB = AC`, wf(scene, 1, 'a c')]]} />
      <Note x={X} y={375} w={880} start={rt} size={52}>So there's a right angle at M</Note>
      <Note x={X} y={485} w={880} start={w1(scene, 2, 'longest') - 8} size={52} color={DG}>BN = longest side of BMN</Note>
      <EqSplit x={X} y={605} size={62} parts={[[T`BM =`, bm], [T`8 \div 2 =`, w1(scene, 3, 'half')], [T`4`, w1(scene, 3, 'four')]]} lastColor="#b45309" />
    </>
  );
};
const Height: SceneComponent = ({ scene }) => {
  const g = G_TRUE;
  const abm = wf(scene, 1, 'a b m');
  const L5 = at(scene, 4);
  const e8 = w1(scene, 1, 'eight');
  return (
    <>
      <Stage>
        <Base g={g}>
          <Fill pts={[g.B, g.M, g.N]} fill={GRN} op={0.22} start={-20} end={abm + 9} />
          <Fill pts={[g.A, g.B, g.M]} fill={VIO} op={0.18} start={abm} end={L5 + 9} />
          <Seg a={g.N} b={g.M} color={AMB} w={18} start={wf(scene, 0, 'n m')} end={wf(scene, 0, 'a m') + 9} />
          <Seg a={g.A} b={g.M} color={VIO} w={18} start={wf(scene, 0, 'a m')} end={abm} />
          <Seg a={g.A} b={g.B} color={VIO} w={18} start={wf(scene, 1, 'a b', 0, 1)} end={at(scene, 2)} />
          <Seg a={g.B} b={g.M} color={AMB} w={18} start={wf(scene, 1, 'b m', 0, 1)} end={at(scene, 2)} />
          <Seg a={g.A} b={g.M} color={VIO} w={18} start={wf(scene, 3, 'a m')} end={L5 + 9} />
          <Seg a={g.N} b={g.M} color={AMB} w={18} start={L5} />
          <Fill pts={[g.B, g.M, g.N]} fill={GRN} op={0.22} start={L5} />
        </Base>
        <HalfTicks g={g} start={w1(scene, 0, 'half')} />
        <Sq v={g.M} p1={g.B} p2={g.A} start={-20} />
      </Stage>
      <Labels g={g} />
      <Eight g={g} end={e8 + 9} />
      <Eight g={g} on="AB" start={e8} />
      <Lab x={400} y={788} size={56} color="#b45309" start={-20}>4</Lab>
      <Lab x={656} y={650} size={56} color="#b45309" start={w1(scene, 4, 'two')}><Tex tex={T`2\sqrt3`} size={56} /></Lab>
      <EqSplit x={X} y={150} size={60} parts={[[T`NM =`, wf(scene, 0, 'n m')], [T`AM \div 2`, w1(scene, 0, 'half')]]} />
      <EqSplit x={X} y={255} size={60} parts={[[T`AM^2 =`, at(scene, 2)], [T`8^2`, w1(scene, 2, 'eight')], [T`{}- 4^2`, w1(scene, 2, 'minus')]]} />
      <EqSplit x={X + 157} y={345} size={60} parts={[[T`{}= 64`, w1(scene, 2, 'sixty-four')], [T`{}- 16`, w1(scene, 2, 'minus', 1)], [T`{}= 48`, w1(scene, 2, 'forty-eight')]]} />
      <EqSplit x={X} y={450} size={60} parts={[[T`48 =`, at(scene, 3)], [T`16 \times 3`, w1(scene, 3, 'sixteen')]]} />
      <EqSplit x={X} y={560} size={60} parts={[[T`AM =`, wf(scene, 3, 'a m')], [T`\sqrt{16 \times 3} =`, wf(scene, 3, 'a m') + 4], [T`4\sqrt3`, w1(scene, 3, 'four')]]} lastColor={VIO} />
      <EqSplit x={X} y={675} size={60} parts={[[T`NM =`, L5], [T`4\sqrt3 \div 2 =`, L5 + 4], [T`2\sqrt3`, w1(scene, 4, 'two')]]} lastColor="#b45309" />
    </>
  );
};
const Answer: SceneComponent = ({ scene }) => {
  const g = G_TRUE;
  const ans = w1(scene, 4, 'two');
  const bn = wf(scene, 3, 'b n');
  return (
    <>
      <Stage>
        <Base g={g} bnGlow={[wf(scene, 2, 'b n'), INF]}>
          <Fill pts={[g.B, g.M, g.N]} fill={GRN} op={0.22} start={-20} />
          <Seg a={g.B} b={g.M} color={AMB} w={18} start={w1(scene, 0, 'four')} end={at(scene, 1)} />
          <Seg a={g.N} b={g.M} color={AMB} w={18} start={at(scene, 1)} end={at(scene, 2)} />
        </Base>
        <Sq v={g.M} p1={g.B} p2={g.A} start={-20} />
      </Stage>
      <Labels g={g} />
      <Eight g={g} on="AB" />
      <Lab x={400} y={788} size={56} color="#b45309" start={-20}>4</Lab>
      <Lab x={656} y={650} size={56} color="#b45309" start={-20}><Tex tex={T`2\sqrt3`} size={56} /></Lab>
      <EqSplit x={X} y={140} size={60} parts={[[T`BM^2 =`, w1(scene, 0, 'b')], [T`4^2 =`, w1(scene, 0, 'four')], [T`16`, w1(scene, 0, 'sixteen')]]} />
      <EqSplit x={X} y={240} size={60} parts={[[T`NM^2 =`, at(scene, 1)], [T`(2\sqrt3)^2 =`, w1(scene, 1, 'two')], [T`4 \times 3 =`, w1(scene, 1, 'four')], [T`12`, w1(scene, 1, 'twelve')]]} />
      <EqSplit x={X} y={345} size={60} parts={[[T`16`, w1(scene, 2, 'sixteen')], [T`{}+ 12`, w1(scene, 2, 'plus')], [T`{}= 28`, w1(scene, 2, 'twenty-eight')], [T`{}= BN^2`, wf(scene, 2, 'b n')]]} />
      <EqSplit x={X} y={440} size={60} parts={[[T`28 =`, at(scene, 3)], [T`4 \times 7`, w1(scene, 3, 'four')]]} />
      <EqSplit x={X} y={545} size={64} parts={[[T`BN =`, bn], [T`\sqrt{4 \times 7} =`, bn + 4], [T`2\sqrt7`, ans]]} lastColor={OK} />
      <ChoiceRow x={968} y={680} start={-20} greenAt={ans + 6} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = G_TRUE;
  const K = lerp(g.A, g.B, 0.5), P: Pt = [K[0], g.M[1]];
  const ex = { K, P };
  const k = w1(scene, 0, 'k'), drop = w1(scene, 2, 'drop'), p = w1(scene, 2, 'p');
  const kp = wf(scene, 2, 'k p'), nm = wf(scene, 2, 'n m');
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const so = w1(scene, 4, 'so'); // KB = 4 and BP = 2 feed 4^2 - 2^2, so they stay until then
  const pt = lerp(K, P, ease(f, drop + 16, 40));
  return (
    <>
      <Stage>
        <Base g={g}>
          <Fill pts={[K, g.B, P]} fill={AMB} op={0.25} start={at(scene, 3)} end={L6 + 9} />
          <Fill pts={[g.B, g.M, g.N]} fill={GRN} op={0.22} start={L6} />
          <Seg a={g.N} b={g.M} color={AMB} w={18} start={nm} end={at(scene, 3)} />
          <Seg a={g.N} b={g.M} color={AMB} w={18} start={wf(scene, 4, 'n m')} end={L6} />
          <Seg a={g.B} b={g.M} color={AMB} w={18} start={wf(scene, 5, 'b m')} />
        </Base>
        <Seg a={K} b={g.N} color={AMB} w={7} dash start={wf(scene, 1, 'k and n')} />
        {f >= drop + 16 && <line x1={K[0]} y1={K[1]} x2={pt[0]} y2={pt[1]} stroke={AMB} strokeWidth={9 + 9 * vis(f, kp, at(scene, 3))} strokeLinecap="round" />}
        <Seg a={g.B} b={K} color={AMB} w={11} start={wf(scene, 3, 'k b')} />
        <Seg a={g.B} b={P} color={AMB} w={11} start={wf(scene, 3, 'b p')} />
        <Sq v={P} p1={g.M} p2={K} start={p} color="#b45309" />
        <Sq v={g.M} p1={g.B} p2={g.A} start={-20} />
        <Dot p={K} color="#b45309" r={13} start={k} />
        <Dot p={P} color="#b45309" r={13} start={p} />
      </Stage>
      <Labels g={g} hot={{ N: w1(scene, 1, 'n') }} />
      <Labels g={g} names={['K']} extra={ex} start={k} hot={{ K: k }} />
      <Labels g={g} names={['P']} extra={ex} start={p} hot={{ P: p }} />
      <Lab x={274} y={590} size={56} color="#b45309" start={w1(scene, 3, 'four')}>4</Lab>
      <Lab x={320} y={790} size={56} color="#b45309" start={w1(scene, 3, 'two')}>2</Lab>
      <Note x={X} y={170} w={880} start={k} end={L5}>K = midpoint of AB</Note>
      <Note x={X} y={270} w={880} start={w1(scene, 1, 'same')} end={L5}>K and N: same height</Note>
      <EqSplit x={X} y={380} size={60} end={L5} parts={[[T`KP =`, kp], [T`NM`, nm]]} />
      <EqSplit x={X} y={490} size={60} end={so} parts={[[T`KB =`, wf(scene, 3, 'k b')], [T`8 \div 2 =`, w1(scene, 3, 'half')], [T`4`, w1(scene, 3, 'four')]]} />
      <EqSplit x={X} y={600} size={60} end={so} parts={[[T`BP =`, wf(scene, 3, 'b p')], [T`4 \div 2 =`, wf(scene, 3, 'b p') + 4], [T`2`, w1(scene, 3, 'two')]]} />
      <EqSplit x={X} y={150} size={60} parts={[[T`KP^2 =`, L5], [T`4^2 - 2^2`, L5 + 6]]} />
      <EqSplit x={X + 152} y={245} size={60} parts={[[T`{}= 16`, w1(scene, 4, 'sixteen')], [T`{}- 4`, w1(scene, 4, 'minus')], [T`{}= 12`, w1(scene, 4, 'twelve')]]} />
      <EqSplit x={X} y={345} size={60} parts={[[T`NM^2 =`, wf(scene, 4, 'n m')], [T`12`, w1(scene, 4, 'twelve', 2)]]} />
      <EqSplit x={X} y={450} size={60} parts={[[T`BN^2 =`, L6], [T`NM^2 + BM^2`, L6 + 4]]} />
      <EqSplit x={X + 152} y={545} size={60} parts={[[T`{}= 12`, L6 + 10], [T`{}+ 16`, w1(scene, 5, 'sixteen')], [T`{}= 28`, w1(scene, 5, 'twenty-eight')]]} />
      <EqSplit x={X} y={645} size={62} color={DG} parts={[[T`BN = 2\sqrt7`, w1(scene, 5, 'same')]]} />
      <Chip x={1010} y={742} start={w1(scene, 6, 'skip')} color={VIO} size={52}>Skip a square root</Chip>
    </>
  );
};

// ---------- traps ----------
const CW = 890;
const TrapCard: React.FC<{ x: number; y: number; h: number; start: number; dimAt: number; litAt?: number; chipAt?: number; value: string; children: React.ReactNode }> = ({ x, y, h, start, dimAt, litAt = INF, chipAt = -20, value, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - 0.55 * ease(f, dimAt, 10) * (1 - ease(f, litAt, 10))), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: x, top: y, width: CW, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 24, top: y + 18, background: RED, color: '#fff', borderRadius: 22, padding: '2px 22px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, chipAt, 8) }}><Tex tex={value} size={56} /> ✗</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0) => w1(scene, i, t, n);
  const L = (i: number) => at(scene, i);
  const [x1, x2, y1, y2, h1, h2] = [50, 980, 125, 480, 335, 215];
  const mini = (x: number) => mkGeo(x + 700, y1 + 66, y1 + 250, 106, 0.33);
  const g1 = mini(x1), g2 = mini(x2);
  const row = (y: number) => y + 116;
  const nOff: Record<string, Pt> = { N: [30, 32] };
  return (
    <>
      <TrapCard x={x1} y={y1} h={h1} start={0} chipAt={w(0, 'two') - 4} dimAt={L(1)} value={T`2\sqrt3`}>
        <Stage>
          <Base g={g1}>
            <Seg a={g1.N} b={g1.M} color={RED} w={22} start={w(0, 'length')} />
          </Base>
        </Stage>
        <Labels g={g1} names={['B', 'M', 'N']} size={48} off={nOff} />
        <EqSplit x={x1 + 34} y={row(y1)} size={60} color={RED} parts={[[T`NM =`, wf(scene, 0, 'n m')], [T`2\sqrt3`, wf(scene, 0, 'n m') + 4]]} />
        <Note x={x1 + 34} y={row(y1) + 105} w={480} start={w(0, 'leg')} size={52}>a leg, not BN</Note>
      </TrapCard>
      <TrapCard x={x2} y={y1} h={h1} start={L(1) - 2} dimAt={L(3)} value={T`2\sqrt5`}>
        <Stage>
          <Base g={g2}>
            <Seg a={g2.A} b={g2.M} color={RED} w={22} start={wf(scene, 1, 'a m')} />
          </Base>
        </Stage>
        <Labels g={g2} names={['A', 'B', 'M', 'N']} size={48} off={nOff} />
        <EqSplit x={x2 + 34} y={row(y1) - 14} size={56} color={RED} parts={[[T`AM = 4\,?`, w(1, 'four')]]} />
        <EqSplit x={x2 + 34} y={row(y1) + 56} size={56} color={RED} parts={[[T`NM = 2`, w(2, 'two')]]} />
        <EqSplit x={x2 + 34} y={row(y1) + 126} size={56} color={RED} parts={[[T`16`, w(2, 'sixteen')], [T`{}+ 4`, w(2, 'plus')], [T`{}= 20`, w(2, 'twenty')]]} />
        <Lab x={x2 + 400} y={y1 + 56} size={48} color={DG} start={w(2, 'longer') - 14}>AM &gt; 4</Lab>
      </TrapCard>
      <TrapCard x={x1} y={y2} h={h2} start={w(3, 'two', 1) - 8} dimAt={w(3, 'three') - 8} litAt={L(4)} value={T`2\sqrt6`}>
        <EqSplit x={x1 + 34} y={row(y2)} size={58} color={RED} parts={[[T`(2\sqrt6)^2 =`, w(3, 'six')], [T`4 \times 6 =`, w(3, 'gives')], [T`24`, w(3, 'twenty-four')]]} />
        <Lab x={x1 + 560} y={y2 + 60} size={52} color={RED} start={w(4, 'short') - 10}>too short</Lab>
      </TrapCard>
      <TrapCard x={x2} y={y2} h={h2} start={w(3, 'three') - 8} dimAt={INF} value={T`3\sqrt3`}>
        <EqSplit x={x2 + 34} y={row(y2)} size={58} color={RED} parts={[[T`(3\sqrt3)^2 =`, w(3, 'three', 1)], [T`9 \times 3 =`, w(3, 'gives', 1)], [T`27`, w(3, 'twenty-seven')]]} />
        <Lab x={x2 + 560} y={y2 + 60} size={52} color={RED} start={w(4, 'short') - 10}>too short</Lab>
      </TrapCard>
      <EqSplit x={960} y={730} center size={66} color={DG} parts={[[T`BN^2 =`, wf(scene, 4, 'b n')], [T`16`, w(4, 'sixteen')], [T`{}+ 12`, w(4, 'plus')], [T`{}= 28`, w(4, 'twenty-eight')]]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = G_VAR;
  const m = w1(scene, 1, 'm'), n = w1(scene, 1, 'n'), bn = wf(scene, 1, 'b n');
  return (
    <>
      <Stage>
        <Base g={g} bnGlow={[bn, INF]} />
        <HalfTicks g={g} start={w1(scene, 1, 'midpoint', 1)} />
        <Dot p={g.M} color={VIO} r={16} start={m} end={n} />
        <Dot p={g.N} color={VIO} r={16} start={n} end={bn} />
      </Stage>
      <Labels g={g} hot={{ M: m, N: n }} />
      <VarNums g={g} ten={w1(scene, 0, 'ten')} twelve={w1(scene, 0, 'twelve')} />
      <QMark x={g.N[0] - 92} y={g.M[1] - 58} start={bn} size={96} />
      <QCard x={QX} y={220} w={940} start={0}>
        <VarText ten={w1(scene, 0, 'ten')} twelve={w1(scene, 0, 'twelve')} s2={at(scene, 1)} s3={w1(scene, 1, 'how')} />
      </QCard>
    </>
  );
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = G_VAR;
  const ans = w1(scene, 4, 'two');
  const bn = wf(scene, 3, 'b n');
  const L2 = at(scene, 1), nm = wf(scene, 1, 'n m');
  return (
    <>
      <Stage>
        <Base g={g} bnGlow={[bn, INF]}>
          <Fill pts={[g.A, g.B, g.M]} fill={VIO} op={0.18} start={L2} end={nm + 9} />
          <Fill pts={[g.B, g.M, g.N]} fill={GRN} op={0.22} start={nm} />
          <Seg a={g.B} b={g.M} color={AMB} w={18} start={wf(scene, 0, 'b m')} end={L2} />
        </Base>
        <HalfTicks g={g} />
        <Sq v={g.M} p1={g.B} p2={g.A} start={w1(scene, 0, 'right')} />
      </Stage>
      <Labels g={g} />
      <VarNums g={g} />
      <Lab x={390} y={742} size={56} color="#b45309" start={w1(scene, 0, 'six')}>6</Lab>
      <Lab x={584} y={626} size={56} color="#b45309" start={w1(scene, 1, 'four', 1)}>4</Lab>
      <EqSplit x={X} y={150} size={60} parts={[[T`BM =`, wf(scene, 0, 'b m')], [T`12 \div 2 =`, w1(scene, 0, 'half')], [T`6`, w1(scene, 0, 'six')]]} />
      <EqSplit x={X} y={260} size={60} parts={[[T`AM^2 =`, L2], [T`10^2`, L2 + 2], [T`{}- 6^2`, w1(scene, 1, 'minus')], [T`{}= 64`, w1(scene, 1, 'sixty-four')]]} />
      <EqSplit x={X} y={370} size={60} parts={[[T`AM =`, wf(scene, 1, 'a m')], [T`8`, w1(scene, 1, 'eight')]]} />
      <EqSplit x={X + 330} y={370} size={60} parts={[[T`NM =`, w1(scene, 1, 'half')], [T`8 \div 2 =`, w1(scene, 1, 'half') + 4], [T`4`, w1(scene, 1, 'four')]]} />
      <EqSplit x={X} y={480} size={60} parts={[[T`BN^2 =`, at(scene, 2)], [T`6^2`, at(scene, 2) + 2], [T`{}+ 4^2`, w1(scene, 2, 'plus')], [T`{}= 36`, w1(scene, 2, 'thirty-six')], [T`{}+ 16`, w1(scene, 2, 'plus', 1)]]} />
      <EqSplit x={X + 152} y={585} size={60} parts={[[T`{}= 52`, w1(scene, 2, 'fifty-two')], [T`{}= 4`, w1(scene, 2, 'four', 1)], [T`{}\times 13`, w1(scene, 2, 'times')]]} />
      <EqSplit x={X} y={710} size={66} parts={[[T`BN =`, bn], [T`\sqrt{4 \times 13} =`, bn + 4], [T`2\sqrt{13}`, ans]]} lastColor={OK} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = G_TRUE;
  const tri = w1(scene, 0, 'inside'), legs = w1(scene, 0, 'legs');
  return (
    <>
      <Stage>
        <Base g={g} bnGlow={[w1(scene, 0, 'slanted'), tri]}>
          <Fill pts={[g.B, g.M, g.N]} fill={GRN} op={0.3} start={tri} />
          <Seg a={g.B} b={g.M} color={AMB} w={18} start={legs - 10} />
          <Seg a={g.N} b={g.M} color={AMB} w={18} start={legs - 10} />
        </Base>
        <Sq v={g.M} p1={g.B} p2={g.A} start={w1(scene, 0, 'right')} />
        <HalfTicks g={g} start={at(scene, 1)} pulse={at(scene, 1) + 10} />
      </Stage>
      <Labels g={g} />
      <QCard x={940} y={220} w={920} start={0} sz={58}>
        Put the slanted segment inside a <span style={{ color: DG }}>right triangle</span>.
      </QCard>
      <QCard x={940} y={480} w={920} start={at(scene, 1)} sz={58}>
        Midpoints give you halves, and Pythagoras does the rest.
      </QCard>
      <SignOff start={w1(scene, 1, 'see')} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-legs': Legs,
  'sol1-height': Height,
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

// Thumbnail: the off-scale figure with one "8" on AC. No right angle, no 4, no answer.
export const Thumb: React.FC = () => {
  const g = offScale(330, 50, 0.8);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Far', <span key="n" style={{ color: RED }}>Is N?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 580 }}>
        <svg viewBox="0 0 660 580" style={{ position: 'absolute', inset: 0, width: 660, height: 580 }}>
          <Base g={g} />
        </svg>
        <Labels g={g} size={72} start={-20} />
        <Lab x={g.C[0] - 60} y={g.N[1] - 30} size={84} start={-20}>8</Lab>
      </div>
    </ThumbFrame>
  );
};
