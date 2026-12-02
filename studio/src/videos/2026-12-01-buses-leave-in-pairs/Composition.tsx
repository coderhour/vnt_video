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

export const SLUG = '2026-12-01-buses-leave-in-pairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const G1 = C.primary; // Bus 1 teal
const G2 = C.violet; // Bus 2 purple
const G3 = C.amber; // Bus 3 amber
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: [number, number] }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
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

// ---------- bus icons, board, choices ----------
const BusDot: React.FC<{ n: number; d?: number; start?: number; grey?: boolean; style?: React.CSSProperties }> = ({ n, d = 72, start = 0, grey = false, style }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', background: grey ? '#d5d9e4' : BC[n - 1], color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, start))})`, boxShadow: grey ? 'none' : '0 3px 10px rgba(30,40,80,0.18)', ...style }}>
      {n}
    </div>
  );
};

/** The schedule board: three rows, a coloured bus chip and "every N min". `hl` = frame each row highlights; `lit` greys a row. */
const Board: React.FC<{ x: number; y: number; fs: number; nums?: number[]; hl?: number[]; end?: number; lit?: boolean[]; start?: number }> = ({
  x, y, fs, nums = [12, 18, 30], hl = [], end = INF, lit = [true, true, true], start = 0,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 28, padding: `${fs * 0.3}px ${fs * 0.5}px`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', gap: fs * 0.3, opacity: (1 - ease(f, end - 7, 7)) * ease(f, start, 8) }}>
      {nums.map((n, i) => {
        const h = hl[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - hl[i]) / 40)));
        const on = lit[i];
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: fs * 0.4, padding: `${fs * 0.08}px ${fs * 0.2}px`, borderRadius: 20, border: `4px solid ${h > 0.05 ? BC[i] : 'transparent'}`, background: h > 0.05 ? `${BC[i]}22` : 'transparent', transform: `scale(${1 + 0.05 * h})`, transformOrigin: '0 50%', opacity: on ? 1 : 0.4 }}>
            <div style={{ background: on ? BC[i] : '#9aa1b2', color: '#fff', borderRadius: 999, padding: `0 ${fs * 0.4}px`, fontSize: fs, fontWeight: 900, lineHeight: 1.35 }}>Bus {i + 1}</div>
            <div style={{ fontSize: fs, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>every {n} min</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      The table shows how often three buses leave the same stop. {mk(m1, 'All three leave together at 6:00 AM.')} From 6:00 AM to {mk(m2, '6:00 PM, including both times')}, how many times do {mk(m3, 'exactly two')} of the three buses leave together?
    </div>
  );
};
const CHOICES = ['23', '28', '33', '38', '43'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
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

// ---------- timelines ----------
const DOT = 32;
/** A moment on a timeline: one dot per bus that leaves (two = a pair, three = all three: a tall dark marker with a gold rim). */
const Marker: React.FC<{ x: number; y: number; c: string[]; at: number; glow?: number; ok?: number; end?: number }> = ({ x, y, c, at: s, glow = INF, ok = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < s || f >= end) return null;
  const p = Math.min(1, pop(f, s));
  const three = c.length === 3;
  const g = ease(f, glow, 10);
  const h = three ? 3 * DOT + 22 : 2 * DOT + 4;
  return (
    <>
      <div style={{ position: 'absolute', left: x - (three ? 32 : DOT / 2), top: y - 6 - h, width: three ? 64 : DOT, height: h, boxSizing: 'border-box', borderRadius: three ? 18 : DOT / 2, background: three ? DARK : 'transparent', border: three ? `${3 + 3 * g}px solid ${GOLD}` : 'none', boxShadow: three && g > 0 ? `0 0 ${30 * g}px ${GOLD}` : 'none', display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', justifyContent: 'center', gap: 2, transform: `scale(${p})`, transformOrigin: '50% 100%' }}>
        {c.map((col, i) => <div key={i} style={{ width: DOT - 4, height: DOT - 4, borderRadius: '50%', background: col, border: '2px solid #fff', boxSizing: 'border-box', flex: 'none' }} />)}
      </div>
      {f >= ok && (
        <div style={{ position: 'absolute', left: x - 30, top: y - 6 - h - 58, width: 60, textAlign: 'center', fontSize: 48, fontWeight: 900, color: OK, lineHeight: 1, opacity: ease(f, ok, 8) }}>✓</div>
      )}
    </>
  );
};

/** Bar + end ticks of a timeline. */
const Bar: React.FC<{ x0: number; x1: number; y: number; start?: number; end?: number; color?: string }> = ({ x0, x1, y, start = 0, end = INF, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * ease(f, start, 18), height: 8, borderRadius: 4, background: color }} />
    </div>
  );
};

/** Number under a timeline point. */
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 48, children }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} weight={900}>{children}</Label>
);

