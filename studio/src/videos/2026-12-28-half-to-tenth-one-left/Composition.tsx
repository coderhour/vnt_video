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

export const SLUG = '2026-12-28-half-to-tenth-one-left';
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
const TW = 160, TG = 30, TH = 190;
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
const fr = (tex: string, size = 62) => <Tex tex={tex} size={size} />;
/** Tiles 1/lo ... 1/hi in slots 0.. */
const nums = (lo: number, hi: number, extra: Record<number, Partial<Tile>> = {}): Tile[] =>
  Array.from({ length: hi - lo + 1 }, (_, i) => ({ slot: i, c: fr(T`\dfrac1{${lo + i}}`), ...(extra[i] ?? {}) }));

/** A score tag under the tile in slot i. */
const Tag: React.FC<{ i: number; n: number; cx: number; sc: number; y: number; tex: string; start: number; end?: number; color?: string }> = ({ i, n, cx, sc, y, tex, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: slotC(i, n, cx, sc), top: y + TH * sc + 6, transform: `translateX(-50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 6, 6)), background: '#fff', border: `4px solid ${color}`, borderRadius: 18, padding: '8px 8px', display: 'flex', whiteSpace: 'nowrap', boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>
      <Tex tex={tex} size={48} />
    </div>
  );
};

const RuleCard: React.FC<{ cx: number; y: number; size?: number; start?: number; end?: number }> = ({ cx, y, size = 60, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y + (1 - ease(f, start, 10)) * 20, transform: 'translateX(-50%)', display: 'flex', whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 24, padding: '14px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={RULE} size={size} />
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      The numbers {mk(m1, <Tex tex={T`\dfrac12,\dfrac13,\dfrac14,\ldots,\dfrac1{10}`} size={sz} />)} are written on a board. A move erases two of the numbers, <i style={{ color: VIO, fontWeight: 900 }}>a</i> and <i style={{ color: VIO, fontWeight: 900 }}>b</i>, and {mk(m2, <>writes <Tex tex={T`\dfrac{${a_}+${b_}}{1+${a_}${b_}}`} size={sz} /> in their place</>)}. {mk(m3, 'After 8 moves')} only one number is left. What is it?
    </div>
  );
};
const CHOICES = [T`\dfrac9{11}`, T`\dfrac{10}{11}`, T`\dfrac{27}{28}`, T`\dfrac{54}{55}`, T`\dfrac{109}{111}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '12px 22px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
            {green && <span style={{ fontSize: 56 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const wk = (scene: Scene) => (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'any');
  const nv = wf(scene, 0, 'never');
  return (
    <>
      <Board n={9} cx={960} y={185} tiles={nums(2, 10, { 2: { glow: [[a, a + 26]] }, 7: { glow: [[a, a + 26]] }, 5: { glow: [[a + 26, a + 54]] }, 0: { glow: [[a + 26, a + 54]] } })} />
      <RuleCard cx={960} y={400} size={66} />
      <Board n={1} cx={960} y={640} tiles={[{ slot: 0, c: '?', kind: 'q', from: nv }]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = wk(scene);
  const pulses = [w(5, 'nine'), w(5, 'ten'), w(5, 'twenty-seven'), w(6, 'fifty-four'), w(6, 'hundred', 0, -10)];
  const g = (i: number, p: string) => w(2, p, 0, 0, i);
  const tl = (k: number, at0: number): Tile['glow'] => [[at0, at0 + 26]];
  return (
    <>
      <Board n={9} cx={700} y={122} scale={0.75} tiles={nums(2, 10, { 0: { glow: tl(0, w(2, 'two')) }, 1: { glow: tl(1, w(2, 'three')) }, 2: { glow: tl(2, w(2, 'four')) }, 8: { glow: tl(8, w(2, 'ten')) } })} />
      <Chip x={1400} y={150} start={w(1, 'nine')} color={GRN} soft size={48}>nine fractions</Chip>
      <QCard y={285} w={1800} sz={50} m1={g(0, 'one')} m2={w(3, 'writes')} m3={w(4, 'after')} />
      <ChoiceRow x={60} y={662} size={54} pulses={pulses} />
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
      <RuleCard cx={620} y={350} size={64} />
      <Board n={1} cx={1080} y={354} tiles={[{ slot: 0, c: '?', kind: 'q', from: j }]} />
      <Chip x={1200} y={400} start={wf(scene, 0, 'one answer')} color={VIO} size={60}>1 answer</Chip>
      <ChoiceRow x={405} y={620} size={56} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={650} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: a score that multiplies ----------
const S1: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const w = wk(scene);
  const BX = 700, BY = 130, SC = 0.65, N = 9;
  const merge = w(3, "that's", 0, -4);
  const tiles: Tile[] = [
    { slot: 0, c: fr(T`\dfrac12`), to: merge + 10, glow: [[w(3, 'merge'), merge]] },
    { slot: 1, c: fr(T`\dfrac13`), to: merge + 10, glow: [[w(3, 'merge'), merge]], slide: [0, merge, 10] },
    { slot: 0, c: fr(T`\dfrac57`), from: merge + 8, kind: 'new' },
    ...nums(4, 10).map((t, i) => ({ ...t, slot: i + 2 })),
  ];
  return (
    <>
      <Board n={N} cx={BX} y={BY} scale={SC} tiles={tiles} />
      <RuleCard cx={1600} y={112} size={52} />
      {/* L0 */}
      <EqSplit x={960} y={440} center size={64} end={L1} parts={[[T`\text{score}(x) =`, w(0, 'score')], [T`\dfrac{1-x}{1+x}`, w(0, 'one')]]} />
      {/* L1 */}
      <EqSplit x={110} y={440} end={L2} parts={[[T`1-\dfrac12=`, w(1, 'for')], [T`\dfrac12`, w(1, "that's")]]} />
      <EqSplit x={1000} y={440} end={L2} parts={[[T`1+\dfrac12=`, w(1, 'divided')], [T`\dfrac32`, w(1, 'three')]]} />
      <EqSplit x={960} y={660} center end={L2} parts={[[T`\dfrac12\div\dfrac32`, w(1, 'three')], [T`=\dfrac13`, w(1, 'is')]]} />
      <Tag i={0} n={N} cx={BX} sc={SC} y={BY} tex={T`\dfrac13`} start={w(1, 'is')} end={merge} />
      {/* L2 */}
      <EqSplit x={110} y={440} start={L2} end={L3} parts={[[T`1-\dfrac13=`, w(2, 'for')], [T`\dfrac23`, w(2, "it's")]]} />
      <EqSplit x={1000} y={440} start={L2} end={L3} parts={[[T`1+\dfrac13=`, w(2, 'divided')], [T`\dfrac43`, w(2, 'four')]]} />
      <EqSplit x={960} y={660} center start={L2} end={L3} parts={[[T`\dfrac23\div\dfrac43`, w(2, 'four')], [T`=\dfrac24`, w(2, 'is')]]} />
      <Tag i={1} n={N} cx={BX} sc={SC} y={BY} tex={T`\dfrac24`} start={w(2, 'is')} end={merge} />
      {/* L3 */}
      <EqSplit x={90} y={440} start={L3} end={L4} parts={[[T`\dfrac12+\dfrac13=`, w(3, 'now')], [T`\dfrac56`, w(3, 'five')]]} />
      <EqSplit x={960} y={440} start={L3} end={L4} parts={[[T`1+\dfrac12\cdot\dfrac13=`, w(3, 'divided')], [T`\dfrac76`, w(3, 'seven')]]} />
      <EqSplit x={960} y={660} center start={L3} end={L4} parts={[[T`\dfrac56\div\dfrac76`, w(3, 'six', 0, 0, 1)], [T`=\dfrac57`, w(3, "that's", 0, 4)]]} />
      {/* L4 */}
      <EqSplit x={110} y={440} start={L4} end={L5} parts={[[T`1-\dfrac57=`, w(4, 'its')], [T`\dfrac27`, w(4, 'two')]]} />
      <EqSplit x={1000} y={440} start={L4} end={L5} parts={[[T`1+\dfrac57=`, w(4, 'by')], [T`\dfrac{12}7`, w(4, 'twelve')]]} />
      <EqSplit x={960} y={660} center start={L4} end={L5} parts={[[T`\dfrac27\div\dfrac{12}7`, w(4, 'twelve')], [T`=\dfrac2{12}`, w(4, 'two', 0, 0, 1)]]} />
      <Tag i={0} n={N} cx={BX} sc={SC} y={BY} tex={T`\dfrac2{12}`} start={w(4, 'two', 0, 0, 1)} />
      {/* L5 */}
      <Fly tex={T`\dfrac13`} from={[slotC(0, N, BX, SC), BY + 130]} to={[768, 480]} land={w(5, 'one')} />
      <Fly tex={T`\dfrac24`} from={[slotC(1, N, BX, SC), BY + 130]} to={[932, 480]} land={w(5, 'two')} />
      <EqSplit x={740} y={470} start={L5} parts={[[T`\dfrac13`, w(5, 'one')], [T`{}\times\dfrac24`, w(5, 'two')], [T`=\dfrac2{12}`, w(5, 'is')]]} />
      <TickMark x={1200} y={505} start={w(5, 'too')} />
      <Chip x={960} y={720} center start={w(5, 'scores')} color={GRN} size={60}>scores multiply!</Chip>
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
  const denX = rc(T`\cancel{1+ab}`);
  const lhs = T`1-\dfrac{${a_}+${b_}}{${den}}`;
  return (
    <>
      <Win from={w(0, 'one')} to={L2}>
        <EqSplit x={960} y={240} center size={68} parts={[[lhs, w(0, 'one')], [T`=\dfrac{1+${ab}-${a_}-${b_}}{${den}}`, w(0, 'is')]]} />
      </Win>
      <EqSplit x={960} y={500} center size={60} end={L2} color={C.muted} parts={[[T`\text{new number}=\dfrac{${a_}+${b_}}{${den}}`, w(0, 'new')]]} />
      <Win from={L2} to={L4 - 8}>
        <EqSplit x={960} y={150} center size={68} parts={[[lhs, 0], [T`=\dfrac{${oneA}}{${den}}`, w(1, 'one')]]} />
        <EqSplit x={960} y={385} center size={60} parts={[[T`${oneA}=1-${a_}-${b_}+${ab}`, w(1, 'multiply')]]} />
        <EqSplit x={960} y={530} center size={68} parts={[[T`1+\dfrac{${a_}+${b_}}{${den}}`, w(2, 'one')], [T`=\dfrac{${onePlus}}{${den}}`, w(2, 'top')]]} />
      </Win>
      <Win from={L4} to={INF}>
        <Win from={L4} to={cancelAt}>
          <EqSplit x={960} y={150} center size={68} parts={[[T`${frac(oneA, den)}\div${frac(onePlus, den)}`, w(3, 'divide')]]} />
        </Win>
        <Win from={cancelAt} to={INF}>
          <EqSplit x={960} y={150} center size={68} parts={[[T`${frac(oneA, denX)}\div${frac(onePlus, denX)}`, 0]]} />
        </Win>
        <EqSplit x={960} y={390} center size={68} parts={[[T`=\dfrac{${oneA}}{${onePlus}}`, cancelAt + 14]]} />
        <Win from={w(3, 'new')} to={INF}>
          <div style={{ position: 'absolute', left: 960, top: 660, transform: 'translateX(-50%)', display: 'flex', whiteSpace: 'nowrap', border: `5px solid ${GRN}`, borderRadius: 24, padding: '8px 36px', background: '#fff' }}>
            <Tex tex={T`\text{new score}=\text{score}(${a_})\times\text{score}(${b_})`} size={64} />
          </div>
        </Win>
      </Win>
    </>
  );
};
// ---------- solution 1: the product ----------
const NINE = Array.from({ length: 9 }, (_, i) => T`\dfrac{${i + 1}}{${i + 3}}`);
const FAC = [3, 4, 5, 6, 7, 8, 9];
const stage = (k: number, left = (t: string) => t) => {
  const top = FAC.map((v, j) => (j < k ? rc(T`\cancel{${v}}`) : String(v))).join('\\cdot ');
  return T`\dfrac{${left('1\\cdot2')}\cdot${top}}{${top}\cdot${left('10\\cdot11')}}`;
};
const S1Prod: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const w = wk(scene);
  const BX = 960, BY = 140, SC = 0.85, N = 9;
  const mg = w(0, 'whichever');
  const early: Tile[] = [
    ...nums(2, 5),
    { slot: 4, c: fr(T`\dfrac16`), to: mg + 12, glow: [[mg, mg + 12]] },
    { slot: 5, c: fr(T`\dfrac17`), to: mg + 12, glow: [[mg, mg + 12]], slide: [4, mg, 10] },
    { slot: 4, c: '?', kind: 'q', from: mg + 8 },
    ...nums(8, 10).map((t, i) => ({ ...t, slot: i + 6 })),
  ];
  const a0 = w(2, 'all');
  const tags: [number, number][] = [[0, w(2, 'one')], [1, w(2, 'two')], [2, w(2, 'three over')], [3, a0], [4, a0 + 5], [5, a0 + 10], [6, a0 + 15], [7, a0 + 20], [8, w(2, 'nine')]];
  const cancelStart = w(3, 'cancels');
  const k = Math.max(0, Math.min(7, Math.floor((f - cancelStart) / 6)));
  return (
    <>
      <Board n={N} cx={BX} y={BY} scale={SC} tiles={early} end={L1} />
      <Win from={w(0, 'product')} to={L1}>
        <div style={{ position: 'absolute', left: 960, top: 460, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: VIO, color: '#fff', borderRadius: 999, padding: '12px 44px', fontSize: 56, fontWeight: 900, boxShadow: `0 0 ${12 + 10 * Math.sin(f / 5)}px ${VIO}` }}>
          × of all scores = same after every move
        </div>
      </Win>
      <Board n={N} cx={BX} y={BY} scale={SC} tiles={nums(2, 10)} start={L1} />
      {/* L1: the general score of a tile 1/k */}
      <EqSplit x={200} y={440} end={L2} parts={[[T`\text{score}\!\left(\dfrac1k\right)=\dfrac{1-\dfrac1k}{1+\dfrac1k}`, w(1, 'each')], [T`=\dfrac{${gc('k-1')}}{${vc('k+1')}}`, w(1, 'minus')]]} />
      <Label x={1210} y={524} center={false} start={w(1, 'minus')} end={L2} size={52} weight={900} color={GRN}>bottom − 1</Label>
      <Label x={1210} y={629} center={false} start={w(1, 'plus')} end={L2} size={52} weight={900} color={VIO}>bottom + 1</Label>
      {/* L2: the nine tags */}
      {tags.map(([i, s]) => (
        <Tag key={i} i={i} n={N} cx={BX} sc={SC} y={BY} tex={NINE[i]} start={Math.max(s, L2 + 2)} />
      ))}
      <EqSplit x={960} y={500} center size={64} end={L3} parts={[[T`\dfrac13`, w(2, 'one')], [T`{}\cdot\dfrac24`, w(2, 'two')], [T`{}\cdot\dfrac35`, w(2, 'three over')], [T`\cdots`, w(2, 'all')], [T`\dfrac9{11}`, w(2, 'nine')]]} />
      {/* L3: the strikes */}
      <Win from={w(3, 'multiply')} to={L4}>
        <div style={{ position: 'absolute', left: 960, top: 485, transform: 'translateX(-50%)', display: 'flex', whiteSpace: 'nowrap' }}>
          <Tex tex={stage(k)} size={56} />
        </div>
      </Win>
      {/* L4: what is left */}
      <Win from={L4} to={INF}>
        <div style={{ position: 'absolute', left: 960, top: 485, transform: 'translateX(-50%)', display: 'flex', whiteSpace: 'nowrap' }}>
          <Tex tex={stage(7, gc)} size={56} />
        </div>
      </Win>
      <EqSplit x={960} y={675} center size={56} parts={[[T`\dfrac{1\cdot2}{10\cdot11}`, w(4, 'only')], [T`=\dfrac{2}{110}`, w(4, 'eleven')], [T`=\dfrac{1}{55}`, w(4, 'fifty-five', 0, -6)]]} />
    </>
  );
};

// ---------- solution 1: solve for x ----------
const S1Solve: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const w = wk(scene);
  const end = lineEnd(scene, 3);
  const hide = L3 - 2;
  const xt = w(0, 'x');
  return (
    <>
      <Win from={0} to={hide}>
        <Board n={1} cx={330} y={140} tiles={[{ slot: 0, c: <Tex tex="x" size={100} color={VIO} />, kind: 'var', from: xt }]} />
        <Win from={w(0, 'score')} to={INF}>
          <div style={{ position: 'absolute', left: 330, top: 346, transform: 'translateX(-50%)', background: '#fff', border: `4px solid ${GRN}`, borderRadius: 18, padding: '10px 12px', display: 'flex', whiteSpace: 'nowrap' }}>
            <Tex tex={T`\dfrac{1}{55}`} size={64} />
          </div>
        </Win>
        <EqSplit x={560} y={190} parts={[[T`\dfrac{1-x}{1+x}`, w(0, 'must')], [T`=\dfrac{1}{55}`, w(0, 'one')]]} size={72} />
        <EqSplit x={560} y={420} parts={[[T`55(1-x)=1+x`, w(1, 'cross')]]} size={64} />
        <EqSplit x={560} y={540} parts={[[T`55-55x`, w(1, 'fifty-five')], [T`=1+x`, w(1, 'equals')]]} size={72} />
        <EqSplit x={560} y={680} parts={[[T`54`, w(2, 'fifty-four')], [T`=56x`, w(2, 'fifty-six')]]} size={72} />
        <Chip x={1260} y={555} start={w(2, 'fifty-four')} color={GRN} soft size={52}>+55x, −1 each side</Chip>
        <Chip x={1260} y={690} start={w(2, 'divide')} color={VIO} soft size={52}>÷ 56, then ÷ 2</Chip>
      </Win>
      <Win from={L3 - 2} to={INF}>
        <Board n={1} cx={960} y={170} scale={1.5} tiles={[{ slot: 0, c: fr(T`\dfrac{27}{28}`, 58), kind: 'ok', from: L3 }]} />
        <ChoiceRow x={405} y={560} size={60} greenAt={w(3, 'twenty-seven')} start={L3 - 2} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: shrink the board ----------
const S2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3), L4 = at(scene, 4);
  const w = wk(scene);
  const ys = [218, 364, 510, 656];
  const d = (k: number) => T`\dfrac1{${k}}`;
  const rows = [
    { pre: T`${d(2)},${d(3)}\to`, res: T`\dfrac57`, col: T`\dfrac{${gc(5)}}{${vc(7)}}`, extra: '', a: w(1, 'one'), b: w(1, 'five') },
    { pre: T`${d(2)},${d(3)},${d(4)}\to`, res: T`\dfrac9{11}`, col: T`\dfrac{${gc(9)}}{${vc(11)}}`, extra: '', a: w(1, 'merge'), b: w(1, 'nine') },
    { pre: T`${d(2)},\ldots,${d(5)}\to`, res: T`\dfrac78`, col: T`\dfrac{${gc(14)}}{${vc(16)}}`, extra: T`=\dfrac{14}{16}`, a: w(2, 'merge'), b: w(2, 'seven') },
  ];
  const sumTex = [T`2+3=5`, T`2+3+4=9`, T`2+3+4+5=14`];
  const sumAt = [w(3, 'five'), w(3, 'nine'), w(3, 'fourteen')];
  return (
    <>
      <Label x={100} y={118} start={0} size={56} weight={900} color={C.muted} center={false}>Smaller boards</Label>
      <Label x={1130} y={122} start={w(3, 'add')} size={48} weight={800} color={GRN} center={false}>sum of bottoms</Label>
      <Board n={9} cx={960} y={330} end={at(scene, 1)} tiles={nums(2, 10, Object.fromEntries([2, 3, 4, 5, 6, 7, 8].map((i) => [i, { to: w(0, 'shrink') + 6 + (8 - i) * 4 }])))} />
      {rows.map((r, i) => (
        <div key={i}>
          <Win from={r.a} to={L4}>
            <EqSplit x={100} y={ys[i]} size={48} parts={[[r.pre, r.a], [r.res, r.b], ...(r.extra ? [[r.extra, w(2, 'fourteen')] as [string, number]] : [])]} />
          </Win>
          <Win from={L4} to={INF}>
            <EqSplit x={100} y={ys[i]} size={48} parts={[[r.pre + r.col, 0]]} />
          </Win>
          <Label x={1130} y={ys[i] + 28} start={sumAt[i]} size={52} weight={900} color={GRN} center={false}><Tex tex={sumTex[i]} size={52} color={GRN} /></Label>
        </div>
      ))}
      {/* working for the 3- and 4-number boards, in the free right-hand area */}
      <Win from={w(1, 'merge')} to={w(2, 'merge')}>
        <EqSplit x={1350} y={185} center size={48} parts={[[T`\dfrac{\dfrac57+\dfrac14}{1+\dfrac57\cdot\dfrac14}`, w(1, 'merge')]]} />
        <Label x={1350} y={500} start={w(1, 'nine')} size={48} weight={800} color={C.muted}>× 28 on top and bottom</Label>
        <EqSplit x={1350} y={580} center size={48} parts={[[T`=\dfrac{20+7}{28+5}=\dfrac{27}{33}=\dfrac9{11}`, w(1, 'nine')]]} />
      </Win>
      <Win from={w(2, 'merge')} to={L3}>
        <EqSplit x={1350} y={185} center size={48} parts={[[T`\dfrac{\dfrac9{11}+\dfrac15}{1+\dfrac9{11}\cdot\dfrac15}`, w(2, 'merge')]]} />
        <Label x={1350} y={500} start={w(2, 'seven')} size={48} weight={800} color={C.muted}>× 55 on top and bottom</Label>
        <EqSplit x={1350} y={580} center size={48} parts={[[T`=\dfrac{45+11}{55+9}=\dfrac{56}{64}=\dfrac78`, w(2, 'seven')]]} />
      </Win>
      <EqSplit x={100} y={ys[3]} size={48} parts={[[T`${d(2)},\ldots,${d(10)}\to`, w(5, 'two')], [T`\dfrac{${gc(54)}}{${vc(56)}}`, w(5, 'fifty-four', 0, 0, 1)], [T`=\dfrac{27}{28}`, w(6, 'same')]]} />
      <Label x={1130} y={ys[3] + 28} start={w(5, 'fifty-four')} size={52} weight={900} color={GRN} center={false}><Tex tex={T`2+3+\cdots+10=54`} size={52} color={GRN} /></Label>
      <TickMark x={760} y={ys[3] + 32} start={w(6, 'same')} size={56} />
      <Label x={1480} y={775} start={w(6, 'pattern')} size={48} weight={800} color={C.ink}>pattern = a check, not a proof</Label>
    </>
  );
};

// ---------- common traps ----------
const RH = 143;
const Traps: SceneComponent = ({ scene }) => {
  const w = wk(scene);
  const L3 = at(scene, 3);
  const ys = [124, 267, 410, 553];
  const dY = 696;
  const letters = ['A', 'B', 'D', 'E'];
  const vals = [T`\dfrac9{11}`, T`\dfrac{10}{11}`, T`\dfrac{54}{55}`, T`\dfrac{109}{111}`];
  const cardAt = [w(0, 'nine'), w(1, 'ten'), w(2, 'fifty-four'), w(4, 'hundred')];
  const scoreTex = [T`\dfrac1{10}`, T`\dfrac1{21}`, T`\dfrac1{109}`, T`\dfrac1{110}`];
  const scoreAt = [w(0, 'moves'), w(1, 'moves'), L3, w(5, 'one')];
  const dAt = w(6, 'only');
  const dS = w(6, 'scores');
  const f = useCurrentFrame();
  const t52 = (tex: string) => <Tex tex={tex} size={48} />;
  const txt = (s: string) => <span style={{ fontSize: 48, fontWeight: 800 }}>{s}</span>;
  const eSwitch = w(4, 'losing');
  const descAt = [w(0, 'merged'), w(1, 'stopped'), w(2, 'one'), w(4, 'comes')];
  const desc: React.ReactNode[] = [
    <>{t52(T`\dfrac12,\dfrac13,\dfrac14`)}{f >= w(0, 'two') && txt('2 moves done, 6 to go')}</>,
    <>{t52(T`\dfrac12,\ldots,\dfrac16`)}{f >= w(1, 'four') && txt('4 moves done, 4 to go')}</>,
    <>{t52(f >= L3 ? rc(T`\cancel{x=1-\dfrac1{55}}`) : T`x=1-\dfrac1{55}=\dfrac{54}{55}`)}{f >= L3 && t52(T`\dfrac{1-x}{1+x}=\dfrac1{55}`)}</>,
    <>{t52(f >= eSwitch ? T`\dfrac{1\cdot${rc(T`\cancel2`)}}{10\cdot11}` : T`\dfrac{1\cdot2}{10\cdot11}`)}{f >= w(5, 'one') && t52(T`\text{true: }\dfrac{2}{110}=\dfrac{1}{55}`)}</>,
  ];
  const rowBox = (top: number): React.CSSProperties => ({ position: 'absolute', top, height: RH, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' });
  const card = (l: string, tex: string, at0: number, col: string, solid: boolean) => (
    <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: ease(f, at0, 8), transform: `scale(${Math.min(1.05, pop(f, at0))})`, gap: 14, background: solid ? col : '#fff', color: solid ? '#fff' : C.ink, border: `5px solid ${col}`, borderRadius: 22, padding: '5px 20px 6px' }}>
      <span style={{ fontSize: 48, fontWeight: 900, color: solid ? '#fff' : col }}>{l}</span>
      <Tex tex={tex} size={48} />
    </div>
  );
  return (
    <>
      {letters.map((l, r) => (
        <div key={l}>
          <div style={{ ...rowBox(ys[r]), left: 60 }}>{f >= cardAt[r] && card(l, vals[r], cardAt[r], RED, false)}</div>
          <div style={{ ...rowBox(ys[r]), left: 330, gap: 40, opacity: ease(f, descAt[r], 10), transform: `translateY(${(1 - ease(f, descAt[r], 10)) * 12}px)` }}>{desc[r]}</div>
          <div style={{ ...rowBox(ys[r]), left: 1320, gap: 16, opacity: ease(f, scoreAt[r], 8), transform: `translateY(${(1 - ease(f, scoreAt[r], 10)) * 12}px)` }}>
            <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>score</span>
            <Tex tex={scoreTex[r]} size={48} />
            <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>✗</span>
          </div>
        </div>
      ))}
      <div style={{ ...rowBox(dY), left: 60 }}>{f >= dAt && card('C', T`\dfrac{27}{28}`, dAt, OK, true)}</div>
      <div style={{ ...rowBox(dY), left: 1320, gap: 16, opacity: ease(f, dS, 8) }}>
        <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>score</span>
        <Tex tex={T`\dfrac{1}{55}`} size={48} color={OK} />
        <span style={{ fontSize: 56, fontWeight: 900, color: OK }}>✓</span>
      </div>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = wk(scene);
  const at6 = [w(0, 'four'), w(0, 'five'), w(0, 'so'), w(0, 'so', 0, 7), w(0, 'so', 0, 14), w(0, 'nine')];
  const tiles: Tile[] = at6.map((s, i) => ({ slot: i, c: fr(T`\dfrac1{${i + 4}}`), from: s }));
  return (
    <>
      <Board n={6} cx={960} y={190} tiles={tiles} />
      <RuleCard cx={960} y={440} size={72} />
      <Chip x={960} y={700} center start={w(1, 'five')} color={VIO} size={60}>5 moves</Chip>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={640} y={160} center start={0} color={GRN} size={52}>5 moves. What number is left?</Chip>
    <Board n={6} cx={640} y={290} scale={0.9} tiles={nums(4, 9)} />
    <RuleCard cx={640} y={520} size={60} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const w = wk(scene);
  const end = lineEnd(scene, 5);
  const f = useCurrentFrame();
  const so = w(0, 'so');
  const tagAt = [w(0, 'three'), w(0, 'four'), so, so + 7, so + 14, w(0, 'eight')];
  const strike = rc(T`\cancel{5\cdot6\cdot7\cdot8}`);
  const row = (y: number, start: number, left: string, mid: string, midCol: string, right: string) => (
    <>
      <EqSplit x={100} y={y} start={start} size={56} parts={[[left, start]]} />
      <Label x={650} y={y + 30} start={start + 6} size={48} weight={900} color={midCol} center={false}>{mid}</Label>
      <Label x={1330} y={y + 30} start={start + 12} size={48} weight={800} color={C.muted} center={false}>{right}</Label>
    </>
  );
  return (
    <>
      <Board n={6} cx={960} y={120} scale={0.8} tiles={nums(4, 9)} end={L3} />
      {tagAt.map((s, i) => (
        <Tag key={i} i={i} n={6} cx={960} sc={0.8} y={120} tex={T`\dfrac{${i + 3}}{${i + 5}}`} start={s} end={L3} />
      ))}
      <EqSplit x={960} y={450} center size={64} end={L1} parts={[[T`\dfrac35`, w(0, 'three')], [T`{}\cdot\dfrac46`, w(0, 'four')], [T`\cdots`, so], [T`\dfrac8{10}`, w(0, 'eight')]]} />
      <Win from={w(1, 'cancel')} to={L3}>
        <div style={{ position: 'absolute', left: 960, top: 450, transform: 'translateX(-50%)', display: 'flex', whiteSpace: 'nowrap' }}>
          <Tex tex={T`\dfrac{3\cdot4\cdot${strike}}{${strike}\cdot9\cdot10}`} size={56} />
        </div>
      </Win>
      <EqSplit x={960} y={665} center size={56} end={L3} parts={[[T`\dfrac{3\cdot4}{9\cdot10}`, w(1, 'stays')], [T`=\dfrac{12}{90}`, w(2, 'twelve')], [T`=\dfrac{2}{15}`, w(2, 'two')]]} />
      <Win from={L3} to={L5 - 2}>
        <EqSplit x={960} y={190} center size={72} parts={[[T`\dfrac{1-x}{1+x}=\dfrac{2}{15}`, w(3, 'cross')]]} />
        <EqSplit x={960} y={420} center size={64} parts={[[T`15(1-x)=2(1+x)`, w(3, 'cross')]]} />
        <EqSplit x={960} y={540} center size={72} parts={[[T`15-15x`, w(3, 'fifteen')], [T`=2+2x`, w(3, 'equals')]]} />
      </Win>
      <Chip x={960} y={700} center start={L4} end={L5 - 2} color={VIO} size={60}>solve for x</Chip>
      <Board n={1} cx={960} y={200} scale={1.5} tiles={[{ slot: 0, c: fr(T`\dfrac{13}{17}`, 58), kind: 'ok', from: L5 }]} start={L5 - 2} end={L6 - 2} />
      <EqSplit x={960} y={590} center size={64} end={L6 - 2} parts={[[T`15-2=15x+2x\ \to\ 13=17x`, L5]]} />
      <Win from={L6} to={L7}>
        <EqSplit x={960} y={220} center size={68} parts={[[T`4+5+6+7+8+9=39`, w(6, 'sum')]]} />
        <EqSplit x={960} y={420} center size={72} parts={[[f >= w(6, 'wrong') ? rc(T`\cancel{\dfrac{39}{41}}`) : T`\dfrac{39}{41}`, w(6, 'thirty-nine')]]} />
      </Win>
      <Win from={L7} to={INF}>
        {row(180, w(7, 'pattern'), T`${T`\dfrac12,\dfrac13,\dfrac14\to\dfrac9{11}`}`, 'starts at 1/2: pattern OK', OK, 'score works')}
        {row(440, w(7, 'score'), T`\dfrac14,\ldots,\dfrac19\to\dfrac{13}{17}`, 'starts at 1/4: pattern fails', RED, 'score works')}
        <TickMark x={1640} y={205} start={w(7, 'both')} size={56} />
        <TickMark x={1640} y={465} start={w(7, 'both')} size={56} />
      </Win>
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
        <Label x={960} y={160} start={w(0, 'big')} size={72} weight={900}>Merge rule?</Label>
        <Label x={960} y={275} start={w(0, 'find')} size={64} weight={800}>Find a score that multiplies.</Label>
        <Label x={960} y={385} start={w(0, 'its')} size={64} weight={900} color={GRN}>Its product stays fixed.</Label>
        <EqSplit x={960} y={540} center size={80} parts={[[T`\text{score}(x)=\dfrac{1-x}{1+x}`, w(0, 'score')]]} />
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the board 1/2 ... 1/10, two tiles glowing, the rule and a "?" tile. No answer, no choices.
const TTile: React.FC<{ k: number; hot?: boolean }> = ({ k, hot }) => (
  <div style={{ width: 112, height: 130, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', background: hot ? '#fff' : NEU, border: `6px solid ${hot ? AMB : '#cfd4e2'}`, boxShadow: hot ? `0 0 22px ${AMB}` : 'none', transform: hot ? 'translateY(-10px)' : 'none' }}>
    <Tex tex={T`\dfrac1{${k}}`} size={38} />
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Erase and', <span key="u" style={{ color: RED }}>Merge</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8 }}>{[2, 3, 4, 5, 6].map((k) => <TTile key={k} k={k} hot={k === 4} />)}</div>
        <div style={{ display: 'flex', gap: 8 }}>{[7, 8, 9, 10].map((k) => <TTile key={k} k={k} hot={k === 9} />)}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ background: '#fff', border: `5px solid ${C.line}`, borderRadius: 22, padding: '16px 30px' }}>
          <Tex tex={T`\dfrac{${a_}+${b_}}{1+${a_}${b_}}`} size={80} />
        </div>
        <div style={{ fontSize: 80, fontWeight: 900, color: C.muted }}>→</div>
        <div style={{ width: 120, height: 120, boxSizing: 'border-box', borderRadius: 22, border: `6px dashed ${VIO}`, background: '#fff', color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900 }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
