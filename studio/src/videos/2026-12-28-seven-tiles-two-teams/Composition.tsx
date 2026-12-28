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

export const SLUG = '2026-12-28-seven-tiles-two-teams';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const GT = 'rgba(12, 194, 129, 0.18)';
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
/** Word timings of line i; hyphenated words ("twenty-two") become two words at the same frame. */
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return raw.flatMap(([w, t]) => w.split('-').map((p) => [p, t] as [string, number]));
};
const TOK = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = TOK(phrase);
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
    const toks = TOK(after);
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
const G_ = (t: string) => <span style={{ color: GRN, fontWeight: 900 }}>{t}</span>;
const V_ = (t: string) => <span style={{ color: VIO, fontWeight: 900 }}>{t}</span>;
void rc;

// ---------- building blocks ----------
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

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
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
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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

const Tick: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 90, height: 90, borderRadius: '50%', background: OK, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>✓</div>
  );
};

// ---------- tiles and teams ----------
type Tone = 'n' | 'g' | 'v' | 'h';
const TONES: Record<Tone, [string, string]> = { n: [NEU, '#cfd4e2'], g: [GT, GRN], v: [VT, VIO], h: ['#fff1d6', AMB] };
const Tile: React.FC<{ x: number; y: number; s: number; d: number | string; tone?: Tone; sc?: number; o?: number }> = ({ x, y, s, d, tone = 'n', sc = 1, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: s, height: s * 1.12, boxSizing: 'border-box', borderRadius: s * 0.16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.62, fontWeight: 900,
    background: TONES[tone][0], border: `${Math.max(4, s * 0.045)}px solid ${TONES[tone][1]}`, color: C.ink, opacity: o, transform: `scale(${sc})`, boxShadow: '0 4px 12px rgba(30,40,80,0.10)' }}>
    {d}
  </div>
);
const Slot: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: s, height: s * 1.12, boxSizing: 'border-box', borderRadius: s * 0.16, border: '4px dashed #cfd4e2' }} />
);
const rowW = (n: number, s: number, g: number) => n * s + (n - 1) * g;

/** A row of tiles; the row scales around its top-left corner so cx is its centre on screen. */
const Strip: React.FC<{ digits: (number | string)[]; tones?: Tone[]; cx: number; y: number; scale?: number; s?: number; g?: number; start?: number; end?: number; pops?: number[] }> = ({
  digits, tones, cx, y, scale = 1, s = 130, g = 16, start = 0, end = INF, pops = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const Wd = rowW(digits.length, s, g);
  return (
    <div style={{ position: 'absolute', left: cx - (Wd * scale) / 2, top: y, width: Wd, height: s * 1.12, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {digits.map((d, i) => {
        const p = pops[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pops[i]) / 16)));
        return <Tile key={i} x={i * (s + g)} y={0} s={s} d={d} tone={tones ? tones[i] : 'n'} sc={1 + 0.1 * p} />;
      })}
    </div>
  );
};

/** A team chip (round digit): the sets on the lists. */
const Dot: React.FC<{ x: number; y: number; d: number; start: number; color: string; r?: number; red?: boolean; end?: number }> = ({ x, y, d, start, color, r = 40, red = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      background: red ? '#fff' : color, border: red ? `5px solid ${RED}` : 'none', color: red ? RED : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
      {d}
    </div>
  );
};
const TeamRow: React.FC<{ x: number; y: number; digits: number[]; starts: number[]; color: string; red?: boolean; end?: number }> = ({ x, y, digits, starts, color, red = false, end = INF }) => (
  <>
    {digits.map((d, i) => <Dot key={i} x={x + i * 92} y={y} d={d} start={starts[i]} color={color} red={red} end={end} />)}
  </>
);

