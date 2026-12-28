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

export const SLUG = '2026-12-24-mode-twelve-smallest-ten';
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
const SLATE = '#5d6880';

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

// ---------- the seat row: SEVEN seats, median in seat 4 ----------
type Kind = 'empty' | 'mode' | 'med' | 'free' | 'first' | 'ghost' | 'red' | 'ok';
type Seg = { t: string; k: Kind; s: number; e?: number };
const KS: Record<Kind, { bg: string; bd: string; fg: string; dash?: boolean }> = {
  empty: { bg: NEU, bd: '#cfd4e2', fg: C.ink },
  mode: { bg: 'rgba(12,194,129,0.16)', bd: GRN, fg: GRN },
  med: { bg: 'rgba(123,97,255,0.16)', bd: VIO, fg: VIO },
  free: { bg: '#eef0f5', bd: '#b8bfd0', fg: '#5d6880' },
  first: { bg: 'rgba(245,159,10,0.16)', bd: AMB, fg: AMB },
  ghost: { bg: '#fff', bd: '#b8bfd0', fg: MET, dash: true },
  red: { bg: 'rgba(239,67,67,0.10)', bd: RED, fg: RED },
  ok: { bg: OK, bd: OK, fg: '#fff' },
};
const Padlock: React.FC<{ s: number }> = ({ s }) => (
  <svg width={44 * s} height={56 * s} viewBox="0 0 44 56">
    <path d="M11 26 V16 a11 11 0 0 1 22 0 V26" fill="none" stroke={MET} strokeWidth={6} strokeLinecap="round" />
    <rect x={4} y={24} width={36} height={28} rx={7} fill={MET} />
    <circle cx={22} cy={37} r={4} fill="#fff" />
  </svg>
);
const N = 7, SEAT_W = 150, SEAT_G = 24, SEAT_H = 140;
const seatCx = (i: number, cx: number, s: number) => cx - ((N * SEAT_W + (N - 1) * SEAT_G) * s) / 2 + i * (SEAT_W + SEAT_G) * s + (SEAT_W * s) / 2;
/** Seats are indexed 0–6 (shown 1–7). `lift` = [frame, px]: seat 1 unlocks, turns amber, rises by px and shows "?" with an up arrow. */
const Seats: React.FC<{
  cx: number; y: number; s?: number; start?: number; segs?: Record<number, Seg[]>; labels?: boolean; locks?: boolean; lift?: [number, number]; still?: boolean;
}> = ({ cx, y, s = 1, start = -60, segs = {}, labels = true, locks = false, lift, still = false }) => {
  const f = useCurrentFrame();
  const sw = SEAT_W * s, sh = SEAT_H * s;
  return (
    <>
      {Array.from({ length: N }, (_, i) => {
        const x = seatCx(i, cx, s) - sw / 2;
        const a = still ? 1 : ease(f, start + i * 3, 8);
        let seg: Seg | undefined;
        for (const g of segs[i] ?? []) if (f >= g.s && (g.e === undefined || f < g.e)) seg = g;
        const up = lift && i === 0 ? (still ? 1 : ease(f, lift[0], 18)) : 0;
        const dy = up * (lift?.[1] ?? 0);
        const st = seg ? KS[seg.k] : up > 0 ? KS.first : KS.empty;
        const pp = seg ? Math.min(1.1, Math.max(0.75, pop(f, seg.s))) : 1; // never shrinks to nothing: the seat stays
        return (
          <div key={i} style={{ opacity: a }}>
            <div style={{ position: 'absolute', left: x, top: y - dy, width: sw, height: sh, boxSizing: 'border-box', borderRadius: 24 * s, background: st.bg, border: `${Math.max(4, 6 * s)}px ${st.dash ? 'dashed' : 'solid'} ${st.bd}`, color: st.fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: seg && seg.t.length > 2 ? 52 : Math.max(48, 80 * s), fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pp})`, boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
              {seg ? seg.t : up > 0.5 ? '?' : ''}
            </div>
            {labels && <div style={{ position: 'absolute', left: x, top: y + sh + 4, width: sw, textAlign: 'center', fontSize: 48, fontWeight: 800, color: '#9aa1b2' }}>{i + 1}</div>}
            {locks && up === 0 && (
              <div style={{ position: 'absolute', left: x + sw / 2 - 22 * s, top: y - 56 * s - 8 }}>
                <Padlock s={s} />
              </div>
            )}
            {up > 0 && (
              <svg width={60 * s} height={90 * s} viewBox="0 0 60 90" style={{ position: 'absolute', left: x + sw / 2 - 30 * s, top: y - dy - 104 * s, opacity: up }}>
                <path d="M30 86 V14 M8 36 L30 12 L52 36" fill="none" stroke={AMB} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};
const seg = (t: string, k: Kind, s: number, e?: number): Seg => ({ t, k, s, e });

/** Bracket ABOVE seats a..b (0-based), label on top of it. */
const Over: React.FC<{ a: number; b: number; cx: number; y: number; start: number; end?: number; color: string; label: React.ReactNode }> = ({ a, b, cx, y, start, end = INF, color, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x = seatCx(a, cx, 1) - SEAT_W / 2;
  const w = seatCx(b, cx, 1) + SEAT_W / 2 - x;
  return (
    <div style={{ position: 'absolute', left: x, top: y - 40, width: w, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: -150, width: w + 300, bottom: 26, textAlign: 'center', fontSize: 60, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{label}</div>
      <div style={{ width: w, height: 24, borderTop: `8px solid ${color}`, borderLeft: `8px solid ${color}`, borderRight: `8px solid ${color}`, borderRadius: '14px 14px 0 0', boxSizing: 'border-box' }} />
    </div>
  );
};

/** A row of loose number tiles. */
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

const CLUES: [string, string][] = [['mean 10', SLATE], ['median 9', VIO], ['12 most often', GRN]];
const VCLUES: [string, string][] = [['mean 14', SLATE], ['median 13', VIO], ['17 most often', GRN]];
/** The three clue chips, ticked one after the other from `start`. */
const Clues: React.FC<{ y: number; start: number; items?: [string, string][]; cx?: number }> = ({ y, start, items = CLUES, cx = 960 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 960, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 30 }}>
      {items.map(([t, c], i) => (
        <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start + i * 6, 8), transform: `scale(${Math.min(1.1, pop(f, start + i * 6))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{t} ✓</div>
      ))}
    </div>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['5', '6', '7', '8', '9'];
const LET = 'ABCDE';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ y: number; w: number; sz: number; m?: number[] }> = ({ y, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A list of seven positive whole numbers has {mk(g(0), 'mean 10')} and {mk(g(1), 'median 9')}.{w > 1500 ? <br /> : ' '}{mk(g(2), 'The number 12 appears more often than any other number.')}<br />{mk(g(3), 'What is the greatest possible value of the smallest number in the list?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; pulses?: number[]; greenAt?: number; hot?: [number, number, number][] }> = ({ cx, y, size, pulses = [], greenAt = INF, hot = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 700, width: 1400, top: y, display: 'flex', justifyContent: 'center', gap: 26, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const h = hot.some(([k, a, b]) => k === i && f >= a && f < b);
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : h ? '#fdeaea' : C.card, color: green ? '#fff' : h ? RED : C.ink, border: `4px solid ${green ? OK : h ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 32px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : h ? RED : VIO, marginRight: 16 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => <Seats cx={960} y={440} s={1.25} locks lift={[wf(scene, 0, 'how high'), 70]} />;

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 24);
  return (
    <>
      <Seats cx={960} y={440 - 270 * k} s={1.25 - 0.7 * k} lift={[-60, 70 - 70 * k]} />
      <QCard y={330} w={1800} sz={50} m={[wf(scene, 1, 'mean ten'), wf(scene, 1, 'median nine'), wf(scene, 2, 'twelve appears'), wf(scene, 3, 'what is')]} />
      <ChoiceRow cx={960} y={720} size={60} pulses={['five', 'six', 'seven', 'eight', 'nine'].map((p) => wf(scene, 4, p))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const med = wf(scene, 1, 'median');
  const v = (t: string) => <span style={{ color: VIO, fontWeight: 900 }}>{t}</span>;
  return (
    <>
      <QCard y={130} w={1800} sz={48} />
      <Seats cx={960} y={475} s={0.7} lift={[wf(scene, 2, 'one in front'), 14]} />
      <EqSplit x={960} y={635} center size={72} parts={[[v('median'), med], [v('9'), wf(scene, 1, 'nine')]]} />
      <Label x={290} y={490} start={wf(scene, 1, 'small to big')} size={56} color={C.muted}>small  →  big</Label>
      <EqSplit x={1630} y={480} center size={72} lastColor={GRN} parts={[[T`7 \times 10 =`, wf(scene, 0, 'seven times ten')], [T`70`, wf(scene, 0, 'seventy')]]} />
      <ChoiceRow cx={960} y={732} size={54} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1250} sz={52} y={160} />
    <ChoiceRow cx={685} y={610} size={54} />
    <Seats cx={685} y={745} s={0.6} labels={false} />
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: where the twelves sit ----------
const nine = seg('9', 'med', -60);
const SolTwelves: SceneComponent = ({ scene }) => {
  const single = wf(scene, 2, 'single twelve', 1);
  const so = wf(scene, 2, 'so we need');
  const two = wf(scene, 2, 'two or'), three = wf(scene, 2, 'or three', 1);
  return (
    <>
      <Seats cx={960} y={300} start={wf(scene, 0, 'seven seats')} segs={{ 3: [seg('9', 'med', wf(scene, 0, 'nine')), seg('9', 'red', wf(scene, 2, 'tie'), so)], 4: [seg('12', 'mode', single, wf(scene, 2, 'tie')), seg('12', 'red', wf(scene, 2, 'tie'), so)] }} />
      <Label x={960} y={510} start={wf(scene, 0, 'middle')} end={at(scene, 2)} size={60} color={VIO} weight={900}>the middle</Label>
      <Over a={4} b={6} cx={960} y={285} start={wf(scene, 1, 'to the right')} color={GRN} label="every 12" />
      <Label x={960} y={530} start={wf(scene, 2, 'tie')} end={so} size={68} color={RED} weight={900}>one 12, one 9: tie</Label>
      <Tiles cx={560} y={590} vals={[['12', 'mode', two], ['12', 'mode', two + 4]]} />
      <Label x={560} y={730} start={two} size={60} color={GRN} weight={900}>two 12s</Label>
      <Tiles cx={1360} y={590} vals={[['12', 'mode', three], ['12', 'mode', three + 4], ['12', 'mode', three + 8]]} />
      <Label x={1360} y={730} start={three} size={60} color={GRN} weight={900}>three 12s</Label>
    </>
  );
};

// ---------- solution 1: two twelves ----------
const SolTwo: SceneComponent = ({ scene }) => {
  const tw = wf(scene, 0, 'two twelves');
  const [m1, m2, m3, six] = ['one less', 'two less', 'three less', 'six'].map((p) => wf(scene, 2, p));
  return (
    <>
      <Seats cx={960} y={300} segs={{ 0: [seg('9−3', 'free', m3, six), seg('6', 'first', six)], 1: [seg('9−2', 'free', m2)], 2: [seg('9−1', 'free', m1)], 3: [nine], 4: [seg('12', 'mode', tw)], 5: [seg('12', 'mode', tw + 6)] }} />
      <Over a={0} b={2} cx={960} y={285} start={wf(scene, 1, 'three different')} color={SLATE} label="different, below 9" />
      <Chip x={960} y={550} center start={wf(scene, 0, 'show up only')} color={SLATE} size={60}>every other number: only once</Chip>
      <Chip x={960} y={700} center start={six} color={AMB} size={68}>two 12s: seat 1 gets 6 at most</Chip>
    </>
  );
};

// ---------- solution 1: three twelves ----------
const SolThree: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const [s5, s6, s7] = sq(scene, 0, 'five six seven', 'in seats');
  const one = wf(scene, 2, 'were nine', 1), n3 = wf(scene, 2, 'three nines'), n27 = wf(scene, 2, 'twenty seven'), too = wf(scene, 2, 'too much');
  const eight = wf(scene, 4, 'eight');
  const ghost = (s: number) => [seg('9', 'ghost', s, too), seg('9', 'red', too, L4)];
  return (
    <>
      <Seats cx={960} y={290} segs={{ 0: [...ghost(one), seg('?', 'first', L4, eight), seg('8', 'ok', eight)], 1: ghost(n3), 2: ghost(n3 + 5), 3: [nine], 4: [seg('12', 'mode', s5)], 5: [seg('12', 'mode', s6)], 6: [seg('12', 'mode', s7)] }} />
      <Over a={0} b={2} cx={960} y={275} start={wf(scene, 1, 'twenty five')} color={AMB} label="add up to 25" />
      <EqSplit x={820} y={500} center size={72} lastColor={GRN} parts={[[T`12 + 12 + 12`, wf(scene, 0, 'with')], [T`{}+ 9`, wf(scene, 0, 'the nine', 1)], [T`{}= 45`, wf(scene, 0, 'forty five')]]} />
      <EqSplit x={820} y={605} center size={72} lastColor={AMB} parts={[[T`70 - 45`, wf(scene, 1, 'seventy')], [T`{}= 25`, wf(scene, 1, 'twenty five')]]} />
      <EqSplit x={620} y={725} center size={76} end={L5} parts={[[T`9 + 9 + 9`, n3], [T`{}= 27`, n27]]} />
      <EqSplit x={1200} y={725} center size={76} end={L5} color={RED} parts={[[T`27 > 25`, too]]} />
      <Win from={L5}>
        <ChoiceRow cx={820} y={735} size={56} greenAt={wf(scene, 4, 'choice d')} />
        <Confetti x={1660} y={660} start={eight + 14} seed={5} />
        <Badge x={1660} y={660} value="8" start={eight} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 1: check ----------
const SolCheck: SceneComponent = ({ scene }) => {
  const [a, b, c] = sq(scene, 0, 'eight eight nine');
  const r = sq(scene, 1, 'eight eight nine nine twelve twelve twelve');
  const tw = wf(scene, 2, 'twice');
  const v: [string, Kind, number][] = [['8', 'ok', -60], ['8', 'free', b], ['9', 'free', c], ['9', 'med', -60], ['12', 'mode', -60], ['12', 'mode', -60], ['12', 'mode', -60]];
  return (
    <>
      <Seats cx={960} y={230} segs={Object.fromEntries(v.map(([t, k, s], i) => [i, [seg(t, k, s), seg(t, k, r[i])]]))} />
      <EqSplit x={960} y={450} center size={80} lastColor={AMB} parts={[[T`8`, a], [T`{}+8`, b], [T`{}+9`, c], [T`{}= 25`, wf(scene, 0, 'twenty five')]]} />
      <Chip x={600} y={575} center start={wf(scene, 2, 'three times')} color={GRN} size={64}>12 × 3</Chip>
      <Chip x={960} y={575} center start={tw} color={SLATE} size={64}>8 × 2</Chip>
      <Chip x={1320} y={575} center start={tw + 4} color={VIO} size={64}>9 × 2</Chip>
      <Clues y={715} start={wf(scene, 2, 'every clue')} />
    </>
  );
};

// ---------- solution 2: test the choices ----------
const SX = 1140;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const n1 = wf(scene, 1, 'nine in');
  const all = wf(scene, 1, 'all nines');
  const no = wf(scene, 2, 'no');
  const e1 = wf(scene, 3, 'eight');
  const eon = wf(scene, 3, 'eight or nine');
  const tw = wf(scene, 4, 'three twelves');
  const e2 = wf(scene, 5, 'eight'), n3 = wf(scene, 5, 'nine');
  const works = wf(scene, 5, 'it works', 1);
  const dim = wf(scene, 6, 'first choice');
  const nines = (s: number, k: Kind) => [seg('9', k, s, no), seg('9', 'red', no, L[3])];
  const segs: Record<number, Seg[]> = {
    0: [...nines(n1, 'first'), seg('8', 'first', e1, works), seg('8', 'ok', works)],
    1: [...nines(all, 'free'), seg('8', 'free', e2)],
    2: [...nines(all + 5, 'free'), seg('9', 'free', n3)],
    3: [seg('9', 'med', wf(scene, 1, 'median'), no), seg('9', 'red', no, L[3]), seg('9', 'med', L[3])],
    4: [seg('12', 'mode', tw)], 5: [seg('12', 'mode', tw + 5)], 6: [seg('12', 'mode', tw + 10)],
  };
  return (
    <>
      {[...CHOICES].reverse().map((v, i) => {
        const x = v === '9' && f >= no;
        const ok = v === '8' && f >= works;
        const on = (v === '9' && f >= n1) || (v === '8' && f >= e1);
        return (
          <div key={v} style={{ position: 'absolute', left: 90, top: 190 + i * 118, width: 270, boxSizing: 'border-box', textAlign: 'center', borderRadius: 18, padding: '6px 0', fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap', background: ok ? OK : x ? '#fdeaea' : C.card, color: ok ? '#fff' : x ? RED : C.ink, border: `5px solid ${ok ? OK : x ? RED : on ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, wf(scene, 0, 'test the') + i * 4, 8) * (i > 1 ? 1 - 0.65 * ease(f, dim, 14) : 1) }}>
            <span style={{ color: ok ? '#fff' : x ? RED : VIO, marginRight: 20 }}>{LET[4 - i]}</span>{v}{x ? ' ✗' : ok ? ' ✓' : ''}
          </div>
        );
      })}
      <Seats cx={SX} y={300} start={wf(scene, 0, 'second way')} segs={segs} />
      <Over a={0} b={3} cx={SX} y={285} start={all} end={L[3]} color={RED} label="four 9s" />
      <Over a={4} b={6} cx={SX} y={285} start={wf(scene, 2, 'only three')} end={L[3]} color={SLATE} label="only 3 seats" />
      <Label x={SX} y={570} start={wf(scene, 2, 'needs five', 1)} end={L[3]} size={72} color={RED} weight={900}>12 needs 5 copies</Label>
      <Bracket x={seatCx(1, SX, 1) - 75} y={505} w={324} start={eon} end={e2} color={SLATE} label="8 or 9" labelSize={60} />
      <Label x={SX} y={690} start={wf(scene, 3, 'an eight')} end={L[4]} size={60} weight={900}>8 or 9 shows up at least twice</Label>
      <EqSplit x={SX} y={660} center size={72} end={L[6]} lastColor={GRN} parts={[[T`12 + 12 + 12`, tw], [T`{}+ 8`, wf(scene, 4, 'the eight', 1)], [T`{}+ 9`, wf(scene, 4, 'middle nine', 1)], [T`{}= 53`, wf(scene, 4, 'fifty three')]]} />
      <EqSplit x={SX} y={760} center size={72} end={L[6]} lastColor={AMB} parts={[[T`70 - 53`, L[5]], [T`{}= 17`, wf(scene, 5, 'seventeen')]]} />
      <EqSplit x={(seatCx(1, SX, 1) + seatCx(2, SX, 1)) / 2} y={520} center size={72} lastColor={AMB} parts={[[T`8`, e2], [T`{}+ 9`, n3], [T`{}= 17`, n3 + 8]]} />
      <Chip x={SX} y={680} center start={dim} color={VIO} size={60}>first that works = the greatest</Chip>
    </>
  );
};

