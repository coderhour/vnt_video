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

export const SLUG = '2026-12-15-one-over-n-repeats';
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
const MUTE = '#8d9ab3';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of `word` in line i. */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  let c = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === word && c++ === nth) return s.lines[i].from + fr;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const ABC = T`0.\overline{${vc('abc')}}`;
const AB = T`0.\overline{${vc('ab')}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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
/** Parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A fraction whose numerator and denominator are revealed at their own frames. */
const Frac: React.FC<{ n: string; d: string; sn: number; sd: number; size?: number; nc?: string; dc?: string }> = ({ n, d, sn, sd, size = 60, nc = C.ink, dc = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', lineHeight: 1.1 }}>
      <span style={{ opacity: ease(f, sn, 8), padding: '0 8px' }}><Tex tex={n} size={size} color={nc} /></span>
      <span style={{ alignSelf: 'stretch', height: 5, borderRadius: 3, background: C.ink, margin: '4px 0', opacity: ease(f, sn, 8) }} />
      <span style={{ opacity: ease(f, sd, 8), padding: '0 8px' }}><Tex tex={d} size={size} color={dc} /></span>
    </span>
  );
};

/** Swaps one inline piece for another in the same slot (e.g. "?" becomes the answer). */
const Swap: React.FC<{ a: string; b: string; at: number; size: number; colorB?: string }> = ({ a, b, at: t, size, colorB = OK }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 8);
  return (
    <span style={{ display: 'inline-grid', fontSize: size, fontWeight: 900, lineHeight: 1.1 }}>
      <span style={{ gridArea: '1/1', opacity: 1 - p, textAlign: 'center' }}>{a}</span>
      <span style={{ gridArea: '1/1', opacity: p, color: colorB, textAlign: 'center', transform: `scale(${0.8 + 0.2 * pop(f, t)})` }}>{b}</span>
    </span>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

/** A node with a red line drawn through it at `at`. */
const Struck: React.FC<{ at: number; children: React.ReactNode }> = ({ at: t, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -6, top: '52%', height: 9, width: `${112 * ease(f, t, 12)}%`, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />
    </span>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 3 ? 84 : 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The hidden letters: italic, brand violet, lowercase. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- the calculator (intro + reminder) ----------
const DW = 66; // one digit cell
const PERIOD = 6 * DW;
const Calc: React.FC<{ x: number; y: number; scale: number; t1: number; t27: number; g0: number; slide: number; base?: number; tag?: number }> = ({
  x, y, scale, t1, t27, g0, slide, base = 0, tag,
}) => {
  const f = useCurrentFrame();
  const off = Math.floor(((base + Math.max(0, f - slide) * 3.2) % PERIOD) / (3 * DW)) * 3 * DW; // whole groups only, so the readout is always 0.037037…
  const groups = Array.from({ length: 16 }, (_, k) => k);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1200, height: 440, boxSizing: 'border-box', transformOrigin: '0 0', transform: `scale(${scale})`, background: '#1d2236', borderRadius: 40, boxShadow: '0 16px 50px rgba(30,40,80,0.35)', opacity: ease(f, 0, 10), overflow: 'hidden', fontFamily: 'ui-monospace, "DejaVu Sans Mono", Menlo, monospace' }}>
      <div style={{ position: 'absolute', left: 60, top: 50, fontSize: 110, fontWeight: 700, color: '#e8eaf1', whiteSpace: 'nowrap' }}>
        <span style={{ opacity: ease(f, t1, 8) }}>1 ÷ </span>
        <span style={{ opacity: ease(f, t27, 8) }}>27</span>
      </div>
      {tag !== undefined && (
        <div style={{ position: 'absolute', right: 36, top: 56, opacity: ease(f, tag, 10), background: 'rgba(255,255,255,0.14)', color: '#e8eaf1', fontFamily: 'Nunito, sans-serif', fontSize: 52, fontWeight: 800, padding: '8px 28px', borderRadius: 999 }}>Georgina</div>
      )}
      <div style={{ position: 'absolute', left: 60, top: 240, fontSize: 110, fontWeight: 700, color: '#e8eaf1', whiteSpace: 'nowrap', display: 'flex' }}>
        <div style={{ width: 2 * DW, display: 'flex', opacity: ease(f, g0 - 6, 8) }}>
          <span style={{ width: DW, textAlign: 'center' }}>0</span>
          <span style={{ width: DW, textAlign: 'center' }}>.</span>
        </div>
        <div style={{ width: 960, overflow: 'hidden', height: 150 }}>
          <div style={{ display: 'flex', transform: `translateX(${-off}px)` }}>
            {groups.map((k) => {
              const col = k % 2 === 0 ? '#a898ff' : '#3fe0a5';
              const o = f >= slide ? 1 : ease(f, g0 + k * 6, 8);
              return ['0', '3', '7'].map((d, j) => (
                <span key={`${k}-${j}`} style={{ width: DW, textAlign: 'center', color: col, opacity: o, flexShrink: 0 }}>{d}</span>
              ));
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number; m6?: number; start?: number }> = ({
  x = 60, y = 140, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF, m6 = INF, start = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, start, 8) }}>
      For some integers {mk(m1, <Tex tex={T`n \ge 2`} size={sz} />)}, the fraction <Tex tex={T`\dfrac{1}{n}`} size={sz} /> can be written as a repeating decimal {mk(m2, <Tex tex={ABC} size={sz} />)} for some digits <V>a</V>, <V>b</V>, <V>c</V>. The digits {mk(m3, 'need not be different')}, and the block {mk(m4, 'need not be the shortest one')}; for example, <span style={{ whiteSpace: 'nowrap' }}>{mk(m5, <Tex tex={T`\dfrac{1}{3} = 0.\overline{333}`} size={sz} />)}</span>. What is the {mk(m6, 'sum of all such n')}?
    </div>
  );
};
const OPTS: [string, string][] = [['A', '508'], ['B', '520'], ['C', '1507'], ['D', '1519'], ['E', '1520']];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 50, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {OPTS.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={l} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {l} {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- tiles and the divisor table ----------
type Mk = { at: number; kind: 'ok' | 'x' | 'sel'; color?: string };
const Tile: React.FC<{ x: number; y: number; v: string; start: number; w?: number; h?: number; size?: number; mark?: Mk; color?: string }> = ({
  x, y, v, start, w = 170, h = 110, size = 72, mark, color,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const m = mark && f >= mark.at ? mark : undefined;
  const border = m?.kind === 'sel' ? m.color ?? VIO : m?.kind === 'ok' ? OK : m?.kind === 'x' ? RED : '#cfd4e2';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, background: m?.kind === 'x' ? '#fdeeee' : NEU, border: `6px solid ${border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: m?.kind === 'x' ? '#c9a5a5' : color ?? C.ink, transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6), whiteSpace: 'nowrap' }}>
      {v}
      {m?.kind === 'ok' && <div style={{ position: 'absolute', right: -22, top: -34, width: 64, height: 64, borderRadius: '50%', background: OK, color: '#fff', fontSize: 48, lineHeight: '64px', textAlign: 'center', transform: `scale(${pop(f, m.at)})` }}>✓</div>}
      {m?.kind === 'x' && <div style={{ position: 'absolute', left: -8, right: -8, top: h / 2 - 5, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-14deg)', width: `${100 * ease(f, m.at, 12)}%` }} />}
    </div>
  );
};
const Slot: React.FC<{ x: number; y: number; start: number; w?: number; h?: number }> = ({ x, y, start, w = 170, h = 110 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, border: '5px dashed #cfd4e2', opacity: ease(f, start, 8) }} />;
};
const TX = (c: number) => 210 + 190 * c;
const TOP = ['1', '3', '9', '27'];
const BOT = ['37', '111', '333', '999'];
/** The 2-row divisor table (rows × 1 and × 37). Positions are local: the wrapper scales it. */
const DivTable: React.FC<{ x: number; y: number; scale: number; top: number[]; bot: number[]; l1: number; l2: number; marks?: Record<string, Mk>; slots?: number }> = ({ x, y, scale, top, bot, l1, l2, marks = {}, slots }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1000, height: 260, transformOrigin: '0 0', transform: `scale(${scale})` }}>
      <div style={{ position: 'absolute', left: 0, top: 18, fontSize: 72, fontWeight: 900, color: GRN, opacity: ease(f, l1, 8), whiteSpace: 'nowrap' }}>× 1</div>
      <div style={{ position: 'absolute', left: 0, top: 158, fontSize: 72, fontWeight: 900, color: VIO, opacity: ease(f, l2, 8), whiteSpace: 'nowrap' }}>× 37</div>
      {TOP.map((v, c) => <Tile key={v} x={TX(c)} y={0} v={v} start={top[c]} mark={marks[v]} />)}
      {slots !== undefined && BOT.map((v, c) => <Slot key={`s${v}`} x={TX(c)} y={140} start={slots} />)}
      {BOT.map((v, c) => <Tile key={v} x={TX(c)} y={140} v={v} start={bot[c]} mark={marks[v]} />)}
    </div>
  );
};

