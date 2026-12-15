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

export const SLUG = '2026-12-14-card-pairs-odd-sums';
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
const NEU = '#e8eaf1';
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.16)';
const GD = '#079a65';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of `word` in line i (words.json, whisper-aligned). */
const w = (s: Scene, i: number, word: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [t, f] of ws) {
    if (t === word) {
      if (seen++ === nth) return s.lines[i].from + f;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- generic blocks ----------
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; wd?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, wd, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wd, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: wd ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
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
/** Parts of one row on a baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = (from <= 0 ? 1 : ease(f, from, 10)) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w: ww, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: ww * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%' }} />;
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w: ww, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: ww, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const BigBadge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, background: OK, color: '#fff', borderRadius: 999, padding: '14px 70px', fontSize: 120, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {children}
    </div>
  );
};

// ---------- cards ----------
type Mode = 'neu' | 'odd' | 'even';
const modeOf = (n: number, col: number, f: number): Mode => (f < col ? 'neu' : n % 2 ? 'odd' : 'even');
const CSTY: Record<Mode, { bg: string; bd: string; fg: string }> = {
  neu: { bg: '#fff', bd: '#cfd4e2', fg: C.ink },
  odd: { bg: VT, bd: VIO, fg: VIO },
  even: { bg: GT, bd: GRN, fg: GD },
};
const CW = 72, CH = 88;
const PCard: React.FC<{ n: number; x: number; y: number; to?: [number, number]; t0?: number; dur?: number; col?: number; start?: number; end?: number; cw?: number; ch?: number; glow?: boolean; dim?: number; blank?: boolean }> = ({
  n, x, y, to, t0 = INF, dur = 22, col = INF, start = 0, end = INF, cw = CW, ch = CH, glow = false, dim = 1, blank = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = to ? ease(f, t0, dur) : 0;
  const px = to ? x + (to[0] - x) * p : x;
  const py = to ? y + (to[1] - y) * p : y;
  const s = CSTY[modeOf(n, col, f)];
  const o = (start <= 0 ? 1 : ease(f, start, 8)) * (1 - ease(f, end - 7, 7)) * dim;
  const g = glow ? 14 + 10 * Math.sin(f / 5) : 0;
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: cw, height: ch, boxSizing: 'border-box', borderRadius: 12, background: s.bg, border: `4px solid ${glow ? AMB : s.bd}`, color: s.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, letterSpacing: cw < 70 ? -2 : 0, opacity: o, boxShadow: glow ? `0 0 ${g}px ${AMB}` : '0 3px 8px rgba(30,40,80,0.10)' }}>
      {blank ? '' : n}
    </div>
  );
};

const TRW = 166, TRH = 104, STEP = 178;
const trX = (k: number, n = 10) => (1920 - (n * TRW + (n - 1) * 12)) / 2 + k * STEP;
const TBox: React.FC<{ x: number; y: number; start?: number; end?: number; hot?: boolean }> = ({ x, y, start = 0, end = INF, hot = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: TRW, height: TRH, boxSizing: 'border-box', borderRadius: 22, background: 'rgba(255,255,255,0.7)', border: `4px solid ${hot ? AMB : '#dfe3ee'}`, opacity: (start <= 0 ? 1 : ease(f, start, 8)) * (1 - ease(f, end - 7, 7)) }} />;
};

type Kind = 'q' | 'odd' | 'even' | 'qodd';
const SumChip: React.FC<{ x: number; y: number; kind: Kind; at: number; end?: number }> = ({ x, y, kind, at: a, end = INF }) => {
  const f = useCurrentFrame();
  if (f < a || f >= end) return null;
  const st: Record<Kind, { bg: string; fg: string; bd: string; t: string }> = {
    q: { bg: '#fff', fg: MET, bd: '#cfd4e2', t: 'sum ?' },
    qodd: { bg: '#fff', fg: AMB, bd: AMB, t: 'odd?' },
    odd: { bg: AMB, fg: '#fff', bd: AMB, t: 'odd' },
    even: { bg: '#d5dae6', fg: C.ink, bd: '#d5dae6', t: 'even' },
  };
  const s = st[kind];
  return (
    <div style={{ position: 'absolute', left: x + 5, top: y, width: TRW - 10, height: 60, boxSizing: 'border-box', borderRadius: 999, background: s.bg, color: s.fg, border: `4px solid ${s.bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${Math.min(1.1, pop(f, a))})`, opacity: ease(f, a, 6) * (1 - ease(f, end - 7, 7)) }}>
      {s.t}
    </div>
  );
};

/** A tray with its two cards (and optional sum chips). */
const Tray: React.FC<{ x: number; y: number; a: number; b: number; start?: number; end?: number; col?: number; hot?: boolean; chips?: [Kind, number, number?][]; dim?: number; blank?: boolean }> = ({
  x, y, a, b, start = 0, end = INF, col = INF, hot = false, chips = [], dim = 1, blank = false,
}) => (
  <>
    <TBox x={x} y={y} start={start} end={end} hot={hot} />
    <PCard n={a} x={x + 8} y={y + 8} start={start} end={end} col={col} dim={dim} blank={blank} />
    <PCard n={b} x={x + 86} y={y + 8} start={start} end={end} col={col} dim={dim} blank={blank} />
    {chips.map(([kd, at0, e0], i) => <SumChip key={i} x={x} y={y + TRH + 8} kind={kd} at={at0} end={Math.min(end, e0 ?? INF)} />)}
  </>
);

/** A row of 20 (or n) cards, small enough to sit above the stage. */
const SW = 64, SH = 80, SS = 68;
const Strip: React.FC<{ y: number; n?: number; x0?: number; col?: number; start?: number; end?: number }> = ({ y, n = 20, x0, col = INF, start = 0, end = INF }) => {
  const xs = x0 ?? (1920 - n * SS) / 2;
  return (
    <>
      {Array.from({ length: n }, (_, i) => <PCard key={i} n={i + 1} x={xs + i * SS} y={y} cw={SW} ch={SH} col={col} start={start} end={end} />)}
    </>
  );
};

const PAIRS1: [number, number][] = [[3, 8], [12, 5], [7, 9], [20, 1], [14, 11], [2, 17], [6, 15], [10, 19], [4, 13], [16, 18]];
const PAIRS2: [number, number][] = [[5, 14], [9, 2], [17, 6], [1, 19], [8, 20], [3, 12], [11, 16], [4, 15], [7, 18], [10, 13]];
const PAIRS14: [number, number][] = [[3, 8], [12, 5], [7, 9], [14, 1], [2, 11], [6, 13], [10, 4]];
const PURP: [number, number][] = [[1, 3], [5, 7], [9, 11], [13, 15], [17, 19]];
const TEAL: [number, number][] = [[2, 4], [6, 8], [10, 12], [14, 16], [18, 20]];
const ZERO_SET: [number, number][] = [...PURP, ...TEAL];
const MIXED: [number, number][] = Array.from({ length: 10 }, (_, k) => [2 * k + 1, 2 * k + 2]);
const SEQ21: [number, number][] = Array.from({ length: 10 }, (_, k) => [k + 1, 20 - k]);

// ---------- choices / question ----------
const CHOICES = ['5', '6', '10', '11', '20'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; focus?: [number, number][]; strikes?: [number, number][] }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, focus, strikes = [] }) => {
  const f = useCurrentFrame();
  const fc = focus ? [...focus].filter(([, s]) => f >= s).pop()?.[0] : undefined;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const isFocus = fc === i;
        const struck = strikes.some(([k, s]) => k === i && f >= s);
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, opacity: focus && fc !== undefined && !isFocus ? 0.3 : 1,
            border: `4px solid ${green ? OK : isFocus ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
            {struck && <div style={{ position: 'absolute', left: -6, top: '50%', width: 'calc(100% + 12px)', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-6deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w: ww, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      The cards {mk(m1, '1 to 20')} are split into {mk(m2, '10 pairs')}, and each pair is added. {mk(m3, 'How many different values')} are possible for {mk(m4, 'the number of odd sums')} among the 10 sums?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y: number; w: number; sz: number; l2: number }> = ({ x = 60, y, w: ww, sz, l2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: ww, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      The cards 1 to 14 are split into 7 pairs, and each pair is added.{' '}
      <span style={{ opacity: ease(f, l2, 10) }}>How many different values are possible for the number of odd sums?</span>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const pairs = w(scene, 0, 'pairs');
  const counts = w(scene, 0, 'counts');
  return (
    <>
      <Label x={960} y={150} start={w(scene, 0, 'twenty')} size={64} color={VIO}>20 cards</Label>
      {Array.from({ length: 20 }, (_, i) => {
        const n = i + 1;
        const k = PAIRS1.findIndex(([a, b]) => a === n || b === n);
        const second = PAIRS1[k][1] === n;
        return <PCard key={n} n={n} x={100 + i * 86} y={250} to={[trX(k) + (second ? 86 : 8), 448]} t0={pairs + k * 3 + (second ? 2 : 0)} dur={22} />;
      })}
      {PAIRS1.map((_, k) => <TBox key={k} x={trX(k)} y={440} start={pairs + k * 3 - 2} />)}
      {PAIRS1.map((_, k) => <SumChip key={k} x={trX(k)} y={440 + TRH + 8} kind="q" at={counts + k * 3} />)}
      <Chip x={960} y={700} center start={w(scene, 0, 'guess')} color={VIO} size={64}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['five', 'six', 'ten', 'eleven', 'twenty'].map((x) => w(scene, 3, x));
  return (
    <>
      <Strip y={118} />
      <QCard y={222} w={1800} sz={48} m1={w(scene, 1, 'one')} m2={w(scene, 1, 'ten')} m3={w(scene, 2, 'how')} m4={w(scene, 2, 'number')} />
      <ChoiceRow x={120} y={500} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const odds = [1, 4, 6, 8];
  const ten = w(scene, 0, 'ten');
  return (
    <>
      <Win from={0} to={L2}>
        {PAIRS1.map(([a, b], k) => (
          <Tray key={k} x={trX(k)} y={300} a={a} b={b} chips={[['q', ten + k * 2, odds.includes(k) ? w(scene, 0, 'odd') + k * 2 : INF], ...(odds.includes(k) ? [['qodd', w(scene, 0, 'odd') + k * 2] as [Kind, number]] : [])]} />
        ))}
        <Label x={960} y={560} start={w(scene, 0, 'count')} size={72} color={AMB}>odd sums: ?</Label>
        <Label x={960} y={170} start={ten} size={56} color={MET}>10 pairs, 10 sums</Label>
      </Win>
      <Win from={L2} to={INF}>
        <Label x={960} y={140} start={L2 + 4} size={56} color={VIO}>Pairing 1 · odd sums: ?</Label>
        {PAIRS1.map(([a, b], k) => <Tray key={k} x={trX(k)} y={210} a={a} b={b} start={L2 + 4} chips={[['q', L2 + 4]]} />)}
        <Label x={960} y={410} start={L2 + 30} size={56} color={VIO}>Pairing 2 · odd sums: ?</Label>
        {PAIRS2.map(([a, b], k) => <Tray key={k} x={trX(k)} y={480} a={a} b={b} start={L2 + 30} chips={[['q', L2 + 30]]} />)}
        <Label x={960} y={700} start={w(scene, 1, 'how', 0)} size={72} weight={900} color={GRN}>How many different counts?</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={140} />
    <ChoiceRow x={60} y={470} size={48} />
    <Strip y={620} x0={40} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: odd meets even ----------
const RuleRow: React.FC<{ y: number; a: [string, number]; b: [string, number]; c: [string, number]; plus: number; eq: number; hot?: boolean }> = ({ y, a, b, c, plus, eq, hot = false }) => {
  const f = useCurrentFrame();
  const x0 = 540;
  const wd = 190;
  const wc = (t: string) => (t === 'odd' ? { bg: VIO, fg: '#fff' } : { bg: GRN, fg: '#fff' });
  const chip = (t: [string, number], x: number, amber = false) => {
    const s = amber ? { bg: AMB, fg: '#fff' } : wc(t[0]);
    return f < t[1] ? null : (
      <div style={{ position: 'absolute', left: x, top: y, width: wd, height: 76, borderRadius: 999, background: s.bg, color: s.fg, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, t[1]))})` }}>{t[0]}</div>
    );
  };
  const sym = (t: string, at0: number, x: number) => (f < at0 ? null : <div style={{ position: 'absolute', left: x, top: y - 2, width: 70, textAlign: 'center', fontSize: 64, fontWeight: 900, opacity: ease(f, at0, 8) }}>{t}</div>);
  return (
    <>
      {hot && f >= a[1] && <div style={{ position: 'absolute', left: x0 - 24, top: y - 14, width: 4 * wd - 40 + 120, height: 104, borderRadius: 52, border: `5px solid ${AMB}`, background: 'rgba(245,159,10,0.12)', opacity: ease(f, c[1], 10) }} />}
      {chip(a, x0)}
      {sym('+', plus, x0 + wd + 4)}
      {chip(b, x0 + wd + 80)}
      {sym('=', eq, x0 + 2 * wd + 90)}
      {chip(c, x0 + 2 * wd + 170, hot)}
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const colAt = w(scene, 3, 'odd');
  return (
    <>
      <Strip y={118} col={colAt} />
      <Label x={960} y={220} start={w(scene, 0, 'what')} end={at(scene, 1)} size={84} weight={900}>What makes a sum odd?</Label>
      <Win from={at(scene, 1)} to={L3}>
        <RuleRow y={260} a={['odd', w(scene, 1, 'odd', 0)]} b={['odd', w(scene, 1, 'odd', 1)]} c={['even', w(scene, 1, 'even', 0)]} plus={w(scene, 1, 'plus', 0)} eq={w(scene, 1, 'is', 0)} />
        <RuleRow y={400} a={['even', w(scene, 1, 'even', 1)]} b={['even', w(scene, 1, 'even', 2)]} c={['even', w(scene, 1, 'even', 3)]} plus={w(scene, 1, 'plus', 1)} eq={w(scene, 1, 'is', 1)} />
        <RuleRow y={540} hot a={['odd', w(scene, 1, 'odd', 2)]} b={['even', w(scene, 1, 'even', 4)]} c={['odd', w(scene, 1, 'odd', 3)]} plus={w(scene, 1, 'plus', 2)} eq={w(scene, 1, 'gives')} />
      </Win>
      <Win from={L3} to={L4}>
        <div style={{ position: 'absolute', left: 560, top: 330, transform: 'scale(1.6)', transformOrigin: '0 0', width: TRW, height: TRH }}>
          <Tray x={0} y={0} a={7} b={12} start={L3 + 2} col={L3 + 2} hot blank />
        </div>
        <Chip x={1250} y={390} center start={w(scene, 2, 'odd')} color={AMB} size={64}>→ odd sum</Chip>
        <Label x={693} y={560} start={w(scene, 2, 'mixed')} size={64} weight={900} color={AMB}>mixed pair</Label>
        <Label x={640} y={250} start={w(scene, 2, 'one')} size={48} color={VIO}>odd card</Label>
        <Label x={910} y={250} start={w(scene, 2, 'one', 1)} size={48} color={GD}>even card</Label>
      </Win>
      <Win from={L4} to={INF}>
        {Array.from({ length: 10 }, (_, k) => <PCard key={`o${k}`} n={2 * k + 1} x={380 + k * 90} y={260} col={colAt} start={colAt + k} />)}
        {Array.from({ length: 10 }, (_, k) => <PCard key={`e${k}`} n={2 * k + 2} x={380 + k * 90} y={420} col={colAt} start={colAt + 6 + k} />)}
        <Label x={60} y={274} start={w(scene, 3, 'ten', 0)} size={64} weight={900} color={VIO} center={false}>10 odd</Label>
        <Label x={60} y={434} start={w(scene, 3, 'ten', 1)} size={64} weight={900} color={GD} center={false}>10 even</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: an example ----------
const Example: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const oddX = (i: number) => 340 + i * 90;
  const OY = 120, EY = 230, TY = 400;
  const oddCards = Array.from({ length: 10 }, (_, i) => 2 * i + 1);
  const evenCards = Array.from({ length: 10 }, (_, i) => 2 * i + 2);
  const four = w(scene, 0, 'four');
  const l2s = w(scene, 1, 'each');
  const l3s = w(scene, 2, 'pair');
  // trays 0..3: purple pairs (cards index 0..7); trays 4,5: mixed (odd 8,9 + even 0,1); trays 6..9: even 2..9
  const tray = (k: number) => [trX(k), TY] as [number, number];
  return (
    <>
      {oddCards.map((n, i) => <div key={`go${i}`} style={{ position: 'absolute', left: oddX(i), top: OY, width: CW, height: CH, borderRadius: 12, border: '3px dashed #cfd4e2', boxSizing: 'border-box' }} />)}
      {evenCards.map((n, i) => <div key={`ge${i}`} style={{ position: 'absolute', left: oddX(i), top: EY, width: CW, height: CH, borderRadius: 12, border: '3px dashed #cfd4e2', boxSizing: 'border-box' }} />)}
      <Label x={60} y={134} start={0} size={48} color={VIO} center={false}>odd cards</Label>
      <Label x={60} y={244} start={0} size={48} color={GD} center={false}>even cards</Label>
      {[0, 1, 2, 3].map((k) => <TBox key={k} x={trX(k)} y={TY} start={four + k * 14 - 2} />)}
      {[4, 5].map((k) => <TBox key={k} x={trX(k)} y={TY} start={l2s + (k - 4) * 8 - 2} hot />)}
      {[6, 7, 8, 9].map((k) => <TBox key={k} x={trX(k)} y={TY} start={l3s + (k - 6) * 14 - 2} />)}
      {oddCards.map((n, i) => {
        let to: [number, number] | undefined;
        let t0 = INF;
        if (i < 8) { const k = Math.floor(i / 2); to = [tray(k)[0] + (i % 2 ? 86 : 8), TY + 8]; t0 = four + k * 14; }
        else { const k = 4 + (i - 8); to = [tray(k)[0] + 8, TY + 8]; t0 = l2s + (i - 8) * 8; }
        return <PCard key={n} n={n} x={oddX(i)} y={OY} to={to} t0={t0} col={0} />;
      })}
      {evenCards.map((n, i) => {
        let to: [number, number] | undefined;
        let t0 = INF;
        if (i < 2) { const k = 4 + i; to = [tray(k)[0] + 86, TY + 8]; t0 = l2s + 10 + i * 8; }
        else { const kk = i - 2; const k = 6 + Math.floor(kk / 2); to = [tray(k)[0] + (kk % 2 ? 86 : 8), TY + 8]; t0 = l3s + Math.floor(kk / 2) * 14; }
        return <PCard key={n} n={n} x={oddX(i)} y={EY} to={to} t0={t0} col={0} />;
      })}
      {[4, 5].map((k) => <SumChip key={k} x={trX(k)} y={TY + TRH + 8} kind="odd" at={w(scene, 1, 'mixed') + (k - 4) * 12} />)}
      <Label x={1330} y={110} start={four} size={52} weight={900} color={VIO} center={false}>odd pairs: 4</Label>
      <Label x={1330} y={180} start={w(scene, 0, 'eight')} size={52} weight={900} color={VIO} center={false}>odd cards used: 8</Label>
      <Label x={1330} y={250} start={w(scene, 1, 'two', 2)} size={52} weight={900} color={AMB} center={false}>odd sums: 2</Label>
      <Label x={1330} y={320} start={w(scene, 2, 'eight')} end={w(scene, 2, 'four')} size={52} weight={900} color={GD} center={false}>8 even cards left</Label>
      <Label x={1330} y={320} start={w(scene, 2, 'four')} size={52} weight={900} color={GD} center={false}>even pairs: 4</Label>
      <Chip x={960} y={650} center start={w(scene, 3, 'match')} color={GRN} soft size={56}>odd pairs = even pairs</Chip>
      <Eq x={960} y={730} center start={w(scene, 3, 'four')} tex={T`4 = 4`} size={72} color={GD} />
      <span style={{ display: 'none' }}>{L4}</span>
    </>
  );
};

// ---------- solution 1: the table ----------
const COLX = [265, 635, 1110];
const TY0 = 200, TP = 88;
const Cell: React.FC<{ c: number; k: number; v: number; start: number; color?: string }> = ({ c, k, v, start, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: COLX[c] - 100, top: TY0 + k * TP, width: 200, textAlign: 'center', fontSize: 64, fontWeight: 900, color, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) }}>{v}</div>
  );
};
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { k: number; o: number; m: number }[] = [
    { k: 0, o: w(scene, 0, 'zero'), m: w(scene, 0, 'ten', 1) },
    { k: 1, o: w(scene, 2, 'one'), m: w(scene, 2, 'eight') },
    { k: 2, o: w(scene, 2, 'two'), m: w(scene, 2, 'six') },
    { k: 3, o: w(scene, 2, 'three'), m: w(scene, 2, 'four', 0) },
    { k: 4, o: w(scene, 2, 'four', 1), m: w(scene, 2, 'two', 1) },
    { k: 5, o: w(scene, 3, 'five'), m: w(scene, 3, 'zero') },
  ];
  const hd = w(scene, 0, 'table');
  const ay = TY0 + 30;
  return (
    <>
      <Label x={COLX[0]} y={125} start={hd} size={48} color={VIO}>odd pairs</Label>
      <Label x={COLX[1]} y={125} start={hd} size={48} color={GD}>even pairs</Label>
      <Label x={COLX[2]} y={125} start={hd} size={48} color={AMB}>mixed pairs = odd sums</Label>
      {rows.map((r) => (
        <div key={r.k}>
          {f >= r.o && <div style={{ position: 'absolute', left: 90, top: TY0 + r.k * TP - 2, width: 1210, height: 78, borderRadius: 20, background: r.k % 2 ? 'rgba(255,255,255,0.6)' : 'rgba(232,234,241,0.5)', opacity: ease(f, r.o, 8) }} />}
          <Cell c={0} k={r.k} v={r.k === 5 ? 5 : r.k} start={r.o} color={VIO} />
          <Cell c={1} k={r.k} v={r.k === 5 ? 5 : r.k} start={r.o + (r.k === 0 ? 8 : 0)} color={GD} />
          <Cell c={2} k={r.k} v={10 - 2 * r.k} start={r.m} color={AMB} />
          {r.k >= 1 && r.k <= 4 && <Label x={1250} y={TY0 + r.k * TP + 8} start={r.m + 4} size={48} color={MET} weight={900}>−2</Label>}
        </div>
      ))}
      <Label x={1600} y={TY0 + 8} start={w(scene, 1, 'lose')} size={48} color={RED} weight={900}>−2 each row</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none', opacity: ease(f, w(scene, 1, 'lose'), 10) * (1 - ease(f, at(scene, 2), 10)) }}>
        <path d={`M 1250 ${ay + 40} L 1250 ${ay + TP - 12}`} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" />
        <path d={`M 1232 ${ay + TP - 30} L 1250 ${ay + TP - 8} L 1268 ${ay + TP - 30}`} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Label x={1330} y={TY0 + 5 * TP + 8} start={w(scene, 3, 'ten')} size={48} color={VIO} weight={900} center={false}>all 10 odd cards used</Label>
      <Label x={100} y={TY0 + 6 * TP + 8} start={w(scene, 3, 'sixth')} size={56} color={RED} weight={900} center={false}>6 odd pairs</Label>
      <Label x={470} y={TY0 + 6 * TP + 8} start={w(scene, 3, 'twelve')} size={56} color={RED} weight={900} center={false}>→ 12 odd cards</Label>
      <Strike x={90} y={TY0 + 6 * TP + 44} w={780} start={w(scene, 3, 'twelve') + 6} />
      <Chip x={1100} y={TY0 + 6 * TP} start={w(scene, 3, 'cards', 1)} color={RED} soft size={56}>only 10</Chip>
    </>
  );
};

