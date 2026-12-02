import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-lowest-two-highest-seven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const VIO = C.violet;
const AMB = '#f5a524';
const AMBT = '#c47f00';
const OK = C.green;
const RED = C.red;
const GREY = '#b7bdca';
const NEU = '#e8eaf1';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` of line i (+off). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [t, fr] of ws) {
    if (t === word) {
      if (seen++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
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
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The empty answer box that later holds a number. */
const Box: React.FC<{ val: string; at: number; size: number; start?: number }> = ({ val, at: a, size, start = 0 }) => {
  const f = useCurrentFrame();
  const filled = f >= a;
  const p = filled ? pop(f, a) : 1;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: size * 2.2, height: size * 1.4, boxSizing: 'border-box', borderRadius: 20, border: `6px ${filled ? 'solid' : 'dashed'} ${filled ? OK : '#aab0c0'}`,
      background: filled ? 'rgba(33,196,93,0.12)' : '#fff', opacity: ease(f, start, 8), transform: `scale(${Math.min(1.1, p)})` }}>
      {filled && <span style={{ fontSize: size, fontWeight: 900, color: OK }}>{val}</span>}
    </span>
  );
};

/** Small calendar card for the 365 days. */
const Cal: React.FC<{ n: string; size?: number }> = ({ n, size = 64 }) => (
  <span style={{ display: 'inline-flex', flexDirection: 'column', width: size * 3.2, height: size * 2, boxSizing: 'border-box', border: '5px solid #cfd4e2', borderRadius: 18, overflow: 'hidden', background: '#fff', verticalAlign: 'middle' }}>
    <span style={{ height: size * 0.5, background: RED }} />
    <span style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.ink }}>{n}</span>
  </span>
);

// ---------- tiles and the code strip ----------
type Kind = 'two' | 'seven' | 'mid' | 'q' | 'plain' | 'slot' | 'ban';
type TS = { t: string; k: Kind };
const KC: Record<Kind, { bg: string; bd: string; fg: string }> = {
  two: { bg: 'rgba(12,194,129,0.16)', bd: TEAL, fg: TEAL },
  seven: { bg: 'rgba(123,97,255,0.16)', bd: VIO, fg: VIO },
  mid: { bg: 'rgba(245,165,36,0.20)', bd: AMB, fg: AMBT },
  q: { bg: 'rgba(123,97,255,0.10)', bd: '#b9aaff', fg: VIO },
  plain: { bg: NEU, bd: '#cfd4e2', fg: C.ink },
  slot: { bg: '#fafbfd', bd: '#d5d9e4', fg: C.ink },
  ban: { bg: '#eceef3', bd: '#d3d7e0', fg: GREY },
};
const TILE = 150, TG = 20;
const stripW = (n: number, sc: number) => (n * TILE + (n - 1) * TG) * sc;
const sl = (t: string): TS => ({ t, k: t === '2' ? 'two' : t === '7' ? 'seven' : 'mid' });
const SLOT: TS = { t: '', k: 'slot' };
const Q: TS = { t: '?', k: 'q' };
/** A tile that shows `?` until frame `a`. */
const rev = (a: number, t: TS) => (f: number): TS => (f >= a ? t : Q);
/** Cycle through values from a to b (then the settle value). */
const cyc = (f: number, a: number, b: number, vals: string[], per = 9, off = 0) => vals[(Math.floor((f - a) / per) + off) % vals.length];

const Strip: React.FC<{ tiles: (TS | ((f: number) => TS))[]; cx: number; y: number; scale?: number; start?: number; end?: number; shimmer?: boolean }> = ({
  tiles, cx, y, scale = 1, start = 0, end = INF, shimmer = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const Wd = tiles.length * TILE + (tiles.length - 1) * TG;
  return (
    <div style={{ position: 'absolute', left: cx - (Wd * scale) / 2, top: y, width: Wd, height: TILE, display: 'flex', gap: TG, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {tiles.map((spec, i) => {
        const s = typeof spec === 'function' ? spec(f) : spec;
        const c = KC[s.k];
        const glow = shimmer && s.k === 'q' ? 8 + 10 * Math.sin(f / 6 + i) : 0;
        return (
          <div key={i} style={{ width: TILE, height: TILE, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900,
            background: c.bg, color: c.fg, border: `6px ${s.k === 'slot' ? 'dashed' : 'solid'} ${c.bd}`, boxShadow: s.k === 'q' ? `0 0 ${glow}px ${VIO}` : 'none' }}>
            {s.t}
          </div>
        );
      })}
    </div>
  );
};

/** Red line across a strip (for "this code is not allowed"). */
const StripStrike: React.FC<{ cx: number; y: number; n: number; scale: number; start: number }> = ({ cx, y, n, scale, start }) => (
  <Strike x={cx - stripW(n, scale) / 2 - 8} y={y + (TILE * scale) / 2 - 5} w={stripW(n, scale) + 16} start={start} />
);

// ---------- the 0-9 digit row ----------
const DigitRow: React.FC<{ cx: number; y: number; size?: number; gap?: number; start?: number; end?: number; kind: (f: number, d: number) => Kind; struck?: (d: number) => number; digits?: number[] }> = ({
  cx, y, size = 100, gap = 12, start = 0, end = INF, kind, struck = () => INF, digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const Wd = digits.length * size + (digits.length - 1) * gap;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {digits.map((d, i) => {
        const c = KC[kind(f, d)];
        const left = cx - Wd / 2 + i * (size + gap);
        return (
          <div key={d}>
            <div style={{ position: 'absolute', left, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.64, fontWeight: 900, background: c.bg, color: c.fg, border: `6px solid ${c.bd}` }}>{d}</div>
            {f >= struck(d) && <div style={{ position: 'absolute', left: left - 6, top: y + size / 2 - 5, width: (size + 12) * ease(f, struck(d), 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-22deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};
const dcx = (cx: number, size: number, gap: number, d: number, n = 10) => cx - (n * size + (n - 1) * gap) / 2 + d * (size + gap) + size / 2;

// ---------- question card and the five choice chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 110, y = 250, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A code has {mk(m1, '4 digits from 0 to 9')}, like {mk(m2, '0527')}. How many codes have {mk(m3, 'smallest digit exactly 2')} and {mk(m4, 'largest digit exactly 7')}?
    </div>
  );
};
const CHOICES = ['46', '256', '302', '671', '1040'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the three case cards (Solution 1) ----------
const CaseCards: React.FC<{ active?: number; start?: number; vals: [number, number, number]; y?: number }> = ({ active = -1, start = 0, vals, y = 675 }) => {
  const f = useCurrentFrame();
  const names = ['2 middle', '1 middle', '0 middle'];
  const nums = ['192', '96', '14'];
  return (
    <>
      {names.map((n, i) => {
        const on = active === i;
        const shown = f >= vals[i];
        return (
          <div key={i} style={{ position: 'absolute', left: 110 + i * 580, top: y, width: 540, height: 140, boxSizing: 'border-box', background: '#fff', borderRadius: 26, border: `${on ? 7 : 4}px solid ${on ? TEAL : C.line}`, boxShadow: on ? '0 8px 28px rgba(12,194,129,0.22)' : '0 4px 14px rgba(30,40,80,0.06)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', opacity: ease(f, start, 10) }}>
            <span style={{ fontSize: 50, fontWeight: 800, color: C.ink }}>{n}</span>
            <span style={{ fontSize: 80, fontWeight: 900, color: OK, opacity: ease(f, vals[i], 8), transform: `scale(${shown ? Math.min(1.1, pop(f, vals[i])) : 0.8})` }}>{shown ? nums[i] : ''}</span>
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = wd(scene, 0, 'more');
  const yr = wd(scene, 0, 'year');
  const SZ = 100, GP = 12;
  const kind = (_f: number, d: number): Kind => (d === 2 && f >= wd(scene, 0, 'two') ? 'two' : d === 7 && f >= wd(scene, 0, 'seven') ? 'seven' : 'plain');
  return (
    <>
      <Strip tiles={[Q, Q, Q, Q]} cx={960} y={215} shimmer />
      <DigitRow cx={960} y={440} size={SZ} gap={GP} start={wd(scene, 0, 'smallest') - 6} kind={kind} />
      <Label x={dcx(960, SZ, GP, 2)} y={560} start={wd(scene, 0, 'smallest')} color={TEAL} size={52} weight={900}>smallest</Label>
      <Label x={dcx(960, SZ, GP, 7)} y={560} start={wd(scene, 0, 'largest')} color={VIO} size={52} weight={900}>largest</Label>
      <div style={{ position: 'absolute', left: 960, top: 660, transform: `translateX(-50%) scale(${f >= g ? pop(f, g) : 0})`, opacity: ease(f, g, 8), display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 999, padding: '10px 40px', fontSize: 58, fontWeight: 900, color: VIO, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
        <span>More codes than</span>
        <span style={{ opacity: ease(f, yr, 8), transform: `scale(${f >= yr ? Math.min(1.1, pop(f, yr)) : 0.7})`, display: 'inline-flex' }}><Cal n="365" /></span>
        <span>days?</span>
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [wd(scene, 3, 'forty-six'), wd(scene, 3, 'two'), wd(scene, 3, 'three'), wd(scene, 3, 'six'), wd(scene, 3, 'thousand')];
  const k = ease(f, 0, 24);
  const z = wd(scene, 1, 'zero', 1);
  const tiles = [rev(z, { t: '0', k: 'plain' }), rev(wd(scene, 1, 'five'), { t: '5', k: 'mid' }), rev(wd(scene, 1, 'two', 0, 0), { t: '2', k: 'two' }), rev(wd(scene, 1, 'seven'), { t: '7', k: 'seven' })];
  return (
    <>
      <Strip tiles={k < 1 ? [Q, Q, Q, Q] : tiles} cx={960} y={215 - 85 * k} scale={1 - 0.4 * k} shimmer={k < 1} />
      <QCard y={250} w={1700} sz={50} m1={wd(scene, 1, 'four')} m2={z} m3={wd(scene, 2, 'smallest')} m4={wd(scene, 2, 'largest')} />
      <ChoiceRow x={150} y={510} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const SZ = 110, GP = 14, CX = 960;
  const t2 = wd(scene, 0, 'two'), t7 = wd(scene, 0, 'seven');
  const ban = [0, 1, 8, 9].map((d, i) => wd(scene, 1, ['zero', 'one', 'eight', 'nine'][i]));
  const free = [3, 4, 5, 6].map((d, i) => wd(scene, 1, ['three', 'four', 'five', 'six'][i]));
  const kind = (f: number, d: number): Kind => {
    if (d === 2) return f >= t2 ? 'two' : 'plain';
    if (d === 7) return f >= t7 ? 'seven' : 'plain';
    if ([0, 1, 8, 9].includes(d)) return f >= ban[[0, 1, 8, 9].indexOf(d)] ? 'ban' : 'plain';
    return f >= free[d - 3] ? 'mid' : 'plain';
  };
  const left = (d: number) => dcx(CX, SZ, GP, d) - SZ / 2;
  const bandOn = wd(scene, 0, 'between');
  return (
    <>
      <BandBox left={left(2) - 14} right={left(7) + SZ + 14} y={340 - 20} h={SZ + 40} start={bandOn} />
      <DigitRow cx={CX} y={340} size={SZ} gap={GP} kind={kind} struck={(d) => (d === 0 ? ban[0] + 6 : d === 1 ? ban[1] + 6 : d === 8 ? ban[2] + 6 : d === 9 ? ban[3] + 6 : INF)} />
      <Chip x={dcx(CX, SZ, GP, 2)} y={225} center start={wd(scene, 0, 'two', 1)} color={TEAL} size={50}>must appear!</Chip>
      <Chip x={dcx(CX, SZ, GP, 7)} y={225} center start={wd(scene, 0, 'seven', 1)} color={VIO} size={50}>must appear!</Chip>
      <Label x={(dcx(CX, SZ, GP, 0) + dcx(CX, SZ, GP, 1)) / 2} y={500} start={wd(scene, 1, 'banned')} color={RED} size={52} weight={900}>banned</Label>
      <Label x={(dcx(CX, SZ, GP, 8) + dcx(CX, SZ, GP, 9)) / 2} y={500} start={wd(scene, 1, 'banned')} color={RED} size={52} weight={900}>banned</Label>
      <Label x={(dcx(CX, SZ, GP, 3) + dcx(CX, SZ, GP, 6)) / 2} y={500} start={wd(scene, 1, 'free')} color={AMBT} size={52} weight={900}>free to use</Label>
    </>
  );
};
const BandBox: React.FC<{ left: number; right: number; y: number; h: number; start: number }> = ({ left, right, y, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 18);
  return <div style={{ position: 'absolute', left, top: y, width: (right - left) * p, height: h, borderRadius: 30, border: `6px solid ${TEAL}`, background: 'rgba(12,194,129,0.10)', overflow: 'hidden' }} />;
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={480} size={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SIZE_S = 0.8;
const S1: SceneComponent = ({ scene }) => {
  const nums = [3, 4, 5, 6];
  const at4 = [wd(scene, 0, 'three'), wd(scene, 0, 'four'), wd(scene, 0, 'five'), wd(scene, 0, 'six')];
  return (
    <>
      <Strip tiles={nums.map((n, i) => rev(at4[i], { t: String(n), k: 'mid' }))} cx={960} y={150} />
      <Label x={960} y={335} start={wd(scene, 0, 'middle')} color={AMBT} size={64} weight={900}>middle digits</Label>
      <Label x={960} y={470} start={wd(scene, 0, 'sort')} size={52} color={C.muted}>sort codes by how many middle digits they have</Label>
      <CaseCards start={wd(scene, 0, 'sort')} vals={[INF, INF, INF]} y={640} />
    </>
  );
};

/** hop index: which of n slots at frame f (steps of `per` frames from a). */
const hop = (f: number, a: number, per: number, n: number) => Math.max(0, Math.min(n - 1, Math.floor((f - a) / per)));

const Two: SceneComponent = ({ scene }) => {
  const SC = SIZE_S, CX = 960, Y = 135;
  const m = wd(scene, 0, 'middle');
  const two0 = wd(scene, 0, 'two', 1), sev0 = wd(scene, 0, 'seven');
  const A0 = wd(scene, 1, 'two'), P = 12;
  const A1 = A0 + 4 * P;
  const B0 = wd(scene, 1, 'seven');
  const B1 = B0 + 3 * P;
  const C0 = wd(scene, 1, 'four', 1); // settle
  const cy0 = wd(scene, 2, 'each'), cy1 = wd(scene, 2, 'sixteen');
  const tile = (k: number) => (f: number): TS => {
    if (f < m) return SLOT;
    if (f < A0 - 2) { // line 1 setup: M M, then the 2 and the 7
      if (k === 0) return f >= two0 ? sl('2') : SLOT;
      if (k === 1) return f >= sev0 ? sl('7') : SLOT;
      return { t: 'M', k: 'mid' };
    }
    if (f < A1) return k === hop(f, A0, P, 4) ? sl('2') : SLOT;
    if (f < B0 - 2) return k === 0 ? sl('2') : SLOT;
    if (f < B1 + P - 4) return k === 0 ? sl('2') : k === 1 + hop(f, B0, P, 3) ? sl('7') : SLOT;
    if (f < C0 - 3) return k === 0 ? sl('2') : k === 1 ? sl('7') : SLOT;
    if (k === 0) return sl('2');
    if (k === 1) return sl('7');
    if (f >= cy0 && f < cy1) return { t: cyc(f, cy0, cy1, ['3', '4', '5', '6'], 9, k), k: 'mid' };
    return { t: 'M', k: 'mid' };
  };
  const labelY = Y + 150 * SC + 8;
  const hopLabel = (k: number, land: number, end: number, color: string, text: string) => (
    <Label key={`${k}-${text}-${land}`} x={CX - stripW(4, SC) / 2 + k * (TILE + TG) * SC + (TILE * SC) / 2} y={labelY} start={land} end={end} size={52} color={color} weight={900}>{text}</Label>
  );
  return (
    <>
      <Strip tiles={[0, 1, 2, 3].map(tile)} cx={CX} y={Y} scale={SC} />
      <Label x={960} y={labelY + 62} start={m + 8} end={A0 - 2} size={48} color={C.muted}>M = a middle digit (3 to 6)</Label>
      {[0, 1, 2, 3].map((k) => hopLabel(k, A0 + k * P + 2, B0 - 6, TEAL, String(k + 1)))}
      {[1, 2, 3].map((k) => hopLabel(k, B0 + (k - 1) * P + 2, C0 - 4, VIO, String(k)))}
      <Label x={CX - stripW(4, SC) / 2 + 2 * (TILE + TG) * SC + (TILE * SC) / 2} y={labelY} start={wd(scene, 2, 'four')} end={cy1 + 40} size={52} color={AMBT} weight={900}>4</Label>
      <Label x={CX - stripW(4, SC) / 2 + 3 * (TILE + TG) * SC + (TILE * SC) / 2} y={labelY} start={wd(scene, 2, 'four', 1)} end={cy1 + 40} size={52} color={AMBT} weight={900}>4</Label>
      <EqSplit x={200} y={340} parts={[[T`4 \times`, wd(scene, 1, 'four', 1)], [T`3 =`, wd(scene, 1, 'three', 1)], [T`12`, wd(scene, 1, 'twelve')]]} />
      <Label x={640} y={352} center={false} start={wd(scene, 1, 'four', 1)} size={48} color={C.muted}>spot for the 2 × spot for the 7</Label>
      <EqSplit x={200} y={435} parts={[[T`4 \times`, wd(scene, 2, 'four')], [T`4 =`, wd(scene, 2, 'four', 1)], [T`16`, wd(scene, 2, 'sixteen')]]} />
      <Label x={640} y={447} center={false} start={wd(scene, 2, 'four', 1)} size={48} color={C.muted}>each spot has 4 digits to pick</Label>
      <EqSplit x={200} y={535} size={72} parts={[[T`12 \times`, wd(scene, 3, 'twelve')], [T`16 =`, wd(scene, 3, 'sixteen')], [T`192`, wd(scene, 3, 'ninety-two')]]} lastColor={OK} />
      <CaseCards active={0} vals={[wd(scene, 3, 'ninety-two'), INF, INF]} />
    </>
  );
};

const One: SceneComponent = ({ scene }) => {
  const SC = SIZE_S, CX = 960, Y = 135;
  const mid = wd(scene, 0, 'middle');
  const H0 = wd(scene, 0, 'its'), P = 9;
  const V0 = wd(scene, 0, 'value'), V1 = wd(scene, 0, 'ways', 1);
  const fl0 = wd(scene, 1, 'hold'), fl1 = wd(scene, 1, 'eight');
  const slotOf = (f: number) => (f < H0 ? 0 : f < H0 + 4 * P ? hop(f, H0, P, 4) : 1);
  const tile = (k: number) => (f: number): TS => {
    if (f < mid) return SLOT;
    if (k === slotOf(f)) {
      if (f >= V0 && f < V1) return { t: cyc(f, V0, V1, ['3', '4', '5', '6'], 8), k: 'mid' };
      return { t: 'M', k: 'mid' };
    }
    if (f >= fl0 && f < fl1) {
      const a = cyc(f, fl0, fl1, ['2', '7'], 10, k);
      return sl(a);
    }
    if (f >= fl1) return sl(k === 2 ? '7' : '2');
    return SLOT;
  };
  const labelY = Y + 150 * SC + 8;
  const lx = (k: number) => CX - stripW(4, SC) / 2 + k * (TILE + TG) * SC + (TILE * SC) / 2;
  const s222 = wd(scene, 2, 'two'), s777 = wd(scene, 2, 'seven', 1);
  return (
    <>
      <Strip tiles={[0, 1, 2, 3].map(tile)} cx={CX} y={Y} scale={SC} />
      {[0, 1, 2, 3].map((k) => (
        <Label key={k} x={lx(k)} y={labelY} start={H0 + k * P + 2} end={wd(scene, 0, 'its', 1)} size={52} color={AMBT} weight={900}>{String(k + 1)}</Label>
      ))}
      <EqSplit x={200} y={320} parts={[[T`4 \times`, wd(scene, 0, 'four')], [T`4 =`, wd(scene, 0, 'four', 1)], [T`16`, wd(scene, 0, 'sixteen')]]} />
      <Label x={620} y={332} center={false} start={wd(scene, 0, 'four')} size={48} color={C.muted}>spots × digit values</Label>
      <EqSplit x={200} y={400} parts={[[T`2 \times`, wd(scene, 1, 'two')], [T`2 \times`, wd(scene, 1, 'two', 1)], [T`2 =`, wd(scene, 1, 'two', 2)], [T`8`, wd(scene, 1, 'eight')]]} />
      <Label x={760} y={412} center={false} start={wd(scene, 1, 'two')} size={48} color={C.muted}>each spot: 2 or 7</Label>
      <EqSplit x={200} y={480} parts={[[T`8 -`, wd(scene, 2, 'eight')], [T`2 =`, wd(scene, 2, 'two', 3)], [T`6`, wd(scene, 2, 'six')]]} />
      {/* two struck strips */}
      <Strip tiles={[sl('2'), sl('2'), sl('2')]} cx={1330} y={320} scale={0.5} start={s222} />
      <StripStrike cx={1330} y={320} n={3} scale={0.5} start={wd(scene, 2, 'no')} />
      <Label x={1330} y={415} start={wd(scene, 2, 'seven')} size={52} color={RED} weight={900}>no 7</Label>
      <Strip tiles={[sl('7'), sl('7'), sl('7')]} cx={1650} y={320} scale={0.5} start={s777} />
      <StripStrike cx={1650} y={320} n={3} scale={0.5} start={wd(scene, 2, 'no', 1)} />
      <Label x={1650} y={415} start={wd(scene, 2, 'no', 1)} size={52} color={RED} weight={900}>no 2</Label>
      <EqSplit x={200} y={560} size={72} parts={[[T`16 \times`, wd(scene, 3, 'sixteen')], [T`6 =`, wd(scene, 3, 'six')], [T`96`, wd(scene, 3, 'ninety-six')]]} lastColor={OK} />
      <CaseCards active={1} vals={[0, wd(scene, 3, 'ninety-six'), INF]} />
    </>
  );
};

const Zero: SceneComponent = ({ scene }) => {
  const SC = SIZE_S, CX = 960, Y = 135;
  const fl0 = wd(scene, 0, 'every'), fl1 = wd(scene, 0, 'sixteen');
  const FIN = ['2', '7', '7', '2'];
  const tile = (k: number) => (f: number): TS => {
    if (f < fl0) return SLOT;
    if (f < fl1) return sl(cyc(f, fl0, fl1, ['2', '7'], 10, k));
    return sl(FIN[k]);
  };
  const s2 = wd(scene, 1, 'twos'), s7 = wd(scene, 1, 'sevens');
  return (
    <>
      <Label x={960} y={290} start={wd(scene, 0, 'middle')} end={fl0} size={50} color={C.muted}>no middle digits at all</Label>
      <Strip tiles={[0, 1, 2, 3].map(tile)} cx={CX} y={Y} scale={SC} />
      <EqSplit x={200} y={340} parts={[[T`2^4 =`, wd(scene, 0, 'two', 1)], [T`16`, wd(scene, 0, 'sixteen')]]} />
      <Label x={560} y={352} center={false} start={wd(scene, 0, 'two', 1)} size={48} color={C.muted}>4 spots, 2 digits each</Label>
      <Strip tiles={[sl('2'), sl('2'), sl('2'), sl('2')]} cx={1250} y={340} scale={0.5} start={s2} />
      <StripStrike cx={1250} y={340} n={4} scale={0.5} start={s2 + 14} />
      <Label x={1250} y={435} start={s2 + 14} size={52} color={RED} weight={900}>no 7</Label>
      <Strip tiles={[sl('7'), sl('7'), sl('7'), sl('7')]} cx={1640} y={340} scale={0.5} start={s7} />
      <StripStrike cx={1640} y={340} n={4} scale={0.5} start={s7 + 14} />
      <Label x={1640} y={435} start={s7 + 14} size={52} color={RED} weight={900}>no 2</Label>
      <EqSplit x={200} y={500} size={72} parts={[[T`16 -`, wd(scene, 1, 'sixteen')], [T`2 =`, wd(scene, 1, 'two')], [T`14`, wd(scene, 1, 'fourteen')]]} lastColor={OK} />
      <CaseCards active={2} vals={[0, 0, wd(scene, 1, 'fourteen')]} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const SZ = 88;
  return (
    <>
      <EqSplit x={960} y={150} center size={SZ} parts={[
        [T`192 +`, wd(scene, 0, 'ninety-two')], [T`96 +`, wd(scene, 0, 'ninety-six')], [T`14 =`, wd(scene, 0, 'fourteen')],
        [<Box key="b" val="302" at={L1} size={SZ} start={wd(scene, 0, 'makes') - 6} />, wd(scene, 0, 'makes') - 6],
      ]} />
      <ChoiceRow x={150} y={355} size={56} greenAt={L1} />
      <EqSplit x={960} y={470} center size={80} parts={[[T`302 <`, wd(scene, 2, 'fewer')], [<Cal key="c" n="365" size={56} />, wd(scene, 2, 'three')]]} />
      <Chip x={1300} y={495} start={wd(scene, 2, 'fewer')} color={OK} size={52}>fewer!</Chip>
      <Label x={960} y={605} start={wd(scene, 2, 'days')} size={48} color={C.muted}>days in a year</Label>
      <CaseCards vals={[0, 0, 0]} y={690} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const D2 = [2, 3, 4, 5, 6, 7];
const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const f = useCurrentFrame();
  const lit = (d: number) => {
    if (f < L2 + 20) return true;
    if (f < L3) return d !== 2; // no 2
    if (f < L4) return true;
    if (f < L5) return d !== 7 && !(d === 2 && f >= four4 && f < wd(scene, 4, 'sixty-nine')); // no 7, then no 2 for 4^4
    return true;
  };
  const kind = (_f: number, d: number): Kind => {
    if (!lit(d)) return 'slot';
    return d === 2 ? 'two' : d === 7 ? 'seven' : 'mid';
  };
  const RXs = 980;
  const four4 = wd(scene, 4, 'four');
  const band = wd(scene, 1, 'two');
  return (
    <>
      <Win from={0} to={L6}>
        {/* L1: the two steps */}
        <Chip x={110} y={540} start={wd(scene, 0, 'two')} color={TEAL} size={54}>1) need a 2</Chip>
        <Chip x={110} y={640} start={wd(scene, 0, 'seven')} color={VIO} size={54}>2) need a 7</Chip>
        {/* band */}
        <DigitRow cx={470} y={190} size={100} gap={12} start={band} digits={D2} kind={kind} />
        <Label x={470} y={320} start={band + 6} end={L2 + 20} size={52} color={C.muted}>digits 2 to 7</Label>
        <Label x={470} y={320} start={L2 + 20} end={L3} size={52} color={C.muted}>digits 3 to 7</Label>
        <Label x={470} y={320} start={L3} end={L4} size={52} color={C.muted}>digits 2 to 7</Label>
        <Label x={470} y={320} start={L4} end={four4} size={52} color={C.muted}>digits 2 to 6</Label>
        <Label x={470} y={320} start={four4} end={wd(scene, 4, 'sixty-nine')} size={52} color={C.muted}>digits 3 to 6</Label>
        <Label x={470} y={320} start={wd(scene, 4, 'sixty-nine')} end={L5} size={52} color={C.muted}>digits 2 to 6</Label>
        <Label x={470} y={320} start={L5} end={L6} size={52} color={C.muted}>digits 2 to 7</Label>
        <Chip x={dcx(470, 100, 12, 5, 6)} y={400} center start={wd(scene, 3, 'seven') - 4} end={L5 - 6} color={RED} soft size={52}>but no 7?</Chip>
        {/* rows */}
        <EqSplit x={RXs} y={190} parts={[[T`6^4 =`, wd(scene, 1, 'six', 1)], [T`1296`, wd(scene, 1, 'ninety-six')]]} />
        <Label x={1420} y={205} center={false} start={wd(scene, 1, 'ninety-six')} size={48} color={C.muted}>6 digits, 4 spots</Label>
        <EqSplit x={RXs} y={290} parts={[[T`5^4 =`, wd(scene, 2, 'five')], [T`625`, wd(scene, 2, 'twenty-five')]]} />
        <Label x={1420} y={305} center={false} start={wd(scene, 2, 'two')} size={48} color={RED}>no 2</Label>
        <EqSplit x={RXs} y={390} parts={[[T`1296 - 625 =`, wd(scene, 2, 'twenty-five', 0, 6)], [T`671`, wd(scene, 3, 'seventy-one')]]} />
        <Label x={1620} y={405} center={false} start={wd(scene, 3, 'two')} size={48} color={TEAL}>has a 2</Label>
        <EqSplit x={RXs} y={500} parts={[[T`5^4 - 4^4 =`, wd(scene, 4, 'five')], [T`369`, wd(scene, 4, 'sixty-nine')]]} />
        <Label x={1500} y={515} center={false} start={wd(scene, 4, 'contain')} size={48} color={TEAL}>has a 2, no 7</Label>
        <Label x={RXs} y={598} center={false} start={wd(scene, 4, 'five')} size={48} color={C.muted}>5⁴: digits 2–6</Label>
        <Label x={1400} y={598} center={false} start={four4} size={48} color={C.muted}>4⁴: 3–6, no 2</Label>
        <EqSplit x={RXs} y={680} size={72} parts={[[T`671 -`, wd(scene, 5, 'seventy-one')], [T`369 =`, wd(scene, 5, 'sixty-nine')], [T`302`, wd(scene, 5, 'two')]]} lastColor={OK} />
      </Win>
      <Win from={L6 - 4}>
        <Card x={260} y={200} w={1400} h={470} start={L6 - 4} color={VIO} />
        <Label x={960} y={250} start={wd(scene, 6, 'when')} size={66} weight={900} color={VIO}>When to use it</Label>
        <Label x={960} y={380} start={wd(scene, 6, 'cases')} size={58} weight={800}>many cases to sort</Label>
        <Label x={960} y={480} start={wd(scene, 6, 'range')} size={58} weight={800} color={TEAL}>but &quot;only these digits&quot;</Label>
        <Label x={960} y={570} start={wd(scene, 6, 'fast')} size={58} weight={800} color={TEAL}>counts are quick</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const hdr = (letter: string, val: string, s: number, e: number) => (
    <Chip x={150} y={168} start={s} end={e} color={RED} size={62}>{letter}  {val}</Chip>
  );
  const strip = (tiles: (TS | ((f: number) => TS))[], cx: number, y: number, start: number) => <Strip tiles={tiles} cx={cx} y={y} scale={0.66} start={start} />;
  return (
    <>
      <Card x={100} y={140} w={1720} h={700} start={0} />
      {/* A: 46 */}
      <Win from={0} to={L(2)}>
        {hdr('A', '46', wd(scene, 0, 'forty-six'), INF)}
        <Strike x={140} y={332} w={640} start={wd(scene, 1, 'add')} color={C.ink} />
        <EqSplit x={150} y={290} size={72} parts={[[T`1296`, wd(scene, 0, 'ninety-six')], [T`-\,625`, wd(scene, 0, 'twenty-five')], [T`-\,625`, wd(scene, 0, 'twice')], [T`=\,46`, wd(scene, 0, 'forty-six')]]} />
        {strip([sl('3'), sl('4'), sl('5'), sl('6')], 370, 420, wd(scene, 1, 'fifty-six'))}
        <Label x={680} y={430} center={false} start={wd(scene, 1, 'fifty-six')} size={50}>256 codes: no 2 AND no 7</Label>
        <Label x={680} y={500} center={false} start={wd(scene, 1, 'twice')} size={50} color={RED}>thrown out twice!</Label>
        <EqSplit x={150} y={620} size={72} parts={[[T`46 +`, wd(scene, 1, 'add')], [T`256 =`, wd(scene, 1, 'back')], [T`302`, wd(scene, 1, 'two', 1)]]} lastColor={OK} />
      </Win>
      {/* B: 256 */}
      <Win from={L(2)} to={L(4)}>
        {hdr('B', '256', wd(scene, 2, 'fifty-six'), INF)}
        <EqSplit x={150} y={290} size={72} parts={[[T`256 =`, wd(scene, 2, 'fifty-six')], [T`4^4`, wd(scene, 2, 'middle')]]} />
        {strip([rev(wd(scene, 2, 'three'), sl('3')), rev(wd(scene, 2, 'three', 0, 5), sl('4')), rev(wd(scene, 2, 'to', 0, 4), sl('5')), rev(wd(scene, 2, 'six'), sl('6'))], 370, 430, wd(scene, 2, 'middle'))}
        <Chip x={720} y={455} start={wd(scene, 3, 'two')} color={RED} soft size={54}>no 2</Chip>
        <Chip x={940} y={455} start={wd(scene, 3, 'seven')} color={RED} soft size={54}>no 7</Chip>
        <Label x={1500} y={330} start={wd(scene, 3, 'not')} size={220} color={RED} weight={900}>✗</Label>
      </Win>
      {/* D: 671 */}
      <Win from={L(4)} to={L(6)}>
        {hdr('D', '671', wd(scene, 4, 'seventy-one'), INF)}
        <EqSplit x={150} y={290} size={72} parts={[[T`671 =`, wd(scene, 4, 'seventy-one')], [T`1296 - 625`, wd(scene, 4, 'removing')]]} />
        <Label x={150} y={400} center={false} start={wd(scene, 4, 'no')} size={50} color={C.muted}>removed only the codes with no 2</Label>
        {strip([rev(wd(scene, 5, 'two'), sl('2')), rev(wd(scene, 5, 'two', 1), sl('2')), rev(wd(scene, 5, 'three'), sl('3')), rev(wd(scene, 5, 'three', 1), sl('3'))], 420, 520, wd(scene, 5, 'seven'))}
        <Chip x={780} y={545} start={wd(scene, 5, 'seven')} color={RED} soft size={54}>no 7!</Chip>
      </Win>
      {/* E: 1040 */}
      <Win from={L(6)}>
        {hdr('E', '1040', wd(scene, 6, 'forty'), INF)}
        <EqSplit x={150} y={290} size={72} parts={[[T`1040 =`, wd(scene, 6, 'forty')], [T`1296 - 256`, wd(scene, 6, 'removing')]]} />
        <Chip x={150} y={400} start={wd(scene, 6, 'two')} color={RED} soft size={54}>no 2</Chip>
        <Chip x={360} y={400} start={wd(scene, 6, 'seven')} color={RED} soft size={54}>no 7</Chip>
        {strip([rev(wd(scene, 7, 'two'), sl('2')), rev(wd(scene, 7, 'two', 1), sl('2')), rev(wd(scene, 7, 'two', 2), sl('2')), rev(wd(scene, 7, 'two', 3), sl('2'))], 420, 540, wd(scene, 7, 'two'))}
        <Chip x={780} y={565} start={wd(scene, 7, 'seven')} color={RED} soft size={54}>no 7!</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const RowDigits = (scene: Scene, one: number, five: number) => (f: number, d: number): Kind => (d === 1 && f >= one ? 'two' : d === 5 && f >= five ? 'seven' : 'plain');

const Variant: SceneComponent = ({ scene }) => {
  const SZ = 100, GP = 12, CX = 960;
  const one = wd(scene, 1, 'one'), five = wd(scene, 1, 'five');
  return (
    <>
      <Chip x={60} y={140} start={0} color={TEAL} size={56}>Your turn!</Chip>
      <Strip tiles={[Q, Q, Q].map((q, i) => rev(wd(scene, 0, 'three') + i * 4, q))} cx={CX} y={150} shimmer />
      <DigitRow cx={CX} y={400} size={SZ} gap={GP} start={wd(scene, 0, 'zero')} kind={RowDigits(scene, one, five)} />
      <Label x={dcx(CX, SZ, GP, 1)} y={520} start={one} color={TEAL} size={52} weight={900}>smallest</Label>
      <Label x={dcx(CX, SZ, GP, 5)} y={520} start={five} color={VIO} size={52} weight={900}>largest</Label>
      <Chip x={CX} y={620} center start={wd(scene, 0, 'three')} color={VIO} soft size={54}>3 digits, 0 to 9</Chip>
      <Chip x={CX} y={730} center start={wd(scene, 1, 'smallest')} color={TEAL} soft size={54}>smallest exactly 1, largest exactly 5</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const SZ = 90, GP = 10;
  return (
    <>
      <Chip x={60} y={140} start={0} color={TEAL} size={52}>Your turn!</Chip>
      <Strip tiles={[Q, Q, Q]} cx={420} y={240} scale={0.9} />
      <DigitRow cx={690} y={380} size={SZ} gap={GP} kind={RowDigits(scene, 0, 0)} />
      <Chip x={60} y={520} start={0} color={VIO} soft size={52}>3 digits, 0 to 9</Chip>
      <Chip x={60} y={630} start={0} color={TEAL} soft size={52}>smallest exactly 1, largest exactly 5</Chip>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L3 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const L4 = at(scene, 4);
  return (
    <>
      {/* L1: middle digits */}
      <Win from={0} to={L1}>
        <Strip tiles={[rev(wd(scene, 0, 'two'), { t: '2', k: 'mid' }), rev(wd(scene, 0, 'three'), { t: '3', k: 'mid' }), rev(wd(scene, 0, 'four'), { t: '4', k: 'mid' })]} cx={960} y={190} />
        <Label x={960} y={370} start={wd(scene, 0, 'middle')} size={62} color={AMBT} weight={900}>middle digits</Label>
        <Chip x={960} y={500} center start={wd(scene, 0, 'with')} color={VIO} soft size={54}>3 spots: at most 1 middle digit</Chip>
      </Win>
      {/* L2-L3 */}
      <Win from={L1} to={L3}>
        <Cols scene={scene} />
        <Strip tiles={[{ t: '1', k: 'two' }, { t: '5', k: 'seven' }, { t: 'M', k: 'mid' }]} cx={960} y={400} scale={0.5} start={wd(scene, 1, 'middle')} end={L3} />
        <EqSplit x={200} y={500} parts={[[T`2^3 =`, wd(scene, 2, 'two')], [T`8`, wd(scene, 2, 'eight')]]} />
        <EqSplit x={200} y={595} parts={[[T`8 -`, wd(scene, 2, 'minus')], [T`2 =`, wd(scene, 2, 'two', 1)], [T`6`, wd(scene, 2, 'six')]]} />
        <Strip tiles={[sl('1'), sl('1'), sl('1')].map((t) => ({ t: t.t, k: 'two' as Kind }))} cx={1260} y={500} scale={0.5} start={wd(scene, 2, 'minus')} />
        <StripStrike cx={1260} y={500} n={3} scale={0.5} start={wd(scene, 2, 'minus', 0, 8)} />
        <Label x={1260} y={595} start={wd(scene, 2, 'minus', 0, 8)} size={52} color={RED} weight={900}>no 5</Label>
        <Strip tiles={[{ t: '5', k: 'seven' }, { t: '5', k: 'seven' }, { t: '5', k: 'seven' }]} cx={1620} y={500} scale={0.5} start={wd(scene, 2, 'two', 1)} />
        <StripStrike cx={1620} y={500} n={3} scale={0.5} start={wd(scene, 2, 'two', 1, 8)} />
        <Label x={1620} y={595} start={wd(scene, 2, 'two', 1, 8)} size={52} color={RED} weight={900}>no 1</Label>
      </Win>
      {/* L4-L5 */}
      <Win from={L3}>
        <EqSplit x={960} y={230} center size={96} parts={[
          [T`18 +`, wd(scene, 3, 'eighteen')], [T`6 =`, wd(scene, 3, 'six')],
          [<Box key="b" val="24" at={L4} size={96} start={wd(scene, 3, 'makes') - 6} />, wd(scene, 3, 'makes') - 6],
        ]} />
        <Confetti x={960} y={520} start={end} seed={7} />
        <Badge x={960} y={520} value="24" start={end} />
        <Label x={960} y={680} start={end} size={64} weight={900} color={OK}>24 codes</Label>
      </Win>
      <Chime start={end} />
    </>
  );
};

/** L1-L2 of the variant answer: 3 x 2 x 3 = 18, each factor labelled. */
const Cols: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const items: { big: string; label?: string; at: number; lat: number }[] = [
    { big: '3', label: 'spots for the 1', at: wd(scene, 1, 'three'), lat: wd(scene, 1, 'three') },
    { big: '2', label: 'spots for the 5', at: wd(scene, 1, 'two'), lat: wd(scene, 1, 'two') },
    { big: '3', label: 'values for the middle', at: wd(scene, 1, 'three', 1), lat: wd(scene, 1, 'three', 1) },
  ];
  return (
    <div style={{ position: 'absolute', left: 130, top: 150, display: 'flex', alignItems: 'flex-start', gap: 20 }}>
      {items.map((it, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 20 }}>
          <div style={{ width: 360, textAlign: 'center', opacity: ease(f, it.at, 8), transform: `translateY(${(1 - ease(f, it.at, 10)) * 14}px)` }}>
            <div style={{ fontSize: 90, fontWeight: 900 }}>{it.big}</div>
            <div style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.15, color: C.muted }}>{it.label}</div>
          </div>
          <div style={{ fontSize: 90, fontWeight: 900, opacity: ease(f, items[Math.min(2, i + 1)].at, 8) }}>{i < 2 ? '×' : '='}</div>
        </div>
      ))}
      <div style={{ fontSize: 100, fontWeight: 900, color: OK, opacity: ease(f, wd(scene, 1, 'eighteen'), 8), transform: `scale(${f >= wd(scene, 1, 'eighteen') ? Math.min(1.1, pop(f, wd(scene, 1, 'eighteen'))) : 0.8})` }}>18</div>
    </div>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Card x={210} y={190} w={1500} h={520} start={0} color={VIO} />
      <Win from={0} to={L2}>
        <Label x={960} y={250} start={wd(scene, 0, 'exact')} size={70} weight={900}>Exact smallest + exact largest</Label>
        <Label x={960} y={380} start={wd(scene, 0, 'stay')} size={64} weight={900} color={TEAL}>stay in the range</Label>
        <Label x={960} y={500} start={wd(scene, 0, 'touch')} size={64} weight={900} color={VIO}>AND touch both ends</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Label x={960} y={250} start={wd(scene, 1, 'count')} size={66} weight={900} color={TEAL}>Count the range</Label>
        <Label x={960} y={380} start={wd(scene, 1, 'remove')} size={64} weight={900}>remove codes missing an end</Label>
        <Label x={960} y={500} start={wd(scene, 1, 'never')} size={64} weight={900} color={RED}>never remove one twice</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy cracking!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': S1,
  'sol1-two': Two,
  'sol1-one': One,
  'sol1-zero': Zero,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): four ? tiles over the 0-9 row with 2 and 7 ringed. No answer, no choices.
export const Thumb: React.FC = () => {
  const SZ = 58, GP = 4;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['More Than', <span key="u" style={{ color: RED }}>365?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
        <div style={{ display: 'flex', gap: 14 }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ width: 140, height: 170, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, background: KC.q.bg, color: VIO, border: `7px solid ${VIO}`, boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }}>?</div>
          ))}
        </div>
        <div style={{ position: 'relative', display: 'flex', gap: GP }}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
            const k: Kind = d === 2 ? 'two' : d === 7 ? 'seven' : 'plain';
            const c = KC[k];
            const big = d === 2 || d === 7;
            return (
              <div key={d} style={{ position: 'relative', width: SZ, height: big ? 76 : SZ, marginTop: big ? 0 : 9, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: big ? 52 : 36, fontWeight: 900, background: c.bg, color: c.fg, border: `${big ? 7 : 4}px solid ${c.bd}` }}>
                {d}
                {big && <div style={{ position: 'absolute', top: 92, left: '50%', transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: c.fg, whiteSpace: 'nowrap' }}>{d === 2 ? 'smallest' : 'largest'}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