// ---------- intro ----------
const INTRO_FRAMES = 222; // intro scene length (frames): the reminder in `question` carries on from this offset
const Intro: SceneComponent = ({ scene }) => (
  <Calc x={360} y={250} scale={1} t1={wd(scene, 0, 'one')} t27={wd(scene, 0, 'twenty-seven')} g0={wd(scene, 0, 'zero')} slide={wd(scene, 0, 'repeats')} tag={wd(scene, 0, 'georgina')} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const pulses = [w(4, 'five', 0), w(4, 'five', 1), w(4, 'one'), w(5, 'one', 0), w(5, 'one', 1)];
  return (
    <>
      <Calc x={360 - 300 * k} y={250 + 300 * k} scale={1 - 0.55 * k} t1={0} t27={0} g0={0} slide={0} base={((INTRO_FRAMES - 149) * 3.2) % PERIOD} />
      <QCard w={1800} m1={w(1, 'at')} m2={w(1, 'zero')} m3={w(2, "needn't", 0)} m4={w(2, "needn't", 1)} m5={w(2, 'one')} m6={w(3, 'sum')} />
      <ChoiceRow x={640} y={640} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Eq x={120} y={250} start={0} tex={T`\dfrac{1}{n} = ${ABC}`} size={96} />
    <Card x={1000} y={180} w={840} h={480} start={0} color={GRN} />
    <Label x={1040} y={205} start={0} size={64} weight={900} color={GRN}>Goal</Label>
    <Label x={1040} y={320} start={wd(scene, 0, 'list')} size={52}>1. List every n that works</Label>
    <Label x={1040} y={420} start={wd(scene, 0, 'add')} size={52}>2. Add them</Label>
    <Chip x={1040} y={530} start={wd(scene, 0, 'two')} color={VIO} soft size={52}>n ≥ 2</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} />
    <ChoiceRow x={60} y={640} size={48} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: Georgina's long division ----------
const RC = 1150; // remainder circle column
const Rem: React.FC<{ cy: number; v: string; start: number; color?: string }> = ({ cy, v, start, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: RC - 52, top: cy - 52, width: 104, height: 104, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, start))})`, boxShadow: '0 4px 12px rgba(123,97,255,0.35)' }}>{v}</div>
  );
};
const QD: React.FC<{ i: number; v: string; start: number }> = ({ i, v, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 470 + i * 64, top: 140, width: 64, textAlign: 'center', fontSize: 88, fontWeight: 900, color: GRN, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * -16}px)` }}>{v}</div>;
};

