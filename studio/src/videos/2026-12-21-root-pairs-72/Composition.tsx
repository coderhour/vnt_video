import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-root-pairs-72';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const PINK = '#ec4899';
const PAL = [GRN, VIO, AMB, BLU, PINK]; // one colour per ordered pair: (2,50) (8,32) (18,18) (32,8) (50,2)
const PAIRS = ['(2, 50)', '(8, 32)', '(18, 18)', '(32, 8)', '(50, 2)'];
const BVAL = [50, 32, 18, 8, 2]; // b of each pair

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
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

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const A_ = vc('a');
const B_ = vc('b');
const SQA = T`\sqrt{${A_}}`;
const SQB = T`\sqrt{${B_}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

/** Fixed-width pair chip, so strikes line up. */
const PC: React.FC<{ x: number; y: number; start: number; end?: number; text: string; color: string; w?: number; dim?: number; dimAt?: number; fill?: boolean }> = ({
  x, y, start, end = INF, text, color, w = 250, dim = 1, dimAt = INF, fill = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const d = f >= dimAt ? dim : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 70, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', background: fill ? color : '#fff', color: fill ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, fontSize: 48, fontWeight: 900, opacity: ease(f, start, 6) * d * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.1, p)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {text}
    </div>
  );
};

// ---------- the big equation (a and b purple, with "?" badges) ----------
const EqBig: React.FC<{ size: number; q?: boolean; n?: number }> = ({ size, q = false, n = 72 }) => {
  const f = useCurrentFrame();
  const items: [string, boolean][] = [[SQA, true], ['+', false], [SQB, true], ['=', false], [T`\sqrt{${n}}`, false]];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.28, whiteSpace: 'nowrap' }}>
      {items.map(([t, isq], i) => (
        <div key={i} style={{ position: 'relative' }}>
          <Tex tex={t} size={size} />
          {q && isq && (
            <div style={{ position: 'absolute', left: '50%', top: -size * 0.62, width: size * 0.5, height: size * 0.5, marginLeft: -size * 0.25, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.4, fontWeight: 900, transform: `scale(${1 + 0.1 * Math.sin(f / 5 + i)})` }}>?</div>
          )}
        </div>
      ))}
    </div>
  );
};

// ---------- question card and the five value chips (no letters: a and b are the unknowns) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const AB = T`(${A_},\ ${B_})`;
const EQ72 = T`${SQA} + ${SQB} = \sqrt{72}`;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, start, 8) }}>
      How many {mk(m1, 'ordered pairs')} of {mk(m2, 'positive whole numbers')} <Tex tex={AB} size={sz + 4} /> satisfy {mk(m3, <span style={{ whiteSpace: 'nowrap', display: 'inline-block' }}><Tex tex={EQ72} size={sz + 4} /></span>)}?
    </div>
  );
};
const CHOICES = ['2', '3', '5', '6', '7'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; starts?: number[]; pulses?: number[]; greenAt?: number; end?: number }> = ({ x, y, size, starts = [0, 0, 0, 0, 0], pulses = [], greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, opacity: 1 - ease(f, end - 7, 7) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : '#e3e6ee'}`, borderRadius: 18, padding: '6px 34px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, ...fadeUp(f, starts[i], 8) }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the sqrt-block bar ----------
const BW = 150, BH = 90;
const BX0 = 510;
const Bar: React.FC<{ y: number; n?: number; x0?: number; starts: number[]; tex?: string; tint?: string; hl?: [number, number, number][]; end?: number }> = ({
  y, n = 6, x0 = BX0, starts, tex = T`\sqrt{2}`, tint = GRN, hl = [], end = INF,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: n }, (_, i) => {
        if (f < starts[i]) return null;
        const p = ease(f, starts[i], 10);
        const on = hl.some(([k, s, e]) => i < k && f >= s && f < e);
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * BW, top: y + (1 - p) * -50, width: BW - 6, height: BH, boxSizing: 'border-box', borderRadius: 16, background: on ? 'rgba(245,159,10,0.30)' : `${tint}40`, border: `5px solid ${on ? AMB : tint}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p }}>
            <Tex tex={tex} size={56} />
          </div>
        );
      })}
    </div>
  );
};
const Divider: React.FC<{ y: number; g: number; start: number; end?: number; color?: string; x0?: number }> = ({ y, g, start, end = INF, color = VIO, x0 = BX0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return <div style={{ position: 'absolute', left: x0 + g * BW - 7, top: y - 24, width: 8, height: BH + 48, borderRadius: 4, background: color, transform: `scaleY(${Math.min(1, p)})`, opacity: ease(f, start, 4) * (1 - ease(f, end - 4, 4)) }} />;
};
/** A bracket over (up) or under (down) part of the bar. */
const Brace: React.FC<{ x: number; w: number; y: number; start: number; end?: number; up?: boolean; color?: string }> = ({ x, w, y, start, end = INF, up = true, color = C.muted }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 10), height: 18, boxSizing: 'border-box', border: `6px solid ${color}`, [up ? 'borderBottom' : 'borderTop']: 'none', borderRadius: up ? '10px 10px 0 0' : '0 0 10px 10px', opacity: 1 - ease(f, end - 7, 7) }} />;
};

// pair-chip grid (sol1-blocks, sol1-count): column x centres and row y
const GXC = [950, 1240, 1530];
const GROW = [530, 660];
const PPOS: [number, number][] = [[GXC[0], GROW[0]], [GXC[1], GROW[0]], [GXC[2], GROW[0]], [GXC[1], GROW[1]], [GXC[0], GROW[1]]];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const pillAt = wf(scene, 0, 'ways');
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 360, transform: 'translateX(-50%)' }}>
        <EqBig size={130} q />
      </div>
      <Chip x={960} y={600} center start={pillAt} color={VIO} size={60}>Your guess?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const eqAt = wf(scene, 1, 'root a');
  const m3 = eqAt;
  const m1 = wf(scene, 2, 'ordered pairs');
  const m2 = wf(scene, 2, 'positive whole');
  const pulses = ['two', 'three', 'five', 'six', 'seven'].map((w) => wf(scene, 3, w));
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 360 - 220 * k, transformOrigin: '50% 0', transform: `translateX(-50%) scale(${1 - 0.35 * k})` }}>
        <EqBig size={130} q={false} />
      </div>
      <QCard x={60} y={290} w={1800} sz={52} m1={m1} m2={m2} m3={m3} start={4} />
      <ChoiceRow x={140} y={560} size={64} starts={[10, 15, 20, 25, 30]} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Tile: React.FC<{ x: number; y: number; start: number; t: string }> = ({ x, y, start, t }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 20, background: 'rgba(123,97,255,0.14)', border: `6px solid ${VIO}`, color: VIO, fontStyle: 'italic', fontWeight: 900, fontSize: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) }}>{t}</div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const tagAt = wf(scene, 0, 'zero');
  return (
    <>
      <QCard x={60} y={130} w={1800} sz={48} />
      <ChoiceRow x={140} y={345} size={48} />
      <EqSplit x={120} y={480} size={72} parts={[[T`${A_} \ge 1`, wf(scene, 0, 'a and b', 0)], [T`,\ ${B_} \ge 1`, wf(scene, 0, 'least one', 0, -8)]]} />
      <Chip x={900} y={488} start={tagAt} color={RED} size={52}>0 not allowed</Chip>
      <Tile x={120} y={630} start={wf(scene, 1, 'swapping')} t="a" />
      <Tile x={240} y={630} start={wf(scene, 1, 'swapping')} t="b" />
      <Label x={405} y={635} start={wf(scene, 1, 'swapping')} size={72} weight={900}>⇄</Label>
      <Tile x={500} y={630} start={wf(scene, 1, 'new pair')} t="b" />
      <Tile x={620} y={630} start={wf(scene, 1, 'new pair')} t="a" />
      <Label x={800} y={645} center={false} start={wf(scene, 1, 'new pair')} size={52}>different pairs</Label>
      <Chip x={1240} y={640} start={wf(scene, 1, 'unless')} color={GRN} soft size={52}>
        <Tex tex={T`\text{unless } ${A_} = ${B_}`} size={56} />
      </Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1240} sz={48} />
    <ChoiceRow x={60} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: simplify ----------
const Simplify: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const six = w(2, 'six copies');
  const starts = [0, 1, 2, 3, 4, 5].map((k) => six + 8 * k);
  return (
    <>
      <Win from={0} to={L2}>
        <Eq x={960} y={290} center start={w(0, 'root seventy-two')} size={150} tex={T`\sqrt{72}`} />
        <Chip x={1330} y={330} start={w(0, 'messy')} color={AMB} soft size={60}>messy?</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={960} y={200} center size={90} parts={[[T`72 =`, w(1, 'seventy-two')], [T`36 \times`, w(1, 'thirty-six')], [T`2`, w(1, 'times two', 1)]]} />
        <EqSplit x={960} y={360} center size={90} parts={[[T`\sqrt{36} =`, w(1, 'root thirty-six')], [T`6`, w(1, 'is six', 1)]]} lastColor={OK} />
      </Win>
      <Win from={L3} to={L4}>
        <div style={{ position: 'absolute', left: 560, top: 130, width: 800, height: 120, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 24, background: 'rgba(33,196,93,0.10)', opacity: ease(useCurrentFrame(), w(2, 'six root two'), 8) }} />
        <EqSplit x={960} y={140} center size={84} parts={[[T`\sqrt{72} =`, w(2, 'root seventy-two')], [T`6\sqrt{2}`, w(2, 'six root two')]]} />
        <Counter starts={starts} y={420} />
      </Win>
      <Bar y={300} starts={starts} />
      <Brace x={BX0} w={900} y={262} start={w(3, 'whole bar')} />
      <EqSplit x={960} y={170} center size={64} parts={[[T`\sqrt{72} =`, w(3, 'whole bar')], [T`6\sqrt{2}`, w(3, 'six blocks', 0)]]} />
      <Eq x={960} y={440} center start={w(3, 'one block')} size={64} tex={T`1\ \text{block} = \sqrt{2}`} />
    </>
  );
};
const Counter: React.FC<{ starts: number[]; y: number }> = ({ starts, y }) => {
  const f = useCurrentFrame();
  const k = starts.filter((s) => f >= s).length;
  if (k === 0) return null;
  return (
    <div style={{ position: 'absolute', left: 960, top: y, transform: 'translateX(-50%)', fontSize: 72, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>{k}</div>
  );
};

// ---------- solution 1: blocks ----------
const Blocks: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const starts = [0, 1, 2, 3, 4, 5].map((k) => k * 2);
  const rowY = (k: number) => 480 + (k - 1) * 70;
  const TX = 100;
  // highlighted block counts (2, 3, 4, 5)
  const hl: [number, number, number][] = [
    [2, w(0, 'two blocks'), L2],
    [3, w(1, 'three blocks'), w(1, 'four make')],
    [4, w(1, 'four make'), w(1, 'five make')],
    [5, w(1, 'five make'), L3],
  ];
  return (
    <>
      <Bar y={300} starts={starts} hl={hl} />
      <Brace x={BX0} w={900} y={262} start={0} />
      <Eq x={960} y={170} center start={0} size={64} tex={T`\sqrt{72} = 6\sqrt{2}`} />
      {/* conversion table */}
      <Eq x={TX} y={rowY(1)} start={0} size={56} color={C.muted} tex={T`1\sqrt{2} = \sqrt{2}`} />
      <EqSplit x={TX} y={rowY(2)} size={56} parts={[[T`2\sqrt{2}`, w(0, 'make', 0)], [T`= \sqrt{4}\times\sqrt{2}`, w(0, 'root four')], [T`= \sqrt{8}`, w(0, 'which is')]]} />
      <EqSplit x={TX} y={rowY(3)} size={56} parts={[[T`3\sqrt{2} =`, w(1, 'three blocks')], [T`\sqrt{18}`, w(1, 'root eighteen')]]} />
      <EqSplit x={TX} y={rowY(4)} size={56} parts={[[T`4\sqrt{2} =`, w(1, 'four make')], [T`\sqrt{32}`, w(1, 'thirty-two')]]} />
      <EqSplit x={TX} y={rowY(5)} size={56} parts={[[T`5\sqrt{2} =`, w(1, 'five make')], [T`\sqrt{50}`, w(1, 'fifty')]]} />
      {/* L3: the divider and the rule */}
      <Divider y={300} g={1} start={w(2, 'split')} end={L4} />
      <Chip x={900} y={470} start={w(2, 'at least')} end={L4} color={VIO} soft size={52}>at least 1 block each side</Chip>
      {/* L4 splits */}
      <Divider y={300} g={1} start={L4} end={w(3, 'two and four')} />
      <Divider y={300} g={2} start={w(3, 'two and four')} end={L5} />
      <Win from={L4} to={w(3, 'two and four')}>
        <Brace x={BX0} w={BW - 6} y={398} start={w(3, 'root two')} up={false} color={GRN} />
        <Brace x={BX0 + BW} w={5 * BW - 6} y={398} start={w(3, 'fifty')} up={false} color={VIO} />
        <Eq x={BX0 + BW / 2} y={420} center start={w(3, 'root two')} size={56} tex={T`\sqrt{2}`} />
        <Eq x={BX0 + BW + 2.5 * BW} y={420} center start={w(3, 'root fifty')} size={56} tex={T`\sqrt{50}`} />
      </Win>
      <Win from={w(3, 'two and four')} to={L5}>
        <Brace x={BX0} w={2 * BW - 6} y={398} start={w(3, 'eight')} up={false} color={GRN} />
        <Brace x={BX0 + 2 * BW} w={4 * BW - 6} y={398} start={w(3, 'thirty-two')} up={false} color={VIO} />
        <Eq x={BX0 + BW} y={420} center start={w(3, 'root eight')} size={56} tex={T`\sqrt{8}`} />
        <Eq x={BX0 + 4 * BW} y={420} center start={w(3, 'root thirty-two')} size={56} tex={T`\sqrt{32}`} />
      </Win>
      {/* L5 splits */}
      <Divider y={300} g={3} start={L5} end={w(4, 'then four')} />
      <Divider y={300} g={4} start={w(4, 'then four')} end={w(4, 'five and one')} />
      <Divider y={300} g={5} start={w(4, 'five and one')} />
      <Win from={L5} to={w(4, 'then four')}>
        <Brace x={BX0} w={3 * BW - 6} y={398} start={w(4, 'root eighteen')} up={false} color={GRN} />
        <Brace x={BX0 + 3 * BW} w={3 * BW - 6} y={398} start={w(4, 'root eighteen')} up={false} color={VIO} />
        <Eq x={BX0 + 1.5 * BW} y={420} center start={w(4, 'root eighteen')} size={56} tex={T`\sqrt{18}`} />
        <Eq x={BX0 + 4.5 * BW} y={420} center start={w(4, 'root eighteen')} size={56} tex={T`\sqrt{18}`} />
      </Win>
      <Win from={w(4, 'then four')} to={w(4, 'five and one')}>
        <Brace x={BX0} w={4 * BW - 6} y={398} start={w(4, 'four and two')} up={false} color={GRN} />
        <Brace x={BX0 + 4 * BW} w={2 * BW - 6} y={398} start={w(4, 'four and two')} up={false} color={VIO} />
        <Eq x={BX0 + 2 * BW} y={420} center start={w(4, 'four and two')} size={56} tex={T`\sqrt{32}`} />
        <Eq x={BX0 + 5 * BW} y={420} center start={w(4, 'four and two')} size={56} tex={T`\sqrt{8}`} />
      </Win>
      <Win from={w(4, 'five and one')} to={INF}>
        <Brace x={BX0} w={5 * BW - 6} y={398} start={w(4, 'five and one')} up={false} color={GRN} />
        <Brace x={BX0 + 5 * BW} w={BW - 6} y={398} start={w(4, 'five and one')} up={false} color={VIO} />
        <Eq x={BX0 + 2.5 * BW} y={420} center start={w(4, 'five and one')} size={56} tex={T`\sqrt{50}`} />
        <Eq x={BX0 + 5.5 * BW} y={420} center start={w(4, 'five and one')} size={56} tex={T`\sqrt{2}`} />
      </Win>
      {/* pair chips */}
      <PairGrid starts={[w(3, 'fifty', 0, 10), w(3, 'thirty-two', 0, 12), w(4, 'twice', 0, 0), w(4, 'four and two', 2, 6), w(4, 'five and one', 2, 8)]} arrows={[w(4, 'four and two', 2, 6) + 6, w(4, 'five and one', 2, 8) + 6]} />
    </>
  );
};
const PairGrid: React.FC<{ starts: number[]; arrows?: number[]; pulses?: number[]; pulses2?: number[]; end?: number }> = ({ starts, arrows = [], pulses = [], pulses2 = [], end = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {PAIRS.map((t, i) => {
        const pu = (a?: number) => (a === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 26))));
        const pl = Math.max(pu(pulses[i]), pu(pulses2[i]));
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.12 * pl})`, transformOrigin: `${PPOS[i][0]}px ${PPOS[i][1] + 35}px`, position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <PC x={PPOS[i][0] - 125} y={PPOS[i][1]} start={starts[i]} end={end} text={t} color={PAL[i]} fill={pl > 0.3} />
          </div>
        );
      })}
      {[3, 4].map((i, k) => (
        <Label key={i} x={PPOS[i][0]} y={PPOS[i][1] - 66} start={arrows[k] ?? INF} end={end} size={52} weight={900} color={C.muted}>⇅</Label>
      ))}
    </>
  );
};

