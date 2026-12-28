import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Countdown } from '../../lib/PauseCard';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-mode-ten-mean-eight';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';
const MET = '#8d9ab3';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
/** Tokens of line i; hyphenated words ("sixty-three") become two tokens on the same frame. */
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) for (const p of w.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean)) out.push([p, fr]);
  return out;
};
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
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
    const toks = tok(after);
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

/** A horizontal bracket under a span (x..x+w) with a label under it. */
const Bracket: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color: string; label?: React.ReactNode; labelSize?: number }> = ({ x, y, w, start, end = INF, color, label, labelSize = 52 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: p * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ width: w * p, height: 22, borderBottom: `8px solid ${color}`, borderLeft: `8px solid ${color}`, borderRight: `8px solid ${color}`, borderRadius: '0 0 14px 14px', boxSizing: 'border-box' }} />
      {label !== undefined && <div style={{ position: 'absolute', left: 0, width: w, top: 30, textAlign: 'center', fontSize: labelSize, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};

// ---------- the seat row ----------
type Kind = 'empty' | 'ten' | 'med' | 'free' | 'last' | 'ghost' | 'red' | 'ok';
type Seg = { t: string; k: Kind; s: number; e?: number };
const KS: Record<Kind, { bg: string; bd: string; fg: string; dash?: boolean }> = {
  empty: { bg: NEU, bd: '#cfd4e2', fg: C.ink },
  ten: { bg: 'rgba(12,194,129,0.16)', bd: GRN, fg: GRN },
  med: { bg: 'rgba(123,97,255,0.16)', bd: VIO, fg: VIO },
  free: { bg: '#fff', bd: '#b8bfd0', fg: MET },
  last: { bg: 'rgba(245,159,10,0.16)', bd: AMB, fg: AMB },
  ghost: { bg: '#fff', bd: '#cfd4e2', fg: '#b3b9c9', dash: true },
  red: { bg: 'rgba(239,67,67,0.10)', bd: RED, fg: RED },
  ok: { bg: 'rgba(33,196,93,0.14)', bd: OK, fg: OK },
};
const Padlock: React.FC<{ s: number; rot: number }> = ({ s, rot }) => (
  <svg width={44 * s} height={56 * s} viewBox="0 0 44 56" style={{ transform: `rotate(${rot}deg)`, transformOrigin: '50% 100%' }}>
    <path d="M11 26 V16 a11 11 0 0 1 22 0 V26" fill="none" stroke={MET} strokeWidth={6} strokeLinecap="round" />
    <rect x={4} y={24} width={36} height={28} rx={7} fill={MET} />
    <circle cx={22} cy={37} r={4} fill="#fff" />
  </svg>
);
const SEAT_W = 150, SEAT_G = 24, SEAT_H = 140;
const seatCx = (i: number, cx: number, s: number) => cx - (7 * SEAT_W + 6 * SEAT_G) * s / 2 + i * (SEAT_W + SEAT_G) * s + (SEAT_W * s) / 2;
const Seats: React.FC<{
  cx: number; y: number; s?: number; start?: number; end?: number; segs?: Record<number, Seg[]>; labels?: boolean;
  locks?: number; wiggle?: [number, number]; glow?: Record<number, number>; still?: boolean; grow?: number;
}> = ({ cx, y, s = 1, start = 0, end = INF, segs = {}, labels = true, locks = 0, wiggle, glow = {}, still = false, grow = 1 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const sw = SEAT_W * s, sg = SEAT_G * s, sh = SEAT_H * s;
  const left = cx - (7 * sw + 6 * sg) / 2;
  const bw = Math.max(4, 6 * s);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: still ? 1 : 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: 7 }, (_, i) => {
        const x = left + i * (sw + sg);
        const a = still ? 1 : ease(f, start + i * 3, 8);
        const list = segs[i] ?? [];
        let seg: Seg | undefined;
        for (const g of list) if ((still || f >= g.s) && (g.e === undefined || f < g.e)) seg = g;
        const st = seg ? KS[seg.k] : KS.empty;
        const pp = seg && !still ? Math.min(1.1, pop(f, seg.s)) : 1;
        const gl = glow[i] !== undefined && f >= glow[i] ? 10 + 10 * Math.sin((f - glow[i]) / 5) : 0;
        const wig = wiggle && f >= wiggle[0] && f < wiggle[1] ? Math.sin((f - wiggle[0]) * 0.9) * 14 : 0;
        return (
          <div key={i} style={{ opacity: a, ...(i === 6 && grow !== 1 ? { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', transform: `scale(${grow})`, transformOrigin: `${x}px ${y + sh}px` } : {}) }}>
            <div style={{ position: 'absolute', left: x, top: y, width: sw, height: sh, boxSizing: 'border-box', borderRadius: 24 * s, background: st.bg, border: `${bw}px ${st.dash ? 'dashed' : 'solid'} ${st.bd}`, color: st.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, 84 * s), fontWeight: 900, transform: `scale(${pp})`, boxShadow: gl ? `0 0 ${gl}px ${VIO}` : '0 3px 10px rgba(30,40,80,0.10)' }}>
              {seg?.t}
            </div>
            {labels && <div style={{ position: 'absolute', left: x, top: y + sh + 2, width: sw, textAlign: 'center', fontSize: 48, fontWeight: 800, color: '#9aa1b2' }}>{i + 1}</div>}
            {i < locks && (
              <div style={{ position: 'absolute', left: x + sw / 2 - 22 * s * 1.2, top: y - 56 * s * 1.2 - 4, opacity: a }}>
                <Padlock s={s * 1.2} rot={wig} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
const seg = (t: string, k: Kind, s: number, e?: number): Seg => ({ t, k, s, e });

/** One bracket for seats 1–3 and seat 7 together, with what they share on it (s = the scale of the seat row above, y = its top). */
const Share: React.FC<{ cx: number; y: number; s: number; start: number; end?: number; label: string }> = ({ cx, y, s, start, end = INF, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = (SEAT_W * s) / 2;
  const a = seatCx(0, cx, s) - h, b = seatCx(2, cx, s) + h, c = seatCx(6, cx, s) - h, d = seatCx(6, cx, s) + h;
  const t = y + SEAT_H * s + 66;
  const m = (a + b) / 2, n = (c + d) / 2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 12) }}>
        <path d={`M${a} ${t} V${t + 18} H${b} V${t} M${c} ${t} V${t + 18} H${d} V${t} M${m} ${t + 18} V${t + 62} H${n} V${t + 18}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <Chip x={(m + n) / 2} y={t + 18} center start={start} color={AMB} size={56}>{label}</Chip>
    </div>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['11', '19', '21', '23', '24'];
const LET = 'ABCDE';
const SLATE = '#55617d';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A list of {mk(g(0), 'seven positive whole numbers')} has {mk(g(1), 'mean 8')} and {mk(g(2), 'median 9')}. {mk(g(3), 'The only mode is 10.')} {mk(g(4), 'What is the greatest possible value of the largest number in the list?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; hot?: [number, number, number][] }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const h = hot.find(([k, a, b]) => k === i && f >= a && f < b);
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : h ? 'rgba(239,67,67,0.10)' : C.card, color: green ? '#fff' : h ? RED : C.ink, border: `4px solid ${green ? OK : h ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : h ? RED : VIO, marginRight: 12 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const TOPY = 140;
const TOPS = 0.62;
const MY = 160; // seat row of the solution scenes
const MS = 0.8;
/** The seats the clues fill: the median in seat 4, two modes in seats 5 and 6. */
const fixed = (med: string, mode: string, s = -60): Record<number, Seg[]> => ({ 3: [seg(med, 'med', s)], 4: [seg(mode, 'ten', s)], 5: [seg(mode, 'ten', s)] });
const three = (t: string[], k: Kind, s: number[], e?: number): Record<number, Seg[]> => ({ 0: [seg(t[0], k, s[0], e)], 1: [seg(t[1], k, s[1], e)], 2: [seg(t[2], k, s[2], e)] });

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const big = wf(scene, 0, 'the biggest');
  return (
    <>
      <Chip x={960} y={200} center start={wf(scene, 0, 'average eight')} color={SLATE} size={72}>average 8</Chip>
      <Seats cx={960} y={500} start={-60} locks={7} wiggle={[wf(scene, 0, 'be hiding'), wf(scene, 0, 'be hiding') + 40]} grow={1 + 0.25 * ease(f, big, 14)} segs={{ 6: [seg('?', 'last', big)] }} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['eleven', 'nineteen', 'twenty one', 'twenty three', 'twenty four'].map((p) => wf(scene, 4, p));
  return (
    <>
      <Seats cx={960} y={500 - 360 * k} s={1 - (1 - TOPS) * k} start={-60} locks={k < 1 ? 7 : 0} grow={1.25 - 0.25 * k} segs={{ 6: [seg('?', 'last', -60)] }} />
      <QCard y={330} w={1800} sz={54} m={[wf(scene, 1, 'seven positive whole numbers'), wf(scene, 1, 'mean eight'), wf(scene, 1, 'median nine'), wf(scene, 2, 'the only mode'), wf(scene, 3, 'what is')]} />
      <ChoiceRow x={390} y={680} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const small = wf(scene, 1, 'small to big'), big = wf(scene, 1, 'big'), mid = wf(scene, 1, 'the middle');
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={{ 3: [seg('', 'med', mid)] }} glow={{ 3: mid }} />
      <Label x={470} y={150} start={small} size={56} color={SLATE}>small →</Label>
      <Label x={1440} y={150} start={big} size={56} color={SLATE}>→ big</Label>
      <QCard y={300} w={1800} sz={48} />
      <ChoiceRow x={430} y={555} size={52} />
      <EqSplit x={100} y={690} size={72} parts={[[T`7 \times 8 =`, wf(scene, 0, 'seven times eight')], [T`56`, wf(scene, 0, 'fifty six')]]} lastColor={GRN} />
      <Chip x={620} y={690} start={wf(scene, 1, 'nine')} color={VIO} soft size={56}>median 9</Chip>
      <Chip x={1040} y={690} start={wf(scene, 2, 'the only mode')} color={GRN} soft size={56}>only mode 10</Chip>
      <Label x={1530} y={702} start={wf(scene, 2, 'more often')} center={false} size={56} color={GRN}>most often</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} sz={52} y={150} />
    <ChoiceRow x={60} y={530} size={56} />
    <Seats cx={685} y={690} s={0.7} start={-60} labels={false} />
    <Countdown scene={scene} seconds={5} x={1600} y={585} tick={TICK} />
  </>
);

// ---------- solution 1: seats ----------
const SolSeats: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const nine = wf(scene, 0, 'nine sits');
  const five = wf(scene, 4, 'five and'), six = wf(scene, 4, 'six and'), free = wf(scene, 4, 'seat seven'), growAt = wf(scene, 4, 'is free');
  const held = wf(scene, 3, 'seven held'), higher = wf(scene, 3, 'aim higher');
  const bx = seatCx(4, 960, 1) - 75;
  const segs: Record<number, Seg[]> = {
    3: [seg('9', 'med', nine)],
    4: [seg('10', 'ghost', wf(scene, 2, 'single ten'), five), seg('10', 'ten', five)],
    5: [seg('10', 'ghost', wf(scene, 2, 'least two', 1), six), seg('10', 'ten', six)],
    6: [seg('10', 'ghost', held, higher), seg('?', 'last', free)],
  };
  return (
    <>
      <Label x={960} y={150} start={wf(scene, 0, 'sorted list')} end={growAt} size={56} color={SLATE}>sorted: small → big</Label>
      <Seats cx={960} y={260} start={-60} segs={segs} glow={{ 3: nine }} grow={1 + 0.25 * ease(f, growAt, 16)} />
      <Label x={seatCx(3, 960, 1)} y={474} start={wf(scene, 0, 'the middle')} end={L2} size={56} color={VIO}>the middle</Label>
      <Bracket x={bx} y={466} w={seatCx(6, 960, 1) + 75 - bx} start={wf(scene, 1, 'to the right')} end={L5} color={GRN} label="tens go here" labelSize={56} />
      <EqSplit x={960} y={640} center size={88} end={L3} parts={[[T`10 > 9`, wf(scene, 1, 'ten is bigger')]]} />
      <Chip x={600} y={650} center start={wf(scene, 2, 'only tie')} end={L4} color={RED} soft size={60}>one 10: only a tie</Chip>
      <Chip x={1340} y={650} center start={wf(scene, 2, 'at least two')} end={L4} color={GRN} size={60}>two 10s or more ✓</Chip>
      <Chip x={960} y={650} center start={wf(scene, 3, 'just ten')} end={L5} color={RED} soft size={64}>largest = 10</Chip>
      <Chip x={960} y={600} center start={growAt} color={AMB} size={64}>seat 7 can grow</Chip>
    </>
  );
};

// ---------- solution 1: what the free seats share ----------
const SolShare: SceneComponent = ({ scene }) => {
  const left = wf(scene, 1, 'left three seats');
  const [a, b, c] = [wf(scene, 3, 'one plus'), wf(scene, 3, 'two plus'), wf(scene, 3, 'three six')];
  const q = three(['?', '?', '?'], 'free', [left, left + 4, left + 8]);
  const segs = { ...fixed('9', '10'), 0: [...q[0], seg('1', 'free', a)], 1: [...q[1], seg('2', 'free', b)], 2: [...q[2], seg('3', 'free', c)], 6: [seg('?', 'last', -60)] };
  return (
    <>
      <Seats cx={960} y={MY} s={MS} start={-60} segs={segs} />
      <Share cx={960} y={MY} s={MS} start={wf(scene, 1, 'share that')} label="27" />
      <EqSplit x={180} y={472} size={72} parts={[[T`9`, wf(scene, 0, 'nine and')], [T`{}+10+10`, wf(scene, 0, 'two tens')], [T`{}=29`, wf(scene, 0, 'twenty nine')]]} />
      <EqSplit x={1080} y={472} size={72} parts={[[T`56`, wf(scene, 0, 'fifty six')], [T`{}-29`, wf(scene, 0, 'minus twenty nine')], [T`{}=27`, wf(scene, 0, 'twenty seven')]]} lastColor={AMB} />
      <Chip x={180} y={592} start={wf(scene, 2, 'every other')} color={VIO} soft size={56}>every other number: once</Chip>
      <Label x={1080} y={604} start={wf(scene, 2, 'no ties')} center={false} size={60} color={RED} weight={900}>no ties!</Label>
      <EqSplit x={960} y={712} center size={80} parts={[[T`1`, a], [T`{}+2`, b], [T`{}+3`, c], [T`{}=6`, wf(scene, 3, 'three six', 1)]]} />
    </>
  );
};

// ---------- solution 1: the answer ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const ans = wf(scene, 1, 'twenty one');
  const end = lineEnd(scene, 1);
  const w = sq(scene, 2, 'one two three nine ten ten twenty');
  const segs = { ...fixed('9', '10'), ...three(['1', '2', '3'], 'free', [-60, -60, -60]), 6: [seg('?', 'last', -60, ans), seg('21', 'last', ans)] };
  const clue = wf(scene, 2, 'every clue');
  return (
    <>
      <Seats cx={960} y={MY} s={MS} start={-60} segs={segs} />
      <Share cx={960} y={MY} s={MS} start={-60} end={L3} label="27" />
      <EqSplit x={1240} y={525} size={72} end={end} color={SLATE} parts={[[T`1 + 2 + 3 = 6`, -60]]} />
      <EqSplit x={700} y={500} center size={120} end={L3} parts={[[T`27 - 6`, wf(scene, 0, 'twenty seven')], [T`{}=21`, ans]]} lastColor={OK} />
      <EqSplit x={960} y={370} center size={72} parts={[[T`1`, w[0]], [T`{}+2`, w[1]], [T`{}+3`, w[2]], [T`{}+9`, w[3]], [T`{}+10`, w[4]], [T`{}+10`, w[5]], [T`{}+21`, w[6]], [T`{}=56`, wf(scene, 2, 'fifty six')]]} />
      <Chip x={290} y={520} center start={wf(scene, 2, 'fifty six') + 12} color={SLATE} soft size={56}>mean 8 ✓</Chip>
      <Chip x={680} y={520} center start={clue} color={VIO} soft size={56}>median 9 ✓</Chip>
      <Chip x={1180} y={520} center start={clue + 8} color={GRN} soft size={56}>only mode 10 ✓</Chip>
      <ChoiceRow x={240} y={710} size={56} greenAt={wf(scene, 1, 'choice c')} start={ans} />
      <Confetti x={1660} y={620} start={end} seed={5} />
      <Badge x={1660} y={620} value="21" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: a ladder of choices, biggest on top ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const RY = 412, PITCH = 86;
  const t24 = sq(scene, 2, 'one one one'), t23 = sq(scene, 3, 'one one two', 'has to be'), t21 = sq(scene, 4, 'one two three', 'left and');
  const no24 = wf(scene, 2, 'no'), no23 = wf(scene, 3, 'no'), yes = wf(scene, 4, 'no ties');
  const top = wf(scene, 0, 'test the choices');
  const q = three(['?', '?', '?'], 'free', [L[1], L[1] + 4, L[1] + 8]);
  const trial = (i: number): Seg[] => [
    ...q[i], seg(['1', '1', '1'][i], 'free', t24[i], L[3]), seg(['1', '1', '2'][i], 'free', t23[i], L[4]), seg(['1', '2', '3'][i], 'free', t21[i]),
  ];
  const s24 = wf(scene, 2, 'twenty four'), s23 = wf(scene, 3, 'twenty three'), s21 = wf(scene, 4, 'twenty one');
  const segs = { ...fixed('9', '10', L[1]), 0: trial(0), 1: trial(1), 2: trial(2), 6: [seg('?', 'last', L[1]), seg('24', 'last', s24, L[3]), seg('23', 'last', s23, L[4]), seg('21', 'last', s21)] };
  const rows: { l: string; v: string; at?: number; left?: [string, number]; list?: [string, number][]; note?: [string, number]; end: number; ok?: boolean }[] = [
    { l: 'E', v: '24', at: s24, left: ['3', wf(scene, 2, 'three is left')], list: [['1,', t24[0]], ['1,', t24[1]], ['1', t24[2]]], note: ['three 1s beat two 10s', wf(scene, 2, 'three ones')], end: no24 },
    { l: 'D', v: '23', at: s23, left: ['4', wf(scene, 3, 'four is left')], list: [['1,', t23[0]], ['1,', t23[1]], ['2', t23[2]]], note: ['two 1s tie two 10s', wf(scene, 3, 'two ones')], end: no23 },
    { l: 'C', v: '21', at: s21, left: ['6', wf(scene, 4, 'six is left')], list: [['1,', t21[0]], ['2,', t21[1]], ['3', t21[2]]], note: ['no ties', yes], end: yes, ok: true },
    { l: 'B', v: '19', end: INF },
    { l: 'A', v: '11', end: INF },
  ];
  const dim = wf(scene, 5, 'the first choice');
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={segs} />
      <Share cx={960} y={TOPY} s={TOPS} start={wf(scene, 1, 'share twenty')} label="27" />
      {rows.map((r, i) => {
        const y = RY + i * PITCH;
        const s0 = top + i * 6;
        const done = f >= r.end;
        const col = done ? (r.ok ? OK : RED) : C.ink;
        return (
          <div key={r.l} style={{ opacity: ease(f, s0, 8) * (i > 2 ? 1 - 0.6 * ease(f, dim, 12) : 1) }}>
            <div style={{ position: 'absolute', left: 100, top: y, width: 190, height: 78, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, borderRadius: 18, background: done && r.ok ? OK : '#fff', border: `4px solid ${done ? col : r.at !== undefined && f >= r.at ? AMB : '#cfd4e2'}`, color: done && r.ok ? '#fff' : col, fontSize: 54, fontWeight: 900 }}>
              <span style={{ color: done ? 'inherit' : VIO }}>{r.l}</span>{r.v}
            </div>
            {r.at !== undefined && r.left && r.list && r.note && (
              <>
                <EqSplit x={350} y={y} size={60} parts={[[`27 - ${r.v}`, r.at], [`{}= ${r.left[0]}`, r.left[1]]]} />
                <EqSplit x={800} y={y} size={60} parts={r.list} color={SLATE} />
                <Label x={1040} y={y + 6} start={r.note[1]} center={false} size={54} color={r.ok ? OK : RED} weight={900}>{r.note[0]}</Label>
                <Label x={1700} y={y + 2} start={r.end} center={false} size={60} color={col} weight={900}>{r.ok ? '✓' : '✗'}</Label>
              </>
            )}
          </div>
        );
      })}
      <Chip x={350} y={718} start={wf(scene, 6, 'the largest')} color={VIO} size={56}>largest + choices → test from the top</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const e24 = wf(scene, 0, 'twenty four');
  const ones = wf(scene, 0, 'three ones'), many = wf(scene, 1, 'three times'), twice = wf(scene, 1, 'only twice');
  const u = sq(scene, 2, 'one one two', 'you used'), tie = wf(scene, 2, 'ones tie');
  const jump = wf(scene, 4, 'jump far');
  const n = sq(scene, 5, 'one three four nine ten ten nineteen', 'really happen');
  const hot: [number, number, number][] = [[4, e24, L[2]], [3, L[2], L[3]], [0, L[3], L[5]], [1, L[5], INF]];
  const SY = 310;
  const redden = (t: string, s: number, r: number): Seg[] => [seg(t, 'free', s, r), seg(t, 'red', r)];
  const j = ease(f, jump, 24);
  const tx = 560 + 960 * j;
  return (
    <>
      <Card x={60} y={150} w={1800} h={560} start={0} />
      {/* E 24 */}
      <Win from={0} to={L[2]}>
        <Label x={960} y={185} start={ones} size={60} color={RED} weight={900}>24: three 1s on the left</Label>
        <Seats cx={960} y={SY} s={MS} start={0} segs={{ ...fixed('9', '10', 0), 0: redden('1', ones, many), 1: redden('1', ones + 5, many), 2: redden('1', ones + 10, many), 6: [seg('24', 'last', e24)] }} />
        <Label x={seatCx(1, 960, MS)} y={500} start={many} size={60} color={RED} weight={900}>three 1s</Label>
        <Label x={(seatCx(4, 960, MS) + seatCx(5, 960, MS)) / 2} y={500} start={twice} size={60} color={GRN} weight={900}>two 10s</Label>
        <Label x={960} y={600} start={wf(scene, 1, "ten isn't")} size={60} color={RED} weight={900}>10 isn&apos;t the mode</Label>
      </Win>
      {/* D 23 */}
      <Win from={L[2]} to={L[3]}>
        <Label x={960} y={185} start={u[0]} size={60} color={RED} weight={900}>23: 1, 1 and 2 on the left</Label>
        <Seats cx={960} y={SY} s={MS} start={L[2] - 30} segs={{ ...fixed('9', '10', L[2]), 0: redden('1', u[0], tie), 1: redden('1', u[1], tie), 2: [seg('2', 'free', u[2])], 6: [seg('23', 'last', L[2])] }} />
        <Label x={(seatCx(0, 960, MS) + seatCx(1, 960, MS)) / 2} y={500} start={wf(scene, 2, 'two ones')} size={60} color={RED} weight={900}>two 1s</Label>
        <Label x={(seatCx(4, 960, MS) + seatCx(5, 960, MS)) / 2} y={500} start={wf(scene, 2, 'two tens')} size={60} color={GRN} weight={900}>two 10s</Label>
        <Label x={960} y={600} start={tie} size={60} color={RED} weight={900}>a tie: 10 isn&apos;t the only mode</Label>
      </Win>
      {/* A 11 */}
      <Win from={L[3]} to={L[5]}>
        <Label x={960} y={185} start={wf(scene, 3, 'one more')} size={60} color={RED} weight={900}>11: one more than the mode</Label>
        <Seats cx={960} y={SY} s={MS} start={L[3] - 30} segs={{ ...fixed('9', '10', L[3]), 6: [seg('11', 'last', L[3], jump), seg('?', 'last', jump)] }} />
        <EqSplit x={960} y={540} center size={88} end={L[4]} parts={[[T`10 + 1 = 11`, wf(scene, 3, 'ten plus')]]} />
        <Win from={L[4]}>
          <div style={{ position: 'absolute', left: 300, top: 660, width: 1330, height: 8, borderRadius: 4, background: '#b8bfd0' }} />
          <div style={{ position: 'absolute', left: 370, top: 556, width: 110, height: 96, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${GRN}`, background: '#e3f8f0', color: GRN, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>10</div>
          <div style={{ position: 'absolute', left: tx - 55, top: 556 - 60 * Math.sin(Math.PI * j), width: 110, height: 96, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${AMB}`, background: '#fef1dc', color: AMB, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
          <Label x={980} y={570} start={jump + 16} size={60} color={AMB} weight={900}>far ahead is fine →</Label>
        </Win>
      </Win>
      {/* B 19 */}
      <Win from={L[5]}>
        <Label x={960} y={185} start={wf(scene, 5, 'can really')} size={60} color={C.ink} weight={900}>19 can really happen</Label>
        <Seats cx={960} y={SY} s={MS} start={L[5] - 30} segs={{ ...three(['1', '3', '4'], 'free', n), 3: [seg('9', 'med', n[3])], 4: [seg('10', 'ten', n[4])], 5: [seg('10', 'ten', n[5])], 6: [seg('19', 'last', n[6])] }} />
        <Label x={960} y={500} start={wf(scene, 6, 'every clue')} size={60} color={OK} weight={900}>every clue fits ✓</Label>
        <Label x={960} y={600} start={wf(scene, 6, 'leaves more')} size={60} color={RED} weight={900}>not the largest: 1, 2, 3 leaves more</Label>
      </Win>
      <ChoiceRow x={430} y={728} size={54} hot={hot} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; w: number; sz: number; m?: number[] }> = ({ y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(g(0), 'Seven positive whole numbers')} have {mk(g(1), 'mean 11')} and {mk(g(2), 'median 10')}. {mk(g(3), 'The only mode is 14.')} {mk(g(4), 'What is the greatest possible value of the largest number?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={280} w={1800} sz={56} m={[wf(scene, 0, 'seven positive'), wf(scene, 0, 'mean eleven'), wf(scene, 0, 'median ten'), wf(scene, 1, 'the only mode'), wf(scene, 1, 'what is')]} />
    <Seats cx={960} y={620} s={MS} start={-60} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={270} w={1250} sz={54} />
    <Seats cx={685} y={660} s={0.7} start={-60} />
    <Countdown scene={scene} seconds={5} x={1600} y={585} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const ans = wf(scene, 4, 'thirty three');
  const left = wf(scene, 2, 'left three'), least = wf(scene, 3, 'at least');
  const q = three(['?', '?', '?'], 'free', [left, left + 4, left + 8]);
  const segs: Record<number, Seg[]> = {
    0: [...q[0], seg('1', 'free', least)], 1: [...q[1], seg('2', 'free', least + 4)], 2: [...q[2], seg('3', 'free', least + 8)],
    3: [seg('10', 'med', wf(scene, 0, 'ten sits'))], 4: [seg('14', 'ten', wf(scene, 1, 'five and'))], 5: [seg('14', 'ten', wf(scene, 1, 'six with'))],
    6: [seg('?', 'last', wf(scene, 2, 'last seat'), ans), seg('33', 'last', ans)],
  };
  return (
    <>
      <Seats cx={960} y={MY} s={MS} start={-60} segs={segs} />
      <Share cx={960} y={MY} s={MS} start={left} label="39" />
      <EqSplit x={100} y={490} size={72} parts={[[T`7 \times 11`, wf(scene, 0, 'seven times')], [T`{}=77`, wf(scene, 0, 'seventy seven')]]} />
      <EqSplit x={100} y={610} size={72} parts={[[T`10 + 14 + 14`, wf(scene, 1, 'with the')], [T`{}=38`, wf(scene, 1, 'thirty eight')]]} />
      <EqSplit x={100} y={730} size={72} parts={[[T`77`, wf(scene, 2, 'seventy seven')], [T`{}-38`, wf(scene, 2, 'minus thirty eight')], [T`{}=39`, wf(scene, 2, 'thirty nine')]]} lastColor={AMB} />
      <EqSplit x={880} y={490} size={72} parts={[[T`1 + 2 + 3`, least], [T`{}=6`, wf(scene, 3, 'least six', 1)]]} />
      <EqSplit x={880} y={640} size={104} parts={[[T`39`, wf(scene, 3, 'thirty nine')], [T`{}-6`, wf(scene, 3, 'minus six')], [T`{}=33`, ans]]} lastColor={OK} />
      <Confetti x={1720} y={620} start={end} seed={9} />
      <Badge x={1720} y={620} value="33" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const lock = wf(scene, 1, 'lock in'), share = wf(scene, 1, 'share out');
  const big = wf(scene, 0, 'one number'), small = wf(scene, 0, 'the others');
  const sm = three(['1', '2', '3'], 'free', [small, small + 4, small + 8], L2);
  const sh = three(['?', '?', '?'], 'free', [share, share + 4, share + 8]);
  const segs = { ...fixed('9', '10', lock), 0: [...sm[0], ...sh[0]], 1: [...sm[1], ...sh[1]], 2: [...sm[2], ...sh[2]], 6: [seg('?', 'last', big)] };
  return (
    <>
      <Seats cx={960} y={260} s={0.9} start={-60} segs={segs} grow={1 + 0.25 * ease(f, big, 14)} />
      <Label x={960} y={560} start={big} end={L2} size={72} weight={900} color={AMB}>one big</Label>
      <Label x={960} y={670} start={small} end={L2} size={72} weight={900}>→ the others small</Label>
      <Label x={960} y={560} start={lock} size={68} weight={900}>Lock what the clues tell you</Label>
      <Label x={960} y={670} start={share} size={68} weight={900} color={AMB}>Share the rest</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy puzzling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-seats': SolSeats,
  'sol1-share': SolShare,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`): seven padlocked empty seats, the last one bigger with a "?", the three clues. No number in a seat.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["What's", <span key="u" style={{ color: RED }}>Hiding?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        {([['mean 8', SLATE], ['median 9', VIO], ['only mode 10', GRN]] as [string, string][]).map(([t, c]) => (
          <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 70, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>{t}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: -330, top: 380, width: 1320, height: 240 }}>
        <Seats cx={630} y={90} s={0.52} still labels={false} locks={7} grow={1.4} segs={{ 6: [seg('?', 'last', 0)] }} />
      </div>
    </div>
  </ThumbFrame>
);
