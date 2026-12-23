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

export const SLUG = '2026-12-21-ninety-nine-products';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUT = '#6b7385';
const GREY = '#c9cedb';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`] ?? [];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). Falls back to the line start. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[Math.min(k + skip, ws.length - 1)][1] + off;
    }
  }
  return s.lines[i].from + off;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  const last = ws.length ? ws[ws.length - 1][1] : 0;
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + last + 14);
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

// ---------- my building blocks ----------
type P = { t: string | React.ReactNode; s: number; e?: number; c?: string; swap?: { t: string; at: number; c: string } };
/** One baseline of parts, each fading in at its frame. Strings are KaTeX. `swap` replaces a part's text from a later frame. */
const ES: React.FC<{ x: number; y: number; parts: P[]; size?: number; end?: number; center?: boolean; color?: string }> = ({ x, y, parts, size = 64, end = INF, center = false, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < parts[0].s || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => {
        const sw = p.swap && f >= p.swap.at ? p.swap : null;
        const t = sw ? sw.t : p.t;
        const col = sw ? sw.c : p.c ?? color;
        const gone = p.e !== undefined && f >= p.e;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: gone ? 0 : ease(f, p.s, 8), transform: `translateY(${(1 - ease(f, p.s, 10)) * 14}px) scale(${sw ? 1 + 0.25 * Math.sin(Math.PI * Math.min(1, (f - sw.at) / 18)) : 1})`, fontSize: 48, fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={col} /> : t}
          </span>
        );
      })}
    </div>
  );
};
const Txt = (s: string, col: string = C.ink, size = 48) => <span style={{ fontSize: size, fontWeight: 800, color: col }}>{s}</span>;

/** Centered, fading label (48px+). */
const Cen: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; align?: 'center' | 'left'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, align = 'center', style, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${align === 'center' ? '-50%' : '0'}, -50%) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), lineHeight: 1.1, ...style }}>{children}</div>
  );
};

/** Remainder chip: round, centered at (cx, cy). */
const RC: React.FC<{ cx: number; cy: number; v: number; start: number; end?: number; d?: number; fs?: number; pulse?: number; ghost?: boolean; dot?: boolean }> = ({ cx, cy, v, start, end = INF, d = 84, fs = 48, pulse, ghost = false, dot = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.08, pop(f, start));
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 22)));
  const zero = v === 0;
  return (
    <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${p * (1 + 0.16 * pl)})`, opacity: ease(f, start, 6) * (ghost ? 0.5 : 1) * (1 - ease(f, end - 7, 7)),
      background: zero ? GREY : GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, border: pl > 0.1 ? `5px solid ${AMB}` : 'none', boxShadow: dot ? 'none' : '0 3px 10px rgba(30,40,80,0.16)' }}>
      {dot ? '' : v}
    </div>
  );
};

const BLK = [2, 6, 3, 2, 3, 6, 2, 0, 0];
const rem = (k: number) => (k * (k + 1)) % 9;

