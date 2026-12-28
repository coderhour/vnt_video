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

export const SLUG = '2026-12-24-library-pairs-meet';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const G1 = C.primary; // Ana / Mia
const G2 = C.violet; // Ben / Omar
const G3 = C.amber; // Cal / Lily
const BC = [G1, G2, G3];
const OK = C.green;
const RED = C.red;
const GOLD = '#f5c518';
const DARK = '#1f2430';
const MET = '#8d9ab3';
const PAIR12 = [G1, G2];
const PAIR13 = [G1, G3];
const PAIR23 = [G2, G3];

// ---------- word timing (words.json: hyphenated words are split, both halves get a frame) ----------
type Words = Record<string, [string, number][]>;
const FLAT: Record<string, [string, number][]> = {};
for (const [k, v] of Object.entries(WORDS as unknown as Words)) {
  if (k.endsWith(':segs')) continue;
  const out: [string, number][] = [];
  for (const [w, t] of v) {
    const parts = w.split('-').filter(Boolean);
    parts.forEach((p, j) => out.push([p, t + j * 8]));
  }
  FLAT[k] = out;
}
const WS = (s: Scene, i: number) => FLAT[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (others skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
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

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 18, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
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
const Win: React.FC<{ from?: number; to?: number; dim?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 1, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - (1 - dim) * ease(f, dimAt, 10));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- people, board, choices ----------
const FRIENDS = ['Ana', 'Ben', 'Cal'];
const SWIMMERS = ['Mia', 'Omar', 'Lily'];
/** A simple person (head + shoulders); from `gone` on: only a dashed outline with a "?". */
const Person: React.FC<{ x: number; y: number; w: number; color: string; name?: string; start?: number; gone?: number }> = ({ x, y, w, color, name, start = 0, gone = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const g = ease(f, gone, 10);
  const body = 'M10 116 C10 74 30 62 50 62 C70 62 90 74 90 116 Z';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', opacity: ease(f, start, 8) }}>
      <svg width={w} height={w * 1.2} viewBox="0 0 100 120" style={{ display: 'block' }}>
        <g fill={color} opacity={1 - g}><circle cx={50} cy={30} r={25} /><path d={body} /></g>
        <g fill="none" stroke="#9aa1b2" strokeWidth={4} strokeDasharray="8 6" opacity={g}><circle cx={50} cy={30} r={25} /><path d={body} /></g>
        <text x={50} y={108} textAnchor="middle" fontSize={50} fontWeight={900} fill={RED} opacity={g}>?</text>
      </svg>
      {name && <div style={{ fontSize: 56, fontWeight: 900, color: gone < INF && f >= gone ? '#7a8296' : color, lineHeight: 1.2 }}>{name}</div>}
    </div>
  );
};

/** The schedule board: three rows, a coloured name chip and "every N days". `hl` = frame each row highlights. */
const Board: React.FC<{ x: number; y: number; fs: number; nums?: number[]; names?: string[]; hl?: number[] }> = ({ x, y, fs, nums = [4, 6, 10], names = FRIENDS, hl = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 28, padding: `${fs * 0.3}px ${fs * 0.5}px`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', gap: fs * 0.3, opacity: ease(f, 0, 8) }}>
      {nums.map((n, i) => {
        const h = hl[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hl[i]) / 40)));
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: fs * 0.4, padding: `${fs * 0.08}px ${fs * 0.2}px`, borderRadius: 20, border: `4px solid ${h > 0.05 ? BC[i] : 'transparent'}`, background: h > 0.05 ? `${BC[i]}22` : 'transparent', transform: `scale(${1 + 0.05 * h})`, transformOrigin: '0 50%' }}>
            <div style={{ background: BC[i], color: '#fff', borderRadius: 999, padding: `0 ${fs * 0.4}px`, minWidth: fs * (names === SWIMMERS ? 3.55 : 2.75), boxSizing: 'border-box', textAlign: 'center', fontSize: fs, fontWeight: 900, lineHeight: 1.35 }}>{names[i]}</div>
            <div style={{ fontSize: fs, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>every {n} days</div>
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{children}</span></Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.34, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'On day 0')}, Ana, Ben and Cal are all at the library. After that, Ana goes every 4 days, Ben every 6 days and Cal every 10 days. On how many of the {mk(m2, 'days 1 through 120')} are {mk(m3, 'exactly two')} of them at the library?
    </div>
  );
};
const CHOICES = ['12', '14', '16', '18', '20'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? G2 : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : G2, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- day lines ----------
const DOT = 32;
/** A day on a line: one dot per friend who is there (two = a pair, three = all three: a tall dark marker with a gold rim).
 *  `grey` = the day-0 flag: outside the count. */
const Marker: React.FC<{ x: number; y: number; c: string[]; at: number; glow?: number; ok?: number; end?: number; grey?: boolean }> = ({ x, y, c, at: s, glow = INF, ok = INF, end = INF, grey = false }) => {
  const f = useCurrentFrame();
  if (f < s || f >= end) return null;
  const p = Math.min(1, pop(f, s));
  const three = c.length === 3;
  const g = ease(f, glow, 10);
  const h = three ? 3 * DOT + 22 : 2 * DOT + 4;
  return (
    <>
      <div style={{ position: 'absolute', left: x - (three ? 32 : DOT / 2), top: y - 6 - h, width: three ? 64 : DOT, height: h, boxSizing: 'border-box', borderRadius: three ? 18 : DOT / 2, background: three ? (grey ? '#e4e7ee' : DARK) : 'transparent', border: three ? `${3 + 3 * g}px solid ${grey ? '#a9b0c0' : GOLD}` : 'none', boxShadow: three && g > 0 ? `0 0 ${30 * g}px ${GOLD}` : 'none', display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', justifyContent: 'center', gap: 2, transform: `scale(${p})`, transformOrigin: '50% 100%' }}>
        {c.map((col, i) => <div key={i} style={{ width: DOT - 4, height: DOT - 4, borderRadius: '50%', background: grey ? '#a9b0c0' : col, border: '2px solid #fff', boxSizing: 'border-box', flex: 'none' }} />)}
      </div>
      {f >= ok && (
        <div style={{ position: 'absolute', left: x - 30, top: y - 6 - h - 52, width: 60, textAlign: 'center', fontSize: 48, fontWeight: 900, color: OK, lineHeight: 1, opacity: ease(f, ok, 8) }}>✓</div>
      )}
    </>
  );
};

const Bar: React.FC<{ x0: number; x1: number; y: number; start?: number }> = ({ x0, x1, y, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * ease(f, start, 18), height: 8, borderRadius: 4, background: MET }} />;
};

/** Number under a day. */
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = C.ink, children }) => (
  <Label x={x} y={y} start={start} size={48} color={color} weight={900}>{children}</Label>
);