// ---------- solution 1: count ----------
const Count: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const zero = w(0, 'zero'), six = w(0, 'all six');
  const gt = [124, 136, 148, 160, 172].map((o) => at(scene, 0) + o);
  const done = L3 + 2;
  const end = lineEnd(scene, 2);
  return (
    <>
      <Bar y={300} starts={[0, 1, 2, 3, 4, 5]} />
      <Brace x={BX0} w={900} y={262} start={0} />
      <Eq x={960} y={170} center start={0} size={64} tex={T`\sqrt{72} = 6\sqrt{2}`} />
      {/* edge tries */}
      <Divider y={300} g={0} start={zero} end={zero + 36} color={RED} />
      <Chip x={BX0} y={410} center start={zero + 4} end={zero + 48} color={RED} size={52}>
        <Tex tex={T`a = 0\,?`} size={56} color="#fff" />
      </Chip>
      <Divider y={300} g={6} start={six} end={six + 36} color={RED} />
      <Chip x={BX0 + 900} y={410} center start={six + 4} end={six + 48} color={RED} size={52}>
        <Tex tex={T`b = 0\,?`} size={56} color="#fff" />
      </Chip>
      {/* inner gaps glow green one by one */}
      {gt.map((s, k) => (
        <Dot key={k} x={BX0 + (k + 1) * BW - 3} y={440} start={s} />
      ))}
      <PairGrid starts={[0, 0, 0, 0, 0]} arrows={[0, 0]} pulses={gt} pulses2={[0, 1, 2, 3, 4].map((i) => L2 + 4 + i * 3)} />
      <Win from={L3} to={INF}>
        <Badge x={1700} y={330} value="5" start={done} />
        <Confetti x={1700} y={330} start={done} seed={5} />
      </Win>
      <ChoiceRow x={140} y={765} size={48} greenAt={done} />
      <Chime start={end} />
    </>
  );
};
const Dot: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 20, top: y, width: 40, height: 40, borderRadius: '50%', background: OK, boxShadow: '0 0 18px rgba(33,196,93,0.6)', transform: `scale(${Math.min(1.1, pop(f, start))})` }} />;
};