/** A team written out as text in a box ("1, 6, 7"). */
const TeamTag: React.FC<{ x: number; y: number; t: string; start: number; end?: number; tone: 'v' | 'g' | 'x' | 'r'; size?: number; pulse?: boolean }> = ({ x, y, t, start, end = INF, tone, size = 52, pulse = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = tone === 'v' ? VIO : tone === 'g' ? OK : tone === 'r' ? RED : MET;
  const bg = tone === 'v' ? VT : tone === 'g' ? 'rgba(33,196,93,0.16)' : tone === 'r' ? 'rgba(239,67,67,0.10)' : '#f1f2f6';
  const sc = pulse ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - start) / 20)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, boxSizing: 'border-box', whiteSpace: 'nowrap', borderRadius: 18, padding: '4px 16px', fontSize: size, fontWeight: 800, color: col, background: bg, border: `5px ${tone === 'x' ? 'dashed' : 'solid'} ${col}`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${sc})` }}>{t}</div>
  );
};

/** The balance scale: green pan on the left, violet pan on the right. tilt > 0 lowers the violet side. */
const Balance: React.FC<{ x: number; y: number; w?: number; tilt: number; start?: number; end?: number }> = ({ x, y, w = 300, tilt, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const r = (tilt * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  const L = [-150 * c, -150 * s], R = [150 * c, 150 * s];
  const pan = (p: number[], col: string) => (
    <g>
      <line x1={p[0]} y1={p[1]} x2={p[0] - 55} y2={p[1] + 95} stroke={MET} strokeWidth={5} />
      <line x1={p[0]} y1={p[1]} x2={p[0] + 55} y2={p[1] + 95} stroke={MET} strokeWidth={5} />
      <rect x={p[0] - 70} y={p[1] + 92} width={140} height={24} rx={12} fill={col} />
    </g>
  );
  return (
    <svg style={{ position: 'absolute', left: x - w / 2, top: y, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={w} height={w * 0.72} viewBox="-230 -90 460 330">
      <line x1={0} y1={0} x2={0} y2={170} stroke={MET} strokeWidth={10} />
      <rect x={-70} y={168} width={140} height={18} rx={9} fill={MET} />
      <line x1={L[0]} y1={L[1]} x2={R[0]} y2={R[1]} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
      <circle r={14} fill={C.ink} />
      {pan(L, GRN)}
      {pan(R, VIO)}
    </svg>
  );
};

/** A tile copy that glides from one place to another (rests there). */
const Mover: React.FC<{ d: number; tone: Tone; from: [number, number, number]; to: [number, number, number]; start: number; dur?: number }> = ({ d, tone, from, to, start, dur = 16 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const L = (a: number, b: number) => a + (b - a) * p;
  return <Tile x={L(from[0], to[0])} y={L(from[1], to[1])} s={L(from[2], to[2])} d={d} tone={tone} />;
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The digits 1 through 7 are {mk(m1, 'each used once')} to make a seven-digit number. How many of these numbers are {mk(m2, 'divisible by 11')}?
    </div>
  );
};
/** The variant card; `zero` = frame its last line ("can't start with 0") shows. */
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; zero?: number }> = ({ x = 60, y = 150, w, sz, start = 0, zero = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Seven-digit numbers using each of 0, 1, 2, 3, 4, 5, 6 once: how many are divisible by 11?
      {f >= zero && <div style={{ color: RED, fontWeight: 900, opacity: ease(f, zero, 10) }}>A number can't start with 0.</div>}
    </div>
  );
};
const CHOICES: [string, string][] = [['A', '144'], ['B', '288'], ['C', '576'], ['D', '720'], ['E', '1152']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, c], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{l}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the shuffle in the hook ----------
const ZEKE = [5, 7, 1, 3, 6, 4, 2];
const SWAPS: [number, number][] = (() => {
  const a = [1, 2, 3, 4, 5, 6, 7];
  const out: [number, number][] = [];
  ZEKE.forEach((d, i) => {
    const j = a.indexOf(d);
    if (j !== i) { [a[i], a[j]] = [a[j], a[i]]; out.push([i, j]); }
  });
  return out;
})();
const SW0 = 6, SWSTEP = 8, SWDUR = 8;
const shufflePos = (f: number) => {
  const arr = [1, 2, 3, 4, 5, 6, 7];
  const out: Record<number, { slot: number; dy: number }> = {};
  SWAPS.forEach(([i, j], k) => {
    if (f >= SW0 + k * SWSTEP + SWDUR) [arr[i], arr[j]] = [arr[j], arr[i]];
  });
  arr.forEach((d, i) => { out[d] = { slot: i, dy: 0 }; });
  SWAPS.forEach(([i, j], k) => {
    const t0 = SW0 + k * SWSTEP;
    if (f > t0 && f < t0 + SWDUR) {
      const p = (f - t0) / SWDUR;
      out[arr[i]] = { slot: i + (j - i) * p, dy: -40 * Math.sin(Math.PI * p) };
      out[arr[j]] = { slot: j + (i - j) * p, dy: 40 * Math.sin(Math.PI * p) };
    }
  });
  return out;
};

const DivBadge: React.FC<{ x: number; y: number; start: number; size?: number; q?: boolean }> = ({ x, y, start, size = 80, q = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6), background: q ? C.card : OK, color: q ? C.ink : '#fff', border: q ? `5px solid ${C.line}` : 'none', borderRadius: 999, padding: '4px 36px', fontSize: size, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.12)' }}>
      {q ? '÷ 11 ?' : '÷ 11 ✓'}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 800, Y = 330, left = CX - rowW(7, 130, 16) / 2;
  const pos = shufflePos(f);
  return (
    <>
      <Label x={CX} y={225} start={0} size={60} color={VIO} weight={900}>Zeke's number</Label>
      {[1, 2, 3, 4, 5, 6, 7].map((d) => (
        <Tile key={d} x={left + pos[d].slot * 146} y={Y + pos[d].dy} s={130} d={d} tone="n" />
      ))}
      <DivBadge x={1370} y={345} start={wf(scene, 0, 'does eleven')} q />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 4, 'one hundred'), wf(scene, 4, 'two hundred'), wf(scene, 4, 'five hundred'), wf(scene, 4, 'seven hundred'), wf(scene, 4, 'one thousand')];
  const cx = 800 + 160 * k;
  return (
    <>
      <Strip digits={ZEKE} cx={cx} y={330 - 205 * k} scale={1 - 0.4 * k} />
      <div style={{ position: 'absolute', left: cx + (rowW(7, 130, 16) * (1 - 0.4 * k)) / 2 + 30, top: 335 - 205 * k - 0 }}>
        <div style={{ opacity: k, background: C.card, color: C.ink, border: `4px solid ${C.line}`, borderRadius: 999, padding: '2px 26px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', display: 'inline-block' }}>÷ 11 ?</div>
      </div>
      <QCard y={265} w={1800} sz={52} m1={wf(scene, 2, 'used once')} m2={wf(scene, 3, 'divisible by')} />
      <ChoiceRow x={120} y={500} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const t = sq(scene, 0, 'seven six five all way down one', 'line up');
  const th = wf(scene, 0, 'five thousand', 1);
  const orders = wf(scene, 0, 'orders');
  const terms = [T`7`, T`\times 6`, T`\times 5`, T`\times 4`, T`\times 3`, T`\times 2`, T`\times 1`];
  const parts: Part[] = terms.map((tx, i) => [tx, t[i]] as Part);
  parts.push([T`= 5040`, th]);
  return (
    <>
      <QCard w={1800} sz={48} y={145} />
      <ChoiceRow x={60} y={345} size={48} />
      <EqSplit x={100} y={490} size={72} parts={parts} />
      <Label x={1200} y={500} center={false} start={wf(scene, 0, 'forty')} size={60} color={GRN} weight={900}>orders</Label>
      <Chip x={100} y={640} start={orders} color={VIO} soft size={56}>How many are divisible by 11?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={450} size={48} />
    <Strip digits={ZEKE} cx={562} y={620} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the eleven test ----------
const PLACES = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th'];
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = 150, G = 20, left = 960 - rowW(7, S, G) / 2, TY = 230;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const gT = [wf(scene, 0, 'first'), wf(scene, 0, 'third'), wf(scene, 0, 'fifth'), wf(scene, 0, 'seventh')];
  const vT = [wf(scene, 1, 'second'), wf(scene, 1, 'fourth'), wf(scene, 1, 'sixth')];
  const slotT = [gT[0], vT[0], gT[1], vT[1], gT[2], vT[2], gT[3]];
  const tones: Tone[] = slotT.map((t, i) => (f >= t ? (i % 2 === 0 ? 'g' : 'v') : 'n'));
  const eq = wf(scene, 2, 'equal');
  const tilt = f < eq ? 14 : 14 * (1 - ease(f, eq, 24));
  const g = sq(scene, 3, 'five plus one plus six plus two is fourteen');
  const v = sq(scene, 3, 'seven plus three plus four is fourteen', 'two is fourteen');
  const RX = 560, GY = 500, VY = 650, D = 90, ST = 120;
  const gSlots = [0, 2, 4, 6, 8].map((k) => RX + k * ST);
  const gTiles: [number, number][] = [[5, 0], [1, 2], [6, 4], [2, 6]];
  const vTiles: [number, number][] = [[7, 0], [3, 2], [4, 4]];
  const topX = (i: number) => left + i * (S + G);
  return (
    <>
      <Strip digits={ZEKE} tones={tones} cx={960} y={TY} s={S} g={G} pops={slotT} />
      {PLACES.map((p, i) => (
        <Label key={p} x={topX(i) + S / 2} y={410} start={slotT[i]} size={48} color={i % 2 === 0 ? GRN : VIO} weight={900}>{p}</Label>
      ))}
      <Chip x={960} y={500} center start={wf(scene, 1, 'four tile')} end={L3} color={GRN} size={52}>four-tile team</Chip>
      <Chip x={960} y={605} center start={wf(scene, 1, 'three tile')} end={L3} color={VIO} size={52}>three-tile team</Chip>

      {/* L3: the rule */}
      <Win from={L3} to={L4}>
        <div style={{ position: 'absolute', left: 520, top: 490, width: 1260, height: 270, boxSizing: 'border-box', background: '#fff', borderRadius: 30, border: `6px solid ${VIO}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
        <EqSplit x={570} y={520} size={72} parts={[[W('Team sums'), wf(scene, 2, 'team sums')], [W('equal'), eq]]} />
        <EqSplit x={570} y={620} size={72} parts={[[W('or differ by'), wf(scene, 2, 'differ')], [T`11,`, wf(scene, 2, 'differ by eleven', 2)], [T`22, \ldots`, wf(scene, 2, 'twenty two')]]} />
      </Win>
      <Balance x={290} y={500} tilt={tilt} start={L3} end={L4} />

      {/* L4: the two sums */}
      <Win from={L4}>
        <Balance x={290} y={540} tilt={0} />
        {gTiles.map(([d, k], i) => (
          <Mover key={d} d={d} tone="g" from={[topX(ZEKE.indexOf(d)), TY, S]} to={[gSlots[k / 2], GY, D]} start={g[[0, 2, 4, 6][i]]} />
        ))}
        {[1, 3, 5].map((k) => <Eq key={k} x={RX + k * ST + 24} y={GY + 6} start={g[k]} tex={T`+`} size={64} />)}
        <Eq x={RX + 7 * ST + 22} y={GY + 6} start={g[7]} tex={T`=`} size={64} />
        <Eq x={RX + 8 * ST} y={GY + 6} start={g[8]} tex={T`14`} size={72} color={GRN} />
        {vTiles.map(([d, k], i) => (
          <Mover key={d} d={d} tone="v" from={[topX(ZEKE.indexOf(d)), TY, S]} to={[RX + k * ST, VY, D]} start={v[[0, 2, 4][i]]} />
        ))}
        {[1, 3].map((k) => <Eq key={k} x={RX + k * ST + 24} y={VY + 6} start={v[k]} tex={T`+`} size={64} />)}
        <Eq x={RX + 5 * ST + 22} y={VY + 6} start={v[5]} tex={T`=`} size={64} />
        <Eq x={RX + 6 * ST} y={VY + 6} start={v[6]} tex={T`14`} size={72} color={VIO} />
        <Tick x={1690} y={560} start={v[6] + 6} />
      </Win>
      {void gSlots}
    </>
  );
};

