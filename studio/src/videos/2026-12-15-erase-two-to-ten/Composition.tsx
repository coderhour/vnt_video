import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-erase-two-to-ten';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const a_ = vc('a');
const b_ = vc('b');
const W = (t: string) => <span>{t}</span>;
const RULE = T`${a_},\ ${b_}\ \to\ \dfrac{${a_}+${b_}}{1+${a_}${b_}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 48, fontWeight: 800, color: C.ink }}>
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

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const TickMark: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** A tex chip that flies from (x0,y0) to (x1,y1) over 14 frames ending at `land`, then vanishes. */
const Fly: React.FC<{ tex: string; from: [number, number]; to: [number, number]; land: number }> = ({ tex, from, to, land }) => {
  const f = useCurrentFrame();
  const s = land - 14;
  if (f < s || f >= land + 2) return null;
  const p = ease(f, s, 14);
  return (
    <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p, transform: 'translateX(-50%)', opacity: ease(f, s, 4) * (1 - ease(f, land - 1, 3)), background: '#fff', border: `4px solid ${GRN}`, borderRadius: 18, padding: '2px 10px', display: 'flex', boxShadow: '0 6px 18px rgba(30,40,80,0.2)' }}>
      <Tex tex={tex} size={64} />
    </div>
  );
};

// ---------- the board of tiles ----------
const TW = 150, TG = 10, TH = 170;
const slotC = (i: number, n: number, cx: number, sc: number) => cx - ((n * TW + (n - 1) * TG) * sc) / 2 + (i * (TW + TG) + TW / 2) * sc;
type Kind = 'plain' | 'new' | 'ok' | 'var' | 'q';
type Tile = { slot: number; c: React.ReactNode; from?: number; to?: number; glow?: [number, number][]; slide?: [number, number, number]; kind?: Kind };
const Board: React.FC<{ n: number; cx: number; y: number; scale?: number; tiles: Tile[]; start?: number; end?: number }> = ({ n, cx, y, scale = 1, tiles, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const Wd = n * TW + (n - 1) * TG;
  return (
    <div style={{ position: 'absolute', left: cx - (Wd * scale) / 2, top: y, width: Wd, height: TH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {tiles.map((t, i) => {
        if (t.from !== undefined && f < t.from) return null;
        if (t.to !== undefined && f >= t.to) return null;
        const o = (t.from !== undefined ? ease(f, t.from, 6) : 1) * (t.to !== undefined ? 1 - ease(f, t.to - 6, 6) : 1);
        const sc = t.from !== undefined ? Math.min(1.1, pop(f, t.from)) : 1;
        const dx = t.slide ? (t.slide[0] - t.slot) * (TW + TG) * ease(f, t.slide[1], t.slide[2]) : 0;
        const hot = (t.glow ?? []).some(([a, b]) => f >= a && f < b);
        const kind = t.kind ?? 'plain';
        const pulse = kind === 'q' ? 1 + 0.05 * Math.sin(f / 5) : 1;
        const bg = kind === 'ok' ? OK : kind === 'var' ? 'rgba(123,97,255,0.14)' : kind === 'q' ? '#fff' : kind === 'new' ? '#fff' : NEU;
        const bd = hot ? AMB : kind === 'ok' ? OK : kind === 'var' || kind === 'q' ? VIO : kind === 'new' ? GRN : '#cfd4e2';
        return (
          <div key={i} style={{ position: 'absolute', left: t.slot * (TW + TG), top: 0, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 100, fontWeight: 900, background: bg, color: kind === 'ok' ? '#fff' : kind === 'var' || kind === 'q' ? VIO : C.ink, fontStyle: kind === 'var' ? 'italic' : 'normal',
            border: `6px ${kind === 'q' ? 'dashed' : 'solid'} ${bd}`, opacity: o, whiteSpace: 'nowrap',
            transform: `translate(${dx}px, ${hot ? -22 : 0}px) scale(${sc * pulse})`, boxShadow: hot ? `0 0 26px ${AMB}` : '0 3px 10px rgba(30,40,80,0.10)' }}>
            {t.c}
          </div>
        );
      })}
    </div>
  );
};
const nums = (lo: number, hi: number, extra: Record<number, Partial<Tile>> = {}): Tile[] =>
  Array.from({ length: hi - lo + 1 }, (_, i) => ({ slot: i, c: String(lo + i), ...(extra[i] ?? {}) }));
const fr = (tex: string, size = 56) => <Tex tex={tex} size={size} />;

/** A score tag under the tile in slot i. */
const Tag: React.FC<{ i: number; n: number; cx: number; sc: number; y: number; tex: string; start: number; end?: number; color?: string }> = ({ i, n, cx, sc, y, tex, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: slotC(i, n, cx, sc), top: y + TH * sc + 6, transform: `translateX(-50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 6, 6)), background: '#fff', border: `4px solid ${color}`, borderRadius: 18, padding: '2px 3px', display: 'flex', whiteSpace: 'nowrap', boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
      <Tex tex={tex} size={52} />
    </div>
  );
};