// ---------- solution 2 ----------
const Boxed: React.FC<{ tex: string; at: number; size: number }> = ({ tex, at: a, size }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 10);
  return <span style={{ display: 'inline-block', padding: '0 12px', borderRadius: 16, border: `6px solid ${p > 0 ? AMB : 'transparent'}`, background: `rgba(245,159,10,${0.14 * p})` }}><Tex tex={tex} size={size} /></span>;
};
const Under: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ position: 'relative', display: 'inline-block' }}>{children}<span style={{ position: 'absolute', left: 0, right: 0, bottom: -4, height: 6, borderRadius: 3, background: OK, opacity: ease(f, a, 8) }} /></span>;
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8);
  // top chips: pairs ordered by b, with colours
  const order = [4, 3, 2, 1, 0];
  const ghostAt = w(0, 'root seven');
  const ghostOut = w(8, 'exactly');
  const gOp = ease(f, ghostAt, 8) * (1 - ease(f, ghostOut, 10));
  const pulse9 = (k: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - (L9 + 4 + k * 10)) / 26)));
  return (
    <>
      {order.map((p, k) => (
        <div key={p} style={{ position: 'absolute', inset: 0, transform: `scale(${1 + 0.1 * pulse9(k)})`, transformOrigin: `${100 + k * 250 + 110}px 175px`, pointerEvents: 'none' }}>
          <PC x={100 + k * 250} y={140} w={230} start={k * 3} text={PAIRS[p]} color={PAL[p]} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1370, top: 140, width: 230, height: 70, boxSizing: 'border-box', border: `5px dashed ${C.muted}`, borderRadius: 999, color: C.muted, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: gOp, whiteSpace: 'nowrap' }}>
        <Tex tex={T`\sqrt{7}\,?`} size={56} color={C.muted} />
      </div>
      <Win from={0} to={L7}>
        {/* L2 */}
        <Eq x={120} y={250} start={L2 + 2} end={w(1, 'root a')} size={64} color={C.muted} tex={T`${SQA} + ${SQB} = \sqrt{72}`} />
        <EqSplit x={120} y={250} size={64} parts={[[SQA, w(1, 'root a')], [T`= \sqrt{72}`, w(1, 'equals')], [T`- ${SQB}`, w(1, 'minus')]]} />
        {/* L3 */}
        <EqSplit x={120} y={345} size={64} end={w(3, 'twelve')} parts={[[T`${A_} =`, w(2, 'a equals')], [T`72`, w(2, 'seventy-two')], [T`- 2`, w(2, 'minus')], [T`\times \sqrt{72}`, w(2, 'times root', 0, 0)], [T`\times ${SQB}`, w(2, 'times root', 0, 0, 1)], [T`+ ${B_}`, w(2, 'plus')]]} />
        <Eq x={1100} y={345} size={56} color={C.muted} start={w(2, 'square both')} end={w(3, 'twelve')} tex={T`(x - y)^2 = x^2 - 2xy + y^2`} />
        {/* L4: side row, then the middle term morphs */}
        <EqSplit x={960} y={250} size={56} end={L5} parts={[[T`2\times\sqrt{72} =`, w(3, 'seventy-two')], [T`2\times 6\sqrt{2}`, w(3, 'six root two')], [T`= 12\sqrt{2}`, w(3, 'twelve')]]} />
        <div style={{ position: 'absolute', left: 120, top: 345, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 4, opacity: ease(f, w(3, 'twelve times'), 8) }}>
          <Under at={w(4, 'a')}><Tex tex={T`${A_} =`} size={64} /></Under>
          <Under at={w(4, 'seventy-two')}><Tex tex={T`72 -`} size={64} /></Under>
          <Boxed tex={T`12\sqrt{2${B_}}`} at={w(4, 'twelve root')} size={64} />
          <Under at={w(4, 'b')}><Tex tex={T`+ ${B_}`} size={64} /></Under>
        </div>
        {/* L5 */}
        <Chip x={520} y={440} start={w(4, 'twelve root')} end={L6} color={AMB} soft size={52}>must be whole</Chip>
        {/* L6 */}
        <Label x={120} y={540} center={false} start={w(5, 'a whole')} size={52}>
          <Tex tex={T`\sqrt{\text{whole number}} =`} size={56} /> whole, or never ends, never repeats
        </Label>
        <EqSplit x={120} y={640} size={72} parts={[[T`2${B_}`, w(5, 'two times')], [T`= \text{perfect square}`, w(5, 'perfect')]]} />
      </Win>
      <Win from={L7} to={L8}>
        <EqSplit x={120} y={250} size={64} parts={[[SQB, w(6, 'root b')], [T`< \sqrt{72}`, w(6, 'less than')]]} />
        <EqSplit x={120} y={360} size={64} parts={[[T`2${B_}`, w(6, 'two b')], [T`< 144`, w(6, 'one hundred')]]} />
        <EqSplit x={120} y={470} size={64} parts={[[T`2${B_} = 144`, w(6, 'one hundred')]]} color={C.muted} />
        <Strike x={110} y={508} w={380} start={w(6, 'one hundred', 0, 20)} />
        <Chip x={560} y={470} start={w(6, 'one hundred', 0, 30)} color={RED} soft size={52}>b = 72 gives a = 0</Chip>
        <Chip x={700} y={364} start={w(6, 'even square')} color={GRN} soft size={52}>even square</Chip>
      </Win>
      <Win from={L8} to={INF}>
        {[4, 16, 36, 64, 100].map((v, k) => {
          const names = ['four', 'sixteen', 'thirty-six', 'sixty-four', 'one hundred'];
          const bn = ['two', 'eight', 'eighteen', 'thirty-two', 'fifty'];
          const bv = [2, 8, 18, 32, 50];
          const p = 4 - k; // pair index with this b
          const colX = 120 + k * 340;
          return (
            <div key={v}>
              <Eq x={colX} y={250} start={w(7, names[k])} size={64} tex={T`2${B_} = ${v}`} />
              <Eq x={colX} y={340} start={w(7, bn[k])} size={64} color={PAL[p]} tex={T`${B_} = ${bv[k]}`} />
              <PC x={colX} y={440} w={230} start={L9 + 4 + k * 10} text={PAIRS[p]} color={PAL[p]} />
            </div>
          );
        })}
      </Win>
      <Chip x={960} y={650} center start={w(8, 'when would')} color={VIO} size={56}>When to use it</Chip>
      <Label x={960} y={750} start={w(8, 'to prove')} size={56} weight={900} color={VIO}>to prove nothing is missing</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const Head: React.FC<{ v: string; start: number; end?: number; strikeAt: number; sub: string }> = ({ v, start, end = INF, strikeAt, sub }) => (
    <>
      <Chip x={150} y={160} start={start} end={end} color={RED} soft size={80}>{v}</Chip>
      <Strike x={140} y={205} w={110} start={strikeAt} end={end} />
      <Label x={330} y={185} center={false} start={start + 4} end={end} size={56} color={RED}>{sub}</Label>
    </>
  );
  void f;
  return (
    <>
      {/* card 1: seven */}
      <Card x={100} y={130} w={1720} h={700} start={L(0)} end={L(2)} />
      <Head v="7" start={w(0, 'seven')} end={L(2)} strikeAt={w(1, 'out')} sub="if you let zero in" />
      {PAIRS.map((t, i) => <PC key={i} x={150 + i * 285} y={330} w={250} start={w(0, 'what you get') + i * 5} end={L(2)} text={t} color={PAL[i]} />)}
      <PC x={150} y={470} start={w(0, 'zero', 0, 0, 1)} end={L(2)} text="(0, 72)" color={RED} />
      <PC x={450} y={470} start={w(0, 'seventy-two', 0, 0, 1)} end={L(2)} text="(72, 0)" color={RED} />
      <Strike x={140} y={502} w={270} start={w(1, 'out', 0, -10)} end={L(2)} />
      <Strike x={440} y={502} w={270} start={w(1, 'out', 0, -6)} end={L(2)} />
      <Chip x={800} y={466} start={w(1, 'positive')} end={L(2)} color={RED} soft size={52}>0 is not positive</Chip>
      <Eq x={150} y={600} start={w(1, 'least one')} end={L(2)} size={72} tex={T`${A_} \ge 1,\ \ ${B_} \ge 1`} />
      {/* card 2: three */}
      <Card x={100} y={130} w={1720} h={700} start={L(2)} end={L(4)} />
      <Head v="3" start={w(2, 'three')} end={L(4)} strikeAt={w(3, 'both count', 0, 10)} sub="if you count each pair once" />
      <PC x={150} y={330} start={w(2, 'two and fifty')} end={L(4)} text="{2, 50}" color={RED} />
      <PC x={450} y={330} start={w(2, 'eight and thirty-two')} end={L(4)} text="{8, 32}" color={RED} />
      <PC x={750} y={330} start={w(2, 'eighteen and eighteen')} end={L(4)} text="{18, 18}" color={RED} />
      <Label x={1020} y={340} center={false} start={w(2, 'without order')} end={L(4)} size={52} color={RED}>no order</Label>
      <PC x={150} y={520} start={w(3, 'two and fifty')} end={L(4)} text="(2, 50)" color={OK} fill />
      <PC x={450} y={520} start={w(3, 'fifty and two')} end={L(4)} text="(50, 2)" color={OK} fill />
      <Label x={750} y={528} center={false} start={w(3, 'both count')} end={L(4)} size={52} color={OK}>ordered: both count</Label>
      {/* card 3: six */}
      <Card x={100} y={130} w={1720} h={700} start={L(4)} end={L(5)} />
      <Head v="6" start={w(4, 'six')} end={L(5)} strikeAt={w(4, 'leaves')} sub="if the first part runs to the end" />
      <Bar y={330} starts={[0, 1, 2, 3, 4, 5].map((k) => L(4) + k * 3)} end={L(5)} />
      {[1, 2, 3, 4, 5, 6].map((g, k) => {
        const s = w(4, 'from one', 1, k * 4 - 2 + (k === 5 ? 1 : 0));
        return <Divider key={g} y={330} g={g} start={s} end={k === 5 ? L(5) : s + 4} />;
      })}
      <Chip x={1480} y={338} start={w(4, 'zero')} end={L(5)} color={RED} size={52}>
        <Tex tex={T`b = 0`} size={56} color="#fff" />
      </Chip>
      <Label x={960} y={560} start={w(4, 'six blocks', 0, 0, 1)} end={L(5)} size={72} weight={900}>6 splits?</Label>
      <Strike x={730} y={605} w={460} start={w(4, 'leaves')} end={L(5)} />
      {/* card 4: two */}
      <Card x={100} y={130} w={1720} h={700} start={L(5)} end={L(6)} />
      <Head v="2" start={w(5, 'two')} end={L(6)} strikeAt={w(5, 'ignored')} sub="if you drop equal pairs and ignore order" />
      <PC x={150} y={380} start={w(5, 'pairs', 0, 6)} end={L(6)} text="{2, 50}" color={RED} />
      <PC x={450} y={380} start={w(5, 'pairs', 0, 12)} end={L(6)} text="{8, 32}" color={RED} />
      <PC x={750} y={380} start={w(5, 'pairs', 0, 18)} end={L(6)} text="{18, 18}" color={RED} dim={0.25} dimAt={w(5, 'different')} />
      <Label x={1050} y={388} center={false} start={w(5, 'different')} end={L(6)} size={52} color={C.muted}>same number: left out</Label>
      {/* card 5: perfect squares only */}
      <Card x={100} y={130} w={1720} h={700} start={L(6)} />
      <Chip x={150} y={160} start={w(6, 'hunting')} color={RED} size={64}>perfect squares only?</Chip>
      <EqSplit x={150} y={380} size={84} parts={[[T`\sqrt{72}`, w(6, 'root seventy-two')], [T`\text{ is not whole}`, w(6, "isn't")]]} />
      <Chip x={150} y={600} start={w(6, 'no pairs')} color={C.muted} size={72}>0 pairs</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Card x={160} y={190} w={1600} h={400} start={0} color={VIO} />
      <Chip x={220} y={150} start={w(0, 'gordon')} color={VIO} size={56}>Gordon</Chip>
      <div style={{ position: 'absolute', left: 960, top: 310, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <VarEq scene={scene} />
      </div>
      <Chip x={960} y={600} center start={w(1, 'positive')} color={GRN} soft size={56}>positive whole numbers · ordered</Chip>
      <Chip x={960} y={720} center start={w(1, 'how many')} color={VIO} size={64}>How many?</Chip>
    </>
  );
};
const VarEq: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, sk = 0) => wf(scene, 0, p, sk);
  const parts: [string, number][] = [[SQA, w('root a')], ['+', w('plus')], [SQB, w('root b')], ['=', w('equal')], [T`\sqrt{75}`, w('seventy-five')]];
  return (
    <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, display: 'inline-block' }}>
          <Tex tex={t} size={120} />
        </span>
      ))}
    </div>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={150} w={1240} h={400} start={0} color={VIO} />
    <div style={{ position: 'absolute', left: 680, top: 240, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
      <EqBig size={84} n={75} />
    </div>
    <Chip x={680} y={440} center start={4} color={GRN} soft size={52}>positive whole numbers · ordered</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 4);
  const X0 = 585;
  const blockStarts = [0, 1, 2, 3, 4].map((k) => w(1, 'root three') + 6 * k);
  const g1 = w(2, 'three and forty-eight'), g2 = w(2, 'twelve'), g3 = w(2, 'twenty-seven', 0, 0, 1), g4 = w(2, 'forty-eight and three', 1);
  const cX = [880, 1150, 1420, 1690];
  const cs = [w(2, 'forty-eight', 0, 6), w(2, 'twenty-seven', 0, 6), w(2, 'twelve', 0, 6, 1), w(2, 'three', 0, 6, 1)];
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={200} center size={90} parts={[[T`75 =`, w(0, 'seventy-five')], [T`25 \times`, w(0, 'twenty-five')], [T`3`, w(0, 'times three', 1)]]} />
        <EqSplit x={960} y={360} center size={90} parts={[[T`\sqrt{75} =`, w(0, 'root seventy-five')], [T`5\sqrt{3}`, w(0, 'five root three')]]} lastColor={OK} />
      </Win>
      <Bar y={330} n={5} x0={X0} starts={blockStarts} tex={T`\sqrt{3}`} tint={AMB} />
      <Brace x={X0} w={750} y={292} start={w(1, 'split')} />
      <Eq x={960} y={190} center start={w(1, 'split')} size={64} tex={T`\sqrt{75} = 5\sqrt{3}`} />
      <Divider y={330} g={1} x0={X0} start={w(1, 'split')} end={g2} />
      <Divider y={330} g={2} x0={X0} start={g2} end={g3} />
      <Divider y={330} g={3} x0={X0} start={g3} end={g4} />
      <Divider y={330} g={4} x0={X0} start={g4} />
      <Chip x={960} y={470} center start={w(1, 'at least')} end={L3} color={VIO} soft size={52}>at least 1 block each side</Chip>
      {/* side table */}
      <Eq x={100} y={470} start={g1} size={56} tex={T`1\sqrt{3} = \sqrt{3}`} />
      <Eq x={100} y={550} start={w(2, 'twelve')} size={56} tex={T`2\sqrt{3} = \sqrt{12}`} />
      <Eq x={100} y={630} start={w(2, 'twenty-seven')} size={56} tex={T`3\sqrt{3} = \sqrt{27}`} />
      <Eq x={100} y={710} start={w(2, 'forty-eight')} size={56} tex={T`4\sqrt{3} = \sqrt{48}`} />
      {cs.map((s, k) => (
        <PC key={k} x={cX[k] - 125} y={600} w={250} start={cs[k]} text={['(3, 48)', '(12, 27)', '(27, 12)', '(48, 3)'][k]} color={AMB} />
      ))}
      <Win from={at(scene, 4)} to={INF}>
        <Badge x={1650} y={340} value="4" start={at(scene, 4) + 2} />
        <Confetti x={1650} y={340} start={at(scene, 4) + 2} seed={4} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const BlockIcon: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: BW - 6, height: BH, boxSizing: 'border-box', borderRadius: 16, background: `${GRN}40`, border: `5px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 10), transform: `scale(${Math.min(1.1, pop(f, start))})` }}>
      <Tex tex={T`\sqrt{2}`} size={56} />
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Label x={960} y={240} start={w(0, 'write every')} end={L2} size={72} weight={900} w={1500}>Write every root as a count of the same simple root</Label>
      <BlockIcon x={885} y={520} start={w(0, 'like root')} end={L2} />
      <Label x={960} y={240} start={w(1, 'splitting')} end={L3 + 400} size={72} weight={900} color={GRN} w={1500}>Then split a whole number of blocks</Label>
      {[0, 1, 2, 3, 4, 5].map((k) => <BlockIcon key={k} x={510 + k * BW} y={470} start={w(1, 'splitting') + k * 4} end={L3 + 400} />)}
      <Divider y={470} g={2} start={w(1, 'whole number')} end={L3 + 400} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep breaking roots into blocks!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-simplify': Simplify,
  'sol1-blocks': Blocks,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the equation with "?" badges. No answer, no blocks, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Your', <span key="g" style={{ color: VIO }}>Gut</span>, 'Number?']}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <div style={{ display: 'flex', gap: 26, alignItems: 'center', marginTop: 70 }}>
        {[[SQA, true], ['+', false], [SQB, true]].map(([t, q], i) => (
          <div key={i} style={{ position: 'relative' }}>
            <Tex tex={t as string} size={116} />
            {q && <div style={{ position: 'absolute', left: '50%', top: -90, width: 76, height: 76, marginLeft: -38, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>?</div>}
          </div>
        ))}
      </div>
      <Tex tex={T`= \sqrt{72}`} size={130} />
    </div>
  </ThumbFrame>
);

export type { Scene };