// ---------- bus-tick rows (sol1-block) ----------
const BX0 = 240, BX1 = 1760;
const bx = (t: number) => BX0 + (t / 180) * (BX1 - BX0);
const ROWY = [170, 265, 360];
const AXY = 520;
const TickRow: React.FC<{ row: number; step: number; lit: number; labels?: [number, number][]; start?: number }> = ({ row, step, lit, labels = [], start = 0 }) => {
  const f = useCurrentFrame();
  const y = ROWY[row];
  const o = 0.22 + 0.78 * ease(f, lit, 12);
  const n = Math.floor(180 / step);
  return (
    <div style={{ opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: 110, top: y - 32, width: 64, height: 64 }}><BusDot n={row + 1} d={64} start={start} /></div>
      <div style={{ position: 'absolute', left: BX0, top: y - 2, width: BX1 - BX0, height: 4, borderRadius: 2, background: BC[row], opacity: o * 0.6 }} />
      {Array.from({ length: n + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: bx(k * step) - 3, top: y - 15, width: 6, height: 30, borderRadius: 3, background: BC[row], opacity: o }} />
      ))}
      {labels.map(([t, s]) => (
        <Label key={t} x={bx(t)} y={y + 18} start={s} size={48} color={BC[row]} weight={900}>{t}</Label>
      ))}
    </div>
  );
};
const Link: React.FC<{ t: number; r0: number; r1: number; start: number; color?: string; y0?: number; skip?: number }> = ({ t, r0, r1, start, color = '#5b6377', y0 = 15, skip }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  const top = ROWY[r0] + y0, bot = ROWY[r1] - 15;
  const base = { position: 'absolute' as const, left: bx(t) - 3, width: 6, borderRadius: 3, background: color, opacity: 0.8 };
  if (skip === undefined) return <div style={{ ...base, top, height: (bot - top) * p }} />;
  const a0 = ROWY[skip] - 14 - top, gap = 28, a1 = bot - (ROWY[skip] + 14);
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
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pillAt = wf(scene, 0, 'exactly two');
  return (
    <>
      <div style={{ position: 'absolute', left: 190, top: 210, width: 24, height: 480, background: '#5b6377', borderRadius: 12, ...fadeUp(f, 0, 10) }} />
      <div style={{ position: 'absolute', left: 90, top: 200, width: 224, height: 130, boxSizing: 'border-box', background: C.blue, color: '#fff', borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, border: '6px solid #fff', boxShadow: '0 6px 18px rgba(30,40,80,0.2)', ...fadeUp(f, 0, 10) }}>BUS</div>
      <Board x={420} y={230} fs={64} />
      <Chip x={420} y={640} start={wf(scene, 0, 'how often')} color={C.ink} soft size={56}>6:00 AM → 6:00 PM</Chip>
      {f >= pillAt && (
        <div style={{ position: 'absolute', left: 1440, top: 330, opacity: ease(f, pillAt, 10), transform: `scale(${0.9 + 0.1 * ease(f, pillAt, 12)})`, background: C.card, border: `5px solid ${G2}`, borderRadius: 999, padding: '4px 36px', fontSize: 100, fontWeight: 900, color: G2, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>2 of 3?</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const hl = [wf(scene, 1, 'twelve'), wf(scene, 1, 'eighteen'), wf(scene, 1, 'thirty')];
  const pulses = ['twenty three', 'twenty eight', 'thirty three', 'thirty eight', 'forty three'].map((p) => wf(scene, 4, p));
  return (
    <>
      <Board x={60} y={150} fs={50} hl={hl} />
      <QCard x={820} y={150} w={1040} m1={wf(scene, 2, 'all three')} m2={wf(scene, 3, 'evening')} m3={wf(scene, 3, 'exactly two')} />
      <ChoiceRow x={120} y={700} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l1 = wf(scene, 0, 'two buses');
  return (
    <>
      <Board x={60} y={150} fs={48} />
      <Label x={880} y={160} start={0} size={64} weight={900} center={false}>What we want</Label>
      <div style={{ position: 'absolute', left: 880, top: 270 }}><BusDot n={1} d={96} start={l1} /></div>
      <div style={{ position: 'absolute', left: 1010, top: 270 }}><BusDot n={2} d={96} start={l1 + 6} /></div>
      <div style={{ position: 'absolute', left: 1140, top: 270 }}><BusDot n={3} d={96} grey start={wf(scene, 0, 'third')} /></div>
      <Label x={1290} y={272} start={wf(scene, 0, 'third')} size={72} color={RED} weight={900}>✗</Label>
      <Label x={880} y={400} start={wf(scene, 0, 'third')} size={52} color={C.ink} center={false}>2 leave, the 3rd doesn't</Label>
      <EqSplit x={880} y={530} parts={[[T`12 \text{ hours} =`, wf(scene, 1, 'twelve hours')], [T`720 \text{ minutes}`, wf(scene, 1, 'seven hundred')]]} lastColor={G1} />
      <Chip x={880} y={650} start={wf(scene, 1, 'count in minutes')} color={G2} soft size={52}>minute 0 = 6:00 AM</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} y={130} />
    <ChoiceRow x={60} y={560} size={48} />
    <Board x={940} y={540} fs={48} />
    <Countdown scene={scene} seconds={5} x={1690} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: one block (LCM) ----------
const FX = (x: number, i: number) => x + 215 + i * 84;
const Fac: React.FC<{ x: number; y: number; label: string; toks: string[]; starts: number[]; glow?: number[]; glowAt?: number; end?: number }> = ({ x, y, label, toks: tk, starts, glow = [], glowAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: x, top: y, fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, starts[0] - 10, 8) }}>{label}</div>
      {tk.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: FX(x, i) - 14, top: y - 6, width: 80, height: 84, boxSizing: 'border-box', borderRadius: 18, border: glow.includes(i) && f >= glowAt ? `6px solid ${GOLD}` : '6px solid transparent', background: glow.includes(i) && f >= glowAt ? 'rgba(245,197,24,0.22)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: t === '×' ? C.muted : C.ink, opacity: ease(f, starts[i], 8), transform: `translateY(${(1 - ease(f, starts[i], 10)) * 14}px)` }}>{t}</div>
      ))}
    </div>
  );
};
const Fly: React.FC<{ t: string; from: [number, number]; to: [number, number]; start: number }> = ({ t, from, to, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 22);
  return (
    <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p, width: 80, height: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, borderRadius: 18, border: `6px solid ${GOLD}`, background: 'rgba(245,197,24,0.22)', boxSizing: 'border-box' }}>{t}</div>
  );
};