/** Start of the day line, not to scale: the grey day-0 flag, then the green "1" where counting starts. */
const StartLine: React.FC<{ x: number; y: number; w: number; start: number; one: number }> = ({ x, y, w, start, one }) => {
  const f = useCurrentFrame();
  const p = ease(f, one, 16);
  return (
    <>
      <Bar x0={x} x1={x + w} y={y} start={start} />
      <Marker x={x} y={y} c={BC} at={start} grey />
      <Tag x={x} y={y + 30} start={start} color={C.muted}>0</Tag>
      {f >= one && (
        <>
          <div style={{ position: 'absolute', left: x + 220, top: y - 6, width: (w - 220) * p, height: 12, borderRadius: 6, background: OK }} />
          <div style={{ position: 'absolute', left: x + 215, top: y - 34, width: 10, height: 68, borderRadius: 5, background: OK }} />
          <Tag x={x + 220} y={y + 30} start={one} color={OK}>1</Tag>
          <Label x={x + 290} y={y + 30} start={one + 6} size={48} color={OK} weight={900} center={false}>count from here →</Label>
        </>
      )}
    </>
  );
};

// ---------- tick rows (sol1-block) ----------
const BX0 = 240, BX1 = 1760;
const bx = (t: number) => BX0 + (t / 60) * (BX1 - BX0);
const ROWY = [170, 265, 360];
const AXY = 530;
const TickRow: React.FC<{ row: number; step: number; lit: number; labels?: [number, number][] }> = ({ row, step, lit, labels = [] }) => {
  const f = useCurrentFrame();
  const y = ROWY[row];
  const o = 0.22 + 0.78 * ease(f, lit, 12);
  return (
    <div style={{ opacity: ease(f, 0, 10) }}>
      <div style={{ position: 'absolute', left: 60, top: y - 34, width: 140, height: 68, borderRadius: 34, background: BC[row], color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{FRIENDS[row]}</div>
      <div style={{ position: 'absolute', left: BX0, top: y - 2, width: BX1 - BX0, height: 4, borderRadius: 2, background: BC[row], opacity: o * 0.6 }} />
      {Array.from({ length: 60 / step }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: bx((k + 1) * step) - 3, top: y - 15, width: 6, height: 30, borderRadius: 3, background: BC[row], opacity: o }} />
      ))}
      {labels.map(([t, s]) => (
        <Label key={t} x={bx(t)} y={y + 14} start={s} size={48} color={BC[row]} weight={900}>{t}</Label>
      ))}
    </div>
  );
};
/** Joins one day on two rows; `skip` = the row in between, left open (that friend isn't there). */
const Link: React.FC<{ t: number; r0: number; r1: number; start: number; y0?: number; skip?: number }> = ({ t, r0, r1, start, y0 = 15, skip }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  const top = ROWY[r0] + y0, bot = ROWY[r1] - 15;
  const base = { position: 'absolute' as const, left: bx(t) - 3, width: 6, borderRadius: 3, background: '#5b6377', opacity: 0.8 };
  if (skip === undefined) return <div style={{ ...base, top, height: (bot - top) * p }} />;
  const a0 = ROWY[skip] - 14 - top, a1 = bot - (ROWY[skip] + 14);
  const drawn = (a0 + a1) * p;
  return (
    <>
      <div style={{ ...base, top, height: Math.min(drawn, a0) }} />
      <div style={{ ...base, top: ROWY[skip] + 14, height: Math.max(0, drawn - a0) }} />
    </>
  );
};