const Fraction: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const back = w(2, 'back');
  const loop = ease(f, back, 26);
  return (
    <>
      {/* L1: the bracket */}
      <Label x={290} y={252} start={w(0, 'twenty-seven')} size={84} weight={900}>27</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={ease(f, w(0, 'twenty-seven'), 10)} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round">
          <path d="M 400 250 Q 372 290 400 340" />
          <line x1={400} y1={250} x2={1000} y2={250} />
        </g>
        {/* the loop arrow back to the start */}
        <path d="M 1202 650 C 1330 650 1330 296 1210 292" stroke={OK} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - loop)} />
        <polygon points="1214,292 1252,268 1252,316" fill={OK} opacity={ease(f, back + 20, 6)} />
      </svg>
      <div style={{ position: 'absolute', left: 430, top: 250, fontSize: 84, fontWeight: 900, opacity: ease(f, w(0, 'one'), 8) }}>1</div>
      <Rem cy={296} v="1" start={w(0, 'one')} />
      <QD i={0} v="0" start={w(0, 'long')} />
      <QD i={1} v="." start={w(0, 'long') + 4} />
      {/* L2 */}
      <EqSplit x={300} y={392} parts={[[T`10 \div 27 =`, w(1, 'ten')], [T`0`, w(1, 'zero')]]} />
      <QD i={2} v="0" start={w(1, 'zero')} />
      <Rem cy={428} v="10" start={w(1, 'times')} />
      <EqSplit x={300} y={512} parts={[[T`100 =`, w(1, 'one')], [T`3 \times 27 +`, w(1, 'three')], [T`19`, w(1, 'nineteen')]]} />
      <QD i={3} v="3" start={w(1, 'three')} />
      <Rem cy={548} v="19" start={w(1, 'nineteen')} />
      {/* L3 */}
      <EqSplit x={300} y={632} parts={[[T`190 =`, w(2, 'one')], [T`7 \times 27 +`, w(2, 'seven')], [T`1`, w(2, 'one', 1)]]} />
      <QD i={4} v="7" start={w(2, 'seven')} />
      <Rem cy={668} v="1" start={w(2, 'one', 1)} />
      <Label x={800} y={140} start={w(2, 'digits')} size={64} weight={900} color="#b7bdd0">037 037 …</Label>
      {/* L4 */}
      <EqSplit x={300} y={752} size={76} parts={[[T`1000 =`, w(3, 'thousand')], [T`27 \times`, w(3, 'twenty-seven')], [gc('37'), w(3, 'thirty-seven')], [vc('+ 1'), w(3, 'plus')]]} />
    </>
  );
};

