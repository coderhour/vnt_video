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

export const SLUG = '2026-12-14-matching-red-counts';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const ERR = C.red;
const RED_D = '#e5484d';
const BLU = '#3b82f6';
const MET = '#8d9ab3';
const ANN = '#ffc27a';
const BEN = '#86d9b6';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase (whitespace-separated words, as in words.json) in line i. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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

const W = (t: string) => <span>{t}</span>;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const N = (t: string | number) => <span style={{ fontSize: 64, fontWeight: 800 }}>{t}</span>;

// ---------- generic building blocks ----------
const EqSplit: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF, gap = 12,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : C.ink }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = 0, end = INF, color = ERR }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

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

/** A red cross glyph. */
const Cross: React.FC<{ x: number; y: number; start: number; size?: number; end?: number }> = ({ x, y, start, size = 72, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, lineHeight: `${size}px`, textAlign: 'center', fontSize: size, fontWeight: 900, color: ERR, transform: `scale(${Math.min(1.1, pop(f, start))})` }}>✗</div>;
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color?: string; end?: number }> = ({ x1, y1, x2, y2, start, color = MET, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 18);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (r: number) => ex + Math.cos(a + r) * -34, hy = (r: number) => ey + Math.sin(a + r) * -34;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={10} strokeLinecap="round" />
      <polygon points={`${ex},${ey} ${hx(0.5)},${hy(0.5)} ${hx(-0.5)},${hy(-0.5)}`} fill={color} />
    </svg>
  );
};

// ---------- marbles, trays, kids, bag ----------
type K = 'R' | 'B' | 'Q' | 'E';
const RIM: Record<string, string> = { R: '#a82a30', B: '#1f55b8' };
const HI: Record<string, string> = { R: '#ff8a8e', B: '#8ab8ff' };
const BASE: Record<string, string> = { R: RED_D, B: BLU };

const Disc: React.FC<{ cx: number; cy: number; d: number; k: K; start?: number; end?: number; label?: string | number; labelAt?: number; ring?: boolean; ringAt?: number; dimAt?: number; from?: [number, number]; go?: number; dur?: number; flick?: [number, number]; inv?: boolean }> = ({
  cx, cy, d, k, start = -999, end = INF, label, labelAt = -999, ring = false, ringAt = 0, dimAt, from, go, dur = 18, flick, inv,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let kk: K = k;
  if (flick && f >= flick[0] && f < flick[1]) kk = (Math.floor((f - flick[0]) / 9) % 2 === 0) !== !!inv ? 'B' : 'R';
  const mv = from ? ease(f, go ?? start, dur) : 1;
  const x = from ? from[0] + (cx - from[0]) * mv : cx;
  const y = from ? from[1] + (cy - from[1]) * mv : cy;
  const sc = from ? 1 : Math.min(1, pop(f, start));
  const dim = dimAt === undefined ? 1 : 1 - 0.72 * ease(f, dimAt, 10);
  const op = ease(f, start, 6) * (end < INF ? 1 - ease(f, end - 6, 6) : 1) * dim;
  const bw = Math.max(3, Math.round(d * 0.06));
  const style: React.CSSProperties =
    kk === 'E'
      ? { background: 'transparent', border: `${bw}px dashed #aab0c2` }
      : kk === 'Q'
      ? { background: '#a9b0c2', border: `${bw}px solid #8c94a9`, color: '#fff', fontSize: 48, fontWeight: 900 }
      : { background: `radial-gradient(circle at 35% 30%, ${HI[kk]}, ${BASE[kk]} 58%)`, border: `${bw}px solid ${RIM[kk]}`, boxShadow: '0 3px 8px rgba(30,40,80,0.22)' };
  const rp = ring ? ease(f, ringAt, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, boxSizing: 'border-box', borderRadius: '50%', opacity: op, transform: `scale(${sc})`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}>
      {kk === 'Q' ? '?' : null}
      {label !== undefined && f >= labelAt && (
        <div style={{ width: d * 0.62, height: d * 0.62, borderRadius: '50%', background: '#fff', color: C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>{label}</div>
      )}
      {ring && rp > 0 && <div style={{ position: 'absolute', inset: -d * 0.16, borderRadius: '50%', border: `${Math.max(5, Math.round(d * 0.08))}px solid ${AMB}`, opacity: rp, transform: `scale(${0.8 + 0.2 * rp})` }} />}
    </div>
  );
};

type Slot = { i?: number; k: K | null; at?: number; end?: number; from?: [number, number]; go?: number; flick?: [number, number]; inv?: boolean; ring?: boolean; ringAt?: number; dimAt?: number };
const gp = (sd: number) => Math.round(sd * 0.22);
const slotXY = (cx: number, top: number, sd: number, i: number): [number, number] => [cx - (2 * sd + 3 * gp(sd)) / 2 + gp(sd) + sd / 2 + i * (sd + gp(sd)), top + gp(sd) + sd / 2];

const Tray: React.FC<{ cx: number; top: number; sd: number; slots: Slot[]; start?: number; end?: number; tone?: string; dashed?: boolean; pulse?: number }> = ({
  cx, top, sd, slots, start = -999, end = INF, tone = '#c9cedb', dashed = false, pulse,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const w = 2 * sd + 3 * gp(sd), h = sd + 2 * gp(sd);
  const p = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 36)));
  return (
    <>
      <div style={{ position: 'absolute', left: cx - w / 2, top, width: w, height: h, boxSizing: 'border-box', borderRadius: 28, background: 'rgba(255,255,255,0.78)', border: `5px ${dashed ? 'dashed' : 'solid'} ${p > 0.05 ? VIO : tone}`,
        opacity: ease(f, start, 8) * (end < INF ? 1 - ease(f, end - 7, 7) : 1), transform: `scale(${1 + 0.07 * p})`, boxShadow: p > 0.05 ? `0 0 ${24 * p}px ${VIO}` : 'none' }} />
      {[0, 1].map((i) => {
        const [x, y] = slotXY(cx, top, sd, i);
        return <Disc key={i} cx={x} cy={y} d={sd} k="E" start={start} end={end} />;
      })}
      {slots.map((s, idx) => {
        const [x, y] = slotXY(cx, top, sd, s.i ?? idx);
        return (
          <div key={idx}>
            {s.k && <Disc cx={x} cy={y} d={sd} k={s.k} start={Math.max(start, s.at ?? start)} end={Math.min(end, s.end ?? INF)} from={s.from} go={s.go} flick={s.flick} inv={s.inv} ring={s.ring} ringAt={s.ringAt} dimAt={s.dimAt} />}
          </div>
        );
      })}
    </>
  );
};