// ---------- solution 1: which gaps are possible ----------
const Target: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const lvl = wf(scene, 4, 'zero');
  const tilt = -12 * ease(f, wf(scene, 2, 'six against'), 24) * (1 - ease(f, lvl, 24)); // green heavier: 6 against 22
  const x0 = 600, x1 = 1820, NY = 730;
  const px = (v: number) => x0 + (v / 22) * (x1 - x0);
  const lineAt = wf(scene, 2, 'sixteen');
  const p = ease(f, lineAt, 22);
  const m0 = wf(scene, 2, 'zero'), m11 = wf(scene, 2, 'eleven', 0, 0, 0);
  const shadeEnd = wf(scene, 2, 'sixteen');
  return (
    <>
      <Balance x={260} y={470} tilt={tilt} />
      {/* L1 */}
      <Chip x={560} y={160} start={wf(scene, 0, 'fourteen')} end={L4} color={AMB} soft size={56}>Only 14?</Chip>
      <EqSplit x={560} y={265} end={L4} parts={[[T`1 + 2 + \cdots + 7 =`, wf(scene, 0, 'all seven')], [T`28`, wf(scene, 0, 'twenty eight')]]} />
      <EqSplit x={560} y={355} end={L4} parts={[[G_('green'), wf(scene, 0, 'two team')], [T`+`, wf(scene, 0, 'two team')], [V_('violet'), wf(scene, 0, 'sums')], [T`= 28`, wf(scene, 0, 'twenty eight', 0, 0, 1)]]} />
      {/* L2 */}
      <EqSplit x={560} y={450} end={L4} size={66} parts={[[V_('smallest:'), wf(scene, 1, 'at least')], [T`1 + 2 + 3 =`, wf(scene, 1, 'at least one')], [T`6`, wf(scene, 1, 'three six', 1)]]} />
      <EqSplit x={560} y={540} end={L4} size={66} parts={[[V_('biggest:'), wf(scene, 1, 'at most')], [T`5 + 6 + 7 =`, wf(scene, 1, 'at most five')], [T`18`, wf(scene, 1, 'seven eighteen', 1)]]} />
      {/* L3 */}
      <EqSplit x={1380} y={265} end={L4} parts={[[T`28 - 6 =`, wf(scene, 2, 'six against')], [T`22`, wf(scene, 2, 'twenty two')]]} />
      <EqSplit x={1380} y={355} end={L4} parts={[[T`22 - 6 =`, wf(scene, 2, 'a gap')], [T`16`, wf(scene, 2, 'sixteen')]]} />
      <Label x={1380} y={455} center={false} start={wf(scene, 2, 'biggest possible')} end={L4} size={52} color={AMB} weight={900}>biggest gap</Label>
      {/* the gap line, 0 to 22 */}
      {f >= lineAt && (
        <div style={{ position: 'absolute', inset: 0 }}>
          <div style={{ position: 'absolute', left: px(0), top: NY - 14, width: (px(16) - px(0)) * ease(f, shadeEnd, 18), height: 28, borderRadius: 14, background: 'rgba(33,196,93,0.35)' }} />
          <div style={{ position: 'absolute', left: x0, top: NY - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />
          {Array.from({ length: 23 }, (_, k) => (
            <div key={k} style={{ position: 'absolute', left: px(k) - 2, top: NY - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(k) - x0 <= (x1 - x0) * p ? 1 : 0 }} />
          ))}
          <div style={{ position: 'absolute', left: px(16) - 40, top: NY - 90, width: 80, textAlign: 'center', fontSize: 52, fontWeight: 900, color: GRN, opacity: ease(f, shadeEnd + 4, 8) }}>16</div>
          <div style={{ position: 'absolute', left: px(22) - 60, top: NY + 22, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: MET, opacity: ease(f, lineAt + 10, 8) }}>22</div>
          <div style={{ position: 'absolute', left: px(22) - 40, top: NY - 94, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900, color: MET, opacity: ease(f, lineAt + 10, 8) }}>✕</div>
          {[[0, m0], [11, m11]].map(([v, s]) => (
            <div key={v}>
              <div style={{ position: 'absolute', left: px(v) - 17, top: NY - 17, width: 34, height: 34, borderRadius: '50%', background: v === 11 && f >= wf(scene, 3, 'is odd') ? RED : OK, transform: `scale(${pop(f, s)})`, boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }} />
              <div style={{ position: 'absolute', left: px(v) - 60, top: NY + 22, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: v === 11 && f >= wf(scene, 3, 'is odd') ? RED : OK, opacity: ease(f, s, 8) }}>{v}</div>
            </div>
          ))}
        </div>
      )}
      {/* L4 */}
      <Win from={L4} to={L5}>
        <div style={{ position: 'absolute', left: 540, top: 262, width: 1200, height: 110, boxSizing: 'border-box', background: '#fff', borderRadius: 24, border: `5px solid ${AMB}` }} />
        <EqSplit x={575} y={282} size={64} parts={[[W('11 apart:'), wf(scene, 3, 'eleven apart')], [W('one odd, one even,'), wf(scene, 3, 'one odd')], [W('so the total is odd'), wf(scene, 3, 'total')]]} />
        <Chip x={560} y={420} start={wf(scene, 3, 'twenty eight')} color={AMB} soft size={56}>28 is even</Chip>
      </Win>
      {f >= wf(scene, 3, 'is odd') && (
        <div style={{ position: 'absolute', left: px(11) - 40, top: NY - 94, width: 80, textAlign: 'center', fontSize: 72, fontWeight: 900, color: RED, transform: `scale(${pop(f, wf(scene, 3, 'is odd'))})` }}>✕</div>
      )}
      {/* L5 */}
      <EqSplit x={560} y={180} parts={[[G_('green'), lvl], [T`=`, lvl], [V_('violet'), lvl]]} size={72} />
      <Chip x={560} y={290} start={wf(scene, 4, 'fourteen')} color={GRN} size={64}>green = 14</Chip>
      <Chip x={960} y={290} start={wf(scene, 4, 'fourteen')} color={VIO} size={64}>violet = 14</Chip>
      <EqSplit x={560} y={430} parts={[[T`28 \div 2 =`, wf(scene, 4, 'half')], [T`14`, wf(scene, 4, 'fourteen')]]} lastColor={OK} size={72} />
    </>
  );
};

// ---------- solution 1: list the violet teams ----------
const TEAMS = [[1, 6, 7], [2, 5, 7], [3, 4, 7], [3, 5, 6]];
const ListS: SceneComponent = ({ scene }) => {
  const RY = [270, 370, 470, 570, 690];
  const s1 = sq(scene, 1, 'one six seven');
  const s2 = sq(scene, 2, 'two five seven');
  const s3a = sq(scene, 2, 'three four seven', 'five and seven');
  const s3b = sq(scene, 2, 'or five six', 'four and seven');
  const s4 = sq(scene, 3, 'four five five');
  const rep = wf(scene, 3, 'repeats');
  return (
    <>
      <EqSplit x={100} y={160} parts={[[V_('violet teams that add to'), 0], [T`14`, 0]]} />
      <TeamRow x={100} y={RY[0]} digits={TEAMS[0]} starts={s1} color={VIO} />
      <EqSplit x={420} y={RY[0] + 6} size={62} parts={[[W('smallest 1: other two'), wf(scene, 1, 'smallest')], [T`= 13`, wf(scene, 1, 'thirteen')]]} />
      <TeamRow x={100} y={RY[1]} digits={TEAMS[1]} starts={sq(scene, 2, 'two five seven')} color={VIO} />
      <EqSplit x={420} y={RY[1] + 6} size={62} parts={[[W('smallest 2: other two'), wf(scene, 2, 'smallest')], [T`= 12`, wf(scene, 2, 'twelve')]]} />
      <TeamRow x={100} y={RY[2]} digits={TEAMS[2]} starts={[s3a[0], s3a[1], s3a[2]]} color={VIO} />
      <EqSplit x={420} y={RY[2] + 6} size={62} parts={[[W('smallest 3: other two'), wf(scene, 2, 'smallest', 0, 0, 1)], [T`= 11`, wf(scene, 2, 'smallest', 2, 0, 1)]]} />
      <TeamRow x={100} y={RY[3]} digits={TEAMS[3]} starts={[s3b[0], s3b[1], s3b[2]]} color={VIO} />
      <TeamRow x={100} y={RY[4]} digits={[4, 5, 5]} starts={s4} color={RED} red />
      <EqSplit x={420} y={RY[4] + 6} size={62} parts={[[W('smallest 4: needs'), wf(scene, 3, 'smallest')], [T`10`, wf(scene, 3, 'ten')]]} />
      <Strike x={92} y={RY[4] + 36} w={290} start={rep} />
      <Label x={1010} y={RY[4] + 14} center={false} start={rep} size={52} color={RED} weight={900}>repeat</Label>
      {/* the bracket */}
      <BracketBox x={1180} y={270} h={394} start={wf(scene, 3, 'four teams')} />
      <Label x={1240} y={440} center={false} start={wf(scene, 3, 'four teams')} size={72} color={GRN} weight={900}>4 teams</Label>
      {void s2}
    </>
  );
};
const BracketBox: React.FC<{ x: number; y: number; h: number; start: number }> = ({ x, y, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 26, height: h * ease(f, start, 16), borderRight: `9px solid ${GRN}`, borderTop: `9px solid ${GRN}`, borderBottom: `9px solid ${GRN}`, borderRadius: '0 18px 18px 0', boxSizing: 'border-box' }} />;
};

