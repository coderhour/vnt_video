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

export const SLUG = '2026-12-24-six-list-mode-ten';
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
/** Tokens of line i; hyphenated words ("twenty-five") become two tokens on the same frame. */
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

// ---------- the seat row: SIX seats, median between seats 3 and 4 ----------
type Kind = 'empty' | 'ten' | 'six' | 'free' | 'last' | 'ghost' | 'red' | 'ok';
type Seg = { t: string; k: Kind; s: number; e?: number };
const KS: Record<Kind, { bg: string; bd: string; fg: string; dash?: boolean }> = {
  empty: { bg: NEU, bd: '#cfd4e2', fg: C.ink },
  ten: { bg: 'rgba(12,194,129,0.16)', bd: GRN, fg: GRN },
  six: { bg: 'rgba(123,97,255,0.16)', bd: VIO, fg: VIO },
  free: { bg: '#eef0f5', bd: '#b8bfd0', fg: '#5d6880' },
  last: { bg: 'rgba(245,159,10,0.16)', bd: AMB, fg: AMB },
  ghost: { bg: '#fff', bd: '#b8bfd0', fg: MET, dash: true },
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
const N = 6, SEAT_W = 150, SEAT_G = 24, SEAT_H = 140;
const seatCx = (i: number, cx: number, s: number) => cx - ((N * SEAT_W + (N - 1) * SEAT_G) * s) / 2 + i * (SEAT_W + SEAT_G) * s + (SEAT_W * s) / 2;
/** Seats are indexed 0–5 (shown 1–6). `grow` = [seat, frame, factor]: that seat gets bigger and shows "?". */
const Seats: React.FC<{
  cx: number; y: number; s?: number; start?: number; segs?: Record<number, Seg[]>; labels?: boolean; locks?: boolean; grow?: [number, number, number]; still?: boolean;
}> = ({ cx, y, s = 1, start = -60, segs = {}, labels = true, locks = false, grow, still = false }) => {
  const f = useCurrentFrame();
  const sw = SEAT_W * s, sh = SEAT_H * s;
  return (
    <>
      {Array.from({ length: N }, (_, i) => {
        const x = seatCx(i, cx, s) - sw / 2;
        const a = still ? 1 : ease(f, start + i * 3, 8);
        let seg: Seg | undefined;
        for (const g of segs[i] ?? []) if ((still || f >= g.s) && (g.e === undefined || f < g.e)) seg = g;
        const big = grow && grow[0] === i ? (still ? 1 : ease(f, grow[1], 18)) : 0;
        const gs = 1 + big * ((grow?.[2] ?? 1) - 1);
        const st = seg ? KS[seg.k] : big > 0 ? KS.last : KS.empty;
        const pp = seg && !still ? Math.min(1.1, Math.max(0.75, pop(f, seg.s))) : 1; // never shrinks to nothing: the seat stays
        return (
          <div key={i} style={{ opacity: a }}>
            <div style={{ position: 'absolute', left: x, top: y, width: sw, height: sh, boxSizing: 'border-box', borderRadius: 24 * s, background: st.bg, border: `${Math.max(4, 6 * s)}px ${st.dash ? 'dashed' : 'solid'} ${st.bd}`, color: st.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, (seg && seg.t.length > 2 ? 60 : 80) * s), fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pp * gs})`, boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
              {seg ? seg.t : big > 0.5 ? '?' : ''}
            </div>
            {labels && <div style={{ position: 'absolute', left: x, top: y + sh + 4 + (sh * (gs - 1)) / 2, width: sw, textAlign: 'center', fontSize: 48, fontWeight: 800, color: '#9aa1b2' }}>{i + 1}</div>}
            {locks && (
              <div style={{ position: 'absolute', left: x + sw / 2 - 22 * s, top: y - 56 * s - 8 - (sh * (gs - 1)) / 2 }}>
                <Padlock s={s} />
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};
const seg = (t: string, k: Kind, s: number, e?: number): Seg => ({ t, k, s, e });

/** Bracket ABOVE seats a..b (0-based), label on top of it. */
const Over: React.FC<{ a: number; b: number; cx: number; y: number; s?: number; start: number; end?: number; color: string; label?: React.ReactNode }> = ({ a, b, cx, y, s = 1, start, end = INF, color, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x = seatCx(a, cx, s) - (SEAT_W * s) / 2;
  const w = seatCx(b, cx, s) + (SEAT_W * s) / 2 - x;
  return (
    <div style={{ position: 'absolute', left: x, top: y - 40, width: w, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {label !== undefined && <div style={{ position: 'absolute', left: -150, width: w + 300, bottom: 4, textAlign: 'center', fontSize: 64, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>}
      <div style={{ width: w, height: 24, borderTop: `8px solid ${color}`, borderLeft: `8px solid ${color}`, borderRight: `8px solid ${color}`, borderRadius: '14px 14px 0 0', boxSizing: 'border-box' }} />
    </div>
  );
};

/** A row of loose number tiles (side lists). */
const Tiles: React.FC<{ cx: number; y: number; vals: [string, Kind, number][] }> = ({ cx, y, vals }) => {
  const f = useCurrentFrame();
  const tw = 112, g = 14;
  const left = cx - (vals.length * tw + (vals.length - 1) * g) / 2;
  return (
    <>
      {vals.map(([t, k, s], i) => f >= s && (
        <div key={i} style={{ position: 'absolute', left: left + i * (tw + g), top: y, width: tw, height: 112, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, background: KS[k].bg, border: `6px solid ${KS[k].bd}`, color: KS[k].fg, opacity: ease(f, s, 8), transform: `scale(${Math.min(1.08, pop(f, s))})` }}>{t}</div>
      ))}
    </>
  );
};
const CLUES: [string, string][] = [['mean 9', AMB], ['median 8', VIO], ['10 most often', GRN]];
const Clues: React.FC<{ y: number; start: number; size?: number; ticks?: number; left?: number }> = ({ y, start, size = 52, ticks = INF, left = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left, right: 0, top: y, display: 'flex', justifyContent: 'center', gap: 30 }}>
      {CLUES.map(([t, c], i) => (
        <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start + i * 4, 8), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
          {t}{f >= ticks + i * 6 ? ' ✓' : ''}
        </div>
      ))}
    </div>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['25', '26', '28', '30', '36'];
const LET = 'ABCDE';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A list of {mk(g(0), 'six positive whole numbers')} has {mk(g(1), 'mean 9')} and {mk(g(2), 'median 8')}. {mk(g(3), 'The number 10 appears more times than any other number in the list.')}{w > 1500 ? <br /> : ' '}{mk(g(4), 'What is the greatest possible value of the largest number in the list?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; hot?: [number, number, number][] }> = ({ x, y, size, pulses = [], greenAt = INF, hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const h = hot.find(([k, a, b]) => k === i && f >= a && f < b);
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : h ? 'rgba(239,67,67,0.10)' : C.card, color: green ? '#fff' : h ? RED : C.ink, border: `4px solid ${green ? OK : h ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : h ? RED : VIO, marginRight: 12 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => <Seats cx={920} y={420} s={1.2} locks grow={[5, wf(scene, 0, 'how giant'), 1.24]} />;

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <Seats cx={960} y={140} s={0.55} grow={[5, -60, 1.14]} />
    <QCard y={320} w={1800} sz={52} m={[wf(scene, 1, 'six positive whole numbers'), wf(scene, 1, 'mean nine'), wf(scene, 1, 'median eight'), wf(scene, 2, 'number ten'), wf(scene, 3, 'what is')]} />
    <ChoiceRow x={470} y={720} size={56} pulses={['twenty five', 'twenty six', 'twenty eight', 'thirty', 'thirty six'].map((p) => wf(scene, 4, p))} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const med = wf(scene, 1, 'median');
  const line = wf(scene, 1, 'small to big');
  const big = wf(scene, 1, 'small to big', 2);
  return (
    <>
      <QCard y={160} w={1800} sz={48} />
      <ChoiceRow x={940} y={415} size={48} />
      <Seats cx={520} y={600} s={0.8} />
      {f >= med && <div style={{ position: 'absolute', left: 516, top: 578, width: 0, height: 190, borderLeft: `8px dashed ${VIO}`, opacity: ease(f, med, 10) }} />}
      <Label x={520} y={778} start={med} color={VIO}>median</Label>
      <Label x={seatCx(0, 520, 0.8) + 30} y={778} start={line} color={C.muted}>small →</Label>
      <Label x={seatCx(5, 520, 0.8) - 10} y={778} start={big} color={C.muted}>→ big</Label>
      <Over a={2} b={3} cx={520} s={0.8} y={588} start={wf(scene, 2, 'sixteen')} color={VIO} label="= 16" />
      <EqSplit x={1400} y={560} center size={72} lastColor={AMB} parts={[[T`6 \times 9 =`, wf(scene, 0, 'six times nine')], [T`54`, wf(scene, 0, 'fifty four')]]} />
      <EqSplit x={1400} y={690} center size={72} lastColor={VIO} parts={[[T`2 \times 8 =`, wf(scene, 2, 'two times eight')], [T`16`, wf(scene, 2, 'sixteen')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} sz={52} y={160} />
    <ChoiceRow x={60} y={610} size={52} />
    <Seats cx={690} y={740} s={0.6} labels={false} />
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: the middle ----------
const SolMiddle: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const single = wf(scene, 1, 'single');
  const at3 = wf(scene, 2, 'to three', 1);
  const down = wf(scene, 2, 'six or less');
  const out = wf(scene, 2, 'out of order');
  const later = wf(scene, 2, 'tens come');
  const held = wf(scene, 3, 'held');
  const aim = wf(scene, 3, "let's");
  const six = wf(scene, 4, 'ten six', 1);
  const segs: Record<number, Seg[]> = {
    2: [seg('10', 'ghost', at3, out), seg('10', 'red', out, later), seg('6', 'six', six)],
    3: [seg('≤ 6', 'ghost', down, out), seg('≤ 6', 'red', out, later), seg('10', 'ten', wf(scene, 4, 'four'))],
    4: [seg('10', 'ten', wf(scene, 4, 'five'))],
    5: [seg('10', 'ghost', held, aim)],
  };
  return (
    <>
      <Seats cx={960} y={300} start={0} segs={segs} />
      <Over a={2} b={3} cx={960} y={285} start={wf(scene, 0, 'sixteen')} color={VIO} label="16" />
      <Win from={L2} to={L3}>
        <Tiles cx={560} y={580} vals={[['10', 'ten', wf(scene, 1, 'ten must')], ['10', 'ten', wf(scene, 1, 'twice')]]} />
        <Label x={560} y={720} start={wf(scene, 1, 'twice')} size={60} color={OK} weight={900}>at least two 10s ✓</Label>
        <Tiles cx={1360} y={580} vals={[['10', 'ten', single], ['●', 'free', single + 4], ['▲', 'free', single + 8]]} />
        <Label x={1360} y={720} start={wf(scene, 1, 'tie')} size={60} color={RED} weight={900}>one 10: only a tie</Label>
      </Win>
      <Bracket x={seatCx(0, 960, 1) - 75} y={515} w={498} start={wf(scene, 2, 'seats one')} end={later} color={MET} label="a 10 here?" />
      <Label x={960} y={660} start={out} end={later} size={80} color={RED} weight={900}>out of order ✗</Label>
      <Bracket x={seatCx(3, 960, 1) - 75} y={515} w={498} start={wf(scene, 2, 'tens come')} end={aim} color={GRN} label="the 10s" />
      <Label x={960} y={660} start={wf(scene, 3, 'biggest')} end={aim} size={72} color={AMB} weight={900}>largest = just 10</Label>
      <EqSplit x={960} y={620} center size={88} lastColor={VIO} parts={[[T`16 - 10 =`, wf(scene, 4, 'sixteen')], [T`6`, six]]} />
    </>
  );
};

// ---------- solution 1: keep the others small ----------
const SolSmall: SceneComponent = ({ scene }) => {
  const segs: Record<number, Seg[]> = {
    0: [seg('1', 'free', wf(scene, 2, 'big one and two', 1))],
    1: [seg('2', 'free', wf(scene, 2, 'big one and two', 3))],
    2: [seg('6', 'six', -60)], 3: [seg('10', 'ten', -60)], 4: [seg('10', 'ten', -60)],
    5: [seg('?', 'last', wf(scene, 2, 'last one'))],
  };
  return (
    <>
      <Seats cx={960} y={300} segs={segs} />
      <Bracket x={seatCx(0, 960, 1) - 75} y={515} w={324} start={wf(scene, 1, 'seats one')} color={VIO} />
      <Label x={612} y={550} start={wf(scene, 1, 'different')} size={56} color={VIO} weight={900}>different, below 6</Label>
      <Chip x={500} y={690} center start={wf(scene, 0, 'two tens')} color={GRN} size={60}>10: twice</Chip>
      <Chip x={1240} y={690} center start={wf(scene, 0, 'every other')} color={VIO} size={60}>every other number: once</Chip>
    </>
  );
};

// ---------- solution 1: the last seat ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const t = wf(scene, 2, 'twenty five');
  const segs: Record<number, Seg[]> = {
    0: [seg('1', 'free', -60)], 1: [seg('2', 'free', -60)], 2: [seg('6', 'six', -60)], 3: [seg('10', 'ten', -60)], 4: [seg('10', 'ten', -60)],
    5: [seg('?', 'last', -60, t), seg('25', 'ok', t)],
  };
  return (
    <>
      <Seats cx={960} y={200} segs={segs} />
      <EqSplit x={960} y={440} center size={72} lastColor={VIO} end={L4} parts={[[T`1`, wf(scene, 0, 'one')], [T`{}+2`, wf(scene, 0, 'two')], [T`{}+6`, wf(scene, 0, 'six')], [T`{}+10`, wf(scene, 0, 'ten')], [T`{}+10`, wf(scene, 0, 'ten', 0, 0, 1)], [T`{}=29`, wf(scene, 0, 'twenty nine')]]} />
      <EqSplit x={820} y={580} center size={88} lastColor={OK} parts={[[T`54 - 29`, wf(scene, 1, 'fifty four')], [T`{}= 25`, t]]} />
      <Win from={L4}>
        <Clues y={450} start={L4} ticks={wf(scene, 3, 'every clue')} />
      </Win>
      <Win from={L3}>
        <ChoiceRow x={390} y={730} size={52} greenAt={wf(scene, 2, 'choice a')} />
        <Confetti x={1700} y={600} start={t + 14} seed={5} />
        <Badge x={1700} y={600} value="25" start={t} />
      </Win>
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2: test the choices ----------
const SX = 1140;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => at(scene, i));
  const second = wf(scene, 0, 'second way');
  const tens = wf(scene, 1, 'two tens');
  const share = wf(scene, 2, 'seats one');
  const c36 = wf(scene, 3, 'thirty six');
  const c30 = wf(scene, 3, 'and thirty', 1);
  const big = wf(scene, 3, 'too big');
  const c28 = wf(scene, 4, 'twenty eight');
  const no28 = wf(scene, 4, 'no');
  const c26 = wf(scene, 5, 'twenty six');
  const tie = wf(scene, 5, 'tie');
  const no26 = wf(scene, 5, 'no');
  const c25 = wf(scene, 6, 'twenty five');
  const green = wf(scene, 7, 'biggest choice');
  const ten = (s: number) => [seg('10', 'ten', s, tie), seg('10', 'red', tie, L[6]), seg('10', 'ten', L[6])];
  const small = (v: string, skip: number) => [
    seg('1', 'free', wf(scene, 5, 'one and one', skip), tie), seg('1', 'red', tie, L[6]),
    seg(v, 'free', wf(scene, 6, 'one and two', skip)),
  ];
  const segs: Record<number, Seg[]> = {
    0: small('1', 0), 1: small('2', 2),
    2: [seg('6', 'six', wf(scene, 1, 'a six', 1))], 3: ten(tens), 4: ten(tens + 6),
    5: [seg('36', 'last', c36, c30), seg('30', 'last', c30, big), seg('30', 'red', big, L[4]), seg('28', 'last', c28, no28), seg('28', 'red', no28, L[5]),
      seg('26', 'last', c26, L[6]), seg('25', 'last', c25, green), seg('25', 'ok', green)],
  };
  const LADDER: { l: string; v: string; from: number; to: number; x?: number }[] = [
    { l: 'E', v: '36', from: c36, to: big, x: big }, { l: 'D', v: '30', from: c30, to: big, x: big }, { l: 'C', v: '28', from: c28, to: no28, x: no28 },
    { l: 'B', v: '26', from: c26, to: no26, x: no26 }, { l: 'A', v: '25', from: c25, to: green },
  ];
  return (
    <>
      {LADDER.map(({ l, v, from, to, x: cross }, i) => {
        const x = cross !== undefined && f >= cross;
        const ok = v === '25' && f >= green;
        const on = f >= from && f < to;
        return (
          <div key={v} style={{ position: 'absolute', left: 80, top: 180 + i * 112, width: 270, boxSizing: 'border-box', textAlign: 'center', borderRadius: 18, padding: '6px 0', fontSize: 60, fontWeight: 900, background: ok ? OK : x ? 'rgba(239,67,67,0.10)' : C.card, color: ok ? '#fff' : x ? RED : C.ink, border: `5px solid ${ok ? OK : x ? RED : on ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, second + i * 4, 8) }}>
            <span style={{ color: ok ? '#fff' : x ? RED : VIO, marginRight: 20 }}>{l}</span>{v}{x ? ' ✗' : ok ? ' ✓' : ''}
          </div>
        );
      })}
      <Seats cx={SX} y={310} start={second} segs={segs} />
      <Over a={0} b={1} cx={SX} y={295} start={share} end={L[7]} color={AMB} />
      <Over a={5} b={5} cx={SX} y={295} start={share} end={L[7]} color={AMB} />
      <Label x={SX} y={160} start={share} end={L[7]} size={60} color={AMB} weight={900}>seats 1, 2, 6 share 28</Label>
      <Win from={L[1]} to={L[3]}>
        <EqSplit x={SX} y={570} center size={72} lastColor={VIO} parts={[[T`6 + 10 + 10 =`, tens], [T`26`, wf(scene, 1, 'twenty six')]]} />
        <Label x={SX} y={700} start={wf(scene, 1, 'bigger')} end={L[2]} size={60} color={C.muted} weight={900}>every choice is bigger than 10</Label>
        <EqSplit x={SX} y={690} center size={72} lastColor={AMB} parts={[[T`54 - 26 =`, wf(scene, 2, 'fifty four')], [T`28`, wf(scene, 2, 'twenty eight')]]} />
      </Win>
      <Win from={L[3]} to={L[4]}>
        <EqSplit x={SX - 240} y={610} center size={80} color={RED} parts={[[T`36 > 28`, wf(scene, 3, 'both more')]]} />
        <EqSplit x={SX + 240} y={610} center size={80} color={RED} parts={[[T`30 > 28`, wf(scene, 3, 'both more')]]} />
      </Win>
      <Win from={L[4]} to={L[5]}>
        <EqSplit x={SX} y={590} center size={80} lastColor={RED} parts={[[T`28 - 28 =`, wf(scene, 4, 'nothing') - 8], [T`0`, wf(scene, 4, 'nothing')]]} />
        <Label x={SX} y={730} start={wf(scene, 4, 'seats one')} size={64} color={RED} weight={900}>nothing for seats 1 and 2</Label>
      </Win>
      <Win from={L[5]} to={L[6]}>
        <EqSplit x={SX} y={590} center size={80} lastColor={AMB} parts={[[T`28 - 26 =`, wf(scene, 5, 'two is') - 8], [T`2`, wf(scene, 5, 'two is')]]} />
        <Label x={SX} y={730} start={tie} size={64} color={RED} weight={900}>two 1s tie two 10s</Label>
      </Win>
      <Win from={L[6]} to={L[7]}>
        <EqSplit x={SX} y={590} center size={80} lastColor={AMB} parts={[[T`28 - 25 =`, wf(scene, 6, 'three is') - 8], [T`3`, wf(scene, 6, 'three is')]]} />
        <Label x={SX} y={730} start={wf(scene, 6, 'no ties')} size={64} color={OK} weight={900}>no ties ✓</Label>
      </Win>
      <Win from={L[7]} to={wf(scene, 8, 'largest')}>
        <Clues y={620} start={L[7]} ticks={green} left={380} />
      </Win>
      <Chip x={SX} y={640} center start={wf(scene, 8, 'largest')} color={VIO} size={60}>largest + choices → test from the top</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const n26 = wf(scene, 0, 'twenty six');
  const n30 = wf(scene, 5, 'thirty');
  const hot: [number, number, number][] = [[1, n26, L[2]], [2, L[2], L[3]], [4, L[3], L[5]], [3, n30, INF]];
  const head = (label: string, start: number) => <Label x={130} y={190} start={start} center={false} size={72} color={RED} weight={900}>{label}</Label>;
  // B 26
  const tie = wf(scene, 1, 'tie');
  const pair = (t: string, k: Kind, s: number) => [seg(t, k, s, tie), seg(t, 'red', tie)];
  const b: Record<number, Seg[]> = {
    0: pair('1', 'free', wf(scene, 0, 'a one', 1)), 1: pair('1', 'free', wf(scene, 0, 'both')),
    2: [seg('6', 'six', -60)], 3: pair('10', 'ten', -60), 4: pair('10', 'ten', -60), 5: [seg('26', 'last', n26)],
  };
  // C 28
  const last = wf(scene, 2, 'last seat');
  const c: Record<number, Seg[]> = {
    2: [seg('6', 'six', -60)], 3: [seg('10', 'ten', -60)], 4: [seg('10', 'ten', -60)], 5: [seg('28', 'red', last)],
  };
  // E 36
  const used = (k: number) => wf(scene, 3, 'used one one six and ten', k);
  const e: Record<number, Seg[]> = {
    0: [seg('1', 'free', used(1))], 1: [seg('1', 'free', used(2))], 2: [seg('6', 'six', used(3))], 3: [seg('10', 'ten', used(5))],
    4: [seg('', 'red', wf(scene, 3, 'left out'))], 5: [seg('36', 'last', L[3])],
  };
  // D 30
  const tens = wf(scene, 5, 'two tens');
  const d: Record<number, Seg[]> = {
    2: [seg('6', 'six', wf(scene, 5, 'a six', 1))], 3: [seg('10', 'ten', tens)], 4: [seg('10', 'ten', tens + 6)], 5: [seg('30', 'last', wf(scene, 5, 'a thirty', 1))],
  };
  return (
    <>
      <Card x={60} y={160} w={1800} h={555} start={0} />
      <Win from={0} to={L[2]}>
        {head('B  26', n26)}
        <Seats cx={960} y={300} segs={b} />
        <Label x={960} y={560} start={tie} size={72} color={RED} weight={900}>two 1s tie two 10s</Label>
      </Win>
      <Win from={L[2]} to={L[3]}>
        {head('C  28', L[2])}
        <Seats cx={960} y={300} segs={c} />
        <Over a={0} b={1} cx={960} y={285} start={wf(scene, 2, 'seats one')} color={AMB} />
        <Over a={5} b={5} cx={960} y={285} start={wf(scene, 2, 'six share')} color={AMB} />
        <Label x={960} y={525} start={wf(scene, 2, 'share together')} size={64} color={AMB} weight={900}>seats 1, 2, 6: 28 together</Label>
        <Label x={960} y={615} start={last} size={64} color={RED} weight={900}>not all for seat 6</Label>
      </Win>
      <Win from={L[3]} to={L[5]}>
        {head('E  36', L[3])}
        <Seats cx={960} y={300} segs={e} />
        <EqSplit x={960} y={520} center size={64} parts={[[T`54 - (1 + 1 + 6 + 10) = 36`, used(5) + 6]]} />
        <Label x={660} y={612} start={wf(scene, 4, 'five numbers')} size={64} color={RED} weight={900}>only 5 numbers</Label>
        <Label x={1260} y={612} start={wf(scene, 4, 'needs six')} size={64} color={RED} weight={900}>the list needs 6</Label>
      </Win>
      <Win from={L[5]}>
        {head('D  30', n30)}
        <Seats cx={960} y={300} segs={d} />
        <EqSplit x={960} y={512} center size={64} parts={[[T`6 + 10 + 10 + 30 =`, wf(scene, 5, 'already')], [T`56`, wf(scene, 5, 'fifty six')]]} />
        <EqSplit x={960} y={598} center size={72} color={RED} parts={[[T`56 > 54`, wf(scene, 5, 'fifty four')]]} />
      </Win>
      <ChoiceRow x={485} y={733} size={52} hot={hot} />
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ y: number; w: number; m?: number[] }> = ({ y, w, m = [] }) => {
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.5 }}>
      {mk(g(0), 'Six positive whole numbers')} · {mk(g(1), 'mean 12')} · {mk(g(2), 'median 9')}{w > 1500 ? <br /> : ' · '}{mk(g(3), '11 most often')} · {mk(g(4), 'largest possible number?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard y={280} w={1800} m={[wf(scene, 0, 'six positive'), wf(scene, 0, 'mean twelve'), wf(scene, 0, 'median nine'), wf(scene, 1, 'eleven appears'), wf(scene, 1, 'largest')]} />
    <Seats cx={960} y={600} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard y={280} w={1250} />
    <Seats cx={690} y={640} s={0.9} />
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const s18 = wf(scene, 0, 'eighteen');
  const seven = wf(scene, 1, 'seven');
  const t = wf(scene, 4, 'forty');
  const segs: Record<number, Seg[]> = {
    0: [seg('1', 'free', wf(scene, 2, 'a one', 1))], 1: [seg('2', 'free', wf(scene, 2, 'a two', 1))],
    2: [seg('7', 'six', seven)], 3: [seg('11', 'ten', wf(scene, 1, 'four'))], 4: [seg('11', 'ten', wf(scene, 1, 'five'))],
    5: [seg('?', 'last', L[3], t), seg('40', 'ok', t)],
  };
  return (
    <>
      <Seats cx={960} y={260} segs={segs} />
      <Over a={2} b={3} cx={960} y={245} start={s18} end={L[3]} color={VIO} label="18" />
      <Win from={0} to={L[1]}>
        <EqSplit x={540} y={620} center size={72} lastColor={AMB} parts={[[T`6 \times 12 =`, wf(scene, 0, 'six times twelve')], [T`72`, wf(scene, 0, 'seventy two')]]} />
        <EqSplit x={1400} y={620} center size={72} lastColor={VIO} parts={[[T`2 \times 9 =`, wf(scene, 0, 'seats three')], [T`18`, s18]]} />
      </Win>
      <Win from={L[1]} to={L[3]}>
        <EqSplit x={960} y={500} center size={88} lastColor={VIO} parts={[[T`18 - 11 =`, wf(scene, 1, 'eighteen')], [T`7`, seven]]} />
      </Win>
      <Chip x={960} y={690} center start={wf(scene, 2, 'just once')} end={L[3]} color={VIO} size={60}>every other number: once</Chip>
      <Win from={L[3]}>
        <EqSplit x={960} y={500} center size={72} lastColor={VIO} parts={[[T`1`, wf(scene, 3, 'one')], [T`{}+2`, wf(scene, 3, 'two')], [T`{}+7`, wf(scene, 3, 'seven')], [T`{}+11`, wf(scene, 3, 'eleven')], [T`{}+11`, wf(scene, 3, 'eleven', 0, 0, 1)], [T`{}=32`, wf(scene, 3, 'thirty two')]]} />
        <EqSplit x={820} y={640} center size={88} lastColor={OK} parts={[[T`72 - 32`, wf(scene, 3, 'seventy two')], [T`{}= 40`, t]]} />
        <Confetti x={1700} y={660} start={t + 14} seed={9} />
        <Badge x={1700} y={660} value="40" start={t} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Win from={0} to={at(scene, 2)}>
      <Card x={260} y={220} w={1400} h={220} start={0} color={VIO} />
      <Label x={960} y={285} start={wf(scene, 0, 'one number')} size={76} weight={900}>one big  →  the others small</Label>
      <Card x={260} y={500} w={1400} h={300} start={at(scene, 1)} color={GRN} />
      <Label x={960} y={555} start={wf(scene, 1, 'fill in')} size={72} weight={900}>last = total − the rest</Label>
      <Label x={960} y={680} start={wf(scene, 1, 'check')} size={72} weight={900} color={GRN}>then check every clue</Label>
    </Win>
    <SignOff start={at(scene, 2, 0.1)} text="Catch you later!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-middle': SolMiddle,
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

// YouTube thumbnail (`<slug>-thumb`): six locked empty seats, the last one very tall with "?", the three clues. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["Who's the", <span key="n" style={{ color: RED }}>Giant?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        {CLUES.map(([t, c]) => (
          <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, bottom: 20, width: 660, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        {Array.from({ length: N }, (_, i) => {
          const last = i === N - 1;
          const st = last ? KS.last : KS.empty;
          return (
            <div key={i} style={{ width: last ? 124 : 94, height: last ? 540 : 120, boxSizing: 'border-box', borderRadius: 18, background: st.bg, border: `6px solid ${st.bd}`, color: st.fg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: last ? 'space-between' : 'center', padding: last ? '90px 0 26px' : 0, fontSize: 150, lineHeight: 1, fontWeight: 900 }}>
              {last && '?'}
              <Padlock s={1.1} />
            </div>
          );
        })}
      </div>
    </div>
  </ThumbFrame>
);
