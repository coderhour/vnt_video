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

export const SLUG = '2026-12-24-light-hides-its-number';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const GOLD = '#f2b705';
const GREY = '#c3c9d4';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase is not spoken. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 64, color = INK, center = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 14}px)`, opacity: o }}><Tex tex={tex} size={Math.max(56, size)} color={color} /></div>;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Icon: React.FC<{ ok: boolean; x: number; y: number; start: number; end?: number; size?: number }> = ({ ok, x, y, start, end = INF, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- lamps and time lines ----------
const X0 = 300, X1 = 1700;
const tx = (t: number, TT: number, x0 = X0, x1 = X1) => x0 + (t * (x1 - x0)) / TT;

/** A lamp that flashes at the given frames. */
const Lamp: React.FC<{ x: number; y: number; r?: number; color: string; start?: number; end?: number; flash?: number[] }> = ({ x, y, r = 50, color, start = -99, end = INF, flash = [] }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const fl = Math.max(0, ...flash.map((s) => (f >= s && f < s + 24 ? Math.sin((Math.PI * (f - s)) / 24) : 0)));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <circle cx={x} cy={y} r={r * (1.5 + 0.7 * fl)} fill={color} opacity={0.14 + 0.2 * fl} />
      <circle cx={x} cy={y} r={r} fill={color} />
      <circle cx={x - r * 0.3} cy={y - r * 0.32} r={r * 0.28} fill="#fff" opacity={0.55} />
      <rect x={x - r * 0.55} y={y + r * 0.95} width={r * 1.1} height={r * 0.45} rx={r * 0.12} fill="#8a91a0" />
    </svg>
  );
};

type D = { t: number; a: number; label?: string; e?: number; ring?: boolean };
/** One light's time line: a grey axis and its blink dots (`ring` = an empty dashed ring). Label above or below. */
const TimeRow: React.FC<{ y: number; TT: number; color: string; dots: D[]; up?: boolean; start?: number; end?: number; x0?: number; x1?: number}> = ({
  y, TT, color, dots, up = false, start = -99, end = INF, x0 = X0, x1 = X1,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <line x1={x0 - 30} x2={x1 + 30} y1={y} y2={y} stroke={GREY} strokeWidth={6} strokeLinecap="round" />
      {dots.map((d, i) => {
        if (f < d.a || (d.e !== undefined && f >= d.e)) return null;
        const p = ease(f, d.a, 8) * (d.e === undefined ? 1 : 1 - ease(f, d.e - 7, 7));
        const x = tx(d.t, TT, x0, x1);
        return (
          <g key={i} opacity={p}>
            {d.ring
              ? <circle cx={x} cy={y} r={26} fill="none" stroke={color} strokeWidth={6} strokeDasharray="9 8" />
              : <circle cx={x} cy={y} r={26 * (0.6 + 0.4 * p)} fill={color} />}
            {d.label && <text x={x} y={up ? y - 42 : y + 78} textAnchor="middle" fontSize={52} fontWeight={900} fill={color} stroke={C.bg} strokeWidth={10} paintOrder="stroke">{d.label}</text>}
          </g>
        );
      })}
    </svg>
  );
};

/** Vertical bar at time t from y1 to y2 (gold = together, red = clash). */
const VBar: React.FC<{ x: number; y1: number; y2: number; start: number; end?: number; color?: string }> = ({ x, y1, y2, start, end = INF, color = GOLD }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  return <div style={{ position: 'absolute', left: x - 8, top: y1, width: 16, height: (y2 - y1) * p, borderRadius: 8, background: color, opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** A flag on a plain bar: pole + chip above. */
const Flag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, color = INK, children }) => (
  <>
    <VBar x={x} y1={y - 8} y2={y + 54} start={start} end={end} color={color} />
    <Chip x={x} y={y - 84} center start={start} end={end} color={color} soft size={52}>{children}</Chip>
  </>
);

/** The plain bar of the question figure. */
const PlainBar: React.FC<{ y: number; x0: number; x1: number; start?: number }> = ({ y, x0, x1, start = 0 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x0 - 30, top: y - 3, width: x1 - x0 + 60, height: 6, borderRadius: 3, background: GREY, opacity: ease(f, start, 10) }} />;
};

// ---------- the question and its choices ----------
const QText: React.FC<{ sz: number; m36?: number; m12?: number; mn?: number; mw?: number; mq?: number; w: number; x?: number; y: number }> = ({ sz, m36 = INF, m12 = INF, mn = INF, mw = INF, mq = INF, w, x = 60, y }) => {
  const f = useCurrentFrame();
  // constant weight and padding (lib Mark goes from 600 to 800, which reflows the card)
  const mk = (on: number, c: React.ReactNode) => <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{c}</span>;
  const n = <Tex tex="n" size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two lights blink together now and next blink together in {mk(m36, '36 seconds')}. One light blinks {mk(m12, 'every 12 seconds')}. The other blinks {mk(mn, <>every {n} seconds</>)}, where {n} is {mk(mw, 'a whole number')}. {mk(mq, <>How many values of {n} are possible?</>)}
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['1', '2', '3', '4', '9'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- divisor chips ----------
type St = { hi?: number; good?: number; bad?: number };
const Pill: React.FC<{ x: number; y: number; text: string; start: number; end?: number; st?: St; size?: number; dashed?: boolean }> = ({ x, y, text, start, end = INF, st = {}, size = 56, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  const bad = st.bad !== undefined && f >= st.bad;
  const good = !bad && st.good !== undefined && f >= st.good;
  const hi = !bad && !good && st.hi !== undefined && f >= st.hi;
  const col = bad ? RED : good ? OK : hi ? VIO : GREY;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - p) * 14}px) scale(${0.85 + 0.15 * p})`, boxSizing: 'border-box', minWidth: 96, textAlign: 'center', background: bad ? 'rgba(239,67,67,0.12)' : good ? OK : hi ? 'rgba(123,97,255,0.16)' : '#fff', color: bad ? RED : good ? '#fff' : INK, border: `5px ${dashed ? 'dashed' : 'solid'} ${col}`, borderRadius: 999, padding: '2px 18px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: p * (1 - ease(f, end - 7, 7)) * (bad ? 0.8 : 1), textDecoration: bad ? 'line-through' : undefined }}>
      {text}
    </div>
  );
};
const DIVS = [1, 2, 3, 4, 6, 9, 12, 18, 36];
const dx = (i: number) => 190 + i * 195;
const D48 = [1, 2, 3, 4, 6, 8, 12, 16, 24, 48];
const dx48 = (i: number) => 150 + i * 180;
const idx = (v: number) => DIVS.indexOf(v);
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; start: number; end?: number; color?: string; n?: boolean }> = ({ x1, x2, y, h, start, end = INF, color = VIO, n = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const rx = (x2 - x1) / 2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M ${x1} ${y} A ${rx} ${h} 0 0 1 ${x2} ${y}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {n && <text x={(x1 + x2) / 2} y={y - h - 14} textAnchor="middle" fontSize={56} fontWeight={900} fontStyle="italic" fill={color} opacity={ease(f, start + 8, 8)}>n</text>}
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tT = wf(scene, 0, 'together');
  const tH = wf(scene, 0, 'hiding');
  return (
    <>
      <Lamp x={680} y={560} r={110} color={GRN} start={-10} flash={[tT]} />
      <Lamp x={1240} y={560} r={110} color={VIO} start={-10} flash={[tT]} />
      <Dot x={1240} y={300} value="?" start={tH} color={VIO} size={140} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['one', 'two', 'three', 'four', 'nine'].map((w) => wf(scene, 3, w));
  const t36 = wf(scene, 1, 'thirty six'), t12 = wf(scene, 2, 'twelve'), tN = wf(scene, 2, 'every n');
  return (
    <>
      <QText w={1800} sz={50} y={130} m36={t36} m12={t12} mn={tN} mw={wf(scene, 2, 'whole number')} mq={wf(scene, 3, 'how many')} />
      <PlainBar y={540} x0={X0} x1={X1} start={wf(scene, 1, 'now')} />
      <Flag x={X0} y={500} start={wf(scene, 1, 'now')}>now</Flag>
      <Flag x={X1} y={500} start={t36}>36 s</Flag>
      <Chip x={620} y={582} center start={t12} color={GRN} size={52}>every 12 s</Chip>
      <Chip x={1240} y={582} center start={wf(scene, 2, 'every n')} color={VIO} size={52}>every <i>n</i> s</Chip>
      <ChoiceRow x={120} y={705} size={56} start={at(scene, 1, 0)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tNever = wf(scene, 0, 'never');
  const shade = ease(f, tNever, 14);
  return (
    <>
      <QText w={1800} sz={48} y={130} />
      <PlainBar y={540} x0={X0} x1={X1} />
      <Flag x={X0} y={500} start={0}>now</Flag>
      <Flag x={X1} y={500} start={0}>36 s</Flag>
      <div style={{ position: 'absolute', left: X0 + 24, top: 505, width: X1 - X0 - 48, height: 70, borderRadius: 16, background: RED, opacity: 0.12 * shade }} />
      <Label x={(X0 + X1) / 2} y={590} start={tNever} end={wf(scene, 1, 'counting')} size={56} color={RED}>never together</Label>
      <Chip x={(X0 + X1) / 2} y={590} center start={wf(scene, 1, 'counting')} color={VIO} size={56}>how many <i>n</i>?</Chip>
      <ChoiceRow x={120} y={730} size={48} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QText x={60} y={130} w={1240} sz={48} />
    <PlainBar y={665} x0={170} x1={1130} />
    <Flag x={170} y={625} start={0}>now</Flag>
    <Flag x={1130} y={625} start={0}>36 s</Flag>
    <ChoiceRow x={60} y={730} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the divisors ----------
const Divisors: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const RY = 330;
  const ARX = [0, 1, 2, 3, 4].map((k) => tx(9 * k, 36));
  const tJ = wf(scene, 1, 'equal');
  const pr = [sq(scene, 2, 'one thirty'), sq(scene, 2, 'two eighteen', 'thirty six'), sq(scene, 2, 'three twelve', 'eighteen')];
  const p2 = sq(scene, 3, 'four nine', 'then');
  const t6 = wf(scene, 3, 'six', 0, 0, 0);
  const tAll = wf(scene, 3, 'nine divisors');
  const chip = (v: number, s: number) => <Pill key={v} x={dx(idx(v))} y={640} text={String(v)} start={s} />;
  return (
    <>
      <Lamp x={130} y={RY} r={48} color={VIO} start={-10} end={L[2]} />
      <TimeRow y={RY} TT={36} color={VIO} up={false} dots={[
        { t: 0, a: 0, label: 'now' },
        { t: 36, a: wf(scene, 0, 'again'), label: '36 s' },
      ]} end={L[2]} />
      {[0, 1, 2, 3].map((k) => (
        <Arc key={k} x1={ARX[k]} x2={ARX[k + 1]} y={RY} h={70} start={tJ + k * 12} end={L[2]} n />
      ))}
      <Eq x={960} y={430} start={wf(scene, 1, 'divides')} end={L[2]} tex={T`n \text{ divides } 36`} size={72} />
      {/* L3-L4: divisor chips in pairs */}
      {chip(1, pr[0][0])}{chip(36, pr[0][1])}
      {chip(2, pr[1][0])}{chip(18, pr[1][1])}
      {chip(3, pr[2][0])}{chip(12, pr[2][1])}
      {chip(4, p2[0])}{chip(9, p2[1])}
      {chip(6, t6)}
      <Arc x1={dx(0)} x2={dx(8)} y={590} h={190} start={pr[0][1]} />
      <Arc x1={dx(1)} x2={dx(7)} y={590} h={145} start={pr[1][1]} />
      <Arc x1={dx(2)} x2={dx(6)} y={590} h={100} start={pr[2][1]} />
      <Arc x1={dx(3)} x2={dx(5)} y={590} h={60} start={p2[1]} />
      <Label x={dx(4)} y={730} start={t6 + 6} size={52}>6 × 6</Label>
      <Chip x={dx(4)} y={260} center start={tAll} color={VIO} size={54}>9 divisors</Chip>
    </>
  );
};

// ---------- solution 1: test them ----------
const Test: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const GY = 280, VY = 470;
  const g = sq(scene, 0, 'twelve twenty thirty', 'at');
  const o = sq(scene, 1, 'one two three four six twelve');
  const tBoth = wf(scene, 1, 'both');
  const tSoon = wf(scene, 2, 'soon');
  const tCross = wf(scene, 2, 'cross');
  const n9 = sq(scene, 3, 'nine eighteen seven six', 'blinks at');
  const miss = sq(scene, 3, 'twelve twenty', 'misses');
  const tWorks = wf(scene, 3, 'works');
  const tThen = wf(scene, 4, 'then');
  const tAnd = wf(scene, 4, 'and thirty six waits');
  const tUntil = wf(scene, 4, 'until');
  const small = [1, 2, 3, 4, 6, 12];
  const stOf = (v: number): St => {
    const k = small.indexOf(v);
    if (k >= 0) return { hi: o[k], bad: tCross };
    if (v === 9) return { good: tWorks };
    if (v === 18) return { good: tThen };
    return { good: tUntil };
  };
  const ex = tx(12, 36);
  return (
    <>
      <Win from={-1} to={L[5]}>
        <Lamp x={130} y={GY} r={46} color={GRN} start={-10} />
        <Lamp x={130} y={VY} r={46} color={VIO} start={-10} />
        <TimeRow y={GY} TT={36} color={GRN} up dots={[
          { t: 0, a: 0, label: '0' },
          { t: 12, a: g[0], label: '12' }, { t: 24, a: g[1], label: '24' }, { t: 36, a: g[2], label: '36' },
        ]} />
        <TimeRow y={VY} TT={36} color={VIO} dots={[
          { t: 0, a: 0 }, { t: 36, a: n9[3], label: '36', e: L[4] },
          { t: 12, a: tBoth, e: L[3] },
          { t: 9, a: n9[0], label: '9', e: L[4] }, { t: 18, a: n9[1], label: '18', e: L[4] }, { t: 27, a: n9[2], label: '27', e: L[4] },
          { t: 12, a: miss[0], ring: true, e: L[4] }, { t: 24, a: miss[1], ring: true, e: L[4] },
          { t: 18, a: wf(scene, 4, 'eighteen', 0, 0, 1), label: '18', e: tAnd }, { t: 36, a: wf(scene, 4, 'then', 1), label: '36', e: tAnd },
          { t: 36, a: tUntil, label: '36' },
        ]} />
        <Chip x={370} y={160} start={wf(scene, 0, 'first')} color={GRN} size={50}>every 12 s</Chip>
        <Chip x={230} y={560} start={n9[0] - 6} end={wf(scene, 4, 'eighteen') - 4} color={VIO} size={50}><i>n</i> = 9</Chip>
        <Chip x={230} y={560} start={wf(scene, 4, 'eighteen') - 4} end={tAnd} color={VIO} size={50}><i>n</i> = 18</Chip>
        <Chip x={230} y={560} start={tAnd} color={VIO} size={50}><i>n</i> = 36</Chip>
        <VBar x={ex} y1={GY - 14} y2={VY + 40} start={tBoth} end={L[3]} color={RED} />
        <Label x={ex + 40} y={345} center={false} start={tBoth} end={tSoon} size={52} color={RED}>both blink!</Label>
        <Label x={ex + 40} y={345} center={false} start={tSoon} end={L[3]} size={52} color={RED}>too soon!</Label>
        <Icon ok x={1790} y={VY - 100} start={tWorks} end={L[4]} />
        <Icon ok x={1790} y={VY - 100} start={tThen} end={tAnd} />
        <Icon ok x={1790} y={VY - 100} start={tUntil} />
        {DIVS.map((v, i) => (
          <Pill key={v} x={dx(i)} y={700} text={String(v)} start={-4 + i} st={stOf(v)} />
        ))}
      </Win>
      <Win from={L[5]}>
        {[9, 18, 36].map((v, i) => <Dot key={v} x={420 + i * 260} y={330} value={String(v)} start={L[5] + i * 4} color={GRN} size={150} />)}
        <Dot x={1400} y={330} value="?" start={L[5] + 12} end={L[6]} color={VIO} size={150} />
        <Badge x={1400} y={330} value="3" start={wf(scene, 6, 'three')} />
        <Confetti x={1400} y={330} start={wf(scene, 6, 'three')} seed={3} />
        <Label x={960} y={500} start={L[5] + 6} end={L[6]} size={56}>How many values of <i>n</i>?</Label>
        <ChoiceRow x={420} y={620} size={64} greenAt={wf(scene, 6, 'three')} />
      </Win>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2: primes ----------
const Tile: React.FC<{ x: number; y: number; v: number; start: number; color?: string; to?: [number, number, number]; end?: number; dashed?: boolean }> = ({ x, y, v, start, color = GRN, to, end = INF, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = to ? ease(f, to[2], 22) : 0;
  const cx = to ? x + (to[0] - x) * p : x, cy = to ? y + (to[1] - y) * p : y;
  const col = to && p > 0.5 ? VIO : color;
  return (
    <div style={{ position: 'absolute', left: cx - 55, top: cy - 5 - Math.sin(Math.PI * p) * 30, width: 110, height: 100, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: dashed ? col : '#fff', background: dashed ? '#fff' : col, border: dashed ? `5px dashed ${col}` : 'none', transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: dashed ? 'none' : '0 5px 14px rgba(30,40,80,0.14)' }}>{dashed ? '' : v}</div>
  );
};
const Times: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => (
  <Label x={x} y={y} start={start} end={end} size={60} color={INK}>×</Label>
);
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const a = sq(scene, 0, 'two two three three', 'is');
  const b = sq(scene, 1, 'two two three', 'is');
  const tSingle = wf(scene, 1, 'single');
  const tNeeds = wf(scene, 1, 'needs');
  const tLcm = wf(scene, 2, 'least');
  const tMust = wf(scene, 3, 'must');
  const tMult = wf(scene, 3, 'multiple');
  const slideT = wf(scene, 3, 'come');
  const AX = [480, 650, 820, 990];
  const AY = 190, BY = 325, NY = 640;
  const r5 = sq(scene, 4, 'one two four', 'so n is');
  const r5b = wf(scene, 4, 'nine times four');
  const w6 = sq(scene, 5, 'nine eighteen thirty');
  const tTv = wf(scene, 5, 'three values');
  const CX = [380, 960, 1540];
  return (
    <>
      <Win from={-1} to={L[4]}>
        <Eq x={270} y={AY - 5} center={false} start={a[0] - 10} tex="36 =" size={72} />
        {[2, 2, 3, 3].map((v, i) => (
          <Tile key={i} x={AX[i] + 55} y={AY} v={v} start={a[i]} color={v === 2 ? GRN : C.amber} />
        ))}
        {[0, 1].map((k) => <Tile key={`c${k}`} x={AX[k + 2] + 55} y={AY} v={3} start={slideT} color={C.amber} to={[AX[k] + 55, NY, slideT]} />)}
        {[0, 1, 2].map((i) => <Times key={i} x={AX[i] + 140} y={AY + 10} start={a[i + 1]} />)}
        <Eq x={270} y={BY - 5} center={false} start={b[0] - 10} tex="12 =" size={72} />
        {[2, 2, 3].map((v, i) => <Tile key={i} x={AX[i] + 55} y={BY} v={v} start={b[i]} color={v === 2 ? GRN : C.amber} />)}
        {[0, 1].map((i) => <Times key={i} x={AX[i] + 140} y={BY + 10} start={b[i + 1]} />)}
        <Tile x={AX[3] + 55} y={BY} v={0} start={tNeeds} color={RED} dashed end={L[3]} />
        <Label x={AX[3] + 160} y={BY + 15} center={false} start={tNeeds} end={L[3]} size={52} color={RED}>no partner</Label>
        <Eq x={960} y={460} start={tLcm} end={L[4]} tex={T`\text{LCM}(12, n) = 36`} size={72} />
        <Eq x={270} y={NY - 5} center={false} start={tMust} tex="n =" size={72} />
        {[0, 1].map((i) => <Times key={`n${i}`} x={AX[i] + 140} y={NY + 10} start={slideT + 22} />)}
        <Label x={AX[2] + 55} y={NY + 3} start={slideT + 22} size={72} color={VIO} weight={900}>?</Label>
        <Chip x={1080} y={NY - 2} start={tMult} color={VIO} size={54}>multiple of 9</Chip>
      </Win>
      <Win from={L[4]} to={L[6]}>
        <Eq x={960} y={145} start={wf(scene, 4, 'which')} tex={T`36 = 9 \times 4`} size={84} />
        {CX.map((cx, i) => (
          <Eq key={i} x={cx} y={360} start={r5[i]} tex={T`9 \times ${[1, 2, 4][i]}`} size={80} />
        ))}
        <Label x={960} y={275} start={r5[2]} size={52} color={VIO}>1, 2, 4 divide 4</Label>
        {CX.map((cx, i) => <Dot key={i} x={cx} y={600} value={String([9, 18, 36][i])} start={w6[i]} color={GRN} size={140} />)}
        <Chip x={960} y={740} center start={tTv} color={OK} size={56}>3 values</Chip>
      </Win>
      <Win from={L[6]}>
        <div style={{ position: 'absolute', left: 260, top: 330, width: 1400, boxSizing: 'border-box', background: C.card, border: `6px solid ${GRN}`, borderRadius: 32, padding: '30px 36px', textAlign: 'center', fontSize: 66, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          Long list of divisors?<br /><span style={{ color: GRN }}>Work from the primes.</span>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ v: string; start: number; x?: number; xAt: number; end?: number }> = ({ v, start, xAt, end = INF }) => (
  <>
    <Chip x={150} y={150} start={start} end={end} color={RED} soft size={64}>{v}</Chip>
    <Icon ok={false} x={280} y={173} start={xAt} end={end} size={64} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const CY = 330;
  const TX: Record<number, number> = { 9: 600, 12: 840, 18: 1080, 36: 1320 };
  const pill = (v: number, s: number, st: St, end?: number, dashed?: boolean) => <Pill key={v} x={TX[v]} y={CY} text={String(v)} start={s} st={st} end={end} dashed={dashed} />;
  const t0 = wf(scene, 0, 'every');
  const t4 = wf(scene, 1, 'twelve');
  const tMeet = wf(scene, 1, 'meet');
  const tLeft = wf(scene, 2, 'left');
  const tBlink = wf(scene, 2, 'every thirty');
  const tStop = wf(scene, 3, 'stopped');
  const tTest = wf(scene, 3, 'test');
  const ex = tx(12, 36);
  return (
    <>
      <Win from={L[0]} to={L[1]}>
        <TrapHead v="9" start={L[0] + 2} xAt={wf(scene, 0, 'never')} />
        {DIVS.map((v, i) => <Pill key={v} x={dx(i)} y={CY + 40} text={String(v)} start={t0 + i * 3} />)}
        <Label x={960} y={500} start={wf(scene, 0, 'never')} size={56} color={RED}>every divisor counted, none tested</Label>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <TrapHead v="4" start={L[1] + 2} xAt={tMeet} />
        {pill(9, L[1], { good: 0 })}{pill(18, L[1], { good: 0 })}{pill(36, L[1], { good: 0 })}
        {pill(12, t4, { hi: t4, bad: tMeet })}
        <Lamp x={130} y={540} r={44} color={GRN} start={wf(scene, 1, 'both')} />
        <Lamp x={130} y={690} r={44} color={VIO} start={wf(scene, 1, 'both')} />
        <TimeRow y={540} TT={36} color={GRN} up dots={[{ t: 0, a: 0, label: '0' }, { t: 12, a: wf(scene, 1, 'both'), label: '12' }]} start={wf(scene, 1, 'both')} />
        <TimeRow y={690} TT={36} color={VIO} dots={[{ t: 0, a: 0 }, { t: 12, a: wf(scene, 1, 'every twelve', 1) }]} start={wf(scene, 1, 'both')} />
        <VBar x={ex} y1={528} y2={730} start={tMeet} color={RED} />
        <Label x={ex + 40} y={595} center={false} start={tMeet} size={52} color={RED}>meet at 12 s</Label>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <TrapHead v="2" start={L[2] + 2} xAt={tBlink - 10} />
        {pill(9, L[2], { good: 0 })}{pill(18, L[2], { good: 0 })}
        {pill(36, tLeft, { good: tBlink }, undefined, true)}
        <Label x={960} y={500} start={tBlink} size={56} color={OK}>a light can blink every 36 s</Label>
        <Label x={960} y={500} start={tLeft} end={tBlink} size={56} color={RED}>36 left out</Label>
      </Win>
      <Win from={L[3]}>
        <TrapHead v="1" start={L[3] + 2} xAt={tTest - 10} />
        {pill(9, L[3], { good: 0 })}
        {pill(18, tTest, { good: tTest })}{pill(36, tTest + 6, { good: tTest + 6 })}
        <Label x={960} y={500} start={tStop} end={tTest} size={56} color={RED}>stopped at 9</Label>
        <Label x={960} y={500} start={tTest} size={56} color={OK}>test the whole list</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; t1: number; t2: number }> = ({ x, y, w, sz, t1, t2 }) => {
  const f = useCurrentFrame();
  const n = <Tex tex="n" size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4 }}>
      <span style={{ opacity: ease(f, t1, 10) }}>Two lights blink together now and next together in 48 seconds. </span>
      <span style={{ opacity: ease(f, t2, 10) }}>One blinks every 16 seconds, the other every {n} seconds. How many whole numbers {n} are possible?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={120} y={250} w={1680} sz={56} t1={0} t2={at(scene, 1, 0)} />
    <PlainBar y={700} x0={X0} x1={X1} start={wf(scene, 0, 'now')} />
    <Flag x={X0} y={660} start={wf(scene, 0, 'now')}>now</Flag>
    <Flag x={X1} y={660} start={wf(scene, 0, 'forty eight')}>48 s</Flag>
    <Chip x={620} y={745} center start={wf(scene, 1, 'sixteen')} color={GRN} size={52}>every 16 s</Chip>
    <Chip x={1240} y={745} center start={wf(scene, 1, 'other')} color={VIO} size={52}>every <i>n</i> s</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={240} w={1240} sz={50} t1={0} t2={0} />
    <PlainBar y={760} x0={170} x1={1130} />
    <Flag x={170} y={720} start={0}>now</Flag>
    <Flag x={1130} y={720} start={0}>48 s</Flag>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const d = sq(scene, 0, 'one two three four six eight twelve sixteen twenty forty', 'are');
  const x = sq(scene, 1, 'one two four eight sixteen', 'divide sixteen');
  const k = sq(scene, 2, 'three six twelve twenty forty', 'leaves');
  const sk = sq(scene, 2, 'sixteen thirty', 'skip');
  const sw = L[3] + 26; // hold the time lines a little: 32 is spoken just before L[3]
  const keep = [3, 6, 12, 24, 48];
  const out = [1, 2, 4, 8, 16];
  const GY = 540, VY = 690, TT = 48;
  const stOf = (v: number): St => {
    const i = out.indexOf(v);
    if (i >= 0) return { bad: x[i] };
    return { good: k[keep.indexOf(v)] };
  };
  return (
    <>
      <Win from={-1} to={sw}>
        {D48.map((v, i) => <Pill key={v} x={dx48(i)} y={260} text={String(v)} start={d[i]} st={stOf(v)} />)}
        <Label x={960} y={370} start={wf(scene, 1, 'soon')} end={L[2]} size={52} color={RED}>cross out: they'd meet too soon</Label>
        <Lamp x={130} y={GY} r={44} color={GRN} start={L[2]} />
        <Lamp x={130} y={VY} r={44} color={VIO} start={L[2]} />
        <TimeRow y={GY} TT={TT} color={GRN} up start={L[2]} dots={[{ t: 0, a: 0, label: '0' }, { t: 16, a: sk[0], label: '16' }, { t: 32, a: sk[1], label: '32' }, { t: 48, a: L[2], label: '48' }]} />
        <TimeRow y={VY} TT={TT} color={VIO} start={L[2]} dots={[{ t: 0, a: 0 }, { t: 48, a: L[2] }, { t: 16, a: sk[0], ring: true }, { t: 32, a: sk[1], ring: true }]} />
        <Label x={1000} y={760} start={wf(scene, 2, 'skip')} size={52} color={OK}>no violet blink here</Label>
      </Win>
      <Win from={sw}>
        {keep.map((v, i) => <Dot key={v} x={300 + i * 230} y={380} value={String(v)} start={sw + i * 4} color={GRN} size={140} />)}
        <Dot x={1560} y={380} value="?" start={sw + 12} end={L[4]} color={VIO} size={150} />
        <Badge x={1560} y={380} value="5" start={wf(scene, 4, 'five')} />
        <Confetti x={1560} y={380} start={wf(scene, 4, 'five')} seed={5} />
        <Label x={960} y={560} start={sw + 6} size={56}>How many values of <i>n</i>?</Label>
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const card = (y: number, s: number, children: React.ReactNode, color = GRN) => (
    <Win from={s} to={INF}>
      <div style={{ position: 'absolute', left: 160, top: y, width: 1600, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '14px 30px', textAlign: 'center', fontSize: 62, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
    </Win>
  );
  return (
    <>
      {card(190, wf(scene, 0, 'must'), <><i>n</i> divides the meeting time</>)}
      {card(350, wf(scene, 0, 'bring'), <>and brings the missing factor</>, VIO)}
      {card(540, wf(scene, 1, 'list'), <>List the divisors</>)}
      {card(700, wf(scene, 1, 'cross'), <>Cross out early meetings</>, RED)}
      <SignOff start={at(scene, 2, 0.1)} text="Stay bright!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-divisors': Divisors,
  'sol1-test': Test,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two lamps, "every 12 s" / "every ? s", a plain bar from now to "36 s". No answer, no dots.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Flash', 'Together', <span key="u" style={{ color: RED }}>Again?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <circle cx={190} cy={140} r={150} fill={GRN} opacity={0.16} />
      <circle cx={490} cy={140} r={150} fill={VIO} opacity={0.16} />
      <circle cx={190} cy={140} r={92} fill={GRN} />
      <circle cx={490} cy={140} r={92} fill={VIO} />
      <circle cx={160} cy={108} r={26} fill="#fff" opacity={0.55} />
      <circle cx={460} cy={108} r={26} fill="#fff" opacity={0.55} />
      <rect x={150} y={242} width={80} height={36} rx={10} fill="#8a91a0" />
      <rect x={450} y={242} width={80} height={36} rx={10} fill="#8a91a0" />
      <rect x={40} y={310} width={290} height={84} rx={42} fill={GRN} />
      <text x={185} y={368} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff">12 s</text>
      <rect x={350} y={310} width={290} height={84} rx={42} fill={VIO} />
      <text x={495} y={368} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff">? s</text>
      <line x1={60} x2={620} y1={500} y2={500} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
      <rect x={52} y={450} width={16} height={100} rx={8} fill={INK} />
      <rect x={592} y={450} width={16} height={100} rx={8} fill={INK} />
      <text x={60} y={620} textAnchor="middle" fontSize={54} fontWeight={800} fill={C.muted}>now</text>
      <text x={590} y={620} textAnchor="middle" fontSize={54} fontWeight={800} fill={C.muted}>36 s</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