/** Soft tinted pill with a border (text >= 48). */
const Pillx: React.FC<{ x: number; y: number; start: number; end?: number; color: string; solid?: boolean; size?: number; align?: 'center' | 'left'; children: React.ReactNode }> = ({ x, y, start, end = INF, color, solid = false, size = 52, align = 'left', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.06, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${align === 'center' ? '-50%' : '0'}, -50%) scale(${p})`, transformOrigin: align === 'center' ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};

// ---------- question card + choices ----------
const SUM = T`1 \times 2 + 2 \times 3 + 3 \times 4 + \cdots + 99 \times 100`;
const CH = ['0', '3', '5', '6', '8'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; marks?: number[] }> = ({ x = 60, y = 140, w, sz, marks = [INF, INF, INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  const m = (i: number, c: React.ReactNode) => (marks[i] >= INF ? <span>{c}</span> : <Mark on={marks[i]}>{c}</Mark>);
  const tx = (t: string) => <Tex tex={t} size={sz + 8} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      What is the {m(5, 'remainder')} when <span style={{ whiteSpace: 'nowrap' }}>{m(0, tx(T`1 \times 2`))} {tx('+')} {m(1, tx(T`2 \times 3`))} {tx('+')} {tx(T`3 \times 4`)} {tx('+')} {m(2, tx(T`\cdots`))} {tx('+')} {m(3, tx(T`99 \times 100`))}</span> is {m(4, <>divided by 9</>)}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: number; pulses?: number[]; greenAt?: number; end?: number }> = ({ x, y, size, start = 0, pulses = [], greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 10) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12, fontSize: size }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the remainder grid (big) ----------
const CX = (c: number) => 270 + 116 * c;
const Head: React.FC<{ c: number; y: number; k: number; start: number; end?: number }> = ({ c, y, k, start, end }) => (
  <Cen x={CX(c)} y={y} start={start} end={end} color={MUT} size={48}>{k}×{k + 1}</Cen>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Cen x={960} y={210} start={wf(scene, 0, "henrietta's")} size={56} color={VIO}>Henrietta's sum</Cen>
      <ES x={100} y={310} size={84} parts={[
        { t: T`1 \times 2 + 2 \times 3 + 3 \times 4 + \cdots +`, s: 4 },
        { t: T`99 \times 100`, s: wf(scene, 0, 'ninety-nine') },
      ]} />
      <Pillx x={620} y={560} center align="center" start={wf(scene, 0, 'nine')} color={AMB} solid size={100}>÷ 9</Pillx>
      <Pillx x={1230} y={560} align="center" start={wf(scene, 0, 'left')} color={VIO} size={80}>? left over</Pillx>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: f < 0 ? 0 : 0 }} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'zero'), wf(scene, 3, 'three'), wf(scene, 3, 'five'), wf(scene, 3, 'six'), wf(scene, 3, 'eight')];
  const marks = [wf(scene, 1, 'one times two'), wf(scene, 1, 'two times three'), wf(scene, 1, 'and so on'), wf(scene, 1, 'ninety-nine times'), wf(scene, 2, 'divided by nine'), wf(scene, 2, 'remainder')];
  return (
    <>
      <QCard y={150} w={1800} sz={64} marks={marks} />
      <ChoiceRow x={140} y={520} size={72} start={40} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = wf(scene, 0, 'ninety-nine', 0, 0, 1);
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={345} size={48} start={0} />
      <ES x={100} y={430} size={64} parts={[{ t: T`\text{each term} = n \times (n + 1)`, s: wf(scene, 0, 'each term') }]} />
      <ES x={100} y={520} size={64} parts={[{ t: T`1 \times 2`, s: wf(scene, 0, 'the first numbers') }, { t: T`+ \; \cdots \; +`, s: wf(scene, 0, 'go from') }, { t: T`99 \times 100`, s: wf(scene, 0, 'ninety-nine') }]} />
      <Cen x={250} y={640} start={wf(scene, 0, 'the first numbers')} color={GRN} size={52}>first</Cen>
      <Cen x={880} y={640} start={wf(scene, 0, 'ninety-nine')} color={GRN} size={52}>last</Cen>
      <Cen x={560} y={715} start={g} color={VIO} size={52}>first numbers: 1 to 99 → 99 terms</Cen>
      <Pillx x={100} y={790} start={wf(scene, 1, "what's left")} color={GRN} size={50}>Goal: what's left after taking out all the 9s</Pillx>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={140} />
    <ChoiceRow x={60} y={430} size={48} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: key + first terms ----------
const HY = 270, VY = 350, CY = 450; // head / value / chip rows of block 1
const R2 = { h: 590, v: 670, c: 760 };
const Legend: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <>
    <Cen x={1290} y={HY} start={start} end={end} align="left" color={MUT}>the term</Cen>
    <Cen x={1290} y={VY} start={start + 4} end={end} align="left" color={MUT}>its value</Cen>
    <Cen x={1290} y={CY} start={start + 8} end={end} align="left" color={GRN}>leaves</Cen>
  </>
);
/** One column of block 1: head, value, remainder chip. */
const Col: React.FC<{ c: number; head: number; val: number; chip: number; pre?: boolean; end?: number; pulse?: number }> = ({ c, head, val, chip, pre = false, end, pulse }) => {
  const k = c + 1;
  const h = pre ? -100 : head, v = pre ? -100 : val, ch = pre ? -100 : chip;
  return (
    <>
      <Head c={c} y={HY} k={k} start={h} end={end} />
      <Cen x={CX(c)} y={VY} start={v} end={end} size={52}>{k * (k + 1)}</Cen>
      <RC cx={CX(c)} cy={CY} v={rem(k)} start={ch} end={end} pulse={pulse} />
    </>
  );
};

const Key: SceneComponent = ({ scene }) => {
  const a = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <div style={{ position: 'absolute', left: 130, top: 128, width: 1660, boxSizing: 'border-box', background: 'rgba(12,194,129,0.12)', border: `4px solid ${GRN}`, borderRadius: 24, padding: '8px 30px', fontSize: 48, fontWeight: 800, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(useCurrentFrame(), a(0, 'sum leaves'), 12) }}>
        A sum leaves the same remainder as the sum of its terms' remainders.
      </div>
      <Legend start={a(1, "each term's")} />
      <Col c={0} head={a(1, 'one times two')} val={a(1, 'is two')} chip={a(1, 'is two', 1, 4)} />
      <Col c={1} head={a(1, 'two times three')} val={a(1, 'is six')} chip={a(1, 'is six', 1, 6)} />
      <Col c={2} head={a(2, 'three times four')} val={a(2, 'twelve')} chip={a(2, 'leaves three', 1)} />
      <Pillx x={1290} y={580} start={a(2, 'leaves three', 1)} color={GRN} size={50}>12 leaves 3</Pillx>
      <Col c={3} head={a(2, 'four times five')} val={a(2, 'twenty')} chip={a(2, 'leaves two', 1)} />
      <Pillx x={1290} y={680} start={a(2, 'leaves two', 1)} color={GRN} size={50}>20 leaves 2</Pillx>
    </>
  );
};

const Block: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 3);
  const rep = a(3, 'pattern repeats');
  const arrowAt = a(2, "that's where");
  const ap = ease(f, arrowAt, 14);
  return (
    <>
      <Legend start={-100} />
      {[0, 1, 2, 3].map((c) => <Col key={c} c={c} head={0} val={0} chip={0} pre />)}
      <Col c={4} head={a(0, 'thirty')} val={a(0, 'thirty')} chip={a(0, 'leaves three')} />
      <Col c={5} head={a(0, 'forty-two')} val={a(0, 'forty-two')} chip={a(0, 'leaves six')} />
      <Col c={6} head={a(0, 'fifty-six')} val={a(0, 'fifty-six')} chip={a(0, 'leaves two', 0, 4)} />
      {/* L2 */}
      <Head c={7} y={HY} k={8} start={a(1, 'eight times nine')} />
      <Cen x={CX(7)} y={VY} start={a(1, 'seventy-two')} size={52}>72</Cen>
      <Head c={8} y={HY} k={9} start={a(1, 'nine times ten', 0, 0)} />
      <Cen x={CX(8)} y={VY} start={a(1, 'ninety')} size={52}>90</Cen>
      <ES x={880} y={540} size={56} parts={[{ t: T`72 = 8 \times 9`, s: a(1, 'multiples of nine') }]} />
      <ES x={880} y={625} size={56} parts={[{ t: T`90 = 9 \times 10`, s: a(1, 'multiples of nine', 2) }]} />
      <RC cx={CX(7)} cy={CY} v={0} start={a(1, 'leave zero', 1)} />
      <RC cx={CX(8)} cy={CY} v={0} start={a(1, 'leave zero', 1, 7)} />
      {/* L3 */}
      <Head c={0} y={R2.h} k={10} start={a(2, 'ten times eleven')} />
      <Cen x={CX(0)} y={R2.v} start={a(2, 'one hundred ten')} size={52}>110</Cen>
      <RC cx={CX(0)} cy={R2.c} v={2} start={a(2, 'leaves two', 1)} />
      <Cen x={150} y={610} start={arrowAt} color={VIO} size={48} style={{ transform: 'translate(-100%, -50%)' }}>same!</Cen>
      <div style={{ position: 'absolute', left: 166, top: 718 - 220 * ap, width: 8, height: 220 * ap, background: VIO, borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: 150, top: 718 - 220 * ap - 26, width: 0, height: 0, borderLeft: '20px solid transparent', borderRight: '20px solid transparent', borderBottom: `28px solid ${VIO}`, opacity: ap > 0 ? 1 : 0 }} />
      {/* L4 */}
      <Pillx x={1290} y={590} start={a(3, 'and one', 1)} color={VIO} size={52}>10 ↔ 1</Pillx>
      <Pillx x={1290} y={690} start={a(3, 'and two', 1)} color={VIO} size={52}>11 ↔ 2</Pillx>
      {BLK.map((v, c) => c === 0 ? null : <RC key={c} cx={CX(c)} cy={R2.c} v={v} start={rep + c * 3} ghost />)}
      <div style={{ position: 'absolute', left: CX(0) - 60, top: 220, width: (CX(8) - CX(0)) + 120, height: 22, boxSizing: 'border-box', borderLeft: `6px solid ${VIO}`, borderRight: `6px solid ${VIO}`, borderTop: `6px solid ${VIO}`, borderRadius: '12px 12px 0 0', opacity: ease(f, a(3, 'every nine'), 10) }} />
      <Cen x={CX(4)} y={168} start={a(3, 'every nine')} color={VIO} size={52}>repeats every 9 terms</Cen>
      <div style={{ display: 'none' }}>{L4}</div>
    </>
  );
};

// ---------- solution 1: the whole sum ----------
const STK = { x: 340, y: 230, dx: 46, dy: 56 };
const Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L3 = at(scene, 2), L4 = at(scene, 3), L6 = at(scene, 5);
  const end6 = lineEnd(scene, 5);
  const vals = ['two', 'six', 'three', 'two', 'three', 'six', 'two', 'zero', 'zero'];
  const vf = vals.map((_, i) => a(0, vals[i], 0, 0, vals.slice(0, i).filter((q) => q === vals[i]).length));
  const rowAt = (i: number) => (i === 0 ? L3 : Math.round(a(2, 'split') + (i - 1) * 2.6));
  const lit = (i: number) => (i === 0 ? true : f >= a(3, 'each leaving') + i * 3);
  return (
    <>
      <ChoiceRow x={900} y={735} size={52} start={0} greenAt={L6} />
      {/* big block row (L1-L2) */}
      {BLK.map((v, c) => <RC key={c} cx={CX(c)} cy={330} v={v} start={vf[c]} end={L3} pulse={vf[c]} />)}
      <Pillx x={1300} y={330} start={a(0, 'twenty-four')} end={L3} color={GRN} solid size={60}>= 24</Pillx>
      <ES x={270} y={440} size={72} end={L3} parts={[{ t: T`24 =`, s: a(1, 'twenty-four') }, { t: T`2 \times 9`, s: a(1, 'two nines') }, { t: T`+ \; 6`, s: a(1, 'plus six', 1) }]} />
      <Pillx x={900} y={135} start={a(1, 'each block')} color={GRN} size={50}>each block leaves</Pillx>
      <Pillx x={1440} y={135} start={a(1, 'leaves six', 1)} color={GRN} solid size={50}>6</Pillx>
      {/* stack (L3+) */}
      {Array.from({ length: 11 }, (_, r) => {
        const y = STK.y + r * STK.dy;
        const st = rowAt(r);
        if (f < st) return null;
        const slide = r === 0 ? 0 : (1 - ease(f, st, 8)) * -40;
        return (
          <div key={r} style={{ position: 'absolute', left: 0, top: 0, transform: `translateY(${slide}px)`, opacity: ease(f, st, 6) }}>
            {BLK.map((v, c) => <RC key={c} cx={STK.x + c * STK.dx} cy={y} v={v} start={-100} d={34} dot />)}
            <Cen x={STK.x + 9 * STK.dx + 20} y={y} start={-100} align="left" size={48} color={lit(r) ? OK : GREY} weight={900}>6</Cen>
          </div>
        );
      })}
      <ES x={900} y={205} size={72} parts={[{ t: T`99 =`, s: a(2, 'ninety-nine') }, { t: T`11`, s: a(2, 'eleven') }, { t: T`\times 9`, s: a(2, 'blocks of nine', 2) }]} />
      <ES x={900} y={335} size={72} parts={[{ t: T`11 \times`, s: a(3, 'eleven times') }, { t: T`6 =`, s: a(3, 'eleven times six', 2) }, { t: T`66`, s: a(3, 'sixty-six') }]} />
      <ES x={900} y={465} size={72} parts={[{ t: T`7 \times`, s: a(4, 'seven nines') }, { t: T`9 =`, s: a(4, 'seven nines', 1) }, { t: T`63`, s: a(4, 'sixty-three') }]} />
      <ES x={900} y={595} size={80} parts={[{ t: T`66 - 63 =`, s: a(4, 'and the') }, { t: T`?`, s: a(4, 'the remainder is', 2), swap: { t: T`3`, at: L6, c: OK } }]} />
      <Confetti x={1560} y={440} start={end6} seed={5} />
      <div style={{ position: 'absolute', left: 1560 - 100, top: 440 - 100, width: 200, height: 200, borderRadius: '50%', background: OK, color: '#fff', display: f >= L6 ? 'flex' : 'none', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, L6))})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>3</div>
      <Chime start={end6} />
    </>
  );
};

// ---------- solution 2 ----------
const vcx = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const Tile: React.FC<{ x: number; y: number; start: number; end?: number; tex: string }> = ({ x, y, start, end = INF, tex }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateY(-50%) scale(${Math.min(1.06, pop(f, start))})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), background: 'rgba(123,97,255,0.12)', border: `4px solid ${VIO}`, borderRadius: 18, padding: '6px 24px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={60} />
    </div>
  );
};
/** A row whose `3 x 4` part turns violet at `hl`. */
const HRow: React.FC<{ x: number; y: number | ((f: number) => number); start: number; end?: number; pre: string; mid: string; post: string; hl: number; parts: number[]; size?: number }> = ({ x, y, start, end = INF, pre, mid, post, hl, parts, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const on = f >= hl;
  const yy = typeof y === 'number' ? y : y(f);
  const [s0, s1, s2] = parts;
  const col = (t: string) => (on ? vcx(t) : t);
  return (
    <div style={{ position: 'absolute', left: x, top: yy, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {[[pre, s0], [col(mid), s1], [post, s2]].map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s as number, 8), transform: `translateY(${(1 - ease(f, s as number, 10)) * 14}px)` }}>
          <Tex tex={t as string} size={size} />
        </span>
      ))}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const hl = a(3, 'share');
  const slide = (f0: number) => ease(f, f0, 16);
  const RX = 1040;
  const r5y = (ff: number) => 740 - 560 * ease(ff, L6, 16);
  return (
    <>
      {/* L1-L3: two columns */}
      <Cen x={80} y={168} start={a(0, 'instead of two', 2)} end={L4} align="left" color={MUT}>neighbor products</Cen>
      <Cen x={RX} y={168} start={a(0, 'three neighbors', 1)} end={L6} align="left" color={VIO}>three neighbors</Cen>
      <Tile x={80} y={250} start={a(0, 'one times two', 1)} end={L4} tex={T`1 \times 2`} />
      <Tile x={330} y={250} start={a(1, 'first two terms')} end={L4} tex={T`2 \times 3`} />
      <Tile x={580} y={250} start={a(2, 'next term')} end={L4} tex={T`3 \times 4`} />
      <Cen x={820} y={250} start={a(2, 'twelve')} end={L4} align="left" size={56}>= 12</Cen>
      <ES x={RX} y={210} end={L6} parts={[{ t: T`1`, s: a(0, 'one times two') }, { t: T`\times 2`, s: a(0, 'one times two', 2) }, { t: T`\times 3`, s: a(0, 'times three') }, { t: T`= 6`, s: a(0, 'is six', 1) }]} />
      <ES x={80} y={330} end={L4} parts={[{ t: T`1 \times 2 + 2 \times 3 =`, s: a(1, 'the first two') }, { t: T`8`, s: a(1, 'eight') }]} />
      <ES x={80} y={420} end={L4} parts={[{ t: T`3 \times 8 =`, s: a(1, 'three times eight') }, { t: T`24`, s: a(1, 'twenty-four') }]} />
      <HRow x={RX} y={400} end={L6} start={a(1, "that's two")} pre="2 \times" mid={T`3 \times 4`} post="= 24" hl={hl} parts={[a(1, "that's two"), a(1, 'three times four', 0, 0), a(1, 'four', 0, 0, 0)]} />
      <ES x={80} y={510} end={L4} parts={[{ t: T`3 \times`, s: a(2, 'three times twelve') }, { t: T`12 =`, s: a(2, 'twelve') }, { t: T`36`, s: a(2, 'thirty-six') }]} />
      <ES x={80} y={600} end={L4} parts={[{ t: T`24 +`, s: a(2, 'twenty-four plus') }, { t: T`36 =`, s: a(2, 'thirty-six') }, { t: T`60`, s: a(2, 'sixty') }]} />
      <HRow x={RX} y={(ff) => 600 - 90 * slide(L4)} start={a(2, "that's three")} end={L6} pre="" mid={T`3 \times 4`} post={T`\times 5 = 60`} hl={hl} parts={[a(2, "that's three"), a(2, 'times four'), a(2, 'five')]} />
      {/* L4: the aha */}
      <ES x={80} y={330} end={L6} parts={[{ t: T`5 - 2 =`, s: a(3, 'five minus') }, { t: T`3`, s: a(3, 'is three') }]} />
      <ES x={80} y={450} end={L6} parts={[{ t: T`3 \times (3 \times 4)`, s: a(3, 'three copies'), c: VIO }]} />
      <Cen x={80} y={580} start={a(3, 'new term')} end={L6} align="left" color={VIO} size={52}>3 copies of the new term</Cen>
      {/* L5: whole sum */}
      <div style={{ position: 'absolute', left: 100, top: r5y(f), opacity: ease(f, a(4, 'so three'), 8), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14 }}>
        {[
          [T`3 \times`, a(4, 'so three')],
          [null, a(4, 'whole sum')],
          [T`= 99`, a(4, 'ninety-nine')],
          [T`\times 100`, a(4, 'one hundred', 0, 0, 0)],
          [T`\times 101`, a(4, 'one hundred one')],
        ].map(([t, s], i) => (
          <span key={i} style={{ opacity: ease(f, s as number, 8), display: 'inline-block' }}>
            {t === null ? <span style={{ fontSize: 52, fontWeight: 900, color: VIO, border: `4px solid ${VIO}`, borderRadius: 18, padding: '4px 22px' }}>whole sum</span> : <Tex tex={t as string} size={72} />}
          </span>
        ))}
      </div>
      {/* L6 */}
      <ES x={100} y={300} start={0} end={INF} parts={[{ t: T`\text{whole sum} = 33`, s: a(5, 'thirty-three') }, { t: T`\times 100`, s: a(5, 'one hundred', 0, 0, 0) }, { t: T`\times 101`, s: a(5, 'one hundred one') }]} />
      <ES x={1220} y={306} parts={[{ t: T`99 \div 3 =`, s: a(5, 'divide by three') }, { t: T`33`, s: a(5, 'thirty-three') }]} size={60} />
      <ES x={100} y={400} size={80} parts={[{ t: T`= 333{,}300`, s: a(5, 'three hundred thirty-three thousand') }]} />
      {/* L7 */}
      <ES x={100} y={510} parts={[{ t: T`3 + 3 + 3 + 3 =`, s: a(6, 'digit sum') }, { t: T`12`, s: a(6, 'twelve') }]} />
      <ES x={100} y={610} parts={[{ t: T`12 =`, s: a(6, 'and twelve', 1) }, { t: T`9 + 3`, s: a(6, 'leaves three', 1) }]} />
      <Pillx x={900} y={540} start={a(6, 'as its')} color={VIO} size={50}>same remainder as its digit sum</Pillx>
      <Pillx x={900} y={640} start={a(6, 'same answer')} color={OK} solid size={52}>3, same answer</Pillx>
      {/* L8 */}
      <Pillx x={960} y={760} align="center" start={a(7, 'each term')} color={VIO} size={54}>each term = two neighbors multiplied</Pillx>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; letter: string; val: string; start: number; next: number; vs?: number; children: React.ReactNode }> = ({ x, y, w, h, letter, val, start, next, vs, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const dim = 1 - 0.38 * ease(f, next, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim, transform: `scale(${0.96 + 0.04 * ease(f, start, 10)})`, transformOrigin: '50% 50%' }}>
      <div style={{ position: 'absolute', left: 24, top: 12, display: 'flex', alignItems: 'center', gap: 14, fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, vs ?? start, 8) }}>
        <span style={{ color: MUT, fontSize: 52 }}>{letter}</span>{val}
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const S = [0, 1, 3, 4, 6].map((i) => at(scene, i));
  const [A1, A2, D, Cc, E] = S;
  const TY = 135, TH = 424, BY = 574, BH = 262;
  const stk = (n: number) => n;
  void stk;
  return (
    <>
      {/* A: nine blocks */}
      <TCard x={40} y={TY} w={460} h={TH} letter="A" val="0" start={A1} next={A2} vs={A1}>
        <ES x={24} y={100} size={56} parts={[{ t: Txt('9 blocks, not', C.ink, 50), s: a(0, 'nine blocks') }, { t: Txt('11', C.ink, 50), s: a(0, 'eleven') }]} />
        <ES x={24} y={200} size={64} parts={[{ t: T`9 \times`, s: a(0, 'nine times') }, { t: T`6 =`, s: a(0, 'times six', 1) }, { t: T`54`, s: a(0, 'fifty-four') }]} />
        <ES x={24} y={300} size={64} parts={[{ t: T`54 = 6 \times 9`, s: a(0, 'a multiple') }]} />
      </TCard>
      {/* A again: solution 2 */}
      <TCard x={520} y={TY} w={720} h={TH} letter="A" val="0" start={A2} next={D}>
        <Cen x={190} y={36} start={a(1, 'solution')} align="left" size={48} color={MUT}>in Solution 2</Cen>
        <div style={{ position: 'absolute', left: 24, top: 92, display: 'flex', alignItems: 'center', gap: 10, opacity: ease(f, a(1, 'ninety-nine'), 8) }}>
          <span style={{ border: `5px solid ${RED}`, borderRadius: 40, padding: '0 14px', display: 'inline-block' }}><Tex tex="99" size={64} /></span>
          <Tex tex={T`\times 100 \times 101`} size={64} />
        </div>
        <Cen x={24} y={218} start={a(1, 'multiple')} align="left" size={48}>multiple of 9 → leaves 0?</Cen>
        <div style={{ position: 'absolute', left: 20, top: 212, width: 560 * ease(f, A2 === 0 ? 0 : at(scene, 2), 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-1.5deg)', transformOrigin: '0 50%', opacity: f >= at(scene, 2) ? 1 : 0 }} />
        <ES x={24} y={258} size={54} parts={[{ t: T`\div 3 \to 33`, s: a(2, 'divide by three') }, { t: T`\times 100 \times 101`, s: a(2, 'thirty-three') }]} />
        <Cen x={24} y={382} start={a(2, 'thirty-three', 0, 0, 1)} align="left" size={50} color={RED}>33 is not a multiple of 9</Cen>
      </TCard>
      {/* D: one block */}
      <TCard x={1260} y={TY} w={620} h={TH} letter="D" val="6" start={D} next={Cc}>
        <Cen x={24} y={120} start={a(3, 'one block')} align="left" size={50}>only 1 block</Cen>
        {BLK.map((v, c) => <RC key={c} cx={44 + c * 62} cy={210} v={v} d={56} dot start={a(3, 'one block', 1) + c * 3} />)}
        <ES x={24} y={290} size={64} parts={[{ t: T`24 \text{ leaves}`, s: a(3, 'twenty-four') }, { t: T`6`, s: a(3, 'leaves six', 1) }]} />
      </TCard>
      {/* C: one hundred terms */}
      <TCard x={40} y={BY} w={1220} h={BH} letter="C" val="5" start={Cc} next={E}>
        <Cen x={24} y={118} start={a(4, 'one hundred terms')} align="left" size={50}><span>counted </span><span>100 terms?</span></Cen>
        <ES x={24} y={150} size={64} parts={[{ t: Txt('last number', C.ink, 50), s: a(4, 'last number') }, { t: T`100`, s: a(4, 'is one hundred', 2) }]} />
        <ES x={560} y={14} size={60} parts={[{ t: T`100 \times 101`, s: a(5, 'one hundred times') }, { t: T`\text{leaves } 2`, s: a(5, 'leaves two') }]} />
        <ES x={560} y={96} size={60} parts={[{ t: T`66 + 2 =`, s: a(5, 'sixty-six plus') }, { t: T`68`, s: a(5, 'sixty-eight') }]} />
        <ES x={560} y={178} size={60} parts={[{ t: T`68 \text{ leaves}`, s: a(5, 'remainder') }, { t: T`5`, s: a(5, 'remainder five', 1) }]} />
      </TCard>
      <TCard x={1280} y={BY} w={600} h={BH} letter="E" val="8" start={E} next={INF}>
        <Cen x={24} y={140} start={a(6, 'none of these')} align="left" size={50} color={MUT}>no slip lands here</Cen>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <ES x={270} y={260} size={92} parts={[
      { t: T`1 \times 2 + 2 \times 3 + \cdots +`, s: 4 },
      { t: T`49 \times 50`, s: wf(scene, 0, 'forty-nine') },
    ]} />
    <Pillx x={620} y={520} align="center" start={wf(scene, 1, 'by nine', 1)} color={AMB} solid size={100}>÷ 9</Pillx>
    <Pillx x={1230} y={520} align="center" start={wf(scene, 1, 'remainder')} color={VIO} size={80}>remainder?</Pillx>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Pillx x={80} y={190} start={0} color={GRN} solid size={56}>Your turn!</Pillx>
    <ES x={80} y={300} size={80} parts={[{ t: T`1 \times 2 + 2 \times 3 + \cdots + 49 \times 50`, s: 0 }]} />
    <Pillx x={330} y={540} align="center" start={6} color={AMB} solid size={90}>÷ 9</Pillx>
    <Pillx x={820} y={540} align="center" start={10} color={VIO} size={72}>remainder?</Pillx>
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VGX = 200, VGP = 66, VGY = 215, VGR = 82;
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const rowStart = [0, 1, 2, 3, 4].map((r) => a(0, 'five blocks') + r * 6);
  const ex = [a(1, 'two', 0, 0, 0), a(1, 'six', 0, 0, 1), a(1, 'three'), a(1, 'two', 0, 0, 1)];
  const RXP = 900;
  return (
    <>
      {[0, 1, 2, 3, 4].map((r) => BLK.map((v, c) => <RC key={`${r}-${c}`} cx={VGX + c * VGP} cy={VGY + r * VGR} v={v} d={60} start={rowStart[r] + c} />))}
      {/* 6 tags */}
      {[0, 1, 2, 3, 4].map((r) => <Cen key={r} x={VGX + 9 * VGP - 10} y={VGY + r * VGR} start={a(1, 'five times six', 2) + r * 3} align="left" color={OK} weight={900} size={52}>6</Cen>)}
      {/* extra row */}
      {[0, 1, 2, 3].map((c) => (
        <div key={c} style={{ position: 'absolute', left: VGX + c * VGP - 30, top: VGY + 5 * VGR - 30, width: 60, height: 60, borderRadius: '50%', boxSizing: 'border-box', border: `4px dashed ${GREY}`, opacity: ease(f, a(0, 'four extra') + c * 3, 6) * (f >= ex[c] ? 0 : 1) }} />
      ))}
      {ex.map((_, c) => <RC key={c} cx={VGX + c * VGP} cy={VGY + 5 * VGR} v={[2, 6, 3, 2][c]} d={60} start={ex[c]} />)}
      {/* right panel */}
      <ES x={RXP} y={190} size={64} parts={[{ t: T`5 \times`, s: a(0, 'five blocks') }, { t: T`9 =`, s: a(0, 'of nine', 1) }, { t: T`45`, s: a(0, 'forty-five') }]} />
      <ES x={RXP} y={280} size={64} parts={[{ t: T`49 =`, s: a(0, 'forty-nine') }, { t: T`45 +`, s: a(0, 'forty-five') }, { t: T`4`, s: a(0, 'four extra') }]} />
      <ES x={RXP} y={370} size={64} parts={[{ t: T`5 \times`, s: a(1, 'five times six') }, { t: T`6 =`, s: a(1, 'five times six', 2) }, { t: T`30`, s: a(1, 'thirty') }]} />
      <ES x={RXP} y={460} size={64} parts={[{ t: T`2`, s: ex[0] }, { t: T`+ 6`, s: ex[1] }, { t: T`+ 3`, s: ex[2] }, { t: T`+ 2`, s: ex[3] }, { t: T`= 13`, s: a(1, 'thirteen') }]} />
      <ES x={RXP} y={560} size={64} parts={[{ t: T`30 +`, s: a(2, 'thirty plus') }, { t: T`13 =`, s: a(2, 'thirteen') }, { t: T`43`, s: a(2, 'forty-three') }]} />
      <ES x={RXP} y={650} size={64} parts={[{ t: T`4 \times`, s: a(2, 'four nines') }, { t: T`9 =`, s: a(2, 'four nines', 1) }, { t: T`36`, s: a(2, 'thirty-six') }]} />
      <ES x={RXP} y={740} size={72} parts={[{ t: T`43 - 36 =`, s: a(2, 'and the') }, { t: T`?`, s: a(2, 'remainder is', 1), swap: { t: T`7`, at: L4, c: OK } }]} />
      <Confetti x={1620} y={430} start={end} seed={9} />
      <div style={{ position: 'absolute', left: 1620 - 110, top: 430 - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: f >= L4 ? 'flex' : 'none', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, L4))})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>7</div>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L3 = at(scene, 2);
  return (
    <>
      <Cen x={960} y={200} start={a(0, 'remainders can repeat')} end={L3 + 8} size={68} weight={900}>Remainders repeat in blocks</Cen>
      <Pillx x={560} y={340} align="center" start={a(0, 'find one block')} end={L3 + 8} color={GRN} solid size={60}>find ONE block</Pillx>
      <Pillx x={1330} y={340} align="center" start={a(0, 'count blocks')} end={L3 + 8} color={VIO} solid size={60}>count blocks + extras</Pillx>
      <ES x={960} y={440} center size={64} end={L3 + 8} parts={[{ t: T`3 \times (1 \times 2 + 2 \times 3 + \cdots + n(n+1))`, s: a(1, 'and three') }]} />
      <ES x={960} y={540} center size={72} end={L3 + 8} parts={[{ t: T`= n(n+1)(n+2)`, s: a(1, 'is n') }]} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.93)' }}>
        <SignOff start={at(scene, 2, 0.1)} text="Next long sum you meet, look for the block that repeats. Stay sharp!" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-key': Key,
  'sol1-block': Block,
  'sol1-sum': Sum,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the big sum, ÷ 9, nine empty remainder slots. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What’s', <span key="u" style={{ color: RED }}>Left Over?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
      <Tex tex={T`1 \times 2 + 2 \times 3 +`} size={76} />
      <Tex tex={T`\cdots + 99 \times 100`} size={76} />
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 96, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-3deg)', marginTop: 8 }}>÷ 9</div>
      <div style={{ display: 'flex', gap: 6 }}>
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ width: 62, height: 62, borderRadius: '50%', boxSizing: 'border-box', border: `5px dashed ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: GRN }}>?</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