const RuleCard: React.FC<{ cx: number; y: number; size?: number; start?: number; end?: number }> = ({ cx, y, size = 60, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y + (1 - ease(f, start, 10)) * 20, transform: 'translateX(-50%)', display: 'flex', whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 24, padding: '4px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={RULE} size={size} />
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      The numbers {mk(m1, <Tex tex={T`2,3,4,\ldots,10`} size={sz} />)} are written on a board. In each move, two numbers <i style={{ color: VIO, fontWeight: 900 }}>a</i> and <i style={{ color: VIO, fontWeight: 900 }}>b</i> are erased and {mk(m2, <>the number <Tex tex={T`\dfrac{${a_}+${b_}}{1+${a_}${b_}}`} size={sz} /> is written in their place</>)}. {mk(m3, 'After 8 moves')} one number is left. What is it?
    </div>
  );
};
const CHOICES = [T`\dfrac{27}{28}`, T`\dfrac{54}{55}`, T`\dfrac{55}{54}`, T`\dfrac{28}{27}`, T`\dfrac{10}{9}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
            {green && <span style={{ fontSize: 56 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'any');
  const nv = wf(scene, 0, 'never');
  return (
    <>
      <Board n={9} cx={960} y={170} tiles={nums(2, 10, { 2: { glow: [[a, a + 26]] }, 7: { glow: [[a, a + 26]] }, 0: { glow: [[a + 26, a + 54]] }, 5: { glow: [[a + 26, a + 54]] } })} />
      <RuleCard cx={960} y={380} size={72} />
      <Board n={1} cx={960} y={600} tiles={[{ slot: 0, c: '?', kind: 'q', from: nv }]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'twenty-seven'), wf(scene, 4, 'fifty-four'), wf(scene, 4, 'fifty-five over fifty-four', 0, 0, 0), wf(scene, 5, 'twenty-eight'), wf(scene, 5, 'ten')];
  return (
    <>
      <Board n={9} cx={560} y={125} scale={0.52} tiles={nums(2, 10)} />
      <Chip x={1230} y={128} start={wf(scene, 1, 'amc')} color={GRN} soft size={48}>AMC 10-style</Chip>
      <QCard y={232} w={1800} sz={50} m1={wf(scene, 1, 'two to ten')} m2={wf(scene, 2, 'writes')} m3={wf(scene, 3, 'after')} />
      <ChoiceRow x={60} y={648} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'any');
  const j = wf(scene, 0, 'just');
  return (
    <>
      <Board n={9} cx={960} y={150} scale={0.8} tiles={nums(2, 10, { 1: { glow: [[a, a + 24]] }, 6: { glow: [[a, a + 24]] }, 3: { glow: [[a + 26, a + 52]] }, 8: { glow: [[a + 26, a + 52]] } })} />
      <RuleCard cx={960} y={330} size={64} />
      <Board n={1} cx={760} y={520} tiles={[{ slot: 0, c: '?', kind: 'q', from: j }]} />
      <Chip x={900} y={545} start={wf(scene, 0, 'one answer')} color={VIO} size={60}>1 answer</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={620} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: a score that multiplies ----------
const S1: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const BX = 640, BY = 120, SC = 0.8, N = 9;
  const merge = w(2, "that's", 0, -4);
  const tiles: Tile[] = [
    { slot: 0, c: '2', to: merge + 10, glow: [[w(2, 'two'), merge]] },
    { slot: 1, c: '3', to: merge + 10, glow: [[w(2, 'two and three', 2), merge]], slide: [0, merge, 10] },
    { slot: 0, c: fr(T`\dfrac57`, 64), from: merge + 8, kind: 'new' },
    ...nums(4, 10).map((t, i) => ({ ...t, slot: i + 2 })),
  ];
  const tagY = BY;
    return (
    <>
      <Board n={N} cx={BX} y={BY} scale={SC} tiles={tiles} />
      <RuleCard cx={1560} y={112} size={56} />
      {/* L1 */}
      <EqSplit x={960} y={395} center size={64} end={L4} parts={[[T`\text{score}(x) =`, w(0, 'score', 0, 0)], [T`\dfrac{1-x}{1+x}`, w(0, 'one')]]} />
      {/* L2 */}
      <EqSplit x={100} y={575} end={L3} parts={[[T`\dfrac{1-2}{1+2}`, w(1, 'two', 0, 0)], [T`=-\dfrac{1}{3}`, w(1, 'one')]]} />
      <EqSplit x={1000} y={575} end={L3} parts={[[T`\dfrac{1-3}{1+3}`, w(1, 'three', 0, 0, 1)], [T`=-\dfrac{2}{4}`, w(1, 'two', 0, 0, 1)]]} />
      <Tag i={0} n={N} cx={BX} sc={SC} y={tagY} tex={T`-\dfrac{1}{3}`} start={w(1, 'one')} end={merge} />
      <Tag i={1} n={N} cx={BX} sc={SC} y={tagY} tex={T`-\dfrac{2}{4}`} start={w(1, 'two', 0, 0, 1)} end={merge} />
      {/* L3 */}
      <EqSplit x={960} y={575} center start={L3} end={L4} parts={[[T`\dfrac{2+3}{1+2\cdot3}`, w(2, 'two')], [T`=\dfrac{5}{1+6}`, w(2, 'five')], [T`=\dfrac{5}{7}`, w(2, "that's", 0, 4)]]} />
      {/* L4 */}
      <EqSplit x={110} y={400} end={L5} parts={[[T`1-\dfrac57=`, w(3, 'is')], [T`\dfrac{2}{7}`, w(3, 'two')]]} />
      <EqSplit x={1000} y={400} end={L5} parts={[[T`1+\dfrac57=`, w(3, 'by')], [T`\dfrac{12}{7}`, w(3, 'twelve')]]} />
      <EqSplit x={960} y={580} center end={L5} parts={[[T`\dfrac{2}{7}\div\dfrac{12}{7}`, w(3, 'divided')], [T`=\dfrac{2}{12}`, w(3, 'two', 0, 0, 1)]]} />
      <Tag i={0} n={N} cx={BX} sc={SC} y={tagY} tex={T`\dfrac{2}{12}`} start={w(3, 'two', 0, 0, 1)} />
      {/* L5 */}
      <Fly tex={T`-\dfrac{1}{3}`} from={[slotC(0, N, BX, SC), tagY + 200]} to={[300, 480]} land={w(4, 'minus')} />
      <Fly tex={T`-\dfrac{2}{4}`} from={[slotC(1, N, BX, SC), tagY + 200]} to={[800, 480]} land={w(4, 'minus', 0, 0, 1)} />
      <EqSplit x={160} y={480} parts={[[T`-\dfrac{1}{3}`, w(4, 'minus')], [T`\times\left(-\dfrac{2}{4}\right)`, w(4, 'minus', 0, 0, 1)], [T`=\dfrac{2}{12}`, w(4, 'is')]]} />
      <TickMark x={1560} y={520} start={w(4, 'too')} />
      <Chip x={960} y={690} center start={w(4, 'scores')} color={GRN} size={60}>scores multiply!</Chip>
    </>
  );
};

// ---------- solution 1: why scores multiply ----------
const S1Why: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ab = T`${a_}${b_}`;
  const cancelAt = w(3, 'cancel');
  const frac = (top: string, bot: string) => T`\dfrac{${top}}{${bot}}`;
  const oneA = T`(1-${a_})(1-${b_})`;
  const onePlus = T`(1+${a_})(1+${b_})`;
  const den = T`1+${ab}`;
  const denX = rc(T`\cancel{${den}}`);
  const lhs = T`1-\dfrac{${a_}+${b_}}{${den}}`;
  return (
    <>
      <Win from={w(0, 'one')} to={L2}>
        <EqSplit x={960} y={240} center size={68} parts={[[lhs, w(0, 'one')], [T`=\dfrac{1+${ab}-${a_}-${b_}}{${den}}`, w(0, 'is')]]} />
      </Win>
      <Label x={960} y={480} start={w(0, 'new')} end={L2} size={48} weight={800} color={C.muted}>new number = (a+b)/(1+ab)</Label>
      <Win from={L2} to={L4 - 8}>
        <EqSplit x={960} y={240} center size={68} parts={[[lhs, 0], [T`=\dfrac{${oneA}}{${den}}`, w(1, 'one')]]} />
        <EqSplit x={960} y={440} center size={60} parts={[[T`${oneA}=1-${a_}-${b_}+${ab}`, w(1, 'multiply')]]} />
        <EqSplit x={960} y={560} center size={68} parts={[[T`1+\dfrac{${a_}+${b_}}{${den}}`, w(2, 'one')], [T`=\dfrac{${onePlus}}{${den}}`, w(2, 'top')]]} />
      </Win>
      <Win from={L4} to={INF}>
        <Win from={L4} to={cancelAt}>
          <EqSplit x={960} y={240} center size={68} parts={[[T`${frac(oneA, den)}\div${frac(onePlus, den)}`, w(3, 'divide')]]} />
        </Win>
        <Win from={cancelAt} to={INF}>
          <EqSplit x={960} y={240} center size={68} parts={[[T`${frac(oneA, denX)}\div${frac(onePlus, denX)}`, 0]]} />
        </Win>
        <EqSplit x={960} y={430} center size={68} parts={[[T`=\dfrac{${oneA}}{${onePlus}}`, cancelAt + 14]]} />
        <Win from={w(3, 'new')} to={INF}>
          <div style={{ position: 'absolute', left: 960, top: 650, transform: 'translateX(-50%)', display: 'flex', whiteSpace: 'nowrap', border: `5px solid ${GRN}`, borderRadius: 24, padding: '8px 36px', background: '#fff' }}>
            <Tex tex={T`\text{new score}=\text{score}(${a_})\times\text{score}(${b_})`} size={64} />
          </div>
        </Win>
      </Win>
    </>
  );
};

// ---------- solution 1: the product ----------
const NINE = Array.from({ length: 9 }, (_, i) => T`-\dfrac{${i + 1}}{${i + 3}}`);
const FAC = [3, 4, 5, 6, 7, 8, 9];
const stage = (k: number) => {
  const top = FAC.map((v, j) => (j < k ? rc(T`\cancel{${v}}`) : String(v))).join('\\cdot ');
  return T`-\dfrac{1\cdot2\cdot${top}}{${top}\cdot10\cdot11}`;
};
const S1Prod: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const BX = 960, BY = 120, SC = 1.0, N = 9;
  const mg = w(0, 'whichever');
  const early: Tile[] = [
    ...nums(2, 5),
    { slot: 4, c: '6', to: mg + 12, glow: [[mg, mg + 12]] },
    { slot: 5, c: '7', to: mg + 12, glow: [[mg, mg + 12]], slide: [4, mg, 10] },
    { slot: 4, c: '?', kind: 'q', from: mg + 8 },
    ...nums(8, 10).map((t, i) => ({ ...t, slot: i + 6 })),
  ];
  const a0 = w(1, 'all');
  const tags: [number, number][] = [[0, w(1, 'one')], [1, w(1, 'two')], [2, a0], [3, a0 + 5], [4, a0 + 10], [5, a0 + 15], [6, a0 + 20], [7, a0 + 25], [8, w(1, 'nine')]];
  const cancelStart = w(2, 'cancels');
  const k = Math.max(0, Math.min(7, Math.floor((f - cancelStart) / 9)));
  const green = (s: string) => T`\textcolor{#0cc281}{${s}}`;
  const strike = rc(T`\cancel{3\cdot4\cdot5\cdot6\cdot7\cdot8\cdot9}`);
  return (
    <>
      <Board n={N} cx={BX} y={BY} scale={SC} tiles={early} end={L2} />
      <Win from={w(0, 'product')} to={L2}>
        <div style={{ position: 'absolute', left: 960, top: 380, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: VIO, color: '#fff', borderRadius: 999, padding: '12px 44px', fontSize: 56, fontWeight: 900, boxShadow: `0 0 ${12 + 10 * Math.sin(f / 5)}px ${VIO}` }}>
          × of all scores = same after every move
        </div>
      </Win>
      <Board n={N} cx={BX} y={BY} scale={SC} tiles={nums(2, 10)} start={L2} />
      {tags.map(([i, s]) => (
        <Tag key={i} i={i} n={N} cx={BX} sc={SC} y={BY} tex={NINE[i]} start={Math.max(s, L2 + 2)} />
      ))}
      <EqSplit x={960} y={470} center size={64} end={L3} parts={[[T`-\dfrac13`, w(1, 'one')], [T`\cdot\left(-\dfrac24\right)`, w(1, 'two')], [T`\cdots`, w(1, 'all')], [T`\cdot\left(-\dfrac{9}{11}\right)`, w(1, 'nine')]]} />
      <Chip x={960} y={660} center start={w(2, 'nine')} end={L4} color={RED} size={52}>9 minus signs → −</Chip>
      <Win from={w(2, 'and')} to={L4}>
        <div style={{ position: 'absolute', left: 960, top: 490, transform: 'translateX(-50%)', display: 'flex', whiteSpace: 'nowrap' }}>
          <Tex tex={stage(k)} size={56} />
        </div>
      </Win>
      <Win from={L4} to={INF}>
        <div style={{ position: 'absolute', left: 960, top: 490, transform: 'translateX(-50%)', display: 'flex', whiteSpace: 'nowrap' }}>
          <Tex tex={T`-\dfrac{${green('1\\cdot2')}\cdot${strike}}{${strike}\cdot${green('10\\cdot11')}}`} size={56} />
        </div>
      </Win>
      <EqSplit x={960} y={660} center size={60} parts={[[T`-\dfrac{1\cdot2}{10\cdot11}`, w(3, 'and')], [T`=-\dfrac{1}{55}`, w(3, 'fifty-five', 0, -6)]]} />
    </>
  );
};

// ---------- solution 1: solve for x ----------
const S1Solve: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 3);
  const hide = L4 - 2;
  const xt = w(0, 'x');
  return (
    <>
      <Win from={0} to={hide}>
        <Board n={1} cx={330} y={150} tiles={[{ slot: 0, c: 'x', kind: 'var', from: xt }]} />
        <Win from={w(0, 'minus')} to={INF}>
          <div style={{ position: 'absolute', left: 330, top: 334, transform: 'translateX(-50%)', background: '#fff', border: `4px solid ${GRN}`, borderRadius: 18, padding: '2px 10px', display: 'flex', whiteSpace: 'nowrap' }}>
            <Tex tex={T`-\dfrac{1}{55}`} size={64} />
          </div>
        </Win>
        <EqSplit x={560} y={210} parts={[[T`\dfrac{1-x}{1+x}`, w(0, 'must')], [T`=-\dfrac{1}{55}`, w(0, 'one')]]} size={72} />
        <EqSplit x={560} y={440} parts={[[T`55(1-x)=-(1+x)`, w(1, 'cross')]]} size={64} />
        <EqSplit x={560} y={570} parts={[[T`55-55x`, w(1, 'fifty-five')], [T`=-1-x`, w(1, 'equals')]]} size={72} />
        <EqSplit x={560} y={720} parts={[[T`54x`, w(2, 'fifty-four')], [T`=56`, w(2, 'fifty-six')]]} size={72} />
        <Chip x={1200} y={730} start={w(2, 'divide')} color={VIO} soft size={52}>÷ 54, then ÷ 2</Chip>
      </Win>
      <Win from={L4 - 2} to={INF}>
        <Board n={1} cx={960} y={170} scale={1.5} tiles={[{ slot: 0, c: fr(T`\dfrac{28}{27}`, 56), kind: 'ok', from: L4 }]} />
        <ChoiceRow x={390} y={560} size={60} greenAt={w(3, 'twenty-seven')} start={L4 - 2} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: shrink the board ----------
const S2: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ys = [205, 352, 499, 646];
  const sumsAt = [w(2, 'five', 0, 0, 1), w(2, 'nine'), w(2, 'fourteen', 0, 0, 1)];
  const colored = [T`2,3\to\dfrac{${gc(5)}}{${vc(7)}}`, T`2,3,4\to\dfrac{${vc(11)}}{${gc(9)}}`, T`2,3,4,5\to\dfrac{${gc(14)}}{${vc(16)}}`];
  const plain = [T`2,3\to\dfrac{5}{7}`, T`2,3,4\to\dfrac{11}{9}`, T`2,3,4,5\to\dfrac{14}{16}`];
  const rowStart = [w(1, 'two'), w(1, 'merge'), w(2, 'merge')];
  const resAt = [w(1, 'five', 0, 0, 0), w(1, 'eleven'), w(2, 'fourteen')];
  const big = ['bottom', 'top', 'bottom'];
  const bigAt = [w(3, 'bigger'), w(3, 'flips'), w(3, 'top')];
  return (
    <>
      <Label x={100} y={125} start={0} size={56} weight={900} color={C.muted} center={false}>Smaller boards</Label>
      <Label x={1130} y={125} start={w(2, 'sums')} size={48} weight={800} color={GRN}>sum</Label>
      {[0, 1, 2].map((r) => (
        <div key={r}>
          <Win from={rowStart[r]} to={L4}>
            <EqSplit x={100} y={ys[r]} size={56} parts={[[plain[r].slice(0, plain[r].indexOf('\\to') + 3), rowStart[r]], [plain[r].slice(plain[r].indexOf('\\to') + 3), resAt[r]]]} />
          </Win>
          <Win from={L4} to={INF}>
            <EqSplit x={100} y={ys[r]} size={56} parts={[[colored[r], 0]]} />
          </Win>
          <Label x={1130} y={ys[r] + 30} start={sumsAt[r]} size={56} weight={900} color={GRN}>{[5, 9, 14][r]}</Label>
          <Chip x={1330} y={ys[r] + 34} start={bigAt[r]} color={VIO} soft size={48}>bigger: {big[r]}</Chip>
        </div>
      ))}
      <EqSplit x={100} y={ys[3]} size={56} parts={[[T`2,3,\ldots,10\to`, w(4, 'two')], [T`\dfrac{56}{54}`, L6], [T`=\dfrac{28}{27}`, w(5, 'same')]]} />
      <Label x={1130} y={ys[3] + 30} start={w(4, 'fifty-four')} size={56} weight={900} color={GRN}>54</Label>
      <Chip x={1330} y={ys[3] + 34} start={w(4, 'nine')} end={w(4, 'top')} color={C.muted} soft size={48}>9 numbers: odd</Chip>
      <Chip x={1330} y={ys[3] + 34} start={w(4, 'top')} color={VIO} soft size={48}>bigger: top</Chip>
      <TickMark x={1830} y={ys[3] + 30} start={w(5, 'same')} size={56} />
      <Label x={1500} y={776} start={w(5, 'pattern')} size={48} weight={800} color={C.ink}>pattern = a check, not a proof</Label>
    </>
  );
};

