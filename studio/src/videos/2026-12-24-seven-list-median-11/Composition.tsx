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

export const SLUG = '2026-12-24-seven-list-median-11';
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
type Kind = 'empty' | 'mode' | 'med' | 'free' | 'last' | 'ghost' | 'red' | 'ok';
type Seg = { t: string; k: Kind; s: number; e?: number };
const KS: Record<Kind, { bg: string; bd: string; fg: string; dash?: boolean }> = {
  empty: { bg: NEU, bd: '#cfd4e2', fg: C.ink },
  mode: { bg: 'rgba(12,194,129,0.16)', bd: GRN, fg: GRN },
  med: { bg: 'rgba(123,97,255,0.16)', bd: VIO, fg: VIO },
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
  locks?: number; tall?: number; apart?: number; glow?: Record<number, number>; still?: boolean;
}> = ({ cx, y, s = 1, start = 0, end = INF, segs = {}, labels = true, locks = 0, tall = 0, apart = 0, glow = {}, still = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const sw = SEAT_W * s, sg = SEAT_G * s, sh = SEAT_H * s;
  const left = cx - (7 * sw + 6 * sg) / 2;
  const bw = Math.max(4, 6 * s);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: still ? 1 : 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: 7 }, (_, i) => {
        const x = left + i * (sw + sg) + (i === 6 ? apart : 0);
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
const CHOICES = ['27', '29', '30', '32', '36'];
const LET = 'ABCDE';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m?: number[]; start?: number }> = ({ x = 60, y, w, sz, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A list of {mk(g(0), '7 positive whole numbers')} has {mk(g(1), 'mean 10')} and {mk(g(2), 'median\u00a011')}. {mk(g(3), 'The number 12 appears more often than any other number.')} {mk(g(4), 'What is the largest possible value of the largest number in the list?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; hot?: [number, number, number][] }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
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
/** Bracket geometry under seats a..b of the top row. */
const span = (a: number, b: number, s = TOPS) => ({ x: seatCx(a, 960, s) - (SEAT_W * s) / 2, w: seatCx(b, 960, s) - seatCx(a, 960, s) + SEAT_W * s });
const CLUES: [string, string][] = [['mean 10', C.blue], ['median 11', VIO], ['12 most often', GRN]];

// ---------- intro ----------
const TALL = 90;
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const high = wf(scene, 0, 'how far');
  return (
    <>
      <Chip x={960} y={190} center start={wf(scene, 0, 'mean')} color={C.blue} size={76}>mean 10</Chip>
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
      <QCard start={14} y={325} w={1800} sz={54} m={[wf(scene, 1, 'seven positive whole numbers'), wf(scene, 1, 'mean ten'), wf(scene, 1, 'median eleven'), wf(scene, 2, 'number twelve'), wf(scene, 3, 'largest possible')]} />
      <ChoiceRow start={14} x={450} y={665} size={60} pulses={['twenty seven', 'twenty nine', 'thirty', 'thirty two', 'thirty six'].map((p) => wf(scene, 4, p))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const med = wf(scene, 1, "it's eleven", 1);
  const big = wf(scene, 1, 'small to big');
  return (
    <>
      <QCard x={40} y={130} w={1840} sz={48} />
      <Seats cx={960} y={372} s={0.62} start={-60} glow={{ 3: wf(scene, 1, 'the fourth', 1) }} />
      <Label x={440} y={385} start={big} size={56} weight={900}>small →</Label>
      <Label x={1470} y={385} start={big + 14} size={56} weight={900}>→ big</Label>
      <Chip x={960} y={523} center start={med} color={VIO} size={52}>median 11</Chip>
      <EqSplit x={100} y={615} size={72} parts={[[T`7 \times 10 =`, wf(scene, 0, 'seven times ten')], [T`70`, wf(scene, 0, 'seventy')]]} lastColor={C.blue} />
      <Chip x={1080} y={622} start={wf(scene, 2, 'most common')} color={GRN} size={52}>12 most often</Chip>
      <Label x={1530} y={634} center={false} start={wf(scene, 2, 'nothing may tie')} size={54} color={RED} weight={900}>no ties</Label>
      <ChoiceRow x={490} y={735} size={52} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} sz={52} y={140} />
    <ChoiceRow x={150} y={520} size={56} />
    <Seats cx={700} y={645} s={0.7} start={-60} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: the twelves ----------
const SolSeats: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const eleven = wf(scene, 0, 'eleven sits');
  const single = wf(scene, 2, 'single twelve');
  const two = wf(scene, 2, 'at least two');
  const held = wf(scene, 3, 'held');
  const aim = wf(scene, 3, 'aim higher');
  const b = span(4, 6, 1);
  const segs: Record<number, Seg[]> = {
    3: [seg('11', 'med', eleven)],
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
      <EqSplit x={960} y={620} end={L3} center size={84} parts={[[T`12 > 11`, wf(scene, 1, 'bigger than eleven')]]} />
      <Bracket x={b.x} y={456} w={b.w} start={wf(scene, 1, 'to the right')} end={L3} color={GRN} label="every 12 goes here" />
      {/* L3 */}
      <Chip x={700} y={510} center start={single} end={two} color={GRN} soft size={60}>12: once</Chip>
      <Chip x={1220} y={510} center start={wf(scene, 2, 'every number')} end={two} color={VIO} soft size={60}>11: once</Chip>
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
  const L2 = at(scene, 1);
  const o = sq(scene, 1, 'one one one', 'seats be');
  const beat = wf(scene, 1, 'three ones');
  const p = sq(scene, 1, 'one one two', 'two twelves');
  const tie = wf(scene, 1, 'a tie', 1);
  const q = wf(scene, 2, 'three different');
  const nums = sq(scene, 2, 'one two three', 'smallest are');
  const small = (i: number): Seg[] => [
    seg('1', 'free', o[i], beat), seg('1', 'red', beat, p[0]),
    ...(i < 2 ? [seg('1', 'free', p[i], tie), seg('1', 'red', tie, q)] : [seg('2', 'free', p[2], q)]),
    seg('?', 'free', q + i * 4, nums[i]), seg(`${i + 1}`, 'free', nums[i]),
  ];
  const segs: Record<number, Seg[]> = {
    0: small(0), 1: small(1), 2: small(2),
    3: [seg('11', 'med', -60)], 4: [seg('12', 'mode', -60)], 5: [seg('12', 'mode', -60)], 6: [seg('?', 'last', -60)],
  };
  return (
    <>
      <Seats cx={960} y={250} s={1} start={-60} segs={segs} />
      <Chip x={960} y={500} center start={wf(scene, 0, 'exactly two')} end={L2} color={GRN} size={64}>exactly 2 twelves</Chip>
      <Chip x={960} y={620} center start={wf(scene, 0, 'every other')} end={L2} color={VIO} soft size={64}>every other number: once</Chip>
      <Label x={960} y={750} start={wf(scene, 0, 'no ties')} end={L2} size={68} color={RED} weight={900}>no ties!</Label>
      {/* L2 */}
      <Label x={960} y={560} start={beat} end={p[0]} size={80} color={RED} weight={900}>three 1s beat two 12s</Label>
      <Label x={960} y={560} start={tie} end={q} size={80} color={RED} weight={900}>two 1s tie two 12s</Label>
      {/* L3 */}
      <Bracket {...span(0, 2, 1)} y={456} start={q} end={wf(scene, 2, 'the smallest', 1)} color={MET} label="3 different" labelSize={60} />
      <Bracket {...span(0, 2, 1)} y={456} start={wf(scene, 2, 'the smallest', 1)} color={MET} label="the smallest" labelSize={60} />
    </>
  );
};

// ---------- solution 1: the last seat ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const a = sq(scene, 0, 'one two three eleven twelve twelve forty');
  const ans = wf(scene, 2, 'twenty nine');
  const end = lineEnd(scene, 2);
  const segs: Record<number, Seg[]> = {
    0: [seg('1', 'free', -60)], 1: [seg('2', 'free', -60)], 2: [seg('3', 'free', -60)], 3: [seg('11', 'med', -60)], 4: [seg('12', 'mode', -60)], 5: [seg('12', 'mode', -60)],
    6: [seg('?', 'last', -60, ans), seg('29', 'ok', ans)],
  };
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={segs} />
      <EqSplit x={100} y={375} size={76} parts={[[T`1`, a[0]], [T`{}+2`, a[1]], [T`{}+3`, a[2]], [T`{}+11`, a[3]], [T`{}+12`, a[4]], [T`{}+12`, a[5]], [T`{}=41`, a[6]]]} />
      <EqSplit x={100} y={495} size={88} lastColor={OK} parts={[[T`70 - 41`, wf(scene, 1, 'from seventy', 1)], [T`{}=29`, ans]]} />
      <Win from={L3} to={INF}>
        <ChoiceRow x={490} y={755} size={52} greenAt={wf(scene, 2, 'choice b')} />
        <Confetti x={1620} y={530} start={end} seed={5} />
        <Badge x={1620} y={530} value="29" start={end} />
      </Win>
      <Chip x={100} y={640} start={wf(scene, 3, 'twenty nine')} color={C.blue} size={52}>mean 10 ✓</Chip>
      <Chip x={480} y={640} start={wf(scene, 3, 'eleven')} color={VIO} size={52}>median 11 ✓</Chip>
      <Chip x={910} y={640} start={wf(scene, 3, 'twelve', 0, 0, 1)} color={GRN} size={52}>12 most often ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: trade unit blocks ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = 570, SY = 630, BASE = 618, BH = 15.5, BW = 92, POOLX = 1112; // a stack of `value` blocks stands on every seat
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const V = [5, 6, 7, 11, 12, 12, 17];
  const vs = sq(scene, 1, 'five six seven eleven twelve twelve seventeen');
  const give = wf(scene, 2, 'give it'), given = give + 24, back = L[3] - 18;
  const drop = [wf(scene, 3, 'five drops', 1), wf(scene, 3, 'six drops', 1), wf(scene, 3, 'seven drops', 1)];
  const down = [wf(scene, 3, 'to one', 1), wf(scene, 3, 'to two', 1), wf(scene, 3, 'to three', 1)];
  const by4 = wf(scene, 3, 'by four', 1);
  const climb = wf(scene, 4, 'climbs'), ans = wf(scene, 4, 'twenty nine');
  const cxs = V.map((_, i) => seatCx(i, CX, TOPS));
  const by = (k: number) => BASE - (k + 1) * BH;
  const kind = (i: number): Kind => (i < 3 ? 'free' : i === 3 ? 'med' : i < 6 ? 'mode' : 'last');
  const segs: Record<number, Seg[]> = Object.fromEntries(V.map((v, i) => [i, [seg(`${v}`, kind(i), vs[i])]]));
  segs[0].push(seg('4', 'free', give, back + 14), seg('5', 'free', back + 14, down[0]));
  segs[6].push(seg('18', 'last', given, back + 6), seg('17', 'last', back + 6, ans), seg('29', 'ok', ans));
  for (const i of [0, 1, 2]) segs[i].push(seg(`${i + 1}`, 'free', down[i]));
  const mix = (a: number, b: number, p: number) => a + (b - a) * p;
  /** Up, over, down: a block's path from (x0, y0) to (x1, y1) at height `top`, so it never cuts through a stack. */
  const hop = (x0: number, y0: number, x1: number, y1: number, top: number, p: number): [number, number] => {
    const up = Math.min(1, p / 0.3), over = Math.min(1, Math.max(0, (p - 0.3) / 0.45)), dn = Math.max(0, (p - 0.75) / 0.25);
    return [mix(x0, x1, over), dn > 0 ? mix(top, y1, dn) : mix(y0, top, up)];
  };
  const block = (x: number, y: number, c: string, o: number, key: string) => (
    <div key={key} style={{ position: 'absolute', left: x - BW / 2, top: y, width: BW, height: BH - 3, borderRadius: 4, background: c, opacity: o }} />
  );
  return (
    <>
      <Seats cx={CX} y={SY} s={TOPS} start={0} segs={segs} />
      {V.map((v, i) => Array.from({ length: i < 3 ? v - 4 : v }, (_, k) => block(cxs[i], by(k), KS[kind(i)].bd, ease(f, vs[i] + k, 8), `${i}-${k}`)))}
      {[0, 1, 2].map((i) => [0, 1, 2, 3].map((j) => {
        const k = V[i] - 1 - j, n = i * 4 + j, c = 11 - n; // c: the top pool block climbs first
        const p1 = ease(f, drop[i] + j * 3, 24), p2 = ease(f, climb + c * 3, 18);
        const p0 = n === 0 ? ease(f, give, 24) - ease(f, back, 16) : 0; // the one-block demo, there and back
        const poolY = BASE - (n + 1) * BH - i * 18;
        let [x, y] = p2 > 0 ? hop(POOLX, poolY, cxs[6], by(17 + c), by(17 + c) - BH, p2) : hop(cxs[i], by(k), POOLX, poolY, by(17) - 10, p1);
        x = mix(x, cxs[6], p0);
        y = mix(y, by(17), p0) - 150 * Math.sin(Math.PI * p0);
        return block(x, y, p1 > 0 || p0 > 0 ? AMB : KS.free.bd, ease(f, vs[i] + k, 8), `m${n}`);
      }))}
      {[0, 1, 2].map((i) => <Label key={i} x={cxs[i]} y={430} start={by4 + i * 3} end={L[6]} size={60} color={AMB} weight={900}>−4</Label>)}
      {f >= wf(scene, 6, 'lock them') && [3, 4, 5].map((i) => (
        <div key={i} style={{ position: 'absolute', left: cxs[i] - 26, top: by(V[i] - 1) - 78, opacity: ease(f, wf(scene, 6, 'lock them') + (i - 3) * 4, 8) }}><Padlock s={1.2} /></div>
      ))}
      {/* right panel */}
      <Label x={1220} y={290} center={false} start={wf(scene, 0, 'start with')} end={L[1]} size={64} weight={900}>1. a list that fits</Label>
      <Label x={1220} y={400} center={false} start={wf(scene, 0, 'then trade', 1)} end={L[1]} size={64} weight={900} color={AMB}>2. trade!</Label>
      <Chip x={1220} y={170} start={wf(scene, 1, 'seventy')} color={C.blue} size={60}>total: 70</Chip>
      <Chip x={1220} y={310} start={wf(scene, 1, 'every clue')} end={L[2]} color={C.blue} soft size={52}>mean 10 ✓</Chip>
      <Chip x={1220} y={420} start={wf(scene, 1, 'every clue') + 6} end={L[2]} color={VIO} soft size={52}>median 11 ✓</Chip>
      <Chip x={1220} y={530} start={wf(scene, 1, 'every clue') + 12} end={L[2]} color={GRN} soft size={52}>12 most often ✓</Chip>
      <Label x={1220} y={310} center={false} start={wf(scene, 2, 'take one')} end={L[3]} size={64} weight={900} color={MET}>left seat: −1</Label>
      <Label x={1220} y={410} center={false} start={give} end={L[3]} size={64} weight={900} color={AMB}>last seat: +1</Label>
      <Label x={1220} y={530} center={false} start={wf(scene, 2, 'stays seventy')} end={L[3]} size={64} weight={900} color={C.blue}>still 70 ✓</Label>
      <EqSplit x={1220} y={290} size={72} lastColor={AMB} parts={[[T`4 + 4 + 4`, L[4]], [T`{}=12`, wf(scene, 4, 'twelve trades')]]} />
      <EqSplit x={1220} y={395} size={72} lastColor={OK} parts={[[T`17`, wf(scene, 4, 'seventeen')], [T`{}+12`, wf(scene, 4, 'by twelve', 1)], [T`{}=29`, ans]]} />
      <Win from={L[5]} to={wf(scene, 6, "can't shrink")}>
        <Tiles x={1220} y={535} vals={['0', '2', '3']} red={[0]} start={wf(scene, 5, 'one of them')} />
        <Label x={1600} y={552} center={false} start={wf(scene, 5, 'zero')} size={60} color={RED} weight={900}>zero ✗</Label>
        <Tiles x={1220} y={670} vals={['1', '1', '3']} red={[0, 1]} start={wf(scene, 5, 'two of them')} />
        <Label x={1600} y={687} center={false} start={wf(scene, 5, 'match')} size={60} color={RED} weight={900}>match ✗</Label>
      </Win>
      <Label x={1220} y={550} center={false} start={wf(scene, 6, "can't shrink")} end={L[7]} size={64} weight={900} color={MET}>11, 12, 12: locked</Label>
      <Chip x={1220} y={540} start={wf(scene, 7, 'a list')} color={VIO} soft size={56}>one list that fits</Chip>
      <Chip x={1220} y={660} start={wf(scene, 7, 'stretch')} color={VIO} size={56}>→ stretch it</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};
/** Three loose number tiles; the ones in `red` break a rule. */
const Tiles: React.FC<{ x: number; y: number; vals: string[]; red: number[]; start: number }> = ({ x, y, vals, red, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((t, i) => {
        const k = KS[red.includes(i) ? 'red' : 'free'];
        return <div key={i} style={{ position: 'absolute', left: x + i * 118, top: y, width: 104, height: 104, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, background: k.bg, border: `6px solid ${k.bd}`, color: k.fg, opacity: ease(f, start + i * 3, 8) }}>{t}</div>;
      })}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const hot: [number, number, number][] = [[3, wf(scene, 0, 'thirty two'), L[2]], [2, L[2], L[3]], [4, L[3], L[5]], [0, L[5], INF]];
  /** Seats 1–7 of a trap list: `s` = frame of each seat, `red` = seats that turn red at a frame. */
  const row = (v: number[], s: number[], red: Record<number, number> = {}): Record<number, Seg[]> =>
    Object.fromEntries(v.map((n, i) => {
      const k: Kind = n === 11 ? 'med' : n === 12 ? 'mode' : i === 6 ? 'last' : 'free';
      return [i, red[i] === undefined ? [seg(`${n}`, k, s[i])] : [seg(`${n}`, k, s[i], red[i]), seg(`${n}`, 'red', red[i])]];
    }));
  const Head: React.FC<{ n: number; start: number; t: string; ts: number }> = ({ n, start, t, ts }) => (
    <EqSplit x={960} y={190} center size={80} parts={[[<span key="n" style={{ color: RED }}>{n}:</span>, start], [W(t), ts]]} />
  );
  const SY = 315;
  const a = wf(scene, 0, 'thirty two'), a1 = wf(scene, 0, 'three ones'), a3 = wf(scene, 1, 'three times');
  const ten = wf(scene, 2, 'ten'), no10 = wf(scene, 2, 'the median');
  const c = sq(scene, 3, 'one two three four', 'counted'), four = wf(scene, 4, 'seat four');
  const d = sq(scene, 5, 'one three four eleven twelve twelve twenty', 'happen');
  return (
    <>
      <Card x={60} y={150} w={1800} h={555} start={0} />
      <Win from={0} to={L[2]}>
        <Head n={32} start={a} t="three 1s on the left" ts={a1} />
        <Seats cx={960} y={SY} s={0.8} start={0} segs={row([1, 1, 1, 11, 12, 12, 32], [a1, a1 + 5, a1 + 10, a, a, a, a], { 0: a3, 1: a3, 2: a3 })} />
        <Label x={seatCx(1, 960, 0.8)} y={490} start={a3} size={60} color={RED} weight={900}>three 1s</Label>
        <Label x={seatCx(4.5, 960, 0.8)} y={490} start={wf(scene, 1, 'only twice')} size={60} color={GRN} weight={900}>two 12s</Label>
        <Label x={960} y={595} start={wf(scene, 1, "twelve isn't")} size={64} color={RED} weight={900}>12 isn&apos;t the most common</Label>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Head n={30} start={L[2]} t="the mean, 10, in the middle" ts={wf(scene, 2, 'the mean')} />
        <Seats cx={960} y={SY} s={0.8} start={L[2]} segs={row([1, 2, 3, 10, 12, 12, 30], [L[2], L[2], L[2], ten, L[2], L[2], L[2]], { 3: no10 })} />
        <Label x={960} y={540} start={wf(scene, 2, 'is eleven')} size={72} color={RED} weight={900}>median 11, not 10</Label>
      </Win>
      <Win from={L[3]} to={L[5]}>
        <Head n={36} start={L[3]} t="forgot the median" ts={wf(scene, 3, 'forgot')} />
        <Seats cx={960} y={SY} s={0.8} start={L[3]} segs={row([1, 2, 3, 4, 12, 12, 36], [c[0], c[1], c[2], c[3], L[3], L[3], L[3]], { 3: four })} />
        <Label x={960} y={490} start={wf(scene, 4, 'must be')} size={60} color={RED} weight={900}>seat 4 must be 11</Label>
        <EqSplit x={580} y={580} center size={72} parts={[[T`11 - 4`, wf(scene, 4, 'uses')], [T`{}=7`, wf(scene, 4, 'seven more')]]} />
        <EqSplit x={1340} y={580} center size={72} lastColor={OK} parts={[[T`36 - 7`, wf(scene, 4, 'so the last')], [T`{}=29`, wf(scene, 4, 'last seat')]]} />
      </Win>
      <Win from={L[5]}>
        <Head n={27} start={L[5]} t="it can really happen" ts={wf(scene, 5, 'really')} />
        <Seats cx={960} y={SY} s={0.8} start={L[5]} segs={row([1, 3, 4, 11, 12, 12, 27], d)} />
        <Chip x={960} y={492} center start={wf(scene, 6, 'every clue')} color={GRN} soft size={56}>fits every clue ✓</Chip>
        <Label x={960} y={600} start={wf(scene, 6, 'one two three')} size={64} color={RED} weight={900}>not the largest: 1, 2, 3 leaves more</Label>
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
      {mk(g(0), 'Seven positive whole numbers')} have {mk(g(1), 'mean 11')} and {mk(g(2), 'median 8')}. {mk(g(3), 'The number 9 appears more often than any other number.')} {mk(g(4), 'How big can the largest number get?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={270} w={1800} sz={58} m={[wf(scene, 0, 'seven positive'), wf(scene, 0, 'mean eleven'), wf(scene, 0, 'median eight'), wf(scene, 1, 'nine appears'), wf(scene, 1, 'how big')]} />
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
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const ghost = wf(scene, 1, 'nine in');
  const n = sq(scene, 2, 'one two three', 'get');
  const a = sq(scene, 3, 'one two three eight nine nine thirty');
  const ans = wf(scene, 4, 'forty five');
  const segs: Record<number, Seg[]> = {
    0: [seg('1', 'free', n[0])], 1: [seg('2', 'free', n[1])], 2: [seg('3', 'free', n[2])],
    3: [seg('8', 'med', wf(scene, 0, 'eight sits'))],
    4: [seg('9', 'mode', wf(scene, 1, 'five'))], 5: [seg('9', 'mode', wf(scene, 1, 'six'))],
    6: [seg('9', 'ghost', ghost, L3), seg('?', 'last', L3, ans), seg('45', 'ok', ans)],
  };
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={segs} />
      <EqSplit x={100} y={440} end={L4} size={84} lastColor={C.blue} parts={[[T`7 \times 11 =`, wf(scene, 0, 'seven times eleven')], [T`77`, wf(scene, 0, 'seventy seven')]]} />
      <Chip x={seatCx(6, 960, TOPS)} y={330} center start={wf(scene, 1, 'stop the largest')} end={L3} color={RED} soft size={56}>largest = 9</Chip>
      <Chip x={100} y={600} start={wf(scene, 1, 'two nines')} end={L3} color={GRN} size={60}>exactly 2 nines</Chip>
      <Chip x={100} y={600} start={wf(scene, 2, 'everything else')} end={L4} color={VIO} soft size={60}>every other number: once</Chip>
      <EqSplit x={100} y={440} size={84} parts={[[T`1`, a[0]], [T`{}+2`, a[1]], [T`{}+3`, a[2]], [T`{}+8`, a[3]], [T`{}+9`, a[4]], [T`{}+9`, a[5]], [T`{}=32`, a[6]]]} />
      <EqSplit x={100} y={600} size={88} lastColor={OK} parts={[[T`77`, wf(scene, 3, 'seventy seven')], [T`{}-32`, wf(scene, 3, 'minus thirty two')], [T`{}=45`, ans]]} />
      <Confetti x={1500} y={600} start={end} seed={9} />
      <Badge x={1500} y={600} value="45" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const one = wf(scene, 0, 'one number large'), small = wf(scene, 0, 'others as small'), none = wf(scene, 1, 'none of the others'), limit = wf(scene, 1, 'the big one');
  const segs: Record<number, Seg[]> = {
    0: [seg('1', 'free', small)], 1: [seg('2', 'free', small + 4)], 2: [seg('3', 'free', small + 8)],
    3: [seg('11', 'med', -60)], 4: [seg('12', 'mode', -60)], 5: [seg('12', 'mode', -60)], 6: [seg('29', 'last', one)],
  };
  return (
    <>
      <Seats cx={960} y={240} s={TOPS} start={-60} segs={segs} tall={60 * ease(f, one, 24)} locks={f >= none ? 6 : 0} />
      <Card x={260} y={450} w={1400} h={130} start={one} color={GRN} />
      <Label x={960} y={476} start={one} size={64} weight={900}>one big → keep the others small</Label>
      <Card x={260} y={620} w={1400} h={200} start={none} color={AMB} />
      <Label x={960} y={640} start={none} size={64} weight={900}>none of the others can shrink</Label>
      <Label x={960} y={726} start={limit} size={64} weight={900} color={AMB}>→ that&apos;s the limit</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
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

// Thumbnail (`<slug>-thumb`): seven locked empty seats, the last one standing apart. No number in any seat.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One', <span key="u" style={{ color: RED }}>Runaway?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        {CLUES.map(([t, c]) => (
          <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '2px 36px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>{t}</div>
        ))}
      </div>
      <Seats cx={284} y={490} s={0.47} still labels={false} locks={7} tall={50} apart={70} segs={{ 6: [seg('?', 'last', 0)] }} />
    </div>
  </ThumbFrame>
);