const Avatar: React.FC<{ cx: number; cy: number; d: number; color: string; start?: number }> = ({ cx, cy, d, color, start = -999 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: '50%', background: color, border: '5px solid #333', boxSizing: 'border-box', transform: `scale(${s})` }}>
      <div style={{ position: 'absolute', left: d * 0.27, top: d * 0.34, width: d * 0.1, height: d * 0.12, borderRadius: '50%', background: '#333' }} />
      <div style={{ position: 'absolute', right: d * 0.27, top: d * 0.34, width: d * 0.1, height: d * 0.12, borderRadius: '50%', background: '#333' }} />
      <div style={{ position: 'absolute', left: d * 0.3, top: d * 0.5, width: d * 0.4, height: d * 0.2, borderBottom: '6px solid #333', borderRadius: '0 0 999px 999px' }} />
    </div>
  );
};

const Kid: React.FC<{ name: string; color: string; cx: number; ay: number; ad: number; ly: number; ty: number; sd: number; slots: Slot[]; start?: number; pulse?: number; end?: number }> = ({
  name, color, cx, ay, ad, ly, ty, sd, slots, start = -999, pulse, end = INF,
}) => (
  <>
    <Avatar cx={cx} cy={ay} d={ad} color={color} start={start} />
    <Label x={cx} y={ly} size={52} start={start + 2} end={end} weight={900}>{name}</Label>
    <Tray cx={cx} top={ty} sd={sd} slots={slots} start={start} end={end} pulse={pulse} />
  </>
);

const MIX6: K[] = ['R', 'B', 'R', 'B', 'B', 'R'];
const MIX7: K[] = ['R', 'B', 'B', 'R', 'B', 'B', 'R'];
const Bag: React.FC<{ cx: number; cy: number; w: number; h: number; d: number; kinds: K[]; start?: number; starts?: number[]; goneAt?: Record<number, number>; end?: number }> = ({
  cx, cy, w, h, d, kinds, start = -999, starts, goneAt = {}, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const rows = Math.ceil(kinds.length / 3);
  return (
    <>
      <div style={{ position: 'absolute', left: cx - w * 0.26, top: cy - h / 2, width: w * 0.52, height: 40, boxSizing: 'border-box', borderRadius: 16, background: '#e3c98c', border: '6px solid #333', opacity: ease(f, start, 8) }} />
      <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2 + 26, width: w, height: h - 26, boxSizing: 'border-box', borderRadius: Math.round(w * 0.22), background: '#f7ecd5', border: '6px solid #333', boxShadow: '0 6px 20px rgba(30,40,80,0.10)', opacity: ease(f, start, 8), transform: `scale(${Math.min(1, pop(f, start))})` }} />
      {kinds.map((k, i) => {
        const r = Math.floor(i / 3), c = i % 3;
        const x = cx + (c - 1) * d * 1.16 + (r % 2 ? d * 0.12 : -d * 0.1);
        const y = cy + 22 + (r - (rows - 1) / 2) * d * 1.1;
        return <Disc key={i} cx={x} cy={y} d={d} k={k} start={starts ? starts[i] : start + 4} end={goneAt[i] ?? INF} />;
      })}
    </>
  );
};

// ---------- question card, choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const MAIN_Q = (m: number[]) => (
  <>
    A bag has {mk(m[0], '3 red and 3 blue marbles')}. {mk(m[1], 'Ann draws two marbles at random')}. Then {mk(m[2], 'Ben draws two marbles at random from the four that are left')}. What is the probability that Ann and Ben draw {mk(m[3], 'the same number of red marbles')}?
  </>
);
const VAR_Q = (
  <>A bag has 3 red and 4 blue marbles. Ann draws two marbles at random. Then Ben draws two marbles at random from the five that are left. What is the probability that they draw the same number of red marbles?</>
);
const QBox: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>{children}</div>
  );
};
const CHOICES = [T`\dfrac{1}{3}`, T`\dfrac{9}{25}`, T`\dfrac{2}{5}`, T`\dfrac{1}{2}`, T`\dfrac{3}{5}`];
const ChoiceRow: React.FC<{ pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ display: 'flex', gap: 14, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gs = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 16px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gs)})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

/** The question card, the choice row (optional) and an optional mini figure, as one column. */
const QColumn: React.FC<{ x: number; y: number; w: number; q: React.ReactNode; choices?: boolean; pulses?: number[]; greenAt?: number; mini?: boolean; variant?: boolean }> = ({ x, y, w, q, choices = true, pulses, greenAt, mini = false, variant = false }) => (
  <>
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: 'column', gap: 24 }}>
      <QBox>{q}</QBox>
      {choices && <ChoiceRow pulses={pulses} greenAt={greenAt} />}
    </div>
    {mini && <MiniFigure x={x} y={variant ? 640 : 690} variant={variant} />}
  </>
);
const MiniFigure: React.FC<{ x: number; y: number; variant?: boolean }> = ({ x, y, variant = false }) => {
  const sd = 80;
  const tw = 2 * sd + 3 * gp(sd);
  const q: Slot[] = [{ k: 'Q' }, { k: 'Q' }];
  return (
    <>
      <Tray cx={x + tw / 2} top={y} sd={sd} slots={q} tone={ANN} />
      <Bag cx={x + tw + 130} cy={y + 62} w={200} h={variant ? 150 : 130} d={variant ? 28 : 32} kinds={variant ? MIX7.slice(0, 7) : MIX6} />
      <Tray cx={x + tw + 260 + tw / 2} top={y} sd={sd} slots={q} tone={BEN} />
      {variant && <Label x={x + tw / 2} y={y + 120} size={48} start={0} weight={900}>Ann</Label>}
      {variant && <Label x={x + tw + 260 + tw / 2} y={y + 120} size={48} start={0} weight={900}>Ben</Label>}
    </>
  );
};

// ---------- scenes ----------
const ANN_I = { cx: 330, ay: 290, ad: 180, ly: 395, ty: 470, sd: 110 };
const BEN_I = { cx: 1590, ay: 290, ad: 180, ly: 395, ty: 470, sd: 110 };
const ANN_Q = { cx: 150, ay: 215, ad: 110, ly: 270, ty: 345, sd: 80 };
const BEN_Q = { cx: 650, ay: 215, ad: 110, ly: 270, ty: 345, sd: 80 };
const QQ: Slot[] = [{ k: 'Q' }, { k: 'Q' }];