// ---------- solution 1: count the orders ----------
const PERMS = [[3, 4, 7], [3, 7, 4], [4, 3, 7], [4, 7, 3], [7, 3, 4], [7, 4, 3]];
const Orders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = 130, G = 16, left = 960 - rowW(7, S, G) / 2, TY = 215;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const sx = (i: number) => left + i * (S + G);
  const vs = [1, 3, 5], gs = [0, 2, 4, 6];
  const first = sq(scene, 0, 'three four seven', 'team');
  const [t0, tTwo, tOne, t6] = sq(scene, 0, 'three two one six', 'places');
  const stepT = (k: number) => Math.round(t0 + (k * (t6 - t0)) / 5);
  let idx = 0;
  for (let k = 0; k < 6; k++) if (f >= stepT(k)) idx = k;
  const perm1 = PERMS[f >= t0 ? idx : 0];
  const sh = [wf(scene, 2, 'shuffling'), wf(scene, 2, 'keeps')];
  const perm3 = f >= sh[1] ? [7, 4, 3] : f >= sh[0] ? [4, 3, 7] : [3, 4, 7];
  const vperm = f < L2 ? perm1 : f < L3 ? [3, 4, 7] : perm3;
  const popOf = (k: number, t: number) => 1 + 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 12))) * (k >= 0 ? 1 : 0);
  const lastStep = f < L2 ? stepT(idx) : f < L3 ? -999 : f >= sh[1] ? sh[1] : f >= sh[0] ? sh[0] : -999;
  const gl0 = wf(scene, 1, 'leftover');
  const gStart = [gl0, gl0 + 5, gl0 + 10, gl0 + 15];
  const rows2 = sq(scene, 1, 'four three two one twenty', 'in');
  const rows3 = sq(scene, 2, 'six', 'any');
  const E = lineEnd(scene, 4);
  const L5t = wf(scene, 4, 'five');
  const GTeams = TEAMS;
  const tags = wf(scene, 3, 'hundred');
  return (
    <>
      <Win from={0} to={L4}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <Slot key={i} x={sx(i)} y={TY} s={S} />)}
        {vs.map((slot, k) => {
          const st = [first[0], first[1], first[2]][k];
          return f >= st ? <Tile key={slot} x={sx(slot)} y={TY} s={S} d={vperm[k]} tone="v" sc={popOf(k, Math.max(st, lastStep))} /> : null;
        })}
        {gs.map((slot, k) => (f >= gStart[k] ? <Tile key={slot} x={sx(slot)} y={TY} s={S} d={[1, 2, 5, 6][k]} tone="g" sc={popOf(k, gStart[k])} /> : null))}
        {[1, 3, 5].map((i, k) => (
          <Label key={i} x={sx(i) + S / 2} y={372} start={wf(scene, 0, ['second', 'fourth', 'sixth'][k])} size={48} color={VIO} weight={900}>{PLACES[i]}</Label>
        ))}
        {gs.map((i) => (
          <Label key={i} x={sx(i) + S / 2} y={372} start={wf(scene, 1, 'other four places')} size={48} color={GRN} weight={900}>{PLACES[i]}</Label>
        ))}
        <Chip x={1560} y={225} start={t0} end={L2} color={VIO} size={52}>order {idx + 1}</Chip>
        <EqSplit x={460} y={470} end={INF} color={VIO} parts={[[T`3`, t0], [T`\times 2`, tTwo], [T`\times 1`, tOne], [T`= 6`, t6]]} />
        <EqSplit x={460} y={555} color={GRN} parts={[[T`4`, rows2[0]], [T`\times 3`, rows2[1]], [T`\times 2`, rows2[2]], [T`\times 1`, rows2[3]], [T`= 24`, rows2[4]]]} />
        <Label x={960} y={132} start={wf(scene, 2, 'its sum')} size={56} color={VIO} weight={900}>violet sum stays 14</Label>
        <EqSplit x={460} y={640} parts={[[T`6 \times 24 =`, rows3[0]], [T`144`, wf(scene, 2, 'one hundred')], [W('per team'), wf(scene, 2, 'one hundred', 0, 14)]]} />
      </Win>
      <Win from={L4}>
        {GTeams.map((t, k) => (
          <TeamRow key={k} x={130} y={200 + k * 105} digits={t} starts={[wf(scene, 3, 'four teams') + k * 8, wf(scene, 3, 'four teams') + k * 8, wf(scene, 3, 'four teams') + k * 8]} color={VIO} />
        ))}
        {GTeams.map((_, k) => (
          <Label key={k} x={420} y={212 + k * 105} center={false} start={tags + k * 7} size={60} color={VIO} weight={900}>144</Label>
        ))}
        <EqSplit x={720} y={330} size={72} parts={[[T`4\text{ teams} \times 144 =`, wf(scene, 3, 'numbers')], [T`576`, L5t]]} lastColor={OK} />
        <Confetti x={1500} y={460} start={E} seed={5} />
      </Win>
      <ChoiceRow x={380} y={745} size={54} start={L4} greenAt={L5t} />
      <Chime start={E} />
      {void left}
    </>
  );
};