const PairDots: React.FC<{ c: string[]; size?: number }> = ({ c, size = 40 }) => (
  <span style={{ display: 'inline-flex', gap: 4 }}>
    {c.map((col, i) => <span key={i} style={{ width: size, height: size, borderRadius: '50%', background: col, display: 'inline-block' }} />)}
  </span>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Board x={90} y={230} fs={64} />
    <Chip x={1420} y={170} center start={wf(scene, 0, 'library')} color={C.blue} size={64}>LIBRARY</Chip>
    {FRIENDS.map((n, i) => (
      <Person key={n} x={1010 + i * 290} y={310} w={230} color={BC[i]} name={n} gone={i === 2 ? wf(scene, 0, 'missing') : INF} />
    ))}
    <Chip x={960} y={715} center start={wf(scene, 0, 'exactly one')} color={G2} soft size={64}>exactly one missing: how many days?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const hl = [wf(scene, 2, 'every four'), wf(scene, 2, 'every six'), wf(scene, 2, 'every ten')];
  const pulses = ['twelve', 'fourteen', 'sixteen', 'eighteen', 'twenty'].map((p) => wf(scene, 4, p));
  return (
    <>
      <Board x={60} y={150} fs={50} hl={hl} />
      <Chip x={60} y={520} start={wf(scene, 1, 'day zero')} color={C.ink} soft size={52}>day 0: all three</Chip>
      <QCard x={700} y={150} w={1160} m1={wf(scene, 1, 'day zero')} m2={wf(scene, 3, 'days one')} m3={wf(scene, 3, 'exactly two')} />
      <ChoiceRow x={300} y={690} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const two = wf(scene, 0, 'two friends'), third = wf(scene, 0, 'third one');
  return (
    <>
      <QCard w={1800} y={135} />
      <ChoiceRow x={60} y={385} size={48} />
      <Board x={60} y={505} fs={48} />
      <Person x={760} y={490} w={100} color={G1} start={two} />
      <Person x={890} y={490} w={100} color={G2} start={two + 6} />
      <Person x={1020} y={490} w={100} color={G3} start={two + 6} gone={third} />
      <Label x={1160} y={525} start={third} size={52} weight={900} center={false}>2 are there, the 3rd isn't</Label>
      <StartLine x={820} y={772} w={980} start={wf(scene, 1, 'day zero')} one={wf(scene, 1, 'day one')} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} y={130} />
    <ChoiceRow x={60} y={437} size={48} />
    <Board x={60} y={540} fs={48} />
    <Countdown scene={scene} seconds={5} x={1590} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: one block (LCM) ----------
const FX = (x: number, i: number) => x + 215 + i * 84;
/** "4 = 2 × 2": `glow` = which factors get the gold box, `glowAt` = when. */
const Fac: React.FC<{ y: number; label: string; toks: string[]; starts: number[]; glow: number[]; glowAt: number }> = ({ y, label, toks: tk, starts, glow, glowAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: y - 6, width: 190, height: 84, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, starts[0] - 10, 8) }}>{label}</div>
      {tk.map((t, i) => {
        const on = glow.includes(i) && f >= glowAt;
        return <div key={i} style={{ position: 'absolute', left: FX(100, i) - 14, top: y - 6, width: 80, height: 84, boxSizing: 'border-box', borderRadius: 18, border: on ? `6px solid ${GOLD}` : '6px solid transparent', background: on ? 'rgba(245,197,24,0.22)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: t === '×' ? C.muted : C.ink, opacity: ease(f, starts[i], 8), transform: `translateY(${(1 - ease(f, starts[i], 10)) * 14}px)` }}>{t}</div>;
      })}
    </>
  );
};
const Fly: React.FC<{ t: string; from: [number, number]; to: [number, number]; start: number }> = ({ t, from, to, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 18);
  return (
    <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p, width: 80, height: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, borderRadius: 18, border: `6px solid ${GOLD}`, background: '#fdf3cf', boxSizing: 'border-box' }}>{t}</div>
  );
};

