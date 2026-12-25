import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-boxes-in-3-3-2-block';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // height
const OK = C.green;
const VIO = C.violet; // length
const AMB = C.amber; // width
const RED = C.red;
const COL = [VIO, AMB, GRN];

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
const W = (t: string) => <span>{t}</span>;

/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX, nodes are plain 0.78x text. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 62, center = false, color = C.ink, lastColor, end = INF,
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
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the block (isometric, x = length right-down, y = width left-down, z = height up) ----------
const S3 = 0.866;
type Dims = [number, number, number];
type Box = [number, number, number, number, number, number]; // x0 y0 z0 x1 y1 z1 (equal ends = a flat plane)
type Ov = { b: Box; c: string; from: number; to?: number; a?: number };
const proj = (u: number, ox: number, oy: number) => (x: number, y: number, z: number): [number, number] => [ox + (x - y) * u * S3, oy + (x + y) * u * 0.5 - z * u];
const pts = (p: [number, number][]) => p.map((q) => q.join(',')).join(' ');
const WOOD = { T: '#f9f2e2', L: '#efe4cc', R: '#e0d3b4' };

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

/** The block of unit cubes with tinted boxes on top (x-ray: a tint on the three visible faces of the box). */
const Block: React.FC<{ d: Dims; u: number; ox: number; oy: number; ovs?: Ov[]; start?: number; end?: number }> = ({ d, u, ox, oy, ovs = [], start = -30, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const [L, Wd, H] = d;
  const P = proj(u, ox, oy);
  const cells: { k: 'T' | 'L' | 'R'; poly: [number, number][] }[] = [];
  for (let a = 0; a < L; a++) for (let b = 0; b < Wd; b++) cells.push({ k: 'T', poly: [P(a, b, H), P(a + 1, b, H), P(a + 1, b + 1, H), P(a, b + 1, H)] });
  for (let a = 0; a < L; a++) for (let b = 0; b < H; b++) cells.push({ k: 'L', poly: [P(a, Wd, b), P(a + 1, Wd, b), P(a + 1, Wd, b + 1), P(a, Wd, b + 1)] });
  for (let a = 0; a < Wd; a++) for (let b = 0; b < H; b++) cells.push({ k: 'R', poly: [P(L, a, b), P(L, a + 1, b), P(L, a + 1, b + 1), P(L, a, b + 1)] });
  return (
    <Svg>
      <g opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))}>
        {cells.map((c, i) => <polygon key={i} points={pts(c.poly)} fill={WOOD[c.k]} stroke="#a9966a" strokeWidth={2.5} strokeLinejoin="round" />)}
        {ovs.map((o, i) => {
          const a = (o.a ?? 1) * ease(f, o.from, 6) * (1 - ease(f, (o.to ?? INF) - 6, 6));
          if (a <= 0.01) return null;
          const [x0, y0, z0, x1, y1, z1] = o.b;
          const polys: [number, number][][] = [
            [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)],
            [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)],
            [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)],
          ];
          return (
            <g key={'o' + i} opacity={a}>
              {polys.map((p, j) => <polygon key={j} points={pts(p)} fill={o.c} fillOpacity={0.5} stroke={o.c} strokeWidth={5} strokeLinejoin="round" />)}
            </g>
          );
        })}
      </g>
    </Svg>
  );
};

/** Edge labels in the three colours; `texts` = what each says. */
const Edges: React.FC<{ d: Dims; u: number; ox: number; oy: number; texts: [string, string, string]; at: [number, number, number]; end?: number }> = ({ d, u, ox, oy, texts, at: ats, end = INF }) => {
  const f = useCurrentFrame();
  const [L, Wd, H] = d;
  const P = proj(u, ox, oy);
  const lines: [[number, number], [number, number]][] = [
    [P(0, Wd, 0), P(L, Wd, 0)],
    [P(L, Wd, 0), P(L, 0, 0)],
    [P(L, 0, 0), P(L, 0, H)],
  ];
  const off: [number, number][] = [[-14, 24], [14, 24], [30, 0]];
  const lab: [number, number][] = [[-110, 38], [120, 38], [150, -36]];
  if (f >= end) return null;
  return (
    <>
      <Svg>
        {lines.map(([a, b], i) => f >= ats[i] && (
          <line key={i} x1={a[0] + off[i][0]} y1={a[1] + off[i][1]} x2={a[0] + off[i][0] + (b[0] - a[0]) * ease(f, ats[i], 12)} y2={a[1] + off[i][1] + (b[1] - a[1]) * ease(f, ats[i], 12)} stroke={COL[i]} strokeWidth={10} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)} />
        ))}
      </Svg>
      {lines.map(([a, b], i) => (
        <Label key={i} x={(a[0] + b[0]) / 2 + off[i][0] + lab[i][0]} y={(a[1] + b[1]) / 2 + off[i][1] + lab[i][1] - 30} start={ats[i] + 4} end={end} color={COL[i]} size={52} weight={900}>{texts[i]}</Label>
      ))}
    </>
  );
};