// ---------- sol1-partners ----------
const Partners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const ring: [string, number][] = [['1', w(0, 'each')], ['10', w(0, 'times')], ['19', w(0, 'three')], ['1', w(0, 'steps')]];
  const arc = ease(f, w(0, 'steps') + 4, 24);
  return (
    <>
      {/* L1: remainder ring, left */}
      {ring.map(([v, s], i) => {
        const o = ease(f, s, 8);
        return (
          <div key={i} style={{ position: 'absolute', left: 60 + i * 175, top: 300, width: 110, height: 110, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>{v}</div>
        );
      })}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={ease(f, ring[i + 1][1], 8)} stroke={MUTE} fill={MUTE}>
            <line x1={60 + i * 175 + 118} y1={355} x2={60 + i * 175 + 160} y2={355} strokeWidth={6} />
            <polygon points={`${60 + i * 175 + 168},355 ${60 + i * 175 + 148},343 ${60 + i * 175 + 148},367`} />
          </g>
        ))}
        <path d="M 640 420 C 640 520 115 520 115 430" stroke={OK} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={800} strokeDashoffset={800 * (1 - arc)} />
        <polygon points="115,420 99,448 131,448" fill={OK} opacity={ease(f, w(0, 'steps') + 26, 6)} />
      </svg>
      <Label x={60} y={555} start={w(0, 'steps')} size={56} weight={900} color={GRN}>3 steps</Label>
      {/* L1 text, right */}
      <Label x={780} y={90} start={w(0, 'times')} size={52}>Each step × 10, so 3 steps = × 1000</Label>
      <Label x={780} y={150} start={w(0, 'digits')} size={52}>digits start over after 3 steps</Label>
      <Label x={780} y={210} start={w(0, 'start')} size={56} weight={900} color={VIO}>⟺</Label>
      <Label x={780} y={270} start={w(0, 'remainder')} size={52}>1000 leaves remainder 1 (÷ n)</Label>
      {/* L2 */}
      <EqSplit x={780} y={350} parts={[[T`n \text{ divides } 1000 - 1 =`, w(1, 'divides')], [T`999`, w(1, 'nine')]]} />
      <EqSplit x={780} y={430} size={64} parts={[[<Frac key="a" n="1" d="n" sn={w(1, 'one', 1)} sd={w(1, 'n', 1)} size={64} />, w(1, 'one', 1)], [T`=`, w(1, 'is')], [<Frac key="b" n={T`\text{block}`} d="999" sn={w(1, 'block')} sd={w(1, 'nine', 1)} size={64} nc={GRN} />, w(1, 'block')]]} />
      {/* L3 */}
      <EqSplit x={780} y={620} size={64} parts={[[<Frac key="a" n="1" d="27" sn={w(2, 'georgina')} sd={w(2, 'georgina')} size={64} />, w(2, 'georgina')], [T`=`, w(2, 'thirty-seven')], [<Frac key="b" n="37" d="999" sn={w(2, 'thirty-seven')} sd={w(2, 'nine')} size={64} nc={GRN} />, w(2, 'thirty-seven')]]} />
      <Chip x={1300} y={660} start={w(2, 'zero')} color={GRN} soft size={56}>
        <span>block = <span style={{ color: '#9ad9bf' }}>0</span>37</span>
      </Chip>
    </>
  );
};

