import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-clean-card-pairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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
    const toks = after.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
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
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; pad?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, pad = 8, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: `${pad}px 28px`, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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

/** The hidden letters: italic, brand violet. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- the card row ----------
const GREEN_BG = 'rgba(12, 194, 129, 0.20)';
const RED_BG = 'rgba(239, 67, 67, 0.16)';
type Kind = 'ok' | 'bad' | 'vio' | 'grey';
type CMark = { i: number; kind: Kind; from: number; to?: number };
const KS: Record<Kind, [string, string]> = { ok: [GREEN_BG, GRN], bad: [RED_BG, RED], vio: [VT, VIO], grey: ['#f1f1f4', '#aab0c0'] };
const cx0 = (s: number, cx: number, slot: number) => cx - 525 * s + (180 * slot + 75) * s; // centre x of a card slot

const Row: React.FC<{
  cards: number[]; cx?: number; y: number; s?: number; start?: number; end?: number; appear?: number[]; marks?: CMark[];
  slot?: (i: number, f: number) => number; op?: (i: number, f: number) => number;
}> = ({ cards, cx = 960, y, s = 1, start = 0, end = INF, appear, marks = [], slot, op }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {cards.map((c, i) => {
        const ap = appear ? appear[i] : start;
        if (f < ap) return null;
        const sl = slot ? slot(i, f) : i;
        const mk = marks.filter((m) => m.i === i && f >= m.from && (m.to === undefined || f < m.to)).pop();
        const [bg, bd] = mk ? KS[mk.kind] : ['#fff', VIO];
        const grey = mk?.kind === 'grey';
        const o = (op ? op(i, f) : 1) * ease(f, ap, 8) * (1 - ease(f, end - 7, 7));
        if (o <= 0.01) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: cx0(s, cx, sl) - 75 * s, top: y, width: 150 * s, height: 210 * s, boxSizing: 'border-box', background: bg, border: `${Math.max(3, 4 * s)}px ${grey ? 'dashed' : 'solid'} ${bd}`, borderRadius: 18 * s,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110 * s, fontWeight: 900, color: grey ? '#9aa0b0' : C.ink, opacity: grey ? Math.min(o, 0.55) : o,
            transform: `scaleX(${ease(f, ap, 12)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
            {c}
          </div>
        );
      })}
    </>
  );
};

/** A pair arc above a row, from slot a to slot b (height grows with the span). */
const Arc: React.FC<{ cx?: number; y: number; s?: number; a: number; b: number; span?: number; color: string; start: number; end?: number; dash?: boolean }> = ({
  cx = 960, y, s = 1, a, b, span, color, start, end = INF, dash = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const xa = cx0(s, cx, a), xb = cx0(s, cx, b);
  const h = (60 + 25 * (span ?? Math.abs(b - a))) * s;
  const ya = y - 6;
  const p = ease(f, start, 16);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <path d={`M${xa} ${ya} C${xa} ${ya - (h * 4) / 3} ${xb} ${ya - (h * 4) / 3} ${xb} ${ya}`} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={dash ? '0.04 0.03' : '1 1'} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} />
    </svg>
  );
};
const arcTop = (y: number, s: number, span: number) => y - 6 - (60 + 25 * span) * s;
const Fr: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 56, color }) => (
  <Eq x={x} y={y} start={start} end={end} tex={tex} size={size} color={color} center />
);