const DX0 = 160, DX1 = 1760;
const dx = (m: number) => DX0 + (m / 720) * (DX1 - DX0);
const LCM: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4);
  const f = useCurrentFrame();
  const FY = [290, 385, 480];
  const f12 = sq(scene, 1, 'two two three', 'twelve');
  const f18 = sq(scene, 1, 'two three three', 'eighteen');
  const f30 = sq(scene, 2, 'two three five', 'thirty');
  const gl = wf(scene, 2, 'any one');
  const prod = sq(scene, 3, 'two two three three five');
  const PY = 590;
  const srcs: [number, number][] = [[FX(100, 0) - 14, FY[0] - 6], [FX(100, 2) - 14, FY[0] - 6], [FX(100, 2) - 14, FY[1] - 6], [FX(100, 4) - 14, FY[1] - 6], [FX(100, 4) - 14, FY[2] - 6]];
  const dest = (k: number): [number, number] => [100 + 84 * 2 * k - 14, PY - 6];
  const chipsAt = [wf(scene, 0, 'twelve'), wf(scene, 0, 'eighteen'), wf(scene, 0, 'thirty')];
  const marks = sq(scene, 4, 'six nine noon three six', 'together');
  const lab = ['6 AM', '9 AM', 'noon', '3 PM', '6 PM'];
  return (
    <>
      <Win from={0} to={L5}>
        <Chip x={100} y={170} start={chipsAt[0]} color={G1} size={72}>12</Chip>
        <Chip x={290} y={170} start={chipsAt[1]} color={G2} size={72}>18</Chip>
        <Chip x={480} y={170} start={chipsAt[2]} color={G3} size={72}>30</Chip>
        <Chip x={720} y={170} start={wf(scene, 0, 'all divide')} color={C.ink} soft size={72}>all divide ?</Chip>
        <Fac x={100} y={FY[0]} label="12 =" toks={['2', '×', '2', '×', '3']} starts={[f12[0], f12[1] - 4, f12[1], f12[2] - 4, f12[2]]} glow={[0, 2]} glowAt={gl} />
        <Fac x={100} y={FY[1]} label="18 =" toks={['2', '×', '3', '×', '3']} starts={[f18[0], f18[1] - 4, f18[1], f18[2] - 4, f18[2]]} glow={[2, 4]} glowAt={gl} />
        <Fac x={100} y={FY[2]} label="30 =" toks={['2', '×', '3', '×', '5']} starts={[f30[0], f30[1] - 4, f30[1], f30[2] - 4, f30[2]]} glow={[4]} glowAt={gl} />
        {[0, 1, 2, 3, 4].map((k) => (
          <Fly key={k} t={['2', '2', '3', '3', '5'][k]} from={srcs[k]} to={dest(k)} start={prod[k]} />
        ))}
        {[1, 2, 3, 4].map((k) => (
          <div key={k} style={{ position: 'absolute', left: 100 + 84 * (2 * k - 1) - 14, top: PY - 6, width: 80, height: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, prod[k], 8) }}>×</div>
        ))}
        <EqSplit x={100 + 84 * 9} y={PY - 4} parts={[[T`= 180`, wf(scene, 3, 'hundred')]]} lastColor={OK} />
        <Chip x={100} y={690} start={wf(scene, 3, 'three hours')} color={G2} soft size={56}>180 min = 3 hours</Chip>
      </Win>
      {/* L5: the day, to scale */}
      <Bar x0={dx(0)} x1={dx(720)} y={560} start={L5} />
      {[0, 1, 2, 3].map((b) => (
        <Win key={b} from={marks[b + 1]}>
          <div style={{ position: 'absolute', left: dx(b * 180) + 20, top: 450, width: dx(180) - dx(0) - 40, height: 100, borderRadius: 20, background: b % 2 === 0 ? 'rgba(12,194,129,0.16)' : 'rgba(123,97,255,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: b % 2 === 0 ? G1 : G2 }}>block</div>
        </Win>
      ))}
      {[0, 1, 2, 3, 4].map((k) => (
        <div key={k}>
          <Marker x={dx(k * 180)} y={560} c={BC} at={marks[k]} />
          <Tag x={dx(k * 180)} y={585} start={marks[k]}>{lab[k]}</Tag>
        </div>
      ))}
      <Chip x={960} y={300} center start={wf(scene, 4, 'four blocks', 0)} color={G2} size={80}>4 blocks</Chip>
    </>
  );
};

