import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-third-seed-final';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const GOLD = '#f5b50a';
const SLATE = '#6c757d';
const LGREY = '#ced4da';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). skip = word index inside the phrase, nth = which occurrence. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};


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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const AnswerBadge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, fontSize: 56, fontWeight: 900, color: OK, whiteSpace: 'nowrap', opacity: ease(f, start, 8), transform: `scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: '0 50%' }}>
      <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

// ---------- rank badges ----------
type Kind = 'slate' | 'green' | 'red' | 'grey' | 'purple' | 'redo';
const KS: Record<Kind, { bg: string; fg: string; bd: string }> = {
  slate: { bg: SLATE, fg: '#fff', bd: SLATE },
  green: { bg: GRN, fg: '#fff', bd: GRN },
  red: { bg: RED, fg: '#fff', bd: RED },
  grey: { bg: LGREY, fg: '#333', bd: '#adb5bd' },
  purple: { bg: VIO, fg: '#fff', bd: VIO },
  redo: { bg: '#fff', fg: RED, bd: RED },
};

const RB: React.FC<{
  n: number | string; pos: [number, number, number][]; kinds?: [number, Kind][]; r?: number; start?: number; end?: number;
  dimAt?: number; undimAt?: number; pulses?: number[]; label?: string; labelEnd?: number; labelColor?: string; xAt?: number; glow?: boolean;
}> = ({ n, pos, kinds = [[0, 'slate']], r = 44, start = 0, end = INF, dimAt = INF, undimAt = INF, pulses = [], label, labelEnd = INF, labelColor = C.ink, xAt = INF, glow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let x = pos[0][1], y = pos[0][2], lift = 0;
  for (let k = 1; k < pos.length; k++) {
    const t = ease(f, pos[k][0], 12);
    x += (pos[k][1] - pos[k - 1][1]) * t;
    y += (pos[k][2] - pos[k - 1][2]) * t;
    lift -= Math.sin(Math.PI * t) * 30;
  }
  let kd: Kind = kinds[0][1];
  for (const [fr, k] of kinds) if (f >= fr) kd = k;
  const st = KS[kd];
  const pl = pulses.reduce((a, p) => a + Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 22))), 0);
  const sc = (start > 0 ? Math.min(1.05, pop(f, start)) : 1) * (1 + 0.16 * Math.min(1, pl));
  const op = ease(f, start, 6) * (1 - 0.65 * ease(f, dimAt, 10) * (1 - ease(f, undimAt, 10))) * (1 - ease(f, end - 7, 7));
  const fs = Math.max(48, Math.round(r * 1.2));
  return (
    <>
      <div style={{ position: 'absolute', left: x - r, top: y - r + lift, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', background: st.bg, color: st.fg, border: `5px solid ${st.bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, opacity: op, transform: `scale(${sc})`, boxShadow: glow ? `0 0 ${24 + 10 * Math.sin(f / 5)}px ${GRN}` : '0 3px 10px rgba(30,40,80,0.18)' }}>
        {n}
      </div>
      {f >= xAt && (
        <svg style={{ position: 'absolute', left: x - r, top: y - r + lift, opacity: ease(f, xAt, 6) }} width={2 * r} height={2 * r}>
          <path d={`M${r * 0.35} ${r * 0.35} L${r * 1.65} ${r * 1.65} M${r * 1.65} ${r * 0.35} L${r * 0.35} ${r * 1.65}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
      {label && f < labelEnd && (
        <div style={{ position: 'absolute', left: x - 120, top: y + r + 6 + lift, width: 240, textAlign: 'center', fontSize: 48, fontWeight: 800, color: labelColor, opacity: op, whiteSpace: 'nowrap' }}>{label}</div>
      )}
    </>
  );
};

// ---------- group strips ----------
const S1Y = 185, S2Y = 420, SH = 150;
const seat = (g: 0 | 1, i: number): [number, number] => [280 + 200 * i, (g ? S2Y : S1Y) + SH / 2];
const WX = (k: number) => 180 + 120 * (k - 1);
const WY = 700;

type SeatMark = { g: 0 | 1; s: number; at: number; to?: number; kind: 'green' | 'purple' | 'dim' | 'flash' };
const Groups: React.FC<{ start?: number; end?: number; names?: [string, string]; marks?: SeatMark[]; pulse?: number[] }> = ({
  start = 0, end = INF, names = ["Jessa's group", 'Other group'], marks = [], pulse = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse.reduce((a, p) => a + Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 26))), 0);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1].map((g) => {
        const y = g ? S2Y : S1Y;
        const col = g ? VIO : GRN;
        return (
          <div key={g}>
            <div style={{ position: 'absolute', left: 160, top: y - 55, fontSize: 48, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{names[g]}</div>
            <div style={{ position: 'absolute', left: 160, top: y, width: 840, height: SH, boxSizing: 'border-box', borderRadius: 36, background: 'rgba(255,255,255,0.7)', border: `${g && pl > 0.05 ? 5 + 5 * Math.min(1, pl) : 5}px solid ${col}`, boxShadow: g && pl > 0.05 ? `0 0 ${34 * Math.min(1, pl)}px ${VIO}` : 'none' }} />
            {[0, 1, 2, 3].map((i) => {
              const [cx, cy] = seat(g as 0 | 1, i);
              let m: SeatMark | undefined;
              for (const k of marks) if (k.g === g && k.s === i && f >= k.at && f < (k.to ?? INF)) m = k;
              const flash = m?.kind === 'flash' ? Math.sin(Math.PI * Math.min(1, (f - m.at) / 14)) : 0;
              const bc = m?.kind === 'green' ? GRN : m?.kind === 'purple' ? VIO : m?.kind === 'flash' ? '#f59f0a' : '#b6bccb';
              return (
                <div key={i} style={{ position: 'absolute', left: cx - 50, top: cy - 50, width: 100, height: 100, borderRadius: '50%', boxSizing: 'border-box', border: `5px ${m && m.kind !== 'dim' ? 'solid' : 'dashed'} ${bc}`, opacity: m?.kind === 'dim' ? 0.28 : 1, transform: `scale(${1 + 0.18 * flash})`, background: m?.kind === 'green' ? 'rgba(12,194,129,0.12)' : m?.kind === 'purple' ? 'rgba(123,97,255,0.12)' : 'transparent' }} />
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

// ---------- dashed red arrows ----------
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number }> = ({ x1, y1, x2, y2, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hd = 24;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={RED} strokeWidth={7} strokeDasharray="14 10" />
      {p > 0.9 && <polygon points={`${x2},${y2} ${x2 - hd * Math.cos(a - 0.5)},${y2 - hd * Math.sin(a - 0.5)} ${x2 - hd * Math.cos(a + 0.5)},${y2 - hd * Math.sin(a + 0.5)}`} fill={RED} />}
    </svg>
  );
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; up?: boolean }> = ({ x1, x2, y, start, end = INF, color = MET, up = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = up ? -14 : 14;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <path d={`M${x1} ${y - d} L${x1} ${y} L${x2} ${y} L${x2} ${y - d}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- trophy ----------
const Trophy: React.FC<{ x: number; y: number; s?: number; q?: boolean; start?: number }> = ({ x, y, s = 1, q = true, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x - 100 * s, top: y - 100 * s, opacity: ease(f, start, 10), transform: `scale(${Math.min(1.04, pop(f, start))})` }} width={200 * s} height={200 * s} viewBox="0 0 200 200">
      <path d="M55 28 H145 V75 A45 45 0 0 1 55 75 Z" fill="#fff7dc" stroke={GOLD} strokeWidth={9} strokeLinejoin="round" />
      <path d="M55 45 H26 Q26 95 62 100" fill="none" stroke={GOLD} strokeWidth={9} strokeLinecap="round" />
      <path d="M145 45 H174 Q174 95 138 100" fill="none" stroke={GOLD} strokeWidth={9} strokeLinecap="round" />
      <rect x={92} y={118} width={16} height={32} fill={GOLD} />
      <rect x={62} y={150} width={76} height={20} rx={7} fill={GOLD} />
      {q && <text x={100} y={86} fontSize={78} fontWeight={900} textAnchor="middle" fill={GOLD} fontFamily="Nunito, sans-serif">?</text>}
    </svg>
  );
};

// ---------- probability tree ----------
type Br = { tex: string; at: number; extra?: [string, number] };
const Tree: React.FC<{ x0: number; y: number; len: number; steps: Br[]; dead?: [number, number][]; leaf?: string; leafAt?: number; lit?: number; start?: number; end?: number }> = ({
  x0, y, len, steps, dead = [], leaf, leafAt = INF, lit = INF, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = steps.length;
  const xe = x0 + n * len;
  const lp = ease(f, leafAt, 12);
  const lg = f >= lit ? Math.min(1.2, pop(f, lit)) : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {steps.map((s, k) => {
          const p = ease(f, s.at - 10, 14);
          return <line key={k} x1={x0 + k * len} y1={y} x2={x0 + k * len + len * p} y2={y} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />;
        })}
        {dead.map(([k, a], i) => (
          <line key={`d${i}`} x1={x0 + k * len} y1={y} x2={x0 + k * len} y2={y + 90 * ease(f, a, 12)} stroke={MET} strokeWidth={4} opacity={0.55} />
        ))}
        <circle cx={x0} cy={y} r={15} fill={C.ink} />
        {steps.map((s, k) => (
          <circle key={k} cx={x0 + (k + 1) * len} cy={y} r={k === n - 1 && leaf ? 26 : 15} fill={k === n - 1 && leaf && f >= lit ? GRN : C.ink} opacity={ease(f, s.at + 4, 6)} />
        ))}
        {leaf && f >= lit && <circle cx={xe} cy={y} r={26 + 22 * lg} fill="none" stroke={GRN} strokeWidth={6} opacity={Math.max(0, 1.2 - lg)} />}
        {leaf && <line x1={xe} y1={y + 28} x2={xe} y2={y + 28 + 70 * lp} stroke={f >= lit ? GRN : MET} strokeWidth={5} />}
      </svg>
      {steps.map((s, k) => (
        <div key={k} style={{ position: 'absolute', left: x0 + k * len + len / 2, top: y - 16, transform: 'translate(-50%, -100%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ opacity: ease(f, s.at, 8), transform: `translateY(${(1 - ease(f, s.at, 10)) * 12}px)`, display: 'inline-block' }}><Tex tex={s.tex} size={56} /></span>
          {s.extra && <span style={{ opacity: ease(f, s.extra[1], 8), display: 'inline-block' }}><Tex tex={s.extra[0]} size={56} color={GRN} /></span>}
        </div>
      ))}
      {dead.map(([k, a], i) => (
        <div key={`x${i}`} style={{ position: 'absolute', left: x0 + k * len, top: y + 92, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, color: MET, opacity: 0.7 * ease(f, a + 6, 8) }}>✗</div>
      ))}
      {leaf && (
        <div style={{ position: 'absolute', left: xe, top: y + 100, transform: 'translateX(-50%)', textAlign: 'center', fontSize: 48, fontWeight: 800, lineHeight: 1.15, color: f >= lit ? GRN : C.ink, opacity: lp, whiteSpace: 'nowrap' }} dangerouslySetInnerHTML={{ __html: leaf }} />
      )}
    </div>
  );
};

// ---------- the question card and the five choice chips ----------
const Q_MARK = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; m?: number[]; start?: number }> = ({ x = 60, y, w, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  const o = ease(f, start, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
      Eight players are ranked from {Q_MARK(g(0), '1 (best) to 8')}, and {Q_MARK(g(1), 'the better player always wins')}. The players are {Q_MARK(g(2), 'split at random into two groups of 4')}. Each group plays a {Q_MARK(g(3), 'knockout')} to find a winner, and the two winners play the final. What is the probability that {Q_MARK(g(4), 'the player ranked 3 plays in the final')}?
    </div>
  );
};

const CHT = [T`\dfrac{1}{7}`, T`\dfrac{2}{7}`, T`\dfrac{3}{7}`, T`\dfrac{1}{2}`, T`\dfrac{4}{7}`];
const ChipOne: React.FC<{ i: number; x: number; y: number; size?: number; start?: number; end?: number; pulse?: number; green?: boolean; strikeAt?: number; soft?: boolean }> = ({
  i, x, y, size = 56, start = 0, end = INF, pulse = INF, green = false, strikeAt = INF, soft = false,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)));
  const gp = green ? Math.min(1.12, pop(f, 0)) : 1;
  const ls = Math.max(48, Math.round(size * 0.8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 18}px) scale(${(1 + 0.1 * p) * (soft ? 1 : gp)})`, transformOrigin: '0 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontWeight: 800, fontSize: ls, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
        <span style={{ color: green ? '#fff' : C.muted, fontSize: ls }}>{'ABCDE'[i]}</span>
        <Tex tex={CHT[i]} size={size} color={green ? '#fff' : C.ink} />
        {green && <span style={{ fontSize: size }}>✓</span>}
      </div>
      {f >= strikeAt && <div style={{ position: 'absolute', left: -6, top: '50%', width: `${ease(f, strikeAt, 12) * 104}%`, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: number; end?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size = 56, start = 0, end = INF, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 18}px)` }}>
      {CHT.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: size }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const RANKS = [1, 2, 3, 4, 5, 6, 7, 8];