const IntroExtras: React.FC<{ bars: number; eq: number; pill: number; op?: number }> = ({ bars, eq, pill, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      {[330, 1590].map((x) => (
        <div key={x}>
          <Chip x={x} y={655} center start={pill} color={GRN} soft size={48}>exactly 1 red</Chip>
          <div style={{ position: 'absolute', left: x - 180, top: 770, width: 360 * ease(f, bars, 22), height: 30, borderRadius: 15, background: GRN }} />
        </div>
      ))}
      <Label x={960} y={690} start={eq} size={120} weight={900} color={GRN}>=</Label>
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const bars = wf(scene, 0, 'same'), eq = wf(scene, 0, 'chance'), pill = wf(scene, 0, 'exactly');
  return (
    <>
      <Bag cx={960} cy={430} w={330} h={300} d={70} kinds={MIX6} />
      <Kid name="Ann" color={ANN} {...ANN_I} slots={QQ} />
      <Kid name="Ben" color={BEN} {...BEN_I} slots={QQ} />
      <Label x={330} y={128} start={wf(scene, 0, 'first')} size={52} color={VIO} weight={900}>1st</Label>
      <Label x={1590} y={128} start={wf(scene, 0, 'second')} size={52} color={VIO} weight={900}>2nd</Label>
      <IntroExtras bars={bars} eq={eq} pill={pill} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const m = [wf(scene, 1, 'three'), wf(scene, 1, 'ann'), wf(scene, 2, 'ben'), wf(scene, 3, 'same')];
  const pulses = [wf(scene, 4, 'one'), wf(scene, 4, 'nine'), wf(scene, 4, 'two'), wf(scene, 4, 'one', 0, 0, 1), wf(scene, 4, 'three', 0, 0, 1)];
  const P = (a: typeof ANN_I, b: typeof ANN_Q) => ({ cx: lerp(a.cx, b.cx, k), ay: lerp(a.ay, b.ay, k), ad: lerp(a.ad, b.ad, k), ly: lerp(a.ly, b.ly, k), ty: lerp(a.ty, b.ty, k), sd: lerp(a.sd, b.sd, k) });
  return (
    <>
      <Bag cx={lerp(960, 400, k)} cy={lerp(430, 470, k)} w={lerp(330, 240, k)} h={lerp(300, 220, k)} d={lerp(70, 50, k)} kinds={MIX6} />
      <Kid name="Ann" color={ANN} {...P(ANN_I, ANN_Q)} slots={QQ} pulse={wf(scene, 1, 'ann')} />
      <Kid name="Ben" color={BEN} {...P(BEN_I, BEN_Q)} slots={QQ} pulse={wf(scene, 2, 'ben')} />
      <IntroExtras bars={-99} eq={-99} pill={-99} op={1 - ease(f, 0, 10)} />
      <QColumn x={830} y={125} w={1050} q={MAIN_Q(m)} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const z = wf(scene, 0, 'zero'), o = wf(scene, 0, 'one'), t = wf(scene, 0, 'two');
  const f = useCurrentFrame();
  const rows: [string, K[], number][] = [['0 red', ['B', 'B'], z], ['1 red', ['R', 'B'], o], ['2 red', ['R', 'R'], t]];
  return (
    <>
      <Bag cx={400} cy={470} w={240} h={220} d={50} kinds={MIX6} goneAt={{ 1: wf(scene, 1, 'draw'), 4: wf(scene, 1, 'draw', 0, 6) }} />
      <Kid name="Ann" color={ANN} {...ANN_Q} slots={QQ} />
      <Kid name="Ben" color={BEN} {...BEN_Q} slots={QQ} />
      <Card x={880} y={125} w={980} h={560} color={VIO} start={0} />
      <Label x={1370} y={145} start={4} size={56} weight={900} color={VIO}>What we want</Label>
      <Label x={1190} y={225} start={z} size={48} color={MET}>Ann</Label>
      <Label x={1550} y={225} start={z} size={48} color={MET}>Ben</Label>
      {rows.map(([lab, ks, s], i) => {
        const cy = 360 + i * 110;
        return (
          <div key={i}>
            <Label x={920} y={cy - 30} center={false} start={s} size={48} weight={900}>{lab}</Label>
            {ks.map((kk, j) => (
              <div key={j}>
                <Disc cx={1150 + j * 80} cy={cy} d={64} k={kk} start={s + 4 + j * 4} />
                <Disc cx={1510 + j * 80} cy={cy} d={64} k={kk} start={s + 10 + j * 4} />
              </div>
            ))}
            <Label x={1385} y={cy - 48} start={s + 6} size={72} weight={900} color={GRN}>=</Label>
          </div>
        );
      })}
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wf(scene, 1, 'goes'), 10) }} width={1920} height={1080}>
        <path d="M 150 480 C 170 640, 380 640, 400 590" fill="none" stroke={MET} strokeWidth={10} strokeLinecap="round" strokeDasharray="4 18" />
        <polygon points="400,592 372,606 388,570" fill={MET} />
      </svg>
      <Cross x={275} y={618} start={wf(scene, 1, 'back')} size={96} />
      <Label x={275} y={690} start={wf(scene, 1, 'back')} size={52} color={ERR} weight={900}>no going back</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QColumn x={60} y={125} w={1230} q={MAIN_Q([INF, INF, INF, INF])} mini />
    <Countdown scene={scene} seconds={5} x={1610} y={520} tick={TICK} />
  </>
);

// ---------- solution 1: count every draw ----------
const RX = (i: number) => 585 + 150 * i;
const ROWK: K[] = ['R', 'R', 'R', 'B', 'B', 'B'];
const Count: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const sd = 100;
  const annTop = 380, benTop = 560;
  const annGo = wf(scene, 1, 'pick'), benGo = wf(scene, 2, 'picks');
  const dims2: Record<number, number> = { 1: annGo + 18, 4: annGo + 18, 2: benGo + 18, 5: benGo + 18 };
  const pairA: [number, number][] = [1, 4].map((i) => [RX(i), 240] as [number, number]);
  const pairB: [number, number][] = [2, 5].map((i) => [RX(i), 240] as [number, number]);
  return (
    <>
      {ROWK.map((kk, i) => (
        <Disc key={i} cx={RX(i)} cy={240} d={110} k={kk} start={wf(scene, 0, 'each') + i * 6} label={i + 1} labelAt={wf(scene, 0, 'sticker') + i * 8} dimAt={dims2[i]} />
      ))}
      {/* stickers pop after the plain discs: the label is a second layer */}
      <Tray cx={336} top={annTop} sd={sd} start={L2} slots={[
        { k: ROWK[1], at: annGo, from: pairA[0], go: annGo },
        { k: ROWK[4], at: annGo, from: pairA[1], go: annGo + 4 },
      ]} />
      <Label x={60} y={annTop + 44} center={false} start={L2} size={56} weight={900}>Ann</Label>
      <EqSplit x={560} y={annTop + 28} parts={[[T`(6 \times 5) \div 2 =`, wf(scene, 1, 'six', 0, 0, 1)], [T`15`, wf(scene, 1, 'fifteen')]]} lastColor={GRN} />
      <Chip x={1230} y={annTop + 32} soft color={VIO} start={wf(scene, 1, 'pairs')}>Ann's pairs</Chip>
      <Tray cx={336} top={benTop} sd={sd} start={L3} slots={[
        { k: ROWK[2], at: benGo, from: pairB[0], go: benGo },
        { k: ROWK[5], at: benGo, from: pairB[1], go: benGo + 4 },
      ]} />
      <Label x={60} y={benTop + 44} center={false} start={L3} size={56} weight={900}>Ben</Label>
      <EqSplit x={560} y={benTop + 28} parts={[[T`(4 \times 3) \div 2 =`, wf(scene, 2, 'four', 0, 0, 1)], [T`6`, wf(scene, 2, 'six')]]} lastColor={GRN} />
      <Chip x={1230} y={benTop + 32} soft color={VIO} start={wf(scene, 2, 'pairs')}>Ben's pairs</Chip>
      <EqSplit x={560} y={745} parts={[[T`15 \,\times`, wf(scene, 3, 'fifteen')], [T`6 =`, wf(scene, 3, 'six')], [T`90`, wf(scene, 3, 'ninety')]]} lastColor={VIO} />
      <Chip x={1000} y={750} soft color={GRN} start={wf(scene, 3, 'ways')}>equally likely ways</Chip>
    </>
  );
};

