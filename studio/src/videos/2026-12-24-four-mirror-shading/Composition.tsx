import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-four-mirror-shading';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 1 ? 110 : 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Mistake mark: a red cross icon plus the word (red is also a post color here). */
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; word: string; size?: number }> = ({ x, y, start, end = INF, word, size = 48 }) => (
  <Chip x={x} y={y} start={start} end={end} color={RED} soft size={size}>
    <svg width={size * 0.8} height={size * 0.8} viewBox="0 0 40 40"><path d="M6 6 L34 34 M34 6 L6 34" stroke={RED} strokeWidth={8} strokeLinecap="round" /></svg>
    {word}
  </Chip>
);
const Tick: React.FC<{ x: number; y: number; start: number; end?: number; word: string; size?: number }> = ({ x, y, start, end = INF, word, size = 48 }) => (
  <Chip x={x} y={y} start={start} end={end} color={OK} soft size={size}>
    <svg width={size * 0.9} height={size * 0.9} viewBox="0 0 40 40"><path d="M6 21 L16 31 L34 9" stroke={OK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    {word}
  </Chip>
);

// ---------- the grid ----------
type Cell = [number, number]; // (row, column), row 1 at the top
type Fill = { cells: Cell[]; t: number; color?: string; flash?: string; gap?: number };
type Out = { cells: Cell[]; t: number; end?: number; color?: string; dash?: boolean; gap?: number };
const GREY = '#cccccc';
const ORANGE = '#f59e0b';
const BLUE = '#3b82f6';
const PINK = '#ec4899';

const S0: Cell[] = [[1, 1], [1, 4], [2, 2], [3, 2], [3, 3], [5, 5]];
const CORNERS: Cell[] = [[1, 1], [1, 5], [5, 1], [5, 5]];
const RINGC: Cell[] = [[2, 2], [2, 4], [4, 2], [4, 4]];
const RINGS: Cell[] = [[2, 3], [3, 2], [3, 4], [4, 3]];
const EDGE: Cell[] = [[1, 2], [1, 4], [2, 1], [2, 5], [4, 1], [4, 5], [5, 2], [5, 4]];
const MID: Cell[] = [[1, 3], [3, 1], [3, 5], [5, 3]];
const isGrey = (c: Cell, g: Cell[] = S0) => g.some((d) => d[0] === c[0] && d[1] === c[1]);
const ex = (cells: Cell[], g: Cell[] = S0) => cells.filter((c) => !isGrey(c, g)); // the squares a group still needs
const NEW_CORNERS = ex(CORNERS), NEW_RINGC = ex(RINGC), NEW_RINGS = ex(RINGS), NEW_EDGE = ex(EDGE);
const DONE = -100; // already there when the scene starts

const Grid: React.FC<{
  x: number; y: number; n?: number; cell?: number; grey?: Cell[]; fills?: Fill[]; outs?: Out[]; pulse?: { cells: Cell[]; t: number };
  lines?: { k: number; t: number }[]; start?: number;
}> = ({ x, y, n = 5, cell = 130, grey = S0, fills = [], outs = [], pulse, lines = [], start = 0 }) => {
  const f = useCurrentFrame();
  const size = n * cell, M = 30;
  const xy = (c: Cell) => [(c[1] - 1) * cell, (c[0] - 1) * cell];
  const seg = [[size / 2, -M, size / 2, size + M], [-M, size / 2, size + M, size / 2], [-M, -M, size + M, size + M], [size + M, -M, -M, size + M]];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, opacity: start ? ease(f, start, 8) : 1 }}>
      <svg width={size} height={size} style={{ overflow: 'visible' }}>
        {Array.from({ length: n * n }, (_, i) => <rect key={i} x={(i % n) * cell} y={Math.floor(i / n) * cell} width={cell} height={cell} fill="#fff" stroke="#c3c8d6" strokeWidth={3} />)}
        <rect x={0} y={0} width={size} height={size} fill="none" stroke="#8a91a0" strokeWidth={6} />
        {grey.map((c, i) => { const [px, py] = xy(c); return <rect key={i} x={px + 3} y={py + 3} width={cell - 6} height={cell - 6} fill={GREY} />; })}
        {fills.map((fl, a) => fl.cells.map((c, i) => {
          const t0 = fl.t + i * (fl.gap ?? 0);
          if (f < t0) return null;
          const p = ease(f, t0, 10), [px, py] = xy(c);
          const col = fl.flash && f < t0 + 24 ? fl.flash : fl.color ?? GRN;
          return <rect key={`${a}-${i}`} x={px + 3} y={py + 3} width={cell - 6} height={cell - 6} fill={col} opacity={p} transform={`translate(${px + cell / 2} ${py + cell / 2}) scale(${0.7 + 0.3 * p}) translate(${-px - cell / 2} ${-py - cell / 2})`} />;
        }))}
        {outs.map((o, a) => o.cells.map((c, i) => {
          const t0 = o.t + i * (o.gap ?? 0);
          if (f < t0 || (o.end !== undefined && f >= o.end)) return null;
          const [px, py] = xy(c);
          return <rect key={`o${a}-${i}`} x={px + 8} y={py + 8} width={cell - 16} height={cell - 16} fill="none" stroke={o.color ?? VIO} strokeWidth={9} strokeDasharray={o.dash ? '20 12' : undefined} opacity={ease(f, t0, 8) * (o.end !== undefined ? 1 - ease(f, o.end - 7, 7) : 1)} />;
        }))}
        {pulse && pulse.cells.map((c, i) => {
          const d = f - pulse.t;
          if (d < 0 || d > 50) return null;
          const [px, py] = xy(c);
          return <rect key={`p${i}`} x={px + 2} y={py + 2} width={cell - 4} height={cell - 4} fill="none" stroke={VIO} strokeWidth={12} opacity={Math.max(0, Math.sin((Math.PI * d) / 25))} />;
        })}
        {lines.map((l, i) => {
          if (f < l.t) return null;
          const [x1, y1, x2, y2] = seg[l.k], p = ease(f, l.t, 16);
          return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={VIO} strokeWidth={7} strokeDasharray="22 14" strokeLinecap="round" />;
        })}
      </svg>
    </div>
  );
};
const ml = (ts: number[]) => ts.map((t, k) => ({ k, t })); // the four mirror lines at these frames

