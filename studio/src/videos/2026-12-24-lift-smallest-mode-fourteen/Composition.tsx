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

export const SLUG = '2026-12-24-lift-smallest-mode-fourteen';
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
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws if absent. */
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
      {label !== undefined && <div style={{ position: 'absolute', left: w / 2, transform: 'translateX(-50%)', top: 30, fontSize: labelSize, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};

// ---------- the seat row (five equal seats) ----------
type Kind = 'empty' | 'mode' | 'med' | 'free' | 'goal' | 'ghost' | 'red' | 'ok';
type Seg = { t: string; k: Kind; s: number; e?: number };
const KS: Record<Kind, { bg: string; bd: string; fg: string; dash?: boolean }> = {
  empty: { bg: NEU, bd: '#cfd4e2', fg: C.ink },
  mode: { bg: 'rgba(12,194,129,0.16)', bd: GRN, fg: GRN },
  med: { bg: 'rgba(123,97,255,0.16)', bd: VIO, fg: VIO },
  free: { bg: '#fff', bd: '#b8bfd0', fg: MET },
  goal: { bg: 'rgba(245,159,10,0.16)', bd: AMB, fg: AMB },
  ghost: { bg: '#fff', bd: '#cfd4e2', fg: '#b3b9c9', dash: true },
  red: { bg: 'rgba(239,67,67,0.10)', bd: RED, fg: RED },
  ok: { bg: 'rgba(33,196,93,0.14)', bd: OK, fg: OK },
};
const NS = 5;
const SEAT_W = 190, SEAT_G = 30, SEAT_H = 140;
const seatCx = (i: number, cx: number, s: number) => cx - (NS * SEAT_W + (NS - 1) * SEAT_G) * s / 2 + i * (SEAT_W + SEAT_G) * s + (SEAT_W * s) / 2;
const Seats: React.FC<{
  cx: number; y: number; s?: number; start?: number; end?: number; segs?: Record<number, Seg[]>; labels?: boolean; glow?: Record<number, number>; still?: boolean;
}> = ({ cx, y, s = 1, start = 0, end = INF, segs = {}, labels = true, glow = {}, still = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const sw = SEAT_W * s, sg = SEAT_G * s, sh = SEAT_H * s;
  const left = cx - (NS * sw + (NS - 1) * sg) / 2;
  const bw = Math.max(4, 6 * s);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: still ? 1 : 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: NS }, (_, i) => {
        const x = left + i * (sw + sg);
        const a = still ? 1 : ease(f, start + i * 3, 8);
        const list = segs[i] ?? [];
        let seg: Seg | undefined;
        for (const g of list) if ((still || f >= g.s) && (g.e === undefined || f < g.e)) seg = g;
        const st = seg ? KS[seg.k] : KS.empty;
        const pp = seg && !still ? Math.min(1.1, 0.75 + 0.25 * pop(f, seg.s)) : 1; // starts at 75%, so a swap leaves no hole
        const gl = glow[i] !== undefined && f >= glow[i] ? 10 + 10 * Math.sin((f - glow[i]) / 5) : 0;
        return (
          <div key={i} style={{ opacity: a }}>
            <div style={{ position: 'absolute', left: x, top: y, width: sw, height: sh, boxSizing: 'border-box', borderRadius: 24 * s, background: st.bg, border: `${bw}px ${st.dash ? 'dashed' : 'solid'} ${st.bd}`, color: st.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, 84 * s), fontWeight: 900, transform: `scale(${pp})`, boxShadow: gl ? `0 0 ${gl}px ${VIO}` : '0 3px 10px rgba(30,40,80,0.10)' }}>
              {seg?.t}
            </div>
            {labels && <div style={{ position: 'absolute', left: x, top: y + sh + 2, width: sw, textAlign: 'center', fontSize: 48, fontWeight: 800, color: '#9aa1b2' }}>{i + 1}</div>}
          </div>
        );
      })}
    </div>
  );
};
const seg = (t: string, k: Kind, s: number, e?: number): Seg => ({ t, k, s, e });
const UpArrow: React.FC<{ x: number; y: number; start?: number; h?: number; still?: boolean }> = ({ x, y, start = -60, h = 120, still = false }) => {
  const f = useCurrentFrame();
  const bob = still ? 0 : 8 * Math.sin(f / 6);
  return (
    <svg width={100} height={h} style={{ position: 'absolute', left: x - 50, top: y - bob, opacity: still ? 1 : ease(f, start, 10) }} viewBox="0 0 100 120">
      <path d="M50 8 L90 54 H64 V112 H36 V54 H10 Z" fill={AMB} />
    </svg>
  );
};
const Crown: React.FC = () => (
  <svg width={64} height={52} viewBox="0 0 64 52"><path d="M4 44 L8 12 L22 28 L32 6 L42 28 L56 12 L60 44 Z" fill="#fff" /></svg>
);