// ---------- solution 1: split by Ann's reds ----------
const RT = (i: number) => 215 + 205 * i;
const RCY = (i: number) => RT(i) + 90;
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const tab = wf(scene, 0, 'split');
  const annD = (i: number, ks: K[], s: number[]) => ks.map((kk, j) => <Disc key={j} cx={288 + j * 90} cy={RCY(i)} d={76} k={kk} start={s[j]} />);
  const benD = (i: number, ks: K[], s: number[], off = 0) => ks.map((kk, j) => <Disc key={j} cx={1040 + (j + off) * 88} cy={RCY(i)} d={76} k={kk} start={s[j]} />);
  const needs = (i: number, kk: K, s: number) => (
    <>
      <Disc cx={1440} cy={RCY(i)} d={76} k={kk} start={s} />
      <Disc cx={1530} cy={RCY(i)} d={76} k="E" start={s + 6} />
    </>
  );
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((j) => <Disc key={j} cx={110 + j * 76} cy={160} d={56} k={ROWK[j]} />)}
      {[0, 1, 2].map((i) => <Card key={i} x={60} y={RT(i)} w={1800} h={180} start={tab} color={i === 1 && f >= wf(scene, 3, 'nine') ? VIO : '#d9dce6'} />)}
      {/* row 0: Ann two blues */}
      <Label x={90} y={RCY(0) - 30} center={false} start={wf(scene, 0, 'case')} weight={900}>0 red</Label>
      {annD(0, ['B', 'B'], [wf(scene, 0, 'blues'), wf(scene, 0, 'blues', 0, 6)])}
      <EqSplit x={440} y={RCY(0) - 40} parts={[[N(3), wf(scene, 0, 'three')], [W('pairs'), wf(scene, 0, 'pairs')]]} />
      <Label x={870} y={RCY(0) - 30} center={false} start={L[1] + 4} weight={900}>Ben:</Label>
      {benD(0, ['R', 'R', 'R', 'B'], [wf(scene, 1, 'three'), wf(scene, 1, 'three', 0, 7), wf(scene, 1, 'reds'), wf(scene, 1, 'blue')])}
      {needs(0, 'B', wf(scene, 1, 'two blues'))}
      <Cross x={1530} y={RCY(0)} start={wf(scene, 1, 'zero')} />
      <EqSplit x={1620} y={RCY(0) - 40} parts={[[N(0), wf(scene, 1, 'zero')], [W('ways'), wf(scene, 1, 'ways')]]} />
      {/* row 1: one of each */}
      <Label x={90} y={RCY(1) - 30} center={false} start={wf(scene, 2, 'one')} weight={900}>1 red</Label>
      {annD(1, ['R', 'B'], [wf(scene, 2, 'each'), wf(scene, 2, 'each', 0, 6)])}
      <EqSplit x={440} y={RCY(1) - 40} parts={[[T`3 \,\times`, wf(scene, 2, 'three')], [T`3 =`, wf(scene, 2, 'three', 0, 0, 1)], [T`9`, wf(scene, 2, 'nine')], [W('pairs'), wf(scene, 2, 'pairs')]]} />
      <Label x={870} y={RCY(1) - 30} center={false} start={L[3]} weight={900}>Ben:</Label>
      {benD(1, ['R', 'R', 'B', 'B'], [wf(scene, 3, 'red'), wf(scene, 3, 'red', 0, 6), wf(scene, 3, 'blue'), wf(scene, 3, 'blue', 0, 6)])}
      <EqSplit x={1400} y={RT(1) + 8} parts={[[T`2 \,\times`, wf(scene, 3, 'two', 0, 0, 2)], [T`2 =`, wf(scene, 3, 'two', 0, 0, 3)], [T`4`, wf(scene, 3, 'four')], [W('mixed'), wf(scene, 3, 'mixed')]]} />
      <div style={{ position: 'absolute', left: 1385, top: RT(1) + 92, width: 440, height: 80, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${VIO}`, background: 'rgba(123,97,255,0.12)', opacity: ease(f, wf(scene, 3, 'nine'), 10) }} />
      <EqSplit x={1410} y={RT(1) + 96} parts={[[T`9 \,\times`, wf(scene, 3, 'nine')], [T`4 =`, wf(scene, 3, 'four', 0, 0, 1)], [T`36`, wf(scene, 3, 'thirty-six')]]} lastColor={VIO} />
      {/* row 2: Ann two reds */}
      <Label x={90} y={RCY(2) - 30} center={false} start={wf(scene, 4, 'three')} weight={900}>2 red</Label>
      {annD(2, ['R', 'R'], [wf(scene, 4, 'reds'), wf(scene, 4, 'reds', 0, 6)])}
      <EqSplit x={440} y={RCY(2) - 40} parts={[[N(3), wf(scene, 4, 'three', 0, 0, 1)], [W('pairs'), wf(scene, 4, 'pairs')]]} />
      <Label x={870} y={RCY(2) - 30} center={false} start={wf(scene, 4, 'one')} weight={900}>Ben:</Label>
      {benD(2, ['R', 'B', 'B', 'B'], [wf(scene, 4, 'red'), wf(scene, 4, 'left'), wf(scene, 4, 'left', 0, 7), wf(scene, 4, 'left', 0, 14)])}
      {needs(2, 'R', wf(scene, 4, 'so'))}
      <Cross x={1530} y={RCY(2)} start={wf(scene, 4, "can't")} />
      <EqSplit x={1620} y={RCY(2) - 40} parts={[[N(0), wf(scene, 4, 'zero')], [W('ways'), wf(scene, 4, 'again')]]} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 1);
  const n36 = wf(scene, 0, 'thirty-six'), n90 = wf(scene, 0, 'ninety');
  const div = wf(scene, 0, 'eighteen');
  const fx = 1010, fy = 180;
  const rows: [string, string, boolean][] = [['0 red', '0', true], ['1 red', '36', false], ['2 red', '0', true]];
  return (
    <>
      {rows.map(([lab, n, dim], i) => (
        <div key={i} style={{ opacity: dim ? 0.45 : 1 }}>
          <Card x={60} y={150 + i * 120} w={700} h={104} color={dim ? '#d9dce6' : VIO} start={0} />
          <Label x={90} y={150 + i * 120 + 26} center={false} start={2} weight={900}>{lab}</Label>
          <Label x={340} y={150 + i * 120 + 26} center={false} start={2} weight={900} color={dim ? C.ink : VIO}>{n} ways</Label>
          {dim && <Cross x={690} y={150 + i * 120 + 52} start={2} size={64} />}
        </div>
      ))}
      <div style={{ position: 'absolute', left: fx - 100, top: fy, width: 200, textAlign: 'center', fontSize: 110, fontWeight: 900, lineHeight: '120px', opacity: ease(f, n36, 8) }}>36</div>
      <div style={{ position: 'absolute', left: fx - 90, top: fy + 128, width: 180, height: 8, borderRadius: 4, background: C.ink, opacity: ease(f, n36, 8) }} />
      <div style={{ position: 'absolute', left: fx - 100, top: fy + 146, width: 200, textAlign: 'center', fontSize: 110, fontWeight: 900, lineHeight: '120px', opacity: ease(f, n90, 8) }}>90</div>
      <Chip x={fx + 120} y={fy + 24} start={div} color={GRN} soft size={48}>÷ 18</Chip>
      <Chip x={fx + 120} y={fy + 168} start={div + 8} color={GRN} soft size={48}>÷ 18</Chip>
      <EqSplit x={1450} y={fy + 50} size={130} parts={[[T`= \dfrac{2}{5}`, wf(scene, 1, 'five')]]} lastColor={OK} />
      <div style={{ position: 'absolute', left: 130, top: 580 }}>
        <ChoiceRow greenAt={end} />
      </div>
      <Confetti x={470} y={640} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the leftover pair ----------
const AX = 400, BX = 960, LX = 1520, TTOP = 320, SD = 110;
const sl = (cx: number, i: number) => slotXY(cx, TTOP, SD, i);
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const rowC: [number, number][] = [[560, 185], [650, 185], [740, 185]];
  const mv = wf(scene, 2, 'marbles');
  const third = wf(scene, 2, "can't");
  const hold = wf(scene, 2, 'hold');
  const one = wf(scene, 2, 'one');
  const annDisc = wf(scene, 2, 'ann');
  const benDisc = wf(scene, 2, 'ben');
  const flick: [number, number] = [wf(scene, 3, 'first'), L[4]];
  const tp = (i: number) => rowC[i];
  // bounce of the third marble: to the tray edge, back to its spot
  const f = useCurrentFrame();
  const bp = ease(f, third, 14) - ease(f, hold + 6, 16);
  const bx = rowC[2][0] + (1700 - rowC[2][0]) * bp, by = rowC[2][1] + (sl(LX, 1)[1] - rowC[2][1]) * bp;
  return (
    <>
      <Win from={0} to={L[7]}>
        {/* reds in all */}
        {rowC.map(([x, y], i) => <Disc key={i} cx={x} cy={y} d={80} k="R" start={L[1] + 2 + i * 7} dimAt={[mv, mv + 4, third][i]} />)}
        <Label x={800} y={150} center={false} start={L[1]} size={64} weight={900}>3 reds in all</Label>
        {/* trays */}
        <Label x={AX} y={245} start={4} size={56} weight={900}>Ann</Label>
        <Label x={BX} y={245} start={4} size={56} weight={900}>Ben</Label>
        <Label x={LX} y={245} start={wf(scene, 1, 'nobody')} size={48} color={MET}>nobody draws these</Label>
        <Tray cx={AX} top={TTOP} sd={SD} start={0} slots={[
          { k: 'R', at: annDisc, from: tp(0), go: annDisc, flick },
          { k: 'B', at: wf(scene, 3, 'blue'), end: L[4], flick, inv: true },
        ]} />
        <Tray cx={AX} top={TTOP} sd={SD} start={L[4]} slots={[{ k: 'R' }, { k: 'Q' }]} />
        <Tray cx={BX} top={TTOP} sd={SD} start={0} end={L[4]} slots={[
          { k: 'R', at: benDisc, from: tp(1), go: benDisc },
          { k: 'B', at: wf(scene, 3, 'blue'), end: L[4] },
        ]} />
        <Tray cx={BX} top={TTOP} sd={SD} start={L[4]} slots={[
          { k: 'Q', end: wf(scene, 5, 'his') },
          { k: 'Q' },
        ]} />
        <Disc cx={sl(BX, 0)[0]} cy={sl(BX, 0)[1]} d={SD} k="R" start={wf(scene, 5, 'his')} from={[RXB(0), 700]} go={wf(scene, 5, 'his')} />
        <Tray cx={LX} top={TTOP} sd={SD} start={wf(scene, 1, 'two', 0, 0, 0)} dashed tone={MET} slots={[
          { k: 'R', at: mv, from: tp(0), go: mv, end: L[7] },
          { i: 1, k: 'R', at: mv, from: tp(1), go: mv + 4, end: one },
          { i: 1, k: 'B', at: one },
        ]} />
        {f >= third && f < hold + 24 && <Disc cx={bx} cy={by} d={80} k="R" />}
        <Cross x={1700} y={sl(LX, 1)[1] - 70} start={hold} end={hold + 40} size={80} />
        {/* L1: same count */}
        <Win from={0} to={L[1] + 40}>
          <Label x={680} y={330} start={wf(scene, 0, 'equal')} size={52} color={GRN} weight={900}>same</Label>
          <Arrow x1={560} y1={420} x2={800} y2={420} start={wf(scene, 0, 'equal')} color={GRN} />
          <Chip x={AX} y={520} center start={wf(scene, 0, 'ann')} color={VIO} soft size={56}><i>k</i> red</Chip>
          <Chip x={BX} y={520} center start={wf(scene, 0, 'ben')} color={VIO} soft size={56}><i>k</i> red</Chip>
          <EqSplit x={680} y={640} center size={72} parts={[[T`k + k =`, wf(scene, 0, 'make')], [T`\text{even}`, wf(scene, 0, 'even')]]} lastColor={GRN} />
        </Win>
        {/* L2 tag */}
        <EqSplit x={LX} y={520} center parts={[[W('odd:'), wf(scene, 1, 'odd')], [N(1), wf(scene, 1, 'one')], [W('or'), wf(scene, 1, 'or')], [N(3), wf(scene, 1, 'three', 0, 0, 1)]]} />
        {/* L4 */}
        <EqSplit x={960} y={610} center end={L[4]} parts={[[W('✓ every pair:'), L[3]], [N(1), wf(scene, 3, 'one')], [W('red,'), wf(scene, 3, 'red')], [N(1), wf(scene, 3, 'one', 0, 0, 1)], [W('blue'), wf(scene, 3, 'blue')]]} />
        <Label x={AX} y={520} start={wf(scene, 3, 'either')} end={L[4]} size={56} color={VIO} weight={900}>either color</Label>
        {/* L5 */}
        {[0, 1, 2, 3, 4].map((i) => {
          const kk: K = [1, 3, 4].includes(i) ? 'B' : 'R';
          return <Disc key={i} cx={RXB(i)} cy={795} d={90} k={kk} start={L[4] + 2 + i * 4} end={L[5]} ring={kk === 'B'} ringAt={wf(scene, 4, 'other') + (i > 1 ? (i - 1) * 3 : 0)} />;
        })}
        <EqSplit x={AX} y={490} center size={90} end={L[6]} parts={[[T`\dfrac{3}{5}`, wf(scene, 4, "that's three", 1)]]} lastColor={GRN} />
        {/* L6 */}
        {[0, 1, 2, 3].map((i) => {
          const kk: K = i < 2 ? 'R' : 'B';
          const x = 960 + (i - 1.5) * 110;
          return <Disc key={i} cx={x} cy={795} d={90} k={kk} start={wf(scene, 5, 'four') + i * 4} end={i === 0 ? wf(scene, 5, 'his') : L[6]} ring={kk === 'B'} ringAt={wf(scene, 5, 'other') + (i - 2) * 4} />;
        })}
        <EqSplit x={BX} y={490} center size={90} end={L[6]} parts={[[T`\dfrac{2}{3}`, wf(scene, 5, 'two', 0, 0, 2)]]} lastColor={GRN} />
        {/* L7 */}
        <EqSplit x={960} y={520} center size={96} parts={[[T`\dfrac{3}{5}`, L[6]], [T`\times \dfrac{2}{3}`, wf(scene, 6, 'times')], [T`= \dfrac{2}{5}`, wf(scene, 6, 'two', 0, 0, 1)]]} lastColor={OK} />
        <Chip x={1640} y={600} center start={wf(scene, 6, 'again')} color={GRN} size={64}>again!</Chip>
      </Win>
      {/* L8 */}
      <Card x={330} y={250} w={1260} h={290} start={L[7]} color={VIO} />
      <Label x={960} y={290} start={L[7] + 8} size={64} weight={900}>Pick this when</Label>
      <Label x={960} y={410} w={1160} start={wf(scene, 7, 'totals')} size={56} weight={900} color={VIO}>the totals squeeze the cases down to one</Label>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};
const RXB = (i: number) => 960 + (i - 2) * 110;

// ---------- traps ----------
const GX = 840, GY = 350, CELL = 120;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const hdr = (letter: string, tex: string, s: number, e: number) => (
    <Chip x={150} y={175} start={s} end={e} color={ERR} size={56}>
      <span>{letter}: {tex}</span>
    </Chip>
  );
  const zero = wf(scene, 3, 'zero'), one = wf(scene, 3, 'one', 0, 0, 1), two = wf(scene, 3, 'two');
  const gridAt = wf(scene, 3, 'listed');
  const diag = [wf(scene, 4, 'three'), wf(scene, 4, 'three', 0, 8), wf(scene, 4, 'three', 0, 16)];
  const nums = [zero, one, two];
  return (
    <>
      <Card x={100} y={150} w={1700} h={670} start={0} />
      {hdr('E', '3/5', wf(scene, 0, 'three'), L[1])}
      {hdr('B', '9/25', wf(scene, 1, 'nine'), L[2])}
      {hdr('A', '1/3', wf(scene, 3, 'one'), L[5])}
      {hdr('D', '1/2', wf(scene, 5, 'one'), INF)}
      {/* L1: E */}
      <Win from={0} to={L[1]}>
        <Label x={330} y={340} start={wf(scene, 0, "ann's")} size={52} weight={900}>Ann</Label>
        <Tray cx={330} top={400} sd={100} start={wf(scene, 0, "ann's")} slots={[{ k: 'R', at: wf(scene, 0, 'one') }, { k: 'B', at: wf(scene, 0, 'one', 0, 8) }]} />
        <EqSplit x={600} y={420} size={110} parts={[[T`\dfrac{3}{5}`, wf(scene, 0, 'three')]]} lastColor={GRN} />
        <Label x={1250} y={340} start={wf(scene, 0, 'ben')} size={52} weight={900} color={MET}>Ben</Label>
        <Tray cx={1250} top={400} sd={100} start={wf(scene, 0, 'ben')} dashed tone={MET} slots={[{ k: 'Q' }, { k: 'Q' }]} />
      </Win>
      {/* L2: B */}
      <EqSplit x={200} y={400} size={110} end={L[2]} parts={[[T`\dfrac{3}{5}`, wf(scene, 1, 'three')], [T`\times \dfrac{3}{5}`, wf(scene, 1, 'times')], [T`= \dfrac{9}{25}`, wf(scene, 1, 'five', 0, 0, 1)]]} lastColor={ERR} />
      {/* L3: callback */}
      <Win from={L[2]} to={L[3]}>
        <Avatar cx={500} cy={300} d={140} color={ANN} start={L[2]} />
        <Avatar cx={1420} cy={300} d={140} color={BEN} start={L[2]} />
        <Label x={500} y={385} start={L[2]} size={52} weight={900}>Ann</Label>
        <Label x={1420} y={385} start={L[2]} size={52} weight={900}>Ben</Label>
        <EqSplit x={500} y={470} center size={110} parts={[[T`\dfrac{3}{5}`, L[2] + 6]]} lastColor={GRN} />
        <EqSplit x={1420} y={470} center size={110} parts={[[T`\dfrac{3}{5}`, wf(scene, 2, 'three')]]} lastColor={GRN} />
        <Label x={960} y={530} start={wf(scene, 2, 'promised')} size={120} weight={900} color={GRN}>=</Label>
        <Arrow x1={640} y1={705} x2={1280} y2={705} start={wf(scene, 2, 'shifts')} color={VIO} />
        <Label x={960} y={725} start={wf(scene, 2, 'shifts')} size={52} weight={900} color={VIO}>shifts with Ann's draw</Label>
      </Win>
      {/* L4-L5: A grid */}
      <Win from={L[3]} to={L[5]}>
        <Label x={GX + 180} y={GY - 135} start={gridAt} size={48} color={MET}>Ben</Label>
        <Label x={GX - 180} y={GY + 135} start={gridAt} size={48} color={MET}>Ann</Label>
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: GX + c * CELL, top: GY + r * CELL, width: CELL - 8, height: CELL - 8, boxSizing: 'border-box', borderRadius: 14, border: '4px solid #cfd4e2', background: r === c && f >= diag[r] ? 'rgba(123,97,255,0.30)' : '#fff', opacity: ease(f, gridAt, 10) }} />
        )))}
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <Label x={GX + i * CELL + 56} y={GY - 70} start={nums[i]} size={56} weight={900}>{i}</Label>
            <Label x={GX - 50} y={GY + i * CELL + 26} start={nums[i]} size={56} weight={900}>{i}</Label>
          </div>
        ))}
        <EqSplit x={1330} y={GY + 130} size={90} parts={[[N(3), L[4]], [W('of'), wf(scene, 4, 'of')], [N(9), wf(scene, 4, 'nine')]]} lastColor={VIO} />
        <Cross x={GX + 56} y={GY + 56} start={wf(scene, 4, 'happen')} size={84} />
        <Cross x={GX + 296} y={GY + 296} start={wf(scene, 4, 'happen', 0, 8)} size={84} />
      </Win>
      {/* L6: D coin */}
      <Win from={L[5]} to={L[6] + 30}>
        <div style={{ position: 'absolute', left: 960 - 190, top: 290, width: 380, height: 380, borderRadius: '50%', boxSizing: 'border-box', background: '#fff3d6', border: `10px solid ${AMB}`, opacity: ease(f, L[5] + 20, 10) }} />
        <Chip x={960} y={360} center start={wf(scene, 5, 'match')} color={OK} size={52}>match</Chip>
        <Chip x={960} y={500} center start={wf(scene, 5, 'match', 0, 22)} color={ERR} size={52} soft>no match</Chip>
        <Label x={960} y={700} start={wf(scene, 5, 'fifty')} size={72} weight={900} color={AMB}>50/50</Label>
      </Win>
      {/* L7: bar */}
      <div style={{ position: 'absolute', left: 410, top: 430, width: 1100 * ease(f, wf(scene, 6, 'here'), 20), height: 130, borderRadius: 30, overflow: 'hidden', display: 'flex', whiteSpace: 'nowrap' }}>
        <div style={{ width: 440, flex: 'none', background: OK, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>match</div>
        <div style={{ width: 660, flex: 'none', background: AMB, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>no match</div>
      </div>
      <EqSplit x={960} y={620} center size={80} parts={[[W('no match:'), wf(scene, 6, 'mismatch')], [N(3), wf(scene, 6, 'three')], [W('of'), wf(scene, 6, 'of')], [N(5), wf(scene, 6, 'five')]]} lastColor={AMB} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  const reds = [wf(scene, 0, 'three'), wf(scene, 0, 'three', 0, 7), wf(scene, 0, 'red')];
  const blues = [wf(scene, 0, 'four'), wf(scene, 0, 'four', 0, 6), wf(scene, 0, 'blue'), wf(scene, 0, 'ones')];
  const starts = [reds[0], blues[0], blues[1], reds[1], blues[2], blues[3], reds[2]];
  return (
    <>
      <Chip x={960} y={130} center start={0} color={GRN} size={56}>Your turn!</Chip>
      <Bag cx={960} cy={430} w={420} h={350} d={70} kinds={MIX7} start={wf(scene, 0, 'bag')} starts={starts} />
      <Label x={560} y={410} start={reds[0]} size={64} color={RED_D} weight={900}>3 red</Label>
      <Label x={1360} y={410} start={blues[0]} size={64} color={BLU} weight={900}>4 blue</Label>
      <Kid name="Ann" color={ANN} {...ANN_I} slots={QQ} start={at(scene, 1)} />
      <Kid name="Ben" color={BEN} {...BEN_I} slots={QQ} start={wf(scene, 1, 'ben')} />
      <Chip x={960} y={640} center start={wf(scene, 1, 'five')} color={VIO} soft size={60}>5 left</Chip>
      <Label x={960} y={750} start={wf(scene, 1, "what's")} size={64} weight={900} color={VIO}>Same number of reds?</Label>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QColumn x={60} y={225} w={1230} q={VAR_Q} choices={false} mini variant />
    <Countdown scene={scene} seconds={5} x={1610} y={520} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const end = lineEnd(scene, 7);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const WX = 760;
  const icons = (annK: K[], annS: number[], benK: K[], benS: number[], ringBlue = -1) => (
    <>
      <Label x={WX} y={165} center={false} start={annS[0] - 4} size={52} weight={900}>Ann:</Label>
      {annK.map((kk, i) => <Disc key={i} cx={WX + 200 + i * 80} cy={195} d={70} k={kk} start={annS[i]} />)}
      <Label x={1130} y={165} center={false} start={benS[0] - 4} size={52} weight={900}>Ben:</Label>
      {benK.map((kk, i) => <Disc key={i} cx={1330 + i * 80} cy={195} d={70} k={kk} start={benS[i]} ring={ringBlue >= 0 && kk === 'B'} ringAt={ringBlue + i * 4} />)}
    </>
  );
  const ledger: [string, number][] = [['2 red each', 0], ['0 red each', L[1]], ['1 red each', L[3]]];
  return (
    <>
      {ledger.map(([lab, s], i) => (
        <div key={i}>
          <Card x={60} y={150 + i * 195} w={640} h={175} start={s} color={VIO} />
          <Label x={90} y={150 + i * 195 + 20} center={false} start={s + 4} weight={900}>{lab}</Label>
        </div>
      ))}
      <Chip x={90} y={150 + 95} start={w(0, 'impossible')} color={ERR} size={48}>impossible</Chip>
      <EqSplit x={400} y={150 + 195 + 22} size={60} parts={[[T`\dfrac{1}{35}`, w(2, 'one over', 0, 0, 0)]]} lastColor={VIO} />
      <EqSplit x={400} y={150 + 390 + 22} size={60} parts={[[T`\dfrac{12}{35}`, w(5, 'twelve', 0, 0, 0)]]} lastColor={VIO} />
      {/* L1 */}
      <Win from={0} to={L[1]}>
        {icons(['R', 'R'], [w(0, 'two'), w(0, 'reds')], ['R', 'B', 'B', 'B', 'B'], [w(0, 'one'), w(0, 'left'), w(0, 'left', 0, 4), w(0, 'left', 0, 8), w(0, 'left', 0, 12)])}
        <Cross x={1100} y={400} start={w(0, 'impossible')} size={140} />
        <Label x={1100} y={480} start={w(0, 'impossible')} size={56} color={ERR} weight={900}>only 1 red left</Label>
      </Win>
      {/* L2-L3 */}
      <Win from={L[1]} to={L[3]}>
        {icons(['B', 'B'], [w(1, 'blues'), w(1, 'blues', 0, 6)], ['R', 'R', 'R', 'B', 'B'], [w(2, 'ben'), w(2, 'ben', 0, 4), w(2, 'ben', 0, 8), w(2, 'ben', 0, 12), w(2, 'ben', 0, 16)], w(2, 'blue'))}
        <EqSplit x={WX} y={335} size={72} parts={[[T`\dfrac{6}{21}`, w(1, 'six', 0, 0, 1)], [T`= \dfrac{2}{7}`, w(1, 'two', 0, 0, 2)]]} lastColor={VIO} />
        <EqSplit x={WX} y={240} size={52} parts={[[T`(7 \times 6) \div 2 =`, w(1, 'seven')], [T`21`, w(1, 'twenty-one')]]} />
        <EqSplit x={WX} y={545} size={52} parts={[[T`(5 \times 4) \div 2 =`, w(2, 'five')], [T`10`, w(2, 'ten')]]} />
        <EqSplit x={WX} y={625} size={72} parts={[[T`\dfrac{2}{7}`, w(2, 'ben', 0, 6)], [T`\times \dfrac{1}{10}`, w(2, 'one')], [T`= \dfrac{1}{35}`, w(2, 'one over')]]} lastColor={VIO} />
      </Win>
      {/* L4-L6 */}
      <Win from={L[3]} to={L[6]}>
        {icons(['R', 'B'], [w(3, 'ann'), w(3, 'ann', 0, 6)], ['R', 'R', 'B', 'B', 'B'], [w(4, 'two', 0, 0, 0), w(4, 'two', 0, 6), w(4, 'blue'), w(4, 'blue', 0, 6), w(4, 'blue', 0, 12)])}
        <EqSplit x={WX} y={265} size={72} parts={[[T`3 \,\times`, w(3, 'three')], [T`4 =`, w(3, 'four')], [T`12`, w(3, 'twelve')]]} />
        <EqSplit x={WX} y={370} size={72} parts={[[T`\dfrac{12}{21}`, w(3, 'twenty-one')], [T`= \dfrac{4}{7}`, w(3, 'four', 0, 0, 1)]]} lastColor={VIO} />
        <EqSplit x={1320} y={265} size={72} parts={[[T`2 \times 3 =`, w(4, 'six')], [T`6`, w(4, 'six', 0, 6)]]} />
        <EqSplit x={1320} y={370} size={72} parts={[[T`\dfrac{6}{10}`, w(4, 'ten')], [T`= \dfrac{3}{5}`, w(4, 'three', 0, 0, 1)]]} lastColor={VIO} />
        <EqSplit x={WX} y={620} size={72} parts={[[T`\dfrac{4}{7}`, L[5]], [T`\times \dfrac{3}{5}`, w(5, 'times')], [T`= \dfrac{12}{35}`, w(5, 'is')]]} lastColor={VIO} />
      </Win>
      {/* L7-L8 */}
      <Win from={L[6]} to={INF}>
        <EqSplit x={WX} y={330} size={90} parts={[[T`\dfrac{1}{35}`, w(6, 'one over')], [T`+ \dfrac{12}{35}`, w(6, 'twelve')], [T`=`, w(6, 'get')]]} />
        <div style={{ position: 'absolute', left: 1300, top: 318, width: 270, height: 230, boxSizing: 'border-box', borderRadius: 28, border: `6px dashed ${f >= L[7] ? OK : MET}`, background: f >= L[7] ? OK : 'rgba(255,255,255,0.7)', opacity: ease(f, w(6, 'you'), 10), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${f >= L[7] ? Math.min(1.12, pop(f, L[7])) : 1})` }}>
          {f >= L[7] ? <Tex tex={T`\dfrac{13}{35}`} size={72} color="#fff" /> : <span style={{ fontSize: 72, fontWeight: 900, color: MET }}>?</span>}
        </div>
        <Confetti x={1435} y={433} start={end} seed={7} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const rows: [string, boolean][] = [['0 red', true], ['1 red', false], ['2 red', true]];
  return (
    <>
      <Label x={960} y={190} start={wf(scene, 0, 'split')} end={L2} size={72} weight={900} color={VIO}>Split by the first person's draw.</Label>
      <Label x={960} y={310} start={wf(scene, 0, 'then')} end={L2} size={64} weight={900}>Then ask which cases can still match.</Label>
      {rows.map(([lab, bad], i) => (
        <div key={i}>
          <Chip x={800} y={440 + i * 100} start={wf(scene, 0, 'draw') + i * 6} end={L2} color={bad ? MET : VIO} soft size={52}>{lab}</Chip>
          {bad && <Cross x={1090} y={440 + i * 100 + 40} start={wf(scene, 0, 'still')} end={L2} size={72} />}
        </div>
      ))}
      <SignOff start={at(scene, 1, 0.1)} text="Grab six marbles tonight and test it yourself!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-count': Count,
  'sol1-split': Split,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bag, two kids with "?" trays and a "=" between them. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Will They', <span key="u" style={{ color: VIO }}>Match?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <Bag cx={330} cy={130} w={290} h={250} d={60} kinds={MIX6} />
      {[{ x: 120, c: ANN, n: 'Ann' }, { x: 540, c: BEN, n: 'Ben' }].map((k) => (
        <div key={k.n}>
          <Avatar cx={k.x} cy={330} d={110} color={k.c} />
          <Tray cx={k.x} top={405} sd={80} slots={QQ} />
          <div style={{ position: 'absolute', left: k.x - 100, top: 530, width: 200, textAlign: 'center', fontSize: 52, fontWeight: 900 }}>{k.n}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 330 - 70, top: 395, width: 140, textAlign: 'center', fontSize: 130, fontWeight: 900, color: GRN, lineHeight: '130px' }}>=</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