/** Running sum "2 + 3 + 3 + 7": empty boxes until each term lands. */
const Tally: React.FC<{ x: number; y: number; size?: number; start?: number; terms: [number, number][]; end?: number }> = ({ x, y, size = 84, start = 0, terms, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const tex = terms.map(([v, t]) => (f >= t ? String(v) : T`\square`)).join(' + ');
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: 'translateX(-50%)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={C.ink} />
    </div>
  );
};

const GX = 100, GY = 120; // the 5x5 grid on the left
const RX = 1380; // centre of the right-hand panel
const FILLG = (cells: Cell[], t: number, gap = 6): Fill => ({ cells, t, gap });
const FIL = (cells: Cell[]): Fill => ({ cells, t: DONE });

const CHOICES = [8, 11, 12, 15, 17];
const QTEXT = 'What is the fewest additional squares that must be shaded so that the grid, with its shading, has 4 lines of symmetry?';

// ---------- intro / question / asked ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Grid x={660} y={200} cell={120} />
    <Chip x={960} y={95} center start={at(scene, 0, 0.5)} color={VIO} size={56}>4 mirror lines?</Chip>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Grid x={GX} y={GY} pulse={{ cells: S0, t: L(1, 0.55) }} />
      <div style={{ position: 'absolute', left: 840, top: 110, width: 1020, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: 46, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, L(1, 0.05)) }}>
        {QTEXT}
      </div>
      <Choices x={840} y={560} start={(i) => L(3, 0.05) + i * 6} items={CHOICES.map((c) => <span key={c}>{c}</span>)} />
    </>
  );
};