// ---------- solution 2: follow the seven ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const BY = 190, BH = 470;
  const tV = wf(scene, 1, 'three tile');
  const tG = wf(scene, 2, 'four tile');
  const kf: [number, number, number][] = [[0, 960, 290], [tV, 960, 290], [tV + 18, 560, 275], [L3, 560, 275], [L3 + 14, 960, 290], [tG, 960, 290], [tG + 18, 1360, 275]];
  const xs = kf.map((k) => k[0]);
  const e = (g: number) => interpolate(f, xs, kf.map((k) => k[g]), clamp);
  const bob = f < tV || (f > L3 + 14 && f < tG) ? 8 * Math.sin(f / 7) : 0;
  const pr = sq(scene, 1, 'six five four', 'add to seven');
  const four = wf(scene, 2, 'and four', 1);
  const lf = sq(scene, 3, 'three five six', "what's left");
  const cnt = sq(scene, 3, 'three plus one four', 'six');
  const box = (x: number, col: string, soft: string, label: string, at0: number) => (
    <>
      <div style={{ position: 'absolute', left: x, top: BY, width: 640, height: BH, boxSizing: 'border-box', borderRadius: 30, background: soft, border: `6px solid ${col}`, opacity: ease(f, at0, 10) }} />
      <Label x={x + 320} y={BY + 14} start={at0} size={52} color={col} weight={900}>{label}</Label>
    </>
  );
  return (
    <>
      <Win from={0} to={L5}>
        {box(240, VIO, 'rgba(123,97,255,0.07)', 'three-tile team', wf(scene, 0, 'faster'))}
        {box(1040, GRN, 'rgba(12,194,129,0.07)', 'four-tile team', wf(scene, 0, 'faster'))}
        <Tile x={e(1) - 55} y={e(2) + bob} s={110} d={7} tone="h" sc={f >= wf(scene, 0, 'seven') ? 1 : 0} />
        <Label x={960} y={180} start={0} end={tV} size={90} color={AMB} weight={900}>?</Label>
        {/* L2: pairs in the violet box */}
        {[[1, 6], [2, 5], [3, 4]].map(([a, b], k) => (
          <Eq key={k} x={560} y={410 + k * 85} center start={pr[k]} end={L3} tex={T`${a} + ${b} = 7`} color={VIO} size={64} />
        ))}
        {/* L3: the green box */}
        <Eq x={1360} y={410} center start={four} tex={T`1 + 2 + 4 = 7`} color={GRN} size={64} />
        {/* L4: what is left */}
        {[3, 5, 6].map((d, k) => <Tile key={d} x={411 + k * 104} y={410} s={90} d={d} tone="v" o={ease(f, lf[k], 8)} sc={f >= lf[k] ? 1 : 0.6} />)}
        <EqSplit x={960} y={700} center size={72} parts={[[T`3`, cnt[0]], [V_('(7 on violet)'), cnt[0]], [T`+ 1`, cnt[1]], [G_('(7 on green)'), cnt[1]], [T`= 4`, cnt[2]], [W('teams'), cnt[2]]]} lastColor={OK} />
      </Win>
      <Label x={960} y={260} start={wf(scene, 4, 'when would')} size={84} color={GRN} weight={900}>When to use it</Label>
      <Chip x={960} y={420} center start={wf(scene, 4, 'the biggest')} color={VIO} soft size={56}>the biggest tile leaves few ways to finish the sum</Chip>
      {void L4}
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; from: number; a0: number; a1: number; gone?: number; children: React.ReactNode }> = ({ x, y, w, h, from, a0, a1, gone = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= gone) return null;
  const act = ease(f, a0, 8) * (1 - ease(f, a1 - 6, 8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, from, 10) * (0.4 + 0.6 * act) * (1 - ease(f, gone - 8, 8)) }}>
      {children}
    </div>
  );
};
const Head: React.FC<{ letter: string; value: string; t0: number; t1: number }> = ({ letter, value, t0, t1 }) => (
  <EqSplit x={30} y={6} size={76} parts={[[<span key="l" style={{ color: RED, fontWeight: 900 }}>{letter} ·</span>, t0], [value, t1]]} />
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const aA = wf(scene, 0, "one team's");
  const zk = wf(scene, 0, "zeke's");
  const bq = wf(scene, 1, "two teams'");
  const d0 = wf(scene, 2, 'seven hundred');
  const five = wf(scene, 2, 'fifth');
  const TS = ['1, 6, 7', '2, 5, 7', '3, 4, 7', '3, 5, 6'];
  const SZ = 80, SG = 12;
  const sx0 = 400 - rowW(7, SZ, SG) / 2;
  const f = useCurrentFrame();
  const two5 = wf(scene, 3, 'only one') + 20;
  const one5 = wf(scene, 3, 'one tile');
  const twice = wf(scene, 4, 'twice');
  const e1 = wf(scene, 4, 'doubled');
  const l5 = wf(scene, 5, 'three tile');
  const l5b = wf(scene, 5, 'four places');
  return (
    <>
      <TrapCard x={40} y={140} w={900} h={304} from={L(0)} a0={L(0)} a1={L(1)}>
        <Head letter="A" value={T`144`} t0={wf(scene, 0, 'choice')} t1={wf(scene, 0, 'one hundred')} />
        <EqSplit x={30} y={100} parts={[[T`1 \times 144 =`, aA], [T`144`, aA]]} />
        <TeamTag x={30} y={190} t="3, 4, 7" start={zk} tone="v" />
        <Label x={260} y={200} center={false} start={zk} size={48} color={C.muted}>Zeke's team only</Label>
      </TrapCard>
      <TrapCard x={40} y={460} w={900} h={360} from={L(1)} a0={L(1)} a1={L(2)}>
        <Head letter="B" value={T`288`} t0={wf(scene, 1, 'choice')} t1={wf(scene, 1, 'two hundred')} />
        <EqSplit x={30} y={100} parts={[[T`2 \times 144 =`, bq], [T`288`, bq]]} />
        <TeamTag x={24} y={195} t="1, 6, 7" start={wf(scene, 1, 'your list')} tone="v" />
        <TeamTag x={238} y={195} t="2, 5, 7" start={wf(scene, 1, 'list found')} tone="v" />
        <TeamTag x={452} y={195} t="3, 4, 7" start={wf(scene, 1, 'only two')} tone="x" />
        <TeamTag x={666} y={195} t="3, 5, 6" start={wf(scene, 1, 'only two')} tone="x" />
        <Label x={666} y={280} start={wf(scene, 1, 'only two')} size={48} color={MET} weight={800}>missing</Label>
      </TrapCard>
      {/* D: 720 = a fifth team, {4, 5, 5} */}
      <TrapCard x={980} y={140} w={900} h={640} from={L(2)} a0={L(2)} a1={L(4)} gone={L(4)}>
        <Head letter="D" value={T`720`} t0={wf(scene, 2, 'choice')} t1={d0} />
        {TS.map((t, i) => <TeamTag key={t} x={24 + i * 214} y={108} t={t} start={d0 + i * 6} tone="v" />)}
        <TeamTag x={24} y={204} t="4, 5, 5" start={sq(scene, 2, 'four five five')[0]} tone="r" />
        <Label x={250} y={214} center={false} start={five} size={48} color={RED} weight={900}>a fifth team?</Label>
        <EqSplit x={30} y={302} size={62} parts={[[T`5 \times 144 =`, wf(scene, 3, 'five teams')], [T`720`, wf(scene, 3, 'seven hundred')]]} />
        <Strip digits={[1, 2, 3, 4, 5, 6, 7]} cx={400} y={420} s={SZ} g={SG} start={one5 - 4} />
        <Label x={sx0 + 4 * (SZ + SG) + SZ / 2} y={420 + SZ * 1.12 + 22} start={one5} size={48} color={AMB} weight={900}>only one 5</Label>
        <TileRing x={sx0 + 4 * (SZ + SG)} y={420} s={SZ} start={one5} />
        <Tile x={sx0 + rowW(7, SZ, SG) + 24} y={420} s={SZ} d={5} tone="n" o={ease(f, two5, 8)} />
        <Label x={sx0 + rowW(7, SZ, SG) + 24 + SZ / 2} y={420 + SZ * 0.1} start={two5} size={72} color={RED} weight={900}>✕</Label>
      </TrapCard>
      {/* E: 1152 = every split counted twice */}
      <TrapCard x={980} y={140} w={900} h={690} from={L(4)} a0={L(4)} a1={INF}>
        <Head letter="E" value={T`1152`} t0={wf(scene, 4, 'choice')} t1={wf(scene, 4, 'one thousand')} />
        <TeamTag x={24} y={108} t="3, 4, 7" start={twice - 40} tone="v" />
        <TeamTag x={260} y={108} t="1, 2, 5, 6" start={twice - 40} tone="g" />
        <TeamTag x={24} y={204} t="1, 2, 5, 6" start={twice} tone="g" />
        <TeamTag x={310} y={204} t="3, 4, 7" start={twice} tone="v" />
        <Label x={525} y={168} center={false} start={twice} size={48} color={RED} weight={900}>counted twice</Label>
        <EqSplit x={30} y={302} size={62} parts={[[T`2 \times 576 =`, e1], [T`1152`, e1 + 6]]} />
        <Strip digits={[3, 4, 7]} tones={['v', 'v', 'v']} cx={30 + rowW(3, SZ, SG) / 2} y={405} s={SZ} g={SG} start={l5} />
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: 'absolute', left: 30 + i * (SZ + SG), top: 512, width: SZ, height: SZ * 1.12, boxSizing: 'border-box', borderRadius: SZ * 0.16, border: `5px dashed ${GRN}`, opacity: ease(f, l5b, 8) }} />)}
        <Label x={30 + 3 * (SZ + SG) + SZ / 2} y={512 + SZ * 0.03} start={l5b + 14} size={72} color={RED} weight={900}>✕</Label>
        <Label x={30} y={612} center={false} start={wf(scene, 5, 'counts once')} size={52} color={OK} weight={900}>each split counts once</Label>
      </TrapCard>
    </>
  );
};
const TileRing: React.FC<{ x: number; y: number; s: number; start: number }> = ({ x, y, s, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 8, top: y - 8, width: s + 16, height: s * 1.12 + 16, boxSizing: 'border-box', borderRadius: s * 0.22, border: `7px solid ${AMB}`, opacity: ease(f, start, 8) }} />;
};

