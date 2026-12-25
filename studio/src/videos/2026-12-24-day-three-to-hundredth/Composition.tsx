import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-day-three-to-hundredth';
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

// ---------- shared pieces ----------
const NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL = ['Sunday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday'];
const REM = [3, 2, 6, 4, 5, 1];

const tile = (w: number, h: number, bg: string, extra: React.CSSProperties = {}): React.CSSProperties => ({
  width: w, height: h, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, color: '#fff', fontWeight: 900, whiteSpace: 'nowrap', ...extra,
});

/** Day columns Sun..Sat; day d sits in column (d-1)%7 of row floor((d-1)/7). */
const Cols: React.FC<{ x: number; y: number; p?: number; tw?: number; days: number[]; starts: (d: number) => number; foot?: number; col?: Record<number, [string, number]>; head?: number }> = ({
  x, y, p = 125, tw = 112, days, starts, foot, col = {}, head = 0,
}) => {
  const f = useCurrentFrame();
  const rows = Math.ceil(Math.max(...days) / 7);
  return (
    <>
      {NAMES.map((n, c) => (
        <div key={n} style={{ position: 'absolute', left: x + c * p, top: y, width: tw, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.ink, opacity: ease(f, head, 8) }}>{n}</div>
      ))}
      {days.map((d) => {
        const c = (d - 1) % 7, r = Math.floor((d - 1) / 7), s = starts(d);
        const [bg, cs] = col[d] && f >= col[d][1] ? col[d] : [GRN, 0];
        return (
          <div key={d} style={{ position: 'absolute', left: x + c * p, top: y + 60 + r * (tw + 14), opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * ease(f, s, 8)})`, ...tile(tw, tw, bg, { fontSize: 54 }) }}>{d}</div>
        );
      })}
      {foot !== undefined && NAMES.map((n, c) => (
        <div key={'f' + c} style={{ position: 'absolute', left: x + c * p, top: y + 60 + rows * (tw + 14) + 6, width: tw, textAlign: 'center', fontSize: 58, fontWeight: 900, color: VIO, opacity: ease(f, foot + c * 3, 8), transform: `translateY(${(1 - ease(f, foot + c * 3, 10)) * 12}px)` }}>{(c + 1) % 7}</div>
      ))}
      {foot !== undefined && (
        <div style={{ position: 'absolute', left: x, top: y + 60 + rows * (tw + 14) + 76, width: 6 * p + tw, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, foot + 20, 8) }}>remainder</div>
      )}
    </>
  );
};

/** Power table: 3^k -> remainder. */
const PTable: React.FC<{ x: number; y: number; p?: number; starts: number[]; glow?: number; glowStart?: number; ghost?: number; bracket?: number; head?: number }> = ({
  x, y, p = 84, starts, glow, glowStart = INF, ghost, bracket, head = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      <Label x={x} y={y - 62} center={false} size={40} color={C.muted} start={head}>power → remainder</Label>
      {REM.map((r, i) => {
        const on = f >= glowStart && glow === i;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * p, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, starts[i], 8), transform: `translateX(${(1 - ease(f, starts[i], 10)) * -18}px)` }}>
            <div style={{ width: 150 }}><Tex tex={T`3^{${i + 1}}`} size={54} /></div>
            <div style={{ fontSize: 50, fontWeight: 900, color: C.muted }}>→</div>
            <div style={tile(68, 68, on ? VIO : GRN, { borderRadius: 34, fontSize: 48, boxShadow: on ? `0 0 22px ${VIO}` : 'none' })}>{r}</div>
          </div>
        );
      })}
      {ghost !== undefined && (
        <div style={{ position: 'absolute', left: x, top: y + 6 * p, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, ghost, 8) }}>
          <div style={{ width: 150 }}><Tex tex={T`3^{7}`} size={54} /></div>
          <div style={{ fontSize: 50, fontWeight: 900, color: C.muted }}>→</div>
          <div style={tile(68, 68, 'transparent', { borderRadius: 34, fontSize: 48, color: VIO, border: `4px dashed ${VIO}` })}>3</div>
        </div>
      )}
      {bracket !== undefined && f >= bracket && (
        <div style={{ position: 'absolute', left: x + 330, top: y, width: 14, height: 6 * p - 16, borderRadius: 7, background: VIO, transformOrigin: '0 0', transform: `scaleY(${ease(f, bracket, 16)})` }} />
      )}
    </>
  );
};

// ---------- question card and choices ----------
const CH = ['A Sunday', 'B Tuesday', 'C Wednesday', 'D Thursday', 'E Saturday'];
const QCard: React.FC<{ y?: number; w: number; sz: number; start?: number; day?: string; pow?: React.ReactNode; tail?: string }> = ({ y = 150, w, sz, start = 0, day = 'Sunday', pow = <>3<sup style={{ fontSize: '0.6em' }}>100</sup></>, tail = '?' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Day 1 is a {day}. What day of the week is day {pow}{tail}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const DIGITS = ['5153775207320113', '3103646112976562', '1272702107522001'];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {DIGITS.map((row, r) => (
        <div key={r} style={{ position: 'absolute', left: 960, top: 170 + r * 120, transform: 'translateX(-50%)', fontSize: 100, fontWeight: 900, color: r % 2 ? VIO : GRN, letterSpacing: 6, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
          {row.split('').map((d, i) => <span key={i} style={{ opacity: ease(f, r * 16 + i * 2, 5) }}>{d}</span>)}
        </div>
      ))}
      <Chip x={960} y={560} center start={at(scene, 0, 0.45)} color={VIO} size={60}>48 digits</Chip>
      <Chip x={960} y={700} center start={at(scene, 0, 0.7)} color={GRN} soft size={56}>this day is a ______day</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulses = [0.1, 0.3, 0.5, 0.7, 0.95].map((t) => L(3, t));
  return (
    <>
      <QCard w={1800} sz={52} start={0} />
      <Chip x={120} y={400} start={L(1, 0.5)} color={GRN} size={64}>Day 1: Sunday</Chip>
      <Eq x={1000} y={390} start={L(2, 0.45)} tex={T`3^{100}`} size={120} color={VIO} />
      <ChoiceRow x={100} y={640} size={48} start={L(3, 0)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard w={1800} sz={44} y={140} />
      <Eq x={120} y={360} start={L(0, 0.3)} tex={T`3 \times 3 \times \cdots \times 3`} size={90} />
      <Chip x={120} y={520} start={L(0, 0.6)} color={GRN} size={56}>100 threes</Chip>
      <Chip x={820} y={700} start={L(1, 0.55)} color={VIO} soft size={56}><span>day 3<sup style={{ fontSize: '0.6em' }}>100</sup> = ______</span></Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={170} />
    <ChoiceRow x={60} y={680} size={44} />
    <Countdown scene={scene} seconds={5} x={1600} y={420} tick={TICK} />
  </>
);

// ---------- solution 1: days and remainders ----------
const Days: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const days = Array.from({ length: 8 }, (_, i) => i + 1);
  const starts = (d: number) => (d <= 7 ? L(0, 0.08 + 0.05 * d) : L(0, 0.72));
  const col: Record<number, [string, number]> = { 1: [VIO, L(0, 0.75)], 8: [VIO, L(0, 0.75)] };
  return (
    <>
      <Cols x={70} y={160} days={days} starts={starts} head={L(0, 0.05)} foot={L(1, 0.35)} col={col} />
      <Eq x={1030} y={230} start={L(1, 0.12)} tex={T`8 = 7 + 1`} size={80} />
      <Chip x={1030} y={420} start={L(1, 0.65)} color={VIO} size={50} soft>same remainder, same day</Chip>
      <Chip x={1030} y={620} start={L(2, 0.35)} color={GRN} size={56}><span>3<sup style={{ fontSize: '0.6em' }}>100</sup>: remainder ?</span></Chip>
    </>
  );
};

// ---------- solution 1: the cycle ----------
const Cycle: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const starts = [L(0, 0.6), L(2, 0.55), L(2, 0.9), L(3, 0.8), L(4, 0.45), L(4, 0.9)];
  return (
    <>
      <PTable x={90} y={215} starts={starts} ghost={L(5, 0.3)} bracket={L(5, 0.6)} head={L(0, 0.1)} />
      <Chip x={900} y={200} start={L(1, 0.35)} color={VIO} size={52}>× 3, take out sevens</Chip>
      <Eq x={900} y={290} start={L(2, 0.15)} tex={T`3 \times 3 = 9 = 7 + 2`} size={56} />
      <Eq x={900} y={368} start={L(2, 0.6)} tex={T`3 \times 2 = 6`} size={56} />
      <Eq x={900} y={446} start={L(3, 0.2)} tex={T`3 \times 6 = 18 = 14 + 4`} size={56} />
      <Eq x={900} y={524} start={L(4, 0.1)} tex={T`3 \times 4 = 12 = 7 + 5`} size={56} />
      <Eq x={900} y={602} start={L(4, 0.62)} tex={T`3 \times 5 = 15 = 14 + 1`} size={56} />
      <Eq x={900} y={680} start={L(5, 0.1)} tex={T`3 \times 1 = 3`} size={56} />
      <Chip x={1260} y={676} start={L(5, 0.65)} color={GRN} size={56}>repeats every 6</Chip>
    </>
  );
};

// ---------- solution 1: the answer ----------
const DayAns: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const green = L(3, 0.2), end = lineEnd(scene, 3), cg = L(4, 0.2);
  const col: Record<number, [string, number]> = { 1: [VIO, L(2, 0.25)], 2: [VIO, L(2, 0.5)], 3: [VIO, L(2, 0.75)], 4: [OK, green] };
  return (
    <>
      <PTable x={90} y={215} p={78} starts={[0, 0, 0, 0, 0, 0]} glow={3} glowStart={L(1, 0.2)} head={0} />
      <Eq x={720} y={170} start={L(0, 0.15)} tex={T`100 = 96 + 4`} size={60} />
      <Eq x={720} y={250} start={L(0, 0.6)} tex={T`96 = 16 \times 6`} size={60} />
      <Eq x={720} y={330} start={L(1, 0.4)} tex={T`3^{100} \to 4`} size={60} color={VIO} />
      <Cols x={720} y={410} p={140} tw={120} days={[1, 2, 3, 4, 5, 6, 7]} starts={() => L(2, 0)} head={L(2, 0)} col={col} />
      <Chip x={720} y={620} start={green} color={OK} size={64}>Wednesday!</Chip>
      <ChoiceRow x={100} y={770} size={44} start={cg} greenAt={cg} />
      {f >= green && <Confetti x={1500} y={700} start={green} seed={5} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const merge = ease(f, L(3, 0.7), 14);
  const end = lineEnd(scene, 5);
  return (
    <>
      <Eq x={120} y={170} start={L(0, 0.55)} tex={T`3^{6} = 729`} size={64} />
      <Eq x={120} y={270} start={L(1, 0.5)} tex={T`729 = 7 \times 104 + 1`} size={64} />
      <Chip x={120} y={390} start={L(2, 0.1)} color={VIO} size={48}>remainders multiply</Chip>
      <Eq x={760} y={376} start={L(2, 0.6)} tex={T`1 \times 1 = 1`} size={64} color={OK} />
      {Array.from({ length: 16 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 120 + (i % 8) * 112, top: 500 + Math.floor(i / 8) * 100, opacity: ease(f, L(3, 0.06 + 0.035 * i), 6) * (1 - merge * 0.85), transform: `scale(${0.75 + 0.25 * ease(f, L(3, 0.06 + 0.035 * i), 8)})`, ...tile(104, 88, GRN, { fontSize: 44 }) }}><span>3<sup style={{ fontSize: '0.6em' }}>6</sup></span></div>
      ))}
      <Eq x={1100} y={500} start={L(3, 0.7)} tex={T`3^{96}`} size={88} color={VIO} />
      <Chip x={1100} y={610} start={L(3, 0.85)} color={GRN} size={50}>remainder 1</Chip>
      <Eq x={120} y={730} start={L(4, 0.3)} tex={T`3^4 = 81 = 77 + 4`} size={60} />
      <Eq x={1100} y={730} start={L(5, 0.15)} tex={T`1 \times 4 = 4`} size={60} />
      <Chip x={1420} y={725} start={L(5, 0.6)} color={OK} size={52}>Wednesday</Chip>
      <Chip x={1100} y={190} start={L(6, 0.2)} color={GRN} soft size={50}>find a power that leaves 1</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const DAYS5 = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const hdr = (val: string, a: number, b: number) => <Chip x={120} y={160} start={a} end={b} color={RED} size={60}>{val}</Chip>;
  const row = (n: number, colors: string[], start: number, end = INF) => (
    <Win from={start} to={end}>
      {DAYS5.slice(0, n).map((d, i) => (
        <div key={d} style={{ position: 'absolute', left: 120 + i * 250, top: 360, ...tile(230, 100, colors[i] ?? GRN, { fontSize: 38 }) }}>{d}</div>
      ))}
    </Win>
  );
  const dayNo = (i: number, start: number, dy = 0) => (
    <Label x={235 + i * 250} y={450 + dy} start={start} size={48} color={i === 3 ? OK : C.ink} weight={900}>day {i + 1}</Label>
  );
  return (
    <>
      {hdr('D  Thursday', 0, L(2))}
      {hdr('B  Tuesday', L(2), L(3))}
      {hdr('A  Sunday', L(3), L(4))}
      {hdr('E  Saturday', L(4), INF)}
      {/* L0: four steps from Sunday to Thursday */}
      {row(5, [GRN, GRN, GRN, GRN, RED], L(0, 0.05), L(2))}
      {[1, 2, 3, 4].map((k) => (
        <Chip key={k} x={235 + k * 250 - 125} y={265} center start={L(0, 0.3 + 0.12 * k)} end={k === 4 ? L(1) : L(2)} color={RED} size={44}>+{k}</Chip>
      ))}
      <Win from={L(0, 0.9)} to={L(1)}><Label x={700} y={480} start={L(0, 0.9)} size={48} color={RED} weight={900}>4 days after Sunday = Thursday</Label></Win>
      {/* L1: relabel as day numbers */}
      <Win from={L(1)} to={L(2)}>
        {[0, 1, 2, 3].map((i) => dayNo(i, L(1, 0.15 + 0.1 * i), 30))}
        <div style={{ position: 'absolute', left: 120 + 3 * 250 - 6, top: 354, width: 242, height: 112, borderRadius: 26, border: `6px solid ${OK}`, opacity: ease(f, L(1, 0.55), 8) }} />
        <Chip x={120} y={590} start={L(1, 0.6)} color={OK} size={52}>day 4 is Wednesday</Chip>
      </Win>
      {/* L2: B */}
      <Win from={L(2)} to={L(3)}>
        {DAYS5.slice(0, 3).map((d, i) => <div key={d} style={{ position: 'absolute', left: 120 + i * 250, top: 330, ...tile(230, 100, i === 2 ? RED : GRN, { fontSize: 38 }) }}>{d}</div>)}
        {[0, 1, 2].map((i) => dayNo(i, L(2, 0.5 + 0.08 * i)))}
        <Chip x={120} y={560} start={L(2, 0.65)} color={RED} size={52}>remainder 3 → day 3</Chip>
      </Win>
      {/* L3: A */}
      <Win from={L(3)} to={L(4)}>
        <div style={{ position: 'absolute', left: 120, top: 330, ...tile(230, 100, RED, { fontSize: 38 }) }}>Sunday</div>
        <Label x={235} y={450} size={48} weight={900} start={L(3, 0.3)}>day 1</Label>
        <Eq x={500} y={330} start={L(3, 0.45)} tex={T`3^{96}`} size={88} color={VIO} />
        <Chip x={750} y={340} start={L(3, 0.6)} color={RED} size={52}>remainder 1</Chip>
      </Win>
      {/* L4: E */}
      <Win from={L(4)} to={INF}>
        {REM.map((r, i) => <div key={i} style={{ position: 'absolute', left: 120 + i * 150, top: 330, ...tile(120, 100, GRN, { fontSize: 56 }) }}>{r}</div>)}
        <div style={{ position: 'absolute', left: 120 + 6 * 150, top: 330, ...tile(120, 100, 'transparent', { fontSize: 56, color: RED, border: `5px dashed ${RED}` }) }}>0</div>
        <Strike x={110 + 6 * 150} y={375} w={140} start={L(4, 0.55)} />
        <Label x={120} y={470} center={false} size={48} color={RED} weight={900} start={L(4, 0.5)}>day 7 is Saturday: remainder 0, never in the table</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={170} start={at(scene, 0, 0.3)} day="Friday" pow={<>2<sup style={{ fontSize: '0.6em' }}>40</sup></>} />
    <Chip x={120} y={330} start={at(scene, 0, 0.3)} color={GRN} size={64}>Day 1: Friday</Chip>
    <Eq x={120} y={450} start={at(scene, 1, 0.4)} tex={T`2^{40}`} size={150} color={VIO} />
    <Chip x={820} y={490} start={at(scene, 1, 0.7)} color={VIO} soft size={60}><span>day 2<sup style={{ fontSize: '0.6em' }}>40</sup> = ______</span></Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={170} day="Friday" pow={<>2<sup style={{ fontSize: '0.6em' }}>40</sup></>} />
    <Chip x={120} y={340} start={0} color={GRN} size={60}>Day 1: Friday</Chip>
    <Eq x={120} y={470} start={0} tex={T`2^{40}`} size={140} color={VIO} />
    <Countdown scene={scene} seconds={5} x={1600} y={640} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4), sat = L(4, 0.1), g = f >= sat;
  const vals = [2, 4, 1];
  return (
    <>
      {vals.map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: 120 + i * 220, top: 180, opacity: ease(f, L(0, 0.3 + 0.2 * i), 8), transform: `scale(${pop(f, L(0, 0.3 + 0.2 * i))})` }}>
          <div style={{ ...tile(130, 110, GRN, { fontSize: 64 }), boxShadow: f >= L(2, 0.5) && i === 0 ? `0 0 24px ${VIO}` : 'none', background: f >= L(2, 0.5) && i === 0 ? VIO : GRN }}>{v}</div>
          <div style={{ width: 130, textAlign: 'center', marginTop: 4 }}><Tex tex={T`2^{${i + 1}}`} size={52} /></div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 120 + 3 * 220, top: 180, opacity: ease(f, L(1, 0.3), 8) }}>
        <div style={tile(130, 110, 'transparent', { fontSize: 64, color: VIO, border: `4px dashed ${VIO}` })}>2</div>
        <div style={{ width: 130, textAlign: 'center', marginTop: 4 }}><Tex tex={T`2^{4}`} size={52} /></div>
      </div>
      <Chip x={960} y={200} start={L(1, 0.5)} color={VIO} size={52}>repeats every 3</Chip>
      <Eq x={120} y={420} start={L(2, 0.15)} tex={T`40 = 39 + 1`} size={64} />
      <Chip x={620} y={420} start={L(2, 0.55)} color={GRN} size={52}><span>same as 2<sup style={{ fontSize: '0.6em' }}>1</sup>: leaves 2</span></Chip>
      <div style={{ position: 'absolute', left: 120, top: 580, opacity: ease(f, L(3, 0.05), 8), ...tile(330, 110, GRN, { fontSize: 42 }) }}>day 1 Friday</div>
      <div style={{ position: 'absolute', left: 500, top: 580, opacity: ease(f, L(3, 0.5), 8), ...tile(400, 110, g ? OK : 'transparent', { fontSize: 42, color: g ? '#fff' : VIO, border: g ? 'none' : `4px dashed ${VIO}` }) }}>{g ? 'day 2 Saturday' : 'day 2 ?'}</div>
      {g && <Confetti x={1300} y={500} start={sat} seed={9} />}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const L2 = L(2);
  return (
    <>
      <Win from={0} to={L2 + 5}>
        {NAMES.map((n, c) => (
          <div key={n} style={{ position: 'absolute', left: 120 + c * 230, top: 180, width: 200, textAlign: 'center', opacity: ease(f, L(0, 0.3 + 0.08 * c), 8), transform: `scale(${pop(f, L(0, 0.3 + 0.08 * c))})` }}>
            <div style={{ fontSize: 48, fontWeight: 900 }}>{n}</div>
            <div style={tile(200, 100, VIO, { fontSize: 60, marginTop: 8 })}>{(c + 1) % 7}</div>
          </div>
        ))}
        <Chip x={120} y={450} start={L(1, 0.15)} color={GRN} size={54}>remainders repeat</Chip>
        <Chip x={120} y={580} start={L(1, 0.55)} color={VIO} soft size={54}>day 1 = ?</Chip>
      </Win>
      <SignOff start={L(2, 0.6)} text="Have a great day!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-days': Days,
  'sol1-cycle': Cycle,
  'sol1-day': DayAns,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a tear-off page for the giant day (weekday hidden) next to day 1. No other day name.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Name that', <span key="u" style={{ color: RED }}>weekday?</span>]}>
    <div style={{ display: 'flex', gap: 24, alignItems: "flex-end" }}>
      <div style={{ width: 400, height: 420, borderRadius: 28, background: '#fff', overflow: 'hidden', boxShadow: '0 10px 30px rgba(30,40,80,0.2)', textAlign: 'center' }}>
        <div style={{ height: 80, background: RED }} />
        <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1.1, marginTop: 16 }}>3<sup style={{ fontSize: '0.55em' }}>100</sup></div>
        <div style={{ fontSize: 130, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</div>
      </div>
      <div style={{ width: 260, height: 280, borderRadius: 24, background: '#fff', overflow: 'hidden', boxShadow: '0 10px 30px rgba(30,40,80,0.2)', textAlign: 'center' }}>
        <div style={{ height: 56, background: GRN }} />
        <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1.2 }}>1</div>
        <div style={{ fontSize: 48, fontWeight: 800 }}>Sunday</div>
      </div>
    </div>
  </ThumbFrame>
);
export type { Scene };
