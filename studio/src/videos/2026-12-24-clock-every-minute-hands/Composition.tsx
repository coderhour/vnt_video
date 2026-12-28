import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-clock-every-minute-hands';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const BEZEL = '#5b5f8a';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of one word (exact words.json token) in line i. */
const wd = (s: Scene, i: number, tok: string, nth = 0): number => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === tok && seen++ === nth) return s.lines[i].from + fr;
  }
  throw new Error(`word "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number; dim?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, start, end = INF, dim = 1,
}) => {
  const f = useCurrentFrame();
  const s0 = start ?? parts[0][1];
  if (f < s0 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: dim * (1 - ease(f, end - 7, 7)) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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

/** A wrapping rounded box with text (for two-line pills). */
const Box: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color, size = 50, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 30, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, color: C.ink,
      boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A small label pinned on a point (a badge next to a tick). */
const Pt: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end = INF, color, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, background: color, color: '#fff', borderRadius: 999, padding: '2px 20px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 6, 6), boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{children}</div>
  );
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the clock (60 ticks; hands at their true angles) ----------
const rad = (a: number) => (a * Math.PI) / 180;
const PT = (a: number, r: number): [number, number] => [r * Math.sin(rad(a)), -r * Math.cos(rad(a))];
/** Absolute screen point of tick k (0-59) at radius r*R. */
const tickPos = (cx: number, cy: number, R: number, k: number, mult: number): [number, number] => {
  const [x, y] = PT(6 * k, R * mult);
  return [cx + x, cy + y];
};
const arcPath = (a0: number, a1: number, r: number) => {
  const [x0, y0] = PT(a0, r);
  const [x1, y1] = PT(a1, r);
  return `M${x0} ${y0} A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 >= a0 ? 1 : 0} ${x1} ${y1}`;
};
type ArcD = { a0: number; a1: number; color: string; w?: number };

const Clock: React.FC<{
  cx: number; cy: number; R: number; h?: number; m?: number; hour?: boolean; minute?: boolean; numerals?: boolean; numSize?: number;
  lit?: number; litColor?: string; dots?: Record<number, string>; arcs?: ArcD[]; hl?: Record<number, string>; ra?: boolean; ext?: boolean; dotR?: number;
}> = ({ cx, cy, R, h = 12, m = 0, hour = true, minute = true, numerals = true, numSize = 48, lit = 0, litColor = VIO, dots = {}, arcs = [], hl = {}, ra = false, ext = false, dotR }) => {
  const ha = 30 * (h % 12) + m / 2;
  const ma = 6 * m;
  const E = R * 1.4;
  const s = R * 0.22;
  const [ux, uy] = PT(ha, s);
  const [vx, vy] = PT(ma, s);
  const dr = dotR ?? Math.max(7, R * 0.05);
  return (
    <svg style={{ position: 'absolute', left: cx - E, top: cy - E, overflow: 'visible' }} width={2 * E} height={2 * E} viewBox={`${-E} ${-E} ${2 * E} ${2 * E}`}>
      <circle r={R} fill="#fff" stroke={BEZEL} strokeWidth={Math.max(R * 0.04, 5)} />
      {arcs.map((a, i) => <path key={i} d={arcPath(a.a0, a.a1, R * 1.09)} fill="none" stroke={a.color} strokeWidth={a.w ?? Math.max(R * 0.04, 8)} strokeLinecap="round" />)}
      {Array.from({ length: 60 }, (_, k) => {
        const major = k % 5 === 0;
        const on = k < lit;
        const [x0, y0] = PT(6 * k, R * (major ? 0.85 : 0.9));
        const [x1, y1] = PT(6 * k, R * 0.96);
        return <line key={k} x1={x0} y1={y0} x2={x1} y2={y1} stroke={on ? litColor : major ? '#3d4160' : '#a3abbd'} strokeWidth={on ? (major ? 8 : 6) : major ? Math.max(R * 0.02, 5) : Math.max(R * 0.01, 3)} strokeLinecap="round" />;
      })}
      {Object.entries(dots).map(([k, col]) => {
        const [x, y] = PT(6 * Number(k), R * 0.915);
        return <circle key={k} cx={x} cy={y} r={dr} fill={col} stroke="#fff" strokeWidth={2} />;
      })}
      {Object.entries(hl).map(([n, col]) => {
        const [x, y] = PT(30 * Number(n), R * 0.7);
        return <circle key={n} cx={x} cy={y} r={numSize * 0.7} fill={col} fillOpacity={0.28} stroke={col} strokeWidth={4} />;
      })}
      {numerals && Array.from({ length: 12 }, (_, i) => {
        const [x, y] = PT(30 * i, R * 0.7);
        return <text key={i} x={x} y={y} fontSize={numSize} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={C.ink} style={{ fontFamily: 'inherit' }}>{i === 0 ? 12 : i}</text>;
      })}
      {ext && hour && (() => {
        const [x0, y0] = PT(ha, R * 0.5);
        const [x1, y1] = PT(ha, R * 0.88);
        return <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={VIO} strokeWidth={Math.max(R * 0.012, 4)} strokeDasharray={`${R * 0.03} ${R * 0.03}`} />;
      })()}
      {ra && <path d={`M0 0 L${ux} ${uy} L${ux + vx} ${uy + vy} L${vx} ${vy} Z`} fill="rgba(33,196,93,0.38)" stroke={OK} strokeWidth={Math.max(R * 0.025, 3)} strokeLinejoin="round" />}
      {minute && (() => {
        const [x, y] = PT(ma, R * 0.82);
        const [tx, ty] = PT(ma + 180, R * 0.1);
        return <line x1={tx} y1={ty} x2={x} y2={y} stroke={GRN} strokeWidth={Math.max(R * 0.032, 4)} strokeLinecap="round" />;
      })()}
      {hour && (() => {
        const [x, y] = PT(ha, R * 0.5);
        const [tx, ty] = PT(ha + 180, R * 0.08);
        return <line x1={tx} y1={ty} x2={x} y2={y} stroke={VIO} strokeWidth={Math.max(R * 0.052, 6)} strokeLinecap="round" />;
      })()}
      <circle r={Math.max(R * 0.04, 5)} fill="#333" />
    </svg>
  );
};

/** Minutes after `from`, stepping one whole minute per `per` frames from `start`, until `to`. */
const stepM = (f: number, start: number, per: number, from: number, to: number) =>
  f < start ? from : Math.min(to, from + 1 + Math.floor((f - start) / per));
const CHOICES = ['0', '2', '4', '22', '44'];
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...(start > 0 ? fadeUp(f, start, 8) : {}) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{LETTERS[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Dashed quarter-turn corner, drawn beside the clock. */
const CornerIcon: React.FC<{ x: number; y: number; start: number; label: string }> = ({ x, y, start, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, start) }}>
      <svg width={150} height={120} viewBox="0 0 150 120" style={{ overflow: 'visible' }}>
        <path d="M10 0 V110 H140" fill="none" stroke={AMB} strokeWidth={9} strokeDasharray="16 12" strokeLinecap="round" />
        <path d="M10 70 H50 V110" fill="none" stroke={AMB} strokeWidth={7} />
      </svg>
      <div style={{ fontSize: 110, fontWeight: 900, color: AMB }}>{label}</div>
    </div>
  );
};


// ---------- shared pieces of this video ----------
const card = { background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 700, lineHeight: 1.4, boxSizing: 'border-box' } as const;
/** Highlight that keeps the text's weight, so the card never reflows. */
const Hl: React.FC<{ on: number; t: string }> = ({ on, t }) => (
  <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(useCurrentFrame(), on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{t}</span>
);
const mk = (on: number, t: string) => <Hl on={on} t={t} />;
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => (
  <div style={{ ...card, position: 'absolute', left: x, top: y, width: w, fontSize: sz }}>
    A clock is read at the {mk(m1, 'start of each minute')} {mk(m2, 'from 12:00 to 11:59')}, which is 720 times. At how many of these times do the hour hand and minute hand form an {mk(m3, 'exact right angle')}?
  </div>
);
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => (
  <div style={{ ...card, position: 'absolute', left: x, top: y, width: w, fontSize: sz }}>
    Same clock, {mk(m1, 'same 720 readings')}. At how many of them is the angle between the hands an {mk(m2, 'exact multiple of 30°')}? {mk(m3, '(0° counts too.)')}
  </div>
);

const GAP = 360 / 11; // minutes between two right angles in a row
/** All 22 right-angle moments, minutes after 12:00, in order. */
const MOMENTS = Array.from({ length: 22 }, (_, k) => (180 + GAP * k) % 720).sort((a, b) => a - b);
const onDot = (t: number) => Math.abs(t - 180) < 0.01 || Math.abs(t - 540) < 0.01;

type MarkT = { t: number; at: number; color: string; label?: string; labelAt?: number; r?: number; dy?: number };
/** The run of readings, 12:00 to 11:59, as a line; `marks` are placed at their true time. */
const Strip: React.FC<{ x0: number; x1: number; y: number; marks: MarkT[]; start?: number; end?: number }> = ({ x0, x1, y, marks, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  const X = (t: number) => x0 + ((x1 - x0) * t) / 720;
  return (
    <Win from={start} to={end}>
      <svg style={{ position: 'absolute', inset: 0 }} width={1920} height={1080}>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={BEZEL} strokeWidth={8} strokeLinecap="round" />
        {[x0, x1].map((x) => <line key={x} x1={x} y1={y - 18} x2={x} y2={y + 18} stroke={BEZEL} strokeWidth={8} strokeLinecap="round" />)}
        {marks.map((m, i) => f >= m.at && <circle key={i} cx={X(m.t)} cy={y - (m.dy ?? 0)} r={(m.r ?? 16) * pop(f, m.at)} fill={m.color} stroke="#fff" strokeWidth={3} />)}
      </svg>
      <Label x={x0} y={y + 24} start={start} size={48} color={C.muted}>12:00</Label>
      <Label x={x1} y={y + 24} start={start} size={48} color={C.muted}>11:59</Label>
      {marks.map((m, i) => m.label && <Label key={i} x={X(m.t)} y={y + 24} start={m.labelAt ?? m.at} size={48} weight={900} color={OK}>{m.label}</Label>)}
    </Win>
  );
};

/** Straight arrow with a head, growing from `start`. */
const Arrow: React.FC<{ x0: number; x1: number; y: number; start: number; color: string }> = ({ x0, x1, y, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const x = x0 + (x1 - x0) * ease(f, start, 20);
  const d = x1 > x0 ? 1 : -1;
  return (
    <svg style={{ position: 'absolute', inset: 0 }} width={1920} height={1080}>
      <line x1={x0} y1={y} x2={x - d * 20} y2={y} stroke={color} strokeWidth={12} strokeLinecap="round" />
      <path d={`M${x} ${y} l${-d * 34} -24 v48 Z`} fill={color} />
    </svg>
  );
};

/** Small clock at h:00 with its right-angle marker and the time under it. */
const Mini: React.FC<{ cx: number; cy: number; R: number; h: number; start: number; arcs?: ArcD[] }> = ({ cx, cy, R, h, start, arcs }) => (
  <Win from={start}>
    <Clock cx={cx} cy={cy} R={R} h={h} m={0} numerals={false} ra arcs={arcs} />
    <Label x={cx} y={cy + R * 1.16} start={start} size={60} weight={900} color={OK}>{h}:00</Label>
  </Win>
);

/** Ticks past a number at :12 :24 :36 :48 (hour hand vs minute hand), then the only match, :00. */
const OFF: [number, number, number][] = [[12, 1, 2], [24, 2, 4], [36, 3, 1], [48, 4, 3]];
const CX = [1050, 1310, 1700];
const Table: React.FC<{ y: number; start: number; times: [number, number, number][]; dimAt: number; zeroAt: number }> = ({ y, start, times, dimAt, zeroAt }) => {
  const f = useCurrentFrame();
  const row = (i: number, cells: [string, number, string][], ok: boolean, neq: number) => (
    <div key={i} style={{ opacity: ok ? 1 : 1 - 0.6 * ease(f, dimAt, 12) }}>
      {cells.map(([t, s, c], j) => <Label key={j} x={CX[j]} y={y + 76 + 74 * i} start={s} size={56} weight={900} color={c}>{t}</Label>)}
      <Label x={1505} y={y + 76 + 74 * i} start={neq} size={56} weight={900} color={ok ? OK : RED}>{ok ? '=' : '≠'}</Label>
    </div>
  );
  return (
    <>
      <Label x={CX[0]} y={y} start={start} size={48} color={C.muted}>minutes</Label>
      <Label x={CX[1]} y={y} start={start} size={48} color={VIO}>hour hand</Label>
      <Label x={CX[2]} y={y} start={start} size={48} color={GRN}>minute hand</Label>
      {OFF.map(([m, a, b], i) => row(i, [[`:${m}`, times[i][0], C.ink], [`+${a}`, times[i][1], VIO], [`+${b}`, times[i][2], GRN]], false, times[i][2] + 10))}
      {row(4, [[':00', zeroAt, C.ink], ['0', zeroAt, VIO], ['0', zeroAt, GRN]], true, zeroAt)}
    </>
  );
};

// ---------- the question ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = stepM(f, 14, 12, 0, 12);
  return (
    <>
      <Clock cx={660} cy={480} R={330} m={m} numSize={56} />
      <Label x={1400} y={200} start={0} size={60} color={C.muted}>checks</Label>
      <Label x={1400} y={270} start={0} size={170} weight={900} color={VIO}>{m + 1}</Label>
      <Label x={1400} y={480} start={0} size={64} color={C.muted}>of 720</Label>
      <CornerIcon x={1270} y={640} start={wd(scene, 0, 'perfect')} label="?" />
    </>
  );
};

const QX = 760, QY = 150, QW = 1100;
const Question: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={390} cy={480} R={290} m={0} numSize={52} />
    <QCard x={QX} y={QY} w={QW} sz={50} m1={wd(scene, 1, 'start')} m2={wd(scene, 2, 'twelve')} m3={wd(scene, 3, 'exact')} />
    <ChoiceRow x={QX} y={575} size={54} pulses={['zero', 'two', 'four', 'twenty-two', 'forty-four'].map((w) => wd(scene, 4, w))} />
    <Win from={wd(scene, 2, 'seven')} to={at(scene, 3)}>
      <EqSplit x={QX + 20} y={720} size={64} parts={[[T`12 \times 60 = 720`, wd(scene, 2, 'seven')], [W('readings'), wd(scene, 2, 'times')]]} />
    </Win>
  </>
);

const Readout: React.FC<{ x: number; start: number; hm: string; sec: string; ok: boolean; note: string }> = ({ x, start, hm, sec, ok, note }) => (
  <>
    <Label x={x} y={682} start={start} size={68} weight={900} center={false}>
      {hm}<span style={{ color: ok ? OK : RED }}>:{sec} {ok ? '✓' : '✗'}</span>
    </Label>
    <Label x={x} y={764} start={start} size={48} color={ok ? OK : RED} center={false}>{note}</Label>
  </>
);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wd(scene, 1, 'four'), t2 = wd(scene, 1, 'four', 1);
  return (
    <>
      <Clock cx={390} cy={480} R={290} h={f < t1 ? 12 : 4} m={f < t1 ? 0 : f < t2 ? 20 : 20.5} numSize={52} />
      <QCard x={QX} y={QY} w={QW} sz={50} />
      <ChoiceRow x={QX} y={575} size={54} />
      <Win from={wd(scene, 0, 'quarter')} to={at(scene, 1)}>
        <CornerIcon x={QX + 20} y={696} start={wd(scene, 0, 'quarter')} label="" />
        <EqSplit x={QX + 220} y={712} size={68} parts={[[W('a quarter turn'), wd(scene, 0, 'quarter')], [T`= 90^\circ`, wd(scene, 0, 'ninety')]]} />
      </Win>
      <Readout x={QX + 20} start={t1} hm="4:20" sec="00" ok note="a reading" />
      <Readout x={QX + 520} start={t2} hm="4:20" sec="30" ok={false} note="not a reading" />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1260} sz={48} />
    <ChoiceRow x={60} y={478} size={52} />
    <Clock cx={1130} cy={665} R={160} m={0} numerals={false} />
    <Countdown scene={scene} seconds={5} x={1600} y={480} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Ticks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const s60 = wd(scene, 0, 'sixty');
  const lit = f < L[1] ? Math.round(60 * ease(f, s60, 60)) : 0;
  const a1 = wd(scene, 1, 'fifteen', 1), a2 = wd(scene, 3, 'fifteen');
  const minOn = wd(scene, 2, 'minute', 1), onTick = wd(scene, 2, 'sits'), other = wd(scene, 3, 'another');
  const sweep = f >= a2 ? ease(f, a2, 36) : f >= a1 && f < L[2] ? ease(f, a1, 30) : 0;
  const dots: Record<number, string> = {};
  if (f >= onTick || (f >= a1 && f < L[2])) dots[20] = AMB;
  if (f >= other || (f >= a1 + 30 && f < L[2])) dots[35] = AMB;
  return (
    <>
      <Clock cx={560} cy={470} R={310} m={20} hour={false} minute={f >= minOn} lit={lit} litColor={AMB} dots={dots} numSize={52}
        arcs={sweep > 0.01 ? [{ a0: 120, a1: 120 + 90 * sweep, color: AMB, w: 14 }] : []} />
      <Win to={L[1]}>
        <Label x={1060} y={200} start={s60} size={80} weight={900} color={AMB} center={false}>60 ticks</Label>
        <Label x={1060} y={370} start={wd(scene, 0, 'full')} size={56} color={C.muted} center={false}>1 full turn = 60 ticks</Label>
        <EqSplit x={1060} y={460} size={80} parts={[[T`360^\circ`, wd(scene, 0, 'three')], [T`\div\, 60`, wd(scene, 0, 'each')], [T`= 6^\circ`, wd(scene, 0, 'six')]]} />
      </Win>
      <Label x={1060} y={620} start={wd(scene, 0, 'six')} end={L[2]} size={56} weight={900} color={AMB} center={false}>1 tick = 6°</Label>
      <Win from={L[1]} to={L[2]}>
        <Label x={1060} y={220} start={L[1]} size={56} color={C.muted} center={false}>Right angle, in ticks:</Label>
        <EqSplit x={1060} y={310} size={84} lastColor={AMB} parts={[[T`90^\circ`, wd(scene, 1, 'ninety')], [T`\div\, 6^\circ`, wd(scene, 1, 'six')], [T`= 15`, wd(scene, 1, 'fifteen')]]} />
        <Chip x={1060} y={480} start={a1} color={AMB} size={60}>15 ticks apart</Chip>
      </Win>
      <Win from={L[2]}>
        <Box x={1030} y={220} w={800} start={wd(scene, 2, 'whole')} color={GRN} size={56}>Whole minute → the minute hand is <b style={{ color: GRN }}>on a tick</b></Box>
        <Label x={1060} y={435} start={a2} size={60} weight={900} color={AMB} center={false}>15 ticks away: also a tick</Label>
        <Box x={1030} y={550} w={800} start={wd(scene, 3, 'must')} color={VIO} size={56}>So the hour hand must be <b style={{ color: VIO }}>on a tick</b> too!</Box>
      </Win>
    </>
  );
};

const Hour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const run0 = wd(scene, 0, 'sixty'), run1 = wd(scene, 0, 'ticks');
  const one = wd(scene, 0, 'one'), tw = wd(scene, 0, 'twelve');
  const stops = ['zero', 'twelve', 'twenty-four', 'thirty-six', 'forty-eight'].map((w) => wd(scene, 1, w));
  const k = stops.filter((s) => f >= s).length - 1;
  const m = f < one - 6 ? 60 * Math.min(1, Math.max(0, (f - run0) / (run1 - run0)))
    : f < stops[0] ? 12 * ease(f, one, tw - one)
    : k === 0 ? 0 : 12 * (k - 1) + 12 * ease(f, stops[k], 12);
  const dots: Record<number, string> = {};
  for (let i = 0; i <= 5; i++) if (f < stops[0] ? m >= 12 * i - 0.01 : i <= k && m >= 12 * i - 0.6) dots[20 + i] = AMB;
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 128, width: 640, height: 640, borderRadius: '50%', overflow: 'hidden', border: `8px solid ${VIO}`, boxSizing: 'border-box', background: '#fff' }}>
        <Clock cx={-218} cy={-218} R={1000} h={4} m={m} minute={false} ext numSize={96} dots={dots} dotR={20} />
      </div>
      <Label x={470} y={776} start={0} size={52} weight={900} color={VIO}>{Math.round(m)} min past the hour</Label>
      <Win to={stops[0] - 2}>
        <EqSplit x={900} y={240} size={72} parts={[[<b key="a">60 minutes</b>, run0], [T`\to`, wd(scene, 0, 'move')], [<b key="b" style={{ color: VIO }}>5 ticks</b>, wd(scene, 0, 'five')]]} />
        <EqSplit x={900} y={400} size={72} parts={[[T`60 \div 5 = 12`, tw]]} />
        <Chip x={900} y={550} start={one} color={VIO} size={60}>1 tick</Chip>
        <Chip x={1130} y={550} start={tw} color={VIO} size={60}>every 12 minutes</Chip>
      </Win>
      <Win from={stops[0] - 2}>
        <Label x={900} y={230} start={stops[0] - 2} size={60} weight={900} color={VIO} center={false}>Hour hand on a tick:</Label>
        {[0, 12, 24, 36, 48].map((v, i) => <Chip key={v} x={900 + 186 * i} y={350} start={stops[i]} color={AMB} size={60}>:{String(v).padStart(2, '0')}</Chip>)}
        <Label x={900} y={490} start={wd(scene, 1, 'minutes')} size={56} color={C.muted} center={false}>minutes past the hour</Label>
      </Win>
    </>
  );
};

const CX2 = 480, CY2 = 470, R2 = 290;
const EX: [number, number][] = [[4, 12], [8, 24], [1, 36], [4, 48]]; // sample times: hour, minutes
const Offset: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const times: [number, number, number][] = [
    [wd(scene, 2, 'twelve'), wd(scene, 2, 'one'), wd(scene, 2, 'two')],
    [wd(scene, 3, 'twenty-four'), wd(scene, 3, 'two'), wd(scene, 3, 'four')],
    [wd(scene, 3, 'thirty-six'), wd(scene, 3, 'three'), wd(scene, 3, 'one')],
    [wd(scene, 3, 'forty-eight'), wd(scene, 3, 'four', 1), wd(scene, 3, 'three', 1)],
  ];
  const zero = wd(scene, 4, 'twelve');
  const i = times.filter((t) => f >= t[0]).length - 1;
  const [h, m] = f >= zero ? [4, 0] : i >= 0 ? EX[i] : [4, 0];
  const show = i >= 0;
  const same = wd(scene, 1, 'same'); // "15 ticks = 3 numbers" stays up until here
  const five = wd(scene, 0, 'five'), fif = wd(scene, 0, 'fifteen');
  const a = f < same && f >= five ? (f < fif ? 30 * ease(f, five, 16) : 30 + 60 * ease(f, fif, 40)) : 0;
  const ht = 5 * h + m / 12;
  const dots: Record<number, string> = show ? { [ht]: AMB, [m]: AMB } : {};
  const hl: Record<number, string> = {};
  if (show && i === 0 && f >= times[0][1]) hl[4] = VIO;
  if (show && i === 0 && f >= wd(scene, 2, 'past', 2)) hl[2] = GRN;
  const [hx, hy] = tickPos(CX2, CY2, R2, ht, 1.24);
  const [mx, my] = tickPos(CX2, CY2, R2, m, 1.24);
  const endOf = i >= 0 && i < 3 ? times[i + 1][0] : zero;
  return (
    <>
      <Clock cx={CX2} cy={CY2} R={R2} h={h} m={m} hour={show} minute={show} ext={show} dots={dots} hl={hl} numSize={50}
        arcs={a > 0.5 ? [{ a0: 120, a1: 120 + a, color: AMB, w: 14 }] : []} />
      {show && f < zero && (
        <>
          <Pt x={hx} y={hy} start={times[i][1]} end={endOf} color={VIO}>+{OFF[i][1]}</Pt>
          <Pt x={mx} y={my} start={times[i][2]} end={endOf} color={GRN}>+{OFF[i][2]}</Pt>
        </>
      )}
      <Win to={same}>
        <EqSplit x={960} y={280} size={72} parts={[[<b key="a">1 number</b>, five], [T`= 5`, five], [W('ticks'), five]]} />
        <EqSplit x={960} y={430} size={72} parts={[[<b key="a" style={{ color: AMB }}>15 ticks</b>, fif], [T`= 3`, wd(scene, 0, 'three')], [W('numbers'), wd(scene, 0, 'three')]]} />
      </Win>
      <Box x={930} y={118} w={900} start={same} color={AMB} size={52}>Both hands: <b style={{ color: AMB }}>the same</b> number of ticks past a number</Box>
      <Win from={L[2]}>
        <Table y={290} start={L[2]} times={times} dimAt={wd(scene, 4, 'so')} zeroAt={zero} />
        <Chip x={1380} y={736} center start={wd(scene, 4, 'only')} color={OK} size={52}>only o'clock times</Chip>
      </Win>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const hop0 = wd(scene, 0, 'hour', 1), arc0 = wd(scene, 1, 'either');
  const t3 = wd(scene, 1, 'three', 2), t9 = wd(scene, 1, 'nine', 1), s = wd(scene, 2, 'twelve'), two2 = wd(scene, 3, 'two');
  const h = f < L[1] ? stepM(f, hop0, 12, 4, 8) : f < t9 ? 3 : 9;
  const p = ease(f, arc0, 30);
  const hl: Record<number, string> = f < L[1] ? { [h]: AMB } : {};
  if (f >= wd(scene, 1, 'three', 1)) hl[3] = OK;
  if (f >= wd(scene, 1, 'nine')) hl[9] = OK;
  const once = wd(scene, 2, 'once');
  return (
    <>
      <Clock cx={400} cy={450} R={280} h={h} m={0} hour={f < L[1] || f >= t3} ra={f >= t3} hl={hl} numSize={50}
        arcs={p > 0.01 && f >= arc0 ? [{ a0: 0, a1: 90 * p, color: AMB, w: 14 }, { a0: 0, a1: -90 * p, color: AMB, w: 14 }] : []} />
      <Label x={400} y={775} start={arc0} size={52} weight={900} color={AMB}>3 numbers either way</Label>
      <Win to={L[1]}>
        <Label x={1000} y={280} start={wd(scene, 0, 'minute')} size={60} weight={900} color={GRN} center={false}>minute hand: on the 12</Label>
        <Label x={1000} y={400} start={hop0} size={60} weight={900} color={VIO} center={false}>hour hand: on a number</Label>
      </Win>
      <Mini cx={1230} cy={300} R={135} h={3} start={t3} />
      <Mini cx={1640} cy={300} R={135} h={9} start={t9} />
      <Strip x0={980} x1={1800} y={635} start={s} marks={[{ t: 180, at: wd(scene, 2, 'each'), color: OK, label: '3:00' }, { t: 540, at: wd(scene, 2, 'each'), color: OK, label: '9:00' }]} />
      <Label x={1185} y={555} start={once} size={48} color={C.muted}>once</Label>
      <Label x={1595} y={555} start={once} size={48} color={C.muted}>once</Label>
      <ChoiceRow x={950} y={728} size={50} start={L[2]} greenAt={two2} />
      <Badge x={880} y={300} value="2" start={two2} />
      <Confetti x={880} y={300} start={two2} seed={7} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = Array.from({ length: 9 }, (_, i) => at(scene, i));
  const g = [wd(scene, 4, 'eight'), wd(scene, 4, 'sixteen'), wd(scene, 4, 'twenty-four')];
  const k0 = wd(scene, 5, 'make'), k1 = wd(scene, 5, 'gaps');
  for (let k = 4; k <= 11; k++) g.push(Math.round(k0 + ((k1 - k0) * (k - 4)) / 7));
  const k = g.filter((s) => f >= s).length;
  const sw0 = wd(scene, 2, 'gains'), sw1 = wd(scene, 2, 'eighty');
  const three = wd(scene, 4, 'three');
  // clock time in minutes after 12:00
  const t = f < L[2] ? 14 * Math.min(1, f / L[2]) : f < three ? 180 + GAP * ease(f, sw0, sw1 - sw0 + 20) : 180 + GAP * k;
  const ra = f >= L[2] && (f <= sw0 || f >= sw1 + 20);
  const h9 = wd(scene, 7, 'nine');
  const marks: MarkT[] = [
    { t: 180, at: three, color: OK, label: '3:00', r: 20 },
    ...g.slice(0, 10).map((s, i) => ({ t: 180 + GAP * (i + 1), at: s, color: MET, r: 13 })),
    { t: 540, at: g[10], color: OK, label: '9:00', labelAt: h9, r: 20 },
  ];
  const gaps = wd(scene, 6, 'eleven');
  const useIt = wd(scene, 8, 'when', 1) - 8; // "only 2" stays up until here
  return (
    <>
      <Win to={L[7]}>
        <Clock cx={390} cy={400} R={245} h={Math.floor(t / 60 + 1e-9)} m={t - 60 * Math.floor(t / 60 + 1e-9)} ra={ra} numSize={48} />
      </Win>
      <Win to={L[2]}>
        <EqSplit x={800} y={170} size={64} parts={[[<b key="a" style={{ color: GRN }}>minute hand:</b>, wd(scene, 0, 'minute', 1)], [T`6^\circ`, wd(scene, 0, 'six')], [W('a minute'), wd(scene, 0, 'degrees')]]} />
        <EqSplit x={800} y={265} size={64} parts={[[<b key="a" style={{ color: VIO }}>hour hand:</b>, wd(scene, 0, 'hour')], [T`\dfrac{1}{2}`, wd(scene, 0, 'half')], [W('degree a minute'), wd(scene, 0, 'degree')]]} />
        <EqSplit x={800} y={450} size={64} parts={[[<b key="a" style={{ color: GRN }}>gains</b>, wd(scene, 1, 'gains')], [T`5\dfrac{1}{2}`, wd(scene, 1, 'five')], [W('degrees a minute'), wd(scene, 1, 'minute', 1)]]} />
        <Chip x={800} y={650} start={wd(scene, 1, 'eleven')} color={AMB} size={60}>11° every 2 minutes</Chip>
      </Win>
      <Win from={L[2]} to={wd(scene, 4, 'leftover') - 6}>
        <Label x={800} y={170} start={L[2]} size={56} color={C.muted} center={false}>one right angle → the next</Label>
        <EqSplit x={800} y={260} size={76} parts={[[W('gains half a turn'), sw0], [T`= 180^\circ`, wd(scene, 2, 'hundred')]]} />
        <Label x={800} y={400} start={L[3]} size={56} color={C.muted} center={false}>at 11° every 2 minutes, that takes</Label>
        <EqSplit x={800} y={490} size={62} parts={[[T`\dfrac{180}{11} \times 2`, L[3]], [T`= \dfrac{360}{11}`, wd(scene, 3, 'eleven')], [T`= 32`, wd(scene, 3, 'thirty-two')], [T`\!\!\dfrac{8}{11}`, wd(scene, 3, 'eight')], [W('minutes'), wd(scene, 3, 'eight')]]} />
      </Win>
      <Win from={L[4]} to={wd(scene, 5, 'share')}>
        <Label x={800} y={170} start={wd(scene, 4, 'leftover')} size={56} color={C.muted} center={false}>leftover part of a minute:</Label>
        {[8, 16, 24].map((n, i) => (
          <div key={n}>
            <Label x={920 + 300 * i} y={270} start={g[i]} size={52} weight={900}>gap {i + 1}</Label>
            <EqSplit x={920 + 300 * i} y={350} center size={76} parts={[[T`\dfrac{${n}}{11}`, g[i]]]} />
          </div>
        ))}
        <Label x={1740} y={375} start={wd(scene, 4, 'so', 0)} size={76} weight={900}>…</Label>
      </Win>
      <Win from={L[5]} to={L[6]}>
        <Chip x={800} y={170} start={wd(scene, 5, 'share')} color={VIO} size={56}>8 and 11: no shared factor</Chip>
        {k >= 4 && <Label x={800} y={320} start={g[3]} size={68} weight={900} center={false}>gap {k}:</Label>}
        {k >= 4 && k < 11 && <EqSplit x={1090} y={290} size={80} parts={[[T`\dfrac{${8 * k}}{11}`, g[3]]]} color={C.muted} />}
        <EqSplit x={1090} y={290} size={80} lastColor={OK} parts={[[T`\dfrac{88}{11}`, wd(scene, 5, 'elevenths')], [T`= 8`, wd(scene, 5, 'eight', 1)]]} />
        <Label x={1090} y={525} start={wd(scene, 5, 'eight', 1)} size={60} weight={900} color={OK} center={false}>whole minutes ✓</Label>
      </Win>
      <Win from={L[6]} to={L[7]}>
        <EqSplit x={800} y={150} size={76} parts={[[T`11`, gaps], [T`\times \dfrac{360}{11}`, wd(scene, 6, 'eleven', 1)], [T`= 360`, wd(scene, 6, 'three', 1)], [W('minutes'), wd(scene, 6, 'minutes', 1)]]} />
        <Chip x={800} y={375} start={wd(scene, 6, 'six')} color={OK} size={64}>= 6 hours!</Chip>
        <EqSplit x={800} y={520} size={60} lastColor={OK} parts={[[T`\dfrac{88}{11} = 8`, L[6]], [W('whole minutes ✓'), L[6]]]} />
      </Win>
      <Win from={L[7]} to={useIt}>
        <Mini cx={440} cy={350} R={165} h={3} start={L[7]} />
        <Mini cx={1480} cy={350} R={165} h={9} start={h9} />
        <Arrow x0={660} x1={1260} y={270} start={wd(scene, 7, 'from')} color={AMB} />
        <Label x={960} y={175} start={wd(scene, 7, 'from')} size={60} weight={900} color={AMB}>+ 6 hours</Label>
        <Arrow x0={1260} x1={660} y={440} start={wd(scene, 7, 'six')} color={AMB} />
        <Label x={960} y={465} start={wd(scene, 7, 'six')} size={60} weight={900} color={AMB}>+ 6 hours</Label>
        <Chip x={960} y={310} center start={wd(scene, 7, 'only')} color={OK} size={56}>only 2</Chip>
      </Win>
      <Strip x0={160} x1={1760} y={730} start={L[4]} end={useIt} marks={marks} />
      <Win from={useIt}>
        <Label x={960} y={210} start={useIt} size={60} color={C.muted}>When to use it</Label>
        <Box x={330} y={320} w={1260} start={wd(scene, 8, 'when', 1)} color={VIO} size={64}>Moments come at a <b style={{ color: VIO }}>steady beat</b>…</Box>
        <Box x={330} y={490} w={1260} start={wd(scene, 8, 'but')} color={AMB} size={64}>…but the beat is <b style={{ color: AMB }}>messy</b>: 32<span style={{ marginLeft: 8 }}><Tex tex={T`\dfrac{8}{11}`} size={56} /></span> minutes</Box>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; dimAt: number; strikeAt: number; letter: string; val: string; children: React.ReactNode }> = ({ y, start, dimAt, strikeAt, letter, val, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 800, height: 150, boxSizing: 'border-box', background: C.card, borderRadius: 24, borderLeft: `14px solid ${RED}`, padding: '0 24px', display: 'flex', alignItems: 'center', gap: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (1 - 0.6 * ease(f, dimAt, 12)) }}>
      <div style={{ position: 'relative', fontSize: 64, fontWeight: 900, color: RED, whiteSpace: 'nowrap', width: 150, flexShrink: 0 }}>
        <span style={{ color: VIO, marginRight: 14 }}>{letter}</span>{val}
        <div style={{ position: 'absolute', left: 62, top: 42, width: (val.length * 38 + 10) * ease(f, strikeAt, 12), height: 9, borderRadius: 5, background: RED }} />
      </div>
      <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.2 }}>{children}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const ev = wd(scene, 0, 'every'), only = wd(scene, 1, 'only'), twice = wd(scene, 2, 'twice');
  const cols: MarkT[] = MOMENTS.map((t, i) => ({ t, at: ev + i * 2, r: 14, color: f >= only && onDot(t) ? OK : f >= only ? '#b9c0ce' : AMB }));
  const dbl: MarkT[] = MOMENTS.map((t, i) => ({ t, at: twice + i, r: 14, dy: 40, color: RED }));
  const both = wd(scene, 3, 'once'), four = wd(scene, 3, 'twice');
  const arcs = (h: number): ArcD[] => {
    if (f < both) return [];
    const p = ease(f, both, 24), s = h === 3 ? 1 : -1;
    return [{ a0: 0, a1: s * 90 * p, color: AMB, w: 14 }, { a0: 0, a1: -s * 270 * p, color: RED, w: 14 }];
  };
  const strip = { x0: 990, x1: 1790, y: 400 };
  const zero = wd(scene, 6, 'zero');
  return (
    <>
      <TrapCard y={130} start={0} dimAt={L[2]} strikeAt={only} letter="D" val="22">every right angle, whole minute or not</TrapCard>
      <TrapCard y={300} start={L[2]} dimAt={L[3]} strikeAt={wd(scene, 2, 'miss')} letter="E" val="44">each of the 22 moments, twice</TrapCard>
      <TrapCard y={470} start={L[3]} dimAt={L[5]} strikeAt={wd(scene, 4, 'once')} letter="C" val="4">3:00 and 9:00, once for each way around</TrapCard>
      <TrapCard y={640} start={L[5]} dimAt={INF} strikeAt={zero} letter="A" val="0">“never on the dot”</TrapCard>
      <Win to={L[2]}>
        <Strip {...strip} marks={cols} />
        <EqSplit x={1390} y={520} center size={76} parts={[[T`11`, wd(scene, 1, 'eleven')], [T`{}\times 2`, wd(scene, 1, 'twice')], [T`= 22`, wd(scene, 1, 'twice') + 14]]} />
        <Chip x={1390} y={660} center start={only} color={OK} size={56}>only 3:00 and 9:00 fit</Chip>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Strip {...strip} marks={[...MOMENTS.map((t) => ({ t, at: L[2], r: 14, color: onDot(t) ? OK : '#b9c0ce' })), ...dbl]} />
        <EqSplit x={1390} y={520} center size={76} parts={[[T`22`, wd(scene, 2, 'twenty-two')], [T`{}\times 2`, twice], [T`= 44`, twice + 14]]} />
        <Chip x={1390} y={660} center start={wd(scene, 2, 'most')} color={RED} size={52}>most miss the whole minutes</Chip>
      </Win>
      <Win from={L[3]} to={L[5]}>
        <Mini cx={1160} cy={370} R={160} h={3} start={wd(scene, 3, 'three')} arcs={arcs(3)} />
        <Mini cx={1620} cy={370} R={160} h={9} start={wd(scene, 3, 'nine')} arcs={arcs(9)} />
        <EqSplit x={1390} y={680} center size={76} end={L[4]} parts={[[T`2 \times 2`, four], [T`= 4`, four + 12]]} />
        <Chip x={1160} y={680} center start={wd(scene, 4, 'read')} color={OK} size={56}>1 reading</Chip>
        <Chip x={1620} y={680} center start={wd(scene, 4, 'read')} color={OK} size={56}>1 reading</Chip>
      </Win>
      <Win from={L[5]} to={L[6]}>
        <Clock cx={1390} cy={400} R={230} h={3} m={GAP} ra numSize={48} />
        <Label x={1390} y={680} start={wd(scene, 5, 'messy')} size={56} weight={900} color={C.muted}>right angle, but not on the dot</Label>
      </Win>
      <Win from={L[6]}>
        <Clock cx={1390} cy={400} R={230} h={3} m={0} ra numSize={48} />
        <Label x={1390} y={670} start={wd(scene, 6, 'three')} size={80} weight={900}>3:00<span style={{ color: OK, opacity: ease(f, zero, 8) }}>:00 ✓</span></Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={390} cy={480} R={290} m={0} numSize={52} />
    <VCard x={QX} y={230} w={QW} sz={58} m1={wd(scene, 0, 'seven')} m2={wd(scene, 1, 'exact')} m3={wd(scene, 1, 'zero')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1260} sz={54} />
    <Clock cx={690} cy={655} R={185} m={0} numerals={false} />
    <Countdown scene={scene} seconds={5} x={1600} y={480} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const five = wd(scene, 0, 'five');
  const only = wd(scene, 1, 'only');
  const a = f >= five && f < L[1] ? 30 * ease(f, five, 24) : 0;
  const tab = OFF.map((_, i): [number, number, number] => [L[1] + 45 + 8 * i, L[1] + 45 + 8 * i, L[1] + 45 + 8 * i]);
  const ev = wd(scene, 2, 'every'), ans = wd(scene, 3, 'twelve');
  const h = f < L[2] ? 4 : f < ans ? (stepM(f, ev, 9, 0, 11)) : 0;
  const hl: Record<number, string> = {};
  if (f >= ans) for (let i = 0; i < 12; i++) { if (f >= ans + i) hl[i] = OK; } else if (f >= L[2]) hl[h] = AMB;
  return (
    <>
      <Clock cx={480} cy={460} R={290} h={h} m={0} hour={f >= only} minute={f >= only} hl={hl} numSize={50}
        arcs={a > 0.5 ? [{ a0: 120, a1: 120 + a, color: AMB, w: 14 }] : []} />
      <Win to={L[1]}>
        <EqSplit x={950} y={240} size={66} parts={[[T`30^\circ`, wd(scene, 0, 'thirty')], [T`= 5`, five], [W('ticks'), five], [T`= 1`, wd(scene, 0, 'one')], [W('number'), wd(scene, 0, 'one')]]} />
        <Box x={950} y={430} w={860} start={wd(scene, 0, 'must')} color={AMB} size={56}>The hands must be a <b style={{ color: AMB }}>whole count of numbers</b> apart</Box>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Label x={1380} y={160} start={wd(scene, 1, 'ticks')} size={54} weight={900} color={AMB}>ticks past a number: the same?</Label>
        <Table y={270} start={L[1] + 40} times={tab} dimAt={only - 20} zeroAt={only} />
        <Chip x={1380} y={732} center start={wd(scene, 1, "o'clock")} color={OK} size={56}>only o'clock times</Chip>
      </Win>
      <Win from={L[2]}>
        <Label x={1380} y={190} start={wd(scene, 2, 'every')} size={64} weight={900} color={OK}>every o'clock works</Label>
        <Label x={1380} y={280} start={wd(scene, 2, 'both')} size={54} color={C.muted}>both hands point at a number</Label>
        <Win from={wd(scene, 2, 'count')} to={ans}>
          <div style={{ position: 'absolute', left: 1260, top: 400, width: 240, height: 240, boxSizing: 'border-box', borderRadius: '50%', border: `8px dashed ${MET}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: MET }}>?</div>
        </Win>
        <Badge x={1380} y={520} value="12" start={ans} />
        <Confetti x={1380} y={520} start={ans} seed={11} />
        <Chime start={lineEnd(scene, 3)} />
      </Win>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2].map((i) => at(scene, i));
  return (
    <>
      <Win to={L[1]}>
        <Label x={960} y={190} start={wd(scene, 0, 'big')} size={64} weight={900} color={C.muted}>The big idea</Label>
        <Box x={360} y={310} w={1200} start={wd(scene, 0, 'find')} color={VIO} size={68}><b style={{ color: VIO }}>1.</b> When does it happen?</Box>
        <Box x={360} y={480} w={1200} start={wd(scene, 0, 'check')} color={GRN} size={68}><b style={{ color: GRN }}>2.</b> Which are whole minutes?</Box>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Chip x={960} y={150} center start={wd(scene, 1, 'both')} color={AMB} size={60}>both hands on ticks</Chip>
        {[620, 1300].map((x) => <Clock key={x} cx={x} cy={490} R={200} hour={false} minute={false} numerals={false} />)}
        <Mini cx={620} cy={490} R={200} h={3} start={wd(scene, 1, 'three')} />
        <Mini cx={1300} cy={490} R={200} h={9} start={wd(scene, 1, 'nine')} />
      </Win>
      <Win from={L[2]}>
        <Mini cx={960} cy={440} R={270} h={9} start={L[2]} />
      </Win>
      <SignOff start={wd(scene, 2, 'sleep') - 14} text="Sleep well!" />
    </>
  );
};
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ticks': Ticks,
  'sol1-hour': Hour,
  'sol1-offset': Offset,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the clock at 12:07 in a ring of 60 bright ticks.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="e" style={{ color: RED }}>Every</span>, 'Single', 'Minute']}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <Clock cx={315} cy={300} R={285} m={7} lit={60} litColor={AMB} numSize={56} />
    </div>
  </ThumbFrame>
);
