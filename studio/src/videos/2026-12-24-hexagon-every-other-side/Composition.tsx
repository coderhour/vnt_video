import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hexagon-every-other-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const INK = C.ink;
const GCOL = [C.violet, C.amber, C.blue]; // the three groups in the shaded triangle
const SHADE = C.primary;

/** Scene-relative frame of a spoken phrase in line i (whole tokens of words.json; "twenty-four" is one token). */
const wf = (s: Scene, i: number, phrase: string, { nth = 0, off = 0 } = {}) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1] + off;
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
const L = (s: Scene, i: number) => s.lines[i].from;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

// ---------- the lattice: x in little sides, y in rows of height √3/2 ----------
type Pt = [number, number];
type G = { cx: number; cy: number; h: number };
const K = Math.sqrt(3) / 2;
const px = (g: G, [a, b]: Pt): Pt => [g.cx + a * g.h, g.cy + b * g.h * K];
const poly = (g: G, ps: Pt[]) => ps.map((p) => px(g, p).map((v) => v.toFixed(2)).join(',')).join(' ');
const HEX: Pt[] = [[-1, -2], [1, -2], [2, 0], [1, 2], [-1, 2], [-2, 0]]; // clockwise from the top left
const TRI: Pt[] = [[-1.5, -1], [1.5, -1], [0, 2]];
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mean = (ps: Pt[]): Pt => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
const inside = (p: Pt, ps: Pt[]) => {
  const s = ps.map((a, i) => { const b = ps[(i + 1) % ps.length]; return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0; });
  return s.every(Boolean) || !s.some(Boolean);
};
/** Three equal trapezoids (3 pieces each), one at each corner of the shaded triangle, as a pinwheel. */
const ZOIDS: Pt[][] = range(3).map((i) => {
  const a = TRI[i], b = TRI[(i + 1) % 3], c = TRI[(i + 2) % 3];
  const ab = mix(a, b, 1 / 3), ac = mix(a, c, 1 / 3);
  return [a, mix(a, b, 2 / 3), [ab[0] + ac[0] - a[0], ab[1] + ac[1] - a[1]], ac];
});
const SECTORS: Pt[][] = range(6).map((i) => [[0, 0], HEX[i], HEX[(i + 1) % 6]]);
type Piece = { v: Pt[]; c: Pt; sector: number; row: number; group: number };
const PIECES: Piece[] = [-2, -1, 0, 1].flatMap((b) =>
  range(17).map((j) => -4 + j / 2).flatMap((x): Pt[][] => [
    [[x, b], [x - 0.5, b + 1], [x + 0.5, b + 1]],
    [[x, b + 1], [x - 0.5, b], [x + 0.5, b]],
  ]).filter((v) => v.every(([a, y]) => Math.abs(a) <= 2 - Math.abs(y) / 2 && Number.isInteger(a - y / 2)))
    .map((v) => {
      const c = mean(v);
      return { v, c, sector: SECTORS.findIndex((s) => inside(c, s)), row: inside(c, TRI) ? 1 - b : -1, group: ZOIDS.findIndex((z) => inside(c, z)) };
    }));
if (PIECES.length !== 6 * 4 || PIECES.filter((p) => p.row >= 0).length !== 9 || [0, 1, 2].some((g) => PIECES.filter((p) => p.group === g).length !== 3)) {
  throw new Error('lattice pieces are wrong');
}

const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>{children}</svg>
);
/** Line drawn from a to b as p goes 0→1. */
const Seg: React.FC<{ g: G; a: Pt; b: Pt; p?: number; w?: number; color?: string }> = ({ g, a, b, p = 1, w = 5, color = INK }) => {
  if (p <= 0) return null;
  const [x1, y1] = px(g, a), [x2, y2] = px(g, mix(a, b, p));
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" />;
};
const Num: React.FC<{ g: G; at: Pt; size?: number; color?: string; o?: number; dy?: number; children: React.ReactNode }> = ({ g, at, size = 64, color = INK, o = 1, dy = 0, children }) => {
  const [x, y] = px(g, at);
  return <text x={x} y={y + dy + size * 0.04} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={color} opacity={o}>{children}</text>;
};
const Hexagon: React.FC<{ g: G; ticks?: boolean; tick?: number; glow?: number; fill?: string }> = ({ g, ticks = true, tick = 0, glow = 0, fill = '#fff' }) => (
  <>
    <polygon points={poly(g, HEX)} fill={fill} stroke={glow > 0.01 ? C.violet : INK} strokeWidth={6 + 8 * glow} strokeLinejoin="round" />
    {ticks && HEX.flatMap((a, i) => [0.25, 0.75].map((t) => {
      const b = HEX[(i + 1) % 6];
      const [x, y] = px(g, mix(a, b, t)), [ax, ay] = px(g, a), [bx, by] = px(g, b);
      const d = Math.hypot(bx - ax, by - ay), r = 12 + 10 * tick;
      const nx = (-(by - ay) / d) * r, ny = ((bx - ax) / d) * r;
      return <line key={`${i}-${t}`} x1={x - nx} y1={y - ny} x2={x + nx} y2={y + ny} stroke={tick > 0.01 ? C.violet : INK} strokeWidth={4 + 5 * tick} strokeLinecap="round" />;
    }))}
  </>
);
const Shaded: React.FC<{ g: G; o?: number; glow?: number }> = ({ g, o = 1, glow = 0 }) => (
  <polygon points={poly(g, TRI)} fill={SHADE} fillOpacity={0.3 + 0.35 * glow} stroke={INK} strokeWidth={5 + 5 * glow} strokeLinejoin="round" opacity={o} />
);
const Cuts: React.FC<{ g: G; p?: (sector: number) => number; spokes?: number }> = ({ g, p = () => 1, spokes = 1 }) => (
  <>
    {HEX.map((c, i) => <Seg key={i} g={g} a={[0, 0]} b={c} p={spokes} w={4} color="#7d8596" />)}
    {SECTORS.map(([o, a, b], i) => {
      const m = [mix(o, a, 0.5), mix(a, b, 0.5), mix(b, o, 0.5)];
      return m.map((q, j) => <Seg key={`${i}${j}`} g={g} a={q} b={m[(j + 1) % 3]} p={p(i)} w={4} color="#7d8596" />);
    })}
  </>
);
const Fills: React.FC<{ g: G; fill: (p: Piece) => [string, number] }> = ({ g, fill }) => (
  <>{PIECES.map((p, i) => { const [c, o] = fill(p); return o > 0 ? <polygon key={i} points={poly(g, p.v)} fill={c} fillOpacity={o} /> : null; })}</>
);
/** The three coloured trapezoids with thick white borders between them, and a label in each. */
const Groups: React.FC<{ g: G; p?: (i: number) => number; label?: string; lp?: (i: number) => number }> = ({ g, p = () => 1, label, lp = () => 1 }) => (
  <>
    {ZOIDS.map((z, i) => (
      <g key={i} opacity={p(i)}>
        <polygon points={poly(g, z)} fill={GCOL[i]} fillOpacity={0.55} stroke={GCOL[i]} strokeWidth={6} strokeLinejoin="round" />
        {label && <Num g={g} at={mean(z)} size={66} o={lp(i)}>{label}</Num>}
      </g>
    ))}
  </>
);

