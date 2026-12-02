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

export const SLUG = '2026-12-01-halfway-digit-numbers';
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
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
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

const BLU = '#3b82f6';
const GAPC = [MET, GRN, VIO, AMB, BLU];

// ---------- digit chips ----------
const DR = 32;
const DigRow: React.FC<{ x: number; y: number; digits: number[]; starts: number[]; color: string; end?: number }> = ({ x, y, digits, starts, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {digits.map((d, i) => {
        if (f < starts[i]) return null;
        const p = pop(f, starts[i]);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (2 * DR + 12), top: y, width: 2 * DR, height: 2 * DR, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${Math.min(1, p)})`, opacity: ease(f, starts[i], 6) * (1 - ease(f, end - 7, 7)),
            background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
            {d}
          </div>
        );
      })}
    </>
  );
};

// ---------- digit tiles ----------
const Tiles: React.FC<{ digits: (string | number)[]; x: number; y: number; w?: number; h?: number; gap?: number; start?: number; end?: number; glow?: [number, number][]; offs?: number[]; offsY?: number[]; center?: boolean; red?: number[]; green?: number[] }> = ({
  digits, x, y, w = 130, h = 170, gap = 12, start = 0, end = INF, glow = [], offs = [], offsY = [], center = false, red = [], green = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const Wd = digits.length * w + (digits.length - 1) * gap;
  return (
    <div style={{ position: 'absolute', left: center ? x - Wd / 2 : x, top: y, display: 'flex', gap, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {digits.map((d, i) => {
        const g = glow.find(([k, s]) => k === i && f >= s);
        const r = red.includes(i);
        const gn = green.includes(i);
        const col = g ? AMB : r ? RED : gn ? OK : '#cfd4e2';
        return (
          <div key={i} style={{ width: w, height: h, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(h * 0.62), fontWeight: 900,
            background: g ? 'rgba(245,159,10,0.18)' : r ? 'rgba(239,67,67,0.10)' : NEU, color: r ? RED : C.ink, border: `6px solid ${col}`, boxShadow: g ? `0 0 22px ${AMB}` : 'none',
            transform: `translate(${offs[i] ?? 0}px, ${offsY[i] ?? 0}px)`, position: 'relative', zIndex: offsY[i] ? 2 : 1 }}>
            {d}
          </div>
        );
      })}
    </div>
  );
};

// ---------- arcs and the 0-9 number strip ----------
const ArcPath: React.FC<{ x1: number; x2: number; y: number; h: number; color: string; start: number; end?: number; below?: boolean; label?: string; lstart?: number }> = ({ x1, x2, y, h, color, start, end = INF, below = false, label, lstart }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const s = below ? 1 : -1;
  const mid = (x1 + x2) / 2;
  const apex = y + s * h;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 7, 7) }}>
        <path d={`M ${x1} ${y} Q ${mid} ${y + s * 2 * h} ${x2} ${y}`} stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
      {label && <Label x={mid} y={below ? apex + 6 : apex - 62} start={lstart ?? start} end={end} color={color} size={52} weight={900}>{label}</Label>}
    </>
  );
};
type Arc = { a: number; b: number; start: number; end?: number; color: string; label?: string; lstart?: number; h?: number; below?: boolean };
type SW = { g: number; steps: [number, number][]; color: string; end?: number };
const NStrip: React.FC<{
  y: number; x0?: number; dx?: number; r?: number; n?: number; start?: number; end?: number; blank?: boolean;
  base?: (d: number) => string | null; lit?: [number, number, string?, number?][]; ring?: [number, number, string][]; dim?: [number, number, number?][];
  arcs?: Arc[]; wins?: SW[]; ten?: number;
}> = ({ y, x0 = 300, dx = 147, r = 40, n = 10, start = 0, end = INF, blank = false, base, lit = [], ring = [], dim = [], arcs = [], wins = [], ten }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const X = (d: number) => x0 + dx * d;
  // circles lit by a sliding window
  const wlit: Record<number, string> = {};
  const wrects: React.ReactNode[] = [];
  wins.forEach((sw, wi) => {
    if (f >= (sw.end ?? INF)) return;
    const done = sw.steps.filter(([t]) => f >= t);
    if (!done.length) return;
    const ci = done.length - 1;
    const [t, k] = done[ci];
    const pk = ci > 0 ? done[ci - 1][1] : k;
    const kk = pk + (k - pk) * ease(f, t, 6);
    [k, k + sw.g, k + 2 * sw.g].forEach((d) => { wlit[d] = sw.color; });
    done.slice(0, ci).forEach(([, gk], gi) => {
      wrects.push(<div key={`g${wi}-${gi}`} style={{ position: 'absolute', left: X(gk) - r - 12, top: y - r - 12, width: 2 * sw.g * dx + 2 * r + 24, height: 2 * r + 24, borderRadius: 60, border: `4px solid ${sw.color}`, opacity: 0.16 }} />);
    });
    wrects.push(<div key={`w${wi}`} style={{ position: 'absolute', left: X(kk) - r - 12, top: y - r - 12, width: 2 * sw.g * dx + 2 * r + 24, height: 2 * r + 24, borderRadius: 60, border: `6px solid ${sw.color}`, background: `${sw.color}22` }} />);
  });
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: X(0) - r, top: y - 3, width: X(n - 1) - X(0) + 2 * r, height: 6, background: '#dde1ec', borderRadius: 3 }} />
      {wrects}
      {Array.from({ length: n }, (_, d) => {
        const lt = lit.find(([k, s, , e]) => k === d && f >= s && f < (e ?? INF));
        const litCol = lt ? lt[2] ?? GRN : wlit[d];
        const bc = base ? base(d) : null;
        const rg = ring.find(([k, s]) => k === d && f >= s);
        const dm = dim.find(([k, s, e]) => k === d && f >= s && f < (e ?? INF));
        const ps = lt ? pop(f, lt[1]) : 1;
        return (
          <div key={d} style={{ position: 'absolute', left: X(d) - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 48, fontWeight: 900, background: litCol ?? (bc ? '#fff' : NEU), color: litCol ? '#fff' : bc ?? C.ink, border: `5px solid ${litCol ?? bc ?? '#cfd4e2'}`,
            opacity: dm ? 0.25 : 1, transform: `scale(${Math.min(1.12, ps)})`, boxShadow: rg ? `0 0 0 8px ${rg[2]}88` : 'none' }}>
            {blank ? '' : d}
          </div>
        );
      })}
      {ten !== undefined && f >= ten && (
        <>
          <div style={{ position: 'absolute', left: X(10) - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', border: `5px dashed ${RED}`, color: RED, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, ten, 8) }}>10</div>
          <div style={{ position: 'absolute', left: X(10) - 30, top: y + r + 8, width: 60, textAlign: 'center', color: RED, fontSize: 64, fontWeight: 900, opacity: ease(f, ten + 6, 8) }}>✗</div>
        </>
      )}
      {arcs.map((a, i) => (
        <ArcPath key={i} x1={X(a.a)} x2={X(a.b)} y={y + (a.below ? 1 : -1) * (r + 6)} h={a.h ?? 56} color={a.color} start={a.start} end={a.end} below={a.below} label={a.label} lstart={a.lstart} />
      ))}
    </div>
  );
};

// ---------- question card, choices, small helpers ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const PROMPT_END = 'How many three-digit numbers have one digit that is the mean of the other two?';
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m2?: number; m3?: number; end?: number }> = ({ x = 60, y = 130, w, sz, m2 = INF, m3 = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many three-digit numbers have {mk(m2, 'one digit that is the mean of the other two')}? {mk(m3, '(For example, 432 works because 3 is the mean of 4 and 2, and 555 works.)')}
    </div>
  );
};
const CHOICES = ['105', '112', '120', '121', '129'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// a left-to-right list of digit sets, one row per set (text rows, 48 px)
const RowsCol: React.FC<{ x: number; y0: number; sets: number[][]; times: number[]; color: string; end?: number; pitch?: number; redAt?: number; greenAt?: number }> = ({ x, y0, sets, times, color, end = INF, pitch = 52, redAt = INF, greenAt = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {sets.map((s, k) => {
        if (f < times[k]) return null;
        const isRed = k === 0 && f >= redAt;
        const isGreen = k > 0 && f >= greenAt;
        const col = isRed ? RED : isGreen ? OK : color;
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y0 + k * pitch, height: 48, lineHeight: '48px', fontSize: 48, fontWeight: 900, color: col, whiteSpace: 'nowrap', opacity: ease(f, times[k], 6), transform: `translateX(${(1 - ease(f, times[k], 8)) * 16}px)` }}>
            {isRed && <div style={{ position: 'absolute', left: -14, top: -4, width: 190, height: 56, borderRadius: 28, border: `4px solid ${RED}`, background: 'rgba(239,67,67,0.10)' }} />}
            <span style={{ position: 'relative' }}>{s.join(' ')}</span>
          </div>
        );
      })}
    </div>
  );
};
const GAPSETS: Record<number, number[][]> = {
  1: Array.from({ length: 8 }, (_, k) => [k, k + 1, k + 2]),
  2: Array.from({ length: 6 }, (_, k) => [k, k + 2, k + 4]),
  3: Array.from({ length: 4 }, (_, k) => [k, k + 3, k + 6]),
  4: Array.from({ length: 2 }, (_, k) => [k, k + 4, k + 8]),
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hw = wf(scene, 0, 'halfway');
  const cm = wf(scene, 0, 'how common');
  const TX = 960 - (3 * 130 + 24) / 2 + 65; // centre of tile 0
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, 0, 10) }}>
        <path d="M 540 310 L 960 130 L 1380 310 Z" fill="#d7dbea" stroke="#b9bfd3" strokeWidth={6} strokeLinejoin="round" />
        <rect x={600} y={310} width={720} height={520} fill="#fff" stroke="#b9bfd3" strokeWidth={6} />
        <rect x={725} y={365} width={470} height={235} rx={26} fill="#fff7e0" stroke={AMB} strokeWidth={6} />
        <rect x={880} y={640} width={160} height={190} rx={14} fill="rgba(123,97,255,0.16)" stroke={VIO} strokeWidth={6} />
        <circle cx={1010} cy={745} r={9} fill={VIO} />
      </svg>
      <Tiles digits={[4, 3, 2]} x={960} y={400} center start={0} glow={[[1, hw]]} />
      <ArcPath x1={TX} x2={TX + 142} y={392} h={38} color={GRN} start={hw + 4} />
      <ArcPath x1={TX + 142} x2={TX + 284} y={392} h={38} color={GRN} start={hw + 10} />
      <Chip x={1570} y={480} center start={cm} color={VIO} size={64}>How common?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'one hundred five'), wf(scene, 3, 'one hundred twelve'), wf(scene, 3, 'one hundred twenty'), wf(scene, 3, 'one hundred twenty-one'), wf(scene, 3, 'one hundred twenty-nine')];
  const s3 = (p: string, sk = 0) => wf(scene, 2, p, sk);
  return (
    <>
      <QCard w={1800} sz={50} y={130} m2={wf(scene, 1, 'one digit')} m3={s3('for example')} />
      <Tiles digits={[4, 3, 2]} x={60} y={440} w={100} h={130} gap={10} start={s3('four hundred thirty-two')} />
      <EqSplit x={440} y={470} size={60} parts={[[W('3'), s3('three')], [W('is the mean of'), s3('mean')], [W('4'), wf(scene, 2, 'four', 0, 0, 1)], [W('and'), s3('and')], [W('2'), s3('two')]]} />
      <Tiles digits={[5, 5, 5]} x={1380} y={440} w={100} h={130} gap={10} start={s3('five hundred fifty-five')} />
      <ChoiceRow x={60} y={680} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const SX = 140, SY = 640, SD = 150;
  return (
    <>
      <QCard w={1800} sz={48} y={125} />
      <ChoiceRow x={60} y={375} size={48} />
      <NStrip y={SY} x0={SX} dx={SD} r={40} n={5} blank
        lit={[[0, wf(scene, 0, 'two digits'), VIO], [2, wf(scene, 0, 'two digits', 1), VIO], [1, wf(scene, 0, 'halfway'), GRN]]}
        arcs={[{ a: 0, b: 1, start: wf(scene, 0, 'halfway'), color: GRN, h: 46 }, { a: 1, b: 2, start: wf(scene, 0, 'halfway', 0, 6), color: GRN, h: 46 }]} />
      <Chip x={60} y={730} start={wf(scene, 0, 'exactly')} color={GRN} soft size={52}>mean = exactly halfway</Chip>
      <Chip x={1010} y={560} start={wf(scene, 1, 'zero')} color={RED} soft size={52}>first digit ≠ 0</Chip>
      <Chip x={1010} y={660} start={wf(scene, 1, 'repeats')} color={GRN} soft size={52}>repeats count:</Chip>
      <Tiles digits={[5, 5, 5]} x={1500} y={650} w={90} h={100} gap={8} start={wf(scene, 1, 'five hundred fifty-five')} />
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={140} />
    <ChoiceRow x={60} y={500} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: list by the gap ----------
const Gaps: SceneComponent = ({ scene }) => {
  const L7 = at(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const colX = (g: number) => 30 + 380 * g;
  const HY = 340, RY0 = 436;
  const sortT = w(0, 'sort');
  const p = ease(useCurrentFrame(), sortT, 44);
  const sinp = Math.sin(Math.PI * p);
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const slide = (t0: number, t1: number, n: number) => Array.from({ length: n }, (_, i) => Math.round(t0 + ((t1 - t0) * i) / Math.max(1, n - 1)));
  const t1 = [w(3, 'zero'), w(3, 'one', 0, 0, 2), ...slide(w(3, 'sliding'), w(3, 'seven') - 5, 5), w(3, 'seven')];
  const up = w(4, 'up');
  const t2 = [w(4, 'zero'), up - 20, up - 10, up, w(4, 'to'), w(4, 'five')];
  const t3 = [w(5, 'zero'), w(5, 'zero', 0, 14), w(5, 'zero', 0, 24), w(5, 'three')];
  const z2 = w(5, 'zero', 0, 0, 1), o2 = w(5, 'one');
  const t4 = [z2, o2];
  const wins: SW[] = [
    { g: 1, color: GAPC[1], steps: t1.map((t, k) => [t, k] as [number, number]), end: L5 },
    { g: 2, color: GAPC[2], steps: t2.map((t, k) => [t, k] as [number, number]), end: L6 },
    { g: 3, color: GAPC[3], steps: t3.map((t, k) => [t, k] as [number, number]), end: w(5, 'gap', 0, 0, 1) },
    { g: 4, color: GAPC[4], steps: t4.map((t, k) => [t, k] as [number, number]), end: L7 },
    { g: 5, color: RED, steps: [[w(6, 'five'), 0]], end: INF },
  ];
  const gapT = w(1, 'gap');
  const colEnd = L7;
  return (
    <>
      <NStrip y={300} wins={wins} ten={w(6, 'bigger')}
        lit={[[2, at(scene, 1), GRN, at(scene, 2)], [3, at(scene, 1), VIO, at(scene, 2)], [4, at(scene, 1), GRN, at(scene, 2)]]}
        arcs={[{ a: 2, b: 3, start: w(1, 'same step'), end: at(scene, 2), color: GRN, label: 'gap', lstart: gapT, h: 56 }, { a: 3, b: 4, start: w(1, 'same step', 0, 8), end: at(scene, 2), color: GRN, label: 'gap', lstart: gapT, h: 56 }]} />
      {/* L1-L2: the example digits sort small to big */}
      <Tiles digits={[4, 3, 2]} x={960} y={470} w={150} h={190} gap={14} center end={at(scene, 2)}
        offs={[328 * p, 0, -328 * p]} offsY={[-34 * sinp, 0, 34 * sinp]} glow={[[1, w(1, 'middle')]]} />
      {/* gap 0 */}
      <Label x={colX(0)} y={HY} center={false} size={52} color={MET} start={w(2, 'zero')} end={colEnd}>gap 0</Label>
      <div style={{ position: 'absolute', inset: 0 }}>
        {[['111', w(2, 'one hundred eleven')], ['222', w(2, 'one hundred eleven', 0, 10)], ['…', w(2, 'up')], ['999', w(2, 'nine hundred ninety-nine')]].map(([t, s], k) => (
          <Label key={k} x={colX(0)} y={RY0 + k * 52} center={false} size={48} color={MET} weight={900} start={s as number} end={colEnd}>{t}</Label>
        ))}
      </div>
      <Chip x={colX(0)} y={RY0 + 4 * 52 + 16} start={w(2, 'nine numbers')} end={colEnd} color={MET} size={52}>9 numbers</Chip>
      {/* gaps 1-4 */}
      <Label x={colX(1)} y={HY} center={false} size={52} color={GAPC[1]} start={w(3, 'gap')} end={colEnd}>gap 1</Label>
      <RowsCol x={colX(1)} y0={RY0} sets={GAPSETS[1]} times={t1} color={GAPC[1]} end={colEnd} />
      <Label x={colX(1) + 160} y={HY + 2} center={false} size={48} weight={900} color={GAPC[1]} start={w(3, 'eight sets')} end={colEnd}>8 sets</Label>
      <Label x={colX(2)} y={HY} center={false} size={52} color={GAPC[2]} start={w(4, 'gap')} end={colEnd}>gap 2</Label>
      <RowsCol x={colX(2)} y0={RY0} sets={GAPSETS[2]} times={t2} color={GAPC[2]} end={colEnd} />
      <Label x={colX(2) + 160} y={HY + 2} center={false} size={48} weight={900} color={GAPC[2]} start={w(4, 'six sets')} end={colEnd}>6 sets</Label>
      <Label x={colX(3)} y={HY} center={false} size={52} color={GAPC[3]} start={w(5, 'gap')} end={colEnd}>gap 3</Label>
      <RowsCol x={colX(3)} y0={RY0} sets={GAPSETS[3]} times={t3} color={GAPC[3]} end={colEnd} />
      <Label x={colX(3) + 160} y={HY + 2} center={false} size={48} weight={900} color={GAPC[3]} start={w(5, 'four sets')} end={colEnd}>4 sets</Label>
      <Label x={colX(4)} y={HY} center={false} size={52} color={GAPC[4]} start={w(5, 'gap', 0, 0, 1)} end={colEnd}>gap 4</Label>
      <RowsCol x={colX(4)} y0={RY0} sets={GAPSETS[4]} times={t4} color={GAPC[4]} end={colEnd} />
      <Label x={colX(4) + 160} y={HY + 2} center={false} size={48} weight={900} color={GAPC[4]} start={w(5, 'two sets')} end={colEnd}>2 sets</Label>
      {/* L7 */}
      <Label x={960} y={440} start={w(6, 'bigger')} size={60} color={RED}>a digit bigger than 9</Label>
      <EqSplit x={960} y={600} center size={80} parts={[[T`8`, w(6, 'eight')], [T`+ 6`, w(6, 'six')], [T`+ 4`, w(6, 'four')], [T`+ 2`, w(6, 'two')], [T`= 20 \text{ sets}`, w(6, 'twenty')]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: orders ----------
const COLSX = [60, 270, 480, 690];
const Orders: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const redAt = w(1, 'zero');
  const greenAt = w(2, 'sixteen');
  const ans = L(5) + 4;
  const end = lineEnd(scene, 5);
  const RX = 960;
  const f = useCurrentFrame();
  const flip = w(3, 'two choices') ;
  return (
    <>
      {[1, 2, 3, 4].map((g, i) => (
        <div key={g}>
          <Label x={COLSX[i]} y={215} center={false} size={52} color={GAPC[g]} start={0}>gap {g}</Label>
          <RowsCol x={COLSX[i]} y0={285} sets={GAPSETS[g]} times={GAPSETS[g].map(() => 0)} color={GAPC[g]} redAt={redAt} greenAt={greenAt} />
        </div>
      ))}
      {/* L1: six orders */}
      <Win from={0} to={L(1)}>
        <Tiles digits={['', '', '']} x={1400} y={250} center w={140} h={170} start={0} />
        <EqSplit x={RX} y={500} size={72} parts={[[T`3`, w(0, 'three', 0, 0, 1)], [T`\times 2`, w(0, 'two')], [T`\times 1`, w(0, 'one')], [T`= 6 \text{ orders}`, w(0, 'six')]]} />
      </Win>
      {/* L2: zero can't go first */}
      <Chip x={RX} y={300} start={w(1, 'four sets')} end={L(2)} color={RED} soft size={60}>4 sets with 0</Chip>
      {/* L3 */}
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={RX} y={400} size={80} parts={[[T`16`, w(2, 'sixteen')], [T`\times 6`, w(2, 'six')], [T`= 96`, w(2, 'ninety-six')]]} lastColor={OK} />
      </Win>
      {/* L4: the set 0 2 4 */}
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={RX + 400} y={240} center size={64} parts={[[T`0, 2, 4`, w(3, 'zero', 0, 0, 1)]]} />
        <Tiles digits={[f >= flip + 24 ? 4 : f >= flip ? 2 : '', f >= w(3, 'then') ? '?' : '', f >= w(3, 'then') ? '?' : '']} x={RX + 400} y={330} center w={130} h={160} start={w(3, 'zero', 0, 0, 1)} />
        <Label x={RX + 400 - 140} y={520} size={48} color={VIO} start={flip}>2 choices</Label>
        <Label x={RX + 400 + 140} y={520} size={48} color={VIO} start={w(3, 'then')}>2 orders</Label>
        {['204', '240', '402', '420'].map((n, i) => (
          <Chip key={n} x={RX + 160 + i * 200} y={620} start={w(3, 'orders') + i * 12} color={GRN} soft size={56}>{n}</Chip>
        ))}
      </Win>
      {/* L5 */}
      <Win from={L(4)} to={INF}>
        <EqSplit x={RX} y={300} size={72} parts={[[T`4`, w(4, 'four')], [T`\times 4`, w(4, 'times')], [T`= 16`, w(4, 'sixteen')]]} />
        <EqSplit x={RX} y={430} size={80} parts={[[T`9`, w(4, 'nine')], [T`+ 96`, w(4, 'ninety-six')], [T`+ 16`, w(4, 'sixteen', 0, 0, 1)], [T`= 121`, ans]]} lastColor={OK} />
      </Win>
      <ChoiceRow x={60} y={760} size={48} greenAt={ans} start={w(4, 'add')} />
      <Confetti x={1650} y={250} start={end} seed={7} />
      <Badge x={1650} y={250} value="121" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: even and odd ----------
const PARITY = (d: number) => (d % 2 === 0 ? GRN : VIO);
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const sm = w(0, 'smallest'), bg = w(0, 'biggest'), forced = w(1, 'forced');
  const orange = w(4, 'zero', 0, 0, 1);
  const ev = [0, 2, 4, 6, 8], od = [1, 3, 5, 7, 9];
  const arcT = sq(scene, 4, 'two four six eight', 'pairs with');
  const end = lineEnd(scene, 5);
  void orange;
  return (
    <>
      <NStrip y={300} base={PARITY}
        lit={[[2, 0, GRN, L(1)], [3, 0, VIO, L(1)], [4, 0, GRN, L(1)], [3, forced, GRN, L(3)]]}
        ring={[[2, sm, AMB], [4, bg, AMB]]} dim={[[3, sm, forced]]}
        arcs={[2, 4, 6, 8].map((d, i) => ({ a: 0, b: d, start: arcT[i], end: L(5), color: GRN, below: true, h: 36 + 34 * i } as Arc))} />
      {/* L1 */}
      <Chip x={960} y={470} center start={w(0, 'twenty')} end={L(1)} color={VIO} size={60}>find the 20 sets</Chip>
      {/* L2 */}
      <Win from={L(1)} to={L(2)}>
        <Label x={100} y={470} center={false} size={56} start={w(1, 'both are even')} color={GRN}>even + even → whole mean ✓</Label>
        <Label x={100} y={580} center={false} size={56} start={w(1, 'both are odd')} color={VIO}>odd + odd → whole mean ✓</Label>
      </Win>
      {/* L3-L4 */}
      <Win from={L(2)} to={L(4)}>
        <DigRow x={100} y={420} digits={ev} starts={ev.map((_, i) => w(2, 'even', 0, 4 * i))} color={GRN} />
        <EqSplit x={600} y={405} end={w(2, 'over', 0, -4)} parts={[[T`5`, w(2, 'five')], [T`\times 4`, w(2, 'times')]]} size={64} />
        <EqSplit x={600} y={385} parts={[[T`\dfrac{5 \times 4}{2}`, w(2, 'over', 0, -4)], [T`= 10`, w(2, 'ten')]]} size={64} />
        <Label x={1300} y={400} center={false} size={48} color={'#7a8199'} start={w(2, "order doesn't matter")}>0,2 = 2,0</Label>
        <DigRow x={100} y={580} digits={od} starts={od.map((_, i) => w(2, 'odd', 0, 4 * i))} color={VIO} />
        <EqSplit x={600} y={565} parts={[[T`10`, w(2, 'ten', 0, 0, 1)]]} size={64} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={100} y={720} size={64} parts={[[T`10 + 10 = 20 \text{ sets}`, w(3, 'twenty')]]} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={1000} y={720} size={64} parts={[[T`20`, w(3, 'twenty', 0, 0, 1)], [T`\times 6`, w(3, 'six')], [T`= 120`, w(3, 'one hundred twenty')]]} />
      </Win>
      {/* L5 */}
      <Win from={L(4)} to={L(5)}>
        <Chip x={700} y={600} start={w(4, 'two orders each')} color={RED} soft size={56}>024</Chip>
        <Chip x={900} y={600} start={w(4, 'two orders each', 0, 6)} color={RED} soft size={56}>042</Chip>
        <Label x={1120} y={607} center={false} size={52} color={RED} start={w(4, 'two orders each', 0, 10)}>start with 0</Label>
      </Win>
      {/* L6 */}
      <Win from={L(5)} to={L(6)}>
        <EqSplit x={100} y={440} size={72} parts={[[T`4 \times 2 = 8`, w(5, 'eight')]]} />
        <EqSplit x={100} y={560} size={72} parts={[[T`120 -`, w(5, 'one hundred twenty')], [T`8`, w(5, 'eight', 0, 0, 1)], [T`= 112`, w(5, 'one hundred twelve')]]} />
        <EqSplit x={100} y={680} size={72} parts={[[T`112 +`, w(5, 'add')], [T`9`, w(5, 'nine')], [T`= 121`, w(5, 'one hundred twenty-one')]]} lastColor={OK} />
      </Win>
      <Chime start={end} />
      <Chip x={960} y={500} center start={w(6, 'a mean')} color={GRN} size={60}>Mean must be whole? Check even and odd.</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; from: number; to: number; children: React.ReactNode }> = ({ x, y, w, h, from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  const active = f < to;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, from, 8) * (active ? 1 : 0.4) }}>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const strike = (st: number, wd: number) => <Strike x={14} y={50} w={wd} start={st} />;
  const ORD = ['024', '042', '204', '240', '402', '420'];
  const ordT = sq(scene, 3, 'all six orders', 'counts');
  return (
    <>
      {/* A */}
      <TrapCard x={30} y={125} w={950} h={312} from={0} to={L(2)}>
        <Chip x={24} y={16} start={w(0, 'one hundred five')} color={RED} soft size={56}>A · 105</Chip>
        <Win from={0} to={L(1)}>
          {['012', '024', '036', '048'].map((z, k) => (
            <Chip key={z} x={24 + k * 170} y={160} start={w(0, 'zero in it', 0, 3 * k)} color={RED} soft size={48}><s>{z}</s></Chip>
          ))}
        </Win>
        <EqSplit x={24} y={104} size={64} parts={[[T`9 +`, w(1, 'nine')], [T`96`, w(1, 'ninety-six')], [T`= 105`, w(1, 'ninety-six', 0, 14)]]} />
        <Tiles digits={[2, 0, 4]} x={24} y={196} w={80} h={100} gap={8} start={w(1, 'two hundred four')} />
        <Label x={296} y={186} center={false} size={48} color={OK} start={w(1, 'two is the mean')}>2 is the mean of 0 and 4 ✓</Label>
        {strike(w(1, 'but'), 250)}
      </TrapCard>
      {/* B */}
      <TrapCard x={1000} y={125} w={880} h={312} from={L(2)} to={L(3)}>
        <Chip x={24} y={16} start={w(2, 'one hundred twelve')} color={RED} soft size={56}>B · 112</Chip>
        <EqSplit x={24} y={115} size={64} parts={[[T`96`, w(2, 'ninety-six')], [T`+ 16`, w(2, 'sixteen')], [T`= 112`, w(2, 'sixteen', 0, 12)]]} />
        <Label x={24} y={212} center={false} size={48} color={RED} start={w(2, 'nine repeats')}>left out:</Label>
        <Label x={232} y={212} center={false} size={48} color={MET} weight={900} start={w(2, 'nine repeats', 0, 4)}>111 … 999</Label>
        <Chip x={520} y={200} start={w(2, 'five hundred fifty-five')} color={OK} size={48}>555 works</Chip>
        {strike(w(2, 'but'), 250)}
      </TrapCard>
      {/* E */}
      <TrapCard x={30} y={446} w={950} h={394} from={L(3)} to={L(5)}>
        <Chip x={24} y={16} start={w(3, 'one hundred twenty-nine')} color={RED} soft size={56}>E · 129</Chip>
        {ORD.map((o, i) => (
          <Chip key={o} x={24 + i * 140} y={108} start={ordT[0] + i * 6} color={i < 2 ? RED : MET} soft size={48}>{o}</Chip>
        ))}
        <EqSplit x={24} y={205} size={64} parts={[[T`9 +`, w(4, 'nine')], [T`96 +`, w(4, 'ninety-six')], [T`24`, w(4, 'twenty-four')], [T`= 129`, w(4, 'twenty-four', 0, 14)]]} />
        <EqSplit x={24} y={300} size={64} parts={[[T`129 - 121 =`, w(4, 'those')], [T`8`, w(4, 'eight')]]} />
        <Label x={580} y={312} center={false} size={48} color={RED} start={w(4, 'eight')}>start with 0</Label>
        {strike(w(4, "don't"), 250)}
      </TrapCard>
      {/* C */}
      <TrapCard x={1000} y={446} w={880} h={394} from={L(5)} to={INF}>
        <Chip x={24} y={16} start={w(5, 'one hundred twenty')} color={RED} soft size={56}>C · 120</Chip>
        <EqSplit x={24} y={115} size={64} parts={[[T`20`, w(5, 'twenty', 0, 0, 1)], [T`\times 6`, w(5, 'six')], [T`= 120`, w(5, 'orders')]]} />
        <Chip x={24} y={215} start={w(6, 'eight')} color={RED} soft size={48}>+ 8 start with 0</Chip>
        <Chip x={24} y={300} start={w(6, 'nine')} color={RED} soft size={48}>− 9 repeats missing</Chip>
        {strike(w(6, 'misses'), 250)}
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCARD = 'Use only the digits 0 through 6. How many three-digit numbers have one digit that is the mean of the other two?';
const VQ: React.FC<{ w: number; sz: number; x: number; y: number; a: number; b: number }> = ({ w, sz, x, y, a, b }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, opacity: ease(f, a, 8) }}>
      <span>Use only the digits 0 through 6. </span>
      <span style={{ opacity: ease(f, b, 10) }}>{PROMPT_END}</span>
    </div>
  );
};
void VCARD;
const Variant: SceneComponent = ({ scene }) => {
  const z = wf(scene, 0, 'zero'), s = wf(scene, 0, 'six');
  return (
    <>
      <NStrip y={300} lit={[0, 1, 2, 3, 4, 5, 6].map((d) => [d, z + Math.round(((s - z) * d) / 6), GRN] as [number, number, string])} dim={[7, 8, 9].map((d) => [d, s] as [number, number])} />
      <VQ w={1800} sz={52} x={60} y={470} a={wf(scene, 0, 'use')} b={wf(scene, 1, 'how')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VQ w={1240} sz={48} x={60} y={140} a={0} b={0} />
    <NStrip y={560} x0={110} dx={100} r={36} n={10}
      lit={[0, 1, 2, 3, 4, 5, 6].map((d) => [d, 0, GRN] as [number, number, string])} dim={[7, 8, 9].map((d) => [d, 0] as [number, number])} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const r0 = w(0, 'one hundred eleven'), r1 = w(0, 'six hundred sixty-six');
  const reps = ['111', '222', '333', '444', '555', '666'];
  const ev = [0, 2, 4, 6], od = [1, 3, 5];
  return (
    <>
      {/* L1 */}
      <Win from={0} to={L(1)}>
        {reps.map((n, i) => (
          <Chip key={n} x={100 + i * 190} y={320} start={i === 5 ? r1 : r0 + Math.round(((r1 - r0 - 8) * i) / 5)} color={MET} soft size={56}>{n}</Chip>
        ))}
        <Chip x={1400} y={470} center start={w(0, 'six', 0, 0, 1)} color={OK} size={80}>6</Chip>
      </Win>
      {/* L2 */}
      <Win from={L(1)} to={L(2)}>
        <DigRow x={100} y={280} digits={ev} starts={sq(scene, 1, 'zero two four six')} color={GRN} />
        <Chip x={560} y={282} start={w(1, 'six pairs')} color={GRN} soft size={56}>6 pairs</Chip>
        <DigRow x={100} y={410} digits={od} starts={sq(scene, 1, 'one three five')} color={VIO} />
        <Chip x={560} y={412} start={w(1, 'three', 0, 0, 1)} color={VIO} soft size={56}>3 pairs</Chip>
        <EqSplit x={100} y={560} size={80} parts={[[T`6`, w(1, 'nine')], [T`+ 3`, w(1, 'nine')], [T`= 9 \text{ sets}`, w(1, 'nine')]]} lastColor={OK} />
      </Win>
      {/* L3 */}
      <Win from={L(2)} to={L(3)}>
        <NStrip y={300} x0={200} dx={147} n={7}
          lit={[[0, 0, GRN], [2, w(2, 'two'), GRN], [4, w(2, 'four'), GRN], [6, w(2, 'six'), GRN]]}
          arcs={[2, 4, 6].map((d, i) => ({ a: 0, b: d, start: w(2, ['two', 'four', 'six'][i]), color: GRN, below: true, h: 36 + 34 * i } as Arc))} />
        <Chip x={1300} y={300} start={w(2, 'three sets')} color={GRN} soft size={56}>3 sets with 0</Chip>
        <Chip x={1300} y={420} start={w(2, 'six sets')} color={VIO} soft size={56}>6 sets without</Chip>
      </Win>
      {/* L4-L6 */}
      <Win from={L(3)} to={INF}>
        <EqSplit x={100} y={300} size={72} parts={[[T`6`, w(3, 'six')], [T`\times 6`, w(3, 'six', 0, 0, 1)], [T`= 36`, w(3, 'thirty-six')]]} />
        <EqSplit x={100} y={430} size={72} parts={[[T`3`, w(3, 'three')], [T`\times 4`, w(3, 'four')], [T`= 12`, w(3, 'twelve')]]} />
      </Win>
      <Win from={L(4)} to={INF}>
        <EqSplit x={100} y={600} size={80} parts={[[T`6`, w(4, 'six')], [T`+ 36`, w(4, 'thirty-six')], [T`+ 12`, w(4, 'twelve')], [T`= 54`, L(5) + 4]]} lastColor={OK} />
        <Confetti x={1500} y={430} start={end} seed={5} />
        <Badge x={1500} y={400} value="54" start={end} />
        <Label x={1500} y={540} size={56} color={OK} start={end}>54 numbers</Label>
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const eq = wf(scene, 0, 'equally');
  return (
    <>
      <Label x={960} y={190} start={wf(scene, 0, 'one digit')} end={L2} size={64} weight={900}>One digit is the mean</Label>
      <Label x={960} y={285} start={wf(scene, 0, 'sorted')} end={L2} size={64} weight={900} color={GRN}>→ the sorted digits are equally spaced</Label>
      <NStrip y={560} x0={400} dx={170} n={7} end={L2} blank
        lit={[[1, eq, GRN], [3, eq, GRN], [5, eq, GRN]]}
        arcs={[{ a: 1, b: 3, start: eq, color: VIO, h: 60 }, { a: 3, b: 5, start: eq + 6, color: VIO, h: 60 }]} />
      <Chip x={960} y={250} center start={wf(scene, 1, 'list')} end={L3 + 400} color={GRN} size={64}>List the sets</Chip>
      <Chip x={960} y={380} center start={wf(scene, 1, 'count the orders')} end={L3 + 400} color={VIO} size={64}>count the orders</Chip>
      <Chip x={960} y={510} center start={wf(scene, 1, 'never')} end={L3 + 400} color={RED} soft size={64}>0 never goes first</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-gaps': Gaps,
  'sol1-orders': Orders,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a house plate 432 with two equal arcs, and a blank plate "? ? ?". No answer, no choices.
const ThumbPlate: React.FC<{ digits: string[]; tint: string; border: string; txt: string }> = ({ digits, tint, border, txt }) => (
  <div style={{ display: 'flex', gap: 10, background: tint, border: `6px solid ${border}`, borderRadius: 28, padding: 14 }}>
    {digits.map((d, i) => (
      <div key={i} style={{ width: 120, height: 150, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: '5px solid #cfd4e2', color: txt, fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
    ))}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['432 Works.', <span key="u" style={{ color: RED }}>What Else?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
      <div style={{ position: 'relative' }}>
        <svg width={440} height={70} style={{ position: 'absolute', left: -28, top: -64 }}>
          <path d="M 105 60 Q 175 -10 245 60" stroke={GRN} strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d="M 245 60 Q 315 -10 385 60" stroke={GRN} strokeWidth={10} fill="none" strokeLinecap="round" />
        </svg>
        <ThumbPlate digits={['4', '3', '2']} tint="#fff7e0" border={AMB} txt={C.ink} />
      </div>
      <ThumbPlate digits={['?', '?', '?']} tint={VT} border={VIO} txt={VIO} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