/** A 3x3 example: flip a copy of the left square over the vertical line; it lands on the shaded one. */
const MiniFold: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const f = useCurrentFrame();
  const cell = 130, s = 1 - 2 * ease(f, t + 20, 40); // 1 -> -1 about the middle column
  return (
    <>
      <Grid x={x} y={y} n={3} cell={cell} grey={[[1, 1], [1, 3], [3, 2]]} lines={[{ k: 0, t }]} />
      {f >= t + 14 && f < t + 100 && (
        <div style={{ position: 'absolute', left: x + 3, top: y + 3, width: cell - 6, height: cell - 6, background: 'rgba(123,97,255,0.55)', border: `6px solid ${VIO}`, boxSizing: 'border-box', transformOrigin: `${(3 * cell) / 2 - 3}px 50%`, transform: `scaleX(${s})`, opacity: ease(f, t + 14, 6) * (1 - ease(f, t + 90, 10)) }} />
      )}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(1)}>
        <MiniFold x={150} y={170} t={L(0, 0.45)} />
        <Label x={800} y={230} start={L(0, 0.6)} size={56} color={VIO} center={false}>fold here</Label>
        <Tick x={800} y={360} start={L(0, 0.85)} word="shaded lands on shaded" size={52} />
      </Win>
      <Win from={L(1)} to={INF}>
        <Grid x={GX} y={GY} lines={ml([L(1, 0.3), L(1, 0.5), L(1, 0.68), L(1, 0.82)])} />
        <Label x={RX} y={200} start={L(1, 0.3)} size={56} color={VIO}>4 mirror lines</Label>
        <Chip x={RX} y={400} center start={L(2, 0.25)} color={GRN} size={60}>we only add shading</Chip>
        <Cross x={1100} y={540} start={L(2, 0.7)} word="no erasing" size={56} />
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Grid x={GX} y={GY} />
    <Chip x={900} y={110} start={0} color={VIO} size={56}>Fewest squares to add?</Chip>
    <Label x={900} y={215} start={0} size={46} color={C.muted} center={false}>for 4 mirror lines: 8, 11, 12, 15 or 17</Label>
    <Countdown scene={scene} seconds={5} x={1400} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolIdea: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Grid x={GX} y={GY} pulse={{ cells: [[2, 2]], t: L(0, 0.3) }}
        lines={[{ k: 0, t: L(0, 0.45) }, { k: 1, t: L(1, 0.1) }]}
        outs={[{ cells: [[2, 4]], t: L(0, 0.65) }, { cells: [[4, 2], [4, 4]], t: L(1, 0.3), gap: 14 }]} />
      <Label x={RX} y={150} start={L(0, 0.6)} size={52} color={VIO}>a shaded square needs its reflection</Label>
      <Label x={RX} y={270} start={L(1, 0.4)} size={52} color={C.muted}>reflections have reflections</Label>
      <Tally x={RX} y={450} start={L(2, 0.2)} terms={[[0, INF], [0, INF], [0, INF], [0, INF]]} />
      <Label x={RX} y={580} start={L(2, 0.5)} size={50} color={C.muted}>missing squares in each group</Label>
    </>
  );
};

const SolCorners: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Grid x={GX} y={GY} pulse={{ cells: [[3, 3]], t: L(2, 0.1) }}
        outs={[{ cells: CORNERS, t: L(0, 0.2), gap: 8, end: L(1, 0.35) }]}
        fills={[FILLG(NEW_CORNERS, L(1, 0.35), 8)]} />
      <Tally x={RX} y={250} start={L(0, 0.1)} terms={[[2, L(1, 0.55)], [0, INF], [0, INF], [0, INF]]} />
      <Label x={RX} y={400} start={L(0, 0.6)} end={L(1)} size={52} color={VIO}>a corner folds onto a corner</Label>
      <Chip x={RX} y={520} center start={L(2, 0.35)} color={VIO} size={56} soft>center: add 0</Chip>
    </>
  );
};

