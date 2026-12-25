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

export const SLUG = '2026-12-24-eight-is-the-mode';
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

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
type Kind = 'empty' | 'ten' | 'eight' | 'free' | 'last' | 'ghost' | 'red' | 'ok';
type Seg = { t: string; k: Kind; s: number; e?: number };
const KS: Record<Kind, { bg: string; bd: string; fg: string; dash?: boolean }> = {
  empty: { bg: NEU, bd: '#cfd4e2', fg: C.ink },
  ten: { bg: 'rgba(12,194,129,0.16)', bd: GRN, fg: GRN },
  eight: { bg: 'rgba(123,97,255,0.16)', bd: VIO, fg: VIO },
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

const CLUES: [string, string][] = [['mean 10', AMB], ['median 9', GRN], ['8 most often', VIO]];
const Clues: React.FC<{ y: number; starts: number[]; size?: number; ticks?: number; left?: number }> = ({ y, starts, size = 56, ticks = INF, left = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left, right: 0, top: y, display: 'flex', justifyContent: 'center', gap: 30 }}>
      {CLUES.map(([t, c], i) => (
        <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, starts[i], 8), transform: `scale(${Math.min(1.1, pop(f, starts[i]))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
          {t}{f >= ticks + i * 6 ? ' ✓' : ''}
        </div>
      ))}
    </div>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['16', '21', '22', '23', '32'];
const LET = 'ABCDE';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A list of {mk(g(0), 'six positive whole numbers')} has {mk(g(1), 'mean 10')} and {mk(g(2), 'median 9')}. {mk(g(3), 'The number 8 appears more often than any other number in the list.')} {mk(g(4), 'What is the largest possible number in the list?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; hot?: [number, number, number][] }> = ({ x, y, size, pulses = [], greenAt = INF, hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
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
const Intro: SceneComponent = ({ scene }) => {
  const c = wf(scene, 0, 'three clues');
  return (
    <>
      <Clues y={190} starts={[c, c + 8, c + 16]} size={60} />
      <Seats cx={920} y={500} s={1.2} locks grow={[5, wf(scene, 0, 'how big'), 1.24]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 24);
  return (
    <>
      <Seats cx={920 + 40 * k} y={500 - 360 * k} s={1.2 - 0.65 * k} locks={k <= 0} grow={[5, -60, 1.24 - 0.1 * k]} />
      <QCard y={320} w={1800} sz={52} m={[wf(scene, 1, 'six positive whole numbers'), wf(scene, 1, 'mean ten'), wf(scene, 1, 'median nine'), wf(scene, 2, 'eight appears'), wf(scene, 3, 'what is')]} />
      <ChoiceRow x={470} y={720} size={56} pulses={['sixteen', 'twenty one', 'twenty two', 'twenty three', 'thirty two'].map((p) => wf(scene, 4, p))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const med = wf(scene, 1, 'median');
  const x = seatCx(2, 960, 1) + 87;
  return (
    <>
      <Seats cx={960} y={340} />
      {f >= med && <div style={{ position: 'absolute', left: x - 4, top: 318, width: 0, height: 190, borderLeft: `8px dashed ${GRN}`, opacity: ease(f, med, 10) }} />}
      <Label x={x} y={555} start={med} size={52} color={GRN}>median</Label>
      <Over a={2} b={3} cx={960} y={318} start={wf(scene, 2, 'eighteen')} color={GRN} label="= 18" />
      <Label x={960} y={635} start={wf(scene, 1, 'small to big')} size={56} color={C.muted}>small  →  big</Label>
      <EqSplit x={540} y={720} center size={72} lastColor={GRN} parts={[[T`6 \times 10 =`, wf(scene, 0, 'six times ten')], [T`60`, wf(scene, 0, 'sixty')]]} />
      <EqSplit x={1400} y={720} center size={72} lastColor={GRN} parts={[[T`2 \times 9 =`, wf(scene, 2, 'two times nine')], [T`18`, wf(scene, 2, 'eighteen')]]} />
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
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const f = useCurrentFrame();
  const nine = wf(scene, 2, 'nine');
  const eights = wf(scene, 2, 'eights');
  const tie = wf(scene, 3, 'tie');
  const seven = wf(scene, 4, 'seven');
  const eleven = wf(scene, 4, 'eleven');
  const noSeat = wf(scene, 4, 'no seat');
  const e8 = wf(scene, 5, 'eight');
  const t10 = wf(scene, 5, 'ten');
  const g8: Seg[] = [seg('8', 'ghost', eights, tie), seg('8', 'red', tie, L5)];
  const g9: Seg[] = [seg('9', 'ghost', nine, tie), seg('9', 'red', tie, L5)];
  const segs: Record<number, Seg[]> = {
    0: g8, 1: g8,
    2: [...g9, seg('7', 'ghost', seven, L6), seg('8', 'eight', e8)],
    3: [...g9, seg('11', 'ghost', eleven, L6), seg('10', 'ten', t10)],
  };
  const shake = f >= noSeat && f < noSeat + 30 ? Math.sin((f - noSeat) * 0.9) * 16 : 0;
  return (
    <>
      <Seats cx={960} y={300} start={0} segs={segs} />
      <Over a={2} b={3} cx={960} y={285} start={wf(scene, 0, 'eighteen')} color={GRN} label="18" />
      <Win from={L2} to={L3}>
        <Tiles cx={560} y={580} vals={[['8', 'eight', wf(scene, 1, 'eight must')], ['8', 'eight', wf(scene, 1, 'twice')]]} />
        <Label x={560} y={720} start={wf(scene, 1, 'twice')} size={60} color={OK} weight={900}>at least two 8s ✓</Label>
        <Tiles cx={1360} y={580} vals={[['8', 'eight', wf(scene, 1, 'single')], ['5', 'free', wf(scene, 1, 'single') + 4], ['11', 'free', wf(scene, 1, 'single') + 8]]} />
        <Label x={1360} y={720} start={wf(scene, 1, 'tie')} size={60} color={RED} weight={900}>one 8: only a tie</Label>
      </Win>
      <Label x={960} y={620} start={tie} end={L5} size={80} color={RED} weight={900}>2 eights and 2 nines: tie</Label>
      <Bracket x={seatCx(0, 960, 1) - 75} y={505} w={498} start={seven} end={L6} color={MET} label="7 or less" />
      <Bracket x={seatCx(3, 960, 1) - 75} y={505} w={498} start={eleven} end={L6} color={MET} label="11 or more" />
      <Win from={wf(scene, 4, 'no seat')} to={L6}>
        <div style={{ position: 'absolute', left: 560 + shake, top: 660 }}>
          <div style={{ width: 130, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${RED}`, background: '#fff', color: VIO, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>8</div>
        </div>
        <Label x={1120} y={690} start={noSeat} size={64} color={RED} weight={900}>no seat for an 8</Label>
      </Win>
      <Chip x={960} y={640} center start={t10} color={VIO} size={64}>seats 3 and 4: 8 and 10</Chip>
    </>
  );
};

// ---------- solution 1: keep the others small ----------
const SolSmall: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const f = useCurrentFrame();
  const g10 = wf(scene, 2, 'ten');
  const tie = wf(scene, 2, 'tie');
  const eleven = wf(scene, 2, 'eleven');
  const sum = wf(scene, 3, 'forty four');
  const dim = wf(scene, 4, 'so a one');
  const segs: Record<number, Seg[]> = {
    0: [seg('1', 'free', wf(scene, 1, 'as one', 1))],
    1: [seg('8', 'eight', wf(scene, 0, 'second eight', 1))],
    2: [seg('8', 'eight', -60)], 3: [seg('10', 'ten', -60)],
    4: [seg('10', 'ghost', g10, tie), seg('10', 'red', tie, eleven), seg('11', 'free', eleven)],
    5: [seg('?', 'last', wf(scene, 0, 'last one'))],
  };
  const third = wf(scene, 3, 'third eight', 1);
  const second = wf(scene, 3, 'second ten', 1);
  return (
    <>
      <Seats cx={960} y={260} segs={segs} />
      <Label x={seatCx(4, 960, 1)} y={470} start={tie} end={eleven} size={56} color={RED} weight={900}>tie!</Label>
      <Label x={960} y={600} start={wf(scene, 0, 'keep')} end={wf(scene, 1, 'seat one')} size={64} weight={900} color={VIO}>keep the other seats small</Label>
      <Win from={L4} to={INF}>
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - 0.65 * ease(f, dim, 14) }}>
          <Label x={120} y={520} start={L4} center={false} size={52} color={C.muted}>what if: a third 8</Label>
          <Tiles cx={520} y={600} vals={[['8', 'eight', third], ['8', 'eight', third + 4], ['8', 'eight', third + 8], ['10', 'ten', second], ['10', 'ten', second + 4]]} />
          <EqSplit x={120} y={750} size={64} parts={[[T`8 + 8 + 8 + 10 + 10 =`, sum - 14], [T`44`, sum]]} />
          <EqSplit x={1100} y={595} size={72} color={RED} parts={[[T`60 - 44 =`, wf(scene, 4, 'sixteen') - 8], [T`16`, wf(scene, 4, 'sixteen')]]} />
        </div>
      </Win>
      <Chip x={1420} y={715} center start={wf(scene, 4, 'better') - 10} color={OK} size={56}>1 in seat 1 is better</Chip>
    </>
  );
};

