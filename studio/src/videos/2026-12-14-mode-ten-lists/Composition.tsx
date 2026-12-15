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

export const SLUG = '2026-12-14-mode-ten-lists';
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
type Kind = 'empty' | 'ten' | 'eight' | 'free' | 'last' | 'ghost' | 'red' | 'ok';
type Seg = { t: string; k: Kind; s: number; e?: number };
const KS: Record<Kind, { bg: string; bd: string; fg: string; dash?: boolean }> = {
  empty: { bg: NEU, bd: '#cfd4e2', fg: C.ink },
  ten: { bg: 'rgba(12,194,129,0.16)', bd: GRN, fg: GRN },
  eight: { bg: 'rgba(123,97,255,0.16)', bd: VIO, fg: VIO },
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
  locks?: number; wiggle?: [number, number]; glow?: Record<number, number>; still?: boolean;
}> = ({ cx, y, s = 1, start = 0, end = INF, segs = {}, labels = true, locks = 0, wiggle, glow = {}, still = false }) => {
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
          <div key={i} style={{ opacity: a }}>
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

// ---------- the pool of numbers ----------
const Pool: React.FC<{ cx: number; y: number; vals: number[]; starts: number[]; end?: number; lift?: Record<number, number>; red?: number[]; redAt?: number }> = ({ cx, y, vals, starts, end = INF, lift = {}, red = [], redAt = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const tw = 96, g = 12;
  const left = cx - (vals.length * tw + (vals.length - 1) * g) / 2;
  return (
    <>
      {vals.map((v, i) => {
        if (f < starts[i]) return null;
        const lf = lift[i] !== undefined ? ease(f, lift[i], 12) : 0;
        const isRed = red.includes(i) && f >= redAt;
        return (
          <div key={i} style={{ position: 'absolute', left: left + i * (tw + g), top: y - 44 * lf, width: tw, height: 104, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900,
            background: lf > 0.5 ? 'rgba(12,194,129,0.16)' : '#fff', color: lf > 0.5 ? GRN : C.ink, border: `6px solid ${isRed ? RED : lf > 0.5 ? GRN : '#cfd4e2'}`, opacity: ease(f, starts[i], 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1, pop(f, starts[i]))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
            {v}
          </div>
        );
      })}
    </>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['21', '28', '35', '56', '84'];
const LET = 'ABCDE';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A list of {mk(g(0), 'seven positive whole numbers')} has {mk(g(1), 'mean 9')} and {mk(g(2), 'median 8')}. {mk(g(3), 'The number 10 appears more often than any other number, and it is the only such number.')} {mk(g(4), 'How many different lists are possible? (The order of the numbers does not matter.)')}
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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const clues = wf(scene, 0, 'three clues');
  const chips: [string, string, number][] = [['mean 9', GRN, 0], ['median 8', VIO, 8], ['only mode 10', AMB, 16]];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', gap: 30 }}>
        {chips.map(([t, c, d], i) => {
          const s0 = clues + d;
          return (
            <div key={i} style={{ background: c, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, s0, 8), transform: `scale(${Math.min(1.1, pop(f, s0))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{t}</div>
          );
        })}
      </div>
      <Chip x={960} y={290} center start={wf(scene, 0, 'briar')} color={VIO} soft size={56}>Briar&apos;s list</Chip>
      <Seats cx={960} y={500} s={1} start={-60} locks={7} wiggle={[wf(scene, 0, 'count every'), wf(scene, 0, 'count every') + 40]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const p1 = wf(scene, 4, 'twenty one');
  const p2 = wf(scene, 4, 'twenty eight');
  const p3 = wf(scene, 4, 'thirty five');
  const p4 = wf(scene, 4, 'fifty six');
  const p5 = wf(scene, 4, 'eighty four');
  return (
    <>
      <Seats cx={960} y={500 - 370 * k} s={1 - 0.45 * k} start={-60} locks={k < 1 ? 7 : 0} />
      <QCard y={300} w={1800} sz={50} m={[wf(scene, 1, 'seven positive whole numbers'), wf(scene, 1, 'mean nine'), wf(scene, 1, 'median eight'), wf(scene, 2, 'ten appears'), wf(scene, 3, 'how many')]} />
      <ChoiceRow x={150} y={690} size={56} pulses={[p1, p2, p3, p4, p5]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const eight = wf(scene, 1, 'is eight');
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={{ 3: [seg('8', 'eight', eight)] }} />
      <Label x={960} y={310} start={0} size={56} color={C.muted}>What we know</Label>
      <EqSplit x={960} y={400} center size={72} parts={[[T`7 \times 9 =`, wf(scene, 0, 'seven times nine')], [T`63`, wf(scene, 0, 'sixty three')]]} lastColor={GRN} />
      <Chip x={1330} y={410} start={wf(scene, 0, 'sixty three')} color={MET} soft size={52}>the total</Chip>
      <Label x={960} y={540} start={wf(scene, 1, 'small to big')} size={60} weight={900}>small  →  big</Label>
      <Chip x={960} y={660} center start={wf(scene, 1, 'and ten')} color={AMB} soft size={56}>10 is the only mode</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} sz={48} y={150} />
    <ChoiceRow x={60} y={600} size={52} />
    <Seats cx={700} y={730} s={0.55} start={-60} labels={false} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: seats ----------
const SolSeats: SceneComponent = ({ scene }) => {
  const seven = wf(scene, 0, 'seven seats');
  const eight = wf(scene, 0, 'eight sits');
  const bx = seatCx(4, 960, 1) - 75;
  return (
    <>
      <Seats cx={960} y={260} s={1} start={seven} segs={{ 3: [seg('8', 'eight', eight)] }} glow={{ 3: eight }} />
      <Label x={seatCx(3, 960, 1)} y={474} start={wf(scene, 0, 'in the middle')} size={52} color={VIO}>the middle</Label>
      <Label x={960} y={160} start={wf(scene, 0, 'sorted list')} size={56} color={C.muted}>sorted: small → big</Label>
      <EqSplit x={960} y={600} center size={80} parts={[[T`10 > 8`, wf(scene, 1, 'ten is bigger')]]} />
      <Bracket x={bx} y={462} w={seatCx(6, 960, 1) + 75 - bx} start={wf(scene, 1, 'to the right')} color={GRN} label="tens go here" />
    </>
  );
};

// ---------- solution 1: how many tens ----------
const SolTens: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const A = wf(scene, 0, 'three tens');
  const redAt = wf(scene, 1, 'too small');
  const g8 = wf(scene, 1, 'at most eight');
  const single = wf(scene, 2, 'single ten');
  const two = wf(scene, 2, 'exactly two');
  const ten = (a: number, b: number, c?: number): Seg[] => [seg('10', 'ten', a, b), seg('10', 'red', b, L3), ...(c !== undefined ? [seg('10', 'ten', c)] : [])];
  const segs: Record<number, Seg[]> = {
    0: [seg('8', 'ghost', g8, L3)], 1: [seg('8', 'ghost', g8 + 4, L3)], 2: [seg('8', 'ghost', g8 + 8, L3)],
    3: [seg('8', 'eight', -60)],
    4: ten(A, redAt, single), 5: ten(A + 6, redAt, two), 6: ten(A + 12, redAt),
  };
  const x13 = seatCx(0, 960, TOPS) - 46;
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={segs} />
      <Bracket x={x13} y={300} w={seatCx(2, 960, TOPS) + 46 - x13} start={wf(scene, 0, 'twenty five')} end={L3} color={AMB} label="25" />
      <EqSplit x={100} y={420} end={L3} parts={[[T`63`, wf(scene, 0, 'sixty three')], [T`{}-8`, wf(scene, 0, 'minus eight')], [T`{}-30`, wf(scene, 0, 'thirty')], [T`{}=25`, wf(scene, 0, 'twenty five')]]} />
      <EqSplit x={100} y={540} end={L3} parts={[[T`8 + 8 + 8 =`, wf(scene, 1, 'three eights')], [T`24`, wf(scene, 1, 'twenty four')]]} />
      <Chip x={900} y={535} start={redAt} end={L3} color={RED} size={60}><Tex tex={T`24 < 25`} size={60} color="#fff" /></Chip>
      <Label x={960} y={680} start={redAt + 12} end={L3} size={56} color={RED}>3 tens: impossible</Label>
      <Chip x={960} y={440} center start={single} end={two} color={MET} soft size={56}>1 ten: only a tie</Chip>
      <Chip x={960} y={600} center start={two} color={GRN} size={80}>exactly 2 tens</Chip>
    </>
  );
};

// ---------- solution 1: every other number once ----------
const SolOnce: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const q = wf(scene, 1, 'three different');
  const segs: Record<number, Seg[]> = {
    0: [seg('?', 'free', q)], 1: [seg('?', 'free', q + 4)], 2: [seg('?', 'free', q + 8)],
    3: [seg('8', 'eight', -60)], 4: [seg('10', 'ten', -60)], 5: [seg('10', 'ten', -60)],
  };
  const pf = wf(scene, 1, 'from one');
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={segs} />
      <Chip x={960} y={400} center start={wf(scene, 0, 'every other')} end={L2} color={VIO} soft size={56}>every other number: at most once</Chip>
      <Label x={960} y={540} start={wf(scene, 0, 'no ties')} end={L2} size={56} color={RED}>no ties!</Label>
      <Pool cx={780} y={420} vals={[1, 2, 3, 4, 5, 6, 7]} starts={[0, 1, 2, 3, 4, 5, 6].map((i) => pf - 6 + i * 3)} />
      <Pool cx={1520} y={420} vals={[8]} starts={[wf(scene, 1, 'eight appears')]} red={[0]} redAt={wf(scene, 1, 'eight appears') + 10} />
      <Label x={1520} y={540} start={wf(scene, 1, 'eight appears') + 10} size={52} color={RED}>used</Label>
      <Label x={960} y={700} start={q} size={56} weight={900}>3 different numbers from 1 to 7</Label>
    </>
  );
};

// ---------- solution 1: the last seat ----------
const SolLast: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L5 = at(scene, 4);
  const [sev, six, fiv] = sq(scene, 1, 'seven six five');
  const seventeen = wf(scene, 2, 'seventeen');
  const one5 = sq(scene, 4, 'one two three eight ten ten twenty');
  const last = wf(scene, 0, 'last seat');
  const segs: Record<number, Seg[]> = {
    0: [seg('?', 'free', -60, fiv), seg('5', 'free', fiv)], 1: [seg('?', 'free', -60, six), seg('6', 'free', six)], 2: [seg('?', 'free', -60, sev), seg('7', 'free', sev)],
    3: [seg('8', 'eight', -60)], 4: [seg('10', 'ten', -60)], 5: [seg('10', 'ten', -60)],
    6: [seg('?', 'last', last, seventeen), seg('17', 'last', seventeen)],
  };
  const big: Record<number, Seg[]> = {
    0: [seg('1', 'free', one5[0])], 1: [seg('2', 'free', one5[1])], 2: [seg('3', 'free', one5[2])], 3: [seg('8', 'eight', one5[3])],
    4: [seg('10', 'ten', one5[4])], 5: [seg('10', 'ten', one5[5])], 6: [seg('29', 'last', one5[6])],
  };
  const end3 = wf(scene, 3, 'smaller left');
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={segs} end={L5} />
      <Label x={seatCx(6, 960, TOPS)} y={350} start={wf(scene, 0, 'left of')} end={L2} size={56} color={AMB}>the rest of 63</Label>
      {/* L2 */}
      <EqSplit x={100} y={410} end={L5} parts={[[T`7`, sev], [T`{}+6`, six], [T`{}+5`, fiv], [T`{}=18`, wf(scene, 1, 'eighteen')]]} />
      {/* L3 */}
      <EqSplit x={100} y={540} end={L5} parts={[[T`63`, wf(scene, 2, 'sixty three')], [T`{}-8`, wf(scene, 2, 'minus eight')], [T`{}-20`, wf(scene, 2, 'twenty')], [T`{}-18`, wf(scene, 2, 'eighteen')], [T`{}=17`, seventeen]]} />
      <EqSplit x={420} y={620} end={L5} size={56} parts={[[T`10 + 10`, wf(scene, 2, 'twenty')]]} color={GRN} />
      <Chip x={1150} y={535} start={wf(scene, 2, 'way above')} end={L5} color={OK} size={56}><Tex tex={T`17 > 10`} size={56} color="#fff" /></Chip>
      {/* L4 */}
      <Label x={seatCx(6, 960, TOPS)} y={285} start={end3} end={L5} size={64} color={AMB}>↑</Label>
      <Label x={960} y={740} start={end3} end={L5} size={56} color={AMB} weight={900}>smaller left → bigger last</Label>
      {/* L5 */}
      <Seats cx={960} y={260} s={1} start={L5} segs={big} />
      <Win from={L5} to={INF}>
        <EqSplit x={960} y={530} center size={64} parts={[[T`1 + 2 + 3 + 8 + 10 + 10 + 29 = 63`, one5[6]]]} />
        <Chip x={960} y={660} center start={wf(scene, 4, 'exactly one')} color={GRN} size={64}>1 pick → 1 list</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: count the picks ----------
const SolCount: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const f = useCurrentFrame();
  const a = sq(scene, 1, 'seven six five');
  const six = wf(scene, 1, 'counted six times');
  const t35 = wf(scene, 3, 'thirty five');
  const ords = ['123', '132', '213', '231', '312', '321'];
  const o0 = wf(scene, 1, 'each group');
  const fromSeven = wf(scene, 0, 'from seven');
  const segs: Record<number, Seg[]> = {
    0: [seg('?', 'free', -60)], 1: [seg('?', 'free', -60)], 2: [seg('?', 'free', -60)],
    3: [seg('8', 'eight', -60)], 4: [seg('10', 'ten', -60)], 5: [seg('10', 'ten', -60)], 6: [seg('?', 'last', -60)],
  };
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={segs} />
      <Win from={0} to={L3}>
        <Pool cx={960} y={380} vals={[1, 2, 3, 4, 5, 6, 7]} starts={[0, 1, 2, 3, 4, 5, 6].map((i) => fromSeven + i * 4)} lift={{ 0: wf(scene, 0, 'three numbers') + 4, 1: wf(scene, 0, 'three numbers') + 10, 2: wf(scene, 0, 'three numbers') + 16 }} />
      </Win>
      <EqSplit x={100} y={560} end={L3} parts={[[T`7`, a[0]], [T`{}\times 6`, a[1]], [T`{}\times 5`, a[2]], [T`{}=210`, wf(scene, 1, 'two hundred ten')]]} />
      {ords.map((o, i) => {
        const st = o0 + i * 8;
        return (
          <div key={o} style={{ position: 'absolute', left: 190 + i * 160, top: 680, width: 140, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `4px solid ${GRN}`, borderRadius: 18, fontSize: 56, fontWeight: 900, color: GRN, padding: '4px 0', opacity: ease(f, st, 8) * (f < L3 ? 1 : 0), transform: `scale(${Math.min(1.1, pop(f, st))})` }}>{o}</div>
        );
      })}
      <Label x={1450} y={692} start={six} end={L3} size={56} color={RED}>counted 6 times</Label>
      <Win from={L3} to={INF}>
        <Eq1 sz={120} x={500} y={340} start={wf(scene, 2, 'two hundred ten')} end={wf(scene, 2, 'by six')} tex={T`\dfrac{210}{\;} =`} />
        <Eq1 sz={120} x={500} y={340} start={wf(scene, 2, 'by six')} tex={T`\dfrac{210}{6} =`} />
        <div style={{ position: 'absolute', left: 930, top: 415, width: 230, height: 150, boxSizing: 'border-box', borderRadius: 24, border: `6px ${f >= t35 ? 'solid' : 'dashed'} ${f >= t35 ? OK : '#b8bfd0'}`, background: f >= t35 ? 'rgba(33,196,93,0.14)' : '#fff', color: OK, fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${f >= t35 ? Math.min(1.1, pop(f, t35)) : 1})` }}>
          {f >= t35 ? '35' : ''}
        </div>
      </Win>
      <Win from={L4} to={INF}>
        <ChoiceRow x={520} y={730} size={52} greenAt={wf(scene, 3, 'choice c')} />
        <Confetti x={1560} y={440} start={end} seed={5} />
        <Badge x={1560} y={440} value="35" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};
const Eq1: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; sz?: number }> = ({ x, y, start, end = INF, tex, sz = 60 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 4, 4)) }}>
      <Tex tex={tex} size={sz} />
    </div>
  );
};

// ---------- solution 2: count by the biggest ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const RY0 = 390, PITCH = 84;
  const hd = wf(scene, 0, 'sort them');
  const r3 = wf(scene, 1, 'biggest three');
  const r4 = wf(scene, 2, 'biggest four');
  const r5 = wf(scene, 2, 'biggest five');
  const r6 = wf(scene, 3, 'biggest six');
  const r7 = wf(scene, 3, 'biggest seven');
  const [p1, p2] = sq(scene, 1, 'one two', 'must be');
  void p2;
  const w3 = wf(scene, 1, 'just one way', 1);
  const w4 = wf(scene, 2, 'three ways');
  const w5 = wf(scene, 2, 'six ways');
  const w6 = wf(scene, 3, 'ten ways');
  const w7 = wf(scene, 3, 'fifteen ways');
  const sum = sq(scene, 4, 'one three six ten fifteen thirty');
  const rows: [string, number, number, string | null, number][] = [
    ['3', r3, w3, T`\{1,2\}`, p1],
    ['4', r4, w4, T`\{1,2\}\ \{1,3\}\ \{2,3\}`, wf(scene, 2, 'two from one')],
    ['5', r5, w5, '2 from 1–4', wf(scene, 2, 'two from one', 0, 0, 1)],
    ['6', r6, w6, '2 from 1–5', wf(scene, 3, 'two from one', 0, 0, 0)],
    ['7', r7, w7, '2 from 1–6', wf(scene, 3, 'two from one', 0, 0, 1)],
  ];
  const ways = ['1', '3', '6', '10', '15'];
  const cell = (cx: number, y: number, st: number, node: React.ReactNode, color = C.ink, sz = 64) => (
    <div style={{ position: 'absolute', left: cx - 260, width: 520, top: y, textAlign: 'center', fontSize: sz, fontWeight: 900, color, opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 12}px)` }}>{node}</div>
  );
  return (
    <>
      {f >= hd && (
        <>
          {cell(200, 270, hd, 'biggest', MET, 52)}
          {cell(560, 270, hd + 4, 'the other two', MET, 52)}
          {cell(900, 270, hd + 8, 'ways', MET, 52)}
          <div style={{ position: 'absolute', left: 60, top: 345, width: 900, height: 6, borderRadius: 3, background: '#cfd4e2', opacity: ease(f, hd, 10) }} />
        </>
      )}
      {rows.map(([big, rs, ws, pairs, ps], i) => (
        <div key={big}>
          {cell(200, RY0 + i * PITCH, rs, big, VIO)}
          {pairs && (i < 2 ? cell(560, RY0 + i * PITCH + 4, ps, <Tex tex={pairs} size={52} />, C.ink, 56) : cell(560, RY0 + i * PITCH, ps, pairs, MET, 52))}
          {cell(900, RY0 + i * PITCH, ws, ways[i], GRN)}
        </div>
      ))}
      <EqSplit x={1000} y={420} size={60} lastColor={OK} parts={[[T`1`, sum[0]], [T`{}+3`, sum[1]], [T`{}+6`, sum[2]], [T`{}+10`, sum[3]], [T`{}+15`, sum[4]], [T`{}=35`, sum[5]]]} />
      <Chip x={1000} y={600} start={wf(scene, 5, 'forget the formula')} color={VIO} soft size={52}>no formula needed</Chip>
      <Chip x={1000} y={710} start={wf(scene, 5, 'double check')} color={GRN} soft size={52}>or a double check</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const L2 = L[1], L3 = L[2], L4 = L[3], L5 = L[4];
  const f = useCurrentFrame();
  const hot: [number, number, number][] = [[3, L[0], L3], [4, L3, L4], [1, L4, L5], [0, L5, INF]];
  const CX = 60, CW = 1800, CY = 160, CH = 540;
  // L2 seats: 1, 2, 8, 8, 10, 10, ?
  const eightAt = wf(scene, 1, 'eight on the left');
  const tiedAt = wf(scene, 1, 'tied');
  const l2: Record<number, Seg[]> = {
    0: [seg('1', 'free', eightAt)], 1: [seg('2', 'free', eightAt + 4)],
    2: [seg('8', 'eight', eightAt + 8, tiedAt), seg('8', 'red', tiedAt)], 3: [seg('8', 'eight', wf(scene, 1, 'two eights'), tiedAt), seg('8', 'red', tiedAt)],
    4: [seg('10', 'ten', wf(scene, 1, 'two tens'), tiedAt), seg('10', 'red', tiedAt)], 5: [seg('10', 'ten', wf(scene, 1, 'two tens') + 5, tiedAt), seg('10', 'red', tiedAt)], 6: [seg('?', 'last', eightAt + 12)],
  };
  // L3 seats: ?, ?, ?, 8, 10, 10, ? and a 9 bouncing
  const nineAt = wf(scene, 2, 'nine sit');
  const l3: Record<number, Seg[]> = {
    0: [seg('?', 'free', L3)], 1: [seg('?', 'free', L3)], 2: [seg('?', 'free', L3)], 3: [seg('8', 'eight', L3)], 4: [seg('10', 'ten', L3)], 5: [seg('10', 'ten', L3)], 6: [seg('?', 'last', L3)],
  };
  const bx = seatCx(2, 960, 0.8);
  const bounce = f >= nineAt ? Math.min(1, (f - nineAt) / 26) : 0;
  const nx = bx + 520 - 520 * Math.sin(Math.PI * bounce * 0.5) * 1 + (bounce > 0.5 ? 0 : 0);
  const reach = bounce < 0.5 ? bounce * 2 : 2 - bounce * 2; // 0 -> 1 -> 0
  const nxx = bx + 720 * (1 - reach * 0.97);
  void nx;
  // L5 seats: 2 filled, 1 empty
  const l5: Record<number, Seg[]> = {
    0: [seg('•', 'free', L5)], 1: [seg('•', 'free', L5 + 4)], 2: [seg('', 'red', wf(scene, 4, 'leaves out'))],
    3: [seg('8', 'eight', L5)], 4: [seg('10', 'ten', L5)], 5: [seg('10', 'ten', L5)], 6: [seg('?', 'last', L5)],
  };
  const wp = (i: number, start: number, end: number, node: React.ReactNode) => <Win key={i} from={start} to={end}>{node}</Win>;
  return (
    <>
      <Card x={CX} y={CY} w={CW} h={CH} start={0} />
      {/* L1: D 56 */}
      {wp(1, 0, L2,
        <>
          <EqSplit x={160} y={200} size={72} color={RED} parts={[[rc('56'), wf(scene, 0, 'fifty six')], [W('= pick 3'), wf(scene, 0, 'three numbers')], [W('from 8'), wf(scene, 0, 'to eight')]]} />
          <Pool cx={960} y={380} vals={[1, 2, 3, 4, 5, 6, 7, 8]} starts={[0, 1, 2, 3, 4, 5, 6, 7].map((i) => wf(scene, 0, 'from one') + i * 2)} />
        </>)}
      {/* L2 */}
      {wp(2, L2, L3,
        <>
          <Seats cx={960} y={240} s={0.8} start={L2} segs={l2} />
          <Label x={960} y={470} start={tiedAt} size={60} color={RED} weight={900}>tie: ten is not the only mode</Label>
        </>)}
      {/* L3: E 84 */}
      {wp(3, L3, L4,
        <>
          <EqSplit x={160} y={200} size={72} color={RED} parts={[[rc('84'), wf(scene, 2, 'eighty four')], [W('= pick 3'), wf(scene, 2, 'three numbers')], [W('from 9'), wf(scene, 2, 'from nine')]]} />
          <Seats cx={960} y={340} s={0.8} start={L3} segs={l3} />
          {f >= nineAt && f < L4 && (
            <div style={{ position: 'absolute', left: nxx - 47, top: 340 - 10, width: 94, height: 112, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${RED}`, background: '#fff', color: RED, fontSize: 67, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, nineAt, 6), zIndex: 3 }}>9</div>
          )}
          <Label x={960} y={540} start={nineAt + 14} size={56} color={RED} weight={900}>9 &gt; 8: it can&apos;t sit left of the 8</Label>
        </>)}
      {/* L4: B 28 */}
      {wp(4, L4, L5,
        <>
          <EqSplit x={160} y={200} size={72} color={RED} parts={[[rc('28'), wf(scene, 3, 'twenty eight')], [W('= pick 2'), wf(scene, 3, 'two numbers')], [W('from 8'), wf(scene, 3, 'to eight')]]} />
          <EqSplit x={160} y={380} size={72} color={GRN} parts={[[W('instead: pick 3'), wf(scene, 3, 'three from')], [W('from 7'), wf(scene, 3, 'one to seven', 2)]]} />
        </>)}
      {/* L5: A 21 */}
      {wp(5, L5, INF,
        <>
          <EqSplit x={160} y={200} size={72} color={RED} parts={[[rc('21'), wf(scene, 4, 'twenty one')], [W('= pick 2'), wf(scene, 4, 'two picks')], [W('from 7'), wf(scene, 4, 'to seven', 1)]]} />
          <Seats cx={960} y={340} s={0.8} start={L5} segs={l5} />
          <Label x={960} y={540} start={wf(scene, 4, 'three free')} size={56} color={C.ink} weight={900}>3 free seats</Label>
          <Label x={960} y={610} start={wf(scene, 4, 'only two')} size={56} color={RED} weight={900}>only 2 filled, 1 left empty</Label>
        </>)}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
        <ChoiceRow x={470} y={740} size={52} hot={hot} />
      </div>
    </>
  );
};