const SolRing: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Grid x={GX} y={GY}
        outs={[{ cells: RINGC, t: L(0, 0.25), gap: 4 }, { cells: RINGS, t: L(0, 0.55), gap: 4, color: BLUE }]}
        fills={[FIL(NEW_CORNERS), FILLG(NEW_RINGC, L(1, 0.4), 8), FILLG(NEW_RINGS, L(2, 0.4), 8)]} />
      <Tally x={RX} y={250} terms={[[2, DONE], [3, L(1, 0.7)], [3, L(2, 0.7)], [0, INF]]} />
      <Label x={RX} y={400} start={L(1, 0.3)} end={L(2)} size={50} color={VIO}>ring corners: 1 shaded, 3 more</Label>
      <Label x={RX} y={400} start={L(2, 0.3)} size={50} color={BLUE}>ring sides: 1 shaded, 3 more</Label>
    </>
  );
};

const SolEdge: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Grid x={GX} y={GY} pulse={{ cells: [[1, 4]], t: L(0, 0.3) }}
        lines={[{ k: 0, t: L(1, 0.1) }, { k: 1, t: L(1, 0.75) }, { k: 2, t: L(2, 0.1) }, { k: 3, t: L(2, 0.1) }]}
        outs={[
          { cells: [[1, 2]], t: L(1, 0.3), end: L(3, 0.2), color: ORANGE },
          { cells: [[5, 2], [5, 4]], t: L(1, 0.85), gap: 10, end: L(3, 0.2), color: ORANGE },
          { cells: [[2, 1], [4, 1]], t: L(2, 0.3), gap: 8, end: L(3, 0.2), color: ORANGE },
          { cells: [[2, 5], [4, 5]], t: L(2, 0.65), gap: 8, end: L(3, 0.2), color: ORANGE },
        ]}
        fills={[FIL(NEW_CORNERS), FIL(NEW_RINGC), FIL(NEW_RINGS), FILLG(NEW_EDGE, L(3, 0.2), 5)]} />
      <Tally x={RX} y={250} terms={[[2, DONE], [3, DONE], [3, DONE], [7, L(3, 0.6)]]} />
      <Label x={RX} y={400} start={L(3, 0.2)} size={52} color={ORANGE}>group of 8: 1 shaded, 7 more</Label>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 1);
  const names = ['up and down', 'across', 'diagonal', 'other diagonal'];
  return (
    <>
      <Grid x={GX} y={GY} fills={[FIL(NEW_CORNERS), FIL(NEW_RINGC), FIL(NEW_RINGS), FIL(NEW_EDGE)]}
        lines={ml([L(0, 0.5), L(0, 0.6), L(0, 0.7), L(0, 0.8)])} />
      <Eq x={RX} y={130} start={L(0, 0.05)} end={L(1)} tex={T`2 + 3 + 3 + 7 =`} size={84} />
      <Eq x={RX} y={130} start={L(1, 0.05)} tex={T`2 + 3 + 3 + 7 = 15`} size={84} color={OK} />
      {names.map((w, i) => <Tick key={w} x={880} y={290 + i * 95} start={L(0, 0.6 + i * 0.1)} word={w} size={48} />)}
      {f >= end - 20 && <Confetti x={1620} y={650} start={end - 20} seed={5} />}
      <Badge x={1620} y={680} value="15" start={L(1, 0.05)} />
      <Chip x={1400} y={290} start={L(1, 0.5)} color={OK} size={64}>Choice D</Chip>
      <Chime start={end - 8} />
    </>
  );
};

