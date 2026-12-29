import { Fragment } from 'react';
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

export const SLUG = '2026-12-24-no-repeats-by-five';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const TEAL = '#0cc281';
const RED = C.red;
const AMB = '#f5a524';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); a miss throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const mkw = (scene: Scene) => (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; lastColor?: string; end?: number }> = ({ x, y, parts, size = 72, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : C.ink} />
        </span>
      ))}
    </div>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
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
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Text / node that fades in at `s` (and out at `e`), absolutely placed. */
const At: React.FC<{ x: number; y: number; s: number; e?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, e = INF, center = false, style, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const p = ease(f, s, 9);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 12}px)`, opacity: p * (1 - ease(f, e - 7, 7)), whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, color: C.ink, lineHeight: 1.15, ...style }}>
      {children}
    </div>
  );
};
const BIG: React.CSSProperties = { fontSize: 60, fontWeight: 900 };

/** Empty dashed box that fills with the answer (success green). */
const AnswerBox: React.FC<{ x: number; y: number; w?: number; showAt: number; fillAt: number; value: string; size?: number }> = ({ x, y, w = 200, showAt, fillAt, value, size = 80 }) => {
  const f = useCurrentFrame();
  if (f < showAt) return null;
  const filled = f >= fillAt;
  const p = filled ? Math.min(1.1, pop(f, fillAt)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: size * 1.4, boxSizing: 'border-box', borderRadius: 22, border: `6px ${filled ? 'solid' : 'dashed'} ${filled ? OK : '#9aa3b8'}`, background: filled ? OK : '#fff', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${p})`, opacity: ease(f, showAt, 8), boxShadow: filled ? '0 10px 28px rgba(33,196,93,0.4)' : 'none' }}>
      {filled ? value : ''}
    </div>
  );
};

