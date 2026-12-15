import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-three-temps-gaps-twenty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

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

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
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

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

const TEAL = '#14b8a6';
const GREY = '#9aa3ad';
const X = (v: number, off = 0) => 960 + 110 * (v - off);
const VALS = [-6, -4, -1, 0, 3, 4, 6];
const VVALS = [-5, -2, -1, 1, 4, 5, 7];
const sg = (v: number) => (v < 0 ? `−${-v}` : `${v}`);
const tx = (v: number) => (v < 0 ? `-${-v}` : `${v}`);
const GAPT = T`\text{gap}`;
const ABS = T`|${vc('a')}-${vc('b')}|+|${vc('b')}-${vc('c')}|+|${vc('c')}-${vc('a')}|=20`;

// ---------- svg pieces ----------
const Svg: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080} viewBox="0 0 1920 1080" opacity={o}>{children}</svg>
);

/** A horizontal arrow drawn from x1 to x2 (left or right). */
const Arr: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; dur?: number; end?: number; w?: number }> = ({ x1, x2, y, color, start, dur = 18, end = INF, w = 10 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const d = Math.sign(x2 - x1);
  const tip = x1 + (x2 - x1) * p;
  const body = Math.abs(tip - x1) > 24 ? tip - d * 22 : x1;
  return (
    <Svg o={1 - ease(f, end - 7, 7)}>
      <line x1={x1} y1={y} x2={body} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {Math.abs(tip - x1) > 24 && <polygon points={`${tip},${y} ${tip - d * 30},${y - 17} ${tip - d * 30},${y + 17}`} fill={color} />}
    </Svg>
  );
};

/** A bracket over a stretch of the line, ticks pointing down; optional label above it. */
const Brk: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; end?: number; label?: string; labelAt?: number; w?: number }> = ({ x1, x2, y, color, start, end = INF, label, labelAt = start, w = 10 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 20);
  const o = 1 - ease(f, end - 7, 7);
  return (
    <>
      <Svg o={o}>
        <path d={`M ${x1} ${y + 18} V ${y} H ${x1 + (x2 - x1) * p} ${p > 0.98 ? `V ${y + 18}` : ''}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
      {label && f >= labelAt && (
        <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y - 66, transform: `translateX(-50%) scale(${pop(f, labelAt)})`, fontSize: 56, fontWeight: 900, color, opacity: o, whiteSpace: 'nowrap' }}>{label}</div>
      )}
    </>
  );
};

type Lit = { v: number; c: string; from: number; to?: number };
/** The number line: draws in at `start`, the list dots drop on it, tick labels under each. */
const NL: React.FC<{ y?: number; off?: number; vals?: number[]; start?: number; dotAt?: number[]; lit?: Lit[]; ring?: Lit[]; end?: number }> = ({
  y = 560, off = 0, vals = VALS, start = -100, dotAt, lit = [], ring = [], end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const p = ease(f, start, 22);
  const da = dotAt ?? vals.map((_, i) => start + 22 + i * 6);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: 190, top: y - 4, width: 1540 * p, height: 8, borderRadius: 4, background: MET }} />
      {vals.map((v, i) => {
        const x = X(v, off);
        const a = da[i];
        if (f < a) return null;
        const e = ease(f, a, 10);
        const l = [...lit].reverse().find((q) => q.v === v && f >= q.from && (q.to === undefined || f < q.to));
        const r = [...ring].reverse().find((q) => q.v === v && f >= q.from && (q.to === undefined || f < q.to));
        const s = l ? 1 + 0.3 * Math.max(0, 1 - (f - l.from) / 10) : 1;
        return (
          <div key={v}>
            <div style={{ position: 'absolute', left: x - 2, top: y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: e }} />
            {r && <div style={{ position: 'absolute', left: x - 27, top: y - 27, width: 54, height: 54, borderRadius: '50%', boxSizing: 'border-box', border: `7px solid ${r.c}` }} />}
            <div style={{ position: 'absolute', left: x - 18, top: y - 18 - (1 - e) * 60, width: 36, height: 36, borderRadius: '50%', background: l ? l.c : GREY, opacity: e, transform: `scale(${s})`, boxShadow: '0 3px 8px rgba(30,40,80,0.25)' }} />
            <div style={{ position: 'absolute', left: x - 70, top: y + 30, width: 140, textAlign: 'center', fontSize: 50, fontWeight: 800, color: l ? l.c : C.ink, opacity: e, whiteSpace: 'nowrap' }}>{sg(v)}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card, the log chips, the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ y?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ y = 150, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In how many ways can you {mk(m2, 'choose three different numbers')} <V>a</V>, <V>b</V>, <V>c</V> from{' '}
      {mk(m1, <Tex tex="-6, -4, -1, 0, 3, 4, 6" size={48} />)} so that {mk(m3, <Tex tex={ABS} size={48} />)}? ({mk(m4, 'The order of the three numbers does not matter.')})
    </div>
  );
};

const CHOICES = ['2', '4', '6', '8', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; center?: boolean; start?: number; end?: number }> = ({ x, y, size, pulses, greenAt = INF, center = false, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7), ...(center ? { opacity: ease(f, start, 8) } : fadeUp(f, start, 8)) }}>
      {CHOICES.map((c, i) => {
        const pv = pulses ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26))) : 0;
        const lit = pulses ? 0.5 + 0.5 * ease(f, pulses[i], 8) : 1;
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : pv > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 3px 12px rgba(30,40,80,0.10)', opacity: lit, transform: `scale(${gp * (1 + 0.08 * pv)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const CHW = 100, CHG = 14;
/** The seven readings as chips in a row. */
const LogRow: React.FC<{ cx: number; y: number; scale?: number; vals?: number[]; start?: number; pulses?: number[]; picks?: Record<number, number>; end?: number }> = ({ cx, y, scale = 1, vals = VALS, start = 0, pulses = [], picks = {}, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const Wd = vals.length * CHW + (vals.length - 1) * CHG;
  return (
    <div style={{ position: 'absolute', left: cx - Wd / 2, top: y, width: Wd, display: 'flex', gap: CHG, transformOrigin: '50% 0', transform: `scale(${scale})`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {vals.map((v, i) => {
        const pv = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 24)));
        const pk = picks[v] !== undefined && f >= picks[v];
        return (
          <div key={v} style={{ width: CHW, height: 72, boxSizing: 'border-box', borderRadius: 18, background: C.card, border: `5px solid ${pk ? VIO : pv > 0.05 ? AMB : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: pk ? VIO : C.ink, transform: `scale(${1 + 0.12 * pv})`, boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
            {sg(v)}
          </div>
        );
      })}
    </div>
  );
};

const Thermo: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg style={{ position: 'absolute', left: x, top: y }} width={70} height={150} viewBox="0 0 70 150">
    <rect x={24} y={6} width={22} height={100} rx={11} fill="#fff" stroke={MET} strokeWidth={5} />
    <circle cx={35} cy={118} r={24} fill={RED} stroke={MET} strokeWidth={5} />
    <rect x={30} y={44} width={10} height={70} rx={5} fill={RED} />
  </svg>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pill = wf(scene, 0, 'gaps add to');
  return (
    <>
      <Thermo x={470} y={150} />
      <Label x={1000} y={170} start={0} size={72} weight={900}>Caspian&apos;s log</Label>
      <Chip x={960} y={285} center start={wf(scene, 0, 'seven')} color={GRN} soft size={52}>7 readings</Chip>
      <LogRow cx={960} y={400} scale={1.6} pulses={VALS.map((_, i) => 6 + i * 8)} />
      <div style={{ position: 'absolute', left: 960, top: 620, transform: `translateX(-50%) scale(${0.9 + 0.1 * ease(f, pill, 12)})`, opacity: ease(f, pill, 10), background: C.card, border: `5px solid ${VIO}`, borderRadius: 999, padding: '6px 44px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
        gaps add to <span style={{ color: VIO }}>20</span> ?
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const nums = sq(scene, 1, 'negative negative negative zero three four six');
  const pulses = sq(scene, 4, 'two four six eight twelve');
  return (
    <>
      <QCard m1={wf(scene, 1, 'negative six')} m2={wf(scene, 2, 'three')} m4={wf(scene, 2, 'the order')} m3={wf(scene, 3, 'absolute')} />
      <Label x={60} y={456} center={false} start={8} size={48}>Caspian&apos;s log</Label>
      <LogRow cx={960 + 100 * k} y={400 + 40 * k} scale={1.6 - 0.6 * k} pulses={nums} />
      <ChoiceRow x={960} y={640} size={54} center pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const g = [wf(scene, 1, 'the gaps'), wf(scene, 1, 'the gaps', 0, 22), wf(scene, 1, 'the gaps', 0, 42)];
  const r = [wf(scene, 1, 'four'), wf(scene, 1, 'seven'), wf(scene, 1, 'and three', 1)];
  return (
    <>
      <QCard />
      <ChoiceRow x={60} y={405} size={48} />
      <LogRow cx={560} y={510} picks={{ 3: wf(scene, 1, 'three'), [-1]: wf(scene, 1, 'negative one'), 6: wf(scene, 1, 'and six', 1) }} />
      <Chip x={960} y={615} center start={wf(scene, 0, 'each absolute')} end={L2} color={GRN} soft size={52}>
        <Tex tex={T`|${vc('a')}-${vc('b')}|`} size={56} color={GRN} />
        <span>= how far apart</span><V>a</V><span>and</span><V>b</V><span>are</span>
      </Chip>
      <EqSplit x={100} y={610} size={56} parts={[[T`|3-(-1)|=`, g[0]], [T`4`, r[0]]]} />
      <EqSplit x={100} y={685} size={56} parts={[[T`|{-}1-6|=`, g[1]], [T`7`, r[1]]]} />
      <EqSplit x={100} y={760} size={56} parts={[[T`|6-3|=`, g[2]], [T`3`, r[2]]]} />
      <EqSplit x={1050} y={650} size={64} parts={[[T`4+7+3=`, wf(scene, 1, 'make')], [T`14`, wf(scene, 1, 'fourteen')]]} />
      <Chip x={1050} y={755} start={wf(scene, 1, 'not twenty', 1)} color={MET} soft size={56}>≠ 20 ✗</Chip>
    </>
  );
};

// ---------- the two pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={125} />
    <ChoiceRow x={60} y={400} size={54} />
    <LogRow cx={460} y={540} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-100} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-walk ----------
const LY = 560; // number line y (solution scenes)
const AY = 490; // out arrows
const BY = 700; // back arrow

const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const lineAt = wf(scene, 0, 'number line');
  const dAt = VALS.map((_, i) => wf(scene, 0, 'number line', 1) + i * 6);
  // L5: the middle dot hops between list values; the walk length label stays 20
  const h1 = L5 + 100, h2 = L5 + 122, h3 = L5 + 144;
  const m = f < h1 ? 0 : f < h2 ? -1 : f < h3 ? 3 : 0;
  const s5 = at(scene, 4, 0);
  const lit: Lit[] = [
    { v: -4, c: AMB, from: wf(scene, 1, 'smallest'), to: L3 },
    { v: -1, c: AMB, from: wf(scene, 1, 'middle'), to: L3 },
    { v: 4, c: AMB, from: wf(scene, 1, 'largest'), to: L3 },
    { v: -6, c: VIO, from: wf(scene, 2, 'negative six'), to: L5 },
    { v: 0, c: VIO, from: wf(scene, 2, 'zero'), to: L5 },
    { v: 4, c: VIO, from: wf(scene, 2, 'and four', 1), to: L5 },
    { v: -6, c: VIO, from: L5 },
    { v: 4, c: VIO, from: L5 },
    { v: 0, c: AMB, from: L5, to: h1 },
    { v: -1, c: AMB, from: h1, to: h2 },
    { v: 3, c: AMB, from: h2, to: h3 },
    { v: 0, c: AMB, from: h3 },
  ];
  return (
    <>
      <NL y={LY} start={lineAt} dotAt={dAt} lit={lit} />
      <Chip x={960} y={250} center start={wf(scene, 0, 'sort')} end={L2} color={VIO} soft size={56}>sort: smallest → middle → largest</Chip>

      {/* L2: the walk, schematic */}
      <Label x={X(-4)} y={350} start={wf(scene, 1, 'smallest')} end={L3} size={48} color={AMB}>smallest</Label>
      <Label x={X(-1)} y={350} start={wf(scene, 1, 'middle')} end={L3} size={48} color={AMB}>middle</Label>
      <Label x={X(4)} y={350} start={wf(scene, 1, 'largest')} end={L3} size={48} color={AMB}>largest</Label>
      <Arr x1={X(-4)} x2={X(-1)} y={AY} color={GRN} start={wf(scene, 1, 'to the middle')} end={L3} />
      <Arr x1={X(-1)} x2={X(4)} y={AY} color={GRN} start={wf(scene, 1, 'to the largest')} end={L3} />
      <Arr x1={X(4)} x2={X(-4)} y={BY} color={VIO} start={wf(scene, 1, 'then back')} dur={26} end={L3} />
      <Label x={(X(-4) + X(-1)) / 2} y={425} start={wf(scene, 1, 'gaps')} end={L3} size={48} color={GRN}>gap 1</Label>
      <Label x={(X(-1) + X(4)) / 2} y={425} start={wf(scene, 1, 'its three', 0, 8)} end={L3} size={48} color={GRN}>gap 2</Label>
      <Label x={960} y={725} start={wf(scene, 1, 'legs')} end={L3} size={48} color={VIO}>gap 3</Label>

      {/* L3: a real example */}
      <Arr x1={X(-6)} x2={X(0)} y={AY} color={GRN} start={wf(scene, 2, 'six steps')} end={L4} />
      <Arr x1={X(0)} x2={X(4)} y={AY} color={GRN} start={wf(scene, 2, 'four steps')} end={L4} />
      <Arr x1={X(4)} x2={X(-6)} y={BY} color={VIO} start={wf(scene, 2, 'then ten')} dur={26} end={L5} />
      <Label x={(X(-6) + X(0)) / 2} y={425} start={wf(scene, 2, 'six steps')} end={L4} size={56} color={GRN} weight={900}>6</Label>
      <Label x={(X(0) + X(4)) / 2} y={425} start={wf(scene, 2, 'four steps')} end={L4} size={56} color={GRN} weight={900}>4</Label>
      <Label x={(X(-6) + X(4)) / 2} y={725} start={wf(scene, 2, 'ten back')} end={L5} size={56} color={VIO} weight={900}>10</Label>
      <EqSplit x={960} y={225} center size={72} end={L4} parts={[[T`6+`, wf(scene, 2, 'six steps')], [T`4+`, wf(scene, 2, 'four steps')], [T`10=`, wf(scene, 2, 'then ten', 1)], [T`20`, wf(scene, 2, 'twenty')]]} />
      <Chip x={960} y={330} center start={wf(scene, 2, 'works')} end={L4} color={OK} size={56}>✓ works</Chip>

      {/* L4: the stretch is covered twice */}
      <Win from={L4} to={L5}>
        <div style={{ position: 'absolute', left: X(-6) - 50, top: 455, width: X(4) - X(-6) + 100, height: 270, borderRadius: 30, background: 'rgba(245,159,10,0.10)', border: `5px dashed ${AMB}`, opacity: ease(f, wf(scene, 3, 'cover'), 12) }} />
      </Win>
      <Arr x1={X(-6)} x2={X(4)} y={AY} color={GRN} start={L4} dur={22} end={L5} w={14} />
      <Label x={X(-1)} y={395} start={wf(scene, 3, 'twice')} end={L5} size={60} color={AMB} weight={900}>covered twice</Label>

      {/* L5: the rule */}
      <EqSplit x={960} y={190} center size={64} parts={[[W('total ='), wf(scene, 4, 'total')], [T`2\times`, wf(scene, 4, 'twice')], [T`(\text{largest}-\text{smallest})`, wf(scene, 4, 'gap')]]} />
      <Win from={L5} to={INF}>
        <Arr x1={X(-6)} x2={X(m)} y={AY} color={GRN} start={-100} />
        <Arr x1={X(m)} x2={X(4)} y={AY} color={GRN} start={-100} />
        <Arr x1={X(4)} x2={X(-6)} y={BY} color={VIO} start={-100} />
      </Win>
      <Label x={560} y={300} start={s5 + 4} size={56} color={VIO} weight={900}>walk = 20</Label>
      <Chip x={1330} y={300} center start={wf(scene, 4, 'the middle')} color={AMB} soft size={52}>the middle is free</Chip>
    </>
  );
};

// ---------- sol1-ends ----------
const Ends: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const lanes = [-1, 0, 3, 4, 6];
  const laneAt = [wf(scene, 2, 'negative one'), wf(scene, 2, 'zero'), wf(scene, 2, 'three'), wf(scene, 2, 'four', 0, 0, 0), wf(scene, 2, 'and six', 1)];
  const lit: Lit[] = [
    { v: -6, c: TEAL, from: wf(scene, 1, 'negative six'), to: L3 },
    { v: 4, c: TEAL, from: wf(scene, 1, 'and four', 1), to: L3 },
    { v: -4, c: AMB, from: wf(scene, 1, 'negative four'), to: L3 },
    { v: 6, c: AMB, from: wf(scene, 1, 'and six', 1), to: L3 },
  ];
  return (
    <>
      <NL y={LY} lit={lit} />
      <EqSplit x={100} y={200} size={64} end={L2} parts={[[T`2\times(${GAPT})=`, wf(scene, 0, 'twice that')], [T`20`, wf(scene, 0, 'twenty')]]} />
      <EqSplit x={100} y={295} size={64} end={L2} parts={[[T`${GAPT}=`, wf(scene, 0, 'so the')], [T`10`, wf(scene, 0, 'ten')]]} lastColor={TEAL} />
      <Chip x={1100} y={250} start={wf(scene, 0, 'ten')} end={L2} color={VIO} soft size={52}>ends exactly 10 apart</Chip>

      <Brk x1={X(-6)} x2={X(4)} y={525} color={TEAL} start={wf(scene, 1, 'negative six')} end={L3} label="10" labelAt={wf(scene, 1, 'is ten', 1)} />
      <Brk x1={X(-4)} x2={X(6)} y={400} color={AMB} start={wf(scene, 1, 'negative four')} end={L3} label="10" labelAt={wf(scene, 1, 'ten again')} />
      <EqSplit x={100} y={200} size={60} end={L3} parts={[[T`4-(-6)=`, wf(scene, 1, 'four minus')], [T`10`, wf(scene, 1, 'is ten', 1)]]} lastColor={TEAL} />
      <EqSplit x={100} y={290} size={60} end={L3} parts={[[T`6-(-4)=`, wf(scene, 1, 'and six', 0, 4)], [T`10`, wf(scene, 1, 'ten again')]]} lastColor={AMB} />

      {lanes.map((v, k) => (
        <Lane key={v} x={X(v)} y={300 + 55 * k} start={laneAt[k]} />
      ))}
      <Label x={960} y={205} start={wf(scene, 2, 'partner')} size={52} color={RED}>+10 lands off the list</Label>
    </>
  );
};

/** A dashed arrow from a dot up to its own lane, then right off the end of the line, ending in a red cross. */
const Lane: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 26);
  const endX = x + (1800 - x) * p;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080} opacity={0.6}>
        <defs><clipPath id={`lc${x}`}><rect x={x - 10} y={0} width={Math.max(0, endX - x + 10)} height={1080} /></clipPath></defs>
        <path d={`M ${x} 540 V ${y} H 1800`} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="16 12" clipPath={`url(#lc${x})`} />
      </svg>
      <div style={{ position: 'absolute', left: 1800, top: y - 36, fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, start + 20, 8) }}>✗</div>
    </>
  );
};

// ---------- sol1-middle ----------
const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const mids1 = sq(scene, 0, 'negative negative zero three', 'sit');
  const mids2 = sq(scene, 1, 'negative zero three four', 'between negative four and six');
  const m1ids = [-4, -1, 0, 3];
  const m2ids = [-1, 0, 3, 4];
  const lit: Lit[] = [
    { v: -6, c: TEAL, from: wf(scene, 0, 'negative six') },
    { v: 4, c: TEAL, from: wf(scene, 0, 'and four', 1) },
    ...m1ids.map((v, i) => ({ v, c: TEAL, from: mids1[i] })),
    { v: 6, c: AMB, from: wf(scene, 1, 'and six', 1) },
  ];
  const ring: Lit[] = [{ v: -4, c: AMB, from: wf(scene, 1, 'negative four') }, ...m2ids.map((v, i) => ({ v, c: AMB, from: mids2[i] }))];
  return (
    <>
      <NL y={LY} lit={lit} ring={ring} />
      <Brk x1={X(-6)} x2={X(4)} y={525} color={TEAL} start={wf(scene, 0, 'negative six')} />
      <Brk x1={X(-4)} x2={X(6)} y={400} color={AMB} start={wf(scene, 1, 'negative four')} />
      <Chip x={560} y={190} center start={wf(scene, 1, 'four choices')} color={TEAL} size={56}>4 choices</Chip>
      <Chip x={1360} y={190} center start={wf(scene, 1, 'four more')} color={AMB} size={56}>4 more</Chip>
      <EqSplit x={960} y={285} center size={90} parts={[[T`4+4=`, L3 + 2], [T`8`, L4 + 1]]} lastColor={OK} />
      <ChoiceRow x={960} y={740} size={54} center greenAt={L4 + 1} />
      <Confetti x={1560} y={280} start={end} seed={14} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2 ----------
const TCX = [1130, 1295, 1460, 1625, 1790];
const TV = [-4, -1, 0, 3, 4];
const TermRow: React.FC<{ x: number; y: number; terms: { t: string; col?: string }[]; glow: [number, number]; strike: number }> = ({ x, y, terms, glow, strike }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap' }}>
      {terms.map((tm, i) => {
        const isM = tm.col === 'M';
        const g = isM ? ease(f, glow[i === 0 ? 0 : 1], 10) : 0;
        return (
          <div key={i} style={{ position: 'relative', borderRadius: 14, padding: '0 8px', background: isM ? `rgba(245,159,10,${0.25 * g})` : 'transparent', outline: isM && g > 0 ? `4px solid ${AMB}` : 'none' }}>
            <Tex tex={tm.t} size={60} />
            {isM && <div style={{ position: 'absolute', left: 0, top: '50%', height: 10, width: `${100 * ease(f, strike, 12)}%`, background: RED, borderRadius: 5, transform: 'rotate(-3deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L8 = at(scene, 7);
  const end7 = lineEnd(scene, 6);
  const pairChip = (cx: number, y: number, tex: string, color: string, start: number) => (
    <Chip x={cx} y={y} center start={start} color={color} size={48}>{tex}</Chip>
  );
  const cnt = (i: number, v: string, start: number) => (
    <Label x={TCX[i]} y={335} start={start} size={80} weight={900} color={OK}>{v}</Label>
  );
  const bothAt = wf(scene, 5, 'both');
  return (
    <>
      <Win from={0} to={L8}>
        <Chip x={100} y={190} start={wf(scene, 0, 'small')} color={GRN} soft size={48}>S small</Chip>
        <Chip x={370} y={190} start={wf(scene, 0, 'middle')} color={AMB} soft size={48}>M middle</Chip>
        <Chip x={690} y={190} start={wf(scene, 0, 'large')} color={VIO} soft size={48}>L large</Chip>
        <EqSplit x={100} y={300} size={60} parts={[[T`(M-S)`, wf(scene, 1, 'middle minus')], [T`+(L-M)`, wf(scene, 1, 'large minus middle')], [T`+(L-S)`, wf(scene, 1, 'large minus small')]]} />
        <Win from={wf(scene, 2, 'the middle')} to={INF}>
          <TermRow x={100} y={395} glow={[wf(scene, 2, 'added'), wf(scene, 2, 'taken')]} strike={wf(scene, 2, 'cancels')}
            terms={[{ t: 'M', col: 'M' }, { t: '-S' }, { t: '+L' }, { t: '-M', col: 'M' }, { t: '+L' }, { t: '-S' }]} />
        </Win>
        <EqSplit x={100} y={500} size={64} parts={[[T`2\times(L-S)=`, wf(scene, 3, 'two times')], [T`20`, wf(scene, 3, 'is twenty')]]} />
        <EqSplit x={100} y={590} size={64} parts={[[T`L-S=`, wf(scene, 3, 'the gap is')], [T`10`, wf(scene, 3, 'ten')]]} lastColor={TEAL} />
        <Chip x={100} y={690} start={wf(scene, 3, 'same rule')} color={GRN} soft size={52}>same rule</Chip>
      </Win>
      <Win from={at(scene, 4)} to={L8}>
      {/* table: count by the middle number */}
      <Label x={1460} y={185} start={wf(scene, 4, 'count')} end={INF} size={48} weight={800}>middle M → how many pairs</Label>
      {TV.map((v, i) => (
        <Chip key={v} x={TCX[i]} y={250} center start={wf(scene, 4, 'count')} color={AMB} soft size={52}>{sg(v)}</Chip>
      ))}
      {cnt(0, '1', wf(scene, 4, 'only'))}
      {pairChip(TCX[0], 450, '−6,4', TEAL, wf(scene, 4, 'and four', 1))}
      {[1, 2, 3].map((i, k) => <div key={i}>{cnt(i, '2', bothAt + k * 6)}</div>)}
      {[1, 2, 3].map((i, k) => <div key={i}>{pairChip(TCX[i], 450, '−6,4', TEAL, bothAt + k * 6 + 6)}{pairChip(TCX[i], 530, '−4,6', AMB, bothAt + k * 6 + 10)}</div>)}
      {cnt(4, '1', wf(scene, 5, 'only'))}
      {pairChip(TCX[4], 530, '−4,6', AMB, wf(scene, 5, 'and six', 1))}
      <EqSplit x={1460} y={650} center size={64} parts={[[T`1+`, wf(scene, 6, 'one')], [T`2+`, wf(scene, 6, 'two')], [T`2+`, wf(scene, 6, 'two', 0, 0, 1)], [T`2+`, wf(scene, 6, 'two', 0, 0, 2)], [T`1=`, wf(scene, 6, 'one', 0, 0, 1)], [T`8`, wf(scene, 6, 'eight')]]} lastColor={OK} end={L8} />
      <Chip x={1460} y={745} center start={wf(scene, 6, 'again')} end={L8} color={OK} size={52}>8 again ✓</Chip>
      </Win>
      <Label x={960} y={190} start={L8} size={56} weight={900} color={VIO}>When to use it</Label>
      <Chip x={960} y={290} center start={wf(scene, 7, 'a check')} color={GRN} soft size={56}>a quick check that counts each pick once</Chip>
      <Chime start={end7} />
    </>
  );
};

// ---------- traps ----------
const Stamp: React.FC<{ start: number; top?: number }> = ({ start, top = 475 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 70, top, width: 300, textAlign: 'center', border: `7px solid ${RED}`, borderRadius: 18, color: RED, fontSize: 56, fontWeight: 900, lineHeight: 1.15, padding: '8px 12px', transform: `rotate(-6deg) scale(${pop(f, start)})`, background: 'rgba(239,67,67,0.08)' }}>
      must be different
    </div>
  );
};

const TW = 450, TY = 170, TH = 650;
const TX = (k: number) => 30 + k * (TW + 20);
const TrapCard: React.FC<{ k: number; from: number; to: number; value: string; children: React.ReactNode }> = ({ k, from, to, value, children }) => {
  const f = useCurrentFrame();
  const act = ease(f, from - 4, 8) * (1 - ease(f, to - 4, 8));
  const op = 0.42 + 0.58 * act;
  return (
    <div style={{ position: 'absolute', left: TX(k), top: TY, width: TW, height: TH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: op }}>
      <div style={{ position: 'absolute', left: TW / 2 - 6, top: 22, transform: 'translateX(-50%)', background: RED, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 64, fontWeight: 900 }}>{value}</div>
      {children}
    </div>
  );
};
type CI = { t: string; c: string; start: number; grey?: [number, number]; red?: boolean; slot?: boolean };
/** A row of chips with a fixed layout: each chip pops in at its own frame (space is kept for the later ones). */
const ChipRow: React.FC<{ x: number; y: number; items: CI[]; gap?: number }> = ({ x, y, items, gap = 8 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap' }}>
      {items.map((it, i) => {
        const on = f >= it.start;
        const p = on ? Math.min(1, pop(f, it.start)) : 0;
        const isGrey = !!it.grey && f >= it.grey[0] && f < it.grey[1];
        const base: React.CSSProperties = { padding: '4px 10px', fontSize: 48, fontWeight: 900, borderRadius: 999, boxSizing: 'border-box', opacity: on ? 1 : 0, transform: `scale(${p})`, whiteSpace: 'nowrap' };
        if (it.slot) return <div key={i} style={{ ...base, border: `5px dashed ${VIO}`, color: VIO, fontWeight: 800, padding: '0 8px' }}>+ middle</div>;
        return (
          <div key={i} style={{ ...base, background: it.red ? '#fff' : isGrey ? MET : it.c, color: it.red ? RED : '#fff', border: it.red ? `5px solid ${RED}` : '5px solid transparent', boxShadow: '0 3px 10px rgba(30,40,80,0.15)' }}>{it.t}</div>
        );
      })}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number) => at(scene, i);
  const sep = wf(scene, 5, 'but each');
  const w5 = (p: string, sk = 0, off = 0) => wf(scene, 4, p, sk, off);
  return (
    <>
      {/* 2 */}
      <TrapCard k={0} from={a(0)} to={a(2)} value="2">
        <Label x={225} y={110} start={wf(scene, 0, 'two')} w={400} size={48}>2 end pairs, no middle?</Label>
        <ChipRow x={30} y={265} items={[{ t: '−6', c: TEAL, start: wf(scene, 0, 'end pairs') }, { t: '', c: VIO, slot: true, start: wf(scene, 1, 'third') }, { t: '4', c: TEAL, start: wf(scene, 0, 'end pairs', 0, 3) }]} />
        <ChipRow x={30} y={365} items={[{ t: '−4', c: AMB, start: wf(scene, 0, 'end pairs', 0, 8) }, { t: '', c: VIO, slot: true, start: wf(scene, 1, 'third', 0, 6) }, { t: '6', c: AMB, start: wf(scene, 0, 'end pairs', 0, 11) }]} />
        <Label x={225} y={480} start={wf(scene, 1, 'four')} size={56} color={RED} weight={900}>4 each</Label>
      </TrapCard>
      {/* 4 */}
      <TrapCard k={1} from={a(2)} to={a(4)} value="4">
        <Label x={225} y={120} start={a(2)} size={56} color={RED} weight={900}>4 picks</Label>
        <ChipRow x={80} y={230} gap={110} items={[{ t: '−6', c: TEAL, start: wf(scene, 2, 'negative six') }, { t: '4', c: TEAL, start: wf(scene, 2, 'and four', 1) }]} />
        <ChipRow x={80} y={340} gap={110} items={[{ t: '−4', c: AMB, start: wf(scene, 3, 'negative four') }, { t: '6', c: AMB, start: wf(scene, 3, 'and six', 1) }]} />
        <Chip x={225} y={450} center start={wf(scene, 3, 'ten apart')} color={OK} size={48}>10 apart too!</Chip>
      </TrapCard>
      {/* 6 */}
      <TrapCard k={2} from={a(4)} to={a(6)} value="6">
        <ChipRow x={40} y={120} gap={14} items={[{ t: '−4', c: TEAL, start: w5('negative four'), grey: [w5('used up'), sep] }, { t: '−1', c: TEAL, start: w5('negative four', 0, 6) }, { t: '0', c: TEAL, start: w5('negative four', 0, 9) }, { t: '3', c: TEAL, start: w5('negative four', 0, 12) }]} />
        <Label x={85} y={205} start={w5('used up')} end={sep} size={48} color={RED}>used?</Label>
        <ChipRow x={40} y={265} gap={14} items={[{ t: '−1', c: AMB, start: w5('and four', 1) }, { t: '0', c: AMB, start: w5('and four', 1, 3) }, { t: '3', c: AMB, start: w5('and four', 1, 6) }, { t: '4', c: AMB, start: w5('and four', 1, 9), grey: [w5('used up'), sep] }]} />
        <Label x={290} y={350} start={w5('used up')} end={sep} size={48} color={RED}>used?</Label>
        <EqSplit x={110} y={430} size={64} parts={[[T`3+3=`, wf(scene, 5, 'only three')], [T`6`, wf(scene, 5, 'middles')]]} />
        <Strike x={90} y={465} w={290} start={wf(scene, 5, 'both are')} />
        <Label x={225} y={525} w={400} start={sep} size={48} color={OK}>separate picks ✓</Label>
      </TrapCard>
      {/* 12 */}
      <TrapCard k={3} from={a(6)} to={INF} value="12">
        <ChipRow x={30} y={125} items={[{ t: '−6', c: TEAL, start: wf(scene, 6, 'negative six') }, { t: '−6', c: TEAL, red: true, start: wf(scene, 6, 'negative six', 0, 0, 1) }, { t: '4', c: TEAL, start: wf(scene, 6, 'four', 0, 0, 0) }]} />
        <EqSplit x={18} y={195} size={48} parts={[[T`|{-}6{-}(-6)|`, wf(scene, 7, 'its gaps')], [T`=`, wf(scene, 7, 'its gaps', 0, 4)], [T`0`, wf(scene, 7, 'zero')]]} />
        <EqSplit x={18} y={275} size={48} parts={[[T`0+`, wf(scene, 7, 'zero')], [T`10+`, wf(scene, 7, 'ten')], [T`10`, wf(scene, 7, 'and ten')], [T`=`, wf(scene, 7, 'which')], [T`20`, wf(scene, 7, 'twenty')]]} />
        <Stamp top={360} start={wf(scene, 7, 'must be')} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ start?: number; st?: number[]; l2?: number[] }> = ({ start = -100, st, l2 }) => {
  const s0 = st ?? VVALS.map(() => start);
  const t0 = l2 ?? [start, start, start, start];
  return (
    <>
      <Chip x={60} y={175} start={start} color={GRN} size={56}>Your turn!</Chip>
      <Label x={60} y={285} center={false} start={t0[0]} size={56} color={C.muted}>New list</Label>
      <div style={{ position: 'absolute', left: 60, top: 360, display: 'flex', gap: 14 }}>
        {VVALS.map((v, i) => <VChip key={v} v={v} start={s0[i]} />)}
      </div>
      <Label x={60} y={520} center={false} start={t0[1]} size={56}>3 different numbers</Label>
      <Label x={60} y={600} center={false} start={t0[2]} size={56}>gaps add to 18</Label>
      <Label x={60} y={680} center={false} start={t0[3]} size={56} weight={900} color={VIO}>how many ways?</Label>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const st = [wf(scene, 0, 'negative five'), wf(scene, 0, 'negative two'), wf(scene, 0, 'negative one'), wf(scene, 0, 'one four'), wf(scene, 0, 'four five', 1), wf(scene, 0, 'five and', 0), wf(scene, 0, 'and seven', 1)];
  return <VariantCard start={0} st={st} l2={[wf(scene, 0, 'new list'), wf(scene, 1, 'pick'), wf(scene, 1, 'gaps'), wf(scene, 1, 'how many')]} />;
};
const VChip: React.FC<{ v: number; start: number }> = ({ v, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ width: 120, height: 90, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `5px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>{sg(v)}</div>
  );
};


// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const p1 = sq(scene, 1, 'negative negative', 'four have');
  const lit: Lit[] = [
    { v: -5, c: TEAL, from: wf(scene, 1, 'negative five') },
    { v: 4, c: TEAL, from: wf(scene, 1, 'and four', 1) },
    { v: -2, c: TEAL, from: p1[0] },
    { v: -1, c: TEAL, from: p1[1] },
    { v: 1, c: TEAL, from: wf(scene, 1, 'and one', 1) },
    { v: 7, c: AMB, from: wf(scene, 2, 'and seven', 1) },
    { v: 5, c: TEAL, from: wf(scene, 2, 'and five', 1) },
  ];
  const ring: Lit[] = [
    { v: -2, c: AMB, from: wf(scene, 2, 'negative two') },
    { v: -1, c: AMB, from: wf(scene, 2, 'negative one', 1) },
    { v: 1, c: AMB, from: wf(scene, 2, 'one four') },
    { v: 4, c: AMB, from: wf(scene, 2, 'four and') },
    { v: 5, c: AMB, from: wf(scene, 2, 'and five', 1) },
  ];
  return (
    <>
      <NL y={LY} off={1} vals={VVALS} lit={lit} ring={ring} />
      <EqSplit x={100} y={200} size={64} parts={[[T`2\times(${GAPT})=`, wf(scene, 0, 'twice')], [T`18`, wf(scene, 0, 'eighteen')]]} />
      <EqSplit x={100} y={290} size={64} parts={[[T`${GAPT}=`, wf(scene, 0, 'so the')], [T`9`, wf(scene, 0, 'nine')]]} lastColor={TEAL} />
      <Chip x={1150} y={215} center start={wf(scene, 0, 'two pairs')} end={at(scene, 1)} color={VIO} size={56}>2 pairs</Chip>
      <Brk x1={X(-5, 1)} x2={X(4, 1)} y={525} color={TEAL} start={wf(scene, 1, 'negative five')} label="9" labelAt={wf(scene, 1, 'negative five', 0, 14)} />
      <Brk x1={X(-2, 1)} x2={X(7, 1)} y={400} color={AMB} start={wf(scene, 2, 'negative two')} label="9" labelAt={wf(scene, 2, 'negative two', 0, 14)} />
      <Chip x={740} y={680} center start={wf(scene, 1, 'three picks')} color={TEAL} size={56}>3 picks</Chip>
      <Chip x={1400} y={680} center start={wf(scene, 2, 'four picks')} color={AMB} size={56}>4 picks</Chip>
      <EqSplit x={960} y={200} center size={84} parts={[[T`3`, L4], [T`+4=`, wf(scene, 3, 'plus')], [T`7`, L5 + 1]]} lastColor={OK} />
      <Confetti x={1060} y={760} start={end} seed={7} />
      <Chip x={1060} y={715} center start={end} color={OK} size={84}>7 ways</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={240} center size={68} parts={[[T`|${vc('a')}-${vc('b')}|+|${vc('b')}-${vc('c')}|+|${vc('c')}-${vc('a')}|`, wf(scene, 0, 'the three gaps')]]} />
        <EqSplit x={960} y={350} center size={68} parts={[[T`=2\times`, wf(scene, 0, 'twice')], [T`(\text{largest}-\text{smallest})`, wf(scene, 0, 'the gap')]]} lastColor={GRN} />
        <svg style={{ position: 'absolute', left: 700, top: 500 }} width={520} height={190} viewBox="0 0 520 190">
          <line x1={40} y1={70} x2={450} y2={70} stroke={GRN} strokeWidth={12} strokeLinecap="round" />
          <polygon points="480,70 446,50 446,90" fill={GRN} />
          <line x1={480} y1={130} x2={70} y2={130} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
          <polygon points="40,130 74,110 74,150" fill={VIO} />
          <circle cx={40} cy={70} r={16} fill={GREY} /><circle cx={480} cy={70} r={16} fill={GREY} />
        </svg>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Chip x={960} y={220} center start={wf(scene, 1, 'only')} color={GRN} soft size={64}>only the ends matter</Chip>
        <Chip x={960} y={350} center start={wf(scene, 1, 'find')} color={TEAL} soft size={64}>find the end pairs</Chip>
        <Chip x={960} y={480} center start={wf(scene, 1, 'count')} color={VIO} soft size={64}>count the middles</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Stay warm!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-walk': Walk,
  'sol1-ends': Ends,
  'sol1-middle': Middle,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the seven readings, three circled with "?" marks, the gap rule. No answer, no choices.
export const Thumb: React.FC = () => {
  const pick = [-1, 0, 3];
  const rows = [VALS.slice(0, 4), VALS.slice(4)];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Spot the', <span key="u" style={{ color: RED }}>Trios</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        {rows.map((r, k) => (
          <div key={k} style={{ display: 'flex', gap: 14 }}>
            {r.map((v) => {
              const on = pick.includes(v);
              return (
                <div key={v} style={{ position: 'relative', width: 140, height: 120, boxSizing: 'border-box', borderRadius: 24, background: on ? VT : C.card, border: `${on ? 9 : 5}px solid ${on ? VIO : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, color: on ? VIO : C.ink, boxShadow: '0 4px 12px rgba(30,40,80,0.12)' }}>
                  {sg(v)}
                  {on && <div style={{ position: 'absolute', right: -18, top: -30, width: 66, height: 66, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>}
                </div>
              );
            })}
          </div>
        ))}
        <div style={{ marginTop: 10, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
            <Tex tex={T`|${vc('a')}-${vc('b')}|+|${vc('b')}-${vc('c')}|`} size={56} />
            <Tex tex={T`+|${vc('c')}-${vc('a')}|=20`} size={56} />
          </div>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