// ---------- variant ----------
const VAR_TXT = 'Seven positive whole numbers have mean 8 and median 6. 7 is the only mode. How many different lists are possible?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = [wf(scene, 0, 'seven positive'), wf(scene, 0, 'mean eight'), wf(scene, 0, 'median six'), wf(scene, 1, 'seven is the only mode'), wf(scene, 1, 'how many')];
  return (
    <>
      <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: 280, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
        {mk(m[0], 'Seven positive whole numbers')} have {mk(m[1], 'mean 8')} and {mk(m[2], 'median 6')}. {mk(m[3], '7 is the only mode.')} {mk(m[4], 'How many different lists are possible?')}
      </div>
      <Seats cx={960} y={600} s={0.8} start={-60} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 260, width: 1250, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>{VAR_TXT}</div>
    <Seats cx={700} y={640} s={0.7} start={-60} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const f = useCurrentFrame();
  const six = wf(scene, 0, 'six sits');
  const three7 = wf(scene, 1, 'three sevens');
  const imp = wf(scene, 1, 'impossible');
  const two7 = wf(scene, 1, 'exactly two');
  const pf = wf(scene, 2, 'one to five');
  const f4 = sq(scene, 4, 'five four three sixty sixty six', 'from five');
  const t10 = wf(scene, 5, 'ten');
  const g = (k: Kind, t: string, s: number, e?: number) => seg(t, k, s, e);
  const segs: Record<number, Seg[]> = {
    0: [g('free', '?', L3)], 1: [g('free', '?', L3)], 2: [g('free', '?', L3)],
    3: [g('eight', '6', six)],
    4: [g('ghost', '7', three7, imp + 20), g('ten', '7', two7)],
    5: [g('ghost', '7', three7 + 4, imp + 20), g('ten', '7', two7 + 5)],
    6: [g('ghost', '7', three7 + 8, imp + 20), g('last', '?', imp + 20)],
  };
  return (
    <>
      <Seats cx={960} y={TOPY} s={TOPS} start={-60} segs={segs} />
      <EqSplit x={100} y={400} end={L2} size={72} parts={[[T`7 \times 8 =`, wf(scene, 0, 'seven times eight')], [T`56`, wf(scene, 0, 'fifty six')]]} lastColor={GRN} />
      <EqSplit x={100} y={400} end={L3} size={64} parts={[[T`56 - 6 - 21 =`, wf(scene, 1, 'would leave')], [T`29`, wf(scene, 1, 'twenty nine')]]} />
      <EqSplit x={330} y={475} end={L3} size={52} color={GRN} parts={[[T`7 + 7 + 7`, wf(scene, 1, 'three sevens')]]} />
      <Label x={100} y={550} start={wf(scene, 1, 'at most six')} end={L3} center={false} size={56} color={C.ink}>each left seat: at most 6</Label>
      <Label x={100} y={640} start={imp} end={L3} center={false} size={64} color={RED} weight={900}>3 sevens: impossible</Label>
      <Chip x={100} y={740} start={two7} end={L3} color={GRN} size={56}>exactly 2 sevens</Chip>
      <Win from={L3} to={L4}>
        <Pool cx={560} y={640} vals={[1, 2, 3, 4, 5]} starts={[0, 1, 2, 3, 4].map((i) => pf + i * 5)} />
        <EqSplit x={50} y={300} size={56} parts={[[T`5 + 4 + 3 = 12`, wf(scene, 2, 'five plus four')]]} />
        <EqSplit x={100} y={400} size={60} parts={[[T`56`, wf(scene, 3, 'fifty six')], [T`{}-6`, wf(scene, 3, 'minus six')], [T`{}-14`, wf(scene, 3, 'minus fourteen')], [T`{}-12`, wf(scene, 3, 'minus twelve')], [T`{}=24`, wf(scene, 3, 'twenty four')]]} />
        <EqSplit x={380} y={480} size={52} color={GRN} parts={[[T`7 + 7`, wf(scene, 3, 'minus fourteen')]]} />
        <Chip x={1250} y={395} start={wf(scene, 3, 'twenty four')} color={OK} size={56}>at least 24: safe</Chip>
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={100} y={340} size={72} parts={[[T`5`, f4[0]], [T`{}\times 4`, f4[1]], [T`{}\times 3`, f4[2]], [T`{}=60`, f4[3]]]} />
        <Eq1 sz={120} x={300} y={500} start={f4[5]} tex={T`\dfrac{60}{6} =`} />
        <div style={{ position: 'absolute', left: 730, top: 575, width: 230, height: 150, boxSizing: 'border-box', borderRadius: 24, border: `6px ${f >= t10 + L5 - L5 && f >= L5 ? 'solid' : 'dashed'} ${f >= L5 && f >= t10 ? OK : '#b8bfd0'}`, background: f >= t10 && f >= L5 ? 'rgba(33,196,93,0.14)' : '#fff', color: OK, fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${f >= t10 && f >= L5 ? Math.min(1.1, pop(f, t10)) : 1})` }}>
          {f >= t10 && f >= L5 ? '10' : ''}
        </div>
        <Confetti x={1400} y={520} start={end} seed={9} />
        <Badge x={1400} y={520} value="10" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const lock = wf(scene, 0, 'lock in');
  const segs: Record<number, Seg[]> = {
    0: [seg('?', 'free', wf(scene, 0, 'count only'))], 1: [seg('?', 'free', wf(scene, 0, 'count only') + 3)], 2: [seg('?', 'free', wf(scene, 0, 'count only') + 6)],
    3: [seg('8', 'eight', lock)], 4: [seg('10', 'ten', lock + 6)], 5: [seg('10', 'ten', lock + 12)], 6: [seg('?', 'last', wf(scene, 0, 'count only') + 9)],
  };
  return (
    <>
      <Seats cx={960} y={260} s={0.9} start={-60} segs={segs} end={L2} />
      <Label x={960} y={540} start={lock} end={L2} size={64} weight={900}>Lock the fixed numbers first</Label>
      <Label x={960} y={650} start={wf(scene, 0, 'count only')} end={L2} size={64} weight={900} color={GRN}>Count only the free choices</Label>
      <Label x={960} y={290} start={wf(scene, 1, 'when order')} end={L3 + 400} size={74} weight={900}>Order doesn&apos;t matter</Label>
      <Chip x={960} y={470} center start={wf(scene, 1, 'count groups')} end={L3 + 400} color={VIO} soft size={64}>count groups, not orders</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Fill the fixed seats first. Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-seats': SolSeats,
  'sol1-tens': SolTens,
  'sol1-once': SolOnce,
  'sol1-last': SolLast,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): seven padlocked seats, 8 in seat 4, the three clues. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['3 Clues,', <span key="u" style={{ color: VIO }}>7 Seats</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        {([['mean 9', GRN], ['median 8', VIO], ['only mode 10', AMB]] as [string, string][]).map(([t, c]) => (
          <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 70, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>{t}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: -330, top: 360, width: 1320, height: 240 }}>
        <Seats cx={660} y={80} s={0.52} still labels={false} locks={7} segs={{ 3: [seg('8', 'eight', 0)] }} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
