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

export const SLUG = '2026-12-15-disjoint-max-min';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // set A (also the brand primary)
const OK = C.green;
const VIO = '#7b61ff'; // set B
const OUT = '#c9ced6'; // sits out
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase (tokens exactly as in words.json, hyphenated numbers stay one token) in line i. */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = gc('A');
const B_ = vc('B');
/** Letter A / B in the set colours, for JSX text. */
const LA = <b style={{ color: GRN }}>A</b>;
const LB = <b style={{ color: VIO }}>B</b>;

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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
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


// ---------- the tile row (numbers 1-6 coloured A / B / out) ----------
type TS = 'n' | 'A' | 'B' | 'o' | 'ao' | 'bo';
const EX: TS[] = ['o', 'A', 'B', 'o', 'A', 'B']; // A = {2,5}, B = {3,6}, out = {1,4}
const tcol = (s: TS) => {
  if (s === 'A') return { bg: GRN, fg: '#fff', bd: GRN, ds: 'solid' };
  if (s === 'B') return { bg: VIO, fg: '#fff', bd: VIO, ds: 'solid' };
  if (s === 'o') return { bg: '#e9ecf1', fg: '#8a91a0', bd: OUT, ds: 'solid' };
  if (s === 'ao') return { bg: '#fff', fg: C.ink, bd: GRN, ds: 'dashed' };
  if (s === 'bo') return { bg: '#fff', fg: C.ink, bd: VIO, ds: 'dashed' };
  return { bg: '#fff', fg: C.ink, bd: '#cfd4e2', ds: 'solid' };
};
const TileBox: React.FC<{ x: number; y: number; w: number; label: string; s: TS; tag?: string | null; tagColor?: string; op?: number; ring?: boolean }> = ({
  x, y, w, label, s, tag, tagColor, op = 1, ring = false,
}) => {
  const c = tcol(s);
  const tc = tagColor ?? (s === 'A' ? GRN : VIO);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: w, opacity: op }}>
      {tag && <div style={{ position: 'absolute', left: -20, width: w + 40, top: -54, textAlign: 'center', fontSize: 48, fontWeight: 900, color: tc, lineHeight: 1 }}>{tag}</div>}
      <div style={{ width: w, height: w, boxSizing: 'border-box', borderRadius: w * 0.2, background: c.bg, color: c.fg, border: `${ring ? 8 : 5}px ${c.ds} ${ring ? AMB : c.bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, Math.round(w * 0.62)), fontWeight: 900, boxShadow: s === 'A' || s === 'B' ? '0 4px 12px rgba(30,40,80,0.16)' : 'none' }}>
        {label}
      </div>
    </div>
  );
};
const TileRow: React.FC<{ cx: number; y: number; w?: number; gap?: number; fn: (i: number, f: number) => TS; labels?: string[]; tags?: boolean; ktag?: number; ktagFrom?: number; start?: number; end?: number; opFn?: (i: number, f: number) => number; ringFn?: (i: number, f: number) => boolean }> = ({
  cx, y, w = 84, gap = 12, fn, labels = ['1', '2', '3', '4', '5', '6'], tags = true, ktag = -1, ktagFrom = 0, start = 0, end = INF, opFn, ringFn,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = labels.length;
  const left = cx - (n * w + (n - 1) * gap) / 2;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {labels.map((lb, i) => {
        const s = fn(i, f);
        const isK = i === ktag && f >= ktagFrom;
        return <TileBox key={i} x={left + i * (w + gap)} y={y} w={w} label={lb} s={s} tag={isK ? 'k' : tags && (s === 'A' || s === 'B') ? s : null} tagColor={isK ? AMB : undefined} op={opFn ? opFn(i, f) : 1} ring={ringFn ? ringFn(i, f) : false} />;
      })}
    </div>
  );
};
const tcx = (i: number, cx: number, w: number, gap: number, n = 6) => cx - (n * w + (n - 1) * gap) / 2 + i * (w + gap) + w / 2;

// ---------- question card + choice chips (values only, no letters: A and B are the sets) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const tx = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(m4, <>ordered pairs {tx(T`(${A_}, ${B_})`)}</>)} of {mk(m1, 'non-empty subsets')} of {tx(T`\{1, 2, 3, 4, 5, 6\}`)} satisfy {mk(m2, tx(T`${A_} \cap ${B_} = \emptyset`))} and {mk(m3, tx(T`\max(${A_}) > \min(${B_})`))}?
    </div>
  );
};
const CHOICES = ['129', '301', '442', '473', '600'];
const ChoiceRow: React.FC<{ x?: number; cx?: number; y: number; size: number; pulses?: number[]; greenAt?: number; reds?: Record<number, number>; start?: number; end?: number }> = ({
  x = 0, cx, y, size, pulses = [], greenAt = INF, reds = {}, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx ?? x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8), ...(cx !== undefined && { transform: `translateX(-50%) ${fadeUp(f, start, 8).transform}` }) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const red = reds[i] !== undefined && f >= reds[i];
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
            {red && <div style={{ position: 'absolute', left: 10, right: 10, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-4deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = wf(scene, 0, 'three hundred one');
  const fl = wf(scene, 0, 'find the flaw');
  const pulse = f >= fl ? Math.sin(Math.PI * Math.min(1, (f - fl) / 40)) : 0;
  return (
    <>
      <TileRow cx={620} y={340} w={140} gap={20} fn={(i) => EX[i]} />
      <Label x={1420} y={215} size={56} color={C.muted} start={n}>Gideon says</Label>
      <div style={{ position: 'absolute', left: 1420, top: 320, transform: `translateX(-50%) rotate(-4deg) scale(${0.9 + 0.1 * ease(f, n, 10) + 0.06 * pulse})`, opacity: ease(f, n, 10), fontSize: 170, fontWeight: 900, color: RED, whiteSpace: 'nowrap', lineHeight: 1 }}>
        301?
      </div>
      <div style={{ position: 'absolute', left: 1180, top: 290, width: 480, height: 220, boxSizing: 'border-box', borderRadius: 40, border: `8px solid ${RED}`, opacity: pulse * 0.9, transform: `scale(${1 + 0.1 * pulse})` }} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 4, 'twenty-nine'), wf(scene, 4, 'three hundred one'), wf(scene, 4, 'forty-two'), wf(scene, 5, 'seventy-three'), wf(scene, 5, 'six hundred')];
  return (
    <>
      <TileRow cx={620 + 340 * k} y={340 - 190 * k} w={140 - 56 * k} gap={20 - 8 * k} fn={(i) => EX[i]} />
      <QCard x={60} y={300} w={1800} sz={52} m1={wf(scene, 1, 'non-empty')} m2={wf(scene, 2, 'no numbers')} m3={wf(scene, 2, 'largest')} m4={wf(scene, 3, 'ordered')} />
      <ChoiceRow cx={960} y={560} size={60} pulses={pulses} />
      <Chip x={960} y={700} center start={wf(scene, 1, 'amc')} color={GRN} soft size={50}>AMC 10-style</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const a1 = wf(scene, 0, 'ordered'), a2 = wf(scene, 0, 'swapping'), a3 = wf(scene, 0, 'new');
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow cx={960} y={338} size={48} />
      <EqSplit x={110} y={470} end={L2} size={56} parts={[[T`${A_} = \{2,5\},\ ${B_} = \{3,6\}`, a1]]} />
      <EqSplit x={1090} y={470} end={L2} size={56} parts={[[T`${A_} = \{3,6\},\ ${B_} = \{2,5\}`, a2]]} />
      <Label x={960} y={466} size={80} color={RED} start={a2 + 6} end={L2}>≠</Label>
      <Chip x={960} y={600} center start={a3} end={L2} color={GRN} size={56}>2 different pairs</Chip>
      <Chip x={100} y={480} start={wf(scene, 1, 'no shared')} color={VIO} soft size={50}>no shared numbers</Chip>
      <Chip x={100} y={600} start={wf(scene, 1, 'top')} color={GRN} soft size={50}>top of A &gt; bottom of B</Chip>
      <TileRow cx={1400} y={500} fn={(i) => EX[i]} start={wf(scene, 1, 'top') + 4} />
      <Label x={tcx(4, 1400, 84, 12)} y={600} size={48} color={GRN} start={wf(scene, 1, 'top of')}>top</Label>
      <Label x={tcx(2, 1400, 84, 12)} y={600} size={48} color={VIO} start={wf(scene, 1, 'bottom')}>bottom</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>
        <path d={`M ${tcx(4, 1400, 84, 12)} 690 Q ${(tcx(4, 1400, 84, 12) + tcx(2, 1400, 84, 12)) / 2} 765 ${tcx(2, 1400, 84, 12) + 14} 692`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - ease(f, wf(scene, 1, 'above'), 22))} />
        <path d={`M ${tcx(2, 1400, 84, 12) + 14} 692 l 4 -24 m -4 24 l -22 -12`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" opacity={ease(f, wf(scene, 1, 'above') + 18, 6)} />
      </svg>
      <Label x={(tcx(4, 1400, 84, 12) + tcx(2, 1400, 84, 12)) / 2} y={770} size={56} color={AMB} start={wf(scene, 1, 'bottom')}>5 &gt; 3</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={490} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count the opposite ----------
const SolAll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const both = wf(scene, 4, 'both');
  const jA = wf(scene, 1, 'join set a'), jB = wf(scene, 1, 'join set b'), jO = wf(scene, 1, 'sit out');
  const demo: TS = f >= jO ? 'o' : f >= jB ? 'B' : f >= jA ? 'A' : 'n';
  const top = (i: number, ff: number): TS => {
    if (ff >= L6) return EX[i];
    if (ff >= both) return 'o';
    if (ff >= L5) return (['A', 'o', 'A', 'o', 'o', 'A'] as TS[])[i];
    if (ff >= L4) return (['B', 'o', 'B', 'B', 'o', 'B'] as TS[])[i];
    return EX[i];
  };
  return (
    <>
      <TileRow cx={960} y={130} fn={top} />
      <Chip x={100} y={290} start={wf(scene, 0, 'count the opposite')} end={L2} color={GRN} size={56}>Count the opposite</Chip>
      <Chip x={100} y={400} start={wf(scene, 0, 'first')} end={L2} color={VIO} soft size={50}>pairs with no shared numbers</Chip>
      {/* L2: one number, three choices */}
      <Win from={L2} to={L3}>
        <TileBox x={100} y={400} w={130} label="3" s={demo} tag={demo === 'A' || demo === 'B' ? demo : null} />
        <Chip x={300} y={420} start={jA} color={GRN} size={50}>join set A</Chip>
        <Chip x={600} y={420} start={jB} color={VIO} size={50}>join set B</Chip>
        <Chip x={900} y={420} start={jO} color="#8a91a0" size={50}>sit out</Chip>
      </Win>
      {/* L3-L6 */}
      <EqSplit x={100} y={290} size={66} parts={[[T`3^6 =`, wf(scene, 2, 'three')], [T`729`, wf(scene, 2, 'seven')]]} />
      <EqSplit x={100} y={385} size={66} parts={[[<span key="a">{LA} empty:</span>, wf(scene, 3, 'empty')], [T`2^6 =`, wf(scene, 3, 'joins')], [T`64`, wf(scene, 3, 'sixty-four')]]} />
      <Label x={1130} y={400} center={false} size={48} color={VIO} start={wf(scene, 3, 'joins')}>{LB} or out: 2 choices each</Label>
      <EqSplit x={100} y={480} size={66} parts={[[<span key="b">{LB} empty:</span>, wf(scene, 4, 'empty')], [T`2^6 =`, wf(scene, 4, 'sixty-four', 0, -8)], [T`64`, wf(scene, 4, 'sixty-four')]]} />
      <Label x={1130} y={495} center={false} size={48} color={GRN} start={wf(scene, 4, 'empty')}>{LA} or out: 2 choices each</Label>
      <EqSplit x={100} y={575} size={66} parts={[[W('both empty:'), both], [T`+ 1`, wf(scene, 4, 'add one')]]} />
      <Label x={1130} y={590} center={false} size={48} color={C.muted} start={both}>counted twice, so add 1</Label>
      <EqSplit x={100} y={700} size={76} parts={[
        [T`729`, L6 + 2], [T`- 128`, wf(scene, 5, 'twenty-eight')], [T`+ 1`, wf(scene, 5, 'plus')], [T`=`, wf(scene, 5, 'is')],
        [<span key="r" style={{ display: 'inline-block', border: `6px solid ${BLU}`, borderRadius: 20, padding: '0 20px' }}><Tex tex="602" size={76} /></span>, wf(scene, 5, 'six')],
      ]} />
    </>
  );
};

// ---------- solution 1: the bad pairs ----------
const SolBad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const CX = 520, TY = 175;
  const X = (i: number) => tcx(i, CX, 84, 12);
  const top = (i: number, ff: number): TS => {
    if (ff < L3) return (['A', 'A', 'o', 'B', 'o', 'B'] as TS[])[i];
    if (ff >= L5 && i >= 3) return 'bo';
    if (ff >= L4 && i <= 1) return 'ao';
    return i === 2 ? 'A' : 'n';
  };
  // table
  const COLS = [1060, 1200, 1470, 1730];
  const rowsData: [number, number, number, number][] = [[1, 1, 31, 31], [2, 2, 15, 30], [3, 4, 7, 28], [4, 8, 3, 24], [5, 16, 1, 16]];
  const RYk = (k: number) => 260 + k * 62;
  const l5 = (p: string, sk = 0, off = 0, nth = 0) => wf(scene, 5, p, sk, off, nth);
  const l6 = (p: string, sk = 0, off = 0, nth = 0) => wf(scene, 6, p, sk, off, nth);
  const kAt = [l5('equal to one', 2), l5('equal to two', 2), l6('four'), l6('eight'), l6('sixteen'), l6('equal to six', 2)];
  const belowAt = [l5("that's one", 1), l5('two', 0, 0, 1), l6('four'), l6('eight'), l6('sixteen'), kAt[5] + 8];
  const aboveAt = [l5('thirty-one'), l5('fifteen'), l6('seven'), l6('three'), wf(scene, 6, 'times one', 1), l6('nothing')];
  const pairsAt = aboveAt.map((a, k) => a + (k === 0 ? 8 : 12));
  const cell = (txt: string, x: number, y: number, start: number, color = C.ink) => (
    <Label key={`${x}-${y}`} x={x} y={y} size={56} weight={800} color={color} start={start}>{txt}</Label>
  );
  const rowDefs: [number, number, number, number][] = [...rowsData, [6, 32, 0, 0]];
  return (
    <>
      <TileRow cx={CX} y={TY} fn={top} ktag={2} ktagFrom={wf(scene, 2, 'k')} />
      {/* L1 */}
      <Label x={X(1)} y={268} size={48} color={GRN} start={wf(scene, 0, 'top')} end={L3}>top of A</Label>
      <Label x={X(3)} y={335} size={48} color={VIO} start={wf(scene, 0, 'bottom')} end={L3}>bottom of B</Label>
      <div style={{ position: 'absolute', left: X(3) - 2, top: 262, width: 4, height: 70, background: VIO, opacity: ease(f, wf(scene, 0, 'bottom'), 10) * (f < L3 ? 1 : 0) }} />
      <Label x={60} y={410} center={false} size={48} color={RED} start={wf(scene, 0, 'share')} end={L3}>they can't be equal: no shared number</Label>
      {/* L2 */}
      <div style={{ position: 'absolute', left: (X(2) + X(3)) / 2 - 3, top: 160, width: 0, height: 110, borderLeft: `6px dashed ${RED}`, opacity: ease(f, L2 + 40, 10) * (f < L3 ? 1 : 0) }} />
      <Chip x={60} y={480} start={wf(scene, 1, 'all')} end={L3} color={RED} soft size={50}>bad pairs</Chip>
      <Label x={60} y={575} center={false} size={48} start={wf(scene, 1, 'all')} end={L3}>all of {LA} below all of {LB}</Label>
      {/* L3 - L5 */}
      <Label x={60} y={300} center={false} size={56} weight={900} color={AMB} start={wf(scene, 2, 'k')}>k = largest number in {LA}</Label>
      <div style={{ position: 'absolute', left: X(0) - 42, top: 268, width: 192 - 12 + 0, height: 6, borderRadius: 3, background: GRN, opacity: ease(f, L4, 10) }} />
      <Label x={60} y={385} center={false} w={880} size={48} start={wf(scene, 3, 'below')}>Below k: {LA} or out, 2 choices each</Label>
      <div style={{ position: 'absolute', left: X(3) - 42, top: 268, width: 3 * 96 - 12, height: 6, borderRadius: 3, background: VIO, opacity: ease(f, L5, 10) }} />
      <Label x={60} y={475} center={false} w={880} size={48} start={wf(scene, 4, 'above')}>Above k: {LB} or out, but {LB} not empty</Label>
      {/* table */}
      <Win from={L6 - 4} to={INF}>
        {['k', 'below', 'above', 'pairs'].map((h, i) => <Label key={h} x={COLS[i]} y={130} size={48} color={C.muted} start={L6}>{h}</Label>)}
        <Label x={COLS[1]} y={178} size={56} start={L6 + 6}><Tex tex={T`2^{k-1}`} size={56} /></Label>
        <Label x={COLS[2]} y={178} size={56} start={L6 + 6}><Tex tex={T`2^{6-k}-1`} size={56} /></Label>
        {rowDefs.map(([k, b, a, p], i) => {
          const col = k === 6 ? '#aab0bd' : C.ink;
          return (
            <div key={k}>
              {cell(String(k), COLS[0], RYk(i), kAt[i], col)}
              {cell(String(b), COLS[1], RYk(i), belowAt[i], col)}
              {cell(String(a), COLS[2], RYk(i), aboveAt[i], col)}
              {cell(String(p), COLS[3], RYk(i), k === 6 ? aboveAt[5] + 6 : pairsAt[i], k === 6 ? '#aab0bd' : RED)}
            </div>
          );
        })}
        <Label x={1500} y={640} size={48} color={C.muted} start={aboveAt[5] + 10} center>B gets nothing</Label>
      </Win>
      <Card x={40} y={680} w={1000} h={150} start={at(scene, 7)} color={RED} />
      <EqSplit x={80} y={692} size={56} parts={[[T`31 + 30 + 28 + 24 + 16 =`, wf(scene, 7, 'add')], [rc('129'), wf(scene, 7, 'twenty-nine')]]} />
      <Label x={540} y={757} size={48} color={RED} start={wf(scene, 7, 'bad')}>bad pairs</Label>
    </>
  );
};

// ---------- solution 1: the answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 1, 'four');
  const end = lineEnd(scene, 1);
  return (
    <>
      <TileRow cx={960} y={130} fn={(i) => EX[i]} />
      <ChoiceRow cx={960} y={560} size={60} greenAt={a} />
      <EqSplit x={960} y={300} center size={110} parts={[[T`602 - 129 =`, 0]]} />
      <div style={{ position: 'absolute', left: 1330, top: 300, width: 250, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `6px dashed ${C.line}`, background: '#fff', opacity: ease(f, 0, 8) * (1 - ease(f, a, 4)) }} />
      <Label x={1455} y={300} size={110} weight={900} color={OK} start={a}>473</Label>
      <Confetti x={1455} y={420} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: line them up ----------
const MiniRow: React.FC<{ x: number; y: number; nums: string[]; cut: number; start: number }> = ({ x, y, nums, cut, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const w = 72, g = 10;
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - o) * 12}px)` }}>
      {nums.map((n, i) => (
        <TileBox key={i} x={x + i * (w + g) + (i >= cut ? 26 : 0)} y={y} w={w} label={n} s={i < cut ? 'A' : 'B'} />
      ))}
      <div style={{ position: 'absolute', left: x + cut * (w + g) - g / 2 + 8 - 3, top: y - 12, width: 6, height: w + 24, borderRadius: 3, background: RED }} />
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const lift = wf(scene, 0, 'used');
  const USED = [1, 2, 4, 5];
  const g = 10, TL = 678;
  const lp = ease(f, lift, 26);
  const t = (a: number, b: number) => a + (b - a) * lp;
  const rows = [
    { m: 2, c: 15, g: 1, tot: 15, w: wf(scene, 4, 'fifteen') },
    { m: 3, c: 20, g: 4, tot: 80, w: wf(scene, 4, 'eighty') },
    { m: 4, c: 15, g: 11, tot: 165, w: wf(scene, 4, 'sixty-five') },
    { m: 5, c: 6, g: 26, tot: 156, w: wf(scene, 4, 'fifty-six') },
    { m: 6, c: 1, g: 57, tot: 57, w: wf(scene, 4, 'fifty-seven') },
  ];
  return (
    <>
      <TileRow cx={960} y={130} fn={() => 'n'} opFn={(i, ff) => (USED.includes(i) ? 1 - 0.7 * ease(ff, lift + 10, 14) : 1 - 0.55 * ease(ff, lift, 14))} ringFn={(i, ff) => USED.includes(i) && ff >= lift - 10 && ff < lift + 14} />
      <Win from={0} to={L5}>
        {USED.map((idx, j) => (
          f >= lift - 2 && (
            <TileBox key={j} x={t(TL + idx * 96, 100 + j * 128)} y={t(130, 330)} w={t(84, 110)} label={String(idx + 1)} s="n" ring={f < lift + 26} />
          )
        ))}
        <Label x={660} y={355} center={false} size={56} color={AMB} start={wf(scene, 0, 'four')}>4 used numbers</Label>
        <EqSplit x={100} y={475} size={64} parts={[[T`2^4`, wf(scene, 1, 'fourth')], [T`- 2 =`, wf(scene, 1, 'minus')], [T`14`, wf(scene, 1, 'fourteen')]]} />
        <Label x={520} y={490} center={false} size={48} color={C.muted} start={wf(scene, 1, 'minus')}>no empty set</Label>
        <Label x={1120} y={238} center={false} size={48} color={RED} start={wf(scene, 2, 'bad')}>bad splits</Label>
        <MiniRow x={1120} y={300} nums={['2', '3', '5', '6']} cut={1} start={wf(scene, 2, 'cut')} />
        <MiniRow x={1120} y={390} nums={['2', '3', '5', '6']} cut={2} start={wf(scene, 2, 'between')} />
        <MiniRow x={1120} y={480} nums={['2', '3', '5', '6']} cut={3} start={wf(scene, 2, 'neighbors')} />
        <Label x={1560} y={390} center={false} size={56} weight={900} color={RED} start={wf(scene, 2, 'three')}>3 cuts</Label>
        <EqSplit x={100} y={580} size={64} parts={[[T`14 - 3 =`, wf(scene, 3, 'give')], [T`11`, wf(scene, 3, 'eleven')]]} />
        <EqSplit x={100} y={675} size={64} parts={[[W('pick 4 of 6:'), wf(scene, 3, 'fifteen')], [T`15`, wf(scene, 3, 'fifteen')]]} />
      </Win>
      <Win from={L5 - 2} to={INF}>
        <Label x={900} y={250} center={false} size={56} color={C.muted} start={L5}><Tex tex={T`\text{good splits} = 2^m - 2 - (m-1)`} size={56} color={C.muted} /></Label>
        <Label x={100} y={270} center={false} size={48} color={C.muted} start={L5}>size · ways to pick × good splits</Label>
        {rows.map((r, i) => (
          <div key={r.m}>
            <Label x={100} y={345 + i * 85} center={false} size={48} color={C.muted} start={r.w - 14}>size {r.m}</Label>
            <EqSplit x={330} y={338 + i * 85} size={64} parts={[[`${r.c} \\times ${r.g} =`, r.w - 14], [String(r.tot), r.w]]} />
          </div>
        ))}
        <EqSplit x={900} y={345} size={56} parts={[[T`15 + 80 + 165 + 156 + 57 =`, wf(scene, 5, 'same')], [T`473`, wf(scene, 5, 'four hundred')]]} lastColor={OK} />
        <Card x={880} y={480} w={960} h={170} start={wf(scene, 5, 'pick')} color={GRN} />
        <Label x={920} y={500} center={false} w={880} size={48} color={C.ink} start={wf(scene, 5, 'pick')}>Use it as a check that skips the opposite count</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end: number; value: string; h?: number; children?: React.ReactNode }> = ({ start, end, value, h = 250, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={290} w={1720} h={h} start={start} end={end} color={RED} />
      <Label x={150} y={310} center={false} size={150} weight={900} color={RED} start={start} end={end}>{value}</Label>
      <Win from={start} to={end}>{children}</Win>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};
const PILE = [129, 129, 344];
const PX0 = 100, PW = 1720, PG = 6;
const pileX = (i: number) => PX0 + (PW * PILE.slice(0, i).reduce((a, b) => a + b, 0)) / 602 + PG / 2;
const pileW = (i: number) => (PW * PILE[i]) / 602 - PG;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const exs: TS[][] = [['A', 'A', 'o', 'B', 'o', 'B'], ['B', 'B', 'o', 'A', 'o', 'A'], ['o', 'A', 'B', 'o', 'A', 'B']];
  const starts = [wf(scene, 2, 'all of set a'), wf(scene, 2, 'all of set b'), wf(scene, 2, 'mixed')];
  const labs = ['A below B', 'B below A', 'mixed'];
  const cols = [RED, OK, OK];
  const nums = [wf(scene, 3, 'twenty-nine'), wf(scene, 3, 'twenty-nine'), wf(scene, 3, 'forty-four')];
  const barOn = L(2), barOff = L(5);
  const half = PX0 + PW / 2;
  const br = wf(scene, 4, 'mixed');
  return (
    <>
      <ChoiceRow cx={960} y={130} size={54} greenAt={0} reds={{ 0: 0, 1: L(1), 2: L(5), 4: L(6) }} />
      {/* L1: 129 */}
      <TrapCard start={0} end={L(1)} value="129">
        <Label x={640} y={320} center={false} size={56} color={RED} start={wf(scene, 0, 'bad')}>the bad pile</Label>
        <Label x={640} y={410} center={false} size={48} start={wf(scene, 0, 'stopping')}>stopping there counts the wrong side</Label>
      </TrapCard>
      {/* L2: 301 */}
      <TrapCard start={L(1)} end={barOn} value="301">
        <Label x={640} y={320} center={false} size={48} start={wf(scene, 1, 'half')}><Tex tex={T`602 \div 2 = 301`} size={64} /></Label>
        <Label x={640} y={415} center={false} size={56} color={RED} start={wf(scene, 1, 'gideon\'s')}>Gideon's shortcut</Label>
      </TrapCard>
      {/* L3-L5: three piles */}
      <Win from={barOn} to={barOff}>
        <div style={{ position: 'absolute', left: PX0, top: 380, width: PW * ease(f, barOn, 14), height: 110, borderRadius: 30, background: '#d9deea' }} />
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: pileX(i), top: 380, width: pileW(i), height: 110, borderRadius: 24, background: cols[i], opacity: ease(f, starts[i], 10), transform: `scaleY(${0.92 + 0.08 * ease(f, starts[i], 10)})` }} />
            <Label x={pileX(i) + pileW(i) / 2} y={310} size={48} weight={900} color={cols[i]} start={starts[i]}>{labs[i]}</Label>
            <TileRow cx={pileX(i) + pileW(i) / 2} y={535} w={54} gap={6} tags={false} fn={(k) => exs[i][k]} start={starts[i] + 8} />
            <Label x={pileX(i) + pileW(i) / 2} y={400} size={72} weight={900} color="#fff" start={nums[i]}>{String(PILE[i])}</Label>
          </div>
        ))}
        {/* L5 */}
        <div style={{ position: 'absolute', left: half - 3, top: 360, width: 0, height: 240, borderLeft: `6px dashed ${C.ink}`, opacity: ease(f, wf(scene, 4, 'way'), 10) }} />
        <Label x={half} y={608} size={48} weight={900} start={wf(scene, 4, 'way')}>half</Label>
        <div style={{ position: 'absolute', left: pileX(1), top: 680, width: pileX(2) + pileW(2) - pileX(1), height: 22, borderLeft: `7px solid ${OK}`, borderRight: `7px solid ${OK}`, borderBottom: `7px solid ${OK}`, boxSizing: 'border-box', opacity: ease(f, br, 12) }} />
        <Label x={(pileX(1) + pileX(2) + pileW(2)) / 2 - 330} y={715} size={64} color={OK} weight={900} start={wf(scene, 4, 'plus')}><Tex tex="344 + 129" size={64} color={OK} /></Label>
        <Label x={(pileX(1) + pileX(2) + pileW(2)) / 2 + 270} y={717} size={56} color={OK} weight={900} start={wf(scene, 4, 'way')}>more than half</Label>
      </Win>
      {/* L6: 442 */}
      <TrapCard start={L(5)} end={L(6)} value="442" h={360}>
        <Label x={640} y={310} center={false} size={48} start={wf(scene, 5, 'skips')}>forgot the − 1 in each row</Label>
        <EqSplit x={640} y={385} size={64} parts={[[T`2^{k-1}\cdot 2^{6-k} = 32`, wf(scene, 5, 'thirty-two')]]} />
        <EqSplit x={640} y={470} size={64} parts={[[T`5 \times 32 =`, wf(scene, 5, 'thirty-two')], [rc('160'), wf(scene, 5, 'hundred', 0, 0, 1)]]} />
        <EqSplit x={640} y={555} size={64} parts={[[T`602 - 160 = 442`, wf(scene, 5, 'sixty')]]} />
      </TrapCard>
      {/* L7: 600 */}
      <TrapCard start={L(6)} end={INF} value="600">
        <EqSplit x={640} y={320} size={64} parts={[[T`729 - 129 = 600`, wf(scene, 6, 'seven')]]} />
        <Label x={640} y={420} center={false} size={56} color={RED} start={wf(scene, 6, 'never')}>empty sets never removed</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Label x={960} y={290} size={56} weight={800} start={wf(scene, 0, 'same')}>Same rules, but with the numbers <Tex tex={T`\{1, 2, 3, 4, 5\}`} size={60} /></Label>
    <Label x={960} y={390} size={56} weight={800} start={wf(scene, 0, 'five')}>How many ordered pairs <Tex tex={T`(${A_}, ${B_})`} size={60} />?</Label>
    <TileRow cx={960} y={560} w={110} gap={16} labels={['1', '2', '3', '4', '5']} fn={() => 'n'} start={wf(scene, 0, 'one')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={50}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 270, width: 1260, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      Same rules, but with the numbers <Tex tex={T`\{1, 2, 3, 4, 5\}`} size={52} />.<br />How many ordered pairs <Tex tex={T`(${A_}, ${B_})`} size={52} />?
    </div>
    <TileRow cx={680} y={600} w={110} gap={16} labels={['1', '2', '3', '4', '5']} fn={() => 'n'} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 3);
  const a = wf(scene, 3, 'one hundred');
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const ks = [['15', 'fifteen'], ['14', 'fourteen'], ['12', 'twelve'], ['8', 'eight']];
  return (
    <>
      <TileRow cx={960} y={130} w={84} gap={12} labels={['1', '2', '3', '4', '5']} fn={() => 'n'} start={0} />
      <EqSplit x={100} y={260} size={64} parts={[[T`3^5 =`, w(0, 'all')], [T`243`, w(0, 'forty-three')]]} />
      <EqSplit x={100} y={355} size={64} parts={[[T`243`, w(0, 'forty-three', 0, 4)], [T`- 64`, w(0, 'sixty-four')], [T`+ 1`, w(0, 'one')], [T`=`, w(0, 'is')], [T`180`, w(0, 'eighty')]]} />
      {/* L2 */}
      <EqSplit x={100} y={470} size={64} parts={[[T`15 + 14 + 12 + 8 =`, w(1, 'fifteen')], [rc('49'), w(1, 'forty-nine')]]} />
      <Label x={1250} y={262} center={false} size={48} color={C.muted} start={w(1, 'bad')}>largest in {LA}: k</Label>
      {ks.map(([v, word], i) => (
        <Label key={word} x={1250} y={330 + i * 80} center={false} size={56} weight={800} start={w(1, word)}>k = {i + 1}: <b style={{ color: RED }}>{v}</b></Label>
      ))}
      <Label x={760} y={372} center={false} size={48} color={C.muted} start={w(0, 'sixty-four')}>32 + 32</Label>
      <Label x={880} y={482} center={false} size={56} weight={900} color={RED} start={w(1, 'forty-nine')}>bad pairs</Label>
      {/* L3-L4 */}
      <EqSplit x={100} y={600} size={90} parts={[[T`180 - 49 =`, L3 + 2]]} />
      <div style={{ position: 'absolute', left: 640, top: 590, width: 260, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `6px dashed ${C.line}`, background: '#fff', opacity: ease(f, L3, 8) * (1 - ease(f, a, 4)) }} />
      <Label x={770} y={590} size={100} weight={900} color={OK} start={a}>131</Label>
      <Confetti x={1650} y={640} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={190} size={80} weight={900} start={wf(scene, 0, 'messy')}>Messy condition?</Label>
    <Chip x={960} y={330} center start={wf(scene, 0, 'count')} color={GRN} size={64}>Count the opposite</Chip>
    <Label x={960} y={470} size={60} weight={800} start={wf(scene, 0, 'then')}>then sort by the largest number in {LA}</Label>
    <TileRow cx={960} y={640} w={110} gap={16} fn={(i) => EX[i]} start={wf(scene, 0, 'then')} />
    <SignOff start={at(scene, 1, 0.1)} text="Keep puzzling!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': SolAll,
  'sol1-bad': SolBad,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the six tiles, A = {2,5}, B = {3,6}. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[W("Where's"), <span key="u">the <span style={{ color: RED }}>Flaw?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ position: 'relative', width: 612, height: 150 }}>
        <TileRow cx={306} y={56} w={92} gap={12} fn={(i) => EX[i]} start={-20} />
      </div>
      <div style={{ background: '#fff', border: `6px solid ${C.line}`, borderRadius: 28, padding: '10px 30px', whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.12)' }}>
        <Tex tex={T`\max(${A_}) > \min(${B_})`} size={56} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void Strike;
void Badge;
void Eq;
void pop;
