import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-counting-list-restarts';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';

/** Frame near the end of line i (answer chimes go here, after the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;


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


const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};


const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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


const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);



type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string }> = ({ x, y, parts, size = 60, color = C.ink, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

// ---------- number tiles ----------
const P = 50, S = 46, X0 = 70, Y0 = 150; // staircase: row k at y = Y0 + (k-1)P, tile v at x = X0 + (v-1)P
const tileBox = (s: number, color: string, ghost: boolean): React.CSSProperties => ({
  width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: s * 0.62,
  background: ghost ? 'transparent' : color, color: '#fff', border: ghost ? `3px dashed ${color}` : 'none',
});
/** One row of the staircase: tiles 1..n of run k. `red` = tile values drawn red, `ghost` = dashed outline only. */
const Run: React.FC<{ k: number; n?: number; start: number; step?: number; color?: string; end?: number; ghost?: boolean; red?: number[]; from?: number }> = ({
  k, n = k, start, step = 1, color = GRN, end = INF, ghost = false, red = [], from = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {Array.from({ length: n - from + 1 }, (_, i) => {
        const v = from + i, s0 = start + i * step;
        return (
          <div key={v} style={{ position: 'absolute', left: X0 + (v - 1) * P, top: Y0 + (k - 1) * P, opacity: ease(f, s0, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.7 + 0.3 * ease(f, s0, 8)})`, ...tileBox(S, red.includes(v) ? RED : color, ghost) }}>
            {ghost ? '' : v}
          </div>
        );
      })}
    </>
  );
};
/** Rows 1..13 of the staircase (row k starts at rowStart(k)). */
const Stair: React.FC<{ rowStart: (k: number) => number; upTo?: number; end?: number }> = ({ rowStart, upTo = 13, end = INF }) => (
  <>{Array.from({ length: upTo }, (_, i) => <Run key={i} k={i + 1} start={rowStart(i + 1)} end={end} />)}</>
);
const Tag: React.FC<{ k: number; text: string; start: number; color: string }> = ({ k, text, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: X0 + k * P + 14, top: Y0 + (k - 1) * P - 1, height: S + 2, boxSizing: 'border-box', padding: '0 14px', borderRadius: 999, background: '#fff', border: `4px solid ${color}`, color, fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%' }}>
      {text}
    </div>
  );
};

/** Big tiles in groups (runs) on one line, a bar between groups. */
const Tape: React.FC<{ groups: number[][]; x: number; y: number; s?: number; starts: number[]; end?: number; dots?: boolean; labels?: string[] }> = ({ groups, x, y, s = 90, starts, end = INF, dots = true, labels }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const pitch = s + 10, gg = 50;
  let cx = x;
  const out: React.ReactNode[] = [];
  groups.forEach((g, gi) => {
    const gx = cx, gw = g.length * pitch - 10;
    out.push(
      <div key={gi} style={{ position: 'absolute', left: gx, top: y, display: 'flex', gap: 10, opacity: ease(f, starts[gi], 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, starts[gi], 10)) * 14}px)` }}>
        {g.map((v, i) => <div key={i} style={tileBox(s, v === 1 ? VIO : GRN, false)}>{v}</div>)}
      </div>,
    );
    if (labels) out.push(<div key={'l' + gi} style={{ position: 'absolute', left: gx + gw / 2, transform: 'translateX(-50%)', whiteSpace: 'nowrap', top: y + s + 14, fontSize: 48, fontWeight: 900, color: C.ink, opacity: ease(f, starts[gi] + 6, 8) }}>{labels[gi]}</div>);
    if (gi < groups.length - 1) out.push(<div key={'b' + gi} style={{ position: 'absolute', left: gx + gw + (gg - 10) / 2 + 3, top: y - 8, width: 5, height: s + 16, borderRadius: 3, background: '#b9bfd0', opacity: ease(f, starts[gi + 1], 8) }} />);
    cx += g.length * pitch - 10 + gg;
  });
  if (dots) out.push(<div key="d" style={{ position: 'absolute', left: cx - 20, top: y, height: s, display: 'flex', alignItems: 'center', fontSize: 70, fontWeight: 900, color: C.muted, opacity: ease(f, starts[starts.length - 1] + 12, 8) }}>…</div>);
  return <>{out}</>;
};
const G4 = [[1], [1, 2], [1, 2, 3], [1, 2, 3, 4]];

// ---------- question card and choices ----------
const CHOICES = ['455', '495', '500', '510', '560'];
const QCard: React.FC<{ y?: number; w: number; sz: number; start?: number }> = ({ y = 150, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Noah writes 1, then 1, 2, then 1, 2, 3, then 1, 2, 3, 4, and so on, all in one list: 1, 1, 2, 1, 2, 3, 1, 2, 3, 4, … What is the sum of the first 100 numbers in his list?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; tight?: boolean }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, tight = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: tight ? 12 : 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: tight ? '8px 14px' : '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ opacity: 0.55, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const LIST = [1, 1, 2, 1, 2, 3, 1, 2, 3, 4, 1, 2, 3, 4, 5];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 110, pitch = 124, x0 = 37;
  return (
    <>
      {LIST.map((v, i) => {
        const blink = v === 1 && i > 0 ? 0.5 + 0.5 * Math.sin(f / 5 + i) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * pitch, top: 330, opacity: ease(f, i * 2, 8), ...tileBox(s, v === 1 ? VIO : GRN, false), boxShadow: v === 1 ? `0 0 ${6 + 18 * blink}px ${VIO}` : 'none' }}>{v}</div>
        );
      })}
      <Chip x={960} y={560} center start={at(scene, 0, 0.35)} color={VIO} size={56}>the 1s start over</Chip>
      <Chip x={960} y={700} center start={at(scene, 0, 0.6)} color={GRN} soft size={54}>first 100 numbers</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.1, 0.3, 0.5, 0.7, 0.95].map((t) => at(scene, 4, t));
  return (
    <>
      <QCard w={1800} sz={46} start={at(scene, 0, 0.5)} />
      <Tape groups={G4} x={180} y={440} starts={[0.28, 0.45, 0.62, 0.8].map((t) => at(scene, 1, t))} />
      <ChoiceRow x={120} y={680} size={60} start={at(scene, 4, 0)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s1 = at(scene, 1, 0.05), bar = ease(f, s1, 40);
  return (
    <>
      <QCard w={1800} sz={40} y={140} />
      <Tape groups={G4.slice(0, 3)} x={180} y={400} s={100} starts={[0.4, 0.62, 0.84].map((t) => at(scene, 0, t))} labels={['run 1', 'run 2', 'run 3']} />
      {f >= s1 && (
        <>
          <div style={{ position: 'absolute', left: 180, top: 690, width: 1450 * bar, height: 36, borderRadius: 18, background: `linear-gradient(90deg, ${GRN}, ${VIO})`, opacity: ease(f, s1, 8) }} />
          <Label x={905} y={620} size={52} weight={900} start={s1 + 4}>100 numbers</Label>
          <Chip x={1660} y={668} start={at(scene, 1, 0.7)} color={RED} size={50}>stop</Chip>
        </>
      )}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={170} />
    <ChoiceRow x={60} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: where do we stop ----------
const Where: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowStart = (k: number) => (k <= 3 ? L(0, 0.45 + 0.17 * (k - 1)) : L(1, 0.1 + 0.085 * (k - 4)));
  return (
    <>
      <Stair rowStart={rowStart} />
      <Eq x={980} y={170} start={L(1, 0.25)} end={L(2, 0.3)} tex={T`1 + 2 + 3 + \cdots`} size={64} />
      <Eq x={980} y={170} start={L(2, 0.3)} tex={T`1 + 2 + \cdots + 13`} size={64} />
      <Win from={0} to={L(3, 0.1)}><Label x={980} y={475} center={false} size={48} color={VIO} start={L(2, 0.5)}>1 + 13 = 14, 2 + 12 = 14, …</Label></Win>
      <EqSplit x={980} y={295} size={64} lastColor={OK} parts={[[T`= \dfrac{13 \times 14}{2} =`, L(2, 0.3)], [T`91`, L(2, 0.75)]]} />
      <Eq x={980} y={500} start={L(3, 0.15)} tex={T`91 + 14 = 105`} size={64} color={RED} />
      <Label x={1470} y={490} center={false} size={80} color={RED} start={L(3, 0.35)}>✗</Label>
      <Run k={14} n={14} start={L(3, 0.15)} step={0} ghost color={RED} end={L(3, 0.55)} />
      <Run k={14} n={9} start={L(3, 0.55)} step={2} color={VIO} />
      <Chip x={980} y={620} start={L(3, 0.7)} color={GRN} size={52}>13 full runs</Chip>
      <Chip x={980} y={720} start={L(3, 0.85)} color={VIO} size={52}>+ 9 more</Chip>
    </>
  );
};

// ---------- solution 1: run sums ----------
const SUMS = [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66, 78, 91];
const Sums: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const tagAt = (k: number) => (k <= 7 ? L(0, 0.25 + 0.1 * (k - 1)) : L(1, 0.12 + 0.13 * (k - 8)));
  const col = (k: number) => (k === 13 ? AMB : Math.floor((k - 1) / 2) % 2 ? VIO : GRN);
  const EQ = [T`1 + 3 = 4`, T`6 + 10 = 16`, T`15 + 21 = 36`, T`28 + 36 = 64`, T`45 + 55 = 100`, T`66 + 78 = 144`];
  const SQ = [T`= 2^2`, T`= 4^2`, T`= 6^2`, T`= 8^2`, T`= 10^2`, T`= 12^2`];
  const eqAt = [L(2, 0.4), L(2, 0.62), L(2, 0.85), L(3, 0.45), L(3, 0.65), L(3, 0.85)];
  const sqAt = [L(3, 0.1), L(3, 0.18), L(3, 0.26), L(3, 0.5), L(3, 0.7), L(3, 0.9)];
  return (
    <>
      <Stair rowStart={() => 0} />
      <Run k={14} n={9} start={0} color={VIO} />
      {SUMS.map((s, i) => <Tag key={i} k={i + 1} text={String(s)} start={tagAt(i + 1)} color={col(i + 1)} />)}
      <Win from={0} to={L(4)}>
        {EQ.map((e, i) => (
          <div key={i}>
            <Eq x={1000} y={170 + i * 105} start={eqAt[i]} tex={e} size={58} />
            <Eq x={1500} y={170 + i * 105} start={sqAt[i]} tex={SQ[i]} size={58} color={VIO} />
          </div>
        ))}
      </Win>
      <Eq x={1000} y={240} start={L(4, 0.15)} tex={T`4 + 16 + 36 + 64 + 100 + 144`} size={50} />
      <Eq x={1000} y={340} start={L(4, 0.4)} tex={T`= 364`} size={64} />
      <Eq x={1000} y={490} start={L(4, 0.72)} tex={T`364 + 91 = 455`} size={64} />
    </>
  );
};

// ---------- solution 1: the answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 2), green = L(3, 0.25);
  return (
    <>
      <Stair rowStart={() => 0} />
      <Run k={14} n={9} start={0} color={VIO} />
      <Eq x={980} y={190} start={L(0, 0.4)} tex={T`1 + 2 + \cdots + 9 = 45`} size={64} />
      <Eq x={980} y={340} start={L(1, 0.4)} end={L(2, 0.45)} tex={T`455 + 45 = ?`} size={76} />
      <Eq x={980} y={340} start={L(2, 0.45)} tex={T`455 + 45 = 500`} size={76} color={OK} />
      <ChoiceRow x={740} y={620} size={48} tight start={L(1, 0.1)} greenAt={green} />
      {f >= green && <Confetti x={1400} y={520} start={green} seed={5} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count each number (read the staircase by columns) ----------
const COUNT = [14, 13, 12, 11, 10, 9, 8, 7, 6, 4, 3, 2, 1];
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const rowAt = (j: number) => (j === 1 ? L(1, 0.6) : j <= 9 ? L(2, 0.1 + 0.1 * (j - 2)) : j === 10 ? L(4, 0.7) : L(5, 0.15 + 0.15 * (j - 11)));
  const totAt = (j: number) => (j === 1 ? L(3, 0.2) : j === 2 ? L(3, 0.38) : j <= 9 ? L(3, 0.5 + 0.035 * (j - 3)) : j === 10 ? L(4, 0.88) : L(5, 0.4 + 0.12 * (j - 11)));
  // the highlighted column: strip of the tiles equal to j (rows j..14, row 14 only up to 9)
  const colAt = (j: number) => (j === 1 ? L(1, 0.4) : j <= 9 ? L(2, 0.08 + 0.1 * (j - 2)) : j === 10 ? L(4, 0.55) : L(5, 0.1 + 0.15 * (j - 11)));
  const colEnd = (j: number) => (j === 13 ? L(6) : colAt(j + 1));
  const cur = Array.from({ length: 13 }, (_, i) => i + 1).find((j) => f >= colAt(j) && f < colEnd(j));
  const rows = Array.from({ length: 13 }, (_, i) => i + 1);
  return (
    <>
      <Win from={0} to={L(6)}>
        <Stair rowStart={() => 0} />
        <Run k={14} n={9} start={0} color={VIO} />
        {cur !== undefined && (
          <div style={{ position: 'absolute', left: X0 + (cur - 1) * P - 5, top: Y0 + (cur - 1) * P - 5, width: S + 10, height: (cur <= 9 ? 15 - cur : 14 - cur) * P + 5, boxSizing: 'border-box', border: `5px solid ${AMB}`, borderRadius: 14, boxShadow: '0 0 18px rgba(245,158,11,0.5)' }} />
        )}
        <Label x={560} y={795} center={false} size={40} color={VIO} start={L(4, 0.2)}>stops at 9</Label>
        {rows.map((j) => (
          <div key={j}>
            <Eq x={920} y={Y0 + (j - 1) * P - 2} start={rowAt(j)} tex={T`${COUNT[j - 1]} \times ${j}`} size={48} />
            <Eq x={1170} y={Y0 + (j - 1) * P - 2} start={totAt(j)} tex={T`= ${COUNT[j - 1] * j}`} size={48} color={j <= 9 ? GRN : VIO} />
          </div>
        ))}
        <Label x={1400} y={330} center={false} size={80} weight={900} color={GRN} start={L(3, 0.85)}>390</Label>
        <Label x={1400} y={650} center={false} size={80} weight={900} color={VIO} start={L(5, 0.85)}>110</Label>
        <Bar x={1370} y1={Y0} y2={Y0 + 9 * P - 8} color={GRN} start={L(3, 0.85)} />
        <Bar x={1370} y1={Y0 + 9 * P} y2={Y0 + 13 * P - 8} color={VIO} start={L(5, 0.85)} />
      </Win>
      <Win from={L(6)} to={INF}>
        <Eq x={1240} y={330} center start={L(6, 0.2)} tex={T`390 + 110 = 500`} size={88} color={OK} />
        <Chip x={1240} y={560} center start={L(7, 0.3)} color={GRN} soft size={52}>count each number</Chip>
      </Win>
    </>
  );
};
const Bar: React.FC<{ x: number; y1: number; y2: number; color: string; start: number }> = ({ x, y1, y2, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y1, width: 8, height: (y2 - y1) * ease(f, start, 14), borderRadius: 4, background: color }} />;
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hdr = (val: string, i: number) => <Chip x={920} y={185} start={L(i, 0.05)} end={i < 3 ? L(i + 1) : INF} color={RED} size={60}>{'ABDE'[i]}  {val}</Chip>;
  const win = (i: number, children: React.ReactNode) => <Win from={L(i)} to={i < 3 ? L(i + 1) : INF}>{children}</Win>;
  return (
    <>
      <Stair rowStart={() => 0} />
      <Card x={880} y={160} w={960} h={640} start={0} />
      {[0, 1, 2, 3].map((i) => <div key={i}>{hdr(['455', '495', '510', '560'][i], i)}</div>)}
      {win(0, <>
        <Run k={14} n={9} start={L(0, 0.35)} step={0} ghost color={RED} />
        <Label x={920} y={330} center={false} size={56} start={L(0, 0.3)}>13 full runs</Label>
        <Label x={920} y={440} center={false} size={56} color={RED} start={L(0, 0.55)}>last 9 forgotten</Label>
      </>)}
      {win(1, <>
        <Run k={14} n={9} start={L(1, 0.35)} step={0} color={VIO} red={[5]} />
        <Eq x={920} y={330} start={L(1, 0.3)} tex={T`455 + 40 = 495`} size={68} />
        <Label x={920} y={460} center={false} size={56} color={RED} start={L(1, 0.5)}>the 5 skipped</Label>
      </>)}
      {win(2, <>
        <Run k={14} n={10} start={L(2, 0.3)} step={0} color={VIO} red={[10]} />
        <Eq x={920} y={330} start={L(2, 0.3)} tex={T`455 + 55 = 510`} size={68} />
        <Label x={920} y={460} center={false} size={56} color={RED} start={L(2, 0.5)}>101 numbers</Label>
      </>)}
      {win(3, <>
        <Run k={14} n={14} start={L(3, 0.3)} step={0} color={VIO} red={[10, 11, 12, 13, 14]} />
        <Eq x={920} y={330} start={L(3, 0.3)} tex={T`455 + 105 = 560`} size={68} />
        <Label x={920} y={460} center={false} size={56} color={RED} start={L(3, 0.5)}>105 numbers</Label>
      </>)}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Tape groups={G4} x={180} y={330} starts={[0.1, 0.25, 0.4, 0.55].map((t) => at(scene, 0, t))} />
    <Chip x={960} y={560} center start={at(scene, 0, 0.7)} color={VIO} size={64}>first 40 numbers</Chip>
    <Chip x={960} y={700} center start={at(scene, 1, 0.3)} color={GRN} soft size={60}>sum = ?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Tape groups={G4} x={120} y={340} s={80} starts={[0, 4, 8, 12]} />
    <Chip x={640} y={560} center start={0} color={VIO} size={56}>first 40 numbers</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3);
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => <Run key={i} k={i + 1} start={L(0, 0.1 + 0.05 * i)} />)}
      <Run k={9} n={4} start={L(0, 0.6)} step={3} color={VIO} />
      <Eq x={1000} y={180} start={L(0, 0.3)} tex={T`1 + 2 + \cdots + 8 = 36`} size={58} />
      <Eq x={1000} y={290} start={L(0, 0.75)} tex={T`36 + 4 = 40`} size={58} />
      <Eq x={1000} y={430} start={L(1, 0.3)} tex={T`4 + 16 + 36 + 64 = 120`} size={58} />
      <Eq x={1000} y={540} start={L(2, 0.2)} tex={T`1 + 2 + 3 + 4 = 10`} size={58} />
      <Eq x={1000} y={660} start={L(2, 0.75)} end={L(3, 0.2)} tex={T`120 + 10 = ?`} size={70} />
      <Eq x={1000} y={660} start={L(3, 0.2)} tex={T`120 + 10 = 130`} size={70} color={OK} />
      {f >= end && <Confetti x={1710} y={700} start={end} seed={9} />}
      <Badge x={1710} y={700} value="130" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2 + 5}>
        <Stair rowStart={(k) => at(scene, 0, 0.05 + 0.03 * k)} />
        <Run k={14} n={9} start={at(scene, 0, 0.5)} color={VIO} />
        <Label x={980} y={230} center={false} size={68} weight={900} color={GRN} start={at(scene, 0, 0.3)}>full runs</Label>
        <Label x={980} y={340} center={false} size={68} weight={900} color={VIO} start={at(scene, 0, 0.6)}>+ the rest</Label>
        <Label x={980} y={500} center={false} size={60} weight={800} start={at(scene, 1, 0.1)}>count the numbers</Label>
        <Label x={980} y={600} center={false} size={60} weight={800} color={C.muted} start={at(scene, 1, 0.55)}>stop in the right place</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.6)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-where': Where,
  'sol1-sums': Sums,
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

// YouTube thumbnail (`<slug>-thumb`): the first four runs as a staircase. No counts, no totals.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['It keeps', <span key="u" style={{ color: RED }}>restarting!</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
      {G4.map((g, r) => (
        <div key={r} style={{ display: 'flex', gap: 12 }}>
          {g.map((v, i) => <div key={i} style={tileBox(112, v === 1 ? VIO : GRN, false)}>{v}</div>)}
        </div>
      ))}
      <div style={{ fontSize: 90, fontWeight: 900, color: C.muted, lineHeight: 0.8, paddingLeft: 30 }}>⋮</div>
    </div>
  </ThumbFrame>
);
export type { Scene };