// ---------- solution 1: check the ends ----------
const Check: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const evensAt = w(scene, 0, 'evens');
  const fifth = w(scene, 0, 'so');
  const tr1 = (k: number) => (k === 0 ? w(scene, 0, 'one') : k === 1 ? w(scene, 0, 'five') : k < 5 ? fifth + (k - 2) * 5 : evensAt + (k - 5) * 6);
  const tr2 = (k: number) => (k === 0 ? w(scene, 1, 'one') : k === 1 ? w(scene, 1, 'three') : k < 9 ? w(scene, 1, 'up') + (k - 2) * 3 : w(scene, 1, 'nineteen'));
  const vals = [10, 8, 6, 4, 2, 0];
  const valAt = [w(scene, 2, 'ten'), w(scene, 2, 'eight'), w(scene, 2, 'six'), w(scene, 2, 'four'), w(scene, 2, 'two'), w(scene, 2, 'zero')];
  const f = useCurrentFrame();
  const chipX = (i: number) => 960 + (i - 2.5) * 200;
  return (
    <>
      <Win from={0} to={L2}>
        {ZERO_SET.map(([a, b], k) => <Tray key={k} x={trX(k)} y={250} a={a} b={b} start={tr1(k)} col={0} chips={[['even', tr1(k) + 8]]} />)}
        <Label x={960} y={170} start={w(scene, 0, 'zero')} size={72} weight={900} color={GRN}>odd sums: 0</Label>
      </Win>
      <Win from={L2} to={L3}>
        {MIXED.map(([a, b], k) => <Tray key={k} x={trX(k)} y={250} a={a} b={b} start={tr2(k)} col={0} chips={[['odd', tr2(k) + 8]]} />)}
        <Label x={960} y={170} start={w(scene, 1, 'ten')} size={72} weight={900} color={AMB}>odd sums: 10</Label>
      </Win>
      <Win from={L3} to={INF}>
        <Label x={960} y={200} start={w(scene, 2, 'counts')} size={56} color={MET}>odd sums</Label>
        {vals.map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: chipX(i) - 80, top: 290, width: 160, height: 120, borderRadius: 30, background: AMB, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: f >= valAt[i] ? 1 : 0, transform: `scale(${f >= valAt[i] ? Math.min(1.1, pop(f, valAt[i])) : 0})` }}>{v}</div>
        ))}
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, w(scene, 3, 'count'), 12) }}>
          <path d={`M ${chipX(0) - 80} 440 L ${chipX(0) - 80} 470 L ${chipX(5) + 80} 470 L ${chipX(5) + 80} 440`} stroke={MET} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Win from={L4} to={at(scene, 4)}>
          <Label x={960} y={500} start={L4 + 4} size={64} weight={900} color={VIO}>how many values?</Label>
        </Win>
        <Win from={at(scene, 4)} to={INF}>
          <BigBadge x={960} y={590} start={at(scene, 4)}>6 values</BigBadge>
        </Win>
      </Win>
      <ChoiceRow x={560} y={730} size={54} start={L4} greenAt={w(scene, 4, 'b')} />
      <Confetti x={1500} y={560} start={lineEnd(scene, 4) - 10} seed={5} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: the grand total ----------
