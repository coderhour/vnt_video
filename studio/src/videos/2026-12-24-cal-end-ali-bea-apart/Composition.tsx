import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';


export const SLUG = '2026-12-24-cal-end-ali-bea-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GREY = '#9aa3ad';
const MET = '#8d9ab3';
const CAL = '#f0643c';


const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
void rc;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks (text) ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Mk: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>
      {children}
    </span>
  );
};

// ---------- chairs and people ----------
const CW = 190, CH = 150, GP = 20, STEP = CW + GP, TW = 172, TH = 112;
const x0n = (n: number) => (1920 - (n * CW + (n - 1) * GP)) / 2;
const cxOf = (i: number, n = 5) => x0n(n) + i * STEP + CW / 2;
const colOf = (name: string) => (name === 'Ali' ? GRN : name === 'Bea' ? VIO : name === 'Cal' ? CAL : GREY);

type Hl = { i: number; start: number; end?: number; color?: string };
const Chairs: React.FC<{ n?: number; y: number; nums?: number; numFrom?: number; end?: number; hl?: Hl[] }> = ({ n = 5, y, nums = INF, numFrom = 0, end = INF, hl = [] }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x0n(n) + i * STEP, top: y, width: CW, height: CH, boxSizing: 'border-box', background: '#eef0f3', border: '5px solid #aab2bd', borderBottomWidth: 12, borderRadius: 26 }}>
            <div style={{ position: 'absolute', left: 14, right: 14, top: 8, height: 14, borderRadius: 7, background: '#d4d9e1' }} />
          </div>
          {hl.filter((h) => h.i === i).map((h, k) => {
            const o = ease(f, h.start, 10) * (1 - ease(f, (h.end ?? INF) - 8, 8));
            return o > 0 ? <div key={k} style={{ position: 'absolute', left: x0n(n) + i * STEP - 8, top: y - 8, width: CW + 16, height: CH + 16, boxSizing: 'border-box', border: `9px solid ${h.color ?? VIO}`, borderRadius: 32, background: 'rgba(123,97,255,0.10)', opacity: o }} /> : null;
          })}
          {nums < INF && i >= numFrom && (
            <div style={{ position: 'absolute', left: x0n(n) + i * STEP, top: y + CH + 6, width: CW, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET, opacity: ease(f, nums, 10) }}>{i - numFrom + 1}</div>
          )}
        </div>
      ))}
    </div>
  );
};