// ---------- common traps ----------
const RH = 148;
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ys = [122, 270, 418, 566];
  const dY = 714;
  const letters = ['A', 'B', 'C', 'E'];
  const vals = [T`\dfrac{27}{28}`, T`\dfrac{54}{55}`, T`\dfrac{55}{54}`, T`\dfrac{10}{9}`];
  const cardAt = [w(0, 'twenty-seven'), w(1, 'fifty-four'), w(2, 'fifty-five'), w(3, 'ten')];
  const tags: React.ReactNode[] = [
    <span key="a">dropped the minus sign</span>,
    <Tex key="b" tex={T`1-\dfrac{1}{55}`} size={56} />,
    <Tex key="c" tex={T`\text{sum}+1:\ \dfrac{54+1}{54}`} size={56} />,
    <span key="e">last ÷ the one before</span>,
  ];
  const tagAt = [w(0, 'dropping'), w(1, 'one'), w(2, 'sum'), w(3, 'last')];
  const scoreTex = [T`+\dfrac{1}{55}`, T`\dfrac{1}{109}`, T`-\dfrac{1}{109}`, T`-\dfrac{1}{19}`];
  const scoreAt = [w(0, 'plus'), w(4, 'one'), w(4, 'minus'), w(4, 'minus', 0, 0, 1)];
  const dAt = w(5, 'only');
  const dS = w(5, 'minus');
  const f = useCurrentFrame();
  const rowBox = (top: number): React.CSSProperties => ({ position: 'absolute', top, height: RH, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' });
  const card = (l: string, tex: string, at0: number, col: string, solid: boolean) => (
    <div style={{ ...rowBox(0), left: 60, top: undefined, position: 'relative', opacity: ease(f, at0, 8), transform: `scale(${Math.min(1.05, pop(f, at0))})`, gap: 14, background: solid ? col : '#fff', color: solid ? '#fff' : C.ink, border: `5px solid ${col}`, borderRadius: 22, padding: '2px 20px' }}>
      <span style={{ fontSize: 48, fontWeight: 900, color: solid ? '#fff' : col }}>{l}</span>
      <Tex tex={tex} size={52} />
    </div>
  );
  return (
    <>
      {letters.map((l, r) => (
        <div key={l}>
          <div style={{ ...rowBox(ys[r]), left: 60 }}>{f >= cardAt[r] && card(l, vals[r], cardAt[r], RED, false)}</div>
          <div style={{ ...rowBox(ys[r]), left: 420, fontSize: 48, fontWeight: 800, opacity: ease(f, tagAt[r], 10), transform: `translateY(${(1 - ease(f, tagAt[r], 10)) * 12}px)` }}>{tags[r]}</div>
          <div style={{ ...rowBox(ys[r]), left: 1180, gap: 16, opacity: ease(f, scoreAt[r], 8), transform: `translateY(${(1 - ease(f, scoreAt[r], 10)) * 12}px)` }}>
            <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>score</span>
            <Tex tex={scoreTex[r]} size={56} />
            <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>✗</span>
          </div>
        </div>
      ))}
      <div style={{ ...rowBox(dY), left: 60 }}>{f >= dAt && card('D', T`\dfrac{28}{27}`, dAt, OK, true)}</div>
      <div style={{ ...rowBox(dY), left: 1180, gap: 16, opacity: ease(f, dS, 8) }}>
        <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>score</span>
        <Tex tex={T`-\dfrac{1}{55}`} size={56} color={OK} />
        <span style={{ fontSize: 56, fontWeight: 900, color: OK }}>✓</span>
      </div>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const tiles: Tile[] = ['three', 'four', 'five', 'six', 'seven', 'eight'].map((n, i) => ({ slot: i, c: String(i + 3), from: w(0, n) }));
  return (
    <>
      <Board n={6} cx={960} y={190} tiles={tiles} />
      <RuleCard cx={960} y={400} size={72} />
      <Chip x={960} y={640} center start={w(1, 'five')} color={VIO} size={60}>5 moves</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={135} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Board n={6} cx={640} y={290} scale={0.9} tiles={nums(3, 8)} />
    <RuleCard cx={640} y={500} size={60} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 4);
  const d0 = w(0, 'down');
  const tagAt = [w(0, 'two'), d0, d0 + 7, d0 + 14, d0 + 21, w(0, 'seven')];
  const strike = rc(T`\cancel{4\cdot5\cdot6\cdot7}`);
  return (
    <>
      <Board n={6} cx={960} y={120} scale={0.8} tiles={nums(3, 8)} end={L3} />
      {tagAt.map((s, i) => (
        <Tag key={i} i={i} n={6} cx={960} sc={0.8} y={120} tex={T`-\dfrac{${i + 2}}{${i + 4}}`} start={s} end={L3} />
      ))}
      <EqSplit x={960} y={420} center size={72} end={L2} parts={[[T`-\dfrac24`, w(0, 'two')], [T`\cdots`, d0], [T`\cdot\left(-\dfrac79\right)`, w(0, 'seven')]]} />
      <Chip x={1580} y={470} center start={w(1, 'six')} end={L3} color={RED} size={52}>6 minus signs → +</Chip>
      <Win from={w(1, 'plus')} to={L3}>
        <div style={{ position: 'absolute', left: 960, top: 460, transform: 'translateX(-50%)', display: 'flex', whiteSpace: 'nowrap' }}>
          <Tex tex={T`\dfrac{2\cdot3\cdot${strike}}{${strike}\cdot8\cdot9}`} size={56} />
        </div>
      </Win>
      <EqSplit x={960} y={620} center size={60} end={L3} parts={[[T`\dfrac{2\cdot3}{8\cdot9}`, w(1, 'two')], [T`=\dfrac{1}{12}`, w(1, 'one')]]} />
      <Win from={L3} to={L5 - 2}>
        <EqSplit x={960} y={200} center size={72} parts={[[T`\dfrac{1-x}{1+x}=\dfrac{1}{12}`, w(2, 'cross')]]} />
        <EqSplit x={960} y={400} center size={64} parts={[[T`12(1-x)=1+x`, w(2, 'multiply')]]} />
        <EqSplit x={960} y={520} center size={72} parts={[[T`12-12x`, w(2, 'twelve')], [T`=1+x`, w(2, 'one')]]} />
      </Win>
      <Chip x={960} y={660} center start={L4} end={L5 - 2} color={VIO} size={60}>solve for x</Chip>
      <Board n={1} cx={960} y={200} scale={1.5} tiles={[{ slot: 0, c: fr(T`\dfrac{11}{13}`, 56), kind: 'ok', from: L5 }]} start={L5 - 2} />
      <EqSplit x={960} y={640} center size={64} start={w(4, 'thirteen') + 10} parts={[[T`13x=11`, w(4, 'thirteen') + 10]]} />
      <Label x={960} y={500} start={w(4, 'thirteen')} size={52} weight={800} color={C.muted}>below 1 this time</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string) => wf(scene, i, p);
  return (
    <>
      <Win from={0} to={L2 + 30}>
        <Label x={960} y={160} start={w(0, 'if')} size={72} weight={900}>Merge rule?</Label>
        <Label x={960} y={275} start={w(0, 'find')} size={64} weight={800}>Find a score that multiplies.</Label>
        <Label x={960} y={385} start={w(0, 'its')} size={64} weight={900} color={GRN}>Its product stays fixed.</Label>
        <EqSplit x={960} y={540} center size={80} parts={[[T`\text{score}(x)=\dfrac{1-x}{1+x}`, w(0, 'score')]]} />
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Invent a board puzzle with a secret score!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-score': S1,
  'sol1-why': S1Why,
  'sol1-product': S1Prod,
  'sol1-solve': S1Solve,
  sol2: S2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the board of tiles 2…10, two glowing, the rule and a "?" tile. No answer, no choices.
const TTile: React.FC<{ n: string; hot?: boolean }> = ({ n, hot }) => (
  <div style={{ width: 112, height: 100, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, background: hot ? '#fff' : NEU, border: `6px solid ${hot ? AMB : '#cfd4e2'}`, boxShadow: hot ? `0 0 22px ${AMB}` : 'none', transform: hot ? 'translateY(-10px)' : 'none' }}>{n}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Pick Any', <span key="u" style={{ color: RED }}>Pair?</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8 }}>{['2', '3', '4', '5', '6'].map((n) => <TTile key={n} n={n} hot={n === '4'} />)}</div>
        <div style={{ display: 'flex', gap: 8 }}>{['7', '8', '9', '10'].map((n) => <TTile key={n} n={n} hot={n === '9'} />)}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ background: '#fff', border: `5px solid ${C.line}`, borderRadius: 22, padding: '2px 26px' }}>
          <Tex tex={T`\dfrac{${a_}+${b_}}{1+${a_}${b_}}`} size={96} />
        </div>
        <div style={{ fontSize: 80, fontWeight: 900, color: C.muted }}>→</div>
        <div style={{ width: 120, height: 120, boxSizing: 'border-box', borderRadius: 22, border: `6px dashed ${VIO}`, background: '#fff', color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900 }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