const Switch: React.FC<{ cx: number; y: number; passes: [boolean, number][]; start: number; end?: number }> = ({ cx, y, passes, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const flips = passes.filter(([odd]) => odd).map(([, t0]) => t0 + 22);
  const n = flips.filter((t) => f >= t).length;
  const last = flips.filter((t) => f >= t).pop() ?? 0;
  const prevState = (n - 1) % 2 === 0 && n > 0 ? 0 : 1;
  const state = n % 2;
  const move = n === 0 ? state : ease(f, last, 10) * (state - (1 - state)) + (1 - state);
  const kx = cx - 90 + 180 * (n === 0 ? 0 : move);
  void prevState;
  const isOdd = state === 1;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: cx - 150, top: y, width: 300, height: 120, borderRadius: 60, background: NEU, border: '5px solid #cfd4e2', boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: kx - 46, top: y + 14, width: 92, height: 92, borderRadius: '50%', background: isOdd ? AMB : GRN, boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }} />
      <div style={{ position: 'absolute', left: cx - 190 - 240, top: y + 22, width: 240, textAlign: 'right', fontSize: 64, fontWeight: 900, color: isOdd ? '#cfd4e2' : GD, whiteSpace: 'nowrap' }}>EVEN</div>
      <div style={{ position: 'absolute', left: cx + 190, top: y + 22, fontSize: 64, fontWeight: 900, color: isOdd ? AMB : '#cfd4e2', whiteSpace: 'nowrap' }}>ODD</div>
      {passes.map(([odd, t0], i) => {
        const p = (f - t0) / 44;
        if (p < 0 || p > 1) return null;
        const x = cx - 640 + 1280 * p;
        return <div key={i} style={{ position: 'absolute', left: x - 80, top: y - 120, width: 160, height: 70, borderRadius: 999, background: odd ? AMB : GRN, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, p * 8, (1 - p) * 8) }}>{odd ? 'odd' : 'even'}</div>;
      })}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const f = useCurrentFrame();
  const add = w(scene, 0, 'add');
  const bars = w(scene, 0, 'giant');
  const merge = ease(f, add, 14);
  const arc = (a: number, b: number, d: number, s: number) => {
    const x0 = (1920 - 20 * SS) / 2;
    const cx = (n: number) => x0 + (n - 1) * SS + SW / 2;
    return (
      <path d={`M ${cx(a)} 228 Q ${(cx(a) + cx(b)) / 2} ${228 + d} ${cx(b)} 228`} stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="1600" strokeDashoffset={1600 * (1 - ease(f, s, 24))} opacity={f >= s ? 1 : 0} />
    );
  };
  const nums = [0, 2, 4, 6, 8, 10];
  const nAt = [w(scene, 4, 'zero'), w(scene, 4, 'two'), w(scene, 4, 'four'), w(scene, 4, 'six'), w(scene, 4, 'eight'), w(scene, 4, 'ten')];
  const passes: [boolean, number][] = [[false, w(scene, 2, 'even', 1) - 6], [true, w(scene, 2, 'flips') - 22], [true, w(scene, 3, 'pair') - 22]];
  return (
    <>
      <Win from={0} to={L2}>
        {SEQ21.map(([a, b], k) => <Tray key={k} x={trX(k)} y={190} a={a} b={b} col={0} />)}
        {Array.from({ length: 10 }, (_, k) => (
          <div key={k} style={{ position: 'absolute', left: trX(k) - 6 * merge, top: 410, width: TRW + 12 * merge, height: 90, borderRadius: 18 - 12 * merge, background: VIO, opacity: f >= bars + k * 3 ? 1 : 0, transform: `translateY(${f >= bars + k * 3 ? 0 : -30}px)` }} />
        ))}
        <Label x={960} y={426} start={add + 10} size={56} weight={900} color="#fff">grand total</Label>
        <Label x={960} y={540} start={w(scene, 0, 'ten')} size={56} color={MET}>10 pair sums</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Chip x={1560} y={380} center start={L2} color={VIO} soft size={56}>grand total</Chip>
        <Strip y={130} col={0} />
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          {arc(1, 20, 190, w(scene, 1, 'one'))}
          {arc(2, 19, 150, w(scene, 1, 'two'))}
        </svg>
        <EqSplit x={420} y={380} parts={[[T`1 + 20 =`, w(scene, 1, 'one')], [T`21`, w(scene, 1, 'twenty-one')]]} />
        <EqSplit x={420} y={470} parts={[[T`2 + 19 =`, w(scene, 1, 'two')], [T`21`, w(scene, 1, 'twenty-one')]]} />
        <EqSplit x={420} y={590} size={76} parts={[[T`10 \times`, w(scene, 1, 'ten')], [T`21`, w(scene, 1, 'twenty-one')], [T`= 210`, w(scene, 1, 'hundred')]]} lastColor={GRN} />
      </Win>
      <Win from={L3} to={L5}>
        <Chip x={1560} y={380} center start={L3} color={VIO} soft size={56}>grand total</Chip>
        <Chip x={960} y={150} center start={w(scene, 2, 'two')} color={GRN} size={64}>210 is even</Chip>
        <Switch cx={960} y={440} passes={passes} start={L3 + 4} />
        <Label x={960} y={680} start={w(scene, 3, 'so')} size={60} weight={900} color={VIO}>odd sums come in twos → count is even</Label>
      </Win>
      <Win from={L5} to={L6}>
        {nums.map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: 960 + (i - 2.5) * 200 - 80, top: 270, width: 160, height: 120, borderRadius: 30, background: GRN, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: f >= nAt[i] ? 1 : 0, transform: `scale(${f >= nAt[i] ? Math.min(1.1, pop(f, nAt[i])) : 0})` }}>{v}</div>
        ))}
        <Label x={960} y={470} start={w(scene, 4, 'built')} size={64} weight={900} color={OK}>✓ built in the table</Label>
      </Win>
      <Win from={L6} to={INF}>
        <Chip x={960} y={200} center start={w(scene, 5, 'when')} color={AMB} size={64}>When to use it</Chip>
        <Label x={960} y={340} start={w(scene, 5, 'asks')} size={64} weight={900}>Asked how many are odd?</Label>
        <Label x={960} y={470} start={w(scene, 5, 'check')} size={72} weight={900} color={GRN}>Check the grand total.</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; start: number; valueAt: number; value: string; end?: number }> = ({ letter, start, valueAt, value, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 100, top: 232, fontSize: 60, fontWeight: 900, color: RED, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      Choice {letter}<span style={{ opacity: ease(f, valueAt, 8) }}>: {value}</span>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const focus: [number, number][] = [[4, 0], [2, L2], [3, L3], [0, L5]];
  const strikes: [number, number][] = [[4, w(scene, 0, 'but')], [2, w(scene, 1, 'counts')], [3, w(scene, 3, 'even')], [0, w(scene, 5, 'happen')]];
  const dotX = (v: number) => 200 + v * 152;
  const dAt = (v: number) => w(scene, 2, 'zero') + v * 5.4;
  const oddRed = w(scene, 2, 'ones');
  return (
    <>
      <ChoiceRow x={560} y={118} size={54} focus={focus} strikes={strikes} />
      <Panel x={60} y={225} w={1800} h={600} start={0} />
      {/* E */}
      <Win from={0} to={L2}>
        <TrapHead letter="E" start={w(scene, 0, 'choice')} valueAt={w(scene, 0, 'twenty')} value="20" />
        {Array.from({ length: 20 }, (_, i) => <PCard key={i} n={i + 1} x={100 + i * 86} y={360} col={0} start={w(scene, 0, 'twenty') + i} />)}
        {Array.from({ length: 20 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 100 + i * 86, top: 462, width: CW, height: 62, boxSizing: 'border-box', borderRadius: 999, border: `4px solid ${AMB}`, color: AMB, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: f >= w(scene, 0, 'value') + i * 2 ? 1 : 0 }}>?</div>
        ))}
        <Strike x={95} y={490} w={1735} rot={0} start={w(scene, 0, 'but')} />
        <Chip x={960} y={640} center start={w(scene, 0, 'only')} color={RED} size={64}>only 10 sums</Chip>
      </Win>
      {/* C */}
      <Win from={L2} to={L3}>
        <TrapHead letter="C" start={w(scene, 1, 'choice')} valueAt={w(scene, 1, 'ten')} value="10" />
        {MIXED.map(([a, b], k) => <Tray key={k} x={trX(k)} y={340} a={a} b={b} col={0} start={L2 + 4} chips={[['odd', L2 + 14]]} />)}
        <Label x={960} y={520} start={w(scene, 1, 'ten')} size={72} weight={900} color={AMB}>10 odd sums</Label>
        <Chip x={960} y={650} center start={w(scene, 1, 'just')} color={RED} soft size={56}>one count, not the number of counts</Chip>
      </Win>
      {/* D */}
      <Win from={L3} to={L5}>
        <TrapHead letter="D" start={w(scene, 2, 'choice')} valueAt={w(scene, 2, 'eleven')} value="11" end={L5} />
        <div style={{ position: 'absolute', left: dotX(0), top: 416, width: 1520 * ease(f, dAt(0), 60), height: 8, borderRadius: 4, background: MET }} />
        {Array.from({ length: 11 }, (_, v) => {
          const red = v % 2 === 1 && f >= oddRed;
          const on = f >= dAt(v);
          const focus7 = v === 7 && f >= w(scene, 3, 'seven');
          return (
            <div key={v}>
              <div style={{ position: 'absolute', left: dotX(v) - 28, top: 392, width: 56, height: 56, borderRadius: '50%', background: red ? RED : VIO, opacity: on ? 1 : 0, transform: `scale(${on ? (focus7 ? 1.4 : Math.min(1.1, pop(f, dAt(v)))) : 0})`, boxShadow: focus7 ? `0 0 24px ${RED}` : 'none' }} />
              <div style={{ position: 'absolute', left: dotX(v) - 50, top: 460, width: 100, textAlign: 'center', fontSize: 52, fontWeight: 900, color: red ? RED : C.ink, opacity: on ? 1 : 0 }}>{v}</div>
            </div>
          );
        })}
                <Label x={960} y={310} start={w(scene, 2, 'eleven')} end={L4} size={64} weight={900} color={RED}>11 dots</Label>
        <Win from={L4} to={L5}>
          <Label x={960} y={540} start={w(scene, 3, 'odd', 0)} size={64} weight={900} color={RED}>7 odd sums → grand total odd</Label>
          <Label x={960} y={650} start={w(scene, 3, 'hundred')} size={64} weight={900} color={RED}>odd total ≠ 210 (even)</Label>
        </Win>
      </Win>
      {/* A */}
      <Win from={L5} to={INF}>
        <TrapHead letter="A" start={w(scene, 4, 'choice')} valueAt={w(scene, 4, 'five')} value="5" />
        <Win from={L5} to={L6}>
          {[2, 4, 6, 8, 10].map((v, i) => (
            <div key={v} style={{ position: 'absolute', left: 960 + (i - 2) * 200 - 80 + 100, top: 400, width: 160, height: 120, borderRadius: 30, background: GRN, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: f >= w(scene, 4, 'five') + i * 6 ? 1 : 0 }}>{v}</div>
          ))}
          <div style={{ position: 'absolute', left: 960 - 3 * 200 - 80 + 100, top: 400, width: 160, height: 120, borderRadius: 30, border: `6px dashed ${RED}`, color: RED, fontSize: 84, fontWeight: 900, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, w(scene, 4, 'zero'), 8) }}>0?</div>
          <Label x={960} y={600} start={w(scene, 4, 'zero')} size={64} weight={900} color={RED}>0 missing?</Label>
        </Win>
        <Win from={L6} to={INF}>
          {ZERO_SET.map(([a, b], k) => <Tray key={k} x={trX(k)} y={340} a={a} b={b} col={0} start={k < 5 ? w(scene, 5, 'odd') + k * 4 : w(scene, 5, 'even', 0) + (k - 5) * 4} chips={[['even', (k < 5 ? w(scene, 5, 'odd') : w(scene, 5, 'even', 0)) + k * 4 + 8]]} />)}
          <Label x={960} y={540} start={w(scene, 5, 'zero')} size={72} weight={900} color={OK}>odd sums: 0 ✓</Label>
        </Win>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const v = (k: number) => k * STEP + 343;
  void v;
  return (
    <>
      <VCard y={140} w={1800} sz={48} l2={L2} />
      {PAIRS14.map(([a, b], k) => <Tray key={k} x={trX(k, 7)} y={380} a={a} b={b} start={w(scene, 0, 'seven') + k * 3} chips={[['q', w(scene, 0, 'added') + k * 2]]} />)}
      <Label x={960} y={600} start={L2 + 70} size={72} weight={900} color={GRN}>How many values?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={48} y={140} l2={0} />
    {PAIRS14.map(([a, b], k) => <Tray key={k} x={60 + k * STEP} y={520} a={a} b={b} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const col = w(scene, 0, 'odd');
  const oddX = (i: number) => 340 + i * 90;
  const rows: [number, number, number, number][] = [
    [w(scene, 1, 'zero'), w(scene, 1, 'seven'), 0, 7],
    [w(scene, 1, 'one'), w(scene, 1, 'five'), 1, 5],
    [w(scene, 1, 'two'), w(scene, 1, 'three', 0), 2, 3],
    [w(scene, 1, 'three', 1), w(scene, 1, 'one', 1), 3, 1],
  ];
  const pairAt = w(scene, 2, 'pair');
  return (
    <>
      {Array.from({ length: 7 }, (_, i) => <PCard key={`o${i}`} n={2 * i + 1} x={oddX(i)} y={120} col={col} />)}
      {Array.from({ length: 7 }, (_, i) => <PCard key={`e${i}`} n={2 * i + 2} x={oddX(i)} y={230} col={col} />)}
      <Label x={60} y={134} start={w(scene, 0, 'odd')} size={56} weight={900} color={VIO} center={false}>7 odd</Label>
      <Label x={60} y={244} start={w(scene, 0, 'even')} size={56} weight={900} color={GD} center={false}>7 even</Label>
      <Label x={1050} y={125} start={w(scene, 0, 'uses')} size={52} weight={800} wd={780} center={false}>each odd pair uses 2 odd cards</Label>
      <Win from={L2 - 2} to={L3}>
        <Label x={380} y={340} start={L2} size={48} color={VIO}>odd pairs</Label>
        <Label x={820} y={340} start={L2} size={48} color={AMB}>odd sums</Label>
        {rows.map(([a, b, p, s], k) => (
          <div key={k}>
            {f >= a && <div style={{ position: 'absolute', left: 240, top: 400 + k * 90, width: 760, height: 78, borderRadius: 20, background: k % 2 ? 'rgba(255,255,255,0.6)' : 'rgba(232,234,241,0.5)' }} />}
            {f >= a && <div style={{ position: 'absolute', left: 280, top: 400 + k * 90, width: 200, textAlign: 'center', fontSize: 64, fontWeight: 900, color: VIO }}>{p}</div>}
            {f >= b && <div style={{ position: 'absolute', left: 720, top: 400 + k * 90, width: 200, textAlign: 'center', fontSize: 64, fontWeight: 900, color: AMB, transform: `scale(${Math.min(1.1, pop(f, b))})` }}>{s}</div>}
          </div>
        ))}
      </Win>
      <Win from={L3} to={L4}>
        <Label x={380} y={370} start={w(scene, 2, 'zero')} size={64} weight={900} color={RED} center={false}>0 odd sums?</Label>
        <Strike x={370} y={412} w={420} start={w(scene, 2, "can't")} />
        {[0, 1, 2].map((k) => <TBox key={k} x={380 + k * 200} y={560} start={pairAt + k * 8} />)}
        {Array.from({ length: 7 }, (_, i) => {
          const k = Math.floor(i / 2);
          const lone = i === 6;
          const to: [number, number] = lone ? [1150, 560] : [380 + k * 200 + (i % 2 ? 86 : 8), 568];
          return <PCard key={i} n={2 * i + 1} x={380 + i * 100} y={560} to={to} t0={pairAt + k * 8} col={0} glow={lone && f >= w(scene, 2, 'one')} />;
        })}
        <Label x={1186} y={470} start={w(scene, 2, 'left')} size={56} weight={900} color={AMB}>left over</Label>
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={960} y={360} center size={76} parts={[[T`1 + 2 + \cdots + 14 =`, w(scene, 3, 'one')], [T`105`, w(scene, 3, 'hundred')]]} lastColor={AMB} />
        <Chip x={960} y={500} center start={w(scene, 3, 'odd')} color={AMB} size={64}>105 is odd</Chip>
      </Win>
      <Win from={L5} to={INF}>
        <BigBadge x={960} y={600} start={L5}>4 values</BigBadge>
      </Win>
      <Confetti x={1400} y={560} start={lineEnd(scene, 4) - 4} seed={11} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={220} start={w(scene, 0, 'only')} end={L2} size={76} weight={900}>Only odd + even makes an odd sum</Label>
      <Chip x={960} y={400} center start={w(scene, 0, 'count')} end={L2} color={AMB} size={64}>Count the mixed pairs</Chip>
      <Label x={960} y={220} start={w(scene, 1, 'check')} end={L3 + 400} size={76} weight={900} color={GRN}>Check which counts can happen</Label>
      <Chip x={960} y={400} center start={w(scene, 1, 'leftover')} end={L3 + 400} color={VIO} soft size={64}>leftover cards</Chip>
      <Chip x={960} y={540} center start={w(scene, 1, 'grand')} end={L3 + 400} color={VIO} soft size={64}>grand total</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy card sorting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-example': Example,
  'sol1-table': Table,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four neutral card trays with "?" sums. No answer, no parity colours.
const TC: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ width: 100, height: 124, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: '6px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900 }}>{n}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Deal &', 'Add!']}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 26, justifyContent: 'center' }}>
        {[[3, 8], [12, 5], [7, 9], [20, 1]].map(([a, b], i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.8)', border: '5px solid #dfe3ee', borderRadius: 26, padding: 10 }}>
              <TC n={a} />
              <span style={{ fontSize: 56, fontWeight: 900, color: MET }}>+</span>
              <TC n={b} />
            </div>
            <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '2px 44px', fontSize: 68, fontWeight: 900 }}>?</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 76, fontWeight: 900, color: VIO }}>odd sums: ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