const Tok: React.FC<{ name: string; cx: number; cy: number; start?: number; end?: number; scale?: number; dy?: number; pulse?: number }> = ({ name, cx, cy, start = 0, end = INF, scale = 1, dy = 0, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse < INF ? 1 + 0.14 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24))) : 1;
  return (
    <div style={{ position: 'absolute', left: cx - TW / 2, top: cy - TH / 2 + dy, width: TW, height: TH, borderRadius: 44, background: colOf(name), color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 5px 14px rgba(30,40,80,0.22)', transform: `scale(${Math.min(1.1, pop(f, start)) * scale * pl})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {name}
    </div>
  );
};

type KF = [number, number][];
/** Position from keyframes: ±1 chair hops tween over 8 frames; bigger moves jump. */
const posAt = (kf: KF, f: number) => {
  let k = -1;
  for (let i = 0; i < kf.length; i++) if (kf[i][0] <= f) k = i;
  if (k < 0) return kf[0][1];
  if (k > 0 && Math.abs(kf[k][1] - kf[k - 1][1]) === 1) return kf[k - 1][1] + (kf[k][1] - kf[k - 1][1]) * ease(f, kf[k][0], 8);
  return kf[k][1];
};

/** Two people that move together, optionally swap seats (hop over each other), joined by a green glue bar or a red dashed ✗ link. */
const Pair: React.FC<{ names: [string, string]; kf: KF; y: number; n?: number; swaps?: number[]; gap?: number; bar?: 'glue' | 'bad' | 'none'; start?: number; end?: number; drop?: boolean; pulse?: number }> = ({
  names, kf, y, n = 5, swaps = [], gap = 1, bar = 'glue', start = 0, end = INF, drop = false, pulse = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pos = posAt(kf, f);
  const cnt = swaps.filter((s) => f >= s).length;
  const last = swaps[cnt - 1];
  const prog = cnt > 0 ? ease(f, last, 10) : 1;
  const prev = cnt > 0 ? (cnt - 1) % 2 : 0;
  const cur = cnt % 2;
  const a = prev + (cur - prev) * prog;
  const bob = Math.sin(Math.PI * prog) * 46 * (cnt > 0 && prog < 1 ? 1 : 0);
  const cy = y + CH / 2 + (drop ? -(1 - ease(f, start, 14)) * 170 : 0);
  const xa = cxOf(pos + a * gap, n);
  const xb = cxOf(pos + (1 - a) * gap, n);
  const xl = cxOf(pos, n);
  const xr = cxOf(pos + gap, n);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {bar === 'glue' && <div style={{ position: 'absolute', left: xl - TW / 2, top: cy + TH / 2 - 6 + (drop ? 0 : 0), width: xr - xl + TW, height: 20, borderRadius: 10, background: GRN, boxShadow: '0 3px 8px rgba(12,194,129,0.4)' }} />}
      {bar === 'bad' && (
        <>
          <div style={{ position: 'absolute', left: xl + TW / 2 - 6, top: cy - 5, width: xr - xl - TW + 12, height: 0, borderTop: `10px dashed ${RED}` }} />
          <div style={{ position: 'absolute', left: (xl + xr) / 2 - 32, top: cy - 32, width: 64, height: 64, borderRadius: '50%', background: RED, color: "#fff", fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</div>
        </>
      )}
      <Tok name={names[0]} cx={xa} cy={cy} dy={-bob} start={start} pulse={pulse} />
      <Tok name={names[1]} cx={xb} cy={cy} dy={bob} start={start} pulse={pulse} />
    </div>
  );
};

/** Curved "touching pair" arc over chairs i and i+1. */
const Arc: React.FC<{ i: number; n?: number; y: number; start: number; end?: number; color?: string }> = ({ i, n = 5, y, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = cxOf(i, n), x2 = cxOf(i + 1, n);
  const p = ease(f, start, 14);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={`M ${x1} ${y - 6} Q ${(x1 + x2) / 2} ${y - 96} ${x2} ${y - 6}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};

/** Bracket under chairs i..j. */
const Brace: React.FC<{ i: number; j: number; n?: number; y: number; start: number; end?: number; color?: string }> = ({ i, j, n = 5, y, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = cxOf(i, n) - CW / 2, x2 = cxOf(j, n) + CW / 2;
  const p = ease(f, start, 14);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: (1 - ease(f, end - 7, 7)) }}>
      <path d={`M ${x1} ${y} L ${x1} ${y + 22} L ${x1 + (x2 - x1) * p} ${y + 22} L ${x1 + (x2 - x1) * p} ${y}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- cards (Solution 2: pieces in a line) ----------
const PW = 190, PH = 118;
const PC: React.FC<{ name: string; kf: KF; y: number; start: number; end?: number; swaps?: number[]; dx?: number }> = ({ name, kf, y, start, end = INF, swaps = [], dx = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let k = -1;
  for (let i = 0; i < kf.length; i++) if (kf[i][0] <= f) k = i;
  const x = k < 0 ? kf[0][1] : k === 0 ? kf[0][1] : kf[k - 1][1] + (kf[k][1] - kf[k - 1][1]) * ease(f, kf[k][0], 16);
  const cnt = swaps.filter((s) => f >= s).length;
  const prog = cnt > 0 ? ease(f, swaps[cnt - 1], 12) : 1;
  const prev = cnt > 0 ? (cnt - 1) % 2 : 0;
  const cur = cnt % 2;
  const off = (prev + (cur - prev) * prog) * dx;
  const bob = Math.sin(Math.PI * prog) * 40 * (cnt > 0 && prog < 1 ? 1 : 0) * (dx > 0 ? -1 : 1);
  return (
    <div style={{ position: 'absolute', left: x + off - PW / 2, top: y + bob, width: PW, height: PH, borderRadius: 28, background: colOf(name), color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 5px 14px rgba(30,40,80,0.22)', transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {name}
    </div>
  );
};
const Block: React.FC<{ cx: number | KF; y: number; start: number; color: string; end?: number }> = ({ cx, y, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let x: number;
  if (typeof cx === 'number') x = cx;
  else {
    let k = -1;
    for (let i = 0; i < cx.length; i++) if (cx[i][0] <= f) k = i;
    x = k <= 0 ? cx[0][1] : cx[k - 1][1] + (cx[k][1] - cx[k - 1][1]) * ease(f, cx[k][0], 16);
  }
  return <div style={{ position: 'absolute', left: x - (2 * PW + 40) / 2, top: y - 14, width: 2 * PW + 40, height: PH + 28, boxSizing: 'border-box', border: `10px solid ${color}`, borderRadius: 40, background: color === GRN ? 'rgba(12,194,129,0.10)' : 'rgba(123,97,255,0.10)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; value: string; from: number; to: number; numAt: number; why: string; whyAt: number; h?: number; children?: React.ReactNode }> = ({ letter, value, from, to, numAt, why, whyAt, h = 250, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1680, height: h, boxSizing: 'border-box', background: '#fff', border: `7px solid ${RED}`, borderRadius: 34, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 160, top: 190, width: 250, height: 170, borderRadius: 30, background: RED, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, lineHeight: 1.05 }}>
        <div style={{ fontSize: 56 }}>{letter}</div>
        <div style={{ fontSize: 72, opacity: ease(f, numAt, 8) }}>{value}</div>
      </div>
      <div style={{ position: 'absolute', left: 450, top: 170, width: 1300, fontSize: 56, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, whyAt, 10), color: C.ink }}>{why}</div>
      {children}
    </div>
  );
};

// ---------- this video ----------
const CHOICES = ['12', '24', '36', '48', '72'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulse?: number; greenAt?: number; start?: number; end?: number; center?: boolean }> = ({ x, y, size, pulse = INF, greenAt = INF, start = 0, end = INF, center = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const p = pulse < INF ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28))) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, transform: center ? 'translateX(-50%)' : undefined, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {CHOICES.map((c, i) => {
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, color: string | undefined, ch: React.ReactNode) => (on >= INF ? <span>{ch}</span> : <Mk on={on} color={color}>{ch}</Mk>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      Ali, Bea, Cal, Dev and Eva sit in a row of five seats. {mk(m1, undefined, 'Cal sits in one of the two end seats')}. Ali and Bea {mk(m2, 'rgba(239,67,67,0.22)', 'do not')} sit next to each other. How many seatings are possible?
    </div>
  );
};

/** Arc over seats a..b (any span), higher for a longer span. */
const ArcAB: React.FC<{ a: number; b: number; n?: number; y: number; start: number; end?: number; color?: string; down?: boolean }> = ({ a, b, n = 5, y, start, end = INF, color = OK, down = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = cxOf(a, n), x2 = cxOf(b, n);
  const h = down ? 60 : 70 + 55 * (b - a);
  const y0 = down ? y + CH + 70 : y - 6;
  const sg = down ? -1 : 1;
  const p = ease(f, start, 14);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={`M ${x1} ${y0} Q ${(x1 + x2) / 2} ${y0 - sg * h * 2} ${x2} ${y0}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};


const SEAT_ORDER = ['Cal', 'Ali', 'Dev', 'Bea', 'Eva']; // a valid seating (Cal at an end, Ali and Bea apart)
const Seated: React.FC<{ y: number; start: number; names?: string[]; n?: number; stagger?: number; pulseAB?: number }> = ({ y, start, names = SEAT_ORDER, n = 5, stagger = 5, pulseAB = INF }) => (
  <>
    {names.map((nm, i) => (
      <Tok key={nm} name={nm} cx={cxOf(i, n)} cy={y + CH / 2} start={start + i * stagger} pulse={nm === 'Ali' || nm === 'Bea' ? pulseAB : INF} />
    ))}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const y = 520;
  return (
    <>
      <Chairs y={y} />
      <Pair names={['Ali', 'Bea']} kf={[[0, 1]]} y={y - 250} gap={2} bar="bad" start={2} />
      <Chip x={960} y={690} center start={at(scene, 0, 0.5)} color={RED} soft size={56}>Keep a gap between them!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 540;
  const mCal = at(scene, 2, 0.1);
  const mNot = at(scene, 2, 0.6);
  const t1 = at(scene, 1, 0.45);
  return (
    <>
      <QCard w={1800} sz={50} y={130} m1={mCal} m2={mNot} />
      <ChoiceRow x={960} y={430} size={54} center pulse={at(scene, 3, 0.5)} />
      <Chairs y={y} hl={[{ i: 0, start: mCal }, { i: 4, start: mCal }]} />
      <Seated y={y} start={t1} pulseAB={mNot} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.3), b = at(scene, 0, 0.62), c = at(scene, 1, 0.1);
  const mini = (x: number, i: number, hl: boolean, st: number) => (
    <div key={`${x}${i}`} style={{ position: 'absolute', left: x + i * 110, top: 360, width: 96, height: 76, boxSizing: 'border-box', background: hl ? 'rgba(123,97,255,0.18)' : '#eef0f3', border: `5px solid ${hl ? VIO : '#aab2bd'}`, borderRadius: 18, opacity: ease(f, st, 10) }} />
  );
  return (
    <>
      <Chip x={120} y={200} start={a} color={CAL} soft size={52}>Cal: an end seat</Chip>
      {[0, 1, 2, 3, 4].map((i) => mini(130, i, i === 0 || i === 4, a))}
      <Chip x={900} y={200} start={b} color={RED} soft size={52}>Ali and Bea: not side by side</Chip>
      {[0, 1, 2, 3, 4].map((i) => mini(1000, i, false, b))}
      <Tok name="Ali" cx={1000 + 48} cy={398} start={b} scale={0.5} />
      <Tok name="Bea" cx={1000 + 48 + 110} cy={398} start={b + 4} scale={0.5} />
      {f >= b + 14 && <Label x={1000 + 48 + 55} y={450} start={b + 14} size={48} color={RED} weight={900}>✗ touching</Label>}
      <Tok name="Dev" cx={760} cy={640} start={c} />
      <Tok name="Eva" cx={960} cy={640} start={c + 6} />
      <Chip x={1160} y={608} start={c + 14} color={GRN} soft size={52}>no rules</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} sz={48} y={150} />
    <ChoiceRow x={60} y={510} size={48} />
    <Chairs y={680} />
    <Seated y={680} start={0} stagger={0} />
    <Countdown scene={scene} seconds={5} x={1640} y={400} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Cal1: SceneComponent = ({ scene }) => {
  const y = 400;
  const L1 = at(scene, 1);
  return (
    <>
      <Chairs y={y} hl={[{ i: 0, start: at(scene, 0, 0.5), end: L1, color: CAL }, { i: 4, start: at(scene, 0, 0.5), end: L1, color: CAL }]} />
      <Tok name="Cal" cx={cxOf(2)} cy={y - 110} start={at(scene, 0, 0.25)} end={L1 + 8} />
      <Label x={cxOf(2)} y={y - 270} start={at(scene, 0, 0.5)} end={L1} size={56} color={CAL} weight={900}>2 seats to pick from</Label>
      <Tok name="Cal" cx={cxOf(0)} cy={y + CH / 2} start={L1 + 4} />
      <Brace i={1} j={4} y={y + CH + 10} start={at(scene, 1, 0.5)} />
      <Label x={(cxOf(1) + cxOf(4)) / 2} y={y + CH + 50} start={at(scene, 1, 0.55)} size={52} color={VIO} weight={900}>4 seats left, in one run</Label>
    </>
  );
};

const Pairs1: SceneComponent = ({ scene }) => {
  const y = 400;
  const L2 = at(scene, 2);
  const g = [at(scene, 1, 0.12), at(scene, 1, 0.3), at(scene, 1, 0.47)];
  const r = at(scene, 1, 0.72);
  const sw = at(scene, 2, 0.62);
  return (
    <>
      <Chairs y={y} nums={at(scene, 0, 0.45)} numFrom={1} />
      <Tok name="Cal" cx={cxOf(0)} cy={y + CH / 2} />
      <ArcAB a={1} b={3} y={y} start={g[0]} end={L2} />
      <ArcAB a={1} b={4} y={y} start={g[1]} end={L2} />
      <ArcAB a={2} b={4} y={y} start={g[2]} end={L2} />
      {[1, 2, 3].map((i, k) => <ArcAB key={i} a={i} b={i + 1} y={y} start={r + k * 6} end={L2} color={RED} down />)}
      <Label x={cxOf(2.5)} y={y + CH + 140} start={r + 10} end={L2} size={48} color={RED} weight={900}>touch ✗</Label>
      <Chip x={cxOf(2.5)} y={150} center start={L2} color={OK} soft size={56}>3 pairs of seats</Chip>
      <Pair names={['Ali', 'Bea']} kf={[[0, 1]]} y={y} gap={2} bar="none" start={L2 + 4} swaps={[sw]} />
      <EqSplit x={960} y={720} center size={72} parts={[[T`3`, at(scene, 2, 0.6)], [T`{}\times 2`, at(scene, 2, 0.75)], [T`{}= 6`, at(scene, 2, 0.9)]]} />
    </>
  );
};

const Rest1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y1 = 190, y2 = 520;
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const end = at(scene, 3, 0.55);
  const e = [at(scene, 0, 0.62), at(scene, 0, 0.72), at(scene, 0, 0.86)];
  return (
    <>
      <Chairs y={y1} />
      <Tok name="Cal" cx={cxOf(0)} cy={y1 + CH / 2} />
      <Pair names={['Ali', 'Bea']} kf={[[0, 1]]} y={y1} gap={2} bar="none" />
      <Pair names={['Dev', 'Eva']} kf={[[0, 2]]} y={y1} gap={2} bar="none" drop start={at(scene, 0, 0.1)} swaps={[at(scene, 0, 0.4)]} />
      <EqSplit x={960} y={375} center size={64} end={L1} parts={[[T`6`, e[0]], [T`{}\times 2`, e[1]], [T`{}= 12`, e[2]]]} />
      <Label x={150} y={y1 + 50} start={at(scene, 0, 0.05)} size={48} color={CAL} weight={900} center={false}>Cal left</Label>
      <Label x={1510} y={y1 + 25} start={at(scene, 0, 0.9)} size={80} color={OK} weight={900} center={false}>12</Label>
      <Win from={L1} to={INF}><Chairs y={y2} /></Win>
      {f >= L1 - 1 && (
        <>
          <Label x={150} y={y2 + 50} start={L1} size={48} color={CAL} weight={900} center={false}>Cal right</Label>
          <Tok name="Cal" cx={cxOf(4)} cy={y2 + CH / 2} start={L1} />
          <Pair names={['Ali', 'Bea']} kf={[[0, 0]]} y={y2} gap={2} bar="none" start={L1 + 6} />
          <Pair names={['Dev', 'Eva']} kf={[[0, 1]]} y={y2} gap={2} bar="none" start={L1 + 10} swaps={[at(scene, 1, 0.5)]} />
          <Label x={1510} y={y2 + 25} start={at(scene, 1, 0.8)} size={80} color={OK} weight={900} center={false}>12</Label>
        </>
      )}
      <Eq x={960} y={720} center start={L2} end={L3} size={72} tex={T`12 + 12 = ?`} />
      <Eq x={960} y={720} center start={L3} size={72} tex={T`12 + 12 = \textcolor{#21c45d}{24}`} />
      <Badge x={1740} y={380} value="24" start={end} />
      <Confetti x={1740} y={380} start={end} seed={5} />
      <Chip x={1760} y={720} center start={end + 6} color={OK} size={44}>Choice B ✓</Chip>
      <Chime start={at(scene, 3, 0.93)} />
    </>
  );
};

// ---------- solution 2 ----------
const All2: SceneComponent = ({ scene }) => {
  const y = 300;
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const e = [0.2, 0.4, 0.6, 0.75, 0.9].map((t) => at(scene, 1, t));
  return (
    <>
      <Chairs y={y} />
      <Tok name="Cal" cx={cxOf(0)} cy={y + CH / 2} />
      <Chip x={960} y={150} center start={at(scene, 0, 0.3)} end={at(scene, 0, 0.85)} color={RED} soft size={50}>Ali and Bea: not side by side</Chip>
      {['Ali', 'Bea', 'Dev', 'Eva'].map((nm, i) => <Tok key={nm} name={nm} cx={cxOf(i + 1)} cy={y + CH / 2} start={L1 + 4 + i * 6} />)}
      <EqSplit x={960} y={520} center size={72} parts={[[T`4`, e[0]], [T`{}\times 3`, e[1]], [T`{}\times 2`, e[2]], [T`{}\times 1`, e[3]], [T`{}= 24`, e[4]]]} />
      <Chip x={1400} y={520} start={at(scene, 2, 0.25)} color={VIO} size={52}>just luck</Chip>
      <Label x={960} y={650} start={at(scene, 2, 0.55)} size={52} color={RED} weight={900}>Still unused: Ali and Bea's rule</Label>
      <Label x={960} y={725} start={at(scene, 2, 0.8)} size={52} color={RED} weight={900}>Still unused: the other end</Label>
    </>
  );
};

const Bad2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const py = 215;
  const L = (i: number, t = 0) => at(scene, i, t);
  const L5 = L(5);
  const end4 = L(4, 0.55);
  const flip = L(2, 0.4);
  const t = (i: number, ...ts: number[]) => ts.map((x) => L(i, x));
  const e1 = t(1, 0.45, 0.6, 0.75, 0.9);
  const e2 = t(2, 0.55, 0.7, 0.9);
  const e3 = t(3, 0.1, 0.25, 0.4);
  const e4 = t(3, 0.62, 0.8);
  const bx = 700;
  return (
    <>
      <Win from={0} to={L5}>
        <Block cx={bx} y={py} start={L(0, 0.5)} color={GRN} />
        <PC name="Ali" kf={[[0, bx - 95]]} y={py} start={L(0, 0.4)} swaps={[flip]} dx={190} />
        <PC name="Bea" kf={[[0, bx + 95]]} y={py} start={L(0, 0.4) + 4} swaps={[flip]} dx={-190} />
        <PC name="Dev" kf={[[0, 1130]]} y={py} start={L(1, 0.15)} />
        <PC name="Eva" kf={[[0, 1370]]} y={py} start={L(1, 0.15) + 6} />
        <EqSplit x={140} y={400} size={64} parts={[[T`3`, e1[0]], [T`{}\times 2`, e1[1]], [T`{}\times 1`, e1[2]], [T`{}= 6`, e1[3]]]} />
        <EqSplit x={140} y={500} size={64} color={RED} parts={[[T`6`, e2[0]], [T`{}\times 2`, e2[1]], [T`{}= 12`, e2[2]]]} />
        {f >= L(2, 0.55) - 30 && <Label x={900} y={512} start={L(2, 0.55)} size={50} color={RED} weight={900} center={false}>12 bad seatings</Label>}
        <EqSplit x={140} y={600} size={64} parts={[[T`24`, e3[0]], [T`{}- 12`, e3[1]], [T`{}= 12`, e3[2]]]} />
        <EqSplit x={140} y={700} size={72} end={L(4)} parts={[[T`2`, e4[0]], [T`{}\times 12`, e4[1]], [T`{}= ?`, e4[1] + 14]]} />
        <Eq x={140} y={700} start={L(4)} size={72} tex={T`2 \times 12 = \textcolor{#21c45d}{24}`} />
        <Badge x={1550} y={600} value="24" start={end4} />
        <Confetti x={1550} y={600} start={end4} seed={3} />
        <Chime start={L(4, 0.93)} />
      </Win>
      {f >= L5 - 2 && (
        <div style={{ position: 'absolute', left: 260, top: 330, width: 1400, boxSizing: 'border-box', background: '#fff', border: `7px solid ${VIO}`, borderRadius: 34, padding: '24px 40px', fontSize: 62, fontWeight: 800, lineHeight: 1.25, textAlign: 'center', opacity: ease(f, L5, 10) }}>
          Long row, too many seat pairs to list? Count the bad seatings, then subtract.
        </div>
      )}
    </>
  );
};

// ---------- traps ----------
const MiniRow: React.FC<{ x: number; y: number; calAt: number; start: number; label: string; num: string; numAt: number }> = ({ x, y, calAt, start, label, num, numAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: x - 330, top: y + 4, fontSize: 48, fontWeight: 800, color: CAL, whiteSpace: 'nowrap' }}>{label}</div>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * 110, top: y, width: 96, height: 76, boxSizing: 'border-box', background: i === calAt ? CAL : '#eef0f3', border: `5px solid ${i === calAt ? CAL : '#aab2bd'}`, borderRadius: 18, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i === calAt ? 'Cal' : ''}</div>
      ))}
      <div style={{ position: 'absolute', left: x + 580, top: y - 6, fontSize: 64, fontWeight: 900, color: RED, opacity: ease(f, numAt, 8) }}>{num} bad</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowY = 520;
  const bw = 1200;
  return (
    <>
      <TrapCard letter="A" value="12" from={0} to={L(1)} numAt={L(0, 0.3)} why="Only one end for Cal. He can sit at either end." whyAt={L(0, 0.35)}>
        <Chairs y={rowY} hl={[{ i: 4, start: L(0, 0.65), color: CAL }]} />
        <Tok name="Cal" cx={cxOf(0)} cy={rowY + CH / 2} start={L(0, 0.4)} />
        <Label x={cxOf(4)} y={rowY + CH + 40} start={L(0, 0.7)} size={52} color={CAL} weight={900}>this end too!</Label>
      </TrapCard>
      <TrapCard letter="D" value="48" from={L(1)} to={L(2)} numAt={L(1, 0.3)} why="Forgets the rule about Ali and Bea." whyAt={L(1, 0.3)} h={250}>
        <Chip x={960} y={520} center start={L(1, 0.3)} color={RED} soft size={56}>Ali and Bea: not side by side</Chip>
        <div style={{ position: 'absolute', left: 360, top: 565, width: 1200, height: 8, background: RED, opacity: ease(f, L(1, 0.4), 10), transform: 'rotate(-2deg)' }} />
        <EqSplit x={960} y={680} center size={72} color={RED} parts={[[T`2`, L(1, 0.65)], [T`{}\times 24`, L(1, 0.78)], [T`{}= 48`, L(1, 0.92)]]} />
      </TrapCard>
      <TrapCard letter="C" value="36" from={L(2)} to={L(4)} numAt={L(2, 0.3)} why="48 minus 12: only one end's bad seatings." whyAt={L(2, 0.4)} h={250}>
        <Win from={L(2)} to={L(3)}>
          <EqSplit x={960} y={560} center size={80} color={RED} parts={[[T`48`, L(2, 0.5)], [T`{}- 12`, L(2, 0.65)], [T`{}= 36`, L(2, 0.85)]]} />
        </Win>
        <MiniRow x={560} y={470} calAt={0} start={L(3, 0.15)} label="Cal left" num="12" numAt={L(3, 0.25)} />
        <MiniRow x={560} y={580} calAt={4} start={L(3, 0.4)} label="Cal right" num="12" numAt={L(3, 0.5)} />
        <EqSplit x={960} y={700} center size={72} parts={[[T`48`, L(3, 0.56)], [T`{}- 12`, L(3, 0.62)], [T`{}- 12`, L(3, 0.72)], [T`{}= \textcolor{#21c45d}{24}`, L(3, 0.77)]]} />
      </TrapCard>
      <TrapCard letter="E" value="72" from={L(4)} to={INF} numAt={L(4, 0.3)} why="Forgets the rule about Cal." whyAt={L(4, 0.35)} h={250}>
        <Win from={L(4)} to={L(5)}>
          <Chairs y={480} />
          <Tok name="Cal" cx={cxOf(2)} cy={480 + CH / 2} start={L(4, 0.5)} />
          <Label x={960} y={660} start={L(4, 0.6)} size={56} color={RED} weight={900}>✗ Cal in the middle seat</Label>
        </Win>
        <Win from={L(5)} to={INF}>
          <Label x={960} y={418} start={L(5, 0.1)} size={46} color={C.muted} weight={800}>5 × 4 × 3 × 2 × 1 = 120</Label>
          <EqSplit x={960} y={470} center size={72} parts={[[T`120`, L(5, 0.2)], [T`{}- 48`, L(5, 0.55)], [T`{}= 72`, L(5, 0.85)]]} />
          <div style={{ position: 'absolute', left: 960 - bw / 2, top: 620, width: bw * 0.4, height: 90, background: RED, borderRadius: '24px 0 0 24px', opacity: ease(f, L(5, 0.35), 10), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900 }}>48</div>
          <div style={{ position: 'absolute', left: 960 - bw / 2 + bw * 0.4, top: 620, width: bw * 0.6, height: 90, background: VIO, borderRadius: '0 24px 24px 0', opacity: ease(f, L(5, 0.35), 10), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900 }}>72</div>
          <Label x={960 - bw / 2 + bw * 0.2} y={725} start={L(5, 0.4)} size={44} color={RED} weight={800}>Ali next to Bea: 24 × 2</Label>
          <Label x={960 - bw / 2 + bw * 0.7} y={725} start={L(5, 0.7)} size={44} color={VIO} weight={800}>the rest</Label>
        </Win>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const SIX = ['Cal', 'Ali', 'Dev', 'Bea', 'Eva'];
const Variant: SceneComponent = ({ scene }) => {
  const y = 420;
  const fay = at(scene, 0, 0.35);
  const r = at(scene, 1, 0.1);
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Label x={960} y={270} start={at(scene, 0, 0.45)} size={64} weight={900}>6 friends, 6 seats</Label>
      <Chairs n={6} y={y} />
      {SIX.map((nm, i) => <Tok key={nm} name={nm} cx={cxOf(i, 6)} cy={y + CH / 2} start={i * 4} />)}
      <Tok name="Fay" cx={cxOf(5, 6)} cy={y + CH / 2} start={fay} />
      <Chip x={cxOf(5, 6) - 60} y={y - 74} start={fay + 8} color={C.amber} size={48}>new</Chip>
      <Chip x={620} y={690} center start={r} color={CAL} soft size={52}>Cal: an end seat</Chip>
      <Chip x={1300} y={690} center start={r + 12} color={RED} soft size={52}>Ali, Bea: apart ✗</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const y = 660;
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 250, width: 1250, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        6 friends in a row of 6 seats. Cal takes an end seat; Ali and Bea sit apart. How many seatings?
      </div>
      <Chairs n={6} y={y} />
      {[...SIX, 'Fay'].map((nm, i) => <Tok key={nm} name={nm} cx={cxOf(i, 6)} cy={y + CH / 2} />)}
      <Countdown scene={scene} seconds={5} x={1640} y={400} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(3, 0.55);
  const e1 = [0.2, 0.35, 0.5, 0.65, 0.8, 0.9].map((t) => L(0, t));
  const e2 = [L(1, 0.35), L(1, 0.7), L(1, 0.9)];
  const e3 = [L(2, 0.1), L(2, 0.25), L(2, 0.4)];
  const e4 = [L(2, 0.7), L(2, 0.85)];
  const y = 190;
  return (
    <>
      <Chairs n={6} y={y} hl={[{ i: 0, start: L(2, 0.5), color: CAL }, { i: 5, start: L(2, 0.5), color: CAL }]} />
      <Tok name="Cal" cx={cxOf(0, 6)} cy={y + CH / 2} />
      <Brace i={1} j={5} n={6} y={y + CH + 10} start={L(0, 0.1)} />
      <EqSplit x={140} y={410} size={64} parts={[[T`5`, e1[0]], [T`{}\times 4`, e1[1]], [T`{}\times 3`, e1[2]], [T`{}\times 2`, e1[3]], [T`{}\times 1`, e1[4]], [T`{}= 120`, e1[5]]]} />
      <Label x={140} y={495} start={L(1, 0.1)} size={44} color={C.muted} weight={700} center={false}>4 pieces: block, Dev, Eva, Fay</Label>
      <EqSplit x={140} y={545} size={64} color={RED} parts={[[T`24`, e2[0]], [T`{}\times 2`, e2[1]], [T`{}= 48`, e2[2]]]} />
      <EqSplit x={140} y={640} size={64} parts={[[T`120`, e3[0]], [T`{}- 48`, e3[1]], [T`{}= 72`, e3[2]]]} />
      <EqSplit x={140} y={735} size={64} end={L(3)} parts={[[T`2`, e4[0]], [T`{}\times 72`, e4[1]], [T`{}= ?`, e4[1] + 14]]} />
      <Eq x={140} y={735} start={L(3)} size={64} tex={T`2 \times 72 = \textcolor{#21c45d}{144}`} />
      <Badge x={1600} y={600} value="144" start={end} />
      <Confetti x={1600} y={600} start={end} seed={9} />
      <Chime start={L(3, 0.93)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const a = at(scene, 0, 0.3), b = at(scene, 0, 0.6);
  const c = at(scene, 1, 0.2), d = at(scene, 1, 0.55);
  const bw = 1400;
  return (
    <>
      <Win from={0} to={L1}>
        <Label x={960} y={190} start={a} size={66} weight={900} color={CAL}>Seat the pickiest first.</Label>
        <PC name="Cal" kf={[[0, 700]]} y={330} start={a} />
        <Label x={960} y={470} start={b} size={66} weight={900} color={GRN}>Then the next pickiest.</Label>
        <PC name="Ali" kf={[[0, 700]]} y={600} start={b} />
        <PC name="Bea" kf={[[0, 1220]]} y={600} start={b + 6} />
        <Label x={960} y={620} start={b + 12} size={64} color={RED} weight={900}>apart</Label>
      </Win>
      {f >= L1 - 2 && f < L2 + 20 && (
        <>
          <Label x={960} y={220} start={c} end={L2} size={64} weight={900} color={VIO}>Count them all, then subtract.</Label>
          <div style={{ position: 'absolute', left: 960 - bw / 2, top: 420, width: bw * 0.7, height: 100, background: VIO, borderRadius: '24px 0 0 24px', opacity: ease(f, c, 10) * (1 - ease(f, L2 - 7, 7)), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 900 }}>all the seatings</div>
          <div style={{ position: 'absolute', left: 960 - bw / 2 + bw * 0.7, top: 420, width: bw * 0.3, height: 100, background: RED, borderRadius: '0 24px 24px 0', opacity: ease(f, d, 10) * (1 - ease(f, L2 - 7, 7)), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 44, fontWeight: 900 }}>rule breakers</div>
        </>
      )}
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the show!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-cal': Cal1,
  'sol1-pairs': Pairs1,
  'sol1-rest': Rest1,
  'sol2-all': All2,
  'sol2-bad': Bad2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): empty seats, Ali and Bea apart (red bar), Cal pointing at both ends. No answer.
export const Thumb: React.FC = () => {
  const cw = 130, gap = 10, th = 100;
  const x = (i: number) => i * (cw + gap);
  const W = 5 * cw + 4 * gap;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Keep Them', <span key="u" style={{ color: RED }}>Apart!</span>]}>
      <div style={{ position: 'relative', width: W, height: 460 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: 'absolute', left: x(i), top: 250, width: cw, height: 120, boxSizing: 'border-box', background: '#eef0f3', border: '5px solid #aab2bd', borderBottomWidth: 11, borderRadius: 22 }} />
        ))}
        <div style={{ position: 'absolute', left: x(2) + (cw - th) / 2, top: 10, width: th, height: th, borderRadius: '50%', background: CAL, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900 }}>Cal</div>
        <svg width={W} height={460} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${x(2) + cw / 2 - 60} 70 L ${x(0) + cw / 2} 215`} stroke={CAL} strokeWidth={12} strokeLinecap="round" fill="none" />
          <path d={`M ${x(2) + cw / 2 + 60} 70 L ${x(4) + cw / 2} 215`} stroke={CAL} strokeWidth={12} strokeLinecap="round" fill="none" />
        </svg>
        <div style={{ position: 'absolute', left: x(1) + 5, top: 330, width: th, height: th, borderRadius: '50%', background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900 }}>Ali</div>
        <div style={{ position: 'absolute', left: x(3) + 25, top: 330, width: th, height: th, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900 }}>Bea</div>
        <div style={{ position: 'absolute', left: x(1) + 5 + th + 6, top: 372, width: x(3) + 25 - (x(1) + 5 + th) - 12, height: 16, borderRadius: 8, background: RED }} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate;
void clamp;
void W;