// ---------- traps ----------
const kindOf = (t: string, i: number): Kind => (i === 0 ? 'first' : t === '12' ? 'mode' : i === 3 ? 'med' : 'free');
const row = (vals: string[], fr: number[]) => Object.fromEntries(vals.map((t, i) => [i, [seg(t, kindOf(t, i), fr[i])]]));
const SIX = ['6', '7', '8', '9', '12', '12', '16'], FIVE = ['5', '6', '7', '9', '12', '12', '19'];
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const n = wf(scene, 0, 'nine');
  const small = wf(scene, 0, 'smallest');
  const four = wf(scene, 1, 'four nines');
  const cant = wf(scene, 1, "can't beat");
  const t12 = wf(scene, 1, 'twelve');
  const nines = (s: number, k: Kind) => [seg('9', k, s, cant), seg('9', 'red', cant)];
  const head = (label: string, start: number) => <Label x={130} y={185} start={start} center={false} size={72} color={RED} weight={900}>{label}</Label>;
  return (
    <>
      <Card x={60} y={160} w={1800} h={545} start={0} />
      <Win from={0} to={L[2]}>
        {head('E  9', n)}
        <Seats cx={960} y={300} segs={{ 0: [seg('?', 'first', small, L[1]), ...nines(wf(scene, 1, 'nine in'), 'first')], 1: nines(four, 'free'), 2: nines(four + 5, 'free'), 3: nines(n, 'med'), 4: [seg('12', 'mode', t12)], 5: [seg('12', 'mode', t12 + 4)], 6: [seg('12', 'mode', t12 + 8)] }} />
        <Label x={960} y={510} start={wf(scene, 0, 'median')} end={L[1]} size={60} color={VIO} weight={900}>median</Label>
        <Label x={seatCx(0, 960, 1)} y={510} start={small} end={L[1]} size={60} color={AMB} weight={900}>smallest</Label>
        <Label x={960} y={550} start={cant} size={72} color={RED} weight={900}>three 12s can’t beat four 9s</Label>
      </Win>
      <Win from={L[2]} to={L[3]}>
        {head('C  7', L[2])}
        <Seats cx={960} y={330} start={L[2]} />
        <Over a={0} b={6} cx={960} y={315} start={wf(scene, 2, 'how many')} color={SLATE} label="7 numbers in the list" />
        <Label x={960} y={570} start={wf(scene, 2, 'not the')} size={72} color={RED} weight={900}>not the smallest number</Label>
      </Win>
      <Win from={L[3]} to={L[4]}>
        {head('B  6', L[3])}
        <Seats cx={960} y={300} start={L[3]} segs={row(SIX, sq(scene, 3, 'six seven eight nine twelve twelve sixteen', 'two twelves'))} />
        <Label x={960} y={550} start={wf(scene, 3, 'stopped at')} size={72} color={RED} weight={900}>stopped at two 12s</Label>
      </Win>
      <Win from={L[4]} to={L[5]}>
        {head('A  5', L[4])}
        <Seats cx={960} y={300} start={L[4]} segs={row(FIVE, sq(scene, 4, 'five six seven nine twelve twelve nineteen', 'happen too'))} />
        <Label x={960} y={550} start={wf(scene, 4, 'can really')} size={72} color={OK} weight={900}>possible ✓</Label>
      </Win>
      <Win from={L[5]}>
        <Seats cx={960} y={190} s={0.8} labels={false} segs={row(SIX, SIX.map(() => -60))} />
        <Seats cx={960} y={325} s={0.8} labels={false} segs={row(FIVE, FIVE.map(() => -60))} />
        <Label x={960} y={465} start={wf(scene, 5, 'fit every')} size={68} color={OK} weight={900}>every clue ✓</Label>
        <Label x={960} y={575} start={wf(scene, 5, "aren't")} size={68} color={RED} weight={900}>but not the greatest smallest number</Label>
      </Win>
      <ChoiceRow cx={960} y={740} size={54} hot={[[4, n, L[2]], [2, L[2], L[3]], [1, L[3], L[4]], [0, L[4], L[5]], [0, L[5], INF], [1, L[5], INF]]} />
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ w: number; m?: number[] }> = ({ w, m = [] }) => {
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: 60, top: 270, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.5 }}>
      {mk(g(0), 'Seven positive whole numbers')}<br />{mk(g(1), 'mean 14')} · {mk(g(2), 'median 13')} · {mk(g(3), '17\u00a0most\u00a0often')}<br />{mk(g(4), 'greatest possible smallest number?')}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard w={1800} m={[wf(scene, 0, 'seven positive'), wf(scene, 0, 'mean fourteen'), wf(scene, 0, 'median thirteen'), wf(scene, 1, 'seventeen appears'), wf(scene, 1, 'how big')]} />
    <Seats cx={960} y={675} s={0.7} lift={[wf(scene, 1, 'smallest'), 14]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarCard w={1250} />
    <Seats cx={685} y={675} s={0.7} lift={[-60, 14]} />
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const s17 = wf(scene, 1, 'two seventeens');
  const below = wf(scene, 1, 'below thirteen', 1);
  const ten = wf(scene, 1, 'ten');
  const tw = wf(scene, 3, 'three twelves'), too = wf(scene, 3, 'too much'), so = wf(scene, 3, 'so seat');
  const el = wf(scene, 4, 'eleven');
  const [, c2, c3, c4, c5] = sq(scene, 5, 'eleven eleven twelve thirteen three');
  const g12 = (s: number) => [seg('12', 'ghost', s, too), seg('12', 'red', too, so)];
  const segs: Record<number, Seg[]> = {
    0: [seg('13−3', 'free', below + 24, ten), seg('10', 'first', ten, L[2]), ...g12(tw), seg('?', 'first', so, el), seg('11', 'ok', el)],
    1: [seg('13−2', 'free', below + 14, L[2]), ...g12(tw + 5), seg('11', 'free', c2)],
    2: [seg('13−1', 'free', below + 4, L[2]), ...g12(tw + 10), seg('12', 'free', c3)],
    3: [seg('13', 'med', wf(scene, 0, 'the thirteen', 1)), seg('13', 'med', c4)],
    4: [seg('17', 'mode', s17), seg('17', 'mode', c5)],
    5: [seg('17', 'mode', s17 + 5), seg('17', 'mode', c5 + 4)],
    6: [seg('17', 'mode', wf(scene, 2, 'three seventeens')), seg('17', 'mode', c5 + 8)],
  };
  return (
    <>
      <Seats cx={960} y={290} segs={segs} />
      <EqSplit x={960} y={560} center size={80} end={L[1]} lastColor={GRN} parts={[[T`7 \times 14`, wf(scene, 0, 'seven times')], [T`{}= 98`, wf(scene, 0, 'ninety eight')]]} />
      <Over a={0} b={2} cx={960} y={275} start={wf(scene, 1, 'all different')} end={L[2]} color={SLATE} label="different, below 13" />
      <Chip x={960} y={600} center start={ten} end={L[2]} color={AMB} size={68}>two 17s: seat 1 gets 10 at most</Chip>
      <Over a={0} b={2} cx={960} y={275} start={wf(scene, 2, 'thirty four')} end={L[5]} color={AMB} label="add up to 34" />
      <Win from={L[2]} to={L[5]}>
        <EqSplit x={820} y={510} center size={72} lastColor={GRN} parts={[[T`17 + 17 + 17`, wf(scene, 2, 'three seventeens')], [T`{}+ 13`, wf(scene, 2, 'the thirteen', 1)], [T`{}= 64`, wf(scene, 2, 'sixty four')]]} />
        <EqSplit x={820} y={620} center size={72} lastColor={AMB} parts={[[T`98 - 64`, wf(scene, 2, 'that leaves')], [T`{}= 34`, wf(scene, 2, 'thirty four')]]} />
        <EqSplit x={620} y={735} center size={76} end={L[4]} parts={[[T`12 + 12 + 12`, tw], [T`{}= 36`, wf(scene, 3, 'thirty six')]]} />
        <EqSplit x={1260} y={735} center size={76} end={L[4]} color={RED} parts={[[T`36 > 34`, too]]} />
      </Win>
      <EqSplit x={780} y={550} center size={64} lastColor={GRN} parts={[[T`11 + 11 + 12 + 13 + 17 + 17 + 17`, wf(scene, 5, 'the total')], [T`{}= 98`, wf(scene, 5, 'ninety eight')]]} />
      <Clues y={700} start={wf(scene, 5, 'every clue')} items={VCLUES} cx={780} />
      <Confetti x={1700} y={660} start={el + 14} seed={9} />
      <Badge x={1700} y={660} value="11" start={el} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), see = wf(scene, 2, 'see you');
  return (
    <>
      <Win from={0} to={see}>
        <Card x={260} y={190} w={1400} h={300} start={0} color={AMB} />
        <Label x={960} y={225} start={wf(scene, 0, 'lift')} size={76} weight={900} color={AMB}>lift the smallest</Label>
        <Label x={960} y={350} start={wf(scene, 0, 'keep its')} size={64} weight={900}>→ keep its neighbors as equal as allowed</Label>
        <Card x={260} y={550} w={1400} h={200} start={L2} color={GRN} />
        <Label x={960} y={602} start={wf(scene, 1, 'check')} size={76} weight={900} color={GRN}>does the mode still win?</Label>
      </Win>
      <SignOff start={see} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-twelves': SolTwelves,
  'sol1-two': SolTwo,
  'sol1-three': SolThree,
  'sol1-check': SolCheck,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): seven empty seats, the first one lifted with "?", the three clues. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Tall,', <span key="n" style={{ color: RED }}>Tiny?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        {CLUES.map(([t, c]) => (
          <div key={t} style={{ background: c, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</div>
        ))}
      </div>
      <Seats cx={326} y={450} s={0.54} still locks labels={false} lift={[0, 36]} />
    </div>
  </ThumbFrame>
);