// ---------- question card and choices ----------
const CHOICES = ['3', '4', '5', '6', '10'];
const LET = 'ABCDE';
const RIGHT = 1;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m?: number[]; start?: number }> = ({ x = 60, y, w, sz, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {mk(g(0), 'Five positive whole numbers')} have {mk(g(1), 'mean 10')} and {mk(g(2), 'median 12')}. {mk(g(3), 'The number 14 is the only mode.')} {mk(g(4), 'What is the largest possible value of the smallest number?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; hot?: [number, number, number][] }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === RIGHT && f >= greenAt;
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
const CLUES: [string, string][] = [['mean 10', GRN], ['median 12', VIO], ['only mode 14', AMB]];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const high = wf(scene, 0, 'how high');
  const fav = wf(scene, 0, 'fourteen');
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 170, display: 'flex', justifyContent: 'center', gap: 30 }}>
        {CLUES.map(([t, c], i) => {
          const s0 = i === 2 ? fav : 4 + i * 8;
          return (
            <div key={i} style={{ background: c, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, opacity: ease(f, s0, 8), transform: `scale(${Math.min(1.1, pop(f, s0))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
              {i === 2 && <Crown />}{t}
            </div>
          );
        })}
      </div>
      <Seats cx={960} y={530} s={1} start={-60} segs={{ 0: [seg('?', 'goal', high)] }} />
      <UpArrow x={seatCx(0, 960, 1)} y={380} start={high} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const k = ease(useCurrentFrame(), 0, 16); // the row is in place before the card and choices fade in
  return (
    <>
      <Seats cx={960} y={530 - 390 * k} s={1 - 0.4 * k} start={-60} segs={{ 0: [seg('?', 'goal', -60)] }} />
      <QCard start={14} y={320} w={1800} sz={58} m={[wf(scene, 1, 'five positive whole numbers'), wf(scene, 1, 'mean of ten'), wf(scene, 1, 'median of twelve'), wf(scene, 2, 'number fourteen'), wf(scene, 3, 'largest possible')]} />
      <ChoiceRow start={14} x={450} y={680} size={60} pulses={['three', 'four', 'five', 'six', 'ten'].map((p) => wf(scene, 4, p))} />
    </>
  );
};

// ---------- asked ----------
const Tally: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  // plain bars, not countable tiles: a stack of 3 would claim three 14s
  const col = (x: number, h: number, bg: string, label: string, d: number) => (
    <>
      <div style={{ position: 'absolute', left: x - 30, top: 740 - h, width: 60, height: h, borderRadius: 12, background: bg, transformOrigin: '50% 100%', transform: `scaleY(${ease(f, start + d, 14)})` }} />
      <div style={{ position: 'absolute', left: x - 90, width: 180, top: 746, textAlign: 'center', fontSize: 52, fontWeight: 900, color: bg, opacity: ease(f, start + d, 8) }}>{label}</div>
    </>
  );
  return <>{col(1600, 180, GRN, '14', 0)}{col(1790, 80, MET, 'other', 18)}</>;
};
const Asked: SceneComponent = ({ scene }) => {
  const med = wf(scene, 1, "it's twelve", 1);
  const big = wf(scene, 1, 'small to big');
  return (
    <>
      <QCard x={40} y={130} w={1840} sz={48} />
      <Seats cx={960} y={320} s={0.62} start={-60} glow={{ 2: wf(scene, 1, 'the third') }} />
      <Label x={440} y={333} start={big} size={56} weight={900}>small →</Label>
      <Label x={1470} y={333} start={big + 14} size={56} weight={900}>→ big</Label>
      <Chip x={960} y={475} center start={med} color={VIO} size={52}>median 12</Chip>
      <EqSplit x={60} y={600} size={72} parts={[[T`5 \times 10 =`, wf(scene, 0, 'five times ten')], [T`50`, wf(scene, 0, 'fifty')]]} lastColor={GRN} />
      <Chip x={640} y={580} start={wf(scene, 2, 'only mode')} color={AMB} size={52}>only mode 14</Chip>
      <Label x={1130} y={592} center={false} start={wf(scene, 2, 'more often')} size={50} color={AMB} weight={900}>= most often</Label>
      <Tally start={wf(scene, 2, 'more often')} />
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

// ---------- solution 1: the fourteens ----------
const SolSeats: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const twelve = wf(scene, 0, 'twelve sits');
  const single = wf(scene, 2, 'single fourteen');
  const two = wf(scene, 2, 'at least two');
  const both = wf(scene, 3, 'both hold');
  const b = span(3, 4, 1);
  const segs: Record<number, Seg[]> = {
    2: [seg('12', 'med', twelve)],
    3: [seg('14', 'ghost', single, both), seg('14', 'mode', both)],
    4: [seg('14', 'ghost', two, both + 6), seg('14', 'mode', both + 6)],
  };
  return (
    <>
      <Label x={960} y={150} start={wf(scene, 0, 'sorted list')} size={56} color={C.muted}>sorted: small → big</Label>
      <Seats cx={960} y={250} s={1} start={-60} segs={segs} />
      <Label x={seatCx(2, 960, 1)} y={456} start={wf(scene, 0, 'in the middle')} end={at(scene, 1)} size={52} color={VIO}>the middle</Label>
      {/* L2 */}
      <EqSplit x={960} y={640} end={L3} center size={84} parts={[[T`14 > 12`, wf(scene, 1, 'bigger than twelve')]]} />
      <Bracket x={b.x} y={456} w={b.w} start={wf(scene, 1, 'to the right')} end={L3} color={GRN} label="every 14 goes here" />
      {/* L3 */}
      <Chip x={700} y={510} center start={single} end={two} color={GRN} soft size={60}>14: once</Chip>
      <Chip x={1220} y={510} center start={wf(scene, 2, 'every number')} end={two} color={VIO} soft size={60}>12: once</Chip>
      <Label x={960} y={600} start={wf(scene, 2, 'tie')} end={two} size={64} color={RED} weight={900}>tie</Label>
      <Chip x={960} y={680} center start={two} end={L4} color={GRN} size={68}>at least 2 fourteens ✓</Chip>
      {/* L4 */}
      <Chip x={960} y={600} center start={wf(scene, 3, 'only two seats')} color={GRN} soft size={60}>2 seats, 2 fourteens</Chip>
    </>
  );
};

// ---------- solution 1: share the ten ----------
const SolShare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const a = sq(scene, 0, 'twelve fourteen fourteen forty');
  const four = wf(scene, 4, 'four');
  const six = wf(scene, 5, 'six');
  const end = lineEnd(scene, 4);
  const cut = f >= four ? 4 : 5; // the divider of the ten blocks
  const segs: Record<number, Seg[]> = {
    0: [seg('?', 'goal', wf(scene, 0, 'first two'), four), seg('4', 'ok', four)],
    1: [seg('?', 'free', wf(scene, 0, 'first two'), six), seg('6', 'free', six)],
    2: [seg('12', 'med', -60)], 3: [seg('14', 'mode', -60)], 4: [seg('14', 'mode', -60)],
  };
  const TW = 80, TG = 6, BX = 960 - (10 * TW + 9 * TG) / 2, BY = 570;
  const tx = (i: number) => BX + i * (TW + TG);
  const split = wf(scene, 2, 'five and five');
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={segs} />
      <EqSplit x={100} y={424} end={L2} size={76} parts={[[T`12`, a[0]], [T`{}+14`, a[1]], [T`{}+14`, a[2]], [T`{}=40`, a[3]]]} />
      <EqSplit x={100} y={520} end={L2} size={76} lastColor={GRN} parts={[[T`50 - 40`, wf(scene, 0, 'fifty minus')], [T`{}=10`, wf(scene, 0, 'leaves ten')]]} />
      <Bracket {...span(0, 1)} y={BRY} start={wf(scene, 0, 'first two')} color={AMB} label="10" />
      {/* the ten blocks, all the same size */}
      <Win from={L2} to={INF}>
        {Array.from({ length: 10 }, (_, i) => {
          const left = i < cut;
          const col = f < split ? MET : left ? AMB : '#8d9ab3';
          return <div key={i} style={{ position: 'absolute', left: tx(i), top: BY, width: TW, height: 90, boxSizing: 'border-box', borderRadius: 14, background: col, border: '4px solid #fff', opacity: ease(f, L2 + i * 2, 6) }} />;
        })}
      </Win>
      {f >= split && <div style={{ position: 'absolute', left: tx(cut) - TG / 2 - 3, top: BY - 24, width: 6, height: 138, background: C.ink, borderRadius: 3, opacity: ease(f, split, 8) }} />}
      <Label x={(tx(0) + tx(cut - 1) + TW) / 2} y={BY + 105} start={split} size={64} color={AMB} weight={900}>{cut}</Label>
      <Label x={(tx(cut) + tx(9) + TW) / 2} y={BY + 105} start={split} end={four} size={64} color={MET} weight={900}>5</Label>
      <Label x={(tx(cut) + tx(9) + TW) / 2} y={BY + 105} start={six} size={64} color={MET} weight={900}>6</Label>
      <Label x={960} y={470} start={wf(scene, 1, 'split')} end={L3} size={60} weight={900}>10 to share</Label>
      {/* L3 */}
      <Label x={960} y={470} start={split} end={L4} size={60} color={RED} weight={900}>two 5s, two 14s: a tie</Label>
      {/* L4 */}
      <Chip x={seatCx(0, 960, TOPS)} y={440} center start={wf(scene, 3, 'below five')} end={L5} color={RED} soft size={56}>below 5</Chip>
      <Win from={L5} to={INF}>
        <ChoiceRow x={440} y={755} size={52} greenAt={four} />
        <Confetti x={1650} y={560} start={end} seed={5} />
        <Badge x={1650} y={560} value="4" start={end} />
      </Win>
      <Chip x={100} y={420} start={wf(scene, 5, 'fifty')} color={GRN} size={52}>total 50 ✓</Chip>
      <Chip x={480} y={420} start={wf(scene, 5, 'twelve')} color={VIO} size={52}>median 12 ✓</Chip>
      <Chip x={900} y={420} start={wf(scene, 5, 'only mode')} color={AMB} size={52}>only mode 14 ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: test the choices ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { v: number; first: number; second: number; verdict: string; vAt: number; ok?: boolean }[] = [
    { v: 10, first: wf(scene, 2, 'ten'), second: wf(scene, 2, 'nothing'), verdict: '✗ nothing left', vAt: wf(scene, 2, 'no') },
    { v: 6, first: wf(scene, 3, 'six'), second: wf(scene, 3, 'four'), verdict: '✗ out of order', vAt: wf(scene, 3, 'out of order') },
    { v: 5, first: wf(scene, 4, 'five'), second: wf(scene, 4, 'five is'), verdict: '✗ tie', vAt: wf(scene, 4, 'tie') },
    { v: 4, first: wf(scene, 5, 'four'), second: wf(scene, 5, 'six is'), verdict: '✓ works', vAt: wf(scene, 5, 'it works'), ok: true },
  ];
  const order = [4, 3, 2, 1, 0]; // choice index per row, biggest first
  const RY = (i: number) => 300 + i * 100;
  const start = wf(scene, 0, 'second way');
  const win = wf(scene, 5, 'so four');
  const end = lineEnd(scene, 5);
  const share = wf(scene, 1, 'share ten');
  return (
    <>
      <Label x={570} y={150} start={share} size={52} color={AMB} weight={900}>seat 1</Label>
      <Label x={770} y={150} start={share} size={52} color={MET} weight={900}>seat 2</Label>
      <Bracket x={500} y={205} w={340} start={share} color={GRN} label="= 10" />
      {order.map((ci, i) => {
        const r = rows[i];
        const bad = !!r && !r.ok && f >= r.vAt;
        const won = ci === RIGHT && f >= win;
        return (
          <div key={ci} style={{ position: 'absolute', left: 100, top: RY(i), opacity: (ci === 0 ? 0.45 : 1) * ease(f, start + i * 5, 8) }}>
            <div style={{ whiteSpace: 'nowrap', background: won ? OK : C.card, color: won ? '#fff' : bad ? RED : C.ink, border: `4px solid ${bad ? RED : 'transparent'}`, borderRadius: 18, padding: '4px 26px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
              <span style={{ color: won ? '#fff' : bad ? RED : VIO, marginRight: 12 }}>{LET[ci]}</span>{CHOICES[ci]}{won ? ' ✓' : ''}
            </div>
          </div>
        );
      })}
      {rows.map((r, i) => {
        const tile = (x: number, t: number, text: string, color: string) => f >= t && (
          <div style={{ position: 'absolute', left: x, top: RY(i), width: 140, height: 84, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${color}`, background: '#fff', color: C.ink, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t, 8) }}>{text}</div>
        );
        return (
          <div key={i}>
            {tile(500, r.first, `${r.v}`, AMB)}
            {tile(700, r.second, `${10 - r.v}`, MET)}
            <Label x={870} y={RY(i) + 8} center={false} start={r.vAt} size={52} color={r.ok ? OK : RED} weight={900}>{r.verdict}</Label>
          </div>
        );
      })}
      <Card x={1290} y={420} w={560} h={290} start={wf(scene, 6, 'largest')} color={VIO} />
      <Label x={1320} y={445} center={false} start={wf(scene, 6, 'largest')} size={56} weight={900} w={500}>Largest, with choices? Test from the top.</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const hot: [number, number, number][] = [[2, wf(scene, 0, 'five comes'), L[2]], [4, L[2], L[3]], [3, L[3], L[4]], [0, L[4], INF]];
  const row = (v: number[], s: number[], red: Record<number, number> = {}): Record<number, Seg[]> =>
    Object.fromEntries(v.map((n, i) => {
      const k: Kind = i === 2 ? 'med' : i >= 3 ? 'mode' : 'free';
      return [i, red[i] === undefined ? [seg(`${n}`, k, s[i])] : [seg(`${n}`, k, s[i], red[i]), seg(`${n}`, 'red', red[i])]];
    }));
  const Head: React.FC<{ n: number; start: number; t: string; ts: number }> = ({ n, start, t, ts }) => (
    <EqSplit x={960} y={190} center size={80} parts={[[<span key="n" style={{ color: RED }}>{n}:</span>, start], [W(t), ts]]} />
  );
  const SY = 315;
  const split = wf(scene, 0, 'splitting');
  const two = wf(scene, 1, 'two modes');
  const pair = wf(scene, 2, 'first two');
  return (
    <>
      <Card x={60} y={150} w={1800} h={555} start={0} />
      <Win from={0} to={L[2]}>
        <Head n={5} start={wf(scene, 0, 'five comes')} t="split the ten evenly" ts={split} />
        <Seats cx={960} y={SY} s={0.8} start={0} segs={row([5, 5, 12, 14, 14], [split, split + 5, -60, -60, -60], { 0: two, 1: two, 3: two, 4: two })} />
        <Label x={seatCx(0.5, 960, 0.8)} y={490} start={two} size={60} color={RED} weight={900}>two 5s</Label>
        <Label x={seatCx(3.5, 960, 0.8)} y={490} start={two + 10} size={60} color={RED} weight={900}>two 14s</Label>
        <Label x={960} y={595} start={wf(scene, 1, 'only one')} size={64} color={RED} weight={900}>a tie: 14 isn&apos;t the only mode</Label>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <Head n={10} start={L[2]} t="seat 1 + seat 2, not seat 1" ts={pair} />
        <Seats cx={960} y={SY} s={0.8} start={L[2]} segs={row([4, 6, 12, 14, 14], [L[2], L[2], L[2], L[2], L[2]])} />
        <Bracket {...span(0, 1)} y={490} start={pair} color={RED} label="4 + 6 = 10" />
        <Label x={960} y={610} start={wf(scene, 2, 'just one')} size={64} color={RED} weight={900}>the smallest is only one of them</Label>
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Head n={6} start={L[3]} t="the second number" ts={wf(scene, 3, "you'd get")} />
        <Seats cx={960} y={SY} s={0.8} start={L[3]} segs={row([4, 6, 12, 14, 14], [L[3], L[3], L[3], L[3], L[3]], { 1: wf(scene, 3, 'wrong one') })} />
        <Label x={seatCx(0, 960, 0.8)} y={490} start={wf(scene, 3, 'four')} size={60} color={OK} weight={900}>smallest</Label>
        <Label x={960} y={595} start={wf(scene, 3, 'wrong one')} size={64} color={RED} weight={900}>picked seat 2, not seat 1</Label>
      </Win>
      <Win from={L[4]}>
        <Head n={3} start={L[4]} t="a list that really works" ts={wf(scene, 4, 'really happen')} />
        <Seats cx={960} y={SY} s={0.8} start={L[4]} segs={row([3, 7, 12, 14, 14], [wf(scene, 4, 'three', 0, 0, 1), wf(scene, 4, 'seven'), L[4], L[4], L[4]])} />
        <Chip x={960} y={492} center start={wf(scene, 4, 'seven')} color={GRN} soft size={56}>fits every clue ✓</Chip>
        <Label x={960} y={600} start={wf(scene, 4, 'four beats')} size={64} color={RED} weight={900}>not the largest: 4 beats 3</Label>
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
      {mk(g(0), 'Five positive whole numbers')} have {mk(g(1), 'mean 16')} and {mk(g(2), 'median 18')}. {mk(g(3), '21 is the only mode.')} {mk(g(4), 'What is the largest possible value of the smallest number?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={270} w={1800} sz={58} m={[wf(scene, 0, 'five positive'), wf(scene, 0, 'mean of sixteen'), wf(scene, 0, 'median of eighteen'), wf(scene, 1, 'twenty one is'), wf(scene, 1, 'largest possible')]} />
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
  const end = lineEnd(scene, 3);
  const a = sq(scene, 1, 'eighteen twenty twenty sixty');
  const nine = wf(scene, 3, 'nine');
  const tens = wf(scene, 2, 'two tens');
  const eleven = wf(scene, 4, 'eleven');
  const mode1 = wf(scene, 0, 'two twenty');
  const segs: Record<number, Seg[]> = {
    0: [seg('10', 'red', tens, nine), seg('9', 'ok', nine)],
    1: [seg('10', 'red', tens, nine), seg('11', 'free', eleven)],
    2: [seg('18', 'med', wf(scene, 0, 'eighteen sits'))],
    3: [seg('21', 'mode', mode1)], 4: [seg('21', 'mode', mode1 + 8)],
  };
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={segs} />
      <EqSplit x={100} y={424} end={L3} size={76} lastColor={GRN} parts={[[T`5 \times 16 =`, wf(scene, 0, 'five times sixteen')], [T`80`, wf(scene, 0, 'eighty')]]} />
      <EqSplit x={100} y={520} end={L3} size={76} parts={[[T`18`, a[0]], [T`{}+21`, a[1]], [T`{}+21`, a[2]], [T`{}=60`, a[3]]]} />
      <EqSplit x={100} y={616} end={L3} size={76} lastColor={GRN} parts={[[T`80 - 60`, wf(scene, 1, 'eighty minus')], [T`{}=20`, wf(scene, 1, 'leaves twenty')]]} />
      <Bracket {...span(0, 1)} y={BRY} start={wf(scene, 1, 'first two')} color={AMB} label="20" />
      <Label x={960} y={520} start={tens} end={L4} size={64} color={RED} weight={900}>10 + 10: two 10s tie with two 21s</Label>
      <Win from={L4}>
        <Confetti x={1650} y={560} start={end} seed={9} />
        <Badge x={1650} y={560} value="9" start={end} />
      </Win>
      <Chip x={100} y={640} start={wf(scene, 4, 'every clue')} color={GRN} size={52}>mean 16 ✓</Chip>
      <Chip x={480} y={640} start={wf(scene, 4, 'every clue')} color={VIO} size={52}>median 18 ✓</Chip>
      <Chip x={920} y={640} start={wf(scene, 4, 'every clue')} color={AMB} size={52}>only mode 21 ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const split = wf(scene, 0, 'split'), watch = wf(scene, 1, 'only one mode');
  const segs: Record<number, Seg[]> = {
    0: [seg('4', 'ok', split)], 1: [seg('6', 'free', split + 6)],
    2: [seg('12', 'med', -60)], 3: [seg('14', 'mode', -60)], 4: [seg('14', 'mode', -60)],
  };
  return (
    <>
      <Seats cx={960} y={240} s={TOPS} start={-60} segs={segs} />
      <Card x={260} y={450} w={1400} h={130} start={split} color={GRN} />
      <Label x={960} y={484} start={split} size={52} weight={900}>split what&apos;s left as evenly as the clues allow</Label>
      <Card x={260} y={620} w={1400} h={200} start={watch} color={AMB} />
      <Label x={960} y={640} start={watch} size={64} weight={900} color={AMB}>one mode → watch for ties</Label>
      <Label x={960} y={724} start={wf(scene, 1, 'small numbers')} size={56}>even between small numbers</Label>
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
  'sol1-share': SolShare,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): five empty seats, seat 1 glowing with an up arrow. No number in any seat.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Raise the', <span key="u" style={{ color: RED }}>Bottom!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        {CLUES.map(([t, c]) => (
          <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '2px 36px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>{t}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: -330, top: 340, width: 1320, height: 260 }}>
        <Seats cx={660} y={150} s={0.54} still labels={false} segs={{ 0: [seg('?', 'goal', 0)] }} />
        <UpArrow x={seatCx(0, 660, 0.54)} y={20} h={120} still />
      </div>
    </div>
  </ThumbFrame>
);