/** Boxes in turn: box k is lit in the k-th slice of [from, to). */
const seq = (boxes: Box[], c: string, from: number, to: number, gap = 2): Ov[] =>
  boxes.map((b, k) => ({ b, c, from: from + ((to - from) * k) / boxes.length, to: from + ((to - from) * (k + 1)) / boxes.length - gap }));
/** Slabs of `len` cubes along axis `ax`, stepping through every spot of a dims block. */
const slabs = (d: Dims, ax: 0 | 1 | 2, len: number): Box[] => {
  const out: Box[] = [];
  for (let s = 0; s + len <= d[ax]; s++) {
    const b: Box = [0, 0, 0, d[0], d[1], d[2]];
    b[ax] = s; b[ax + 3] = s + len;
    out.push(b);
  }
  return out;
};
const plane = (d: Dims, ax: 0 | 1 | 2, v: number): Box => {
  const b: Box = [0, 0, 0, d[0], d[1], d[2]];
  b[ax] = v; b[ax + 3] = v;
  return b;
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>A new block is {mk(m1, '4 cubes long, 2 cubes wide and 3 cubes tall')}. {mk(m2, 'How many rectangular boxes of any size, made of whole unit cubes')}, can be found in this one?</>
      ) : (
        <>A block is {mk(m1, '3 cubes long, 3 cubes wide and 2 cubes tall')}. How many {mk(m2, 'rectangular boxes of any size, made of whole unit cubes')}, can be found in the block? {mk(m3, '(A single unit cube counts.)')}</>
      )}
    </div>
  );
};
const CHOICES = ['18', '36', '54', '108', '144'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const D1: Dims = [3, 3, 2];
const D2: Dims = [4, 2, 3];
const ONE: Box = [0, 0, 0, 1, 1, 1];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const boxes: Box[] = [[1, 1, 1, 2, 2, 2], [0, 0, 0, 3, 1, 1], [0, 1, 0, 2, 3, 1], [1, 0, 0, 3, 2, 2], [0, 0, 1, 3, 3, 2]];
  const f0 = at(scene, 0, 0.12), f1 = at(scene, 0, 0.95);
  return <Block d={D1} u={110} ox={960} oy={440} ovs={[...seq(boxes.slice(0, 5), VIO, f0, f1)].map((o, i) => ({ ...o, c: COL[i % 3] }))} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const pulses = [0.1, 0.25, 0.4, 0.55, 0.7].map((t) => A(4, t));
  return (
    <>
      <QCard x={700} y={130} w={1160} sz={48} m1={A(1, 0.55)} m2={A(2, 0.2)} m3={A(3, 0.1)} />
      <Block d={D1} u={70} ox={380} oy={480} ovs={[{ b: ONE, c: GRN, from: A(3, 0.15), to: A(4, 0) }]} />
      <Edges d={D1} u={70} ox={380} oy={480} texts={['3 long', '3 wide', '2 tall']} at={[A(1, 0.55), A(1, 0.7), A(1, 0.85)]} />
      <ChoiceRow x={780} y={640} size={52} pulses={pulses} start={A(4, 0.05)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const ex: [Box, string][] = [[ONE, 'one cube'], [[0, 0, 0, 3, 1, 1], 'a stick'], [[0, 0, 0, 3, 3, 1], 'a slab'], [[0, 0, 0, 3, 3, 2], 'the whole block']];
  const w = (k: number) => [A(0, 0.1 + k * 0.22), A(0, 0.1 + (k + 1) * 0.22) - 2] as [number, number];
  return (
    <>
      <QCard x={60} y={130} w={1800} sz={44} />
      <ChoiceRow x={920} y={740} size={48} />
      <Block d={D1} u={80} ox={480} oy={555} ovs={[
        ...ex.map(([b], k) => ({ b, c: COL[k % 3], from: w(k)[0], to: w(k)[1] + (k === 3 ? 20 : 0) })),
        { b: [0, 2, 0, 2, 3, 1], c: VIO, from: A(1, 0.1), to: INF },
        { b: [1, 0, 1, 3, 1, 2], c: AMB, from: A(1, 0.4), to: INF },
      ]} />
      {ex.map(([, t], k) => <Label key={t} x={1380} y={520} size={64} weight={900} color={COL[k % 3]} start={w(k)[0]} end={w(k)[1] + (k === 3 ? 20 : 0)}>{t}</Label>)}
      <Label x={1300} y={500} size={60} weight={900} color={VIO} start={A(1, 0.1)}>2 cubes long</Label>
      <Chip x={1300} y={620} start={A(1, 0.7)} color={OK} size={64}>2 boxes</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={640} size={52} />
    <Block d={D1} u={40} ox={1580} oy={200} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SB = { d: D1, u: 90, ox: 500, oy: 470 };
const RX = 1000;
const Sol1: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const ovs: Ov[] = [
    ...seq(slabs(D1, 0, 1), VIO, A(1, 0.3), A(1, 0.95)),
    ...seq(slabs(D1, 0, 2), VIO, A(2, 0.05), A(2, 0.4)),
    ...seq(slabs(D1, 0, 3), VIO, A(2, 0.42), A(2, 0.62)),
    ...seq(slabs(D1, 1, 1), AMB, A(3, 0.05), A(3, 0.4)),
    ...seq(slabs(D1, 1, 2), AMB, A(3, 0.4), A(3, 0.7)),
    ...seq(slabs(D1, 1, 3), AMB, A(3, 0.7), A(3, 0.95)),
    { b: [0, 0, 0, 3, 3, 1], c: GRN, from: A(4, 0.35), to: A(4, 0.55) },
    { b: [0, 0, 1, 3, 3, 2], c: GRN, from: A(4, 0.55), to: A(4, 0.75) },
    { b: [0, 0, 0, 3, 3, 2], c: GRN, from: A(4, 0.75), to: A(5, 0) },
    ...seq([[0, 1, 0, 2, 3, 1], [0, 1, 1, 2, 3, 2], [0, 1, 0, 2, 3, 2]], GRN, A(6, 0.05), A(6, 0.97)),
  ];
  return (
    <>
      <Block {...SB} ovs={ovs} />
      <Edges {...SB} texts={['length', 'width', 'height']} at={[A(0, 0.35), A(0, 0.55), A(0, 0.75)]} end={A(1, 0.25)} />
      {/* choices per direction */}
      <Label x={RX} y={200} center={false} size={56} color={VIO} start={A(1, 0.25)} end={A(5, 0.12)}>length</Label>
      <EqSplit x={RX + 230} y={196} end={A(5, 0.12)} parts={[[T`3`, A(1, 0.7)], [T`+ 2`, A(2, 0.35)], [T`+ 1`, A(2, 0.62)], [T`= 6`, A(2, 0.86)]]} />
      <Label x={RX} y={320} center={false} size={56} color={AMB} start={A(3, 0.05)} end={A(5, 0.12)}>width</Label>
      <EqSplit x={RX + 230} y={316} end={A(5, 0.12)} parts={[[T`3`, A(3, 0.3)], [T`+ 2`, A(3, 0.5)], [T`+ 1`, A(3, 0.78)], [T`= 6`, A(3, 0.9)]]} />
      <Label x={RX} y={440} center={false} size={56} color={GRN} start={A(4, 0.2)} end={A(5, 0.12)}>height</Label>
      <EqSplit x={RX + 230} y={436} end={A(5, 0.12)} parts={[[W('bottom,'), A(4, 0.4)], [W('top,'), A(4, 0.6)], [W('both'), A(4, 0.78)], [T`= 3`, A(4, 0.88)]]} />
      {/* floor rectangle view */}
      <TopView x={1020} y={190} s={110} start={A(5, 0.14)} end={A(6, 0)} items={[
        { r: [0, 2, 0, 3], c: VIO, from: A(5, 0.18), to: A(5, 0.4) },
        { r: [0, 3, 1, 3], c: AMB, from: A(5, 0.28), to: A(5, 0.4) },
        { r: [0, 2, 1, 3], c: GRN, from: A(5, 0.4), to: INF, solid: true },
      ]} />
      <EqSplit x={1450} y={330} end={A(7, 0)} size={70} parts={[[T`6`, A(5, 0.5)], [T`\times 6`, A(5, 0.62)], [T`= 36`, A(5, 0.82)]]} />
      <EqSplit x={1450} y={460} size={70} end={A(7, 0)} parts={[[T`36 \times 3`, A(6, 0.4)], [T`= ?`, A(6, 0.9)]]} />
      <EqSplit x={RX} y={300} size={110} parts={[[T`36 \times 3`, A(7, 0)], [T`= 108`, A(7, 0.1)]]} lastColor={OK} />
      <ChoiceRow x={700} y={760} size={48} start={A(7, 0)} greenAt={A(7, 0.85)} />
      <Confetti x={1500} y={560} start={A(7, 0.85)} seed={4} />
      <Chime start={A(7, 1)} />
    </>
  );
};

/** The floor seen from above: a grid of s-pixel cells (columns = length, rows = width) with tinted cell groups. */
const TopView: React.FC<{ x: number; y: number; s: number; start: number; end?: number; items: { r: [number, number, number, number]; c: string; from: number; to: number; solid?: boolean }[] }> = ({ x, y, s, start, end = INF, items }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 3 * s, height: 3 * s, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <div key={r * 3 + c} style={{ position: 'absolute', left: c * s, top: r * s, width: s, height: s, boxSizing: 'border-box', background: '#f4ecd8', border: '3px solid #a9966a' }} />))}
      {items.map((it, i) => {
        const a = ease(f, it.from, 6) * (1 - ease(f, it.to - 6, 6));
        if (a <= 0.01) return null;
        return <div key={i} style={{ position: 'absolute', left: it.r[0] * s, top: it.r[2] * s, width: (it.r[1] - it.r[0]) * s, height: (it.r[3] - it.r[2]) * s, boxSizing: 'border-box', background: it.c, opacity: a * (it.solid ? 0.8 : 0.45), border: `6px solid ${it.c}` }} />;
      })}
      <div style={{ position: 'absolute', left: -100, top: 3 * s + 10, width: 3 * s + 200, whiteSpace: 'nowrap', textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>seen from above</div>
    </div>
  );
};

// ---------- solution 2 ----------
const NumDot: React.FC<{ x: number; y: number; n: number; start: number; end?: number; color: string }> = ({ x, y, n, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>{n}</div>;
};
const Sol2: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const P = proj(SB.u, SB.ox, SB.oy);
  const lineAt = (k: number) => A(0, 0.3 + 0.17 * k);
  const ov2: Ov[] = [
    ...[0, 1, 2, 3].map((k) => ({ b: plane(D1, 0, k), c: VIO, from: lineAt(k), to: A(2, 0.55), a: k === 0 || k === 3 ? 1 : 0.75 })),
    { b: [0, 0, 0, 2, 3, 2], c: AMB, from: A(2, 0.55), to: A(4, 0) },
    ...[0, 1, 2, 3].map((k) => ({ b: plane(D1, 1, k), c: AMB, from: A(4, 0.45 + 0.05 * k), to: A(5, 0), a: 0.8 })),
    ...[0, 1, 2].map((k) => ({ b: plane(D1, 2, k), c: GRN, from: A(5, 0.1 + 0.1 * k), to: A(5, 0.5), a: 0.9 })),
    ...[[0, 1], [0, 2], [1, 2]].flatMap((p, j) => p.map((k) => ({ b: plane(D1, 2, k), c: GRN, from: A(5, 0.5 + 0.15 * j), to: A(5, 0.5 + 0.15 * (j + 1)), a: 0.9 }))),
    ...[0, 1, 2].map((k) => ({ b: plane(D1, 2, k), c: GRN, from: A(5, 0.95), to: A(6, 0), a: 0.9 })),
  ];
  return (
    <>
      <Block {...SB} ovs={ov2} />
      {[0, 1, 2, 3].map((k) => {
        const [px, py] = P(k, 0, 2);
        return <NumDot key={k} x={px - 6} y={py - 56} n={k + 1} start={A(1, 0.15)} end={A(4, 0.45)} color={VIO} />;
      })}
      <Label x={RX} y={170} center={false} size={56} color={VIO} start={A(1, 0.15)} end={A(6, 0)}>3 cubes, 4 lines</Label>
      <Label x={RX} y={250} center={false} size={52} color={C.ink} start={A(1, 0.55)} end={A(3, 0)}>2 at the ends, 2 inside</Label>
      <Label x={RX} y={330} center={false} size={52} color={C.ink} start={A(2, 0.45)} end={A(3, 0)}>2 lines = 1 length choice</Label>
      <EqSplit x={RX} y={250} end={A(6, 0)} parts={[[T`4 \times 3`, A(3, 0.5)], [T`= 12`, A(3, 0.62)]]} />
      <Chip x={RX} y={350} start={A(3, 0.7)} end={A(4, 0)} color={VIO} soft size={52}>line 1, line 3</Chip>
      <Chip x={RX + 480} y={350} start={A(3, 0.84)} end={A(4, 0)} color={VIO} soft size={52}>line 3, line 1</Chip>
      <EqSplit x={RX} y={350} end={A(6, 0)} parts={[[T`12 \div 2`, A(4, 0.1)], [T`= 6`, A(4, 0.25)]]} />
      <Label x={RX + 520} y={356} center={false} size={52} color={VIO} start={A(4, 0.28)} end={A(6, 0)}>length</Label>
      <EqSplit x={RX} y={470} end={A(6, 0)} parts={[[T`12 \div 2`, A(4, 0.55)], [T`= 6`, A(4, 0.7)]]} />
      <Label x={RX + 520} y={476} center={false} size={52} color={AMB} start={A(4, 0.72)} end={A(6, 0)}>width</Label>
      <Label x={RX} y={590} center={false} size={52} color={GRN} start={A(5, 0.15)} end={A(6, 0)}>3 levels: leave 1 out</Label>
      <EqSplit x={RX} y={680} end={A(6, 0)} parts={[[W('height'), A(5, 0.7)], [T`= 3`, A(5, 0.85)]]} />
      <EqSplit x={RX} y={300} size={86} parts={[[T`6 \times 6 \times 3`, A(6, 0.35)], [T`= 108`, A(6, 0.85)]]} lastColor={OK} end={INF} />
      <Chime start={A(6, 0.95)} />
      <TipCard x={RX} y={500} start={A(7, 0.2)} />
    </>
  );
};
const TipCard: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, whiteSpace: 'nowrap', boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, padding: '20px 36px', fontSize: 56, fontWeight: 900, lineHeight: 1.3, transform: `scale(${pop(f, start)})`, transformOrigin: '0 0' }}>
      <span style={{ color: VIO }}>Long block?</span> Count lines.
    </div>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; end: number; head: string; children: React.ReactNode }> = ({ x, y, start, end, head, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 940, height: 620, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }} />
      <div style={{ position: 'absolute', left: x + 36, top: y + 24, fontSize: 64, fontWeight: 900, color: RED, opacity: o }}>{head}</div>
      <div style={{ opacity: o }}>{children}</div>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const X = 900, Y = 150, rx = X + 40;
  const D = SB;
  const ovs: Ov[] = [
        { b: [0, 0, 0, 3, 3, 1], c: AMB, from: A(1, 0.45), to: A(2, 0) },
    ...[0, 1, 2].map((k) => ({ b: plane(D1, 0, k), c: VIO, from: A(2, 0.4 + 0.1 * k), to: A(4, 0) })),
    { b: plane(D1, 0, 3), c: RED, from: A(3, 0.2), to: A(4, 0) },
    ...seq(slabs(D1, 2, 1), GRN, A(5, 0.2), A(5, 0.7)),
    { b: [0, 0, 0, 3, 3, 2], c: GRN, from: A(5, 0.7), to: INF },
  ];
  return (
    <>
      <Block {...D} u={80} ox={400} oy={470} ovs={ovs} />
      <TrapCard x={X} y={Y} start={A(0, 0)} end={A(1, 0)} head="Choice A: 18">
        <EqSplit x={rx} y={Y + 150} size={86} parts={[[T`6 \times 3`, A(0, 0.32)], [T`= 18`, A(0, 0.5)]]} color={RED} />
        <Strike x={rx - 6} y={Y + 205} w={470} start={A(0, 0.85)} />
        <Label x={rx} y={Y + 300} center={false} size={56} color={RED} start={A(0, 0.62)}>no width choice</Label>
        <Chip x={rx} y={Y + 410} start={A(0, 0.7)} color={AMB} soft size={52}>width: 6 choices</Chip>
      </TrapCard>
      <TrapCard x={X} y={Y} start={A(1, 0)} end={A(2, 0)} head="Choice B: 36">
        <EqSplit x={rx} y={Y + 150} size={86} parts={[[T`6 \times 6`, A(1, 0.3)], [T`= 36`, A(1, 0.45)]]} color={RED} />
        <Strike x={rx - 6} y={Y + 205} w={470} start={A(1, 0.9)} />
        <Label x={rx} y={Y + 300} center={false} size={56} color={RED} start={A(1, 0.55)}>no height choice</Label>
        <Label x={rx} y={Y + 400} center={false} size={52} color={C.ink} start={A(1, 0.7)}>only the floor</Label>
      </TrapCard>
      <TrapCard x={X} y={Y} start={A(2, 0)} end={A(4, 0)} head="Choice C: 54">
        <EqSplit x={rx} y={Y + 150} size={80} parts={[[T`3 \times 6 \times 3`, A(2, 0.4)], [T`= 54`, A(2, 0.6)]]} color={RED} />
        <Label x={rx} y={Y + 270} center={false} size={56} color={VIO} start={A(2, 0.6)}>only 3 lines</Label>
        <Label x={rx} y={Y + 370} center={false} size={56} color={VIO} start={A(3, 0.15)}>4 lines: 6 pairs, not 3</Label>
        <Strike x={rx - 6} y={Y + 225} w={560} start={A(3, 0.6)} />
      </TrapCard>
      <TrapCard x={X} y={Y} start={A(4, 0)} end={INF} head="Choice E: 144">
        <EqSplit x={rx} y={Y + 150} size={80} parts={[[T`6 \times 6 \times 4`, A(4, 0.45)], [T`= 144`, A(4, 0.65)]]} color={RED} />
        <Strike x={rx - 6} y={Y + 205} w={640} start={A(5, 0.05)} />
        <EqSplit x={rx} y={Y + 300} size={66} parts={[[W('bottom,'), A(5, 0.3)], [W('top,'), A(5, 0.5)], [W('both'), A(5, 0.7)], [T`= 3`, A(5, 0.88)]]} lastColor={GRN} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VB = { d: D2, u: 80, ox: 420, oy: 480 };
const Variant: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard x={1010} y={160} w={850} sz={46} variant m1={A(0, 0.4)} m2={A(1, 0.1)} />
      <Block {...VB} />
      <Edges {...VB} texts={['4 long', '2 wide', '3 tall']} at={[A(0, 0.5), A(0, 0.65), A(0, 0.8)]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} variant />
    <Block d={D2} u={50} ox={420} oy={640} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const end = A(4, 0.8);
  const ovs: Ov[] = [
    ...seq(slabs(D2, 0, 1), VIO, A(0, 0.3), A(0, 0.55)),
    ...seq(slabs(D2, 0, 2), VIO, A(0, 0.55), A(0, 0.7)),
    ...seq(slabs(D2, 0, 3), VIO, A(0, 0.7), A(0, 0.82)),
    ...seq(slabs(D2, 0, 4), VIO, A(0, 0.82), A(1, 0)),
    ...seq(slabs(D2, 1, 1), AMB, A(1, 0.15), A(1, 0.55)),
    ...seq(slabs(D2, 1, 2), AMB, A(1, 0.55), A(2, 0)),
    ...seq(slabs(D2, 2, 1), GRN, A(2, 0.15), A(2, 0.5)),
    ...seq(slabs(D2, 2, 2), GRN, A(2, 0.5), A(2, 0.75)),
    ...seq(slabs(D2, 2, 3), GRN, A(2, 0.75), A(3, 0)),
  ];
  return (
    <>
      <Block {...VB} ovs={ovs} />
      <Label x={RX} y={160} center={false} size={56} color={VIO} start={A(0, 0.1)}>length</Label>
      <EqSplit x={RX + 230} y={156} parts={[[T`4`, A(0, 0.38)], [T`+ 3`, A(0, 0.58)], [T`+ 2`, A(0, 0.72)], [T`+ 1`, A(0, 0.84)], [T`= 10`, A(0, 0.95)]]} />
      <Label x={RX} y={280} center={false} size={56} color={AMB} start={A(1, 0.05)}>width</Label>
      <EqSplit x={RX + 230} y={276} parts={[[T`2`, A(1, 0.38)], [T`+ 1`, A(1, 0.6)], [T`= 3`, A(1, 0.85)]]} />
      <Label x={RX} y={400} center={false} size={56} color={GRN} start={A(2, 0.05)}>height</Label>
      <EqSplit x={RX + 230} y={396} parts={[[T`3`, A(2, 0.4)], [T`+ 2`, A(2, 0.6)], [T`+ 1`, A(2, 0.75)], [T`= 6`, A(2, 0.9)]]} />
      <EqSplit x={RX} y={540} end={A(4, 0)} size={76} parts={[[T`10 \times 3 \times 6`, A(3, 0.2)], [T`= ?`, A(3, 0.85)]]} />
      <EqSplit x={RX} y={540} size={100} parts={[[T`10 \times 3 \times 6`, A(4, 0)], [T`= 180`, A(4, 0.15)]]} lastColor={OK} />
      <Confetti x={1750} y={700} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const A = (i: number, t: number) => at(scene, i, t);
  const L2 = A(1, 0), L3 = A(2, 0);
  return (
    <>
      <Block {...SB} ovs={[]} end={L2} />
      <Edges {...SB} texts={['6', '6', '3']} at={[A(0, 0.3), A(0, 0.45), A(0, 0.6)]} end={L2} />
      <EqSplit x={1000} y={300} end={L2} size={96} parts={[[T`6`, A(0, 0.35)], [T`\times 6`, A(0, 0.5)], [T`\times 3`, A(0, 0.65)]]} />
      <Label x={1000} y={160} center={false} size={64} weight={900} color={GRN} start={A(0, 0.1)} end={L2}>count, then multiply</Label>
      <Label x={960} y={170} size={72} weight={900} color={VIO} start={A(1, 0.1)} end={L3}>3 cubes, 4 lines</Label>
      <Row3 y={380} start={A(1, 0.15)} end={L3} />
      <SignOff start={A(2, 0.1)} text="Catch you later!" />
    </>
  );
};
/** Three cubes in a row with four lines, drawn flat. */
const Row3: React.FC<{ y: number; start: number; end: number }> = ({ y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = 220, x0 = 960 - 1.5 * s;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: x0 + i * s, top: y, width: s, height: s, boxSizing: 'border-box', background: '#f4ecd8', border: '4px solid #a9966a' }} />)}
      {[0, 1, 2, 3].map((i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x0 + i * s - 5, top: y - 40, width: 10, height: s + 80, background: VIO, borderRadius: 5, opacity: ease(f, start + 6 * i, 8) }} />
          <NumDot x={x0 + i * s} y={y + s + 80} n={i + 1} start={start + 6 * i} color={VIO} />
        </div>
      ))}
    </div>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 3 x 3 x 2 block with one 2 x 2 x 1 box glowing, "?". No counts, no numbered lines.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Spot Them', <span key="u" style={{ color: RED }}>All?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Block d={D1} u={112} ox={330} oy={250} start={-30} ovs={[{ b: [0, 1, 0, 2, 3, 1], c: VIO, from: -30 }]} />
      <div style={{ position: 'absolute', left: 500, top: 20, fontSize: 150, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