// ---------- solution 2 ----------
const SolTwo: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Grid x={GX} y={GY} pulse={{ cells: [[3, 3]], t: L(2, 0.05) }}
        fills={[
          { cells: NEW_CORNERS, t: L(2, 0.2), gap: 4, flash: VIO },
          { cells: NEW_RINGC, t: L(2, 0.35), gap: 4, flash: ORANGE },
          { cells: NEW_RINGS, t: L(2, 0.5), gap: 4, flash: BLUE },
          { cells: NEW_EDGE, t: L(2, 0.65), gap: 4, flash: PINK },
        ]}
        outs={[{ cells: MID, t: L(3, 0.25), gap: 6, color: VIO, dash: true }]} />
      <Win from={L(1)} to={L(3)}>
        <div style={{ position: 'absolute', left: 900, top: 150, width: 920, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', fontSize: 48, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          A group stays white only if none of its squares starts shaded.
        </div>
      </Win>
      <Chip x={RX - 40} y={430} center start={L(2, 0.75)} end={L(3)} color={GRN} size={48}>5 groups with the center: all fill</Chip>
      <Label x={RX - 40} y={160} start={L(3, 0.3)} end={L(4)} size={56} color={VIO}>white group: 4 squares</Label>
      <Eq x={RX - 40} y={160} start={L(4, 0.1)} tex={T`25 - 4 = 21`} size={84} />
      <Label x={RX - 40} y={290} start={L(4, 0.6)} size={52} color={C.muted}>start: 6 shaded</Label>
      <Eq x={RX - 40} y={410} start={L(5, 0.1)} tex={T`21 - 6 = 15`} size={84} color={OK} />
      <Chip x={RX - 40} y={600} center start={L(6, 0.45)} color={VIO} size={52} soft>few squares stay white? Use this</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; value: string; tex: string; from: number; to: number }> = ({ letter, value, tex, from, to }) => (
  <Win from={from} to={to}>
    <Card x={820} y={110} w={1040} h={650} start={from} end={to} />
    <Label x={1340} y={140} start={from + 4} size={84} weight={900} color={RED}>{`${letter}  ·  ${value}`}</Label>
    <Eq x={1340} y={290} start={from + 10} tex={tex} size={76} />
  </Win>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = (o: Omit<React.ComponentProps<typeof Grid>, 'x' | 'y' | 'cell'>) => <Grid x={120} y={170} cell={110} {...o} />;
  return (
    <>
      <Win from={0} to={L(1)}>
        {g({ fills: [FIL(NEW_CORNERS), FIL(NEW_RINGC), FIL(NEW_RINGS)], outs: [{ cells: NEW_EDGE, t: L(0, 0.6), gap: 4, color: RED, dash: true }] })}
        <TrapCard letter="A" value="8" tex={T`2 + 3 + 3 = 8`} from={0} to={L(1)} />
        <Cross x={900} y={450} start={L(0, 0.6)} word="forgot the group of eight" size={52} />
      </Win>
      <Win from={L(1)} to={L(3)}>
        {g({ fills: [FIL(NEW_CORNERS), FIL(NEW_RINGC), FIL(NEW_RINGS)], lines: ml([L(2, 0.05), L(2, 0.15), L(2, 0.25), L(2, 0.35)]),
          outs: [{ cells: [[1, 2], [5, 2], [5, 4]], t: L(1, 0.5), gap: 6, color: RED, dash: true }, { cells: [[2, 1], [2, 5], [4, 1], [4, 5]], t: L(2, 0.45), gap: 6, color: VIO }] })}
        <TrapCard letter="B" value="11" tex={T`2 + 3 + 3 + 3 = 11`} from={L(1)} to={L(3)} />
        <Cross x={900} y={450} start={L(1, 0.5)} end={L(2)} word="only 3 partners" size={52} />
        <Chip x={900} y={450} start={L(2, 0.4)} color={VIO} soft size={52}>group of 8, not 4</Chip>
      </Win>
      <Win from={L(3)} to={L(4)}>
        {g({ fills: [FIL(NEW_CORNERS), FIL(NEW_RINGC), FIL(NEW_EDGE)], outs: [{ cells: NEW_RINGS, t: L(3, 0.6), gap: 6, color: RED, dash: true }] })}
        <TrapCard letter="C" value="12" tex={T`2 + 3 + 7 = 12`} from={L(3)} to={L(4)} />
        <Cross x={900} y={450} start={L(3, 0.6)} word="filled only one ring group" size={52} />
      </Win>
      <Win from={L(4)} to={INF}>
        {g({ fills: [FIL(NEW_RINGC), FIL(NEW_RINGS), FIL(NEW_EDGE)], outs: [{ cells: CORNERS, t: L(4, 0.5), gap: 4, color: RED, dash: true }] })}
        <TrapCard letter="E" value="17" tex={T`4 + 3 + 3 + 7 = 17`} from={L(4)} to={INF} />
        <Cross x={900} y={450} start={L(4, 0.5)} word="2 corners already shaded" size={52} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const V0: Cell[] = [[2, 3], [1, 2], [3, 4]];
const VG = { x: 120, y: 130, n: 4, cell: 150, grey: V0 };
const VMID: Cell[] = [[2, 2], [2, 3], [3, 2], [3, 3]];
const VEDGE: Cell[] = [[1, 2], [1, 3], [2, 1], [2, 4], [3, 1], [3, 4], [4, 2], [4, 3]];
const VCORN: Cell[] = [[1, 1], [1, 4], [4, 1], [4, 4]];

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Grid {...VG} />
    <Chip x={900} y={150} start={0} color={GRN} size={60}>Your turn!</Chip>
    <Chip x={900} y={300} start={at(scene, 1, 0.3)} color={VIO} size={56} soft>fewest squares to add</Chip>
    <Label x={900} y={430} start={at(scene, 1, 0.6)} size={52} color={C.muted} center={false}>so it has 4 mirror lines</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Grid {...VG} />
    <Chip x={900} y={110} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={900} y={225} start={0} size={46} color={C.muted} center={false}>fewest squares to add for 4 mirror lines</Label>
    <Countdown scene={scene} seconds={5} x={1400} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3);
  return (
    <>
      <Grid {...VG}
        outs={[{ cells: VMID, t: L(0, 0.1), end: L(1) }, { cells: ex(VEDGE, V0), t: L(1, 0.15), gap: 4, end: L(1, 0.4), color: ORANGE }, { cells: VCORN, t: L(2, 0.1), gap: 4, dash: true }]}
        fills={[FILLG(ex(VMID, V0), L(0, 0.55), 8), FILLG(ex(VEDGE, V0), L(1, 0.4), 6)]} />
      <Chip x={900} y={150} start={L(0, 0.6)} color={VIO} size={60}>middle four: +3</Chip>
      <Chip x={900} y={270} start={L(1, 0.5)} color={ORANGE} size={60}>group of eight: +6</Chip>
      <Label x={900} y={390} start={L(2, 0.2)} size={52} color={C.muted} center={false}>corners: all white</Label>
      <Eq x={1200} y={500} start={L(2, 0.5)} end={L(3)} tex={T`3 + 6 =`} size={84} />
      <Eq x={1200} y={500} start={L(3, 0.05)} tex={T`3 + 6 = 9`} size={84} color={OK} />
      {f >= end - 20 && <Confetti x={1650} y={600} start={end - 20} seed={9} />}
      <Badge x={1650} y={640} value="9" start={L(3, 0.05)} />
      <Chime start={end - 8} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(2) + 6}>
        <Grid x={GX} y={GY} outs={[{ cells: ex(EDGE, [[1, 4]]), t: L(0, 0.3), gap: 5 }]} />
        <Label x={RX} y={200} start={L(0, 0.4)} size={54} color={VIO}>one square + all its partners</Label>
        <Tally x={RX} y={420} start={L(1, 0.2)} terms={[[2, L(1, 0.3)], [3, L(1, 0.5)], [3, L(1, 0.7)], [7, L(1, 0.9)]]} />
        <Label x={RX} y={550} start={L(1, 0.4)} size={50} color={C.muted}>missing in each group, then add</Label>
      </Win>
      <SignOff start={L(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-idea': SolIdea,
  'sol1-corners': SolCorners,
  'sol1-ring': SolRing,
  'sol1-edge': SolEdge,
  'sol1-total': SolTotal,
  sol2: SolTwo,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the starting 5x5 grid with its six grey squares only. No mirror lines, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fold and', <span key="u" style={{ color: RED }}>Match?</span>]}>
    <div style={{ position: 'relative', width: 600, height: 600 }}>
      <Grid x={30} y={30} cell={108} />
    </div>
  </ThumbFrame>
);

export type { Scene };