// ---------- sol1-factor ----------
const Factor: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  return (
    <>
      <EqSplit x={160} y={150} size={72} parts={[[T`999 =`, w(0, 'nine')], [T`27 \times`, w(0, 'twenty-seven')], [gc('37'), w(0, 'thirty-seven')]]} />
      <EqSplit x={160} y={250} size={72} parts={[[T`999 =`, w(0, 'or')], [T`3^3 \times`, w(0, 'three')], [gc('37'), w(0, 'thirty-seven', 1)]]} />
      <DivTable x={60} y={410} scale={1}
        top={[w(1, 'one'), w(1, 'three'), w(1, 'nine'), w(1, 'twenty-seven')]}
        bot={[w(2, 'thirty-seven'), w(2, 'one'), w(2, 'three'), w(2, 'nine')]}
        l1={w(1, 'divisors')} l2={w(1, 'times')} slots={w(1, 'times')} />
      <Chip x={1260} y={560} start={w(2, 'eight')} color={VIO} size={60}>8 divisors</Chip>
    </>
  );
};

// ---------- sol1-check ----------
const Check: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const marks: Record<string, Mk> = {
    '9': { at: w(0, 'zero'), kind: 'ok' },
    '999': { at: w(1, 'zero'), kind: 'ok' },
    '1': { at: w(2, 'but'), kind: 'x' },
  };
  return (
    <>
      <DivTable x={100} y={140} scale={0.7} top={[0, 0, 0, 0]} bot={[0, 0, 0, 0]} l1={0} l2={0} marks={marks} />
      <EqSplit x={100} y={340} size={68} parts={[
        [<Frac key="a" n="1" d="9" sn={w(0, 'one')} sd={w(0, 'nine')} size={68} />, w(0, 'one')],
        [<Tex key="e1" tex="=" size={68} />, w(0, 'one', 1)],
        [<Frac key="b" n="111" d="999" sn={w(0, 'eleven')} sd={w(0, 'nine', 1)} size={68} />, w(0, 'eleven')],
        [T`= 0.\overline{111}`, w(0, 'zero')],
      ]} />
      <EqSplit x={1020} y={340} size={68} parts={[
        [<Frac key="a" n="1" d="999" sn={w(1, 'one')} sd={w(1, 'nine')} size={68} />, w(1, 'one')],
        [T`= 0.\overline{001}`, w(1, 'zero')],
      ]} />
      <Chip x={1020} y={540} start={w(1, 'zeros')} color={GRN} soft size={52}>zeros are fine digits</Chip>
      <EqSplit x={100} y={580} size={68} parts={[
        [<Frac key="a" n="1" d="1" sn={w(2, 'one')} sd={w(2, 'one')} size={68} />, w(2, 'one', 1)],
        [T`= 1 =`, w(2, 'is')],
        [T`0.\overline{999}`, w(2, 'zero')],
      ]} />
      <Chip x={760} y={630} start={w(2, 'n', 1)} color={RED} size={56}>n ≥ 2</Chip>
    </>
  );
};

