import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-right-triangles-through-three-points';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const INF = 1e9;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (phrase: string) => phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (throws when it isn't there). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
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

// ---------- geometry: maths plane, y UP ----------
const mk = (ox: number, oy: number, u: number) => (p: Pt): Pt => [ox + p[0] * u, oy - p[1] * u];
const M = mk(450, 714, 22); // main circle: centre (5, 12) at (560, 450), radius 13 -> 286 px
const R = 286;
const MV = mk(416, 702, 36); // variant circle: centre (4, 7) at (560, 450), radius sqrt(65)
const RV = Math.sqrt(65) * 36;
const O: Pt = [560, 450];
const CEN: Pt = [5, 12];
const VCEN: Pt = [4, 7];

const rotAbout = (p: Pt, c: Pt, k: number): Pt => {
  let x = p[0] - c[0];
  let y = p[1] - c[1];
  for (let i = 0; i < k; i++) [x, y] = [-y, x];
  return [c[0] + x, c[1] + y];
};
const same = (p: Pt, q: Pt) => p[0] === q[0] && p[1] === q[1];
const opp = (p: Pt, c: Pt): Pt => [2 * c[0] - p[0], 2 * c[1] - p[1]];
const sq2 = (p: Pt, c: Pt) => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2;
const ang = (p: Pt, c: Pt) => (Math.atan2(p[1] - c[1], p[0] - c[0]) * 180) / Math.PI;
const rel = (p: Pt, from: Pt, c: Pt) => (((ang(p, c) - ang(from, c)) % 360) + 360) % 360;

const PTS12: Pt[] = [[18, 12], [17, 17], [10, 24], [5, 25], [0, 24], [-7, 17], [-8, 12], [-7, 7], [0, 0], [5, -1], [10, 0], [17, 7]];
if (PTS12.length !== 12 || PTS12.some((p) => sq2(p, CEN) !== 169)) throw new Error('bad 12 points');
const A: Pt = [17, 17];
const B: Pt = [-7, 7];
const CC: Pt = [5, 25];
const D: Pt = [5, -1];
if (!same(opp(A, CEN), B) || !same(opp(CC, CEN), D)) throw new Error('bad demo');
const DIAMS: Pt[] = [A, ...PTS12.filter((p) => !same(p, A) && !same(p, B) && (p[1] > 12 || (p[1] === 12 && p[0] > 5))).sort((a, b) => ang(a, CEN) - ang(b, CEN))];
if (DIAMS.length !== 6) throw new Error('bad diameters');
const THIRD: Pt[] = PTS12.filter((p) => !same(p, A) && !same(p, B)).sort((a, b) => rel(a, A, CEN) - rel(b, A, CEN));
if (THIRD.length !== 10) throw new Error('bad third corners');

const VQ: Pt[] = [[1, 8], [4, 7], [7, 4], [8, 1]].map(([a, b]) => [VCEN[0] + a, VCEN[1] + b] as Pt); // top-right quarter
const VALL: Pt[] = VQ.flatMap((p) => range(4).map((k) => rotAbout(p, VCEN, k)));
if (VALL.length !== 16 || VALL.some((p) => sq2(p, VCEN) !== 65)) throw new Error('bad variant points');
const VDIAMS: Pt[] = VALL.filter((p) => p[1] > 7 || (p[1] === 7 && p[0] > 4));
if (VDIAMS.length !== 8) throw new Error('bad variant diameters');

// ---------- drawing helpers ----------
type MapFn = (p: Pt) => Pt;
const win = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b - 10, 10));

const Axes: React.FC<{ vx?: number; vy?: number }> = ({ vx = 450, vy = 714 }) => (
  <g stroke={C.line} strokeWidth={3}>
    <line x1={230} y1={vy} x2={900} y2={vy} />
    <line x1={vx} y1={130} x2={vx} y2={790} />
  </g>
);

/** The circle (r px) around (560, 450); `draw` 0..1 draws the outline on. */
const Ring: React.FC<{ draw?: number; r?: number }> = ({ draw = 1, r = R }) => (
  <circle cx={560} cy={450} r={r} fill={C.card} fillOpacity={Math.min(1, draw * 2)} stroke={C.ink} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} transform="rotate(-90 560 450)" />
);
const Circ: React.FC<{ draw?: number; axes?: boolean }> = ({ draw = 1, axes = true }) => (
  <>
    {axes && <Axes />}
    <Ring draw={draw} />
  </>
);

const Dt: React.FC<{ p: Pt; m?: MapFn; color?: string; r?: number; o?: number; s?: number }> = ({ p, m = M, color = C.ink, r = 9, o = 1, s = 1 }) => {
  if (o <= 0 || s <= 0) return null;
  const [x, y] = m(p);
  return <circle cx={x} cy={y} r={r * s} fill={color} opacity={o} stroke="#fff" strokeWidth={2.5} />;
};
const ScrDt: React.FC<{ p: Pt; color?: string; r?: number; o?: number; s?: number }> = ({ p, color = C.ink, r = 9, o = 1, s = 1 }) =>
  o <= 0 || s <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} opacity={o} stroke="#fff" strokeWidth={2.5} />;

const Lab: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; rot?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', rot = 0 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9} transform={rot ? `rotate(${rot} ${p[0]} ${p[1]})` : undefined}>
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color = C.ink, w = 6, p = 1, o = 1, dash }) =>
  p <= 0 || o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

/** Right-angle square at screen vertex v between the directions to a and b. */
const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; size?: number; color?: string; o?: number; s?: number }> = ({ v, a, b, size = 38, color = C.primary, o = 1, s = 1 }) => {
  if (o <= 0) return null;
  const ua = [a[0] - v[0], a[1] - v[1]];
  const ub = [b[0] - v[0], b[1] - v[1]];
  const la = Math.hypot(ua[0], ua[1]);
  const lb = Math.hypot(ub[0], ub[1]);
  const k = size * s;
  const p1 = [v[0] + (ua[0] / la) * k, v[1] + (ua[1] / la) * k];
  const p3 = [v[0] + (ub[0] / lb) * k, v[1] + (ub[1] / lb) * k];
  const p2 = [p1[0] + p3[0] - v[0], p1[1] + p3[1] - v[1]];
  return <path d={`M ${p1.join(' ')} L ${p2.join(' ')} L ${p3.join(' ')}`} fill="none" stroke={color} strokeWidth={6} opacity={o} strokeLinejoin="round" />;
};