// ---------- question card + choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 40, y = 122, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      {mk(m1, <>Six cards numbered 1, 2, 3, 4, 5, 6 are shuffled and laid in a row in random order</>)}, with all {t('6!')} orders equally likely. An ordered pair of cards {t('(a, b)')} is called clean if {mk(m2, <>{t('a < b')}, card {t('a')} lies to the left of card {t('b')}</>)}, and {mk(m3, <>every card strictly between them in the row has a number strictly between {t('a')} and {t('b')}</>)}.{' '}
      {mk(m4, <>(If {t('a')} and {t('b')} are right next to each other with {t('a')} just left of {t('b')}, they are automatically clean.)</>)} What is the {mk(m5, 'expected number of clean pairs')}?
    </div>
  );
};
const CHS: [string, string][] = [['A', T`\dfrac{5}{2}`], ['B', T`\dfrac{61}{20}`], ['C', T`\dfrac{71}{20}`], ['D', T`\dfrac{81}{20}`], ['E', T`\dfrac{71}{10}`]];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHS.map(([L, t], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * p) * Math.min(1.1, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{L}</span><Tex tex={t} size={size} color={green ? '#fff' : C.ink} />{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const ASKED = [3, 1, 4, 2, 6, 5];
const INTRO = [5, 1, 3, 4, 6, 2];
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Row cards={INTRO} y={330} />
    <Arc y={330} a={1} b={4} color={GRN} start={-30} />
    <Chip x={435} y={240} start={-30} color={VIO} size={48}>Emil</Chip>
    <Chip x={960} y={30} center start={wf(scene, 0, 'half')} color={GRN} soft size={56}><Tex tex={T`\dfrac{1}{2}`} size={56} color={GRN} /></Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 5, 'five over two'), wf(scene, 5, 'sixty-one over twenty'), wf(scene, 5, 'seventy-one over twenty'), wf(scene, 6, 'eighty-one over twenty'), wf(scene, 6, 'seventy-one over ten')];
  return (
    <>
      <Row cards={INTRO} y={330 - 300 * k} s={1 - 0.6 * k} end={28} />
      <QCard w={1840} m1={wf(scene, 1, 'six cards')} m2={wf(scene, 2, 'smaller card')} m3={wf(scene, 3, 'every card')} m4={wf(scene, 4, 'neighbors')} m5={wf(scene, 4, 'expected number')} />
      <ChoiceRow x={40} y={610} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const ap = sq(scene, 0, 'three one four two six five');
  const y = 330;
  return (
    <>
      <Row cards={ASKED} y={y} appear={ap} marks={[
        { i: 2, kind: 'ok', from: wf(scene, 1, 'the four'), to: L3 }, { i: 3, kind: 'ok', from: wf(scene, 1, 'the two'), to: L3 },
        { i: 1, kind: 'bad', from: wf(scene, 2, 'one between') },
      ]} />
      <Arc y={y} a={1} b={4} color={GRN} start={wf(scene, 1, 'one and six')} end={L3} />
      <Chip x={960} y={arcTop(y, 1, 3) - 70} center start={wf(scene, 1, 'are clean')} end={L3} color={GRN} size={52}>clean ✓</Chip>
      <Chip x={870} y={570} center start={wf(scene, 1, 'the four')} end={L3} color={GRN} soft size={48}><Tex tex={T`1 < 4 < 6`} size={48} color={GRN} /></Chip>
      <Chip x={1050} y={660} center start={wf(scene, 1, 'the two')} end={L3} color={GRN} soft size={48}><Tex tex={T`1 < 2 < 6`} size={48} color={GRN} /></Chip>
      <Arc y={y} a={0} b={2} color={RED} start={wf(scene, 2, 'three and four')} />
      <Chip x={800} y={arcTop(y, 1, 2) - 70} center start={wf(scene, 2, 'blocked')} color={RED} size={52}>blocked ✗</Chip>
      <Chip x={690} y={570} center start={wf(scene, 2, 'one between')} color={RED} soft size={48}><Tex tex={T`1 < 3`} size={48} color={RED} /></Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1360} y={118} />
    <ChoiceRow x={40} y={715} />
    <Row cards={ASKED} cx={1645} y={720} s={0.44} />
    <Countdown scene={scene} seconds={5} x={1650} y={430} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const PAIRS: string[] = [];
for (let a = 1; a <= 6; a++) for (let b = a + 1; b <= 6; b++) PAIRS.push(`${a}–${b}`);
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t720 = wf(scene, 0, 'seven hundred twenty');
  const tg = wf(scene, 1, 'fifteen');
  return (
    <>
      {[3, 2, 1, 0].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 90 + i * 20, top: 150 + i * 20, width: 330, height: 210, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 24, opacity: ease(f, t720 + (3 - i) * 4, 8) * 0.9, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }} />
      ))}
      <Label x={255} y={432} start={t720} size={56} weight={900} color={VIO}>720 orders</Label>
      {PAIRS.map((p, k) => (
        <div key={p} style={{ position: 'absolute', left: 560 + (k % 5) * 235, top: 140 + Math.floor(k / 5) * 100, width: 210, height: 80, boxSizing: 'border-box', borderRadius: 999, background: '#fff', border: `4px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 800, opacity: ease(f, tg + k * 3, 8), transform: `scale(${Math.min(1, pop(f, tg + k * 3))})` }}>{p}</div>
      ))}
      <Label x={1000} y={450} start={tg} size={56} weight={900} color={GRN}>15 pairs</Label>
      <EqSplit x={960} y={540} center size={60} parts={[[T`E =`, wf(scene, 1, 'add up')], [T`P_{1\text{–}2} + P_{1\text{–}3} + P_{1\text{–}4} + \cdots + P_{5\text{–}6}`, wf(scene, 1, 'each')]]} />
      <Label x={960} y={665} start={wf(scene, 1, 'chance')} size={48} weight={700} color={C.muted}>P = chance the pair is clean</Label>
      <Chip x={960} y={745} center start={wf(scene, 2, 'even')} color={VIO} soft size={50}>works even when the pairs depend on each other</Chip>
    </>
  );
};

const GL = [6, 3, 2, 4, 5, 1];
const Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 0.8, cx = 960, y = 120;
  const t2 = wf(scene, 1, 'that leaves');
  const t4 = wf(scene, 3, 'glue');
  const mv = (a: number, b: number, t: number) => a + (b - a) * ease(f, t, 16);
  const slot = (i: number) => {
    const close = [1, 1, 2, 1, 3, 4][i]; // 6 3 2 4 5 1 -> 6 2 5 1 closes up
    let v = mv(i, close, t2 + 14);
    if (i === 2) v = mv(v, 2, t4);
    if (i === 4) v = mv(v, 2.89, t4);
    if (i === 5) v = mv(v, 3.89, t4);
    return v;
  };
  const gb = ease(f, t4 + 10, 10);
  const mid = wf(scene, 2, 'make');
  const e3 = sq(scene, 2, 'four three two one twenty-four', 'make');
  return (
    <>
      <Row cards={GL} cx={cx} y={y} s={s} slot={(i) => slot(i)} op={(i, ff) => ([1, 3].includes(i) ? 1 - ease(ff, t2, 14) : 1)}
        marks={[{ i: 2, kind: 'vio', from: wf(scene, 0, 'two') }, { i: 4, kind: 'vio', from: wf(scene, 0, 'five') },
          { i: 1, kind: 'grey', from: wf(scene, 0, 'ignore') }, { i: 3, kind: 'grey', from: wf(scene, 0, 'ignore') }]} />
      <div style={{ position: 'absolute', left: cx0(s, cx, 2) - 75 * s - 14, top: y - 14, width: (cx0(s, cx, 2.89) - cx0(s, cx, 2)) + 150 * s + 28, height: 210 * s + 28, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 26, opacity: gb }} />
      <Chip x={960} y={316} center start={wf(scene, 1, 'two must')} end={t4} color={VIO} soft size={50}>2 right before 5?</Chip>
      <EqSplit x={960} y={420} center parts={[[T`4`, e3[0]], [T`\times 3`, e3[1]], [T`\times 2`, e3[2]], [T`\times 1`, e3[3]], [T`= 24`, e3[4]]]} />
      <EqSplit x={960} y={520} center parts={[[T`3 \times 2 \times 1 =`, wf(scene, 3, 'three pieces')], [T`6`, wf(scene, 3, 'six orders')]]} />
      <EqSplit x={960} y={620} center size={64} parts={[[T`\dfrac{6}{24}`, wf(scene, 4, 'six over')], [T`= \dfrac{1}{4}`, wf(scene, 4, 'one over four')]]} lastColor={GRN} />
      <span style={{ display: 'none' }}>{mid}</span>
    </>
  );
};

// ---------- table ----------
type Cell = [string, number];
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const CX = [130, 420, 700, 1000];
  const RYT = (k: number) => 170 + k * 132;
  const fr = (a: number, b: number) => T`\dfrac{${a}}{${b}}`;
  const rows: { cells: (Cell | null)[] }[] = [
    { cells: [['1', wf(scene, 1, 'one apart')], ['5', wf(scene, 2, 'five pairs')], ['6', wf(scene, 1, 'all six')], [fr(5, 6), wf(scene, 3, 'five over six')]] },
    { cells: [['2', wf(scene, 1, 'two apart')], ['4', wf(scene, 2, 'four pairs')], ['5', wf(scene, 1, 'leave five')], [fr(4, 5), wf(scene, 3, 'four over five')]] },
    { cells: [['3', wf(scene, 1, 'three apart')], ['3', wf(scene, 3, 'three apart')], ['4', wf(scene, 1, 'leave four')], [fr(3, 4), wf(scene, 3, 'three over four')]] },
    { cells: [['4', wf(scene, 4, 'four apart')], ['2', wf(scene, 4, 'two over three')], ['3', wf(scene, 4, 'two over three')], [fr(2, 3), wf(scene, 4, 'two over three')]] },
    { cells: [['5', wf(scene, 2, 'five apart')], ['1', wf(scene, 2, 'one pair')], ['2', wf(scene, 4, 'one over two')], [fr(1, 2), wf(scene, 4, 'one over two')]] },
  ];
  const heads = ['apart', 'pairs', 'cards left', 'chance'];
  const hs = wf(scene, 0, 'same');
  const dots = wf(scene, 1, 'and so on');
  const t4 = wf(scene, 4, 'four apart');
  const em = wf(scene, 4, "emil's");
  const fl = ease(f, em, 22);
  return (
    <>
      {heads.map((h, c) => <Label key={h} x={CX[c]} y={100} center={false} start={hs} size={48} color={C.muted}>{h}</Label>)}
      <div style={{ position: 'absolute', left: 100, top: 165, width: 1100, height: 4, background: C.line, opacity: ease(f, hs, 10) }} />
      <Chip x={1530} y={250} center start={hs} color={GRN} soft size={50}>chance = 1 / (cards left)</Chip>
      <Label x={CX[0]} y={RYT(3) + 30} center={false} start={dots} end={t4} size={56}>…</Label>
      {rows.map((r, k) => r.cells.map((c, j) => c && (
        <Eq key={`${k}-${j}`} x={CX[j] + (j === 3 ? 20 : 20)} y={RYT(k) + (j === 3 ? 8 : 30)} start={c[1]} tex={c[0]} size={j === 3 ? 50 : 56} color={j === 3 ? GRN : C.ink} />
      )))}
      {[0, 1, 2, 3].map((k) => <div key={k} style={{ position: 'absolute', left: 100, top: RYT(k) + 120, width: 1100, height: 2, background: C.line, opacity: ease(f, hs, 10) }} />)}
      <Chip x={1230} y={RYT(4) + 34} start={wf(scene, 2, 'one and six')} color={VIO} soft size={48}>1–6</Chip>
      <Chip x={interpolate(fl, [0, 1], [1500, 1400])} y={interpolate(fl, [0, 1], [RYT(4) + 110, RYT(4) + 34])} start={em} color={VIO} size={48}>Emil</Chip>
    </>
  );
};

// ---------- answer 1 ----------
const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 2);
  const n = sq(scene, 0, 'fifty forty-eight forty-five forty thirty');
  const terms = ['50', '+\\,48', '+\\,45', '+\\,40', '+\\,30'];
  return (
    <>
      <EqSplit x={960} y={90} parts={terms.map((t, i): Part => [t, n[i]])} center size={64} />
      <div style={{ position: 'absolute', left: 560, top: 180, width: 800, height: 6, background: C.ink, borderRadius: 3, opacity: ease(f, n[0], 8) }} />
      <Fr x={960} y={195} start={wf(scene, 0, 'sixty')} tex={T`60`} size={64} />
      <EqSplit x={960} y={280} center size={60} parts={[[T`= \dfrac{213}{60}`, wf(scene, 1, 'two hundred thirteen')]]} />
      <EqSplit x={960} y={475} center size={80} parts={[[T`= \dfrac{71}{20}`, wf(scene, 2, 'seventy-one')]]} lastColor={OK} />
      <ChoiceRow x={190} y={710} start={at(scene, 2)} greenAt={end} />
      <Confetti x={1560} y={500} start={end} seed={5} />
      <Badge x={1560} y={500} value="C" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Neighbor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 0.8, cx = 960, y = 130;
  const L3 = at(scene, 3);
  const sy = 330;
  const slotX = (k: number) => cx0(s, cx, k);
  const st = [wf(scene, 1, 'two'), wf(scene, 1, "isn't"), wf(scene, 1, 'last')];
  const cur = f >= st[2] ? 2 : f >= st[1] ? 1 : 0;
  const ra = wf(scene, 2, 'right neighbor');
  const cyc = f >= ra ? [1, 5, 6][Math.floor((f - ra) / 14) % 3] : null;
  return (
    <>
      <Row cards={[1, 2, 5, 6]} cx={cx} y={y} s={s} slot={(i) => i} marks={[{ i: 1, kind: 'vio', from: wf(scene, 0, 'card two') }]} />
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{ position: 'absolute', left: slotX(k) - 60, top: sy, width: 120, height: 90, boxSizing: 'border-box', border: `4px dashed ${MET}`, borderRadius: 16, opacity: ease(f, wf(scene, 0, 'watch'), 10) }} />
      ))}
      {f >= st[0] && f < L3 && (
        <div style={{ position: 'absolute', left: slotX(cur) - 55, top: sy + 6, width: 110, height: 78, borderRadius: 14, background: VIO, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</div>
      )}
      <Chip x={960} y={440} center start={wf(scene, 0, 'one over four')} end={at(scene, 1)} color={VIO} soft pad={34} size={50}>chance 5 follows 2: <Tex tex={T`\dfrac{1}{4}`} size={50} color={VIO} /></Chip>
      <Chip x={1050} y={420} start={wf(scene, 1, 'three over four')} end={L3} color={GRN} pad={34} size={50}>not last: <Tex tex={T`\dfrac{3}{4}`} size={50} color="#fff" /></Chip>
      <Label x={150} y={470} center={false} start={wf(scene, 2, 'right neighbor')} end={L3} size={52} weight={800}>right neighbor:</Label>
      {cyc !== null && f < L3 && (
        <div style={{ position: 'absolute', left: 560, top: 455, width: 110, height: 82, borderRadius: 16, background: '#fff', border: `5px solid ${GRN}`, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{cyc}</div>
      )}
      <Chip x={710} y={455} start={wf(scene, 2, 'one of')} end={L3} color={GRN} soft size={50}>1 of 3</Chip>
      <EqSplit x={960} y={580} center size={76} parts={[[T`\dfrac{3}{4}`, wf(scene, 3, 'three over four')], [T`\times \dfrac{1}{3}`, wf(scene, 3, 'times')], [T`= \dfrac{1}{4}`, wf(scene, 3, 'one over four')]]} lastColor={GRN} />
    </>
  );
};

const perms3 = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
const cleanPairs = (row: number[]) => {
  const out: [number, number][] = [];
  for (let a = 1; a <= 3; a++) for (let b = a + 1; b <= 3; b++) {
    const pa = row.indexOf(a), pb = row.indexOf(b);
    if (pa < pb && row.slice(pa + 1, pb).every((c) => c > a && c < b)) out.push([pa, pb]);
  }
  return out;
};
const Check: SceneComponent = ({ scene }) => {
  const s = 0.5;
  const cnts = sq(scene, 2, 'three one one one one zero', 'each');
  const t0 = wf(scene, 2, 'here are');
  const total = wf(scene, 3, 'seven clean');
  return (
    <>
      <EqSplit x={830} y={110} center size={56} color={VIO} parts={[[T`\dfrac{1}{3} + \dfrac{1}{3}`, wf(scene, 0, 'one over three')], [T`+ \dfrac{1}{2}`, wf(scene, 1, 'one over two')], [T`= \dfrac{7}{6}`, wf(scene, 1, 'seven over six')]]} />
      <Chip x={130} y={125} start={wf(scene, 0, 'three cards')} color={GRN} soft size={48}>3 cards</Chip>
      {perms3.map((p, k) => {
        const col = k % 3, rw = Math.floor(k / 3);
        const cx = 480 + col * 480, y = 300 + rw * 245;
        const prs = cleanPairs(p);
        return (
          <div key={k}>
            <Row cards={p} cx={cx} y={y} s={s} start={t0} slot={(i) => i + 1.5} />
            {prs.map(([a, b], j) => <Arc key={j} cx={cx} y={y} s={s} a={a + 1.5} b={b + 1.5} color={GRN} start={cnts[k] + j * 5} />)}
            <Label x={cx} y={y + 115} start={cnts[k]} size={56} weight={900} color={GRN}>{String(prs.length)}</Label>
          </div>
        );
      })}
      <Label x={1200} y={135} start={total} size={56} weight={900}>7 total</Label>
      <EqSplit x={1570} y={95} center size={56} color={OK} parts={[[T`\dfrac{7}{6}`, wf(scene, 3, 'seven over six')], [T`\checkmark`, wf(scene, 3, 'matches')]]} />
      <Chip x={960} y={760} center start={wf(scene, 3, 'tiny')} color={VIO} soft size={48}>tiny case = quick formula check</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const hdr = (l: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={56}>Choice {l}</Chip>;
  const s = 0.6, y = 330;
  const gaps = [0, 1, 2, 3, 4].map((k) => cx0(s, 960, k + 0.5));
  const hf = wf(scene, 1, 'half');
  const arc = wf(scene, 1, 'but');
  const pill: React.CSSProperties = { position: 'absolute', whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${VIO}`, borderRadius: 999, padding: '4px 26px', fontSize: 50, fontWeight: 800 };
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('A', 0, L2)}{hdr('B', L2, L3)}{hdr('D', L3, L5)}{hdr('E', L5, INF)}
      {/* A */}
      <Fr x={1300} y={330} start={wf(scene, 0, 'five over two')} end={L2} tex={rc(T`\dfrac{5}{2}`)} size={80} />
      <Row cards={ASKED} y={y} s={s} start={wf(scene, 0, 'neighbors')} end={L2} marks={[{ i: 2, kind: 'ok', from: arc }, { i: 3, kind: 'ok', from: arc }]} />
      {gaps.map((gx, k) => <Fr key={k} x={gx} y={y + 150} start={hf + k * 6} end={L2} tex={T`\dfrac{1}{2}`} size={48} />)}
      <EqSplit x={960} y={640} center size={56} end={L2} parts={[[T`5 \times`, wf(scene, 1, 'five')], [T`\dfrac{1}{2}`, hf], [T`= \dfrac{5}{2}`, hf + 24]]} />
      <Arc y={y} s={s} a={1} b={4} color={GRN} start={arc} end={L2} />
      {/* B */}
      <Chip x={150} y={330} start={wf(scene, 2, 'leaves')} end={L3} color={VIO} soft size={50}>the other four terms</Chip>
      <div style={{ ...pill, left: 150, top: 440, height: 120, lineHeight: 1, padding: '0 26px', display: 'flex', alignItems: 'center', opacity: ease(f, wf(scene, 2, 'pair'), 8) * (f >= L2 && f < L3 ? 1 : 0) }}>1–6 · <Tex tex={T`\dfrac{1}{2}`} size={48} /></div>
      <Strike x={150} y={500} w={215} start={wf(scene, 2, 'one and six')} end={L3} />
      <Fr x={1300} y={330} start={wf(scene, 2, 'sixty-one')} end={L3} tex={rc(T`\dfrac{61}{20}`)} size={80} />
      {/* D */}
      <Chip x={150} y={330} start={wf(scene, 3, 'one and six')} end={L4} color={VIO} soft size={50}>pair 1–6 counts as</Chip>
      <Chip x={720} y={330} start={wf(scene, 3, 'always')} end={L4} color={RED} size={50}>1</Chip>
      <Fr x={1300} y={330} start={wf(scene, 3, 'eighty-one')} end={L5} tex={rc(T`\dfrac{81}{20}`)} size={80} />
      <Row cards={[6, 1]} cx={560} y={400} s={0.6} start={wf(scene, 4, 'card one')} end={L5} slot={(i) => i * 3} />
      <Arc cx={560} y={400} s={0.6} a={0} b={3} span={3} color={RED} start={wf(scene, 4, 'card one')} end={L5} />
      <Label x={cx0(0.6, 560, 1.5)} y={425} start={wf(scene, 4, 'card one')} end={L5} size={56}>…</Label>
      <Label x={480} y={590} start={wf(scene, 4, 'card one')} end={L5} size={50} color={RED} weight={800}>6 before 1: not clean</Label>
      {/* E */}
      <Row cards={[2, 5]} cx={900} y={300} s={0.6} start={L5} slot={(i) => i * 3} />
      <Arc cx={900} y={300} s={0.6} a={0} b={3} span={3} color={GRN} start={L5 + 14} />
      <Row cards={[5, 2]} cx={900} y={470} s={0.6} start={wf(scene, 5, 'either')} slot={(i) => i * 3} />
      <Arc cx={900} y={470} s={0.6} a={0} b={3} span={3} color={RED} start={wf(scene, 5, 'either')} dash />
      <Chip x={1060} y={640} start={wf(scene, 5, 'doubles')} color={RED} soft size={50}>× 2 each chance</Chip>
      <Fr x={1450} y={330} start={wf(scene, 5, 'seventy-one')} tex={rc(T`\dfrac{71}{10}`)} size={80} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Row cards={[1, 2, 3, 4, 5, 6]} y={270} marks={[{ i: 0, kind: 'vio', from: wf(scene, 1, 'card one') }]} start={wf(scene, 0, 'same')} />
    <div style={{ position: 'absolute', left: 160, top: 560, width: 1600, textAlign: 'center', fontSize: 54, fontWeight: 800, opacity: ease(useCurrentFrame(), wf(scene, 1, 'expected'), 10) }}>
      Same six shuffled cards. Expected number of clean pairs that include card 1?
    </div>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Row cards={[1, 2, 3, 4, 5, 6]} cx={680} y={280} s={0.8} marks={[{ i: 0, kind: 'vio', from: 0 }]} />
    <div style={{ position: 'absolute', left: 120, top: 560, width: 1100, fontSize: 52, fontWeight: 800 }}>Same six shuffled cards. Expected number of clean pairs that include card 1?</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = at(scene, 3);
  const s = 0.8, y = 330;
  const a = sq(scene, 0, 'two three four five six', 'pairs');
  const fr = ['one over six', 'one over five', 'one over four', 'one over three', 'one over two'].map((p) => wf(scene, 1, p));
  const D = ['6', '5', '4', '3', '2'];
  return (
    <>
      <Row cards={[1, 2, 3, 4, 5, 6]} cx={960} y={y} s={s} marks={[{ i: 0, kind: 'vio', from: 0 }]} start={-20} />
      {[1, 2, 3, 4, 5].map((b, k) => <Arc key={b} y={y} s={s} a={0} b={b} color="#aab0c0" start={a[k]} />)}
      {fr.map((t, k) => <Fr key={k} x={cx0(s, 960, k + 1)} y={y + 175} start={t} tex={T`\dfrac{1}{${D[k]}}`} size={48} />)}
      <EqSplit x={960} y={650} center size={72} parts={[[T`\dfrac{87}{60}`, wf(scene, 2, 'eighty-seven')], [T`= \dfrac{29}{20}`, at(scene, 3) + 4]]} lastColor={OK} />
      <Confetti x={1680} y={720} start={end} seed={9} />
      <Badge x={1680} y={720} value="✓" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={220} start={wf(scene, 0, 'big')} size={64} weight={900} color={GRN}>Expected count = add each pair's chance</Label>
    <Chip x={960} y={400} center start={wf(scene, 0, 'ignore')} color={VIO} soft size={56}>Ignore cards that can't matter, glue the pair</Chip>
    <SignOff start={at(scene, 1, 0.1)} text="Happy shuffling!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-glue': Glue,
  'sol1-table': Table,
  'sol1-answer': Answer1,
  'sol2-neighbor': Neighbor,
  'sol2-check': Check,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the asked row with a clean arc and a blocked arc. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Blocked', <span key="u">or <span style={{ color: RED }}>Not?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Row cards={ASKED} cx={330} y={290} s={0.58} start={-100} marks={[{ i: 2, kind: 'ok', from: 0 }, { i: 3, kind: 'ok', from: 0 }, { i: 1, kind: 'bad', from: 0 }]} />
      <Arc cx={330} y={290} s={0.58} a={1} b={4} color={GRN} start={-100} />
      <Arc cx={330} y={290} s={0.58} a={0} b={2} color={RED} start={-100} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