// ---------- question card and choice row ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; start?: number; variant?: boolean }> = ({ x, y, w, sz, m1 = INF, m2 = INF, start = 0, variant = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {variant ? (
        <>Between 400 and 1000, how many {mk(m1, 'multiples of 5')} have {mk(m2, 'three different digits')}?</>
      ) : (
        <>How many three-digit numbers are {mk(m1, 'multiples of 5')} and have {mk(m2, 'three different digits')}?</>
      )}
    </div>
  );
};
const CHOICES = ['128', '136', '144', '152', '180'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the three digit slots and the tray of tiles 0-9 ----------
type SV = { t: string; s: number; col: string };
/** One digit slot: dashed and empty until a value shows (the latest value whose frame has come); `glow` = frame ranges where it lights up. */
const Slot: React.FC<{ x: number; y: number; w?: number; h?: number; vals?: SV[]; glow?: [number, number][] }> = ({ x, y, w = 170, h = 170, vals = [], glow = [] }) => {
  const f = useCurrentFrame();
  const v = [...vals].reverse().find((q) => f >= q.s);
  const on = glow.some(([a, b]) => f >= a && f < b);
  const p = v ? Math.min(1.08, pop(f, v.s)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, background: v ? v.col : '#fff', border: `${on ? 10 : 6}px ${v ? 'solid' : 'dashed'} ${v ? v.col : on ? VIO : '#9aa3b8'}`,
      boxShadow: on ? `0 0 28px ${VIO}` : '0 4px 14px rgba(30,40,80,0.08)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: v && v.t.length === 5 ? 48 : v && v.t.length > 2 ? 60 : 100, fontWeight: 900, transform: `scale(${p})`, whiteSpace: 'nowrap' }}>
      {v ? v.t : ''}
    </div>
  );
};
const SX = [90, 380, 670];
const SY = 190;
const inR = (f: number, rs: [number, number][] = []) => rs.some(([a, b]) => f >= a && f < b);
/** Tiles 0-9; a tile in a `bars` range is dimmed with a red bar, in a `ring` range it gets a green ring. */
const TZ = 100;
const TG = 114;
const trayPos = (d: number, y: number): [number, number] => [90 + d * TG, y];
const Tray: React.FC<{ y: number; start?: number; bars?: Record<number, [number, number][]>; ring?: Record<number, [number, number][]> }> = ({ y, start = 0, bars = {}, ring = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 10 }, (_, d) => {
        const b = inR(f, bars[d]);
        const r = inR(f, ring[d]);
        const [x, yy] = trayPos(d, y);
        return (
          <div key={d} style={{ position: 'absolute', left: x, top: yy, width: TZ, height: TZ, boxSizing: 'border-box', borderRadius: 20, background: '#e8eaf1', color: C.ink, border: `5px solid ${r ? OK : '#b9bfd0'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900,
            opacity: ease(f, start + d * 2, 8) * (b ? 0.4 : 1), boxShadow: r ? `0 0 22px ${OK}` : '0 3px 10px rgba(30,40,80,0.14)' }}>
            {d}
            {b && <div style={{ position: 'absolute', left: -6, top: TZ / 2 - 5, width: TZ + 12, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-35deg)' }} />}
          </div>
        );
      })}
    </>
  );
};
/** A tile that flies from a to b between `start` and `start + dur`. */
const Drop: React.FC<{ d: number; a: [number, number]; b: [number, number]; start: number; col: string; dur?: number; sz?: number }> = ({ d, a, b, start, col, dur = 18, sz = TZ }) => {
  const f = useCurrentFrame();
  if (f < start || f > start + dur) return null;
  const p = ease(f, start, dur);
  return (
    <div style={{ position: 'absolute', left: a[0] + (b[0] - a[0]) * p, top: a[1] + (b[1] - a[1]) * p - 60 * Math.sin(Math.PI * p), width: sz, height: sz, boxSizing: 'border-box', borderRadius: 20, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, border: `5px solid ${col}` }}>
      {d}
    </div>
  );
};
/** A label centred under a slot. */
const Lab: React.FC<{ cx: number; y: number; s: number; e?: number; color?: string; children: React.ReactNode }> = ({ cx, y, s, e, color = C.ink, children }) => (
  <At x={cx} y={y} s={s} e={e} center style={{ color, fontSize: 50, fontWeight: 900 }}>{children}</At>
);

/** What else the middle digit can't be, beside the tray (the bars only show fixed digits). */
const Note: React.FC<{ s: number; e?: number; children: React.ReactNode }> = ({ s, e, children }) => (
  <At x={1270} y={500} s={s} e={e} style={{ color: RED, fontSize: 50 }}>{children}</At>
);

/** A number with some digits ringed (the twin digits). */
const Num: React.FC<{ x: number; y: number; s: number; txt: string; col?: string; ring?: number[]; ringAt?: number; e?: number }> = ({ x, y, s, txt, col = C.ink, ring = [], ringAt = INF, e = INF }) => {
  const f = useCurrentFrame();
  return (
    <At x={x} y={y} s={s} e={e} style={{ fontSize: 100, fontWeight: 900, color: col }}>
      {txt.split('').map((ch, i) => (
        <span key={i} style={{ display: 'inline-block', padding: '0 8px', borderRadius: 16, border: `6px solid ${ring.includes(i) && f >= ringAt ? RED : 'transparent'}` }}>{ch}</span>
      ))}
    </At>
  );
};

// ---------- intro ----------
const INTRO = [100, 105, 110, 115, 120, 125];
const Intro: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const st = [w(0, 'one'), w(0, 'one') + 11, w(0, 'one') + 22, w(0, 'one') + 33, w(0, 'one') + 44, w(0, 'one') + 55];
  const rep = w(0, 'repeated');
  const dup = [true, false, true, true, false, false];
  return (
    <>
      {INTRO.map((n, i) => {
        const d = dup[i];
        const x = 100 + i * 290;
        const k = dup.slice(0, i).filter(Boolean).length;
        const sk = rep + k * 8;
        const ok = rep + 24 + (i - 4) * 10;
        return (
          <Fragment key={n}>
            <At x={x} y={300} s={st[i]} style={{ width: 240, height: 180, boxSizing: 'border-box', background: '#fff', border: `6px solid #b9bfd0`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{n}</At>
            {d && <Strike x={x + 10} y={382} w={220} start={sk} />}
            {d && <At x={x + 120} y={500} center s={sk} style={{ color: RED, fontSize: 52 }}>repeat</At>}
            {!d && <At x={x + 120} y={500} center s={ok} style={{ color: OK, fontSize: 70, fontWeight: 900 }}>✓</At>}
          </Fragment>
        );
      })}
      <Chip x={960} y={660} center start={w(0, 'how')} color={VIO} size={72}>How many?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const pulses = [w(3, 'twenty eight'), w(3, 'thirty six'), w(3, 'forty four'), w(4, 'fifty two'), w(4, 'eighty')];
  return (
    <>
      <QCard x={60} y={150} w={1800} sz={60} start={6} m1={w(2, 'multiples')} m2={w(2, 'different')} />
      <ChoiceRow x={369} y={410} size={64} start={14} pulses={pulses} />
      {[0, 1, 2].map((k) => <Slot key={k} x={665 + k * 210} y={600} />)}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const zero = w(0, 'zero'), five = w(0, 'five', 0, 0, 1);
  const z3 = w(2, 'zero');
  const bar = at(scene, 2);
  return (
    <>
      <QCard x={60} y={125} w={1800} sz={48} />
      <ChoiceRow x={60} y={310} size={48} />
      <Slot x={90} y={432} w={150} h={150} vals={[{ t: '0', s: z3, col: RED }]} />
      <Slot x={270} y={432} w={150} h={150} />
      <Slot x={450} y={432} w={150} h={150} vals={[{ t: '0', s: zero, col: TEAL }, { t: '5', s: five, col: VIO }]} glow={[[at(scene, 0), at(scene, 1)]]} />
      <Strike x={80} y={502} w={170} start={z3 + 8} />
      <At x={165} y={592} center s={z3 + 8} style={{ color: RED, fontSize: 50, fontWeight: 900 }}>can't be 0</At>
      <Tray y={690} bars={{ 0: [[z3, INF]] }} />
      <Num x={1300} y={420} s={at(scene, 1)} txt="235" col={OK} />
      <At x={1640} y={430} s={w(1, 'counts')} style={{ color: OK, fontSize: 80, fontWeight: 900 }}>✓</At>
      <Num x={1300} y={560} s={w(1, 'two hundred twenty five')} txt="225" col={C.ink} ring={[0, 1]} ringAt={w(1, 'two twos')} />
      <At x={1640} y={570} s={w(1, 'out')} style={{ color: RED, fontSize: 80, fontWeight: 900 }}>✗</At>
      <At x={1300} y={690} s={w(1, 'two twos')} e={bar} style={{ color: RED }}>two 2s</At>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={370} size={48} />
    {[0, 1, 2].map((k) => <Slot key={k} x={370 + k * 210} y={540} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1, case 1: ends in zero ----------
const TY = 480; // tray row in the solution scenes
const Sol1Zero: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const z = w(1, 'zero');
  const t0 = trayPos(0, TY);
  return (
    <>
      <Slot x={SX[0]} y={SY} vals={[{ t: '1–9', s: w(1, 'one', 0, 0, 1), col: TEAL }]} glow={[[at(scene, 1), at(scene, 2)]]} />
      <Slot x={SX[1]} y={SY} glow={[[at(scene, 2), at(scene, 3)]]} />
      <Slot x={SX[2]} y={SY} vals={[{ t: '0', s: z + 18, col: TEAL }]} glow={[[w(0, 'last'), z]]} />
      <Tray y={TY} bars={{ 0: [[z, INF]] }} />
      <Note s={w(2, 'first')}>not the first digit</Note>
      <Drop d={0} a={t0} b={[SX[2], SY]} start={z} col={TEAL} />
      <Lab cx={SX[0] + 85} y={372} s={w(1, 'nine', 0, 0, 1)} color={TEAL}>9 choices</Lab>
      <Lab cx={SX[1] + 85} y={372} s={w(2, 'eight')} color={TEAL}>8 choices</Lab>
      <EqSplit x={960} y={200} size={72} parts={[[T`10`, w(2, 'ten')], [T`{}- 2`, w(2, 'minus')], [T`{}= 8`, w(2, 'eight')]]} />
      <EqSplit x={110} y={640} size={96} lastColor={TEAL} parts={[[T`9 \times 8`, w(3, 'nine')], [T`{}= 72`, w(3, 'seventy two')]]} />
    </>
  );
};

// ---------- solution 1, case 2: ends in five ----------
const Sol1Five: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const f5 = w(0, 'five');
  const L4 = at(scene, 4);
  const z1 = w(1, 'zero');
  return (
    <>
      <Chip x={960} y={190} start={6} color={TEAL} soft size={56}>Case 1: 72</Chip>
      <Slot x={SX[0]} y={SY} glow={[[at(scene, 0, 0.5), at(scene, 1)]]} />
      <Slot x={SX[1]} y={SY} glow={[[at(scene, 1), at(scene, 2)]]} />
      <Slot x={SX[2]} y={SY} vals={[{ t: '5', s: f5 + 18, col: VIO }]} />
      <Tray y={TY} bars={{ 5: [[w(0, 'five', 0, 0, 1), INF]], 0: [[w(0, 'zero'), z1]] }} ring={{ 0: [[z1, z1 + 70]] }} />
      <Note s={w(1, 'first')}>not the first digit</Note>
      <Drop d={5} a={trayPos(5, TY)} b={[SX[2], SY]} start={f5} col={VIO} />
      <Lab cx={SX[0] + 85} y={372} s={w(0, 'eight')} color={VIO}>8 choices</Lab>
      <Lab cx={SX[1] + 85} y={372} s={w(1, 'eight')} color={VIO}>8 choices</Lab>
      <EqSplit x={110} y={620} size={84} lastColor={VIO} parts={[[T`8 \times 8`, w(2, 'eight')], [T`{}= 64`, w(2, 'sixty four')]]} />
      <EqSplit x={900} y={620} size={84} parts={[[T`72`, w(3, 'seventy two')], [T`{}+ 64`, w(3, 'plus')], [T`{}=`, w(3, 'makes')]]} />
      <AnswerBox x={1400} y={620} w={260} showAt={w(3, 'makes')} fillAt={L4} value="136" />
      <Confetti x={1530} y={680} start={L4} seed={7} />
      <Chime start={lineEnd(scene, 4)} />
      <ChoiceRow x={400} y={765} size={48} start={L4} greenAt={w(4, 'choice')} />
    </>
  );
};

// ---------- solution 2: split by the first digit ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5);
  const five1 = w(1, 'five');
  return (
    <>
      <Tray y={TY} bars={{ 5: [[five1, L2], [w(4, 'five'), INF]], 0: [[five1 + 10, L2], [w(4, 'zero'), INF]] }} ring={{ 5: [[w(0, 'five'), L1]] }} />
      <Note s={w(2, 'both')} e={L4}>not the two used digits</Note>
      <At x={1000} y={190} s={w(0, 'special')} e={L1} style={{ color: AMB, ...BIG }}>5 blocks an ending</At>
      {/* first digit not 5 */}
      <Win from={0} to={L4}>
        <Slot x={SX[0]} y={SY} vals={[{ t: 'not 5', s: w(1, 'start'), col: TEAL }]} glow={[[w(0, 'front'), L2]]} />
        <Slot x={SX[1]} y={SY} glow={[[w(2, 'eight'), L4]]} />
        <Slot x={SX[2]} y={SY} vals={[{ t: '0', s: w(2, 'zero'), col: TEAL }, { t: '5', s: w(2, 'five'), col: VIO }]} />
        <Lab cx={SX[0] + 85} y={372} s={w(1, 'eight')} color={TEAL}>8 choices</Lab>
        <Lab cx={SX[2] + 85} y={372} s={w(2, 'two')} color={VIO}>2 choices</Lab>
        <Lab cx={SX[1] + 85} y={372} s={w(2, 'eight')} color={TEAL}>8 choices</Lab>
      </Win>
      {/* first digit is 5 */}
      <Win from={L4} to={INF}>
        <Slot x={SX[0]} y={SY} vals={[{ t: '5', s: w(4, 'five'), col: VIO }]} />
        <Slot x={SX[1]} y={SY} />
        <Slot x={SX[2]} y={SY} vals={[{ t: '0', s: w(4, 'zero'), col: TEAL }]} />
        <Lab cx={SX[1] + 85} y={372} s={w(4, 'eight')} color={TEAL}>8 choices</Lab>
      </Win>
      <EqSplit x={110} y={640} size={84} parts={[[T`8 \times 2`, w(3, 'eight')], [T`{}\times 8`, w(3, 'eight', 0, 0, 1)], [T`{}= 128`, w(3, 'one hundred twenty eight')]]} />
      <EqSplit x={960} y={640} size={84} lastColor={OK} parts={[[T`128`, w(5, 'one hundred twenty eight')], [T`{}+ 8`, w(5, 'plus eight')], [T`{}= 136`, w(5, 'thirty six')]]} />
      <Chip x={1450} y={330} center start={w(6, 'when')} color={VIO} soft size={52}>one first digit is special?</Chip>
      <At x={1000} y={200} s={w(5, 'eight')} style={{ color: C.muted, fontSize: 50 }}>5 _ 0: 8 numbers</At>
    </>
  );
};

// ---------- common traps ----------
const A_NUMS = [510, 520, 530, 540, 560, 570, 580, 590];
const TrapChip: React.FC<{ s: number; e?: number; letter: string; v: string }> = ({ s, e, letter, v }) => (
  <Chip x={150} y={185} start={s} end={e} color={RED} size={64}>{letter} {v} ✗</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L = [0, 2, 4, 6].map((i) => at(scene, i));
  const ends = [L[1], L[2], L[3], INF];
  const ok520 = w(1, 'five hundred twenty');
  return (
    <>
      {L.map((s, i) => <Card key={i} x={100} y={150} w={1720} h={650} start={s} end={ends[i]} />)}
      {/* A 128: left out the numbers starting with 5 */}
      <TrapChip s={L[0] + 2} e={ends[0]} letter="A" v="128" />
      <Win from={w(0, 'numbers')} to={ends[0]}>
        {A_NUMS.map((n, i) => {
          const x = 150 + i * 205;
          const good = n === 520;
          const sk = w(0, 'start') + i * 3;
          return (
            <Fragment key={n}>
              <At x={x} y={320} s={w(0, 'numbers') + i * 2} e={good ? ok520 : INF} style={{ fontSize: 72, fontWeight: 900, color: C.muted }}>{n}</At>
              {good && <At x={x} y={320} s={ok520} style={{ fontSize: 72, fontWeight: 900, color: OK }}>{n}</At>}
              <Strike x={x - 5} y={355} w={150} start={sk} end={good ? ok520 : INF} />
            </Fragment>
          );
        })}
        <At x={150} y={450} s={w(0, 'start')} e={ok520} style={{ color: RED, ...BIG }}>they start with 5</At>
        <At x={355} y={420} s={ok520 + 6} style={{ color: OK, fontSize: 70, fontWeight: 900 }}>✓</At>
        <At x={150} y={540} s={w(1, 'zero')} style={{ color: C.ink, ...BIG }}>ends in 0, digits all different</At>
      </Win>
      {/* C 144: 72 + 72 */}
      <TrapChip s={L[1] + 2} e={ends[1]} letter="C" v="144" />
      <Win from={L[1]} to={ends[1]}>
        <EqSplit x={200} y={330} size={96} parts={[[T`72`, w(2, 'seventy two')], [T`{}+ 72`, w(2, 'seventy two', 0, 0, 1)], [T`{}= 144`, w(2, 'seventy two', 0, 14, 1)]]} />
        <At x={200} y={470} s={w(2, 'both')} style={{ color: RED, ...BIG }}>both endings treated the same</At>
        <Win from={at(scene, 3)} to={ends[1]}>
          <Slot x={200} y={570} w={140} h={140} vals={[{ t: '5', s: w(3, 'first'), col: RED }]} />
          <Slot x={380} y={570} w={140} h={140} />
          <Slot x={560} y={570} w={140} h={140} vals={[{ t: '5', s: w(3, 'five'), col: RED }]} />
          <Strike x={190} y={635} w={530} start={w(3, 'five', 0, 0, 1)} />
          <At x={780} y={610} s={w(3, 'first')} style={{ color: RED, ...BIG }}>first digit can't be 5</At>
        </Win>
      </Win>
      {/* D 152: 8 x 10 */}
      <TrapChip s={L[2] + 2} e={ends[2]} letter="D" v="152" />
      <Win from={L[2]} to={ends[2]}>
        <Slot x={200} y={320} w={140} h={140} />
        <Slot x={380} y={320} w={140} h={140} glow={[[w(4, 'middle'), INF]]} />
        <Slot x={560} y={320} w={140} h={140} vals={[{ t: '5', s: w(4, 'second'), col: VIO }]} />
        <Lab cx={450} y={480} s={w(4, 'anything')} e={w(5, 'ten')} color={RED}>anything</Lab>
        <Lab cx={450} y={480} s={w(5, 'ten')} color={RED}>10 choices</Lab>
        <EqSplit x={900} y={310} size={72} parts={[[T`8 \times 10`, w(5, 'eight')], [T`{}= 80`, w(5, 'ten')]]} />
        <EqSplit x={900} y={420} size={72} parts={[[T`80`, w(5, 'plus')], [T`{}+ 72`, w(5, 'seventy two')], [T`{}= 152`, w(5, 'seventy two', 0, 14)]]} />
        <Num x={200} y={580} s={w(5, 'two hundred twenty five')} txt="225" col={C.ink} ring={[0, 1]} ringAt={w(5, 'twenty five') + 6} />
        <Strike x={190} y={645} w={290} start={w(5, 'twenty five') + 10} />
        <At x={560} y={605} s={w(5, 'twenty five') + 10} style={{ color: RED, ...BIG }}>two 2s: not allowed</At>
      </Win>
      {/* E 180: every multiple of 5 */}
      <TrapChip s={L[3] + 2} letter="E" v="180" />
      <At x={200} y={330} s={w(6, 'every')} style={{ fontSize: 72, fontWeight: 900 }}>every multiple of 5</At>
      <Chip x={200} y={470} start={w(6, 'rule')} color={VIO} soft size={64}>different digits</Chip>
      <Strike x={185} y={520} w={480} start={w(6, 'digits')} />
    </>
  );
};

// ---------- variant ----------
const NL0 = 160, NL1 = 1760; // number line from 400 to 1000
const Variant: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const f = useCurrentFrame();
  const g = ease(f, w(0, 'four'), 40);
  return (
    <>
      <QCard x={60} y={170} w={1800} sz={56} variant m1={w(1, 'multiples')} m2={w(1, 'different')} />
      <div style={{ position: 'absolute', left: NL0, top: 560, width: NL1 - NL0, height: 10, borderRadius: 5, background: '#cfd4e2' }} />
      <div style={{ position: 'absolute', left: NL0, top: 556, width: (NL1 - NL0) * g, height: 18, borderRadius: 9, background: TEAL }} />
      {[0, 1, 2, 3, 4, 5, 6].map((k) => <div key={k} style={{ position: 'absolute', left: NL0 + (k * (NL1 - NL0)) / 6 - 3, top: 540, width: 6, height: 50, background: '#9aa3b8' }} />)}
      <At x={NL0} y={610} center s={w(0, 'four')} style={{ fontSize: 60, fontWeight: 900 }}>400</At>
      <At x={NL1} y={610} center s={w(0, 'thousand')} style={{ fontSize: 60, fontWeight: 900 }}>1000</At>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={52} variant />
    {[0, 1, 2].map((k) => <Slot key={k} x={370 + k * 210} y={480} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VX = [90, 450, 650];
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  const L2 = at(scene, 2), L4 = at(scene, 4);
  const four = w(0, 'four');
  const five2 = w(2, 'five', 0, 0, 1);
  const mid2 = w(2, 'times'); // the middle digit's turn
  const low: [number, number][] = [[four, at(scene, 1)], [five2, mid2]]; // 1-3: barred only for the first digit
  return (
    <>
      <Tray y={TY} bars={{ 0: [[four, L2], [five2, mid2]], 1: low, 2: low, 3: low, 5: [[five2, INF]] }} />
      <Note s={w(1, 'middle')} e={L2}>not the first digit</Note>
      <Note s={mid2}>not the first digit</Note>
      <Win from={0} to={L2}>
        <Slot x={VX[0]} y={SY} w={330} vals={[{ t: '4–9', s: four, col: TEAL }]} />
        <Slot x={VX[1]} y={SY} />
        <Slot x={VX[2]} y={SY} vals={[{ t: '0', s: w(0, 'zero'), col: TEAL }]} />
        <Lab cx={VX[0] + 165} y={372} s={w(0, 'six')} color={TEAL}>6 choices</Lab>
        <Lab cx={VX[1] + 85} y={372} s={w(1, 'eight')} color={TEAL}>8 choices</Lab>
      </Win>
      <Win from={L2} to={INF}>
        <Slot x={VX[0]} y={SY} w={330} vals={[{ t: '4 6 7 8 9', s: w(2, 'first'), col: VIO }]} />
        <Slot x={VX[1]} y={SY} />
        <Slot x={VX[2]} y={SY} vals={[{ t: '5', s: w(2, 'five'), col: VIO }]} />
        <Lab cx={VX[0] + 165} y={372} s={w(2, 'five', 0, 0, 2)} color={VIO}>5 choices</Lab>
        <Lab cx={VX[1] + 85} y={372} s={w(2, 'eight')} color={VIO}>8 choices</Lab>
      </Win>
      <EqSplit x={960} y={190} size={72} lastColor={TEAL} parts={[[T`6`, w(1, 'six')], [T`{}\times 8`, w(1, 'eight', 0, 0, 1)], [T`{}= 48`, w(1, 'forty eight')]]} />
      <EqSplit x={960} y={310} size={72} lastColor={VIO} parts={[[T`5`, w(2, 'five', 0, 0, 3)], [T`{}\times 8`, w(2, 'times')], [T`{}= 40`, w(2, 'forty')]]} />
      <EqSplit x={110} y={640} size={84} parts={[[T`48`, w(3, 'forty eight')], [T`{}+ 40`, w(3, 'plus')], [T`{}=`, w(3, 'makes')]]} />
      <AnswerBox x={640} y={640} w={240} showAt={w(3, 'makes')} fillAt={L4} value="88" />
      <Confetti x={760} y={700} start={L4} seed={9} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = mkw(scene);
  return (
    <>
      <Slot x={SX[0]} y={250} vals={[{ t: '5', s: w(1, 'front'), col: RED }]} />
      <Slot x={SX[1]} y={250} />
      <Slot x={SX[2]} y={250} vals={[{ t: '5', s: w(1, 'five'), col: VIO }]} glow={[[w(0, 'strictest'), w(1, 'five')]]} />
      <Strike x={80} y={335} w={190} start={w(1, 'front') + 8} />
      <Lab cx={SX[2] + 85} y={432} s={w(1, 'last')} color={VIO}>last digit first</Lab>
      <Chip x={1010} y={230} start={w(0, 'strictest')} color={VIO} soft size={52}>Key idea</Chip>
      <At x={1010} y={350} s={w(0, 'strictest')} style={{ whiteSpace: 'normal', width: 830, fontSize: 60, fontWeight: 900, lineHeight: 1.3 }}>
        Strictest digit first, <span style={{ color: OK }}>then split into cases.</span>
      </At>
      <SignOff start={w(2, 'catch') - 4} text="Catch you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-zero': Sol1Zero,
  'sol1-five': Sol1Five,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 235 on a green tile, 225 on a red tile with its twin 2s. No counts, no slots, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No Twins', <span key="u" style={{ color: RED }}>Allowed</span>]}>
    <div style={{ position: 'relative', width: 680, height: 560 }}>
      <div style={{ position: 'absolute', left: 40, top: 20, width: 440, height: 220, borderRadius: 36, background: OK, color: '#fff', fontSize: 125, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'rotate(-5deg)', boxShadow: '0 12px 30px rgba(30,40,80,0.2)' }}>235 ✓</div>
      <div style={{ position: 'absolute', left: 190, top: 300, width: 440, height: 220, borderRadius: 36, background: RED, color: '#fff', fontSize: 150, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'rotate(4deg)', boxShadow: '0 12px 30px rgba(30,40,80,0.2)' }}>
        <span style={{ border: '8px solid #fff', borderRadius: 24, padding: '8px 10px', lineHeight: 1, marginRight: 8 }}>22</span>5
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
