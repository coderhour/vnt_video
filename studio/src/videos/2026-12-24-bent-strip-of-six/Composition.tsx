import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-bent-strip-of-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;

/** Frame near the end of line i (answer chimes go here, after the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;
const bump = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, children,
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
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const XMark: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, lineHeight: `${size}px`, textAlign: 'center', fontSize: size, fontWeight: 900, color: RED, transform: `scale(${pop(f, start)})` }}>✕</div>;
};

// ---------- the figure: unit squares, cells (x, y) from the bottom left ----------
type Cell = [number, number];
type Fx = { bg?: string; stroke?: string; scale?: number; opacity?: number; dash?: boolean; glow?: number; dx?: number; dy?: number };
const COL: Cell[] = [[1, 1], [1, 2], [1, 3], [1, 4]];
const ROW: Cell[] = [[1, 1], [2, 1], [3, 1]];
const LCELLS: Cell[] = [[1, 4], [1, 3], [1, 2], [1, 1], [2, 1], [3, 1]]; // down the column, then along the row
const TCELLS: Cell[] = [[1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [3, 3], [3, 2], [3, 1]];
const PLAIN: Fx = { bg: 'rgba(60,131,246,0.22)', stroke: C.blue };
const PURP: Fx = { bg: 'rgba(123,97,255,0.30)', stroke: VIO };
const TEAL: Fx = { bg: 'rgba(12,194,129,0.30)', stroke: GRN };
const SPLIT: Fx = { bg: `linear-gradient(135deg, rgba(123,97,255,0.45) 50%, rgba(12,194,129,0.45) 50%)`, stroke: C.ink };
const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];
const inCol = (c: Cell) => c[0] === 1;
const inRow = (c: Cell) => c[1] === 1;
const arms = (c: Cell): Fx => (inCol(c) && inRow(c) ? SPLIT : inCol(c) ? PURP : TEAL);
const tBar = (c: Cell) => c[1] === 4;
const tCol = (c: Cell) => c[0] === 3;
const tArms = (c: Cell): Fx => (tBar(c) && tCol(c) ? SPLIT : tBar(c) ? TEAL : PURP);

const Fig: React.FC<{ cells?: Cell[]; ox: number; by: number; u: number; fx?: (c: Cell, i: number) => Fx; opacity?: number }> = ({ cells = LCELLS, ox, by, u, fx = () => PLAIN, opacity = 1 }) => (
  <div style={{ position: 'absolute', inset: 0, opacity, pointerEvents: 'none' }}>
    {cells.map((c, i) => {
      const e = { ...PLAIN, ...fx(c, i) };
      const sc = e.scale ?? 1;
      return (
        <div key={i} style={{ position: 'absolute', left: ox + (c[0] - 1) * u + (e.dx ?? 0) + 3, top: by - c[1] * u + (e.dy ?? 0) + 3, width: u - 6, height: u - 6, boxSizing: 'border-box', borderRadius: 12,
          background: e.bg, border: `${e.dash ? 5 : 5 + 3 * (e.glow ?? 0)}px ${e.dash ? 'dashed' : 'solid'} ${e.stroke}`, opacity: e.opacity ?? 1,
          transform: `scale(${sc * (1 + 0.08 * (e.glow ?? 0))})`, boxShadow: e.glow ? `0 0 ${30 * e.glow}px ${e.stroke}` : undefined }} />
      );
    })}
  </div>
);

/** A rectangle outline over the grid: cells (x0..x1, y0..y1). */
const Box: React.FC<{ ox: number; by: number; u: number; x0: number; x1: number; y0: number; y1: number; color: string; start: number; end?: number; dash?: boolean; w?: number }> = ({ ox, by, u, x0, x1, y0, y1, color, start, end = INF, dash = false, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: ox + (x0 - 1) * u, top: by - y1 * u, width: (x1 - x0 + 1) * u, height: (y1 - y0 + 1) * u, boxSizing: 'border-box', borderRadius: 14, border: `${w}px ${dash ? 'dashed' : 'solid'} ${color}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** One rectangle slides through its spots along an arm (ghost at each visited spot) with a ×n counter. */
const Slide: React.FC<{ h: number; N: number; s: number; e: number; end?: number; ox: number; by: number; u: number; color: string; horiz?: boolean; lx: number; ly: number }> = ({ h, N, s, e, end = INF, ox, by, u, color, horiz = false, lx, ly }) => {
  const f = useCurrentFrame();
  if (f < s || f >= end) return null;
  const n = N - h + 1;
  const idx = Math.min(n - 1, Math.floor(Math.min(1, (f - s) / (e - s)) * n));
  const rect = (j: number, ghost: boolean) => (
    <div key={j} style={{ position: 'absolute', left: horiz ? ox + j * u : ox, top: horiz ? by - u : by - (j + h) * u, width: horiz ? h * u : u, height: horiz ? u : h * u, boxSizing: 'border-box', borderRadius: 12,
      border: `${ghost ? 3 : 7}px solid ${color}`, background: ghost ? 'transparent' : 'rgba(255,255,255,0.35)', opacity: ghost ? 0.4 : 1 }} />
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, s, 6) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: idx }, (_, j) => rect(j, true))}
      {rect(idx, false)}
      <div style={{ position: 'absolute', left: lx, top: ly, whiteSpace: 'nowrap', fontSize: 50, fontWeight: 900, color }}>{h} {horiz ? 'wide' : 'tall'}: ×{idx + 1}</div>
    </div>
  );
};

// ---------- question card, choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number }> = ({ x = 60, y = 150, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      The L shape is made of <Tex tex="6" size={sz} /> unit squares: a column of <Tex tex="4" size={sz} /> and a row of <Tex tex="3" size={sz} /> that share the corner square. How many rectangles of any size are in the figure? (Squares count as rectangles.)
    </div>
  );
};
const CHOICES = ['6', '10', '15', '16', '21'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : bump(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 32px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const span = scene.frames * 0.8;
  return <Fig ox={700} by={800} u={150} fx={(c, i) => ({ ...PLAIN, glow: bump(f, 6 + (i * span) / 6, 22) * 0.7 })} />;
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulses = [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => L(3, t));
  return (
    <>
      <QCard x={560} y={150} w={1300} sz={46} start={L(1, 0.1)} />
      <Fig ox={120} by={840} u={110} fx={(c) => ({
        ...PLAIN,
        glow: Math.max(
          inCol(c) && !inRow(c) ? bump(f, L(1, 0.15), 30) : 0,
          inRow(c) && !inCol(c) ? bump(f, L(1, 0.5), 30) : 0,
          inCol(c) && inRow(c) ? bump(f, L(1, 0.85), 30) : 0,
          same(c, [1, 3]) ? bump(f, L(2, 0.3), 30) : 0,
        ) * 0.9,
      })} />
      <ChoiceRow x={560} y={600} size={54} start={L(3, 0)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig ox={240} by={800} u={130} fx={(c) => ({ ...PLAIN, glow: same(c, [3, 1]) ? bump(f, L(0, 0.1), 30) * 0.9 : 0 })} />
      <Box ox={240} by={800} u={130} x0={1} x1={1} y0={1} y1={4} color="#8d9ab3" start={L(0, 0.5)} end={L(1)} />
      <Label x={800} y={300} center={false} size={52} color={C.muted} start={L(0, 0.2)} end={L(1)}>one square, up to the longest strip</Label>
      <Box ox={240} by={800} u={130} x0={1} x1={2} y0={1} y1={2} color={RED} dash start={L(1, 0.2)} />
      <XMark x={240 + 195} y={800 - 195} start={L(1, 0.4)} size={100} />
      <Chip x={800} y={420} start={L(1, 0.45)} color={RED} soft size={52}>empty space: not allowed</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={44} y={160} />
    <Fig ox={110} by={825} u={86} />
    <ChoiceRow x={480} y={640} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Arms: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const c = ease(f, L(0, 0.15), 14);
  const k = Math.max(bump(f, L(0, 0.55), 70), 0);
  const kk = Math.min(1, k * 6) * (k > 0 ? 1 : 0);
  const base = { ox: 240, by: 800, u: 130 };
  return (
    <>
      <Fig {...base} opacity={1 - c} />
      <Fig {...base} opacity={c * (1 - kk)} fx={arms} />
      <Fig {...base} cells={COL} opacity={c * kk} fx={() => ({ ...PURP, dx: -70 * k })} />
      <Fig {...base} cells={ROW} opacity={c * kk} fx={() => ({ ...TEAL, dx: 70 * k })} />
      <Label x={750} y={250} center={false} size={50} color={VIO} start={L(0, 0.3)}>the column</Label>
      <Label x={750} y={330} center={false} size={50} color={GRN} start={L(0, 0.5)}>the row</Label>
      <Box ox={240} by={800} u={130} x0={1} x1={2} y0={1} y1={2} color={RED} dash start={L(1, 0.25)} />
      <Fig {...base} cells={[[2, 2]]} opacity={ease(f, L(1, 0.25), 8)} fx={() => ({ bg: 'transparent', stroke: RED, dash: true })} />
      <Label x={540} y={570} center={false} size={46} color={RED} start={L(1, 0.5)}>missing</Label>
      <Chip x={750} y={440} start={L(2, 0.3)} color={AMB} size={56}>column OR row</Chip>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const col = { ox: 200, by: 840, u: 110 };
  const row = { ox: 760, by: 840, u: 110 };
  return (
    <>
      <Fig {...col} cells={COL} fx={() => ({ ...PURP, bg: 'rgba(123,97,255,0.10)' })} />
      <Slide h={1} N={4} s={L(0, 0.05)} e={L(0, 0.4)} end={L(0, 0.5)} {...col} color={VIO} lx={360} ly={420} />
      <Slide h={2} N={4} s={L(0, 0.5)} e={L(0, 0.9)} end={L(1, 0)} {...col} color={VIO} lx={360} ly={420} />
      <Slide h={3} N={4} s={L(1, 0.05)} e={L(1, 0.4)} end={L(1, 0.5)} {...col} color={VIO} lx={360} ly={420} />
      <Slide h={4} N={4} s={L(1, 0.5)} e={L(1, 0.7)} {...col} color={VIO} lx={360} ly={420} />
      <EqSplit x={360} y={300} size={64} parts={[[T`4`, L(2, 0.15)], [T`+\,3`, L(2, 0.3)], [T`+\,2`, L(2, 0.45)], [T`+\,1`, L(2, 0.6)], [T`=\,10`, L(2, 0.8)]]} />
      <Fig {...row} cells={ROW} fx={() => ({ ...TEAL, bg: 'rgba(12,194,129,0.10)' })} />
      <Slide h={1} N={3} s={L(3, 0.05)} e={L(3, 0.3)} end={L(3, 0.4)} {...row} color={GRN} horiz lx={760} ly={650} />
      <Slide h={2} N={3} s={L(3, 0.4)} e={L(3, 0.6)} end={L(3, 0.7)} {...row} color={GRN} horiz lx={760} ly={650} />
      <Slide h={3} N={3} s={L(3, 0.7)} e={L(3, 0.8)} {...row} color={GRN} horiz lx={760} ly={650} />
      <EqSplit x={760} y={520} size={64} parts={[[T`3`, L(3, 0.4)], [T`+\,2`, L(3, 0.6)], [T`+\,1`, L(3, 0.75)], [T`=\,6`, L(3, 0.88)]]} />
    </>
  );
};

const Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const b = { ox: 300, by: 840, u: 130 };
  return (
    <>
      <Fig {...b} fx={(c) => ({ ...arms(c), glow: same(c, [1, 1]) ? bump(f, L(0, 0.55), 40) * 0.9 : 0 })} />
      <Chip x={90} y={740} start={L(1, 0.15)} color={AMB} size={56}>×2</Chip>
      <Box ox={300} by={840} u={130} x0={1} x1={1} y0={1} y1={1} color={C.ink} start={L(2, 0.3)} w={10} />
      <Eq x={800} y={210} start={L(0, 0.3)} tex={T`10 + 6 = 16`} size={84} />
      <EqSplit x={800} y={400} size={84} parts={[[T`10 + 6 - 1`, L(3, 0.2)], [T`=\,15`, L(4, 0.1)]]} lastColor={OK} />
      <ChoiceRow x={800} y={720} size={52} greenAt={end} />
      {f >= end && <Confetti x={1620} y={250} start={end} seed={4} />}
      <Badge x={1620} y={250} value="15" start={end} />
      <Chime start={end} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const b = { ox: 120, by: 800, u: 100 };
  const fade = ease(f, L(3, 0.1), 16);
  const apart = ease(f, L(3, 0.35), 20);
  return (
    <>
      <Fig {...b} fx={(c) => {
        const corner = same(c, [1, 1]);
        const base = f < L(1, 0) ? PLAIN : inCol(c) ? PURP : TEAL;
        return { ...base, opacity: corner ? 1 - 0.85 * fade : 1, dx: apart * (inRow(c) && !corner ? 50 : 0) + 0, dy: apart * (inCol(c) && !corner ? -30 : 0), dash: corner && fade > 0.5 };
      }} />
      {/* up from the corner, then right */}
      {[1, 2, 3, 4].map((h) => <Box key={h} ox={120} by={800} u={100} x0={1} x1={1} y0={1} y1={h} color={VIO} start={L(1, 0.1 + 0.18 * (h - 1))} end={h === 4 ? L(2, 0) : L(1, 0.1 + 0.18 * h)} w={7} />)}
      {[2, 3].map((w) => <Box key={w} ox={120} by={800} u={100} x0={1} x1={w} y0={1} y1={1} color={GRN} start={L(2, 0.2 + 0.1 * (w - 2))} end={w === 3 ? L(3, 0) : L(2, 0.2 + 0.1 * (w - 1))} w={7} />)}
      <Card x={560} y={180} w={610} h={380} start={L(0, 0.3)} color={VIO} />
      <Card x={1220} y={180} w={640} h={380} start={L(0, 0.5)} color={AMB} />
      <Label x={865} y={200} size={50} color={VIO} start={L(0, 0.3)}>uses the corner</Label>
      <Label x={1540} y={200} size={50} color={AMB} start={L(0, 0.5)}>doesn't</Label>
      <EqSplit x={620} y={330} size={84} parts={[[T`4`, L(1, 0.95)], [T`+\,2`, L(2, 0.53)], [T`=\,6`, L(2, 0.7)]]} />
      <Label x={1360} y={300} size={50} color={VIO} start={L(3, 0.5)}>strip of 3</Label>
      <Label x={1690} y={300} size={50} color={GRN} start={L(3, 0.7)}>strip of 2</Label>
      <Eq x={1360} y={400} center start={L(4, 0.3)} tex={T`6`} size={84} />
      <Eq x={1690} y={410} center start={L(4, 0.65)} tex={T`2 + 1 = 3`} size={52} />
      <EqSplit x={560} y={610} size={84} parts={[[T`6`, L(5, 0.1)], [T`+\,6`, L(5, 0.3)], [T`+\,3`, L(5, 0.5)], [T`=\,15`, L(5, 0.8)]]} lastColor={OK} />
      <Chip x={560} y={750} start={L(6, 0.3)} color={VIO} soft size={50}>sort into piles: nothing to subtract</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  // L layout (u = 90) and a straight strip of 6 that the same cells morph into
  const U = 90, OX = 170, BY = 760, SX = 170, SY = 470;
  const slot = (c: Cell): [number, number] => { const i = LCELLS.findIndex((d) => same(d, c)); return [SX + i * U, SY]; };
  const bend = f < L(4, 0) ? ease(f, L(3, 0.12), 24) : 1 - ease(f, L(4, 0.1), 24);
  const morph = (c: Cell): Fx => {
    const [tx, ty] = slot(c);
    const lx = OX + (c[0] - 1) * U, ly = BY - c[1] * U;
    return { dx: lerp(0, tx - lx, bend), dy: lerp(0, ty - ly, bend) };
  };
  const dim = (on: (c: Cell) => boolean, color: Fx) => (c: Cell): Fx => (on(c) ? color : { ...PLAIN, bg: 'rgba(141,154,179,0.10)', stroke: '#c5ccdc' });
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('6', L(0, 0.1), L(1))}
      {hdr('10', L(1, 0.05), L(2))}
      {hdr('16', L(2, 0.05), L(3))}
      {hdr('21', L(3, 0.05), INF)}
      {/* 6: row only */}
      <Win from={L(0, 0.2)} to={L(1)}>
        <Fig ox={OX} by={BY} u={U} fx={dim(inRow, TEAL)} />
        <Eq x={720} y={420} start={L(0, 0.5)} tex={T`3 + 2 + 1 = 6`} size={84} />
        <Label x={720} y={560} center={false} size={46} color={C.muted} start={L(0, 0.6)}>only the row</Label>
      </Win>
      {/* 10: column only */}
      <Win from={L(1, 0.2)} to={L(2)}>
        <Fig ox={OX} by={BY} u={U} fx={dim(inCol, PURP)} />
        <Eq x={720} y={420} start={L(1, 0.5)} tex={T`4 + 3 + 2 + 1 = 10`} size={84} />
        <Label x={720} y={560} center={false} size={46} color={C.muted} start={L(1, 0.6)}>only the column</Label>
      </Win>
      {/* 16: corner twice */}
      <Win from={L(2, 0.2)} to={L(3)}>
        <Fig ox={OX} by={BY} u={U} fx={arms} />
        <Eq x={720} y={420} start={L(2, 0.4)} tex={T`10 + 6 = 16`} size={84} />
        <Chip x={470} y={680} start={L(2, 0.6)} color={RED} size={46}>corner ×2</Chip>
      </Win>
      {/* 21: straighten the L into a strip of 6, then bend it back */}
      {f >= L(3, 0.1) && (
        <>
          <Fig ox={OX} by={BY} u={U} fx={(c) => ({ ...PLAIN, ...morph(c) })} opacity={ease(f, L(3, 0.1), 6)} />
          <Eq x={1000} y={430} start={L(3, 0.75)} end={L(4, 0.05)} tex={T`21`} size={110} />
          <Fig ox={OX} by={BY} u={U} cells={[[1, 2], [1, 1], [2, 1]]} opacity={ease(f, L(4, 0.55), 8)} fx={() => ({ bg: 'rgba(239,67,67,0.15)', stroke: RED, dash: true })} />
          <XMark x={OX + U / 2} y={BY - U / 2} start={L(4, 0.7)} size={60} />
          <Chip x={620} y={400} start={L(4, 0.55)} color={RED} size={56}>6 have to bend</Chip>
        </>
      )}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Fig cells={TCELLS} ox={180} by={800} u={110} fx={(c) => ({ ...PLAIN, glow: same(c, [3, 4]) ? bump(f, L(1, 0.6), 30) * 0.9 : 0 })} />
      <Chip x={940} y={540} center start={L(2, 0.1)} color={GRN} size={64}>How many rectangles?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Fig cells={TCELLS} ox={180} by={800} u={100} />
    <Chip x={1000} y={620} center start={0} color={GRN} size={56}>How many rectangles?</Chip>
    <Label x={1000} y={710} size={46} color={GRN} start={0}>any size, squares count too</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const b = { ox: 130, by: 820, u: 100, cells: TCELLS };
  const c = ease(f, L(0, 0.3), 14);
  return (
    <>
      <Fig {...b} opacity={1 - c} />
      <Fig {...b} opacity={c} fx={(cell) => ({ ...tArms(cell), glow: same(cell, [3, 4]) ? bump(f, L(3, 0.35), 40) * 0.9 : 0 })} />
      <Label x={130} y={355} center={false} size={46} color={GRN} start={L(1, 0.05)}>bar</Label>
      <Label x={560} y={600} center={false} size={46} color={VIO} start={L(2, 0.05)}>column</Label>
      <EqSplit x={760} y={200} size={72} parts={[[T`5`, L(1, 0.12)], [T`+\,4`, L(1, 0.24)], [T`+\,3`, L(1, 0.4)], [T`+\,2`, L(1, 0.55)], [T`+\,1`, L(1, 0.7)], [T`=\,15`, L(1, 0.87)]]} />
      <Eq x={760} y={340} start={L(2, 0.2)} tex={T`4 + 3 + 2 + 1 = 10`} size={72} />
      <Chip x={380} y={325} start={L(3, 0.25)} color={AMB} size={50} center>shared ×2</Chip>
      <EqSplit x={760} y={500} size={76} parts={[[T`15 + 10 - 1`, L(3, 0.55)], [T`=\,24`, L(4, 0.15)]]} lastColor={OK} />
      {f >= end && <Confetti x={1640} y={560} start={end} seed={9} />}
      <Badge x={1640} y={720} value="24" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig ox={240} by={800} u={130} fx={arms} />
      <Label x={1300} y={300} start={L(0, 0.3)} end={L(1)} size={64} weight={900}>count each part</Label>
      <Label x={1300} y={420} start={L(0, 0.65)} end={L(1)} size={56} color={C.muted}>take away what got counted twice</Label>
      <Label x={1300} y={340} start={L(1, 0.05)} end={L(1, 0.3) + 1000} size={64} weight={900} color={GRN}>your first initial</Label>
      <SignOff start={L(1, 0.55)} text="Have fun with it!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-arms': Arms,
  'sol1-count': Count,
  'sol1-overlap': Overlap,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the plain L, one colour, no split corner, no number.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Got All', <span key="u" style={{ color: RED }}>of Them?</span>]}>
    <div style={{ position: 'relative', width: 480, height: 540 }}>
      <Fig ox={40} by={520} u={120} />
    </div>
  </ThumbFrame>
);

export type { Scene };