// ---------- sol1-sum ----------
const Sum: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const end = lineEnd(scene, 3);
  const marks: Record<string, Mk> = {
    '1': { at: 0, kind: 'x' },
    '3': { at: w(0, 'three'), kind: 'sel' },
    '9': { at: w(0, 'nine'), kind: 'sel' },
    '27': { at: w(0, 'twenty-seven'), kind: 'sel' },
    '37': { at: w(0, 'thirty-seven'), kind: 'sel' },
    '111': { at: w(1, 'one'), kind: 'sel', color: AMB },
    '333': { at: w(1, 'three'), kind: 'sel', color: AMB },
    '999': { at: w(1, 'nine'), kind: 'sel', color: AMB },
  };
  return (
    <>
      <DivTable x={100} y={140} scale={0.7} top={[0, 0, 0, 0]} bot={[0, 0, 0, 0]} l1={0} l2={0} marks={marks} />
      <Chip x={900} y={190} start={w(0, 'seven')} color={VIO} soft size={52}>the other seven</Chip>
      <EqSplit x={100} y={360} size={72} parts={[[T`3 +`, w(0, 'three')], [T`9 +`, w(0, 'nine')], [T`27 +`, w(0, 'twenty-seven')], [T`37 =`, w(0, 'thirty-seven')], [T`76`, w(0, 'seventy-six')]]} lastColor={OK} />
      <EqSplit x={100} y={470} size={72} parts={[[T`111 +`, w(1, 'one')], [T`333 +`, w(1, 'three')], [T`999 =`, w(1, 'nine')], [T`1443`, w(1, 'one', 1)]]} lastColor={OK} />
      <EqSplit x={100} y={590} size={84} parts={[[T`76 + 1443 =`, w(2, 'together')], [<Swap key="s" a="?" b="1519" at={w(3, 'one')} size={84} />, w(2, 'sum')]]} />
      <ChoiceRow x={100} y={730} size={52} greenAt={w(3, 'd')} />
      <Confetti x={1560} y={470} start={end} seed={5} />
      <Badge x={1560} y={470} value="1519" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the divisor-sum shortcut ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const L4 = at(scene, 3);
  const cells = [...TOP, ...BOT];
  const exp = w(2, 'expand');
  const pulse = w(2, 'three');
  const GX = 60;
  const hdr = [w(0, 'one', 1), w(0, 'three'), w(0, 'nine'), w(0, 'twenty-seven')];
  return (
    <>
      {/* L1: headers */}
      {TOP.map((v, c) => <Label key={v} x={GX + TX(c)} y={150} start={hdr[c]} size={72} weight={900} color={VIO}>{`${v}`}</Label>)}
      <Label x={GX} y={290} start={w(0, 'one', 2)} size={72} weight={900} color={GRN}>× 1</Label>
      <Label x={GX} y={430} start={w(0, 'thirty-seven')} size={72} weight={900} color={GRN}>× 37</Label>
      {/* cells */}
      {cells.map((v, i) => {
        const c = i % 4;
        const r = Math.floor(i / 4);
        const s = exp + 22 + i * 6;
        const hot = v === '333' && f >= pulse;
        return (
          <div key={v}>
            <Slot x={GX + TX(c)} y={260 + r * 140} start={w(0, 'one', 2)} />
            <Tile x={GX + TX(c)} y={260 + r * 140} v={v} start={s} mark={hot ? { at: pulse, kind: 'sel', color: AMB } : undefined} />
          </div>
        );
      })}
      {/* L2 */}
      <EqSplit x={100} y={600} size={64} parts={[[T`(1 +`, w(1, 'one', 0)], [T`3 +`, w(1, 'three')], [T`9 +`, w(1, 'nine')], [T`27)`, w(1, 'twenty-seven')], [T`\times`, w(1, 'by')], [T`(1 +`, w(1, 'one', 1)], [T`37)`, w(1, 'thirty-seven')]]} />
      {/* L3 */}
      <EqSplit x={1130} y={250} size={64} end={L4} parts={[[T`9 \times 37 =`, w(2, 'nine')], [T`333`, w(2, 'three')]]} />
      {/* L4 */}
      <EqSplit x={1130} y={250} size={68} parts={[[T`40 \times 38 =`, w(3, 'forty')], [T`1520`, w(3, 'one')]]} />
      <EqSplit x={1130} y={360} size={68} parts={[[T`1520 - 1 =`, w(3, 'take')], [T`1519`, w(3, 'one', 1)]]} lastColor={OK} />
      {/* L5 */}
      <Chip x={100} y={745} start={w(4, 'pick')} color={GRN} soft size={52}>Use it when there are many divisors to add</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const L1 = at(scene, 1), L3 = at(scene, 3), L4 = at(scene, 4);
  const hdr = (l: string, val: string, s: number, e: number) => (
    <Chip x={150} y={165} start={s} end={e} color={RED} size={60}>{l} · {val}</Chip>
  );
  return (
    <>
      <Card x={100} y={150} w={1720} h={660} start={0} />
      {hdr('E', '1520', w(0, 'one'), L1)}
      {hdr('C', '1507', w(1, 'one'), L3)}
      {hdr('B', '520', w(3, 'five'), L4)}
      {hdr('A', '508', w(4, 'five'), INF)}
      {/* E: keeps n = 1 */}
      <Label x={150} y={275} start={w(0, 'keeps')} end={L1} size={56} color={RED}>keeps n = 1</Label>
      <EqSplit x={150} y={380} end={L1} size={76} parts={[[T`1520 = 1519 +`, w(0, 'keeps')], [<Struck key="s" at={w(0, 'but')}><Tex tex="1" size={76} /></Struck>, w(0, 'one', 1)]]} />
      <Chip x={150} y={540} start={w(0, 'starts')} end={L1} color={VIO} soft size={56}>n ≥ 2</Chip>
      {/* C: drops 3 and 9 */}
      <Label x={150} y={255} start={w(1, 'drops')} end={L3} size={56} color={RED}>drops 3 and 9</Label>
      <EqSplit x={150} y={335} end={L3} size={68} parts={[[T`1519`, w(1, 'drops')], [T`- 3`, w(1, 'three')], [T`- 9`, w(1, 'nine')], [T`= 1507`, w(1, 'nine') + 12]]} />
      <Label x={150} y={430} start={w(1, 'shortest')} end={L3} size={52} color={C.muted}>shortest block: one digit</Label>
      <EqSplit x={150} y={510} end={L3} size={64} parts={[[T`0.\overline{333} = 0.\overline{3}`, w(2, 'three')]]} />
      <EqSplit x={150} y={600} end={L3} size={64} parts={[[T`0.\overline{111} = 0.\overline{1}`, w(2, 'one', 1)]]} />
      <Chip x={150} y={705} start={w(2, 'and')} end={L3} color={OK} soft size={52}>a longer block is fine ✓</Chip>
      {/* B: leaves out 999 */}
      <Label x={150} y={255} start={w(3, 'leaves')} end={L4} size={56} color={RED}>leaves out 999</Label>
      <EqSplit x={150} y={345} end={L4} size={72} parts={[[T`1519 -`, w(3, 'leaves')], [T`999`, w(3, 'nine')], [T`= 520`, w(3, 'nine') + 14]]} />
      <EqSplit x={150} y={500} end={L4} size={72} parts={[[T`0.\overline{001}`, w(3, 'two')]]} />
      <Label x={700} y={512} start={w(3, 'three')} end={L4} size={52} color={OK}>three real digits ✓</Label>
      {/* A: drops 3, 9 and 999 */}
      <Label x={150} y={255} start={w(4, 'drops')} size={56} color={RED}>drops 3, 9 and 999</Label>
      <EqSplit x={150} y={350} size={72} parts={[[T`1519`, w(4, 'drops')], [T`- 3`, w(4, 'three')], [T`- 9`, w(4, 'nine')], [T`- 999`, w(4, 'nine', 1)], [T`= 508`, w(4, 'nine', 1) + 14]]} />
    </>
  );
};

// ---------- variant ----------
const VarQ: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const w = (i: number, p: string, n = 0) => (pause ? 0 : wd(scene, i, p, n));
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <EqSplit x={160} y={255} size={84} parts={[
        [<Frac key="a" n="1" d="n" sn={pause ? 0 : w(0, 'one')} sd={pause ? 0 : w(0, 'n')} size={84} />, pause ? 0 : w(0, 'one')],
        [<Tex key="e" tex="=" size={84} />, pause ? 0 : w(0, 'is')],
        [T`${AB}`, pause ? 0 : w(0, 'a')],
      ]} />
      {!pause && <Label x={160} y={520} start={w(0, 'same')} size={56} color={C.muted}>same rules as before</Label>}
      <Chip x={160} y={pause ? 550 : 610} start={pause ? 0 : w(1, 'two')} color={VIO} soft size={56}>n ≥ 2</Chip>
      <Chip x={160} y={pause ? 660 : 715} start={pause ? 0 : w(1, 'sum')} color={GRN} size={60}>Sum of all such n = ?</Chip>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => <VarQ scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarQ scene={scene} pause />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const end = lineEnd(scene, 3);
  const tv = ['1', '3', '9', '11', '33', '99'];
  const ts = [w(0, 'one'), w(0, 'three'), w(0, 'nine'), w(0, 'eleven') + 8, w(0, 'thirty-three') + 16, w(0, 'ninety-nine', 2)];
  return (
    <>
      <EqSplit x={160} y={130} size={72} parts={[[T`${AB} =`, w(0, 'two')], [<Frac key="f" n={vc('ab')} d="99" sn={w(0, 'go')} sd={w(0, 'ninety-nine')} size={72} />, w(0, 'go')]]} />
      <EqSplit x={160} y={340} size={68} parts={[[T`n \text{ divides}`, w(0, 'divides')], [T`99`, w(0, 'ninety-nine', 1)]]} />
      {tv.map((v, i) => (
        <Tile key={v} x={160 + i * 190} y={450} v={v} start={ts[i]} w={160} mark={i === 0 ? { at: w(2, 'drop'), kind: 'x' } : undefined} />
      ))}
      <EqSplit x={160} y={590} size={64} parts={[[T`(1 +`, w(1, 'one')], [T`3 +`, w(1, 'three')], [T`9)`, w(1, 'nine')], [T`\times`, w(1, 'times')], [T`(1 +`, w(1, 'one', 1)], [T`11)`, w(1, 'eleven')]]} />
      <EqSplit x={160} y={685} size={64} parts={[[T`13 \times 12 =`, w(1, 'thirteen')], [T`156`, w(1, 'one', 2)]]} />
      <EqSplit x={1050} y={640} size={84} parts={[[T`156 - 1 =`, w(2, 'one')], [<Swap key="s" a="?" b="155" at={w(3, 'one')} size={84} />, w(2, 'sum')]]} />
      <Confetti x={1560} y={360} start={end} seed={9} />
      <Badge x={1560} y={360} value="155" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  return (
    <>
      <EqSplit x={180} y={150} size={96} parts={[
        [ABC, w(0, 'digits')],
        [<Tex key="e" tex="=" size={96} />, w(0, 'make')],
        [<Frac key="f" n={vc('abc')} d="999" sn={w(0, 'block')} sd={w(0, 'nine')} size={96} />, w(0, 'block')],
      ]} />
      <EqSplit x={180} y={420} size={76} parts={[
        [<Frac key="a" n="1" d="n" sn={w(1, 'one')} sd={w(1, 'n')} size={76} />, w(1, 'one')],
        [<Tex key="e" tex="=" size={76} />, w(1, 'has')],
        [ABC, w(1, 'has')],
      ]} />
      <Label x={180} y={670} start={w(1, 'exactly')} end={at(scene, 2)} size={64} weight={900} color={GRN}>exactly when</Label>
      <Eq x={640} y={665} start={w(1, 'n', 1)} end={at(scene, 2)} tex={T`n \text{ divides } 999`} size={68} color={GRN} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy dividing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-fraction': Fraction,
  'sol1-partners': Partners,
  'sol1-factor': Factor,
  'sol1-check': Check,
  'sol1-sum': Sum,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the calculator with 1 ÷ n and a block a b c repeating. No 27, no 999, no answer, no choices.
export const Thumb: React.FC = () => {
  const mono = 'ui-monospace, "DejaVu Sans Mono", Menlo, monospace';
  const cols = ['#a898ff', '#3fe0a5', '#a898ff'];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Three', 'Digits,', <span key="u" style={{ color: RED }}>Forever?</span>]}>
      <div style={{ width: 640, height: 400, boxSizing: 'border-box', background: '#1d2236', borderRadius: 36, boxShadow: '0 12px 40px rgba(30,40,80,0.35)', padding: '40px 36px', fontFamily: mono, color: '#e8eaf1', overflow: 'hidden' }}>
        <div style={{ fontSize: 100, fontWeight: 700, whiteSpace: 'nowrap' }}>1 ÷ n</div>
        <div style={{ marginTop: 40, fontSize: 70, fontWeight: 700, whiteSpace: 'nowrap', display: 'flex' }}>
          <span>0.</span>
          {cols.map((c, k) => (
            <span key={k} style={{ color: c, fontStyle: 'italic' }}>abc</span>
          ))}
          <span>…</span>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