// ---------- text blocks ----------
const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -99, end = INF, size = 56, color = INK, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10), transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>{children}</div>
  );
};
/** KaTeX parts ("~word" = plain text) on one baseline, each fading in at its own frame; the row keeps its place from the start. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 72, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: size * 0.26, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})` }}>
      {parts.map(([t, s, c], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}>{t[0] === '~' ? <span style={{ fontSize: size * 0.88, fontWeight: 800, color: c ?? INK }}>{t.slice(1)}</span> : <Tex tex={t} size={size} color={c ?? INK} />}</span>)}
    </div>
  );
};
const AskChip: React.FC<{ children?: React.ReactNode }> = ({ children = 'Shaded area = ?' }) => (
  <div style={{ position: 'absolute', left: 860, top: 140, background: '#fff', border: `4px solid ${SHADE}`, borderRadius: 999, padding: '6px 32px', fontSize: 52, fontWeight: 900 }}>{children}</div>
);
const VAL = [16, 24, 28, 32, 48];
const Choices: React.FC<{ x: number; y: number; w: number; gap?: number; size?: number; pulses?: number[]; red?: [number, number, number][]; greenAt?: number; start?: number }> = ({ x, y, w, gap = 20, size = 56, pulses = [], red = [], greenAt = INF, start = -99 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ opacity: ease(f, start, 10) }}>
      {VAL.map((v, i) => {
        const pu = pulses[i] === undefined ? 0 : Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26))));
        const col = i === 1 && f >= greenAt ? C.green : red.some(([k, a, b]) => k === i && f >= a && f < b) ? C.red : pu > 0.01 ? C.violet : null;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: 88, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `5px solid ${col ?? '#e3e6ee'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: size, fontWeight: 900, color: col && pu <= 0.01 ? col : INK, transform: `scale(${1 + 0.07 * pu})` }}>
            <span style={{ color: C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; size?: number; children: React.ReactNode }> = ({ x, y, w, size = 52, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '28px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
);
const QText: React.FC<{ m?: number[] }> = ({ m = [INF, INF, INF] }) => (
  <>A regular hexagon has <Mark on={m[0]}>area 64</Mark>. The <Mark on={m[1]}>midpoints of every other side</Mark> are joined to form the shaded triangle. <Mark on={m[2]}>What is the area of the triangle?</Mark></>
);
const Chime: React.FC<{ start: number }> = ({ start }) => <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>;

// ---------- the question ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { cx: 960, cy: 480, h: 175 };
  // walk clockwise from the lower left corner: skip a side, mark a midpoint, repeat
  const walk: Pt[] = [4, 5, 0, 1, 2, 3, 4].map((i) => HEX[i]);
  const m0 = wf(scene, 0, 'midpoint'), rep = wf(scene, 0, 'repeat');
  const marks = [m0, rep, rep + 22];
  const t = f < marks[0] ? (1.5 * f) / marks[0] : f < marks[1] ? 1.5 + (2 * Math.max(0, f - marks[0] - 14)) / (marks[1] - marks[0] - 14) : Math.min(5.5, 3.5 + (2 * (f - marks[1])) / 22);
  const mids: Pt[] = [TRI[0], TRI[1], TRI[2]];
  const pen = px(g, mix(walk[Math.min(5, Math.floor(t))], walk[Math.min(5, Math.floor(t)) + 1], t - Math.min(5, Math.floor(t))));
  const join = rep + 26, shade = wf(scene, 0, 'how');
  return (
    <Svg>
      <Hexagon g={g} />
      {range(6).map((i) => <Seg key={i} g={g} a={walk[i]} b={walk[i + 1]} p={Math.max(0, Math.min(1, t - i))} w={14} color={i % 2 ? C.violet : '#c9cede'} />)}
      <Shaded g={g} o={ease(f, shade, 12)} />
      {mids.map((m, i) => <Seg key={i} g={g} a={m} b={mids[(i + 1) % 3]} p={ease(f, join, 14)} w={8} />)}
      {mids.map((m, i) => { const [x, y] = px(g, m); return <circle key={i} cx={x} cy={y} r={f >= marks[i] ? 20 * Math.min(1.2, pop(f, marks[i])) : 0} fill={C.red} />; })}
      {f < marks[2] && <circle cx={pen[0]} cy={pen[1]} r={16} fill={INK} />}
      <Num g={g} at={[0, 0]} size={150} o={ease(f, wf(scene, 0, 'big'), 10)}>?</Num>
    </Svg>
  );
};
const QG: G = { cx: 370, cy: 510, h: 145 };
const bump = (f: number, a: number, d = 40) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / d))));
const QFig: React.FC<{ tick?: number; glow?: number; tri?: number; dots?: number; angles?: number }> = ({ tick = 0, glow = 0, tri = 0, dots = 0, angles = 0 }) => (
  <>
    <Label x={QG.cx} y={150} center size={64}>Area 64</Label>
    <Svg>
      <Hexagon g={QG} tick={tick} glow={glow} />
      <Shaded g={QG} glow={tri} />
      {angles > 0.01 && HEX.map((c, i) => {
        const a = px(QG, mix(c, HEX[(i + 1) % 6], 0.14)), b = px(QG, mix(c, HEX[(i + 5) % 6], 0.14));
        return <path key={i} d={`M ${a[0]} ${a[1]} A 41 41 0 0 1 ${b[0]} ${b[1]}`} fill="none" stroke={C.red} strokeWidth={9} strokeLinecap="round" opacity={angles} />;
      })}
      {dots > 0.01 && TRI.map((m, i) => { const [x, y] = px(QG, m); return <circle key={i} cx={x} cy={y} r={20 * dots} fill={C.red} />; })}
    </Svg>
  </>
);
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QFig dots={ease(f, wf(scene, 2, 'midpoints'), 10) * (1 - ease(f, L(scene, 3) - 8, 8))} tri={bump(f, wf(scene, 2, 'shaded')) + bump(f, wf(scene, 3, 'triangle'))} />
      <Card x={720} y={160} w={1140}><QText m={[wf(scene, 1, 'area'), wf(scene, 2, 'midpoints'), wf(scene, 3, 'what')]} /></Card>
      <Choices x={720} y={600} w={212} pulses={['sixteen', 'twenty-four', 'twenty-eight', 'thirty-two', 'forty-eight'].map((w, i) => wf(scene, 4, w, { off: i === 4 ? 8 : 0 }))} />
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hold = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
  return (
    <>
      <QFig tick={hold(wf(scene, 0, 'six'), L(scene, 1))} angles={hold(wf(scene, 0, 'six', { nth: 1 }), L(scene, 1))} glow={hold(wf(scene, 1, 'hexagon'), wf(scene, 1, 'we', { nth: 1 }))} tri={hold(wf(scene, 1, 'part'), INF)} />
      <Card x={720} y={160} w={1140}><QText m={[wf(scene, 1, 'area'), INF, wf(scene, 1, 'part')]} /></Card>
      <Choices x={720} y={600} w={212} />
    </>
  );
};
const PauseFig: React.FC<{ children: React.ReactNode }> = ({ children }) => <Svg><Hexagon g={PG} /><Shaded g={PG} />{children}</Svg>;
const PG: G = { cx: 270, cy: 640, h: 103 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={130} w={1280} size={50}><QText /></Card>
    <PauseFig>{null}</PauseFig>
    <Label x={540} y={500} size={60}>Hexagon: area 64</Label>
    <Choices x={540} y={640} w={150} gap={13} size={52} />
    <Countdown scene={scene} seconds={5} x={1620} y={500} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SG: G = { cx: 420, cy: 510, h: 165 };
const LIFT: G = { cx: 1340, cy: 660, h: 212 }; // the top big triangle, lifted: spans y 293 to 660
const Area64: React.FC = () => <Label x={SG.cx} y={135} center size={60}>Area 64</Label>;
const Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const spokes = ease(f, wf(scene, 0, 'center'), 26);
  const lift = ease(f, L(scene, 1), 24);
  const g: G = { cx: SG.cx + (LIFT.cx - SG.cx) * lift, cy: SG.cy + (LIFT.cy - SG.cy) * lift, h: SG.h + (LIFT.h - SG.h) * lift };
  const [o, a, b] = SECTORS[0];
  const m = [mix(a, b, 0.5), mix(b, o, 0.5), mix(o, a, 0.5)];
  const sides: [Pt, Pt][] = [[a, b], [b, o], [o, a]];
  const eq = wf(scene, 1, 'three'), mid = wf(scene, 1, 'midpoints'), four = wf(scene, 2, 'four'), all = wf(scene, 2, 'do');
  const little: Pt[][] = [[a, m[0], m[2]], [m[0], m[1], m[2]], [m[0], b, m[1]], [m[2], m[1], o]];
  const same = bump(f, wf(scene, 3, 'all'), 40);
  return (
    <>
      <Area64 />
      <AskChip />
      <Svg>
        <Hexagon g={SG} ticks={f < wf(scene, 0, 'splits')} />
        <Shaded g={SG} o={0.55} />
        {SECTORS.map((s, i) => { const q = ease(f, wf(scene, 0, 'splits') + i * 5, 8) * (1 - ease(f, L(scene, 1) - 4, 10)); return <polygon key={i} points={poly(SG, s)} fill={i % 2 ? C.blue : C.violet} fillOpacity={0.28 * q} />; })}
        <Cuts g={SG} spokes={spokes} p={(i) => ease(f, i === 0 ? all : all + i * 5, 10)} />
        {same > 0.01 && <Fills g={SG} fill={() => [C.violet, 0.3 * same]} />}
        {f >= L(scene, 1) && (
          <>
            <polygon points={poly(SG, SECTORS[0])} fill={C.violet} fillOpacity={0.22} stroke={C.violet} strokeWidth={8} strokeLinejoin="round" />
            <polygon points={poly(g, SECTORS[0])} fill="#fff" stroke={C.violet} strokeWidth={8} strokeLinejoin="round" />
            {little.map((v, i) => <polygon key={i} points={poly(g, v)} fill={i === 1 ? C.blue : C.violet} fillOpacity={0.28 * ease(f, four + i * 5, 8)} />)}
            {sides.map(([p, q], i) => {
              const [x, y] = px(g, mix(p, q, 0.25)), [x1, y1] = px(g, p), [x2, y2] = px(g, q), d = Math.hypot(x2 - x1, y2 - y1), r = 22 * ease(f, eq + i * 5, 8) * (1 - ease(f, L(scene, 2), 8));
              return r > 0.1 ? <line key={i} x1={x + ((y2 - y1) / d) * r} y1={y - ((x2 - x1) / d) * r} x2={x - ((y2 - y1) / d) * r} y2={y + ((x2 - x1) / d) * r} stroke={C.red} strokeWidth={9} strokeLinecap="round" /> : null;
            })}
            {m.map((q, i) => <Seg key={i} g={g} a={q} b={m[(i + 1) % 3]} p={ease(f, mid + 14, 18)} w={7} color={C.violet} />)}
            {m.map((q, i) => { const [x, y] = px(g, q); return <circle key={i} cx={x} cy={y} r={f >= mid ? 16 * Math.min(1.2, pop(f, mid)) : 0} fill={C.red} />; })}
            {little.map((v, i) => <Num key={i} g={g} at={mean(v)} size={56} o={ease(f, four + i * 5, 8)}>{i + 1}</Num>)}
          </>
        )}
      </Svg>
      <Label x={860} y={330} size={60} start={wf(scene, 0, 'join')} end={L(scene, 1)}>Center to each corner</Label>
      <Label x={1340} y={700} center size={64} start={wf(scene, 0, 'six')} end={wf(scene, 3, 'six')}>6 equal triangles</Label>
      <Eq x={1340} y={690} center size={80} parts={[['6', wf(scene, 3, 'six')], [T`\times`, wf(scene, 3, 'times')], ['4', wf(scene, 3, 'four')], ['~equal little pieces', wf(scene, 3, 'little')]]} />
    </>
  );
};
const Bul: React.FC<{ c: string; children: string }> = ({ c, children }) => <span style={{ color: c, display: 'inline-block', width: 70 }}>{children}</span>;
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [wf(scene, 2, 'one'), wf(scene, 2, 'three'), wf(scene, 2, 'five')];
  const run = wf(scene, 0, 'sides'), tip = wf(scene, 1, 'bottom');
  const [tx, ty] = px(SG, TRI[2]);
  return (
    <>
      <Area64 />
      <AskChip />
      <Svg>
        <Hexagon g={SG} ticks={false} />
        <Shaded g={SG} o={1 - 0.5 * ease(f, rows[0] - 10, 10)} glow={bump(f, wf(scene, 0, 'shaded'))} />
        <Fills g={SG} fill={(p) => (p.row < 0 ? ['', 0] : [C.violet, 0.6 * ease(f, rows[p.row] + (p.c[0] - TRI[2][0] + 1.5) * 4, 6)])} />
        <Cuts g={SG} />
        {TRI.map((a, i) => <Seg key={i} g={SG} a={a} b={TRI[(i + 1) % 3]} p={ease(f, run, 40)} w={14} color={SHADE} />)}
        {TRI.map((a, i) => { const [x, y] = px(SG, a), s = wf(scene, 0, 'corners') + i * 8; return <circle key={i} cx={x} cy={y} r={f >= s ? 18 * Math.min(1.2, pop(f, s)) : 0} fill={C.red} />; })}
        {f >= tip && f < rows[1] && <path d={`M ${tx + 34} ${ty + 22} l 34 -4 M ${tx + 34} ${ty + 22} l 8 -34 M ${tx + 34} ${ty + 22} L ${tx + 150} ${ty - 60}`} transform={`translate(${6 * Math.sin(f / 4)} 0)`} stroke={C.red} strokeWidth={12} strokeLinecap="round" fill="none" opacity={ease(f, tip, 6)} />}
      </Svg>
      <Label x={860} y={290} start={wf(scene, 0, 'corners')}><Bul c={C.red}>●</Bul> Corners: midpoints</Label>
      <Label x={860} y={380} start={run}><Bul c={SHADE}>▬</Bul> Sides: along our cuts</Label>
      <Label x={860} y={470} start={wf(scene, 1, 'whole')}><Bul c={C.violet}>▲</Bul> Made of whole pieces</Label>
      <Eq x={860} y={620} size={96} parts={[['1', rows[0]], ['+', rows[1] - 3], ['3', rows[1]], ['+', rows[2] - 3], ['5', rows[2]], [T`=`, wf(scene, 2, "that's")], ['~9 pieces', wf(scene, 2, 'nine'), C.violet]]} />
    </>
  );
};

/** Eight cells = the hexagon's eight groups. */
const cardAt = (i: number): Pt => [970 + (i % 4) * 246, 215 + Math.floor(i / 4) * 170];
const PS = 66; // little piece side in the arrays
/** The hexagon's pieces as 6 clusters of 4, then regrouped into 8 clusters of 3. */
const Regroup: React.FC<{ start: number; move: number; cards: number; hot: number }> = ({ start, move, cards, hot }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const ht = PS * K;
  const four: [number, number, number][] = [[0, -ht / 2, 0], [-PS / 2, ht / 2, 0], [0, ht / 2, 180], [PS / 2, ht / 2, 0]];
  const three: [number, number, number][] = [[-PS / 2, 0, 0], [0, 0, 180], [PS / 2, 0, 0]];
  return (
    <Svg>
      {range(8).map((i) => { const [x, y] = cardAt(i); const on = i < 3 ? ease(f, hot, 10) : 0; return <rect key={i} x={x - 113} y={y - 77} width={226} height={154} rx={22} fill="#fff" stroke={on > 0.01 ? GCOL[i] : '#cfd4e2'} strokeWidth={5 + 4 * on} opacity={ease(f, cards + i * 2, 8)} />; })}
      {range(PIECES.length).map((i) => {
        const p = ease(f, move + i * 0.5, 24), c4 = Math.floor(i / 4), c3 = Math.floor(i / 3);
        const a = four[i % 4], b = three[i % 3], [bx, by] = cardAt(c3);
        const ax = 1000 + (c4 % 3) * 330, ay = 215 + Math.floor(c4 / 3) * 170;
        const x = ax + a[0] + (bx + b[0] - ax - a[0]) * p, y = ay + a[1] + (by - 32 + b[1] - ay - a[1]) * p, r = a[2] + (b[2] - a[2]) * p;
        return <polygon key={i} points={`0,${-ht / 2} ${-PS / 2},${ht / 2} ${PS / 2},${ht / 2}`} transform={`translate(${x} ${y}) rotate(${r})`} fill={c3 < 3 && f >= hot ? GCOL[c3] : '#a9b2c6'} stroke="#fff" strokeWidth={4} strokeLinejoin="round" opacity={ease(f, start + c4 * 4, 8)} />;
      })}
    </Svg>
  );
};
const GroupsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g3 = wf(scene, 0, 'three'), hot = wf(scene, 3, 'three'), eight = wf(scene, 2, 'eight', { nth: 1 });
  const rev = L(scene, 4);
  const fly = (i: number) => ease(f, hot + 6 + i * 8, 24);
  return (
    <>
      <Confetti x={SG.cx} y={SG.cy} start={lineEnd(scene, 4)} seed={7} />
      <Area64 />
      <Svg>
        <Hexagon g={SG} ticks={false} />
        <Fills g={SG} fill={(p) => (p.row < 0 ? ['', 0] : [C.violet, 0.6 * (1 - ease(f, g3, 14))])} />
        <Groups g={SG} p={(i) => ease(f, g3 + i * 11, 8)} />
        <Cuts g={SG} />
        {f >= g3 + 20 && ZOIDS.map((z, i) => <polygon key={i} points={poly(SG, z)} fill="none" stroke={GCOL[i]} strokeWidth={9} strokeLinejoin="round" opacity={ease(f, g3 + 20, 8)} />)}
        <polygon points={poly(SG, TRI)} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </Svg>
      <Label x={860} y={330} size={72} end={wf(scene, 0, 'put')}><Tex tex="9" size={80} /> pieces = <span style={{ opacity: ease(f, g3, 8), color: C.violet }}>3 groups of 3</span></Label>
      <Regroup start={wf(scene, 0, 'put')} move={wf(scene, 1, 'is')} cards={wf(scene, 1, 'eight')} hot={hot} />
      <Eq x={860} y={472} size={68} parts={[['6', wf(scene, 1, 'six')], [T`\times`, wf(scene, 1, 'times')], ['4', wf(scene, 1, 'four')], ['=', wf(scene, 1, 'same')], ['8', wf(scene, 1, 'eight')], [T`\times`, wf(scene, 1, 'times', { nth: 1 })], ['3', wf(scene, 1, 'three')]]} />
      <Label x={1430} y={480} size={60} color={C.violet} start={wf(scene, 1, 'eight', { nth: 1 })}>→ 8 groups</Label>
      <Eq x={860} y={556} size={68} parts={[['64', wf(scene, 2, 'sixty-four')], [T`\div\ 8`, wf(scene, 2, 'each')], ['=', wf(scene, 2, 'area')], ['8', eight]]} />
      <Label x={1290} y={564} size={60} color={C.violet} start={eight}>in each group</Label>
      <Eq x={860} y={640} size={68} parts={[['3', wf(scene, 3, 'three', { nth: 1 })], [T`\times`, wf(scene, 3, 'times')], ['8', wf(scene, 3, 'eight')], ['=', wf(scene, 3, 'is', { nth: 1 })], [f < rev ? '?' : '24', wf(scene, 3, 'is', { nth: 1 }), f < rev ? INK : C.green]]} />
      <Label x={1290} y={648} size={60} color={C.green} start={wf(scene, 4, 'square')}>square units</Label>
      <Choices x={860} y={755} w={184} start={rev + 20} greenAt={wf(scene, 4, 'choice')} />
      <Svg>
        {range(8).map((i) => {
          const [x, y] = cardAt(i);
          return <text key={i} x={x} y={y + 42} textAnchor="middle" dominantBaseline="central" fontSize={62} fontWeight={900} fill={INK} opacity={ease(f, eight, 8)}>8</text>;
        })}
        {f >= hot && ZOIDS.map((z, i) => {
          const [x, y] = cardAt(i), [zx, zy] = px(SG, mean(z)), p = fly(i);
          return <g key={i} opacity={ease(f, hot, 4)}><circle cx={x + (zx - x) * p} cy={y + 42 + (zy - y - 42) * p} r={40} fill="#fff" stroke={GCOL[i]} strokeWidth={6} /><text x={x + (zx - x) * p} y={y + 45 + (zy - y - 42) * p} textAnchor="middle" dominantBaseline="central" fontSize={62} fontWeight={900} fill={INK}>8</text></g>;
        })}
      </Svg>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 112, top = 200;
  const big: G = { cx: 1060, cy: top + 2 * U * K, h: U }; // sector 0 sits on top of its centre point
  const sh: G = { cx: 1600, cy: top + U * K, h: U };
  const b0 = wf(scene, 0, 'second'), b2 = wf(scene, 0, 'two'), s0 = wf(scene, 1, 'shaded'), s3 = wf(scene, 1, 'three');
  const long = wf(scene, 1, 'three', { nth: 1 }), tall = wf(scene, 2, 'as', { nth: 1 });
  const side = (g: G, a: Pt, n: number, at: number) => range(n).map((i) => <Seg key={i} g={g} a={[a[0] + i + 0.06, a[1]]} b={[a[0] + i + 0.94, a[1]]} p={ease(f, at + i * 6, 8)} w={16} color={C.red} />);
  const inBig = (p: Piece) => p.sector === 0;
  const outline = (g: G, ps: Pt[], c: string) => <polygon points={poly(g, ps)} fill="none" stroke={c} strokeWidth={8} strokeLinejoin="round" />;
  return (
    <>
      <Area64 />
      <Svg>
        <Hexagon g={SG} ticks={false} />
        <Shaded g={SG} glow={bump(f, s0)} />
        <Cuts g={SG} />
        <g opacity={ease(f, b0, 10)}><polygon points={poly(SG, SECTORS[0])} fill={C.blue} fillOpacity={0.3} />{outline(SG, SECTORS[0], C.blue)}</g>
        {side(SG, [-1, -2], 2, b2)}
        {side(SG, [-1.5, -1], 3, s3)}
      </Svg>
      <Svg o={ease(f, b0, 10)}>
        {PIECES.filter(inBig).map((p, i) => <polygon key={i} points={poly(big, p.v)} fill={C.blue} fillOpacity={0.3} stroke="#7d8596" strokeWidth={4} />)}
        {outline(big, SECTORS[0], C.blue)}
        {side(big, [-1, -2], 2, b2)}
      </Svg>
      <Svg o={ease(f, s0, 10)}>
        {PIECES.filter((p) => p.row >= 0).map((p, i) => <polygon key={i} points={poly(sh, p.v)} fill={SHADE} fillOpacity={0.3} stroke="#7d8596" strokeWidth={4} />)}
        {outline(sh, TRI, SHADE)}
        {side(sh, [-1.5, -1], 3, s3)}
      </Svg>
      <Label x={1060} y={125} center size={52} start={b2}>2 little sides</Label>
      <Label x={1600} y={125} center size={52} start={s3}>3 little sides</Label>
      {/* same x and first part in both rows: the first 3/2 stays put when the row changes */}
      <Eq x={1440} y={505} size={56} parts={f < tall ? [[T`\dfrac{3}{2}`, long], ['~times as long', wf(scene, 1, 'times')]] : [[T`\dfrac{3}{2}`, long], [T`\times`, tall], [T`\dfrac{3}{2}`, tall], ['=', wf(scene, 2, 'means')], [T`\dfrac{9}{4}`, wf(scene, 2, 'nine'), '#0a9d68']]} />
      <Eq x={1060} y={505} center size={56} parts={[[T`\dfrac{64}{6}`, wf(scene, 3, 'sixty-four', { nth: 1 })], ['=', wf(scene, 3, 'or')], [T`\dfrac{32}{3}`, wf(scene, 3, 'thirty-two'), C.blue]]} />
      <Eq x={1330} y={675} center size={60} parts={[[T`\dfrac{9}{4}`, L(scene, 4), '#0a9d68'], [T`\times`, wf(scene, 4, 'times')], [T`\dfrac{32}{3}`, wf(scene, 4, 'thirty-two'), C.blue], ['=', wf(scene, 4, 'is')], ['24', wf(scene, 4, 'twenty-four'), C.green], [T`\checkmark`, wf(scene, 4, 'it'), C.green]]} />
    </>
  );
};