/** Days 0–120 to scale: grey flag at 0, gold markers at 60 and 120. */
const DayLine: React.FC<{ x0: number; x1: number; y: number; start: number; at60: number; at120: number }> = ({ x0, x1, y, start, at60, at120 }) => (
  <>
    <Bar x0={x0} x1={x1} y={y} start={start} />
    <Marker x={x0} y={y} c={BC} at={start} grey />
    <Tag x={x0} y={y + 22} start={start} color={C.muted}>0</Tag>
    <Marker x={(x0 + x1) / 2} y={y} c={BC} at={at60} />
    <Tag x={(x0 + x1) / 2} y={y + 22} start={at60}>60</Tag>
    <Marker x={x1} y={y} c={BC} at={at120} />
    <Tag x={x1} y={y + 22} start={at120}>120</Tag>
  </>
);
const LCM: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4);
  const f = useCurrentFrame();
  const FY = [290, 385, 480], PY = 610;
  const facs = [sq(scene, 1, 'two two', 'four'), sq(scene, 1, 'two three', 'six'), sq(scene, 1, 'two five', 'ten')];
  const gl = [wf(scene, 2, 'two twos'), wf(scene, 2, 'one three'), wf(scene, 2, 'one five')];
  const tk = [['2', '×', '2'], ['2', '×', '3'], ['2', '×', '5']];
  const prod = sq(scene, 3, 'two two three five');
  const src: [number, number][] = [[FX(100, 0) - 14, FY[0] - 6], [FX(100, 2) - 14, FY[0] - 6], [FX(100, 2) - 14, FY[1] - 6], [FX(100, 2) - 14, FY[2] - 6]];
  const dest = (k: number): [number, number] => [100 + 168 * k, PY - 6];
  const nums = [wf(scene, 0, 'four'), wf(scene, 0, 'six'), wf(scene, 0, 'ten')];
  const blocks = wf(scene, 4, 'two blocks');
  return (
    <>
      <Win from={0} to={L5}>
        {['4', '6', '10'].map((n, i) => <Chip key={n} x={100 + i * 170} y={150} start={nums[i]} color={BC[i]} size={64}>{n}</Chip>)}
        <Win from={0} to={at(scene, 1)}>
          <Board x={100} y={330} fs={60} />
          <Label x={1340} y={450} start={wf(scene, 0, 'when do')} size={64} weight={900}>All three again: when?</Label>
        </Win>
        <Chip x={640} y={150} start={wf(scene, 0, 'all divide')} color={C.ink} soft size={60}>first day all three divide?</Chip>
        {['4 =', '6 =', '10 ='].map((l, i) => (
          <Fac key={l} y={FY[i]} label={l} toks={tk[i]} starts={[facs[i][0], facs[i][1] - 4, facs[i][1]]} glow={i === 0 ? [0, 2] : [2]} glowAt={gl[i]} />
        ))}
        {src.map((from, k) => <Fly key={k} t={['2', '2', '3', '5'][k]} from={from} to={dest(k)} start={prod[k]} />)}
        {[1, 2, 3].map((k) => (
          <div key={k} style={{ position: 'absolute', left: 100 + 168 * k - 84, top: PY - 6, width: 80, height: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, prod[k], 8) }}>×</div>
        ))}
        <EqSplit x={100 + 84 * 7 + 10} y={PY - 10} size={72} parts={[[T`= 60`, wf(scene, 3, 'sixty')]]} lastColor={OK} />
        <DayLine x0={1010} x1={1780} y={500} start={wf(scene, 3, 'all three')} at60={wf(scene, 3, 'day sixty', 1)} at120={wf(scene, 3, 'day one', 1)} />
      </Win>
      {/* L5: the days, to scale, as two blocks */}
      <Win from={L5}>
        <DayLine x0={160} x1={1760} y={560} start={L5} at60={L5} at120={L5} />
        {[0, 1].map((b) => (
          <Win key={b} from={blocks + b * 10}>
            <div style={{ position: 'absolute', left: 160 + b * 800 + 48, top: 440, width: 704, height: 108, borderRadius: 20, background: b === 0 ? 'rgba(12,194,129,0.16)' : 'rgba(123,97,255,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: b === 0 ? '#07805a' : G2 }}>{b === 0 ? 'days 1 to 60' : 'days 61 to 120'}</div>
          </Win>
        ))}
        <Chip x={960} y={270} center start={blocks} color={G2} size={80}>2 blocks</Chip>
        <Chip x={960} y={700} center start={wf(scene, 4, 'same pattern')} color={G2} soft size={56}>same pattern in both</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: inside one block ----------
const Counter: React.FC<{ x: number; y: number; c: string[]; n: number; start: number }> = ({ x, y, c, n, start }) => (
  <Label x={x + 28} y={y} start={start} size={52} weight={900} center={false}>
    <PairDots c={c} /> × {n}
  </Label>
);
const Block: SceneComponent = ({ scene }) => {
  const L7 = at(scene, 6), L8 = at(scene, 7);
  const end = lineEnd(scene, 7);
  const tA = sq(scene, 0, 'four eight twelve', 'ana goes');
  const tB = sq(scene, 0, 'six twelve', 'ben goes');
  const pairs: [number, string[], number][] = [
    [12, PAIR12, wf(scene, 1, 'meet')], [24, PAIR12, wf(scene, 2, 'twenty four')], [36, PAIR12, wf(scene, 2, 'thirty six')], [48, PAIR12, wf(scene, 2, 'forty eight')],
    [20, PAIR13, wf(scene, 3, 'day twenty', 1)], [40, PAIR13, wf(scene, 3, 'day forty', 1)],
    [30, PAIR23, wf(scene, 4, 'day thirty', 1)],
  ];
  const ok = wf(scene, 5, 'each is');
  const COLX = [60, 640, 1230]; // pop() overshoots 15%: the last chip must stay left of 1880
  return (
    <>
      <Win from={0} to={L8}>
        <TickRow row={0} step={4} lit={wf(scene, 0, 'ana goes')} labels={[[4, tA[0]], [8, tA[1]], [12, tA[2]]]} />
        <TickRow row={1} step={6} lit={wf(scene, 0, 'ben goes')} labels={[[6, tB[0]], [12, tB[1]]]} />
        <TickRow row={2} step={10} lit={wf(scene, 3, 'cal')} />
        {pairs.map(([t, c, s]) => (
          <Link key={t} t={t} r0={c === PAIR23 ? 1 : 0} r1={c === PAIR12 ? 1 : 2} start={s} y0={t === 12 ? 68 : 15} skip={c === PAIR13 ? 1 : undefined} />
        ))}
        <Bar x0={BX0} x1={BX1} y={AXY} />
        <Marker x={bx(0)} y={AXY} c={BC} at={0} grey />
        <Marker x={bx(60)} y={AXY} c={BC} at={0} glow={wf(scene, 5, 'all three')} />
        <Tag x={bx(0)} y={AXY + 16} start={0} color={C.muted}>0</Tag>
        <Tag x={bx(60)} y={AXY + 16} start={0}>60</Tag>
        {pairs.map(([t, c, s], i) => (
          <div key={t}>
            <Marker x={bx(t)} y={AXY} c={c} at={s} ok={ok + i * 4} />
            <Tag x={bx(t)} y={AXY + 16} start={s}>{t}</Tag>
          </div>
        ))}
      </Win>
      <Win from={0} to={L7}>
        <Label x={bx(60) - 160} y={AXY + 67} start={wf(scene, 5, 'end')} size={48} color="#8a6d00" weight={900}>all three only here</Label>
        <Chip x={COLX[0]} y={664} start={wf(scene, 1, 'least')} color={G2} soft size={50}>
          <Tex tex={T`\mathrm{LCM}(4, 6) = 12`} size={56} color={G2} />
        </Chip>
        <Counter x={COLX[0]} y={776} c={PAIR12} n={4} start={wf(scene, 2, 'four times')} />
        <Chip x={COLX[1]} y={664} start={wf(scene, 3, 'every twenty', 1)} color={G2} soft size={50}>
          <Tex tex={T`\mathrm{LCM}(4, 10) = 20`} size={56} color={G2} />
        </Chip>
        <Counter x={COLX[1]} y={776} c={PAIR13} n={2} start={wf(scene, 3, 'two times')} />
        <Chip x={COLX[2]} y={664} start={wf(scene, 4, 'every thirty', 1)} color={G2} soft size={50}>
          <Tex tex={T`\mathrm{LCM}(6, 10) = 30`} size={56} color={G2} />
        </Chip>
        <Counter x={COLX[2]} y={776} c={PAIR23} n={1} start={wf(scene, 4, 'one time')} />
      </Win>
      <Win from={L7} to={L8}>
        <EqSplit x={240} y={640} size={64} parts={[[T`4 \;+\;`, wf(scene, 6, 'four')], [T`2 \;+\;`, wf(scene, 6, 'two')], [T`1 =`, wf(scene, 6, 'one')], [T`7`, wf(scene, 6, 'seven')], [W('pair days per block'), wf(scene, 6, 'pair days')]]} />
        <EqSplit x={240} y={735} size={72} parts={[[T`7 \times 2 =`, wf(scene, 6, 'seven times')], [T`?`, wf(scene, 6, 'is')]]} lastColor={G2} />
      </Win>
      <EqSplit x={840} y={290} center size={120} parts={[[T`7 \times 2 =`, L8], [T`14`, wf(scene, 7, 'fourteen')]]} lastColor={OK} />
      <ChoiceRow x={300} y={620} size={60} start={L8} greenAt={wf(scene, 7, 'choice b')} />
      <Confetti x={1560} y={400} start={end} seed={5} />
      <Badge x={1560} y={400} value="14" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count every pair, then fix ----------
const CX = [50, 675, 1300];
const MINI_Y = 265;
/** Days 1–120 with one pair's days ticked; days 60 and 120 turn gold at `goldAt`. */
const MiniLine: React.FC<{ x: number; step: number; start: number; goldAt: number }> = ({ x, step, start, goldAt }) => {
  const f = useCurrentFrame();
  const x0 = x + 20, x1 = x + 520;
  const px = (m: number) => x0 + (m / 120) * (x1 - x0);
  const g = ease(f, goldAt, 10);
  return (
    <>
      <Bar x0={x0} x1={x1} y={MINI_Y} />
      {Array.from({ length: 120 / step }, (_, k) => {
        const m = (k + 1) * step;
        const gold = m % 60 === 0 && f >= goldAt;
        return <div key={k} style={{ position: 'absolute', left: px(m) - (gold ? 6 : 3), top: MINI_Y - (gold ? 32 : 18), width: gold ? 12 : 6, height: gold ? 64 : 36, borderRadius: 3, background: gold ? GOLD : '#5b6377', opacity: ease(f, start + k * 2, 6), boxShadow: gold ? `0 0 ${16 * g}px ${GOLD}` : 'none' }} />;
      })}
      <Tag x={px(1)} y={MINI_Y + 32} start={0} color={C.muted}>1</Tag>
      <Tag x={px(60)} y={MINI_Y + 32} start={goldAt} color="#8a6d00">60</Tag>
      <Tag x={px(120)} y={MINI_Y + 32} start={0} color={f >= goldAt ? '#8a6d00' : C.muted}>120</Tag>
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const f = useCurrentFrame();
  const gold = wf(scene, 2, 'all three');
  const cols: { c: string[]; who: string; step: number; n: string; nameAt: number; stepAt: number; nAt: number }[] = [
    { c: PAIR12, who: 'Ana + Ben', step: 12, n: '10', nameAt: wf(scene, 0, 'ana'), stepAt: wf(scene, 0, 'every twelve', 1), nAt: wf(scene, 0, 'ten') },
    { c: PAIR13, who: 'Ana + Cal', step: 20, n: '6', nameAt: wf(scene, 1, 'ana'), stepAt: wf(scene, 1, 'every twenty', 1), nAt: wf(scene, 1, 'six') },
    { c: PAIR23, who: 'Ben + Cal', step: 30, n: '4', nameAt: wf(scene, 1, 'ben'), stepAt: wf(scene, 1, 'every thirty', 1), nAt: wf(scene, 1, 'four') },
  ];
  const rays = wf(scene, 3, 'all three');
  return (
    <>
      <Win from={0} to={L6}>
        {cols.map((c, i) => (
          <div key={i}>
            <Label x={CX[i]} y={150} start={c.nameAt} size={48} weight={900} center={false}>
              <PairDots c={c.c} size={34} /> {c.who}<span style={{ opacity: ease(f, c.stepAt, 8) }}>: every {c.step}</span>
            </Label>
            <MiniLine x={CX[i]} step={c.step} start={c.stepAt} goldAt={gold} />
            <EqSplit x={CX[i] + 20} y={370} parts={[[`120 \\div ${c.step} =`, c.stepAt + 6], [c.n, c.nAt]]} lastColor={G2} />
          </div>
        ))}
        <EqSplit x={960} y={530} center size={80} end={L4} parts={[[T`10 \;+\;`, wf(scene, 2, 'ten')], [T`6 \;+\;`, wf(scene, 2, 'six')], [T`4 =`, wf(scene, 2, 'four')], [T`20`, wf(scene, 2, 'twenty')]]} />
        {/* L4: each all-three day sits in three lists */}
        <Win from={L4} to={L5}>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            {[400, 800].map((mx) => [310, 935, 1560].map((tx, k) => {
              const p = ease(f, rays + k * 6, 14);
              return (
                <g key={`${mx}-${k}`} stroke={GOLD} strokeWidth={7} fill={GOLD} opacity={p}>
                  <line x1={mx} y1={598} x2={mx + (tx - mx) * p} y2={598 - 128 * p} />
                  <circle cx={mx + (tx - mx) * p} cy={598 - 128 * p} r={9} />
                </g>
              );
            }))}
          </svg>
          <Marker x={400} y={728} c={BC} at={wf(scene, 3, 'sixty')} glow={wf(scene, 3, 'each')} />
          <Tag x={400} y={740} start={wf(scene, 3, 'sixty')}>day 60</Tag>
          <Marker x={800} y={728} c={BC} at={wf(scene, 3, 'one hundred')} glow={wf(scene, 3, 'each')} />
          <Tag x={800} y={740} start={wf(scene, 3, 'one hundred')}>day 120</Tag>
        </Win>
        <EqSplit x={1180} y={650} size={72} parts={[[W('take away'), wf(scene, 3, 'take away')], [T`3 \times 2 =`, wf(scene, 3, 'three times')], [T`6`, wf(scene, 3, 'six')]]} />
        <EqSplit x={600} y={630} center size={110} parts={[[T`20 - 6 =`, wf(scene, 4, 'twenty')], [T`14`, wf(scene, 4, 'fourteen')]]} lastColor={OK} />
      </Win>
      <Card x={310} y={300} w={1300} h={330} start={L6} color={G2} />
      <Label x={960} y={340} start={L6 + 8} size={60} weight={900} color={G2}>When to use it:</Label>
      <Label x={960} y={430} start={wf(scene, 5, 'window')} size={60} weight={900}>the window stops partway</Label>
      <Label x={960} y={510} start={wf(scene, 5, 'partway')} size={60} weight={900}>through a block</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; letter: string; val: string; start: number; end: number; row: [string, string]; rowAt: number; tag: string; tagAt: number; tagEnd?: number; tag2?: string; strike?: number; strikeW?: number }> = ({
  x, y, letter, val, start, end, row, rowAt, tag, tagAt, tagEnd = INF, tag2, strike, strikeW = 380,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ opacity: 1 - 0.45 * ease(f, end, 10) }}>
      <Card x={x} y={y} w={880} h={270} start={start} />
      <Chip x={x + 30} y={y + 18} start={start + 2} color={RED} size={56}>{letter} · {val}</Chip>
      <EqSplit x={x + 40} y={y + 112} size={60} parts={[[row[0], rowAt], [row[1], rowAt + 8]]} lastColor={RED} />
      <Label x={x + 40} y={y + 194} start={tagAt} end={tagEnd} size={48} color={RED} center={false}>{tag}</Label>
      {tag2 && <Label x={x + 40} y={y + 194} start={tagEnd} size={48} color={RED} center={false}>{tag2}</Label>}
      {strike !== undefined && <Strike x={x + 34} y={y + 224} w={strikeW} start={strike} />}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const must = wf(scene, 3, 'three times');
  const lists = wf(scene, 3, 'three lists');
  return (
    <>
      <Win from={0} to={L[5]}>
        <TrapCard x={60} y={135} letter="E" val="20" start={wf(scene, 0, 'twenty')} end={L[1]} row={[T`10 + 6 + 4 =`, '20']} rowAt={wf(scene, 0, 'pair total')} tag="all-three days left in" tagAt={wf(scene, 0, 'counts')} strike={must} strikeW={475} />
        <TrapCard x={980} y={135} letter="D" val="18" start={wf(scene, 1, 'eighteen')} end={L[2]} row={[T`20 - 2 =`, '18']} rowAt={wf(scene, 1, 'twenty')} tag="taken away once" tagAt={wf(scene, 1, 'once')} strike={must + 6} />
        <TrapCard x={60} y={420} letter="C" val="16" start={wf(scene, 2, 'sixteen')} end={L[3]} row={[T`20 - 4 =`, '16']} rowAt={wf(scene, 2, 'took')} tag="taken away twice" tagAt={wf(scene, 2, 'twice')} tagEnd={wf(scene, 2, 'at least')} tag2="at least 2 friends" strike={must + 12} strikeW={398} />
        {/* L4: why three times */}
        <Win from={L[3]} to={L[4]}>
          <Marker x={1090} y={640} c={BC} at={wf(scene, 3, 'all three')} glow={wf(scene, 3, 'all three')} />
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            {[0, 1, 2].map((k) => {
              const p = ease(f, lists + k * 6, 12);
              return <line key={k} x1={1135} y1={575} x2={1135 + 165 * p} y2={575 + (480 + k * 95 - 575) * p} stroke={GOLD} strokeWidth={7} opacity={p} />;
            })}
          </svg>
          {[PAIR12, PAIR13, PAIR23].map((c, k) => (
            <Chip key={k} x={1310} y={440 + k * 95} start={lists + k * 6 + 6} color={C.ink} soft size={48}><PairDots c={c} size={34} /> list</Chip>
          ))}
          <Label x={1420} y={750} start={must} size={52} color={RED} weight={900}>in 3 lists → take away 3 times</Label>
          <Chip x={1710} y={535} start={wf(scene, 3, 'exactly two')} color={OK} size={48} center>exactly 2</Chip>
        </Win>
        <TrapCard x={980} y={420} letter="A" val="12" start={wf(scene, 4, 'twelve')} end={L[5]} row={[T`20 - 8 =`, '12']} rowAt={wf(scene, 4, 'twenty')} tag="taken away 4 times" tagAt={wf(scene, 4, 'four times')} strike={wf(scene, 4, 'too many')} strikeW={440} />
      </Win>
      {/* L6: day 0 */}
      <Win from={L[5]}>
        <StartLine x={460} y={560} w={1100} start={L[5]} one={wf(scene, 5, 'day one')} />
        <Label x={960} y={270} start={wf(scene, 5, 'all three')} size={64} weight={900}>all three, <span style={{ opacity: ease(f, wf(scene, 5, 'before'), 8) }}>and before day 1</span></Label>
        <Label x={460} y={355} start={wf(scene, 5, 'never')} size={72} color={RED} weight={900}>✗</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VNUMS = [4, 6, 9];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Board x={120} y={200} fs={64} nums={VNUMS} names={SWIMMERS} hl={[wf(scene, 1, 'every four'), wf(scene, 1, 'every six'), wf(scene, 1, 'every nine')]} />
    <Chip x={1060} y={240} start={wf(scene, 0, 'day zero')} color={C.ink} soft size={60}>day 0: all three swim</Chip>
    <Chip x={1060} y={390} start={wf(scene, 2, 'days one')} color={G2} size={60}>days 1 through 180</Chip>
    <Chip x={960} y={680} center start={wf(scene, 2, 'exactly two')} color={G2} soft size={60}>exactly 2 swim: how many days?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Board x={80} y={170} fs={56} nums={VNUMS} names={SWIMMERS} />
    <Chip x={80} y={532} start={0} color={C.ink} soft size={52}>day 0: all three swim</Chip>
    <Chip x={80} y={638} start={0} color={G2} size={52}>days 1 through 180</Chip>
    <Chip x={80} y={736} start={0} color={G2} soft size={52}>exactly 2 swim: how many days?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={480} tick={TICK} />
  </>
);

const vx = (t: number) => 240 + (t / 36) * 1520;
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const lists = wf(scene, 6, 'fifteen') - 4;
  const omar = wf(scene, 3, 'omar');
  const AY = 420;
  const COLX = [60, 655, 1250]; // pop() overshoots 15%: the last chip must stay left of 1880
  const chips = [
    { tex: T`\mathrm{LCM}(4, 6) = 12`, c: PAIR12, n: 2, s: wf(scene, 1, 'every twelve', 1), t: wf(scene, 1, 'two times') },
    { tex: T`\mathrm{LCM}(6, 9) = 18`, c: PAIR23, n: 1, s: wf(scene, 2, 'every eighteen', 1), t: wf(scene, 2, 'one time') },
    { tex: T`\mathrm{LCM}(4, 9) = 36`, c: PAIR13, n: 0, s: wf(scene, 3, 'every thirty', 1), t: wf(scene, 3, 'never') },
  ];
  const pairs: [number, string[], number][] = [[12, PAIR12, wf(scene, 1, 'day twelve', 1)], [24, PAIR12, wf(scene, 1, 'twenty four')], [18, PAIR23, wf(scene, 2, 'day eighteen', 1)]];
  return (
    <>
      <Win from={0} to={lists}>
        <EqSplit x={100} y={150} size={60} parts={[[T`\mathrm{LCM}(4, 6, 9) =`, 6], [T`36`, wf(scene, 0, 'thirty six')]]} lastColor={G2} />
        <EqSplit x={960} y={150} size={60} parts={[[T`180 \div 36 =`, wf(scene, 0, 'one hundred')], [T`5 \text{ blocks}`, wf(scene, 0, 'five')]]} lastColor={G2} />
        {/* one block */}
        <Win from={L2}>
          <Bar x0={vx(0)} x1={vx(36)} y={AY} start={L2} />
          <Marker x={vx(0)} y={AY} c={BC} at={L2} grey />
          <Tag x={vx(0)} y={AY + 16} start={L2} color={C.muted}>0</Tag>
          <Tag x={vx(36)} y={AY + 16} start={L2}>36</Tag>
          {pairs.map(([t, c, s]) => (
            <div key={t}>
              <Marker x={vx(t)} y={AY} c={c} at={s} />
              <Tag x={vx(t)} y={AY + 16} start={s}>{t}</Tag>
            </div>
          ))}
          {/* Mia + Lily on day 36, then Omar's dot joins: all three */}
          <Marker x={vx(36)} y={AY} c={PAIR13} at={wf(scene, 3, 'thirty six')} end={omar} />
          <Marker x={vx(36)} y={AY} c={BC} at={omar} glow={omar} />
          <Label x={vx(36) - 160} y={AY - 100} start={omar} size={48} color={G2} weight={900}>Omar too!</Label>
        </Win>
        <Win from={L2} to={L6}>
          {chips.map((k, i) => (
            <div key={i}>
              <Chip x={COLX[i]} y={515} start={k.s} color={G2} soft size={48}><Tex tex={k.tex} size={56} color={G2} /></Chip>
              <Counter x={COLX[i]} y={630} c={k.c} n={k.n} start={k.t} />
            </div>
          ))}
        </Win>
        <Win from={L5} to={L6}>
          <EqSplit x={100} y={708} size={60} parts={[[T`2 \;+\;`, wf(scene, 4, 'two')], [T`1 =`, wf(scene, 4, 'one')], [T`3`, wf(scene, 4, 'three')], [W('per block'), wf(scene, 4, 'per block')]]} />
          <EqSplit x={960} y={708} size={72} parts={[[T`3 \times 5 =`, wf(scene, 4, 'three times')], [T`?`, wf(scene, 4, 'is', 0, 0, 1)]]} lastColor={G2} />
        </Win>
        <EqSplit x={760} y={600} center size={120} parts={[[T`3 \times 5 =`, L6], [T`15`, wf(scene, 5, 'fifteen')]]} lastColor={OK} />
        <Confetti x={1500} y={680} start={end} seed={9} />
        <Badge x={1500} y={680} value="15" start={end} />
      </Win>
      {/* L7: check with the full lists */}
      <EqSplit x={100} y={160} parts={[[<PairDots key="d" c={PAIR12} />, lists], [T`180 \div 12 =`, lists], [T`15`, lists + 4]]} lastColor={G2} />
      <EqSplit x={100} y={250} parts={[[<PairDots key="d" c={PAIR23} />, wf(scene, 6, 'ten', 0, -4)], [T`180 \div 18 =`, wf(scene, 6, 'ten', 0, -4)], [T`10`, wf(scene, 6, 'ten')]]} lastColor={G2} />
      <EqSplit x={100} y={340} parts={[[<PairDots key="d" c={PAIR13} />, wf(scene, 6, 'five', 0, -4)], [T`180 \div 36 =`, wf(scene, 6, 'five', 0, -4)], [T`5`, wf(scene, 6, 'five')]]} lastColor={G2} />
      <EqSplit x={100} y={460} size={72} parts={[[T`15 + 10 + 5 =`, wf(scene, 6, 'make')], [T`30`, wf(scene, 6, 'thirty')]]} />
      <Chip x={960} y={170} start={wf(scene, 6, 'take away')} color={G2} soft size={52}>5 all-three days</Chip>
      <Label x={970} y={280} start={wf(scene, 6, 'take away', 0, 6)} size={52} color={G2} weight={900} center={false}>36, 72, 108, 144, 180</Label>
      <EqSplit x={960} y={460} size={72} parts={[[T`3 \times 5 =`, wf(scene, 6, 'three times')], [T`15`, wf(scene, 6, 'five', 0, 6, 1)]]} />
      <EqSplit x={960} y={620} center size={110} parts={[[T`30 - 15 =`, wf(scene, 6, 'and fifteen')], [T`15`, wf(scene, 6, 'and fifteen', 1, 4)]]} lastColor={OK} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const box: React.CSSProperties = { position: 'absolute', left: 160, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' };
  return (
    <>
      <Win from={0} to={at(scene, 2)}>
        <div style={{ ...box, top: 200, ...fadeUp(f, wf(scene, 0, 'big idea'), 12) }}>
          Two friends meet every <span style={{ color: G2 }}>LCM</span> days.<br />Count one block, or every pair.
        </div>
        <div style={{ ...box, top: 480, ...fadeUp(f, wf(scene, 1, 'each'), 12) }}>
          Each all-three day is in all 3 pair lists<br />→ <span style={{ color: RED }}>take it away 3 times</span>.
        </div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy reading!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-lcm': LCM,
  'sol1-block': Block,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the schedule board, two friends lit, one only an outline. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Who's", <span key="u" style={{ color: RED }}>Missing?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: C.card, borderRadius: 36, padding: '30px 34px', boxShadow: '0 10px 30px rgba(30,40,80,0.18)', display: 'flex', flexDirection: 'column', gap: 22 }}>
        {[4, 6, 10].map((n, i) => {
          const out = i === 2;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <div style={{ boxSizing: 'border-box', width: 190, textAlign: 'center', background: out ? '#fff' : BC[i], color: out ? '#7a8296' : '#fff', border: `6px ${out ? 'dashed #9aa1b2' : `solid ${BC[i]}`}`, borderRadius: 999, fontSize: 64, fontWeight: 900 }}>{FRIENDS[i]}</div>
              <div style={{ fontSize: 64, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', width: 240 }}>{n} days</div>
              <div style={{ fontSize: 84, fontWeight: 900, color: RED, lineHeight: 1, width: 50 }}>{out ? '?' : ''}</div>
            </div>
          );
        })}
      </div>
    </div>
  </ThumbFrame>
);