// ---------- variant ----------
// A loose pile (not in the seven slots, so no number seems to start with 0): [digit, dx, dy, rotation]
const PILE: [number, number, number, number][] = [[3, 0, 0, -6], [0, 170, 10, 5], [5, 340, -4, -4], [1, 510, 6, 7], [6, 85, 150, 4], [2, 255, 140, -6], [4, 425, 152, 5]];
const Pile: React.FC<{ x: number; y: number; times: number[]; end?: number }> = ({ x, y, times, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {PILE.map(([d, dx, dy, r]) => (f >= times[d] ? (
        <div key={d} style={{ position: 'absolute', left: x + dx, top: y + dy, width: 110, height: 123, transform: `rotate(${r}deg) scale(${Math.min(1.1, pop(f, times[d]))})` }}>
          <Tile x={0} y={0} s={110} d={d} tone="n" />
        </div>
      ) : null))}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const S = 110, G = 16, left = 960 - rowW(7, S, G) / 2;
  const t0 = wf(scene, 0, 'zero'), t6 = wf(scene, 0, 'six');
  const times = [0, 1, 2, 3, 4, 5, 6].map((d) => Math.round(t0 + (d * (t6 - t0)) / 6));
  const A1 = at(scene, 1), A2 = at(scene, 2);
  return (
    <>
      <Label x={960} y={330} start={0} end={A1} size={72} color={VIO} weight={900}>Your turn!</Label>
      <Pile x={650} y={520} times={times} end={A2} />
      <VCard x={60} y={150} w={1800} sz={52} start={A1} zero={A2} />
      <Win from={A2}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <Slot key={i} x={left + i * (S + G)} y={610} s={S} />)}
        <Tile x={left} y={440} s={S} d={0} tone="n" />
        <Label x={left + S + 70} y={455} start={A2} size={80} color={RED} weight={900}>✕</Label>
      </Win>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={48} y={150} zero={0} />
    <Pile x={100} y={520} times={[0, 0, 0, 0, 0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number) => at(scene, i);
  const r1 = sq(scene, 1, 'zero plus one plus two is three against eighteen');
  const r2 = sq(scene, 1, 'four plus five plus six is fifteen against six', 'against eighteen');
  const end = lineEnd(scene, 8);
  const odd = wf(scene, 0, 'odd');
  const eqT = wf(scene, 0, 'equal');
  const lead = wf(scene, 2, 'leads by eleven');
  // green heavier (3 against 18), violet heavier (15 against 6), then green leads by 11
  const tilt = -14 * ease(f, eqT, 20) + 28 * ease(f, r2[6], 24) - 28 * ease(f, lead, 24);
  const q = sq(scene, 4, 'one two three six', 'because');
  const g = sq(scene, 5, 'zero one four zero two three');
  const tg = wf(scene, 5, 'one hundred');
  const S = 110, G = 16, left = 960 - rowW(7, S, G) / 2, SY = 330;
  const ts = [wf(scene, 6, 'second'), wf(scene, 6, 'fourth'), wf(scene, 6, 'sixth')];
  const zs = f >= ts[2] ? 5 : f >= ts[1] ? 3 : f >= ts[0] ? 1 : -1;
  const never = wf(scene, 6, 'never');
  return (
    <>
      <Balance x={270} y={480} tilt={tilt} start={odd} />
      <Label x={270} y={720} start={wf(scene, 0, "can't")} size={48} color={RED} weight={900} end={r2[0]}>can't be level</Label>
      <Win from={0} to={A(5)}>
        <EqSplit x={560} y={200} parts={[[T`0 + 1 + \cdots + 6 =`, wf(scene, 0, 'these')], [T`21`, wf(scene, 0, 'twenty one')]]} />
        <Chip x={1270} y={196} start={odd} color={AMB} soft size={56}>odd</Chip>
        {/* L1: the two extreme splits, violet team against green */}
        <EqSplit x={560} y={405} end={A(3)} parts={[[T`${vc(0)}`, r1[0]], [T`{} + ${vc(1)}`, r1[2]], [T`{} + ${vc(2)}`, r1[4]], [T`= ${vc(3)}`, r1[6]], [W('against'), r1[7]], [T`${gc(18)}`, r1[8]]]} />
        <EqSplit x={560} y={505} end={A(3)} parts={[[T`${vc(4)}`, r2[0]], [T`{} + ${vc(5)}`, r2[2]], [T`{} + ${vc(6)}`, r2[4]], [T`= ${vc(15)}`, r2[6]], [W('against'), r2[7]], [T`${gc(6)}`, r2[8]]]} />
        {/* L2: the leads */}
        <EqSplit x={1380} y={400} end={A(3)} parts={[[T`18 - 3 =`, wf(scene, 2, 'four tile')], [T`15`, wf(scene, 2, 'fifteen')]]} />
        <EqSplit x={1380} y={500} end={A(3)} parts={[[T`15 - 6 =`, wf(scene, 2, 'other')], [T`9`, wf(scene, 2, 'nine')]]} />
        <Chip x={560} y={620} start={lead} end={A(3)} color={GRN} size={60}>green leads by 11</Chip>
        {/* L3: the gap of 11 and the sum 21 */}
        <EqSplit x={560} y={400} parts={[[T`16 - 5 =`, wf(scene, 3, 'sixteen')], [T`11`, wf(scene, 3, 'eleven')]]} end={A(4)} />
        <EqSplit x={560} y={490} parts={[[T`16 + 5 =`, wf(scene, 3, 'add')], [T`21`, wf(scene, 3, 'twenty')]]} end={A(4)} />
        <Chip x={560} y={720} start={wf(scene, 3, 'adds to five')} color={VIO} size={60}>violet = 5</Chip>
      </Win>
      {/* L4: one, two, three is already six, so the zero tile must join */}
      <Win from={A(4)} to={A(5)}>
        <EqSplit x={560} y={410} parts={[[T`1`, q[0]], [T`+ 2`, q[1]], [T`+ 3`, q[2]], [T`= 6`, q[3]]]} />
        <Label x={1010} y={420} center={false} start={q[3]} size={52} color={AMB} weight={900}>too big without 0</Label>
        <div style={{ position: 'absolute', left: 560, top: 520, width: 760, height: 150, boxSizing: 'border-box', borderRadius: 30, background: VT, border: `6px solid ${VIO}` }} />
        <Label x={720} y={565} center={false} start={A(4)} size={52} color={VIO} weight={900}>violet team</Label>
        <Mover d={0} tone="v" from={[1500, 537, 100]} to={[585, 537, 100]} start={wf(scene, 4, 'zero')} dur={24} />
      </Win>
      {/* L5: the two teams */}
      <Win from={A(5)} to={A(6)}>
        <EqSplit x={560} y={160} parts={[[V_('violet teams that add to'), A(5) + 4], [T`5`, A(5) + 14]]} />
        {[[0, 1, 4], [0, 2, 3]].map((t, k) => (
          <TeamRow key={k} x={560} y={260 + k * 105} digits={t} starts={g.slice(k * 3, k * 3 + 3)} color={VIO} />
        ))}
        {[0, 1].map((k) => (
          <Label key={k} x={880} y={272 + k * 105} center={false} start={tg + k * 7} size={60} color={VIO} weight={900}>144</Label>
        ))}
        <BracketBox x={1050} y={260} h={190} start={wf(scene, 5, 'two teams')} />
        <Label x={1110} y={310} center={false} start={wf(scene, 5, 'two teams')} size={72} color={GRN} weight={900}>2 teams</Label>
      </Win>
      {/* L6: the zero only ever sits in places 2, 4 or 6 */}
      <Win from={A(6)} to={A(7)}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <Slot key={i} x={left + i * (S + G)} y={SY} s={S} />)}
        <Tile x={left} y={SY} s={S} d="" tone="g" o={f >= never ? 1 : 0} />
        <Label x={left + S / 2} y={SY + 150} start={never} size={52} color={OK} weight={900}>never 0</Label>
        {zs >= 0 && <Tile x={left + zs * (S + G)} y={SY} s={S} d={0} tone="v" />}
        {zs >= 0 && <Label x={left + zs * (S + G) + S / 2} y={SY + 150} start={ts[(zs - 1) / 2]} size={52} color={VIO} weight={900}>{PLACES[zs]}</Label>}
      </Win>
      <Win from={A(7)}>
        {[[0, 1, 4], [0, 2, 3]].map((t, k) => (
          <TeamRow key={k} x={560} y={260 + k * 105} digits={t} starts={[A(7), A(7), A(7)]} color={VIO} />
        ))}
        {[0, 1].map((k) => <Label key={k} x={880} y={272 + k * 105} center={false} start={A(7)} size={60} color={VIO} weight={900}>144</Label>)}
        <EqSplit x={560} y={560} size={80} parts={[[T`2 \times 144 =`, wf(scene, 7, 'count')], [T`288`, A(8)]]} lastColor={OK} />
      </Win>
      <Badge x={1600} y={620} value="288" start={A(8)} />
      <Label x={1600} y={750} start={A(8)} size={56} color={OK} weight={900}>numbers</Label>
      <Confetti x={1600} y={620} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Balance x={330} y={330} w={420} tilt={14 * (1 - ease(f, wf(scene, 0, 'gap'), 26))} start={wf(scene, 0, 'splits')} />
      <Label x={660} y={230} center={false} w={1180} start={wf(scene, 0, 'eleven test')} end={L2} size={60} weight={900}>The 11 test splits the digits into two teams.</Label>
      <Label x={660} y={450} center={false} w={1180} start={wf(scene, 0, 'their gap')} end={L2} size={60} weight={900} color={VIO}>Their gap must be a multiple of 11.</Label>
      <Chip x={660} y={240} start={wf(scene, 1, 'find every')} end={L3 + 400} color={GRN} size={60}>Find every reachable gap</Chip>
      <Chip x={660} y={370} start={wf(scene, 1, 'list the')} end={L3 + 400} color={VIO} size={60}>List the teams</Chip>
      <Chip x={660} y={500} start={wf(scene, 1, 'multiply')} end={L3 + 400} color={GRN} soft size={60}>× the orders</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': Rule,
  'sol1-target': Target,
  'sol1-list': ListS,
  'sol1-orders': Orders,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): Zeke's seven plain tiles with a "÷ 11" badge. No team colours, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'Orders', <span key="u" style={{ color: RED }}>Work?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ display: 'flex', gap: 8, position: 'relative', height: 130 }}>
        {ZEKE.map((d, i) => (
          <div key={i} style={{ width: 84, height: 128, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, background: NEU, color: C.ink, border: '6px solid #cfd4e2' }}>{d}</div>
        ))}
      </div>
      <div style={{ position: 'relative' }}>
        <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 52px', fontSize: 110, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ 11</div>
        <div style={{ position: 'absolute', right: -50, top: -56, fontSize: 120, fontWeight: 900, color: VIO }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