/** n equal tick marks across a segment's middle. */
const Tick: React.FC<{ a: Pt; b: Pt; color: string; o: number; n?: number }> = ({ a, b, color, o, n = 1 }) => {
  if (o <= 0) return null;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const nrm = [-u[1] * 16, u[0] * 16];
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o}>
      {range(n).map((i) => {
        const c = [mid[0] + u[0] * (i - (n - 1) / 2) * 14, mid[1] + u[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - nrm[0]} y1={c[1] - nrm[1]} x2={c[0] + nrm[0]} y2={c[1] + nrm[1]} />;
      })}
    </g>
  );
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o: number; p?: number }> = ({ a, b, color, o, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const an = Math.atan2(e[1] - a[1], e[0] - a[0]);
  const head = (s: number) => [e[0] - 24 * Math.cos(an + s), e[1] - 24 * Math.sin(an + s)].join(' ');
  return (
    <g stroke={color} strokeWidth={7} strokeLinecap="round" fill="none" opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      <path d={`M ${head(0.5)} L ${e[0]} ${e[1]} L ${head(-0.5)}`} />
    </g>
  );
};

/** Label spot for a circle point (screen), `d` px beyond the circle. */
const outward = (p: Pt, d = 48, c: Pt = O): Pt => {
  const v = [p[0] - c[0], p[1] - c[1]];
  const l = Math.hypot(v[0], v[1]);
  return [p[0] + (v[0] / l) * d, p[1] + (v[1] / l) * d];
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// the three given points of the question, with their labels
const GIVEN: { p: Pt; text: string; pos: Pt; anchor: 'start' | 'end' }[] = [
  { p: [0, 0], text: '(0, 0)', pos: [428, 752], anchor: 'end' },
  { p: [10, 0], text: '(10, 0)', pos: [694, 752], anchor: 'start' },
  { p: [0, 24], text: '(0, 24)', pos: [428, 160], anchor: 'end' },
];
const Given: React.FC<{ s?: number[]; o?: number; pulse?: number[] }> = ({ s = [1, 1, 1], o = 1, pulse = [0, 0, 0] }) => (
  <>
    {GIVEN.map((g, i) => (
      <g key={i}>
        <Dt p={g.p} r={11 + pulse[i] * 8} s={s[i]} o={o} />
        <Lab p={g.pos} text={g.text} anchor={g.anchor} o={o * Math.min(1, s[i] * 2)} />
      </g>
    ))}
  </>
);
const pulseAt = (f: number, t: number) => Math.max(0, Math.sin(((f - t) / 28) * Math.PI)) * (f >= t && f < t + 28 ? 1 : 0);

// ---------- panel helpers ----------
const PX = 1000;

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; end?: number }> = ({ y, tex, start, x = PX, size = 60, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * (1 - ease(f, end - 8, 8)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when it is said). */
const Parts: React.FC<{ x?: number; y: number; parts: [string, number][]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x = PX, y, parts, size = 64, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; o?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, o = 1, children, style }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: o, ...style }}>{children}</div>
  );

const Tag: React.FC<{ x: number; y: number; color: string; start: number; end?: number; children: React.ReactNode }> = ({ x, y, color, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 8, 8)), transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%' }}>
      {children}
    </div>
  );
};

const BigNum: React.FC<{ x: number; y: number; n: number | string; label: string; color: string; o: number }> = ({ x, y, n, label, color, o }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o }}>
      <span style={{ fontSize: 150, fontWeight: 900, color }}>{n}</span>
      <span style={{ fontSize: 52, fontWeight: 800, color: C.muted, marginLeft: 24 }}>{label}</span>
    </div>
  );