const Intro: SceneComponent = ({ scene }) => (
  <>
    <Trophy x={960} y={160} s={1.2} />
    <Label x={960} y={285} start={0} size={48} color={GOLD} weight={900}>FINAL</Label>
    {RANKS.map((k, i) => (
      <RB key={k} n={k} r={50} start={0} kinds={[[0, k === 3 ? 'green' : 'slate']]} pos={[[0, 360 + i * 171.4, 480 + 70 * Math.pow((i - 3.5) / 3.5, 2)]]} label={k === 3 ? 'Jessa' : undefined} labelColor={GRN} glow={k === 3} />
    ))}
    <Chip x={960} y={700} center start={wf(scene, 0, 'bet')} color={VIO} size={60}>Bet you can't…</Chip>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  return (
    <>
      {RANKS.map((k, i) => (
        <RB key={k} n={k} r={40} kinds={[[0, k === 3 ? 'green' : 'slate']]} pos={[[0, 540 + i * 120, 125]]} label={k === 3 ? 'Jessa' : undefined} labelColor={GRN} pulses={k === 3 ? [wf(scene, 3, 'ranked')] : []} />
      ))}
      <QCard y={240} w={1800} m={[wf(scene, 1, 'ranked'), wf(scene, 1, 'the better'), wf(scene, 2, 'split'), wf(scene, 2, 'knockout'), wf(scene, 3, 'the player')]} />
      <ChoiceRow x={60} y={570} start={0} pulses={[wf(scene, 4, 'one over seven'), wf(scene, 4, 'two over seven'), wf(scene, 4, 'three over seven'), wf(scene, 4, 'one over two'), wf(scene, 4, 'four over seven')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard y={120} w={1800} />
    <ChoiceRow x={60} y={450} />
    <Chip x={60} y={620} start={wf(scene, 0, 'jessa')} color={GRN} soft>Jessa = player 3</Chip>
    <Chip x={60} y={710} start={wf(scene, 0, 'in a knockout')} color={C.ink} soft>Knockout: one loss and you're out <span style={{ color: RED }}>✗</span></Chip>
    <Chip x={1000} y={620} start={wf(scene, 1, 'reaching')} color={VIO} soft>Reach the final ⇔ win her group</Chip>
    <Chip x={1000} y={710} start={wf(scene, 1, 'our goal')} color={GRN} soft>Goal: P(Jessa wins her group)</Chip>
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={110} w={1300} />
    <ChoiceRow x={60} y={650} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const Who: SceneComponent = ({ scene }) => {
  const t1 = wf(scene, 0, 'players one', 1), t2 = wf(scene, 0, 'and two', 1);
  const g0 = wf(scene, 1, 'players four', 1);
  const L3 = at(scene, 2);
  return (
    <>
      <Groups />
      {RANKS.map((k) => {
        const kinds: [number, Kind][] = k === 3 ? [[0, 'green']] : k === 1 ? [[0, 'slate'], [t1, 'red']] : k === 2 ? [[0, 'slate'], [t2, 'red']] : k >= 4 ? [[0, 'slate'], [g0 + (k - 4) * 4, 'grey']] : [[0, 'slate']];
        return <RB key={k} n={k} kinds={kinds} pos={[[0, WX(k), WY]]} label={k === 3 ? 'Jessa' : undefined} labelColor={GRN} glow={k === 3} />;
      })}
      <Label x={240} y={WY + 52} start={wf(scene, 0, 'only')} size={48} color={RED}>beat her</Label>
      <Bracket x1={WX(4) - 48} x2={WX(8) + 48} y={WY + 56} start={wf(scene, 1, 'every')} />
      <Label x={780} y={WY + 66} start={wf(scene, 1, 'every')} size={48} color={MET}>Jessa beats them</Label>
      <Label x={1040} y={S1Y + 40} center={false} start={wf(scene, 1, 'unless')} size={48} color={RED}>unless 1 or 2 is in her group</Label>
      <Arrow x1={WX(1)} y1={WY - 52} x2={WX(1)} y2={S2Y + SH + 12} start={wf(scene, 2, 'both')} />
      <Arrow x1={WX(2)} y1={WY - 52} x2={WX(2)} y2={S2Y + SH + 12} start={wf(scene, 2, 'both', 0, 6)} />
      <Label x={1040} y={S2Y + 45} center={false} start={wf(scene, 2, 'both')} size={48} color={RED}>both must go here</Label>
      <Groups start={L3} marks={[]} pulse={[wf(scene, 2, 'other')]} />
    </>
  );
};

const Place: SceneComponent = ({ scene }) => {
  const l = (i: number) => at(scene, i);
  const jess = wf(scene, 0, 'seat');
  const hov1 = wf(scene, 1, 'player one', 1, -4);
  const drop1 = wf(scene, 1, 'over seven', 1, 8);
  const hov2 = wf(scene, 2, 'player two', 1, -4);
  const drop2 = wf(scene, 3, 'over six', 1, 8);
  const t3 = wf(scene, 0, 'three');
  const t4 = wf(scene, 0, 'four in');
  const dimAt = wf(scene, 2, 'only');
  const marks: SeatMark[] = [
    ...[1, 2, 3].map((s) => ({ g: 0 as const, s, at: t3, to: dimAt, kind: 'green' as const })),
    ...[0, 1, 2, 3].map((s) => ({ g: 1 as const, s, at: t4, kind: 'purple' as const })),
    ...[1, 2, 3].map((s) => ({ g: 0 as const, s, at: dimAt, kind: 'dim' as const })),
    ...[1, 2, 3].map((s, k) => ({ g: 0 as const, s, at: wf(scene, 1, 'equally') + k * 9, to: wf(scene, 1, 'equally') + k * 9 + 14, kind: 'flash' as const })),
    ...[0, 1, 2, 3].map((s, k) => ({ g: 1 as const, s, at: wf(scene, 1, 'equally') + (k + 3) * 9, to: wf(scene, 1, 'equally') + (k + 3) * 9 + 14, kind: 'flash' as const })),
  ];
  const gone = l(5) + 10;
  const end7 = lineEnd(scene, 7);
  const ans = l(7) + 6;
  return (
    <>
      <Groups marks={marks} />
      <RB n={3} kinds={[[0, 'green']]} r={46} pos={[[0, WX(3), WY], [jess, ...seat(0, 0)]]} label="Jessa" labelColor={GRN} labelEnd={jess} glow />
      <RB n={1} kinds={[[0, 'red']]} r={46} pos={[[0, WX(1), WY], [hov1, WX(1), WY - 36], [drop1, ...seat(1, 0)]]} />
      <RB n={2} kinds={[[0, 'red']]} r={46} pos={[[0, WX(2), WY], [hov2, WX(2), WY - 36], [drop2, ...seat(1, 1)]]} />
      {[4, 5, 6, 7, 8].map((k) => <RB key={k} n={k} kinds={[[0, 'grey']]} pos={[[0, WX(k), WY]]} end={l(5)} />)}
      <Label x={640} y={S1Y - 55} start={t3} end={dimAt} size={48} color={GRN}>3 seats</Label>
      <Label x={640} y={S2Y - 55} start={t4} end={at(scene, 2)} size={48} color={VIO}>4 seats</Label>
      <Label x={640} y={S2Y - 55} start={at(scene, 2)} end={wf(scene, 3, 'so')} size={48} color={VIO}>3 open</Label>
      <Label x={1090} y={WY - 28} center={false} start={wf(scene, 0, 'seven')} end={wf(scene, 2, 'six')} size={48} color={C.ink}>7 left</Label>
      <Label x={1090} y={WY - 28} center={false} start={wf(scene, 2, 'six')} end={l(4)} size={48} color={C.ink}>6 left</Label>
      <Tree x0={1060} y={270} len={300} start={wf(scene, 1, "that's") - 14}
        steps={[{ tex: T`\dfrac{4}{7}`, at: wf(scene, 1, "that's four", 1) }, { tex: T`\dfrac{3}{6}`, at: wf(scene, 3, 'three over'), extra: [T`=\dfrac{1}{2}`, wf(scene, 3, "that's one", 1)] }]}
        dead={[[0, wf(scene, 4, 'both')], [1, wf(scene, 4, 'cases')]]}
        leaf="Jessa wins<br/>her group" leafAt={wf(scene, 4, 'both')} lit={ans} />
      <Bracket x1={1380} x2={1640} y={302} start={wf(scene, 4, 'counts')} color={VIO} up />
      <Label x={1500} y={308} start={wf(scene, 4, 'counts')} end={l(5)} size={48} color={VIO}>of what's left</Label>
      <Label x={1060} y={490} center={false} start={wf(scene, 4, 'both')} end={l(5)} size={48} color={C.ink}>both must happen → multiply</Label>
      <EqSplit x={1060} y={470} end={l(6) + 20} parts={[[T`\dfrac{4}{7}`, wf(scene, 5, 'four')], [T`\times`, wf(scene, 5, 'times')], [T`\dfrac{3}{6}`, wf(scene, 5, 'three over')]]} />
      <EqSplit x={1060} y={640} parts={[[T`\text{top: }4\times 3 =`, wf(scene, 5, 'on top four', 2)], [T`12`, wf(scene, 5, 'twelve')]]} />
      <EqSplit x={1060} y={720} parts={[[T`\text{bottom: }7\times 6 =`, wf(scene, 6, 'seven')], [T`42`, wf(scene, 6, 'forty-two')]]} />
      <Eq x={1060} y={470} start={wf(scene, 6, 'forty-two')} end={wf(scene, 6, 'divide')} tex={T`\dfrac{12}{42}`} />
      <Eq x={1060} y={470} start={wf(scene, 6, 'divide')} tex={T`\dfrac{12 {\color{#7b61ff}\div 6}}{42 {\color{#7b61ff}\div 6}}`} />
      <Eq x={1330} y={470} start={ans} tex={T`=\dfrac{2}{7}`} color={OK} size={60} />
      <ChoiceRow x={60} y={650} start={l(7)} greenAt={wf(scene, 7, 'choice')} />
      <Confetti x={1760} y={640} start={ans} seed={7} />
      <AnswerBadge x={1760} y={640} value="2/7" start={ans} />
      <Chime start={end7} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const l = (i: number) => at(scene, i);
  const L3 = l(2), L4 = l(3), L5 = l(4), L6 = l(5), L7 = l(6), L8 = l(7);
  const order = [1, 2, 4, 5, 6, 7, 8];
  const TX = (k: number) => 240 + 150 * order.indexOf(k);
  const TY = 230;
  const trio = [5, 1, 8];
  const tt = [wf(scene, 2, 'seven'), wf(scene, 2, 'six'), wf(scene, 2, 'five')];
  const SLX = [340, 470, 600];
  const SLY = 430;
  const shuffles = [[5, 1, 8], [1, 8, 5], [8, 5, 1]];
  const st = [wf(scene, 3, 'times'), wf(scene, 3, 'two', 0, 0), wf(scene, 3, 'one', 0, 0)];
  return (
    <>
      <Win to={L8}>
        <RB n={3} kinds={[[0, 'green']]} r={46} pos={[[0, 200, SLY]]} label="Jessa" labelColor={GRN} glow />
        {SLX.map((x, i) => (
          <div key={i} style={{ position: 'absolute', left: x - 48, top: SLY - 48, width: 96, height: 96, borderRadius: '50%', boxSizing: 'border-box', border: '5px dashed #b6bccb' }} />
        ))}
        <Label x={470} y={SLY + 60} start={0} size={48} color={MET}>teammates</Label>
        {SLX.map((x) => <Label key={x} x={x} y={SLY - 34} start={wf(scene, 0, 'three')} end={l(1)} size={56} color={VIO} weight={900}>?</Label>)}
        {order.map((k) => (
          <RB key={k} n={k} r={44} kinds={[[0, 'slate'], ...(k <= 2 ? ([[wf(scene, 4, k === 1 ? 'player one' : 'player two', 1), 'redo']] as [number, Kind][]) : [])]} pos={[[0, TX(k), TY]]} end={L7}
            xAt={k <= 2 ? wf(scene, 4, k === 1 ? 'player one' : 'player two', 1, 4) : INF}
            dimAt={trio.includes(k) ? tt[trio.indexOf(k)] + 6 : INF} undimAt={k >= 4 ? L5 - 2 : INF} />
        ))}
        <Bracket x1={195} x2={1185} y={292} start={l(1)} end={L3} />
        <Label x={690} y={302} start={wf(scene, 1, 'the other')} end={L3} size={48} color={MET}>the other 7</Label>
        <Label x={700} y={600} start={wf(scene, 1, 'every')} end={L3} size={48} color={VIO}>every trio equally likely</Label>
        {trio.map((k, i) => (
          <RB key={`s${k}`} n={k} r={44} kinds={[[0, 'slate']]} pos={[[0, SLX[i], SLY]]} start={tt[i]} end={L5} />
        ))}
        {['7', '6', '5'].map((c, i) => (
          <Label key={c} x={SLX[i]} y={SLY - 120} start={tt[i]} end={L4 + 300} size={56} color={VIO} weight={900}>{c}</Label>
        ))}
        <Label x={1220} y={290} center={false} start={wf(scene, 2, 'order')} end={L5} size={48} color={MET}>(order matters)</Label>
        <EqSplit x={1220} y={345} end={L5} parts={[[T`7`, tt[0]], [T`\times 6`, tt[1]], [T`\times 5`, tt[2]], [T`=210`, wf(scene, 2, 'two hundred ten')]]} />
        {shuffles.map((s, r) => s.map((k, c) => (
          <RB key={`o${r}${c}`} n={k} r={36} kinds={[[0, 'slate']]} pos={[[0, 340 + c * 90, 620 + r * 80]]} start={st[r]} end={L5} />
        )))}
        <EqSplit x={1220} y={440} end={L5} parts={[[T`3`, wf(scene, 3, 'three times')], [T`\times 2`, wf(scene, 3, 'two')], [T`\times 1`, wf(scene, 3, 'one', 0, 0, 0)], [T`=6`, wf(scene, 3, 'six')]]} />
        <EqSplit x={1220} y={535} end={L5} parts={[[T`210\div 6`, wf(scene, 3, 'so')], [T`=35`, wf(scene, 3, 'thirty-five')]]} lastColor={GRN} />
        <Label x={315} y={296} start={wf(scene, 4, 'no player one')} end={L7} size={48} color={RED}>not allowed</Label>
        <Bracket x1={TX(4) - 48} x2={TX(8) + 48} y={292} start={wf(scene, 4, 'so')} end={L7} color={GRN} />
        <Label x={840} y={302} start={wf(scene, 4, 'so')} end={L7} size={48} color={GRN}>players 4 to 8</Label>
        <EqSplit x={1220} y={345} end={L7} parts={[[T`5`, wf(scene, 5, 'five times')], [T`\times 4`, wf(scene, 5, 'four')], [T`\times 3`, wf(scene, 5, 'three')], [T`=60`, wf(scene, 5, 'sixty')]]} />
        <EqSplit x={1220} y={440} end={L7} parts={[[T`60\div 6`, wf(scene, 5, 'over six')], [T`=10`, wf(scene, 5, 'ten')]]} lastColor={GRN} />
        <EqSplit x={1220} y={345} parts={[[T`\dfrac{10}{35}`, wf(scene, 6, 'ten')], [T`=\dfrac{10\div 5}{35\div 5}`, wf(scene, 6, 'divide')], [T`=\dfrac{2}{7}`, wf(scene, 6, 'two over')]]} lastColor={OK} end={L8} />
        <Tick x={1220} y={560} start={wf(scene, 6, 'again')}>again!</Tick>
      </Win>
      <Win from={L8 + 0}>
        <div style={{ position: 'absolute', left: 260, top: 300, width: 1400, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 36, padding: '36px 50px', textAlign: 'center', fontSize: 72, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.10)' }}>
          Steps tangled?<br /><span style={{ color: VIO }}>Count whole groups.</span>
        </div>
      </Win>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number) => at(scene, i);
  const cardBox = (
    <div style={{ position: 'absolute', left: 60, top: 120, width: 1800, height: 700, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
  );
  const mini = (
    <div style={{ position: 'absolute', left: 1450, top: 140, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', background: 'rgba(33,196,93,0.12)', border: `4px solid ${OK}`, borderRadius: 18, padding: '4px 20px', fontSize: 48, fontWeight: 800, color: OK }}>
      <span>B</span><Tex tex={CHT[1]} size={56} color={OK} /><span>✓</span>
    </div>
  );
  const strip = (x: number, y: number, jess = true) => (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 1000, height: 150, boxSizing: 'border-box', borderRadius: 34, border: `5px solid ${GRN}`, background: 'rgba(255,255,255,0.7)' }} />
      <Label x={x} y={y - 58} center={false} start={0} size={48} color={GRN} weight={900}>Jessa's group</Label>
      {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: 'absolute', left: x + 125 + 250 * i - 48, top: y + 75 - 48, width: 96, height: 96, borderRadius: '50%', boxSizing: 'border-box', border: '5px dashed #b6bccb' }} />)}
      {jess && <RB n={3} r={44} kinds={[[0, 'green']]} pos={[[0, x + 125, y + 75]]} />}
    </>
  );
  const SX = (i: number) => 760 + 125 + 250 * i; // seat centres of the mini strip at x = 760
  return (
    <>
      <Win to={l(2)}>
        {cardBox}{mini}
        <ChipOne i={4} x={130} y={380} size={80} strikeAt={wf(scene, 0, 'forgot')} soft />
        <Win to={l(1)}>
          <Tree x0={780} y={420} len={330} steps={[{ tex: T`\dfrac{4}{7}`, at: wf(scene, 0, 'four over') }]} />
          <DashNext x1={1110} x2={1500} y={420} start={wf(scene, 0, 'forgot')} />
          <Label x={1300} y={470} start={wf(scene, 0, 'forgot')} size={48} color={RED}>player 2?</Label>
        </Win>
        <Win from={l(1)}>
          <RB n={2} r={46} kinds={[[0, 'slate']]} pos={[[0, 800, 400]]} start={wf(scene, 1, "player two's", 1)} />
          <Label x={870} y={372} center={false} start={wf(scene, 1, 'reaching')} size={48} color={C.ink}>reaches the final:</Label>
          <Eq x={1320} y={338} start={wf(scene, 1, 'four over')} tex={T`\dfrac{4}{7}`} color={GRN} />
          <RB n={1} r={46} kinds={[[0, 'red']]} pos={[[0, 800, 600]]} start={wf(scene, 1, 'only')} />
          <Label x={870} y={572} center={false} start={wf(scene, 1, 'only', 0, 10)} size={48} color={RED}>the only one who can stop her</Label>
        </Win>
      </Win>
      <Win from={l(2)} to={l(4)}>
        {cardBox}{mini}
        <ChipOne i={2} x={130} y={380} size={80} strikeAt={wf(scene, 3, 'bad')} soft />
        {strip(760, 300)}
        <RB n={1} r={44} kinds={[[0, 'red']]} pos={[[0, 1830, 375], [wf(scene, 2, 'joins'), SX(2), 375]]} start={wf(scene, 2, 'player one', 1)} />
        <Eq x={780} y={470} start={wf(scene, 2, 'three over')} tex={T`\dfrac{3}{7}`} />
        <Label x={930} y={500} center={false} start={wf(scene, 2, 'joins')} size={48} color={C.ink}>1 joins her group</Label>
        <BadStamp x={1350} y={470} start={wf(scene, 3, 'bad')} />
        <Label x={780} y={640} center={false} start={wf(scene, 3, 'three of')} size={48} color={RED}>3 of the 7 open seats</Label>
      </Win>
      <Win from={l(4)} to={l(6)}>
        {cardBox}{mini}
        <ChipOne i={0} x={130} y={380} size={80} strikeAt={wf(scene, 5, 'both top')} soft />
        {strip(760, 300)}
        <RB n={1} r={44} kinds={[[0, 'red']]} pos={[[0, 1830, 375], [wf(scene, 5, 'over seven', 1, 6), SX(1), 375]]} start={l(5)} />
        <RB n={2} r={44} kinds={[[0, 'red']]} pos={[[0, 1830, 475], [wf(scene, 5, 'over six', 1, 6), SX(2), 375]]} start={l(5)} />
        <Label x={780} y={470} center={false} start={wf(scene, 4, 'her own')} end={l(5)} size={48} color={GRN}>seats in her own group</Label>
        <EqSplit x={780} y={485} parts={[[T`\dfrac{3}{7}`, wf(scene, 5, 'three over')], [T`\times`, wf(scene, 5, 'times')], [T`\dfrac{2}{6}`, wf(scene, 5, 'two over')], [T`=\dfrac{1}{7}`, wf(scene, 5, 'one over seven')]]} />
        <Label x={1000} y={680} start={wf(scene, 5, 'both top')} size={48} color={RED}>both top players join her</Label>
      </Win>
      <Win from={l(6)}>
        {cardBox}{mini}
        <ChipOne i={3} x={130} y={380} size={80} strikeAt={wf(scene, 7, 'aren\'t')} soft />
        <Coin x={1000} y={400} start={wf(scene, 6, 'said')} half={wf(scene, 6, 'or not')} strike={wf(scene, 7, "aren't")} end={wf(scene, 7, 'here')} />
        <Win from={l(7)}>
          <Label x={760} y={330} center={false} start={wf(scene, 7, 'here')} size={48} color={VIO}>both away</Label>
          <Bar x={760} y={390} w={280} color={VIO} start={wf(scene, 7, 'here')} />
          <Label x={760} y={495} center={false} start={wf(scene, 7, 'than not', 1)} size={48} color={GRN}>not both away</Label>
          <Bar x={760} y={555} w={700} color={GRN} start={wf(scene, 7, 'than not', 1)} />
        </Win>
      </Win>
    </>
  );
};

const DashNext: React.FC<{ x1: number; x2: number; y: number; start: number }> = ({ x1, x2, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={x1} y1={y} x2={x1 + (x2 - x1) * p} y2={y} stroke={RED} strokeWidth={7} strokeDasharray="14 10" />
      </svg>
      <div style={{ position: 'absolute', left: x2 + 10, top: y - 36, fontSize: 64, fontWeight: 900, color: RED, opacity: p }}>✗</div>
    </>
  );
};
const BadStamp: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `8px solid ${RED}`, color: RED, borderRadius: 18, padding: '4px 30px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', transform: `rotate(-6deg) scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) }}>BAD case</div>
  );
};
const Bar: React.FC<{ x: number; y: number; w: number; color: string; start: number }> = ({ x, y, w, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 18), height: 70, borderRadius: 18, background: color }} />;
};
const Coin: React.FC<{ x: number; y: number; start: number; half: number; strike: number; end?: number }> = ({ x, y, start, half, strike, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: x - 140, top: y - 140 }} width={280} height={280} viewBox="-140 -140 280 280">
        <path d="M0 -125 A125 125 0 0 0 0 125 Z" fill="#ffe3a8" stroke={GOLD} strokeWidth={8} />
        <path d="M0 -125 A125 125 0 0 1 0 125 Z" fill="#dcd5ff" stroke={VIO} strokeWidth={8} />
      </svg>
      <Label x={x - 175} y={y + 150} start={start} size={48} color={'#b07a00'}>away</Label>
      <Label x={x + 175} y={y + 150} start={start} size={48} color={VIO}>not away</Label>
      {f >= half && half > 0 && <Label x={x} y={y + 230} start={half} size={56} color={C.ink}>half and half</Label>}
      {f >= strike && <div style={{ position: 'absolute', left: x - 200, top: y - 10, width: 400 * ease(f, strike, 12), height: 12, borderRadius: 6, background: RED, transform: 'rotate(-30deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    {RANKS.map((k, i) => (
      <RB key={k} n={k} r={48} kinds={[[0, 'slate'], ...(k === 4 ? ([[wf(scene, 1, 'four'), 'purple']] as [number, Kind][]) : [])]} pos={[[0, 330 + i * 140, 320]]} pulses={k === 4 ? [wf(scene, 1, 'four')] : []} glow={false} />
    ))}
    <Label x={330 + 3 * 140} y={380} start={wf(scene, 1, 'four')} size={56} color={VIO} weight={900}>?</Label>
    <Trophy x={1700} y={320} s={1.1} />
    <div style={{ position: 'absolute', left: 160, top: 520, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.35 }}>
      <FadeIn at={wf(scene, 0, 'same')}>Same tournament.</FadeIn>{' '}
      <FadeIn at={at(scene, 1)}>What is the probability that the player ranked <b style={{ color: VIO }}>4</b> plays in the final?</FadeIn>
    </div>
  </>
);
const FadeIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 10) }}>{children}</span>;
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 220, width: 1200, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.35 }}>
      Same tournament. What is the probability that the player ranked <b style={{ color: VIO }}>4</b> plays in the final?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number) => at(scene, i);
  const L2 = l(1), L6 = l(5);
  const four = wf(scene, 0, 'player four', 1);
  const d1 = wf(scene, 1, 'over seven', 1, 8), d2 = wf(scene, 1, 'over six', 1, 8), d3 = wf(scene, 1, 'over five', 1, 6);
  const ans = l(4) + 4;
  const end5 = lineEnd(scene, 4);
  const kinds = (k: number, t: number): [number, Kind][] => [[0, 'slate'], [t, 'red']];
  return (
    <>
      <Groups names={["Player 4's group", 'Other group']} pulse={[wf(scene, 0, 'other')]} />
      <RB n={4} r={46} kinds={[[0, 'purple']]} pos={[[0, WX(4), WY], [four, ...seat(0, 0)]]} />
      <RB n={1} r={46} kinds={kinds(1, wf(scene, 0, 'one', 0, 0))} pos={[[0, WX(1), WY], [d1, ...seat(1, 0)]]} />
      <RB n={2} r={46} kinds={kinds(2, wf(scene, 0, 'two', 0, 0))} pos={[[0, WX(2), WY], [d2, ...seat(1, 1)]]} />
      <RB n={3} r={46} kinds={kinds(3, wf(scene, 0, 'and three', 1))} pos={[[0, WX(3), WY], [d3, ...seat(1, 2)]]} />
      {[5, 6, 7, 8].map((k) => <RB key={k} n={k} kinds={[[0, 'grey']]} pos={[[0, WX(k), WY]]} glow={false} />)}
      <Arrow x1={WX(1)} y1={WY - 52} x2={WX(1)} y2={S2Y + SH + 12} start={wf(scene, 0, 'all three')} end={L2} />
      <Arrow x1={WX(2)} y1={WY - 52} x2={WX(2)} y2={S2Y + SH + 12} start={wf(scene, 0, 'all three', 0, 5)} end={L2} />
      <Arrow x1={WX(3)} y1={WY - 52} x2={WX(3)} y2={S2Y + SH + 12} start={wf(scene, 0, 'all three', 0, 10)} end={L2} />
      <Label x={1040} y={S2Y + 45} center={false} start={wf(scene, 0, 'all three')} end={L2} size={48} color={RED}>all three must go here</Label>
      <Label x={720} y={WY + 52} start={wf(scene, 1, 'five seats')} end={l(2)} size={48} color={C.ink}>5 seats left</Label>
      <Tree x0={1060} y={270} len={230} end={L6}
        steps={[{ tex: T`\dfrac{4}{7}`, at: wf(scene, 1, 'four over') }, { tex: T`\dfrac{3}{6}`, at: wf(scene, 1, 'three over') }, { tex: T`\dfrac{2}{5}`, at: wf(scene, 1, 'two over') }]}
        leaf="#4 wins<br/>her group" leafAt={wf(scene, 1, 'two over')} lit={ans} />
      <EqSplit x={1100} y={470} end={L6} parts={[[T`\text{top: }4`, wf(scene, 2, 'four')], [T`\times 3`, wf(scene, 2, 'three')], [T`\times 2`, wf(scene, 2, 'two')], [T`=24`, wf(scene, 2, 'twenty-four')]]} />
      <EqSplit x={1100} y={555} end={L6} parts={[[T`\text{bottom: }7`, wf(scene, 3, 'seven')], [T`\times 6`, wf(scene, 3, 'six')], [T`\times 5`, wf(scene, 3, 'five')], [T`=210`, wf(scene, 3, 'two hundred ten')]]} />
      <Eq x={1100} y={650} end={L6} start={wf(scene, 3, 'two hundred ten')} tex={T`\dfrac{24 {\color{#7b61ff}\div 6}}{210 {\color{#7b61ff}\div 6}}`} />
      <Eq x={1430} y={650} end={L6} start={ans} tex={T`=\dfrac{4}{35}`} color={OK} size={60} />
      <Confetti x={1780} y={775} start={ans} seed={11} />
      <Win to={L6}><AnswerBadge x={1780} y={775} value="4/35" start={ans} /></Win>
      <Chime start={end5} />
      <Win from={L6}>
        <Bracket x1={WX(5) - 48} x2={WX(8) + 48} y={WY + 60} start={wf(scene, 5, 'players five')} color={GRN} />
        <Label x={1040} y={160} center={false} start={wf(scene, 5, 'all three')} size={48} color={GRN}>all 3 from players 5 to 8</Label>
        <Label x={1040} y={225} center={false} start={wf(scene, 5, 'four trios')} size={48} color={MET}>pick 3 of 4 = leave 1 out → 4 ways</Label>
        <Label x={1060} y={290} center={false} start={wf(scene, 5, 'four trios')} size={56} color={C.ink}>4 good trios out of 35</Label>
        <Eq x={1060} y={400} start={wf(scene, 5, 'it matches')} tex={T`\dfrac{4}{35}`} color={OK} />
        <Tick x={1300} y={420} start={wf(scene, 5, 'it matches', 1)}>matches!</Tick>
      </Win>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 260, top: 160, width: 1400, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 36, padding: '30px 50px', textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.10)' }}>
      Find every placement that must happen.<br /><span style={{ color: GRN }}>Multiply their chances.</span>
    </div>
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <line x1={700} y1={660} x2={960} y2={660} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <line x1={960} y1={660} x2={1220} y2={660} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <circle cx={700} cy={660} r={15} fill={C.ink} /><circle cx={960} cy={660} r={15} fill={C.ink} /><circle cx={1220} cy={660} r={26} fill={GRN} />
    </svg>
    <Eq x={830} y={490} center start={at(scene, 1)} tex={T`\dfrac{4}{7}`} size={56} />
    <Eq x={1090} y={490} center start={at(scene, 1)} tex={T`\dfrac{3}{6}`} size={56} />
    <Label x={960} y={710} start={at(scene, 1)} size={56} color={C.ink}>Each new chance counts only the seats still left.</Label>
    <SignOff start={at(scene, 2, 0.1)} text="Cheering for you!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-who': Who,
  'sol1-place': Place,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 8 rank badges in two groups of 4 and a trophy. No answer, no choices.
const TB: React.FC<{ n: number }> = ({ n }) => {
  const st = n === 3 ? { bg: GRN, fg: '#fff', bd: GRN } : n <= 2 ? { bg: RED, fg: '#fff', bd: RED } : { bg: SLATE, fg: '#fff', bd: SLATE };
  return (
    <div style={{ width: 96, height: 96, borderRadius: '50%', boxSizing: 'border-box', background: st.bg, color: st.fg, border: `5px solid ${st.bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, boxShadow: n === 3 ? `0 0 34px ${GRN}` : '0 4px 12px rgba(30,40,80,0.2)', transform: n === 3 ? 'scale(1.12)' : 'none' }}>{n}</div>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Can #3', <span key="s" style={{ color: RED }}>Sneak In?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
        {[[3, 6, 1, 8], [5, 2, 7, 4]].map((row, r) => (
          <div key={r} style={{ display: 'flex', gap: 10, padding: '14px 16px', borderRadius: 30, border: `5px solid ${r ? VIO : GRN}`, background: 'rgba(255,255,255,0.7)' }}>
            {row.map((n) => <TB key={n} n={n} />)}
          </div>
        ))}
      </div>
      <svg width={210} height={230} viewBox="0 0 200 200">
        <path d="M55 28 H145 V75 A45 45 0 0 1 55 75 Z" fill="#fff7dc" stroke={GOLD} strokeWidth={10} strokeLinejoin="round" />
        <path d="M55 45 H26 Q26 95 62 100" fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" />
        <path d="M145 45 H174 Q174 95 138 100" fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" />
        <rect x={92} y={118} width={16} height={32} fill={GOLD} />
        <rect x={62} y={150} width={76} height={20} rx={7} fill={GOLD} />
        <text x={100} y={86} fontSize={78} fontWeight={900} textAnchor="middle" fill={GOLD} fontFamily="Nunito, sans-serif">?</text>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
