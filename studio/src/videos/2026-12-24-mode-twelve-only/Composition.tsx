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

export const SLUG = '2026-12-24-mode-twelve-only';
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

const W = (t: string) => <span>{t}</span>;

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
type Kind = 'empty' | 'mode' | 'nine' | 'free' | 'last' | 'ghost' | 'red' | 'ok';
type Seg = { t: string; k: Kind; s: number; e?: number };
const KS: Record<Kind, { bg: string; bd: string; fg: string; dash?: boolean }> = {
  empty: { bg: NEU, bd: '#cfd4e2', fg: C.ink },
  mode: { bg: 'rgba(12,194,129,0.16)', bd: GRN, fg: GRN },
  nine: { bg: 'rgba(123,97,255,0.16)', bd: VIO, fg: VIO },
  free: { bg: '#fff', bd: '#b8bfd0', fg: MET },
  last: { bg: 'rgba(245,159,10,0.16)', bd: AMB, fg: AMB },
  ghost: { bg: '#fff', bd: '#cfd4e2', fg: '#b3b9c9', dash: true },
  red: { bg: 'rgba(239,67,67,0.10)', bd: RED, fg: RED },
  ok: { bg: 'rgba(33,196,93,0.14)', bd: OK, fg: OK },
};
const Padlock: React.FC<{ s: number }> = ({ s }) => (
  <svg width={44 * s} height={56 * s} viewBox="0 0 44 56">
    <path d="M11 26 V16 a11 11 0 0 1 22 0 V26" fill="none" stroke={MET} strokeWidth={6} strokeLinecap="round" />
    <rect x={4} y={24} width={36} height={28} rx={7} fill={MET} />
    <circle cx={22} cy={37} r={4} fill="#fff" />
  </svg>
);
const SEAT_W = 150, SEAT_G = 24, SEAT_H = 140;
const seatCx = (i: number, cx: number, s: number) => cx - (7 * SEAT_W + 6 * SEAT_G) * s / 2 + i * (SEAT_W + SEAT_G) * s + (SEAT_W * s) / 2;
const Seats: React.FC<{
  cx: number; y: number; s?: number; start?: number; end?: number; segs?: Record<number, Seg[]>; labels?: boolean;
  locks?: number; tall?: number; glow?: Record<number, number>; still?: boolean;
}> = ({ cx, y, s = 1, start = 0, end = INF, segs = {}, labels = true, locks = 0, tall = 0, glow = {}, still = false }) => {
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
        const pp = seg && !still ? Math.min(1.1, 0.75 + 0.25 * pop(f, seg.s)) : 1; // starts at 75%, so a swap leaves no hole
        const gl = glow[i] !== undefined && f >= glow[i] ? 10 + 10 * Math.sin((f - glow[i]) / 5) : 0;
        const up = i === 6 ? tall : 0; // seat 7 can grow upwards
        return (
          <div key={i} style={{ opacity: a }}>
            <div style={{ position: 'absolute', left: x, top: y - up, width: sw, height: sh + up, boxSizing: 'border-box', borderRadius: 24 * s, background: st.bg, border: `${bw}px ${st.dash ? 'dashed' : 'solid'} ${st.bd}`, color: st.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, 84 * s), fontWeight: 900, transform: `scale(${pp})`, boxShadow: gl ? `0 0 ${gl}px ${VIO}` : '0 3px 10px rgba(30,40,80,0.10)' }}>
              {seg?.t}
            </div>
            {labels && <div style={{ position: 'absolute', left: x, top: y + sh + 2, width: sw, textAlign: 'center', fontSize: 48, fontWeight: 800, color: '#9aa1b2' }}>{i + 1}</div>}
            {i < locks && (
              <div style={{ position: 'absolute', left: x + sw / 2 - 22 * s * 1.2, top: y - up - 56 * s * 1.2 - 4, opacity: a }}>
                <Padlock s={s * 1.2} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
const seg = (t: string, k: Kind, s: number, e?: number): Seg => ({ t, k, s, e });

// ---------- question card and choices ----------
const CHOICES = ['28', '30', '31', '33', '34'];
const LET = 'ABCDE';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m?: number[]; start?: number }> = ({ x = 60, y, w, sz, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {mk(g(0), 'Seven positive whole numbers')} have {mk(g(1), 'mean 10')} and {mk(g(2), 'median 9')}. {mk(g(3), 'The number 12 is the only mode.')} {mk(g(4), 'What is the largest possible value of the largest number?')}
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
const TOPS = 0.8;
const BRY = 322; // brackets under the seat numbers of the top row
/** Bracket geometry under seats a..b of the top row. */
const span = (a: number, b: number, s = TOPS) => ({ x: seatCx(a, 960, s) - (SEAT_W * s) / 2, w: seatCx(b, 960, s) - seatCx(a, 960, s) + SEAT_W * s });
const CLUES: [string, string][] = [['mean 10', GRN], ['median 9', VIO], ['only mode 12', AMB]];

// ---------- intro ----------
const TALL = 90;
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const high = wf(scene, 0, 'how high');
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center', gap: 30 }}>
        {CLUES.map(([t, c], i) => {
          const s0 = i === 2 ? wf(scene, 0, 'only mode') : 4 + i * 8;
          return (
            <div key={i} style={{ background: c, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, s0, 8), transform: `scale(${Math.min(1.1, pop(f, s0))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{t}</div>
          );
        })}
      </div>
      <Seats cx={960} y={530} s={1} start={-60} locks={7} tall={TALL * ease(f, high, 50)} segs={{ 6: [seg('?', 'last', high)] }} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 16); // the row is in place before the card and choices fade in
  return (
    <>
      <Seats cx={960} y={530 - 390 * k} s={1 - 0.4 * k} start={-60} locks={k < 1 ? 7 : 0} tall={TALL * (1 - k)} segs={{ 6: [seg('?', 'last', -60)] }} />
      <QCard start={14} y={320} w={1800} sz={58} m={[wf(scene, 1, 'seven positive whole numbers'), wf(scene, 1, 'mean ten'), wf(scene, 1, 'median nine'), wf(scene, 2, 'number twelve'), wf(scene, 3, 'largest possible')]} />
      <ChoiceRow start={14} x={450} y={680} size={60} pulses={['twenty eight', 'thirty', 'thirty one', 'thirty three', 'thirty four'].map((p) => wf(scene, 4, p))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const med = wf(scene, 1, "it's nine", 1);
  const big = wf(scene, 1, 'small to big');
  return (
    <>
      <QCard x={40} y={130} w={1840} sz={48} />
      <Seats cx={960} y={320} s={0.62} start={-60} glow={{ 3: wf(scene, 1, 'the fourth', 1) }} />
      <Label x={440} y={333} start={big} size={56} weight={900}>small →</Label>
      <Label x={1470} y={333} start={big + 14} size={56} weight={900}>→ big</Label>
      <Chip x={960} y={475} center start={med} color={VIO} size={52}>median 9</Chip>
      <EqSplit x={100} y={595} size={72} parts={[[T`7 \times 10 =`, wf(scene, 0, 'seven times ten')], [T`70`, wf(scene, 0, 'seventy')]]} lastColor={GRN} />
      <Chip x={1130} y={600} start={wf(scene, 2, 'only mode')} color={AMB} size={52}>only mode 12</Chip>
      <Label x={1540} y={612} center={false} start={wf(scene, 2, 'more often')} size={50} color={AMB} weight={900}>= most often</Label>
      <ChoiceRow x={490} y={730} size={52} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} sz={52} y={140} />
    <ChoiceRow x={150} y={520} size={56} />
    <Seats cx={700} y={670} s={0.7} start={-60} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: the twelves ----------
const SolSeats: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const nine = wf(scene, 0, 'nine sits');
  const single = wf(scene, 2, 'single twelve');
  const two = wf(scene, 2, 'at least two');
  const held = wf(scene, 3, 'held');
  const aim = wf(scene, 3, 'aim higher');
  const b = span(4, 6, 1);
  const segs: Record<number, Seg[]> = {
    3: [seg('9', 'nine', nine)],
    4: [seg('12', 'ghost', single, L4), seg('12', 'mode', wf(scene, 4, 'five'))],
    5: [seg('12', 'ghost', two, aim), seg('12', 'mode', wf(scene, 4, 'six'))],
    6: [seg('12', 'ghost', held, aim), seg('?', 'last', wf(scene, 4, 'seat seven'))],
  };
  return (
    <>
      <Label x={960} y={150} start={wf(scene, 0, 'sorted list')} size={56} color={C.muted}>sorted: small → big</Label>
      <Seats cx={960} y={250} s={1} start={-60} segs={segs} />
      <Label x={seatCx(3, 960, 1)} y={456} start={wf(scene, 0, 'in the middle')} end={at(scene, 1)} size={52} color={VIO}>the middle</Label>
      {/* L2 */}
      <EqSplit x={960} y={620} end={L3} center size={84} parts={[[T`12 > 9`, wf(scene, 1, 'bigger than nine')]]} />
      <Bracket x={b.x} y={456} w={b.w} start={wf(scene, 1, 'to the right')} end={L3} color={GRN} label="every 12 goes here" />
      {/* L3 */}
      <Chip x={700} y={510} center start={single} end={two} color={GRN} soft size={60}>12: once</Chip>
      <Chip x={1220} y={510} center start={wf(scene, 2, 'every number')} end={two} color={VIO} soft size={60}>9: once</Chip>
      <Label x={960} y={516} start={wf(scene, 2, 'tie')} end={two} size={64} color={RED} weight={900}>tie</Label>
      <Chip x={960} y={680} center start={two} end={aim} color={GRN} size={68}>at least 2 twelves ✓</Chip>
      {/* L4 */}
      <Chip x={seatCx(6, 960, 1)} y={490} center start={wf(scene, 3, 'just twelve')} end={L5} color={RED} soft size={56}>largest = 12</Chip>
      <Label x={960} y={650} start={aim} end={wf(scene, 4, 'free to grow')} size={68} color={AMB} weight={900}>aim higher!</Label>
      {/* L5 */}
      <Chip x={seatCx(6, 960, 1)} y={490} center start={wf(scene, 4, 'free to grow')} color={AMB} size={56}>free to grow</Chip>
    </>
  );
};

// ---------- solution 1: the small seats ----------
const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = wf(scene, 2, 'seventy'), L4 = at(scene, 3); // L3 = the bar comes in with "seventy"
  const q = wf(scene, 1, 'three different');
  const nine = wf(scene, 1, 'second nine');
  const nums = sq(scene, 3, 'one two three', 'numbers are');
  const segs: Record<number, Seg[]> = {
    0: [seg('?', 'free', q, nums[0]), seg('1', 'free', nums[0])], 1: [seg('?', 'free', q + 4, nums[1]), seg('2', 'free', nums[1])], 2: [seg('?', 'free', q + 8, nums[2]), seg('3', 'free', nums[2])],
    3: [seg('9', 'nine', -60)], 4: [seg('12', 'mode', -60)], 5: [seg('12', 'mode', -60)], 6: [seg('?', 'last', -60)],
  };
  const reach = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - nine) / 26))); // 0 → 1 → 0
  // the bar of 70: widths in units; the left part stops at 13, so seat 7 never shows its true share
  const U = 1500 / 70, left = 20 - 7 * ease(f, wf(scene, 2, 'less'), 50);
  const bar = (x: number, w: number, bg: string, t: string, key: string) => (
    <div key={key} style={{ position: 'absolute', left: 210 + x * U, top: 520, width: w * U, height: 110, boxSizing: 'border-box', border: '4px solid #fff', borderRadius: 18, background: bg, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>{t}</div>
  );
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={segs} />
      <Chip x={960} y={420} center start={wf(scene, 0, 'exactly two')} end={L2} color={GRN} size={60}>exactly 2 twelves</Chip>
      <Chip x={960} y={550} center start={wf(scene, 0, 'every other')} end={L2} color={VIO} soft size={60}>every other number: once</Chip>
      <Label x={960} y={690} start={wf(scene, 0, 'no ties')} end={L2} size={64} color={RED} weight={900}>no ties!</Label>
      {/* L2 */}
      <Bracket {...span(0, 2)} y={BRY} start={q} end={L3} color={MET} label="3 different" />
      {f >= nine && f < L3 && (
        <div style={{ position: 'absolute', left: seatCx(2, 960, TOPS) - 60, top: 640 - 180 * reach, width: 120, height: 112, boxSizing: 'border-box', borderRadius: 20, border: `5px dashed ${RED}`, background: '#fff', color: RED, fontSize: 67, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, nine, 6) * (1 - ease(f, L3 - 7, 7)) }}>9</div>
      )}
      <Label x={960} y={660} center={false} start={nine + 14} end={L3} size={56} color={RED} weight={900}>no second 9</Label>
      {/* L3 */}
      <Win from={L3} to={L4}>
        <Label x={960} y={420} start={L3} size={64} weight={900}>total: 70</Label>
        {bar(0, left, MET, 'seats 1–3', 'l')}
        {bar(left, 33, GRN, '9 + 12 + 12', 'm')}
        {bar(left + 33, 37 - left, AMB, 'seat 7', 'r')}
        <Label x={350} y={660} start={wf(scene, 2, 'less')} size={64} color={MET} weight={900}>less</Label>
        <Label x={1450} y={660} start={wf(scene, 2, 'more')} size={64} color={AMB} weight={900}>→ more</Label>
      </Win>
      {/* L4 */}
      <Bracket {...span(0, 2)} y={BRY} start={wf(scene, 3, 'three smallest')} color={MET} label="smallest" />
      <EqSplit x={960} y={530} center size={92} lastColor={GRN} parts={[[T`1`, nums[0]], [T`{}+2`, nums[1]], [T`{}+3`, nums[2]], [T`{}=6`, wf(scene, 3, 'to six', 1)]]} />
    </>
  );
};

// ---------- solution 1: the last seat ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const a = sq(scene, 0, 'six nine twelve twelve thirty');
  const ans = wf(scene, 2, 'thirty one');
  const end = lineEnd(scene, 2);
  const segs: Record<number, Seg[]> = {
    0: [seg('1', 'free', -60)], 1: [seg('2', 'free', -60)], 2: [seg('3', 'free', -60)], 3: [seg('9', 'nine', -60)], 4: [seg('12', 'mode', -60)], 5: [seg('12', 'mode', -60)],
    6: [seg('?', 'last', -60, ans), seg('31', 'ok', ans)],
  };
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={segs} />
      <Bracket {...span(0, 2)} y={BRY} start={a[0]} color={MET} label="1 + 2 + 3 = 6" />
      <EqSplit x={100} y={424} size={76} parts={[[T`6`, a[0]], [T`{}+9`, a[1]], [T`{}+12`, a[2]], [T`{}+12`, a[3]], [T`{}=39`, a[4]]]} />
      <EqSplit x={100} y={520} size={76} lastColor={OK} parts={[[T`70 - 39`, wf(scene, 1, 'from seventy')], [T`{}=31`, ans]]} />
      <Win from={L3} to={INF}>
        <ChoiceRow x={440} y={755} size={52} greenAt={wf(scene, 2, 'choice c')} />
        <Confetti x={1620} y={530} start={end} seed={5} />
        <Badge x={1620} y={530} value="31" start={end} />
      </Win>
      <Chip x={100} y={655} start={wf(scene, 3, 'thirty one')} color={GRN} size={52}>mean 10 ✓</Chip>
      <Chip x={480} y={655} start={wf(scene, 3, 'nine')} color={VIO} size={52}>median 9 ✓</Chip>
      <Chip x={880} y={655} start={wf(scene, 3, 'twelve', 0, 0, 1)} color={AMB} size={52}>only mode 12 ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the balance beam ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const PX = 600, BY = 500, U = 13; // pivot x, beam y, px per 1
  const vals = sq(scene, 2, 'one two three', 'allow');
  const gaps = sq(scene, 2, 'nine eight seven');
  const tw = wf(scene, 4, 'each twelve'), ab = wf(scene, 4, 'two above');
  const lastN = wf(scene, 5, 'last number'), up = wf(scene, 5, 'twenty one'), ans = wf(scene, 6, 'thirty one');
  // [x offset, value, value frame, gap (minus = below ten), gap frame]
  const cols: [number, string, number, number, number][] = [
    [-490, '1', vals[0], -9, gaps[0]], [-370, '2', vals[1], -8, gaps[1]], [-250, '3', vals[2], -7, gaps[2]],
    [-130, '9', wf(scene, 3, 'median nine'), -1, wf(scene, 3, 'one below')],
    [130, '12', tw, 2, ab], [250, '12', tw + 5, 2, ab + 5], [370, f >= ans ? '31' : '?', lastN, 21, up],
  ];
  const net = cols.reduce((s, [, , , g, st]) => s + g * ease(f, st, 24), 0); // below ten pulls the left side down
  const p = sq(scene, 3, 'nine eight seven one twenty', 'below');
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, 0, 12) }}>
        <path d={`M${PX} ${BY + 6} l-56 130 h112 z`} fill={AMB} />
      </svg>
      <Label x={PX} y={BY + 145} start={wf(scene, 0, 'mean ten')} size={56} color={AMB} weight={900}>mean 10</Label>
      <div style={{ position: 'absolute', left: PX - 560, top: BY, width: 1120, height: 0, transform: `rotate(${(net / 25) * 3}deg)`, opacity: ease(f, 0, 12) }}>
        <div style={{ position: 'absolute', left: 0, top: -7, width: 1120, height: 14, borderRadius: 7, background: C.ink }} />
        {cols.map(([x, v, vs, g, gs], i) => {
          const h = Math.abs(g) * U * ease(f, gs, 24);
          const col = g < 0 ? VIO : i === 6 ? AMB : GRN;
          const cx = 560 + x;
          return (
            <div key={i}>
              {f >= vs && <div style={{ position: 'absolute', left: cx - 52, top: g < 0 ? -91 : 15, width: 104, height: 76, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${col}`, background: '#fff', color: C.ink, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, vs, 8) }}>{v}</div>}
              {f >= gs && <div style={{ position: 'absolute', left: cx - 38, top: g < 0 ? 7 : -7 - h, width: 76, height: h, background: col, borderRadius: g < 0 ? '0 0 12px 12px' : '12px 12px 0 0' }} />}
              {f >= gs && <div style={{ position: 'absolute', left: cx - 60, width: 120, top: g < 0 ? 9 + h : -9 - h - 66, textAlign: 'center', fontSize: 56, lineHeight: '66px', fontWeight: 900, color: col, opacity: ease(f, gs, 8) }}>{Math.abs(g)}</div>}
            </div>
          );
        })}
      </div>
      <Chip x={1180} y={150} start={wf(scene, 1, 'below ten')} color={VIO} size={52}>below 10</Chip>
      <Label x={1505} y={156} start={wf(scene, 1, 'must match')} size={60} weight={900}>=</Label>
      <Chip x={1550} y={150} start={wf(scene, 1, 'above ten')} color={GRN} size={52}>above 10</Chip>
      <EqSplit x={1180} y={275} size={64} color={VIO} parts={[[T`9`, p[0]], [T`{}+8`, p[1]], [T`{}+7`, p[2]], [T`{}+1`, p[3]], [T`{}=25`, p[4]]]} />
      <EqSplit x={1180} y={385} size={64} color={GRN} parts={[[T`2 + 2`, wf(scene, 4, 'the pair')], [T`{}=4`, wf(scene, 4, 'four')]]} />
      <EqSplit x={1180} y={495} size={64} lastColor={AMB} parts={[[T`25`, wf(scene, 5, 'twenty five')], [T`{}-4`, wf(scene, 5, 'minus four')], [T`{}=21`, up]]} />
      <EqSplit x={1180} y={605} size={64} lastColor={OK} parts={[[T`10`, wf(scene, 6, 'ten')], [T`{}+21`, wf(scene, 6, 'twenty one')], [T`{}=31`, ans]]} />
      <Chip x={1130} y={735} start={wf(scene, 7, 'small gaps')} color={VIO} soft size={52}>small gaps, no big total</Chip>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const hot: [number, number, number][] = [[4, wf(scene, 0, 'thirty four'), L[2]], [3, L[2], L[3]], [1, L[3], L[5]], [0, L[5], INF]];
  /** Seats 1–7 of a trap list: `s` = frame of each seat, `red` = seats that turn red at a frame. */
  const row = (v: number[], s: number[], red: Record<number, number> = {}): Record<number, Seg[]> =>
    Object.fromEntries(v.map((n, i) => {
      const k: Kind = n === 9 ? 'nine' : n === 12 ? 'mode' : i === 6 ? 'last' : 'free';
      return [i, red[i] === undefined ? [seg(`${n}`, k, s[i])] : [seg(`${n}`, k, s[i], red[i]), seg(`${n}`, 'red', red[i])]];
    }));
  const Head: React.FC<{ n: number; start: number; t: string; ts: number }> = ({ n, start, t, ts }) => (
    <EqSplit x={960} y={190} center size={80} parts={[[<span key="n" style={{ color: RED }}>{n}:</span>, start], [W(t), ts]]} />
  );
  const SY = 315;
  const a = wf(scene, 0, 'thirty four'), a1 = wf(scene, 0, 'three ones');
  const b1 = sq(scene, 2, 'one one two', 'used'), tie = wf(scene, 2, 'tie');
  const c12 = wf(scene, 3, 'single twelve', 1), c13 = wf(scene, 3, 'thirteen'), once = wf(scene, 4, 'just once');
  const d = sq(scene, 5, 'two three four', 'seats at two');
  return (
    <>
      <Card x={60} y={150} w={1800} h={555} start={0} />
      <Win from={0} to={L[2]}>
        <Head n={34} start={a} t="three 1s on the left" ts={a1} />
        <Seats cx={960} y={SY} s={0.8} start={0} segs={row([1, 1, 1, 9, 12, 12, 34], [a1, a1 + 5, a1 + 10, a, a, a, a], { 0: wf(scene, 1, 'three times'), 1: wf(scene, 1, 'three times'), 2: wf(scene, 1, 'three times') })} />
        <Label x={seatCx(1, 960, 0.8)} y={490} start={wf(scene, 1, 'three times')} size={60} color={RED} weight={900}>three 1s</Label>
        <Label x={seatCx(4.5, 960, 0.8)} y={490} start={wf(scene, 1, 'only twice')} size={60} color={GRN} weight={900}>two 12s</Label>
        <Label x={960} y={595} start={wf(scene, 1, "twelve isn't")} size={64} color={RED} weight={900}>12 isn&apos;t the mode</Label>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Head n={33} start={L[2]} t="1, 1, 2 on the left" ts={b1[0]} />
        <Seats cx={960} y={SY} s={0.8} start={L[2]} segs={row([1, 1, 2, 9, 12, 12, 33], [b1[0], b1[1], b1[2], L[2], L[2], L[2], L[2]], { 0: tie, 1: tie, 4: tie, 5: tie })} />
        <Label x={seatCx(0.5, 960, 0.8)} y={490} start={wf(scene, 2, 'two ones')} size={60} color={RED} weight={900}>two 1s</Label>
        <Label x={seatCx(4.5, 960, 0.8)} y={490} start={wf(scene, 2, 'two twelves')} size={60} color={RED} weight={900}>two 12s</Label>
        <Label x={960} y={595} start={tie} size={64} color={RED} weight={900}>a tie: 12 isn&apos;t the only mode</Label>
      </Win>
      <Win from={L[3]} to={L[5]}>
        <Head n={30} start={L[3]} t="one 12, then a 13" ts={c12} />
        <Seats cx={960} y={SY} s={0.8} start={L[3]} segs={row([1, 2, 3, 9, 12, 13, 30], [L[3], L[3], L[3], L[3], c12, c13, L[3]], { 4: once, 5: once })} />
        <Label x={960} y={490} start={once} size={60} color={RED} weight={900}>every number just once</Label>
        <Label x={960} y={595} start={wf(scene, 4, "twelve isn't")} size={64} color={RED} weight={900}>12 isn&apos;t the only mode</Label>
      </Win>
      <Win from={L[5]}>
        <Head n={28} start={L[5]} t="start the left seats at 2" ts={wf(scene, 5, 'started')} />
        <Seats cx={960} y={SY} s={0.8} start={L[5]} segs={row([2, 3, 4, 9, 12, 12, 28], [d[0], d[1], d[2], L[5], L[5], L[5], L[5]])} />
        <Chip x={960} y={492} center start={wf(scene, 6, 'every clue')} color={GRN} soft size={56}>fits every clue ✓</Chip>
        <Label x={960} y={600} start={wf(scene, 6, 'starting at one')} size={64} color={RED} weight={900}>not the largest: start at 1</Label>
      </Win>
      <ChoiceRow x={490} y={735} size={52} hot={hot} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; w: number; sz: number; m?: number[] }> = ({ y, w, sz, m = [] }) => {
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4 }}>
      {mk(g(0), 'Seven positive whole numbers')} have {mk(g(1), 'mean 12')} and {mk(g(2), 'median 8')}. {mk(g(3), '11 is the only mode.')} {mk(g(4), 'What is the largest possible value of the largest number?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={270} w={1800} sz={58} m={[wf(scene, 0, 'seven positive'), wf(scene, 0, 'mean twelve'), wf(scene, 0, 'median eight'), wf(scene, 1, 'eleven is'), wf(scene, 1, 'largest possible')]} />
    <Seats cx={960} y={600} s={1} start={-60} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={-30} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={260} w={1250} sz={54} />
    <Seats cx={700} y={650} s={0.8} start={-60} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const ghost = wf(scene, 1, 'eleven in');
  const n = sq(scene, 2, 'one two three', 'get');
  const a = sq(scene, 3, 'six eight eleven eleven thirty');
  const ans = wf(scene, 4, 'forty eight');
  const segs: Record<number, Seg[]> = {
    0: [seg('1', 'free', n[0])], 1: [seg('2', 'free', n[1])], 2: [seg('3', 'free', n[2])],
    3: [seg('8', 'nine', wf(scene, 0, 'eight sits'))],
    4: [seg('11', 'mode', wf(scene, 1, 'five'))], 5: [seg('11', 'mode', wf(scene, 1, 'six'))],
    6: [seg('11', 'ghost', ghost, L3), seg('?', 'last', L3, ans), seg('48', 'ok', ans)],
  };
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={segs} />
      <EqSplit x={100} y={440} end={L4} size={84} lastColor={GRN} parts={[[T`7 \times 12 =`, wf(scene, 0, 'seven times twelve')], [T`84`, wf(scene, 0, 'eighty four')]]} />
      <Chip x={seatCx(6, 960, TOPS)} y={330} center start={wf(scene, 1, 'stop the largest')} end={L3} color={RED} soft size={56}>largest = 11</Chip>
      <Chip x={100} y={600} start={wf(scene, 1, 'two elevens')} end={L3} color={GRN} size={60}>exactly 2 elevens</Chip>
      <Chip x={100} y={600} start={wf(scene, 2, 'everything else')} end={L4} color={VIO} soft size={60}>every other number: once</Chip>
      <Bracket {...span(0, 2)} y={BRY} start={a[0]} color={MET} label="1 + 2 + 3 = 6" />
      <EqSplit x={100} y={470} size={84} parts={[[T`6`, a[0]], [T`{}+8`, a[1]], [T`{}+11`, a[2]], [T`{}+11`, a[3]], [T`{}=36`, a[4]]]} />
      <EqSplit x={100} y={620} size={84} lastColor={OK} parts={[[T`84`, wf(scene, 3, 'eighty four')], [T`{}-36`, wf(scene, 3, 'minus thirty six')], [T`{}=48`, ans]]} />
      <Confetti x={1500} y={600} start={end} seed={9} />
      <Badge x={1500} y={600} value="48" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const one = wf(scene, 0, 'one number large'), small = wf(scene, 0, 'others as small'), watch = wf(scene, 1, 'watch the mode');
  const segs: Record<number, Seg[]> = {
    0: [seg('1', 'free', small)], 1: [seg('2', 'free', small + 4)], 2: [seg('3', 'free', small + 8)],
    3: [seg('9', 'nine', -60)], 4: [seg('12', 'mode', -60)], 5: [seg('12', 'mode', -60)], 6: [seg('31', 'last', one)],
  };
  return (
    <>
      <Seats cx={960} y={240} s={TOPS} start={-60} segs={segs} tall={60 * ease(f, one, 24)} />
      <Card x={260} y={450} w={1400} h={130} start={one} color={GRN} />
      <Label x={960} y={476} start={one} size={64} weight={900}>one big → keep the others small</Label>
      <Card x={260} y={620} w={1400} h={200} start={watch} color={AMB} />
      <Label x={960} y={640} start={watch} size={64} weight={900} color={AMB}>watch the mode</Label>
      <Label x={960} y={724} start={wf(scene, 1, 'small number')} size={56}>a repeat can tie with it, or beat it</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Until next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-seats': SolSeats,
  'sol1-small': SolSmall,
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

// Thumbnail (`<slug>-thumb`): seven locked empty seats, the last one taller. No number in any seat.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How High', <span key="u" style={{ color: RED }}>Up?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        {CLUES.map(([t, c]) => (
          <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '2px 36px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>{t}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: -330, top: 340, width: 1320, height: 260 }}>
        <Seats cx={660} y={150} s={0.54} still labels={false} locks={7} tall={60} segs={{ 6: [seg('?', 'last', 0)] }} />
      </div>
    </div>
  </ThumbFrame>
);