const CHOICE_VALUES = ['36', '48', '60', '120', '220'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; start: number; hl?: number; pulses?: number[]; o?: number; gap?: number }> = ({ x, y, w = 900, start, hl = -1, pulses = [], o = 1, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, opacity: o }}>
      {CHOICE_VALUES.map((v, i) => {
        const pu = pulses[i] === undefined ? 0 : pulseAt(f, pulses[i]);
        return (
          <div key={v} style={{ ...fadeUp(f, start, 10), background: i === hl ? C.green : C.card, color: i === hl ? '#fff' : C.ink, borderRadius: 18, padding: '8px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.12 * pu})` }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const P_STYLE: React.CSSProperties = { fontSize: 48, fontWeight: 600, lineHeight: 1.45 };
const tx = (s: string) => <Tex tex={s} size={52} />;

/** The full bank prompt (the variant gets its own wording). */
const Prompt: React.FC<{ x: number; y: number; w: number; o?: number; marks?: [number, number]; variant?: boolean }> = ({ x, y, w, o = 1, marks, variant }) => (
  <Card x={x} y={y} w={w} o={o} style={P_STYLE}>
    {variant ? (
      <>
        The circle goes through {tx('(0, 0)')}, {tx('(8, 0)')} and {tx('(0, 14)')}. How many{' '}
        {marks ? <Mark on={marks[0]}>right triangles</Mark> : 'right triangles'} have all three corners at{' '}
        {marks ? <Mark on={marks[1]}>whole-number points</Mark> : 'whole-number points'} on it?
      </>
    ) : (
      <>
        How many {marks ? <Mark on={marks[0]}>right triangles</Mark> : 'right triangles'} have all three vertices at points with{' '}
        {marks ? <Mark on={marks[1]}>integer coordinates</Mark> : 'integer coordinates'} on the circle through {tx('(0, 0)')}, {tx('(10, 0)')} and {tx('(0, 24)')}?
      </>
    )}
  </Card>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tThree = wf(scene, 0, 'three');
  const tWhole = wf(scene, 0, 'whole');
  const tRT = wf(scene, 1, 'right triangles');
  return (
    <>
      <Stage>
        <Circ draw={ease(f, 6, 60)} />
        <Given s={[pop(f, 0), pop(f, 2), pop(f, 4)]} />
      </Stage>
      <Text x={PX} y={170} w={800} size={140} weight={900} color={C.violet} style={fadeUp(f, tThree)}>3 points</Text>
      <Text x={PX} y={340} w={800} size={140} weight={900} color={C.primary} style={fadeUp(f, tWhole)}>1 circle</Text>
      <Tag x={PX} y={570} color={C.violet} start={tRT}>? right triangles</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [wf(scene, 1, 'zero zero'), wf(scene, 1, 'ten'), wf(scene, 1, 'and zero', 1)];
  const pulses = ['thirty', 'forty', 'sixty', 'one hundred twenty', 'two hundred twenty'].map((w) => wf(scene, 3, w));
  return (
    <>
      <Stage>
        <Circ />
        <Given pulse={t.map((x) => pulseAt(f, x))} />
      </Stage>
      <Prompt x={980} y={110} w={900} marks={[wf(scene, 2, 'right triangles'), wf(scene, 2, 'whole-number')]} o={ease(f, 4, 12)} />
      <ChoiceRow x={980} y={560} start={14} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tGrid = wf(scene, 0, 'grid points');
  const tNeg = wf(scene, 0, 'negative');
  return (
    <>
      <Stage>
        <Circ />
        <Given pulse={[0, pulseAt(f, tGrid), 0]} />
      </Stage>
      <Eq y={140} tex={T`\ldots,\ -2,\ -1,\ 0,\ 1,\ 2,\ \ldots`} size={62} start={tGrid} />
      <Tag x={PX} y={260} color={C.violet} start={tNeg}>negatives are fine</Tag>
      <Card x={PX} y={400} w={880} o={ease(f, at(scene, 1, 0.05), 12)} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.4, border: `5px solid ${C.primary}` }}>
        <span style={{ color: C.primary }}>Goal: </span>count the right triangles made from those points
      </Card>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {variant ? (
          <>
            <Axes vx={416} vy={702} />
            <Ring r={RV} />
            <Dt p={[0, 0]} m={MV} r={11} />
            <Dt p={[8, 0]} m={MV} r={11} />
            <Dt p={[0, 14]} m={MV} r={11} />
            <Lab p={[392, 745]} text="(0, 0)" anchor="end" />
            <Lab p={[730, 745]} text="(8, 0)" anchor="start" />
            <Lab p={[392, 170]} text="(0, 14)" anchor="end" />
          </>
        ) : (
          <>
            <Circ />
            <Given />
          </>
        )}
      </Stage>
      <Prompt x={980} y={100} w={900} variant={variant} o={ease(f, 2, 10)} />
      {!variant && <ChoiceRow x={980} y={560} w={400} start={0} />}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.62)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={(variant ? 1430 : 1650) / 0.62} y={670 / 0.62} tick={TICK} />
      </div>
    </>
  );
};

const Thales: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [a, b, c, d] = [M(A), M(B), M(CC), M(D)];
  const L = (i: number) => at(scene, i);
  const tTri = wf(scene, 0, 'right');
  const tD = wf(scene, 1, 'fourth');
  const tRect = wf(scene, 1, 'rectangle');
  const tDiag = wf(scene, 1, 'diagonals');
  const tTick = wf(scene, 2, 'same');
  const tCtr = wf(scene, 2, 'circle\'s center');
  const tCross = wf(scene, 2, 'crossing');
  const tDiam = wf(scene, 3, 'diameter');
  const tSecond = wf(scene, 5, 'second diameter');
  const tEq = wf(scene, 5, 'equal');
  const tRect2 = wf(scene, 5, 'rectangle');
  const tRight = wf(scene, 6, 'right angle');
  const tThird = wf(scene, 6, 'third point');
  const tSo = wf(scene, 6, 'so');
  const phase1 = win(f, tRect, L(4));
  const sides = 1 - ease(f, L(4), 14);
  const ticks1 = win(f, tTick, L(3) + 20);
  const ticks2 = ease(f, tEq, 10);
  const diam = ease(f, tDiam, 12);
  const second = ease(f, tSecond, 16);
  const dShow = Math.max(win(f, tD, L(4)), ease(f, tSecond, 8));
  const flash = f >= tThird && f < tThird + 22 ? 1 + 0.6 * Math.sin(((f - tThird) / 22) * Math.PI) : 1;
  const green = f >= tThird;
  const rm = ease(f, tRight, 8);
  return (
    <>
      <Stage>
        <Ring />
        <Poly pts={[c, a, d, b]} color={C.muted} width={5} dashed progress={ease(f, tRect, 24)} opacity={phase1} />
        <Seg a={c} b={d} color={C.muted} w={5} p={ease(f, tDiag, 16)} o={phase1} dash="10 10" />
        <Poly pts={[c, a, d, b]} color={C.muted} width={5} dashed progress={ease(f, tRect2, 20)} opacity={ease(f, tRect2, 20)} />
        <Poly pts={[a, b, c]} color={C.primary} width={8} progress={Math.max(0.001, ease(f, tTri - 12, 26))} opacity={sides} />
        <Seg a={a} b={b} color={C.green} w={11} p={diam} o={diam} />
        <Seg a={c} b={d} color={C.green} w={11} p={second} o={second} />
        <RightMark v={c} a={a} b={b} o={ease(f, tTri + 10, 8) * (1 - ease(f, L(4), 10)) * (green ? 0 : 1)} />
        {[a, b, c, d].map((q, i) => (
          <Tick key={i} a={O} b={q} color={C.ink} o={Math.max(ticks1, ticks2) * (i === 3 ? dShow : 1)} />
        ))}
        {/* four right angles of the rectangle */}
        <RightMark v={a} a={c} b={d} o={rm} size={34} />
        <RightMark v={b} a={c} b={d} o={rm} size={34} />
        <RightMark v={d} a={a} b={b} o={rm} size={34} />
        <RightMark v={c} a={a} b={b} color={C.green} o={green ? 1 : rm} s={green ? flash : 1} size={34} />
        <Dt p={A} r={11} />
        <Dt p={B} r={11} />
        <Dt p={CC} r={11} color={green ? C.green : C.ink} s={green ? flash : 1} />
        <Dt p={D} r={11} o={dShow} />
        <ScrDt p={O} r={12} color={C.amber} o={ease(f, tCross, 10)} />
        <Lab p={outward(a)} text="A" o={ease(f, tTri, 8)} />
        <Lab p={outward(b)} text="B" o={ease(f, tTri + 4, 8)} />
        <Lab p={[600, 138]} text="C" anchor="start" o={ease(f, tTri + 8, 8)} />
        <Lab p={outward(d)} text="D" o={dShow} />
      </Stage>
      <Tag x={PX} y={130} color={C.primary} start={tTri + 10} end={tCtr - 4}>right angle at C</Tag>
      <Tag x={PX} y={130} color={C.amber} start={tCtr} end={tDiam - 4}>center</Tag>
      <Tag x={PX} y={130} color={C.green} start={tDiam}>AB = diameter</Tag>
      <Tag x={PX} y={230} color={C.green} start={tSecond}>CD = diameter</Tag>
      <Card x={PX} y={340} w={880} o={win(f, tDiam, L(4))} style={{ fontSize: 48, fontWeight: 800, border: `5px solid ${C.green}`, lineHeight: 1.35 }}>
        Right angle on a circle → long side is a diameter
      </Card>
      <Text x={PX} y={340} w={860} size={48} weight={800} color={C.violet} style={{ opacity: win(f, L(4), L(5)) }}>
        Start from a diameter and any third point on the circle
      </Text>
      <Card x={PX} y={400} w={880} o={ease(f, tSo, 12)} style={{ fontSize: 48, fontWeight: 800, border: `5px solid ${C.primary}`, lineHeight: 1.35 }}>
        diameter + third point = right triangle
      </Card>
    </>
  );
};

const CircleScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g0 = M([0, 0]);
  const g1 = M([10, 0]);
  const g2 = M([0, 24]);
  const corner = M([0, 12]); // (0, 12): the foot of the 12 leg
  const tTri = wf(scene, 0, 'three points');
  const tRA = wf(scene, 0, 'right angle');
  const tDiam = wf(scene, 1, 'diameter');
  const tMid = wf(scene, 1, 'middle');
  const tFive = wf(scene, 1, 'five');
  const tLegs = wf(scene, 2, 'center');
  const t5 = wf(scene, 2, 'five');
  const t12 = wf(scene, 2, 'twelve');
  const tPyth = wf(scene, 2, 'pythagoras');
  const tSum = wf(scene, 2, 'one hundred');
  const t13 = wf(scene, 3, 'thirteen');
  const tR = wf(scene, 3, 'radius');
  return (
    <>
      <Stage>
        <Circ />
        <Poly pts={[g0, g1, g2]} color={C.primary} width={8} progress={Math.max(0.001, ease(f, tTri, 30))} />
        <RightMark v={g0} a={g1} b={g2} o={ease(f, tRA, 8)} />
        <Seg a={g1} b={g2} color={C.green} w={11} p={ease(f, tDiam, 14)} />
        <Seg a={O} b={g0} color={C.violet} w={7} p={ease(f, tLegs, 14)} />
        <Seg a={O} b={corner} color={C.amber} w={7} p={ease(f, t5, 12)} />
        <Seg a={corner} b={g0} color={C.amber} w={7} p={ease(f, t12, 14)} />
        <RightMark v={corner} a={O} b={g0} size={30} o={ease(f, t12 + 10, 8)} />
        <Given />
        <ScrDt p={O} r={12} color={C.amber} o={ease(f, tMid, 10)} s={pop(f, tMid)} />
        <Lab p={[600, 478]} text="(5, 12)" anchor="start" color={C.amber} o={ease(f, tFive, 10)} />
        <Lab p={[505, 410]} text="5" color={C.amber} o={ease(f, t5, 10)} />
        <Lab p={[410, 590]} text="12" color={C.amber} o={ease(f, t12, 10)} />
        <Lab p={[530, 610]} text="13" color={C.violet} o={ease(f, tR, 10)} anchor="start" />
      </Stage>
      <Eq y={120} tex={T`\text{right angle at } (0, 0)`} size={60} start={tRA} />
      <Tag x={PX} y={230} color={C.green} start={tDiam}>diameter</Tag>
      <Parts y={360} parts={[[T`5^2 + 12^2`, tPyth], [T`= 25 + 144`, wf(scene, 2, 'plus')], [T`= 169`, tSum]]} size={60} lastColor={C.green} />
      <Parts y={500} parts={[[T`169 = 13^2`, t13]]} size={72} />
      <Tag x={PX} y={640} color={C.violet} start={tR}>radius 13</Tag>
    </>
  );
};

const CELL_W = 130;
const CELL_H = 84;
const GX = 1000;
const GY = 290;

const Points: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const tTitle = wf(scene, 0, 'make');
  const tAcross = wf(scene, 1, 'a across');
  const tUp = wf(scene, 1, 'b up');
  const tNeed = wf(scene, 2, 'need');
  const tTry = wf(scene, 2, 'try');
  const tTwelve = wf(scene, 2, 'twelve');
  const scanIdx = Math.floor(interpolate(f, [tTry + 6, tTwelve + 24], [0, 12], clamp));
  const scanning = f >= tTry + 6 && f < tTwelve + 28;
  const tP1 = wf(scene, 3, 'five across');
  const tP1b = wf(scene, 3, 'twelve up');
  const tP2 = wf(scene, 3, 'twelve across');
  const tP2b = wf(scene, 3, 'five up');
  const rotT = [wf(scene, 4, 'all'), wf(scene, 4, 'around'), wf(scene, 4, 'eight')];
  const tAdd = wf(scene, 5, 'add');
  const tAx = [wf(scene, 5, 'thirteen'), wf(scene, 5, 'across'), wf(scene, 5, 'up'), wf(scene, 5, 'down')];
  const count = f < rotT[0] ? 2 : f < rotT[1] ? 4 : f < rotT[2] ? 6 : 8;
  const c0 = O;
  const gen: Pt = [760, 450 - Math.sqrt(R * R - 200 * 200)];
  const e1 = M([10, 24]); // (5 across, 12 up) from the centre
  const e2 = M([17, 17]); // (12 across, 5 up)
  const arrows1 = win(f, tP1, tP2 - 6);
  const arrows2 = win(f, tP2, rotT[0] - 20);
  const gridO = ease(f, tNeed, 10) * (1 - ease(f, L(4), 10));
  const qpts: Pt[] = [[10, 24], [17, 17]];
  const axis: Pt[] = [[18, 12], [5, 25], [-8, 12], [5, -1]];
  return (
    <>
      <Stage>
        <Circ />
        {/* generic a across, b up, ending on the circle (not at a grid point) */}
        <g opacity={1 - ease(f, tTry, 10)}>
          <Arrow a={c0} b={[760, 450]} color={C.violet} o={ease(f, tAcross, 10)} p={ease(f, tAcross, 14)} />
          <Arrow a={[760, 450]} b={gen} color={C.amber} o={ease(f, tUp, 10)} p={ease(f, tUp, 14)} />
          <Seg a={c0} b={gen} color={C.green} w={6} p={ease(f, tNeed, 14)} dash="12 10" />
          <Lab p={[660, 486]} text="a" color={C.violet} o={ease(f, tAcross, 10)} />
          <Lab p={[794, 360]} text="b" color={C.amber} o={ease(f, tUp, 10)} />
          <Lab p={[630, 320]} text="13" color={C.green} o={ease(f, tNeed + 6, 10)} />
        </g>
        {/* the two steps that work */}
        <Arrow a={c0} b={[670, 450]} color={C.violet} o={arrows1} p={ease(f, tP1, 12)} />
        <Arrow a={[670, 450]} b={e1} color={C.amber} o={arrows1} p={ease(f, tP1b, 14)} />
        <Lab p={[615, 480]} text="5" color={C.violet} o={arrows1 * ease(f, tP1, 8)} />
        <Lab p={[710, 320]} text="12" color={C.amber} o={arrows1 * ease(f, tP1b, 8)} />
        <Arrow a={c0} b={[824, 450]} color={C.violet} o={arrows2} p={ease(f, tP2, 14)} />
        <Arrow a={[824, 450]} b={e2} color={C.amber} o={arrows2} p={ease(f, tP2b, 12)} />
        <Lab p={[690, 480]} text="12" color={C.violet} o={arrows2 * ease(f, tP2, 8)} />
        <Lab p={[872, 395]} text="5" color={C.amber} o={arrows2 * ease(f, tP2b, 8)} anchor="start" />
        {/* quarter-turn copies */}
        {[1, 2, 3].map((k) =>
          qpts.map((p, i) => {
            if (f < rotT[k - 1] - 18) return null;
            const t = ease(f, rotT[k - 1] - 18, 18);
            const prev = rotAbout(p, CEN, k - 1);
            const a0 = (Math.PI / 2) * t;
            const dx = prev[0] - CEN[0];
            const dy = prev[1] - CEN[1];
            const q: Pt = [CEN[0] + dx * Math.cos(a0) - dy * Math.sin(a0), CEN[1] + dx * Math.sin(a0) + dy * Math.cos(a0)];
            return <Dt key={`${k}-${i}`} p={q} r={10} color={C.primary} />;
          }),
        )}
        {qpts.map((p, i) => (
          <Dt key={`q${i}`} p={p} r={10} color={C.primary} s={pop(f, i === 0 ? tP1b + 8 : tP2b + 8)} />
        ))}
        {/* the four on the axes through the centre */}
        {axis.map((p, j) => {
          return <Seg key={`s${j}`} a={O} b={M(p)} color={C.violet} w={5} p={ease(f, tAx[j], 12)} o={0.7} />;
        })}
        {axis.map((p, j) => <Dt key={`a${j}`} p={p} r={11} color={C.violet} s={pop(f, tAx[j] + 6)} />)}
        {[[690, 420], [600, 300], [415, 420], [600, 600]].map((lp, j) => (
          <Lab key={`l${j}`} p={[lp[0], lp[1]]} text="13" color={C.violet} o={ease(f, tAx[j] + 8, 8)} />
        ))}
        <ScrDt p={O} r={9} color={C.amber} />
        <Given />
      </Stage>
      <Text x={GX} y={110} w={500} size={56} weight={900} color={C.primary} style={fadeUp(f, tTitle)}>Make a list</Text>
      <Eq y={190} tex={T`a^2 + b^2 = 169`} size={64} start={tNeed} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: gridO }}>
        {range(12).map((i) => {
          const n = i + 1;
          const on = (n === 5 && f >= tP1) || (n === 12 && f >= tP2 - 18);
          const cur = scanning && i === scanIdx;
          return (
            <div key={i} style={{ position: 'absolute', left: GX + (i % 6) * CELL_W, top: GY + Math.floor(i / 6) * CELL_H, width: CELL_W - 10, height: CELL_H - 10, borderRadius: 16, background: on ? C.green : cur ? C.amber : C.card, color: on || cur ? '#fff' : C.ink, border: `3px solid ${on ? C.green : cur ? C.amber : C.line}`, fontSize: 52, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {n}
            </div>
          );
        })}
      </div>
      <BigNum x={PX} y={290} n={count} label="grid points" color={C.primary} o={ease(f, L(4), 10) * (1 - ease(f, tAdd, 10))} />
      <Parts y={290} parts={[[T`8 + 4`, wf(scene, 5, 'four')], [T`= 12`, wf(scene, 5, 'twelve')]]} size={84} lastColor={C.green} />
      <Text x={PX} y={430} w={860} size={52} weight={800} color={C.violet} style={{ ...fadeUp(f, tAx[0]), opacity: ease(f, tAx[0], 10) }}>4 points: across, up and down</Text>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const [a, b] = [M(A), M(B)];
  const tPair = wf(scene, 0, 'pair');
  const dT = (i: number) => Math.round(tPair + i * 13);
  const tTwelve = wf(scene, 1, 'twelve');
  const tSix = wf(scene, 1, 'six');
  const tDiams = wf(scene, 1, 'diameters');
  const stepA = wf(scene, 2, 'corner');
  const stepB = wf(scene, 2, 'ten') + 10;
  const k = Math.min(9, Math.max(0, Math.floor(interpolate(f, [stepA, stepB], [0, 10], clamp))));
  const stepping = f >= stepA && f < L(3);
  const cur = THIRD[k];
  const cs = M(cur);
  const tri = ease(f, stepA, 10) * (1 - ease(f, L(3), 12));
  const counter = stepping ? k + 1 : 10;
  const tOnly = wf(scene, 3, 'only');
  const tSixT = wf(scene, 4, 'six');
  const tIs = wf(scene, 4, 'is');
  const tSixty = wf(scene, 5, 'sixty');
  const diamFade = ease(f, L(2), 14);
  const answer = ease(f, tSixty, 8);
  return (
    <>
      <Stage>
        <Circ />
        {DIAMS.map((p, i) => {
          const first = i === 0;
          const p1 = ease(f, dT(i), 8);
          if (p1 <= 0) return null;
          return <Seg key={i} a={M(p)} b={M(opp(p, CEN))} color={first ? C.green : C.violet} w={first ? 9 : 5} p={p1} o={first ? 1 : 0.55 * (1 - diamFade)} />;
        })}
        {PTS12.map((p, i) => {
          const idx = THIRD.findIndex((q) => same(q, p));
          const visited = f >= stepA && idx >= 0 && idx <= k && f < L(3) + 20;
          return <Dt key={i} p={p} r={visited ? 11 : 9} color={visited ? C.primary : C.ink} />;
        })}
        <Dt p={A} r={12} color={C.green} />
        <Dt p={B} r={12} color={C.green} />
        {tri > 0 && (
          <g opacity={tri}>
            <Seg a={a} b={cs} color={C.primary} w={6} />
            <Seg a={b} b={cs} color={C.primary} w={6} />
            <RightMark v={cs} a={a} b={b} size={32} />
            <circle cx={cs[0]} cy={cs[1]} r={20} fill="none" stroke={C.amber} strokeWidth={6} />
          </g>
        )}
        <Given o={0} />
      </Stage>
      <Tag x={PX} y={130} color={C.green} start={wf(scene, 0, 'diameter')} end={L(1)}>long side = diameter</Tag>
      <Parts y={150} parts={[[T`12 \div 2`, tTwelve], [T`= 6`, tSix]]} size={84} end={L(2)} lastColor={C.violet} />
      <Text x={PX} y={290} w={800} size={56} weight={800} color={C.violet} style={{ opacity: win(f, tDiams, L(2)) }}>6 diameters</Text>
      <BigNum x={PX} y={120} n={counter} label="third corners" color={C.green} o={ease(f, stepA, 8) * (1 - ease(f, tOnly, 10))} />
      <Card x={PX} y={130} w={880} o={ease(f, tOnly, 12)} style={{ fontSize: 48, fontWeight: 800, border: `5px solid ${C.primary}`, lineHeight: 1.4 }}>
        1 right triangle<br />→ 1 long side<br />→ 1 diameter
      </Card>
      <div style={{ position: 'absolute', left: PX, top: 450, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, tSixT, 8) }}>
        <Tex tex={T`6 \times 10 =`} size={84} />
        <span style={{ position: 'relative', fontSize: 84, fontWeight: 900, minWidth: 130 }}>
          <span style={{ opacity: ease(f, tIs, 8) * (1 - answer), color: C.muted }}>?</span>
          <span style={{ position: 'absolute', left: 0, top: 0, color: C.green, opacity: answer, transform: `scale(${Math.min(1.1, pop(f, tSixty))})`, transformOrigin: '0 50%' }}>60</span>
        </span>
      </div>
      <ChoiceRow x={PX} y={620} w={880} start={L(4)} hl={f >= tSixty ? 2 : -1} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

const Sol2Circle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g0 = M([0, 0]);
  const g1 = M([10, 0]);
  const g2 = M([0, 24]);
  const t1 = wf(scene, 1, 'zero zero');
  const tHalf1 = wf(scene, 1, 'halfway');
  const tX = wf(scene, 1, 'x equals');
  const t2 = wf(scene, 2, 'zero zero');
  const tHalf2 = wf(scene, 2, 'y');
  const tSame = wf(scene, 2, 'same');
  const tAnother = wf(scene, 0, 'another');
  const x1 = ease(f, t1, 14);
  const x2 = ease(f, t2, 14);
  return (
    <>
      <Stage>
        <Circ />
        <Seg a={g0} b={g1} color={C.violet} w={9} p={x1} />
        <Seg a={g0} b={g2} color={C.amber} w={9} p={x2} />
        <Seg a={[560, 130]} b={[560, 790]} color={C.violet} w={5} p={ease(f, tHalf1, 16)} dash="14 12" />
        <Seg a={[230, 450]} b={[900, 450]} color={C.amber} w={5} p={ease(f, tHalf2, 16)} dash="14 12" />
        <Tick a={g0} b={g1} color={C.violet} o={ease(f, tHalf1, 10)} />
        <Tick a={g0} b={g2} color={C.amber} o={ease(f, tHalf2, 10)} />
        <Lab p={[505, 664]} text="5" color={C.violet} o={ease(f, tHalf1 + 4, 8)} />
        <Lab p={[615, 664]} text="5" color={C.violet} o={ease(f, tHalf1 + 8, 8)} />
        <Lab p={[410, 582]} text="12" color={C.amber} o={ease(f, tHalf2 + 4, 8)} />
        <Lab p={[410, 318]} text="12" color={C.amber} o={ease(f, tHalf2 + 8, 8)} />
        <Given />
        <ScrDt p={O} r={13} color={C.green} o={ease(f, tSame, 8)} s={pop(f, tSame)} />
        <Lab p={[600, 478]} text="(5, 12)" anchor="start" color={C.green} o={ease(f, tSame + 4, 10)} />
      </Stage>
      <Tag x={PX} y={130} color={C.violet} start={tAnother}>find the center another way</Tag>
      <Eq y={290} tex={T`x = 5`} size={84} start={tX} color={C.violet} />
      <Eq y={430} tex={T`y = 12`} size={84} start={wf(scene, 2, 'y equals')} color={C.amber} />
      <Eq y={580} tex={T`\text{center } (5, 12)`} size={72} start={tSame} color={C.green} />
    </>
  );
};

const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const P: Pt = [-7, 17];
  const pS = M(P);
  const through = DIAMS.findIndex((p) => same(p, P) || same(opp(p, CEN), P));
  const others = DIAMS.filter((_, i) => i !== through);
  const tPick = wf(scene, 0, 'pick');
  const tTwelve = wf(scene, 0, 'twelve');
  const tMiss = wf(scene, 1, 'misses');
  const tSix = wf(scene, 2, 'six');
  const tMinus = wf(scene, 2, 'minus');
  const tThrough = wf(scene, 2, 'through');
  const tLeaves = wf(scene, 2, 'leaves');
  const stepA = tLeaves - 8;
  const stepB = L(3) + 20;
  const k = Math.min(4, Math.max(0, Math.floor(interpolate(f, [stepA, stepB], [0, 5], clamp))));
  const stepping = f >= stepA && f < stepB + 6;
  const dia = others[k];
  const e1 = M(dia);
  const e2 = M(opp(dia, CEN));
  const triO = ease(f, tMiss, 12) * (1 - ease(f, stepA, 10)) ;
  const stepO = ease(f, stepA, 10) * (1 - ease(f, L(4), 10));
  const demo = others[3]; // a diameter that misses P, shown while it is explained
  const d1 = M(demo);
  const d2 = M(opp(demo, CEN));
  const redIn = ease(f, tThrough, 12);
  const tFive = wf(scene, 2, 'five');
  const tTimes = wf(scene, 4, 'times');
  const tSixty = wf(scene, 4, 'sixty');
  const tOnly = wf(scene, 3, 'only');
  const tWhen = wf(scene, 5, 'halfway');
  const gen: Pt[] = [[330, 300], [760, 380], [500, 640]];
  const circ = (() => {
    const [p, q, r] = gen;
    const dd = 2 * (p[0] * (q[1] - r[1]) + q[0] * (r[1] - p[1]) + r[0] * (p[1] - q[1]));
    const ux = ((p[0] ** 2 + p[1] ** 2) * (q[1] - r[1]) + (q[0] ** 2 + q[1] ** 2) * (r[1] - p[1]) + (r[0] ** 2 + r[1] ** 2) * (p[1] - q[1])) / dd;
    const uy = ((p[0] ** 2 + p[1] ** 2) * (r[0] - q[0]) + (q[0] ** 2 + q[1] ** 2) * (p[0] - r[0]) + (r[0] ** 2 + r[1] ** 2) * (q[0] - p[0])) / dd;
    return [ux, uy] as Pt;
  })();
  const bis = (p: Pt, q: Pt): [Pt, Pt] => {
    const m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const d: Pt = [-(q[1] - p[1]), q[0] - p[0]];
    const l = Math.hypot(d[0], d[1]);
    return [[m[0] - (d[0] / l) * 180, m[1] - (d[1] / l) * 180], [m[0] + (d[0] / l) * 180, m[1] + (d[1] / l) * 180]];
  };
  const genO = ease(f, tWhen - 4, 14);
  const mainO = 1 - genO;
  const b1 = bis(gen[0], gen[1]);
  const b2 = bis(gen[1], gen[2]);
  return (
    <>
      <Stage>
        <g opacity={mainO}>
          <Circ axes={false} />
          {DIAMS.map((p, i) => (
            <Seg key={i} a={M(p)} b={M(opp(p, CEN))} color={i === through ? C.red : C.violet} w={i === through ? 8 : 4} p={i === through ? redIn : ease(f, tMiss - 20, 14)} o={i === through ? 1 : 0.4 * (1 - 0.6 * stepO)} />
          ))}
          {PTS12.map((p, i) => <Dt key={i} p={p} />)}
          {triO > 0 && (
            <g opacity={triO}>
              <Seg a={d1} b={pS} color={C.primary} w={6} />
              <Seg a={d2} b={pS} color={C.primary} w={6} />
              <Seg a={d1} b={d2} color={C.green} w={7} />
              <RightMark v={pS} a={d1} b={d2} size={34} />
            </g>
          )}
          {stepO > 0 && stepping && (
            <g opacity={stepO}>
              <Seg a={e1} b={pS} color={C.primary} w={6} />
              <Seg a={e2} b={pS} color={C.primary} w={6} />
              <Seg a={e1} b={e2} color={C.green} w={6} />
              <RightMark v={pS} a={e1} b={e2} size={34} />
            </g>
          )}
          <Dt p={P} r={16} color={C.violet} s={pop(f, 4)} />
          <circle cx={pS[0]} cy={pS[1]} r={30} fill="none" stroke={C.violet} strokeWidth={6} opacity={ease(f, tPick, 10)} />
          <Lab p={[252, 340]} text="P" color={C.violet} anchor="end" o={ease(f, tPick, 10)} />
          {redIn > 0 && (
            <g opacity={redIn}>
              <line x1={M([17, 7])[0] - 28} y1={M([17, 7])[1] - 28} x2={M([17, 7])[0] + 28} y2={M([17, 7])[1] + 28} stroke={C.red} strokeWidth={11} strokeLinecap="round" />
              <line x1={M([17, 7])[0] + 28} y1={M([17, 7])[1] - 28} x2={M([17, 7])[0] - 28} y2={M([17, 7])[1] + 28} stroke={C.red} strokeWidth={11} strokeLinecap="round" />
            </g>
          )}
        </g>
        {/* a three-dot triangle with no right angle */}
        <g opacity={genO}>
          <Poly pts={gen} color={C.primary} width={7} />
          <Seg a={b1[0]} b={b1[1]} color={C.violet} w={5} dash="14 12" p={ease(f, tWhen + 12, 14)} />
          <Seg a={b2[0]} b={b2[1]} color={C.amber} w={5} dash="14 12" p={ease(f, tWhen + 26, 14)} />
          <Tick a={gen[0]} b={gen[1]} color={C.violet} o={ease(f, tWhen + 12, 8)} />
          <Tick a={gen[1]} b={gen[2]} color={C.amber} o={ease(f, tWhen + 26, 8)} />
          {gen.map((p, i) => <ScrDt key={i} p={p} r={11} />)}
          <ScrDt p={circ} r={13} color={C.green} o={ease(f, tWhen + 40, 8)} />
        </g>
      </Stage>
      <Tag x={PX} y={130} color={C.violet} start={tTwelve} end={L(2)}>12 points to pick from</Tag>
      <Parts y={260} parts={[[T`6`, tSix], [T`- 1`, tMinus], [T`= 5`, tFive]]} size={84} lastColor={C.green} end={L(4)} />
      <BigNum x={PX} y={400} n={Math.min(5, stepping ? k + 1 : 5)} label="triangles" color={C.green} o={ease(f, stepA, 8) * (1 - ease(f, L(4), 10))} />
      <Card x={PX} y={600} w={880} o={ease(f, tOnly, 12) * (1 - ease(f, L(4), 10))} style={{ fontSize: 48, fontWeight: 800, border: `5px solid ${C.primary}`, lineHeight: 1.35 }}>
        1 triangle → 1 right angle → counted once
      </Card>
      <Parts y={150} parts={[[T`12 \times 5`, tTimes - 20], [T`= 60`, tSixty]]} size={92} lastColor={C.green} end={L(5)} />
      <Tag x={PX} y={400} color={C.violet} start={tWhen} end={INF}>three points, no right angle</Tag>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const TrapCard: React.FC<{ o: number; letter: string; parts: [string, number][]; strike: number; w: number }> = ({ o, letter, parts, strike, w }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  const s = ease(f, strike, 8);
  return (
    <div style={{ opacity: o }}>
      <Tag x={PX} y={115} color={C.red} start={0}>Choice {letter}</Tag>
      <Parts y={215} parts={parts} size={78} color={C.red} />
      <div style={{ position: 'absolute', left: PX - 8, top: 266, height: 10, width: w * s, background: C.red, borderRadius: 6, opacity: s > 0 ? 0.9 : 0, transform: 'rotate(-2deg)' }} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const oD = win(f, L(0), L(2));
  const oE = win(f, L(2), L(3));
  const oB = win(f, L(3), L(5));
  const oA = ease(f, L(5), 10);
  const [a, b] = [M(A), M(B)];
  const nrm = [0.385, 0.923]; // unit normal to A B (screen), pointing down
  const sh = (p: Pt, s: number): Pt => [p[0] + nrm[0] * s, p[1] + nrm[1] * s];
  const tr = M(CC); // the third corner drawn in the "twice" picture
  const dTri = ease(f, L(1), 14) * oD;
  const dA = ease(f, wf(scene, 1, 'each'), 18);
  const dB = ease(f, wf(scene, 1, 'two ends', 1), 18);
  const iso: Pt[] = [[0, 24], [10, 0]];
  const tEqual = wf(scene, 3, 'equal');
  const tTwoOf = wf(scene, 4, 'two');
  const eP = [M([0, 0]), M([10, 0]), M([5, 25])];
  return (
    <>
      <Stage>
        <Circ axes={false} />
        {PTS12.map((p, i) => <Dt key={i} p={p} />)}
        {oD > 0 && (
          <g opacity={oD}>
            <Seg a={a} b={b} color={C.green} w={8} p={dTri} />
            <Seg a={a} b={tr} color={C.primary} w={6} p={dTri} />
            <Seg a={b} b={tr} color={C.primary} w={6} p={dTri} />
            <RightMark v={tr} a={a} b={b} size={32} o={dTri} />
            <Arrow a={sh(a, 40)} b={sh(b, 40)} color={C.violet} o={dA} p={dA} />
            <Arrow a={sh(b, -40)} b={sh(a, -40)} color={C.amber} o={dB} p={dB} />
          </g>
        )}
        {oE > 0 && (
          <g opacity={oE}>
            <Poly pts={eP} color={C.red} width={7} progress={ease(f, wf(scene, 2, 'most'), 16)} />
            {eP.map((p, i) => <ScrDt key={i} p={p} r={12} color={C.red} />)}
          </g>
        )}
        {oB > 0 && (
          <g opacity={oB}>
            <Seg a={a} b={b} color={C.green} w={8} />
            {iso.map((p, i) => {
              const c = M(p);
              const on = ease(f, tEqual + i * 10, 12);
              return (
                <g key={i}>
                  <Seg a={a} b={c} color={C.primary} w={6} p={on} />
                  <Seg a={b} b={c} color={C.primary} w={6} p={on} />
                  <RightMark v={c} a={a} b={b} size={30} o={on} />
                  <Tick a={a} b={c} color={C.ink} o={on} />
                  <Tick a={b} b={c} color={C.ink} o={on} />
                </g>
              );
            })}
            <Dt p={A} r={12} color={C.green} />
            <Dt p={B} r={12} color={C.green} />
          </g>
        )}
        {oA > 0 && (
          <g opacity={oA}>
            <Seg a={a} b={b} color={C.green} w={8} />
            {THIRD.map((p, i) => <Dt key={i} p={p} r={11} color={C.primary} s={pop(f, wf(scene, 5, 'ten') + i * 2)} />)}
            <Dt p={A} r={12} color={C.green} />
            <Dt p={B} r={12} color={C.green} />
          </g>
        )}
      </Stage>
      <TrapCard o={oD} letter="D" strike={wf(scene, 1, 'twice')} w={140} parts={[[T`120`, wf(scene, 0, 'one hundred')], [T`= 12 \times 10`, wf(scene, 0, 'twelve')]]} />
      <TrapCard o={oE} letter="E" strike={wf(scene, 2, 'most')} w={140} parts={[[T`220`, wf(scene, 2, 'two hundred')]]} />
      <TrapCard o={oB} letter="B" strike={wf(scene, 4, 'but')} w={96} parts={[[T`48`, wf(scene, 3, 'forty')], [T`= 6 \times 8`, wf(scene, 4, 'six')]]} />
      <TrapCard o={oA} letter="A" strike={wf(scene, 5, 'but')} w={96} parts={[[T`36`, wf(scene, 5, 'thirty')], [T`= 6 \times 6`, wf(scene, 5, 'six')]]} />
      {/* D extras */}
      <Text x={PX} y={340} w={860} size={52} weight={800} color={C.violet} style={{ opacity: oD * ease(f, wf(scene, 1, 'each'), 10) }}>from this end</Text>
      <Text x={PX} y={420} w={860} size={52} weight={800} color={C.amber} style={{ opacity: oD * ease(f, wf(scene, 1, 'two ends', 1), 10) }}>from that end</Text>
      <div style={{ position: 'absolute', left: PX, top: 510, whiteSpace: 'nowrap', opacity: oD * ease(f, wf(scene, 1, 'twice'), 10) }}>
        <span style={{ fontSize: 130, fontWeight: 900, color: C.red }}>× 2</span>
        <span style={{ fontSize: 52, fontWeight: 800, color: C.muted, marginLeft: 24 }}>each triangle twice</span>
      </div>
      {/* E extras */}
      <Text x={PX} y={340} w={860} size={52} weight={800} color={C.muted} style={{ opacity: oE * ease(f, wf(scene, 2, 'pick'), 10) }}>pick any 3 of the 12 points</Text>
      <Text x={PX} y={440} w={860} size={56} weight={900} color={C.red} style={{ opacity: oE * ease(f, wf(scene, 2, 'no'), 10) }}>this one has no right angle</Text>
      <Eq y={550} tex={T`\dfrac{12 \times 11 \times 10}{3 \times 2 \times 1} = 220`} size={60} start={wf(scene, 2, 'pick')} end={L(3)} color={C.muted} />
      {/* B extras */}
      <Text x={PX} y={340} w={860} size={52} weight={800} color={C.muted} style={{ opacity: oB * ease(f, wf(scene, 3, 'two equal sides'), 10) }}>two equal short sides</Text>
      <Parts y={440} parts={[[T`10 - 2 = 8`, tTwoOf]]} size={72} end={L(5)} />
      <Text x={PX} y={570} w={860} size={56} weight={900} color={C.green} style={{ opacity: oB * ease(f, wf(scene, 4, 'they count'), 10) }}>they count too!</Text>
      {/* A extras */}
      <Text x={PX} y={340} w={860} size={56} weight={900} color={C.green} style={{ opacity: oA * ease(f, wf(scene, 5, 'ten'), 10) }}>10 third corners, not 6</Text>
    </>
  );
};

const VFig: React.FC<{ children?: React.ReactNode; draw?: number }> = ({ children, draw = 1 }) => (
  <Stage>
    <Axes vx={416} vy={702} />
    <Ring r={RV} draw={draw} />
    <Dt p={[0, 0]} m={MV} r={11} />
    <Dt p={[8, 0]} m={MV} r={11} />
    <Dt p={[0, 14]} m={MV} r={11} />
    <Lab p={[392, 745]} text="(0, 0)" anchor="end" />
    <Lab p={[730, 745]} text="(8, 0)" anchor="start" />
    <Lab p={[392, 170]} text="(0, 14)" anchor="end" />
    {children}
  </Stage>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VFig draw={ease(f, 8, 50)} />
      <Prompt x={980} y={130} w={900} variant marks={[wf(scene, 1, 'right triangles'), wf(scene, 1, 'whole-number')]} o={ease(f, 4, 12)} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = MV;
  const g0 = mv([0, 0]);
  const g1 = mv([8, 0]);
  const g2 = mv([0, 14]);
  const OV: Pt = [560, 450];
  const tRA = wf(scene, 0, 'right angle');
  const tSo = wf(scene, 0, 'so');
  const tHalf = wf(scene, 0, 'halfway');
  const tFour = wf(scene, 0, 'four');
  const tSeven = wf(scene, 0, 'seven');
  const tSq1 = wf(scene, 1, 'four squared');
  const tIs = wf(scene, 1, 'is');
  const t65 = wf(scene, 1, 'sixty-five');
  const tNeed = wf(scene, 1, 'so');
  const dropT = [wf(scene, 2, 'one'), wf(scene, 2, 'four'), wf(scene, 2, 'seven'), wf(scene, 2, 'eight')];
  const tQ = wf(scene, 2, 'four quarters');
  const rotT = [tQ + 4, tQ + 20, tQ + 36];
  const tSixteen = wf(scene, 2, 'sixteen');
  const tPerfect = wf(scene, 3, 'perfect');
  const tStraight = wf(scene, 3, 'straight');
  const tEight = wf(scene, 4, 'eight');
  const tFourteen = wf(scene, 4, 'fourteen');
  const tEightTimes = wf(scene, 4, 'eight times');
  const t112 = wf(scene, 4, 'one hundred');
  const vpt = (p: Pt) => mv(p);
  const work = 1 - ease(f, at(scene, 3), 12); // the centre work leaves before the red cross and the diameters
  const reps = VDIAMS;
  return (
    <>
      <VFig>
        <g opacity={work}>
          <Poly pts={[g0, g1, g2]} color={C.primary} width={7} progress={ease(f, tRA, 20)} opacity={ease(f, tRA, 8)} />
          <RightMark v={g0} a={g1} b={g2} o={ease(f, tRA + 6, 8)} />
          <Seg a={g1} b={g2} color={C.green} w={10} p={ease(f, tSo, 14)} />
          <Arrow a={g0} b={vpt([4, 0])} color={C.violet} o={ease(f, tFour, 8)} p={ease(f, tFour, 14)} />
          <Arrow a={vpt([4, 0])} b={OV} color={C.amber} o={ease(f, tSeven, 8)} p={ease(f, tSeven, 16)} />
          <Seg a={OV} b={g0} color={C.violet} w={6} p={ease(f, tIs, 14)} dash="12 10" />
          <Lab p={[488, 672]} text="4" color={C.violet} o={ease(f, tFour + 6, 8)} />
          <Lab p={[600, 580]} text="7" color={C.amber} o={ease(f, tSeven + 6, 8)} />
          <Lab p={[600, 410]} text="(4, 7)" color={C.amber} anchor="start" o={ease(f, tSeven + 10, 10)} />
        </g>
        {/* the straight-across, up and down spots: none are on the grid */}
        {reps.map((p, i) => <Seg key={`d${i}`} a={vpt(p)} b={vpt(opp(p, VCEN))} color={C.violet} w={4} p={ease(f, tEight + i * 3, 10)} o={0.5} />)}
        <ScrDt p={OV} r={13} color={C.amber} o={ease(f, tHalf, 10)} s={pop(f, tHalf)} />
        {VQ.map((p, i) => <Dt key={`q${i}`} p={p} m={mv} r={11} color={C.primary} s={pop(f, dropT[i] + 4)} />)}
        {[1, 2, 3].map((k) =>
          VQ.map((p, i) => {
            if (f < rotT[k - 1] - 16) return null;
            const t = ease(f, rotT[k - 1] - 16, 16);
            const prev = rotAbout(p, VCEN, k - 1);
            const a0 = (Math.PI / 2) * t;
            const dx = prev[0] - VCEN[0];
            const dy = prev[1] - VCEN[1];
            const q: Pt = [VCEN[0] + dx * Math.cos(a0) - dy * Math.sin(a0), VCEN[1] + dx * Math.sin(a0) + dy * Math.cos(a0)];
            return <Dt key={`${k}-${i}`} p={q} m={mv} r={11} color={C.primary} />;
          }),
        )}
        {f >= tStraight && (
          <g opacity={win(f, tStraight, tEight)}>
            <Seg a={[560, 130]} b={[560, 790]} color={C.red} w={4} dash="12 12" />
            <Seg a={[230, 450]} b={[900, 450]} color={C.red} w={4} dash="12 12" />
          </g>
        )}
      </VFig>
      <Tag x={PX} y={130} color={C.green} start={tSo} end={at(scene, 1)}>diameter</Tag>
      <Eq y={235} tex={T`\text{center } (4, 7)`} size={72} start={tSeven} end={tNeed - 6} color={C.amber} />
      <Parts y={125} parts={[[T`4^2 + 7^2`, tSq1], [T`= 16 + 49`, tIs], [T`= 65`, t65]]} size={64} lastColor={C.green} end={tNeed + 400} />
      <Eq y={235} tex={T`a^2 + b^2 = 65`} size={64} start={tNeed} />
      <div style={{ position: 'absolute', left: PX, top: 340, display: 'flex', gap: 16, whiteSpace: 'nowrap' }}>
        {VQ.map((p, i) => (
          <div key={i} style={{ ...fadeUp(f, dropT[i], 10), background: C.card, borderRadius: 16, padding: '6px 18px', fontSize: 48, fontWeight: 800, color: C.primary, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {[1, 4, 7, 8][i]}, {[8, 7, 4, 1][i]}
          </div>
        ))}
      </div>
      <Parts y={470} parts={[[T`4 \times 4`, tQ], [T`= 16`, tSixteen]]} size={72} end={tPerfect - 8} />
      <Eq y={450} tex={T`8^2 = 64 < 65 < 81 = 9^2`} size={60} start={tPerfect} end={tEight - 10} />
      <Text x={PX} y={570} w={860} size={52} weight={800} color={C.red} style={{ opacity: win(f, tStraight, tEight - 10) }}>no grid points on these lines</Text>
      <Parts y={450} parts={[[T`16 \div 2 = 8`, tEight]]} size={64} />
      <Parts y={540} parts={[[T`16 - 2 = 14`, tFourteen]]} size={64} />
      <Parts y={650} parts={[[T`8 \times 14`, tEightTimes], [T`= 112`, t112]]} size={84} lastColor={C.green} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const [a, b, c] = [M(A), M(B), M(CC)];
  const cardOut = 1 - ease(f, L(2), 10);
  const tLong = wf(scene, 0, 'long side');
  const t1 = wf(scene, 1, 'center');
  const t2 = wf(scene, 1, 'list');
  const t3 = wf(scene, 1, 'multiply');
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Stage>
          <Ring />
          <Poly pts={[a, b, c]} color={C.primary} width={8} />
          <Seg a={a} b={b} color={C.green} w={11} p={ease(f, tLong, 14)} />
          <RightMark v={c} a={a} b={b} />
          <Dt p={A} r={11} />
          <Dt p={B} r={11} />
          <Dt p={CC} r={11} />
        </Stage>
        <Card x={PX} y={130} w={880} o={ease(f, 4, 12)} style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.3 }}>
          Right angle on a circle → long side = diameter
        </Card>
        {[['1', 'Find the center', t1], ['2', 'List the grid points', t2], ['3', 'Diameters × third corners', t3]].map(([n, t, s], i) => (
          <div key={i} style={{ position: 'absolute', left: PX, top: 360 + i * 120, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, s as number) }}>
            <span style={{ background: C.violet, color: '#fff', borderRadius: 999, width: 64, height: 64, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{n}</span>
            <span style={{ fontSize: 52, fontWeight: 800, color: C.ink }}>{t}</span>
          </div>
        ))}
      </div>
      <SignOff start={L(2) + 4} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-thales': Thales,
  'sol1-circle': CircleScene,
  'sol1-points': Points,
  'sol1-count': Count,
  'sol2-circle': Sol2Circle,
  'sol2-corner': Corner,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

void (null as unknown as Scene);

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the circle, the axes and the three given points. No answer, no helper lines.
export const Thumb: React.FC = () => {
  const m = mk(245, 504, 17);
  const g = [m([0, 0]), m([10, 0]), m([0, 24])];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Only', 'Three', <span key="c" style={{ color: C.red }}>Clues?</span>]}>
      <svg viewBox="0 0 660 680" style={{ width: '100%', height: '100%' }}>
        <line x1={60} y1={504} x2={620} y2={504} stroke={C.line} strokeWidth={5} />
        <line x1={245} y1={30} x2={245} y2={640} stroke={C.line} strokeWidth={5} />
        <circle cx={330} cy={300} r={221} fill={C.card} stroke={C.ink} strokeWidth={8} />
        {g.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={13} fill={C.ink} stroke="#fff" strokeWidth={3} />)}
        <text x={225} y={548} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={46} textAnchor="end">(0, 0)</text>
        <text x={440} y={548} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={46} textAnchor="start">(10, 0)</text>
        <text x={225} y={78} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={46} textAnchor="end">(0, 24)</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