// ---------- solution 1: the last seat ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const t = wf(scene, 2, 'twenty two');
  const end = t + 14;
  const [e1, e2] = [wf(scene, 0, 'eight'), wf(scene, 0, 'eight', 0, 0, 1)];
  const segs: Record<number, Seg[]> = {
    0: [seg('1', 'free', -60)], 1: [seg('8', 'eight', -60)], 2: [seg('8', 'eight', -60)], 3: [seg('10', 'ten', -60)], 4: [seg('11', 'free', -60)],
    5: [seg('?', 'last', -60, t), seg('22', 'ok', t)],
  };
  return (
    <>
      <Seats cx={960} y={200} segs={segs} />
      <EqSplit x={960} y={440} center size={72} lastColor={GRN} parts={[[T`1`, wf(scene, 0, 'one')], [T`{}+8`, e1], [T`{}+8`, e2], [T`{}+10`, wf(scene, 0, 'ten')], [T`{}+11`, wf(scene, 0, 'eleven')], [T`{}=38`, wf(scene, 0, 'thirty eight')]]} />
      <EqSplit x={820} y={580} center size={88} lastColor={OK} parts={[[T`60 - 38`, wf(scene, 1, 'sixty')], [T`{}= 22`, t]]} />
      <Win from={L3} to={INF}>
        <ChoiceRow x={390} y={730} size={52} greenAt={wf(scene, 2, 'choice c')} />
        <Confetti x={1680} y={580} start={end} seed={5} />
        <Badge x={1700} y={580} value="22" start={t} />
      </Win>
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2: test the choices ----------
const LADDER: [string, string][] = [['E', '32'], ['D', '23'], ['C', '22'], ['B', '21'], ['A', '16']];
const SX = 1140;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const share = wf(scene, 1, 'share');
  const c32 = wf(scene, 2, 'thirty two');
  const big = wf(scene, 2, 'too big');
  const need = wf(scene, 2, 'needs');
  const c23 = wf(scene, 3, 'twenty three');
  const one23 = wf(scene, 3, 'one and ten');
  const t23 = wf(scene, 3, 'one and ten', 2);
  const tie = wf(scene, 3, 'tie');
  const no = wf(scene, 3, 'no');
  const c22 = wf(scene, 4, 'twenty two');
  const one22 = wf(scene, 4, 'one and eleven');
  const e22 = wf(scene, 4, 'one and eleven', 2);
  const ticks = wf(scene, 5, 'every clue');
  const green = wf(scene, 5, 'biggest choice');
  const q = (i: number) => seg('?', 'free', L[i]);
  const eight = [seg('8', 'eight', wf(scene, 1, 'eights') - 6, tie), seg('8', 'red', tie, L[4]), seg('8', 'eight', L[4])];
  const segs: Record<number, Seg[]> = {
    0: [q(1), seg('1', 'free', one23, L[4]), q(4), seg('1', 'free', one22)],
    1: eight, 2: eight,
    3: [seg('10', 'ten', wf(scene, 1, 'a ten', 1), tie), seg('10', 'red', tie, L[4]), seg('10', 'ten', L[4])],
    4: [q(1), seg('≥10', 'red', need, L[3]), q(3), seg('10', 'ten', t23, tie), seg('10', 'red', tie, L[4]), q(4), seg('11', 'free', e22)],
    5: [q(1), seg('32', 'last', c32, L[3]), seg('23', 'last', c23, L[4]), seg('22', 'last', c22, green), seg('22', 'ok', green)],
  };
  const crossed: Record<string, number> = { '32': big, '23': no };
  const now: [string, number, number][] = [['32', c32, L[3]], ['23', c23, L[4]], ['22', c22, INF]];
  return (
    <>
      {LADDER.map(([l, v], i) => {
        const st = wf(scene, 0, 'second way') + i * 4;
        const x = crossed[v] !== undefined && f >= crossed[v];
        const ok = v === '22' && f >= green;
        const on = now.some(([n, a, b]) => n === v && f >= a && f < b);
        return (
          <div key={v} style={{ position: 'absolute', left: 80, top: 180 + i * 112, width: 270, boxSizing: 'border-box', textAlign: 'center', borderRadius: 18, padding: '6px 0', fontSize: 60, fontWeight: 900, background: ok ? OK : x ? 'rgba(239,67,67,0.10)' : C.card, color: ok ? '#fff' : x ? RED : C.ink, border: `5px solid ${ok ? OK : x ? RED : on ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, st, 8) }}>
            <span style={{ color: ok ? '#fff' : x ? RED : VIO, marginRight: 20 }}>{l}</span>{v}{x ? ' ✗' : ok ? ' ✓' : ''}
          </div>
        );
      })}
      <Seats cx={SX} y={310} start={wf(scene, 0, 'second way')} segs={segs} />
      <Over a={0} b={0} cx={SX} y={295} start={share} end={L[5]} color={AMB} />
      <Over a={4} b={5} cx={SX} y={295} start={share} end={L[5]} color={AMB} />
      <Label x={SX} y={160} start={wf(scene, 1, 'thirty four')} end={L[5]} size={60} color={AMB} weight={900}>seats 1, 5, 6 share 34</Label>
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={480} y={590} size={72} lastColor={VIO} parts={[[T`8 + 8 + 10 =`, wf(scene, 1, 'a ten', 1)], [T`26`, wf(scene, 1, 'twenty six')]]} />
        <EqSplit x={1200} y={590} size={72} lastColor={AMB} parts={[[T`60 - 26 =`, wf(scene, 1, 'sixty') - 8], [T`34`, wf(scene, 1, 'thirty four')]]} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        <EqSplit x={SX} y={590} center size={80} lastColor={RED} parts={[[T`34 - 32 =`, wf(scene, 2, 'only')], [T`2`, wf(scene, 2, 'two is')]]} />
        <Label x={SX} y={730} start={big} size={64} color={RED} weight={900}>seat 5 needs 10 or more</Label>
      </Win>
      <Win from={L[3]} to={L[4]}>
        <EqSplit x={SX} y={590} center size={80} lastColor={GRN} parts={[[T`34 - 23 =`, wf(scene, 3, 'eleven') - 8], [T`11`, wf(scene, 3, 'eleven')]]} />
        <Label x={SX} y={730} start={tie} size={64} color={RED} weight={900}>two 10s tie two 8s</Label>
      </Win>
      <Win from={L[4]} to={L[5]}>
        <EqSplit x={SX} y={590} center size={80} lastColor={GRN} parts={[[T`34 - 22 =`, wf(scene, 4, 'twelve') - 8], [T`12`, wf(scene, 4, 'twelve')]]} />
        <Label x={SX} y={730} start={wf(scene, 4, 'no ties')} size={64} color={OK} weight={900}>no ties ✓</Label>
      </Win>
      <Win from={L[5]} to={L[6]}>
        <Label x={SX} y={560} start={L[5]} size={64} weight={900}>sum = 60 ✓</Label>
        <Clues y={690} starts={[ticks - 14, ticks - 10, ticks - 6]} ticks={ticks} left={SX - 960 + 200} size={52} />
      </Win>
      <Chip x={SX} y={640} center start={wf(scene, 6, 'largest')} color={VIO} size={60}>largest + choices → test from the top</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const hot: [number, number, number][] = [[3, L[0], L[2]], [4, L[2], L[4]], [1, L[4], L[5]], [0, L[5], INF]];
  const head = (label: string, start: number, end: number) => <Label x={130} y={190} start={start} end={end} center={false} size={72} color={RED} weight={900}>{label}</Label>;
  // D 23
  const second = wf(scene, 0, 'second ten', 1);
  const tie = wf(scene, 1, 'tie');
  const n23 = wf(scene, 0, 'twenty three');
  const ten = [seg('10', 'ten', -60, tie), seg('10', 'red', tie)];
  const e = [seg('8', 'eight', -60, tie), seg('8', 'red', tie)];
  const d: Record<number, Seg[]> = {
    0: [seg('1', 'free', -60)], 1: e, 2: e, 3: ten,
    4: [seg('10', 'ten', second, tie), seg('10', 'red', tie)], 5: [seg('23', 'last', n23)],
  };
  // E 32
  const ones = wf(scene, 2, 'ones');
  const t1 = wf(scene, 3, 'tie');
  const med = wf(scene, 3, 'median');
  const one = [seg('1', 'free', ones, t1), seg('1', 'red', t1)];
  const mid = [seg('8', 'eight', wf(scene, 2, 'eights'), t1), seg('8', 'red', t1)];
  const e32: Record<number, Seg[]> = {
    0: one, 1: one, 2: mid, 3: mid, 4: [seg('10', 'ten', wf(scene, 2, 'a ten', 1))], 5: [seg('32', 'last', L[2])],
  };
  // B 21
  const swap = wf(scene, 4, 'a one', 1);
  const more = wf(scene, 4, 'allowed');
  const b: Record<number, Seg[]> = {
    0: [seg('2', 'free', wf(scene, 4, 'a two', 1), swap), seg('1', 'ok', swap)], 1: [seg('8', 'eight', -60)], 2: [seg('8', 'eight', -60)], 3: [seg('10', 'ten', -60)],
    4: [seg('11', 'free', -60)], 5: [seg('21', 'last', L[4], more), seg('22', 'ok', more)],
  };
  // A 16
  const three = wf(scene, 5, 'three eights');
  const two = wf(scene, 5, 'two tens');
  const a: Record<number, Seg[]> = {
    0: [seg('8', 'eight', three)], 1: [seg('8', 'eight', three + 4)], 2: [seg('8', 'eight', three + 8)],
    3: [seg('10', 'ten', two)], 4: [seg('10', 'ten', two + 4)], 5: [seg('16', 'last', L[5])],
  };
  return (
    <>
      <Card x={60} y={160} w={1800} h={540} start={0} />
      <Win from={0} to={L[2]}>
        {head('D  23', n23, L[2])}
        <Seats cx={960} y={300} segs={d} />
        <Label x={960} y={540} start={tie} size={72} color={RED} weight={900}>two 10s tie two 8s</Label>
      </Win>
      <Win from={L[2]} to={L[4]}>
        {head('E  32', L[2], L[4])}
        <Seats cx={960} y={300} start={L[2]} segs={e32} />
        <Label x={960} y={510} start={t1} size={64} color={RED} weight={900}>two 1s tie two 8s</Label>
        <Label x={960} y={600} start={med} size={64} color={RED} weight={900}>median 8, not 9</Label>
      </Win>
      <Win from={L[4]} to={L[5]}>
        {head('B  21', L[4], L[5])}
        <Seats cx={960} y={300} start={L[4]} segs={b} />
        <Label x={960} y={540} start={more} size={72} color={OK} weight={900}>1 leaves more for the last seat</Label>
      </Win>
      <Win from={L[5]} to={INF}>
        {head('A  16', L[5], INF)}
        <Seats cx={960} y={300} start={L[5]} segs={a} />
        <Label x={960} y={508} start={wf(scene, 6, 'every clue')} size={64} color={OK} weight={900}>every clue ✓</Label>
        <Label x={960} y={592} start={wf(scene, 6, 'largest')} size={68} color={RED} weight={900}>but not the largest</Label>
      </Win>
      <ChoiceRow x={485} y={740} size={52} hot={hot} />
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ y: number; w: number; m?: number[] }> = ({ y, w, m = [] }) => {
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.5 }}>
      {mk(g(0), 'Six positive whole numbers')} · {mk(g(1), 'mean 15')} · {mk(g(2), 'median 13')} · {mk(g(3), '12 most often')} · {mk(g(4), 'largest possible number?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard y={280} w={1800} m={[wf(scene, 0, 'six positive'), wf(scene, 0, 'mean fifteen'), wf(scene, 0, 'median thirteen'), wf(scene, 1, 'twelve appears'), wf(scene, 1, 'largest')]} />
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
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const s26 = wf(scene, 0, 'twenty six');
  const tie = wf(scene, 1, 'tie');
  const n12 = wf(scene, 1, 'twelve');
  const n14 = wf(scene, 1, 'fourteen');
  const other = wf(scene, 1, 'another twelve', 1);
  const g14 = wf(scene, 2, 'fourteen');
  const n15 = wf(scene, 2, 'fifteen');
  const t = wf(scene, 5, 'thirty six');
  const red13 = [seg('13', 'red', wf(scene, 1, 'two thirteens', 1), n12)];
  const red12 = seg('12', 'red', tie, n12);
  const segs: Record<number, Seg[]> = {
    0: [red12, seg('1', 'free', wf(scene, 2, 'gets a one', 2))],
    1: [red12, seg('12', 'eight', other)],
    2: [...red13, seg('12', 'eight', n12)],
    3: [...red13, seg('14', 'ten', n14)],
    4: [seg('14', 'ghost', g14, g14 + 8), seg('14', 'red', g14 + 8, n15), seg('15', 'free', n15)],
    5: [seg('?', 'last', n15 + 8, t), seg('36', 'ok', t)],
  };
  const third = wf(scene, 3, 'third twelve', 1);
  const two14 = wf(scene, 3, 'two fourteens');
  const [p1, p2] = [wf(scene, 4, 'twelve'), wf(scene, 4, 'twelve', 0, 0, 1)];
  return (
    <>
      <Seats cx={960} y={260} segs={segs} />
      <Over a={2} b={3} cx={960} y={245} start={s26} end={L[4]} color={GRN} label="26" />
      <Win from={0} to={L[1]}>
        <EqSplit x={540} y={620} center size={72} lastColor={GRN} parts={[[T`6 \times 15 =`, wf(scene, 0, 'six times fifteen')], [T`90`, wf(scene, 0, 'ninety')]]} />
        <EqSplit x={1400} y={620} center size={72} lastColor={GRN} parts={[[T`2 \times 13 =`, wf(scene, 0, 'seats three')], [T`26`, s26]]} />
      </Win>
      <Label x={960} y={620} start={tie} end={n12} size={72} color={RED} weight={900}>2 and 2: tie</Label>
      <Label x={seatCx(4, 960, 1)} y={470} start={g14 + 8} end={n15} size={56} color={RED} weight={900}>tie!</Label>
      <Win from={L[3]} to={L[4]}>
        <Label x={960} y={520} start={L[3]} size={52} color={C.muted}>what if: a third 12</Label>
        <Tiles cx={960} y={610} vals={[['12', 'eight', third], ['12', 'eight', third + 4], ['12', 'eight', third + 8], ['14', 'ten', two14], ['14', 'ten', two14 + 4]]} />
        <Label x={960} y={750} start={wf(scene, 3, 'more')} size={64} color={RED} weight={900}>uses more</Label>
      </Win>
      <Win from={L[4]} to={INF}>
        <EqSplit x={960} y={500} center size={72} lastColor={GRN} parts={[[T`1`, wf(scene, 4, 'one')], [T`{}+12`, p1], [T`{}+12`, p2], [T`{}+14`, wf(scene, 4, 'fourteen')], [T`{}+15`, wf(scene, 4, 'fifteen')], [T`{}=54`, wf(scene, 4, 'fifty four')]]} />
        <EqSplit x={820} y={640} center size={88} lastColor={OK} parts={[[T`90 - 54`, wf(scene, 4, 'ninety')], [T`{}= 36`, t]]} />
        <Confetti x={1700} y={660} start={t + 14} seed={9} />
        <Badge x={1700} y={660} value="36" start={t} />
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L3}>
        <Card x={260} y={220} w={1400} h={220} start={0} color={VIO} />
        <Label x={960} y={285} start={wf(scene, 0, 'one number')} size={76} weight={900}>one big  →  the others small</Label>
        <Card x={260} y={500} w={1400} h={300} start={L2} color={GRN} />
        <Label x={960} y={555} start={wf(scene, 1, 'fill in')} size={72} weight={900}>last = total − the rest</Label>
        <Label x={960} y={680} start={wf(scene, 1, 'check')} size={72} weight={900} color={GRN}>then check every clue</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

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

// YouTube thumbnail (`<slug>-thumb`): six locked empty seats, the last one bigger with "?", the three clues. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One Giant', <span key="n" style={{ color: RED }}>Number?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        {CLUES.map(([t, c]) => (
          <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</div>
        ))}
      </div>
      <Seats cx={326} y={430} s={0.6} still locks labels={false} grow={[5, 0, 1.2]} />
    </div>
  </ThumbFrame>
);