// ---------- traps ----------
/** The hexagon as 8 groups of area 8; `fill` = how many are filled (may be a half). */
const Cells: React.FC<{ fill: number; color: string; start: number; label?: string; labelAt?: number; mark?: [number, number]; step?: number }> = ({ fill, color, start, label = '8', labelAt = -99, mark, step = 5 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(8).map((i) => {
        const part = Math.max(0, Math.min(1, fill - i)), p = ease(f, start + i * step, 8), hot = mark && i >= mark[0] && f >= mark[1];
        return (
          <div key={i} style={{ position: 'absolute', left: 1020 + (i % 4) * 176, top: 270 + Math.floor(i / 4) * 130, width: 160, height: 114, boxSizing: 'border-box', borderRadius: 20, overflow: 'hidden', background: '#fff', border: `${hot ? 8 : 5}px solid ${hot ? INK : part && p > 0.01 ? color : '#cfd4e2'}` }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${part * 100}%`, background: color, opacity: 0.4 * p }} />
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, opacity: ease(f, labelAt, 8) }}>{label}</div>
          </div>
        );
      })}
    </>
  );
};
const TG: G = { cx: 480, cy: 480, h: 122 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = [0, 1, 2, 3, 4].map((i) => (i ? L(scene, i) : 0));
  const on = (i: number) => f >= s[i] && f < (s[i + 1] ?? INF);
  const R: G = { ...TG, cx: 1440 };
  const corner: Pt[] = [HEX[1], HEX[3], HEX[5]];
  const jn = wf(scene, 0, 'joining'), five = wf(scene, 4, 'five');
  const whites: Pt[] = [[0, -1.5], [1.125, 0.75], [-1.125, 0.75]];
  const counted = wf(scene, 1, 'counted');
  return (
    <>
      <Choices x={400} y={125} w={208} red={[[3, 0, s[1]], [0, s[1], s[2]], [2, s[2], s[3]], [4, s[3], s[4]]]} />
      <Svg>
        <Hexagon g={TG} ticks={on(0)} />
        {on(0) ? <Shaded g={TG} glow={bump(f, wf(scene, 0, 'midpoints'), 28)} /> : (
          <>
            {on(4) && <Fills g={TG} fill={(p) => (p.row >= 0 ? ['', 0] : [C.red, 0.3 * ease(f, wf(scene, 4, 'white'), 8)])} />}
            <Groups g={TG} />
            <Cuts g={TG} />
            <polygon points={poly(TG, TRI)} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            {on(4) && whites.map((w, i) => { const [x, y] = px(TG, w); return <g key={i} opacity={ease(f, five + i * 6, 8)}><circle cx={x} cy={y} r={36} fill="#fff" stroke={C.red} strokeWidth={5} /><Num g={TG} at={w} size={56}>5</Num></g>; })}
          </>
        )}
      </Svg>
      {on(0) && (
        <>
          <Svg>
            <Hexagon g={R} ticks={false} />
            <polygon points={poly(R, corner)} fill={C.red} fillOpacity={0.3 * ease(f, jn + 24, 10)} />
            {corner.map((c, i) => <Seg key={i} g={R} a={c} b={corner[(i + 1) % 3]} p={ease(f, jn, 26)} w={8} color={C.red} />)}
            {corner.map((c, i) => { const [x, y] = px(R, c); return <circle key={i} cx={x} cy={y} r={f >= jn ? 16 * Math.min(1.2, pop(f, jn)) : 0} fill={C.red} />; })}
          </Svg>
          <Eq x={960} y={420} center size={58} parts={[[T`\dfrac{1}{2}`, wf(scene, 0, 'half')], ['~of 64', wf(scene, 0, 'half')], ['=', wf(scene, 0, 'half')], ['32', wf(scene, 0, 'half'), C.red]]} />
          <Label x={TG.cx} y={720} center size={54}>Ours: every other midpoint</Label>
          <Label x={R.cx} y={720} center size={54} color={C.red} start={wf(scene, 0, 'every')}>Every other corner</Label>
        </>
      )}
      <Label x={TG.cx} y={720} center size={54} start={counted}>Our triangle: 3 groups</Label>
      {on(1) && (
        <>
          <Cells fill={2} color={C.red} start={wf(scene, 1, 'quarter')} labelAt={s[1] - 20} />
          <Eq x={1020} y={535} size={58} parts={[[T`\dfrac{1}{4}`, wf(scene, 1, 'quarter')], ['~of 64', wf(scene, 1, 'quarter')], ['=', wf(scene, 1, 'quarter')], ['16', wf(scene, 1, 'quarter'), C.red]]} />
          <Label x={1020} y={700} size={60} color={C.red} start={wf(scene, 1, 'only')}>only 2 groups</Label>
        </>
      )}
      {on(2) && (
        <>
          <Cells fill={3.5} color={C.red} start={wf(scene, 2, 'three')} />
          <Eq x={1020} y={535} size={58} parts={[[T`3\dfrac{1}{2}`, wf(scene, 2, 'three')], ['~groups', wf(scene, 2, 'groups')]]} />
          <Label x={1020} y={700} size={60} start={wf(scene, 2, 'nine')}>9 pieces = <span style={{ opacity: ease(f, wf(scene, 2, 'make'), 8), color: C.violet }}>exactly 3 groups</span></Label>
        </>
      )}
      {on(3) && (
        <>
          <Cells fill={6} color={C.red} start={wf(scene, 3, 'is')} step={3} mark={[6, wf(scene, 3, 'just')]} />
          <Eq x={1020} y={565} size={72} parts={[['48', wf(scene, 3, 'forty-eight'), C.red], ['=', wf(scene, 3, 'is')], [T`2 \times 24`, wf(scene, 3, 'double')]]} />
          <Label x={1020} y={700} size={60} start={wf(scene, 3, 'just')}>just 2 groups outside</Label>
        </>
      )}
      {on(4) && (
        <>
          <Cells fill={5} color={C.red} start={wf(scene, 4, 'five', { nth: 1 })} step={3} />
          <Label x={1020} y={565} size={60} start={five}>3 white parts, 5 pieces each</Label>
          <Label x={1020} y={700} size={60} color={C.red} start={wf(scene, 4, 'five', { nth: 1 })}>15 pieces = 5 whole groups</Label>
        </>
      )}
    </>
  );
};

// ---------- your turn ----------
const VQ: React.FC<{ s: number; n: number; q: number }> = ({ s, n, q }) => {
  const f = useCurrentFrame();
  return <>In a new regular hexagon, the midpoints of every other side are joined. <span style={{ opacity: ease(f, s, 10) }}>The shaded triangle has area</span> <span style={{ opacity: ease(f, n, 8) }}><b>27</b>.</span> <span style={{ opacity: ease(f, q, 10), fontWeight: 800 }}>What is the area of the whole hexagon?</span></>;
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = wf(scene, 0, 'twenty-seven'), q = wf(scene, 1, 'what'), mid = wf(scene, 1, 'every');
  return (
    <>
      <Label x={QG.cx} y={150} center size={64} start={q}>Area = ?</Label>
      <Svg>
        <Hexagon g={QG} glow={bump(f, wf(scene, 0, 'hexagon')) + bump(f, wf(scene, 1, 'whole'))} />
        <Shaded g={QG} glow={bump(f, wf(scene, 0, 'shaded'))} />
        <Num g={QG} at={[0, 0]} size={100} o={ease(f, n, 8)}>27</Num>
        {TRI.map((m, i) => { const [x, y] = px(QG, m); return <circle key={i} cx={x} cy={y} r={f >= mid ? 20 * Math.min(1.2, pop(f, mid)) : 0} fill={C.red} />; })}
      </Svg>
      <Label x={760} y={150} size={60} color={C.muted}>Before: hexagon → triangle</Label>
      <Label x={760} y={240} size={60} color={C.violet} start={wf(scene, 0, 'runs')}>Now: triangle → hexagon</Label>
      {f >= wf(scene, 0, 'in') && <div style={fadeUp(f, wf(scene, 0, 'in'))}><Card x={720} y={370} w={1140}><VQ s={wf(scene, 0, 'the')} n={n} q={q} /></Card></div>}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={130} w={1280} size={50}><VQ s={-99} n={-99} q={-99} /></Card>
    <PauseFig><Num g={PG} at={[0, 0]} size={76}>27</Num></PauseFig>
    <Label x={540} y={520} size={60}>Triangle: area 27</Label>
    <Label x={540} y={620} size={60} color={C.violet}>Hexagon: area ?</Label>
    <Countdown scene={scene} seconds={5} x={1620} y={500} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = wf(scene, 0, 'three'), nine = wf(scene, 0, 'nine', { nth: 1 }), eight = wf(scene, 1, 'eight'), rev = L(scene, 2);
  const ask = wf(scene, 1, 'is', { nth: 1 });
  return (
    <>
      <Confetti x={SG.cx} y={SG.cy} start={lineEnd(scene, 2)} seed={11} />
      <Label x={SG.cx} y={135} center size={60}>Area = <span style={{ color: f < rev ? INK : C.green }}>{f < rev ? '?' : '72'}</span></Label>
      <Svg>
        <Hexagon g={SG} ticks={false} />
        <Shaded g={SG} o={1 - ease(f, three, 14)} />
        <Groups g={SG} p={(i) => ease(f, three + i * 7, 8)} label="9" lp={() => ease(f, nine, 8)} />
        <Cuts g={SG} />
        <polygon points={poly(SG, TRI)} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </Svg>
      <Label x={860} y={150} size={60}>Triangle: area 27</Label>
      <Label x={1400} y={150} size={60} color={C.violet} start={three}>= 3 groups</Label>
      <Cells fill={8} color={C.violet} start={eight} step={2} label="9" labelAt={eight + 16} />
      <Eq x={860} y={550} size={80} parts={[['27', wf(scene, 0, 'twenty-seven', { off: -6 })], [T`\div`, wf(scene, 0, 'over')], ['3', wf(scene, 0, 'three', { nth: 1 })], ['=', wf(scene, 0, 'is', { nth: 1 })], ['9', wf(scene, 0, 'nine')], ['~in each group', wf(scene, 0, 'each'), C.violet]]} />
      <Eq x={860} y={690} size={96} parts={[['8', wf(scene, 1, 'eight', { nth: 1 })], [T`\times`, wf(scene, 1, 'times')], ['9', wf(scene, 1, 'nine')], ['=', ask], [f < rev ? '?' : '72', ask, f < rev ? INK : C.green]]} />
      <Label x={1430} y={705} size={64} color={C.green} start={wf(scene, 2, 'square')}>square units</Label>
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = wf(scene, 0, 'cut'), pcs = wf(scene, 0, 'same'), th = wf(scene, 1, 'three');
  return (
    <>
      <Svg>
        <Hexagon g={SG} ticks={false} />
        <Shaded g={SG} o={1 - ease(f, wf(scene, 1, 'triangle'), 10)} />
        <Groups g={SG} p={() => ease(f, wf(scene, 1, 'triangle'), 10)} />
        <Cuts g={SG} spokes={ease(f, cut, 14)} p={(i) => ease(f, cut + 8 + i * 5, 10)} />
        <polygon points={poly(SG, TRI)} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </Svg>
      <Label x={860} y={150} size={64}>The big idea</Label>
      {f < wf(scene, 1, 'triangle') ? (
        <>
          <Label x={860} y={330} size={68} color={C.violet} start={cut}>1. Cut both shapes</Label>
          <Label x={860} y={440} size={68} color={C.violet} start={pcs}>2. Same little pieces</Label>
          <Label x={860} y={550} size={68} color={C.violet} start={wf(scene, 0, 'area')}>3. Just count!</Label>
        </>
      ) : <Cells fill={3} color={C.violet} start={th} label="" />}
      <Eq x={860} y={570} size={66} parts={[['~triangle =', wf(scene, 1, 'triangle')], [T`\dfrac{3}{8}`, th, C.violet], ['~of the hexagon', wf(scene, 1, 'of')]]} />
      <SignOff start={wf(scene, 2, 'see')} text="See you there!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-cut': Cut, 'sol1-count': Count, 'sol1-groups': GroupsScene, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

const THG: G = { cx: 330, cy: 380, h: 150 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["What's", 'the', <span key="s" style={{ color: C.red }}>Share?</span>]}>
    <svg width={660} height={660} viewBox="0 0 660 660">
      <Hexagon g={THG} />
      <Shaded g={THG} glow={0.6} />
      <Num g={THG} at={[0, -0.1]} size={170}>?</Num>
      <text x={330} y={76} textAnchor="middle" fontSize={92} fontWeight={900} fill={INK}>Area 64</text>
    </svg>
  </ThumbFrame>
);