// ---------- solution 1: inside one block ----------
const Counter: React.FC<{ x: number; y: number; c: string[]; n: number; start: number; end?: number }> = ({ x, y, c, n, start, end = INF }) => (
  <Chip x={x} y={y} start={start} end={end} color={C.ink} soft size={52}>
    <PairDots c={c} /> × {n}
  </Chip>
);
const Block: SceneComponent = ({ scene }) => {
  const L7 = at(scene, 6), L8 = at(scene, 7);
  const end = lineEnd(scene, 7);
  const m12 = wf(scene, 1, 'meet', 0, 0, 0);
  const l1 = wf(scene, 0, 'bus one leaves');
  const l2 = wf(scene, 1, 'bus two');
  const l3 = wf(scene, 3, 'and three', 1);
  const t12 = sq(scene, 0, 'twelve twenty thirty', 'leaves');
  const t12b = sq(scene, 1, 'eighteen thirty', 'two leaves');
  const m3 = [wf(scene, 2, 'thirty six'), wf(scene, 2, 'seventy'), wf(scene, 2, 'hundred eight'), wf(scene, 2, 'forty')];
  const m60 = [wf(scene, 3, 'minute sixty', 1), wf(scene, 3, 'hundred twenty')];
  const m90 = wf(scene, 4, 'minute ninety', 1);
  const ok = wf(scene, 5, 'each one');
  const glow = wf(scene, 5, 'all three');
  const COLX = [80, 740, 1340];
  return (
    <>
      <Win from={0} to={L8}>
        <TickRow row={0} step={12} lit={l1} labels={[[12, t12[0]], [24, t12[1]], [36, t12[2]]]} />
        <TickRow row={1} step={18} lit={l2} labels={[[18, t12b[0]], [36, t12b[1]]]} />
        <TickRow row={2} step={30} lit={l3} />
        <Link t={36} r0={0} r1={1} start={m12} y0={68} />
        <Link t={60} r0={0} r1={2} start={m60[0]} skip={1} />
        <Link t={120} r0={0} r1={2} start={m60[1]} skip={1} />
        <Link t={90} r0={1} r1={2} start={m90} />
        <Bar x0={BX0} x1={BX1} y={AXY} />
        <Marker x={bx(0)} y={AXY} c={BC} at={0} glow={glow} />
        <Marker x={bx(180)} y={AXY} c={BC} at={0} glow={glow} />
        <Tag x={bx(0)} y={AXY + 24} start={0} color={C.muted}>0</Tag>
        <Tag x={bx(180)} y={AXY + 24} start={0} color={C.muted}>180</Tag>
        {/* pair markers */}
        <Marker x={bx(36)} y={AXY} c={PAIR12} at={m12} ok={ok} />
        <Marker x={bx(72)} y={AXY} c={PAIR12} at={m3[1]} ok={ok + 6} />
        <Marker x={bx(108)} y={AXY} c={PAIR12} at={m3[2]} ok={ok + 12} />
        <Marker x={bx(144)} y={AXY} c={PAIR12} at={m3[3]} ok={ok + 18} />
        <Marker x={bx(60)} y={AXY} c={PAIR13} at={m60[0]} ok={ok + 24} />
        <Marker x={bx(120)} y={AXY} c={PAIR13} at={m60[1]} ok={ok + 30} />
        <Marker x={bx(90)} y={AXY} c={PAIR23} at={m90} ok={ok + 36} />
        {[[36, m12], [72, m3[1]], [108, m3[2]], [144, m3[3]], [60, m60[0]], [120, m60[1]], [90, m90]].map(([t, s]) => (
          <Tag key={t} x={bx(t)} y={AXY + 24} start={s}>{t}</Tag>
        ))}
      </Win>
      <Win from={0} to={L7}>
        <Label x={bx(0) + 200} y={AXY + 84} start={wf(scene, 5, 'ends')} size={48} color="#b8920a" weight={900}>all three only here</Label>
        <Label x={bx(180) - 200} y={AXY + 84} start={wf(scene, 5, 'ends') + 6} size={48} color="#b8920a" weight={900}>all three only here</Label>
      </Win>
      {/* chips and counters */}
      <Win from={0} to={L7}>
        <Chip x={COLX[0]} y={668} start={wf(scene, 1, 'least')} color={G2} soft size={50}>
          <Tex tex={T`\mathrm{LCM}(12, 18) = 36`} size={56} color={G2} />
        </Chip>
        <Counter x={COLX[0]} y={752} c={PAIR12} n={4} start={wf(scene, 2, 'four times')} />
        <Chip x={COLX[1]} y={668} start={wf(scene, 3, 'every sixty')} color={G1} soft size={52}>every 60 min</Chip>
        <Counter x={COLX[1]} y={752} c={PAIR13} n={2} start={wf(scene, 3, 'two times')} />
        <Chip x={COLX[2]} y={668} start={wf(scene, 4, 'every ninety')} color={G2} soft size={52}>every 90 min</Chip>
        <Counter x={COLX[2]} y={752} c={PAIR23} n={1} start={wf(scene, 4, 'one time')} />
      </Win>
      {/* L7 */}
      <Win from={L7} to={L8}>
        <EqSplit x={200} y={640} size={64} parts={[[T`4 \;+\;`, wf(scene, 6, 'four')], [T`2 \;+\;`, wf(scene, 6, 'two')], [T`1 =`, wf(scene, 6, 'one')], [T`7`, wf(scene, 6, 'seven')], [W('per block'), wf(scene, 6, 'pairs')]]} lastColor={C.ink} />
        <EqSplit x={200} y={730} size={72} parts={[[T`7 \times 4 =`, wf(scene, 6, 'seven times')], [T`?`, wf(scene, 6, 'times four', 1)]]} lastColor={G2} />
      </Win>
      {/* L8 */}
      <EqSplit x={960} y={290} center size={120} parts={[[T`7 \times 4 =`, L8], [T`28`, wf(scene, 7, 'twenty')]]} lastColor={OK} />
      <ChoiceRow x={190} y={560} size={60} start={L8} greenAt={end} />
      <Confetti x={1560} y={440} start={end} seed={5} />
      <Badge x={1560} y={440} value="28" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count every pair, then fix ----------
const CX = [70, 700, 1330];
const MINI_Y = 255;
const MiniLine: React.FC<{ x: number; step: number; c: string[]; start: number; goldAt?: number }> = ({ x, step, c, start, goldAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const x0 = x + 20, x1 = x + 540;
  const px = (m: number) => x0 + (m / 720) * (x1 - x0);
  const n = Math.floor(720 / step);
  return (
    <div style={{ opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: x0, top: MINI_Y - 3, width: (x1 - x0) * ease(f, start, 18), height: 6, borderRadius: 3, background: MET }} />
      {Array.from({ length: n + 1 }, (_, k) => {
        const m = k * step;
        const gold = m % 180 === 0 && f >= goldAt;
        const g = ease(f, goldAt, 10);
        return <div key={k} style={{ position: 'absolute', left: px(m) - (gold ? 5 : 2.5), top: MINI_Y - (gold ? 30 : 16), width: gold ? 10 : 5, height: gold ? 60 : 32, borderRadius: 3, background: gold ? GOLD : c[0], opacity: 0.5 + 0.5 * (gold ? g : 1), boxShadow: gold ? `0 0 ${14 * g}px ${GOLD}` : 'none' }} />;
      })}
      <div style={{ position: 'absolute', left: x0 - 14, top: MINI_Y + 28, fontSize: 48, fontWeight: 900, color: C.muted }}>0</div>
      <div style={{ position: 'absolute', left: x1 - 100, top: MINI_Y + 28, width: 130, textAlign: 'right', fontSize: 48, fontWeight: 900, color: C.muted }}>720</div>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const f = useCurrentFrame();
  const gold = wf(scene, 3, 'all three');
  const cols = [
    { x: CX[0], c: PAIR12, head: 'Bus 1 + 2 (every 36)' },
    { x: CX[1], c: PAIR13, head: 'Bus 1 + 3 (every 60)' },
    { x: CX[2], c: PAIR23, head: 'Bus 2 + 3 (every 90)' },
  ];
  const hs = [wf(scene, 0, 'buses one and two'), wf(scene, 2, 'every sixty'), wf(scene, 2, 'every ninety')];
  const steps = [36, 60, 90];
  const pl = wf(scene, 1, 'plus one');
  return (
    <>
      <Win from={0} to={L7}>
        {cols.map((c, i) => (
          <div key={i}>
            <Label x={c.x} y={140} start={hs[i]} size={48} weight={900} center={false} color={BC[i === 2 ? 1 : 0]}><PairDots c={c.c} size={34} /> {c.head}</Label>
            <MiniLine x={c.x} step={steps[i]} c={c.c} start={hs[i] + 8} goldAt={gold} />
          </div>
        ))}
        {/* rows */}
        <EqSplit x={CX[0] + 20} y={350} parts={[[T`720 \div 36 =`, wf(scene, 1, 'seven')], [T`20`, wf(scene, 1, 'is twenty', 1)]]} lastColor={G1} />
        <EqSplit x={CX[0] + 20} y={435} parts={[[T`20 + 1 =`, pl], [T`21`, wf(scene, 1, "that's twenty", 1)]]} lastColor={G1} />
        <Label x={CX[0] + 100} y={MINI_Y + 28} start={wf(scene, 1, 'minute zero')} size={48} color={OK} weight={900} center={false}>← +1</Label>
        <EqSplit x={CX[1] + 20} y={350} parts={[[T`720 \div 60 =`, wf(scene, 2, 'every sixty')], [T`12`, wf(scene, 2, 'twelve')]]} lastColor={G1} />
        <EqSplit x={CX[1] + 20} y={435} parts={[[T`12 + 1 =`, wf(scene, 2, 'plus one')], [T`13`, wf(scene, 2, 'thirteen')]]} lastColor={G1} />
        <EqSplit x={CX[2] + 20} y={350} parts={[[T`720 \div 90 =`, wf(scene, 2, 'every ninety')], [T`8`, wf(scene, 2, 'eight')]]} lastColor={G2} />
        <EqSplit x={CX[2] + 20} y={435} parts={[[T`8 + 1 =`, wf(scene, 2, 'plus one', 0, 0, 1)], [T`9`, wf(scene, 2, 'nine')]]} lastColor={G2} />
      </Win>
      {/* L4 */}
      <EqSplit x={960} y={520} center size={72} end={L5} parts={[[T`21 \;+\;`, wf(scene, 3, 'twenty')], [T`13 \;+\;`, wf(scene, 3, 'thirteen')], [T`9 =`, wf(scene, 3, 'nine')], [T`43`, wf(scene, 3, 'forty')]]} lastColor={C.ink} />
      {/* L5 */}
      <Win from={L5} to={L6}>
        <Marker x={960} y={700} c={BC} at={wf(scene, 4, 'each')} glow={wf(scene, 4, 'each')} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[350, 980, 1610].map((tx, k) => {
            const p = ease(f, wf(scene, 4, 'three lists') + k * 6, 14);
            const x1 = 960 + (tx - 960) * p, y1 = 580 - (580 - 535) * p;
            return (
              <g key={k} stroke={GOLD} strokeWidth={7} fill={GOLD} opacity={p}>
                <line x1={960} y1={580} x2={x1} y2={y1} />
                <circle cx={x1} cy={y1} r={9} />
              </g>
            );
          })}
        </svg>
        <Label x={960} y={725} start={wf(scene, 4, 'five')} size={52} weight={900}>5 moments × 3 lists</Label>
      </Win>
      <EqSplit x={80} y={700} parts={[[T`3 \times 5 =`, wf(scene, 4, 'three times')], [T`15`, wf(scene, 4, 'fifteen')]]} lastColor={C.ink} end={L7} />
      {/* L6 */}
      <EqSplit x={960} y={600} center size={96} end={L7} parts={[[T`43 - 15 =`, wf(scene, 5, 'forty')], [T`28`, wf(scene, 5, 'twenty')]]} lastColor={OK} />
      {/* L7 */}
      <Card x={310} y={300} w={1300} h={330} start={L7} color={G2} />
      <Label x={960} y={340} start={L7 + 8} size={60} weight={900} color={G2}>When to use it:</Label>
      <Label x={960} y={430} start={wf(scene, 6, 'window')} size={60} weight={900}>the window stops partway</Label>
      <Label x={960} y={510} start={wf(scene, 6, 'partway')} size={60} weight={900}>through a block</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; letter: string; val: string; start: number; end: number; row: string; tag?: string; tagAt?: number; tagEnd?: number; rowAt: number[]; strike?: number; children?: React.ReactNode }> = ({
  x, y, letter, val, start, end, row, tag, tagAt = start, tagEnd = INF, rowAt, strike, children,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dim = 1 - 0.55 * ease(f, end, 10);
  const parts = row.split('|');
  return (
    <div style={{ opacity: dim }}>
      <Card x={x} y={y} w={880} h={270} start={start} />
      <Chip x={x + 30} y={y + 18} start={start + 2} color={RED} size={56}>{letter} · {val}</Chip>
      <EqSplit x={x + 40} y={y + 112} size={60} parts={parts.map((p, i) => [p, rowAt[i]] as Part)} lastColor={RED} />
      {tag && <Label x={x + 40} y={y + 194} start={tagAt} end={tagEnd} size={48} color={RED} weight={800} center={false}>{tag}</Label>}
      {strike !== undefined && <Strike x={x + 36} y={y + 148} w={430} start={strike} />}
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const cardsEnd = L[5];
  const exact = wf(scene, 3, 'exactly');
  const mustAt = wf(scene, 3, 'three times');
  return (
    <>
      <Win from={0} to={cardsEnd}>
        <TrapCard x={60} y={135} letter="E" val="43" start={wf(scene, 0, 'forty three')} end={L[1]} row={T`21 + 13 + 9 =|43`} rowAt={[wf(scene, 0, 'pair total'), wf(scene, 0, 'forty three')]} tag="all-three moments left in" tagAt={wf(scene, 0, 'counts')} />
        <TrapCard x={980} y={135} letter="D" val="38" start={wf(scene, 1, 'thirty eight')} end={L[2]} row={T`43 - 5 =|38`} rowAt={[wf(scene, 1, 'forty three', 0, 0, 0), wf(scene, 1, 'thirty eight')]} tag="taken away once" tagAt={wf(scene, 1, 'once')} strike={mustAt + 6} />
        <TrapCard x={60} y={420} letter="C" val="33" start={wf(scene, 2, 'thirty three')} end={L[3]} row={T`43 - 10 =|33`} rowAt={[wf(scene, 2, 'forty three'), wf(scene, 2, 'thirty three')]} tag="taken away twice" tagAt={wf(scene, 2, 'twice')} tagEnd={wf(scene, 2, 'at least')} strike={mustAt + 12}>
          <Label x={100} y={420 + 194} start={wf(scene, 2, 'at least')} size={48} color={C.ink} weight={800} center={false}>= at least 2 buses</Label>
        </TrapCard>
        {/* L4: why three times */}
        <Win from={L[3]} to={L[4]}>
          <Marker x={1120} y={640} c={BC} at={wf(scene, 3, 'all')} glow={wf(scene, 3, 'all')} />
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            {[0, 1, 2].map((k) => {
              const p = ease(f, wf(scene, 3, 'three lists') + k * 6, 12);
              const ty = 470 + k * 95;
              return (
                <g key={k} stroke={GOLD} strokeWidth={6} fill={GOLD} opacity={p}>
                  <line x1={1170} y1={565} x2={1170 + 160 * p} y2={565 + (ty + 30 - 565) * p} />
                </g>
              );
            })}
          </svg>
          {[PAIR12, PAIR13, PAIR23].map((c, k) => (
            <div key={k} style={{ position: 'absolute', left: 1330, top: 470 + k * 95, opacity: ease(f, wf(scene, 3, 'three lists') + k * 6 + 10, 8) }}><Chip x={0} y={0} start={0} color={C.muted} soft size={48}><PairDots c={c} size={34} /> list</Chip></div>
          ))}
          <Label x={1380} y={760} start={wf(scene, 3, 'must')} size={48} color={RED} weight={900}>in 3 lists → take away 3 times</Label>
          <Chip x={1735} y={535} start={exact} color={OK} size={48} center>exactly 2</Chip>
        </Win>
        <TrapCard x={980} y={420} letter="A" val="23" start={wf(scene, 4, 'twenty three')} end={L[5]} row={T`43 - 20 =|23`} rowAt={[wf(scene, 4, 'forty three'), wf(scene, 4, 'twenty three')]} tag="taken away 4 times: one too many" tagAt={wf(scene, 4, 'four times')} strike={wf(scene, 4, 'too many')} />
      </Win>
      {/* L6 */}
      <Win from={L[5]}>
        <Bar x0={dx(0) + 0} x1={dx(720)} y={520} start={L[5]} />
        {[0, 1, 2, 3, 4].map((k) => (
          <Marker key={k} x={dx(k * 180)} y={520} c={BC} at={L[5] + 4 * k} glow={k === 0 || k === 4 ? wf(scene, 5, 'six', 0, 0, 0) : INF} />
        ))}
        <Tag x={dx(0) + 20} y={545} start={wf(scene, 5, 'morning')} color={C.ink}>6:00 AM</Tag>
        <Tag x={dx(720) - 20} y={545} start={wf(scene, 5, 'evening')} color={C.ink}>6:00 PM</Tag>
        <Label x={960} y={250} start={wf(scene, 5, 'all three')} size={60} weight={900} color={C.ink}>all three, not exactly 2</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Board x={120} y={230} fs={60} nums={[9, 12, 15]} />
    <Chip x={1130} y={230} start={wf(scene, 0, 'seven')} color={G1} size={72}>7:00 AM</Chip>
    <Chip x={1130} y={360} start={wf(scene, 1, 'one')} color={G2} size={72}>1:00 PM</Chip>
    <Label x={1130} y={490} start={wf(scene, 1, 'both times')} size={52} color={C.muted} center={false}>both times included</Label>
    <Chip x={960} y={680} center start={wf(scene, 1, 'exactly two')} color={G2} soft size={56}>exactly 2 together: how many times?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Board x={80} y={190} fs={52} nums={[9, 12, 15]} />
    <Chip x={80} y={560} start={0} color={C.ink} soft size={52}>7:00 AM → 1:00 PM, both included</Chip>
    <Chip x={80} y={670} start={0} color={G2} soft size={52}>exactly 2 together: how many times?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VX0 = 240, VX1 = 1760;
const vx = (t: number) => VX0 + (t / 180) * (VX1 - VX0);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 4);
  const AY = 330;
  const s36 = [wf(scene, 1, 'thirty six'), wf(scene, 1, 'thirty six', 0, 12), wf(scene, 1, 'thirty six', 0, 24), wf(scene, 1, 'thirty six', 0, 36)];
  const s45 = [wf(scene, 2, 'forty five'), wf(scene, 2, 'forty five', 0, 14), wf(scene, 2, 'forty five', 0, 28)];
  const s60 = [wf(scene, 2, 'every sixty'), wf(scene, 2, 'every sixty', 0, 16)];
  const COLX = [60, 690, 1320];
  const r5 = sq(scene, 5, 'eleven nine seven', 'check');
  return (
    <>
      <Win from={0} to={L5}>
        {/* L1 */}
        <Win from={0} to={L3}>
          <EqSplit x={100} y={160} size={60} parts={[[T`\mathrm{LCM}(9, 12, 15) =`, 6], [T`180 \text{ min} =`, wf(scene, 0, 'hundred')], [T`3 \text{ hours}`, wf(scene, 0, 'three hours')]]} lastColor={G2} />
          <EqSplit x={100} y={260} size={60} parts={[[T`6 \text{ hours} =`, wf(scene, 0, 'six hours')], [T`2 \text{ blocks}`, wf(scene, 0, 'two blocks')]]} lastColor={G1} />
        </Win>
        {/* L2: one block */}
        <Win from={wf(scene, 1, 'in one block')}>
          <Bar x0={VX0} x1={VX1} y={AY + 130} start={wf(scene, 1, 'in one block')} />
          <Marker x={vx(0)} y={AY + 130} c={BC} at={wf(scene, 1, 'in one block')} />
          <Marker x={vx(180)} y={AY + 130} c={BC} at={wf(scene, 1, 'in one block')} />
          {[36, 72, 108, 144].map((t, k) => <Marker key={t} x={vx(t)} y={AY + 130} c={PAIR12} at={s36[k]} />)}
          {[45, 90, 135].map((t, k) => <Marker key={t} x={vx(t)} y={AY + 130} c={PAIR13} at={s45[k]} />)}
          {[60, 120].map((t, k) => <Marker key={t} x={vx(t)} y={AY + 130} c={PAIR23} at={s60[k]} />)}
        </Win>
        <Win from={wf(scene, 1, 'in one block')} to={L4}>
          <Chip x={COLX[0]} y={AY + 170} start={wf(scene, 1, 'buses one')} color={G1} soft size={48}>
            <Tex tex={T`\mathrm{LCM}(9, 12) = 36`} size={48} color={G1} />
          </Chip>
          <Counter x={COLX[0] + 130} y={AY + 255} c={PAIR12} n={4} start={wf(scene, 1, 'four times')} />
          <Chip x={COLX[1]} y={AY + 170} start={wf(scene, 2, 'and three', 0, 0, 0)} color={G1} soft size={48}>
            <Tex tex={T`\mathrm{LCM}(9, 15) = 45`} size={48} color={G1} />
          </Chip>
          <Counter x={COLX[1] + 130} y={AY + 255} c={PAIR13} n={3} start={wf(scene, 2, 'three', 0, 0, 1)} />
          <Chip x={COLX[2]} y={AY + 170} start={wf(scene, 2, 'and three', 0, 0, 1)} color={G2} soft size={48}>
            <Tex tex={T`\mathrm{LCM}(12, 15) = 60`} size={48} color={G2} />
          </Chip>
          <Counter x={COLX[2] + 130} y={AY + 255} c={PAIR23} n={2} start={wf(scene, 2, 'two', 0, 0, 1)} />
        </Win>
        {/* L3-L4 */}
        <EqSplit x={200} y={AY + 350} size={64} parts={[[T`4 \;+\;`, wf(scene, 3, 'four')], [T`3 \;+\;`, wf(scene, 3, 'three')], [T`2 =`, wf(scene, 3, 'two')], [T`9`, wf(scene, 3, 'nine')], [W('per block'), wf(scene, 3, 'per block')]]} lastColor={C.ink} />
        <EqSplit x={200} y={AY + 430} size={72} parts={[[T`9 \times 2 =`, wf(scene, 3, 'nine times')], [T`?`, wf(scene, 3, 'times two', 1)]]} lastColor={G2} end={L4} />
        <EqSplit x={200} y={AY + 430} size={72} parts={[[T`9 \times 2 =`, L4], [T`18`, L4 + 2]]} lastColor={OK} />
        <Confetti x={1500} y={640} start={end} seed={9} />
        <Badge x={1500} y={640} value="18" start={end} />
      </Win>
      {/* L5 */}
      <EqSplit x={100} y={170} size={52} parts={[[T`360 \div 36 \mathbin{+} 1 =`, r5[0] - 20], [T`11`, r5[0]]]} lastColor={G1} />
      <EqSplit x={100} y={250} size={52} parts={[[T`360 \div 45 \mathbin{+} 1 =`, r5[1] - 20], [T`9`, r5[1]]]} lastColor={G1} />
      <EqSplit x={100} y={330} size={52} parts={[[T`360 \div 60 \mathbin{+} 1 =`, r5[2] - 20], [T`7`, r5[2]]]} lastColor={G2} />
      <Chip x={1000} y={170} start={wf(scene, 5, 'moments')} color={G2} soft size={48}>3 all-three moments:</Chip>
      <Label x={1000} y={270} start={wf(scene, 5, 'moments', 0, 6)} size={52} color={G2} weight={900} center={false}>7:00, 10:00, 1:00</Label>
      <EqSplit x={100} y={450} size={72} parts={[[T`11 \mathbin{+} 9 \mathbin{+} 7 =`, r5[2]], [T`27`, wf(scene, 5, 'twenty seven')]]} lastColor={C.ink} />
      <EqSplit x={100} y={570} size={72} parts={[[T`3 \times 3 =`, wf(scene, 5, 'moments')], [T`9`, wf(scene, 5, 'three times', 0, 6)]]} lastColor={G2} />
      <EqSplit x={100} y={690} size={96} parts={[[T`27 - 9 =`, wf(scene, 5, 'eighteen', 0, -14)], [T`18`, wf(scene, 5, 'eighteen')]]} lastColor={OK} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const f = useCurrentFrame();
  return (
    <>
      <Win from={0} to={L3}>
        <div style={{ position: 'absolute', left: 160, top: 190, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, wf(scene, 0, 'two buses'), 12) }}>
          Two buses meet every <span style={{ color: G2 }}>LCM</span> minutes. Count one block, or every pair.
        </div>
        <div style={{ position: 'absolute', left: 160, top: 470, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, wf(scene, 1, 'each'), 12) }}>
          Each all-three moment is in all 3 pair lists → <span style={{ color: RED }}>take it away 3 times</span>.
        </div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy bus spotting!" />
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the schedule board, two buses lit, one greyed. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Just a', <span key="u" style={{ color: RED }}>Pair?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <ThumbBoard />
    </div>
  </ThumbFrame>
);
const ThumbBoard: React.FC = () => (
  <div style={{ background: C.card, borderRadius: 36, padding: '30px 34px', boxShadow: '0 10px 30px rgba(30,40,80,0.18)', display: 'flex', flexDirection: 'column', gap: 22 }}>
    {[12, 18, 30].map((n, i) => {
      const grey = i === 2;
      return (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 22, opacity: grey ? 0.4 : 1 }}>
          <div style={{ background: grey ? '#9aa1b2' : BC[i], color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 64, fontWeight: 900 }}>Bus {i + 1}</div>
          <div style={{ fontSize: 64, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{n} min</div>
          {grey && <div style={{ fontSize: 80, fontWeight: 900, color: RED, lineHeight: 1 }}>✗</div>}
        </div>
      );
    })}
  </div>
);

export type { Scene };
